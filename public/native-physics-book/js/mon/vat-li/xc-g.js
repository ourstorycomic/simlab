// Chương 5 · trang 5.7: hao phí trong máy biến áp, lõi lá thép mỏng, hiệu suất H = P₂/P₁ (Dạng 6, Dạng 10).
// Trạm A: hai lõi giống hệt nhau, cùng cuộn dây, mắc nối tiếp vào cùng nguồn xoay chiều — lõi KHỐI ĐẶC (trái) và lõi LÁ MỎNG (phải).
//   Dòng Foucault: vòng xoáy lớn trên mặt lõi đặc, chỉ vòng rất nhỏ trong từng lá → lõi đặc nóng lên nhanh (bút đo nhiệt), lõi lá gần như không.
//   Nhiệt độ là số minh hoạ (tăng theo hàm mũ tới 85 °C / 27 °C).
// Trạm B: ổ cắm có oát kế (P₁, I₁) → bộ biến áp nguồn cắt nửa trước → bảng tải (U₂, I₂). Như đề: H = 90 %, P₂ = 99 W → P₁ = 110 W, I₁ = 0,5 A.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, xfP1 } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, decal, routeWire, tipOf, post, readout, glow, flatText, shot, halfLathe } from './mem-kit.js';
import { xfCore, funcGen, penProbe, socketMeter, loadPanel, XC } from './xc-kit.js';

const DE = { H: 0.9, P2: 99, U1: 220 };
const B0 = 0.07, CUR = 0xd9a441, EDDY = 0xc8553d, U2B = 12;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Cục sạc, máy biến áp nguồn đều <b>ấm lên</b> khi dùng: một phần điện năng đã biến thành nhiệt. Máy biến áp thật luôn có hao phí, hiệu suất nhỏ hơn 100 %.</p>

<h3>1. Hao phí trong máy biến áp</h3>
<ul>
  <li><b>Dây quấn toả nhiệt</b> (dòng điện qua điện trở của dây).</li>
  <li><b>Dòng điện Foucault</b> trong lõi thép: từ thông biến thiên tạo ra các dòng điện xoáy chạy vòng trong khối thép, làm lõi nóng lên.</li>
  <li><b>Từ trễ</b> trong lõi.</li>
</ul>
<p>Vì vậy lõi được ghép từ <b>nhiều lá thép kĩ thuật điện mỏng, cách điện với nhau</b>: lớp cách điện chặn đường đi của dòng xoáy, mỗi lá chỉ còn những vòng xoáy rất nhỏ
→ hao phí nhiệt giảm mạnh (trạm A).</p>
${keybox('Hiệu suất máy biến áp', `
<div class="fx"><b>H = P₂/P₁</b></div><span class="fx-note">P₁ = U₁I₁: công suất lấy từ nguồn; P₂ = U₂I₂: công suất đưa ra tải</span>
<p>Hao phí: ΔP = P₁ − P₂. Biết H và P₂ thì <b>P₁ = P₂/H</b>, rồi I₁ = P₁/U₁.</p>`)}

<h3>2. Ví dụ (Dạng 6)</h3>
<p>Máy biến áp có hiệu suất 90 %, cuộn sơ cấp nối 220 V, tải ở thứ cấp tiêu thụ 99 W. Tính cường độ hiệu dụng ở cuộn sơ cấp.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>P₁ = 99/0,9 = <b>110 W</b></div>
<div>I₁ = 110/220 = <b>0,5 A</b>.</div>
<div><i>Hao phí 11 W làm máy ấm lên — trạm B.</i></div>
</div>
<p><b>Thay đổi số vòng:</b> khi quấn thêm (bớt) x vòng, chỉ cuộn bị đổi số vòng mới thay đổi; lập lại tỉ số U₂/U₁ = N₂/N₁ với số vòng mới.</p>
<div class="sol">
<div>N₁ = 1000, N₂ = 100, U₁ = 220 V → U₂ = <b>22 V</b></div>
<div>Quấn thêm 50 vòng vào thứ cấp → U₂ = (220·150)/1000 = <b>33 V</b></div>
</div>

${predict({
  q: 'Thay lõi lá thép mỏng của máy biến áp bằng một khối thép đặc cùng kích thước. Khi máy chạy, lõi sẽ',
  options: ['mát hơn vì thép đặc dẫn từ tốt hơn', 'nóng hơn nhiều vì dòng điện Foucault lớn', 'không đổi', 'không có từ thông'],
  answer: 'b', run: 'loidac',
  explain: 'Trong khối đặc, dòng điện xoáy chạy những vòng lớn với điện trở nhỏ → toả nhiệt mạnh. Lá mỏng cách điện cắt nhỏ các vòng xoáy.',
})}

${tf({
  stem: 'Một máy biến áp có hiệu suất 90 % nối vào điện áp 220 V, cấp cho tải công suất 99 W.',
  items: [
    { s: 'Công suất máy lấy từ nguồn là 110 W.', a: true, why: 'P₁ = P₂/H = 99/0,9 = 110 W.' },
    { s: 'Cường độ dòng điện qua cuộn sơ cấp là 0,45 A.', a: false, why: 'I₁ = P₁/U₁ = 110/220 = 0,5 A. (0,45 A là 99/220 — quên hiệu suất.)' },
    { s: 'Công suất hao phí trong máy là 11 W.', a: true, why: 'ΔP = 110 − 99 = 11 W.' },
    { s: 'Lõi máy biến áp làm bằng khối thép đặc để giảm hao phí.', a: false, why: 'Lõi gồm nhiều lá thép mỏng ghép cách điện để giảm dòng Foucault.' },
  ],
})}

${shortAns([
  { q: 'Máy biến áp có N₁ = 1000 vòng, N₂ = 100 vòng, U₁ = 220 V. Quấn thêm 50 vòng vào cuộn thứ cấp (cùng chiều) thì điện áp ra bằng bao nhiêu vôn? (coi máy lí tưởng)', a: 33, tol: 0.001, unit: 'V',
    why: 'N₂ mới = 150 vòng → U₂ = 220·150/1000 = 33 V.' },
  { q: 'Máy biến áp hiệu suất 95 % lấy từ lưới 220 V một dòng 0,5 A. Công suất đưa ra tải bằng bao nhiêu oát? (làm tròn đến một chữ số thập phân)', a: 104.5, tol: 0.002, unit: 'W',
    why: 'P₁ = 220·0,5 = 110 W → P₂ = 0,95·110 = 104,5 W.' },
])}

${teacher(`<p>Trạm A: hai lõi giống nhau mắc nối tiếp trên cùng một nguồn nên từ thông như nhau; nhiệt độ là số minh hoạ để so sánh định tính.
Vòng đỏ là đường đi của dòng Foucault (vẽ phóng đại trên mặt lõi).</p>
<p>Trạm B: số trên oát kế và bảng tải là số của đề (U₂ = 12 V).</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const SC = { A: 1.35, B: 1.25 }, OZ = { A: 0.85, B: 0.8 };
  const G = { A: new THREE.Group(), B: new THREE.Group() };
  const W2 = (k, x, y, z) => Vc(x * SC[k], y * SC[k] + B0 * (1 - SC[k]), z * SC[k] + OZ[k]);
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.13), Vc(t.x, t.y + 0.06, t.z + 0.13), t];

  /* ===== Trạm A: lõi đặc / lõi lá ===== */
  const A = G.A, addA = (o) => { A.add(o); return o; };
  const cores = [[-0.95, false, 'LÕI THÉP ĐẶC'], [0.95, true, 'LÕI LÁ THÉP MỎNG']].map(([x, lam, name]) => {
    const base = addA(rbox(1.25, 0.08, 0.7, 0.03, P.wood)); base.position.set(x, B0, -0.1);
    const xf = xfCore({ W: 1.0, H: 0.9, t: 0.22, dz: 0.3, laminated: lam }); xf.obj.position.set(x, B0 + 0.08, -0.1); addA(xf.obj);
    const coil = xf.coil(-1, 12, { h: 0.9 - 2 * 0.22 - 0.06 }); xf.obj.add(coil);
    const pA = post(P.wireRed, 0.8), pB = post(P.wireBlack, 0.8); pA.position.set(x + xf.xL - 0.15, B0 + 0.08, 0.13); pB.position.set(x + xf.xL + 0.15, B0 + 0.08, 0.13); addA(pA); addA(pB);
    const lab = addA(decal(name, { h: 0.045, color: '#3a2a1a', weight: 800 })); lab.position.set(x, B0 + 0.04, 0.252);
    // dòng Foucault: vòng xoáy trên mặt trước của trụ phải (không có cuộn dây che)
    const zf = 0.15 + 0.012, loops = [];
    const cx = x + xf.xR, cy = B0 + 0.08 + 0.45;
    if (!lam) {
      [[0.085, 0.3], [0.055, 0.2], [0.03, 0.1]].forEach(([rx, ry]) => {
        const pts = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; pts.push(Vc(cx + rx * Math.cos(a), cy + ry * Math.sin(a), -0.1 + zf)); }
        const cur = new THREE.CatmullRomCurve3(pts, true);
        const ring = new THREE.Mesh(new THREE.TubeGeometry(cur, 60, 0.006, 6, true), new THREE.MeshBasicMaterial({ color: EDDY, transparent: true, opacity: 0 })); ring.raycast = () => {};
        addA(ring);
        const d = currentDots(cur, 8, EDDY); addA(d.obj); loops.push({ ring, d });
      });
    } else {
      for (let k = 0; k < 3; k++) {
        const pts = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push(Vc(cx + 0.008 * Math.cos(a), cy - 0.2 + k * 0.2 + 0.05 * Math.sin(a), -0.1 + zf)); }
        const cur = new THREE.CatmullRomCurve3(pts, true);
        const ring = new THREE.Mesh(new THREE.TubeGeometry(cur, 30, 0.004, 5, true), new THREE.MeshBasicMaterial({ color: EDDY, transparent: true, opacity: 0 })); ring.raycast = () => {};
        addA(ring);
        loops.push({ ring, d: null });
      }
    }
    const heat = glow('#ff6a3a', 1.1); heat.position.set(x, B0 + 0.55, -0.1); addA(heat);
    const th = penProbe({ stem: 0.38 }); th.obj.position.set(x + xf.xR, B0 + 0.08 + 0.9, -0.1); addA(th.obj);
    return { x, lam, xf, pA, pB, loops, heat, th, T: 20 };
  });
  const genA = funcGen({ title: 'NGUỒN XOAY CHIỀU', sub: '50 Hz' }); genA.obj.scale.setScalar(0.9); genA.obj.position.set(0, B0, -0.85); addA(genA.obj);
  const [lA, lB, rA, rB] = [tipOf(cores[0].pA), tipOf(cores[0].pB), tipOf(cores[1].pA), tipOf(cores[1].pB)];
  const gA = tipOf(genA.a), gB = tipOf(genA.b);
  const wA = [
    routeWire([...front(gA), Vc(gA.x, Y0, 0.0), Vc(-0.25, Y0, 0.0), Vc(-0.25, Y0, 0.42), Vc(lB.x, Y0, 0.42), ...up(lB)], P.wireRed),
    routeWire([...up(lA).reverse(), Vc(lA.x, Y0, 0.6), Vc(rB.x, Y0, 0.6), ...up(rB)], P.wireBlack),
    routeWire([...up(rA).reverse(), Vc(rA.x, Y0, 0.42), Vc(0.27, Y0, 0.42), Vc(0.27, Y0, 0.0), Vc(gB.x, Y0, 0.0), ...front(gB).reverse()], P.wireBlack),
  ];
  wA.forEach(addA);
  const dA = wA.map((w) => { const d = currentDots(w.userData.curve, 10, CUR); addA(d.obj); return d; });

  /* ===== Trạm B: hiệu suất ===== */
  const Bg = G.B, addB = (o) => { Bg.add(o); return o; };
  const sm = socketMeter(); sm.obj.position.set(-1.65, B0, -0.75); addB(sm.obj);
  const plug = addB(rbox(0.1, 0.09, 0.08, 0.02, 0x34302d)); plug.position.set(-1.65, B0 + 0.08, -0.54);
  // bộ biến áp nguồn: vỏ cắt nửa trước, thấy lõi + hai cuộn
  const psu = new THREE.Group(); psu.position.set(0, B0, -0.3); addB(psu);
  psu.add(rbox(1.2, 0.06, 0.9, 0.03, 0x3c4046));
  const shellBack = rbox(1.2, 0.8, 0.06, 0.03, 0x5a6068); shellBack.position.set(0, 0.06, -0.42); psu.add(shellBack);
  [-1, 1].forEach((s) => { const w = rbox(0.06, 0.8, 0.9, 0.03, 0x5a6068); w.position.set(s * 0.57, 0.06, 0); psu.add(w); for (let i = 0; i < 6; i++) { const v = rbox(0.004, 0.035, 0.6, 0.002, 0x3c4046, { crease: 0, edge: false }); v.position.set(s * 0.601, 0.2 + i * 0.09, 0); psu.add(v); } });
  const xfB = xfCore({ W: 0.8, H: 0.65, t: 0.17, dz: 0.24 }); xfB.obj.position.set(0, 0.06, -0.1); psu.add(xfB.obj);
  xfB.obj.add(xfB.coil(-1, 14, { h: 0.65 - 0.34 - 0.06 }), xfB.coil(1, 4, { h: 0.65 - 0.34 - 0.06 }));
  const pl = decal('BIẾN ÁP NGUỒN 220 V → 12 V', { h: 0.04, color: '#e3e6ea', weight: 800 }); pl.position.set(0, 0.035, 0.452); psu.add(pl);
  const heatB = glow('#ff7a4a', 1.2); heatB.position.set(0, 0.45, -0.1); psu.add(heatB);
  const waves = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 20), new THREE.MeshBasicMaterial({ color: 0xd9822b, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = Math.PI / 2; m.userData.k = i / 6; addB(m); return m; });
  const pIn = post(P.wireRed, 0.8), pIn2 = post(P.wireBlack, 0.8), pOut = post(P.wireRed, 0.8), pOut2 = post(P.wireBlack, 0.8);
  [[pIn, -0.48], [pIn2, -0.33], [pOut2, 0.33], [pOut, 0.48]].forEach(([p, x]) => { p.position.set(x, B0 + 0.06, 0.07); addB(p); });
  const ld = loadPanel({ title: 'TẢI 12 V' }); ld.obj.position.set(1.65, B0, -0.45); addB(ld.obj);
  const tIn = tipOf(pIn), tIn2 = tipOf(pIn2), tO = tipOf(pOut), tO2 = tipOf(pOut2), tLa = tipOf(ld.a), tLb = tipOf(ld.b);
  // dây cáp nguồn (ổ cắm → biến áp) và dây ra tải
  const cord = routeWire([Vc(-1.68, B0 + 0.08, -0.5), Vc(-1.68, Y0, -0.4), Vc(-1.68, Y0, 0.45), Vc(tIn2.x, Y0, 0.45), ...up(tIn2)], 0x34302d, { r: 0.02 });
  const cord2 = routeWire([...up(tIn).reverse(), Vc(tIn.x, Y0, 0.3), Vc(-1.55, Y0, 0.3), Vc(-1.55, Y0, -0.4), Vc(-1.6, B0 + 0.08, -0.5)], 0x34302d, { r: 0.02 });
  const out1 = routeWire([...up(tO).reverse(), Vc(tO.x, Y0, 0.3), Vc(tLa.x, Y0, 0.3), ...up(tLa)], P.wireRed);
  const out2 = routeWire([...up(tLb).reverse(), Vc(tLb.x, Y0, 0.45), Vc(tO2.x, Y0, 0.45), ...up(tO2)], P.wireBlack);
  [cord, cord2, out1, out2].forEach(addB);
  const dB = [cord, cord2, out1, out2].map((w) => { const d = currentDots(w.userData.curve, 10, CUR); addB(d.obj); return d; });
  const rP2 = readout('P₂ = 99 W', Vc(1.3, 1.45, 0.1), Vc(1.6, B0 + 0.55, -0.4), { minChars: 10, h: 0.12 }); addB(rP2.obj);
  const rLoss = readout('hao phí 11 W', Vc(-0.35, 1.45, 0.1), Vc(0, B0 + 0.6, -0.3), { color: '#c8553d', minChars: 12, h: 0.12, mono: false }); addB(rLoss.obj);

  Object.entries(G).forEach(([k, g], i) => { g.visible = i === 0; g.scale.setScalar(SC[k]); g.position.set(0, B0 * (1 - SC[k]), OZ[k]); ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  let active = 'A', switching = false, runA = false, busy = false, ph = 0;
  let H = DE.H, P2 = DE.P2, onB = true;
  const playLoss = () => sfx.pitchOf((xfP1(P2, H) - P2) / 86, { vol: 0.5 });
  function soundCore() {
    sfx.toggle(runA, { vol: 0.45 });
    if (runA) sfx.buzz({ f: 100, dur: 0.65, vol: 0.45 });
  }
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  function showB() {
    const P1 = xfP1(P2, H), I1 = P1 / DE.U1, I2 = P2 / U2B;
    sm.show(onB ? `${fix(P1, 1)} W · ${fix(I1, 3)} A` : '0 W');
    ld.showU(onB ? fix(U2B, 1) : '0,0'); ld.showI(onB ? fix(I2, 2) : '0,00'); ld.set(onB ? Math.min(1, P2 / 120) : 0);
    rP2.set(`P₂ = ${fix(P2, 0)} W`); rLoss.set(`hao phí ${fix(P1 - P2, 1)} W`);
    heatB.set(onB ? Math.min(1, (P1 - P2) / 25) : 0);
    dB.forEach((d) => d.set(onB));
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt * Math.PI;
    if (active === 'A') {
      cores.forEach((c) => {
        const Tm = c.lam ? 27 : 85, k = runA ? 0.18 : -0.12;
        c.T += runA ? (Tm - c.T) * dt * k : (20 - c.T) * dt * 0.12;
        c.th.show(`${fix(c.T, 1)} °C`);
        c.heat.set(c.lam ? 0 : Math.max(0, (c.T - 30) / 55));
        c.loops.forEach(({ ring, d }) => { ring.material.opacity = runA ? 0.25 + 0.6 * Math.abs(Math.sin(ph)) : 0; if (d) { d.set(runA); d.update(dt, 0.4 * Math.cos(ph)); } });
      });
      dA.forEach((d) => { d.set(runA); d.update(dt, 0.6 * Math.cos(ph)); });
      genA.screen.show(runA ? '50,0 Hz' : 'TẮT');
    } else {
      dB.forEach((d, i) => d.update(dt, (i % 2 ? -1 : 1) * 0.6 * Math.cos(ph)));
      const P1 = xfP1(P2, H), on = onB ? Math.min(1, (P1 - P2) / 20) : 0;
      waves.forEach((m) => { m.userData.k = (m.userData.k + dt * 0.4) % 1; const k = m.userData.k; m.position.set(Math.sin(m.id + k * 5) * 0.25, B0 + 0.95 + k * 0.6, -0.3 + Math.cos(m.id) * 0.2); m.scale.setScalar(1 + k * 2); m.material.opacity = on * 0.6 * (1 - k); });
    }
  });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const groups = { A: [], B: [] };
  const sH = rangeCtl({ label: 'H', min: 70, max: 98, step: 1, value: H * 100, unit: '%', onInput: (v) => { H = v / 100; showB(); hintB(); playLoss(); } });
  const sP = rangeCtl({ label: 'P₂', min: 20, max: 200, step: 1, value: P2, unit: 'W', onInput: (v) => { P2 = v; showB(); hintB(); playLoss(); } });
  function hintB() { const P1 = xfP1(P2, H); status(`P₁ = P₂/H = ${fix(P1, 1)} W · I₁ = ${fix(P1 / DE.U1, 3)} A`, `Tải lấy P₂ = ${fix(P2, 0)} W; hao phí ΔP = P₁ − P₂ = ${fix(P1 - P2, 1)} W biến thành nhiệt làm biến áp ấm lên.`); }
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    sfx.vanish({ vol: 0.45 });
    const old = G[active], nw = G[k], so = SC[active], sn = SC[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    if (ctx.alive) sfx.appear({ vol: 0.45 });
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    selBtns.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; }));
    if (k === 'A') status('Trạm A · lõi thép đặc và lõi lá thép mỏng', 'Bấm "Cho dòng điện chạy": cùng nguồn, cùng từ thông; xem dòng Foucault và nhiệt độ mỗi lõi.');
    else { showB(); hintB(); }
  }
  let runBtn;
  const btns = ctx.controls([
    { label: 'Trạm A · Lõi thép', onClick: () => pick('A') },
    { label: 'Trạm B · Hiệu suất', onClick: () => pick('B') },
    { label: ic('play', 'Cho dòng điện chạy'), onClick: () => { runA = !runA; soundCore(); runBtn.innerHTML = runA ? ic('stop', 'Ngắt điện') : ic('play', 'Cho dòng điện chạy'); if (runA) { shot(ctx, W2('A', 0, 0.6, -0.1), { zoom: 0.6, hold: 4500 }); status('Dòng xoay chiều chạy qua hai cuộn dây', 'Lõi đặc: dòng xoáy chạy vòng lớn (vòng đỏ) → nóng nhanh. Lõi lá: mỗi lá cách điện chỉ có vòng xoáy rất nhỏ → gần như không nóng.'); } } },
    { label: ic('target', 'Như đề: H = 90 %, P₂ = 99 W'), primary: false, onClick: () => go(async () => {
      H = DE.H; P2 = DE.P2; sH.set(90); sP.set(99); onB = true; showB(); hintB();
      shot(ctx, W2('B', -1.4, 0.4, -0.5), { zoom: 0.5, hold: 3500 });
      await ctx.sleep(3600);
      shot(ctx, W2('B', 1.4, 0.5, -0.3), { zoom: 0.55, hold: 3000 });
      ctx.info('Như đề (Dạng 6)', 'P₁ = 99/0,9 = <b>110 W</b>; I₁ = 110/220 = <b>0,5 A</b> (oát kế). Hao phí 110 − 99 = 11 W làm biến áp ấm lên.');
    }) },
    sH, sP,
  ]);
  const selBtns = btns.slice(0, 2); selBtns.forEach((b, i) => { b.dataset.k = 'AB'[i]; b.classList.toggle('primary', i === 0); });
  runBtn = btns[2]; groups.A = [btns[2]]; groups.B = [btns[3], sH, sP];
  groups.B.forEach((b) => { b.style.display = 'none'; });
  ctx.runs.loidac = async () => {
    if (active !== 'A') await pick('A');
    if (!ctx.alive || active !== 'A' || switching) return;
    if (!runA) { runA = true; soundCore(); runBtn.innerHTML = ic('stop', 'Ngắt điện'); }
    shot(ctx, W2('A', 0, 0.6, -0.1), { zoom: 0.6, hold: 7000 });
    await ctx.sleep(6500);
    if (ctx.alive && active === 'A' && !switching) sfx.pitchOf((cores[0].T - cores[1].T) / 65, { vol: 0.55 });
    ctx.info('Kiểm tra', `Sau vài giây: lõi đặc ${fix(cores[0].T, 0)} °C, lõi lá ${fix(cores[1].T, 0)} °C. Lõi đặc <b>nóng hơn nhiều</b> vì dòng Foucault chạy vòng lớn trong khối thép.`);
  };
  void flatText; void disc; void halfLathe; void XC;
  showB();
  wireShort(ctx.page);
  status('Trạm A · lõi thép đặc và lõi lá thép mỏng', 'Hai lõi giống nhau, cùng cuộn dây, mắc nối tiếp vào cùng nguồn. Bấm "Cho dòng điện chạy" rồi so nhiệt độ hai lõi. Trạm B: hiệu suất máy biến áp.');
}

export const page57 = {
  title: 'Hao phí và hiệu suất máy biến áp',
  caption: ['Hình 5.7. Lõi đặc – lõi lá thép và hiệu suất máy biến áp', 'Trạm A: so nhiệt độ hai lõi · Trạm B: Như đề, kéo H và P₂'],
  html,
  scene,
};
