// Chương 8 — Ôn tập lớp 10–11 · trang 8.7: dao động điều hoà là hình chiếu của chuyển động tròn đều.
// Trái: đĩa quay đứng (mặt hướng về người xem) có chốt cách tâm A; đèn chiếu từ trên xuống, bóng chốt in trên màn mờ nằm ngang dưới đĩa
// → bóng dao động điều hoà x = A·cos(ωt + φ). Phải: con lắc lò xo nằm ngang chạy CÙNG PHA với bóng, bút trên khối vẽ x(t) lên băng giấy
// chạy về phía người xem. Vẽ: 1 cm ↔ 0,13 đơn vị. Trang chữ có Hình 8.7a (vòng tròn + đồ thị x–t) vẽ lại theo A, T, φ.
// Như đề: x = 4cos(2πt) cm → A = 4 cm, T = 1 s, f = 1 Hz, φ = 0.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { fix, shm, piTxt, omegaFromT } from './on-core.js';
import { rangeCtl, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, ball, decal, glow, canvas2d, canvasTex } from './mem-kit.js';
import { V, ON, oic, so, springOsc, cbox } from './on-kit.js';
import { T87 } from './on-text.js';

const B0 = 0.07, UC = 0.13;                   // đơn vị cảnh trên 1 cm
const WX = -1.35, WY = 1.25, WZ = 0.15, WR = 0.78;   // đĩa quay
const SY = 0.42;                              // độ cao màn hứng bóng
const PHI = [-2, -3, -6, 0, 6, 3, 2, 1];      // φ = π/k (k = 0 → 0; 1 → π)
const phiOf = (i) => (PHI[i] === 0 ? 0 : Math.PI / PHI[i]);
const DE = { A: 4, T: 1, p: 3 };

/* ---------- Hình 8.7a ---------- */
function drawFig(cv, { A, T, phi, t }) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const cx = 110, cy = 125, R = 80, X0 = 240, X1 = 540, tMax = 2 * T;
  g.strokeStyle = '#ddd4c2'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  arrow2d(g, cx - R - 14, cy, cx + R + 18, cy, INK2D, 1.5); g.fillStyle = INK2D; g.font = 'italic 700 14px "Be Vietnam Pro"'; g.fillText('x', cx + R + 10, cy - 8);
  const ph = (2 * Math.PI / T) * t + phi, px = cx + R * Math.cos(ph), py = cy - R * Math.sin(ph);
  g.strokeStyle = '#c8553d'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(px, py); g.stroke();
  g.setLineDash([4, 4]); g.strokeStyle = '#7a7d82'; g.beginPath(); g.moveTo(px, py); g.lineTo(px, cy); g.stroke(); g.setLineDash([]);
  g.fillStyle = '#d9a441'; g.beginPath(); g.arc(px, py, 6, 0, 7); g.fill();
  g.fillStyle = '#2f5a9a'; g.beginPath(); g.arc(px, cy, 6, 0, 7); g.fill();
  g.fillStyle = INK2D; g.font = '600 12px "JetBrains Mono"'; g.fillText(`−${A}`, cx - R - 18, cy + 16); g.fillText(`${A}`, cx + R - 6, cy + 16);
  // đồ thị x–t (x theo trục đứng)
  const Y = (x) => cy - (R * x) / A, X = (tt) => X0 + ((X1 - X0) * tt) / tMax;
  arrow2d(g, X0, 220, X0, 26, INK2D, 1.5); arrow2d(g, X0, cy, X1 + 10, cy, INK2D, 1.5);
  g.fillText('x (cm)', X0 + 6, 28); g.fillText('t (s)', X1 - 12, cy - 10);
  g.setLineDash([4, 4]); g.strokeStyle = '#b9b1a0'; [A, -A].forEach((x) => { g.beginPath(); g.moveTo(X0, Y(x)); g.lineTo(X1, Y(x)); g.stroke(); }); g.setLineDash([]);
  g.fillStyle = INK2D; g.fillText(`${A}`, X0 - 18, Y(A) + 4); g.fillText(`−${A}`, X0 - 24, Y(-A) + 4);
  [1, 2].forEach((k) => g.fillText(fix(k * T, 2), X(k * T) - 10, cy + 16));
  g.strokeStyle = '#2f5a9a'; g.lineWidth = 2.5; g.beginPath();
  for (let i = 0; i <= 200; i++) { const tt = (tMax * i) / 200, x = A * Math.cos((2 * Math.PI / T) * tt + phi); i ? g.lineTo(X(tt), Y(x)) : g.moveTo(X(tt), Y(x)); } g.stroke();
  const tt = t % tMax; g.fillStyle = '#2f5a9a'; g.beginPath(); g.arc(X(tt), Y(A * Math.cos(ph)), 5, 0, 7); g.fill();
  g.setLineDash([3, 3]); g.strokeStyle = '#2f5a9a'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, cy); g.lineTo(X(tt), Y(A * Math.cos(ph))); g.stroke(); g.setLineDash([]);
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  // ---- đĩa quay + mô-tơ + giá ----
  const stand = new THREE.Group(); stand.position.set(WX, B0, WZ); ctx.add(stand);
  const base = rbox(1.5, 0.06, 0.62, 0.025, 0x4a4f57); base.position.set(0.2, 0, -0.14); stand.add(base);
  const post = rbox(0.14, WY - B0 - 0.06, 0.14, 0.02, 0x6c737b); post.position.set(0, 0.06, -0.25); stand.add(post);
  const mot = disc(0.13, 0.22, 0x5d7c99, { seg: 24 }); mot.rotation.x = Math.PI / 2; mot.position.set(0, WY - B0, -0.36); stand.add(mot);
  const wheel = new THREE.Group(); wheel.position.set(0, WY - B0, 0); stand.add(wheel);
  const plate = disc(WR, 0.05, 0xe7dfcc, { seg: 64, y0: -0.05 }); plate.rotation.x = Math.PI / 2; wheel.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(WR, 0.02, 8, 64), new THREE.MeshBasicMaterial({ color: 0x8a7a5a })); wheel.add(rim);
  const [gc, gg] = canvas2d(512, 512);
  gg.fillStyle = '#f2ead6'; gg.beginPath(); gg.arc(256, 256, 256, 0, 7); gg.fill(); gg.strokeStyle = '#cfc5ae'; gg.lineWidth = 3;
  for (let k = 1; k <= 5; k++) { gg.beginPath(); gg.arc(256, 256, (k / 6) * 256, 0, 7); gg.stroke(); }
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; gg.beginPath(); gg.moveTo(256, 256); gg.lineTo(256 + 250 * Math.cos(a), 256 + 250 * Math.sin(a)); gg.stroke(); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(WR * 0.98, 64), new THREE.MeshBasicMaterial({ map: canvasTex(gc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.position.z = 0.003; face.raycast = () => {}; wheel.add(face);
  const hub = disc(0.06, 0.06, 0x2a2725, { seg: 20 }); hub.rotation.x = Math.PI / 2; hub.position.z = 0.0; wheel.add(hub);
  const spoke = cbox(1, 0.025, 0.012, 0.006, 0xc8553d, { crease: 0 }); spoke.position.z = 0.012; wheel.add(spoke);
  const pin = new THREE.Group(); wheel.add(pin);
  const pinRod = disc(0.035, 0.22, 0xd9a441, { seg: 16 }); pinRod.rotation.x = Math.PI / 2; pin.add(pinRod);
  const pinHead = ball(0.05, 0xd9a441); pinHead.position.z = 0.22; pin.add(pinHead);
  // đèn chiếu từ trên xuống (giá cần ngang)
  const lpost = rbox(0.05, 2.25, 0.05, 0.01, P.steel); lpost.position.set(0.62, 0.06, -0.42); stand.add(lpost);
  const larm = cbox(0.62, 0.04, 0.04, 0.01, P.steel); larm.position.set(0.31, 2.28, -0.42); stand.add(larm);
  const shade = disc(0.18, 0.16, 0x2f5a9a, { seg: 28, rTop: 0.07 }); shade.position.set(0, 2.17, -0.1); shade.rotation.x = Math.PI; shade.position.y = 2.33; stand.add(shade);
  const larm2 = cbox(0.04, 0.04, 0.34, 0.01, P.steel); larm2.position.set(0, 2.28, -0.26); stand.add(larm2);
  const bulbG = glow('#ffe6a0', 0.5); bulbG.position.set(0, 2.14, -0.1); stand.add(bulbG); bulbG.set(0.9);
  // màn mờ hứng bóng: tấm mica ngang có thước cm
  const scr = rbox(2 * WR + 0.3, 0.02, 0.5, 0.015, 0xeeeae0, { crease: 0 }); scr.position.set(0, SY - B0, 0.05); stand.add(scr);
  [-1, 1].forEach((s) => { const lg = rbox(0.04, SY - B0 - 0.06, 0.04, 0.01, P.steel); lg.position.set(s * (WR + 0.1), 0.06, 0.05); stand.add(lg); });
  const [rc, rg] = canvas2d(1600, 160);
  rg.fillStyle = '#eeeae0'; rg.fillRect(0, 0, 1600, 160); rg.strokeStyle = '#2a2d33'; rg.fillStyle = '#2a2d33'; rg.textAlign = 'center';
  const RXc = (cm) => 800 + (cm * UC * 1600) / (2 * WR + 0.3);
  for (let mm = -60; mm <= 60; mm++) { const x = RXc(mm / 10), big = mm % 10 === 0; rg.lineWidth = big ? 4 : 2; rg.beginPath(); rg.moveTo(x, 160); rg.lineTo(x, big ? 100 : mm % 5 === 0 ? 120 : 136); rg.stroke(); if (big) { rg.font = '700 38px "JetBrains Mono"'; rg.fillText(mm === 0 ? '0' : (mm < 0 ? '−' : '') + Math.abs(mm / 10), x, 86); } }
  const rul = new THREE.Mesh(new THREE.PlaneGeometry(2 * WR + 0.3, 0.15), new THREE.MeshBasicMaterial({ map: canvasTex(rc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  rul.rotation.x = -Math.PI / 2; rul.position.set(0, SY - B0 + 0.021, 0.25); rul.raycast = () => {}; stand.add(rul);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: 0x2a2d33, transparent: true, opacity: 0.75, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.scale.set(1, 1.6, 1); shadow.raycast = () => {}; stand.add(shadow);
  const ray = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xd9a441, transparent: true, opacity: 0.7 }));
  ray.raycast = () => {}; stand.add(ray);
  // ---- con lắc lò xo + bút + băng giấy ----
  const osc = springOsc({ len: 2.4, xEq: 0.35, u: UC, cmMax: 6, blockW: 0.36 }); osc.obj.position.set(1.05, B0, -0.35); ctx.add(osc.obj);
  const pen = new THREE.Group(); osc.block.add(pen);
  const pArm = cbox(0.03, 0.03, 0.56, 0.008, 0x34302d); pArm.position.set(0, 0.36, 0.42); pen.add(pArm);
  const pBody = disc(0.022, 0.3, 0x2f5a9a, { seg: 12 }); pBody.position.set(0, 0.06, 0.69); pen.add(pBody);
  const pTip = disc(0.008, 0.05, 0x2a2d33, { seg: 8 }); pTip.position.set(0, 0.01, 0.69); pen.add(pTip);
  const TAPE0 = -0.35 + 0.69 + 0.0, TAPE1 = 1.72, TX = 1.05 + 0.35;
  const tape = rbox(1.7, 0.006, TAPE1 - TAPE0 + 0.1, 0.01, 0xf6f2e6, { crease: 0, shadow: false }); tape.position.set(TX, B0, (TAPE0 + TAPE1) / 2); ctx.add(tape);
  const roll = disc(0.08, 1.74, 0xf6f2e6, { seg: 24, y0: -0.87 }); roll.rotation.z = Math.PI / 2; roll.position.set(TX, B0 + 0.08, TAPE0 - 0.12); ctx.add(roll);
  const N = 400, pos = new Float32Array(N * 3);
  const trGeo = new THREE.BufferGeometry(); trGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const trace = new THREE.Line(trGeo, new THREE.LineBasicMaterial({ color: 0x2f5a9a })); trace.raycast = () => {}; trace.frustumCulled = false; ctx.add(trace, { pop: false });
  const pts = [];   // [x, z]
  const VT = 0.45;  // tốc độ băng giấy (đơn vị/s)

  /* ---------- trạng thái ---------- */
  let A = 3, T = 2, pI = 3, t = 0, run = true, busy = false, hum = null;
  const fig = ctx.page.querySelector('#on-g-fig');
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  const xNow = () => shm(A, omegaFromT(T), phiOf(pI), t).x;
  function place() {
    const ph = omegaFromT(T) * t + phiOf(pI);
    wheel.rotation.z = ph;
    pin.position.set(A * UC, 0, 0); spoke.scale.x = A * UC; spoke.position.x = (A * UC) / 2;
    const x = A * Math.cos(ph) * UC;
    shadow.position.set(x, SY - B0 + 0.03, 0.05 + 0.13);
    const py = WY - B0 + A * UC * Math.sin(ph);
    ray.position.set(x, SY - B0 + 0.03, 0.18); ray.scale.y = Math.max(0.01, py - (SY - B0));
    osc.set(A * Math.cos(ph));
    if (fig) drawFig(fig, { A, T, phi: phiOf(pI), t });
  }
  function drawTrace() {
    for (let i = 0; i < N; i++) { const p = pts[Math.min(i, pts.length - 1)] || [TX, TAPE0]; pos[i * 3] = p[0]; pos[i * 3 + 1] = B0 + 0.008; pos[i * 3 + 2] = p[1]; }
    trGeo.attributes.position.needsUpdate = true; trGeo.setDrawRange(0, pts.length);
  }
  let traceAudio = false;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (!run) return;
    const prevCycle = Math.floor(t / T + phiOf(pI) / (2 * Math.PI));
    t += dt;
    place();
    if (traceAudio && Math.floor(t / T + phiOf(pI) / (2 * Math.PI)) !== prevCycle) sfx.tick({ vol: 0.55 });
    for (const p of pts) p[1] += VT * dt;
    while (pts.length && pts[0][1] > TAPE1) pts.shift();
    pts.push([1.05 + 0.35 + A * Math.cos(omegaFromT(T) * t + phiOf(pI)) * UC, TAPE0 + 0.0]);
    if (pts.length > N) pts.shift();
    drawTrace();
    roll.rotation.x -= dt * VT / 0.08;
  });
  async function go(fn) { if (busy) return; busy = true; [sA, sT, sP].forEach((s) => s.disable(true)); try { await fn(); } finally { busy = false; [sA, sT, sP].forEach((s) => s.disable(false)); } }
  const clear = () => { pts.length = 0; drawTrace(); };
  const sA = rangeCtl({ label: 'A', min: 2, max: 5, step: 0.5, value: A, unit: 'cm', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; A = v; clear(); place(); hint(); } });
  const sT = rangeCtl({ label: 'T', min: 0.5, max: 3, step: 0.25, value: T, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { if (busy) return; T = v; clear(); place(); hint(); } });
  const sP = rangeCtl({ label: 'φ', min: 0, max: PHI.length - 1, step: 1, value: pI, show: (i) => piTxt(phiOf(i)), onInput: (v) => { if (busy) return; pI = v; t = 0; clear(); place(); hint(); } });
  function hint() {
    status(`x = ${fix(A, 1)}cos(${fix(2 / T, 2)}πt${pI === 3 ? '' : (phiOf(pI) > 0 ? ' + ' : ' − ') + piTxt(Math.abs(phiOf(pI)))}) cm`, `A = ${fix(A, 1)} cm; T = ${fix(T, 2)} s; f = ${fix(1 / T, 2)} Hz; ω = 2π/T = ${fix(omegaFromT(T), 2)} rad/s. Bóng chốt và khối lò xo luôn đi cùng nhau.`);
  }
  let runBtn;
  const btns = ctx.controls([
    { label: oic('pause', 'Dừng'), primary: true, onClick: () => { run = !run; runBtn.innerHTML = run ? oic('pause', 'Dừng') : oic('play', 'Chạy'); traceAudio = run; sfx.toggle(run); } },
    { label: oic('target', 'Như đề: x = 4cos(2πt) cm'), onClick: () => go(async () => {
      A = 4; T = 1; pI = 3; sA.set(4); sT.set(1); sP.set(3); t = 0; clear(); run = true; traceAudio = true; runBtn.innerHTML = oic('pause', 'Dừng'); hint();
      shot(ctx, V(-0.2, 0.9, 0.2), { zoom: 0.7, hold: 4500 });
      ctx.info('Như đề', 'x = 4cos(2πt) cm → <b>A = 4 cm</b>; ω = 2π rad/s → <b>T = 1 s</b>, <b>f = 1 Hz</b>; <b>φ = 0</b> (t = 0 vật ở biên dương).');
      so.done(); await ctx.sleep(1200);
    }) },
    { label: oic('erase', 'Xoá băng giấy'), onClick: () => { clear(); sfx.click({ vol: 0.55 }); } },
    sA, sT, sP,
  ]);
  runBtn = btns[0];
  ctx.runs.chieu = () => go(async () => {
    A = 4; T = 2; pI = 3; sA.set(4); sT.set(2); sP.set(3); clear();
    shot(ctx, V(WX, 0.9, WZ), { zoom: 0.55, hold: 7000 });
    run = false;
    for (const target of [Math.PI / 2, (3 * Math.PI) / 2]) {
      if (!ctx.alive) return;
      const t0 = t, ph0 = omegaFromT(T) * t;
      const need = (target - (ph0 % (2 * Math.PI)) + 4 * Math.PI) % (2 * Math.PI);
      await ctx.tween(1500, (k) => { t = t0 + (need / omegaFromT(T)) * k; place(); }, (k) => k);
      if (ctx.alive) sfx.beep({ f: target < Math.PI ? 950 : 600, vol: 0.5 });
      status(target < Math.PI ? 'Chốt ở ĐỈNH đĩa → bóng ở vị trí cân bằng (x = 0)' : 'Chốt ở ĐÁY đĩa → bóng lại ở x = 0', 'Lúc này chốt chuyển động theo phương ngang nhanh nhất → bóng có tốc độ lớn nhất.');
      await ctx.sleep(1600);
    }
    run = true;
    ctx.info('Kiểm tra', 'Bóng chốt đi qua <b>vị trí cân bằng</b> khi chốt ở <b>đỉnh hoặc đáy</b> đĩa (pha ±π/2): hình chiếu của bán kính lên trục x bằng 0.');
  });

  place(); wireShort(ctx.page); hint();
}

export const page87 = {
  title: 'Dao động điều hoà · hình chiếu',
  caption: ['Hình 8.7. Bóng của chốt trên đĩa quay và con lắc lò xo cùng pha', 'Chỉnh A, T, φ; Như đề: x = 4cos(2πt) cm'],
  html: T87,
  scene,
};
