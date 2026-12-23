// Chương 4 — Cảm ứng điện từ · trang 4.12: ôn tập (Phần I trắc nghiệm, Phần II Đúng/Sai, Phần III trả lời ngắn) + 3 trạm kiểm chứng.
// Mỗi lần chỉ hiện MỘT trạm (mẫu tu-k.js): trạm cũ thu nhỏ rồi trạm mới bật lên; kết quả từng trạm giữ lại.
// A (Phần II): cuộn 200 vòng, 50 cm² trong khe nam châm điện, B 0 → 0,4 T trong 0,2 s, R = 5 Ω → e = 2 V, i = 0,4 A.
// B (III.1): khung 1 vòng 80 cm², B = 0,25 T, mặt khung hợp với B góc 30° (α = 60°) → Φ = 1 mWb.
// (Câu III.2 — đồ thị Φ–t — không có trạm kiểm chứng: người dùng bỏ 2026-11-30.)
// D (III.3): khung 100 vòng, 40 cm², B = 0,5 T, quay 180° từ vị trí mặt khung ⊥ B trong 0,1 s → ΔΦ = −0,4 Wb, |e| = 4 V.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { sound } from '../../engine/sound.js';
import { mcq, tf, teacher } from '../../engine/ui.js';
import { fix, flux, cm2, emfB, fluxTurn, emf, graphEmf } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, flatText, readout, arrow, anaMeter, ledPair, stripChart, routeWire, tipOf, shot } from './mem-kit.js';

const B0 = 0.07, LINE = 0x2f5a9a, BC = 0xd9822b, NORM = 0x3f7a4c;
const DEA = { N: 200, S: 50, B: 0.4, dt: 0.2, R: 5 };
const EA = emfB({ N: DEA.N, S: cm2(DEA.S), dB: DEA.B, dt: DEA.dt }), IA = EA / DEA.R;          // 2 V, 0,4 A
const DEB = { S: 80, B: 0.25, beta: 30 };
const PB = flux({ B: DEB.B, S: cm2(DEB.S) }, 90 - DEB.beta);                                   // 1·10⁻³ Wb
const DEC = { phi: 0.06, dt: 0.03 };
const EC = Math.abs(graphEmf([[0, DEC.phi], [DEC.dt, 0]])[0].e);                                // 2 V
const DED = { N: 100, S: 40, B: 0.5, dt: 0.1 };
const CFGD = { N: DED.N, B: DED.B, S: cm2(DED.S) };
const DPD = fluxTurn(CFGD, 0, 180), ED = Math.abs(emf(DPD, DED.dt));                             // −0,4 Wb, 4 V

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Làm bài ở trang này trước, rồi dùng các <b>trạm kiểm chứng</b> bên phải để xem lại hiện tượng và số liệu của từng câu.</p>

<h3>Phần I. Trắc nghiệm nhiều phương án</h3>
${mcq([
  { q: 'Đơn vị của từ thông là', options: ['tesla (T)', 'weber (Wb)', 'henry (H)', 'vôn (V)'], answer: 'b', explain: '1 Wb = 1 T·m².' },
  { q: 'Trong mạch kín xuất hiện dòng điện cảm ứng khi', options: ['mạch đặt trong từ trường mạnh', 'từ thông qua mạch lớn', 'từ thông qua mạch biến thiên', 'mạch đặt song song với đường sức'], answer: 'c', explain: 'Chỉ khi từ thông qua mạch kín biến thiên.' },
  { q: 'Một khung dây phẳng đặt trong từ trường đều. Từ thông qua khung bằng 0 khi', options: ['mặt khung vuông góc với đường sức', 'mặt khung song song với đường sức', 'pháp tuyến song song với đường sức', 'khung quay đều'], answer: 'b', explain: 'Mặt khung ∥ B → pháp tuyến ⊥ B → α = 90° → Φ = 0.' },
  { q: 'Theo định luật Lenz, khi từ thông qua vòng dây đang GIẢM thì từ trường cảm ứng', options: ['ngược chiều từ trường ngoài', 'cùng chiều từ trường ngoài', 'bằng 0', 'vuông góc với từ trường ngoài'], answer: 'b', explain: 'Chống lại sự giảm → bù lại → cùng chiều B ngoài.' },
  { q: 'Trên đồ thị Φ–t, độ lớn suất điện động cảm ứng bằng', options: ['giá trị Φ tại thời điểm đó', 'diện tích dưới đồ thị', 'độ dốc của đồ thị', 'Φ chia cho t'], answer: 'c', explain: '|e| = |ΔΦ/Δt| = độ dốc; đoạn nằm ngang thì e = 0.' },
  { q: 'Lõi máy biến áp được ghép từ nhiều lá thép mỏng cách điện nhằm', options: ['tăng từ thông', 'giảm dòng điện Foucault gây nóng lõi', 'tăng điện trở cuộn dây', 'làm lõi nhẹ hơn'], answer: 'b', explain: 'Lá mỏng cách điện chặn đường đi của dòng xoáy → giảm hao phí nhiệt.' },
])}

<h3>Phần II. Đúng/Sai</h3>
<p>Một cuộn dây <b>${DEA.N} vòng</b>, mỗi vòng diện tích <b>${DEA.S} cm²</b>, nối với ampe kế thành mạch kín có điện trở toàn mạch <b>${DEA.R} Ω</b>.
Cuộn dây đặt trong từ trường đều có đường sức vuông góc với mặt cuộn dây. Cảm ứng từ tăng đều từ <b>0 đến ${fix(DEA.B, 1)} T trong ${fix(DEA.dt, 1)} s</b>, sau đó giữ không đổi. (Trạm A)</p>
${tf({
  stem: 'Xét các phát biểu sau:',
  items: [
    { s: 'Trong lúc B tăng, suất điện động cảm ứng có độ lớn 2 V.', a: true, why: `|e| = NSΔB/Δt = 200 · 50·10⁻⁴ · 0,4 / 0,2 = ${fix(EA, 0)} V.` },
    { s: 'Cường độ dòng điện cảm ứng trong lúc B tăng là 0,4 A.', a: true, why: `i = e/R = 2/5 = ${fix(IA, 1)} A.` },
    { s: 'Khi B đã đạt 0,4 T và giữ không đổi, ampe kế vẫn chỉ 0,4 A.', a: false, why: 'B không đổi → từ thông không đổi → không có dòng cảm ứng → ampe kế chỉ 0.' },
    { s: 'Trong lúc B tăng, từ trường của dòng điện cảm ứng ngược chiều với từ trường ngoài.', a: true, why: 'Từ thông tăng → B cảm ứng ngược chiều B ngoài (định luật Lenz).' },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns([
  { q: `Khung dây một vòng diện tích ${DEB.S} cm² đặt trong từ trường đều ${fix(DEB.B, 2)} T; mặt khung hợp với đường sức góc ${DEB.beta}°. Từ thông qua khung bằng bao nhiêu mWb? (Trạm B)`,
    a: +(PB * 1000).toFixed(3), tol: 0.01, unit: 'mWb', why: `α = 90° − 30° = 60° → Φ = 0,25 · 80·10⁻⁴ · cos60° = ${fix(PB * 1000, 1)}·10⁻³ Wb = 1 mWb.` },
  { q: `Từ thông qua một mạch kín giảm đều từ ${fix(DEC.phi, 2)} Wb về 0 trong ${fix(DEC.dt, 2)} s. Độ lớn suất điện động cảm ứng bằng bao nhiêu vôn? (Trạm C)`,
    a: +EC.toFixed(3), tol: 0.01, unit: 'V', why: `|e| = 0,06 / 0,03 = ${fix(EC, 0)} V.` },
  { q: `Khung ${DED.N} vòng, mỗi vòng ${DED.S} cm², trong từ trường đều ${fix(DED.B, 1)} T. Trong ${fix(DED.dt, 1)} s khung quay 180° kể từ vị trí mặt khung vuông góc với đường sức. Độ lớn suất điện động cảm ứng trung bình bằng bao nhiêu vôn? (Trạm D)`,
    a: +ED.toFixed(3), tol: 0.01, unit: 'V', why: `Φ₁ = NBS = 0,2 Wb; Φ₂ = −0,2 Wb → ΔΦ = −0,4 Wb (không phải 0) → |e| = 0,4/0,1 = ${fix(ED, 0)} V.` },
])}

${teacher(`<p>Câu III.3 là bẫy quay 180°: học sinh hay lấy ΔΦ = 0 hoặc ΔΦ = NBS. Trạm D cho thấy Φ đi từ +0,2 Wb qua 0 về −0,2 Wb.
Câu III.1 là bẫy góc: đề cho góc giữa MẶT khung và đường sức.</p>`)}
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
    const t = flatText(text, { h: 0.17, weight: 800, color: done ? '#2f6a3c' : '#3a2f24' });   // in trên GIẤY trước bàn (trên nền xám chữ bị tối)
    t.position.set(0, 0.003, 2.3); G[k].add(t); tags[k] = t;
  }
  const add = (k, o) => { G[k].add(o); return o; };
  const Y0 = B0 + 0.017;
  const square = (side, r, hex = P.copper) => {
    const p = new THREE.CurvePath(), a = side / 2, pts = [V(-a, -a, 0), V(a, -a, 0), V(a, a, 0), V(-a, a, 0), V(-a, -a, 0)];
    for (let i = 0; i < 4; i++) p.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    return solid(new THREE.TubeGeometry(p, 64, r, 8, true), hex, { crease: 0 });
  };

  /* ----- Trạm A: cuộn dẹt trong khe nam châm điện + ampe kế ----- */
  const XA = -0.7, YGA = B0 + 0.43, ZA = 0.15;
  add('A', (() => { const o = rbox(0.6, 0.86, 0.26, 0.04, P.yoke); o.position.set(XA, B0, -0.5); return o; })());
  add('A', (() => { const o = rbox(0.6, 0.22, 1.0, 0.04, P.yoke); o.position.set(XA, B0, -0.08); return o; })());
  add('A', (() => { const o = rbox(0.6, 0.22, 1.0, 0.04, P.yoke); o.position.set(XA, B0 + 0.64, -0.08); return o; })());
  add('A', (() => { const o = rbox(0.62, 0.08, 0.6, 0.025, P.spole); o.position.set(XA, B0 + 0.22, ZA); return o; })());
  add('A', (() => { const o = rbox(0.62, 0.08, 0.6, 0.025, P.npole); o.position.set(XA, B0 + 0.56, ZA); return o; })());
  add('A', (() => { const o = rbox(0.74, 0.5, 0.4, 0.07, P.copper); o.position.set(XA, B0 + 0.18, -0.5); return o; })());
  const coilA = new THREE.Group(); coilA.position.set(XA, YGA, ZA); G.A.add(coilA);
  [-0.016, 0, 0.016].forEach((h) => { const s = square(0.5, 0.013); s.rotation.x = Math.PI / 2; s.position.y = h; coilA.add(s); });
  const stickA = solid(new THREE.CylinderGeometry(0.018, 0.018, 0.75, 10).rotateZ(Math.PI / 2), P.acrylic, { crease: 0 }); stickA.position.set(XA + 0.27 + 0.375, YGA, ZA); add('A', stickA);
  const standA = disc(0.026, YGA - B0, P.steel, { seg: 12, crease: 0 }); standA.position.set(XA + 1.02, B0, ZA); add('A', standA);
  const amA = anaMeter({ min: -0.6, max: 0.6, major: 0.2, minor: 0.02, sym: 'A', note: 'AMPE KẾ · số 0 ở giữa' }); amA.obj.position.set(1.15, B0, 0.55);
  const tP = tipOf(amA.plus), tM = tipOf(amA.minus); add('A', amA.obj);
  const XS = XA + 1.02;
  add('A', routeWire([V(XA + 0.27, YGA + 0.025, ZA + 0.02), V(XS - 0.04, YGA + 0.025, ZA + 0.02), V(XS - 0.04, Y0 + 0.04, ZA + 0.02), V(XS + 0.04, Y0, ZA + 0.06), V(XS + 0.04, Y0, 1.0), V(tM.x, Y0, 1.0), V(tM.x, Y0, tM.z + 0.2), V(tM.x, tM.y, tM.z + 0.09), tM], P.wireBlack, { r: 0.012 }));
  add('A', routeWire([V(XA + 0.27, YGA + 0.025, ZA - 0.02), V(XS - 0.04, YGA + 0.025, ZA - 0.02), V(XS - 0.04, Y0 + 0.04, ZA - 0.02), V(XS - 0.06, Y0, ZA + 0.06), V(XS - 0.06, Y0, 1.12), V(tP.x, Y0, 1.12), V(tP.x, Y0, tP.z + 0.2), V(tP.x, tP.y, tP.z + 0.09), tP], P.wireRed, { r: 0.012 }));
  const bArA = [-0.2, 0, 0.2].map((dx) => { const a = arrow(LINE, { r: 0.012, head: 0.06 }); add('A', a); return { a, dx }; });
  const bcA = arrow(BC, { r: 0.015, head: 0.07 }); add('A', bcA);
  const rA = readout('B = 0,00 T · i = 0,00 A', V(-0.6, 1.5, 1.0), V(XA, YGA, ZA + 0.25), { minChars: 0, mono: true, h: 0.13 }); add('A', rA.obj);

  /* ----- Trạm B: khung trên mâm xoay giữa hai má cực (B nằm ngang theo +x) ----- */
  const XBc = -0.35, YB = 0.9, ZB = 0.1;
  [[-1.75, P.npole], [1.05, P.spole]].forEach(([x, c]) => { const p = rbox(0.34, 1.4, 1.3, 0.05, c); p.position.set(x, B0, ZB); add('B', p); });
  for (let ky = 0; ky < 4; ky++) for (let kz = 0; kz < 3; kz++) { const a = arrow(LINE, { r: 0.008, head: 0.06 }); a.aim(V(-1.57, 0.5 + ky * 0.27, ZB - 0.4 + kz * 0.4), V(1, 0, 0), 2.43); add('B', a); }
  const baseB = disc(0.5, 0.06, P.bakelite, { seg: 48 }); baseB.position.set(XBc, B0, ZB); add('B', baseB);
  const turnB = new THREE.Group(); turnB.position.set(XBc, 0, ZB); add('B', turnB);
  const colB = disc(0.025, YB - 0.45 - B0, P.steel, { seg: 12, crease: 0 }); colB.position.y = B0 + 0.06; turnB.add(colB);
  const frB = new THREE.Group(); frB.position.y = YB; turnB.add(frB);
  const sqB = square(Math.sqrt(DEB.S) * 0.1, 0.02); sqB.rotation.y = Math.PI / 2; frB.add(sqB);
  const nB = arrow(NORM, { r: 0.018, head: 0.09 }); nB.aim(V(0, 0, 0), V(1, 0, 0), 0.55); frB.add(nB);
  const ptrB = rbox(0.45, 0.012, 0.03, 0.006, P.npole, { crease: 0 }); ptrB.position.set(0.25, B0 + 0.07, 0); turnB.add(ptrB);
  const rB = readout('Φ = ? mWb', V(1.3, 1.85, 0.95), V(XBc, YB, ZB), { minChars: 11, h: 0.14 }); add('B', rB.obj);

  /* ----- Trạm D: khung 100 vòng quay giữa cặp cuộn Helmholtz (B theo +z) ----- */
  const XD = -0.4, YD = 1.0, ZD = 0.1;
  [-0.46, 0.46].forEach((dz) => {
    const r = solid(new THREE.TorusGeometry(0.82, 0.06, 12, 64), P.copper, { crease: 0 }); r.position.set(XD, YD, ZD + dz); add('D', r);
    const f = rbox(0.6, 0.08, 0.2, 0.03, P.wood); f.position.set(XD, B0, ZD + dz); add('D', f);
    const l = rbox(0.12, YD - 0.82 - B0 - 0.02, 0.1, 0.03, P.wood); l.position.set(XD, B0 + 0.08, ZD + dz); add('D', l);
  });
  // đường sức B (hướng +z, về phía người xem), nằm ngoài vùng khung quay
  [[-0.58, 0.42], [0.58, 0.42], [-0.58, -0.42], [0.58, -0.42]].forEach(([dx, dy]) => { const a = arrow(LINE, { r: 0.009, head: 0.06 }); a.aim(V(XD + dx, YD + dy, ZD - 0.4), V(0, 0, 1), 0.8); add('D', a); });
  const baseD = disc(0.34, 0.06, P.bakelite, { seg: 40 }); baseD.position.set(XD, B0, ZD); add('D', baseD);
  const turnD = new THREE.Group(); turnD.position.set(XD, 0, ZD); add('D', turnD);
  const colD = disc(0.024, YD - 0.32 - B0, P.steel, { seg: 12, crease: 0 }); colD.position.y = B0 + 0.06; turnD.add(colD);
  const frD = new THREE.Group(); frD.position.y = YD; turnD.add(frD);
  frD.add(square(0.63, 0.032));
  const nD = arrow(NORM, { r: 0.018, head: 0.09 }); nD.aim(V(0, 0, 0), V(0, 0, 1), 0.45); frD.add(nD);
  const rD = readout('Φ = 0,200 Wb', V(1.3, 1.8, 0.7), V(XD + 0.3, YD, ZD), { minChars: 12, h: 0.14 }); add('D', rD.obj);
  const rDe = readout('|e_tb| = ? V', V(1.4, 1.35, 1.2), V(XD + 0.3, YD - 0.3, ZD), { color: '#a0602a', minChars: 11, h: 0.13 }); add('D', rDe.obj);

  /* ----- trạng thái từng trạm ----- */
  let BA = 0, eA = 0, aB = 0, aD = 0;
  function drawA() {
    const i = eA / DEA.R;
    amA.set(i, true);
    rA.set(`B = ${fix(BA, 2)} T · i = ${fix(i, 2)} A`);
    bArA.forEach(({ a, dx }) => a.aim(V(XA + dx, B0 + 0.545, ZA + 0.31), V(0, -1, 0), BA > 0.01 ? 0.1 + 0.15 * (BA / 0.4) : 0));
    bcA.aim(V(XA, YGA + 0.04, ZA), V(0, 1, 0), eA > 0.01 ? 0.12 : 0);
  }
  function drawB() { turnB.rotation.y = (aB * Math.PI) / 180; const ph = flux({ B: DEB.B, S: cm2(DEB.S) }, aB); rB.set(aB ? `Φ = ${fix(ph * 1000, 2)} mWb` : 'Φ = ? mWb'); }
  function drawD() { turnD.rotation.y = (aD * Math.PI) / 180; rD.set(`Φ = ${fix(flux(CFGD, aD), 3)} Wb`); }
  const RESET = {
    A: () => { BA = 0; eA = 0; drawA(); tag('A', 'Phần II · e = ? V, i = ? A'); },
    B: () => { aB = 0; drawB(); tag('B', 'III.1 · Φ = ? mWb'); },
    D: () => { aD = 0; drawD(); rDe.set('|e_tb| = ? V'); tag('D', 'III.3 · |e_tb| = ? V'); },
  };
  ctx.onFrame((dt) => { amA.update(Math.min(dt, 0.05)); });
  const RUN = {
    async A() {
      RESET.A();
      await ctx.tween(2600, (k) => { BA = DEA.B * k; eA = EA; drawA(); });
      BA = DEA.B; eA = EA; drawA(); await ctx.sleep(900);
      eA = 0; drawA();
      if (!ctx.alive) return;
      if (active === 'A' && !switching) sound.ok();
      tag('A', `Phần II · e = ${fix(EA, 0)} V, i = ${fix(IA, 1)} A ✓`, true);
      ctx.info('Kiểm chứng Phần II', `Trong lúc B tăng: |e| = 200 · 50·10⁻⁴ · 0,4/0,2 = <b>${fix(EA, 0)} V</b>, i = <b>${fix(IA, 1)} A</b>, B cảm ứng (cam) hướng lên — ngược B ngoài.
        B giữ 0,4 T → ampe kế về <b>0</b> → ý c) sai.`);
    },
    async B() {
      RESET.B();
      await ctx.tween(2000, (k) => { aB = Math.round(60 * k); drawB(); });
      aB = 60; drawB();
      if (!ctx.alive) return;
      if (active === 'B' && !switching) sound.ok();
      tag('B', `III.1 · Φ = ${fix(PB * 1000, 0)} mWb ✓`, true);
      ctx.info('Kiểm chứng III.1', `Mặt khung hợp với B góc 30° → pháp tuyến hợp với B góc <b>α = 60°</b> (kim đỏ). Φ = 0,25 · 80·10⁻⁴ · cos60° = <b>1·10⁻³ Wb = 1 mWb</b>.`);
    },
    async D() {
      RESET.D();
      await ctx.tween(2600, (k) => { aD = 180 * k; drawD(); });
      aD = 180; drawD();
      rDe.set(`|e_tb| = ${fix(ED, 0)} V`);
      if (!ctx.alive) return;
      if (active === 'D' && !switching) sound.ok();
      tag('D', `III.3 · |e_tb| = ${fix(ED, 0)} V ✓`, true);
      ctx.info('Kiểm chứng III.3', `Φ₁ = +0,2 Wb, Φ₂ = −0,2 Wb → ΔΦ = <b>${fix(DPD, 1)} Wb</b> → |e| = 0,4/0,1 = <b>${fix(ED, 0)} V</b>.`);
    },
  };
  const NAME = { A: 'Phần II · cuộn dây trong từ trường tăng', B: 'III.1 · từ thông qua khung nghiêng', D: 'III.3 · khung quay 180°' };
  const busy = { A: false, B: false, D: false };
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
    sel('A', 'Phần II'), sel('B', 'III.1'), sel('D', 'III.3'),
    { label: ic('erase', 'Làm lại trạm'), onClick: () => { if (!busy[active] && !switching) RESET[active](); } },
  ]).slice(1, 4);
  btns.forEach((b, i) => { b.dataset.k = 'ABD'[i]; b.classList.toggle('primary', i === 0); });
  Object.values(RESET).forEach((f) => f());
  wireShort(ctx.page);
  ctx.status('<div class="st-op">Trạm Phần II · cuộn dây trong từ trường tăng</div>Làm bài ở trang trái trước. Chọn trạm bằng các nút Phần II / III.1 / III.3, bấm Kiểm chứng; kết quả mỗi trạm được giữ lại.');
}

export const page412 = {
  title: 'Ôn tập Chương 4',
  caption: ['Hình 4.12. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm Kiểm chứng; kết quả mỗi trạm được giữ lại'],
  html,
  scene,
};
