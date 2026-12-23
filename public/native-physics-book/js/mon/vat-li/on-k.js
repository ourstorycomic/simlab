// Chương 8 — Ôn tập lớp 10–11 · trang 8.11: kĩ thuật đa trục (Dạng 9).
// Mô hình: con lắc lò xo nằm ngang phía trước (thước cm) nối cảm biến với máy tính; màn hình máy tính (phía sau) vẽ BA đồ thị x, v, a
// xếp chồng trên CÙNG trục thời gian (2 chu kì) + đường thời gian dọc (xanh) — kéo thanh trượt t để đặt khối và đọc đồng thời x, v, a.
// Thêm hàng Φ–e (tuỳ chọn) để liên hệ chương 4–5: e trễ pha π/2 so với Φ (giống v so với x nhưng ngược dấu).
// Như đề: x = +A → v = 0, a = −ω²A.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { fix, shm, omegaFromT, vmax, amax } from './on-core.js';
import { rangeCtl, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, decal, routeWire } from './mem-kit.js';
import { screenMesh } from './sd-kit.js';
import { V, ON, oic, so, springOsc, vec, cbox } from './on-kit.js';
import { T811 } from './on-text.js';

const B0 = 0.07, UC = 0.2, OZ = 0.75;
const DE = { A: 4, T: 1 };
const css = (h) => '#' + h.toString(16).padStart(6, '0');

/** Màn hình máy tính để bàn: chân, cổ, khung, màn canvas; bàn phím phía trước. */
function monitor(w = 2.3, h = 1.25) {
  const obj = new THREE.Group();
  const foot = rbox(0.6, 0.04, 0.36, 0.02, 0x34302d); obj.add(foot);
  const neck = rbox(0.1, 0.42, 0.06, 0.02, 0x4a4f57); neck.position.set(0, 0.04, -0.06); obj.add(neck);
  const frame = rbox(w + 0.1, h + 0.1, 0.06, 0.03, 0x2a2725); frame.position.set(0, 0.42, -0.04); obj.add(frame);
  const scr = screenMesh(w, h, 1600); scr.position.set(0, 0.42 + 0.05 + h / 2, -0.008); obj.add(scr);
  const kb = rbox(1.1, 0.03, 0.32, 0.015, 0xe7dfcc); kb.position.set(-0.3, 0, 0.42); obj.add(kb);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 12; c++) { const k = rbox(0.07, 0.012, 0.06, 0.006, 0xd6cfbd, { crease: 0, edge: false, shadow: false }); k.position.set(-0.3 - 0.47 + c * 0.085, 0.03, 0.31 + r * 0.08); obj.add(k); }
  const mouse = rbox(0.09, 0.03, 0.14, 0.04, 0xe7dfcc); mouse.position.set(0.5, 0, 0.42); obj.add(mouse);
  return { obj, scr, cable: V(0, 0.05, -0.12) };
}

/* ---------- Hình 8.11a: ba đồ thị x, v, a chung trục t (như trong đề), đường dọc tại thời điểm đang xét ---------- */
function drawFig(cv, { A, T, t }) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const L = 70, R = 24, rows = [['x', '#2f5a9a', (p) => Math.cos(p)], ['v', '#3f9a5c', (p) => -Math.sin(p)], ['a', '#d2452e', (p) => -Math.cos(p)]];
  const ph = 62, gap = 14, top = 14, tMax = 2 * T, X = (tt) => L + ((W - L - R) * tt) / tMax, w = (2 * Math.PI) / T;
  rows.forEach(([n, c, f], i) => {
    const y0 = top + i * (ph + gap), yc = y0 + ph / 2, Y = (u) => yc - (u * ph) / 2.3;
    g.strokeStyle = '#ddd4c2'; g.lineWidth = 1; for (let k = 1; k <= 8; k++) { g.beginPath(); g.moveTo(X((tMax * k) / 8), y0); g.lineTo(X((tMax * k) / 8), y0 + ph); g.stroke(); }
    arrow2d(g, L, yc, W - R + 10, yc, INK2D, 1.2); arrow2d(g, L, y0 + ph, L, y0 - 4, INK2D, 1.2);
    g.fillStyle = c; g.font = 'italic 800 15px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText(n, L - 10, yc + 5);
    g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); for (let k = 0; k <= 200; k++) { const tt = (tMax * k) / 200; k ? g.lineTo(X(tt), Y(f(w * tt))) : g.moveTo(X(tt), Y(f(w * tt))); } g.stroke();
    const tc = t % tMax; g.fillStyle = c; g.beginPath(); g.arc(X(tc), Y(f(w * tc)), 4.5, 0, 7); g.fill();
  });
  const tc = t % tMax; g.strokeStyle = '#2f6fb0'; g.lineWidth = 1.6; g.setLineDash([4, 3]); g.beginPath(); g.moveTo(X(tc), top - 4); g.lineTo(X(tc), top + 3 * ph + 2 * gap + 2); g.stroke(); g.setLineDash([]);
  g.fillStyle = INK2D; g.font = '600 12px "JetBrains Mono"'; g.textAlign = 'center';
  [0.5, 1, 1.5, 2].forEach((k) => g.fillText(`${String(+(k * T).toFixed(2)).replace('.', ',')}`, X(k * T), H - 6));
  g.textAlign = 'right'; g.fillText('t (s)', W - 4, top + 3 * ph + 2 * gap + 22);
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const osc = springOsc({ len: 3.6, xEq: 0.3, u: UC, cmMax: 6, blockW: 0.42 }); osc.obj.position.set(-0.35, B0, OZ); ctx.add(osc.obj);
  const X0 = -0.35 + 0.3;
  // cảm biến ở đầu phải
  const sen = new THREE.Group(); sen.position.set(1.85, B0, OZ); ctx.add(sen);
  const sb = rbox(0.24, 0.04, 0.34, 0.01, 0x4a4f57); sen.add(sb);
  const sp = rbox(0.05, 0.22, 0.05, 0.01, P.steel); sp.position.y = 0.04; sen.add(sp);
  const head = cbox(0.14, 0.2, 0.24, 0.03, 0xe0a92a); head.position.y = 0.33; sen.add(head);
  [-0.055, 0.055].forEach((z) => { const tr = disc(0.04, 0.02, 0x2a2725, { seg: 18 }); tr.rotation.z = Math.PI / 2; tr.position.set(-0.075, 0.33, z); sen.add(tr); });
  const mon = monitor(2.4, 1.2); mon.obj.position.set(0.15, B0, -0.55); ctx.add(mon.obj);
  ctx.add(routeWire([V(1.85, B0 + 0.24, OZ - 0.12), V(1.85, B0 + 0.017, OZ - 0.12), V(1.85, B0 + 0.017, -0.75), V(0.15, B0 + 0.017, -0.75), V(0.15, B0 + 0.05, -0.68)], 0x2d2d30, { r: 0.012 }), { pop: false });
  const aV = vec(ON.v, { r: 0.022, head: 0.1 }), aA = vec(ON.a, { r: 0.022, head: 0.1 });
  ctx.add(aV, { pop: false }); ctx.add(aA, { pop: false });

  /* ---------- trạng thái ---------- */
  let A = 4, T = 1, t = 0, run = true, busy = false, extra = false;
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  const w = () => omegaFromT(T);
  function paint() {
    const tMax = 2 * T, s = shm(A, w(), 0, t), vm = vmax(A, w()), am = amax(A, w());
    const rows = [
      { name: 'x (cm)', c: 0x5b9bff, f: (tt) => shm(A, w(), 0, tt).x / A, val: `${fix(s.x, 2)} cm` },
      { name: 'v (cm/s)', c: ON.v, f: (tt) => shm(A, w(), 0, tt).v / vm, val: `${fix(Math.abs(s.v) < 0.05 ? 0 : s.v, 1)} cm/s` },
      { name: 'a (cm/s²)', c: ON.a, f: (tt) => shm(A, w(), 0, tt).a / am, val: `${fix(Math.abs(s.a) < 0.5 ? 0 : s.a, 0)} cm/s²` },
    ];
    if (extra) rows.push({ name: 'Φ, e (ch. 4–5)', c: 0x7d4fc9, f: (tt) => Math.cos(w() * tt), f2: (tt) => Math.sin(w() * tt), val: 'e trễ π/2 so với Φ' });
    mon.scr.paint((g, W, H) => {
      g.fillStyle = '#10161c'; g.fillRect(0, 0, W, H);
      const L = 230, R = 40, top = 50, gap = 26, n = rows.length, ph = (H - top - 70 - gap * (n - 1)) / n;
      const X = (tt) => L + ((W - L - R) * tt) / tMax;
      g.font = '700 26px "Be Vietnam Pro"'; g.fillStyle = '#8fa0b0'; g.textAlign = 'left'; g.fillText(`x = ${fix(A, 1)}cos(${fix(2 / T, 2)}πt) cm`, 14, 34);
      rows.forEach((r, i) => {
        const y0 = top + i * (ph + gap), yc = y0 + ph / 2, Y = (u) => yc - (u * ph) / 2.3;
        g.strokeStyle = '#2a3440'; g.lineWidth = 2;
        for (let k = 0; k <= 8; k++) { const xx = X((tMax * k) / 8); g.beginPath(); g.moveTo(xx, y0); g.lineTo(xx, y0 + ph); g.stroke(); }
        g.strokeStyle = '#5d6b78'; g.lineWidth = 3; g.beginPath(); g.moveTo(L, yc); g.lineTo(W - R, yc); g.stroke(); g.beginPath(); g.moveTo(L, y0); g.lineTo(L, y0 + ph); g.stroke();
        g.strokeStyle = css(r.c); g.lineWidth = 6; g.beginPath();
        for (let k = 0; k <= 240; k++) { const tt = (tMax * k) / 240; k ? g.lineTo(X(tt), Y(r.f(tt))) : g.moveTo(X(tt), Y(r.f(tt))); } g.stroke();
        if (r.f2) { g.strokeStyle = '#e0a92a'; g.setLineDash([14, 10]); g.beginPath(); for (let k = 0; k <= 240; k++) { const tt = (tMax * k) / 240; k ? g.lineTo(X(tt), Y(r.f2(tt))) : g.moveTo(X(tt), Y(r.f2(tt))); } g.stroke(); g.setLineDash([]); }
        g.fillStyle = css(r.c); g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(r.name, 14, y0 + 30);
        g.font = '700 32px "JetBrains Mono"'; g.fillStyle = '#ffffff'; if (!r.f2) g.fillText(r.val, 14, y0 + 74); else { g.font = '600 24px "Be Vietnam Pro"'; g.fillStyle = '#c9b3f0'; g.fillText('Φ liền · e đứt', 14, y0 + 66); }
        const tc = run ? t % tMax : Math.min(t, tMax); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X(tc), Y(r.f(tc)), 10, 0, 7); g.fill();
      });
      const tc = run ? t % tMax : Math.min(t, tMax);
      g.strokeStyle = '#4fa3ff'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(tc), top - 6); g.lineTo(X(tc), H - 64); g.stroke();
      g.fillStyle = '#4fa3ff'; g.font = '700 30px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(`t = ${fix(tc, 3)} s`, Math.min(W - 150, Math.max(L + 80, X(tc))), 34 + 0); g.textAlign = 'left';
      g.fillStyle = '#8fa0b0'; g.textAlign = 'left'; g.font = '600 26px "JetBrains Mono"'; [0, 0.5, 1, 1.5, 2].forEach((k) => g.fillText(`${fix(k * T, 2)}`, X(k * T) - 20, H - 64 + 30 - 30 + 30));
    });
    // khối + mũi tên
    osc.set(s.x);
    const bx = X0 + s.x * UC, top = B0 + osc.blockTop + 0.08;
    const lv = (s.v / vm) * 0.6, la = (s.a / am) * 0.6;
    if (Math.abs(lv) > 0.03) aV.set(V(bx, top + 0.2, OZ), V(bx + lv, top + 0.2, OZ)); else aV.visible = false;
    if (Math.abs(la) > 0.03) aA.set(V(bx, top, OZ), V(bx + la, top, OZ)); else aA.visible = false;
  }
  const fig = ctx.page.querySelector('#on-k-fig');
  let figLast = -1;
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); if (run) { t += dt / 2; sT.set(+(t % (2 * T)).toFixed(3)); } paint(); const k = Math.round((t % (2 * T)) * 40); if (fig && k !== figLast) { figLast = k; drawFig(fig, { A, T, t }); } });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  let runBtn;
  const setRun = (v) => { run = v; runBtn.innerHTML = run ? oic('pause', 'Dừng') : oic('play', 'Chạy'); };
  const sT = rangeCtl({ label: 't', min: 0, max: 2, step: 0.01, value: 0, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { setRun(false); t = Math.min(v, 2 * T); } });
  async function jump(phase, label) {
    setRun(false);
    const t1 = phase / w(), t0 = t % (2 * T);
    shot(ctx, V(0.15, 1.1, -0.5), { zoom: 0.62, hold: 4500 });
    await ctx.tween(1200, (k) => { t = t0 + (t1 - t0) * k; sT.set(+t.toFixed(3)); });
    if (ctx.alive) sfx.pitchOf((1 + Math.cos(phase)) / 2, { vol: 0.6 });
    const s = shm(A, w(), 0, t);
    status(label, `x = ${fix(s.x, 2)} cm; v = ${fix(Math.abs(s.v) < 0.05 ? 0 : s.v, 1)} cm/s; a = ${fix(Math.abs(s.a) < 0.5 ? 0 : s.a, 0)} cm/s². Đường xanh dọc cắt ba đồ thị cùng lúc.`);
    return s;
  }
  const btns = ctx.controls([
    { label: oic('pause', 'Dừng'), primary: true, onClick: () => { setRun(!run); sfx.toggle(run); } },
    { label: oic('ruler', 'x = +A'), onClick: () => go(() => jump(0, 'x = +A (biên dương): v = 0, a = −ω²A')) },
    { label: oic('target', 'x = 0, đang giảm'), onClick: () => go(() => jump(Math.PI / 2, 'Qua VTCB theo chiều âm: |v| lớn nhất, a = 0')) },
    { label: oic('ruler', 'x = −A'), onClick: () => go(() => jump(Math.PI, 'x = −A (biên âm): v = 0, a = +ω²A')) },
    { label: oic('graph', 'Thêm Φ – e'), onClick: () => { extra = !extra; if (extra) sfx.appear({ vol: 0.5 }); else sfx.vanish({ vol: 0.5 }); const bt = btns[4]; if (bt) bt.innerHTML = oic('graph', extra ? 'Ẩn Φ – e' : 'Thêm Φ – e'); status(extra ? 'Hàng thứ tư: Φ (liền) và e (đứt) của khung dây quay' : 'Ẩn hàng Φ – e', 'e đạt cực đại khi Φ = 0 và bằng 0 khi Φ cực đại: e trễ pha π/2 so với Φ (giống cách đọc v theo x).'); } },
    sT,
  ]);
  runBtn = btns[0];
  ctx.runs.xmax = () => go(async () => {
    A = DE.A; T = DE.T;
    const s = await jump(0, 'x đạt cực đại dương');
    ctx.info('Kiểm tra', `Đường thời gian cắt đồ thị x ở đỉnh, cắt v ở <b>0</b> và cắt a ở đáy: <b>a = −ω²A = ${fix(s.a, 0)} cm/s²</b> (cực đại, hướng về VTCB).`);
  });
  setRun(true); paint(); wireShort(ctx.page);
  status('Ba đồ thị x, v, a trên cùng một trục thời gian', 'Kéo thanh trượt t (hoặc bấm x = +A, x = 0, x = −A) để đọc đồng thời ba đại lượng. v sớm pha π/2 so với x; a ngược pha với x.');
}

export const page811 = {
  title: 'Kĩ thuật đa trục',
  caption: ['Hình 8.11. Ba đồ thị x, v, a chung một trục thời gian', 'Kéo t hoặc bấm x = +A, x = 0, x = −A; Thêm Φ – e'],
  html: T811,
  scene,
};
