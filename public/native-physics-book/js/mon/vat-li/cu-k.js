// Chương 4 — Cảm ứng điện từ · trang 4.11 (MỞ RỘNG, người dùng duyệt 2026-11-29): thanh dẫn trượt trên ray (Dạng 7) + điện lượng q = |ΔΦ|/R.
// Hai ray đồng nằm ngang cách nhau ℓ = 0,5 m, đầu trái nối bóng đèn (điện trở toàn mạch R). Từ trường đều thẳng đứng hướng XUỐNG (⊗ khi nhìn từ trên).
// Tời điện bên phải kéo thanh đồng chạy đều với tốc độ v qua dây có lực kế. e = Bℓv, I = e/R, lực từ cản F = BIℓ, P_kéo = Fv = I²R.
// Tỉ lệ: 1 m thật = 2 đơn vị cảnh; phát chậm để kịp nhìn. Chiều: v = +x, B = −y → dòng điện trong thanh chạy −z (từ ray trước về ray sau).
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, railRod, chargeQ } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import { P, bench, rbox, disc, solid, decal, readout, tagPill, routeWire, tipOf, lampHolder, arrow, canvas2d, canvasTex, lcdPlate, shot } from './mem-kit.js';

const DE = { B: 0.2, l: 0.5, v: 4, R: 0.8 };
const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, VEL = 0x2f6fb0;
const SC = 2;                                         // đơn vị cảnh / m
const ZF = 0.8, ZB = ZF - DE.l * SC;                  // ray trước / ray sau
const XL = -2.05, XR = 1.3, X0 = -1.3, X1 = 0.9;      // hai đầu ray; vị trí đầu / cuối của thanh
const YR = B0 + 0.07;                                 // mặt trên ray

/* ---------- Hình 2D: nhìn từ trên xuống ---------- */
function drawFig(cv, x, st) {
  const W = 560, H = 260, g = fig2d(cv, W, H);
  const X = (u) => 40 + ((u - XL) / (XR - XL)) * 440, top = 70, bot = 190;
  g.fillStyle = '#2f5a9a'; g.strokeStyle = '#2f5a9a'; g.lineWidth = 1.2;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const cx = X(XL) + 30 + i * 50, cy = top + 20 + j * 40; g.beginPath(); g.arc(cx, cy, 7, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx - 5, cy - 5); g.lineTo(cx + 5, cy + 5); g.moveTo(cx + 5, cy - 5); g.lineTo(cx - 5, cy + 5); g.stroke(); }
  g.strokeStyle = '#a0603a'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(X(XL), top); g.lineTo(X(XR), top); g.moveTo(X(XL), bot); g.lineTo(X(XR), bot); g.stroke();
  g.strokeStyle = INK2D; g.lineWidth = 2; g.strokeRect(X(XL) - 12, top + 40, 24, 40); g.fillStyle = INK2D; g.font = '700 14px "Be Vietnam Pro"'; g.fillText('R', X(XL) - 34, top + 66);
  const rx = X(x);
  g.strokeStyle = '#c06a35'; g.lineWidth = 8; g.beginPath(); g.moveTo(rx, top - 12); g.lineTo(rx, bot + 12); g.stroke();
  arrow2d(g, rx + 8, (top + bot) / 2, rx + 70, (top + bot) / 2, '#2f6fb0', 3); g.fillStyle = '#2f6fb0'; g.font = 'italic 700 16px "Be Vietnam Pro"'; g.fillText('v', rx + 74, (top + bot) / 2 + 5);
  if (st.I > 1e-4) { arrow2d(g, rx - 14, bot - 10, rx - 14, top + 10, '#c08a1e', 3); g.fillStyle = '#c08a1e'; g.fillText('I', rx - 30, top + 30); arrow2d(g, rx, top - 22, rx - 60, top - 22, '#c8553d', 3); g.fillStyle = '#c8553d'; g.fillText('F từ', rx - 100, top - 16); }
  g.fillStyle = INK2D; g.font = '600 13px "Be Vietnam Pro"';
  g.fillText(`Nhìn từ trên: B hướng vào mặt giấy (⊗) · ℓ = ${fix(DE.l, 1)} m`, 14, H - 12);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead"><b>Mở rộng.</b> Một thanh kim loại trượt trên hai ray trong từ trường: diện tích mạch tăng dần nên từ thông tăng — cách thứ tư
làm từ thông biến thiên (S đổi). Đây cũng là mô hình đơn giản nhất của máy phát điện và của phanh điện từ.</p>

<h3>1. Suất điện động khi thanh cắt đường sức</h3>
${keybox('Thanh dẫn chuyển động (mở rộng)', `
<div class="fx"><b>|e| = B·ℓ·v·sinθ</b><b>I = e/R</b><b>F<sub>từ</sub> = B·I·ℓ</b></div>
<ul>
  <li>ℓ (m): chiều dài phần thanh nằm giữa hai ray; v (m/s); θ: góc giữa v và B (ở đây θ = 90°).</li>
  <li>Lực từ lên thanh luôn <b>cản</b> chuyển động (định luật Lenz). Muốn thanh chạy <b>đều</b> phải kéo bằng lực <b>F<sub>kéo</sub> = F<sub>từ</sub></b>.</li>
  <li>Công suất kéo = công suất toả nhiệt: <b>F·v = I²R</b> (cơ năng → điện năng → nhiệt).</li>
</ul>
<p>Vì sao e = Bℓv? Trong Δt thanh quét thêm diện tích ΔS = ℓ·vΔt, nên</p>
<div class="fx"><span>ΔΦ = B·ℓ·v·Δt</span><span>→ &nbsp;|e| = ΔΦ/Δt = Bℓv</span></div>`)}
${keybox('Điện lượng chạy qua mạch (mở rộng)', `<div class="fx"><b>q = |ΔΦ| / R</b></div><p>Chỉ phụ thuộc độ biến thiên từ thông, không phụ thuộc thanh chạy nhanh hay chậm.</p>`)}

<h3>2. Ví dụ (Dạng 7)</h3>
<p>Thanh dài <b>0,5 m</b> trượt đều với tốc độ <b>4 m/s</b> trên hai ray, vuông góc với từ trường <b>0,2 T</b>; điện trở mạch <b>0,8 Ω</b>.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>e = Bℓv = 0,2 · 0,5 · 4 = <b>0,4 V</b></div>
<div>I = 0,4/0,8 = <b>0,5 A</b></div>
<div>F = BIℓ = 0,2 · 0,5 · 0,5 = <b>0,05 N</b></div>
<div><i>Kiểm tra: công suất kéo F·v = 0,2 W = I²R.</i></div>
</div>
<figure class="vl-fig">
  <canvas id="cu-k-fig" style="width:100%;aspect-ratio:560/260;display:block"></canvas>
  <figcaption><b>Hình 4.11a.</b> Nhìn từ trên xuống — vị trí thanh, chiều dòng điện và lực từ luôn khớp với mô hình.</figcaption>
</figure>

${predict({
  q: 'Giữ nguyên B, ℓ, R nhưng kéo thanh với tốc độ gấp đôi (8 m/s). Lực kéo cần để thanh chạy đều bằng',
  options: ['0,1 N (gấp đôi)', '0,05 N (như cũ)', '0,2 N (gấp bốn)', '0,025 N (giảm một nửa)'],
  answer: 'a', run: 'gapdoi',
  explain: 'e = Bℓv gấp đôi → I gấp đôi → F = BIℓ gấp đôi = 0,1 N. Công suất kéo F·v tăng gấp bốn (0,8 W).',
})}

${tf({
  stem: 'Thanh dài 0,5 m trượt đều 4 m/s trên hai ray trong từ trường đều 0,2 T vuông góc mặt phẳng ray; điện trở mạch 0,8 Ω.',
  items: [
    { s: 'Suất điện động cảm ứng trong thanh là 0,4 V.', a: true, why: 'e = Bℓv = 0,2 · 0,5 · 4 = 0,4 V.' },
    { s: 'Lực từ tác dụng lên thanh cùng chiều chuyển động nên giúp thanh chạy nhanh hơn.', a: false, why: 'Theo Lenz, lực từ luôn CẢN chuyển động.' },
    { s: 'Để thanh chuyển động đều, lực kéo phải bằng 0,05 N.', a: true, why: 'F = BIℓ = 0,2 · 0,5 · 0,5 = 0,05 N.' },
    { s: 'Nhiệt lượng toả ra trong mạch mỗi giây bằng công suất của lực kéo, 0,2 W.', a: true, why: 'I²R = 0,25 · 0,8 = 0,2 W = F·v = 0,05 · 4.' },
  ],
})}

${shortAns([
  { q: 'Với số liệu ví dụ, thanh đi được 1,1 m trên ray. Điện lượng chạy qua mạch bằng bao nhiêu culông (làm tròn đến hàng phần nghìn)?', a: 0.138, tol: 0.01, unit: 'C',
    why: 'ΔΦ = B·ℓ·Δx = 0,2 · 0,5 · 1,1 = 0,11 Wb → q = ΔΦ/R = 0,11/0,8 ≈ 0,138 C.' },
])}

${teacher(`<p>Phần này đánh dấu <b>mở rộng</b> trong tài liệu nguồn (tuỳ bộ SGK). Mô hình theo tỉ lệ 1 m = 2 đơn vị cảnh, ℓ = 0,5 m; tời kéo thanh chạy đều
và lực kế trên dây đọc đúng F<sub>kéo</sub> = BIℓ. Đèn sáng theo công suất toả nhiệt I²R.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;

  // tấm in kí hiệu ⊗ (B hướng xuống) dưới vùng ray
  const [sc, sg] = canvas2d(1024, 320);
  sg.fillStyle = '#dfe6ee'; sg.fillRect(0, 0, 1024, 320);
  sg.strokeStyle = '#2f5a9a'; sg.lineWidth = 4;
  for (let i = 0; i < 14; i++) for (let j = 0; j < 4; j++) { const cx = 40 + i * 72, cy = 45 + j * 76; sg.beginPath(); sg.arc(cx, cy, 16, 0, 7); sg.stroke(); sg.beginPath(); sg.moveTo(cx - 11, cy - 11); sg.lineTo(cx + 11, cy + 11); sg.moveTo(cx + 11, cy - 11); sg.lineTo(cx - 11, cy + 11); sg.stroke(); }
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(XR - XL, (ZF - ZB) - 0.12), new THREE.MeshBasicMaterial({ map: canvasTex(sc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  sheet.rotation.x = -Math.PI / 2; sheet.position.set((XL + XR) / 2, B0 + 0.002, (ZF + ZB) / 2); sheet.raycast = () => {}; ctx.add(sheet, { pop: false });
  // mũi tên B (đặt phía trên, mũi chạm mặt ray)
  [-1.6, -0.4, 0.8].forEach((x) => { const a = arrow(0x2f5a9a, { r: 0.014, head: 0.08 }); a.aim(V(x, 0.75, (ZF + ZB) / 2), V(0, -1, 0), 0.6); ctx.add(a, { pop: false }); });
  // ray đồng trên các thanh tà vẹt gỗ
  [ZF, ZB].forEach((z) => { const r = rbox(XR - XL, 0.04, 0.07, 0.015, P.copper); r.position.set((XL + XR) / 2, B0 + 0.03, z); ctx.add(r); });
  for (let x = XL + 0.15; x < XR; x += 0.55) { const s = rbox(0.12, 0.03, ZF - ZB + 0.25, 0.012, P.wood, { shadow: false }); s.position.set(x, B0, (ZF + ZB) / 2); ctx.add(s); }
  // bóng đèn nối hai đầu ray bên trái
  const lamp = lampHolder(); lamp.obj.position.set(XL - 0.36, B0, (ZF + ZB) / 2); lamp.obj.rotation.y = Math.PI / 2;   // cọc quay về phía ray
  const tLa = tipOf(lamp.a), tLb = tipOf(lamp.b); ctx.add(lamp.obj);
  const wBack = routeWire([V(XL + 0.02, YR - 0.01, ZB), V(XL - 0.05, Y0, ZB), V(tLb.x, Y0, ZB), V(tLb.x, Y0, tLb.z - 0.08), V(tLb.x, tLb.y + 0.012, tLb.z - 0.02), tLb], P.wireRed);
  const wFront = routeWire([tLa, V(tLa.x, tLa.y + 0.012, tLa.z + 0.02), V(tLa.x, Y0, tLa.z + 0.08), V(tLa.x, Y0, ZF), V(XL - 0.05, Y0, ZF), V(XL + 0.02, YR - 0.01, ZF)], P.wireBlack);
  ctx.add(wBack, { pop: false }); ctx.add(wFront, { pop: false });
  // tời điện bên phải + dây kéo + lực kế
  const winch = new THREE.Group(); winch.position.set(XR + 0.75, B0, (ZF + ZB) / 2); ctx.add(winch);
  winch.add(rbox(0.5, 0.36, 0.5, 0.04, 0xd9d4c8));
  const drum = disc(0.08, 0.26, P.steel, { seg: 20 }); drum.rotation.x = Math.PI / 2; drum.position.set(-0.3, YR + 0.03, 0.13); winch.add(drum);
  [-0.13, 0.13].forEach((dz) => { const f = disc(0.11, 0.02, P.bakelite, { seg: 20 }); f.rotation.x = Math.PI / 2; f.position.set(-0.3, YR + 0.03, dz); winch.add(f); });
  const wl = lcdPlate(0.34, 0.11); wl.position.set(0, 0.26, 0.252); winch.add(wl);
  const wlab = decal('TỜI KÉO ĐỀU', { h: 0.04, color: '#5a5e64', weight: 700 }); wlab.position.set(0, 0.12, 0.252); winch.add(wlab);
  const rodG = new THREE.Group(); ctx.add(rodG, { pop: false });
  const rod = disc(0.035, ZF - ZB + 0.3, P.copper, { seg: 18, y0: -(ZF - ZB + 0.3) / 2 }); rod.rotation.x = Math.PI / 2; rod.position.set(0, YR + 0.035, (ZF + ZB) / 2); rodG.add(rod);
  const yoke = rbox(0.08, 0.05, 0.08, 0.02, P.bakelite); yoke.position.set(0.06, YR + 0.01, (ZF + ZB) / 2); rodG.add(yoke);
  const string = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6).rotateZ(Math.PI / 2).translate(0.5, 0, 0), new THREE.MeshBasicMaterial({ color: 0x5a4a3a }));
  string.raycast = () => {}; ctx.add(string, { pop: false });
  const meter = new THREE.Group(); ctx.add(meter, { pop: false });
  const mBody = disc(0.04, 0.32, 0xd9a441, { seg: 16, y0: -0.16 }); mBody.rotation.z = Math.PI / 2; meter.add(mBody);
  const mScale = rbox(0.22, 0.012, 0.03, 0.005, P.card, { crease: 0 }); mScale.position.set(0, 0.035, 0); meter.add(mScale);
  // dòng điện: thanh (trước → sau), ray sau (về trái), đèn, ray trước (về phải)
  const dRod = currentDots(new THREE.LineCurve3(V(0, YR + 0.08, ZF), V(0, YR + 0.08, ZB)), 6, CUR); rodG.add(dRod.obj);
  const cBack = new THREE.LineCurve3(V(0, YR + 0.03, ZB), V(XL, YR + 0.03, ZB)), cFront = new THREE.LineCurve3(V(XL, YR + 0.03, ZF), V(0, YR + 0.03, ZF));   // đầu ở thanh dời theo thanh
  const dBack = currentDots(cBack, 12, CUR); ctx.add(dBack.obj, { pop: false });
  const dFront = currentDots(cFront, 12, CUR); ctx.add(dFront.obj, { pop: false });
  const dW = [currentDots(wBack.userData.curve, 6, CUR), currentDots(wFront.userData.curve, 6, CUR)]; dW.forEach((d) => ctx.add(d.obj, { pop: false }));
  const fArr = arrow(FORCE, { r: 0.024, head: 0.12 }); ctx.add(fArr, { pop: false });
  const vArr = arrow(VEL, { r: 0.022, head: 0.11 }); ctx.add(vArr, { pop: false });
  const rE = readout('e = 0 V', V(0.2, 1.75, -0.55), V(0, YR + 0.1, ZB + 0.2), { color: '#a0602a', minChars: 9, h: 0.13 }); ctx.add(rE.obj, { pop: false });
  const rI = readout('I = 0 A', V(1.0, 1.75, -0.55), V(0, YR + 0.1, ZB + 0.5), { minChars: 9, h: 0.13 }); ctx.add(rI.obj, { pop: false });
  const rF = readout('F_kéo = 0 N', V(1.75, 1.2, 1.4), V(0.4, YR + 0.1, (ZF + ZB) / 2), { color: '#c8553d', minChars: 12, h: 0.13 }); ctx.add(rF.obj, { pop: false });
  const rQ = readout('q = 0 C', V(-0.9, 0.4, 1.6), V(-0.9, 0.4, 1.6), { color: '#2f5a9a', minChars: 0, mono: false, h: 0.12 }); rQ.obj.visible = false; ctx.add(rQ.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  const st = { ...DE };
  let x = X0, moving = false, ran = false, busy = false, r = railRod(st);
  const fig = ctx.page.querySelector('#cu-k-fig');
  function show() {
    rodG.position.x = x; cBack.v1.x = x; cFront.v2.x = x;
    const ZC = (ZF + ZB) / 2, wx = XR + 0.75 - 0.3;
    meter.position.set(x + 0.45, YR + 0.06, ZC);
    string.position.set(x + 0.08, YR + 0.06, ZC); string.scale.x = Math.max(0.01, wx - (x + 0.08));
    const on = moving || ran;               // sau lần kéo vẫn giữ số đo để đọc
    const I = on ? r.I : 0, F = on ? r.F : 0;
    rE.set(`e = ${fix(on ? r.e : 0, 2)} V`); rI.set(`I = ${fix(I, 2)} A`); rF.set(`F_kéo = ${fix(F, 3)} N`);
    lamp.set(moving ? Math.min(1, r.P / 0.4) : 0);
    wl.show(moving ? `${fix(st.v, 1)} m/s` : '0,0 m/s');
    fArr.aim(V(x - 0.04, YR + 0.25, ZC + 0.25), V(-1, 0, 0), moving ? 0.18 + F * 5 : 0);
    vArr.aim(V(x + 0.04, YR + 0.25, ZC - 0.25), V(1, 0, 0), moving ? 0.15 + st.v * 0.06 : 0);
    [dRod, dBack, dFront, ...dW].forEach((d) => d.set(moving && I > 1e-4));
    if (fig) drawFig(fig, x, { I });
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    const s = 0.25 + Math.min(1, r.I) * 0.6;
    dRod.update(dt, s); dBack.update(dt, s); dFront.update(dt, s); dW[0].update(dt, s); dW[1].update(dt, s);
  });
  async function pull() {
    r = railRod(st);
    if (x > X0 + 0.01) { moving = false; const xs = x; await ctx.tween(700, (k) => { x = xs + (X0 - xs) * k; show(); }); x = X0; }
    if (!ctx.alive) return 0;
    const slow = 8, ms = (((X1 - X0) / SC) / st.v) * slow * 1000;
    moving = true; rQ.obj.visible = false;
    shot(ctx, V(-0.2, 0.3, (ZF + ZB) / 2), { zoom: 0.62, hold: 0 });
    const motor = loop(ctx, 'motor', { rpm: (st.v * SC * 60) / (2 * Math.PI * 0.08), vol: 0.4 });
    try {
      await ctx.tween(ms, (k) => { x = X0 + (X1 - X0) * k; show(); }, (k) => k);
    } finally { motor.stop(); }
    if (!ctx.alive) return 0;
    moving = false; ran = true; show(); ctx.unfocus();
    sfx.pitchOf(r.e / 1.6, { vol: 0.5 });
    const dPhi = st.B * st.l * ((X1 - X0) / SC), q = chargeQ(dPhi, st.R);
    rQ.set(`thanh đi ${fix((X1 - X0) / SC, 1)} m: ΔΦ = ${fix(dPhi, 3)} Wb → q = ΔΦ/R = ${fix(q, 3)} C`); rQ.obj.visible = true;
    return q;
  }
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const report = () => status(`e = ${fix(r.e, 2)} V · I = ${fix(r.I, 2)} A · F = ${fix(r.F, 3)} N`,
    `e = Bℓv = ${fix(st.B, 2)} · ${fix(st.l, 1)} · ${fix(st.v, 1)}; I = e/R; F = BIℓ (cản, mũi tên đỏ). P_kéo = F·v = ${fix(r.Pk, 3)} W = I²R = ${fix(r.P, 3)} W. Phát chậm ×8.`);
  const sV = rangeCtl({ label: 'v', min: 1, max: 8, step: 0.5, value: st.v, unit: 'm/s', show: (v) => fix(v, 1), onInput: (v) => { st.v = v; r = railRod(st); show(); } });
  const sB = rangeCtl({ label: 'B', min: 0.1, max: 0.4, step: 0.05, value: st.B, unit: 'T', show: (v) => fix(v, 2), onInput: (v) => { st.B = v; r = railRod(st); show(); } });
  const sR = rangeCtl({ label: 'R', min: 0.4, max: 2, step: 0.1, value: st.R, unit: 'Ω', show: (v) => fix(v, 1), onInput: (v) => { st.R = v; r = railRod(st); show(); } });
  ctx.controls([
    { label: ic('target', 'Như đề: kéo đều 4 m/s'), primary: true, onClick: () => go(async () => {
      Object.assign(st, DE); sV.set(st.v); sB.set(st.B); sR.set(st.R);
      await pull(); report();
      ctx.info('Như đề (Dạng 7)', 'e = 0,2 · 0,5 · 4 = <b>0,4 V</b>; I = 0,4/0,8 = <b>0,5 A</b>; F = 0,2 · 0,5 · 0,5 = <b>0,05 N</b> — lực kế trên dây kéo chỉ đúng 0,05 N.');
    }) },
    { label: ic('play', 'Kéo thanh'), onClick: () => go(async () => { await pull(); report(); }) },
    sV, sB, sR,
  ]);
  ctx.runs.gapdoi = () => go(async () => {
    Object.assign(st, DE, { v: 8 }); sV.set(st.v); sB.set(st.B); sR.set(st.R);
    await pull(); report();
    ctx.info('Kiểm tra', `v = 8 m/s: e = 0,8 V, I = 1 A → F = BIℓ = <b>${fix(r.F, 2)} N</b> (gấp đôi); P = F·v = ${fix(r.Pk, 1)} W (gấp bốn) — đèn sáng hơn hẳn.`);
  });
  wireShort(ctx.page);
  show();
  status('Mở rộng: thanh đồng trên hai ray trong từ trường thẳng đứng', 'Bấm "Như đề" để tời kéo thanh chạy đều 4 m/s. Chỉnh v, B, R rồi bấm "Kéo thanh".');
}

export const page411 = {
  title: 'Mở rộng: thanh trượt trên ray',
  caption: ['Hình 4.11. Thanh đồng trượt trên hai ray, B = 0,2 T', 'Như đề: v = 4 m/s; chỉnh v, B, R rồi kéo thanh'],
  html,
  scene,
};
