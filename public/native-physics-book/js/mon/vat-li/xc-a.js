// Chương 5 — Dòng điện xoay chiều · trang 5.1: dòng điện xoay chiều, biểu thức u = U₀cos(ωt + φ), đọc đồ thị (Dạng 1).
// Mạch nối tiếp: nguồn xoay chiều điều chỉnh (U₀, f) → ampe kế số 0 ở giữa → bóng đèn 220 V → cặp LED chỉ chiều → về nguồn.
// Quy ước chiều: i > 0 khi dòng đi ra từ cọc ĐỎ của nguồn, chạy theo thứ tự trên (mọi dây vẽ theo chiều đó → chấm dòng điện dùng tốc độ +i).
// Dao động kí nối với nguồn bằng cáp đồng trục (BNC) ở phía sau, hiện 2 chu kì: ô ngang = T/5.
// Như đề (Dạng 1): u = 220√2·cos(100πt) V → U₀ ≈ 311 V, U = 220 V, f = 50 Hz, T = 0,02 s, u(0,005 s) = 0.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, rms, omegaOf, periodOf, acAt, peak } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rodX, readout, routeWire, tipOf, anaMeter, lampHolder, ledPair, shot } from './mem-kit.js';
import { funcGen, scope } from './xc-kit.js';

const DE = { U: 220, f: 50, t: 0.005 };
const U0DE = peak(DE.U);                 // 311,1 V
const B0 = 0.07, CUR = 0xd9a441, RL = 484;   // bóng 220 V – 100 W: R = 484 Ω
const PHI = [-6, -4, -3, -2, 0, 2, 3, 4, 6];  // φ = π/k (k = 0 → 0), chọn bằng thanh trượt
const phiOf = (i) => (PHI[i] ? Math.PI / PHI[i] : 0);
const phiTxt = (i) => (PHI[i] ? `${PHI[i] < 0 ? '−' : ''}π/${Math.abs(PHI[i])}` : '0');
const nice = (x) => { const e = 10 ** Math.floor(Math.log10(x)); for (const m of [1, 2, 5, 10]) if (m * e >= x) return m * e; return 10 * e; };

/* ---------- Hình 5.1a: đồ thị u–t như trong đề ---------- */
function drawFig(cv, { U0, f, phi, t }) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const T = periodOf(f), x0 = 60, x1 = 530, yc = 125, A = 82;
  const X = (tt) => x0 + ((x1 - x0) * tt) / (2 * T), Y = (u) => yc - (A * u) / U0;
  g.strokeStyle = '#ddd4c2'; g.lineWidth = 1;
  for (let k = 1; k <= 8; k++) { g.beginPath(); g.moveTo(X((k * T) / 4), 30); g.lineTo(X((k * T) / 4), 220); g.stroke(); }
  arrow2d(g, x0, 222, x0, 22, INK2D, 1.6); arrow2d(g, x0, yc, x1 + 22, yc, INK2D, 1.6);
  g.fillStyle = INK2D; g.font = 'italic 700 15px "Be Vietnam Pro"'; g.fillText('u (V)', x0 + 6, 26); g.fillText('t (s)', x1 + 4, yc + 20);
  g.setLineDash([5, 4]); g.strokeStyle = '#9a9283';
  [U0, -U0].forEach((u) => { g.beginPath(); g.moveTo(x0, Y(u)); g.lineTo(x1, Y(u)); g.stroke(); });
  g.setLineDash([]);
  g.font = '600 13px "JetBrains Mono"'; g.textAlign = 'right';
  g.fillText(fix(U0, 0), x0 - 6, Y(U0) + 4); g.fillText('−' + fix(U0, 0), x0 - 6, Y(-U0) + 4); g.fillText('0', x0 - 6, yc + 4);
  g.textAlign = 'center';
  [1, 2].forEach((k) => g.fillText(fix(k * T, 3), X(k * T), yc + 18));
  g.strokeStyle = '#2f5a9a'; g.lineWidth = 3; g.beginPath();
  for (let i = 0; i <= 300; i++) { const tt = (2 * T * i) / 300; const y = Y(acAt(U0, omegaOf(f), tt, phi)); i ? g.lineTo(X(tt), y) : g.moveTo(X(tt), y); }
  g.stroke();
  // khoảng cách hai đỉnh liên tiếp = T
  const tp = (((-phi / omegaOf(f)) % T) + T) % T;
  arrow2d(g, X(tp) + 4, 34, X(tp + T) - 2, 34, '#c8553d', 1.6); arrow2d(g, X(tp + T) - 4, 34, X(tp) + 2, 34, '#c8553d', 1.6);
  g.fillStyle = '#c8553d'; g.font = 'italic 800 15px "Be Vietnam Pro"'; g.fillText('T', X(tp + T / 2), 28);
  if (t != null && t <= 2 * T) {
    const u = acAt(U0, omegaOf(f), t, phi);
    g.strokeStyle = '#d9a441'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(t), yc); g.lineTo(X(t), Y(u)); g.stroke();
    g.fillStyle = '#d9a441'; g.beginPath(); g.arc(X(t), Y(u), 5, 0, 7); g.fill();
    g.fillStyle = INK2D; g.font = '700 13px "JetBrains Mono"'; g.textAlign = 'left';
    g.fillText(`t = ${fix(t, 4)} s → u = ${fix(Math.abs(u) < 0.05 ? 0 : u, 0)} V`, Math.min(X(t) + 8, 380), 238);
  }
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Điện trong ổ cắm nhà em không chạy một chiều như dòng điện của pin. Chiều của nó <b>đổi liên tục</b>, mỗi giây đổi chiều 100 lần, còn độ lớn
lên xuống đều đặn theo hình sin. Đó là <b>dòng điện xoay chiều</b>.</p>

<h3>1. Dòng điện xoay chiều là gì?</h3>
<p><b>Dòng điện xoay chiều</b> là dòng điện có cường độ biến thiên <b>tuần hoàn theo thời gian</b> theo quy luật của hàm <b>sin hoặc cosin</b>.
Vì giá trị đổi dấu nên <b>chiều dòng điện đổi liên tục</b>. Trên mô hình, hai đèn LED thay nhau sáng (đỏ = một chiều, xanh = chiều ngược lại) và kim ampe kế lắc qua hai phía số 0.</p>
${keybox('Biểu thức (giá trị tức thời)', `
<div class="fx"><b>i = I₀cos(ωt + φᵢ)</b><b>u = U₀cos(ωt + φᵤ)</b></div>
<div class="fx"><b>ω = 2πf = 2π/T</b></div>
<ul>
  <li>i, u: giá trị <b>tức thời</b> (A, V); I₀, U₀: giá trị <b>cực đại</b> (biên độ).</li>
  <li>ω: tần số góc (rad/s); f: tần số (Hz); T: chu kì (s); φ: pha ban đầu (rad).</li>
</ul>`)}
<p><b>Lưới điện Việt Nam: 220 V – 50 Hz.</b> 220 V là giá trị <b>hiệu dụng</b> (trang 5.4); trong một chu kì dòng điện đổi chiều 2 lần nên mỗi giây đổi chiều <b>2f = 100 lần</b>.</p>

<h3>2. Đọc biểu thức và đồ thị (Dạng 1)</h3>
<p><b>Từ biểu thức</b>: đọc U₀ (số đứng trước cos) và ω (hệ số của t), rồi tính</p>
<div class="fx"><span>f = ω/(2π)</span><span>T = 1/f</span><span>U = U₀/√2</span></div>
<p>Thay t vào biểu thức để tính u tức thời.</p>
<p><b>Từ đồ thị</b>: biên độ = U₀; khoảng cách giữa <b>hai đỉnh liên tiếp</b> = T.</p>
<p><b>Ví dụ.</b> u = 220√2·cos(100πt) V. Tìm điện áp cực đại, hiệu dụng, tần số, chu kì và u tại t = 0,005 s.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>U₀ = 220√2 ≈ <b>311 V</b></div>
<div>U = U₀/√2 = <b>220 V</b></div>
<div>ω = 100π rad/s → f = <b>50 Hz</b></div>
<div>T = <b>0,02 s</b></div>
<div>u(0,005) = 311·cos(100π · 0,005) = 311·cos(π/2) = <b>0 V</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="xc-a-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 5.1a.</b> Đồ thị u–t như trong đề — vẽ lại theo U₀, f, φ đang đặt trên mô hình; chấm vàng là thời điểm vừa xét.</figcaption>
</figure>
<p><b>Bẫy hay gặp:</b> nhầm ω với f (ω = 100π rad/s ứng với f = 50 Hz, không phải 100 Hz); lấy số trước cos làm giá trị hiệu dụng (đó là cực đại).</p>

${predict({
  q: 'Điện áp lưới u = 220√2·cos(100πt) V. Trong mỗi giây, dòng điện qua bóng đèn đổi chiều bao nhiêu lần?',
  options: ['50 lần', '100 lần', '220 lần', '314 lần'],
  answer: 'b', run: 'doichieu',
  explain: 'f = 100π/2π = 50 Hz; mỗi chu kì u qua số 0 và đổi dấu 2 lần → 2 · 50 = 100 lần mỗi giây.',
})}

${tf({
  stem: 'Cho điện áp xoay chiều u = 200cos(100πt + π/3) V.',
  items: [
    { s: 'Điện áp cực đại là 200 V.', a: true, why: 'Số đứng trước cos là U₀ = 200 V.' },
    { s: 'Tần số của điện áp là 100 Hz.', a: false, why: 'ω = 100π rad/s → f = ω/2π = 50 Hz. 100π là tần số góc.' },
    { s: 'Chu kì của điện áp là 0,02 s.', a: true, why: 'T = 1/f = 1/50 = 0,02 s.' },
    { s: 'Tại t = 0, điện áp tức thời bằng 100 V.', a: true, why: 'u(0) = 200·cos(π/3) = 200 · 0,5 = 100 V.' },
  ],
})}

${shortAns([
  { q: 'Điện áp u = 200cos(100πt) V. Giá trị tức thời của u tại t = 1/300 s bằng bao nhiêu vôn?', a: 100, tol: 0.01, unit: 'V',
    why: 'u = 200·cos(100π/300) = 200·cos(π/3) = 100 V.' },
  { q: 'Dòng điện i = 4cos(120πt) A. Tần số của dòng điện bằng bao nhiêu héc?', a: 60, tol: 0.001, unit: 'Hz',
    why: 'f = ω/2π = 120π/2π = 60 Hz.' },
])}

${teacher(`<p>Nguồn trên mô hình là nguồn xoay chiều điều chỉnh được cả biên độ lẫn tần số (lí tưởng hoá) để học sinh thấy cùng lúc đồ thị và hiện tượng.
Ở 50 Hz mắt không theo kịp: hai LED trông như cùng sáng, kim ampe kế một chiều đứng ở 0 — bấm "Phát chậm" để xem từng nửa chu kì.</p>
<p>Dao động kí hiện đúng 2 chu kì (5 ô ngang = T). Dữ kiện "Như đề" là ví dụ Dạng 1 của tài liệu.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  // cả bộ dựng trong rig (toạ độ cục bộ) rồi phóng to S lần — mô hình chiếm trọn bàn
  const S = 1.3, OZ = 0.1, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * S, y * S + B0 * (1 - S), z * S + OZ);   // toạ độ cục bộ rig → toạ độ trang (cho shot)

  const gen = funcGen({ title: 'NGUỒN XOAY CHIỀU', sub: 'chỉnh được U₀ và tần số f' }); gen.obj.position.set(-1.35, B0, -0.5); rig.add(gen.obj);
  const sc = scope(); sc.obj.position.set(1.3, B0, -0.5); rig.add(sc.obj);
  const am = anaMeter({ min: -1, max: 1, major: 0.5, minor: 0.05, sym: 'A', note: 'AMPE KẾ · số 0 ở giữa' }); am.obj.position.set(-0.45, B0, 0.5); rig.add(am.obj);
  const lamp = lampHolder(); lamp.obj.position.set(0.5, B0, 0.9); lamp.obj.scale.setScalar(1.25); rig.add(lamp.obj);
  const leds = ledPair(); leds.obj.position.set(1.32, B0, 0.9); leds.obj.scale.setScalar(1.25); rig.add(leds.obj);
  const tGA = tipOf(gen.a), tGB = tipOf(gen.b), tAM = tipOf(am.minus), tAP = tipOf(am.plus), tLA = tipOf(lamp.a), tLB = tipOf(lamp.b), tDA = tipOf(leds.a), tDB = tipOf(leds.b);

  // cáp đồng trục BNC: nguồn → dao động kí, nằm sát mặt bàn giữa hai máy
  const yB = B0 + 0.33, bncG = Vc(-0.79 + 0.035, yB, -0.5), bncS = Vc(0.675 - 0.035, yB, -0.5);
  [bncG, bncS].forEach((p) => { const k = rodX(0.07, 0.026, P.steel); k.position.copy(p); rig.add(k); });
  rig.add(routeWire([bncG.clone().add(Vc(0.035, 0, 0)), Vc(-0.6, yB, -0.5), Vc(-0.6, Y0 + 0.006, -0.5), Vc(0.45, Y0 + 0.006, -0.5), Vc(0.45, yB, -0.5), bncS.clone().add(Vc(-0.035, 0, 0))], 0x2a2a2e, { r: 0.022 }));

  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];
  const LANE = 1.22, RET = 0.12;
  const W = [
    routeWire([...front(tGA), Vc(tGA.x, Y0, LANE), Vc(tAM.x, Y0, LANE), ...front(tAM).reverse()], P.wireRed),
    routeWire([...front(tAP), Vc(tAP.x, Y0, LANE), Vc(tLA.x, Y0, LANE), ...up(tLA)], P.wireRed),
    routeWire([...up(tLB).reverse(), Vc(tLB.x, Y0, LANE), Vc(tDA.x, Y0, LANE), ...up(tDA)], P.wireBlack),
    routeWire([...up(tDB).reverse(), Vc(tDB.x, Y0, LANE), Vc(1.85, Y0, LANE), Vc(1.85, Y0, RET), Vc(tGB.x, Y0, RET), ...front(tGB).reverse()], P.wireBlack),
  ];
  W.forEach((w) => rig.add(w));
  const dots = W.map((w) => { const d = currentDots(w.userData.curve, Math.max(6, Math.round(w.userData.curve.getLength() * 5)), CUR); rig.add(d.obj); return d; });
  const rU = readout('u = 0 V', Vc(-0.05, 1.05, -0.45), Vc(0.72, B0 + 0.62, -0.08), { minChars: 10, h: 0.12 }); rig.add(rU.obj);
  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), OZ);
  ctx.add(rig);

  /* ---------- trạng thái ---------- */
  let U0 = 220, f = 1, pI = 4, slow = false, tau = 0, busy = false, figT = null, scripted = false;
  const fig = ctx.page.querySelector('#xc-a-fig');
  const redraw = () => { if (fig) drawFig(fig, { U0, f, phi: phiOf(pI), t: figT }); };
  const slowK = () => (slow ? Math.max(1, f / 0.4) : 1);           // phát chậm: hiện ~0,4 chu kì mỗi giây
  const live = () => slow || f <= 3;                               // mắt theo kịp khi f nhỏ
  let lastScope = '';
  function drawScope() {
    const vd = nice(U0 / 3.2), T = periodOf(f), td = (2 * T) / 10;
    const key = `${U0}|${f}|${pI}|${live() ? Math.round(((tau % (2 * T)) / (2 * T)) * 160) : -1}`;
    if (key === lastScope) return; lastScope = key;
    const ph = phiOf(pI), w = omegaOf(f);
    const tr = { f: (u) => acAt(U0, w, u * 2 * T, ph) / vd };
    const marks = [];
    if (live()) { const u = (tau % (2 * T)) / (2 * T); marks.push({ u, y: acAt(U0, w, tau, ph) / vd, text: '', color: '#ffe07a' }); }
    const tdTxt = td >= 1 ? `${fix(td, 1)} s/ô` : `${fix(td * 1000, td * 1000 >= 10 ? 0 : 1)} ms/ô`;
    sc.plot({ traces: [tr], marks, label: `${vd} V/ô · ${tdTxt}` });
  }
  function show() {
    const w = omegaOf(f), u = acAt(U0, w, tau, phiOf(pI)), i = u / RL;
    if (live()) {
      am.set(-i);                     // dòng vào cọc (−) của ampe kế khi i > 0
      leds.set(i, U0 / RL);
      lamp.set(Math.min(1, ((u / 320) ** 2) * 1.6));
      dots.forEach((d) => d.set(Math.abs(i) > 0.004));
      rU.set(`u = ${fix(Math.abs(u) < 0.5 ? 0 : u, 0)} V`);
    } else {
      am.set(0);                      // 50 Hz: kim không kịp theo, đứng ở 0
      const k = 0.55 * Math.min(1, U0 / 60);
      leds.red.userData.set(k); leds.grn.userData.set(k);
      lamp.set(Math.min(1, 0.5 * ((U0 / 320) ** 2) * 1.6));
      dots.forEach((d) => d.set(false));
      rU.set('u đổi chiều liên tục');
    }
    gen.screen.show(`${fix(f, f < 10 ? 1 : 0)} Hz`);
    gen.kF.turn(f / 60); gen.kU.turn(U0 / 320);
    drawScope();
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (!scripted) tau += dt / slowK();
    am.update(dt);
    const i = acAt(U0, omegaOf(f), tau, phiOf(pI)) / RL;
    const s = live() ? (i / (U0 / RL + 1e-9)) * 0.7 : 0;
    dots.forEach((d) => d.update(dt, s));
    show();
  });
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  const sU = rangeCtl({ label: 'U₀', min: 2, max: 320, step: 1, value: U0, unit: 'V', onInput: (v) => { if (busy) return; U0 = v; figT = null; redraw(); } });
  const sF = rangeCtl({ label: 'f', min: 0.5, max: 60, step: 0.5, value: f, unit: 'Hz', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; f = v; sfx.pitchOf((f - 0.5) / 59.5, { vol: 0.45 }); figT = null; redraw(); hint(); } });
  const sP = rangeCtl({ label: 'φ', min: 0, max: PHI.length - 1, step: 1, value: pI, show: (v) => phiTxt(v), onInput: (v) => { if (busy) return; pI = v; figT = null; redraw(); } });
  function hint() {
    status(`u = ${fix(U0, 0)}·cos(${fix(omegaOf(f) / Math.PI, 1)}πt${pI === 4 ? '' : ' + ' + phiTxt(pI)}) V`,
      `U₀ = ${fix(U0, 0)} V, U = ${fix(rms(U0), 1)} V; f = ${fix(f, 1)} Hz, T = ${fix(periodOf(f), 3)} s.${live() ? '' : ' Ở tần số này mắt không theo kịp: hai LED như cùng sáng, kim ampe kế đứng ở 0. Bấm "Phát chậm".'}`);
  }
  let slowBtn;
  const setSlow = (v) => { slow = v; if (slowBtn) slowBtn.innerHTML = slow ? ic('clock', 'Thời gian thật') : ic('clock', 'Phát chậm'); };
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; scripted = false; } }
  function setDE() { U0 = U0DE; f = DE.f; pI = 4; sU.set(311); sF.set(50); sP.set(4); }
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: u = 220√2cos(100πt)'), primary: true, onClick: () => go(async () => {
      setDE(); setSlow(true); scripted = true; tau = 0; figT = 0; redraw();
      shot(ctx, W2(1.15, 0.55, -0.1), { zoom: 0.55, hold: 5200 });
      await ctx.tween(3200, (k) => { tau = DE.t * k; figT = tau; redraw(); }, (k) => k);
      if (!ctx.alive) return;
      tau = DE.t; figT = DE.t; redraw();
      sfx.tick({ vol: 0.55 });
      status('t = 0,005 s = T/4 → u = 311·cos(π/2) = 0 V', 'U₀ ≈ 311 V, U = 220 V, f = 50 Hz, T = 0,02 s. Chấm sáng trên dao động kí đứng đúng chỗ đường sin cắt trục thời gian.');
      ctx.info('Như đề (Dạng 1)', 'U₀ = 220√2 ≈ <b>311 V</b>; U = <b>220 V</b>; f = 100π/2π = <b>50 Hz</b>; T = <b>0,02 s</b>; u(0,005) = 311·cos(π/2) = <b>0 V</b>.');
      await ctx.sleep(1500);
    }) },
    { label: ic('clock', 'Phát chậm'), onClick: () => { setSlow(!slow); sfx.click({ vol: 0.45 }); hint(); if (slow) shot(ctx, W2(0.6, 0.3, 0.8), { zoom: 0.6, hold: 3500 }); } },
    sU, sF, sP,
  ]);
  slowBtn = btns[1];
  ctx.runs.doichieu = () => go(async () => {
    setDE(); setSlow(true); scripted = true; figT = null; redraw();
    shot(ctx, W2(0.6, 0.3, 0.8), { zoom: 0.6, hold: 7000 });
    let flips = 0, last = 1;
    const T = periodOf(DE.f);
    await ctx.tween(6000, (k) => { tau = T * k; const s = Math.sign(Math.cos(omegaOf(DE.f) * tau)); if (s && s !== last) { flips++; last = s; if (ctx.alive) sfx.tick({ hi: s > 0, vol: 0.55 }); status(`Đổi chiều lần ${flips} trong một chu kì`, 'LED đỏ ↔ LED xanh; kim ampe kế sang phía bên kia số 0.'); } }, (k) => k);
    ctx.info('Kiểm tra', `Trong <b>một chu kì</b> (0,02 s) dòng điện đổi chiều <b>${flips} lần</b> → mỗi giây: ${flips} · 50 = <b>${flips * 50} lần</b>.`);
  });
  wireShort(ctx.page);
  redraw(); show();
  status('Nguồn xoay chiều U₀ = 220 V · f = 1 Hz', 'Kim ampe kế lắc qua lại hai phía số 0, hai LED thay nhau sáng: chiều dòng điện đổi liên tục. Kéo f lên 50 Hz rồi thử "Phát chậm".');
}

export const page51 = {
  title: 'Dòng điện xoay chiều',
  caption: ['Hình 5.1. Nguồn xoay chiều, ampe kế, đèn và dao động kí', 'Kéo U₀, f, φ; Như đề đọc u tại t = 0,005 s; Phát chậm'],
  html,
  scene,
};
