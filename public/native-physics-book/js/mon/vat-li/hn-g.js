// Chương 7 · trang 7.7: nhà máy điện hạt nhân — các bộ phận và vai trò; năng lượng của một khối nhiên liệu, nhiên liệu tiêu thụ (Dạng 6).
// Sa bàn mặt cắt (cắt nửa trước): vỏ bê tông có mái vòm; trong vỏ: lò phản ứng (thanh nhiên liệu phát sáng, thanh điều khiển kéo lên – hạ xuống,
// nước vừa làm chậm vừa tải nhiệt), vòng nước sơ cấp nóng (đỏ) → bộ sinh hơi (ống chữ U) → bơm → lò. Hơi nước (trắng) ra khỏi vỏ → tua-bin
// (cánh quay) → máy phát → trạm tăng áp → cột điện. Hơi thoát xuống bình ngưng, nước làm mát tuần hoàn qua tháp làm mát (khói hơi nước).
// Thanh trượt "rút thanh điều khiển" đặt công suất mục tiêu; công suất thật tiến dần tới (k tạm > 1 khi đang tăng, < 1 khi đang giảm, = 1 khi ổn định).
// Số đo: công suất điện, công suất nhiệt (hiệu suất 30 %), U-235 tiêu thụ mỗi ngày = vl-core fuelMass (Dạng 6: 600 MW → 2,1 kg/ngày).
import * as THREE from 'three';
import { sfx as fx, loop } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, fuelMass, fuelEnergyJ, DAY_S } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot, halfLathe, ringProf, stripChart } from './mem-kit.js';
import { pylon, xfStation, flowWater } from './xc-kit.js';
import { HN, displayBox, nucH, trefoilDecal } from './hn-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const CC = new THREE.Vector3(-1.55, B0, -0.25);          // tâm vỏ bê tông
const RX = -1.92, SGX = -1.2, LZ = -0.42;                // lò, bộ sinh hơi (trong vỏ, phía sau tâm)
const PMAX = 800, PNOM = 600, H = 0.3;
const pTarget = (w) => (w < 0.2 ? 0 : Math.min(PMAX, ((w - 0.2) / 0.5) * PNOM));   // rút 70 % → 600 MW

const html = `
<p class="lead">Trong nhà máy điện hạt nhân, năng lượng phân hạch đun sôi nước; hơi nước quay tua-bin, tua-bin quay máy phát. Mỗi bộ phận có một việc riêng.</p>

<h3>1. Các bộ phận chính</h3>
<table class="vl-table">
<tr><th>Bộ phận</th><th>Vai trò</th></tr>
<tr><td><b>Nhiên liệu</b> (thanh urani làm giàu)</td><td>nơi xảy ra phân hạch, toả nhiệt</td></tr>
<tr><td><b>Chất làm chậm</b> (nước, than chì)</td><td>làm chậm neutron để dễ gây phân hạch</td></tr>
<tr><td><b>Thanh điều khiển</b> (chứa bo hoặc cadimi)</td><td><b>hấp thụ neutron</b> để giữ k = 1; hạ hết xuống thì lò dừng</td></tr>
<tr><td><b>Chất tải nhiệt</b> (nước)</td><td>mang nhiệt từ lò ra bộ sinh hơi</td></tr>
<tr><td><b>Bộ sinh hơi → tua-bin → máy phát</b></td><td>nhiệt → hơi nước → cơ năng → điện năng</td></tr>
<tr><td><b>Vỏ bê tông</b></td><td>bảo vệ, ngăn chất phóng xạ lọt ra</td></tr>
</table>
<p><b>Ưu điểm:</b> không phát khí nhà kính, nhiên liệu nhỏ gọn. <b>Nhược điểm:</b> chất thải phóng xạ, nguy cơ sự cố.
Lò phản ứng <b>không thể nổ như bom</b>: urani trong lò chỉ được làm giàu thấp và thanh điều khiển giữ k = 1.</p>

<h3>2. Năng lượng của một khối nhiên liệu (Dạng 6)</h3>
${keybox('Các bước', `
<div class="fx"><b>N = (m/M)·N<sub>A</sub></b><b>E = N·Q</b></div>
<span class="fx-note">đổi MeV → J: 1 MeV = 1,6·10⁻¹³ J</span>
<div class="fx"><b>E<sub>điện</sub> = H·E</b><b>P = E<sub>điện</sub>/t</b></div>`)}
<div class="sol"><div class="sol-h">Ví dụ: mỗi phân hạch ${nucH(235, 92, 'U')} toả 200 MeV</div>
<div>1 g U-235: N = (1/235)·6,02·10²³ ≈ 2,56·10²¹ hạt nhân</div>
<div>E ≈ 2,56·10²¹·200·1,6·10⁻¹³ ≈ <b>8,2·10¹⁰ J</b></div>
<div>Nhà máy 600 MW (điện), hiệu suất 30 %: nhiệt cần mỗi ngày = (600·10⁶/0,3)·86 400 ≈ 1,73·10¹⁴ J</div>
<div>Khối lượng U-235 ≈ 1,73·10¹⁴ / 8,2·10¹⁰ ≈ 2,1·10³ g ≈ <b>2,1 kg</b> mỗi ngày</div>
</div>
<p><b>Bẫy hay gặp:</b> quên chia cho hiệu suất (công suất nhiệt lớn hơn công suất điện); quên nhân với số hạt nhân khi tính năng lượng cả khối nhiên liệu.</p>

${predict({
  q: 'Để giảm công suất của lò phản ứng, người vận hành cần',
  options: ['rút thanh điều khiển lên', 'hạ thanh điều khiển xuống sâu hơn', 'tăng lượng nước làm mát', 'thêm thanh nhiên liệu'],
  answer: 'b', run: 'giam',
  explain: 'Hạ thanh điều khiển sâu hơn → hấp thụ nhiều neutron hơn → k tạm thời < 1 → số phân hạch giảm → công suất giảm.',
})}

${tf({
  stem: 'Một nhà máy điện hạt nhân có công suất điện 600 MW, hiệu suất 30 %, dùng U-235 (mỗi phân hạch toả 200 MeV).',
  items: [
    { s: 'Công suất toả nhiệt của lò là 2000 MW.', a: true, why: 'P nhiệt = 600/0,3 = 2000 MW.' },
    { s: 'Năng lượng toả ra khi 1 g U-235 phân hạch hết khoảng 8,2·10¹⁰ J.', a: true, why: 'N ≈ 2,56·10²¹ → E ≈ 2,56·10²¹·200·1,6·10⁻¹³ ≈ 8,2·10¹⁰ J.' },
    { s: 'Mỗi ngày nhà máy tiêu thụ khoảng 0,63 kg U-235.', a: false, why: '0,63 kg là quên chia cho hiệu suất; đúng là ≈ 2,1 kg.' },
    { s: 'Nhà máy điện hạt nhân thải nhiều khí CO₂ như nhà máy nhiệt điện than.', a: false, why: 'Phân hạch không đốt cháy nhiên liệu nên không phát khí nhà kính.' },
  ],
})}

${shortAns([
  { q: 'Một tàu phá băng chạy bằng lò phản ứng có công suất nhiệt 100 MW. Mỗi phân hạch U-235 toả 200 MeV. Mỗi ngày lò tiêu thụ bao nhiêu gam U-235? (làm tròn đến hàng đơn vị)', a: 105, tol: 0.01, unit: 'g', why: 'Nhiệt mỗi ngày: 10⁸·86 400 = 8,64·10¹² J; 1 g toả 8,2·10¹⁰ J → m ≈ 8,64·10¹²/8,2·10¹⁰ ≈ 105 g.' },
])}

${teacher(`<p>Sa bàn đã thu nhỏ và cắt nửa trước để thấy bên trong. Nhiệt độ, tốc độ dòng chảy chỉ là minh hoạ; công suất và khối lượng nhiên liệu là số tính đúng (vl-core).
Có thể hỏi học sinh: nếu kéo thanh điều khiển lên rồi giữ nguyên, vì sao công suất tăng rồi dừng ở mức mới mà không tăng mãi? (người vận hành chỉnh lại để k trở về 1; mô hình tự làm việc đó).</p>`)}
`;

/* đường ống bo góc qua các điểm (giống routeWire) */
function pathOf(pts, rad = 0.1) {
  const path = new THREE.CurvePath();
  let cur = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (i === pts.length - 1) { path.add(new THREE.LineCurve3(cur, p.clone())); break; }
    const n = pts[i + 1], k = Math.min(rad, p.distanceTo(cur) * 0.5, p.distanceTo(n) * 0.5);
    const a = p.clone().addScaledVector(cur.clone().sub(p).normalize(), k), b = p.clone().addScaledVector(n.clone().sub(p).normalize(), k);
    if (a.distanceTo(cur) > 1e-4) path.add(new THREE.LineCurve3(cur, a));
    path.add(new THREE.QuadraticBezierCurve3(a, p.clone(), b)); cur = b;
  }
  return path;
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const flows = [];
  function pipe(pts, tint, r = 0.04, speed = 1) {
    const path = pathOf(pts);
    const shell = solid(new THREE.TubeGeometry(path, Math.max(40, Math.round(path.getLength() * 50)), r, 12), P.acrylic, { opacity: 0.25, crease: 0 });
    shell.material.depthWrite = false; ctx.add(shell, { pop: false });
    const f = flowWater(path, r * 0.72, { rep: 5, opacity: 0.9 }); f.obj.material.color.set(tint); ctx.add(f.obj, { pop: false });
    flows.push({ f, speed });
    return path;
  }

  /* ---------- vỏ bê tông (cắt nửa trước) ---------- */
  const cont = new THREE.Group(); cont.position.copy(CC); ctx.add(cont);
  cont.add(disc(0.95, 0.06, 0x8d949b, { seg: 48 }));
  const prof = [[0.8, 0.06], [0.9, 0.06], [0.9, 1.0]];
  for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 2; prof.push([0.9 * Math.cos(a), 1.0 + 0.58 * Math.sin(a)]); }
  for (let i = 8; i >= 0; i--) { const a = (i / 8) * Math.PI / 2; prof.push([0.8 * Math.cos(a), 1.0 + 0.5 * Math.sin(a)]); }
  cont.add(halfLathe(prof, HN.concrete));
  const contT = flatText('VỎ BÊ TÔNG', { h: 0.06, color: '#e9e4da', weight: 800 }); contT.position.set(0, 0.062, 0.75); cont.add(contT);
  const tf = trefoilDecal(0.08); tf.position.set(-0.55, 0.5, -0.62); tf.rotation.y = 0.75; cont.add(tf);

  /* ---------- lò phản ứng (cắt nửa trước) ---------- */
  const rx = new THREE.Group(); rx.position.set(RX, B0 + 0.06, LZ); ctx.add(rx);
  rx.add(halfLathe(ringProf(0.22, 0.27, 0, 0.82), P.steel));
  rx.add(halfLathe([[0.0001, -0.06], [0.27, -0.06], [0.27, 0], [0.0001, 0]], P.steel));
  rx.add(halfLathe([[0.0001, 0.82], [0.29, 0.82], [0.29, 0.88], [0.0001, 0.94]], 0x8d949b));
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.74, 32, 1, false, Math.PI / 2, Math.PI).translate(0, 0.37, 0), new THREE.MeshBasicMaterial({ color: HN.water, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }));
  water.raycast = () => {}; rx.add(water);
  const fuel = [], fglow = [];
  [-0.15, -0.075, 0, 0.075, 0.15].forEach((x) => {
    const r = rbox(0.04, 0.5, 0.04, 0.015, HN.fuel); r.position.set(x, 0.1, -0.07); rx.add(r); fuel.push(r);
    const g = glow('#ffb04a', 0.32); g.position.set(x, 0.35, -0.02); rx.add(g); fglow.push(g);
  });
  const crods = [];
  [-0.112, -0.037, 0.037, 0.112].forEach((x) => {
    const g = new THREE.Group(); g.position.set(x, 0, -0.07); rx.add(g);
    const rod = rbox(0.03, 0.5, 0.03, 0.01, 0x2f3338); g.add(rod);
    const shaft = disc(0.008, 0.6, P.steel, { seg: 8, crease: 0 }); shaft.position.y = 0.5; g.add(shaft);
    crods.push(g);
  });
  const drive = rbox(0.36, 0.12, 0.16, 0.03, 0x5e6268); drive.position.set(0, 1.42, -0.07); rx.add(drive);
  [-0.15, 0.15].forEach((x) => { const c = rbox(0.03, 0.5, 0.03, 0.01, 0x5e6268); c.position.set(x, 0.92, -0.07); rx.add(c); });
  const rxT = flatText('LÒ PHẢN ỨNG', { h: 0.055, color: '#e9e4da', weight: 800 }); rxT.position.set(RX, B0 + 0.065, 0.2); ctx.add(rxT, { pop: false });

  /* ---------- bộ sinh hơi (cắt nửa trước) ---------- */
  const sg = new THREE.Group(); sg.position.set(SGX, B0 + 0.06, LZ); ctx.add(sg);
  sg.add(halfLathe(ringProf(0.15, 0.19, 0, 1.0), 0xc8cdd2));
  sg.add(halfLathe([[0.0001, -0.04], [0.19, -0.04], [0.19, 0], [0.0001, 0]], 0xc8cdd2));
  const domeP = []; for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; domeP.push([0.19 * Math.cos(a) + 0.0001, 1.0 + 0.16 * Math.sin(a)]); } for (let i = 6; i >= 0; i--) { const a = (i / 6) * Math.PI / 2; domeP.push([0.15 * Math.cos(a) + 0.0001, 1.0 + 0.12 * Math.sin(a)]); }
  sg.add(halfLathe(domeP, 0xc8cdd2));
  const sgWater = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.55, 24, 1, false, Math.PI / 2, Math.PI).translate(0, 0.28, 0), new THREE.MeshBasicMaterial({ color: HN.water, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }));
  sgWater.raycast = () => {}; sg.add(sgWater);
  const sgSteam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.5, 24, 1, false, Math.PI / 2, Math.PI).translate(0, 0.8, 0), new THREE.MeshBasicMaterial({ color: 0xf2efe8, transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide }));
  sgSteam.raycast = () => {}; sg.add(sgSteam);
  [0.04, 0.08].forEach((w) => {
    const pts = [Vc(-w, 0.06, -0.07), Vc(-w, 0.62, -0.07)]; for (let i = 0; i <= 8; i++) { const a = Math.PI - (i / 8) * Math.PI; pts.push(Vc(w * Math.cos(a), 0.62 + w * Math.sin(a), -0.07)); } pts.push(Vc(w, 0.06, -0.07));
    const u = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.012, 8), 0xc8553d, { crease: 0 }); sg.add(u);
  });
  const bubbles = [];
  for (let i = 0; i < 10; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 })); b.userData.ph = Math.random(); b.position.set((Math.random() - 0.5) * 0.2, 0.1, -0.03 - Math.random() * 0.08); sg.add(b); bubbles.push(b); }
  const sgT = flatText('BỘ SINH HƠI', { h: 0.055, color: '#e9e4da', weight: 800 }); sgT.position.set(SGX, B0 + 0.065, 0.2); ctx.add(sgT, { pop: false });

  /* ---------- vòng sơ cấp: lò ↔ bộ sinh hơi ---------- */
  pipe([Vc(RX + 0.27, B0 + 0.72, LZ), Vc(SGX - 0.19, B0 + 0.72, LZ)], 0xff6a4a, 0.035, 1.2);
  pipe([Vc(SGX - 0.19, B0 + 0.2, LZ), Vc(RX + 0.27, B0 + 0.2, LZ)], 0x7fb0e0, 0.035, 1.2);
  const pump1 = disc(0.06, 0.12, 0x4f7cac, { seg: 18 }); pump1.position.set((RX + SGX) / 2, B0 + 0.14, LZ); ctx.add(pump1);

  /* ---------- tua-bin + máy phát ---------- */
  const TY = B0 + 0.42, TZ = -0.5;
  const tb = new THREE.Group(); tb.position.set(0.15, 0, TZ); ctx.add(tb);
  const ped = rbox(1.3, 0.18, 0.5, 0.03, 0x8d99a6); ped.position.set(0.1, B0, 0); tb.add(ped);
  [-0.45, 0.55].forEach((x) => { const b = rbox(0.1, TY - B0 - 0.18, 0.18, 0.02, 0x5e6268); b.position.set(x, B0 + 0.18, 0); tb.add(b); });
  const rotor = new THREE.Group(); rotor.position.set(0, TY, 0); tb.add(rotor);
  const shaft = disc(0.03, 1.5, P.steel, { seg: 12, y0: -0.75 }); shaft.rotation.z = Math.PI / 2; rotor.add(shaft);
  [[-0.3, 0.14, 14], [-0.1, 0.18, 16], [0.12, 0.22, 18], [0.34, 0.26, 20]].forEach(([x, R, n]) => {
    const hub = disc(0.06, 0.05, 0x8d949b, { seg: 16, y0: -0.025 }); hub.rotation.z = Math.PI / 2; hub.position.x = x; rotor.add(hub);
    for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const piv = new THREE.Group(); piv.position.x = x; piv.rotation.x = a; const b2 = rbox(0.012, R - 0.05, 0.045, 0.004, 0xd9dde2, { crease: 0 }); b2.position.y = 0.05; b2.rotation.y = 0.5; piv.add(b2); rotor.add(piv); }
  });
  // vỏ tua-bin nửa sau trong suốt nhẹ
  const casing = solid(new THREE.CylinderGeometry(0.3, 0.2, 0.9, 32, 1, true, Math.PI, Math.PI).rotateZ(Math.PI / 2).translate(0.02, TY, 0), 0x8d99a6, { opacity: 0.35, crease: 0, side: THREE.DoubleSide }); tb.add(casing);
  const gen = new THREE.Group(); gen.position.set(1.05, 0, 0); tb.add(gen);
  const gBody = disc(0.2, 0.42, 0x3f8a4f, { seg: 28, y0: -0.21 }); gBody.rotation.z = Math.PI / 2; gBody.position.y = TY; gen.add(gBody);
  for (let i = 0; i < 6; i++) { const f = disc(0.215, 0.015, 0x2f6a3c, { seg: 28, y0: -0.0075, crease: 0 }); f.rotation.z = Math.PI / 2; f.position.set(-0.16 + i * 0.064, TY, 0); gen.add(f); }
  const gFoot = rbox(0.42, TY - B0 - 0.18, 0.3, 0.02, 0x2f6a3c); gFoot.position.set(0, B0 + 0.18, 0); gen.add(gFoot);
  const genT = decal('MÁY PHÁT', { h: 0.045, color: '#f3efe4' }); genT.position.set(0, TY, 0.205); gen.add(genT);
  const tbT = flatText('TUA-BIN', { h: 0.055, color: '#e9e4da', weight: 800 }); tbT.position.set(0.1, B0 + 0.003, TZ + 0.36); ctx.add(tbT, { pop: false });

  /* ---------- hơi nước: bộ sinh hơi → tua-bin ---------- */
  pipe([Vc(SGX, B0 + 1.18, LZ), Vc(SGX, B0 + 1.32, LZ), Vc(-0.55, B0 + 1.32, LZ), Vc(-0.55, TY, TZ + 0.0), Vc(-0.45, TY, TZ)], 0xf4f1ea, 0.045, 2.0);

  /* ---------- bình ngưng + nước cấp về bộ sinh hơi ---------- */
  const cdz = 0.25;
  const cond = rbox(0.95, 0.3, 0.42, 0.04, 0x6f8fa8); cond.position.set(0.15, B0, cdz); ctx.add(cond);
  const condT = decal('BÌNH NGƯNG', { h: 0.05, color: '#f3efe4' }); condT.position.set(0.15, B0 + 0.15, cdz + 0.212); ctx.add(condT, { pop: false });
  pipe([Vc(0.15, TY - 0.12, TZ), Vc(0.15, B0 + 0.3, TZ), Vc(0.15, B0 + 0.3, cdz - 0.21)], 0xdfe6ec, 0.05, 1.4);
  pipe([Vc(-0.33, B0 + 0.12, cdz), Vc(-0.75, B0 + 0.12, cdz), Vc(-0.75, B0 + 0.12, 0.05), Vc(SGX, B0 + 0.12, 0.05), Vc(SGX, B0 + 0.12, LZ + 0.2), Vc(SGX, B0 + 0.12, LZ + 0.17)], 0x7fb0e0, 0.035, 1.0);
  const pump2 = new THREE.Group(); pump2.position.set(-0.55, B0, cdz - 0.2); ctx.add(pump2);
  pump2.add(rbox(0.2, 0.06, 0.16, 0.02, 0x5e6268));
  const pm = disc(0.06, 0.16, 0x4f7cac, { seg: 18, y0: -0.08 }); pm.rotation.z = Math.PI / 2; pm.position.set(0, 0.12, 0); pump2.add(pm);

  /* ---------- tháp làm mát ---------- */
  const TW = Vc(1.85, B0, 0.42);
  const tw = new THREE.Group(); tw.position.copy(TW); ctx.add(tw);
  const tprof = [];
  for (let i = 0; i <= 12; i++) { const t = i / 12, y = 0.12 + t * 1.1, r = 0.27 + 0.16 * ((t - 0.68) / 0.68) ** 2; tprof.push([r + 0.03, y]); }
  for (let i = 12; i >= 0; i--) { const t = i / 12, y = 0.12 + t * 1.1, r = 0.27 + 0.16 * ((t - 0.68) / 0.68) ** 2; tprof.push([r, y]); }
  tw.add(solid(new THREE.LatheGeometry(tprof.map(([r, y]) => new THREE.Vector2(r, y)), 40), 0xd8d2c4, { crease: 60 }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, leg = disc(0.014, 0.13, 0x8d949b, { seg: 6, crease: 0 }); leg.position.set(Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4); leg.rotation.z = 0.15 * Math.cos(a); leg.rotation.x = -0.15 * Math.sin(a); tw.add(leg); }
  tw.add(disc(0.44, 0.02, 0x5fa7d4, { seg: 36, crease: 0 }));
  const twT = flatText('THÁP LÀM MÁT', { h: 0.055, color: '#e9e4da', weight: 800 }); twT.position.set(TW.x, B0 + 0.003, TW.z + 0.62); ctx.add(twT, { pop: false });
  const plume = Array.from({ length: 16 }, (_, i) => { const s = glow('#f6f6f6', 0.5); s.material.blending = THREE.NormalBlending; s.userData.t = i / 16; s.position.set(TW.x, B0 + 1.25, TW.z); ctx.add(s, { pop: false }); return s; });
  pipe([Vc(0.62, B0 + 0.1, cdz + 0.05), Vc(1.3, B0 + 0.1, cdz + 0.05), Vc(1.3, B0 + 0.1, TW.z), Vc(1.44, B0 + 0.1, TW.z)], 0x5fa7d4, 0.032, 1.0);

  /* ---------- trạm tăng áp + cột điện ---------- */
  const xf = xfStation({ label: 'TĂNG ÁP', s: 0.85 }); xf.obj.position.set(1.85, B0, -0.75); ctx.add(xf.obj);
  const py = pylon({ h: 1.15, w: 0.3, arm: 0.3 }); py.obj.position.set(2.42, B0, -0.75); ctx.add(py.obj);
  const cabM = new THREE.MeshBasicMaterial({ color: 0x3a3a3e });
  const line = (a, b, sag = 0.06) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(a.clone().lerp(b, t).add(Vc(0, -sag * Math.sin(t * Math.PI), 0))); } const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.007, 6), cabM); m.raycast = () => {}; ctx.add(m, { pop: false }); };
  line(Vc(1.4, TY, TZ), Vc(1.85 - 0.09, B0 + 0.5, -0.75), 0.04);
  xf.bush.forEach((b, i) => { const pb = b.clone().add(xf.obj.position); const hk = py.hooks[i % py.hooks.length].clone().add(py.obj.position); line(pb, hk, 0.05); });

  /* ---------- phòng điều khiển + đồ thị ---------- */
  const box = displayBox({ title: 'PHÒNG ĐIỀU KHIỂN', w: 1.35, rows: 3 }); box.obj.position.set(-1.65, B0, 1.3); ctx.add(box.obj);
  const [l1, l2, l3] = box.lcds;
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 60, tName: 't', tUnit: 's', title: 'Công suất điện của nhà máy', rows: [{ name: 'P', unit: 'MW', yMin: 0, yMax: 800, color: 0xc8553d, fmt: (v) => String(Math.round(v)) }] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- mô phỏng ---------- */
  const st = { w: 0.7, Pw: PNOM, Pt: PNOM, t: 0, scram: false, ang: 0, lastPush: 0 };
  let hum = null, listenUntil = 0;
  const listen = () => { listenUntil = st.t + 15; };
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const kNow = () => (st.Pt > 0.5 || st.Pw > 0.5 ? 1 + 0.012 * Math.max(-1, Math.min(1, (st.Pt - st.Pw) / 150)) : 0);
  function placeCtrl() {
    const ins = 1 - st.w;                                     // 1 = cắm hết
    crods.forEach((g) => { g.position.y = 0.08 + (1 - ins) * 0.42; });
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    st.t += dt;
    st.Pt = st.scram ? 0 : pTarget(st.w);
    st.Pw += (st.Pt - st.Pw) * Math.min(1, dt / 2.4);
    if (st.Pw < 0.5 && st.Pt === 0) st.Pw = 0;
    const k = st.Pw / PNOM;
    fglow.forEach((g, i) => g.set(Math.min(1, 0.15 + 0.7 * k + 0.08 * Math.sin(st.t * 6 + i))));
    fuel.forEach((f) => { f.visible = true; });
    st.ang += dt * 9 * k; rotor.rotation.x = st.ang;
    flows.forEach(({ f, speed }) => f.update(dt, speed * (0.15 + 1.2 * k)));
    bubbles.forEach((b) => { b.userData.ph += dt * (0.2 + 0.9 * k); if (b.userData.ph > 1) b.userData.ph -= 1; b.position.y = 0.08 + b.userData.ph * 0.5; b.visible = k > 0.05; });
    plume.forEach((s) => { s.userData.t += dt * 0.22; if (s.userData.t > 1) s.userData.t -= 1; const t = s.userData.t; s.position.set(TW.x + t * 0.25, B0 + 1.22 + t * 0.55, TW.z - t * 0.1); s.set(Math.min(0.55, k * 0.7) * (1 - t)); s.scale.setScalar(0.3 + t * 0.6); });
    if (st.Pw > 0 && st.t < listenUntil) {
      hum ??= loop(ctx, 'motor', { rpm: 9 * k * 60 / (2 * Math.PI), vol: 0.35 });
      hum.rate(9 * k * 60 / (2 * Math.PI));
      hum.set(Math.min(1, k));
    } else if (hum) { hum.stop(); hum = null; }
    if (st.t - st.lastPush > 0.25) {
      st.lastPush = st.t;
      const tt = st.t % 60; if (tt < 0.3) chart.reset();
      chart.push(tt, [st.Pw]); chart.cursor(tt); chart.flush();
      updLcd();
    }
  });
  function updLcd() {
    l1.show(`P điện = ${fix(st.Pw, 0)} MW`);
    l2.show(`P nhiệt = ${fix(st.Pw / H, 0)} MW · k=${fix(kNow(), 2)}`);
    l3.show(st.Pw > 1 ? `U-235: ${fix(fuelMass(st.Pw * 1e6, H, DAY_S), 2)} kg/ngày` : 'U-235: 0 kg/ngày');
  }
  const sW = rangeCtl({ label: 'Rút thanh điều khiển', min: 0, max: 100, step: 5, value: 70, unit: '%', onInput: (v) => {
    listen(); fx.slide({ dur: 0.18, vol: 0.45 });
    st.w = v / 100; st.scram = false; placeCtrl(); btnS.innerHTML = ic('stop', 'Dừng lò khẩn cấp');
    const P1 = pTarget(st.w);
    status(P1 > st.Pw + 5 ? 'Rút thanh điều khiển lên → k > 1, công suất tăng' : P1 < st.Pw - 5 ? 'Hạ thanh điều khiển xuống → k < 1, công suất giảm' : 'Công suất giữ ổn định (k = 1)', `Công suất tiến dần tới khoảng ${fix(P1, 0)} MW rồi giữ ổn định (người vận hành đưa k về 1). Hạ hết thanh điều khiển (dưới 20 %) thì lò ngừng.`);
  } });
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: 600 MW'), primary: true, onClick: () => {
      listen();
      st.w = 0.7; st.scram = false; sW.set(70); placeCtrl();
      shot(ctx, box.obj.position.clone().add(Vc(0, 0.4, 0)), { zoom: 0.55, hold: 4500 });
      ctx.info('Như đề (Dạng 6)', `1 g U-235 toả E = (1/235)·6,02·10²³·200·1,6·10⁻¹³ ≈ <b>${sciA(fuelEnergyJ(1, 235, 200), 1)} J</b>.<br>P điện 600 MW, H = 30 % → P nhiệt = 2000 MW; mỗi ngày cần 2·10⁹·86 400 ≈ 1,73·10¹⁴ J → m ≈ <b>${fix(fuelMass(600e6, 0.3, DAY_S), 1)} kg</b> U-235.`);
    } },
    { label: ic('stop', 'Dừng lò khẩn cấp'), onClick: async () => {
      listen();
      if (!st.scram) {
        st.scram = true; fx.toggle(false); await ctx.sleep(120);
        if (!ctx.alive) return;
        shot(ctx, Vc(RX, B0 + 0.6, LZ), { zoom: 0.5, hold: 4000 });
        const w0 = st.w; await ctx.tween(500, (q) => { st.w = w0 * (1 - q); placeCtrl(); }, (q) => q * q); st.w = 0; sW.set(0); placeCtrl();
        if (ctx.alive && w0 > 0) fx.clunk({ vol: 0.55 });
        btns[1].innerHTML = ic('play', 'Khởi động lại');
        status('Dừng lò: thanh điều khiển rơi cắm hết vào lõi', 'Thanh điều khiển hấp thụ gần hết neutron → k < 1 → phản ứng dây chuyền tắt dần, công suất giảm về 0.');
      } else {
        fx.toggle(true);
        st.scram = false; st.w = 0.7; sW.set(70); placeCtrl(); btns[1].innerHTML = ic('stop', 'Dừng lò khẩn cấp');
        shot(ctx, Vc(RX, B0 + 0.6, LZ), { zoom: 0.5, hold: 3000 });
        status('Khởi động lại: rút thanh điều khiển lên 70 %', 'Công suất tăng dần trở lại 600 MW.');
      }
    } },
    { label: ic('turbine', 'Theo dòng năng lượng'), onClick: async () => {
      listen();
      const stops = [[Vc(RX, B0 + 0.5, LZ), 'Lò phản ứng: phân hạch toả nhiệt', 'Thanh nhiên liệu nóng lên; nước quanh nó vừa làm chậm neutron vừa mang nhiệt đi.'],
        [Vc(SGX, B0 + 0.7, LZ), 'Bộ sinh hơi: nước nóng (đỏ) đun sôi nước vòng hai', 'Hai vòng nước tách riêng: nước tiếp xúc lõi lò không ra khỏi vỏ bê tông.'],
        [Vc(0.15, TY, TZ), 'Tua-bin: hơi nước làm quay cánh', 'Nhiệt năng của hơi → cơ năng của trục quay.'],
        [Vc(1.2, TY, TZ), 'Máy phát: cơ năng → điện năng', 'Điện qua trạm tăng áp lên lưới điện.'],
        [Vc(TW.x, B0 + 0.9, TW.z), 'Bình ngưng và tháp làm mát', 'Hơi đã qua tua-bin được làm lạnh thành nước rồi bơm trở lại bộ sinh hơi; khói trắng trên tháp chỉ là hơi nước.']];
      for (const [p, h, s] of stops) { if (!ctx.alive) return; shot(ctx, p, { zoom: 0.55, hold: 0 }); status(h, s); sfx.select(620); await ctx.sleep(2600); }
      shot(ctx, Vc(0, 0.6, 0), { zoom: 0.9, hold: 400 });
    } },
    sW,
  ]);
  const btnS = btns[1];
  ctx.runs.giam = async () => {
    listen();
    st.scram = false; st.w = 0.7; sW.set(70); placeCtrl();
    shot(ctx, Vc(RX, B0 + 0.6, LZ), { zoom: 0.5, hold: 5000 });
    await ctx.sleep(600);
    if (ctx.alive) fx.slide({ dur: 0.9, vol: 0.55 });
    const w0 = st.w; await ctx.tween(900, (q) => { st.w = w0 - 0.25 * q; placeCtrl(); }); sW.set(45);
    status('Hạ thanh điều khiển xuống → công suất giảm', `Thanh cắm sâu hơn hấp thụ thêm neutron → k tạm thời nhỏ hơn 1 → công suất giảm dần về khoảng ${fix(pTarget(st.w), 0)} MW.`);
    if (ctx.alive) ctx.info('Kiểm tra', 'Hạ thanh điều khiển sâu hơn → hấp thụ nhiều neutron → số phân hạch giảm → <b>công suất giảm</b> (xem đồ thị phía trước).');
  };
  placeCtrl(); updLcd();
  wireShort(ctx.page);
  status('Nhà máy điện hạt nhân đang chạy 600 MW', 'Nước sơ cấp (đỏ) mang nhiệt từ lò sang bộ sinh hơi; hơi nước (trắng) quay tua-bin và máy phát. Kéo thanh trượt để rút / hạ thanh điều khiển; "Theo dòng năng lượng" đi qua từng bộ phận.');
}

export const page77 = {
  title: 'Nhà máy điện hạt nhân',
  caption: ['Hình 7.7. Sa bàn mặt cắt nhà máy điện hạt nhân', 'Rút / hạ thanh điều khiển; dừng lò; theo dòng năng lượng'],
  html,
  scene,
};
