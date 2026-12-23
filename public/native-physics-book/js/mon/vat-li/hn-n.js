// Chương 7 · trang 7.14: ôn tập (Phần I trắc nghiệm, Phần II Đúng/Sai, Phần III trả lời ngắn) + 4 trạm kiểm chứng, mỗi lần chỉ hiện MỘT trạm.
// A (Phần II): Po-210 phóng xạ α (T = 138 ngày) → Pb-206; chùm α đi giữa hai bản tụ điện lệch về bản ÂM; sau 276 ngày còn 25 %.
// B (III.1): ε của C-12 (m = 11,9967 u) = 7,68 MeV/nucleon — cân đĩa nucleon rời / hạt nhân.
// C (III.2): lò công suất nhiệt 60 MW, mỗi phân hạch 200 MeV → 63 g U-235 mỗi ngày — đồng hồ chạy nhanh 24 giờ, cân nhiên liệu đã dùng.
// D (III.3): mẫu xương có H = 25 % mẫu tươi, T = 5730 năm → 11 460 năm — ống đếm trên mẫu, đồ thị H/H₀ – t.
import * as THREE from 'three';
import { sound } from '../../engine/sound.js';
import { sfx as fx, loop } from '../../engine/sfx.js';
import { mcq, tf, teacher } from '../../engine/ui.js';
import { fix, sciA, bindingPerA, massDefect, bindingE, fuelMass, fuelEnergyJ, ageFrom, remainFrac, DAY_S } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, flatText, decal, shot, ball, stripChart, readout, routeWire } from './mem-kit.js';
import { HN, nucleus, leadPig, geiger, beamBalance, displayBox, hnSfx, flash, nucH, nucPlate, ballSet } from './hn-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const DC12 = { m: 11.9967 }; const EPS_C = bindingPerA(6, 12, DC12.m);           // 7,68
const DP = { P: 60e6 }; const G_DAY = fuelMass(DP.P, 1, DAY_S) * 1000;           // 63 g
const DB = { r: 0.25, T: 5730 }; const AGE = ageFrom(DB.r, DB.T);                // 11 460 năm

const html = `
<p class="lead">Ôn tập Chương 7 theo cấu trúc đề thi: Phần I trắc nghiệm, Phần II Đúng/Sai, Phần III trả lời ngắn. Làm xong, chọn trạm bên phải và bấm <b>Kiểm chứng</b>.</p>

<h3>Phần I. Trắc nghiệm</h3>
${mcq([
  { q: `Hạt nhân ${nucH(14, 6, 'C')} có`, options: ['6 proton và 14 neutron', '6 proton và 8 neutron', '8 proton và 6 neutron', '14 proton và 6 neutron'], answer: 'b', explain: 'Z = 6 proton; N = 14 − 6 = 8 neutron.' },
  { q: 'Đơn vị của độ phóng xạ trong hệ SI là', options: ['curie (Ci)', 'becquerel (Bq)', 'MeV', 'u'], answer: 'b', explain: '1 Bq = 1 phân rã/giây; Ci là đơn vị ngoài SI.' },
  { q: 'Phản ứng nào sau đây là phản ứng nhiệt hạch?', options: [`${nucH(1, 0, 'n')} + ${nucH(235, 92, 'U')} → ${nucH(141, 56, 'Ba')} + ${nucH(92, 36, 'Kr')} + 3n`, `${nucH(2, 1, 'H')} + ${nucH(3, 1, 'H')} → ${nucH(4, 2, 'He')} + n`, `${nucH(226, 88, 'Ra')} → ${nucH(222, 86, 'Rn')} + α`, `${nucH(14, 6, 'C')} → ${nucH(14, 7, 'N')} + e⁻`], answer: 'b', explain: 'Hai hạt nhân rất nhẹ hợp lại thành hạt nhân nặng hơn.' },
  { q: 'Tia phóng xạ không bị lệch khi đi qua điện trường là', options: ['tia α', 'tia β⁻', 'tia β⁺', 'tia γ'], answer: 'd', explain: 'Tia γ là sóng điện từ, không mang điện.' },
  { q: 'Năng lượng liên kết riêng của bốn hạt nhân X, Y, Z, T lần lượt là 7,07; 8,79; 7,59; 1,09 MeV/nucleon. Hạt nhân bền nhất là', options: ['X', 'Y', 'Z', 'T'], answer: 'b', explain: 'Độ bền được so bằng năng lượng liên kết riêng: Y lớn nhất.' },
  { q: 'Trong lò phản ứng hạt nhân, thanh điều khiển chứa bo hoặc cadimi có tác dụng', options: ['làm chậm neutron', 'hấp thụ neutron để giữ k = 1', 'tải nhiệt ra ngoài', 'phản xạ neutron trở lại'], answer: 'b', explain: 'Thanh điều khiển hấp thụ neutron; làm chậm là việc của nước / than chì.' },
])}

<h3>Phần II. Đúng/Sai</h3>
${tf({
  stem: `Hạt nhân ${nucH(210, 84, 'Po')} phóng xạ α và biến thành hạt nhân X; chu kì bán rã của Po-210 là 138 ngày.`,
  items: [
    { s: `Hạt nhân X là ${nucH(206, 82, 'Pb')}.`, a: true, why: 'α: A − 4 = 206, Z − 2 = 82 → chì Pb-206.' },
    { s: 'Hạt nhân Po-210 có 126 neutron.', a: true, why: 'N = 210 − 84 = 126.' },
    { s: 'Sau 276 ngày, lượng Po-210 còn lại bằng 25 % lượng ban đầu.', a: true, why: '276 ngày = 2T → còn 1/4 = 25 %.' },
    { s: 'Cho chùm tia α phát ra đi vào khoảng giữa hai bản tụ điện, chùm tia lệch về phía bản dương.', a: false, why: 'Hạt α mang điện dương nên bị bản dương đẩy, lệch về phía bản ÂM.' },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns([
  { q: `Hạt nhân ${nucH(12, 6, 'C')} có khối lượng 11,9967 u. Biết m<sub>p</sub> = 1,00728 u, m<sub>n</sub> = 1,00866 u, 1 u·c² = 931,5 MeV. Năng lượng liên kết riêng của C-12 là bao nhiêu MeV/nucleon (làm tròn hai chữ số thập phân)?`, a: +EPS_C.toFixed(2), tol: 0.002, unit: 'MeV/nucleon', why: `Δm = 6·1,00728 + 6·1,00866 − 11,9967 = ${fix(massDefect(6, 12, DC12.m), 5)} u → W ≈ ${fix(bindingE(6, 12, DC12.m), 1)} MeV → ε ≈ ${fix(EPS_C, 2)} MeV/nucleon.` },
  { q: 'Một lò phản ứng có công suất toả nhiệt 60 MW dùng U-235, mỗi phân hạch toả 200 MeV. Mỗi ngày lò tiêu thụ bao nhiêu gam U-235 (làm tròn đến hàng đơn vị)?', a: Math.round(G_DAY), tol: 0.02, unit: 'g', why: `Nhiệt mỗi ngày: 6·10⁷·86 400 = 5,18·10¹² J; 1 g U-235 toả ${sciA(fuelEnergyJ(1, 235, 200), 1)} J → m ≈ ${fix(G_DAY, 0)} g.` },
  { q: 'Một mẫu xương cổ có độ phóng xạ C-14 bằng 25 % mẫu xương tươi cùng khối lượng. Biết chu kì bán rã của C-14 là 5730 năm. Tuổi mẫu xương là bao nhiêu năm?', a: Math.round(AGE), tol: 0.002, unit: 'năm', why: '25 % = 2⁻² → t = 2T = 11 460 năm.' },
])}

${teacher(`<p>Trạm A kiểm chứng Phần II (hạt nhân con, số neutron, lượng còn lại sau 2T, chiều lệch của tia α trong điện trường); trạm B, C, D kiểm chứng ba câu Phần III.
Kết quả từng trạm được giữ lại khi chuyển trạm.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group(), D: new THREE.Group() };
  const tags = {};
  function tag(k, text, done = false) {
    if (tags[k]) G[k].remove(tags[k]);
    const t = flatText(text, { h: 0.15, weight: 800, color: done ? '#2f6a3c' : '#3a2f24' });
    t.position.set(0.2, 0.004, 2.12); G[k].add(t); tags[k] = t;
  }

  /* ----- Trạm A: Po-210, tụ điện ----- */
  const A = G.A, YA = B0 + 0.42;
  const pig = leadPig({ w: 0.46, h: 0.38, d: 0.4, slot: 0.06, label: 'Po-210' });
  const PY0 = YA - pig.userData.mouth.y; pig.position.set(-2.0, PY0, 0.05); A.add(pig);
  const rs = rbox(0.5, PY0 - B0, 0.44, 0.02, 0x5e6268); rs.position.set(-2.0, B0, 0.05); A.add(rs);
  // hai bản tụ đứng: bản dương phía sau (đỏ), bản âm phía trước (xanh)
  const plateP = rbox(1.4, 0.6, 0.04, 0.015, 0xc8553d); plateP.position.set(-0.6, YA - 0.3, -0.4); A.add(plateP);
  // bản âm phía trước làm bằng kính dẫn điện trong suốt (tông xanh) để nhìn thấy chùm α giữa hai bản
  const plateN = rbox(1.4, 0.6, 0.04, 0.015, 0x2f7fc1, { opacity: 0.38 }); plateN.material.depthWrite = false; plateN.position.set(-0.6, YA - 0.3, 0.5); A.add(plateN);
  const rimN = rbox(1.44, 0.04, 0.05, 0.01, 0x1f5f9f); rimN.position.set(-0.6, YA + 0.3, 0.5); A.add(rimN);
  [[-0.4, '+'], [0.5, '−']].forEach(([z, s]) => { const t = decal(s, { h: 0.22, color: '#ffffff' }); t.position.set(-0.6, YA, z + 0.022); A.add(t); });
  [-1.2, 0.0].forEach((x) => [-0.4, 0.5].forEach((z) => { const leg = disc(0.02, YA - 0.3 - B0, 0x8d949b, { seg: 8 }); leg.position.set(x, B0, z); A.add(leg); }));
  const eArrows = [];
  for (let i = 0; i < 4; i++) { const ar = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 10), new THREE.MeshBasicMaterial({ color: 0xc8553d })); ar.rotation.x = Math.PI / 2; ar.position.set(-1.1 + i * 0.33, YA - 0.2, 0.05); ar.raycast = () => {}; A.add(ar); eArrows.push(ar); }
  const eT = flatText('E: từ bản + sang bản −', { h: 0.055, color: '#e9e4da', weight: 700 }); eT.position.set(-0.6, B0 + 0.003, 0.8); A.add(eT);
  const screen = rbox(0.06, 0.8, 1.3, 0.02, 0x9fc98a); screen.position.set(0.55, B0, 0.05); A.add(screen);
  const plA = nucPlate({ w: 0.95, h: 0.62, stand: 0.22 }); plA.position.set(1.7, B0, -0.55); A.add(plA);
  plA.set(210, 84, 'Po', 'polonium', 'Z = 84 · N = 126');
  const boxA = displayBox({ title: 'LƯỢNG Po-210 CÒN LẠI', w: 1.1, rows: 2 }); boxA.obj.position.set(1.7, B0, 0.75); A.add(boxA.obj);
  const [a1, a2] = boxA.lcds;
  const alphas = Array.from({ length: 14 }, () => { const b = ball(0.03, HN.alpha); b.visible = false; b.userData.t = Math.random(); A.add(b); return b; });
  let beamOn = false, bend = 0;

  /* ----- Trạm B: C-12 trên cân ----- */
  const Bg = G.B;
  const bal = beamBalance({ arm: 0.95, H: 1.1, panR: 0.4, hang: 0.5 }); bal.obj.position.set(-0.5, B0, 0.05); Bg.add(bal.obj);
  const nL = nucleus({ Z: 6, N: 6, r: 0.06 }), nR = nucleus({ Z: 6, N: 6, r: 0.06 }); nL.setSpread(1.7);
  bal.panL.add(nL.obj); bal.panR.add(nR.obj); nL.obj.position.y = nL.R * 0.9; nR.obj.position.y = nR.R * 0.9;
  const boxB = displayBox({ title: 'C-12 · m = 11,9967 u', w: 1.2, rows: 3 }); boxB.obj.position.set(1.75, B0, 0.6); Bg.add(boxB.obj);
  const [b1, b2, b3] = boxB.lcds;

  /* ----- Trạm C: lò 60 MW + nhiên liệu ----- */
  const Cg = G.C;
  const core = new THREE.Group(); core.position.set(-1.3, B0, -0.15); Cg.add(core);
  core.add(disc(0.55, 0.08, 0x8d949b, { seg: 40 }));
  const vessel = disc(0.42, 1.0, P.steel, { seg: 40, opacity: 1 }); vessel.position.y = 0.08; core.add(vessel);
  const win = rbox(0.5, 0.5, 0.05, 0.02, P.acrylic, { opacity: 0.3 }); win.position.set(0, 0.35, 0.41); core.add(win);
  const fuelGlow = glow('#ffb04a', 0.8); fuelGlow.position.set(0, 0.6, 0.45); fuelGlow.set(0.8); core.add(fuelGlow);
  for (let i = 0; i < 5; i++) { const r = rbox(0.05, 0.4, 0.03, 0.01, HN.fuel); r.position.set(-0.16 + i * 0.08, 0.4, 0.38); core.add(r); }
  const cT = decal('LÒ 60 MW (nhiệt)', { h: 0.06, color: '#2a2d33' }); cT.position.set(0, 0.95, 0.43); core.add(cT);
  const clock = new THREE.Group(); clock.position.set(0.3, B0, -0.6); Cg.add(clock);
  clock.add(rbox(0.7, 0.7, 0.12, 0.05, 0xe6e0d2));
  const cface = disc(0.27, 0.02, 0xf6f2e6, { seg: 40 }); cface.rotation.x = Math.PI / 2; cface.position.set(0, 0.38, 0.06); clock.add(cface);
  const hand = rbox(0.016, 0.24, 0.01, 0.004, 0x2a2d33, { crease: 0 }); const hp = new THREE.Group(); hp.position.set(0, 0.38, 0.085); hp.add(hand); clock.add(hp);
  for (let i = 0; i < 12; i++) { const tk = rbox(0.012, 0.04, 0.01, 0.003, 0x2a2d33, { crease: 0, edge: false }); const a = (i / 12) * Math.PI * 2; tk.position.set(Math.sin(a) * 0.23, 0.38 + Math.cos(a) * 0.23 - 0.02, 0.08); tk.rotation.z = -a; clock.add(tk); }
  const jar = new THREE.Group(); jar.position.set(1.25, B0, 0.55); Cg.add(jar);
  jar.add(rbox(0.7, 0.1, 0.6, 0.03, 0xd9d4c8));
  const jg = disc(0.18, 0.4, P.acrylic, { seg: 28, opacity: 0.3, crease: 0 }); jg.material.depthWrite = false; jg.position.y = 0.1; jar.add(jg);
  const pellets = disc(0.16, 1, 0x5d6b52, { seg: 28, crease: 0 }); pellets.position.y = 0.11; pellets.scale.y = 0.001; jar.add(pellets);
  const jT = decal('U-235 ĐÃ DÙNG', { h: 0.04, color: '#3a3f46' }); jT.position.set(0, 0.05, 0.302); jar.add(jT);
  const boxC = displayBox({ title: 'NHIÊN LIỆU TIÊU THỤ', w: 1.15, rows: 2 }); boxC.obj.position.set(1.85, B0, -0.55); Cg.add(boxC.obj);
  const [c1, c2] = boxC.lcds;

  /* ----- Trạm D: mẫu xương ----- */
  const Dg = G.D;
  // hai mẫu trên đế chì: xương CỔ (trái) và xương TƯƠI cùng khối lượng (phải, mẫu chuẩn H₀); mỗi mẫu một ống đếm treo phía trên
  const base = rbox(2.5, 0.06, 0.9, 0.03, HN.lead); base.position.set(-0.85, B0, 0.0); Dg.add(base);
  const mkBone = (x, hex) => {
    const g = new THREE.Group(); g.position.set(x, B0 + 0.06, 0.0); Dg.add(g);
    const sh = disc(0.06, 0.6, hex, { seg: 18, y0: -0.3 }); sh.rotation.z = Math.PI / 2; sh.position.y = 0.08; g.add(sh);
    [-1, 1].forEach((sx) => [-1, 1].forEach((t) => { const k = ball(0.07, hex); k.position.set(sx * 0.32, 0.08, t * 0.05); g.add(k); }));
    return g;
  };
  const boneOld = mkBone(-1.5, 0xc4a57a), boneNew = mkBone(-0.2, 0xf1e9d6);
  const tO = flatText('XƯƠNG CỔ', { h: 0.06, color: '#e6e8ea', weight: 800 }); tO.position.set(-1.5, B0 + 0.064, 0.36); Dg.add(tO);
  const tN = flatText('XƯƠNG TƯƠI (mẫu chuẩn)', { h: 0.06, color: '#e6e8ea', weight: 800 }); tN.position.set(-0.2, B0 + 0.064, 0.36); Dg.add(tN);
  const gmD = geiger({ title: 'MÁY ĐẾM 2 KÊNH', w: 0.95, unit: 'xung / phút' }); gmD.obj.position.set(1.3, B0, -0.55); Dg.add(gmD.obj);
  const gm2 = geiger({});                                        // chỉ dùng ống đếm thứ hai
  const probes = [[gmD.probe, -1.5], [gm2.probe, -0.2]];
  probes.forEach(([pr, x]) => {
    const pst = disc(0.025, 0.72, P.steel, { seg: 10 }); pst.position.set(x, B0 + 0.06, -0.38); Dg.add(pst);
    const parm = rbox(0.05, 0.04, 0.4, 0.015, 0x8d949b); parm.position.set(x, B0 + 0.76, -0.19); Dg.add(parm);
    pr.rotation.z = -Math.PI / 2; pr.position.set(x, B0 + 0.5, 0.0); Dg.add(pr);
  });
  Dg.add(routeWire([Vc(-1.5, B0 + 0.86, 0), Vc(-1.5, B0 + 0.86, -0.38), Vc(-1.5, B0 + 0.08, -0.38), Vc(-1.5, B0 + 0.08, -0.62), Vc(0.8, B0 + 0.02, -0.62), Vc(0.84, B0 + 0.1, -0.62)], 0x2a2a2e, { r: 0.013 }));
  Dg.add(routeWire([Vc(-0.2, B0 + 0.86, 0), Vc(-0.2, B0 + 0.86, -0.38), Vc(-0.2, B0 + 0.08, -0.38), Vc(-0.2, B0 + 0.08, -0.52), Vc(0.8, B0 + 0.02, -0.52), Vc(0.84, B0 + 0.1, -0.52)], 0x2a2a2e, { r: 0.013 }));
  // hạt β phát ra từ C-14 trong hai mẫu; hạt bay vào cửa sổ ống đếm → tiếng tách
  const NBD = 110, betaD = ballSet(NBD, HN.betaM, { shadow: false }); Dg.add(betaD.obj);
  const bD = [], accD = [0, 0], cntD = [0, 0];
  let measD = false;
  const winD = (i) => Vc(probes[i][1], B0 + 0.5 - 0.18, 0);
  function emitD(i) {
    if (bD.length >= NBD) return;
    const o = Vc(probes[i][1] + (Math.random() - 0.5) * 0.5, B0 + 0.2, (Math.random() - 0.5) * 0.12);
    let d, hit = false;
    if (Math.random() < 0.5) { d = winD(i).sub(o).normalize(); hit = true; } else { const a = Math.random() * Math.PI * 2, el = 0.5 + Math.random() * 0.9; d = Vc(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); }
    bD.push({ p: o, d, hit, i, life: 0 });
  }
  const chD = stripChart({ w: 2.6, d: 0.55, tMax: 20000, tName: 't', tUnit: 'năm', tFmt: (v) => String(Math.round(v)), title: 'H/H₀ của C-14 theo thời gian', rows: [{ name: 'H/H₀', unit: '%', yMin: 0, yMax: 100, color: 0x8a5a2a, fmt: (v) => String(Math.round(v)) }] });
  chD.obj.position.set(0.2, 0.003, 2.6); Dg.add(chD.obj);
  const gpts = []; for (let k = 0; k <= 60; k++) { const t = (20000 * k) / 60; gpts.push([t, 100 * remainFrac(t, DB.T)]); } chD.guide(0, gpts); chD.flush(true);

  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái từng trạm ---------- */
  const RESET = {
    A: () => { beamOn = false; bend = 0; alphas.forEach((b) => { b.visible = false; }); plA.set(210, 84, 'Po', 'polonium', 'Z = 84 · N = 126'); a1.show('t = 0 ngày'); a2.show('còn 100 %'); tag('A', 'Phần II · Po-210 → ? · lệch về bản ?'); },
    B: () => { bal.setTilt(0.14, true); b1.show('Δm = ? u'); b2.show('W = ? MeV'); b3.show('ε = ? MeV/nu'); tag('B', 'III.1 · ε của C-12 = ?'); },
    C: () => { hp.rotation.z = 0; pellets.scale.y = 0.001; c1.show('t = 0 h'); c2.show('0 g'); tag('C', 'III.2 · U-235 mỗi ngày = ? g'); },
    D: () => { gmD.lcd.show('cổ: — xung/ph'); gmD.lcd2.show('tươi: — xung/ph'); chD.reset(); chD.flush(true); tag('D', 'III.3 · tuổi mẫu xương = ? năm'); },
  };
  let feederAudio = null;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    bal.update(dt); nL.obj.rotation.y += dt * 0.3; nR.obj.rotation.y += dt * 0.3;
    if (beamOn) alphas.forEach((b) => {
      b.userData.t += dt * 0.7; if (b.userData.t > 1) b.userData.t = 0;
      const t = b.userData.t, x = -1.75 + t * 2.25, inF = Math.max(0, Math.min(1, (x + 1.3) / 1.4));
      b.visible = true; b.position.set(x, YA, 0.05 + bend * 0.38 * inF * inF + (x > 0.1 ? bend * 0.38 * 0.0 : 0));
    });
    if (G.D.visible) {
      [[0, 3.5], [1, 14]].forEach(([i, rate]) => { accD[i] += dt * rate; while (accD[i] >= 1) { accD[i] -= 1; emitD(i); } });
      for (let k = bD.length - 1; k >= 0; k--) {
        const b = bD[k]; b.life += dt; b.p.addScaledVector(b.d, dt * 0.9);
        if (b.hit && b.p.distanceTo(winD(b.i)) < 0.05) { bD.splice(k, 1); gmD.click(true); if (measD) { cntD[b.i]++; fx.geiger({ pitch: b.i ? 1.1 : 0.8, vol: 0.5 }); } continue; }
        if (b.life > 0.9) bD.splice(k, 1);
      }
      for (let k = 0; k < NBD; k++) { const b = bD[k]; if (b) betaD.put(k, b.p.x, b.p.y, b.p.z, 0.028); else betaD.put(k, 0, 0, 0, 0); }
      betaD.flush(); gmD.update();
    }
  });
  const RUN = {
    async A() {
      RESET.A(); beamOn = true;
      await ctx.sleep(900);
      if (ctx.alive && G.A.visible) fx.whoosh({ up: false, dur: 0.55, vol: 0.55 });
      await ctx.tween(1200, (k) => { bend = k; });
      await ctx.tween(1800, (k) => { const d = 276 * k; a1.show(`t = ${fix(d, 0)} ngày`); a2.show(`còn ${fix(100 * remainFrac(d, 138), 1)} %`); });
      plA.set(206, 82, 'Pb', 'chì (hạt nhân con)', 'Z = 82 · N = 124');
      if (!ctx.alive) return;
      tag('A', 'Phần II · Đ – Đ – Đ – S ✓', true); if (G.A.visible) sound.ok();
      ctx.info('Kiểm chứng Phần II', 'a) Đúng: α → A − 4, Z − 2 → <b>Pb-206</b>. b) Đúng: N = 210 − 84 = 126. c) Đúng: 276 ngày = 2T → còn <b>25 %</b>. d) <b>Sai</b>: chùm α (mang điện +) lệch về <b>bản âm</b> (xanh, phía trước).');
    },
    async B() {
      RESET.B();
      await ctx.sleep(600);
      const dm = massDefect(6, 12, DC12.m), W = bindingE(6, 12, DC12.m);
      b1.show(`Δm = ${fix(dm, 5)} u`); await ctx.sleep(500);
      b2.show(`W = ${fix(W, 1)} MeV`); await ctx.sleep(500);
      if (ctx.alive && G.B.visible) fx.pitchOf(EPS_C / 9, { vol: 0.6 });
      b3.show(`ε = ${fix(EPS_C, 2)} MeV/nu`);
      flash(ctx, Bg, Vc(-0.5 + 0.95, B0 + 0.8, 0.05), { size: 0.6 });
      if (!ctx.alive) return;
      tag('B', `III.1 · ε = ${fix(EPS_C, 2)} MeV/nucleon ✓`, true); if (G.B.visible) sound.ok();
      ctx.info('Kiểm chứng III.1', `Δm = 6·1,00728 + 6·1,00866 − 11,9967 = ${fix(dm, 5)} u → W = ${fix(dm, 5)}·931,5 ≈ ${fix(W, 1)} MeV → ε = W/12 ≈ <b>${fix(EPS_C, 2)} MeV/nucleon</b>.`);
    },
    async C() {
      RESET.C();
      const motor = loop(ctx, 'motor', { rpm: 2 * 60 / 3.2, vol: 0.35 });
      feederAudio = motor;
      await ctx.tween(3200, (k) => { hp.rotation.z = -k * Math.PI * 4; pellets.scale.y = Math.max(0.001, 0.3 * k); c1.show(`t = ${fix(24 * k, 0)} h`); c2.show(`${fix(G_DAY * k, 0)} g`); }, (k) => k);
      motor.stop(); if (feederAudio === motor) feederAudio = null;
      if (!ctx.alive) return;
      tag('C', `III.2 · ≈ ${fix(G_DAY, 0)} g U-235 mỗi ngày ✓`, true); if (G.C.visible) sound.ok();
      ctx.info('Kiểm chứng III.2', `Nhiệt mỗi ngày: 6·10⁷·86 400 ≈ 5,18·10¹² J. 1 g U-235 toả (1/235)·6,02·10²³·200·1,6·10⁻¹³ ≈ ${sciA(fuelEnergyJ(1, 235, 200), 1)} J → m ≈ <b>${fix(G_DAY, 0)} g</b>.`);
    },
    async D() {
      RESET.D();
      ctx.status('<div class="st-op">Đếm số hạt β của hai mẫu trong 1 phút…</div>Chấm xanh: hạt β do C-14 trong mẫu phát ra. Xương tươi phát dày, xương cổ phát thưa. Ống đếm nào nhận hạt thì máy kêu "tách" và đếm thêm 1.');
      measD = true;
      await ctx.tween(5200, (q) => { gmD.lcd.show(`cổ: ${Math.round(15 * q)} xung`); gmD.lcd2.show(`tươi: ${Math.round(60 * q)} xung · ${Math.round(60 * q)} s`); }, (q) => q);
      measD = false;
      gmD.lcd.show('cổ: 15 xung/ph'); gmD.lcd2.show('tươi: 60 xung/ph');
      ctx.status('<div class="st-op">H/H₀ = 15/60 = 25 % = 2⁻²</div>Xương cổ chỉ còn 1/4 lượng C-14 so với xương tươi cùng khối lượng → đã trôi qua 2 chu kì bán rã.');
      await ctx.sleep(900);
      await ctx.tween(1600, (k) => { chD.push(AGE * k, [100 * remainFrac(AGE * k, DB.T)]); chD.cursor(AGE * k); chD.flush(); });
      chD.mark(0, AGE, 25, `${fix(AGE, 0)} năm`); chD.flush(true);
      if (!ctx.alive) return;
      tag('D', `III.3 · ${fix(AGE, 0)} năm ✓`, true); if (G.D.visible) sound.ok();
      ctx.info('Kiểm chứng III.3', `H/H₀ = 25 % = 2⁻² → t = 2T = 2·5730 = <b>${fix(AGE, 0)} năm</b>.`);
    },
  };
  const NAME = { A: 'Phần II · Po-210 phóng xạ α', B: 'III.1 · năng lượng liên kết riêng C-12', C: 'III.2 · nhiên liệu lò 60 MW', D: 'III.3 · tuổi mẫu xương' };
  const busy = { A: false, B: false, C: false, D: false };
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    feederAudio?.stop(); feederAudio = null;
    const old = G[active], nw = G[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, 1 - t)));
    old.visible = false; old.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    if (ctx.alive) fx.appear({ vol: 0.5 });
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    ctx.status(`<div class="st-op">Trạm ${NAME[k]}</div>Bấm Kiểm chứng. Kết quả của từng trạm được giữ lại khi chuyển trạm.`);
  }
  const FOCUS = { A: Vc(-0.6, YA, 0.05), B: Vc(-0.2, B0 + 0.8, 0.1), C: Vc(0, B0 + 0.5, 0), D: Vc(-0.85, B0 + 0.4, 0.2) };
  const btns = ctx.controls([
    { label: ic('play', 'Kiểm chứng trạm này'), onClick: async () => { if (switching || busy[active]) return; busy[active] = true; const k = active; shot(ctx, FOCUS[k], { zoom: 0.6, hold: 5500 }); try { await RUN[k](); } finally { busy[k] = false; } } },
    { label: 'Phần II', onClick: () => pick('A') }, { label: 'III.1', onClick: () => pick('B') }, { label: 'III.2', onClick: () => pick('C') }, { label: 'III.3', onClick: () => pick('D') },
    { label: ic('erase', 'Làm lại trạm'), onClick: () => { if (!busy[active] && !switching) RESET[active](); } },
  ]);
  const sel = btns.slice(1, 5); sel.forEach((b, i) => { b.dataset.k = 'ABCD'[i]; b.classList.toggle('primary', i === 0); });
  Object.values(RESET).forEach((f) => f());
  void readout; void solid;
  wireShort(ctx.page);
  ctx.status('<div class="st-op">Trạm Phần II · Po-210 phóng xạ α</div>Làm bài ở trang trái trước. Chọn trạm bằng các nút Phần II / III.1 / III.2 / III.3, bấm Kiểm chứng; kết quả mỗi trạm được giữ lại.');
}

export const page714 = {
  title: 'Ôn tập Chương 7',
  caption: ['Hình 7.14. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm Kiểm chứng; kết quả mỗi trạm được giữ lại'],
  html,
  scene,
};
