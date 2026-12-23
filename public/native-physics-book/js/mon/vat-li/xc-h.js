// Chương 5 · trang 5.8: truyền tải điện năng đi xa — hao phí, hiệu suất, độ giảm điện áp (Dạng 7).
// Sa bàn: nhà máy → trạm tăng áp → 3 cột cao thế (hai dây đi – về, võng giữa hai cột) → trạm hạ áp → 12 nhà (mỗi nhà 40 kW).
// Dây đỏ dần theo tỉ lệ hao phí ΔP/P; chấm dòng điện nhanh/dày theo I; biểu đồ cột in trên giấy trước bàn: P phát – ΔP – P nhận.
// cosφ = 1. Như đề: P = 500 kW, U = 10 kV, R = 8 Ω → I = 50 A, ΔP = 20 kW, H = 96 %, ΔU = 400 V, U' = 9600 V; 20 kV → ΔP = 5 kW, H = 99 %.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, transmit } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import { bench, rbox, readout, lcdPlate, canvas2d, canvasTex, shot } from './mem-kit.js';
import { pylon, house, xfStation, powerPlant, XC, toParent, terrain } from './xc-kit.js';

const DE = { P: 5e5, U: 1e4, R: 8, U2: 2e4 };
const B0 = 0.07, CUR = 0xd9a441, HOUSE = 4e4, ZL = 0.15;
/** số gọn: tối đa 2 chữ số thập phân, nhóm nghìn khi ≥ 10 000 (9600 → "9600", 19 900 → "19 900") */
const num = (x, d = 2) => { const r = +x.toFixed(d); return Math.abs(r) >= 1e4 ? fmt(Math.round(r), String(Math.round(Math.abs(r))).length) : String(r).replace('.', ','); };

/* ---------- Hình 5.8a: sơ đồ khối ---------- */
function drawFig(cv, s) {
  const W = 560, H = 200, g = fig2d(cv, W, H);
  const box = (x, w, t1, t2, col) => { g.fillStyle = col; g.strokeStyle = INK2D; g.lineWidth = 1.5; g.beginPath(); g.roundRect(x, 60, w, 64, 8); g.fill(); g.stroke(); g.fillStyle = INK2D; g.font = '700 13px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(t1, x + w / 2, 86); g.font = '600 12px "JetBrains Mono"'; g.fillText(t2, x + w / 2, 106); };
  box(10, 90, 'Nhà máy', `P = ${num(s.P / 1000)} kW`, '#efe3c8');
  box(118, 80, 'Tăng áp', `U = ${num(s.U / 1000)} kV`, '#dfe8e2');
  box(362, 80, 'Hạ áp', `U' = ${num(Math.round(s.t.U2))} V`, '#dfe8e2');
  box(460, 90, 'Tiêu thụ', `${num(s.t.Pt / 1000)} kW`, '#efe3c8');
  g.strokeStyle = s.k > 0.5 ? '#c8553d' : '#7d6b52'; g.lineWidth = 4;
  [[198, 75, 362, 75], [198, 110, 362, 110]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  arrow2d(g, 100, 92, 118, 92, INK2D, 1.5); arrow2d(g, 442, 92, 460, 92, INK2D, 1.5);
  g.fillStyle = INK2D; g.font = '700 13px "Be Vietnam Pro"'; g.textAlign = 'center';
  g.fillText(`đường dây R = ${s.R} Ω`, 280, 98);
  g.fillStyle = '#c8553d'; g.fillText(`I = ${num(s.t.I)} A · ΔP = ${num(s.t.dP / 1000)} kW · ΔU = ${num(s.t.dU)} V`, 280, 150);
  g.fillStyle = '#2f6a3c'; g.font = '800 15px "Be Vietnam Pro"'; g.fillText(`H = ${fix(s.t.H * 100, 1)} %`, 280, 178);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Điện từ nhà máy phải đi hàng trăm kilômét tới nhà em. Dây dẫn có điện trở nên một phần điện năng <b>biến thành nhiệt trên đường dây</b>.
Muốn bớt phần mất đó, người ta tăng điện áp lên rất cao trước khi truyền đi.</p>

<h3>1. Công suất hao phí trên đường dây</h3>
<p>Dòng điện chạy trên dây có điện trở R làm dây toả nhiệt: <b>ΔP = I²R</b>. Hai cách giảm hao phí:</p>
<ul>
  <li><b>Giảm R</b> (dây to hơn, vật liệu dẫn tốt hơn) — tốn kém, dây nặng, cột phải to.</li>
  <li><b>Tăng điện áp truyền tải U</b> bằng máy tăng áp — hiệu quả nhất, vì <b>ΔP tỉ lệ nghịch với U²</b>.</li>
</ul>
${keybox('Truyền tải điện năng (P phát đi, U ở đầu đường dây nơi phát)', `
<div class="fx"><b>I = P/(U cosφ)</b><b>ΔP = I²R = P²R/(U²cos²φ)</b></div>
<div class="fx"><b>H = (P − ΔP)/P</b><b>ΔU = IR</b><span>U' = U − ΔU (khi cosφ = 1)</span></div>
<p>Các ví dụ trong sách đều lấy cosφ = 1. R là điện trở <b>tổng</b> của đường dây (cả dây đi và dây về).</p>`)}
<p><b>Vì sao tăng áp giảm hao phí?</b> Cùng công suất cần truyền, U gấp 10 lần thì I nhỏ đi 10 lần → ΔP = I²R nhỏ đi <b>100 lần</b>.</p>
<p>Lưới điện Việt Nam có các cấp 500 kV (Bắc – Nam), 220 kV, 110 kV, trung thế 22–35 kV, hạ áp 220/380 V.</p>

<h3>2. Ví dụ (Dạng 7)</h3>
<p>Nhà máy phát công suất <b>500 kW</b> với điện áp <b>10 kV</b>, đường dây có điện trở tổng <b>8 Ω</b>, cosφ = 1. Tính hao phí, hiệu suất và điện áp nơi tiêu thụ.
Nếu tăng điện áp lên 20 kV thì hiệu suất là bao nhiêu?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>I = 5·10⁵/10⁴ = <b>50 A</b></div>
<div>ΔP = 50²·8 = <b>20 kW</b></div>
<div>H = 1 − 20/500 = <b>96 %</b></div>
<div>ΔU = 50·8 = 400 V → U' = <b>9600 V</b>.</div>
<div>Với 20 kV: ΔP giảm 4 lần còn <b>5 kW</b> → H = <b>99 %</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="xc-h-fig" style="width:100%;aspect-ratio:560/200;display:block"></canvas>
  <figcaption><b>Hình 5.8a.</b> Sơ đồ khối của đường truyền tải với số liệu đang đặt trên mô hình.</figcaption>
</figure>
<p><b>Lỗi thường gặp:</b> dùng U ở nơi tiêu thụ thay vì nơi phát; nhầm "tăng U lên k lần thì hao phí giảm k lần" (đúng là <b>k²</b> lần).</p>

${predict({
  q: 'Giữ nguyên công suất phát và đường dây, tăng điện áp nơi phát từ 10 kV lên 20 kV. Công suất hao phí trên đường dây',
  options: ['giảm 2 lần', 'giảm 4 lần', 'tăng 2 lần', 'không đổi vì R không đổi'],
  answer: 'b', run: 'gapdoi',
  explain: 'I = P/U giảm 2 lần → ΔP = I²R giảm 2² = 4 lần: 20 kW → 5 kW.',
})}

${tf({
  stem: 'Nhà máy phát 500 kW, điện áp nơi phát 10 kV, đường dây điện trở tổng 8 Ω, cosφ = 1.',
  items: [
    { s: 'Cường độ dòng điện trên đường dây là 50 A.', a: true, why: 'I = P/U = 500 000/10 000 = 50 A.' },
    { s: 'Công suất hao phí trên đường dây là 400 W.', a: false, why: '400 là ΔU (V). ΔP = I²R = 2500·8 = 20 000 W = 20 kW.' },
    { s: 'Điện áp ở nơi tiêu thụ là 9600 V.', a: true, why: 'ΔU = IR = 400 V → U\' = 10 000 − 400 = 9600 V.' },
    { s: 'Tăng điện áp nơi phát lên 20 kV thì hiệu suất truyền tải là 98 %.', a: false, why: 'ΔP giảm 4 lần còn 5 kW → H = 1 − 5/500 = 99 %.' },
  ],
})}

${shortAns([
  { q: 'Điện năng được truyền đi với công suất 200 kW, điện áp nơi phát 5 kV, đường dây có điện trở tổng 10 Ω, cosφ = 1. Hiệu suất truyền tải bằng bao nhiêu phần trăm?', a: 92, tol: 0.001, unit: '%',
    why: 'I = 200 000/5000 = 40 A; ΔP = 40²·10 = 16 kW → H = 1 − 16/200 = 92 %.' },
])}

${teacher(`<p>Sa bàn vẽ tượng trưng (khoảng cách, cột, nhà không theo tỉ lệ); mọi số trên nhãn và biểu đồ lấy từ công thức với cosφ = 1.
Mỗi nhà tiêu thụ 40 kW nên số nhà sáng đèn ≈ công suất nhận được / 40 kW.</p>
<p>Chấm vàng trên dây: càng nhanh và dày khi I càng lớn. Dây đổi màu từ xám sang đỏ theo tỉ lệ ΔP/P.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  // mặt đất cỏ (tấm mỏng) để sa bàn bớt "phòng thí nghiệm"
  const ter = terrain(5.0, 2.75, { grass: 0x2f7a45, path: 0x8f7a58 }); ter.position.set(0, B0, 0.35); ctx.add(ter, { pop: false });
  const G0 = B0 + 0.07;
  const plant = powerPlant(); plant.obj.position.set(-2.0, G0, -0.45); plant.obj.scale.setScalar(1.05); ctx.add(plant.obj);
  const pLcd = lcdPlate(0.5, 0.13); pLcd.position.set(-2.0, G0 + 0.65, -0.45 + 0.26); ctx.add(pLcd, { pop: false });
  const up = xfStation({ label: 'TĂNG ÁP', s: 1.4 }); up.obj.position.set(-1.25, G0, ZL); ctx.add(up.obj);
  const uLcd = lcdPlate(0.42, 0.12); uLcd.position.set(-1.25, G0 + 0.32, ZL + 0.19); ctx.add(uLcd, { pop: false });
  const dn = xfStation({ label: 'HẠ ÁP', s: 1.4 }); dn.obj.position.set(1.95, G0, ZL); ctx.add(dn.obj);
  // nối nhà máy → trạm tăng áp (thanh cái thấp)
  const pyl = [-0.5, 0.35, 1.2].map((x) => { const p = pylon({ h: 1.55 }); p.obj.rotation.y = Math.PI / 2; p.obj.position.set(x, G0, ZL); ctx.add(p.obj); return p; });
  // điểm treo dây (thế giới): dùng xà dưới (dài hơn) — hai dây ở z = ZL ± …
  const hooks = pyl.map((p) => { return [p.hooks[2], p.hooks[3]].map((h) => toParent(p.obj, h.clone())); });
  const bushUp = [0, 2].map((i) => toParent(up.obj, up.bush[i].clone())), bushDn = [0, 2].map((i) => toParent(dn.obj, dn.bush[i].clone()));
  // mỗi dây: sứ trạm tăng áp → 3 cột → sứ trạm hạ áp, võng giữa hai điểm treo
  const sag = (a, b, s) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(a.clone().lerp(b, t).add(Vc(0, -s * 4 * t * (1 - t), 0))); } return pts; };
  const wireMat = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0x5f656b }));
  const lines = [0, 1].map((k) => {
    const nodes = [bushUp[k], hooks[0][k], hooks[1][k], hooks[2][k], bushDn[k]];
    let pts = [];
    for (let i = 0; i < nodes.length - 1; i++) { const seg = sag(nodes[i], nodes[i + 1], i === 0 || i === 3 ? 0.06 : 0.16); pts = pts.concat(i ? seg.slice(1) : seg); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.014, 6), wireMat[k]); m.raycast = () => {};
    ctx.add(m, { pop: false });
    return curve;
  });
  const glowWire = lines.map((c) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 240, 0.03, 6), new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0, depthWrite: false, })); m.raycast = () => {}; m.renderOrder = 2; ctx.add(m, { pop: false }); return m; });
  const dots = lines.map((c, k) => { const d = currentDots(c, 26, CUR); ctx.add(d.obj, { pop: false }); d.set(true); d.k = k; return d; });
  // lưới hạ áp + nhà (2 hàng × 6)
  const houses = [];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
    const h = house({ roof: [XC.roof, 0x8a5a3a, 0x6d5a7a][(i + r) % 3] }); h.obj.scale.setScalar(0.78); h.obj.position.set(-0.15 + i * 0.47, G0, 1.05 + r * 0.5); ctx.add(h.obj, { delay: 60 * (i + r * 6) }); houses.push(h);
  }
  // cột hạ thế nhỏ + dây dọc hai hàng nhà
  const lowPts = [Vc(1.95, G0 + 0.55, ZL + 0.1), Vc(2.45, G0 + 0.5, 0.6), Vc(2.45, G0 + 0.5, 1.3), Vc(-0.35, G0 + 0.5, 1.3)];
  for (const x of [2.45, 1.5, 0.55, -0.35]) { const pole = rbox(0.04, 0.5, 0.04, 0.01, 0x7a6a55); pole.position.set(x, G0, 1.3); ctx.add(pole); }
  const low = new THREE.CatmullRomCurve3(lowPts, false, 'catmullrom', 0.1);
  const lowM = new THREE.Mesh(new THREE.TubeGeometry(low, 120, 0.008, 5), new THREE.MeshBasicMaterial({ color: 0xd9d4c8 })); lowM.raycast = () => {}; ctx.add(lowM, { pop: false });
  const rI = readout('I = 50 A', Vc(0.35, 2.0, ZL - 0.2), Vc(0.35, 1.28, ZL + 0.25), { minChars: 9, h: 0.13 }); ctx.add(rI.obj, { pop: false });
  const rU = readout("U' = 9 600 V", Vc(2.1, 1.25, ZL + 0.55), Vc(1.95, G0 + 0.55, ZL), { minChars: 11, h: 0.12 }); ctx.add(rU.obj, { pop: false });
  // biểu đồ cột in trên giấy trước bàn
  const [bc, bg] = canvas2d(1100, 360); const bt = canvasTex(bc);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.85), new THREE.MeshBasicMaterial({ map: bt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  bar.rotation.x = -Math.PI / 2; bar.position.set(0.2, 0.004, 2.42); bar.raycast = () => {}; ctx.add(bar, { pop: false });
  let figBar = null;   // bản HTML (điện thoại) của biểu đồ cột
  const figV = dock(bar, htmlView('Công suất (kW)', (b) => {
    if (!figBar) return;
    const { P, t } = figBar;
    b.innerHTML = `<div class="fig-lines"><div class="big" style="color:#2f6a3c">H = ${fix(t.H * 100, 1)} %</div></div>`
      + barsHTML([{ label: 'P phát', value: P, color: '#7d6b52', text: num(P / 1000) }, { label: 'ΔP hao phí', value: t.dP, color: '#c8553d', text: num(t.dP / 1000) }, { label: 'P nhận', value: t.Pt, color: '#3f7a4c', text: num(t.Pt / 1000) }], { max: 1e6 });
  }));
  function drawBars(P, t) {
    bg.fillStyle = '#eeeae0'; bg.fillRect(0, 0, 1100, 360);
    bg.fillStyle = '#2a2d33'; bg.font = '700 34px "Be Vietnam Pro"'; bg.fillText('Công suất (kW)', 30, 48);
    const rows = [['P phát', P, '#7d6b52'], ['ΔP hao phí', t.dP, '#c8553d'], ['P nhận', t.Pt, '#3f7a4c']];
    rows.forEach(([n, v, c], i) => {
      const y = 80 + i * 90, w = (820 * v) / 1e6;
      bg.fillStyle = '#2a2d33'; bg.font = '600 28px "Be Vietnam Pro"'; bg.fillText(n, 30, y + 44);
      bg.fillStyle = c; bg.fillRect(230, y + 10, Math.max(3, w), 54);
      bg.fillStyle = '#2a2d33'; bg.font = '700 28px "JetBrains Mono"'; bg.fillText(num(v / 1000), 240 + Math.max(3, w), y + 48);
    });
    bg.fillStyle = '#2f6a3c'; bg.font = '800 40px "Be Vietnam Pro"'; bg.textAlign = 'right'; bg.fillText(`H = ${fix(t.H * 100, 1)} %`, 1070, 48); bg.textAlign = 'left';
    bt.needsUpdate = true;
    figBar = { P, t }; figV.set(true);
  }

  /* ---------- trạng thái ---------- */
  let P = DE.P, U = DE.U, R = DE.R, busy = false, ph = 0, heat = 0;
  const fig = ctx.page.querySelector('#xc-h-fig');
  const T = () => transmit({ P, U, R });
  function show() {
    const t = T();
    pLcd.show(`P = ${num(P / 1000)} kW`); uLcd.show(`${num(U / 1000)} kV`);
    rI.set(`I = ${num(t.I)} A`); rU.set(`U' = ${num(Math.round(t.U2))} V`);
    const lit = Math.max(0, Math.min(12, Math.round(t.Pt / HOUSE)));
    houses.forEach((h, i) => h.set(i < lit ? 1 : 0));
    drawBars(P, t);
    if (fig) drawFig(fig, { P, U, R, t, k: Math.min(1, t.dP / P / 0.15) });
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt * Math.PI * 0.6;
    const t = T(), k = Math.min(1, (t.dP / P) / 0.25);
    heat += (k - heat) * Math.min(1, dt * 1.5);
    wireMat.forEach((m) => m.color.setRGB(0.82 + 0.18 * heat, 0.84 - 0.45 * heat, 0.86 - 0.62 * heat));   // dây sáng màu trên nền xanh đậm, đỏ dần theo hao phí
    glowWire.forEach((m) => { m.material.opacity = Math.max(0, heat - 0.15) * 0.6; });
    const sp = Math.min(2.5, t.I / 40) * Math.sign(Math.cos(ph) + 1e-6) * 0.6;
    dots.forEach((d) => d.update(dt, d.k ? -sp : sp));
  });
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  function hint() { const t = T(); status(`U = ${num(U / 1000)} kV → I = ${num(t.I)} A, ΔP = ${num(t.dP / 1000)} kW, H = ${fix(t.H * 100, 1)} %`, `I = P/U; ΔP = I²R = ${num(t.I)}² · ${R}; ΔU = IR = ${num(t.dU)} V → U' = ${num(Math.round(t.U2))} V. Số nhà sáng đèn ≈ P nhận / 40 kW.`); }
  const playLoss = () => sfx.pitchOf(Math.log1p(100 * T().dP / P) / Math.log1p(225), { vol: 0.55 });
  const sP = rangeCtl({ label: 'P', min: 100, max: 1000, step: 50, value: P / 1000, unit: 'kW', onInput: (v) => { if (busy) return; P = v * 1000; show(); hint(); } });
  const sU = rangeCtl({ label: 'U', min: 3, max: 40, step: 1, value: U / 1000, unit: 'kV', onInput: (v) => { if (busy) return; U = v * 1000; show(); hint(); playLoss(); } });
  const sR = rangeCtl({ label: 'R', min: 2, max: 20, step: 1, value: R, unit: 'Ω', onInput: (v) => { if (busy) return; R = v; show(); hint(); } });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  async function rampU(to, ms) { const from = U; await ctx.tween(ms, (k) => { U = from + (to - from) * k; sU.set(Math.round(U / 1000)); show(); }); U = to; show(); hint(); if (ctx.alive) playLoss(); }
  ctx.controls([
    { label: ic('target', 'Như đề: 500 kW, 10 kV, 8 Ω'), primary: true, onClick: () => go(async () => {
      P = DE.P; R = DE.R; sP.set(500); sR.set(8);
      shot(ctx, Vc(0.4, 0.9, ZL), { zoom: 0.75, hold: 4000 });
      await rampU(DE.U, 900);
      ctx.info('Như đề (Dạng 7)', 'I = 5·10⁵/10⁴ = <b>50 A</b>; ΔP = 50²·8 = <b>20 kW</b>; H = 1 − 20/500 = <b>96 %</b>; ΔU = 400 V → U\' = <b>9600 V</b>.');
    }) },
    { label: ic('bolt', 'Tăng U lên 20 kV'), onClick: () => go(async () => {
      shot(ctx, Vc(0.4, 0.9, ZL), { zoom: 0.75, hold: 5000 });
      sfx.click({ vol: 0.45 });
      await rampU(DE.U2, 2200);
      const t = T();
      status(`20 kV: I = ${num(t.I)} A, ΔP = ${num(t.dP / 1000)} kW, H = ${fix(t.H * 100, 1)} %`, 'U gấp đôi → I giảm một nửa → ΔP = I²R giảm 4 lần. Dây nguội hẳn.');
    }) },
    sP, sU, sR,
  ]);
  ctx.runs.gapdoi = () => go(async () => {
    P = DE.P; R = DE.R; sP.set(500); sR.set(8);
    await rampU(DE.U, 600); const a = T();
    shot(ctx, Vc(0.4, 0.9, ZL), { zoom: 0.75, hold: 5000 });
    await ctx.sleep(1500);
    if (!ctx.alive) return;
    await rampU(DE.U2, 2200); const b = T();
    ctx.info('Kiểm tra', `10 kV: ΔP = ${num(a.dP / 1000)} kW → 20 kV: ΔP = ${num(b.dP / 1000)} kW — giảm <b>${num(a.dP / b.dP)} lần</b> = 2².`);
  });
  show(); hint();
  wireShort(ctx.page);
  status('Đường dây truyền tải: nhà máy → tăng áp → cột cao thế → hạ áp → nhà dân', 'Kéo U xuống thấp: dây đỏ lên, nhiều nhà tắt đèn. Bấm "Như đề" rồi "Tăng U lên 20 kV".');
}

export const page58 = {
  title: 'Truyền tải điện năng đi xa',
  caption: ['Hình 5.8. Sa bàn truyền tải điện năng đi xa', 'Như đề: 10 kV → H = 96 %; 20 kV → H = 99 %; kéo P, U, R'],
  html,
  scene,
};
