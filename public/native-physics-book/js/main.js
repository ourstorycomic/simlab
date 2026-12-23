// Phần lõi của một cuốn sách 3D (dùng chung cho mọi môn): sách, lật trang, mục lục, âm thanh.
// app.js gọi startBook(môn) một lần khi học sinh mở sách từ kệ; nội dung môn nằm ở js/mon/<môn>/.
import { Stage } from './engine/stage.js';
import { wireInteractive } from './engine/ui.js';
import { sound } from './engine/sound.js';
import { initSettings } from './settings.js';
import { progress, fillProgress, useSubject, setOwner, syncProgress } from './progress.js';
import { lockedPage } from './lock-page.js';
import { maybeStartTour } from './tour.js';
import { api } from './account/api.js';
import { coverCanvas, coverColors } from './shelf/cover-image.js';
import { busy } from './busy.js';

const $ = (s) => document.querySelector(s);

/**
 * Dựng sách của một môn. `mon` = thông tin trong js/mon/<môn>/mon.js; trả về { route(path), pause, resume }.
 * Đường dẫn trang: #/<môn>/<id-chương>/<số-trang>; route() nhận phần sau tên môn ("python/11").
 * `access` = quyền đọc do máy chủ trả (/api/access/<môn>): { full, preview:[số chương], price, loggedIn, reason }.
 */
export async function startBook(mon, access = { full: true, preview: [], price: 0, loggedIn: false }) {
// môn có loadLessons(access): chỉ tải tệp các chương được đọc (máy chủ cũng chặn tệp chương khoá); môn cũ: LESSONS tĩnh
// bìa dựng song song với việc tải mục lục + phông chữ (không xếp hàng chờ nhau)
const coverJob = coverCanvas(mon).catch(() => null);
const mod = await mon.load();
const LESSONS = mod.loadLessons ? await mod.loadLessons(access) : mod.LESSONS;
// ĐỌC THỬ: chưa có quyền đọc trọn bộ → chỉ mở mục lục + các chương trong access.preview; trang kết cũng khoá.
// L.locked = chương chỉ có tóm tắt (không tải được nội dung) → luôn hiện trang khoá.
const isLocked = (L) => L.locked || (!access.full && L.id !== 'muc-luc' && !(L.no && access.preview.includes(L.no)));
const OPEN = LESSONS.filter((l) => l.no && !isLocked(l));
async function buyBook(btn) {
  const err = stage.leaf.querySelector('.lock-err');
  if (!access.loggedIn) { location.href = `auth.html?next=${encodeURIComponent(`/tai-khoan.html?mua=${mon.id}`)}`; return; }
  btn.disabled = true; btn.textContent = 'Đang tạo đơn…';
  try { location.href = (await api('/api/orders', { subject: mon.id })).checkoutUrl; } catch (e) {
    btn.disabled = false; btn.textContent = 'Thử lại';
    if (err) { err.textContent = e.message; err.hidden = false; }
  }
}
useSubject(mon.id);
setOwner(access.userId || ''); // tiến độ theo tài khoản đang đăng nhập (khách: lưu trong trình duyệt)
syncProgress();               // kéo tiến độ từ máy chủ về; xong sẽ báo onChange để vẽ lại thanh tiến độ
const BASE = `#/${mon.id}/`;
// trang "nhà" khi chưa có trang đọc dở / đường dẫn sai: mục lục nếu môn có, không thì trang đầu của chương đầu tiên
const HOME = LESSONS.some((l) => l.id === 'muc-luc') ? 'muc-luc/1' : `${LESSONS[0].id}/1`;

// Font phải tải xong trước khi vẽ chữ lên canvas (bìa sách, nhãn 3D, biển tên phong cảnh).
// Google Fonts chia phông theo bộ chữ: phải đưa kèm chữ có dấu, nếu không chỉ bộ Latin được tải
// và chữ tiếng Việt trên canvas bị vẽ bằng phông dự phòng (lẫn phông).
const VI = 'Aaăâđêôơưếộữằẫỹ';
try {
  await Promise.all([
    document.fonts.load('400 64px "Be Vietnam Pro"', VI),
    document.fonts.load('600 64px "Be Vietnam Pro"', VI),
    document.fonts.load('700 64px "Be Vietnam Pro"', VI),
    document.fonts.load('italic 26px "Noto Serif"', VI),
    document.fonts.load('italic 700 64px "Noto Serif"', VI),
    document.fonts.load('600 26px "Noto Serif"', VI),
    document.fonts.load('700 26px "Noto Serif"', VI),
    document.fonts.load('600 26px "JetBrains Mono"', 'a<>='),
  ]);
} catch { /* vẫn chạy với font hệ thống */ }

// bìa sách 3D = hình bìa trên kệ (cùng màu mặt sau + gáy); lỗi thì dùng bìa vẽ tay cũ
const coverImage = await coverJob;
const cc = coverImage ? coverColors(mon) : {};
const stage = new Stage({
  canvas: $('#stage'),
  wrap: $('#stage-wrap'),
  cssLayer: $('#css-layer'),
  flatPage: $('#flat-page'),
  ui: { controls: $('#stage-controls'), info: $('#info-card'), status: $('#stage-status') },
  book: { ...mon, coverImage, cloth: cc.cloth || mon.cloth, spine: cc.spine || mon.spine },
});
$('#toc .toc-title').textContent = `${mon.title.replace('\n', ' ')} 3D · Ôn thi Tốt nghiệp`;

window.__stage = stage; // gỡ lỗi / kiểm tra tự động trong trình duyệt

/* ---------- Bảng Tùy chỉnh (phong cảnh; sau này: đếm giờ học, nhạc nền…) ---------- */
const CHAPTERS = LESSONS.filter((l) => l.no); // không tính mục lục, lời kết
initSettings({ stage, chapters: CHAPTERS, trial: !access.full });
// tiến độ đổi (đọc trang mới, làm xong câu hỏi, xoá tiến độ) → cập nhật mọi thanh tiến độ đang hiện
progress.onChange(() => { fillProgress(stage.leaf, CHAPTERS); fillProgress($('#toc-list'), CHAPTERS); });

/* ---------- Đánh số trang ---------- */
const FLAT = [];
const buildFlat = () => { FLAT.length = 0; LESSONS.forEach((l, li) => l.pages.forEach((_, pi) => FLAT.push({ l: li, p: pi }))); };
buildFlat();
const flatIndex = (r) => FLAT.findIndex((x) => x.l === r.l && x.p === r.p);

let cur = null;
let seq = 0; // lượt mở trang mới nhất (chương tải xong muộn mà người đọc đã đi chỗ khác thì bỏ qua)

/* ---------- Chỉ tải mã của chương khi mở tới (L.load do js/mon/<môn>/index.js gắn) ---------- */
const prefetch = (L) => { if (L?.load && !isLocked(L)) L.load().then(buildFlat); };

/** path = "<id-chương>/<số-trang>" (phần sau tên môn). */
function parse(path = location.hash.startsWith(BASE) ? location.hash.slice(BASE.length) : '') {
  const m = path.match(/^([\w-]+)(?:\/(\d+))?/);
  if (!m) return null;
  const l = LESSONS.findIndex((x) => x.id === m[1]);
  if (l < 0) return null;
  const p = Math.min(Math.max(0, (+m[2] || 1) - 1), LESSONS[l].pages.length - 1);
  return { l, p };
}
const hashOf = ({ l, p }) => `${BASE}${LESSONS[l].id}/${p + 1}`;
const go = (r) => { if (r) location.hash = hashOf(r); };

function show(r) {
  const turn = ++seq;
  const want = LESSONS[r.l];
  if (want.load && !isLocked(want)) {
    busy('Đang tải chương…');
    want.load().then(() => { buildFlat(); if (turn === seq) show(parse() || r); });
    return;
  }
  busy('');
  const dir = cur && stage.isOpen ? Math.sign(flatIndex(r) - flatIndex(cur)) : 0;
  if (!stage.isOpen) { document.body.classList.add('opened'); stage.open(); }
  // lần đầu vào trang sách trên trình duyệt này → hướng dẫn sử dụng (chờ sách mở xong); kệ sách không có hướng dẫn
  if (!show.tourChecked) { show.tourChecked = true; maybeStartTour({ stage, trial: !access.full }); }
  cur = r;
  const L = LESSONS[r.l], locked = isLocked(L);
  const P = locked ? lockedPage({ mon, L, access, open: OPEN }) : L.pages[r.p];
  progress.visit(L.id, r.p + 1, !!L.no && !locked);
  const kicker = L.no ? `Chương ${L.no} · ${L.title}` : `${mon.title.replace('\n', ' ')} 3D`;
  const multi = L.pages.length > 1 ? ` — Trang ${r.p + 1}/${L.pages.length}` : '';
  const fi = flatIndex(r);
  const html = `
    <div class="kicker">${kicker}${multi}</div>
    <h2>${P.title}</h2>
    <div class="rule"></div>
    ${P.html}
    ${L.no && !locked ? '<div class="read-mark">Lướt đến đây là đọc xong trang</div>' : ''}`;
  const ctx = stage.showPage({
    html,
    head: kicker,
    caption: P.caption?.[0] || '',
    hint: P.caption?.[1] || '',
    pageNoL: String(fi * 2 + 1),
    pageNoR: String(fi * 2 + 2),
    scene: P.scene,
  }, dir);
  wireInteractive(stage.leaf, ctx);
  // điền thẳng vào trang chữ: lần hiện đầu tiên trang chưa được CSS3D gắn vào document
  fillProgress(stage.leaf, CHAPTERS);
  watchRead();
  stage.leaf.querySelectorAll('[data-go]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    const [id, p] = a.dataset.go.split('/');
    go({ l: LESSONS.findIndex((x) => x.id === id), p: (+p || 1) - 1 });
  }));
  // mục lục khi đang đọc thử: thẻ chương bị khoá có dấu 🔒 (vẫn bấm được → trang mời mua)
  if (L.id === 'muc-luc' && !access.full) {
    stage.leaf.querySelectorAll('.lesson-card[data-go]').forEach((c) => {
      const ch = LESSONS.find((x) => x.id === c.dataset.go.split('/')[0]);
      if (!ch) return;
      c.classList.add(isLocked(ch) ? 'locked' : 'trial');
      c.insertAdjacentHTML('afterbegin', `<span class="card-lock">${isLocked(ch) ? '🔒 Cần mua sách' : 'Đọc thử'}</span>`);
    });
  }
  if (locked) {
    stage.leaf.querySelector('[data-buy]')?.addEventListener('click', (e) => buyBook(e.currentTarget));
    stage.leaf.querySelector('[data-login]')?.addEventListener('click', (e) => {
      e.preventDefault();
      location.href = `auth.html?next=${encodeURIComponent(`/${location.hash}`)}`;
    });
  }

  // Giao diện kính mờ (glass) cho thẻ trạng thái, nút điều khiển, thanh điều hướng — mọi trang
  if (!show.glassMove) {
    // đốm sáng trên mặt kính đi theo con trỏ: ghi toạ độ chuột (trong phần tử) vào --mx, --my
    show.glassMove = true;
    document.addEventListener('pointermove', (e) => {
      if (!document.body.classList.contains('glass')) return;
      const el = e.target.closest?.(':is(.stage-controls, .settings-wrap, .side-cards) .pill, .stage-status, .info-card, .ctl-group');
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
    // ấn vào mặt kính: gợn sáng lan ra từ đúng chỗ bấm
    document.addEventListener('pointerdown', (e) => {
      if (!document.body.classList.contains('glass')) return;
      const el = e.target.closest?.(':is(.stage-controls, .settings-wrap, .side-cards) .pill, .bar .icon, .stage-status, .info-card');
      if (!el || el.disabled) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const far = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
      const rip = document.createElement('span');
      rip.className = 'glass-ripple';
      rip.style.left = `${x}px`; rip.style.top = `${y}px`;
      rip.style.setProperty('--rs', String((far * 2.4) / 10));
      el.appendChild(rip);
      rip.addEventListener('animationend', () => rip.remove());
      // giữ trạng thái "lún" đủ lâu để thấy được cả khi bấm rất nhanh
      el.classList.add('glass-press');
      setTimeout(() => el.classList.remove('glass-press'), 140);
    }, { passive: true });
  }
  stage.scenery.setChapter(L.no || 0);
  $('#bar-no').textContent = L.no ? `Ch. ${L.no}` : '';
  $('#bar-title').textContent = P.title;
  $('#btn-prev').disabled = fi <= 0;
  $('#btn-next').disabled = fi >= FLAT.length - 1;
  document.title = `${P.title} · SuperBook`;
  renderToc();
  // sắp hết chương → tải sẵn chương sau
  if (r.p >= L.pages.length - 2) prefetch(LESSONS[r.l + 1]);
}

/* ---------- Đã đọc xong trang = lướt tới cuối phần lý thuyết ---------- */
// Kiểm tra mỗi 0,3 s (bắt được cả cuộn bằng chuột, kéo, phím, nội dung đổi chiều cao).
// Trang cuộn được: phải dừng ở cuối ≥ 1 s mới tính. Trang không cuộn được: tính ngay khi mở (người dùng yêu cầu).
let stopReadWatch = () => {};
function watchRead() {
  stopReadWatch();
  const leaf = stage.leaf, mark = leaf.querySelector('.read-mark');
  if (!mark) return;
  const done = () => { mark.classList.add('done'); mark.textContent = '✓ Đã đọc xong trang này'; };
  if (progress.currentRead) { done(); return; }
  const atEnd = () => {
    if (document.body.classList.contains('flat')) return leaf.getBoundingClientRect().bottom <= window.innerHeight + 40; // điện thoại: cuộn cả trang
    return leaf.scrollTop + leaf.clientHeight >= leaf.scrollHeight - 24;
  };
  // trang ngắn, không cuộn được (thấy hết phần lý thuyết ngay) → tính đã đọc luôn
  const scrollable = () => (document.body.classList.contains('flat')
    ? leaf.getBoundingClientRect().bottom > window.innerHeight + 40
    : leaf.scrollHeight > leaf.clientHeight + 24);
  let since = 0, first = true;
  const iv = setInterval(() => {
    if (document.hidden || !leaf.clientHeight) return;
    const short = first && !scrollable();
    first = false;
    if (!short) {
      if (!atEnd()) { since = 0; return; }
      since ||= performance.now();
      if (performance.now() - since < 1000) return;
    }
    if (progress.read()) sound.ok();
    done();
    stopReadWatch();
  }, 300);
  stopReadWatch = () => clearInterval(iv);
}

/* ---------- Mục lục dạng ngăn kéo ---------- */
// Mỗi chương là một hàng thu gọn; bấm mũi tên (hoặc tên chương) để sổ danh sách trang.
// Chương đang đọc tự mở sẵn; các chương người dùng tự mở được nhớ trong `tocOpen`.
const tocOpen = new Set();
function renderToc() {
  $('#toc-list').innerHTML = LESSONS.map((l, li) => {
    if (!l.no) return `<div class="toc-lesson"><a class="toc-home" href="${hashOf({ l: li, p: 0 })}">${l.title}${isLocked(l) ? ' 🔒' : ''}</a></div>`;
    const here = cur && cur.l === li;
    const open = tocOpen.has(li);
    // gọn: số chương + tên; bên phải chỉ một dấu (🔒 nếu khoá, ✓ nếu học xong, số trang đã đọc nếu đang học)
    const s = progress.chapter(l);
    const mark = isLocked(l) ? '<span class="toc-mark" title="Cần mua sách">🔒</span>'
      : s.done ? '<span class="toc-mark done" title="Đã học xong">✓</span>'
      : s.read ? `<span class="toc-mark" title="Đã đọc ${s.read}/${s.pages} trang">${s.read}/${s.pages}</span>` : '';
    return `
    <div class="toc-lesson${open ? ' open' : ''}${here ? ' here' : ''}" data-li="${li}">
      <button class="toc-chap" aria-expanded="${open}">
        <span class="toc-chap-t"><span class="toc-no">Chương ${l.no}</span>${l.title}</span>
        ${mark}
        <span class="toc-arrow" aria-hidden="true">▾</span>
      </button>
      <div class="toc-pages">
        ${l.pages.map((p, pi) => `<a href="${hashOf({ l: li, p: pi })}" class="${here && cur.p === pi ? 'cur' : ''}${progress.seen(l.id, pi + 1) ? ' seen' : ''}">${pi + 1}. ${p.title}</a>`).join('')}
      </div>
    </div>`;
  }).join('');
  fillProgress($('#toc-list'), CHAPTERS);
}
const tocBackdrop = document.createElement('div');
tocBackdrop.className = 'toc-backdrop';
tocBackdrop.hidden = true;
$('#toc').before(tocBackdrop);
function setToc(show) {
  if (show) {
    if (cur) tocOpen.add(cur.l); // mở sẵn chương đang đọc
    renderToc();
  }
  $('#toc').hidden = !show;
  tocBackdrop.hidden = !show;
  if (show) $('#toc .toc-lesson.here .cur')?.scrollIntoView({ block: 'center' });
}
$('#toc-list').addEventListener('click', (e) => {
  if (e.target.closest('a')) { setToc(false); return; }
  const btn = e.target.closest('.toc-chap');
  if (!btn) return;
  const box = btn.closest('.toc-lesson');
  const li = +box.dataset.li;
  const open = !box.classList.contains('open');
  open ? tocOpen.add(li) : tocOpen.delete(li);
  box.classList.toggle('open', open);
  btn.setAttribute('aria-expanded', open);
});
$('#btn-toc').addEventListener('click', () => setToc($('#toc').hidden));
$('#toc-close').addEventListener('click', () => setToc(false));
// Bấm ra ngoài ngăn mục lục (lên lớp nền mờ) thì đóng; lớp nền chặn cú bấm để không vô tình chạm vào sách.
tocBackdrop.addEventListener('pointerdown', (e) => { e.preventDefault(); setToc(false); });

/* ---------- Điều hướng ---------- */
const step = (d) => {
  if (!cur) return;
  const i = flatIndex(cur) + d;
  if (i >= 0 && i < FLAT.length) go(FLAT[i]);
};
$('#btn-prev').addEventListener('click', () => step(-1));
$('#btn-next').addEventListener('click', () => step(1));
window.addEventListener('keydown', (e) => {
  if (e.target.closest('input, textarea, select')) return;
  if (document.body.classList.contains('on-shelf')) return; // kệ sách đang che sách: phím thuộc về kệ
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'Escape') setToc(false);
});
// chạm bìa / nút "Mở sách" trên bìa: về trang đọc dở gần nhất (app.js lưu lastPage:<môn>), chưa có thì mục lục
const openBook = () => {
  if (parse()) { show(parse()); return; }
  let last = '';
  try { last = localStorage.getItem(`lastPage:${mon.id}`) || ''; } catch { /* chế độ riêng tư */ }
  location.hash = `${BASE}${last || HOME}`;
};
// tải sẵn chương người đọc nhiều khả năng sẽ mở: trang trong đường dẫn, không thì trang đọc dở
{
  let last = '';
  try { last = localStorage.getItem(`lastPage:${mon.id}`) || ''; } catch { /* chế độ riêng tư */ }
  const r = parse() || parse(last);
  if (r) prefetch(LESSONS[r.l]);
}
stage.onCoverPick = () => { if (!stage.isOpen) openBook(); };
$('#btn-open').addEventListener('click', openBook);

/* ---------- Góc nhìn ---------- */
$('#btn-view-text').addEventListener('click', () => stage.setView('text'));
$('#btn-view-model').addEventListener('click', () => stage.setView('model'));
$('#btn-view-book').addEventListener('click', () => stage.setView(stage.flat ? 'model' : 'book'));

// Chế độ giáo viên đã bỏ (người dùng yêu cầu 2026-12-10): ghi chú teacher() trong trang chữ luôn ẩn (.teacher { display: none }).

/* ---------- Âm thanh ---------- */
const soundBtn = $('#btn-sound');
const syncSound = () => {
  soundBtn.setAttribute('aria-pressed', String(!sound.muted));
  soundBtn.title = sound.muted ? 'Bật âm thanh' : 'Tắt âm thanh';
  soundBtn.querySelector('.wave').style.display = sound.muted ? 'none' : '';
  soundBtn.querySelector('.mute').style.display = sound.muted ? '' : 'none';
};
soundBtn.addEventListener('click', () => { sound.setMuted(!sound.muted); syncSound(); });
syncSound();

/* ---------- Giao tiếp với app.js ---------- */
return {
  /** Mở trang theo phần đường dẫn sau tên môn. Rỗng (#/<môn>) → để nguyên bìa sách đóng, chờ chạm bìa; sai → mục lục. */
  route(path) {
    // từ kệ bấm "Mở sách" / "Đọc thử": LUÔN hiện bìa sách đóng trước (sách đang mở dở thì gập lại), chạm bìa mới vào trang đọc dở
    if (!path) { seq++; busy(''); if (stage.isOpen) { document.body.classList.remove('opened'); stage.close(); cur = null; } return; }
    const r = parse(path);
    if (r) show(r); else location.replace(`${BASE}${HOME}`);
  },
  pause() { stage.pause(); },
  resume() { stage.resume(); },
};
}
