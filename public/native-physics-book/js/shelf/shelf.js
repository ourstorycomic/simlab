// Kệ sách SuperBook — màn hình đầu tiên: một dãy gáy sách vô tận đứng trên kệ, cuốn đang chọn được rút ra
// và xoay 3D cho thấy bìa trước. Chạm gáy / mũi tên / thẻ nhóm môn / cuộn / kéo / phím ← → để đổi sách;
// chạm bìa (hoặc Enter) mở tờ giấy chi tiết lớn dần ra từ bìa, áp phích bìa loang ra như mực thấm.
// Toàn bộ chuyển động: một vòng requestAnimationFrame + Web Animations API; không dùng hiệu ứng mờ dần.
import { artDefs, CV_W, SP_W, ART_H } from './art.js';
import { TITLE_FONT } from './art-kit.js';
import { subjectRead } from '../progress.js';

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const SHEET_EASE = 'cubic-bezier(.76,0,.18,1)';
const TILT_Z = -4.5;
const smooth = (x) => x * x * (3 - 2 * x);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// vệt mực của áp phích (toạ độ trong ô 600 × 794) và độ trễ từng vệt
const BLOBS = [[150, 330, 0], [340, 600, 120], [250, 120, 220], [90, 760, 300], [400, 250, 360], [260, 860, 420], [230, 470, 180]]
  .map(([x, y, d]) => [Math.round(x * CV_W / 474), Math.round(y * ART_H / 900), d]);

const ARROW = (flip) => `<svg width="18" height="10" viewBox="0 0 18 10" fill="none" stroke="currentColor" stroke-width="1.2"${flip ? ' style="transform:scaleX(-1)"' : ''}><path d="M5 1 L1 5 L5 9 M1 5 H17"/></svg>`;

export function createShelf({ subjects, groups, onOpen, lastPage, offer, onBuy }) {
  const N = subjects.length, TOT = N * 3;
  const groupName = (id) => groups.find((g) => g.id === id)?.name || '';

  /* ---------- Dựng DOM ---------- */
  const root = document.createElement('div');
  root.className = 'shelf-root';
  root.innerHTML = `
  ${artDefs(subjects)}
  <header class="sb-top">
    <span></span>
    <div class="sb-logo"><span class="l1">SuperBook</span><span class="l2">ÔN THI TỐT NGHIỆP THPT</span></div>
    <div class="sb-right"><span class="lbl sb-career">${N} MÔN · BỘ SÁCH 3D</span><div class="sb-acc"></div></div>
  </header>
  <nav class="sb-tabs" aria-label="Nhóm môn">
    <span class="ind" aria-hidden="true"></span>
    <button class="lbl" data-g="">Tất cả</button>
    ${groups.map((g) => `<button class="lbl" data-g="${g.id}">${g.name}</button>`).join('')}
  </nav>
  <section class="sb-shelf" aria-label="Kệ sách SuperBook">
    <div class="sb-plank" aria-hidden="true"></div>
    <div class="stage"></div>
  </section>
  <div class="sb-cap" aria-live="polite">
    <div class="m t"></div><div class="m s lbl"></div><div class="m y"></div>
  </div>
  <button class="sb-arrow prev" aria-label="Sách trước">${ARROW(false)}</button>
  <button class="sb-arrow next" aria-label="Sách sau">${ARROW(true)}</button>
  <footer class="sb-foot"><span class="lbl">© SUPERBOOK</span><span class="lbl sb-hint">KÉO · CUỘN · ← →</span></footer>
  <div class="sb-grain" aria-hidden="true"></div>
  <div class="sb-detail" role="dialog" aria-modal="true" aria-label="Thông tin cuốn sách">
    <button class="lbl box sb-close">← Kệ sách / Esc</button>
    <div class="sb-logo dt-logo"><span class="l1">SuperBook</span><span class="l2">ÔN THI TỐT NGHIỆP THPT</span></div>
    <div class="dt-grid">
      <div class="dt-text">
        <div class="mk"><div class="lbl dt-sub"></div></div>
        <div class="mk"><h2 class="dt-title"></h2></div>
        <div class="mk"><div class="lbl dt-meta"></div></div>
        <div class="mk"><p class="dt-syn"></p></div>
        <div class="mk"><ol class="dt-ch"></ol></div>
        <div class="mk"><p class="dt-credit"></p></div>
        <div class="mk"><div class="dt-price"><span class="pr"></span><span class="lbl st"></span></div></div>
        <div class="mk"><div class="dt-acts"><button class="lbl box dt-buy" hidden></button><button class="lbl box dt-go"></button></div></div>
        <div class="mk"><p class="dt-note" hidden></p></div>
      </div>
      <div class="dt-poster">
        <svg viewBox="0 0 ${CV_W} ${ART_H}" aria-hidden="true">
          <defs>
            <filter id="sb-ink" x="-30%" y="-30%" width="160%" height="160%">
              <feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="7" result="n"/>
              <feDisplacementMap in="SourceGraphic" in2="n" scale="120" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
            <mask id="sb-inkmask" maskUnits="userSpaceOnUse" x="-200" y="-200" width="${CV_W + 400}" height="${ART_H + 400}">
              <g filter="url(#sb-ink)">${BLOBS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0" fill="#fff"/>`).join('')}</g>
            </mask>
          </defs>
          <g mask="url(#sb-inkmask)"><use class="dt-art" href="#cv-${subjects[0].id}"/></g>
        </svg>
      </div>
    </div>
  </div>
  <div class="sb-cursor" aria-hidden="true"><i class="ring"></i><i class="dot"></i><span class="lab">MỞ<br>SÁCH</span></div>`;
  document.body.append(root);

  const $ = (s) => root.querySelector(s);
  const stage = $('.stage'), shelfEl = $('.sb-shelf'), cap = $('.sb-cap');
  const tabs = $('.sb-tabs'), ind = $('.sb-tabs .ind'), detail = $('.sb-detail'), cursor = $('.sb-cursor');

  /* ---------- Sách trên kệ: 3 bản lặp để chỗ nối vòng luôn nằm ngoài màn hình ---------- */
  const tapes = [];
  for (let v = 0; v < TOT; v++) {
    const m = subjects[v % N];
    const el = document.createElement('div');
    el.className = 'tape';
    el.innerHTML = `<div class="sp"><svg viewBox="0 0 ${SP_W} ${ART_H}" preserveAspectRatio="none"><use href="#sp-${m.id}"/></svg></div>`
      + `<div class="cv"><svg viewBox="0 0 ${CV_W} ${ART_H}" preserveAspectRatio="none"><use href="#cv-${m.id}"/></svg><i class="sheen"></i></div>`;
    el.setAttribute('aria-label', m.title.replace('\n', ' '));
    stage.append(el);
    const t = { el, v, m, lift: 0, liftT: 0, sp: el.firstChild, cv: el.lastChild, shown: true };
    el.addEventListener('pointerenter', () => { hover = v; });
    el.addEventListener('pointerleave', () => { if (hover === v) hover = -1; });
    tapes.push(t);
  }

  /* ---------- Kích thước: mọi số đo suy ra từ chiều cao sách H ---------- */
  let H = 0, ws = 0, d = 0, gap = 0, W = innerWidth, VH = innerHeight;
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;left:-9999px;top:0;width:1px;height:var(--H)';
  root.append(probe);
  function measure() {
    W = innerWidth; VH = innerHeight;
    H = probe.getBoundingClientRect().height;
    ws = H * SP_W / ART_H; d = H * CV_W / ART_H; gap = H * 0.022;
    stage.style.setProperty('--ws', `${ws}px`);
    stage.style.setProperty('--d', `${d}px`);
    stage.style.setProperty('--h', `${H}px`);
    moveInd();
  }
  addEventListener('resize', measure);

  /* ---------- Trạng thái chuyển động ---------- */
  const start = Math.max(0, subjects.findIndex((m) => m.available));
  let s = start + N, T = s, hover = -1, active = -1;
  let mx = W / 2, my = VH / 2, cx = mx, cy = my, tiltX = 0, tiltY = 0, onCover = false, isOpen = false, visible = false;
  let dragging = false, dragged = false, raf = 0, last = 0;
  const rel = (v) => { let r = ((v - s) % TOT + TOT) % TOT; if (r > TOT / 2) r -= TOT; return r; };
  // Vị trí từng cuốn: xếp liền nhau theo BỀ NGANG CHIẾU THỰC TẾ của hộp đang xoay (ws·cosθ + d·sinθ, lớn hơn cả d lúc xoay giữa chừng),
  // cộng chút dư cho phối cảnh và độ nghiêng; nhờ vậy cuốn đi qua không bao giờ đè lên sách bên cạnh.
  const NB = 21, xs = new Float32Array(NB * 2 + 1);
  let xBase = 0;
  const widthAt = (r) => {
    const o = smooth(Math.max(0, 1 - Math.abs(r)));
    const th = o * Math.PI / 2;
    return (ws * Math.cos(th) + d * Math.sin(th)) * 1.045 + o * 0.085 * H;
  };
  function layout() {
    xBase = Math.floor(s);
    const f = s - xBase;
    let left = 0, c0 = 0, c1 = 0;
    for (let j = -NB; j <= NB; j++) {
      const w = widthAt(xBase + j - s);
      xs[j + NB] = left + w / 2;
      if (j === 0) c0 = xs[j + NB];
      if (j === 1) c1 = xs[j + NB];
      left += w + gap;
    }
    const A = c0 * (1 - f) + c1 * f;
    for (let i = 0; i < xs.length; i++) xs[i] -= A;
  }
  const xOf = (r) => xs[Math.min(NB * 2, Math.max(0, Math.round(r + s - xBase) + NB))];

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    // lò xo kéo s về đích T (kéo tay thì bám nhanh hơn)
    const k = RM ? 1 : dragging ? 18 : 5.2;
    s += (T - s) * (RM ? 1 : 1 - Math.exp(-k * dt));
    if (Math.abs(T - s) < 1e-4) s = T;
    if (Math.abs(s) > TOT * 4) { const sh = Math.round(s / TOT) * TOT; s -= sh; T -= sh; }

    const a = ((Math.round(s) % N) + N) % N;
    if (a !== active) setActive(a, Math.sign(T - s) || 1);

    // bìa đang mở nghiêng theo con trỏ như tấm thiệp cầm trong tay
    const settled = Math.abs(T - s) < 0.3;
    const cyS = VH / 2;
    onCover = visible && !isOpen && settled && Math.abs(mx - W / 2) < 0.55 * d && Math.abs(my - cyS) < 0.55 * H;
    const tyT = onCover ? ((mx - W / 2) / (0.55 * d)) * 9 : ((mx - W / 2) / W) * 5;
    const txT = onCover ? (-(my - cyS) / (H / 2)) * 6 : 0;
    const kt = 1 - Math.exp(-7 * dt);
    tiltY += (tyT - tiltY) * kt; tiltX += (txT - tiltX) * kt;

    const lim = W / 2 + 1.5 * d;
    layout();
    for (const t of tapes) {
      const r = rel(t.v), x = xOf(r);
      if (Math.abs(x) > lim) { if (t.shown) { t.el.style.visibility = 'hidden'; t.shown = false; } continue; }
      if (!t.shown) { t.el.style.visibility = ''; t.shown = true; }
      const o = smooth(Math.max(0, 1 - Math.abs(r)));
      t.liftT = hover === t.v && Math.abs(r) > 0.5 && !isOpen ? 1 : 0;
      t.lift += (t.liftT - t.lift) * (RM ? 1 : 1 - Math.exp(-12 * dt));
      const y = -o * 0.025 * H - t.lift * 0.045 * H;
      t.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${(o * 0.2 * H).toFixed(2)}px) rotateZ(${(TILT_Z * o).toFixed(3)}deg) rotateX(${(tiltX * o).toFixed(3)}deg) rotateY(${(-90 * o + tiltY * o).toFixed(3)}deg)`;
      t.el.style.zIndex = String(Math.round(100 - Math.abs(r) * 4));
      t.sp.style.setProperty('--shade', (o * 0.55).toFixed(3));
      t.cv.style.setProperty('--shade', ((1 - o) * 0.5).toFixed(3));
      // mặt kính trên bìa: đốm phản chiếu đi theo con trỏ, sáng rõ khi rê lên bìa
      const gl = o > 0.02 ? o * (onCover ? 1 : 0.5) : 0;
      if (gl || t.gl) {
        t.gl = gl;
        t.cv.style.setProperty('--gl', gl.toFixed(3));
        if (gl) {
          t.cv.style.setProperty('--gx', `${Math.max(-20, Math.min(120, 50 + ((mx - W / 2) / d) * 70)).toFixed(1)}%`);
          t.cv.style.setProperty('--gy', `${Math.max(-20, Math.min(120, 50 + ((my - VH / 2) / H) * 70)).toFixed(1)}%`);
        }
      }
    }

    // con trỏ riêng bám theo chuột (mượt hàm mũ)
    const kc = 1 - Math.exp(-16 * dt);
    cx += (mx - cx) * kc; cy += (my - cy) * kc;
    cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
    const overBtn = !isOpen && !!hoverEl?.closest?.('button, a') && !hoverEl.closest('.sb-shelf');
    const overSpine = !isOpen && hover >= 0 && Math.abs(rel(hover)) > 0.5;
    cursor.classList.toggle('open', onCover);
    cursor.classList.toggle('spine', !onCover && overSpine);
    cursor.classList.toggle('btn', !onCover && !overSpine && (overBtn || (isOpen && !!hoverEl?.closest?.('button, a'))));
  }

  /* ---------- Chú thích dưới kệ: chữ trượt qua mặt nạ ---------- */
  const lines = [...cap.querySelectorAll('.m')];
  function swapLine(mask, html, dir) {
    const span = document.createElement('span');
    span.innerHTML = html;
    if (RM || !mask.firstChild) { mask.replaceChildren(span); return; }
    span.style.position = 'absolute'; span.style.left = '0'; span.style.right = '0'; span.style.top = '0';
    mask.append(span);
    span.animate([{ transform: `translateY(${dir * 105}%)` }, { transform: 'translateY(0)' }], { duration: 650, easing: EASE, fill: 'both' })
      .finished.then(() => { span.style.position = ''; }).catch(() => {});
    [...mask.children].forEach((old) => {
      if (old === span || old.dataset.leaving) return;
      old.dataset.leaving = '1';
      const from = getComputedStyle(old).transform;
      old.animate([{ transform: from === 'none' ? 'translateY(0)' : from }, { transform: `translateY(${-dir * 105}%)` }], { duration: 650, easing: EASE, fill: 'both' })
        .finished.then(() => old.remove()).catch(() => old.remove());
      // vùng mặt nạ giữ chiều cao theo dòng mới
      old.style.position = 'absolute'; old.style.left = '0'; old.style.right = '0'; old.style.top = '0';
    });
    span.style.position = '';
  }
  function setActive(a, dir) {
    active = a;
    const m = subjects[a];
    swapLine(lines[0], esc(m.title.replace('\n', ' ')), dir);
    swapLine(lines[1], `${esc(m.en)} / ${esc(groupName(m.group))}`, dir);
    swapLine(lines[2], m.available ? `${m.chapters.length} CHƯƠNG · ${m.pages} TRẢI TRANG` : 'SẮP RA MẮT', dir);
    root.style.setProperty('--accent', m.cloth);
    // tên môn ở chú thích + trang chi tiết dùng đúng phông tựa trên bìa của môn
    const f = TITLE_FONT[m.emblem] || TITLE_FONT.tin;
    root.style.setProperty('--tf', `'${f[0]}'`);
    root.style.setProperty('--tf-w', String(f[1]));
    root.style.setProperty('--tf-st', f[2]);
    moveInd();
    // vệt sáng lướt chéo qua mặt kính bìa khi cuốn sách vừa xoay ra
    if (!RM) {
      const t = tapes.filter((x) => x.v % N === a).sort((p, q) => Math.abs(rel(p.v)) - Math.abs(rel(q.v)))[0];
      t?.cv.querySelector('.sheen')?.animate(
        [{ transform: 'translateX(-130%) skewX(-18deg)' }, { transform: 'translateX(330%) skewX(-18deg)' }],
        { duration: 1200, delay: 380, easing: EASE, fill: 'backwards' });
    }
  }
  function moveInd() {
    if (active < 0) return;
    const b = tabs.querySelector(`[data-g="${subjects[active].group}"]`);
    tabs.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b));
    if (b) { ind.style.width = `${b.offsetWidth}px`; ind.style.transform = `translateX(${b.offsetLeft}px)`; }
  }
  // Đo lại khi phông chữ tải xong / đổi cỡ màn hình — nếu không nền thẻ đang chọn lệch khỏi nút
  if (window.ResizeObserver) new ResizeObserver(() => moveInd()).observe(tabs);
  document.fonts?.ready.then(() => moveInd());

  /* ---------- Điều khiển ---------- */
  const go = (i) => { // tới sách thứ i theo đường ngắn nhất quanh vòng
    const cur = ((Math.round(T) % N) + N) % N;
    let dlt = i - cur; if (dlt > N / 2) dlt -= N; if (dlt < -N / 2) dlt += N;
    T = Math.round(T) + dlt;
  };
  tabs.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const i = b.dataset.g ? subjects.findIndex((m) => m.group === b.dataset.g) : 0;
    if (i >= 0) go(i);
  });
  $('.prev').addEventListener('click', () => { T = Math.round(T) - 1; });
  $('.next').addEventListener('click', () => { T = Math.round(T) + 1; });
  $('.sb-close').addEventListener('click', () => closeDetail());
  $('.dt-go').addEventListener('click', () => {
    const m = subjects[active];
    if (!m.available) return;
    $('.dt-go').classList.add('busy');
    $('.dt-go').innerHTML = 'Đang mở sách…';
    onOpen(m);
  });
  // "Mua sách": app.js lo phần tài khoản + tạo đơn payOS; ở đây chỉ hiện trạng thái nút và lỗi
  $('.dt-buy').addEventListener('click', async () => {
    const m = subjects[active], b = $('.dt-buy'), note = $('.dt-note');
    if (!onBuy) return;
    b.classList.add('busy'); b.textContent = 'Đang tạo đơn…'; note.hidden = true;
    try { await onBuy(m); } catch (e) {
      note.textContent = e.message; note.hidden = false;
      b.classList.remove('busy'); fillBuy(m);
    }
  });

  addEventListener('keydown', (e) => {
    if (!visible) return;
    if (e.key === 'Escape' && isOpen) { closeDetail(); return; }
    if (isOpen) return;
    if (e.key === 'ArrowLeft') { T = Math.round(T) - 1; e.preventDefault(); }
    if (e.key === 'ArrowRight') { T = Math.round(T) + 1; e.preventDefault(); }
    if (e.key === 'Enter' && (e.target === document.body || e.target.closest?.('.sb-shelf'))) openDetail();
  });

  let wheelTimer = 0;
  root.addEventListener('wheel', (e) => {
    if (isOpen) return;
    e.preventDefault();
    const dl = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    T += (dl / (ws + gap)) * 0.5;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { T = Math.round(T); }, 160);
  }, { passive: false });

  // Bấm vào bìa cuốn đang mở → mở trang chi tiết; bấm gáy cuốn khác → trượt cuốn đó ra giữa.
  // Xử lý ở cấp cả kệ, không gắn vào từng cuốn: bìa nghiêng theo con trỏ nên giữa lúc nhấn và nhả, phần tử dưới
  // con trỏ có thể đổi (ra mép bìa, sang cuốn bên cạnh) → sự kiện click bị trả về phần tử cha chung và mất.
  // Vì vậy ngoài việc tìm cuốn theo phần tử, còn kiểm tra theo toạ độ: nằm trong khung bìa ở giữa = mở chi tiết.
  const activate = (e) => {
    if (dragged || isOpen || !visible) return;
    const el = e.target.closest?.('.tape');
    let t = el && tapes.find((x) => x.el === el);
    if (!t && e.target.closest?.('.sb-shelf')) { // bấm vào khe giữa hai gáy / dưới chân sách: chọn cuốn có tâm gần nhất theo chiều ngang
      let best = Infinity;
      for (const x of tapes) { const dx = Math.abs(W / 2 + xOf(rel(x.v)) - e.clientX); if (dx < best && dx < ws + gap) { best = dx; t = x; } }
    }
    const inCover = Math.abs(e.clientX - W / 2) < 0.55 * d && Math.abs(e.clientY - VH / 2) < 0.55 * H;
    if (inCover && Math.abs(T - s) < 0.5) { openDetail(); return; }
    if (t) { const r = rel(t.v); if (Math.abs(r) < 0.5) openDetail(); else T = Math.round(T + r); }
  };
  shelfEl.addEventListener('click', activate);
  let x0 = 0, T0 = 0, down = false;
  shelfEl.addEventListener('pointerdown', (e) => { down = true; dragged = false; x0 = e.clientX; T0 = T; });
  addEventListener('pointermove', (e) => {
    mx = e.clientX; my = e.clientY; hoverEl = e.target;
    // kính: đốm sáng theo con trỏ trên nút / thẻ / áp phích bìa
    const g = e.target.closest?.('.box, .sb-arrow, .sb-tabs, .dt-poster');
    if (g) {
      const r = g.getBoundingClientRect(), pct = g.classList.contains('dt-poster');
      const x = e.clientX - r.left, y = e.clientY - r.top;
      g.style.setProperty(pct ? '--gx' : '--mx', pct ? `${(x / r.width) * 100}%` : `${x}px`);
      g.style.setProperty(pct ? '--gy' : '--my', pct ? `${(y / r.height) * 100}%` : `${y}px`);
    }
    if (!down) return;
    const dx = e.clientX - x0;
    if (!dragging && Math.abs(dx) > 8) { dragging = true; dragged = true; }
    if (dragging) T = T0 - dx / (ws + gap);
  }, { passive: true });
  addEventListener('pointerup', () => {
    if (dragging) T = Math.round(T);
    down = false; dragging = false;
    setTimeout(() => { dragged = false; }, 0); // chặn cú bấm ngay sau khi kéo
  });
  let hoverEl = null;
  // kính: ấn vào nút → lún xuống + gợn sáng lan ra từ chỗ bấm (dùng .glass-ripple của style.css)
  root.addEventListener('pointerdown', (e) => {
    const el = e.target.closest?.('.box, .sb-arrow, .sb-tabs button');
    if (!el || el.disabled) return;
    const r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    if (!RM) {
      const rip = document.createElement('span');
      rip.className = 'glass-ripple';
      rip.style.left = `${x}px`; rip.style.top = `${y}px`;
      rip.style.setProperty('--rs', String((Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2.4) / 10));
      (el.closest('.sb-tabs') || el).appendChild(rip);
      if (el.closest('.sb-tabs')) { rip.style.left = `${e.clientX - el.parentElement.getBoundingClientRect().left}px`; rip.style.top = `${e.clientY - el.parentElement.getBoundingClientRect().top}px`; }
      rip.addEventListener('animationend', () => rip.remove());
    }
    el.classList.add('glass-press');
    setTimeout(() => el.classList.remove('glass-press'), 140);
  }, { passive: true });

  /* ---------- Trang chi tiết: tờ giấy lớn ra từ bìa ---------- */
  const circles = [...root.querySelectorAll('#sb-inkmask circle')];
  let inkRaf = 0;
  function coverRect() {
    const t = tapes.find((x) => Math.abs(rel(x.v)) < 0.5 && x.shown);
    return (t ? t.cv : stage).getBoundingClientRect();
  }
  const insetOf = (r) => `inset(${r.top}px ${W - r.right}px ${VH - r.bottom}px ${r.left}px round 3px)`;

  function fillDetail(m) {
    $('.dt-sub').textContent = `${m.en} / ${groupName(m.group)}`;
    $('.dt-title').textContent = m.title.replace('\n', ' ');
    $('.dt-meta').textContent = m.available
      ? `${m.grade} / ${m.chapters.length} chương / ${m.pages} trải trang`
      : `${m.grade} / Sắp ra mắt`;
    $('.dt-syn').textContent = m.summary;
    $('.dt-ch').innerHTML = (m.chapters || []).map((c) => `<li>${esc(c)}</li>`).join('');
    $('.dt-ch').parentElement.hidden = !m.chapters?.length;
    const read = m.available ? subjectRead(m.id) : 0;
    $('.dt-credit').textContent = m.available
      ? (read ? `Bạn đã đọc ${read}/${m.pages} trải trang.` : 'Bộ sách giáo khoa tương tác SuperBook.')
      : 'Đang biên soạn.';
    const btn = $('.dt-go');
    btn.classList.remove('busy');
    btn.disabled = !m.available;
    btn.innerHTML = m.available ? 'Mở sách' : 'Sắp ra mắt'; // hiện bìa sách đóng, chạm bìa mới lật vào trang đọc dở
    $('.dt-art').setAttribute('href', `#cv-${m.id}`);
    $('.dt-note').hidden = true;
    fillBuy(m);
  }

  // giá + nút mua (offer(m) do app.js cung cấp: { price, owned } — giá lấy từ máy chủ)
  const vnd = (n) => `${Number(n).toLocaleString('vi-VN')} đ`;
  // giá 0 đ = MIỄN PHÍ (ai cũng đọc trọn bộ); chưa sở hữu sách có giá → nút "Đọc thử" + "Mua sách"
  function fillBuy(m) {
    const o = (m.available && offer?.(m)) || {};
    const box = $('.dt-price'), b = $('.dt-buy'), go = $('.dt-go');
    const free = o.price === 0, priced = o.price > 0 && !o.owned;
    box.parentElement.hidden = o.price == null && !o.owned;
    box.classList.toggle('owned', !!o.owned || free);
    $('.dt-price .pr').textContent = o.owned ? '✓ Đã có trong tủ sách' : free ? 'Miễn phí' : priced ? vnd(o.price) : '';
    const tri = (o.preview || []).length ? `Đọc thử chương ${o.preview.join(', ')}` : 'Chưa có chương đọc thử';
    $('.dt-price .st').textContent = o.owned ? 'Sách của bạn' : free ? 'Mọi người đều đọc được trọn bộ' : priced ? `${tri} · mua một lần, đọc mãi mãi` : '';
    b.hidden = !priced;
    b.classList.remove('busy');
    b.textContent = 'Mua sách'; // giá đã hiện to ngay phía trên
    if (m.available && priced && !go.classList.contains('busy')) go.innerHTML = 'Đọc thử';
  }

  let sheetAnim = null;
  function openDetail() {
    if (isOpen) return;
    T = Math.round(T);
    const m = subjects[((Math.round(T) % N) + N) % N];
    fillDetail(m);
    circles.forEach((c) => c.setAttribute('r', '0'));
    const r = coverRect();
    isOpen = true;
    detail.style.visibility = 'visible';
    detail.style.transformOrigin = `${(r.left + r.right) / 2}px ${(r.top + r.bottom) / 2}px`;
    const dur = RM ? 1 : 1050;
    sheetAnim?.cancel();
    sheetAnim = detail.animate([
      { clipPath: insetOf(r), transform: `rotate(${TILT_Z}deg)` },
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
    ], { duration: dur, easing: SHEET_EASE, fill: 'both' });
    detail.querySelectorAll('.mk > *').forEach((el, i) => {
      // + 30px: khung che quanh nút có lề (chỗ cho bóng đổ) nên phải đẩy xuống xa hơn mới ẩn hẳn
      el.animate([{ transform: 'translateY(calc(110% + 30px))' }, { transform: 'translateY(0)' }],
        { duration: RM ? 1 : 900, delay: RM ? 0 : 620 + i * 75, easing: EASE, fill: 'both' });
    });
    // áp phích loang ra như những vệt mực thấm trên giấy
    cancelAnimationFrame(inkRaf);
    const t0 = performance.now() + (RM ? -5000 : 520);
    const ink = (now) => {
      const el = now - t0;
      circles.forEach((c, i) => {
        const p = Math.min(1, Math.max(0, (el - BLOBS[i][2]) / 1250));
        c.setAttribute('r', String(720 * (1 - (1 - p) ** 3)));
      });
      if (el < 2400) inkRaf = requestAnimationFrame(ink);
    };
    inkRaf = requestAnimationFrame(ink);
    setTimeout(() => $('.sb-close').focus({ preventScroll: true }), RM ? 0 : 900);
  }
  function closeDetail(instant = false) {
    if (!isOpen) return;
    const r = coverRect();
    const done = () => {
      detail.style.visibility = 'hidden';
      detail.getAnimations({ subtree: true }).forEach((a) => a.cancel());
      isOpen = false;
    };
    if (instant || RM) { done(); return; }
    sheetAnim?.cancel();
    sheetAnim = detail.animate([
      { clipPath: 'inset(0px 0px 0px 0px round 0px)', transform: 'rotate(0deg)' },
      { clipPath: insetOf(r), transform: `rotate(${TILT_Z}deg)` },
    ], { duration: 850, easing: SHEET_EASE, fill: 'both' });
    // isOpen vẫn true tới khi tờ giấy thu về hẳn để bìa không nghiêng theo chuột giữa chừng
    sheetAnim.finished.then(done).catch(() => {});
  }

  /* ---------- Hiện / ẩn cả kệ (khi mở sách 3D và khi quay lại) ---------- */
  function run() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  const api = {
    get visible() { return visible; },
    show(animated = true) {
      if (visible) return;
      visible = true;
      root.hidden = false;
      document.body.classList.add('on-shelf');
      closeDetail(true);
      measure();
      run();
      if (animated && !RM) root.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, easing: SHEET_EASE });
    },
    hide(animated = true) {
      if (!visible) return;
      visible = false;
      document.body.classList.remove('on-shelf');
      const end = () => { if (!visible) { root.hidden = true; stop(); closeDetail(true); } };
      if (!animated || RM) { end(); return; }
      root.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 900, easing: SHEET_EASE, fill: 'forwards' })
        .finished.then((a) => { end(); a.cancel(); });
    },
    debug: () => ({ s, T, isOpen, dragged, dragging, down, active, visible }),
    select(id) { const i = subjects.findIndex((m) => m.id === id); if (i >= 0) { go(i); s = T; } },
  };
  root.hidden = true;
  measure();
  // nạp sẵn: trang mở ra lần đầu đã có đủ dòng chú thích
  setActive(((Math.round(s) % N) + N) % N, 1);
  return api;
}
