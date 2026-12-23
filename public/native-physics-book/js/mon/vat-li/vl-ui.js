// Khối giao diện riêng của sách Vật lí: thanh trượt điều khiển, câu trả lời ngắn (Phần III đề 2025), hình canvas "như trong đề".

/** Thanh trượt cho ctx.controls: `nhãn = <b>giá trị</b> đơn vị`. Trả phần tử có .set(v) (không phát sự kiện). */
export function rangeCtl({ label, min, max, step, value, unit = '', show = (v) => String(v), onInput }) {
  const el = document.createElement('label');
  el.className = 'ctl-group';
  el.innerHTML = `${label} = <b></b>${unit ? ' ' + unit : ''} <input type="range" min="${min}" max="${max}" step="${step}" value="${value}">`;
  const b = el.querySelector('b'), inp = el.querySelector('input');
  b.textContent = show(value);
  inp.addEventListener('input', () => { b.textContent = show(+inp.value); onInput(+inp.value); });
  el.set = (v) => { inp.value = v; b.textContent = show(v); };
  el.disable = (on) => { inp.disabled = on; };
  return el;
}

/** Câu trả lời ngắn: học sinh điền số (dấu phẩy thập phân), bấm Kiểm tra; sai số cho phép tol (tỉ lệ). */
export const shortAns = (items) => `
<div class="quiz vl-short">
  <p class="q"><b>Phần trả lời ngắn.</b> Điền số (dùng dấu phẩy thập phân), rồi bấm Kiểm tra.</p>
  ${items.map((it, i) => `
  <div class="vl-sa" data-a="${it.a}" data-tol="${it.tol ?? 0.01}">
    <p class="q"><b>Câu ${i + 1}.</b> ${it.q}</p>
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <input class="vl-sa-in" inputmode="decimal" style="width:8em;padding:4px 8px;font:inherit;border:1.5px solid #2a2d33;border-radius:8px;background:#fffdf6">
      <span>${it.unit || ''}</span>
      <button class="pill vl-sa-ok">Kiểm tra</button>
      <span class="vl-sa-res"></span>
    </div>
    <div class="feedback" hidden>${it.why}</div>
  </div>`).join('')}
</div>`;

/** Gắn sự kiện cho các ô trả lời ngắn trong trang (gọi trong scene với ctx.page). */
export function wireShort(root) {
  root.querySelectorAll('.vl-sa').forEach((box) => {
    const inp = box.querySelector('.vl-sa-in'), res = box.querySelector('.vl-sa-res'), fb = box.querySelector('.feedback');
    const check = () => {
      const v = parseFloat(String(inp.value).trim().replace(/\s/g, '').replace(',', '.'));
      const a = +box.dataset.a, tol = +box.dataset.tol;
      if (!isFinite(v)) { res.textContent = 'Hãy nhập một số.'; return; }
      const ok = Math.abs(v - a) <= Math.abs(a) * tol + 1e-9;
      res.innerHTML = ok ? '<b style="color:#3f7a4c">✓ Đúng</b>' : '<b style="color:#b2413a">✗ Chưa đúng</b>';
      fb.hidden = false;
    };
    box.querySelector('.vl-sa-ok').addEventListener('click', check);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); e.stopPropagation(); });
  });
}

/** Khung hình canvas "như trong đề" ở trang trái. */
export const figure = (id, ratio, caption) => `
<figure class="vl-fig">
  <canvas id="${id}" style="width:100%;aspect-ratio:${ratio};display:block"></canvas>
  <figcaption>${caption}</figcaption>
</figure>`;

/** Chuẩn bị canvas độ phân giải gấp đôi, trả ngữ cảnh vẽ theo toạ độ CSS W×H. */
export function fig2d(cv, W, H) {
  const dpr = 2;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  return g;
}
export const INK2D = '#2a2d33';
/** Nhãn số tròn có đường dẫn (vẽ 2D, giống callout 3D). */
export function tag2d(g, n, x, y, tx, ty) {
  g.strokeStyle = INK2D; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(tx, ty); g.stroke();
  g.fillStyle = '#fbf5e6'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK2D; g.font = '700 12px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x, y + 0.5);
  g.textBaseline = 'alphabetic';
}
/** Mũi tên 2D. */
export function arrow2d(g, x1, y1, x2, y2, color = INK2D, w = 2.5) {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 9;
  g.strokeStyle = color; g.fillStyle = color; g.lineWidth = w;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * h * 0.8, y2 - Math.sin(a) * h * 0.8); g.stroke();
  g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - h * Math.cos(a - 0.4), y2 - h * Math.sin(a - 0.4)); g.lineTo(x2 - h * Math.cos(a + 0.4), y2 - h * Math.sin(a + 0.4)); g.fill();
}
/** Hình chữ nhật gạch mặt cắt (kim loại / thuỷ tinh / cách nhiệt). */
export function hatch2d(g, x, y, w, h, kind = 'metal') {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = kind === 'glass' ? '#e4eff3' : kind === 'rubber' ? '#6b5f4f' : '#c3c9ce'; g.fillRect(x, y, w, h);
  g.strokeStyle = kind === 'glass' ? '#5f8191' : kind === 'rubber' ? '#2b2b2e' : INK2D; g.lineWidth = 1.1;
  const step = kind === 'glass' ? 12 : 6;
  for (let o = -h; o < w + h; o += step) {
    g.beginPath(); g.moveTo(x + o, y + h); g.lineTo(x + o + h, y); g.stroke();
    if (kind === 'rubber') { g.beginPath(); g.moveTo(x + o, y); g.lineTo(x + o + h, y + h); g.stroke(); }
    if (kind === 'glass') { g.beginPath(); g.moveTo(x + o + 3, y + h); g.lineTo(x + o + 3 + h, y); g.stroke(); }
  }
  g.restore(); g.strokeStyle = INK2D; g.lineWidth = 1.4; g.strokeRect(x, y, w, h);
}
