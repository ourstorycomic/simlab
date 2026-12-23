/**
 * Bản HTML/SVG của các tờ giấy in đồ thị / bảng trên mô hình (paperGraph, paperTable, stripChart).
 * Ở điện thoại (stage.js chế độ flat) tờ giấy 3D được ẩn và bản này hiện ở dải dưới khung mô hình,
 * vẽ đúng cỡ màn hình, cùng phông với trang chữ; dữ liệu lấy từ chính đồ thị 3D nên tự cập nhật.
 *
 * Bộ công cụ gọi: const view = dock(obj, graphView({...})); rồi view.set(trạng thái) mỗi lần vẽ lại giấy.
 * Stage gọi view.show()/hide() khi đưa xuống / trả lại; chỉ vẽ khi đang hiện (gộp nhiều lần set trong một khung hình).
 */

/** Các vật 3D có bản HTML (stage.js scanFigures duyệt tập này; vật rời khỏi cảnh thì tự bị bỏ). */
export const FIGS = new Set();

/** Gắn bản HTML cho vật 3D (tờ giấy). Trả về chính view. */
export function dock(obj, view, ...also) {
  obj.userData.fig = view;
  if (also.length) obj.userData.figWith = also;   // vật đi kèm (đế giấy riêng) ẩn / hiện cùng tờ giấy
  FIGS.add(obj);
  return view;
}

const NS = 'http://www.w3.org/2000/svg';
const INK = '#23262f', MUTED = '#6b6f78', GRID = '#e4dfd3', AXIS = '#3a3d45';
let CLIP = 0; // mã clipPath riêng cho từng hình (nhiều SVG cùng trang)
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const nf = (v) => String(+(+v).toFixed(3)).replace('.', ',').replace('-', '−');
/** Màu: số 0xrrggbb hoặc chuỗi CSS. */
export const col = (c, fb = INK) => (c == null ? fb : typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c);

/** Khung chung: tiêu đề + thân; set() gộp các lần vẽ trong một khung hình, chỉ vẽ khi đang hiện. */
function baseView(title, paint) {
  const el = document.createElement('figure');
  el.className = 'fig';
  const head = document.createElement('figcaption');
  head.className = 'fig-title';
  head.textContent = title || '';
  if (!title) head.hidden = true;
  const body = document.createElement('div');
  body.className = 'fig-body';
  el.append(head, body);
  let state = null, queued = false;
  const v = {
    el, active: false,
    set(s) {
      state = s;
      if (!v.active || queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; if (v.active && state != null) paint(body, state); });
    },
    show() { v.active = true; if (state != null) paint(body, state); },
    hide() { v.active = false; },
  };
  return v;
}

/** Bề rộng vẽ (px CSS) = bề rộng khung chứa; mặc định 340 khi chưa gắn vào trang. */
const widthOf = (body) => Math.max(260, Math.round(body.clientWidth || 340));

/** Vạch chia: giữ mọi vạch lưới nhưng chỉ ghi số đủ thưa để chữ không dính nhau. */
function ticks(a, b, step, fmt, maxLabels) {
  const out = [];
  if (!(step > 0)) return out;
  for (let v = a; v <= b + step * 1e-6; v += step) out.push(+v.toFixed(9));
  const labeled = out.map((v) => fmt(v)).map((s) => s || '');
  const shown = labeled.filter(Boolean).length;
  const every = Math.max(1, Math.ceil(shown / maxLabels));
  let k = 0;
  return out.map((v, i) => {
    const s = labeled[i];
    if (!s) return { v, s: '' };
    return { v, s: k++ % every === 0 ? s : '' };
  });
}

/* =====================================================================
   ĐỒ THỊ x–y (paperGraph)
   o = { series:[{pts,color,width,dash}], marks:[{x,y,text,color}], point:{x,y}, note, hlines:[{y,color,text}], vlines:[{x,color,text}] }
   ===================================================================== */
export function graphView({ x, y, title = '', xFmt = nf, yFmt = nf }) {
  return baseView(title, (body, o) => graphInto(body, { x, y, xFmt, yFmt }, o));
}
/** Vẽ đồ thị x–y (cùng kiểu graphView) vào body — dùng được trong paint của tờ giấy vẽ tay. */
export function graphInto(body, { x, y, xFmt = nf, yFmt = nf }, o) {
  {
    const W = widthOf(body), H = Math.round(Math.min(260, Math.max(190, W * 0.62)));
    const L = 46, R = 16, T = 22, B = 40;
    const X = (v) => L + ((W - L - R) * (v - x[0])) / (x[1] - x[0]);
    const Y = (v) => H - B - ((H - T - B) * (v - y[0])) / (y[1] - y[0]);
    const cx = (v) => Math.max(L, Math.min(W - R, v)), cy = (v) => Math.max(T, Math.min(H - B, v));
    const s = [], cid = `fgc${++CLIP}`;
    const xt = ticks(x[0], x[1], x[2], xFmt, Math.max(3, Math.floor((W - L - R) / 46)));
    const yt = ticks(y[0], y[1], y[2], yFmt, 6);
    xt.forEach(({ v, s: lab }) => {
      s.push(`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${H - B}" stroke="${GRID}"/>`);
      if (lab) s.push(`<text x="${X(v)}" y="${H - B + 16}" text-anchor="middle" class="tk">${esc(lab)}</text>`);
    });
    yt.forEach(({ v, s: lab }) => {
      s.push(`<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="${GRID}"/>`);
      if (lab) s.push(`<text x="${L - 6}" y="${Y(v)}" text-anchor="end" dominant-baseline="middle" class="tk">${esc(lab)}</text>`);
    });
    const x0 = x[0] <= 0 && x[1] >= 0 ? X(0) : L, y0 = y[0] <= 0 && y[1] >= 0 ? Y(0) : H - B;
    s.push(`<path d="M${x0} ${T - 8}V${H - B}M${L} ${y0}H${W - R + 4}" stroke="${AXIS}" stroke-width="1.6" fill="none"/>`);
    s.push(`<path d="M${x0} ${T - 12}l-4 7h8z M${W - R + 8} ${y0}l-7 -4v8z" fill="${AXIS}"/>`);
    s.push(`<text x="${W - R + 6}" y="${H - 6}" text-anchor="end" class="ax">${esc(x[3])}</text>`);
    s.push(`<text x="${x0 + 8}" y="${T - 6}" class="ax">${esc(y[3])}</text>`);
    s.push(`<clipPath id="${cid}"><rect x="${L - 1}" y="${T - 1}" width="${W - L - R + 2}" height="${H - T - B + 2}"/></clipPath><g clip-path="url(#${cid})">`);
    (o.hlines || []).forEach(({ y: v, color = 'rgba(200,85,61,0.8)', text }) => {
      s.push(`<line x1="${L}" y1="${Y(v)}" x2="${W - R}" y2="${Y(v)}" stroke="${col(color)}" stroke-width="1.4" stroke-dasharray="5 4"/>`);
      if (text) s.push(`<text x="${L + 6}" y="${Y(v) - 4}" class="nt" fill="${col(color)}">${esc(text)}</text>`);
    });
    (o.vlines || []).forEach(({ x: v, color = 'rgba(42,45,51,0.55)', text }) => {
      s.push(`<line x1="${X(v)}" y1="${T}" x2="${X(v)}" y2="${H - B}" stroke="${col(color)}" stroke-width="1.4" stroke-dasharray="4 4"/>`);
      if (text) s.push(`<text x="${X(v) + 4}" y="${T + 12}" class="nt" fill="${col(color)}">${esc(text)}</text>`);
    });
    (o.series || []).forEach(({ pts, color = '#2f5a9a', width = 6, dash }) => {
      if (!pts || pts.length < 2) return;
      const d = pts.map(([a, b], i) => `${i ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(b).toFixed(1)}`).join('');
      s.push(`<path d="${d}" fill="none" stroke="${col(color)}" stroke-width="${Math.max(1.6, width * 0.38)}" stroke-linejoin="round" stroke-linecap="round"${dash ? ' stroke-dasharray="6 5"' : ''}/>`);
    });
    s.push('</g>');
    // chữ ghi chú của điểm đang xét nằm bên nào → nhãn điểm mốc trùng chỗ đặt sang bên kia, không dính nhau
    const P = o.point && [cx(X(o.point.x)), cy(Y(o.point.y))], noteLeft = P && P[0] > W * 0.58;
    (o.marks || []).forEach(({ x: a, y: b, text, color = INK }) => {
      const px = cx(X(a)), py = cy(Y(b));
      const near = P && o.note && Math.hypot(px - P[0], py - P[1]) < 14;
      const right = near ? !noteLeft : px > W - R - 40;
      s.push(`<circle cx="${px}" cy="${py}" r="3.2" fill="${col(color)}"/>`);
      if (text) s.push(`<text x="${px + (right ? -7 : 7)}" y="${py - 7}" text-anchor="${right ? 'end' : 'start'}" class="mk" fill="${col(color)}">${esc(text)}</text>`);
    });
    if (o.point) {
      const px = cx(X(o.point.x)), py = cy(Y(o.point.y));
      s.push(`<path d="M${px} ${py}V${H - B}M${px} ${py}H${L}" stroke="rgba(200,85,61,0.6)" stroke-dasharray="3 3"/>`);
      s.push(`<circle cx="${px}" cy="${py}" r="5" fill="#c8553d" stroke="#fff" stroke-width="2"/>`);
      if (o.note) {
        const right = px > W * 0.58;
        s.push(`<text x="${px + (right ? -9 : 9)}" y="${Math.max(T + 12, py - 12)}" text-anchor="${right ? 'end' : 'start'}" class="pt">${esc(o.note)}</text>`);
      }
    }
    body.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s.join('')}</svg>`;
  }
}

/* =====================================================================
   BẢNG (paperTable): rows = [[tên, giá trị, màu?], …]
   ===================================================================== */
export function tableView({ title = '' }) {
  return baseView(title, (body, rows) => {
    body.innerHTML = `<table class="fig-table">${rows.map(([a, b, c]) =>
      `<tr><td>${esc(a)}</td><td style="color:${col(c)}">${esc(b)}</td></tr>`).join('')}</table>`;
  });
}

/* =====================================================================
   ĐỒ THỊ THEO THỜI GIAN NHIỀU HÀNG (stripChart)
   s = { rows:[{name,unit,yMin,yMax,color,fmt}], data:[[[t,y]…]…], guides, marks, cur, tM, tName, tUnit, tFmt }
   ===================================================================== */
export function stripView({ title = '' }) {
  return baseView(title, (body, st) => {
    const { rows, data, guides, marks, cur, tM, tName, tUnit, tFmt } = st;
    const n = rows.length, W = widthOf(body);
    const L = 46, R = 16, T = 6, B = 34, gap = 18, ph = n > 1 ? 104 : 140;
    const H = T + n * ph + (n - 1) * gap + B;
    const X = (t) => L + ((W - L - R) * t) / tM;
    const s = [];
    rows.forEach((r, i) => {
      const top = T + i * (ph + gap), f = r.fmt || nf, c = col(r.color, INK);
      const Y = (y) => top + ph * (1 - (y - r.yMin) / (r.yMax - r.yMin));
      for (let k = 1; k <= 5; k++) s.push(`<line x1="${X((tM * k) / 5)}" y1="${top}" x2="${X((tM * k) / 5)}" y2="${top + ph}" stroke="${GRID}"/>`);
      const y0 = r.yMin < 0 && r.yMax > 0 ? Y(0) : top + ph;
      s.push(`<path d="M${L} ${top - 4}V${top + ph}M${L} ${y0}H${W - R + 4}" stroke="${AXIS}" stroke-width="1.6" fill="none"/>`);
      s.push(`<text x="${L - 6}" y="${top + 6}" text-anchor="end" dominant-baseline="middle" class="tk">${esc(f(r.yMax))}</text>`);
      s.push(`<text x="${L - 6}" y="${top + ph - 4}" text-anchor="end" dominant-baseline="middle" class="tk">${esc(f(r.yMin))}</text>`);
      if (r.yMin < 0 && r.yMax > 0) s.push(`<text x="${L - 6}" y="${y0}" text-anchor="end" dominant-baseline="middle" class="tk">0</text>`);
      s.push(`<text x="${L + 8}" y="${top + 14}" class="ax" fill="${c}">${esc(r.name)}${r.unit ? ` (${esc(r.unit)})` : ''}</text>`);
      if (guides[i]) {
        const d = guides[i].map(([t, y], k) => `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(y).toFixed(1)}`).join('');
        s.push(`<path d="${d}" fill="none" stroke="#9a9283" stroke-width="1.6" stroke-dasharray="5 4"/>`);
      }
      const dd = data[i];
      if (dd.length > 1) {
        const d = dd.map(([t, y], k) => `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Math.max(top, Math.min(top + ph, Y(y))).toFixed(1)}`).join('');
        s.push(`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`);
      }
      marks[i].forEach(({ t, y, text }) => {
        // sát trục tung / mép phải thì canh chữ về phía trong để không đè số trên trục
        const xx = X(t), anc = xx < L + 34 ? 'start' : xx > W - R - 34 ? 'end' : 'middle';
        s.push(`<text x="${anc === 'start' ? Math.max(xx, L) + 4 : xx}" y="${Math.max(top + 12, Math.min(top + ph - 2, Y(y) - 5))}" text-anchor="${anc}" class="mk" fill="${c}">${esc(text)}</text>`);
      });
    });
    const bot = T + n * ph + (n - 1) * gap;
    for (let k = 0; k <= 5; k++) s.push(`<text x="${X((tM * k) / 5)}" y="${bot + 14}" text-anchor="middle" class="tk">${esc((tFmt || nf)((tM * k) / 5))}</text>`);
    s.push(`<text x="${W - R + 4}" y="${H - 3}" text-anchor="end" class="ax">${esc(tName)} (${esc(tUnit)})</text>`);
    if (cur != null) s.push(`<line x1="${X(cur)}" y1="${T}" x2="${X(cur)}" y2="${bot}" stroke="#2f6fb0" stroke-width="1.6"/>`);
    body.innerHTML = `<svg xmlns="${NS}" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s.join('')}</svg>`;
  });
}

/* =====================================================================
   TỜ GIẤY VẼ TAY RIÊNG TỪNG TRANG (paperCard có tuỳ chọn fig)
   paperCard(w, d, { fig: { title, paint(body) } }) → mỗi lần card.draw() vẽ lại giấy thì bản HTML cũng vẽ lại;
   paint đọc thẳng biến trạng thái của trang. fig: { title, mirror: true } → hình vẽ (không phải bảng số): chép nguyên canvas.
   ===================================================================== */
export function htmlView(title, paint) { return baseView(title, (body) => paint(body)); }

/** Hình minh hoạ động (hình phóng to, trường nhìn kính hiển vi…): hiện bản chép của chính canvas, rộng hết khung. */
export function mirrorView(title, src) {
  return baseView(title, (body) => {
    let c = body.firstChild;
    if (!(c instanceof HTMLCanvasElement)) { c = document.createElement('canvas'); body.replaceChildren(c); }
    if (c.width !== src.width || c.height !== src.height) { c.width = src.width; c.height = src.height; }
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    g.drawImage(src, 0, 0);
  });
}

/** Gắn bản HTML vào tờ giấy của paperCard (dùng bên trong các bộ công cụ). Trả về hàm gọi sau mỗi lần vẽ giấy. */
export function paperFig(obj, canvas, fig) {
  if (!fig) return () => {};
  const view = dock(obj, fig.mirror ? mirrorView(fig.title || '', canvas) : htmlView(fig.title || '', fig.paint));
  view.set(true);   // vẽ ngay khi hiện, kể cả khi trang chưa gọi draw (giấy để trống lúc đầu)
  return () => view.set(true);
}

/* ---------- khối HTML dựng sẵn cho paint ---------- */
/** Bảng hai cột: rows = [[tên, giá trị, màu?, ghi chú nhỏ?], …]. */
export function kvHTML(rows) {
  return `<table class="fig-table">${rows.map(([a, b, c, sub]) =>
    `<tr><td>${esc(a)}</td><td style="color:${col(c)}">${esc(b)}${sub ? `<small>${esc(sub)}</small>` : ''}</td></tr>`).join('')}</table>`;
}
/** Bảng nhiều cột: head = [tiêu đề cột…], rows = [[ô…] | { cells, color, on }]. Cột đầu canh trái, các cột sau canh phải. */
export function gridHTML(head, rows) {
  const tr = (r) => { const o = Array.isArray(r) ? { cells: r } : r; return `<tr class="${o.on ? 'on' : ''}"${o.color ? ` style="color:${col(o.color)}"` : ''}>${o.cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`; };
  return `<table class="fig-table fig-grid">${head ? `<tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>` : ''}${rows.map(tr).join('')}</table>`;
}
/** Thanh ngang: items = [{ label, value, color, text?, sub? }], max = giá trị ứng với thanh đầy. */
export function barsHTML(items, { max, fmt = nf } = {}) {
  const M = max ?? Math.max(1e-9, ...items.map((i) => Math.abs(i.value)));
  return `<div class="fig-bars">${items.map((i) => `<div class="fb-row"><div class="fb-lab">${esc(i.label)}${i.sub ? `<small>${esc(i.sub)}</small>` : ''}</div>
    <div class="fb-track"><i style="width:${Math.max(0, Math.min(100, (100 * Math.abs(i.value)) / M)).toFixed(1)}%;background:${col(i.color, '#4f7cac')}"></i></div>
    <div class="fb-val">${esc(i.text ?? fmt(i.value))}</div></div>`).join('')}</div>`;
}
/** Các dòng chữ / phép tính: lines = [chuỗi | { text, color, big, note }]. */
export function linesHTML(lines) {
  return `<div class="fig-lines">${lines.map((l) => { const o = typeof l === 'string' ? { text: l } : l;
    return `<div class="${o.big ? 'big' : o.note ? 'note' : ''}"${o.color ? ` style="color:${col(o.color)}"` : ''}>${esc(o.text)}</div>`; }).join('')}</div>`;
}
export { esc, nf };
/** Cột đứng: items = [{ label, value, color, text? }], max; xName = tên trục ngang (in dưới). */
export function colsSVG(items, { max, xName = '', W = 320, H = 170 } = {}) {
  const M = max ?? Math.max(1e-9, ...items.map((i) => i.value || 0));
  const L = 30, R = 8, T = 16, B = 34, bw = (W - L - R) / Math.max(1, items.length);
  const s = [`<path d="M${L} ${T - 6}V${H - B}H${W - R}" stroke="${AXIS}" stroke-width="1.4" fill="none"/>`,
    `<text x="${L - 4}" y="${T}" text-anchor="end" class="tk">${esc(nf(M))}</text><text x="${L - 4}" y="${H - B}" text-anchor="end" class="tk">0</text>`];
  items.forEach((it, i) => {
    const h = ((H - T - B) * Math.max(0, it.value || 0)) / M, x = L + i * bw + bw * 0.16, w = bw * 0.68;
    s.push(`<rect x="${x.toFixed(1)}" y="${(H - B - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${col(it.color, '#4f7cac')}"/>`);
    if (it.text != null && it.text !== '') s.push(`<text x="${(x + w / 2).toFixed(1)}" y="${(H - B - h - 4).toFixed(1)}" text-anchor="middle" class="mk">${esc(it.text)}</text>`);
    s.push(`<text x="${(x + w / 2).toFixed(1)}" y="${H - B + 14}" text-anchor="middle" class="tk">${esc(it.label)}</text>`);
  });
  if (xName) s.push(`<text x="${W - R}" y="${H - 4}" text-anchor="end" class="ax">${esc(xName)}</text>`);
  return `<svg viewBox="0 0 ${W} ${H}">${s.join('')}</svg>`;
}
