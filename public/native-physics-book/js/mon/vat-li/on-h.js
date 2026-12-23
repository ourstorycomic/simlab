// Chương 8 — Ôn tập lớp 10–11 · trang 8.8: phương trình x, v, a của dao động điều hoà (Dạng 6).
// Mô hình: con lắc lò xo nằm ngang cỡ lớn (thước −6…+6 cm, vẽ 1 cm ↔ 0,24 đơn vị), mũi tên v (xanh) và a (đỏ) gắn trên khối,
// cảm biến chuyển động siêu âm ở đầu phải đo x, bộ ghi số liệu hiện x, v, a. Bảng công thức + số in giấy trước bàn.
// Phát chậm ×4 tuỳ chọn (Như đề T = 0,5 s quá nhanh để nhìn); số trên bộ ghi là số thật.
// Như đề: x = 5cos(4πt) cm → T = 0,5 s, f = 2 Hz, vmax = 20π ≈ 62,8 cm/s, amax = 80π² ≈ 790 cm/s².
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { fix, shm, vmax, amax, omegaFromT } from './on-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, decal, lcdPlate, routeWire } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { V, ON, oic, so, springOsc, vec, cbox } from './on-kit.js';
import { T88 } from './on-text.js';

const B0 = 0.07, UC = 0.24, OZ = 0.6;
const DE = { A: 5, T: 0.5 };

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const osc = springOsc({ len: 4.1, xEq: 0.25, u: UC, cmMax: 6, blockW: 0.46 }); osc.obj.position.set(-0.25, B0, OZ); ctx.add(osc.obj);
  const X0 = -0.25 + 0.25;                    // VTCB (toạ độ trang)
  // cảm biến chuyển động siêu âm trên giá nhỏ ở đầu phải, hướng về khối
  const sen = new THREE.Group(); sen.position.set(2.32, B0, OZ); ctx.add(sen);
  const sb = rbox(0.24, 0.04, 0.34, 0.01, 0x4a4f57); sen.add(sb);
  const sp = rbox(0.05, 0.2, 0.05, 0.01, P.steel); sp.position.y = 0.04; sen.add(sp);
  const head = cbox(0.14, 0.2, 0.26, 0.03, 0xe0a92a); head.position.y = 0.33; sen.add(head);
  [-0.06, 0.06].forEach((z) => { const tr = disc(0.045, 0.02, 0x2a2725, { seg: 18 }); tr.rotation.z = Math.PI / 2; tr.position.set(-0.075, 0.33, z); sen.add(tr); const mesh = disc(0.035, 0.022, 0x8d949b, { seg: 18 }); mesh.rotation.z = Math.PI / 2; mesh.position.set(-0.078, 0.33, z); sen.add(mesh); });
  const st = decal('CẢM BIẾN', { h: 0.024, color: '#3a2f24', weight: 900 }); st.position.set(0, 0.42, 0.131); sen.add(st);
  // xung siêu âm (vòng cung mờ chạy về khối)
  const pulse = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.006, 6, 24, Math.PI * 0.6), new THREE.MeshBasicMaterial({ color: 0xe0a92a, transparent: true, opacity: 0.7 }));
  pulse.rotation.set(0, Math.PI / 2, Math.PI * 0.7); pulse.raycast = () => {}; ctx.add(pulse, { pop: false });
  // bộ ghi số liệu phía sau
  const lg = new THREE.Group(); lg.position.set(1.15, B0, -0.55); ctx.add(lg);
  const lb = rbox(1.1, 0.4, 0.42, 0.04, 0xe7dfcc); lg.add(lb);
  const l1 = lcdPlate(0.3, 0.1), l2 = lcdPlate(0.3, 0.1), l3 = lcdPlate(0.3, 0.1);
  [l1, l2, l3].forEach((l, i) => { l.position.set(-0.35 + i * 0.35, 0.24, 0.212); lg.add(l); });
  ['x (cm)', 'v (cm/s)', 'a (cm/s²)'].forEach((t, i) => { const d = decal(t, { h: 0.03, color: '#4a4f57', weight: 800 }); d.position.set(-0.35 + i * 0.35, 0.33, 0.212); lg.add(d); });
  const lt = decal('BỘ GHI SỐ LIỆU', { h: 0.03, color: '#4a4f57', weight: 900 }); lt.position.set(0, 0.1, 0.212); lg.add(lt);
  const sen0 = V(2.32, B0 + 0.04, OZ - 0.16), lg0 = V(1.15 + 0.45, B0 + 0.1, -0.55 + 0.21);
  ctx.add(routeWire([V(2.32, B0 + 0.3, OZ - 0.13), V(2.32, B0 + 0.017, OZ - 0.13), V(2.32, B0 + 0.017, 0.0), V(lg0.x, B0 + 0.017, 0.0), V(lg0.x, B0 + 0.017, lg0.z + 0.05), V(lg0.x, lg0.y, lg0.z + 0.02)], 0x2d2d30, { r: 0.012 }), { pop: false });
  // vectơ + nhãn
  const aV = vec(ON.vel, { r: 0.024, head: 0.11 }), aA = vec(ON.accR, { r: 0.024, head: 0.11 });
  ctx.add(aV, { pop: false }); ctx.add(aA, { pop: false });
  const rV = readout('v', V(0, 1, 0), V(0, 1, 0), { color: '#2f6fb0', minChars: 6, h: 0.13 }); ctx.add(rV.obj, { pop: false });
  const rA = readout('a', V(0, 1, 0), V(0, 1, 0), { color: '#d2452e', minChars: 6, h: 0.13 }); ctx.add(rA.obj, { pop: false });
  let figV = null;
  const card = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Phương trình dao động', paint: (b) => {
    if (!figV) return;
    b.innerHTML = linesHTML([{ text: `x = ${fix(A, 1)}cos(${fix(2 / T, 2)}πt) cm`, big: true },
      `ω = 2π/T = ${fix(w(), 2)} rad/s · T = ${fix(T, 2)} s · f = ${fix(1 / T, 2)} Hz`,
      { text: `vmax = A·ω = ${fix(figV.vm, 1)} cm/s (ở VTCB)`, color: '#2f6fb0' }, { text: `amax = ω²·A = ${fix(figV.am, 0)} cm/s² (ở biên)`, color: '#d2452e' },
      { text: 'v sớm pha π/2 so với x; a = −ω²x ngược pha với x', note: true }]);
  } } });
  card.obj.position.set(0.25, 0.003, 2.42); ctx.add(card.obj);

  /* ---------- trạng thái ---------- */
  let A = 4, T = 1, t = 0, run = true, slow = false, busy = false;
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  const w = () => omegaFromT(T);
  function show() {
    const s = shm(A, w(), 0, t), vm = vmax(A, w()), am = amax(A, w());
    osc.set(s.x);
    const bx = X0 + s.x * UC, top = B0 + osc.blockTop + 0.1;
    const lv = (s.v / vm) * 0.7, la = (s.a / am) * 0.7;
    if (Math.abs(lv) > 0.03) aV.set(V(bx, top + 0.22, OZ), V(bx + lv, top + 0.22, OZ)); else aV.visible = false;
    if (Math.abs(la) > 0.03) aA.set(V(bx, top, OZ), V(bx + la, top, OZ)); else aA.visible = false;
    rV.obj.visible = aV.visible; rA.obj.visible = aA.visible;
    rV.set(`v = ${fix(s.v, 1)} cm/s`); rA.set(`a = ${fix(s.a, 0)} cm/s²`);
    rV.at(V(bx + lv + Math.sign(lv) * 0.42, top + 0.3, OZ)); rV.move(V(bx + lv, top + 0.22, OZ));
    rA.at(V(bx + la + Math.sign(la) * 0.42, top - 0.08, OZ + 0.05)); rA.move(V(bx + la, top, OZ));
    l1.show(fix(s.x, 2)); l2.show(fix(s.v, 1)); l3.show(fix(s.a, 0));
    // xung siêu âm đi từ cảm biến tới mặt phải khối
    const right = bx + osc.blockW / 2 + 0.02, k = (t * 3) % 1;
    pulse.position.set(2.24 - (2.24 - right) * k, B0 + 0.33, OZ); pulse.material.opacity = 0.7 * (1 - k);
    figV = { vm, am };
    card.draw((g) => {
      g.fillStyle = '#2a2d33'; g.font = '800 36px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(`x = ${fix(A, 1)}cos(${fix(2 / T, 2)}πt) cm`, 30, 40);
      g.font = '700 30px "JetBrains Mono"';
      g.fillStyle = '#2a2d33'; g.fillText(`ω = 2π/T = ${fix(w(), 2)} rad/s   T = ${fix(T, 2)} s   f = ${fix(1 / T, 2)} Hz`, 30, 100);
      g.fillStyle = '#2f6fb0'; g.fillText(`vmax = A·ω = ${fix(vm, 1)} cm/s  (ở VTCB)`, 30, 160);
      g.fillStyle = '#d2452e'; g.fillText(`amax = ω²·A = ${fix(am, 0)} cm/s²  (ở biên)`, 30, 220);
      g.fillStyle = '#6b6f75'; g.font = '600 28px "Be Vietnam Pro"'; g.fillText('v sớm pha π/2 so với x; a = −ω²x ngược pha với x', 30, 278);
    }, `${A}|${T}`);
  }
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); if (run) t += dt / (slow ? 4 : 1); show(); });
  async function go(fn) { if (busy) return; busy = true; [sA, sT].forEach((s) => s.disable(true)); try { await fn(); } finally { busy = false; [sA, sT].forEach((s) => s.disable(false)); } }
  const sA = rangeCtl({ label: 'A', min: 2, max: 6, step: 0.5, value: A, unit: 'cm', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; A = v; hint(); } });
  const sT = rangeCtl({ label: 'T', min: 0.5, max: 2, step: 0.25, value: T, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { if (busy) return; T = v; hint(); } });
  function hint() { status(`x = ${fix(A, 1)}cos(${fix(2 / T, 2)}πt) cm`, `vmax = Aω = ${fix(vmax(A, w()), 1)} cm/s ở VTCB; amax = ω²A = ${fix(amax(A, w()), 0)} cm/s² ở biên. Mũi tên đỏ (a) luôn hướng về VTCB.`); }
  let runBtn, slowBtn;
  const setRun = (v) => { run = v; runBtn.innerHTML = run ? oic('pause', 'Dừng') : oic('play', 'Chạy'); };
  const setSlow = (v) => { slow = v; slowBtn.innerHTML = oic('clock', slow ? 'Thời gian thật' : 'Phát chậm ×4'); };
  async function stopAt(phase, label) {
    setRun(false);
    const ph0 = (w() * t) % (2 * Math.PI), need = (phase - ph0 + 4 * Math.PI) % (2 * Math.PI) || 2 * Math.PI;
    const t0 = t;
    shot(ctx, V(X0, 0.7, OZ), { zoom: 0.55, hold: 5000 });
    await ctx.tween(1600, (k) => { t = t0 + (need / w()) * k; }, (k) => 1 - (1 - k) * (1 - k));
    const s = shm(A, w(), 0, t);
    if (ctx.alive) sfx.pitchOf(Math.abs(s.v) / (6 * omegaFromT(0.5)), { vol: 0.6 });
    status(label, `x = ${fix(s.x, 2)} cm; v = ${fix(Math.abs(s.v) < 0.05 ? 0 : s.v, 1)} cm/s; a = ${fix(Math.abs(s.a) < 0.5 ? 0 : s.a, 0)} cm/s².`);
    return s;
  }
  const btns = ctx.controls([
    { label: oic('pause', 'Dừng'), primary: true, onClick: () => { if (busy) return; setRun(!run); sfx.toggle(run); } },
    { label: oic('ruler', 'Dừng ở biên'), onClick: () => go(() => stopAt(0, 'Ở biên dương: v = 0, a cực đại hướng về VTCB')) },
    { label: oic('target', 'Dừng ở VTCB'), onClick: () => go(() => stopAt(Math.PI / 2, 'Ở VTCB: tốc độ lớn nhất, a = 0')) },
    { label: oic('clock', 'Phát chậm ×4'), onClick: () => { setSlow(!slow); sfx.select({ pitch: slow ? 0.8 : 1, vol: 0.5 }); } },
    { label: oic('target', 'Như đề: x = 5cos(4πt) cm'), onClick: () => go(async () => {
      A = 5; T = 0.5; sA.set(5); sT.set(0.5); setSlow(true); setRun(true); t = 0; hint();
      shot(ctx, V(X0, 0.6, OZ), { zoom: 0.6, hold: 4500 });
      ctx.info('Như đề (Dạng 6)', 'x = 5cos(4πt) cm: A = 5 cm, ω = 4π rad/s<br><b>T = 0,5 s</b>; <b>f = 2 Hz</b><br>vmax = Aω = 20π ≈ <b>62,8 cm/s</b>; amax = ω²A = 80π² ≈ <b>790 cm/s²</b>');
      so.done(); await ctx.sleep(1000);
    }) },
    sA, sT,
  ]);
  [runBtn, , , slowBtn] = btns;
  ctx.runs.bien = () => go(async () => {
    A = 5; T = 1; sA.set(5); sT.set(1);
    const s = await stopAt(0, 'Vật ở biên x = +A');
    ctx.info('Kiểm tra', `Tại biên x = +A: <b>v = 0</b> (mũi tên xanh biến mất), <b>|a| = ω²A = ${fix(Math.abs(s.a), 0)} cm/s²</b> lớn nhất, hướng về VTCB.`);
  });
  setSlow(false); show(); wireShort(ctx.page); hint();
}

export const page88 = {
  title: 'Phương trình x, v, a',
  caption: ['Hình 8.8. Con lắc lò xo, cảm biến chuyển động và bộ ghi số liệu', 'Dừng ở biên / VTCB để so sánh v và a; Như đề: x = 5cos(4πt)'],
  html: T88,
  scene,
};
