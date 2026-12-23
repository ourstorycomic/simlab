// Tiến độ học: trang đã đọc + điểm các phần ôn tập (trắc nghiệm, Đúng – Sai), lưu trong localStorage.
// main.js gọi visit() mỗi khi mở trang; ui.js gọi quiz() khi học sinh làm xong một khối câu hỏi.
// Khoá trang: "<id-chương>/<số-trang>" (giống đường dẫn #/...).
// Mỗi môn một khoá riêng; Tin học giữ khoá cũ 'progress-v1' để không mất tiến độ đã lưu.
// THEO TÀI KHOẢN: đã đăng nhập thì khoá có thêm "@<mã tài khoản>" (mỗi người một tiến độ trên cùng trình duyệt) và được
// đồng bộ với máy chủ (/api/progress, server/progress.mjs) → đăng nhập ở máy khác vẫn đọc tiếp được.
// Chưa đăng nhập (khách) dùng khoá gốc, chỉ lưu trong trình duyệt; tiến độ khách KHÔNG tự gộp vào tài khoản.
let OWNER = '';
const baseKey = (mon) => (mon === 'tin-hoc' ? 'progress-v1' : `progress-v1:${mon}`);
const keyOf = (mon) => (OWNER ? `${baseKey(mon)}@${OWNER}` : baseKey(mon));
const loadData = (mon) => {
  try { const raw = JSON.parse(localStorage.getItem(keyOf(mon)) || 'null'); if (raw?.seen) return { quiz: {}, ...raw }; } catch { /* dữ liệu hỏng: bắt đầu lại */ }
  return { seen: {}, quiz: {} };
};
const store = (mon, d) => { try { localStorage.setItem(keyOf(mon), JSON.stringify({ seen: d.seen, quiz: d.quiz })); } catch { /* chế độ riêng tư */ } };
let MON = 'tin-hoc';
let data = loadData(MON);
const save = () => { store(MON, data); schedulePush(); };

/** Chọn môn đang học (gọi một lần khi mở sách của môn đó). */
export function useSubject(mon) { MON = mon; data = loadData(mon); }
/** Gắn tiến độ với một tài khoản (mã tài khoản) hoặc '' = khách. Gọi khi biết ai đang đăng nhập. */
export function setOwner(uid) {
  if ((uid || '') === OWNER) return;
  OWNER = uid || '';
  data = loadData(MON);
  listeners.forEach((f) => f());
}

/* ---------- đồng bộ với máy chủ ---------- */
// gộp: trang đã đọc = hợp hai bên; câu hỏi = lần làm mới nhất (giống server/progress.mjs)
function merge(a, b) {
  const out = { seen: { ...(a.seen || {}) }, quiz: {} };
  for (const [k, t] of Object.entries(b?.seen || {})) out.seen[k] = out.seen[k] ? Math.min(out.seen[k], t) : t;
  for (const src of [a.quiz || {}, b?.quiz || {}]) {
    for (const [k, kinds] of Object.entries(src)) {
      for (const [kind, q] of Object.entries(kinds)) {
        const cur = out.quiz[k]?.[kind];
        if (!cur || (q[2] || 0) >= (cur[2] || 0)) (out.quiz[k] ||= {})[kind] = q;
      }
    }
  }
  return out;
}
const same = (a, b) => JSON.stringify(a.seen) === JSON.stringify(b.seen) && JSON.stringify(a.quiz) === JSON.stringify(b.quiz);
let pushTimer = 0, pending = null;
function schedulePush(replace = false) {
  if (!OWNER) return;
  pending = { mon: MON, seen: data.seen, quiz: data.quiz, replace: replace || pending?.replace || false };
  clearTimeout(pushTimer);
  pushTimer = setTimeout(flush, 1500);
}
async function flush(keepalive = false) {
  if (!pending) return;
  const body = pending, owner = OWNER; pending = null;
  try {
    const r = await fetch('/api/progress', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), credentials: 'same-origin', keepalive,
    });
    if (!r.ok || owner !== OWNER) return;
    const srv = await r.json();
    if (srv.mon === MON) {
      const m = merge(data, srv);                 // máy khác vừa đọc thêm → nhận về
      if (!same(m, data)) { data = m; store(MON, data); listeners.forEach((f) => f()); }
    }
  } catch { pending ||= body; } // mất mạng: giữ lại, lần sau gửi tiếp
}
addEventListener('pagehide', () => { if (pending) flush(true); });

/** Kéo tiến độ của tài khoản từ máy chủ về (mọi môn), gộp với bản trong trình duyệt; gửi lại phần máy chủ còn thiếu. */
export async function syncProgress() {
  if (!OWNER) return;
  const owner = OWNER;
  let srv;
  try {
    const r = await fetch('/api/progress', { credentials: 'same-origin', cache: 'no-store' });
    if (!r.ok) return;
    srv = (await r.json()).progress || {};
  } catch { return; }
  if (owner !== OWNER) return;
  const mons = new Set([...Object.keys(srv), MON]);
  for (const mon of mons) {
    const local = mon === MON ? data : loadData(mon);
    const m = merge(local, srv[mon]);
    store(mon, m);
    if (mon === MON) data = m;
    if (!srv[mon] || !same(m, merge({}, srv[mon]))) {          // trình duyệt có phần máy chủ chưa có → gửi lên
      fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ mon, seen: m.seen, quiz: m.quiz }) }).catch(() => {});
    }
  }
  listeners.forEach((f) => f());
}
/** Số trang đã đọc của một môn bất kỳ — kệ sách dùng, không cần nạp nội dung môn. */
export function subjectRead(mon) { return Object.keys(loadData(mon).seen).length; }
var listeners = new Set(); // var: setOwner/syncProgress ở trên dùng tới
const changed = () => { save(); listeners.forEach((f) => f()); };

let current = null, currentCounted = false;

export const progress = {
  /** Mở một trang: chỉ ghi nhớ trang đang mở; trang được tính "đã đọc" khi gọi read() (lướt tới cuối phần lý thuyết). */
  visit(chapterId, pageNo, counted = true) {
    current = `${chapterId}/${pageNo}`;
    currentCounted = counted; // mục lục / lời kết không tính
  },
  /** Đánh dấu trang đang mở là đã đọc xong. Trả về true nếu lần này mới được tính. */
  read() {
    if (!current || !currentCounted || data.seen[current]) return false;
    data.seen[current] = Date.now(); changed();
    return true;
  },
  get currentRead() { return !!(current && data.seen[current]); },
  /** Làm xong một khối câu hỏi ở trang hiện tại; kind = 'mcq' | 'tf'. Giữ kết quả lần làm gần nhất. */
  quiz(kind, right, total) {
    if (!current) return;
    (data.quiz[current] ||= {})[kind] = [right, total, Date.now()]; // thời điểm: gộp giữa các máy lấy lần làm mới nhất
    changed();
  },
  /** Thống kê một chương: số trang đã đọc, điểm ôn tập (null nếu chưa làm câu nào). */
  chapter(l) {
    const n = l.pages.length;
    let read = 0, right = 0, total = 0;
    for (let p = 1; p <= n; p++) {
      const k = `${l.id}/${p}`;
      if (data.seen[k]) read++;
      for (const [r, t] of Object.values(data.quiz[k] || {})) { right += r; total += t; }
    }
    return { read, pages: n, done: read === n, score: total ? Math.round((right / total) * 100) : null, right, total };
  },
  total(chapters) {
    return chapters.reduce((a, l) => { const s = this.chapter(l); a.read += s.read; a.pages += s.pages; if (s.done) a.chapters++; return a; }, { read: 0, pages: 0, chapters: 0 });
  },
  seen(chapterId, pageNo) { return !!data.seen[`${chapterId}/${pageNo}`]; },
  onChange(f) { listeners.add(f); },
  // xoá tiến độ: đã đăng nhập thì xoá cả trên máy chủ (replace), nếu không lần đồng bộ sau sẽ gộp lại
  reset() { data = { seen: {}, quiz: {} }; store(MON, data); schedulePush(true); listeners.forEach((f) => f()); },
};

/** Thanh tiến độ nhỏ (HTML) cho thẻ chương. */
export function progressBar(s) {
  const pct = Math.round((s.read / s.pages) * 100);
  const score = s.score === null ? '' : ` · ôn tập ${s.score}%`;
  return `<span class="prog${s.done ? ' done' : ''}"><span class="prog-bar"><i style="width:${pct}%"></i></span>`
    + `<span class="prog-t">${s.done ? '✓ Đã học xong' : `Đã đọc ${s.read}/${s.pages} trang`}${score}</span></span>`;
}

/** Điền mọi chỗ trống [data-prog="<id chương>"] và [data-prog-total] trong một vùng HTML. */
export function fillProgress(root, chapters) {
  root.querySelectorAll('[data-prog]').forEach((el) => {
    const l = chapters.find((c) => c.id === el.dataset.prog);
    if (l) el.innerHTML = progressBar(progress.chapter(l));
  });
  root.querySelectorAll('[data-prog-total]').forEach((el) => {
    const t = progress.total(chapters);
    const pct = t.pages ? Math.round((t.read / t.pages) * 100) : 0;
    el.innerHTML = `<b>Tiến độ của bạn:</b> đã đọc ${t.read}/${t.pages} trang (${pct}%) · học xong ${t.chapters}/${chapters.length} chương
      <span class="prog-bar big"><i style="width:${pct}%"></i></span>`;
  });
}
