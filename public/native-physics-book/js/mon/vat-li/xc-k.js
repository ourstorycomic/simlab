// Chương 5 · trang 5.11: ôn tập (Phần I trắc nghiệm, Phần II Đúng/Sai, Phần III trả lời ngắn) + 4 trạm kiểm chứng.
// Mỗi lần chỉ hiện MỘT trạm (mẫu tu-k.js, cu-l.js): trạm cũ thu nhỏ rồi trạm mới bật lên; kết quả từng trạm giữ lại.
// A (III.1): khung 100 vòng, 200 cm², B = 0,25 T, n = 25 vòng/s → E₀ = 25π ≈ 78,5 V, E ≈ 55,5 V.
// B (Phần II): đèn 220 V – 100 W, u = 220√2cos(100πt) V → sáng bình thường, I ≈ 0,45 A, I₀ ≈ 0,64 A, 1 giờ: 0,1 kWh.
// C (III.2): máy biến áp N₁ = 1100, N₂ = 60, U₁ = 220 V → U₂ = 12 V.
// D (III.3): P = 1 MW, U = 25 kV, R = 10 Ω, cosφ = 1 → I = 40 A, ΔP = 16 kW, H = 98,4 %.
import { sfx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { mcq, tf, teacher } from '../../engine/ui.js';
import { fix, cm2, genE0, rms, peak, xfU2, transmit, ratedI } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, flatText, readout, arrow, lampHolder, routeWire, tipOf, post, shot } from './mem-kit.js';
import { acMeter, scope, xfCore, loadPanel, acdcSource, pylon, house, xfStation, XC, toParent, terrain } from './xc-kit.js';

const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a;
const DA = { N: 100, S: 200, B: 0.25, n: 25 };
const EA0 = genE0({ N: DA.N, B: DA.B, S: cm2(DA.S), n: DA.n }), EA = rms(EA0);           // 78,5 V; 55,5 V
const DB = { U: 220, P: 100 };
const IB = ratedI(DB.U, DB.P), IB0 = peak(IB);                                              // 0,4545 A; 0,643 A
const DC = { N1: 1100, N2: 60, U1: 220 };
const UC = xfU2(DC.U1, DC.N1, DC.N2);                                                       // 12 V
const DD = { P: 1e6, U: 2.5e4, R: 10 };
const TD = transmit(DD);                                                                    // 40 A, 16 kW, 98,4 %

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Làm bài ở trang này trước, rồi dùng các <b>trạm kiểm chứng</b> bên phải để xem lại hiện tượng và số liệu của từng câu.</p>

<h3>Phần I. Trắc nghiệm nhiều phương án</h3>
${mcq([
  { q: 'Điện áp u = 100√2·cos(120πt) V có tần số là', options: ['120 Hz', '60 Hz', '100 Hz', '50 Hz'], answer: 'b', explain: 'ω = 120π rad/s → f = ω/2π = 60 Hz.' },
  { q: 'Số chỉ của vôn kế xoay chiều cho biết giá trị', options: ['tức thời', 'cực đại', 'hiệu dụng', 'trung bình'], answer: 'c', explain: 'Vôn kế, ampe kế xoay chiều đo giá trị hiệu dụng.' },
  { q: 'Máy biến áp KHÔNG hoạt động được khi cuộn sơ cấp nối với', options: ['điện lưới 220 V – 50 Hz', 'nguồn xoay chiều 12 V', 'acquy 12 V', 'máy phát điện xoay chiều'], answer: 'c', explain: 'Acquy cho dòng một chiều không đổi → từ thông không biến thiên → không có cảm ứng.' },
  { q: 'Trong máy phát điện xoay chiều công suất lớn, các cuộn dây (phần ứng) thường đặt ở', options: ['rôto', 'stato', 'vành khuyên', 'chổi quét'], answer: 'b', explain: 'Cuộn dây đứng yên (stato), nam châm quay (rôto) → không cần dẫn dòng lớn qua vành khuyên.' },
  { q: 'Giữ nguyên công suất phát và đường dây, tăng điện áp truyền tải lên 5 lần thì công suất hao phí', options: ['giảm 5 lần', 'giảm 25 lần', 'tăng 5 lần', 'giảm 10 lần'], answer: 'b', explain: 'ΔP tỉ lệ nghịch với U²: 5² = 25.' },
  { q: 'Khung dây quay đều trong từ trường đều (trục ⊥ B). Suất điện động trong khung có độ lớn cực đại khi', options: ['mặt khung vuông góc với đường sức', 'mặt khung song song với đường sức', 'từ thông qua khung cực đại', 'khung vừa bắt đầu quay'], answer: 'b', explain: 'Mặt khung ∥ đường sức: Φ = 0 nhưng biến thiên nhanh nhất → |e| = E₀.' },
])}

<h3>Phần II. Đúng/Sai</h3>
<p>Một bóng đèn ghi <b>${DB.U} V – ${DB.P} W</b> được mắc vào điện áp xoay chiều <b>u = 220√2·cos(100πt) V</b>. Coi điện trở đèn không đổi. (Trạm B)</p>
${tf({
  stem: 'Xét các phát biểu sau:',
  items: [
    { s: 'Đèn sáng bình thường.', a: true, why: 'Điện áp hiệu dụng U = 220√2/√2 = 220 V đúng bằng định mức.' },
    { s: 'Cường độ hiệu dụng qua đèn xấp xỉ 0,45 A.', a: true, why: `I = P/U = 100/220 ≈ ${fix(IB, 2)} A.` },
    { s: 'Cường độ dòng điện cực đại qua đèn xấp xỉ 0,45 A.', a: false, why: `I₀ = I√2 ≈ ${fix(IB0, 2)} A.` },
    { s: 'Trong 1 giờ đèn tiêu thụ điện năng 0,1 kWh.', a: true, why: 'A = Pt = 0,1 kW · 1 h = 0,1 kWh.' },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns([
  { q: `Khung dây ${DA.N} vòng, mỗi vòng ${DA.S} cm², quay đều ${DA.n} vòng/s trong từ trường đều ${fix(DA.B, 2)} T (trục quay ⊥ B). Suất điện động hiệu dụng bằng bao nhiêu vôn? (làm tròn đến một chữ số thập phân) (Trạm A)`,
    a: +EA.toFixed(1), tol: 0.004, unit: 'V', why: `ω = 2π·25 = 50π; E₀ = 100·0,25·0,02·50π = 25π ≈ ${fix(EA0, 1)} V; E = E₀/√2 ≈ ${fix(EA, 1)} V.` },
  { q: `Máy biến áp lí tưởng có N₁ = ${DC.N1} vòng, N₂ = ${DC.N2} vòng, cuộn sơ cấp nối với điện áp ${DC.U1} V. Điện áp hiệu dụng ở cuộn thứ cấp bằng bao nhiêu vôn? (Trạm C)`,
    a: UC, tol: 0.001, unit: 'V', why: `U₂ = 220·60/1100 = ${fix(UC, 0)} V.` },
  { q: 'Một nhà máy truyền đi công suất 1 MW với điện áp nơi phát 25 kV, đường dây có điện trở tổng 10 Ω, cosφ = 1. Hiệu suất truyền tải bằng bao nhiêu phần trăm? (làm tròn đến một chữ số thập phân) (Trạm D)',
    a: +(TD.H * 100).toFixed(1), tol: 0.001, unit: '%', why: `I = 10⁶/25 000 = ${fix(TD.I, 0)} A; ΔP = 40²·10 = 16 kW → H = 1 − 16/1000 = ${fix(TD.H * 100, 1)} %.` },
])}

${teacher(`<p>Câu II c) là bẫy cực đại – hiệu dụng; câu III.1 cần đổi cm² và nhớ chia √2; câu III.3 nhắc lại I = P/U với U ở nơi phát.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group(), D: new THREE.Group() };
  const SC = { A: 1.15, B: 1.15, C: 1.1, D: 1.0 };
  const tags = {};
  function tag(k, text, done = false) {
    if (tags[k]) G[k].remove(tags[k]);
    const t = flatText(text, { h: 0.17 / SC[k], weight: 800, color: done ? '#2f6a3c' : '#3a2f24' });
    t.position.set(0, (0.004 - B0 * (1 - SC[k])) / SC[k], (2.3 - 0.15) / SC[k]); G[k].add(t); tags[k] = t;
  }
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];

  /* ----- Trạm A: máy phát khung quay ----- */
  const A = G.A;
  // Đặt THẲNG như trang 5.2 (người dùng 2026-11-30): trục quay nằm ngang trái – phải, nam châm chữ C cực N trên / S dưới, B hướng xuống
  const AX = -0.55, AY = 0.95, AZ = -0.1;
  const addA = (o) => { A.add(o); return o; };
  addA(rbox(0.9, AY + 0.62 - B0, 0.18, 0.05, P.yoke)).position.set(AX, B0, AZ - 0.45);
  addA(rbox(0.9, AY - 0.62 - B0, 0.55, 0.04, P.yoke)).position.set(AX, B0, AZ - 0.05);
  addA(rbox(0.9, 0.18, 0.8, 0.05, P.spole)).position.set(AX, AY - 0.62, AZ - 0.12);
  addA(rbox(0.9, 0.18, 0.8, 0.05, P.npole)).position.set(AX, AY + 0.44, AZ - 0.12);
  addA(decal('N', { h: 0.15 })).position.set(AX, AY + 0.53, AZ + 0.282);
  addA(decal('S', { h: 0.15 })).position.set(AX, AY - 0.53, AZ + 0.282);
  [-0.42, 0.42].forEach((dx) => [-0.2, 0.2].forEach((dz) => { const a = arrow(LINE, { r: 0.009, head: 0.05 }); a.aim(Vc(AX + dx, AY + 0.43, AZ + dz), Vc(0, -1, 0), 0.86); addA(a); }));
  [AX - 0.56, AX + 0.84].forEach((x) => {
    addA(rbox(0.11, AY - B0 - 0.05, 0.18, 0.03, P.bakelite)).position.set(x, B0, AZ);
    const hub = disc(0.06, 0.11, P.brass, { seg: 22, y0: -0.055 }); hub.rotation.z = Math.PI / 2; hub.position.set(x, AY, AZ); addA(hub);
  });
  const rotA = new THREE.Group(); rotA.position.set(AX, AY, AZ); addA(rotA);
  const axA = disc(0.022, 1.55, P.steel, { seg: 14, crease: 0, y0: -0.62 }); axA.rotation.z = -Math.PI / 2; rotA.add(axA);
  for (let i = 0; i < 2; i++) {
    const p = new THREE.CurvePath(), a = 0.34, b = 0.32, dy = (i - 0.5) * 0.03, pts = [Vc(-a, dy, -b), Vc(a, dy, -b), Vc(a, dy, b), Vc(-a, dy, b), Vc(-a, dy, -b)];
    for (let j = 0; j < 4; j++) p.add(new THREE.LineCurve3(pts[j], pts[j + 1]));
    rotA.add(solid(new THREE.TubeGeometry(p, 64, 0.018, 8, true), P.copper, { crease: 0 }));
  }
  [-0.36, 0.36].forEach((x) => { const b = rbox(0.04, 0.04, 0.7, 0.012, P.bakelite, { crease: 0 }); b.position.set(x, -0.02, 0); rotA.add(b); });
  const RXA = [0.56, 0.68];
  RXA.forEach((x) => { const r = disc(0.08, 0.05, P.brass, { seg: 28, y0: -0.025 }); r.rotation.z = -Math.PI / 2; r.position.x = x; rotA.add(r); });
  // chổi quét dưới hai vành khuyên + hai cọc ra ở chân trụ
  const BXA = AX + 0.62;
  addA(rbox(0.22, AY - 0.2 - B0, 0.14, 0.03, P.bakelite)).position.set(BXA, B0, AZ);
  RXA.forEach((x) => { addA(rbox(0.045, 0.07, 0.05, 0.01, 0x3a3a3c)).position.set(AX + x, AY - 0.15, AZ); });
  addA(rbox(0.42, 0.05, 0.22, 0.02, P.bakelite)).position.set(BXA, B0, AZ + 0.3);
  const pA1 = post(P.wireRed, 0.8), pA2 = post(P.wireBlack, 0.8);
  pA1.position.set(BXA - 0.11, B0 + 0.05, AZ + 0.32); pA2.position.set(BXA + 0.11, B0 + 0.05, AZ + 0.32); addA(pA1); addA(pA2);
  const tA1 = tipOf(pA1), tA2 = tipOf(pA2);
  RXA.forEach((x, i) => { const t = i ? tA2 : tA1; addA(routeWire([Vc(AX + x, AY - 0.18, AZ + 0.04), Vc(AX + x, AY - 0.18, AZ + 0.09), Vc(t.x, B0 + 0.2, AZ + 0.09), Vc(t.x, t.y + 0.05, t.z), t], P.copper, { r: 0.008, rad: 0.04 })); });
  const vmA = acMeter({ sym: 'V', max: 100, major: 20, minor: 2 }); vmA.obj.position.set(1.45, B0, 0.35); A.add(vmA.obj);
  const tVa = tipOf(vmA.minus), tVb = tipOf(vmA.plus);
  const upA = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];
  A.add(routeWire([...upA(tA2).reverse(), Vc(tA2.x, Y0, 1.02), Vc(tVa.x, Y0, 1.02), ...front(tVa).reverse()], P.wireBlack));
  A.add(routeWire([...upA(tA1).reverse(), Vc(tA1.x, Y0, 1.18), Vc(tVb.x, Y0, 1.18), ...front(tVb).reverse()], P.wireRed));
  const rA = readout('E = ? V', Vc(0.75, 1.75, 0.1), Vc(AX + 0.3, AY, AZ + 0.3), { minChars: 11, h: 0.13 }); A.add(rA.obj);

  /* ----- Trạm B: đèn 220 V – 100 W + dao động kí + ampe kế ----- */
  const Bg = G.B;
  const srcB = acdcSource({ title: 'LƯỚI ĐIỆN', sub: 'u = 220√2cos(100πt) V' }); srcB.obj.position.set(-1.55, B0, -0.6); Bg.add(srcB.obj);
  const scB = scope(); scB.obj.position.set(1.4, B0, -0.6); Bg.add(scB.obj);
  const lampB = lampHolder(); lampB.obj.scale.setScalar(2.0); lampB.obj.position.set(0.0, B0, 0.15); Bg.add(lampB.obj);
  const amB = acMeter({ sym: 'A', max: 1, major: 0.2, minor: 0.02 }); amB.obj.position.set(-1.2, B0, 0.75); Bg.add(amB.obj);
  const [sa, sb, la, lb, ma, mb] = [srcB.a, srcB.b, lampB.a, lampB.b, amB.plus, amB.minus].map(tipOf);
  Bg.add(routeWire([...front(sa), Vc(sa.x, Y0, 1.3), Vc(ma.x, Y0, 1.3), ...front(ma).reverse()], P.wireRed));
  Bg.add(routeWire([...front(mb), Vc(mb.x, Y0, 1.42), Vc(la.x, Y0, 1.42), ...up(la)], P.wireRed));
  Bg.add(routeWire([...up(lb).reverse(), Vc(lb.x, Y0, lb.z + 0.4), Vc(0.6, Y0, lb.z + 0.4), Vc(0.6, Y0, 0.0), Vc(sb.x, Y0, 0.0), ...front(sb).reverse()], P.wireBlack));
  const rB = readout('I₀ = ? A', Vc(0.9, 1.5, 0.4), Vc(0.0, 0.8, 0.15), { minChars: 11, h: 0.13 }); Bg.add(rB.obj);

  /* ----- Trạm C: máy biến áp 1100/60 vòng ----- */
  const Cg = G.C;
  const baseC = rbox(2.1, 0.1, 0.85, 0.03, P.wood); baseC.position.set(-0.2, B0, -0.2); Cg.add(baseC);
  const xfC = xfCore({ W: 1.5, H: 1.2, t: 0.24, dz: 0.34 }); xfC.obj.position.set(-0.2, B0 + 0.1, -0.2); Cg.add(xfC.obj);
  xfC.obj.add(xfC.coil(-1, 22), xfC.coil(1, 1));
  const lC = decal(`N₁ = ${DC.N1} · N₂ = ${DC.N2} vòng (mỗi vòng vẽ ≈ 50 vòng)`, { h: 0.045, color: '#3a2a1a', weight: 800 }); lC.position.set(-0.2, B0 + 0.05, 0.227); Cg.add(lC);
  const srcC = acdcSource({ title: 'NGUỒN XOAY CHIỀU', sub: '220 V – 50 Hz' }); srcC.obj.scale.setScalar(0.85); srcC.obj.position.set(-1.85, B0, -0.95); Cg.add(srcC.obj);
  const ldC = loadPanel({ title: 'TẢI' }); ldC.obj.position.set(1.65, B0, -0.4); Cg.add(ldC.obj);
  const fluxC = currentDots(xfC.flux, 18, LINE); xfC.obj.add(fluxC.obj);
  // cọc của hai cuộn trên đế + dây ra cuộn + dây nối nguồn / tải (lồng nhau, không bắt chéo)
  const cC = [];
  [[xfC.xL, xfC.obj.children.find((o) => o.userData?.x === xfC.xL)], [xfC.xR, xfC.obj.children.find((o) => o.userData?.x === xfC.xR)]].forEach(([xl, coil]) => {
    const ps = [-0.14, 0.14].map((dx, i) => { const p = post(i ? P.wireBlack : P.wireRed, 0.85); p.position.set(-0.2 + xl + dx, B0 + 0.1, 0.16); Cg.add(p); return p; });
    const tt = ps.map(tipOf); cC.push(tt);
    if (coil) [coil.userData.ends.a, coil.userData.ends.b].forEach((e0, i) => {
      const e = e0.clone().add(xfC.obj.position), t2 = tt[i];
      Cg.add(routeWire([e, Vc(e.x, e.y, e.z + 0.05), Vc(t2.x, Math.max(e.y - 0.02, t2.y + 0.12), t2.z - 0.04), Vc(t2.x, t2.y + 0.04, t2.z), t2], 0x9b5a2e, { r: 0.008, rad: 0.04 }));
    });
  });
  const [cSA, cSB, cLA, cLB] = [srcC.a, srcC.b, ldC.a, ldC.b].map(tipOf);
  Cg.add(routeWire([...front(cSA), Vc(cSA.x, Y0, 0.62), Vc(cC[0][1].x, Y0, 0.62), ...up(cC[0][1])], P.wireRed));
  Cg.add(routeWire([...up(cC[0][0]).reverse(), Vc(cC[0][0].x, Y0, 0.48), Vc(cSB.x, Y0, 0.48), ...front(cSB).reverse()], P.wireBlack));
  Cg.add(routeWire([...up(cC[1][1]).reverse(), Vc(cC[1][1].x, Y0, 0.48), Vc(cLA.x, Y0, 0.48), ...up(cLA)], P.wireRed));
  Cg.add(routeWire([...up(cLB).reverse(), Vc(cLB.x, Y0, 0.62), Vc(cC[1][0].x, Y0, 0.62), ...up(cC[1][0])], P.wireBlack));

  /* ----- Trạm D: truyền tải 1 MW, 25 kV, 10 Ω ----- */
  const Dg = G.D;
  const gr = terrain(5.0, 2.6, { grass: 0x2f7a45, path: 0x8f7a58 }); gr.position.set(0, B0, 0.3); Dg.add(gr);
  const G0 = B0 + 0.07;
  const stU = xfStation({ label: '25 kV', s: 1.4 }); stU.obj.position.set(-1.9, G0, 0.0); Dg.add(stU.obj);
  const stD = xfStation({ label: 'HẠ ÁP', s: 1.4 }); stD.obj.position.set(1.9, G0, 0.0); Dg.add(stD.obj);
  const pyD = [-0.75, 0.75].map((x) => { const p = pylon({ h: 1.5 }); p.obj.rotation.y = Math.PI / 2; p.obj.position.set(x, G0, 0.0); Dg.add(p.obj); return p; });
  const hk = pyD.map((p) => [toParent(p.obj, p.hooks[2].clone()), toParent(p.obj, p.hooks[3].clone())]);
  const bu = [0, 2].map((i) => toParent(stU.obj, stU.bush[i].clone())), bd = [0, 2].map((i) => toParent(stD.obj, stD.bush[i].clone()));
  const wireD = [0, 1].map((k) => {
    const nodes = [bu[k], hk[0][k], hk[1][k], bd[k]], pts = [nodes[0]];
    for (let i = 1; i < nodes.length; i++) for (let s = 1; s <= 12; s++) { const t = s / 12; pts.push(nodes[i - 1].clone().lerp(nodes[i], t).add(Vc(0, -0.14 * 4 * t * (1 - t), 0))); }
    const c = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.016, 6), new THREE.MeshBasicMaterial({ color: 0xd1d6db })); m.raycast = () => {}; Dg.add(m);
    const d = currentDots(c, 18, CUR); Dg.add(d.obj); return d;
  });
  const hsD = []; for (let i = 0; i < 5; i++) { const h = house({}); h.obj.scale.setScalar(0.8); h.obj.position.set(0.6 + i * 0.42, G0, 1.15); Dg.add(h.obj); hsD.push(h); }
  const rD = readout('H = ? %', Vc(0.0, 1.85, 0.2), Vc(0.0, 1.15, 0.0), { minChars: 11, h: 0.13 }); Dg.add(rD.obj);

  Object.entries(G).forEach(([k, g], i) => { g.visible = i === 0; g.scale.setScalar(SC[k]); g.position.set(0, B0 * (1 - SC[k]), 0.15); ctx.add(g, { pop: false }); });

  /* ----- trạng thái từng trạm ----- */
  let spinA = false, thA = 0, onB = false, onC = false, onD = false, ph = 0;
  const RESET = {
    A: () => { spinA = false; vmA.set(0); rA.set('E = ? V'); tag('A', 'III.1 · E = ? V'); },
    B: () => { onB = false; lampB.set(0); amB.set(0); srcB.showU('0 V'); srcB.showI('0 A'); scB.plot({ label: '100 V/ô · 4 ms/ô' }); rB.set('I₀ = ? A'); tag('B', 'Phần II · đèn 220 V – 100 W'); },
    C: () => { onC = false; srcC.showU('0 V'); srcC.showI('0 A'); ldC.showU('0,0'); ldC.showI('0,00'); ldC.set(0); fluxC.set(false); tag('C', 'III.2 · U₂ = ? V'); },
    D: () => { onD = false; wireD.forEach((d) => d.set(false)); hsD.forEach((h) => h.set(0)); rD.set('H = ? %'); tag('D', 'III.3 · H = ? %'); },
  };
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt * Math.PI;
    if (spinA) thA += dt * 2.2;
    rotA.rotation.x = thA;
    vmA.update(dt); amB.update(dt);
    fluxC.update(dt, onC ? 0.5 * Math.sin(ph) : 0);
    wireD.forEach((d, k) => d.update(dt, (k ? -1 : 1) * 0.5 * Math.sign(Math.cos(ph * 0.5) + 1e-6)));
  });
  let motor;
  const RUN = {
    async A() {
      RESET.A(); spinA = true;
      motor?.stop();
      motor = loop(ctx, 'motor', { rpm: 1500, vol: 0.35 });
      await ctx.sleep(600); vmA.set(EA);
      if (ctx.alive && active === 'A' && !switching) sfx.tick({ vol: 0.55 });
      await ctx.sleep(2200);
      motor?.stop();
      if (!ctx.alive) return;
      rA.set(`E = ${fix(EA, 1)} V`);
      tag('A', `III.1 · E = ${fix(EA, 1)} V ✓`, true);
      ctx.info('Kiểm chứng III.1', `ω = 2π·25 = 50π rad/s; E₀ = 100·0,25·0,02·50π = 25π ≈ <b>${fix(EA0, 1)} V</b>; vôn kế chỉ E = E₀/√2 ≈ <b>${fix(EA, 1)} V</b>.`);
    },
    async B() {
      RESET.B(); onB = true;
      sfx.toggle(true, { vol: 0.45 });
      srcB.showU('220 V~'); srcB.showI(`${fix(IB, 3)} A~`);
      scB.plot({ traces: [{ f: (u) => (311 * Math.cos(2 * Math.PI * 2 * u)) / 100 }], label: '100 V/ô · 4 ms/ô', hlines: [{ y: 3.11 }] });
      await ctx.tween(1500, (k) => lampB.set(k)); amB.set(IB);
      await ctx.sleep(1200);
      if (!ctx.alive) return;
      rB.set(`I₀ = ${fix(IB0, 2)} A`);
      tag('B', `Phần II · Đ – Đ – S – Đ ✓`, true);
      ctx.info('Kiểm chứng Phần II', `U = 220 V = định mức → đèn sáng bình thường (a đúng). Ampe kế chỉ hiệu dụng I = 100/220 ≈ <b>${fix(IB, 2)} A</b> (b đúng); cực đại I₀ ≈ <b>${fix(IB0, 2)} A</b> (c sai). 1 giờ: 0,1 kWh (d đúng).`);
    },
    async C() {
      RESET.C(); onC = true; fluxC.set(true);
      sfx.buzz({ f: 100, dur: 0.65, vol: 0.45 });
      srcC.showU('220 V~'); srcC.showI('0,05 A~');
      await ctx.tween(1500, (k) => { ldC.showU(fix(UC * k, 1)); ldC.set(k * 0.8); });
      ldC.showU(fix(UC, 1)); ldC.showI('0,50');
      if (!ctx.alive) return;
      tag('C', `III.2 · U₂ = ${fix(UC, 0)} V ✓`, true);
      ctx.info('Kiểm chứng III.2', `U₂ = U₁·N₂/N₁ = 220·60/1100 = <b>${fix(UC, 0)} V</b> (máy hạ áp).`);
    },
    async D() {
      RESET.D(); onD = true; wireD.forEach((d) => d.set(true));
      for (let i = 0; i < hsD.length && ctx.alive; i++) {
        hsD[i].set(1);
        if (active === 'D' && !switching && (i === 0 || i === hsD.length - 1)) sfx.relay({ vol: 0.45 });
        await ctx.sleep(250);
      }
      if (!ctx.alive) return;
      rD.set(`H = ${fix(TD.H * 100, 1)} %`);
      tag('D', `III.3 · H = ${fix(TD.H * 100, 1)} % ✓`, true);
      ctx.info('Kiểm chứng III.3', `I = P/U = 10⁶/25 000 = <b>${fix(TD.I, 0)} A</b>; ΔP = I²R = 1600·10 = <b>16 kW</b>; H = 1 − 16/1000 = <b>${fix(TD.H * 100, 1)} %</b>.`);
    },
  };
  const NAME = { A: 'III.1 · máy phát khung quay', B: 'Phần II · đèn 220 V – 100 W', C: 'III.2 · máy biến áp', D: 'III.3 · truyền tải 1 MW' };
  const busy = { A: false, B: false, C: false, D: false };
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    motor?.stop();
    sfx.vanish({ vol: 0.4 });
    const old = G[active], nw = G[k], so = SC[active], sn = SC[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    if (ctx.alive) sfx.appear({ vol: 0.4 });
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    nw.position.y = B0 * (1 - sn);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    ctx.status(`<div class="st-op">Trạm ${NAME[k]}</div>Bấm Kiểm chứng. Kết quả của từng trạm được giữ lại khi chuyển trạm.`);
  }
  const btns = ctx.controls([
    { label: ic('play', 'Kiểm chứng trạm này'), onClick: async () => { if (switching || busy[active]) return; busy[active] = true; const k = active; shot(ctx, Vc(0, 0.8, 0.3), { zoom: 0.6, hold: 5000 }); await RUN[k](); busy[k] = false; } },
    { label: 'III.1', onClick: () => pick('A') }, { label: 'Phần II', onClick: () => pick('B') }, { label: 'III.2', onClick: () => pick('C') }, { label: 'III.3', onClick: () => pick('D') },
    { label: ic('erase', 'Làm lại trạm'), onClick: () => { if (!busy[active] && !switching) { if (active === 'A') motor?.stop(); RESET[active](); } } },
  ]);
  const sel = btns.slice(1, 5); sel.forEach((b, i) => { b.dataset.k = 'ABCD'[i]; b.classList.toggle('primary', i === 0); });
  Object.values(RESET).forEach((f) => f());
  void onB; void onD; void tipOf;
  wireShort(ctx.page);
  ctx.status('<div class="st-op">Trạm III.1 · máy phát khung quay</div>Làm bài ở trang trái trước. Chọn trạm bằng các nút III.1 / Phần II / III.2 / III.3, bấm Kiểm chứng; kết quả mỗi trạm được giữ lại.');
}

export const page511 = {
  title: 'Ôn tập Chương 5',
  caption: ['Hình 5.11. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm Kiểm chứng; kết quả mỗi trạm được giữ lại'],
  html,
  scene,
};
