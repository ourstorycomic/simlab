// Chương 8 — Ôn tập lớp 10–11 · trang 8.10: vòng tròn lượng giác — tính thời gian (Dạng 8).
// Trạm A: mâm vòng tròn lượng giác đứng (kim quay ngược chiều kim đồng hồ, hạt đỏ = hình chiếu trên trục x). Chọn li độ đầu x₁, li độ cuối x₂
// và chiều chuyển động (đang giảm = nửa trên vòng tròn, đang tăng = nửa dưới) → kim quét đúng cung Δφ, tô cung, hiện Δt = Δφ/(2π)·T.
// Nút nhanh: A → A/2 (T/6), A/2 → 0 (T/12), A → 0 (T/4).
// Trạm B: nguồn xoay chiều (phát chậm) cắm đèn; mâm nhỏ tô hai cung |u| ≥ U₀/2; đèn chỉ sáng khi kim nằm trong cung; đồng hồ cộng dồn thời gian sáng.
// Như đề (B): u = 220√2cos(100πt) V, đèn sáng khi |u| ≥ 110√2 V → mỗi chu kì sáng 4π/3 rad → Δt = 2T/3 ≈ 0,0133 s.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { fix, piTxt, lampOnTime } from './on-core.js';
import { rangeCtl, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, decal, lampHolder, routeWire, tipOf, lcdPlate } from './mem-kit.js';
import { funcGen } from './xc-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { V, ON, oic, so, trigDial } from './on-kit.js';
import { T810 } from './on-text.js';

const B0 = 0.07;
const XS = ['−A', '−A√3/2', '−A√2/2', '−A/2', '0', 'A/2', 'A√2/2', 'A√3/2', 'A'];
const XV = [-1, -Math.sqrt(3) / 2, -Math.SQRT1_2, -0.5, 0, 0.5, Math.SQRT1_2, Math.sqrt(3) / 2, 1];
const TAU = Math.PI * 2;
/** thời gian đèn sáng (s) khi pha đi từ 0 tới ph (≤ 2π): đo phần giao với các cung |cos| ≥ th — không phụ thuộc khung hình */
const litUpTo = (ph, th, T) => { const a = Math.acos(th), arcs = [[0, a], [Math.PI - a, Math.PI + a], [2 * Math.PI - a, 2 * Math.PI]]; let m = 0; arcs.forEach(([x0, x1]) => { m += Math.max(0, Math.min(ph, x1) - x0); }); return (m / (2 * Math.PI)) * T; };

const norm = (a) => ((a % TAU) + TAU) % TAU;
/** pha ứng với li độ x (đơn vị A) và chiều: giảm → nửa trên [0, π]; tăng → nửa dưới [π, 2π] */
const phaseOf = (x, falling) => { const a = Math.acos(Math.max(-1, Math.min(1, x))); return falling ? a : norm(-a); };

/** vẽ mặt mâm: vòng, trục, vạch li độ đặc biệt, các cung tô màu arcs = [[a0, a1, màu]] (radian, ngược chiều kim đồng hồ) */
function paintDial(g, w, h, C, R, { arcs = [], labels = true, title = '', axis = 'x' } = {}) {
  g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h);
  arcs.forEach(([a0, a1, col]) => {
    g.fillStyle = col + '33'; g.beginPath(); g.moveTo(C, C); g.arc(C, C, R, -a0, -a1, true); g.closePath(); g.fill();
    g.strokeStyle = col; g.lineWidth = 16; g.beginPath(); g.arc(C, C, R, -a0, -a1, true); g.stroke();
  });
  g.strokeStyle = '#2a2d33'; g.lineWidth = 5; g.beginPath(); g.arc(C, C, R, 0, TAU); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(C - R - 50, C); g.lineTo(C + R + 50, C); g.stroke();
  g.beginPath(); g.moveTo(C, C + R + 30); g.lineTo(C, C - R - 30); g.stroke();
  g.fillStyle = '#2a2d33'; g.font = 'italic 800 44px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(axis, C + R + 26, C - 14);
  if (labels) {
    g.font = '700 30px "JetBrains Mono"'; g.textAlign = 'center';
    XV.forEach((x, i) => {
      const X = C + x * R; g.lineWidth = 3; g.beginPath(); g.moveTo(X, C - 12); g.lineTo(X, C + 12); g.stroke();
      if ([0, 3, 4, 5, 8].includes(i)) g.fillText(XS[i], X + (i === 0 ? -26 : i === 8 ? 26 : 0), C + 48);
    });
    // nét đứt dọc từ các li độ đặc biệt lên vòng
    g.setLineDash([8, 8]); g.strokeStyle = '#b9b1a0'; g.lineWidth = 2;
    XV.forEach((x) => { const yy = Math.sqrt(Math.max(0, 1 - x * x)) * R; g.beginPath(); g.moveTo(C + x * R, C - yy); g.lineTo(C + x * R, C + yy); g.stroke(); });
    g.setLineDash([]);
  }
  if (axis === 'x') { g.fillStyle = '#6b6f75'; g.font = '700 28px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText('nửa trên: x đang giảm', 20, 40); g.fillText('nửa dưới: x đang tăng', 20, h - 24); }
  if (title) { g.textAlign = 'right'; g.fillStyle = '#2a2d33'; g.font = '800 32px "Be Vietnam Pro"'; g.fillText(title, w - 20, 40); }
  // chiều quay
  g.strokeStyle = '#c8553d'; g.lineWidth = 5; g.beginPath(); g.arc(C, C, R + 34, -0.25, -0.75, true); g.stroke();
  const a = 0.75, ex = C + (R + 34) * Math.cos(a), ey = C - (R + 34) * Math.sin(a);
  g.fillStyle = '#c8553d'; g.beginPath(); g.moveTo(ex - 6, ey - 16); g.lineTo(ex - 18, ey + 12); g.lineTo(ex + 12, ey + 6); g.fill();
}

/* ---------- Hình 8.10a ---------- */
function drawFig(cv, { a0, a1, T, dt }) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const C = 125, R = 92;
  g.save(); g.translate(0, 0);
  const off = document.createElement('canvas'); off.width = 500; off.height = 500;
  paintDial(off.getContext('2d'), 500, 500, 250, 184, { arcs: [[a0, a1, '#2f6fb0']], labels: true });
  g.drawImage(off, C - 125, 0, 250, 250);
  g.restore();
  g.fillStyle = INK2D; g.font = '700 16px "Be Vietnam Pro"'; g.textAlign = 'left';
  g.fillText(`Δφ = ${piTxt(norm(a1 - a0) || TAU)}`, 290, 90);
  g.fillText(`T = ${fix(T, 3)} s`, 290, 125);
  g.fillStyle = '#2f6fb0'; g.font = '800 18px "Be Vietnam Pro"'; g.fillText(`Δt = Δφ/2π · T = ${fix(dt, 4)} s`, 290, 165);
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const gA = new THREE.Group(), gB = new THREE.Group();
  /* ===== Trạm A ===== */
  const dA = trigDial({ R: 0.8, cy: 1.15, px: 1000 }); dA.obj.position.set(-0.5, B0, 0.5); dA.obj.scale.setScalar(1.1); gA.add(dA.obj);
  const rDt = readout('Δt = 0 s', V(1.6, 1.0, 0.6), null, { color: '#2f6fb0', minChars: 14, h: 0.17 }); gA.add(rDt.obj);
  const rDp = readout('Δφ = 0', V(1.6, 1.3, 0.6), null, { color: '#2a2d33', minChars: 14, h: 0.15 }); gA.add(rDp.obj);
  /* ===== Trạm B ===== */
  const gen = funcGen({ title: 'NGUỒN XOAY CHIỀU', sub: 'u = U₀cos(100πt) · phát chậm' }); gen.obj.position.set(-1.6, B0, -0.45); gB.add(gen.obj);
  const lamp = lampHolder(); lamp.obj.position.set(1.65, B0, 0.55); lamp.obj.scale.setScalar(1.6); gB.add(lamp.obj);
  const dB = trigDial({ R: 0.62, cy: 1.0, px: 900 }); dB.obj.position.set(-0.05, B0, 0.05); gB.add(dB.obj);
  const lcdBox = rbox(0.7, 0.36, 0.3, 0.03, 0xe7dfcc); lcdBox.position.set(-0.85, B0, 0.78); gB.add(lcdBox);
  const lcdB = lcdPlate(0.56, 0.16); lcdB.position.set(-0.85, B0 + 0.2, 0.935); gB.add(lcdB);
  const lab = decal('THỜI GIAN ĐÈN SÁNG', { h: 0.04, color: '#4a4f57', weight: 800 }); lab.position.set(-0.85, B0 + 0.32, 0.935); gB.add(lab);
  // cáp đèn cắm vào cọc nguồn (hai lõi, đi sát bàn theo mép trước)
  const tA = tipOf(gen.a), tB = tipOf(gen.b), lA = tipOf(lamp.a), lB = tipOf(lamp.b);
  const Y0 = B0 + 0.017;
  gB.add(routeWire([tA, V(tA.x, tA.y, tA.z + 0.1), V(tA.x, Y0, tA.z + 0.2), V(tA.x, Y0, 1.25), V(lA.x, Y0, 1.25), V(lA.x, Y0, lA.z + 0.12), V(lA.x, lA.y + 0.06, lA.z + 0.12), lA], P.wireRed));
  gB.add(routeWire([tB, V(tB.x, tB.y, tB.z + 0.1), V(tB.x, Y0, tB.z + 0.2), V(tB.x, Y0, 1.15), V(lB.x, Y0, 1.15), V(lB.x, Y0, lB.z + 0.12), V(lB.x, lB.y + 0.06, lB.z + 0.12), lB], P.wireBlack));
  ctx.add(gA); ctx.add(gB);   // thêm SAU khi lấy toạ độ cọc (tipOf) — hiệu ứng bật lên làm lệch toạ độ
  const card = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Các khoảng thời gian hay dùng', paint: (b) => {
    b.innerHTML = kvHTML([['A → A/2', 'T/6', '#2f6fb0'], ['A/2 → 0', 'T/12', '#2f6fb0'], ['biên → VTCB', 'T/4', '#2f6fb0'], ['A → −A', 'T/2', '#2f6fb0']])
      + '<div class="fig-note" style="color:#c8553d">Δt = Δφ/ω = Δφ/(2π)·T · máy tính để chế độ radian (R)</div>';
  } } });
  card.obj.position.set(0.25, 0.003, 2.42); ctx.add(card.obj);

  /* ---------- trạng thái ---------- */
  let st = 'A', i1 = 8, i2 = 5, falling = true, T = 1, busy = false, phiA = 0, arcA = null;
  let phB = 0, litT = 0, kB = 0.5, runB = false, hum = null;
  const fig = ctx.page.querySelector('#on-j-fig');
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  const arcOf = () => { const a0 = phaseOf(XV[i1], falling), a1 = phaseOf(XV[i2], falling); return [a0, a1]; };
  function paintA() {
    const [a0, a1] = arcA || arcOf();
    dA.paint((g, w, h, C, R) => paintDial(g, w, h, C, R, { arcs: arcA ? [[a0, a1, '#2f6fb0']] : [], title: `T = ${fix(T, 2)} s` }), `${i1}|${i2}|${falling}|${T}|${!!arcA}`);
    const dphi = norm(a1 - a0) || TAU, dt = (dphi / TAU) * T;
    if (fig) drawFig(fig, { a0, a1, T, dt });
    if (!arcA) { rDt.set('Δt = ?'); rDp.set('Δφ = ?'); }
    card.draw((g) => {
      g.fillStyle = '#2a2d33'; g.font = '800 36px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Các khoảng thời gian hay dùng', 30, 40);
      [['A → A/2', 'T/6'], ['A/2 → 0', 'T/12'], ['biên → VTCB', 'T/4'], ['A → −A', 'T/2']].forEach(([k, v], i) => {
        g.fillStyle = '#4a4f57'; g.font = '700 30px "JetBrains Mono"'; g.fillText(k, 30 + (i % 2) * 640, 110 + Math.floor(i / 2) * 70);
        g.fillStyle = '#2f6fb0'; g.font = '800 34px "JetBrains Mono"'; g.fillText(v, 470 + (i % 2) * 640, 110 + Math.floor(i / 2) * 70);
      });
      g.fillStyle = '#c8553d'; g.font = '700 28px "Be Vietnam Pro"'; g.fillText('Δt = Δφ/ω = Δφ/(2π)·T  ·  máy tính để chế độ radian (R)', 30, 268);
    }, 'fixed');
  }
  function placeA(phi) { phiA = phi; dA.setPhase(phi); }
  async function sweepA() {
    const [a0, a1] = arcOf(); const dphi = norm(a1 - a0) || TAU;
    arcA = null; paintA(); placeA(a0);
    shot(ctx, V(-0.5, 1.3, 0.5), { zoom: 0.6, hold: 0 });
    await ctx.sleep(500);
    let mark = 0;
    await ctx.tween(2600, (k) => {
      const next = Math.floor(dphi * k / (Math.PI / 6));
      if (next > mark && ctx.alive && k < 1) sfx.tick({ vol: 0.55 });
      mark = next;
      placeA(a0 + dphi * k); dA.paint((g, w, h, C, R) => paintDial(g, w, h, C, R, { arcs: [[a0, a0 + dphi * k, '#2f6fb0']], title: `T = ${fix(T, 2)} s` })); }, (k) => k);
    arcA = [a0, a0 + dphi]; paintA();
    const dt = (dphi / TAU) * T;
    rDt.set(`Δt = ${fix(dt, 4)} s`); rDp.set(`Δφ = ${piTxt(dphi)}`);
    if (ctx.alive) sfx.pitchOf(dt / 2, { vol: 0.6 });
    ctx.sleep(1200).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
    return { dphi, dt };
  }
  /* --- trạm B --- */
  const U0 = 311, TH = 0.5;
  const onArcs = () => { const a = Math.acos(TH); return [[-a, a, '#e0a92a'], [Math.PI - a, Math.PI + a, '#e0a92a']]; };
  function paintB() { dB.paint((g, w, h, C, R) => paintDial(g, w, h, C, R, { arcs: onArcs(), labels: false, title: '|u| ≥ U₀/2', axis: 'u' }), 'B'); }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (st !== 'B') return;
    if (runB) {
      const w = TAU / 4;                 // phát chậm: 1 chu kì 0,02 s hiện trong 4 s
      const prev = phB; phB += w * dt;
      const u = Math.cos(phB), on = Math.abs(u) >= TH;
      litT = litUpTo(Math.min(phB, TAU), TH, 0.02);
      if (phB >= TAU) { runB = false; phB = TAU; hum?.stop(); hum = null; finishB(); }
      kB = on ? 1 : 0;
      if (on !== (Math.abs(Math.cos(prev)) >= TH)) sfx.beep({ f: on ? 950 : 550, vol: 0.5 });
    }
    dB.setPhase(phB); lamp.set(kB);
    lcdB.show(`${fix(litT * 1000, 2)} ms`);
    gen.screen.show(`u = ${fix(U0 * Math.cos(phB), 0)} V`);
  });
  let finishB = () => {};
  async function playB() {
    phB = 0; litT = 0; runB = true; paintB();
    hum = so.hum(ctx, { f: 100, type: 'sine', vol: 0.01 });
    shot(ctx, V(0.6, 0.9, 0.3), { zoom: 0.62, hold: 0 });
    await new Promise((res) => { finishB = res; });
    ctx.sleep(800).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
  }

  /* ---------- điều khiển ---------- */
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const s1 = rangeCtl({ label: 'x₁', min: 0, max: 8, step: 1, value: i1, show: (i) => XS[i], onInput: (v) => { if (busy) return; i1 = v; arcA = null; paintA(); placeA(phaseOf(XV[i1], falling)); } });
  const s2 = rangeCtl({ label: 'x₂', min: 0, max: 8, step: 1, value: i2, show: (i) => XS[i], onInput: (v) => { if (busy) return; i2 = v; arcA = null; paintA(); } });
  const sT = rangeCtl({ label: 'T', min: 0.02, max: 2, step: 0.02, value: T, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { if (busy) return; T = v; arcA = null; paintA(); } });
  let dirBtn, stBtn;
  const setDir = (v) => { falling = v; dirBtn.innerHTML = oic('swap', falling ? 'Chiều: x đang giảm' : 'Chiều: x đang tăng'); arcA = null; paintA(); placeA(phaseOf(XV[i1], falling)); };
  const quick = (a, b, lbl) => ({ label: oic('dial', lbl), onClick: () => go(async () => { i1 = a; i2 = b; s1.set(a); s2.set(b); setDir(true); const r = await sweepA(); status(`${XS[a]} → ${XS[b]}: Δφ = ${piTxt(r.dphi)} → Δt = ${piTxt(r.dphi)}/2π · T = ${fix(r.dt / T, 4)}T`, `Với T = ${fix(T, 2)} s: Δt = ${fix(r.dt, 4)} s.`); }) });
  const groups = { A: [], B: [] };
  const btns = ctx.controls([
    { label: oic('swap', 'Sang trạm B: đèn xoay chiều'), primary: true, onClick: () => go(async () => { await switchTo(st === 'A' ? 'B' : 'A'); }) },
    { label: oic('play', 'Quét cung x₁ → x₂'), onClick: () => go(async () => { const r = await sweepA(); status(`Δφ = ${piTxt(r.dphi)} → Δt = Δφ/2π · T = ${fix(r.dt, 4)} s`, 'Kim quay ngược chiều kim đồng hồ từ điểm đầu tới điểm cuối; hạt đỏ trên trục là vật dao động.'); }) },
    { label: oic('swap', 'Chiều: x đang giảm'), onClick: () => { setDir(!falling); so.select(); } },
    quick(8, 5, 'A → A/2'), quick(5, 4, 'A/2 → 0'), quick(8, 4, 'A → 0'),
    s1, s2, sT,
    { label: oic('play', 'Chạy một chu kì'), onClick: () => go(async () => { await playB(); status(`Một chu kì: đèn sáng ${fix(litT * 1000, 2)} ms`, 'Đèn chỉ sáng khi kim nằm trong hai cung vàng (|u| ≥ U₀/2).'); }) },
    { label: oic('target', 'Như đề: 0,0133 s'), onClick: () => go(async () => {
      await playB();
      const tOn = lampOnTime(U0, U0 / 2, 0.02);
      ctx.info('Như đề (Dạng 8)', `|u| ≥ U₀/2 ↔ |pha| ≤ π/3 quanh mỗi đỉnh → 2 cung, mỗi cung 2π/3 → tổng <b>4π/3</b><br>Δt = (4π/3)/(2π) · 0,02 = <b>${fix(tOn, 4)} s</b> (= 2T/3)`);
      so.done();
    }) },
  ]);
  [stBtn, , dirBtn] = btns;
  groups.A = btns.slice(1, 9); groups.B = btns.slice(9);
  async function switchTo(k) {
    if (k === st) return;
    const out = k === 'A' ? gB : gA, inn = k === 'A' ? gA : gB;
    await ctx.tween(350, (e) => out.scale.setScalar(Math.max(0.001, 1 - e)));
    out.visible = false; inn.visible = true; inn.scale.setScalar(0.001);
    if (ctx.alive) sfx.appear({ vol: 0.5 });
    await ctx.tween(450, (e) => inn.scale.setScalar(Math.max(0.001, e)));
    st = k;
    Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; }));
    stBtn.innerHTML = oic('swap', k === 'A' ? 'Sang trạm B: đèn xoay chiều' : 'Về trạm A: vòng tròn');
    if (k === 'B') { phB = 0; litT = 0; paintB(); status('Trạm B · đèn chỉ sáng khi |u| ≥ U₀/2', 'u = 220√2cos(100πt) V; phát chậm: một chu kì 0,02 s hiện trong 4 s. Bấm "Chạy một chu kì".'); }
    else status('Trạm A · vòng tròn lượng giác', 'Chọn x₁, x₂ và chiều chuyển động rồi bấm "Quét cung".');
  }
  ctx.runs.densang = () => go(async () => {
    if (st !== 'B') await switchTo('B');
    await playB();
    ctx.info('Kiểm tra', `Đồng hồ cộng dồn: đèn sáng <b>${fix(litT * 1000, 2)} ms ≈ 0,0133 s</b> trong một chu kì 0,02 s (= 2T/3).`);
  });
  gB.visible = false;
  Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === 'A' ? '' : 'none'; }));
  paintA(); placeA(phaseOf(XV[i1], falling)); paintB();
  wireShort(ctx.page);
  status('Trạm A · vòng tròn lượng giác', 'Chọn x₁, x₂ và chiều chuyển động rồi bấm "Quét cung", hoặc dùng các nút A → A/2, A/2 → 0, A → 0.');
}

export const page810 = {
  title: 'Vòng tròn lượng giác',
  caption: ['Hình 8.10. Mâm vòng tròn lượng giác; đèn xoay chiều', 'Chọn x₁, x₂ rồi Quét cung; trạm B: Như đề 0,0133 s'],
  html: T810,
  scene,
};
