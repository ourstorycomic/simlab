// Chương 8 — Ôn tập lớp 10–11 · trang 8.9: đọc đồ thị hình sin (Dạng 7).
// Mô hình: máy ghi dao động — con lắc lò xo treo trên giá (bên phải), bút gắn ở quả nặng tì lên băng giấy đứng chạy sang TRÁI
// → nét vẽ là đồ thị x–t với thời gian tăng từ trái sang phải (trục x hướng LÊN). Băng giấy vẽ trên canvas (lưới, trục, nét bút, thước đo).
// Phát chậm ×10 (băng chạy 5 đơn vị mỗi giây thật). Công cụ đo: Đo A (thước từ trục tới đỉnh), Đo T (giữa hai đỉnh liên tiếp), đọc x(0).
// Như đề: A = 4 cm, hai đỉnh liên tiếp cách 0,2 s, x(0) = 2 cm đang tăng → x = 4cos(10πt − π/3) cm.
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, shm, piTxt, omegaFromT, phaseFromX0 } from './on-core.js';
import { rangeCtl, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, decal } from './mem-kit.js';
import { screenMesh } from './sd-kit.js';
import { V, ON, oic, so, coilSpring, cbox } from './on-kit.js';
import { T89 } from './on-text.js';

const B0 = 0.07, UC = 0.11, SLOW = 10, VP = 5;            // đơn vị/cm; phát chậm; tốc độ băng (đơn vị/giây thật)
const BW = 3.3, BH = 1.3, BX = -0.45, BY = 1.05, BZ = 0.15;   // băng giấy (tâm)
const PX = 1.05;                                             // vị trí bút (x trang)
const YEQ = BY;                                              // VTCB của bút
const PHI = [-2, -3, -6, 0, 6, 3, 2, 1];
const phiOf = (i) => (PHI[i] === 0 ? 0 : Math.PI / PHI[i]);
const TS = [0.2, 0.4, 0.5, 1];
const DE = { A: 4, T: 0.2, x0: 2 };

/* ---------- Hình 8.9a: đồ thị như trong đề ---------- */
function drawFig(cv, { A, T, phi }) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const X0 = 60, X1 = 530, yc = 125, R = 80, tMax = 2.25 * T;
  const X = (t) => X0 + ((X1 - X0) * t) / tMax, Y = (x) => yc - (R * x) / A;
  g.strokeStyle = '#ddd4c2'; g.lineWidth = 1;
  for (let k = 1; k * T / 4 <= tMax; k++) { g.beginPath(); g.moveTo(X((k * T) / 4), 28); g.lineTo(X((k * T) / 4), 222); g.stroke(); }
  arrow2d(g, X0, 226, X0, 18, INK2D, 1.6); arrow2d(g, X0, yc, X1 + 18, yc, INK2D, 1.6);
  g.fillStyle = INK2D; g.font = 'italic 700 14px "Be Vietnam Pro"'; g.fillText('x (cm)', X0 + 6, 22); g.fillText('t (s)', X1 - 6, yc + 20);
  g.setLineDash([5, 4]); g.strokeStyle = '#9a9283'; [A, -A, A / 2].forEach((x) => { g.beginPath(); g.moveTo(X0, Y(x)); g.lineTo(X1, Y(x)); g.stroke(); }); g.setLineDash([]);
  g.font = '600 12px "JetBrains Mono"'; g.textAlign = 'right'; g.fillText(fix(A, 0), X0 - 5, Y(A) + 4); g.fillText('−' + fix(A, 0), X0 - 5, Y(-A) + 4); g.fillText(fix(A / 2, 0), X0 - 5, Y(A / 2) + 4); g.fillText('0', X0 - 5, yc + 4);
  g.textAlign = 'center'; for (let k = 1; k * T / 2 <= tMax; k++) g.fillText(fix((k * T) / 2, 2), X((k * T) / 2), yc + 16);
  g.strokeStyle = '#2f5a9a'; g.lineWidth = 2.6; g.beginPath();
  for (let i = 0; i <= 300; i++) { const t = (tMax * i) / 300, x = A * Math.cos((2 * Math.PI / T) * t + phi); i ? g.lineTo(X(t), Y(x)) : g.moveTo(X(t), Y(x)); } g.stroke();
  g.fillStyle = '#c8553d'; g.beginPath(); g.arc(X(0), Y(A * Math.cos(phi)), 5, 0, 7); g.fill();
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  // ---- băng giấy đứng: khung, hai trục lăn, mặt giấy canvas ----
  const fr = new THREE.Group(); fr.position.set(BX, 0, BZ); ctx.add(fr);
  [-1, 1].forEach((s) => {
    const leg = rbox(0.08, BY + BH / 2 + 0.05 - B0, 0.08, 0.015, 0x4a4f57); leg.position.set(s * (BW / 2 + 0.12), B0, -0.02); fr.add(leg);
    const roller = disc(0.07, BH + 0.08, 0xe7dfcc, { seg: 24, y0: -(BH + 0.08) / 2 }); roller.position.set(s * (BW / 2 + 0.04), BY, 0.0); fr.add(roller);
    const foot = rbox(0.3, 0.04, 0.5, 0.012, 0x4a4f57); foot.position.set(s * (BW / 2 + 0.12), B0, 0.05); fr.add(foot);
  });
  const backing = rbox(BW + 0.1, BH + 0.06, 0.03, 0.01, 0x6c737b); backing.position.set(0, BY - (BH + 0.06) / 2, -0.03); fr.add(backing);
  const paper = screenMesh(BW, BH, 1500); paper.position.set(0, BY, 0.0); fr.add(paper);
  const tt = decal('MÁY GHI DAO ĐỘNG · băng giấy chạy sang trái', { h: 0.05, color: '#e9e4d8', weight: 800 }); tt.position.set(0, BY + BH / 2 + 0.06, 0.0); fr.add(tt);
  // ---- giá treo + lò xo + quả nặng + bút ----
  const gx = PX + 0.66, MZ = BZ + 0.66;
  const base = rbox(0.5, 0.05, 0.6, 0.02, 0x4a4f57); base.position.set(gx, B0, MZ); ctx.add(base);
  const post = rbox(0.06, 2.05, 0.06, 0.012, P.steel); post.position.set(gx, B0 + 0.05, MZ); ctx.add(post);
  const arm = cbox(0.66, 0.05, 0.05, 0.012, P.steel); arm.position.set(gx - 0.31, B0 + 2.05, MZ); ctx.add(arm);
  const clamp = cbox(0.1, 0.1, 0.1, 0.015, 0x34302d); clamp.position.set(gx, B0 + 2.05, MZ); ctx.add(clamp);
  const sp = coilSpring({ r: 0.06, wire: 0.009, turns: 16 }); sp.rotation.z = -Math.PI / 2; sp.position.set(PX, B0 + 2.02, MZ); ctx.add(sp);
  const mass = new THREE.Group(); ctx.add(mass);
  const mBody = disc(0.14, 0.24, 0xc8553d, { seg: 28, y0: -0.12 }); mass.add(mBody);
  const mHook = disc(0.015, 0.06, P.steel, { seg: 10 }); mHook.position.y = 0.12; mass.add(mHook);
  const mTag = decal('m', { h: 0.1, color: '#f6efe2', weight: 900, italic: true }); mTag.position.set(0, 0, 0.142); mass.add(mTag);
  const PL = MZ - BZ - 0.14;     // tay bút từ mặt sau quả nặng tới gần giấy; đầu bút chạm đúng mặt giấy (z = BZ)
  const penArm = cbox(0.03, 0.03, PL, 0.008, 0x34302d); penArm.position.set(0, 0, -0.14 - PL / 2 + 0.06); mass.add(penArm);
  const pen = disc(0.02, 0.12, 0x2f5a9a, { seg: 12 }); pen.rotation.x = Math.PI / 2; pen.position.set(0, 0, BZ + 0.006 - MZ); mass.add(pen);
  const yRest = YEQ;                          // tâm quả nặng = độ cao bút

  /* ---------- trạng thái + vẽ băng ---------- */
  let A = 4, iT = 0, pI = 1, t = 0, run = true, busy = false, marks = null, hum = null;
  const pts = [];                             // [tThật, x]
  const fig = ctx.page.querySelector('#on-i-fig');
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  const T = () => TS[iT];
  const W = paper.W, H = paper.H;
  const penPx = ((PX - (BX - BW / 2)) / BW) * W;
  const pps = () => (penPx * 0.9) / (2.2 * T());   // điểm ảnh trên 1 s thật: băng luôn chứa 2,2 chu kì
  const Ypx = (x) => H / 2 - ((x * UC) / BH) * H;
  function paint() {
    paper.paint((g) => {
      g.fillStyle = '#f8f4ea'; g.fillRect(0, 0, W, H);
      g.strokeStyle = '#e3dccb'; g.lineWidth = 2;
      for (let cm = -5; cm <= 5; cm++) { g.beginPath(); g.moveTo(0, Ypx(cm)); g.lineTo(W, Ypx(cm)); g.stroke(); }
      // vạch thời gian chạy theo băng: mỗi 0,05 s
      const step = T() / 4, tEnd = t, pxPerS = pps();
      g.strokeStyle = '#e3dccb';
      for (let k = Math.floor((tEnd - penPx / pxPerS) / step); k * step <= tEnd; k++) { const x = penPx - (tEnd - k * step) * pxPerS; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
      g.strokeStyle = '#2a2d33'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, H / 2); g.lineTo(W, H / 2); g.stroke();
      g.fillStyle = '#6b6f75'; g.font = '700 30px "JetBrains Mono"'; g.textAlign = 'left';
      [-4, -2, 2, 4].forEach((cm) => g.fillText(`${cm > 0 ? '+' : '−'}${Math.abs(cm)} cm`, 40, Ypx(cm) + 10));
      // nét bút
      g.strokeStyle = '#2f5a9a'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath();
      let first = true;
      for (const [tp, x] of pts) { const px = penPx - (t - tp) * pxPerS; if (px < -10) continue; first ? g.moveTo(px, Ypx(x)) : g.lineTo(px, Ypx(x)); first = false; }
      g.stroke();
      if (marks) marks(g, (tp) => penPx - (t - tp) * pxPerS, Ypx);
    });
  }
  function place() {
    const s = shm(A, omegaFromT(T()), phiOf(pI), t);
    mass.position.set(PX, yRest + s.x * UC, MZ);
    sp.setLen(B0 + 2.02 - (mass.position.y + 0.15));
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (run) { t += dt / SLOW * (T() / 0.2); const s = shm(A, omegaFromT(T()), phiOf(pI), t); pts.push([t, s.x]); while (pts.length && (t - pts[0][0]) * pps() > penPx + 20) pts.shift(); }
    place(); paint();
  });
  const clear = () => { pts.length = 0; marks = null; };
  const redraw = () => { if (fig) drawFig(fig, { A, T: T(), phi: phiOf(pI) }); };
  async function go(fn) { if (busy) return; busy = true; [sA, sT, sP].forEach((s) => s.disable(true)); try { await fn(); } finally { busy = false; [sA, sT, sP].forEach((s) => s.disable(false)); } }
  const sA = rangeCtl({ label: 'A', min: 1, max: 5, step: 0.5, value: A, unit: 'cm', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; A = v; clear(); redraw(); hint(); } });
  const sT = rangeCtl({ label: 'T', min: 0, max: TS.length - 1, step: 1, value: iT, unit: 's', show: (i) => fix(TS[i], 1), onInput: (v) => { if (busy) return; iT = v; clear(); redraw(); hint(); } });
  const sP = rangeCtl({ label: 'φ', min: 0, max: PHI.length - 1, step: 1, value: pI, show: (i) => piTxt(phiOf(i)), onInput: (v) => { if (busy) return; pI = v; clear(); redraw(); hint(); } });
  function hint() { status(`Đang ghi: A = ${fix(A, 1)} cm, T = ${fix(T(), 1)} s, φ = ${piTxt(phiOf(pI))}`, `Băng chạy sang trái nên thời gian tăng từ trái sang phải (phát chậm ×${SLOW}). Dùng Đo A, Đo T để đọc đồ thị.`); }
  let runBtn;
  const setRun = (v) => { run = v; runBtn.innerHTML = run ? oic('pause', 'Dừng băng') : oic('play', 'Chạy băng'); };
  /** ghi đúng 2,2 chu kì từ t = 0 rồi dừng băng */
  async function record() {
    clear(); t = 0; setRun(false); pts.push([0, shm(A, omegaFromT(T()), phiOf(pI), 0).x]);
    shot(ctx, V(0.2, 1.0, BZ), { zoom: 0.7, hold: 0 });
    hum = loop(ctx, 'motor', { rpm: 180, vol: 0.3 });
    const tEnd = 2.2 * T();
    setRun(true);
    while (ctx.alive && t < tEnd) await ctx.sleep(40);
    setRun(false); hum.stop();
    return tEnd;
  }
  const peakT = (k) => { const w = omegaFromT(T()), ph = phiOf(pI); let tp = (-ph / w) % T(); if (tp < 0) tp += T(); return tp + k * T(); };
  function measureA() {
    if (ctx.alive) sfx.pitchOf((A - 1) / 4, { vol: 0.55 });
    const tp = peakT(0);
    marks = (g, X, Y) => {
      g.strokeStyle = '#c8553d'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(tp), Y(0)); g.lineTo(X(tp), Y(A)); g.stroke();
      [0, A].forEach((x) => { g.beginPath(); g.moveTo(X(tp) - 18, Y(x)); g.lineTo(X(tp) + 18, Y(x)); g.stroke(); });
      g.fillStyle = '#c8553d'; g.font = '800 40px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(`A = ${fix(A, 1)} cm`, X(tp) + 24, Y(A / 2));
    };
  }
  function measureT() {
    if (ctx.alive) sfx.pitchOf((T() - TS[0]) / (TS.at(-1) - TS[0]), { vol: 0.55 });
    const t1 = peakT(0), t2 = peakT(1);
    marks = (g, X, Y) => {
      g.strokeStyle = '#2f6fb0'; g.lineWidth = 5; const y = Y(A) - 24;
      g.beginPath(); g.moveTo(X(t1), y); g.lineTo(X(t2), y); g.stroke();
      [t1, t2].forEach((tp) => { g.beginPath(); g.moveTo(X(tp), y - 16); g.lineTo(X(tp), Y(A) + 6); g.stroke(); });
      g.fillStyle = '#2f6fb0'; g.font = '800 40px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(`T = ${fix(t2 - t1, 2)} s`, (X(t1) + X(t2)) / 2, y - 24);
    };
  }
  function markT0() {
    const x0 = shm(A, omegaFromT(T()), phiOf(pI), 0).x, rising = shm(A, omegaFromT(T()), phiOf(pI), 0).v > 0;
    marks = (g, X, Y) => {
      g.fillStyle = '#c8553d'; g.beginPath(); g.arc(X(0), Y(x0), 14, 0, 7); g.fill();
      g.strokeStyle = '#c8553d'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(X(0), Y(x0)); g.lineTo(X(0) - 60, Y(x0)); g.stroke(); g.setLineDash([]);
      g.beginPath(); g.moveTo(X(0) + 20, Y(x0)); g.lineTo(X(0) + 70, Y(x0) + (rising ? -50 : 50)); g.stroke();
      g.fillStyle = '#c8553d'; g.font = '800 38px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(`t = 0: x = ${fix(x0, 1)} cm, đang ${rising ? 'tăng' : 'giảm'}`, X(0) + 80, Y(x0) + (rising ? -40 : 70));
    };
  }
  const btns = ctx.controls([
    { label: oic('pause', 'Dừng băng'), primary: true, onClick: () => { if (busy) return; setRun(!run); sfx.toggle(run); } },
    { label: oic('pen', 'Ghi 2 chu kì'), onClick: () => go(async () => { await record(); status('Đã ghi xong từ t = 0', 'Bấm Đo A, Đo T để đọc biên độ và chu kì trên băng.'); ctx.sleep(800).then(() => { if (!busy) ctx.unfocus(); }); }) },
    { label: oic('ruler', 'Đo A'), onClick: () => { if (busy) return; setRun(false); measureA(); status(`Biên độ = độ cao đỉnh so với trục: A = ${fix(A, 1)} cm`, 'Đo từ đường VTCB (trục giữa) tới đỉnh.'); } },
    { label: oic('ruler', 'Đo T'), onClick: () => { if (busy) return; setRun(false); measureT(); status(`Chu kì = khoảng cách hai đỉnh liên tiếp: T = ${fix(T(), 2)} s`, `ω = 2π/T = ${fix(omegaFromT(T()), 2)} rad/s.`); } },
    { label: oic('target', 'Như đề'), onClick: () => go(async () => {
      A = 4; iT = 0; pI = 1; sA.set(4); sT.set(0); sP.set(1); redraw();
      status('Như đề: A = 4 cm, hai đỉnh cách 0,2 s, x(0) = 2 cm và đang tăng', 'Ghi từ t = 0 rồi đọc A, T, φ trên băng.');
      await record();
      measureA(); await ctx.sleep(1600); measureT(); await ctx.sleep(1600); markT0(); so.done();
      ctx.info('Như đề (Dạng 7)', 'A = <b>4 cm</b>; T = 0,2 s → ω = 2π/0,2 = <b>10π rad/s</b><br>t = 0: x = 2 = 4cosφ → cosφ = 1/2; đang <b>tăng</b> → <b>φ = −π/3</b><br>x = 4cos(10πt − π/3) cm');
      ctx.sleep(1200).then(() => { if (!busy) ctx.unfocus(); });
    }) },
    sA, sT, sP,
  ]);
  runBtn = btns[0];
  ctx.runs.phaban = () => go(async () => {
    A = 4; iT = 0; pI = 1; sA.set(4); sT.set(0); sP.set(1); redraw();
    await record(); markT0(); so.done();
    const phi = phaseFromX0(2, 4, true);
    ctx.info('Kiểm tra', `x(0) = 2 cm = A/2 và nét bút <b>đi lên</b> ngay sau t = 0 → φ = <b>${piTxt(phi)}</b>.`);
  });
  setRun(true); place(); redraw(); wireShort(ctx.page); hint();
}

export const page89 = {
  title: 'Đọc đồ thị hình sin',
  caption: ['Hình 8.9. Máy ghi dao động: bút vẽ x–t lên băng giấy', 'Ghi 2 chu kì, Đo A, Đo T; Như đề: tìm φ'],
  html: T89,
  scene,
};
