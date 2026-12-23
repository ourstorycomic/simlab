// Chương 8 — Ôn tập lớp 10–11 · trang 8.6: chuyển động tròn đều (Dạng 5).
// Mô hình: quạt bàn lớn (cánh quay trong mặt phẳng hướng về người xem), chấm sơn đỏ trên một cánh cách trục r (vẽ: 1 m ↔ 1,7 đơn vị).
// Vectơ vận tốc v (xanh, tiếp tuyến) và gia tốc hướng tâm aht (đỏ, hướng vào trục) gắn trên chấm sơn.
// Đèn chớp: loé đúng tần số quay → cánh quạt như đứng yên (thấy rõ chấm sơn và hai vectơ). Máy đo tốc độ quay laser chỉ vòng/phút.
// Bảng số in giấy trước bàn. Quạt tăng tốc đều; cánh vẽ ở tốc độ mắt theo kịp + đĩa mờ, số đo là số thật.
// Như đề: r = 0,5 m, 2 vòng/s → ω = 4π rad/s, v ≈ 6,28 m/s, aht ≈ 79 m/s².
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, omegaFromF, circular } from './on-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { P, bench, readout, shot, rbox } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { V, ON, oic, so, deskFan, strobe, tachometer, vec } from './on-kit.js';
import { T86 } from './on-text.js';

const B0 = 0.07, U = 1.6;                     // đơn vị cảnh trên 1 m bán kính
const FX = -0.85, FZ = 0.55;                    // vị trí quạt
const DE = { r: 0.5, f: 2 };
const piTxt = (x) => `${fix(x / Math.PI, x / Math.PI % 1 ? 2 : 0)}π`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const fan = deskFan({ R: 0.88, hub: 1.12 }); fan.obj.position.set(FX, B0, FZ); ctx.add(fan.obj);
  const hubW = fan.hub.clone().add(fan.obj.position);
  const blur = new THREE.Mesh(new THREE.CircleGeometry(0.88, 48), new THREE.MeshBasicMaterial({ color: 0x9cc0dc, transparent: true, opacity: 0, depthWrite: false }));
  blur.position.set(hubW.x, hubW.y, hubW.z - 0.1); blur.raycast = () => {}; ctx.add(blur, { pop: false });
  const st = strobe(); st.obj.position.set(1.3, B0, 1.1); st.obj.rotation.y = Math.atan2(FX - 1.3, FZ - 1.1); ctx.add(st.obj);
  const tc = tachometer(); tc.obj.position.set(0.75, B0, -0.2); ctx.add(tc.obj);
  // dải phản quang trên chóp quạt → điểm laser
  tc.aim(hubW.clone().sub(tc.obj.position).add(V(0, 0, 0.06)));
  const aV = vec(ON.vel, { r: 0.022, head: 0.1 }), aA = vec(ON.accR, { r: 0.022, head: 0.1 });
  ctx.add(aV, { pop: false }); ctx.add(aA, { pop: false });
  const rV = readout('v = 0,00 m/s', V(1.75, 1.35, 0.3), null, { color: '#2f6fb0', minChars: 12, h: 0.13 }); ctx.add(rV.obj, { pop: false });
  const rA = readout('aₕₜ = 0 m/s²', V(1.75, 1.15, 0.3), null, { color: '#d2452e', minChars: 12, h: 0.13 }); ctx.add(rA.obj, { pop: false });
  // vòng quỹ đạo của chấm sơn (nét đứt mảnh trên lồng quạt)
  const orbitMat = new THREE.LineDashedMaterial({ color: 0xd2452e, dashSize: 0.05, gapSize: 0.04, transparent: true, opacity: 0.8 });
  let orbit = null;
  const setOrbit = (rr) => {
    if (orbit) ctx.group.remove(orbit);
    const pts = []; for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(V(hubW.x + rr * Math.cos(a), hubW.y + rr * Math.sin(a), hubW.z - 0.072)); }
    orbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), orbitMat); orbit.computeLineDistances(); orbit.raycast = () => {};
    ctx.group.add(orbit);
  };
  let figF = null;
  const card = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Chấm sơn trên cánh quạt', paint: (b) => {
    if (!figF) return;
    const { w, c } = figF;
    b.innerHTML = kvHTML([['Tốc độ quay', `${fix(f, 1)} vòng/s = ${fix(f * 60, 0)} v/ph`], ['Tốc độ góc', `ω = 2πf = ${piTxt(w)} ≈ ${fix(w, 2)} rad/s`],
      ['Chu kì', `T = 1/f = ${fix(1 / f, 3)} s`], ['Bán kính', `r = ${fix(r, 2)} m`], ['Tốc độ', `v = ω·r ≈ ${fix(c.v, 2)} m/s`, '#2f6fb0'], ['Gia tốc hướng tâm', `aₕₜ = ω²·r ≈ ${fix(c.a, 1)} m/s²`, '#d2452e']]);
  } } });
  card.obj.position.set(0.25, 0.003, 2.42); ctx.add(card.obj);
  function table() {
    const w = omegaFromF(f), c = circular(r, w);
    figF = { w, c };
    card.draw((g) => {
      g.fillStyle = '#2a2d33'; g.font = '800 38px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Chấm sơn trên cánh quạt', 30, 40);
      const rows = [
        ['Tốc độ quay', `${fix(f, 1)} vòng/s = ${fix(f * 60, 0)} v/ph`],
        ['Tốc độ góc', `ω = 2πf = ${piTxt(w)} ≈ ${fix(w, 2)} rad/s`],
        ['Chu kì', `T = 1/f = ${fix(1 / f, 3)} s`],
        ['Bán kính', `r = ${fix(r, 2)} m`],
        ['Tốc độ', `v = ω·r ≈ ${fix(c.v, 2)} m/s`],
        ['Gia tốc hướng tâm', `aₕₜ = ω²·r ≈ ${fix(c.a, 1)} m/s²`],
      ];
      rows.forEach(([k, v], i) => {
        const col = i < 3 ? 0 : 1, row = i % 3, x = 30 + col * 640, y = 120 + row * 100;
        g.fillStyle = '#6b6f75'; g.font = '700 32px "Be Vietnam Pro"'; g.fillText(k, x, y - 22);
        g.fillStyle = i === 4 ? '#2f6fb0' : i === 5 ? '#d2452e' : '#2a2d33'; g.font = '700 38px "JetBrains Mono"'; g.fillText(v, x, y + 20);
      });
    }, `${f}|${r}`);
  }

  /* ---------- trạng thái ---------- */
  let f = 1, r = 0.4, on = false, spin = 0, theta = 0, shown = 0, strobeOn = false, nextFlash = 0, busy = false, hum = null, tLoc = 0;
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  function placeDot(ang) {
    fan.rotor.rotation.z = ang;
    const a0 = ang;                                     // chấm sơn ở góc 0 trên cánh thứ nhất
    const rr = r * U, p = V(hubW.x + rr * Math.cos(a0), hubW.y + rr * Math.sin(a0), hubW.z - 0.07);
    const c = circular(r, spin);                         // số đo thật theo tốc độ quay hiện tại
    const t = V(-Math.sin(a0), Math.cos(a0), 0), n = V(-Math.cos(a0), -Math.sin(a0), 0);
    const lv = c.v * 0.07, la = c.a * 0.0028;            // độ dài tỉ lệ thuận với v và aₕₜ
    if (lv) aV.set(p, p.clone().addScaledVector(t, lv)); else aV.visible = false;
    if (la) aA.set(p, p.clone().addScaledVector(n, Math.min(la, rr - 0.04))); else aA.visible = false;
  }
  function numbers() {
    const w = omegaFromF(f), c = circular(r, w), k = spin / (w || 1);
    rV.set(`v = ${fix(c.v * k, 2)} m/s`); rA.set(`aₕₜ = ${fix(c.a * k * k, 1)} m/s²`);
    fan.lcd.show(`${fix(f * 60 * k, 0)} v/ph`); tc.show(`${fix(f * 60 * k, 0)}`);
    table();
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); tLoc += dt;
    const w = omegaFromF(f), target = on ? w : 0;
    // tăng / giảm tốc đều như quạt thật (đạt tốc độ đặt sau ~2 s), không phát chậm
    const acc = Math.max(w, 6) / 2;
    spin = spin < target ? Math.min(target, spin + acc * dt) : Math.max(target, spin - acc * dt);
    // vẽ cánh ở tốc độ mắt theo kịp (≤ 15 rad/s ≈ 2,4 vòng/s) + đĩa mờ chuyển động khi quay nhanh; số đo vẫn theo tốc độ thật
    theta += Math.min(spin, 15) * dt;
    blur.material.opacity = strobeOn ? 0 : 0.45 * Math.min(1, Math.max(0, spin - 8) / 20);
    if (strobeOn && spin > 0.5) {
      // đèn chớp loé đúng tần số quay → mỗi lần loé chấm sơn ở cùng một chỗ: cánh như đứng yên
      if (tLoc >= nextFlash) { nextFlash = tLoc + Math.max(0.12, (2 * Math.PI) / spin); st.flash(); so.flash(); }
      placeDot(shown);
    } else placeDot(theta);
    st.update(dt);
    if (hum && (on || spin > 0)) {
      hum.set(Math.min(1, spin / 31));
      hum.rate(spin * 60 / (2 * Math.PI));
    } else if (hum) { hum.stop(); hum = null; }
    numbers();
  });
  async function go(fn) { if (busy) return; busy = true; [sF, sR].forEach((s) => s.disable(true)); try { await fn(); } finally { busy = false; [sF, sR].forEach((s) => s.disable(false)); } }
  const sF = rangeCtl({ label: 'Tốc độ quay', min: 0.5, max: 5, step: 0.5, value: f, unit: 'vòng/s', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; f = v; hint(); } });
  const sR = rangeCtl({ label: 'r', min: 0.1, max: 0.5, step: 0.05, value: r, unit: 'm', show: (v) => fix(v, 2), onInput: (v) => { if (busy) return; r = v; fan.setDot(r * U); setOrbit(r * U); hint(); } });
  function hint() {
    const w = omegaFromF(f), c = circular(r, w);
    status(`f = ${fix(f, 1)} vòng/s → ω = 2πf = ${piTxt(w)} rad/s; r = ${fix(r, 2)} m`, `v = ω·r ≈ ${fix(c.v, 2)} m/s; aₕₜ = ω²·r ≈ ${fix(c.a, 1)} m/s². Bật quạt rồi bật Đèn chớp để "đóng băng" cánh.`);
  }
  let onBtn, stBtn;
  const setOn = (v) => { on = v; onBtn.innerHTML = oic('fan', on ? 'Tắt quạt' : 'Bật quạt'); if (on && !hum) hum = loop(ctx, 'motor', { rpm: 0, level: 0, vol: 0.35 }); sfx.toggle(on); };
  const setStrobe = (v) => { strobeOn = v; stBtn.innerHTML = oic('flash', strobeOn ? 'Tắt đèn chớp' : 'Đèn chớp'); nextFlash = 0; shown = Math.PI / 2 - 0.35; };
  const btns = ctx.controls([
    { label: oic('fan', 'Bật quạt'), primary: true, onClick: () => { setOn(!on); if (on) shot(ctx, hubW.clone(), { zoom: 0.55, hold: 3000 }); hint(); } },
    { label: oic('flash', 'Đèn chớp'), onClick: () => { setStrobe(!strobeOn); sfx.toggle(strobeOn); if (strobeOn) { shot(ctx, hubW.clone(), { zoom: 0.5, hold: 3500 }); status('Đèn chớp loé đúng mỗi vòng quay một lần', 'Mỗi lần loé chấm sơn đều ở cùng chỗ → cánh quạt như đứng yên, thấy rõ v tiếp tuyến và aht hướng vào tâm.'); } } },
    { label: oic('target', 'Như đề: 0,5 m, 2 vòng/s'), onClick: () => go(async () => {
      f = 2; r = 0.5; sF.set(2); sR.set(0.5); fan.setDot(r * U); setOrbit(r * U);
      if (!on) setOn(true);
      shot(ctx, hubW.clone(), { zoom: 0.55, hold: 4500 });
      await ctx.sleep(3000);
      if (!strobeOn) setStrobe(true);
      ctx.info('Như đề (Dạng 5)', 'ω = 2π · 2 = <b>4π rad/s</b><br>v = ω·r = 4π · 0,5 = 2π ≈ <b>6,28 m/s</b><br>aₕₜ = ω²·r = (4π)² · 0,5 = 8π² ≈ <b>79 m/s²</b>');
      so.done();
    }) },
    sF, sR,
  ]);
  [onBtn, stBtn] = btns;
  ctx.runs.gapdoir = () => go(async () => {
    f = 2; sF.set(2); if (!on) setOn(true);
    r = 0.25; sR.set(0.25); fan.setDot(r * U); setOrbit(r * U);
    if (!strobeOn) setStrobe(true);
    shot(ctx, hubW.clone(), { zoom: 0.55, hold: 7000 });
    await ctx.sleep(2500);
    const c1 = circular(0.25, omegaFromF(2));
    status(`r = 0,25 m: v ≈ ${fix(c1.v, 2)} m/s, aht ≈ ${fix(c1.a, 1)} m/s²`, 'Giờ dời chấm sơn ra xa trục gấp đôi.');
    await ctx.tween(1200, (k) => { r = 0.25 + 0.25 * k; fan.setDot(r * U); setOrbit(r * U); }, (k) => k);
    r = 0.5; sR.set(0.5); setOrbit(r * U);
    await ctx.sleep(1500);
    const c2 = circular(0.5, omegaFromF(2));
    ctx.info('Kiểm tra', `Cùng ω = 4π rad/s: r = 0,25 m → v = ${fix(c1.v, 2)} m/s, aₕₜ = ${fix(c1.a, 1)} m/s²;<br>r = 0,5 m → v = <b>${fix(c2.v, 2)} m/s</b>, aₕₜ = <b>${fix(c2.a, 1)} m/s²</b>. Cả hai đều <b>gấp đôi</b> (v ∝ r, aht ∝ r).`);
  });

  fan.setDot(r * U); setOrbit(r * U); placeDot(0); numbers(); wireShort(ctx.page); hint();
}

export const page86 = {
  title: 'Chuyển động tròn đều',
  caption: ['Hình 8.6. Quạt bàn, đèn chớp và máy đo tốc độ quay', 'Bật quạt, bật Đèn chớp; chỉnh tốc độ quay và r'],
  html: T86,
  scene,
};
