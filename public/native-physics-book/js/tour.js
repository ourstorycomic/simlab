// Hướng dẫn sử dụng lần đầu vào trang sách (KHÔNG chạy ở kệ sách).
// Lớp phủ tối + "đèn rọi" khoét đúng vùng đang giới thiệu + thẻ kính có Tiếp / Trước / Bỏ qua.
// main.js gọi maybeStartTour() sau khi lật vào trang đầu tiên; xem lại: Tùy chỉnh › Hướng dẫn (startTour()).
// Đã xem (hoặc bỏ qua) thì ghi localStorage 'tourDone' — tăng TOUR_VERSION khi đổi nội dung để mọi người xem lại.
const TOUR_VERSION = '2'; // 2: gộp thanh dưới thành 1 bước, hướng dẫn chi tiết từng mục Tùy chỉnh
const KEY = 'tourDone';
const $ = (s) => document.querySelector(s);

const visible = (el) => {
  if (!el || el.hidden) return false;
  const r = el.getBoundingClientRect();
  return r.width > 4 && r.height > 4 && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).opacity !== '0';
};
// hình chữ nhật bao quanh nhiều phần tử (vd. hai nút lật trang)
function union(...els) {
  const rs = els.filter(visible).map((e) => e.getBoundingClientRect());
  if (!rs.length) return null;
  const l = Math.min(...rs.map((r) => r.left)), t = Math.min(...rs.map((r) => r.top));
  const r = Math.max(...rs.map((x) => x.right)), b = Math.max(...rs.map((x) => x.bottom));
  return { left: l, top: t, width: r - l, height: b - t };
}
const clampRect = (r) => {
  if (!r) return null;
  const top = Math.max(8, r.top), left = Math.max(8, r.left);
  const bottom = Math.min(innerHeight - 8, r.top + r.height), right = Math.min(innerWidth - 8, r.left + r.width);
  return bottom - top > 10 && right - left > 10 ? { left, top, width: right - left, height: bottom - top } : null;
};

/* các bước; target() trả về hình chữ nhật cần rọi (null = thẻ ở giữa màn hình, bước bị bỏ nếu skipIfNone) */
function steps({ stage, trial }) {
  const flat = () => document.body.classList.contains('flat');
  const leafRect = () => {
    const el = stage?.leaf;
    return el && visible(el) ? el.getBoundingClientRect() : null;
  };
  return [
    {
      title: 'Chào mừng bạn đến với SuperBook! 👋',
      html: 'Mỗi trải trang của sách có <b>hai nửa</b>: bên trái là <b>kiến thức</b>, bên phải là <b>mô hình 3D</b> để bạn tự tay thử. Hướng dẫn này chỉ mất chừng một phút.',
    },
    {
      title: 'Trang trái · Kiến thức',
      html: 'Đọc bài học ở đây; <b>cuộn chuột</b> (hoặc vuốt) để xem tiếp. Lướt tới cuối trang và dừng một chút là trang được tính <b>✓ Đã đọc</b>.<br>Gặp phiếu <b>"Dự đoán trước khi xem"</b>, hãy chọn đáp án trước rồi mới chạy mô hình.',
      target: () => (flat() ? clampRect($('#flat-page')?.getBoundingClientRect()) : clampRect(leafRect())),
    },
    {
      title: 'Trang phải · Mô hình 3D',
      html: '<b>Kéo</b> để xoay, <b>cuộn</b> (hoặc chụm hai ngón) để phóng to, <b>chạm vào đồ vật</b> để xem giải thích.',
      target: () => {
        if (flat()) return clampRect($('#stage-wrap')?.getBoundingClientRect());
        const r = leafRect();
        return r ? clampRect({ left: r.right + r.width * 0.12, top: r.top, width: r.width * 1.02, height: r.height }) : null;
      },
    },
    {
      title: 'Nút hoạt cảnh',
      html: 'Bấm các nút này để mô hình <b>chạy từng bước</b>: gửi gói tin, chạy Python, lọc bảng dữ liệu…',
      target: () => { const el = $('#stage-controls'); return el && el.children.length ? clampRect(union(el)) : null; },
      skipIfNone: true,
    },
    {
      title: 'Thông báo',
      html: 'Khi mô hình chạy, thẻ ở góc phải giải thích <b>chuyện gì đang xảy ra</b>. Thẻ tự thu gọn sau vài giây — bấm để mở lại; nút có hình con mắt để <b>ẩn / hiện</b> thông báo.',
      target: () => clampRect(union($('.side-cards'))),
      skipIfNone: true,
    },
    // thanh dưới: gộp làm MỘT bước (người dùng yêu cầu bớt bước), liệt kê ngắn từng nút từ trái sang phải
    {
      title: 'Thanh điều khiển',
      html: `<ul class="tour-list">
        <li><b>Kệ sách</b> — về chọn môn khác (sách nhớ trang đang đọc)</li>
        <li><b>Mục lục</b> — mọi chương, trang đã đọc có ✓${trial ? '; chương 🔒 mở khi mua sách' : ''}</li>
        <li><b>‹ ›</b> — lật trang (hoặc phím ← →)</li>
        <li><b>Nút xem</b> — phóng to chữ · phóng to mô hình · cả cuốn sách</li>
        <li><b>Loa</b> bật/tắt âm thanh</li></ul>`,
      target: () => clampRect(union($('#bar'))),
    },
    // TÙY CHỈNH: mở bảng thật, rọi từng mục và sổ sẵn mục đó (panel / section do startTour điều khiển)
    {
      title: 'Tùy chỉnh',
      html: 'Nút <b>Tùy chỉnh</b> mở bảng cài đặt riêng của bạn (lưu lại trên trình duyệt này). Mình mở thử để xem từng mục nhé →',
      target: () => clampRect(union($('.settings-wrap'))),
    },
    {
      title: 'Đồng hồ học tập ⏰',
      html: `Học tập trung theo lượt: chỉnh <b>thời gian học</b> (5–90 phút) và <b>nghỉ</b> (1–30 phút) bằng nút <b>− +</b>, rồi bấm
        <b>Bắt đầu học</b>. Đồng hồ nhỏ hiện cạnh nút Tùy chỉnh — bấm vào để tạm dừng. Hết giờ có <b>tiếng chuông</b> và thông báo,
        tự chuyển sang lượt nghỉ / học; tải lại trang vẫn đếm đúng.`,
      panel: true, section: 'timer',
    },
    {
      title: 'Tiến độ học 📈',
      html: `Số trang đã đọc của từng chương — bấm tên chương để tới ngay. Trang được tính đã đọc khi bạn lướt tới cuối phần lý thuyết.
        Đã đăng nhập thì tiến độ <b>lưu theo tài khoản</b>, sang máy khác vẫn còn. <b>Xoá tiến độ</b> để học lại từ đầu.`,
      panel: true, section: 'progress',
    },
    {
      title: 'Phong cảnh quanh sách 🏡',
      html: 'Chọn khung cảnh đặt cuốn sách: <b>Bàn học</b> buổi chiều, <b>Thành phố</b> (mỗi chương một khu phố), hoặc <b>Trống</b> — chỉ mặt bàn gỗ, nhẹ máy nhất.',
      panel: true, section: 'scenery',
    },
    {
      title: 'Âm thanh nền 🎧',
      html: `Bật <b>Tiếng mưa</b>, <b>Lửa lò sưởi</b>, <b>Nhạc lofi</b> — bật được nhiều cái cùng lúc, kéo thanh <b>Âm lượng</b> cho vừa.
        Nút loa ở thanh dưới tắt luôn cả âm nền. Lựa chọn được nhớ cho lần sau.`,
      panel: true, section: 'ambient',
    },
    {
      title: 'Hiệu năng ⚡',
      html: `<b>Tự động</b> (nên dùng) tự nhận biết máy yếu. Sách giật, máy nóng? Chọn <b>Máy yếu</b>: bỏ bóng đổ, bỏ hiệu ứng kính mờ và
        tạm ẩn phong cảnh để chạy mượt hơn. Máy khoẻ thì chọn <b>Đẹp nhất</b>.`,
      panel: true, section: 'perf',
    },
    {
      title: 'Xem lại hướng dẫn',
      html: 'Quên cách dùng? Vào <b>Tùy chỉnh › Hướng dẫn</b> và bấm <b>Xem lại hướng dẫn</b> bất cứ lúc nào.',
      panel: true, section: 'help',
    },
    {
      title: 'Sẵn sàng rồi! 🎓',
      html: 'Chúc bạn học vui và ôn thi thật tốt. Bắt đầu với trang đang mở nhé!',
      last: true,
    },
  ];
}

let running = null;

/** Chạy hướng dẫn. ctx = { stage, trial } */
export function startTour(ctx = {}) {
  if (running) return;
  const all = steps(ctx);
  const root = document.createElement('div');
  root.className = 'tour';
  root.innerHTML = `<div class="tour-dim"></div><div class="tour-hole"></div>
    <div class="tour-card" role="dialog" aria-modal="true" aria-live="polite">
      <div class="tour-step"></div><h3 class="tour-title"></h3><div class="tour-body"></div>
      <div class="tour-dots"></div>
      <div class="tour-acts"><button type="button" class="tour-skip">Bỏ qua</button><span></span>
        <button type="button" class="tour-prev">← Trước</button><button type="button" class="tour-next">Tiếp →</button></div>
    </div>`;
  document.body.append(root);
  const hole = root.querySelector('.tour-hole'), dim = root.querySelector('.tour-dim'), card = root.querySelector('.tour-card');
  // tấm phủ tối khoét một lỗ chữ nhật: vòng ngoài theo chiều kim đồng hồ, vòng trong ngược lại (cùng số đỉnh → chuyển động mượt)
  const cut = (l, t, w, h) => {
    const r = l + w, b = t + h;
    dim.style.clipPath = `polygon(0px 0px, 100% 0px, 100% 100%, 0px 100%, 0px 0px, ${l}px ${t}px, ${l}px ${b}px, ${r}px ${b}px, ${r}px ${t}px, ${l}px ${t}px)`;
  };
  let list = [], i = 0;

  /* ---- bảng Tùy chỉnh: bước có panel → mở bảng; section → sổ đúng mục đó; kết thúc → trả bảng về như cũ ---- */
  const panelEl = () => $('.settings-panel');
  const secEl = (id) => document.querySelector(`.set-sec[data-id="${id}"]`);
  const panelWasOpen = !!panelEl() && !panelEl().hidden;
  const secWasOpen = new Map([...document.querySelectorAll('.set-sec')].map((e) => [e, e.classList.contains('open')]));
  const setPanel = (on) => { const p = panelEl(); if (p && p.hidden === on) $('.settings-btn')?.click(); };
  const openSection = (id) => document.querySelectorAll('.set-sec').forEach((e) => {
    const o = e.dataset.id === id;
    e.classList.toggle('open', o);
    e.querySelector('.set-sec-head')?.setAttribute('aria-expanded', String(o));
  });
  const restoreSettings = () => {
    secWasOpen.forEach((o, e) => { e.classList.toggle('open', o); e.querySelector('.set-sec-head')?.setAttribute('aria-expanded', String(o)); });
    setPanel(panelWasOpen);
  };
  // bước Tùy chỉnh rọi vào cả mục (tiêu đề + phần đã sổ ra); bảng cao quá thì cuộn mục vào tầm nhìn
  const targetOf = (s) => {
    if (s.section) {
      const e = secEl(s.section);
      if (!e || panelEl()?.hidden) return null;
      return clampRect(e.getBoundingClientRect());
    }
    return s.target?.() || null;
  };
  // bước nào không có vùng để rọi (và đánh dấu skipIfNone) thì bỏ; bước mục Tùy chỉnh bỏ nếu mục đó không tồn tại
  const build = () => { list = all.filter((s) => (s.section ? !!secEl(s.section) : !s.skipIfNone || s.target?.())); };
  const place = () => {
    const s = list[i];
    const r = targetOf(s);
    root.classList.toggle('center', !r);
    if (r) {
      const pad = 8;
      Object.assign(hole.style, { left: `${r.left - pad}px`, top: `${r.top - pad}px`, width: `${r.width + pad * 2}px`, height: `${r.height + pad * 2}px` });
      cut(r.left - pad, r.top - pad, r.width + pad * 2, r.height + pad * 2);
    } else {
      Object.assign(hole.style, { left: `${innerWidth / 2}px`, top: `${innerHeight / 2}px`, width: '0px', height: '0px' });
      cut(innerWidth / 2, innerHeight / 2, 0, 0);
    }
    // thẻ: dưới vùng rọi nếu đủ chỗ, không thì trên, không thì cạnh bên; luôn nằm trong màn hình
    const cw = Math.min(360, innerWidth - 24), ch = card.offsetHeight || 220, gap = 16;
    let x, y;
    if (!r) { x = (innerWidth - cw) / 2; y = (innerHeight - ch) / 2; } else if (r.top + r.height + gap + ch < innerHeight - 8) {
      x = r.left + r.width / 2 - cw / 2; y = r.top + r.height + gap;
    } else if (r.top - gap - ch > 8) {
      x = r.left + r.width / 2 - cw / 2; y = r.top - gap - ch;
    } else if (r.left + r.width + gap + cw < innerWidth - 8) {
      x = r.left + r.width + gap; y = r.top + r.height / 2 - ch / 2;
    } else if (r.left - gap - cw > 8) {
      x = r.left - gap - cw; y = r.top + r.height / 2 - ch / 2;
    } else { x = (innerWidth - cw) / 2; y = innerHeight - ch - 16; }
    card.style.width = `${cw}px`;
    card.style.left = `${Math.max(12, Math.min(innerWidth - cw - 12, x))}px`;
    card.style.top = `${Math.max(12, Math.min(innerHeight - ch - 12, y))}px`;
  };
  const show = () => {
    build();
    i = Math.max(0, Math.min(i, list.length - 1));
    const s = list[i];
    root.querySelector('.tour-step').textContent = `Hướng dẫn · ${i + 1}/${list.length}`;
    root.querySelector('.tour-title').textContent = s.title;
    root.querySelector('.tour-body').innerHTML = s.html;
    root.querySelector('.tour-dots').innerHTML = list.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    root.querySelector('.tour-prev').hidden = i === 0;
    root.querySelector('.tour-skip').hidden = !!s.last;
    root.querySelector('.tour-next').textContent = s.last ? 'Bắt đầu học' : i === 0 ? 'Bắt đầu →' : 'Tiếp →';
    card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
    setPanel(!!s.panel);
    if (s.section) {
      openSection(s.section);
      secEl(s.section)?.scrollIntoView({ block: 'nearest' });
    }
    place();
    requestAnimationFrame(place); // đo lại khi thẻ đã có chiều cao thật
    if (s.panel) setTimeout(place, 420); // mục vừa sổ ra (hoạt cảnh mở rộng ~0,3 s) → rọi lại đúng kích thước
  };
  const finish = () => {
    try { localStorage.setItem(KEY, TOUR_VERSION); } catch { /* chế độ riêng tư */ }
    removeEventListener('keydown', onKey, true);
    removeEventListener('resize', place);
    restoreSettings();
    root.classList.add('out');
    setTimeout(() => root.remove(), 280);
    running = null;
  };
  const next = () => { if (i >= list.length - 1) finish(); else { i++; show(); } };
  const prev = () => { if (i > 0) { i--; show(); } };
  // phím bắt ở pha capture để không lật trang sách phía sau
  const onKey = (e) => {
    const k = e.key;
    if (!['ArrowRight', 'ArrowLeft', 'Enter', 'Escape', ' '].includes(k)) return;
    e.preventDefault(); e.stopPropagation();
    if (k === 'Escape') finish(); else if (k === 'ArrowLeft') prev(); else next();
  };
  // bảng Tùy chỉnh tự đóng khi có pointerdown ở ngoài nó → chặn tại lớp hướng dẫn để bảng không nháy đóng/mở
  root.addEventListener('pointerdown', (e) => e.stopPropagation());
  // kính: đốm sáng theo con trỏ trên thẻ; bấm nút → lún + gợn sáng lan từ chỗ bấm (cùng kiểu với nút trong sách)
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
  card.addEventListener('pointerdown', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const r = b.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const rip = document.createElement('span');
    rip.className = 'glass-ripple';
    rip.style.left = `${x}px`; rip.style.top = `${y}px`;
    rip.style.setProperty('--rs', String((Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2.4) / 10));
    b.appendChild(rip);
    rip.addEventListener('animationend', () => rip.remove());
    b.classList.add('glass-press');
    setTimeout(() => b.classList.remove('glass-press'), 140);
  });
  root.querySelector('.tour-next').addEventListener('click', next);
  root.querySelector('.tour-prev').addEventListener('click', prev);
  root.querySelector('.tour-skip').addEventListener('click', finish);
  addEventListener('keydown', onKey, true);
  addEventListener('resize', place);
  running = { finish };
  show();
}

/** Lần đầu vào trang sách trên trình duyệt này → tự chạy hướng dẫn (đợi trang lật xong). */
export function maybeStartTour(ctx) {
  let done = null;
  try { done = localStorage.getItem(KEY); } catch { /* chế độ riêng tư: vẫn chạy */ }
  if (done === TOUR_VERSION) return;
  setTimeout(() => {
    if (document.body.classList.contains('on-shelf')) return; // đã quay về kệ
    startTour(ctx);
  }, 1600);
}
