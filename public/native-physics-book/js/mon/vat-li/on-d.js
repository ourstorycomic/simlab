// Chương 8 — Ôn tập lớp 10–11 · trang 8.4: động năng, thế năng, bảo toàn cơ năng (Dạng 3).
// Mô hình: tháp thả vật — cột nhôm có thước 0–5 m (vẽ thu nhỏ: 1 m = 0,4 đơn vị), nam châm điện trên con trượt giữ quả nặng thép ở độ cao h,
// cổng quang ở chân tháp đo tốc độ chạm đất, hộp cát hứng vật. Bên phải: ba cột năng lượng Wt (xanh), Wđ (đỏ), W (vàng).
// Đồ thị năng lượng theo độ cao in trên giấy trước bàn. Mốc thế năng: mặt hộp cát (y = 0 của thước). g = 10 m/s², bỏ qua sức cản.
// Rơi phát chậm ×4 (ghi trên thanh thông báo); số đo là số thật.
// Như đề: m = 2 kg, h = 5 m → Wt = 100 J, chạm đất v = 10 m/s. Ở 2,5 m: Wđ = Wt = 50 J.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { fix, potential, kinetic, fallState, speedFromHeight } from './on-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, ball, decal, glow, lcdPlate } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { V, ON, oic, so, energyBars, cbox, face, vec } from './on-kit.js';
import { T84 } from './on-text.js';

const B0 = 0.07, U = 0.34, SLOW = 4;          // đơn vị cảnh trên 1 m; phát chậm
const TX = -1.25, TZ = 0.8, Y0 = B0 + 0.27; // trục tháp; độ cao mốc 0 m (mặt hộp cát)
const DE = { m: 2, h: 5 };

/** Tháp thả vật. Gốc tại chân. Trả con trượt nam châm (đặt bằng setH), vị trí thước. */
function dropTower() {
  const obj = new THREE.Group();
  const base = rbox(0.9, 0.06, 0.7, 0.025, 0x4a4f57); obj.add(base);
  [[-0.38, -0.28], [0.38, -0.28], [-0.38, 0.28], [0.38, 0.28]].forEach(([x, z]) => { const f = disc(0.035, 0.03, 0x2a2725, { seg: 14 }); f.position.set(x, -0.025, z); obj.add(f); });
  const col = rbox(0.12, 2.2, 0.12, 0.015, 0xb9bec4); col.position.set(-0.2, 0.06, -0.12); obj.add(col);
  for (let i = 0; i < 2; i++) { const gv = rbox(0.004, 2.15, 0.02, 0.002, 0x8d949b, { crease: 0, edge: false, shadow: false }); gv.position.set(-0.2 - 0.03 + i * 0.06, 0.08, -0.059); obj.add(gv); }
  // thước in trên mặt trước cột: 0 m tại Y0 (cục bộ Y0 − B0)
  const rh = 5 * U + 0.1;
  const rul = face(0.1, rh, 220, (g, w, h) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'left';
    const Ym = (m) => h - (0.05 / rh) * h - (m / 5) * (h - (0.1 / rh) * h);
    for (let k = 0; k <= 50; k++) { const y = Ym(k / 10), big = k % 10 === 0, mid = k % 5 === 0; g.lineWidth = big ? 5 : 2; g.beginPath(); g.moveTo(0, y); g.lineTo(big ? 90 : mid ? 60 : 36, y); g.stroke(); if (big) { g.font = '800 64px "JetBrains Mono"'; g.fillText(String(k / 10), 104, y + 22); } }
  });
  rul.position.set(-0.2, Y0 - B0 - 0.03 + rh / 2 - 0.05, -0.059 + 0.0005 + 0.12); rul.position.z = -0.12 + 0.061; obj.add(rul);
  const mUnit = decal('m', { h: 0.07, color: '#2a2d33', weight: 800, italic: true }); mUnit.position.set(-0.2, Y0 - B0 - 0.03 + rh, -0.058); obj.add(mUnit);
  const cap = cbox(0.18, 0.05, 0.18, 0.015, 0x4a4f57); cap.position.set(-0.2, 2.28, -0.12); obj.add(cap);
  // con trượt + tay đòn + nam châm điện
  const slider = new THREE.Group(); obj.add(slider);
  const sb = cbox(0.18, 0.14, 0.18, 0.02, 0x2f5a9a); sb.position.set(-0.2, 0, -0.12); slider.add(sb);
  const knobS = disc(0.03, 0.05, 0x2a2725, { seg: 12 }); knobS.rotation.z = Math.PI / 2; knobS.position.set(-0.32, 0, -0.12); slider.add(knobS);
  const arm = cbox(0.24, 0.05, 0.06, 0.012, 0x2f5a9a); arm.position.set(0.0, 0.02, -0.12); slider.add(arm);
  const coil = disc(0.075, 0.12, 0xc06a35, { seg: 22, y0: -0.12 }); coil.position.set(0.1, 0.03, -0.12); slider.add(coil);
  for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.004, 6, 24), new THREE.MeshBasicMaterial({ color: 0x8a4a22 })); r.rotation.x = Math.PI / 2; r.position.set(0.1, -0.08 + i * 0.03, -0.12); slider.add(r); }
  const core = disc(0.03, 0.02, 0x4a5a53, { seg: 14, y0: -0.11 }); core.position.set(0.1, 0, -0.12); slider.add(core);
  const led = glow('#ffd27a', 0.18); led.position.set(0.1, 0.1, -0.05); slider.add(led);
  // cáp nam châm chạy dọc cột xuống hộp điều khiển
  const ctrl = rbox(0.34, 0.2, 0.24, 0.03, 0xe7dfcc); ctrl.position.set(0.58, 0.06, 0.05); obj.add(ctrl);
  const scr = lcdPlate(0.28, 0.09); scr.position.set(0.58, 0.19, 0.171); obj.add(scr);
  const btn = disc(0.03, 0.02, 0xc8553d, { seg: 14 }); btn.position.set(0.66, 0.26, 0.05); obj.add(btn);
  const t = decal('NAM CHÂM ĐIỆN', { h: 0.025, color: '#4a4f57', weight: 800 }); t.position.set(0.58, 0.1, 0.171); obj.add(t);
  // hộp cát
  const sand = rbox(0.42, 0.17, 0.42, 0.02, 0x8a6b45); sand.position.set(0.1, 0.06, -0.12); obj.add(sand);
  const sandTop = rbox(0.38, 0.02, 0.38, 0.015, 0xd9c08a, { crease: 0 }); sandTop.position.set(0.1, 0.22, -0.12); obj.add(sandTop);
  return {
    obj, slider, btn, screen: scr, ballX: 0.1, ballZ: -0.12,
    setH(yLocal) { slider.position.y = yLocal + 0.09; },   // y của đỉnh quả nặng (cục bộ)
    magnet(on) { led.set(on ? 0.8 : 0); },
  };
}

/** Đồ thị năng lượng theo độ cao (in giấy): Wt, Wđ, W; vẽ lại khi trạng thái đổi. */
function energyPlot(card, { m, h0, y }) {
  card.figState = { m, h0, y };
  card.draw((g, w, hh) => {
    const L = 140, R = 40, T = 100, B = 84, W0 = potential(m, h0);
    const X = (yy) => L + ((w - L - R) * (h0 - yy)) / h0;        // trục ngang: quãng đã rơi (độ cao giảm dần sang phải)
    const Y = (E) => T + (hh - T - B) * (1 - E / (W0 * 1.1));
    g.fillStyle = '#2a2d33'; g.font = '800 34px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('Năng lượng theo độ cao của vật (mốc thế năng: mặt cát)', L, 32);
    g.strokeStyle = '#2a2d33'; g.lineWidth = 4; g.beginPath(); g.moveTo(L, T - 10); g.lineTo(L, hh - B); g.lineTo(w - R + 10, hh - B); g.stroke();
    g.font = '600 26px "JetBrains Mono"'; g.textAlign = 'center';
    for (let k = 0; k <= 5; k++) { const yy = h0 - (h0 * k) / 5; g.fillText(fix(yy, 1), X(yy), hh - B + 28); }
    g.font = 'italic 700 26px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText('độ cao h (m) — vật rơi từ trái sang phải →', w - R + 10, hh - 12);
    g.textAlign = 'right'; g.font = '600 26px "JetBrains Mono"'; g.fillText(fix(W0, 0), L - 10, Y(W0)); g.fillText('0', L - 10, Y(0)); g.fillText(fix(W0 / 2, 0), L - 10, Y(W0 / 2));
    g.textAlign = 'right'; g.font = 'italic 700 28px "Be Vietnam Pro"'; g.fillText('W (J)', L - 12, T - 30);
    const line = (f, c) => { g.strokeStyle = c; g.lineWidth = 7; g.beginPath(); for (let i = 0; i <= 40; i++) { const yy = h0 - (h0 * i) / 40; const E = f(yy); i ? g.lineTo(X(yy), Y(E)) : g.moveTo(X(yy), Y(E)); } g.stroke(); };
    line((yy) => potential(m, yy), '#2f7fc1'); line((yy) => potential(m, h0 - yy), '#d2452e'); line(() => W0, '#e0a92a');
    g.font = '800 30px "Be Vietnam Pro"'; g.fillStyle = '#2f7fc1'; g.fillText('Wt', X(h0) + 12, Y(W0) + 40); g.fillStyle = '#d2452e'; g.fillText('Wđ', X(0) - 60, Y(W0) + 40); g.fillStyle = '#b8862a'; g.fillText('W', X(h0 / 2), Y(W0) - 24);
    if (y != null) { g.strokeStyle = '#2a2d33'; g.setLineDash([10, 8]); g.lineWidth = 3; g.beginPath(); g.moveTo(X(y), T - 10); g.lineTo(X(y), hh - B); g.stroke(); g.setLineDash([]); [[potential(m, y), '#2f7fc1'], [potential(m, h0 - y), '#d2452e']].forEach(([E, c]) => { g.fillStyle = c; g.beginPath(); g.arc(X(y), Y(E), 11, 0, 7); g.fill(); }); }
  }, `${m}|${h0}|${y == null ? '-' : y.toFixed(3)}`);
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const tw = dropTower(); tw.obj.position.set(TX, B0 + 0.03, TZ); ctx.add(tw.obj);
  const BX = TX + tw.ballX, BZ = TZ + tw.ballZ;
  const R = 0.1;
  const bl = ball(R, 0x6c737b); ctx.add(bl);
  const hookB = disc(0.02, 0.03, 0x4a5a53, { seg: 12 }); bl.add(hookB); hookB.position.y = R - 0.005;
  const tag = decal('2 kg', { h: 0.06, color: '#f3efe4', weight: 900 }); tag.position.set(0, 0, R + 0.002); bl.add(tag);
  // cột năng lượng
  const eb = energyBars({ items: [{ name: 'Wt', color: ON.wt }, { name: 'Wđ', color: ON.wd }, { name: 'W', color: ON.w }], max: 100, maxH: 1.35, gap: 0.45, colW: 0.28, title: 'Năng lượng (J)' });
  eb.obj.position.set(1.0, B0, -0.05); eb.obj.scale.setScalar(1.05); ctx.add(eb.obj);
  const rv = readout('v = 0,0 m/s', V(BX + 0.55, 1.2, BZ + 0.2), V(BX + 0.12, 1.2, BZ), { color: '#2f6fb0', minChars: 11, h: 0.12 }); ctx.add(rv.obj, { pop: false });
  const rE = [0, 1, 2].map((i) => { const r = readout('0 J', V(0, 0, 0), null, { color: ['#2f7fc1', '#d2452e', '#b8862a'][i], minChars: 5, h: 0.1 }); ctx.add(r.obj, { pop: false }); return r; });
  // bản HTML (điện thoại): cùng ba đường Wt, Wđ, W; trục ngang = quãng đã rơi, ghi số theo độ cao
  const card = paperCard(2.6, 0.85, { px: 1200, fig: { title: 'Năng lượng theo độ cao (mốc thế năng: mặt cát)', paint: (b) => {
    const fs = card.figState; if (!fs) return;
    const { m, h0, y } = fs, W0 = potential(m, h0), N = 40, pts = (f) => Array.from({ length: N + 1 }, (_, i) => { const d = (h0 * i) / N; return [d, f(h0 - d)]; });
    graphInto(b, { x: [0, h0, h0 / 5, 'độ cao h (m) →'], y: [0, W0 * 1.1, W0 / 2, 'W (J)'], xFmt: (d) => fix(h0 - d, 1), yFmt: (v) => fix(v, 0) }, {
      series: [{ pts: pts((yy) => potential(m, yy)), color: '#2f7fc1' }, { pts: pts((yy) => potential(m, h0 - yy)), color: '#d2452e' }, { pts: pts(() => W0), color: '#e0a92a' }],
      marks: [{ x: 0, y: W0 * 0.92, text: 'Wt', color: '#2f7fc1' }, { x: h0, y: W0 * 0.92, text: 'Wđ', color: '#d2452e' }, { x: h0 / 2, y: W0, text: 'W', color: '#b8862a' }],
      vlines: y != null ? [{ x: h0 - y }] : [],
    });
  } } });
  card.obj.position.set(0.25, 0.003, 2.42); ctx.add(card.obj);
  const aV = vec(ON.vel, { r: 0.02, head: 0.09 }); ctx.add(aV, { pop: false });

  /* ---------- trạng thái ---------- */
  let m = 2, h0 = 3, y = h0, busy = false, held = true, mode = 'held', landed = null;   // mode: held | fall | land | raise
  const status = (hh, b) => ctx.status(`<div class="st-op">${hh}</div>${b}`);
  const yOf = (hm) => Y0 + hm * U + R;          // tâm quả nặng khi đáy ở độ cao hm
  function show() {
    bl.position.set(BX, yOf(y), BZ);
    const st = mode === 'fall' ? fallState(m, h0, Math.max(0, y)) : mode === 'land' && landed ? landed : { v: 0, Wd: 0, Wt: potential(m, Math.max(0, y)), W: potential(m, Math.max(0, y)) };
    const W0 = potential(m, h0), mx = Math.max(50, Math.ceil((W0 * 1.1) / 50) * 50);
    eb.set([st.Wt / mx * 100, st.Wd / mx * 100, st.W / mx * 100].map((v) => v));
    // nhãn số trên đỉnh cột
    [st.Wt, st.Wd, st.W].forEach((E, i) => { const p = eb.top(i).multiplyScalar(1.05).add(eb.obj.position).add(V(0, 0.12, 0.1)); rE[i].at(p); rE[i].set(`${fix(E, 0)} J`); });
    rv.set(`v = ${fix(st.v, 2)} m/s`); rv.at(V(BX + 0.62, yOf(y) + 0.1, BZ + 0.25)); rv.move(V(BX + 0.12, yOf(y), BZ));
    { const L = st.v * 0.055, yT = yOf(y) + R + 0.02; aV.set(V(BX, yT + L, BZ + 0.16), V(BX, yT, BZ + 0.16)); }
    tw.screen.show(held ? `h = ${fix(h0, 1)} m` : `${fix(st.v, 2)} m/s`);
    energyPlot(card, { m, h0, y: Math.max(0, y) });
    scaleLbl(mx);
  }
  let lastMx = 0;
  function scaleLbl(mx) {
    if (mx === lastMx) return; lastMx = mx;
    // vẽ lại bảng chia của cột năng lượng theo thang mới
    const b = eb.obj.children.find((c) => c.redraw);
    if (b) b.redraw((g, w, hh) => {
      g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, hh);
      const y0 = hh - (hh * 0.06) / (1.35 + 0.16) - 2;
      g.strokeStyle = '#cfc5ae'; g.lineWidth = 2; g.fillStyle = '#5a5e64'; g.font = `700 ${hh * 0.04}px "JetBrains Mono"`; g.textAlign = 'left';
      for (let i = 0; i <= 4; i++) { const yy = y0 - ((hh * 1.35) / (1.35 + 0.16)) * (i / 4); g.beginPath(); g.moveTo(0, yy); g.lineTo(w, yy); g.stroke(); g.fillText(String(Math.round((mx * i) / 4)), 8, yy - 6); }
      g.fillStyle = '#2a2d33'; g.font = `800 ${hh * 0.05}px "Be Vietnam Pro"`; g.textAlign = 'center'; g.fillText('Năng lượng (J)', w / 2, hh * 0.06);
    });
  }
  function setH(v) { h0 = v; y = v; held = true; mode = 'held'; landed = null; tw.setH(yOf(h0) + R - B0 - 0.03); tw.magnet(true); show(); }
  function hint() {
    status(`m = ${fix(m, 1)} kg, h = ${fix(h0, 1)} m → Wt = m·g·h = ${fix(potential(m, h0), 0)} J`, `Khi chạm cát: Wđ = ${fix(potential(m, h0), 0)} J → v = √(2gh) = ${fix(speedFromHeight(h0), 2)} m/s. Bấm "Thả vật" (phát chậm ×${SLOW}).`);
  }
  async function drop(stopAt = null) {
    if (!held) { await raise(); }
    held = false; mode = 'fall'; tw.magnet(false); if (ctx.alive) sfx.relay({ vol: 0.55 });
    shot(ctx, V(TX + 0.6, 0.4 + h0 * U * 0.5, TZ), { zoom: 0.68, hold: 0 });
    const tEnd = Math.sqrt((2 * (h0 - (stopAt ?? 0))) / 10);
    let t = 0;
    await new Promise((done) => {
      ctx.__fall = (dt) => {
        t += Math.min(dt, 0.05) / SLOW;
        y = Math.max(stopAt ?? 0, h0 - 5 * t * t);
        if (t >= tEnd) { y = stopAt ?? 0; show(); done(); return; }
        show();
      };
    });
    ctx.__fall = null;
    if (stopAt == null) { landed = fallState(m, h0, 0); mode = 'land'; if (ctx.alive) sfx.thud({ mass: m, vol: 0.65 }); ctx.squash?.(bl); }
    ctx.sleep(1500).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
  }
  async function raise() {
    const from = y;
    mode = 'raise'; landed = null;
    await ctx.tween(900, (k) => { y = from + (h0 - from) * k; show(); });
    held = true; mode = 'held'; tw.magnet(true); if (ctx.alive) sfx.relay({ vol: 0.55 }); show();
  }
  ctx.onFrame((dt) => { if (ctx.__fall) ctx.__fall(dt); });
  async function go(fn) { if (busy) return; busy = true; sH.disable(true); sM.disable(true); try { await fn(); } finally { busy = false; sH.disable(false); sM.disable(false); } }
  const relabel = () => { tag.material.map.dispose?.(); const nt = decal(`${fix(m, m % 1 ? 1 : 0)} kg`, { h: 0.06, color: '#f3efe4', weight: 900 }); tag.geometry = nt.geometry; tag.material = nt.material; };
  const sH = rangeCtl({ label: 'h', min: 1, max: 5, step: 0.5, value: h0, unit: 'm', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; setH(v); hint(); } });
  const sM = rangeCtl({ label: 'm', min: 1, max: 4, step: 0.5, value: m, unit: 'kg', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; m = v; relabel(); if (mode === 'land') { mode = 'held'; y = 0; } show(); hint(); } });

  ctx.controls([
    { label: oic('drop', 'Thả vật'), primary: true, onClick: () => go(async () => {
      await drop();
      status(`Chạm cát: v = ${fix(speedFromHeight(h0), 2)} m/s; Wđ = ${fix(kinetic(m, speedFromHeight(h0)), 0)} J = Wt ban đầu`, 'Trong lúc rơi cột xanh (Wt) ngắn dần, cột đỏ (Wđ) dài dần, cột vàng W = Wđ + Wt đứng yên: cơ năng bảo toàn.');
    }) },
    { label: oic('target', 'Như đề: 2 kg, 5 m'), onClick: () => go(async () => {
      m = 2; sM.set(2); relabel(); setH(5); sH.set(5);
      status('Như đề: m = 2 kg, h = 5 m', 'Wt = 2 · 10 · 5 = 100 J. Thả vật để thấy Wt chuyển hết thành Wđ.');
      await ctx.sleep(900);
      await drop();
      ctx.info('Như đề (Dạng 3)', 'Wt = m·g·h = 2 · 10 · 5 = <b>100 J</b><br>Chạm đất: ½·2·v² = 100 → <b>v = 10 m/s</b>');
      so.done();
    }) },
    { label: oic('reset', 'Treo lại'), onClick: () => go(raise) },
    sH, sM,
  ]);
  ctx.runs.nuaduong = () => go(async () => {
    m = 2; sM.set(2); relabel(); setH(5); sH.set(5);
    await ctx.sleep(500);
    await drop(2.5);
    if (ctx.alive) sfx.pitchOf(Math.sqrt(10 * h0) / 10, { vol: 0.6 });
    ctx.info('Kiểm tra', 'Ở độ cao 2,5 m: Wt = 2 · 10 · 2,5 = <b>50 J</b>; Wđ = 100 − 50 = <b>50 J</b>. Hai cột xanh và đỏ cao bằng nhau.');
  });

  tw.setH(0); setH(h0); wireShort(ctx.page); hint();
}

export const page84 = {
  title: 'Động năng · thế năng · cơ năng',
  caption: ['Hình 8.4. Tháp thả vật và ba cột năng lượng Wt, Wđ, W', 'Chỉnh h, m rồi Thả vật; Như đề: 2 kg rơi từ 5 m'],
  html: T84,
  scene,
};
