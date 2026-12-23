// Chương 8 — Ôn tập lớp 10–11 · trang 8.3: công và công suất (Dạng 2).
// Mô hình: thùng hàng trên sàn gỗ có thước 0–10 m (vẽ thu nhỏ: 1 đơn vị = 5 m). Xe tời chạy phía trước thùng, trên xe có cột + cần ngang
// vươn ngược về phía thùng; ròng rọc trượt trên cần đặt sao cho dây từ móc thùng lên ròng rọc hợp với phương ngang đúng góc α (35°–90°),
// dây vắt qua ròng rọc chạy dọc cần tới tang tời ở đỉnh cột. Lực kế số nằm trên dây. Xe tời kéo ĐỀU: thùng đi 10 m trong 5 s.
// Lực F tách hai thành phần: F·cosα dọc sàn (sinh công) và F·sinα thẳng đứng (không sinh công). α = 90°: dây thẳng đứng, thùng không trượt.
// Như đề: F = 50 N, α = 60°, s = 10 m, t = 5 s → A = 250 J, 𝒫 = 50 W.
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, work, power } from './on-core.js';
import { rangeCtl, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, decal, canvas2d, canvasTex } from './mem-kit.js';
import { stopwatch } from './xc-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { V, ON, oic, so, crate, forceSensor, vec, cbox } from './on-kit.js';
import { T83 } from './on-text.js';

const B0 = 0.07, FZ = 0.45, FLOOR = 0.05, SR = 1.2, OX = -0.06, OZ = 0.0;    // trục sàn (z), bề dày sàn gỗ
const M_PER = 6.25, X0 = -1.72, SREAL = 10;    // mét / đơn vị; tâm thùng lúc đầu; quãng đường đề
const HR = 0.9, JIB = 1.35;                 // độ cao cần so với móc; khoảng cột – móc (x)
const DE = { F: 50, alpha: 60, s: 10, t: 5 };

/* ---------- Hình 8.3a ---------- */
function drawFig(cv, { F, alpha, s }) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const yF = 200;
  g.fillStyle = '#e8dcc0'; g.fillRect(20, yF, 520, 14);
  g.strokeStyle = INK2D; g.lineWidth = 2; g.beginPath(); g.moveTo(20, yF); g.lineTo(540, yF); g.stroke();
  for (let x = 24; x < 540; x += 14) { g.beginPath(); g.moveTo(x, yF + 14); g.lineTo(x + 8, yF + 4); g.stroke(); }
  const bx = 80, bw = 90, bh = 70;
  g.fillStyle = '#c99a5e'; g.fillRect(bx, yF - bh, bw, bh); g.strokeRect(bx, yF - bh, bw, bh);
  g.strokeStyle = '#8a6438'; g.beginPath(); g.moveTo(bx, yF - bh); g.lineTo(bx + bw, yF); g.stroke();
  const a = (alpha * Math.PI) / 180, hx = bx + bw, hy = yF - bh * 0.45, L = 70 + F * 1.6;
  arrow2d(g, hx, hy, hx + L * Math.cos(a), hy - L * Math.sin(a), '#c8553d', 3);
  g.setLineDash([5, 4]);
  arrow2d(g, hx, hy, hx + L * Math.cos(a), hy, '#e0892a', 2);
  arrow2d(g, hx, hy, hx, hy - L * Math.sin(a), '#7a7d82', 2);
  g.setLineDash([]);
  g.strokeStyle = INK2D; g.lineWidth = 1.5; g.beginPath(); g.arc(hx, hy, 34, -a, 0); g.stroke();
  g.fillStyle = INK2D; g.font = 'italic 700 16px "Be Vietnam Pro"'; g.fillText(`α = ${alpha}°`, hx + 38, hy - 8);
  g.fillStyle = '#c8553d'; g.fillText(`F = ${F} N`, hx + L * Math.cos(a) + 8, hy - L * Math.sin(a) + 4);
  g.fillStyle = '#b8651f'; g.font = 'italic 700 14px "Be Vietnam Pro"'; g.fillText('F·cosα', hx + L * Math.cos(a) * 0.5, hy + 24);
  g.fillStyle = '#6b6f75'; g.fillText('F·sinα', hx - 58, hy - L * Math.sin(a) * 0.6);
  arrow2d(g, bx, yF + 32, bx + 380, yF + 32, INK2D, 1.6);
  g.fillStyle = INK2D; g.font = 'italic 700 15px "Be Vietnam Pro"'; g.fillText(`s = ${s} m`, bx + 160, yF + 28);
}

/** Xe tời có cột và cần ngang vươn về phía −x. Gốc ở đáy, tâm trục bánh trước? → gốc tại chân cột. pulley(D): đặt ròng rọc cách cột D. */
function craneTruck() {
  const obj = new THREE.Group();
  const ch = rbox(0.8, 0.14, 0.5, 0.03, 0xe0a92a); ch.position.set(0.22, 0.09, 0); obj.add(ch);
  const cab = rbox(0.26, 0.3, 0.46, 0.04, 0xe0a92a); cab.position.set(0.46, 0.23, 0); obj.add(cab);
  const win = rbox(0.16, 0.14, 0.47, 0.02, 0x9cc0d4, { crease: 0 }); win.position.set(0.48, 0.33, 0); obj.add(win);
  const box = rbox(0.22, 0.18, 0.4, 0.02, 0x5a6068); box.position.set(0.17, 0.23, 0); obj.add(box);
  const t = decal('XE TỜI', { h: 0.06, color: '#3a2f24', weight: 900 }); t.position.set(0.17, 0.32, 0.201); obj.add(t);
  const wheels = [];
  [[-0.05, 1], [-0.05, -1], [0.48, 1], [0.48, -1]].forEach(([x, s]) => {
    const w = new THREE.Group(); w.position.set(x, 0.08, s * 0.27); obj.add(w);
    const ty = disc(0.08, 0.07, 0x2a2725, { seg: 24, y0: -0.035 }); ty.rotation.x = Math.PI / 2; w.add(ty);
    const hb = disc(0.04, 0.074, 0xc8cdd2, { seg: 14, y0: -0.037 }); hb.rotation.x = Math.PI / 2; w.add(hb);
    wheels.push(w);
  });
  const mast = rbox(0.08, 1.1, 0.08, 0.015, 0xc8553d); mast.position.set(0, 0.23, 0); obj.add(mast);
  [0.45, 0.8].forEach((y) => { const br = cbox(0.03, 0.03, 0.16, 0.008, 0xa8432f); br.position.set(0, y, 0); obj.add(br); });
  const jib = cbox(JIB + 0.2, 0.07, 0.07, 0.015, 0xc8553d); obj.add(jib);
  const stay = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x4a4f57 })); obj.add(stay);
  const drum = new THREE.Group(); obj.add(drum);
  const dr = disc(0.06, 0.16, 0xc9b98f, { seg: 20, y0: -0.08 }); dr.rotation.x = Math.PI / 2; drum.add(dr);
  [-0.09, 0.09].forEach((z) => { const f = disc(0.09, 0.02, 0x4a4f57, { seg: 20, y0: -0.01 }); f.rotation.x = Math.PI / 2; f.position.z = z; drum.add(f); });
  const motor = disc(0.06, 0.16, 0x5d7c99, { seg: 18 }); motor.rotation.x = Math.PI / 2; obj.add(motor);
  const pul = new THREE.Group(); obj.add(pul);
  const cr = cbox(0.12, 0.05, 0.12, 0.012, 0x4a4f57); cr.position.y = 0.0; pul.add(cr);
  const sheave = disc(0.055, 0.03, 0x8d949b, { seg: 20, y0: -0.015 }); sheave.rotation.x = Math.PI / 2; sheave.position.y = -0.09; pul.add(sheave);
  [-1, 1].forEach((s) => { const p = cbox(0.02, 0.1, 0.012, 0.004, 0x4a4f57); p.position.set(0, -0.05, s * 0.03); pul.add(p); });
  let topY = 1.3;
  const setTop = (y) => {   // y = độ cao cần (cục bộ)
    topY = y;
    mast.scale.y = (y - 0.23 + 0.04) / 1.1;
    jib.position.set(-(JIB + 0.2) / 2 + 0.1, y, 0);
    drum.position.set(0.0, y + 0.13, 0.0); motor.position.set(0.1, y + 0.13 - 0.06, 0.0); motor.visible = true;
    const a = V(0.04, y + 0.05, 0), b = V(-JIB + 0.1, y + 0.04, 0), d = b.clone().sub(a);
    stay.visible = false;
  };
  return {
    obj, wheels, drum, pul, setTop,
    sheaveAt: (D) => V(-D, topY - 0.09, 0),
    pulley(D) { pul.position.set(-D, topY - 0.035, 0); },
  };
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const rig = new THREE.Group();
  const W2 = (p) => V(p.x * SR + OX, p.y * SR + B0 * (1 - SR), p.z * SR + OZ);
  // ---- sàn gỗ + thước ----
  const fl = rbox(4.1, FLOOR, 0.9, 0.02, 0xb98a52, { crease: 0 }); fl.position.set(0.05, B0, FZ); rig.add(fl);
  for (let i = 0; i < 4; i++) { const sl = rbox(4.1, 0.003, 0.006, 0.002, 0x8a6438, { crease: 0, edge: false, shadow: false }); sl.position.set(0.05, B0 + FLOOR, FZ - 0.33 + i * 0.22); rig.add(sl); }
  const [rc, rg] = canvas2d(2400, 120);
  rg.fillStyle = '#f2ead6'; rg.fillRect(0, 0, 2400, 120); rg.fillStyle = '#2a2d33'; rg.strokeStyle = '#2a2d33'; rg.textAlign = 'center';
  const RX = (m) => 60 + (m / 11) * 2280;
  for (let m = 0; m <= 11; m += 0.5) { const x = RX(m), big = m % 1 === 0; rg.lineWidth = big ? 5 : 3; rg.beginPath(); rg.moveTo(x, 0); rg.lineTo(x, big ? 50 : 30); rg.stroke(); if (big) { rg.font = '700 46px "JetBrains Mono"'; rg.fillText(`${m}`, x, 104); } }
  rg.font = 'italic 700 40px "Be Vietnam Pro"'; rg.textAlign = 'right'; rg.fillText('m', 2390, 104);
  // thước: 0 m ở mép trước thùng lúc đầu (R0); 12 m ứng với 2,4 đơn vị; canvas: 60 px ↔ 0 m, 2340 px ↔ 12 m
  const R0 = X0 + 0.3, RW = ((11 / M_PER) * 2400) / 2280;
  const rul = new THREE.Mesh(new THREE.PlaneGeometry(RW, 0.12), new THREE.MeshBasicMaterial({ map: canvasTex(rc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  rul.rotation.x = -Math.PI / 2; rul.position.set(R0 - (60 / 2400) * RW + RW / 2, B0 + FLOOR + 0.002, FZ + 0.37); rul.raycast = () => {}; rig.add(rul);

  // ---- thùng hàng + xe tời ----
  const cr = crate({ w: 0.6, h: 0.46, d: 0.5 }); cr.obj.position.set(X0, B0 + FLOOR, FZ); rig.add(cr.obj);
  const hook0 = () => cr.hook.clone().add(cr.obj.position);
  const tk = craneTruck(); rig.add(tk.obj);
  const fsn = forceSensor(); fsn.obj.scale.setScalar(0.9); rig.add(fsn.obj);
  const ropeMat = new THREE.MeshBasicMaterial({ color: 0x6b5a3a });
  const mkRope = () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6).translate(0, 0.5, 0), ropeMat); m.raycast = () => {}; rig.add(m); return m; };
  const r1 = mkRope(), r2 = mkRope(), r3 = mkRope(), r4 = mkRope(), r5 = mkRope();
  const seg = (m, a, b) => { const d = b.clone().sub(a); m.position.copy(a); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.scale.y = Math.max(0.001, d.length()); };

  // ---- vectơ ----
  const aF = vec(ON.force, { r: 0.022, head: 0.1 }), aC = vec(ON.acc, { r: 0.018, head: 0.085 }), aS = vec(0x7a7d82, { r: 0.018, head: 0.085 });
  [aF, aC, aS].forEach((a) => rig.add(a));
  const rCos = readout('F·cosα = 25 N', V(0, 1, 1), V(0, 0.5, 1), { color: '#b8651f', minChars: 13, h: 0.11 }); rig.add(rCos.obj);

  // ---- đồng hồ bấm giây + bảng số ----
  const sw = stopwatch({ r: 0.2 }); sw.obj.position.set(-1.85, B0, -0.55); sw.obj.scale.setScalar(1.15); rig.add(sw.obj);
  rig.scale.setScalar(SR); rig.position.set(OX, B0 * (1 - SR), OZ); ctx.add(rig);
  let figSt = null;
  const card = paperCard(2.6, 0.85, { px: 1200, fig: { title: 'Bảng số đo của lần kéo', paint: (b) => {
    const st = figSt; if (!st) return;
    b.innerHTML = kvHTML([['Lực kéo F', `${fix(st.F, 0)} N`, '#c8553d'], ['Góc α', `${st.alpha}°`, '#c8553d'], ['Quãng đường s', `${fix(st.s, 1)} m`, '#2f6fb0'], ['Thời gian t', `${fix(st.t, 1)} s`, '#2f6fb0'],
      ['A = F·s·cosα', `${fix(st.A, 0)} J`], ['𝒫 = A/t', st.t > 0.05 ? `${fix(st.A / st.t, 1)} W` : '— W']])
      + '<div class="fig-note">Sàn vẽ thu nhỏ: mỗi vạch lớn = 1 m.</div>';
  } } });
  card.obj.position.set(0.25, 0.003, 2.42); ctx.add(card.obj);
  const paintBoard = (st) => (figSt = st, card.draw((g, w, h) => {
    g.fillStyle = '#2a2d33'; g.font = '800 40px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Bảng số đo của lần kéo', 30, 34); g.save(); g.translate(0, 26);
    g.font = '700 46px "JetBrains Mono"'; g.textAlign = 'left'; g.textBaseline = 'middle';
    const rows = [['F', `${fix(st.F, 0)} N`, '#c8553d'], ['α', `${st.alpha}°`, '#c8553d'], ['s', `${fix(st.s, 1)} m`, '#2f6fb0'], ['t', `${fix(st.t, 1)} s`, '#2f6fb0']];
    rows.forEach(([k, v, c], i) => { const x = 30 + (i % 2) * 330, y = 60 + Math.floor(i / 2) * 80; g.fillStyle = '#6b6f75'; g.fillText(k + ' =', x, y); g.fillStyle = c; g.fillText(v, x + 92, y); });
    g.strokeStyle = '#cfc6b2'; g.lineWidth = 3; g.beginPath(); g.moveTo(720, 30); g.lineTo(720, 175); g.stroke();
    g.fillStyle = '#6b6f75'; g.fillText('A = F·s·cosα', 750, 60); g.fillStyle = '#2a2d33'; g.font = '800 58px "JetBrains Mono"'; g.fillText(`${fix(st.A, 0)} J`, 750, 140);
    g.font = '700 46px "JetBrains Mono"'; g.fillStyle = '#6b6f75'; g.fillText('𝒫 =', 30, 236); g.fillStyle = '#2a2d33'; g.font = '800 54px "JetBrains Mono"'; g.fillText(st.t > 0.05 ? `${fix(st.A / st.t, 1)} W` : '— W', 130, 236);
    g.font = '600 32px "Be Vietnam Pro"'; g.fillStyle = '#6b6f75'; g.fillText('sàn vẽ thu nhỏ: mỗi vạch lớn = 1 m', 560, 236); g.restore();
  }, JSON.stringify(st)));

  /* ---------- trạng thái ---------- */
  let F = 50, alpha = 60, busy = false, s = 0, t = 0;
  const fig = ctx.page.querySelector('#on-c-fig');
  const redraw = () => { if (fig) drawFig(fig, { F, alpha, s: SREAL }); };
  const status = (h, b) => ctx.status(`<div class="st-op">${h}</div>${b}`);
  function place() {
    const h = hook0(), a = (alpha * Math.PI) / 180;
    const D = alpha >= 89.9 ? 0 : HR / Math.tan(a);
    const top = h.y + HR + 0.035 + 0.09;            // độ cao cần (đáy ròng rọc ở h.y + HR)
    tk.obj.position.set(h.x + JIB, B0 + FLOOR, FZ);
    tk.setTop(top - (B0 + FLOOR)); tk.pulley(JIB - D);
    const sh = V(h.x + D, h.y + HR, FZ);             // điểm dây chạm ròng rọc
    // lực kế trên đoạn dây xiên, cách móc 0,32
    const dir = sh.clone().sub(h).normalize();
    const SD = 0.6;                                  // lực kế cách móc 0,6 dọc dây (để cụm vectơ ở móc không che màn hình)
    const pS = h.clone().addScaledVector(dir, SD);
    fsn.obj.position.copy(pS); fsn.obj.quaternion.setFromUnitVectors(V(1, 0, 0), dir);
    seg(r1, h, h.clone().addScaledVector(dir, SD - 0.21));
    seg(r2, h.clone().addScaledVector(dir, SD + 0.21), sh);
    // dây vắt qua đỉnh ròng rọc, chạy ngay dưới cần về cột, vòng ra trước cần rồi lên tang (không xuyên cần)
    const mastX = tk.obj.position.x, yU = top - 0.07, zF = FZ + 0.075;
    seg(r3, V(sh.x + 0.05, yU, FZ), V(mastX - 0.07, yU, FZ));
    seg(r4, V(mastX - 0.07, yU, FZ), V(mastX - 0.07, yU, zF));
    seg(r5, V(mastX - 0.07, yU, zF), V(mastX - 0.07 + 0.01, top + 0.13 + 0.03, zF));
    // vectơ tại móc
    const L = 0.2 + F * 0.007, vert = alpha >= 89.9;
    aF.set(h.clone().add(V(0, 0, 0.32)), h.clone().add(V(L * Math.cos(a), L * Math.sin(a), 0.32)));
    aC.set(h.clone().add(V(0, 0, 0.32)), h.clone().add(V(L * Math.cos(a), 0, 0.32)));
    if (vert) aS.visible = false; else aS.set(h.clone().add(V(0, 0, 0.32)), h.clone().add(V(0, L * Math.sin(a), 0.32)));
    rCos.obj.visible = !vert;
    rCos.set(`F·cosα = ${fix(F * Math.cos(a), 1)} N`);
    rCos.at(h.clone().add(V(0.3, -0.42, 0.45))); rCos.move(h.clone().add(V(L * Math.cos(a) * 0.6, 0, 0.32)));
    fsn.show(`${fix(F, 1)} N`);
  }
  const board = () => paintBoard({ F, alpha, s, t, A: work(F, s, alpha) });
  function hint() {
    status(`F = ${fix(F, 0)} N, α = ${alpha}° → thành phần dọc sàn F·cosα = ${fix(F * Math.cos((alpha * Math.PI) / 180), 1)} N`, `Kéo thùng đi 10 m: A = F·s·cosα = ${fix(work(F, SREAL, alpha), 0)} J. Bấm "Kéo thùng 10 m".`);
  }
  async function back() {
    if (s < 1e-3) { s = 0; t = 0; sw.set(0); board(); return; }
    const x1 = cr.obj.position.x;
    await ctx.tween(800, (k) => { cr.obj.position.x = x1 + (X0 - x1) * k; place(); });
    s = 0; t = 0; sw.set(0); board();
  }
  async function pull(tTot = DE.t) {
    await back();
    if (!ctx.alive) return null;
    const vertical = alpha >= 89.9;
    shot(ctx, W2(V(-0.6, 0.7, FZ)), { zoom: 0.6, hold: 0 });
    sfx.twang({ vol: 0.5 });
    if (vertical) {
      status('Dây thẳng đứng (α = 90°): thùng không trượt dọc sàn', 'Lực kéo vuông góc với phương ngang nên không có thành phần dọc sàn: F·cos90° = 0.');
      await ctx.tween(2500, (k) => { t = tTot * k; sw.set(t); board(); cr.obj.position.y = B0 + FLOOR + 0.006 * Math.sin(k * 40) * (1 - k); place(); }, (k) => k);
      if (ctx.alive) sfx.stopwatch({ vol: 0.5 });
      cr.obj.position.y = B0 + FLOOR;
      ctx.sleep(1500).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
      return { A: 0 };
    }
    const motor = loop(ctx, 'motor', { rpm: (SREAL / M_PER) * 3 * 60 / (2 * Math.PI * tTot), vol: 0.35 });
    await ctx.tween(tTot * 1000, (k) => {
      const nx = X0 + (SREAL / M_PER) * k, dx = nx - cr.obj.position.x;
      cr.obj.position.x = nx; s = SREAL * k; t = tTot * k;
      tk.wheels.forEach((w) => { w.rotation.z -= dx / 0.08; }); tk.drum.rotation.z += dx * 3;
      sw.set(t); board(); place();
    }, (k) => k);
    motor.stop();
    if (ctx.alive) sfx.stopwatch({ vol: 0.5 });
    s = SREAL; t = tTot; board();
    ctx.sleep(1500).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
    return { A: work(F, SREAL, alpha), P: power(work(F, SREAL, alpha), tTot) };
  }
  // đổi dữ kiện thì kết quả lần kéo cũ không còn đúng: đưa thùng về vạch 0, xoá đồng hồ
  function resetRun() { cr.obj.position.x = X0; s = 0; t = 0; sw.set(0); }
  async function go(fn) { if (busy) return; busy = true; sF.disable(true); sA.disable(true); try { await fn(); } finally { busy = false; sF.disable(false); sA.disable(false); } }
  const sF = rangeCtl({ label: 'F', min: 20, max: 80, step: 5, value: F, unit: 'N', onInput: (v) => { if (busy) return; F = v; resetRun(); place(); board(); redraw(); hint(); } });
  const sA = rangeCtl({ label: 'α', min: 35, max: 90, step: 5, value: alpha, unit: '°', onInput: (v) => { if (busy) return; alpha = v; resetRun(); place(); board(); redraw(); hint(); so.tick(); } });

  ctx.controls([
    { label: oic('crate', 'Kéo thùng 10 m'), primary: true, onClick: () => go(async () => {
      const r = await pull();
      if (!r) return;
      if (alpha < 89.9) status(`A = ${fix(F, 0)} · 10 · cos${alpha}° = ${fix(r.A, 0)} J; 𝒫 = ${fix(r.A, 0)}/5 = ${fix(r.P, 1)} W`, 'Chỉ thành phần F·cosα (mũi tên cam dọc sàn) sinh công; thành phần F·sinα (mũi tên xám) vuông góc với dịch chuyển nên không sinh công.');
    }) },
    { label: oic('target', 'Như đề: 50 N, 60°'), onClick: () => go(async () => {
      F = 50; alpha = 60; sF.set(50); sA.set(60); place(); redraw(); board();
      const r = await pull();
      if (!r) return;
      ctx.info('Như đề (Dạng 2)', 'A = F·s·cosα = 50 · 10 · cos60° = <b>250 J</b><br>𝒫 = A/t = 250/5 = <b>50 W</b>');
      so.done();
    }) },
    { label: oic('reset', 'Đưa thùng về'), onClick: () => go(back) },
    sF, sA,
  ]);
  ctx.runs.goc90 = () => go(async () => {
    alpha = 90; sA.set(90); place(); redraw(); board();
    const r = await pull();
    if (!r) return;
    ctx.info('Kiểm tra', 'α = 90° → cos90° = 0 → <b>A = 0 J</b>. Lực vuông góc với hướng dịch chuyển không sinh công.');
  });

  place(); board(); redraw();
  wireShort(ctx.page);
  hint();
}

export const page83 = {
  title: 'Công và công suất',
  caption: ['Hình 8.3. Xe tời kéo thùng hàng bằng dây xiên góc α', 'Chỉnh F, α rồi Kéo thùng 10 m; Như đề: 50 N, 60°'],
  html: T83,
  scene,
};
