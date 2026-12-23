// Chương 8 — Ôn tập lớp 10–11 · trang 8.12: ôn tập chương — 4 trạm kiểm chứng, MỖI LẦN MỘT TRẠM (mẫu tu-k.js).
// A (Phần II): ô tô 1200 kg, F kéo 3000 N, F cản 600 N → hợp lực 2400 N, a = 2 m/s², sau 5 s v = 10 m/s; cặp lực mặt đường – bánh xe.
// B (III.1): bể nước trên tháp, mỗi giây 500 kg nước rơi 80 m (thu nhỏ), H = 90 % → 𝒫 điện = 360 kW.
// C (III.2): quạt 1200 vòng/phút, điểm cách trục 0,2 m → v = 8π ≈ 25,1 m/s (đèn chớp đóng băng cánh).
// D (III.3): u = 200cos(100πt) V, đèn sáng khi |u| ≥ 100√3 V → mỗi chu kì sáng 2π/3 rad → T/3 ≈ 6,67 ms.
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, accel, hydroPower, omegaFromRpm, circular, lampOnTime } from './on-core.js';
import { wireShort } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, decal, solid, lcdPlate, lampHolder, routeWire, tipOf } from './mem-kit.js';
import { flowWater, waterSheet, funcGen } from './xc-kit.js';
import { V, ON, oic, so, toyCar, road, vec, deskFan, strobe, tachometer, trigDial, cbox } from './on-kit.js';
import { T812 } from './on-text.js';

const B0 = 0.07, TAU = Math.PI * 2;
/** thời gian đèn sáng (s) khi pha đi từ 0 tới ph (≤ 2π): đo phần giao với các cung |cos| ≥ th — không phụ thuộc khung hình */
const litUpTo = (ph, th, T) => { const a = Math.acos(th), arcs = [[0, a], [Math.PI - a, Math.PI + a], [2 * Math.PI - a, 2 * Math.PI]]; let m = 0; arcs.forEach(([x0, x1]) => { m += Math.max(0, Math.min(ph, x1) - x0); }); return (m / (2 * Math.PI)) * T; };


function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group(), D: new THREE.Group() };
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  const done = {};

  /* ===== Trạm A: ô tô trên đường ===== */
  const rdA = road(4.8, 0.7); rdA.position.set(0, B0, 0.45); G.A.add(rdA);
  const car = toyCar({ hex: 0xc8553d, label: '1200 kg' }); car.obj.scale.setScalar(1.35); car.obj.position.set(-1.7, B0 + 0.02, 0.45); G.A.add(car.obj);
  const fK = vec(ON.force, { r: 0.026, head: 0.12 }), fC = vec(0x6b6f75, { r: 0.026, head: 0.12 }), aCar = vec(ON.acc, { r: 0.024, head: 0.11 });
  G.A.add(fK, fC, aCar);
  const rK = readout('F = 3000 N', V(0, 0, 0), V(0, 0, 0), { color: '#c8553d', minChars: 10, h: 0.12 }); G.A.add(rK.obj);
  const rC = readout('Fc = 600 N', V(0, 0, 0), V(0, 0, 0), { color: '#4a4f57', minChars: 10, h: 0.12 }); G.A.add(rC.obj);
  const spd = new THREE.Group(); spd.position.set(1.7, B0, -0.55); G.A.add(spd);
  const spB = rbox(0.8, 0.42, 0.3, 0.04, 0xe7dfcc); spd.add(spB);
  const spL = lcdPlate(0.62, 0.16); spL.position.set(0, 0.26, 0.152); spd.add(spL);
  const spT = decal('TỐC KẾ · ĐỒNG HỒ', { h: 0.04, color: '#4a4f57', weight: 800 }); spT.position.set(0, 0.08, 0.152); spd.add(spT);
  const tL = lcdPlate(0.62, 0.12); tL.position.set(0, 0.5, 0.0); tL.visible = false; spd.add(tL);
  function placeCar(on = true) {
    const p = car.obj.position, s = 1.35;
    fK.visible = fC.visible = aCar.visible = rK.obj.visible = rC.obj.visible = on; if (!on) return;
    fK.set(V(p.x + 0.56 * s, B0 + 0.25, p.z), V(p.x + 0.56 * s + 0.75, B0 + 0.25, p.z));
    fC.set(V(p.x - 0.56 * s, B0 + 0.25, p.z), V(p.x - 0.56 * s - 0.15, B0 + 0.25, p.z));
    aCar.set(V(p.x - 0.3, B0 + 0.68, p.z), V(p.x + 0.35, B0 + 0.68, p.z));
    rK.at(V(p.x + 1.25, B0 + 0.55, p.z + 0.1)); rK.move(V(p.x + 1.1, B0 + 0.26, p.z));
    rC.at(V(Math.max(-2.05, p.x - 0.95), B0 + 0.62, p.z + 0.1)); rC.move(V(p.x - 0.85, B0 + 0.26, p.z));
  }
  async function runA() {
    car.obj.position.x = -1.7; placeCar(true); spL.show('v = 0,0 m/s');
    shot(ctx, V(-0.3, 0.6, 0.45), { zoom: 0.55, hold: 0 });
    const a = accel(3000 - 600, 1200);
    status(`Hợp lực = 3000 − 600 = 2400 N → a = 2400/1200 = ${fix(a, 0)} m/s²`, 'Đồng hồ chạy 5 s; tốc kế tăng đều 2 m/s mỗi giây.');
    const hum = loop(ctx, 'motor', { rpm: 0, level: 0, vol: 0.35 });
    await ctx.tween(5000, (k) => {
      const t = 5 * k, x = -1.7 + 2.6 * k * k; car.roll((x - car.obj.position.x) / 1.35); car.obj.position.x = x; placeCar(true);
      hum.rate(1200 * k); hum.set(k);
      spL.show(`t=${fix(t, 1)}s v=${fix(a * t, 1)}`);
    }, (k) => k);
    hum.stop(); so.done();
    spL.show('v = 10,0 m/s');
    ctx.info('Trạm A (Phần II)', 'a) Hợp lực = 3000 − 600 = <b>2400 N</b> — Đúng.<br>b) a = 2400/1200 = <b>2 m/s²</b> — Đúng.<br>c) Lực mặt đường lên xe và lực xe lên mặt đường đặt vào <b>hai vật khác nhau</b> nên không cân bằng nhau — Sai.<br>d) v = a·t = 2 · 5 = <b>10 m/s</b> — Đúng.');
  }

  /* ===== Trạm B: bể nước trên tháp → tua-bin – máy phát ===== */
  const towerX = -1.3;
  const legs = new THREE.Group(); legs.position.set(towerX, B0, -0.1); G.B.add(legs);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = rbox(0.06, 1.55, 0.06, 0.01, 0x8d949b); l.position.set(sx * 0.32, 0, sz * 0.32); legs.add(l); });
  [0.4, 0.9, 1.35].forEach((y) => [[0, -1], [0, 1]].forEach(([, sz]) => { const b = cbox(0.7, 0.03, 0.03, 0.008, 0x8d949b); b.position.set(0, y, sz * 0.32); legs.add(b); const c = cbox(0.03, 0.03, 0.7, 0.008, 0x8d949b); c.position.set(sz * 0.32, y, 0); legs.add(c); }));
  const tank = disc(0.48, 0.5, 0x5d7c99, { seg: 32 }); tank.position.set(0, 1.55, 0); legs.add(tank);
  const lid = disc(0.5, 0.06, 0x4f6b85, { seg: 32, rTop: 0.2 }); lid.position.set(0, 2.05, 0); legs.add(lid);
  const ws = waterSheet(0.6, 0.6, { rep: 2 }); ws.obj.position.set(towerX, B0 + 2.07, -0.1); ws.obj.visible = false;
  const tlab = decal('h = 80 m (thu nhỏ)', { h: 0.06, color: '#f3efe4', weight: 800 }); tlab.position.set(0, 1.8, 0.481); legs.add(tlab);
  const plant = new THREE.Group(); plant.position.set(0.75, B0, 0.55); G.B.add(plant);
  const turb = disc(0.28, 0.2, 0x5d7c99, { seg: 28 }); plant.add(turb);
  const runner = new THREE.Group(); runner.position.y = 0.21; plant.add(runner);
  for (let i = 0; i < 8; i++) { const b = cbox(0.2, 0.025, 0.05, 0.006, 0xd9a441); const pv = new THREE.Group(); pv.rotation.y = (i / 8) * TAU; b.position.x = 0.12; pv.add(b); runner.add(pv); }
  const gen = disc(0.22, 0.32, 0x2f5a9a, { seg: 28 }); gen.position.y = 0.26; plant.add(gen);
  const genLcd = lcdPlate(0.5, 0.14); genLcd.position.set(0.75, B0 + 0.85, 0.85);
  const lcdPost = rbox(0.56, 0.2, 0.06, 0.02, 0xe7dfcc); lcdPost.position.set(0.75, B0 + 0.75, 0.82); G.B.add(lcdPost, genLcd);
  const lcdLeg = rbox(0.05, 0.75, 0.05, 0.01, P.steel); lcdLeg.position.set(0.75, B0, 0.8); G.B.add(lcdLeg);
  const lcdFoot = rbox(0.24, 0.03, 0.2, 0.01, 0x4a4f57); lcdFoot.position.set(0.75, B0, 0.8); G.B.add(lcdFoot);
  const pipeC = new THREE.CatmullRomCurve3([V(towerX + 0.3, B0 + 1.55, 0.2), V(towerX + 0.55, B0 + 1.2, 0.3), V(0.1, B0 + 0.3, 0.55), V(0.47, B0 + 0.12, 0.55)]);
  const pipe = solid(new THREE.TubeGeometry(pipeC, 60, 0.07, 14), P.acrylic, { opacity: 0.25, crease: 0, shadow: false }); pipe.material.depthWrite = false; G.B.add(pipe);
  const fw = flowWater(pipeC, 0.055, { rep: 6 }); G.B.add(fw.obj);
  let flowB = 0;
  async function runB() {
    shot(ctx, V(-0.2, 1.0, 0.2), { zoom: 0.62, hold: 0 });
    const r = hydroPower(500, 80, 0.9);
    const hum = loop(ctx, 'water', { rate: 0, level: 0, vol: 0.4 });
    await ctx.tween(3000, (k) => { flowB = k; hum.rate(k); hum.set(k); genLcd.show(`${fix((r.Pdien / 1e3) * k, 0)} kW`); }, (k) => k);
    hum.stop(); so.done();
    ctx.info('Trạm B (III.1)', `𝒫cơ = q·g·h = 500 · 10 · 80 = 4·10⁵ W<br>𝒫điện = 0,9 · 4·10⁵ = 3,6·10⁵ W = <b>${fix(r.Pdien / 1e3, 0)} kW</b>`);
  }

  /* ===== Trạm C: quạt + đèn chớp ===== */
  const fan = deskFan({ R: 0.85, hub: 1.08 }); fan.obj.position.set(-0.6, B0, 0.45); G.C.add(fan.obj);
  const U = 0.85 / 0.25;                       // cánh dài 0,25 m (vẽ 0,85)
  fan.setDot(0.2 * U);
  const stC = strobe(); stC.obj.position.set(1.4, B0, 1.0); stC.obj.rotation.y = Math.atan2(-0.6 - 1.4, 0.45 - 1.0); G.C.add(stC.obj);
  const tcC = tachometer(); tcC.obj.position.set(1.2, B0, -0.3); G.C.add(tcC.obj);
  const hubC = fan.hub.clone().add(fan.obj.position);
  tcC.aim(hubC.clone().sub(tcC.obj.position).add(V(0, 0, 0.06)));
  const vC = vec(ON.vel, { r: 0.022, head: 0.1 }); G.C.add(vC);
  const rVC = readout('v = 0 m/s', V(1.6, 1.4, 0.4), V(0, 0, 0), { color: '#2f6fb0', minChars: 11, h: 0.14 }); G.C.add(rVC.obj);
  // Quay tự nhiên: tốc độ thật tăng đều tới 1200 vòng/phút trong 2,5 s; mắt người (và màn hình) không theo kịp 20 vòng/s nên
  // cánh vẽ quay ở tốc độ nhìn được (tối đa ~2,4 vòng/s) kèm đĩa mờ chuyển động; bật đèn chớp thì cánh "đứng yên" để đọc v.
  const blurC = new THREE.Mesh(new THREE.CircleGeometry(0.86, 48), new THREE.MeshBasicMaterial({ color: 0x9cc0dc, transparent: true, opacity: 0, depthWrite: false }));
  blurC.position.set(hubC.x, hubC.y, hubC.z - 0.06); blurC.raycast = () => {}; G.C.add(blurC);
  let spinC = 0, thC = 0, onC = false, shownC = 0, nextC = 0, tC = 0, strobeC = false;
  async function runC() {
    const wC = omegaFromRpm(1200);
    onC = true; strobeC = false; spinC = 0; shot(ctx, hubC.clone(), { zoom: 0.55, hold: 0 });
    const hum = loop(ctx, 'motor', { rpm: 0, level: 0, vol: 0.35 });
    status('Bật quạt: cánh tăng tốc lên 1200 vòng/phút', 'Máy đo tốc độ quay và màn hình quạt hiện số vòng/phút tăng dần.');
    await ctx.tween(2500, (k) => { spinC = wC * k; hum.set(k); hum.rate(1200 * k); }, (k) => k);
    spinC = wC;
    await ctx.sleep(1200);
    strobeC = true; nextC = 0;
    status('Bật đèn chớp đúng 20 lần/giây: cánh quạt như đứng yên', 'Thấy rõ chấm sơn cách trục 0,2 m và mũi tên vận tốc tiếp tuyến.');
    await ctx.sleep(1800); hum.stop();
    const c = circular(0.2, wC);
    so.done();
    ctx.info('Trạm C (III.2)', `ω = 2π·1200/60 = <b>40π rad/s</b><br>v = ω·r = 40π · 0,2 = 8π ≈ <b>${fix(c.v, 1)} m/s</b>`);
  }

  /* ===== Trạm D: đèn xoay chiều + mâm ===== */
  const fg = funcGen({ title: 'NGUỒN XOAY CHIỀU', sub: 'u = 200cos(100πt) V · phát chậm' }); fg.obj.position.set(-1.6, B0, -0.4); G.D.add(fg.obj);
  const lampD = lampHolder(); lampD.obj.position.set(1.6, B0, 0.6); lampD.obj.scale.setScalar(1.6); G.D.add(lampD.obj);
  const dial = trigDial({ R: 0.62, cy: 1.0, px: 900 }); dial.obj.position.set(0.0, B0, 0.1); G.D.add(dial.obj);
  const lcdD = lcdPlate(0.52, 0.15); lcdD.position.set(-0.9, B0 + 0.2, 0.935);
  const lcdBox = rbox(0.66, 0.36, 0.3, 0.03, 0xe7dfcc); lcdBox.position.set(-0.9, B0, 0.78); G.D.add(lcdBox, lcdD);
  const lcdLab = decal('THỜI GIAN ĐÈN SÁNG', { h: 0.04, color: '#4a4f57', weight: 800 }); lcdLab.position.set(-0.9, B0 + 0.32, 0.935); G.D.add(lcdLab);
  const Y0 = B0 + 0.017, ta = tipOf(fg.a), tb = tipOf(fg.b), la = tipOf(lampD.a), lb = tipOf(lampD.b);
  G.D.add(routeWire([ta, V(ta.x, ta.y, ta.z + 0.1), V(ta.x, Y0, ta.z + 0.2), V(ta.x, Y0, 1.3), V(la.x, Y0, 1.3), V(la.x, Y0, la.z + 0.12), V(la.x, la.y + 0.06, la.z + 0.12), la], P.wireRed));
  G.D.add(routeWire([tb, V(tb.x, tb.y, tb.z + 0.1), V(tb.x, Y0, tb.z + 0.2), V(tb.x, Y0, 1.2), V(lb.x, Y0, 1.2), V(lb.x, Y0, lb.z + 0.12), V(lb.x, lb.y + 0.06, lb.z + 0.12), lb], P.wireBlack));
  const TH = Math.sqrt(3) / 2, aTh = Math.acos(TH);
  dial.paint((g, w, h, C, R) => {
    g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h);
    [[-aTh, aTh], [Math.PI - aTh, Math.PI + aTh]].forEach(([a0, a1]) => { g.fillStyle = '#e0a92a44'; g.beginPath(); g.moveTo(C, C); g.arc(C, C, R, -a0, -a1, true); g.closePath(); g.fill(); g.strokeStyle = '#e0a92a'; g.lineWidth = 16; g.beginPath(); g.arc(C, C, R, -a0, -a1, true); g.stroke(); });
    g.strokeStyle = '#2a2d33'; g.lineWidth = 5; g.beginPath(); g.arc(C, C, R, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(C - R - 40, C); g.lineTo(C + R + 40, C); g.stroke();
    g.fillStyle = '#2a2d33'; g.font = '800 34px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText('|u| ≥ 100√3 V  ↔  |pha| ≤ π/6', C, 44);
    g.font = '700 30px "JetBrains Mono"'; g.fillText('U₀√3/2', C + R * TH - 20, C + 60); g.fillText('−U₀√3/2', C - R * TH + 20, C + 60);
  }, 'D');
  let phD = 0, litD = 0, runDf = false, finD = null;
  async function runD() {
    phD = 0; litD = 0; runDf = true;
    shot(ctx, V(0.5, 0.9, 0.3), { zoom: 0.62, hold: 0 });
    const hum = so.hum(ctx, { f: 100, type: 'sine', vol: 0.01 });
    await new Promise((r) => { finD = r; });
    hum.stop(); so.done();
    ctx.info('Trạm D (III.3)', `|u| ≥ 100√3 V = U₀√3/2 ↔ |pha| ≤ π/6 quanh mỗi đỉnh → tổng 4 · π/6 = 2π/3<br>Δt = (2π/3)/(2π) · 0,02 = <b>${fix(lampOnTime(200, 100 * Math.sqrt(3), 0.02) * 1000, 2)} ms</b> (= T/3)`);
  }

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    // B
    fw.update(dt, flowB * 1.6); runner.rotation.y += dt * 10 * flowB;
    // C
    const wC = omegaFromRpm(1200); if (!onC) spinC = Math.max(0, spinC - dt * 40); tC += dt;
    const show = Math.min(spinC, 15);                             // tốc độ vẽ: ≤ 15 rad/s (~2,4 vòng/s) cho mắt theo kịp
    thC += show * dt;
    blurC.material.opacity = strobeC ? 0 : 0.45 * Math.min(1, spinC / 60);
    if (strobeC && spinC > 5) { if (tC >= nextC) { nextC = tC + 0.12; shownC = Math.PI / 2 - 0.35; stC.flash(); } }
    const ang = strobeC && spinC > 5 ? shownC : thC;
    fan.rotor.rotation.z = ang; stC.update(dt);
    const rr = 0.2 * U, p = V(hubC.x + rr * Math.cos(ang), hubC.y + rr * Math.sin(ang), hubC.z + 0.09), k = spinC / wC;
    if (k > 0.05) vC.set(p, p.clone().add(V(-Math.sin(ang), Math.cos(ang), 0).multiplyScalar(0.55 * k))); else vC.visible = false;
    rVC.set(`v = ${fix(circular(0.2, spinC).v, 1)} m/s`); rVC.move(p); fan.lcd.show(`${fix((spinC / TAU) * 60, 0)} v/ph`); tcC.show(`${fix((spinC / TAU) * 60, 0)}`);
    // D
    if (runDf) {
      const prev = phD; phD += (TAU / 4) * dt;
      litD = litUpTo(Math.min(phD, TAU), TH, 0.02);
      const lit = Math.abs(Math.cos(phD)) >= TH;
      if (lit !== (Math.abs(Math.cos(prev)) >= TH)) sfx.beep({ f: lit ? 950 : 550, vol: 0.5 });
      if (phD >= TAU) { phD = TAU; runDf = false; finD?.(); }
    }
    dial.setPhase(phD); lampD.set(Math.abs(Math.cos(phD)) >= TH ? 1 : 0);
    lcdD.show(`sáng ${fix(litD * 1000, 2)} ms`); fg.screen.show(`u = ${fix(200 * Math.cos(phD), 0)} V`);
  });

  /* ---------- chọn trạm ---------- */
  let cur = 'A', busy = false;
  Object.values(G).forEach((g) => { ctx.add(g); });
  ['B', 'C', 'D'].forEach((k) => { G[k].visible = false; });
  const INFO = {
    A: ['Trạm A · Phần II: ô tô 1200 kg', 'Bấm "Kiểm chứng" để xe chạy 5 s với hợp lực 2400 N.'],
    B: ['Trạm B · III.1: thuỷ điện 500 kg/s, 80 m, H = 90 %', 'Bấm "Kiểm chứng" để mở dòng nước.'],
    C: ['Trạm C · III.2: quạt 1200 vòng/phút, r = 0,2 m', 'Bấm "Kiểm chứng" để bật quạt và đèn chớp (phát chậm ×20).'],
    D: ['Trạm D · III.3: đèn sáng khi |u| ≥ 100√3 V', 'Bấm "Kiểm chứng" để chạy một chu kì (phát chậm).'],
  };
  async function pick(k) {
    if (busy || k === cur) return;
    busy = true;
    const out = G[cur], inn = G[k];
    onC = false; strobeC = false; flowB = 0;
    await ctx.tween(350, (e) => out.scale.setScalar(Math.max(0.001, 1 - e)));
    out.visible = false; inn.visible = true; inn.scale.setScalar(0.001);
    if (ctx.alive) sfx.appear({ vol: 0.5 });
    await ctx.tween(450, (e) => inn.scale.setScalar(Math.max(0.001, e)));
    cur = k; busy = false; status(...INFO[k]);
  }
  const RUN = { A: runA, B: runB, C: runC, D: runD };
  ctx.controls([
    { label: oic('car', 'Trạm A'), onClick: () => pick('A') },
    { label: oic('dam', 'Trạm B'), onClick: () => pick('B') },
    { label: oic('fan', 'Trạm C'), onClick: () => pick('C') },
    { label: oic('dial', 'Trạm D'), onClick: () => pick('D') },
    { label: oic('target', 'Kiểm chứng'), primary: true, onClick: async () => { if (busy) return; busy = true; try { await RUN[cur](); done[cur] = true; } finally { busy = false; ctx.sleep(1500).then(() => { if (ctx.alive && !busy) ctx.unfocus(); }); } } },
  ]);
  placeCar(true); spL.show('v = 0,0 m/s'); genLcd.show('0 kW'); lcdD.show('sáng 0,00 ms');
  wireShort(ctx.page);
  status(...INFO.A);
}

export const page812 = {
  title: 'Ôn tập chương 8',
  caption: ['Hình 8.12. Bốn trạm kiểm chứng: ô tô, thuỷ điện, quạt, đèn', 'Chọn trạm rồi bấm Kiểm chứng'],
  html: T812,
  scene,
};
