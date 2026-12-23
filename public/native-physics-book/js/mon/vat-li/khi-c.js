// Chương 2 — Khí lí tưởng · trang 2.4 (bơm khí nhiều lần) và 2.5 (ống thuỷ ngân nhốt cột khí).
// Số liệu đi qua vl-core.js (pumpAfter, mercuryTube); dụng cụ ở khi-mem.js (phong cách minh hoạ mềm).
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, pumpAfter, pumpsFor, mercuryTube } from './vl-core.js';
import { P, bench, rbox, disc, rodX, solid, arrow, readout, routeWire, canvas2d, canvasTex, shot } from './mem-kit.js';
import { currentDots } from './vl-lab.js';
import { figure, fig2d, INK2D, arrow2d, rangeCtl } from './vl-ui.js';
import { ic } from './icons.js';
import { KM, gasSim, bottle, dialGauge, ringSolid, paperCard, paperGraph, ink, sfxK, V3 } from './khi-mem.js';

/* ======================================================================
 * 2.4 · BƠM KHÍ NHIỀU LẦN
 * ====================================================================== */
const DE24 = { V: 5, p0: 1, dV: 0.25, k: 20 };          // L, atm, L/lần, số lần
const pK = (k) => pumpAfter(DE24, k);

const html24 = `
<p class="lead">Bơm lốp xe, bơm bóng, nạp bình khí: mỗi lần bơm đẩy thêm một lượng khí vào bình. Lượng khí trong bình
<b>thay đổi</b> sau mỗi lần bơm, nên không áp dụng thẳng p₁V₁ = p₂V₂ cho riêng khí trong bình được.</p>

${keybox('Gộp toàn bộ khí thành một lượng khí', `
<p>Coi khí có sẵn trong bình <b>cộng</b> toàn bộ khí sẽ bơm vào là <b>một lượng khí xác định</b>:</p>
<ul>
<li>Trạng thái đầu: tổng thể tích V + k·ΔV, ở áp suất ban đầu p₀ (khí bơm vào lấy ở áp suất khí quyển p₀).</li>
<li>Trạng thái cuối: thể tích bình V, áp suất p.</li>
</ul>
<div class="fx"><b>p₀(V + k·ΔV) = p·V</b></div><span class="fx-note">nhiệt độ không đổi</span>`)}

<h3>Ví dụ (Dạng 4)</h3>
<p>Bình (lốp xe coi như thể tích không đổi) <b>${DE24.V} L</b> chứa khí ở <b>${DE24.p0} atm</b>. Mỗi lần bơm đưa vào <b>${fix(DE24.dV, 2)} L</b> khí ở 1 atm.
Sau <b>${DE24.k}</b> lần bơm, áp suất trong bình là bao nhiêu? (Nhiệt độ không đổi.)</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>1·(5 + 20·0,25) = p·5 → p = <b>${fmt(pK(DE24.k), 2)} atm</b>.</div>
</div>
<p>Trên mô hình, mỗi lần bơm thêm một ô khí 0,25 L vào khay "khí đã bơm" phía trước: sau 20 lần khay có 5 L khí (tính ở 1 atm),
cộng 5 L có sẵn thành 10 L khí ở 1 atm bị dồn vào bình 5 L → áp suất gấp đôi.</p>

${predict({
  q: `Sau ${DE24.k} lần bơm, áp kế trên bình chỉ bao nhiêu?`,
  options: ['1,25 atm', '2 atm', '5 atm', '6 atm'],
  answer: 'b', run: 'bom20',
  explain: `p = p₀(V + kΔV)/V = 1·(5 + 20·0,25)/5 = ${fmt(pK(20), 2)} atm. Đáp án 5 atm là chia nhầm 20·0,25/1; đáp án 6 atm là cộng thẳng 5 + 1.`,
})}

${tf({
  stem: `Bình ${DE24.V} L chứa khí ở 1 atm, mỗi lần bơm đưa vào ${fix(DE24.dV, 2)} L khí ở 1 atm, nhiệt độ không đổi.`,
  items: [
    { s: 'Sau mỗi lần bơm, áp suất trong bình tăng thêm 0,05 atm.', a: true, why: 'Δp = p₀ΔV/V = 1·0,25/5 = 0,05 atm — mỗi lần tăng như nhau.' },
    { s: 'Có thể áp dụng p₁V₁ = p₂V₂ chỉ cho khí trong bình trước và sau khi bơm.', a: false, why: 'Lượng khí trong bình đã thay đổi; phải gộp cả khí bơm vào thành một lượng khí.' },
    { s: `Để áp suất đạt 3 atm cần bơm ${fmt(pumpsFor(DE24, 3), 2)} lần.`, a: true, why: `(3 − 1)·5 = k·0,25·1 → k = ${fmt(pumpsFor(DE24, 3), 2)} lần.` },
    { s: 'Nếu bình ban đầu không có khí (chân không), sau 20 lần bơm áp suất vẫn là 2 atm.', a: false, why: 'Khi đó chỉ có 5 L khí bơm vào, dồn vào bình 5 L → p = 1 atm.' },
  ],
})}

${teacher(`<p>Bình thép 5,00 L cắt một phần tư phía trước – trên để thấy phân tử dày dần sau mỗi lần bơm. Xi lanh bơm tiết diện 25 cm², hành trình 10 cm →
mỗi lần 250 cm³ = 0,25 L. Trong lúc đẩy, khí trong xi lanh bơm bị nén tới khi áp suất bằng áp suất bình thì van một chiều mới mở —
mô hình cho thấy pit-tông bơm đi được quãng nào thì van mở (cờ đỏ trên van dựng lên; càng về sau càng phải đẩy sâu hơn).</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): bình thép 5,00 L nằm ngang trên hai giá đỡ (cắt 1/4 phía trước – trên, thấy phân tử dày dần),
// đầu cổ có khớp chữ T + áp kế; bơm tay xi lanh trong suốt S = 25 cm², hành trình 10 cm, van một chiều; ống cao su sát mặt bàn.
// Giấy in trước bàn: khay "khí đã bơm" (mỗi ô 0,25 L ở 1 atm) + đồ thị p theo số lần bơm.
const B0 = 0.07;
function scene24(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0w = B0 + 0.017;
  /* ---------- bình thép nằm ngang ---------- */
  const R = 0.48, TX = 2.3, TZ = 0.05;
  const tank = bottle({ R, H: 1.3, dome: 0.24, neckR: 0.075, neckH: 0.08, wall: 0.03, hex: KM.steelTank, N: 110, molColor: KM.air, molR: 0.026 });
  const TY = B0 + 0.16 + R;
  tank.obj.rotation.z = Math.PI / 2; tank.obj.position.set(TX, TY, TZ); ctx.add(tank.obj);
  const neckX = TX - tank.yTop;
  [TX - 0.3, TX - 1.0].forEach((x) => {
    const foot = rbox(0.2, 0.05, R * 1.7, 0.02, P.yoke); foot.position.set(x, B0, TZ); ctx.add(foot);
    [-1, 1].forEach((s) => { const leg = rbox(0.12, 0.2, 0.08, 0.02, P.yoke); leg.position.set(x, B0 + 0.04, TZ + s * R * 0.62); ctx.add(leg); });
    const pad = rbox(0.14, 0.03, R * 1.4, 0.012, KM.rubber, { crease: 0 }); pad.position.set(x, B0 + 0.17, TZ); ctx.add(pad);
  });
  // khớp chữ T ở cổ bình + áp kế phía trên
  const tee = rbox(0.16, 0.14, 0.14, 0.03, P.brass); tee.position.set(neckX - 0.1, TY - 0.07, TZ); ctx.add(tee);
  const gauge = dialGauge({ max: 4, major: 1, minor: 0.1, unit: 'atm', r: 0.3, stem: 0.12 });
  gauge.obj.position.set(neckX - 0.1, TY + 0.07 + 0.3 + 0.07 + 0.12, TZ); ctx.add(gauge.obj);
  /* ---------- bơm tay nằm ngang phía trước ---------- */
  const KP = 0.1, RP = Math.sqrt(25 / Math.PI) * KP, LB = 12 * KP, STROKE = 10 * KP, PT = 0.06;
  const X0 = -1.45, PZ = 0.95, PY = B0 + 0.34;
  const pump = new THREE.Group(); pump.position.set(0, PY, PZ);
  const barrel = ringSolid(RP, RP + 0.02, LB, P.acrylic, { opacity: 0.2, shadow: false }); barrel.rotation.z = -Math.PI / 2; barrel.position.x = X0; barrel.renderOrder = 3; pump.add(barrel);
  const capL = disc(RP + 0.045, 0.06, P.bakelite, { seg: 32 }); capL.rotation.z = Math.PI / 2; capL.position.x = X0 + 0.005; pump.add(capL);
  const capR = ringSolid(0.04, RP + 0.045, 0.05, P.bakelite); capR.rotation.z = -Math.PI / 2; capR.position.x = X0 + LB - 0.05; pump.add(capR);
  // vạch chia cm³ trên thân bơm
  for (let i = 0; i <= 10; i++) { const m = rbox(0.008, 0.004, i % 5 ? 0.05 : 0.09, 0.002, 0x2a2d33, { crease: 0, edge: false, shadow: false }); m.position.set(X0 + 0.045 + i * 0.1, RP + 0.018, RP * 0.35); pump.add(m); }
  const pGas = new THREE.Mesh(new THREE.CylinderGeometry(RP - 0.004, RP - 0.004, 1, 28), new THREE.MeshBasicMaterial({ color: KM.gasTint, transparent: true, opacity: 0.25, depthWrite: false }));
  pGas.rotation.z = Math.PI / 2; pGas.raycast = () => {}; pGas.renderOrder = 2; pump.add(pGas);
  const piston = new THREE.Group(); pump.add(piston);
  const pd = disc(RP - 0.006, PT, P.steel, { seg: 32 }); pd.rotation.z = -Math.PI / 2; pd.position.x = -PT / 2; piston.add(pd);
  const cup = solid(new THREE.TorusGeometry(RP - 0.01, 0.013, 8, 32), KM.rubber, { crease: 0 }); cup.rotation.y = Math.PI / 2; piston.add(cup);
  const rod = rodX(LB + 0.12, 0.022, P.steel); rod.position.x = (LB + 0.12) / 2; piston.add(rod);
  const hBar = rbox(0.08, 0.36, 0.08, 0.03, P.bakelite); hBar.position.set(LB + 0.14, -0.18, 0); piston.add(hBar);
  // van một chiều ở đầu ra: hộp đồng thau + cần báo (đỏ) dựng lên khi van mở
  const vbox = rbox(0.16, 0.14, 0.14, 0.03, P.brass); vbox.position.set(X0 - 0.11, -0.07, 0); pump.add(vbox);
  const flag = new THREE.Group(); flag.position.set(X0 - 0.11, 0.07, 0);
  const fl = rbox(0.018, 0.1, 0.03, 0.006, 0xc8553d, { crease: 0 }); flag.add(fl); flag.rotation.z = 1.2; pump.add(flag);
  // hai chân đỡ
  [X0 + 0.22, X0 + LB - 0.25].forEach((x) => {
    const leg = rbox(0.1, PY - B0 - RP + 0.02, 0.36, 0.02, P.yoke); leg.position.set(x, -(PY - B0), 0); pump.add(leg);
    const clamp = ringSolid(RP + 0.02, RP + 0.05, 0.06, P.yoke); clamp.rotation.z = Math.PI / 2; clamp.position.x = x + 0.03; pump.add(clamp);
  });
  ctx.add(pump);
  const setPiston = (s) => { piston.position.x = X0 + s; pGas.scale.y = Math.max(0.002, s - 0.01); pGas.position.x = X0 + s / 2; };
  // ống cao su: van bơm → xuống bàn → ra sau → sang phải → lên khớp T ở cổ bình
  const outP = V3(X0 - 0.2, PY - 0.07, PZ);
  const hose = routeWire([outP, V3(X0 - 0.36, PY - 0.07, PZ), V3(X0 - 0.36, Y0w + 0.01, PZ), V3(X0 - 0.36, Y0w + 0.01, TZ), V3(neckX - 0.42, Y0w + 0.01, TZ), V3(neckX - 0.42, TY - 0.07, TZ), V3(neckX - 0.18, TY - 0.07, TZ)], KM.rubber, { r: 0.028, rad: 0.12 });
  ctx.add(hose, { pop: false });
  const flowDots = currentDots(hose.userData.curve, 10, 0x5fa6d6); ctx.add(flowDots.obj, { pop: false });

  /* ---------- giấy in: khay khí đã bơm + đồ thị ---------- */
  const tray = paperCard(1.62, 0.86, { px: 900 });
  tray.obj.position.set(-1.78, 0.003, 2.42); ctx.add(tray.obj, { pop: false });
  tray.draw((g, W, H) => {
    g.fillStyle = '#2a2d33'; g.font = '800 46px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Khí đã bơm (ở 1 atm)', 24, 40);
    g.fillStyle = '#6b6250'; g.font = 'italic 600 34px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText('mỗi ô 0,25 L', W - 24, H - 30);
    g.strokeStyle = '#9a9283'; g.lineWidth = 3;
    for (let i = 0; i <= 5; i++) { g.beginPath(); g.moveTo(40 + i * 110, 84); g.lineTo(40 + i * 110, 84 + 4 * 84); g.stroke(); }
    for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(40, 84 + j * 84); g.lineTo(40 + 550, 84 + j * 84); g.stroke(); }
  });
  const cellAt = (i) => V3(-1.78 - 0.81 + ((40 + 55 + (i % 5) * 110) / 900) * 1.62, 0.012, 2.42 - 0.43 + ((84 + 42 + Math.floor(i / 5) * 84) / 478) * 0.86);
  const tokens = Array.from({ length: 20 }, (_, i) => {
    const m = rbox(0.15, 0.09, 0.11, 0.025, 0x5fa6d6, { crease: 0 }); m.position.copy(cellAt(i)); m.visible = false; ctx.add(m, { pop: false }); return m;
  });
  const plot = paperGraph({ w: 3.25, d: 0.86, x: [0, 20, 2, 'số lần bơm k'], y: [0, 3, 0.5, 'p (atm)'], title: 'Áp suất trong bình', xFmt: (v) => (v % 4 ? '' : String(v)), yFmt: (v) => (v % 1 ? '' : String(v)), px: 1300 });
  plot.obj.position.set(0.95, 0.003, 2.42); ctx.add(plot.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let k = 0, busy = false;
  const line = Array.from({ length: 21 }, (_, i) => [i, pK(i)]);
  function render() {
    const p = pK(k);
    gauge.set(p);
    tank.setN(Math.round(50 * p));
    tokens.forEach((t, i) => { t.visible = i < k; });
    plot.draw({ series: [{ pts: line, color: 'rgba(47,90,154,0.35)', width: 4, dash: [10, 8] }, { pts: line.slice(0, k + 1), color: '#2f5a9a', width: 7 }], point: { x: k, y: p }, note: `${fmt(p, 3)} atm` }, true);
    ctx.status(`<div class="st-op">Sau ${k} lần bơm: p = ${fmt(p, 3)} atm</div>
      Gộp khí: 1·(5 + ${k}·0,25) = p·5 → p = ${fmt(p, 3)} atm.<br>Mỗi lần bơm áp suất tăng thêm 0,05 atm.`);
  }
  ctx.onFrame((dt) => { tank.update(dt, 1); gauge.update(dt); flowDots.update(dt, 2.2); });
  async function stroke(fast = false) {
    const sp = fast ? 0.35 : 1;
    // kéo ra: khí ngoài trời tràn vào xi lanh bơm (ở 1 atm)
    pGas.material.opacity = 0.22;
    if (!fast) sfxK.slide(0.7, 0.022, 900);
    await ctx.tween(700 * sp, (t) => setPiston(PT + STROKE * t));
    if (!ctx.alive) return;
    // đẩy vào: nén tới khi áp suất trong bơm bằng áp suất bình thì van một chiều mới mở
    const pT = pK(k), sOpen = PT + STROKE / pT;
    await ctx.tween(520 * sp * (1 - 1 / pT) + 80, (t) => { const s = PT + STROKE + (sOpen - PT - STROKE) * t; setPiston(s); pGas.material.opacity = 0.22 * Math.min(2.6, (STROKE + PT) / s); });
    if (!ctx.alive) return;
    flag.rotation.z = 0; flowDots.set(true);
    if (!fast) sfx.latch({ vol: 0.38 });
    if (!fast || k === 0 || k === DE24.k - 1) sfx.pump({ vol: 0.53 });
    await ctx.tween(800 * sp, (t) => setPiston(sOpen + (PT - sOpen) * t));
    if (!ctx.alive) return;
    flag.rotation.z = 1.2; flowDots.set(false);
    k = Math.min(DE24.k, k + 1); render();
    if (!fast || k === DE24.k) sfx.pitchOf((pK(k) - 1) / (pK(DE24.k) - 1), { vol: 0.48 });
  }
  async function one() {
    if (busy || k >= DE24.k) return; busy = true;
    shot(ctx, V3(-0.6, 0.5, 0.6), { zoom: 0.5, hold: 0 });
    await stroke();
    shot(ctx, V3(neckX - 0.1, 1.1, TZ), { zoom: 0.45, hold: 2200 });
    busy = false;
  }
  async function all() {
    if (busy) return; busy = true;
    shot(ctx, V3(0.2, 0.7, 0.4), { zoom: 0.72, hold: 0 });
    while (k < DE24.k && ctx.alive) await stroke(true);
    busy = false;
    if (!ctx.alive) return;
    shot(ctx, V3(neckX - 0.1, 1.1, TZ), { zoom: 0.45, hold: 2600 });
    ctx.info(`Sau ${DE24.k} lần bơm`, `Khay có 20 ô = 5 L khí (ở 1 atm), cộng 5 L có sẵn = 10 L ở 1 atm, dồn vào bình 5 L.<br>
      Áp kế: <b>${fmt(pK(DE24.k), 2)} atm</b> — đúng p = 1·(5 + 20·0,25)/5.`);
  }
  ctx.runs.bom20 = all;
  ctx.controls([
    { label: ic('pushIn', 'Bơm 1 lần'), primary: true, onClick: one },
    { label: ic('play', 'Bơm đủ 20 lần'), onClick: all },
    { label: ic('erase', 'Bình về 1 atm'), onClick: () => { if (busy) return; k = 0; sfx.click({ vol: 0.45 }); render(); } },
  ]);
  setPiston(PT);
  gauge.set(pK(0), true);
  render();
}
export const page24 = {
  title: 'Bơm khí nhiều lần',
  caption: ['Hình 2.4. Bơm tay nạp khí vào bình thép 5,00 L', 'Bơm từng lần hoặc đủ 20 lần; mỗi lần thêm một ô khí 0,25 L'],
  html: html24,
  scene: scene24,
};

/* ======================================================================
 * 2.5 · ỐNG THUỶ NGÂN NHỐT CỘT KHÍ
 * ====================================================================== */
const DE25 = { l0: 20, h: 10, p0: 76, a0: 0, Lcm: 38 };
const st25 = (a) => mercuryTube(DE25, a);
const pose = (a) => (a < 1 ? 'thẳng đứng, miệng ở trên' : a > 179 ? 'thẳng đứng, miệng ở dưới' : Math.abs(a - 90) < 1 ? 'nằm ngang' : `nghiêng ${fix(a, 0)}°`);

function drawFig25(cv, a) {
  const W = 600, H = 420, g = fig2d(cv, W, H);
  const s = st25(a), k = 6.2, cx = 190, cy = 225, r = (a * Math.PI) / 180;
  const dir = [Math.sin(r), -Math.cos(r)];           // hướng đáy → miệng (toạ độ canvas)
  const P = (d) => [cx + dir[0] * (d - DE25.Lcm / 2) * k, cy + dir[1] * (d - DE25.Lcm / 2) * k];
  const nrm = [-dir[1], dir[0]], w = 7;
  const seg = (d0, d1, fill) => {
    const [x0, y0] = P(d0), [x1, y1] = P(d1);
    g.fillStyle = fill; g.beginPath();
    g.moveTo(x0 + nrm[0] * w, y0 + nrm[1] * w); g.lineTo(x1 + nrm[0] * w, y1 + nrm[1] * w);
    g.lineTo(x1 - nrm[0] * w, y1 - nrm[1] * w); g.lineTo(x0 - nrm[0] * w, y0 - nrm[1] * w); g.closePath(); g.fill();
  };
  seg(0, s.l, '#cfe2e9'); seg(s.l, s.l + DE25.h, '#9aa1a8');
  g.strokeStyle = INK2D; g.lineWidth = 2;
  [w, -w].forEach((o) => { const [x0, y0] = P(0), [x1, y1] = P(DE25.Lcm); g.beginPath(); g.moveTo(x0 + nrm[0] * o, y0 + nrm[1] * o); g.lineTo(x1 + nrm[0] * o, y1 + nrm[1] * o); g.stroke(); });
  const [bx, by] = P(0); g.beginPath(); g.moveTo(bx + nrm[0] * w, by + nrm[1] * w); g.lineTo(bx - nrm[0] * w, by - nrm[1] * w); g.lineWidth = 3; g.stroke();
  // kích thước ℓ và h (song song ống)
  const dim = (d0, d1, off, text) => {
    const [x0, y0] = P(d0), [x1, y1] = P(d1), ox = nrm[0] * off, oy = nrm[1] * off;
    g.strokeStyle = INK2D; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x0 + ox, y0 + oy); g.lineTo(x1 + ox, y1 + oy); g.stroke();
    arrow2d(g, (x0 + x1) / 2 + ox, (y0 + y1) / 2 + oy, x0 + ox, y0 + oy, INK2D, 1.2); arrow2d(g, (x0 + x1) / 2 + ox, (y0 + y1) / 2 + oy, x1 + ox, y1 + oy, INK2D, 1.2);
    g.fillStyle = INK2D; g.font = '600 14px "Be Vietnam Pro"';
    // chữ đặt ngoài đường kích thước, căn theo phía của pháp tuyến (không đè lên ống)
    const side = Math.abs(nrm[0]) > 0.5;
    g.textAlign = side ? (nrm[0] > 0 ? 'left' : 'right') : 'center'; g.textBaseline = side ? 'middle' : (nrm[1] > 0 ? 'top' : 'bottom');
    g.fillText(text, (x0 + x1) / 2 + ox + nrm[0] * 8, (y0 + y1) / 2 + oy + nrm[1] * 8);
  };
  dim(0, s.l, 24, `ℓ = ${fix(s.l, 1)} cm`); dim(s.l, s.l + DE25.h, 24, `h = ${DE25.h} cm`);
  // khí quyển ép vào miệng ống
  const [mx, my] = P(DE25.Lcm + 4);
  arrow2d(g, mx + dir[0] * 34, my + dir[1] * 34, mx + dir[0] * 4, my + dir[1] * 4, '#3f6f9e', 2.5);
  g.fillStyle = '#3f6f9e'; g.font = '700 14px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(`p₀ = ${DE25.p0} cmHg`, mx + dir[0] * 52, my + dir[1] * 52 + (dir[1] > 0 ? 8 : -8));
  // công thức bên phải
  g.textAlign = 'left'; g.fillStyle = INK2D; g.font = '700 16px "Be Vietnam Pro"';
  g.fillText('Tư thế ống:', 380, 50); g.font = '600 15px "Be Vietnam Pro"'; g.fillText(pose(a), 380, 72);
  g.font = '600 15px "Be Vietnam Pro"';
  const sign = a < 89.5 ? `p₀ + h·cos${fix(a, 0)}°` : a > 90.5 ? `p₀ − h·cos${fix(180 - a, 0)}°` : 'p₀';
  g.fillText(`p = ${sign}`, 380, 110);
  g.fillText(`  = ${fix(s.p, 1)} cmHg`, 380, 135);
  g.fillText(`ℓ = p₁ℓ₁/p`, 380, 180);
  g.fillText(`  = 86·20/${fix(s.p, 1)}`, 380, 205);
  g.font = '800 16px "Be Vietnam Pro"'; g.fillStyle = '#9a3b2c'; g.fillText(`  = ${fix(s.l, 1)} cm`, 380, 232);
}

const html25 = `
<p class="lead">Một cột thuỷ ngân trong ống nhỏ đóng vai trò "pit-tông lỏng": khí bị nhốt phía dưới chịu áp suất khí quyển <b>cộng thêm</b>
hoặc <b>trừ bớt</b> trọng lượng cột thuỷ ngân, tuỳ ống dựng thế nào.</p>

${keybox('Áp suất khí bị nhốt (tính bằng cmHg)', `
<ul>
<li>Cột thuỷ ngân nằm <b>trên</b> cột khí (miệng ống ở trên): <b>p = p₀ + h</b>.</li>
<li>Cột thuỷ ngân nằm <b>dưới</b> cột khí (miệng ống quay xuống): <b>p = p₀ − h</b>.</li>
<li>Ống nằm <b>ngang</b>: <b>p = p₀</b>.</li>
</ul>
<p>Ống tiết diện đều nên V = S·ℓ: Boyle viết bằng chiều dài cột khí <b>p₁ℓ₁ = p₂ℓ₂</b>.</p>`)}

<h3>Ví dụ (Dạng 5)</h3>
<p>Ống nhỏ tiết diện đều, một đầu kín, chứa cột không khí dài <b>${DE25.l0} cm</b> bị nhốt bởi cột thuỷ ngân dài <b>${DE25.h} cm</b>; p₀ = <b>${DE25.p0} cmHg</b>.
Ban đầu ống thẳng đứng, miệng ở trên. Lật ngược ống (miệng ở dưới, thuỷ ngân không chảy ra). Tính chiều dài cột khí.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>p₁ = 76 + 10 = 86 cmHg</div>
<div>p₂ = 76 − 10 = 66 cmHg</div>
<div>ℓ₂ = 86·20/66 ≈ <b>${fix(st25(180).l, 1)} cm</b>.</div>
</div>

${figure('vl-fig25', '600/420', '<b>Hình 2.5a.</b> Hình như trong đề — vẽ lại theo góc nghiêng của ống trên mô hình.')}

${predict({
  q: 'Từ tư thế miệng ở trên, lật ngược ống. Cột khí dài bao nhiêu?',
  options: ['20,0 cm — nhiệt độ không đổi nên cột khí không đổi', `${fix(st25(90).l, 1)} cm`, `${fix(st25(180).l, 1)} cm`, '15,3 cm'],
  answer: 'c', run: 'latnguoc',
  explain: `Lật ngược thì cột thuỷ ngân "treo" dưới cột khí, kéo bớt áp suất: p = 76 − 10 = 66 cmHg &lt; 86 cmHg nên khí giãn ra: ℓ = 86·20/66 ≈ ${fix(st25(180).l, 1)} cm. ${fix(st25(90).l, 1)} cm là khi ống nằm ngang; 15,3 cm là nhầm dấu (76·20/(76+10+…)).`,
})}

${tf({
  stem: `Với ống ở ví dụ trên (ℓ₁ = ${DE25.l0} cm, h = ${DE25.h} cm, p₀ = ${DE25.p0} cmHg):`,
  items: [
    { s: 'Khi miệng ống ở trên, áp suất khí bị nhốt là 86 cmHg.', a: true, why: 'Cột thuỷ ngân nằm trên cột khí: p = p₀ + h = 76 + 10 = 86 cmHg.' },
    { s: 'Khi ống nằm ngang, áp suất khí bị nhốt là p₀ + h = 86 cmHg.', a: false, why: 'Nằm ngang thì trọng lượng cột thuỷ ngân không đè dọc ống: p = p₀ = 76 cmHg.' },
    { s: `Khi ống nằm ngang, cột khí dài khoảng ${fix(st25(90).l, 1)} cm.`, a: true, why: `ℓ = 86·20/76 ≈ ${fix(st25(90).l, 2)} cm.` },
    { s: 'Khi lật ngược ống, cột khí ngắn lại vì cột thuỷ ngân đè lên nó.', a: false, why: 'Lật ngược thì thuỷ ngân ở dưới: p = 66 cmHg giảm nên cột khí dài ra (26,1 cm).' },
  ],
})}

${teacher(`<p>Ống dài ${DE25.Lcm} cm vẽ theo <b>tỉ lệ 1:2</b> (thước trên bảng gỗ vẫn ghi cm thật) để khi xoay ống không bị cắt khỏi khung nhìn.
Ống nghiêng góc α so với phương thẳng đứng thì chỉ thành phần trọng lượng dọc ống tính vào áp suất: p = p₀ + h·cos α — dùng thanh α để thấy
p thay đổi liên tục từ 86 đến 66 cmHg; đề thi thường chỉ hỏi ba tư thế đứng – ngang – ngược.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): ống thuỷ tinh (tỉ lệ 1:2) gắn trên bảng gỗ có thước cm, bảng quay quanh trục ngang trên giá,
// thước đo góc phía sau trục; khay hứng thuỷ ngân dưới giá; khí áp kế (76 cmHg) bên phải. Mũi tên xanh = khí quyển ép vào miệng ống.
function scene25(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const KT = 0.05, L = DE25.Lcm * KT, rIn = 0.05, rOut = 0.07;
  const PX = -0.75, PZ = 0.35, PY = B0 + 0.24 + L / 2 + 0.06;
  // khay hứng + giá
  const tray = rbox(1.55, 0.05, 1.0, 0.03, 0x8d949b); tray.position.set(PX, B0, PZ); ctx.add(tray);
  const base = rbox(0.62, 0.08, 0.5, 0.03, P.bakelite); base.position.set(PX, B0 + 0.05, PZ - 0.12); ctx.add(base);
  const post2 = disc(0.04, PY - B0 - 0.13, P.steel, { seg: 16, crease: 0 }); post2.position.set(PX, B0 + 0.13, PZ - 0.2); ctx.add(post2);
  const head = rbox(0.12, 0.14, 0.16, 0.03, P.yoke); head.position.set(PX, PY - 0.07, PZ - 0.2); ctx.add(head);
  const axle = disc(0.03, 0.2, P.steel, { seg: 14 }); axle.rotation.x = Math.PI / 2; axle.position.set(PX, PY, PZ - 0.2); ctx.add(axle);
  // thước đo góc (vòng tròn chia độ, mặt hướng +z) đặt sau bảng
  {
    const [c, g] = canvas2d(512, 512);
    g.fillStyle = '#f2ecdd'; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill();
    g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let a = 0; a <= 180; a += 5) {
      const r = (a * Math.PI) / 180, big = a % 30 === 0, x = Math.sin(r), y = -Math.cos(r);
      g.lineWidth = big ? 5 : 2; g.beginPath(); g.moveTo(256 + x * 250, 256 + y * 250); g.lineTo(256 + x * (big ? 214 : 232), 256 + y * (big ? 214 : 232)); g.stroke();
      if (big) { g.font = '800 34px "Be Vietnam Pro"'; g.fillText(`${a}°`, 256 + x * 180, 256 + y * 180); }
    }
    const pro = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, opacity: 0.95 }));
    pro.position.set(PX, PY, PZ - 0.16); pro.raycast = () => {}; ctx.add(pro, { pop: false });
    const rim = solid(new THREE.TorusGeometry(0.5, 0.012, 8, 64), P.brass, { crease: 0 }); rim.position.set(PX, PY, PZ - 0.16); ctx.add(rim);
  }
  // bảng gỗ quay (mặt hướng +z), ống thuỷ tinh, cột khí, cột thuỷ ngân
  const rot = new THREE.Group(); rot.position.set(PX, PY, PZ);
  const board = rbox(0.32, L + 0.16, 0.05, 0.025, P.wood); board.position.set(0, -L / 2 - 0.08, -0.1); rot.add(board);
  {
    // thước cm in dọc bảng (0 ở đáy kín)
    const [c, g] = canvas2d(160, 1200);
    g.fillStyle = '#e2c189'; g.fillRect(0, 0, 160, 1200);
    const ppu = 1200 / (L + 0.16);
    g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let cm = 0; cm <= DE25.Lcm; cm++) {
      const y = 1200 - (0.08 + cm * KT) * ppu, big = cm % 5 === 0;
      g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(160, y); g.lineTo(big ? 104 : 128, y); g.stroke();
      if (big) { g.font = '800 34px "Be Vietnam Pro"'; g.fillText(String(cm), 98, y); }
    }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.11, L + 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    f.position.set(-0.1, 0, -0.073); f.raycast = () => {}; rot.add(f);
  }
  const y0 = -L / 2;                      // đáy kín (toạ độ dọc ống)
  const glass = ringSolid(rIn, rOut, L, P.acrylic, { opacity: 0.25, shadow: false }); glass.position.y = y0; glass.renderOrder = 3; rot.add(glass);
  const endCap = solid(new THREE.SphereGeometry(rOut, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), P.acrylic, { opacity: 0.3, crease: 0, shadow: false }); endCap.position.y = y0; rot.add(endCap);
  [y0 + 0.25, y0 + L - 0.25].forEach((y) => { const cl = rbox(0.17, 0.05, 0.05, 0.015, P.brass, { crease: 0 }); cl.position.set(0, y, -0.07); rot.add(cl); });
  const gasCol = new THREE.Mesh(new THREE.CylinderGeometry(rIn - 0.004, rIn - 0.004, 1, 20), new THREE.MeshBasicMaterial({ color: KM.gasTint, transparent: true, opacity: 0.45, depthWrite: false }));
  gasCol.raycast = () => {}; gasCol.renderOrder = 2; rot.add(gasCol);
  const gas = gasSim({ shape: 'cyl', N: 30, R: rIn - 0.006, y0, H: DE25.l0 * KT, r: 0.013, color: KM.air });
  rot.add(gas.obj);
  const hg = disc(rIn - 0.003, 1, KM.hg, { seg: 20, bevel: 0.0, crease: 0 }); rot.add(hg);
  const meniscus = solid(new THREE.SphereGeometry(rIn - 0.003, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), KM.hg, { crease: 0 }); meniscus.scale.y = 0.5; rot.add(meniscus);
  // khí quyển ép vào miệng ống
  const atm = arrow(0x2f7fc1, { r: 0.02, head: 0.09 }); rot.add(atm);
  atm.aim(V3(0, y0 + L + 0.32, 0), V3(0, -1, 0), 0.26);
  // kim chỉ góc gắn trên bảng, chỉ vào thước đo góc
  const ptr = rbox(0.016, 0.42, 0.012, 0.004, 0xc8553d, { crease: 0 }); ptr.position.set(0, 0.06, -0.035); rot.add(ptr);
  const hub = disc(0.05, 0.05, P.brass, { seg: 18 }); hub.rotation.x = Math.PI / 2; hub.position.z = -0.02; rot.add(hub);
  ctx.add(rot);
  // khí áp kế bên phải (76 cmHg)
  const baro = dialGauge({ min: 60, max: 90, major: 5, minor: 1, unit: 'cmHg', label: 'KHÍ ÁP KẾ', r: 0.3, stem: 0.5 });
  baro.obj.position.set(1.75, B0 + 0.08 + 0.5 + 0.07 + 0.3, -0.25); ctx.add(baro.obj);
  const bb = rbox(0.4, 0.08, 0.32, 0.03, P.bakelite); bb.position.set(1.75, B0, -0.25); ctx.add(bb);
  baro.set(DE25.p0, true);
  // số áp suất khí bị nhốt
  const rP = readout('p = 86,0 cmHg', V3(PX + 0.95, 1.55, PZ + 0.35), V3(PX, PY, PZ), { color: '#2f5a9a', minChars: 12, h: 0.13 });
  ctx.add(rP.obj, { pop: false });
  const plot = paperGraph({ w: 3.2, d: 0.86, x: [0, 180, 15, 'α (°)'], y: [15, 30, 5, 'ℓ (cm)'], title: 'Chiều dài cột khí theo góc nghiêng', xFmt: (v) => (v % 30 ? '' : String(v)), px: 1300 });
  plot.obj.position.set(0.85, 0.003, 2.42); ctx.add(plot.obj, { pop: false });
  const note = ink('Tỉ lệ 1:2 · thước trên bảng ghi cm thật', 0.08, '#6b6250', 600);
  note.position.set(-1.75, 0.004, 2.3); ctx.add(note, { pop: false });

  const curve = Array.from({ length: 91 }, (_, i) => [i * 2, st25(i * 2).l]);
  const fig = ctx.page.querySelector('#vl-fig25');
  let a = DE25.a0, busy = false, lastFig = 0;
  function setA(v) {
    a = v;
    const s = st25(a);
    rot.rotation.z = -(a * Math.PI) / 180;
    const yl = y0 + s.l * KT, yh = yl + DE25.h * KT;
    gasCol.scale.y = s.l * KT; gasCol.position.y = y0 + (s.l * KT) / 2;
    gas.setTop(yl);
    hg.scale.y = (yh - yl) / 1; hg.position.y = yl;
    meniscus.position.y = yh;
    rP.set(`p = ${fix(s.p, 1)} cmHg`);
    { const d = y0 + s.l * KT * 0.5, r = (a * Math.PI) / 180; rP.move(V3(PX + d * Math.sin(r), PY + d * Math.cos(r), PZ)); }
    aSl.set(Math.round(a));
    plot.draw({ series: [{ pts: curve, color: '#2f5a9a', width: 6 }], marks: [{ x: 0, y: st25(0).l, text: '20,0' }, { x: 180, y: st25(180).l, text: fix(st25(180).l, 1), dx: -82, dy: -22 }], point: { x: a, y: s.l }, note: `${fix(s.l, 1)} cm` });
    const now = performance.now();
    if (fig && now - lastFig > 50) { drawFig25(fig, a); lastFig = now; }
    ctx.status(`<div class="st-op">Ống ${pose(a)}: p = ${fix(s.p, 1)} cmHg → ℓ = ${fix(s.l, 1)} cm</div>
      Ban đầu (miệng ở trên): p₁ = 76 + 10 = 86 cmHg, ℓ₁ = 20 cm. Nhiệt độ không đổi: p₁ℓ₁ = pℓ.`);
  }
  ctx.onFrame((dt) => { gas.update(dt, 0.3); plot.flush(); });
  async function turnTo(b, ms) {
    if (busy) return; busy = true;
    const from = a, dur = ms ?? Math.abs(b - from) * 22 + 300;
    if (Math.abs(b - from) > 2) sfxK.slide(dur / 1000, 0.022, 420);
    await ctx.tween(dur, (k) => setA(from + (b - from) * k));
    if (!ctx.alive) return;
    if (from !== b) sfx.pitchOf((st25(a).l - st25(0).l) / (st25(180).l - st25(0).l), { vol: 0.5 });
    busy = false;
    if (fig) drawFig25(fig, a);
  }
  async function flip() {
    shot(ctx, V3(PX, PY, PZ), { zoom: 0.55, hold: 5200 });
    await turnTo(180, 4200);
    if (!ctx.alive) return;
    ctx.info('Lật ngược ống', `p₂ = 76 − 10 = <b>66 cmHg</b> → ℓ₂ = 86·20/66 ≈ <b>${fix(st25(180).l, 1)} cm</b>.<br>
      Đọc trên thước của bảng gỗ: mặt thuỷ ngân dưới cách đáy kín ${fix(st25(180).l, 1)} cm. Cột thuỷ ngân vẫn nằm trong ống (${fix(st25(180).l + DE25.h, 1)} cm &lt; ${DE25.Lcm} cm).`);
  }
  ctx.runs.latnguoc = flip;
  const aSl = rangeCtl({ label: 'α', min: 0, max: 180, step: 1, value: a, unit: '°', onInput: (v) => { if (!busy) setA(v); } });
  ctx.controls([
    { label: ic('rotate', 'Lật ngược ống'), primary: true, onClick: flip },
    { label: ic('rotate', 'Nằm ngang'), onClick: () => { shot(ctx, V3(PX, PY, PZ), { zoom: 0.55, hold: 3500 }); turnTo(90); } },
    { label: ic('pullOut', 'Miệng ở trên'), onClick: () => turnTo(0) },
    aSl,
  ]);
  setA(a);
  if (fig) drawFig25(fig, a);
}
export const page25 = {
  title: 'Ống thuỷ ngân nhốt cột khí',
  caption: ['Hình 2.5. Ống thuỷ tinh có cột thuỷ ngân trên giá xoay (tỉ lệ 1:2)', 'Kéo α để xoay ống hoặc lật ngược; đọc cột khí trên thước'],
  html: html25,
  scene: scene25,
};
