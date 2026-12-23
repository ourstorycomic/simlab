// Chương 2 — Khí lí tưởng · trang 2.8 (phương trình trạng thái + Clapeyron) và 2.9 (đồ thị các đẳng quá trình, chuyển hệ trục).
// Ba đồ thị p–V, p–T, V–T in trên giấy chạy cùng lúc với xi lanh. Số liệu đi qua vl-core.js.
import { sfx, loop } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, toK, toC, stateP, moles, gasDensity, cycle3, ATM, MOLAR, R } from './vl-core.js';
import { bench, arrow, shot } from './mem-kit.js';
import { rangeCtl } from './vl-ui.js';
import { ic } from './icons.js';
import { gasCyl, hotplate, easelBoard, paperGraph, sfxK, V3 } from './khi-mem.js';

/** Ba đồ thị in trên giấy trước bàn: p–V, p–T, V–T (p atm, V cm³, T K) — vẽ lại 2026-11-30 bằng paperGraph (khi-mem). */
const B0 = 0.07;
function stateGraphs(ctx, { Vmax, pmax, Tmax, pStep = 1, VStep = 200, TStep = 200 }) {
  const lab = (st) => (v) => (Math.abs(v / st - Math.round(v / st)) > 1e-6 ? '' : String(+v.toFixed(3)).replace('.', ','));
  const mk = (x, ax, ay, title) => {
    const p = paperGraph({ w: 1.7, d: 0.86, x: ax, y: ay, title, xFmt: lab(ax[2] * 2), yFmt: lab(ay[2] * 2), px: 1000 });
    p.obj.position.set(x, 0.003, 2.42); ctx.add(p.obj, { pop: false });
    return p;
  };
  const pV = mk(-1.8, [0, Vmax, VStep / 2, 'V (cm³)'], [0, pmax, pStep / 2, 'p (atm)'], 'p – V');
  const pT = mk(0, [0, Tmax, TStep / 2, 'T (K)'], [0, pmax, pStep / 2, 'p (atm)'], 'p – T');
  const VT = mk(1.8, [0, Tmax, TStep / 2, 'T (K)'], [0, Vmax, VStep / 2, 'V (cm³)'], 'V – T');
  const C = { guide: 'rgba(47,90,154,0.42)', path: 'rgba(42,45,51,0.25)', done: '#2f5a9a' };
  /**
   * s = { p, V, T } hiện tại; trail = [[p,V,T]] đã đi; path = [[p,V,T]] đường dự kiến (nét mờ);
   * iso = { T:[…], V:[…], p:[…] } các đường đẳng nhiệt / đẳng tích / đẳng áp làm mốc (nét đứt, đi qua gốc khi kéo dài).
   * k = pV/T (atm·cm³/K) của lượng khí; marks = [{p,V,T,text}].
   */
  function draw({ s, trail = [], path = [], iso = {}, k, marks = [] }) {
    const ser = (f) => [
      { pts: path.map(f), color: C.path, width: 6, dash: [10, 8] },
      { pts: trail.map(f), color: C.done, width: 7 },
    ];
    const isoT = (iso.T || []).map((T) => ({ pts: Array.from({ length: 60 }, (_, i) => { const V = (k * T) / pmax + (i / 59) * (Vmax - (k * T) / pmax); return [V, (k * T) / V]; }), color: C.guide, width: 4, dash: [8, 8] }));
    const ray = (m, ymax) => { const x = Math.min(Tmax, ymax / m); return [[0, 0], [x, m * x]]; };
    const isoV = (iso.V || []).map((V) => ({ pts: ray(k / V, pmax), color: C.guide, width: 4, dash: [8, 8] }));
    const isoP = (iso.p || []).map((p) => ({ pts: ray(k / p, Vmax), color: C.guide, width: 4, dash: [8, 8] }));
    const mk3 = (fx) => marks.map((m) => ({ ...fx(m), text: m.text, dx: 16, dy: -18, size: 38 }));
    pV.draw({ series: [...isoT, ...ser(([p, V]) => [V, p])], point: { x: s.V, y: s.p }, marks: mk3((m) => ({ x: m.V, y: m.p })) });
    pT.draw({ series: [...isoV, ...ser(([p, , T]) => [T, p])], point: { x: s.T, y: s.p }, marks: mk3((m) => ({ x: m.T, y: m.p })) });
    VT.draw({ series: [...isoP, ...ser(([, V, T]) => [T, V])], point: { x: s.T, y: s.V }, marks: mk3((m) => ({ x: m.T, y: m.V })) });
  }
  return { draw, flush() { pV.flush(); pT.flush(); VT.flush(); } };
}
function heatHum(ctx) { return loop(ctx, 'hum', { rate: 50, vol: 0.35 }); }
/* ======================================================================
 * 2.8 · PHƯƠNG TRÌNH TRẠNG THÁI + PHƯƠNG TRÌNH CLAPEYRON
 * ====================================================================== */
const DE28 = { S: 100, h1: 8, p1: 1, t1: 27, p2: 4, t2: 87, M: MOLAR.air };   // cm², cm, atm, °C, atm, °C
const V1_28 = DE28.S * DE28.h1;                                                 // 800 cm³
const k28 = (DE28.p1 * V1_28) / toK(DE28.t1);                                   // atm·cm³/K
const V2_28 = (k28 * toK(DE28.t2)) / DE28.p2;                                   // 240 cm³
const n28 = moles(DE28.p1 * ATM, V1_28 * 1e-6, toK(DE28.t1));
const m28 = n28 * DE28.M;                                                       // kg
const rho1 = gasDensity(DE28.p1 * ATM, DE28.M, toK(DE28.t1));

const html28 = `
<p class="lead">Ba định luật Boyle, Charles, đẳng tích chỉ là ba trường hợp riêng. Khi <b>cả ba thông số p, V, T cùng thay đổi</b>
(lượng khí không đổi) thì dùng phương trình trạng thái.</p>

${keybox('Phương trình trạng thái khí lí tưởng', `
<div class="fx"><b>pV/T = hằng số ⇒ p₁V₁/T₁ = p₂V₂/T₂</b></div>
<p>T theo kelvin; p và V dùng đơn vị bất kì, miễn hai vế giống nhau. Chỉ đúng khi <b>lượng khí không đổi</b>.</p>`)}

${keybox('Phương trình Clapeyron', `
<div class="fx"><b>pV = nRT = (m/M)RT</b></div>
<p>Bắt buộc đơn vị SI: p (Pa), V (m³), T (K), R = 8,31 J/(mol·K), M (kg/mol). Hệ quả: khối lượng riêng <b>ρ = m/V = pM/(RT)</b>.</p>`)}

<h3>Ví dụ (Dạng 8) — dữ kiện của mô hình</h3>
<p>Xi lanh tiết diện ${DE28.S} cm² chứa không khí: <b>${DE28.p1} atm, ${fmt(V1_28, 3)} cm³ (h = ${fix(DE28.h1)} cm), ${DE28.t1} °C</b>.
Vừa ấn pit-tông vừa đun để khí tới <b>${DE28.p2} atm, ${DE28.t2} °C</b>. Tính thể tích mới.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>V₂ = p₁V₁T₂/(T₁p₂) = 1·800·360/(300·4) = <b>${fmt(V2_28, 3)} cm³</b> → h₂ = ${fix(V2_28 / DE28.S)} cm.</div>
<div><i>Cùng tỉ lệ với ví dụ trong đề: 1 atm, 10 L, 27 °C → 4 atm, 87 °C thì V₂ = 3 L.</i></div>
</div>

<h3>Ví dụ (Dạng 9)</h3>
<p>Khối lượng riêng của không khí ở 27 °C, 1 atm (M = 29 g/mol); khối lượng khí trong xi lanh 800 cm³.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>ρ = pM/(RT) = (1,013·10⁵ · 0,029) / (8,31 · 300) ≈ <b>${fix(rho1, 2)} kg/m³</b></div>
<div>n = pV/(RT) = (1,013·10⁵ · 8·10⁻⁴) / (8,31 · 300) ≈ <b>${fmt(n28, 3)} mol</b></div>
<div>m = nM ≈ <b>${fmt(m28 * 1000, 3)} g</b></div>
</div>

<h3>Lỗi thường gặp</h3>
<ul>
<li>Dùng lít hoặc atm với R = 8,31 trong pV = nRT (phải đổi ra Pa, m³).</li>
<li>M tính bằng g/mol nhưng m bằng kg → sai 1000 lần.</li>
<li>Lượng khí thay đổi (bơm thêm, xả bớt) mà vẫn dùng pV/T = hằng số.</li>
</ul>

${predict({
  q: `Đưa khí từ (${DE28.p1} atm; ${fmt(V1_28, 3)} cm³; ${DE28.t1} °C) tới ${DE28.p2} atm và ${DE28.t2} °C. Cột khí còn cao bao nhiêu?`,
  options: ['2,0 cm', '2,4 cm', `${fix((DE28.h1 * DE28.p1 * DE28.t2) / (DE28.t1 * DE28.p2))} cm`, '3,0 cm'],
  answer: 'b', run: 'tt2',
  explain: `V₂ = 800·1·360/(300·4) = 240 cm³ → h₂ = 240/100 = 2,4 cm. Đáp án 2,0 cm là chỉ dùng Boyle (quên nhiệt độ tăng); ${fix((DE28.h1 * DE28.p1 * DE28.t2) / (DE28.t1 * DE28.p2))} cm là dùng °C.`,
})}

${tf({
  stem: `Lượng không khí trong xi lanh: ${DE28.p1} atm, ${fmt(V1_28, 3)} cm³, ${DE28.t1} °C (R = 8,31 J/(mol·K), M = 29 g/mol).`,
  items: [
    { s: `Lượng khí xấp xỉ ${fmt(n28, 2)} mol.`, a: true, why: `n = 1,013·10⁵ · 8·10⁻⁴ / (8,31·300) ≈ ${fmt(n28, 3)} mol.` },
    { s: 'Có thể tính n = pV/(RT) = 1 · 800 / (8,31 · 300).', a: false, why: 'Sai đơn vị: phải đổi p = 1,013·10⁵ Pa và V = 8·10⁻⁴ m³.' },
    { s: `Ở ${DE28.p2} atm, ${DE28.t2} °C, thể tích khí là 240 cm³.`, a: true, why: 'V₂ = 800·1·360/(300·4) = 240 cm³.' },
    { s: 'Khi nén lên 4 atm và 87 °C, khối lượng riêng của khí giảm.', a: false, why: `Khối lượng không đổi, thể tích giảm từ 800 xuống 240 cm³ nên ρ tăng (${fix(rho1, 2)} → ${fix(m28 / (V2_28 * 1e-6), 2)} kg/m³).` },
  ],
})}

${teacher(`<p>Đường nét đứt trên mỗi đồ thị là "đường mốc" đi qua trạng thái hiện tại: trên p–V là đường đẳng nhiệt (hypebol) ở nhiệt độ hiện tại,
trên p–T là đường đẳng tích, trên V–T là đường đẳng áp (kéo dài qua O). Khi kéo cả hai thanh h và t, điểm trạng thái rời khỏi các đường mốc — đó là quá trình bất kì,
chỉ phương trình trạng thái mô tả được. Lực ấn thêm F = (p − pₐ)S với pₐ = 1 atm.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): xi lanh S = 100 cm² có cần + tay cầm trên bếp điện, áp kế 0–5 atm; bảng số dựng đứng bên phải
// (p, V, T, pV/T, n, ρ, lực ấn F); ba đồ thị p–V, p–T, V–T in trên giấy trước bàn chạy cùng lúc.
function scene28(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const X = -1.05, Z = 0.3;
  const hp = hotplate({ w: 1.62, d: 1.45, h: 0.17 });
  hp.obj.position.set(X, B0, Z); ctx.add(hp.obj);
  const cyl = gasCyl({ S: DE28.S, tubeCm: 10, h0: DE28.h1, K: 0.1, rod: true, rodCm: 8.2, N: 110, molR: 0.028, gauge: { max: 5, major: 1, minor: 0.2, unit: 'atm', r: 0.32 }, gaugeY: 1.05, gaugeDX: 0.45, legDown: hp.topY });
  cyl.obj.position.set(X, B0 + hp.topY, Z); ctx.add(cyl.obj);
  const fArrow = arrow(0xc8553d, { r: 0.024, head: 0.12 }); ctx.add(fArrow, { pop: false });
  const board = easelBoard({ w: 1.3, h: 0.95, legH: 0.3, title: 'Trạng thái khí' });
  board.obj.position.set(1.6, B0, 0.55); ctx.add(board.obj);
  const G = stateGraphs(ctx, { Vmax: 1000, pmax: 5, Tmax: 400, VStep: 200, pStep: 1, TStep: 100 });
  let h = DE28.h1, t = DE28.t1, busy = false, hum = null;
  const trail = [];
  const stateAt = (hh, tt) => { const V = DE28.S * hh, T = toK(tt); return [stateP(DE28.p1, V1_28, toK(DE28.t1), V, T), V, T]; };
  let last = null;   // [h, t] của điểm vết cuối cùng
  /** Ghi vết: kéo thanh trượt nhảy cóc nhiều nấc → chèn các trạng thái trung gian (bước ≤ 0,05 cm, ≤ 1 °C) cho đường cong mượt. */
  function logTrail() {
    if (last) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(h - last[0]) / 0.05, Math.abs(t - last[1]))));
      for (let i = 1; i <= n; i++) trail.push(stateAt(last[0] + ((h - last[0]) * i) / n, last[1] + ((t - last[1]) * i) / n));
    } else trail.push(stateAt(h, t));
    last = [h, t];
    if (trail.length > 6000) trail.splice(0, trail.length - 6000);
  }
  function render(log = false) {
    const V = DE28.S * h, T = toK(t), p = stateP(DE28.p1, V1_28, toK(DE28.t1), V, T);
    cyl.setH(h); cyl.gauge.set(p);
    if (log) logTrail();
    const rho = m28 / (V * 1e-6), F = (p - 1) * ATM * DE28.S * 1e-4;
    const yH = B0 + hp.topY + cyl.handleY(), fLen = Math.abs(F) > 1 ? 0.12 + Math.min(0.45, Math.abs(F) / 700) : 0;
    if (F >= 0) fArrow.aim(V3(X, yH + 0.03 + fLen, Z), V3(0, -1, 0), fLen); else fArrow.aim(V3(X, yH + 0.03, Z), V3(0, 1, 0), fLen);
    board.draw([
      ['p (áp kế)', `${fmt(p, 3)} atm`, '#9a3b2c'], ['V = S·h', `${fmt(V, 3)} cm³`], ['T = t + 273', `${fmt(T, 3)} K`],
      ['pV/T', `${fix((p * V) / T, 2)}`], ['n = pV/(RT)', `${fmt((p * ATM * V * 1e-6) / (R * T), 3)} mol`], ['ρ = m/V', `${fix(rho, 2)} kg/m³`], ['Lực ấn F', `${fmt(Math.abs(F), 3)} N`, '#c8553d'],
    ]);
    G.draw({ s: { p, V, T }, trail, iso: { T: [T], V: [V], p: [p] }, k: k28, marks: [{ p: DE28.p1, V: V1_28, T: toK(DE28.t1), text: '1' }, { p: DE28.p2, V: V2_28, T: toK(DE28.t2), text: '2' }] });
    hSl.set(+h.toFixed(1)); tSl.set(Math.round(t));
    ctx.status(`<div class="st-op">p = ${fmt(p, 3)} atm · V = ${fmt(V, 3)} cm³ · T = ${fmt(T, 3)} K</div>
      pV/T = ${fix((p * V) / T, 2)} atm·cm³/K — luôn bằng ${fix(k28, 2)} vì lượng khí không đổi.<br>
      Lực ấn thêm lên pit-tông: F = (p − pₐ)S = <b>${fmt(Math.abs(F), 3)} N</b>${F < -0.5 ? ' (phải kéo lên)' : ''}.`);
  }
  ctx.onFrame((dt) => { cyl.update(dt, 1.05 * Math.sqrt(toK(t) / 300)); hp.update(dt); G.flush(); });
  async function go(h2, t2, ms = 4500) {
    if (busy) return; busy = true;
    const a = h, b = t;
    if (t2 > b) { hp.set(0.9); sfx.toggle(true, { vol: 0.48 }); hum = heatHum(ctx); } else if (t2 < b) hp.cool(1);
    if (Math.abs(h2 - a) > 0.1) sfxK.slide(ms / 1000, 0.025, 560);
    shot(ctx, V3(X + 0.3, 1.2, Z), { zoom: 0.6, hold: 0 });
    await ctx.tween(ms, (k) => { h = a + (h2 - a) * k; t = b + (t2 - b) * k; render(true); });
    hp.set(0); hp.cool(0); hum?.stop(); hum = null;
    if (!ctx.alive) return;
    sfx.pitchOf((stateAt(h, t)[0] - DE28.p1) / (DE28.p2 - DE28.p1), { vol: 0.48 });
    shot(ctx, V3(0, 0.3, 1.9), { zoom: 0.6, hold: 2600 });
    busy = false;
  }
  async function toState2() {
    await go(V2_28 / DE28.S, DE28.t2);
    if (!ctx.alive) return;
    ctx.info('Trạng thái 2', `Áp kế <b>${fmt(DE28.p2, 2)} atm</b>, vạch chia h = <b>${fix(V2_28 / DE28.S)} cm</b> → V₂ = <b>${fmt(V2_28, 3)} cm³</b> ở ${DE28.t2} °C.<br>
      Kiểm tra: p₂V₂/T₂ = 4·240/360 = ${fix((DE28.p2 * V2_28) / toK(DE28.t2), 2)} = p₁V₁/T₁ = 1·800/300.`);
  }
  ctx.runs.tt2 = toState2;
  const hSl = rangeCtl({ label: 'h', min: 2.2, max: 8.5, step: 0.1, value: h, unit: 'cm', show: (v) => fix(v), onInput: (v) => { if (!busy) { h = v; render(true); } } });
  const tSl = rangeCtl({ label: 't', min: 0, max: 150, step: 1, value: t, unit: '°C', onInput: (v) => { if (!busy) { t = v; hp.set(v > 30 ? (v - 30) / 150 : 0); render(true); } } });
  ctx.controls([
    { label: ic('play', 'Tới trạng thái 2 (4 atm, 87 °C)'), primary: true, onClick: toState2 },
    { label: ic('pullOut', 'Trạng thái 1'), onClick: async () => { await go(DE28.h1, DE28.t1, 1500); trail.length = 0; last = null; render(); } },
    { label: ic('erase', 'Xoá vết đồ thị'), onClick: () => { if (busy) return; trail.length = 0; last = null; render(); } },
    hSl, tSl,
  ]);
  cyl.gauge.set(DE28.p1, true);
  render();
}
export const page28 = {
  title: 'Phương trình trạng thái và Clapeyron',
  caption: ['Hình 2.8. Xi lanh và ba đồ thị p–V, p–T, V–T chạy cùng lúc', 'Kéo h và t, hoặc chạy tới trạng thái 2 của đề'],
  html: html28,
  scene: scene28,
};

/* ======================================================================
 * 2.9 · ĐỒ THỊ CÁC ĐẲNG QUÁ TRÌNH — CHUYỂN HỆ TRỤC
 * ====================================================================== */
const DE29 = { S: 100, h1: 4, p1: 1, T1: 300 };          // V1 = 400 cm³
const CY = cycle3({ p1: DE29.p1, V1: DE29.S * DE29.h1, T1: DE29.T1 });
const SEG = [
  { name: '1 → 2 đẳng tích', why: 'Chốt khoá giữ pit-tông, đun nóng: V không đổi, p tăng tỉ lệ T.',
    shape: 'p–V: đoạn thẳng đứng (song song trục p) · p–T: đoạn trên đường thẳng qua O · V–T: đoạn nằm ngang (song song trục T)' },
  { name: '2 → 3 đẳng nhiệt', why: 'Rút chốt, kéo pit-tông thật chậm, dây nung bù nhiệt giữ 600 K: pV không đổi.',
    shape: 'p–V: một nhánh hypebol · p–T: đoạn thẳng đứng (song song trục p) · V–T: đoạn thẳng đứng (song song trục V)' },
  { name: '3 → 1 đẳng áp', why: 'Tắt dây nung, khí nguội dần; pit-tông tự đi xuống, áp suất giữ 1 atm: V tỉ lệ T.',
    shape: 'p–V: đoạn nằm ngang (song song trục V) · p–T: đoạn nằm ngang (song song trục T) · V–T: đoạn trên đường thẳng qua O' },
];

const html29 = `
<p class="lead">Đề hay cho một chu trình vẽ trên một hệ trục rồi hỏi: mỗi đoạn là quá trình gì, và vẽ lại trên hệ trục khác thì có dạng gì.</p>

${keybox('Nhận dạng đường trên ba hệ trục', `
<table class="vl-table">
<tr><th></th><th>p – V</th><th>p – T</th><th>V – T</th></tr>
<tr><td>Đẳng nhiệt</td><td>hypebol</td><td>song song trục p</td><td>song song trục V</td></tr>
<tr><td>Đẳng tích</td><td>song song trục p</td><td>thẳng, kéo dài qua O</td><td>song song trục T</td></tr>
<tr><td>Đẳng áp</td><td>song song trục V</td><td>song song trục T</td><td>thẳng, kéo dài qua O</td></tr>
</table>`)}

<h3>Cách làm</h3>
<ol>
<li>Với mỗi đoạn, xác định thông số nào không đổi (đoạn song song trục, hypebol, đường kéo dài qua gốc).</li>
<li>Lập bảng (p, V, T) tại các đỉnh bằng các định luật.</li>
<li>Vẽ lại trên hệ trục mới theo bảng.</li>
</ol>
<p>Đường thẳng qua gốc <b>càng dốc</b> trên V–T thì áp suất <b>càng nhỏ</b> (V/T = nR/p); trên p–T thì thể tích <b>càng nhỏ</b>.
Trên mô hình, mỗi đồ thị có hai đường mốc nét đứt cho hai giá trị (1 atm và 2 atm; 400 cm³ và 800 cm³; 300 K và 600 K).</p>

<h3>Ví dụ (Dạng 12)</h3>
<p>Trên đồ thị p–T, một đoạn thẳng kéo dài đi qua gốc O, đi từ (300 K; 1 atm) đến (600 K; 2 atm). Quá trình đó là gì, trên hệ p–V nó có dạng gì?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>p/T không đổi → <b>đẳng tích</b>. Trên p–V là đoạn thẳng <b>song song trục p</b> (thẳng đứng), từ 1 atm lên 2 atm.</div>
<div>Đó chính là đoạn 1 → 2 của chu trình bên phải.</div>
</div>

<table class="vl-table">
<tr><th>Đỉnh</th><th>p (atm)</th><th>V (cm³)</th><th>T (K)</th></tr>
${CY.S.map((s, i) => `<tr><td>${i + 1}</td><td>${fmt(s.p, 2)}</td><td>${fmt(s.V, 3)}</td><td>${fmt(s.T, 3)}</td></tr>`).join('')}
</table>

${predict({
  q: 'Đoạn 1 → 2 trên hệ p–T là đoạn thẳng kéo dài qua gốc O. Trên hệ p–V nó có dạng gì?',
  options: ['Một nhánh hypebol', 'Đoạn thẳng đứng, song song trục p', 'Đoạn nằm ngang, song song trục V', 'Đoạn thẳng kéo dài qua gốc O'],
  answer: 'b', run: 'd12',
  explain: 'p/T không đổi nghĩa là V không đổi (đẳng tích). Trên p–V, V không đổi → đoạn thẳng đứng từ 1 atm lên 2 atm ở V = 400 cm³.',
})}

${tf({
  stem: 'Với chu trình 1 → 2 → 3 → 1 trong bảng trên:',
  items: [
    { s: 'Trên hệ p–V, đoạn 2 → 3 là một nhánh hypebol.', a: true, why: 'Đẳng nhiệt ở 600 K: pV = 2·400 = 1·800 không đổi.' },
    { s: 'Trên hệ V–T, đoạn 3 → 1 nằm trên đường thẳng kéo dài đi qua gốc O.', a: true, why: 'Đẳng áp 1 atm: V/T = 800/600 = 400/300 không đổi.' },
    { s: 'Trên hệ V–T, đoạn 1 → 2 là đường thẳng kéo dài đi qua gốc O.', a: false, why: 'Đoạn 1 → 2 đẳng tích: trên V–T là đoạn song song trục T (V = 400 cm³).' },
    { s: 'Trên hệ V–T, đường đẳng áp càng dốc thì áp suất càng lớn.', a: false, why: 'V/T = nR/p: càng dốc thì p càng nhỏ — đường 1 atm dốc hơn đường 2 atm.' },
  ],
})}

${teacher(`<p>Xi lanh tiết diện ${DE29.S} cm²; V₁ = 400 cm³ (h = 4 cm), V₃ = 800 cm³ (h = 8 cm). Nhiệt độ 600 K (327 °C) chọn để số đẹp;
chỉ để minh hoạ. Đoạn đẳng nhiệt cần kéo thật chậm và có dây nung bù nhiệt; đoạn đẳng áp 3 → 1 có áp suất bằng khí quyển nên cần đẩy không chịu lực.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): xi lanh S = 100 cm² có cần + hai chốt khoá xuyên thành ống, trên bếp điện; bảng dựng đứng ghi đoạn
// đang chạy; ba đồ thị in giấy trước bàn: nét mờ là đường đi dự kiến, nét đứt là các đường mốc (300/600 K; 400/800 cm³; 1/2 atm).
function scene29(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const X = -1.05, Z = 0.3;
  const hp = hotplate({ w: 1.62, d: 1.45, h: 0.17 });
  hp.obj.position.set(X, B0, Z); ctx.add(hp.obj);
  const cyl = gasCyl({ S: DE29.S, tubeCm: 10, h0: DE29.h1, K: 0.1, rod: true, rodCm: 7, pins: true, N: 110, molR: 0.028, gauge: { max: 3, major: 1, minor: 0.1, unit: 'atm', r: 0.32 }, gaugeY: 1.05, gaugeDX: 0.45, legDown: hp.topY });
  cyl.obj.position.set(X, B0 + hp.topY, Z); ctx.add(cyl.obj);
  const board = easelBoard({ w: 1.3, h: 0.95, legH: 0.3, title: 'Đoạn đang chạy' });
  board.obj.position.set(1.6, B0, 0.55); ctx.add(board.obj);
  const G = stateGraphs(ctx, { Vmax: 1000, pmax: 2.5, Tmax: 700, VStep: 200, pStep: 0.5, TStep: 100 });
  const k = (DE29.p1 * CY.S[0].V) / DE29.T1;
  const path = [];
  for (let sg = 0; sg < 3; sg++) for (let i = 0; i <= 30; i++) { const s = CY.at(sg, i / 30); path.push([s.p, s.V, s.T]); }
  const marks = CY.S.map((s, i) => ({ ...s, text: String(i + 1) }));
  let s = CY.S[0], seg = -1, busy = false, pinK = 0, pinH = DE29.h1, hum = null;
  const trail = [];
  function render() {
    cyl.setH(s.V / DE29.S); cyl.gauge.set(s.p); cyl.setPins(pinK, pinH);
    G.draw({ s, trail, path, k, marks, iso: { T: [300, 600], V: [400, 800], p: [1, 2] } });
    board.draw([
      ['Đoạn', seg < 0 ? '—' : SEG[seg].name],
      ['p', `${fmt(s.p, 3)} atm`, '#9a3b2c'], ['V', `${fmt(s.V, 3)} cm³`], ['T', `${fmt(s.T, 3)} K`], ['t', `${fix(toC(s.T), 0)} °C`],
    ]);
  }
  ctx.onFrame((dt) => { cyl.update(dt, 1.05 * Math.sqrt(s.T / 300)); hp.update(dt); G.flush(); });
  async function runSeg(i) {
    if (busy) return; busy = true;
    const start = CY.S[i];
    if (Math.abs(s.V - start.V) > 1 || Math.abs(s.T - start.T) > 1) { trail.length = 0; s = start; }
    seg = i; render();
    ctx.status(`<div class="st-op">${SEG[i].name}</div>${SEG[i].why}<br>${SEG[i].shape}`);
    shot(ctx, V3(X + 0.2, 1.0, Z), { zoom: 0.6, hold: 0 });
    if (i === 0) {
      pinH = s.V / DE29.S;
      await ctx.tween(600, (q) => { pinK = q; render(); });
      if (!ctx.alive) return;
      sfx.latch({ vol: 0.48 }); hp.set(1); hum = heatHum(ctx);
    }
    if (i === 1) {
      await ctx.tween(600, (q) => { pinK = 1 - q; render(); });
      if (!ctx.alive) return;
      hp.set(0.55); hum = heatHum(ctx);
    }
    if (i === 1) sfxK.slide(4.2, 0.018, 520);
    if (i === 2) { hp.set(0); hp.cool(1); sfx.toggle(true, { vol: 0.45 }); sfxK.slide(4.2, 0.018, 520); }
    await ctx.tween(4200, (q) => { s = CY.at(i, q); trail.push([s.p, s.V, s.T]); render(); }, (q) => q);
    hp.set(0); hp.cool(0); hum?.stop(); hum = null;
    if (!ctx.alive) return;
    sfx.pitchOf((s.p - DE29.p1) / DE29.p1, { vol: 0.46 });
    if (i === 0) {
      await ctx.tween(400, (q) => { pinK = 1 - q; render(); });
      if (!ctx.alive) return;
      sfx.latch({ vol: 0.4 });
    }
    shot(ctx, V3(0, 0.3, 1.9), { zoom: 0.6, hold: 2400 });
    busy = false;
  }
  async function all() {
    trail.length = 0; s = CY.S[0];
    for (let i = 0; i < 3 && ctx.alive; i++) { await runSeg(i); await ctx.sleep(500); }
    if (ctx.alive) ctx.info('Hết một chu trình', 'Khí trở về trạng thái 1. Đọc lại hình dạng từng đoạn trên ba đồ thị và so với bảng nhận dạng ở trang trái.');
  }
  ctx.runs.d12 = async () => {
    await runSeg(0);
    if (ctx.alive) ctx.info('Đoạn 1 → 2 là đẳng tích', 'Chốt khoá giữ pit-tông nên V = 400 cm³. Trên p–T: đoạn thẳng trên đường qua O. Trên p–V: <b>đoạn thẳng đứng</b> từ 1 atm lên 2 atm.');
  };
  ctx.controls([
    { label: ic('play', 'Cả chu trình'), primary: true, onClick: all },
    { label: ic('flame', '1 → 2'), onClick: () => runSeg(0) },
    { label: ic('pullOut', '2 → 3'), onClick: () => runSeg(1) },
    { label: ic('pushIn', '3 → 1'), onClick: () => runSeg(2) },
    { label: ic('erase', 'Về đỉnh 1'), onClick: () => { if (busy) return; trail.length = 0; seg = -1; s = CY.S[0]; render(); } },
  ]);
  cyl.gauge.set(DE29.p1, true);
  render();
  ctx.status('<div class="st-op">Chu trình 1 → 2 → 3 → 1 trên ba hệ trục</div>Nét mờ là đường đi dự kiến; nét đứt xanh là các đường mốc (đẳng nhiệt, đẳng tích, đẳng áp). Bấm các nút để chạy từng đoạn.');
}
export const page29 = {
  title: 'Đồ thị các đẳng quá trình',
  caption: ['Hình 2.9. Chu trình đẳng tích – đẳng nhiệt – đẳng áp', 'Chạy từng đoạn hoặc cả chu trình; so dạng đường trên ba đồ thị'],
  html: html29,
  scene: scene29,
};

