// Chương 3 — Từ trường · trang 3.11: ôn tập (Phần I trắc nghiệm, Phần II Đúng/Sai, Phần III trả lời ngắn) + 4 trạm kiểm chứng.
// Mỗi lần chỉ hiện MỘT trạm (người dùng chê 4 trạm cùng lúc rối ở chương 1): trạm cũ thu nhỏ rồi trạm mới bật lên; kết quả giữ lại.
// A (Phần II): nam châm chữ U đặt trên cân điện tử, thanh đồng cố định xuyên qua khe → lực từ lên thanh hướng lên, phản lực lên
//   nam châm hướng xuống → số chỉ cân tăng. B (III.1): dây trên mâm xoay giữa hai má cực, θ = 30°. C (III.2): thanh treo lệch góc α.
// D (III.3, mở rộng): vòng electron trong ống e/m. Mọi số đi qua vl-core.js.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { sound } from '../../engine/sound.js';
import { mcq, tf, teacher } from '../../engine/ui.js';
import { fix, magForce, hangAngle, orbitR, E_CHARGE, M_E, G as GRAV } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import {
  P, bench, rbox, disc, solid, flatText, readout, arrow, lcdPlate, standZ,
  shot,
} from './mem-kit.js';

const B0 = 0.07, FORCE = 0xc8553d, LINE = 0x2f5a9a, CUR = 0xd9a441;
const DEA = { m0: 250, B: 0.25, L: 0.04, I: 3 };
const FA = magForce(DEA.B, DEA.I, DEA.L), DMA = (FA / GRAV) * 1000;          // 0,030 N ↔ 3,06 g
const DEB = { B: 0.05, I: 4, L: 0.15, th: 30 };
const FB = magForce(DEB.B, DEB.I, DEB.L, DEB.th);                            // 0,015 N
const DEC = { m: 0.02, L: 0.1, B: 0.4, I: 3 };
const AC = hangAngle({ B: DEC.B, I: DEC.I, L: DEC.L, m: DEC.m });             // 31,5°
const DED = { v: 2e7, B: 4e-3 };
const RD = orbitR(M_E, DED.v, E_CHARGE, DED.B);                              // 2,84·10⁻² m

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Làm bài ở trang này trước, rồi dùng các <b>trạm kiểm chứng</b> bên phải để xem lại hiện tượng và số liệu của từng câu.</p>

<h3>Phần I. Trắc nghiệm nhiều phương án</h3>
${mcq([
  { q: 'Bên ngoài một nam châm thẳng, đường sức từ', options: ['đi ra từ cực Nam, đi vào cực Bắc', 'đi ra từ cực Bắc, đi vào cực Nam', 'là những đường thẳng song song', 'cắt nhau ở hai cực'], answer: 'b', explain: 'Bên ngoài nam châm, đường sức đi ra từ N, vào S; các đường sức không cắt nhau.' },
  { q: 'Quy tắc nắm tay phải dùng để xác định', options: ['chiều lực từ lên dây dẫn', 'chiều đường sức từ của dòng điện', 'độ lớn cảm ứng từ', 'chiều chuyển động của nam châm'], answer: 'b', explain: 'Nắm tay phải → chiều đường sức (dòng điện sinh ra từ trường); bàn tay trái → chiều lực từ.' },
  { q: 'Lực từ tác dụng lên một đoạn dây dẫn mang dòng điện đặt trong từ trường đều bằng 0 khi đoạn dây', options: ['vuông góc với đường sức', 'hợp với đường sức góc 45°', 'song song với đường sức', 'có dòng điện rất lớn'], answer: 'c', explain: 'F = BIL·sinθ, θ = 0° → F = 0.' },
  { q: 'Đơn vị tesla (T) bằng', options: ['1 N/(A·m)', '1 N·A/m', '1 A/(N·m)', '1 N·m/A'], answer: 'a', explain: 'B = F/(IL) → 1 T = 1 N/(A·m).' },
  { q: 'Từ trường đều có thể tạo ra ở', options: ['xung quanh một dòng điện thẳng dài', 'lòng một ống dây dài có dòng điện', 'gần một cực của nam châm thẳng', 'tâm của một nam châm thẳng'], answer: 'b', explain: 'Lòng ống dây dài (và khe hẹp giữa hai cực nam châm chữ U) có đường sức song song, cách đều.' },
  { q: 'Trong động cơ điện một chiều, bộ góp có tác dụng', options: ['tăng cường độ dòng điện', 'đổi chiều dòng điện trong khung dây sau mỗi nửa vòng quay', 'làm tăng từ trường của nam châm', 'giảm ma sát ở trục quay'], answer: 'b', explain: 'Bộ góp đổi chiều dòng điện trong khung mỗi nửa vòng để ngẫu lực luôn quay khung một chiều.' },
])}

<h3>Phần II. Đúng/Sai</h3>
<p>Một nam châm chữ U cùng đế có khối lượng <b>${fix(DEA.m0, 2)} g</b> đặt trên cân điện tử. Một thanh đồng cố định nằm ngang xuyên qua khe nam châm,
đoạn nằm trong từ trường đều dài <b>${fix(DEA.L * 100, 1)} cm</b>, vuông góc với đường sức; B = <b>${fix(DEA.B, 2)} T</b>. Cho dòng điện
<b>${fix(DEA.I, 1)} A</b> chạy qua thanh, lực từ lên thanh hướng thẳng đứng <b>lên trên</b>. Lấy g = 9,8 m/s². (Trạm A)</p>
${tf({
  stem: 'Xét các phát biểu sau:',
  items: [
    { s: 'Lực từ tác dụng lên đoạn thanh có độ lớn 0,030 N.', a: true, why: 'F = BIL = 0,25 · 3,0 · 0,040 = 0,030 N.' },
    { s: 'Thanh tác dụng ngược lại lên nam châm một lực hướng xuống, nên số chỉ của cân tăng.', a: true, why: 'Định luật III Newton: phản lực lên nam châm cùng độ lớn, ngược chiều (hướng xuống).' },
    { s: 'Khi có dòng điện, cân chỉ khoảng 253,06 g.', a: true, why: 'Δm = F/g = 0,030/9,8 ≈ 3,06·10⁻³ kg = 3,06 g → 250,00 + 3,06 = 253,06 g.' },
    { s: 'Đổi chiều dòng điện thì số chỉ của cân vẫn tăng thêm 3,06 g.', a: false, why: 'Lực từ đổi chiều → phản lực lên nam châm hướng lên → cân chỉ 246,94 g (giảm).' },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns([
  { q: `Đoạn dây dài ${fix(DEB.L * 100, 0)} cm mang dòng điện ${fix(DEB.I, 0)} A đặt trong từ trường đều ${fix(DEB.B, 2)} T, hợp với đường sức góc ${DEB.th}°. Lực từ lên đoạn dây bằng bao nhiêu mN? (Trạm B)`,
    a: +(FB * 1000).toFixed(1), tol: 0.01, unit: 'mN', why: `F = BIL·sinθ = 0,05 · 4 · 0,15 · 0,5 = 0,015 N = 15 mN.` },
  { q: `Thanh kim loại khối lượng ${fix(DEC.m * 1000, 0)} g, đoạn trong từ trường dài ${fix(DEC.L * 100, 0)} cm, treo nằm ngang bằng hai dây nhẹ trong từ trường đều ${fix(DEC.B, 2)} T thẳng đứng. Cho dòng ${fix(DEC.I, 0)} A qua thanh. Góc lệch của dây treo khi cân bằng bằng bao nhiêu độ (làm tròn đến hàng phần mười)? g = 9,8 m/s². (Trạm C)`,
    a: +AC.toFixed(1), tol: 0.004, unit: '°', why: `F = 0,4·3·0,1 = 0,12 N; P = 0,02·9,8 = 0,196 N; tanα = 0,612 → α ≈ ${fix(AC, 1)}°.` },
  { q: `(Mở rộng) Electron bay vuông góc vào từ trường đều B = 4,0 mT với tốc độ 2,0·10⁷ m/s. Bán kính quỹ đạo bằng bao nhiêu cm (làm tròn đến hàng phần mười)? (Trạm D)`,
    a: +(RD * 100).toFixed(1), tol: 0.02, unit: 'cm', why: `r = mv/(|q|B) = 9,1·10⁻³¹·2·10⁷ / (1,6·10⁻¹⁹·4·10⁻³) ≈ ${fix(RD * 100, 2)} cm.` },
])}

${teacher(`<p>Trạm A dùng định luật III Newton — dạng "cân dòng điện" ngược lại (nam châm nằm trên cân, thanh cố định), rất hay gặp trong đề thực tế.
Nhắc học sinh: Δm tính bằng gam phải đổi sang kg trước khi nhân g.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group(), D: new THREE.Group() };
  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });
  const tags = {};
  function tag(k, text, done = false) {
    if (tags[k]) G[k].remove(tags[k]);
    const t = flatText(text, { h: 0.15, weight: 800, color: done ? '#2f6a3c' : '#e8e2d2' });
    t.position.set(0, B0 + 0.003, 1.62); G[k].add(t); tags[k] = t;
  }
  const add = (k, o) => { G[k].add(o); return o; };

  /* ----- Trạm A: nam châm chữ U trên cân điện tử, thanh đồng cố định qua khe ----- */
  add('A', (() => { const b = rbox(1.3, 0.16, 1.0, 0.05, 0xd9d4c8); b.position.set(0, B0, 0.1); return b; })());
  const pan = add('A', rbox(1.1, 0.03, 0.85, 0.02, P.steel)); pan.position.set(0, B0 + 0.16, 0.05);
  const lcdA = lcdPlate(0.5, 0.13); lcdA.rotation.x = -0.9; lcdA.position.set(0.25, B0 + 0.15, 0.62); add('A', lcdA);
  const PY = B0 + 0.19;
  const yA = add('A', rbox(0.7, 0.12, 0.72, 0.04, P.yoke)); yA.position.set(0, PY, 0.05);
  const nA = add('A', rbox(0.7, 0.42, 0.2, 0.04, P.npole)); nA.position.set(0, PY + 0.12, 0.31);
  const sA = add('A', rbox(0.7, 0.42, 0.2, 0.04, P.spole)); sA.position.set(0, PY + 0.12, -0.21);
  const tN = flatText('N', { h: 0.16 }); tN.position.set(0, PY + 0.541, 0.31); add('A', tN);
  const tS = flatText('S', { h: 0.16 }); tS.position.set(0, PY + 0.541, -0.21); add('A', tS);
  const RYA = PY + 0.36;
  [-1, 1].forEach((s) => { const st = rbox(0.12, RYA - B0 + 0.04, 0.12, 0.03, P.bakelite); st.position.set(s * 1.05, B0, 0.05); add('A', st); });
  const rodA = disc(0.026, 2.2, P.copper, { bevel: 0.008, seg: 16, crease: 0, y0: -1.1 }); rodA.rotation.z = Math.PI / 2; rodA.position.set(0, RYA, 0.05); add('A', rodA);
  const fRod = arrow(FORCE, { r: 0.022, head: 0.1 }); add('A', fRod);
  const fMag = arrow(FORCE, { r: 0.018, head: 0.09 }); add('A', fMag);
  const iA = arrow(CUR, { r: 0.015, head: 0.08 }); add('A', iA);
  const rA = readout('F = 0', V(-1.35, 1.25, 0.9), V(0, RYA, 0.05), { color: '#c8553d', minChars: 11, h: 0.13 }); add('A', rA.obj);

  /* ----- Trạm B: dây trên mâm xoay giữa hai má cực (B theo phương trước–sau) ----- */
  const yB = add('B', rbox(0.34, 0.36, 2.3, 0.05, P.yoke)); yB.position.set(-1.2, B0, 0.05);
  const nB = add('B', rbox(1.7, 0.36, 0.28, 0.05, P.npole)); nB.position.set(-0.2, B0, 1.06);
  const sB = add('B', rbox(1.7, 0.36, 0.28, 0.05, P.spole)); sB.position.set(-0.2, B0, -0.96);
  const tNB = flatText('N', { h: 0.18 }); tNB.position.set(0.4, B0 + 0.363, 1.06); add('B', tNB);
  const tSB = flatText('S', { h: 0.18 }); tSB.position.set(0.4, B0 + 0.363, -0.96); add('B', tSB);
  const ringB = add('B', disc(0.82, 0.06, P.bakelite, { seg: 56 })); ringB.position.set(-0.2, B0, 0.05);
  const tableB = new THREE.Group(); tableB.position.set(-0.2, 0, 0.05); add('B', tableB);
  const topB = disc(0.66, 0.04, P.wood, { seg: 48 }); topB.position.y = B0 + 0.06; tableB.add(topB);
  [-1, 1].forEach((s) => { const g = rbox(0.09, 0.1, 0.09, 0.02, P.bakelite); g.position.set(s * 0.5, B0 + 0.1, 0); tableB.add(g); });
  const rodB = disc(0.026, 1.26, P.copper, { bevel: 0.01, seg: 16, crease: 0, y0: -0.63 }); rodB.rotation.z = Math.PI / 2; rodB.position.set(0, B0 + 0.22, 0); tableB.add(rodB);
  const bArB = [-0.55, 0, 0.55].map((dx) => { const a = arrow(LINE, { r: 0.012, head: 0.07 }); a.aim(V(-0.2 + dx, B0 + 0.5, 0.85), V(0, 0, -1), 1.6); add('B', a); return a; });
  void bArB;
  const fB = arrow(FORCE, { r: 0.024, head: 0.12 }); add('B', fB);
  const iB = arrow(CUR, { r: 0.016, head: 0.09 }); add('B', iB);
  const rB = readout('F = 0', V(1.25, 1.3, 0.4), V(-0.2, B0 + 0.4, 0.05), { color: '#c8553d', minChars: 11, h: 0.13 }); add('B', rB.obj);

  /* ----- Trạm C: thanh treo trong khe nam châm (B thẳng đứng) ----- */
  const SXC = -0.4, ZCC = 0.15, YGC = B0 + 0.3 + 0.21, LHC = 1.05, YPC = YGC + LHC;
  const sC = add('C', rbox(1.15, 0.3, 0.6, 0.04, P.spole)); sC.position.set(SXC, B0, ZCC);
  const nC = add('C', rbox(1.15, 0.3, 0.6, 0.04, P.npole)); nC.position.set(SXC, B0 + 0.72, ZCC);
  const bkC = add('C', rbox(0.27, 1.02, 0.6, 0.05, P.yoke)); bkC.position.set(SXC - 0.7, B0, ZCC);
  const tNC = flatText('N', { h: 0.18 }); tNC.position.set(SXC + 0.35, B0 + 1.023, ZCC + 0.08); add('C', tNC);
  const stC = standZ({ h: YPC + 0.06 - B0, reach: 1.7 }); stC.position.set(SXC, B0, ZCC - 0.95); add('C', stC);
  const swing = new THREE.Group(); swing.position.set(SXC, YPC, 0); add('C', swing);
  [-1, 1].forEach((s) => { const l = disc(0.007, LHC, P.copper, { seg: 8, crease: 0, edge: false }); l.position.set(0, -LHC, ZCC + s * 0.55); swing.add(l); });
  const rodC = disc(0.026, 1.3, P.copper, { bevel: 0.01, seg: 16, crease: 0, y0: -0.65 }); rodC.rotation.x = Math.PI / 2; rodC.position.set(0, -LHC, ZCC); swing.add(rodC);
  const fC = arrow(FORCE, { r: 0.022, head: 0.11 }); add('C', fC);
  const rC = readout('α = 0,0°', V(SXC + 1.5, 1.6, ZCC + 0.9), V(SXC, YPC - 0.45, ZCC + 0.55), { minChars: 8, h: 0.14 }); add('C', rC.obj);

  /* ----- Trạm D: ống e/m thu nhỏ ----- */
  const CD = V(0, 1.05, 0.15), RBD = 0.62;
  [-1, 1].forEach((s) => {
    const r = solid(new THREE.TorusGeometry(0.82, 0.055, 12, 64), P.copper, { crease: 0 }); r.position.set(CD.x, CD.y, CD.z + s * 0.45); add('D', r);
    const c = rbox(0.42, CD.y - 0.86 - B0, 0.18, 0.03, P.wood); c.position.set(CD.x, B0, CD.z + s * 0.45); add('D', c);
  });
  const sockD = disc(0.18, CD.y - RBD - B0 + 0.04, P.bakelite, { seg: 28 }); sockD.position.set(CD.x, B0, CD.z); add('D', sockD);
  const glassD = solid(new THREE.SphereGeometry(RBD, 40, 28), 0xdfe9ec, { opacity: 0.16, crease: 0, edge: false, shadow: false });
  glassD.position.copy(CD); glassD.material.depthWrite = false; glassD.renderOrder = 5; add('D', glassD);
  const gunD = disc(0.045, 0.18, P.steel, { seg: 16, crease: 0, y0: -0.18 }); gunD.rotation.z = Math.PI / 2; gunD.position.set(CD.x - 0.05, CD.y - 0.45, CD.z); add('D', gunD);
  let beamD = null;
  const beamMat = new THREE.MeshBasicMaterial({ color: 0x7fb8ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const rD = readout('r = ? cm', V(1.2, 1.9, 0.8), V(CD.x, CD.y, CD.z), { color: '#2f5a9a', minChars: 10, h: 0.13 }); add('D', rD.obj);

  /* ----- trạng thái từng trạm ----- */
  let IA = 0, thB = 90, angC = 0, rDvis = 0;
  function drawA() {
    const F = magForce(DEA.B, IA, DEA.L), m = DEA.m0 + (F / GRAV) * 1000;
    lcdA.show(`${m.toFixed(2)} g`);
    const live = IA > 0.01;
    fRod.aim(V(0.08, RYA + 0.04, 0.05), V(0, 1, 0), live ? 0.12 + F * 14 : 0);
    fMag.aim(V(0.42, PY + 0.62, 0.05), V(0, -1, 0), live ? 0.1 + F * 10 : 0);
    iA.aim(V(0.55, RYA + 0.07, 0.05), V(1, 0, 0), live ? 0.3 : 0);
    rA.set(`F = ${fix(F, 3)} N`);
  }
  function drawB() {
    const a = (thB * Math.PI) / 180;
    tableB.rotation.y = a + Math.PI / 2;          // dòng điện trong thanh hợp với B (−z … xem trang 3.5) góc θ
    const F = magForce(DEB.B, DEB.I, DEB.L, thB);
    const Iv = V(Math.sin(a), 0, Math.cos(a));
    iB.aim(V(-0.2, B0 + 0.3, 0.05).addScaledVector(Iv, 0.2), Iv, 0.32);
    fB.aim(V(-0.2, B0 + 0.28, 0.05), V(0, 1, 0), F > 1e-5 ? 0.15 + F * 18 : 0);
    rB.set(`F = ${fix(F * 1000, 1)} mN`);
  }
  function drawC() {
    swing.rotation.z = (angC * Math.PI) / 180;
    const rx = SXC + LHC * Math.sin((angC * Math.PI) / 180), ry = YPC - LHC * Math.cos((angC * Math.PI) / 180);
    const F = angC > 0.05 ? magForce(DEC.B, DEC.I, DEC.L) : 0;
    fC.aim(V(rx + 0.03, ry, ZCC + 0.36), V(1, 0, 0), F ? 0.15 + F * 2 : 0);
    rC.set(`α = ${fix(angC, 1)}°`);
  }
  function drawD() {
    if (beamD) { G.D.remove(beamD); beamD.geometry.dispose(); beamD = null; }
    if (rDvis <= 0.001) { rD.set('r = ? cm'); return; }
    const R = rDvis / 0.1, Gp = V(CD.x - 0.05, CD.y - 0.45, CD.z), O = Gp.clone().add(V(0, R, 0));
    const pts = []; for (let k = 0; k <= 96; k++) { const p = (k / 96) * Math.PI * 2; pts.push(O.clone().add(V(Math.sin(p) * R, -Math.cos(p) * R, 0))); }
    beamD = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.012, 8, true), beamMat);
    beamD.renderOrder = 6; G.D.add(beamD);
    rD.set(`r = ${fix(rDvis * 100, 1)} cm`);
  }
  const RESET = {
    A: () => { IA = 0; drawA(); tag('A', 'Phần II · cân chỉ bao nhiêu khi I = 3,0 A?'); },
    B: () => { thB = 90; drawB(); tag('B', 'III.1 · θ = 30° → F = ? mN'); },
    C: () => { angC = 0; drawC(); tag('C', 'III.2 · góc lệch α = ? °'); },
    D: () => { rDvis = 0; drawD(); tag('D', 'III.3 · bán kính r = ? cm'); },
  };
  const RUN = {
    async A() {
      RESET.A();
      await ctx.tween(2500, (k) => { IA = DEA.I * k; drawA(); });
      if (!ctx.alive) return;
      if (active === 'A' && !switching) sound.ok();
      tag('A', `Phần II · cân chỉ ${fix(DEA.m0 + DMA, 2)} g ✓`, true);
      ctx.info('Kiểm chứng Phần II', `Lực từ lên thanh hướng lên F = <b>${fix(FA, 3)} N</b>; phản lực lên nam châm hướng xuống → cân tăng ${fix(DMA, 2)} g:
        <b>${fix(DEA.m0 + DMA, 2)} g</b>. Đổi chiều dòng điện thì cân giảm còn ${fix(DEA.m0 - DMA, 2)} g → ý d) sai.`);
    },
    async B() {
      RESET.B();
      await ctx.tween(2200, (k) => { thB = 90 - 60 * k; drawB(); });
      if (!ctx.alive) return;
      if (active === 'B' && !switching) sound.ok();
      tag('B', `III.1 · F = ${fix(FB * 1000, 1)} mN ✓`, true);
      ctx.info('Kiểm chứng III.1', `F = BIL·sinθ = 0,05 · 4 · 0,15 · sin30° = <b>${fix(FB, 3)} N = ${fix(FB * 1000, 0)} mN</b>.`);
    },
    async C() {
      RESET.C();
      let v = 0;
      await ctx.tween(3200, (k) => { const dt = 1 / 60; v += (38 * (AC - angC) - 2.8 * v) * dt; angC += v * dt; if (k > 0.98) angC = AC; drawC(); });
      angC = AC; drawC();
      if (!ctx.alive) return;
      if (active === 'C' && !switching) sound.ok();
      tag('C', `III.2 · α = ${fix(AC, 1)}° ✓`, true);
      ctx.info('Kiểm chứng III.2', `F = 0,4·3·0,1 = 0,12 N; P = 0,02·9,8 = 0,196 N; tanα = F/P ≈ 0,612 → <b>α ≈ ${fix(AC, 1)}°</b>.`);
    },
    async D() {
      RESET.D();
      await ctx.tween(1600, (k) => { rDvis = RD * k; drawD(); });
      rDvis = RD; drawD();
      if (!ctx.alive) return;
      if (active === 'D' && !switching) sound.ok();
      tag('D', `III.3 · r = ${fix(RD * 100, 1)} cm ✓`, true);
      ctx.info('Kiểm chứng III.3', `r = mv/(|q|B) = 9,1·10⁻³¹ · 2,0·10⁷ / (1,6·10⁻¹⁹ · 4,0·10⁻³) ≈ <b>${fix(RD * 100, 2)} cm</b>.`);
    },
  };
  const NAME = { A: 'Phần II · nam châm trên cân', B: 'III.1 · lực từ F = BIL·sinθ', C: 'III.2 · thanh treo lệch', D: 'III.3 · vòng electron (mở rộng)' };
  const busy = { A: false, B: false, C: false, D: false };
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    const old = G[active], nw = G[k];
    sfx.vanish({ vol: 0.45 });
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, 1 - t)));
    if (!ctx.alive) return;
    old.visible = false; old.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    sfx.appear({ vol: 0.45 });
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    btns.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    ctx.status(`<div class="st-op">Trạm ${NAME[k]}</div>Bấm Kiểm chứng. Kết quả của từng trạm được giữ lại khi chuyển trạm.`);
  }
  const sel = (k, text) => ({ label: text, onClick: () => pick(k) });
  const btns = ctx.controls([
    { label: ic('play', 'Kiểm chứng trạm này'), onClick: async () => { if (switching || busy[active]) return; busy[active] = true; const k = active; shot(ctx, V(0, 0.8, 0.2), { zoom: 0.55, hold: 5000 }); await RUN[k](); busy[k] = false; } },
    sel('A', 'Phần II'), sel('B', 'III.1'), sel('C', 'III.2'), sel('D', 'III.3'),
    { label: ic('erase', 'Làm lại trạm'), onClick: () => { if (!busy[active] && !switching) RESET[active](); } },
  ]).slice(1, 5);
  btns.forEach((b, i) => { b.dataset.k = 'ABCD'[i]; b.classList.toggle('primary', i === 0); });
  Object.values(RESET).forEach((f) => f());
  wireShort(ctx.page);
  ctx.status('<div class="st-op">Trạm Phần II · nam châm trên cân</div>Làm bài ở trang trái trước. Chọn trạm bằng các nút Phần II / III.1 / III.2 / III.3, bấm Kiểm chứng; kết quả mỗi trạm được giữ lại.');
}

export const page311 = {
  title: 'Ôn tập Chương 3',
  caption: ['Hình 3.11. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm Kiểm chứng; kết quả mỗi trạm được giữ lại'],
  html,
  scene,
};
