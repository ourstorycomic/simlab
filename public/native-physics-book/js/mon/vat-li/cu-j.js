// Chương 4 — Cảm ứng điện từ · trang 4.10: những "máy phát điện" nhỏ quanh ta. Ba trạm, mỗi lần hiện một:
//  A. Đèn pin lắc (không pin): ống trong suốt, nam châm trượt qua cuộn dây ở giữa, tụ điện tích điện, LED ở đầu. Lắc nhanh → sáng hơn.
//     e = −N·dΦ/dt với Φ(x) của nam châm trên trục cuộn dây (vl-core magnetEmf) — định tính.
//  B. Đinamo xe đạp: bánh xe làm núm lăn quay → nam châm quay trong cuộn dây có lõi sắt (vỏ cắt nửa trên) → đèn sáng; đạp nhanh sáng hơn.
//  C. Micro điện động (cắt nửa trước): sóng âm làm màng + cuộn dây dao động trong khe nam châm → e biến đổi theo âm thanh (ngược với loa trang 3.8).
import * as THREE from 'three';
import { sfx, loop, sfxVolume } from '../../engine/sfx.js';
import { sound } from '../../engine/sound.js';
import { tf, keybox, teacher, predict } from '../../engine/ui.js';
import { fix, magnetEmf } from './vl-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, readout, tagPill, routeWire, glow, lampHolder, tipOf, halfLathe, ringProf, stripChart, shot, gripHand, canvas2d, canvasTex, post } from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Chỉ cần làm từ thông qua một cuộn dây thay đổi là có điện. Ba dụng cụ dưới đây đều là <b>máy phát điện nhỏ</b>: cơ năng
(tay lắc, chân đạp, sóng âm) → điện năng.</p>

<h3>1. Đèn pin lắc (không cần pin)</h3>
<p>Lắc đèn làm <b>nam châm trượt qua lại trong cuộn dây</b> → từ thông qua cuộn dây biến thiên → dòng điện cảm ứng <b>sạc tụ điện</b>, tụ điện thắp đèn.
<b>Lắc càng nhanh</b>, từ thông biến thiên càng nhanh → suất điện động càng lớn → đèn càng sáng.</p>

<h3>2. Đinamo xe đạp</h3>
<p>Bánh xe làm <b>nam châm quay trước cuộn dây có lõi sắt</b> → từ thông qua cuộn dây đổi chiều liên tục → <b>dòng điện xoay chiều</b> thắp đèn.
<b>Đạp nhanh</b> → nam châm quay nhanh → đèn sáng hơn.</p>

<h3>3. Micro điện động</h3>
<p>Sóng âm làm <b>màng và cuộn dây dao động</b> trong từ trường của nam châm → suất điện động cảm ứng <b>biến đổi theo âm thanh</b>.
Nói to → màng dao động mạnh → tín hiệu lớn; âm cao → dao động nhanh → tín hiệu dày hơn. Micro hoạt động <b>ngược với loa</b>:
loa đổi điện năng thành âm (lực từ, trang 3.8), micro đổi âm thành điện năng (cảm ứng điện từ).</p>

${keybox('Phanh tái sinh của xe điện', `
<p>Khi phanh, <b>động cơ chuyển thành máy phát</b>: bánh xe quay làm sinh dòng điện cảm ứng <b>sạc lại pin</b>; đồng thời lực từ (theo định luật Lenz)
<b>cản</b> bánh xe → xe chậm lại. Động năng của xe → điện năng trong pin, thay vì thành nhiệt ở má phanh.</p>`)}

${predict({
  q: 'Lắc đèn pin lắc nhanh gấp đôi (cùng biên độ). Đèn sẽ',
  options: ['sáng hơn', 'sáng như cũ', 'tối hơn', 'tắt vì nam châm không kịp trượt'],
  answer: 'a', run: 'lacnhanh',
  explain: 'Nam châm qua cuộn dây nhanh hơn → từ thông biến thiên nhanh hơn → suất điện động lớn hơn → tụ được nạp nhiều hơn → đèn sáng hơn.',
})}

${tf({
  stem: 'Về các dụng cụ phát điện nhỏ:',
  items: [
    { s: 'Đèn pin lắc sáng được nhờ hiện tượng cảm ứng điện từ.', a: true, why: 'Nam châm trượt qua cuộn dây → từ thông biến thiên → dòng điện cảm ứng.' },
    { s: 'Đinamo xe đạp tạo ra dòng điện một chiều không đổi.', a: false, why: 'Nam châm quay làm từ thông đổi chiều liên tục → dòng điện xoay chiều.' },
    { s: 'Micro điện động biến dao động âm thành tín hiệu điện nhờ cuộn dây dao động trong từ trường.', a: true, why: 'Cuộn dây gắn màng dao động trong khe nam châm → suất điện động cảm ứng theo âm thanh.' },
    { s: 'Khi xe điện phanh tái sinh, lực từ giúp bánh xe quay nhanh hơn.', a: false, why: 'Theo định luật Lenz, lực từ luôn CẢN chuyển động → xe chậm lại, động năng → điện năng.' },
  ],
})}

${teacher(`<p>Độ sáng đèn và độ lớn tín hiệu trên ba trạm là định tính (tỉ lệ với tốc độ biến thiên từ thông), không phải số đo. Trạm micro cắt nửa trước
để thấy cuộn dây gắn sau màng nằm trong khe hình vành khuyên của nam châm.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group() };
  const SC = { A: 1.1, B: 1.12, C: 1.25 };   // phóng to từng trạm (mặt bàn giữ nguyên độ cao)
  Object.entries(G).forEach(([k, g], i) => { g.visible = i === 0; g.scale.setScalar(SC[k]); g.position.y = B0 * (1 - SC[k]); ctx.add(g, { pop: false }); });

  /* ===== Trạm A: đèn pin lắc (vỏ trong suốt), bàn tay cầm ở đuôi ===== */
  // trục đèn = trục x của nhóm fl; đầu đèn ở +x. Trong ống: lò xo đệm – nam châm trượt – lò xo đệm, cuộn dây quấn ngoài ống,
  // vách ngăn rồi ngăn mạch (bo mạch + tụ điện), đầu đèn nhôm có chóa phản quang, LED và thấu kính.
  const AY = 0.78, AZ = 0.15, TL = 2.3, TR = 0.17, FX0 = -0.15;
  const XW = TL / 2 - 0.6;                         // vách ngăn giữa ống nam châm và ngăn mạch
  const SPR = 0.14, MH = 0.17;                     // dài lò xo, nửa chiều dài nam châm
  const LO = -TL / 2 + 0.08 + SPR + MH, HI = XW - SPR - MH, CX0 = (LO + HI) / 2;   // hành trình nam châm, tâm cuộn dây
  const fl = new THREE.Group(); fl.position.set(FX0, AY, AZ); G.A.add(fl);
  const shell = solid(new THREE.CylinderGeometry(TR, TR, TL, 40, 1, true).rotateZ(Math.PI / 2), P.acrylic, { opacity: 0.22, crease: 0, edge: false, shadow: false, side: THREE.DoubleSide });
  shell.material.depthWrite = false; shell.renderOrder = 4; fl.add(shell);
  // nắp đuôi cao su + khoen + dây đeo
  const tail = disc(TR + 0.025, 0.11, 0x2b2d31, { seg: 32 }); tail.rotation.z = Math.PI / 2; tail.position.x = -TL / 2 + 0.03; fl.add(tail);
  const eye = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 20), new THREE.MeshStandardMaterial({ color: 0xb5bac0, metalness: 0.6, roughness: 0.35 })); eye.rotation.y = Math.PI / 2; eye.position.x = -TL / 2 - 0.12; fl.add(eye);
  const strap = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-TL / 2 - 0.12, -0.04, 0), V(-TL / 2 - 0.2, -0.2, 0.02), V(-TL / 2 - 0.16, -0.36, 0.04), V(-TL / 2 - 0.05, -0.3, 0.03), V(-TL / 2 - 0.1, -0.06, 0)]), 30, 0.014, 6), 0x3f5f8a, { crease: 0 });
  fl.add(strap);
  // đầu đèn: vỏ nhôm loe (tiện xoay, trục y → +x), rãnh khía, chóa phản quang bạc, LED, thấu kính
  const headG = new THREE.Group(); headG.rotation.z = -Math.PI / 2; headG.position.x = TL / 2 - 0.03; fl.add(headG);
  const hp2 = [[TR - 0.01, 0], [TR + 0.03, 0], [TR + 0.036, 0.07], [TR + 0.075, 0.24], [TR + 0.085, 0.27], [TR + 0.085, 0.33], [TR + 0.06, 0.34], [TR + 0.055, 0.31], [TR - 0.01, 0.31]].map(([x, y]) => new THREE.Vector2(x, y));
  headG.add(solid(new THREE.LatheGeometry(hp2, 48), 0x4d545c, { crease: 40 }));
  [0.05, 0.09, 0.13].forEach((y) => { const k = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.04 + (y - 0.05) * 0.2, 0.006, 6, 40), new THREE.MeshStandardMaterial({ color: 0x2f3439, roughness: 0.6 })); k.rotation.x = Math.PI / 2; k.position.y = y; headG.add(k); });
  const refl = solid(new THREE.LatheGeometry([new THREE.Vector2(0.035, 0.12), new THREE.Vector2(TR + 0.05, 0.31)], 40), 0xe6e9ec, { crease: 0, edge: false, side: THREE.DoubleSide }); headG.add(refl);
  const ledBulb = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xffe9a8, emissiveIntensity: 0.2 })); ledBulb.position.y = 0.14; headG.add(ledBulb);
  const lensM = solid(new THREE.CylinderGeometry(TR + 0.058, TR + 0.058, 0.012, 40), 0xeaf2f4, { opacity: 0.3, crease: 0, edge: false, shadow: false }); lensM.material.depthWrite = false; lensM.position.y = 0.318; headG.add(lensM);
  const ledGlow = glow('#fff1c4', 1.3); ledGlow.position.x = TL / 2 + 0.36; fl.add(ledGlow);
  // nút bấm cao su trên thân, gần đầu đèn
  // vòng cao su ôm thân ngay sau đầu đèn, mang nút bấm
  const collar = solid(new THREE.CylinderGeometry(TR + 0.016, TR + 0.016, 0.24, 36).rotateZ(Math.PI / 2), 0x2b2d31, { crease: 0 }); collar.position.x = TL / 2 - 0.15; fl.add(collar);
  const btn = rbox(0.09, 0.03, 0.07, 0.014, 0x4a4f55); btn.position.set(TL / 2 - 0.15, TR + 0.008, 0); fl.add(btn);
  // cuộn dây trên lõi quấn (hai bích nhựa) quanh giữa hành trình nam châm
  [-1, 1].forEach((s) => { const f = solid(new THREE.CylinderGeometry(TR + 0.065, TR + 0.065, 0.03, 36).rotateZ(Math.PI / 2), 0xe0d6bf, { crease: 0 }); f.position.x = CX0 + s * 0.25; fl.add(f); });
  const under = solid(new THREE.CylinderGeometry(TR + 0.022, TR + 0.022, 0.47, 36, 1, true).rotateZ(Math.PI / 2), 0x9a5228, { crease: 0, edge: false }); under.position.x = CX0; fl.add(under);
  const hp = []; for (let i = 0; i <= 16 * 24; i++) { const u = i / (16 * 24), a = u * 16 * Math.PI * 2; hp.push(V(CX0 - 0.225 + 0.45 * u, (TR + 0.04) * Math.cos(a), (TR + 0.04) * Math.sin(a))); }
  fl.add(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 16 * 24, 0.017, 8), P.copper, { crease: 0 }));
  // lò xo đệm hai đầu hành trình
  const spring = (x0) => { const pts = []; for (let i = 0; i <= 7 * 20; i++) { const u = i / (7 * 20), a = u * 7 * Math.PI * 2; pts.push(V(x0 + SPR * u, (TR - 0.045) * Math.cos(a), (TR - 0.045) * Math.sin(a))); } return solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 7 * 20, 0.009, 6), P.steel, { crease: 0, edge: false }); };
  fl.add(spring(-TL / 2 + 0.08), spring(XW - SPR));
  // vách ngăn + ngăn mạch: bo mạch, tụ điện, hai dây đồng từ cuộn dây chạy dọc đáy ống
  const wall = disc(TR - 0.005, 0.025, 0xd8d2c2, { seg: 32 }); wall.rotation.z = -Math.PI / 2; wall.position.x = XW; fl.add(wall);
  const pcb = rbox(0.3, 0.015, 0.2, 0.006, 0x2f6a46, { crease: 0 }); pcb.position.set(XW + 0.18, -TR + 0.035, 0); fl.add(pcb);
  const cap = disc(0.055, 0.15, 0x2f5a9a, { seg: 20 }); cap.rotation.z = -Math.PI / 2; cap.position.set(XW + 0.07, -TR + 0.105, 0); fl.add(cap);
  const capTop = disc(0.056, 0.012, 0xb5bac0, { seg: 20 }); capTop.rotation.z = -Math.PI / 2; capTop.position.set(XW + 0.22, -TR + 0.105, 0); fl.add(capTop);
  [[0.06, 0x9aa0a6], [0.13, 0x6b4a2a]].forEach(([dz, c]) => { const k = rbox(0.04, 0.02, 0.03, 0.006, c, { crease: 0, edge: false }); k.position.set(XW + 0.27, -TR + 0.05, dz - 0.08); fl.add(k); });
  [-0.03, 0.03].forEach((dz) => fl.add(solid(new THREE.TubeGeometry(new THREE.LineCurve3(V(CX0 + 0.25, -TR + 0.012, dz), V(XW + 0.06, -TR + 0.012, dz)), 4, 0.006, 5), P.copper, { crease: 0, edge: false })));
  // nam châm trụ (hai nửa N/S)
  const mag = new THREE.Group(); fl.add(mag);
  const mN = disc(TR - 0.04, MH, P.npole, { seg: 24 }); mN.rotation.z = -Math.PI / 2; mag.add(mN);
  const mS = disc(TR - 0.04, MH, P.spole, { seg: 24 }); mS.rotation.z = Math.PI / 2; mag.add(mS);
  // bàn tay phải cầm đuôi đèn (ngón cái nằm phía sau để không che cuộn dây)
  const hand = gripHand({ R: TR + 0.012, th: V(1, 0, 0), up: V(0, 1, 0), palmA: (300 * Math.PI) / 180, fr: 0.06 });
  hand.position.x = -TL / 2 + 0.5; fl.add(hand);
  const rCap = readout('tụ điện 0 %', V(1.55, 1.45, 0.75), V(FX0 + XW + 0.15, AY - 0.06, AZ), { color: '#2f5a9a', minChars: 0, mono: false, h: 0.13 }); G.A.add(rCap.obj);
  const chartA = stripChart({ w: 2.6, d: 0.85, tMax: 4, rows: [{ name: 'e (định tính)', unit: '', yMin: -3, yMax: 3, color: 0xa0602a }] });
  chartA.obj.position.set(0.2, 0.003, 2.42); ctx.add(chartA.obj, { pop: false });   // trên mặt giấy (ngoài trạm phóng to)

  /* ===== Trạm B: đinamo xe đạp ===== */
  const WX = -0.5, WY = 1.15, WZ = -0.15, WR = 0.8;
  // giá sửa xe: đế thép, trụ phía sau bánh, tay kẹp ống cổ càng; càng trước hai lưỡi ôm trục bánh
  const stand = rbox(1.1, 0.06, 0.7, 0.03, 0x3a3d42); stand.position.set(WX, B0, WZ - 0.2); G.B.add(stand);
  const CY = WY + WR + 0.16;                                                   // độ cao vai càng
  const pole = disc(0.04, CY + 0.12 - B0, P.steel, { seg: 14, crease: 0 }); pole.position.set(WX, B0, WZ - 0.5); G.B.add(pole);
  const armS = rbox(0.07, 0.07, 0.42, 0.02, P.yoke); armS.position.set(WX, CY + 0.12, WZ - 0.28); G.B.add(armS);
  const jaw = disc(0.07, 0.12, P.yoke, { seg: 18 }); jaw.position.set(WX, CY + 0.1, WZ); G.B.add(jaw);
  const steer = disc(0.035, 0.28, 0x2f5a9a, { seg: 16, crease: 0 }); steer.position.set(WX, CY, WZ); G.B.add(steer);
  const crown = rbox(0.14, 0.09, 0.4, 0.035, 0x2f5a9a); crown.position.set(WX, CY - 0.05, WZ); G.B.add(crown);
  [-1, 1].forEach((s) => {
    const L = CY - 0.05 - WY;
    const blade = solid(new THREE.CylinderGeometry(0.026, 0.032, L, 14), 0x2f5a9a, { crease: 0 }); blade.position.set(WX, WY + L / 2, WZ + s * 0.15); G.B.add(blade);
    const drop = rbox(0.07, 0.1, 0.03, 0.012, P.steel); drop.position.set(WX, WY - 0.05, WZ + s * 0.155); G.B.add(drop);
    const nut = disc(0.035, 0.03, P.steel, { seg: 6, crease: 0 }); nut.rotation.x = Math.PI / 2; nut.position.set(WX, WY, WZ + s * 0.2 - (s > 0 ? 0 : 0.03)); G.B.add(nut);
  });
  const axle = disc(0.018, 0.4, P.steel, { seg: 12, crease: 0 }); axle.rotation.x = Math.PI / 2; axle.position.set(WX, WY, WZ - 0.2); G.B.add(axle);
  const wheel = new THREE.Group(); wheel.position.set(WX, WY, WZ); G.B.add(wheel);
  wheel.add(solid(new THREE.TorusGeometry(WR, 0.055, 12, 96), 0x2d2d30, { crease: 0 }));
  // gai lốp: các gờ nhỏ quanh mặt lốp
  for (let i = 0; i < 64; i++) { const a = (i / 64) * Math.PI * 2; const t = rbox(0.035, 0.018, 0.07, 0.006, 0x232325, { crease: 0, edge: false }); const h = new THREE.Group(); h.rotation.z = a; t.position.set(0, WR + 0.04, 0); h.add(t); wheel.add(h); }
  wheel.add(solid(new THREE.TorusGeometry(WR - 0.07, 0.022, 8, 96), P.alu, { crease: 0 }));
  // moay-ơ hai bích + 32 nan đan chéo (mỗi bích 16 nan, lệch tiếp tuyến)
  const hubB = disc(0.035, 0.16, P.alu, { seg: 20 }); hubB.rotation.x = Math.PI / 2; hubB.position.z = 0.08; wheel.add(hubB);
  [-0.06, 0.06].forEach((z) => { const fl = disc(0.075, 0.012, P.alu, { seg: 24 }); fl.rotation.x = Math.PI / 2; fl.position.z = z + 0.006; wheel.add(fl); });
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0xc8cdd2, metalness: 0.6, roughness: 0.35 });
  for (let i = 0; i < 32; i++) {
    const side = i % 2 ? 1 : -1, a0 = (i / 32) * Math.PI * 2, a1 = a0 + (i % 4 < 2 ? 0.42 : -0.42);
    const p0 = V(0.068 * Math.cos(a0), 0.068 * Math.sin(a0), side * 0.06), p1 = V((WR - 0.09) * Math.cos(a1), (WR - 0.09) * Math.sin(a1), 0);
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(p0, p1), 1, 0.0045, 4), spokeMat); m.raycast = () => {}; wheel.add(m);
  }
  const valve = rbox(0.03, 0.06, 0.03, 0.01, P.brass); valve.position.set(0, WR - 0.13, 0); wheel.add(valve);
  // tay quay gắn moay-ơ (người học "quay bánh xe")
  const crank = rbox(0.42, 0.05, 0.03, 0.02, 0xb5bac0); crank.position.set(0.19, -0.025, 0.2); wheel.add(crank);
  const grip = disc(0.04, 0.16, 0xc8553d, { seg: 16 }); grip.rotation.x = Math.PI / 2; grip.position.set(0.38, 0, 0.215); wheel.add(grip);
  const hubCap = disc(0.045, 0.05, P.steel, { seg: 18 }); hubCap.rotation.x = Math.PI / 2; hubCap.position.z = 0.16; wheel.add(hubCap);
  // đinamo dưới bánh: núm lăn chạm lốp, thân trục z, cắt nửa trên
  const DX = WX, DY = WY - WR - 0.055 - 0.05;
  // trục biên dạng y → +z (về phía người xem), nửa giữ lại ở dưới, mặt cắt quay lên trên
  const dyn = new THREE.Group(); dyn.position.set(DX, DY, WZ + 0.04); dyn.rotation.order = 'YXZ'; dyn.rotation.set(-Math.PI / 2, Math.PI, 0); G.B.add(dyn);
  dyn.add(halfLathe(ringProf(0.105, 0.12, 0, 0.55), 0x3a3d42));
  const coilD = halfLathe(ringProf(0.075, 0.1, 0.18, 0.45), P.copper); dyn.add(coilD);
  const roller = new THREE.Group(); dyn.add(roller);
  const knurl = disc(0.05, 0.08, P.steel, { seg: 16, y0: -0.08 }); roller.add(knurl);
  const shaftD = disc(0.012, 0.5, P.steel, { seg: 8, crease: 0 }); roller.add(shaftD);
  const rotor = new THREE.Group(); rotor.position.y = 0.315; roller.add(rotor);
  const rN = rbox(0.06, 0.24, 0.12, 0.02, P.npole); rN.position.set(0.03, -0.12, 0); rotor.add(rN);
  const rS = rbox(0.06, 0.24, 0.12, 0.02, P.spole); rS.position.set(-0.03, -0.12, 0); rotor.add(rS);
  const dynLeg = rbox(0.16, DY - B0 - 0.1, 0.16, 0.03, P.yoke); dynLeg.position.set(DX, B0, WZ + 0.45); G.B.add(dynLeg);
  // đèn pha xe đạp trên giá nhỏ (thay đui đèn trơn): thân, vành crôm, chóa phản quang, kính, hai cọc nối
  function bikeLamp() {
    const obj = new THREE.Group();
    obj.add(rbox(0.46, 0.06, 0.34, 0.025, 0x3a3d42));
    const postL = disc(0.025, 0.3, P.steel, { seg: 10, crease: 0 }); postL.position.set(0, 0.06, -0.06); obj.add(postL);
    const bracket = rbox(0.07, 0.08, 0.07, 0.015, P.steel); bracket.position.set(0, 0.33, -0.06); obj.add(bracket);
    const head = new THREE.Group(); head.position.set(0, 0.46, -0.03); head.rotation.x = -0.3; obj.add(head);
    const body = disc(0.13, 0.22, 0x2b2d31, { seg: 32, rTop: 0.112 }); body.rotation.x = -Math.PI / 2; body.position.z = 0.1; head.add(body);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.018, 10, 36), new THREE.MeshStandardMaterial({ color: 0xd6dade, metalness: 0.7, roughness: 0.25 })); bezel.position.z = 0.1; head.add(bezel);
    const refl = solid(new THREE.LatheGeometry([new THREE.Vector2(0.02, -0.05), new THREE.Vector2(0.115, 0.09)], 32).rotateX(Math.PI / 2), 0xe6e9ec, { crease: 0, edge: false, side: THREE.DoubleSide }); head.add(refl);
    const lensMat = new THREE.MeshStandardMaterial({ color: 0xfff4d6, transparent: true, opacity: 0.5, emissive: 0xffd27a, emissiveIntensity: 0, depthWrite: false });
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.12, 32), lensMat); lens.position.z = 0.104; lens.raycast = () => {}; head.add(lens);
    const gl = glow('#ffcf6a', 1.0); gl.position.z = 0.18; head.add(gl);
    const a = post(P.wireRed, 0.8), b = post(P.wireBlack, 0.8); a.position.set(-0.15, 0.06, 0.1); b.position.set(0.15, 0.06, 0.1); obj.add(a, b);
    return { obj, a, b, set(k) { k = Math.max(0, Math.min(1, k)); gl.set(k); lensMat.emissiveIntensity = k * 1.4; } };
  }
  const lampB = bikeLamp(); lampB.obj.position.set(1.0, B0, 0.45);
  const tA2 = tipOf(lampB.a), tB2 = tipOf(lampB.b);   // lấy toạ độ cọc khi đèn chưa gắn vào nhóm (toạ độ nhóm = toạ độ trang)
  G.B.add(lampB.obj);
  const Y0 = B0 + 0.017;
  G.B.add(routeWire([V(DX + 0.05, DY - 0.05, WZ + 0.58), V(DX + 0.05, Y0, WZ + 0.75), V(tA2.x, Y0, WZ + 0.75), V(tA2.x, Y0, tA2.z + 0.08), V(tA2.x, tA2.y + 0.012, tA2.z + 0.024), tA2], P.wireRed));
  G.B.add(routeWire([V(DX - 0.05, DY - 0.05, WZ + 0.58), V(DX - 0.05, Y0, WZ + 0.88), V(tB2.x, Y0, WZ + 0.88), V(tB2.x, Y0, tB2.z + 0.08), V(tB2.x, tB2.y + 0.012, tB2.z + 0.024), tB2], P.wireBlack));
  /* ===== Trạm C: micro điện động cầm tay trên giá, đầu micro cắt nửa trước ===== */
  // nhóm mic: biên dạng tiện xoay theo trục y, quay −90° quanh z → trục micro hướng +x (về phía nguồn âm bên phải).
  // y = 0 đuôi (giắc cắm) … 0,9 cổ micro … đầu lưới cầu tâm y = 1,15, bán kính 0,25. Trong đầu: viên micro (capsule) cắt nửa.
  const MX = -1.05, MY = 0.95, MZ = 0.1, MS = 1, HEADY = 1.15, GR = 0.25;
  const HEADX = MX + HEADY * MS;
  const mic = new THREE.Group(); mic.position.set(MX, MY, MZ); mic.rotation.z = -Math.PI / 2; mic.scale.setScalar(MS); G.C.add(mic);
  const L2 = (pts, hex, o = {}) => solid(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 48), hex, { crease: 40, ...o });
  // thân cầm (nguyên khối, không cắt): nhựa đen nhám, thon dần về đuôi; vòng giắc kim loại ở đuôi; công tắc trượt
  mic.add(L2([[0.001, 0.02], [0.085, 0.02], [0.092, 0.05], [0.1, 0.14], [0.128, 0.78], [0.14, 0.86], [0.15, 0.9], [0.001, 0.9]], 0x2b2e33));
  mic.add(L2([[0.07, -0.04], [0.088, -0.04], [0.092, 0.02], [0.07, 0.02]], 0xb5bac0));
  const sw2 = rbox(0.07, 0.04, 0.025, 0.01, 0x55595e); sw2.position.set(0, 0.55, 0.115); mic.add(sw2);
  // cổ micro: vành mạ crôm (cắt nửa cùng đầu)
  mic.add(halfLathe([[0.15, 0.9], [0.19, 0.92], [0.2, 0.97], [0.17, 0.97], [0.15, 0.93]], 0xc9ced4));
  // viên micro: cốc thép, nam châm (N dưới, S trên), vành cực tạo khe, cuộn dây động + màng rung (nhóm moving)
  mic.add(halfLathe([[0.001, 0.95], [0.17, 0.95], [0.17, 1.17], [0.152, 1.17], [0.152, 0.985], [0.001, 0.985]], P.steel));
  mic.add(halfLathe([[0.001, 0.985], [0.07, 0.985], [0.07, 1.065], [0.001, 1.065]], P.npole));
  mic.add(halfLathe([[0.001, 1.065], [0.07, 1.065], [0.07, 1.15], [0.001, 1.15]], P.spole));
  mic.add(halfLathe([[0.152, 1.13], [0.152, 1.17], [0.097, 1.17], [0.097, 1.13]], P.steel));
  const moving = new THREE.Group(); mic.add(moving);
  moving.add(halfLathe(ringProf(0.077, 0.091, 1.09, 1.215), P.copper));
  moving.add(halfLathe([[0.001, 1.26], [0.06, 1.252], [0.12, 1.228], [0.16, 1.212], [0.175, 1.21], [0.175, 1.222], [0.16, 1.224], [0.12, 1.24], [0.06, 1.264], [0.001, 1.272]], 0xd8cfb8));
  // lưới cầu: nửa sau (nửa trước đã cắt), lưới thép đục lỗ tròn
  const [hc, hg] = canvas2d(256, 256);
  hg.fillStyle = '#fff'; hg.fillRect(0, 0, 256, 256); hg.fillStyle = '#000';
  for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { hg.beginPath(); hg.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 5.2, 0, 7); hg.fill(); }
  const holes = canvasTex(hc); holes.wrapS = holes.wrapT = THREE.RepeatWrapping; holes.repeat.set(6, 4);
  const grill = new THREE.Mesh(new THREE.SphereGeometry(GR, 48, 32, Math.PI, Math.PI), new THREE.MeshStandardMaterial({ color: 0x9aa1a8, metalness: 0.55, roughness: 0.4, alphaMap: holes, alphaTest: 0.5, side: THREE.DoubleSide }));
  grill.position.y = HEADY; grill.raycast = () => {}; mic.add(grill);
  // vết cắt của lưới: nửa vòng tròn đậm theo mép cắt
  const cutRim = new THREE.Mesh(new THREE.TorusGeometry(GR, 0.007, 6, 48), new THREE.MeshStandardMaterial({ color: 0x6b7178, metalness: 0.5, roughness: 0.4 }));
  cutRim.position.y = HEADY; mic.add(cutRim);
  // giá micro để bàn: đế tròn nặng, trụ, kẹp chữ U ôm thân
  const CLX = MX + 0.45 * MS;
  const mBase = disc(0.3, 0.06, 0x2b2e33, { seg: 40 }); mBase.position.set(CLX, B0, MZ); G.C.add(mBase);
  const mPole = disc(0.025, MY - 0.2 - B0 - 0.06, P.steel, { seg: 12, crease: 0 }); mPole.position.set(CLX, B0 + 0.06, MZ); G.C.add(mPole);
  const knuckle = rbox(0.09, 0.07, 0.09, 0.02, 0x3a3d42); knuckle.position.set(CLX, MY - 0.215, MZ); G.C.add(knuckle);
  const clip = solid(new THREE.TorusGeometry(0.135, 0.022, 8, 28, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), 0x3a3d42, { crease: 0 });
  clip.position.set(CLX, MY, MZ); G.C.add(clip);
  const clipLeg = rbox(0.05, 0.05, 0.05, 0.015, 0x3a3d42); clipLeg.position.set(CLX, MY - 0.18, MZ); G.C.add(clipLeg);
  // dây micro từ giắc đuôi xuống bàn rồi chạy ra trước
  G.C.add(routeWire([V(MX - 0.04, MY, MZ), V(MX - 0.2, MY, MZ), V(MX - 0.3, B0 + 0.02, MZ), V(MX - 0.3, B0 + 0.02, 0.85), V(0.0, B0 + 0.02, 0.85)], 0x2b2e33, { r: 0.022 }));
  // sóng âm: các cung đi tới màng từ phía phải (nguồn âm)
  const waves = [];
  for (let i = 0; i < 5; i++) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.012, 6, 40, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color: 0x8467b5, transparent: true, opacity: 0.6, depthWrite: false })); w.rotation.z = Math.PI - Math.PI * 0.3; w.raycast = () => {}; G.C.add(w); waves.push(w); }
  const chartC = stripChart({ w: 2.6, d: 0.85, tMax: 2, rows: [{ name: 'tín hiệu micro e', unit: '', yMin: -3, yMax: 3, color: 0x8467b5 }] });
  chartC.obj.position.set(0.2, 0.003, 2.42); chartC.obj.visible = false; ctx.add(chartC.obj, { pop: false });
  /* ---------- trạng thái ---------- */
  let active = 'A', switching = false, tt = 0;
  // A
  let shake = 0, shakeF = 1, xm = LO, vm = 0, charge = 0, tA = 0;
  // B
  let wRev = 0, wAng = 0;
  // C
  let amp = 0, freq = 2, phase = 0, tC = 0;
  let shakeHits = 0, dynamo;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); tt += dt;
    if (active === 'B' && !switching && wRev > 0 && !sound.muted && sfxVolume() > 0) {
      const rate = wRev * 60 * (WR + 0.055) / 0.05;
      if (!dynamo?.on) dynamo = loop(ctx, 'motor', { rate, vol: 0.4 });
      dynamo.rate(rate);
    } else if (dynamo) { dynamo.stop(); dynamo = null; }
    if (G.A.visible) {
      // thân đèn dao động; nam châm bị bỏ lại do quán tính, va vào hai đầu ống
      const Atot = shake ? (shakeF > 1.5 ? 0.32 : 0.22) : 0;
      const bodyX = Atot * Math.sin(2 * Math.PI * shakeF * tt), bodyV = Atot * 2 * Math.PI * shakeF * Math.cos(2 * Math.PI * shakeF * tt);
      // nam châm: chuyển động tự do trong ống (toạ độ tuyệt đối), chạm đầu ống thì bị thân đẩy đi theo
      let wx = fl.position.x + xm;           // vị trí tuyệt đối TRƯỚC khi thân dời
      fl.position.x = FX0 + bodyX;
            vm *= Math.exp(-0.6 * dt);
      wx += vm * dt;
      let rel = wx - fl.position.x;
      if (shake && active === 'A' && !switching && shakeHits < 8 &&
          ((rel > HI && xm < HI - 0.001) || (rel < LO && xm > LO + 0.001))) {
        sfx.clunk({ vol: Math.min(0.55, 0.26 + Math.abs(vm - bodyV) * 0.08), ring: 0.2 });
        shakeHits++;
      }
      if (rel > HI) { rel = HI; vm = bodyV - 0.3 * (vm - bodyV); } else if (rel < LO) { rel = LO; vm = bodyV - 0.3 * (vm - bodyV); }
      const vRel = (rel - xm) / Math.max(dt, 1e-3);
      xm = rel; mag.position.x = xm;
      const e = shake ? magnetEmf(xm - CX0, vRel, { N: 1, a: 0.25 }) * 0.18 : 0;
      charge = Math.min(1, Math.max(0, charge + Math.abs(e) * 0.06 * dt - charge * 0.18 * dt));
      ledGlow.set(charge * 1.1);
      rCap.set(`tụ điện ${fix(charge * 100, 0)} %`);
      tA += dt; if (tA > 4) { tA = 0; chartA.reset(); }
      chartA.push(tA, [Math.max(-3, Math.min(3, e))]); chartA.cursor(tA); chartA.flush();
    }
    if (G.B.visible) {
      wAng -= wRev * 2 * Math.PI * dt; wheel.rotation.z = wAng;
      roller.rotation.y = -wAng * (WR + 0.055) / 0.05;
      const k = wRev / 3;
      lampB.set(k * k * (0.85 + 0.15 * Math.abs(Math.sin(roller.rotation.y))));
      }
    if (G.C.visible) {
      phase += 2 * Math.PI * freq * dt * 0.5; tC += dt;
      const d = amp * 0.03 * Math.sin(phase);
      moving.position.y = d;
      waves.forEach((w, i) => { const s = ((tt * 0.45 * freq) + i / waves.length) % 1; w.position.set(HEADX + 0.42 + (1 - s) * 1.1, MY, MZ); w.material.opacity = amp ? 0.6 * (1 - s * 0.6) : 0; w.scale.setScalar(0.6 + 0.4 * (1 - s)); });
      if (tC > 2) { tC = 0; chartC.reset(); }
      chartC.push(tC, [amp * 2.2 * Math.cos(phase)]); chartC.cursor(tC); chartC.flush();
    }
  });
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function pick(k) {
    if (k === active || switching) return; switching = true;
    dynamo?.stop(); dynamo = null;
    const old = G[active], nw = G[k];
    const so = SC[active], sn = SC[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k; chartA.obj.visible = k === 'A'; chartC.obj.visible = k === 'C';
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b, i) => b.classList.toggle('primary', 'ABC'[i] === k));
    showGroup(k);
    status({ A: 'Trạm A · đèn pin lắc', B: 'Trạm B · đinamo xe đạp', C: 'Trạm C · micro điện động' }[k], { A: 'Bấm Lắc chậm / Lắc nhanh.', B: 'Kéo tốc độ bánh xe hoặc bấm Đạp chậm / Đạp nhanh.', C: 'Bấm Nói nhỏ / Nói to / Âm cao.' }[k]);
  }
  const doShake = async (f, name) => {
    if (active !== 'A') await pick('A');
    if (!ctx.alive) return;
    shakeHits = 0;
    shake = 1; shakeF = f; charge = Math.min(charge, 0.05); chartA.reset(); tA = 0;
    shot(ctx, V(0.2, AY, AZ), { zoom: 0.6, hold: 4000 });
    status(`Lắc ${name}`, f > 1.5 ? 'Nam châm qua cuộn dây nhanh → suất điện động lớn → tụ nạp nhanh → đèn sáng.' : 'Lắc chậm → từ thông biến thiên chậm → tụ nạp ít → đèn mờ.');
  };
  const pedal = async (r, name) => {
    if (active !== 'B') await pick('B');
    const from = wRev; await ctx.tween(800, (k) => { wRev = from + (r - from) * k; sW.set(wRev); });
    shot(ctx, V(DX + 0.4, DY + 0.2, WZ + 0.3), { zoom: 0.6, hold: 3500 });
    status(`Đạp ${name}: ${fix(r, 1)} vòng/s`, r > 1.5 ? 'Nam châm quay nhanh → từ thông qua cuộn dây biến thiên nhanh → đèn sáng rõ.' : 'Quay chậm → suất điện động nhỏ → đèn mờ.');
  };
  const speak = async (a, f, name) => {
    if (active !== 'C') await pick('C');
    amp = a; freq = f; chartC.reset(); tC = 0;
    if (ctx.alive && active === 'C' && !switching) sfx.buzz({ f: f * 100, vol: a * 0.42, dur: 0.6 });
    shot(ctx, V(MX + 0.4, MY, MZ), { zoom: 0.55, hold: 3500 });
    status(name, a > 1 ? 'Màng dao động mạnh → cuộn dây chuyển động nhanh trong từ trường → tín hiệu lớn.' : f > 3 ? 'Âm cao → màng dao động nhanh → tín hiệu dày hơn.' : 'Âm nhỏ → tín hiệu nhỏ.');
  };
  const sW = rangeCtl({ label: 'bánh xe', min: 0, max: 3, step: 0.1, value: 0, unit: 'vòng/s', show: (v) => fix(v, 1), onInput: (v) => { wRev = v; } });
  const all = ctx.controls([
    { label: ic('shake', 'Trạm A · đèn pin lắc'), primary: true, onClick: () => pick('A') },
    { label: ic('wheel', 'Trạm B · đinamo'), onClick: () => pick('B') },
    { label: ic('mic', 'Trạm C · micro'), onClick: () => pick('C') },
    { label: ic('shake', 'Lắc chậm'), onClick: () => doShake(0.9, 'chậm') },
    { label: ic('shake', 'Lắc nhanh'), onClick: () => doShake(2.2, 'nhanh') },
    { label: ic('wheel', 'Đạp chậm'), onClick: () => pedal(0.8, 'chậm') },
    { label: ic('wheel', 'Đạp nhanh'), onClick: () => pedal(2.8, 'nhanh') },
    sW,
    { label: ic('wave', 'Nói nhỏ'), onClick: () => speak(0.5, 2, 'Nói nhỏ') },
    { label: ic('wave', 'Nói to'), onClick: () => speak(1.3, 2, 'Nói to') },
    { label: ic('wave', 'Âm cao'), onClick: () => speak(0.9, 5, 'Âm cao') },
  ]);
  const sel = all.slice(0, 3), groups = { A: all.slice(3, 5), B: all.slice(5, 8), C: all.slice(8, 11) };
  // chỉ hiện nút thao tác của trạm đang chọn (11 nút cùng lúc rối)
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.lacnhanh = async () => {
    await doShake(0.9, 'chậm'); await ctx.sleep(3000); const c1 = charge;
    if (!ctx.alive) return;
    await doShake(2.2, 'nhanh'); await ctx.sleep(3000);
    ctx.info('Kiểm tra', `Lắc chậm: tụ nạp tới khoảng ${fix(c1 * 100, 0)} %; lắc nhanh: ${fix(charge * 100, 0)} % → đèn <b>sáng hơn</b>.`);
  };
  wireShort(ctx.page);
  status('Trạm A · đèn pin lắc (vỏ trong suốt)', 'Bấm Lắc chậm / Lắc nhanh. Trạm B: đinamo xe đạp; trạm C: micro điện động.');
}

export const page410 = {
  title: 'Máy phát điện nhỏ quanh ta',
  caption: ['Hình 4.10. Đèn pin lắc, đinamo xe đạp và micro điện động', 'Chọn trạm rồi lắc / đạp / nói; quan sát đèn và tín hiệu'],
  html,
  scene,
};
