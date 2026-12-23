// Chương 8 — Ôn tập lớp 10–11 · trang 8.1: định luật I và II Newton (Dạng 1).
// Mô hình: ray đệm khí (máy thổi khí cấp khí) — xe trượt gần như không ma sát; tời điện có bộ điều khiển giữ LỰC KÉO KHÔNG ĐỔI,
// dây kéo nằm ngang đi qua lực kế điện tử gắn ở đầu xe; hai cổng quang + đồng hồ đo thời gian hiện số; đồ thị v–t in trên giấy.
// Cả bộ dựng trong rig (toạ độ cục bộ) rồi phóng to SR lần. Tỉ lệ: 1 đơn vị cục bộ = 0,5 m (thước in trên ray 0 – 1,5 m).
// Khối lượng xe: 0,25 kg + 0,25 kg cho mỗi cặp đĩa gia trọng (0…3 cặp). F từ 0,2 đến 2,0 N. Thời gian chạy theo thời gian thật.
// Như đề (thu nhỏ 1000 lần): m = 1,00 kg, a = 2 m/s² → F = 2,00 N  ↔  ô tô 1000 kg (mẫu ở phía trước bàn) cần F = 2000 N.
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, accel } from './on-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { P, bench, routeWire, readout, softTube, stripChart, shot, rbox } from './mem-kit.js';
import { V, ON, oic, so, airTrack, blower, glider, photoGate, timerBox, forceSensor, winch, vec, toyCar, road } from './on-kit.js';
import { T81 } from './on-text.js';

const B0 = 0.07, SR = 1.27, OX = -0.02, OZ = 0.02;   // mặt bàn; tỉ lệ rig và vị trí rig
const TZ = 0.3, L = 3.2, TX = -0.3, M_PER = 0.5;   // ray (cục bộ): trục z, dài, tâm x; mét / đơn vị
const XS = TX - L / 2 + 0.42, XE = TX + L / 2 - 0.58; // tâm xe lúc đầu / lúc chạm đệm
const G1 = 0.3, G2 = 1.0;                           // vị trí hai cổng quang (m tính từ vị trí đầu của cờ)
const DE = { m: 1.0, F: 2.0, a: 2, mCar: 1000 };
const SENS = 0.45;                                  // tâm lực kế cách tâm xe (x)
const W2 = (p) => V(p.x * SR + OX, p.y * SR + B0 * (1 - SR), p.z * SR + OZ);   // cục bộ rig → trang

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const rig = new THREE.Group();
  const Y0 = B0 + 0.014;

  // ---- ray + máy thổi khí ----
  const tr = airTrack({ L, H0: 0.16, scaleM: (L - 0.3) * M_PER }); tr.obj.position.set(TX, B0, TZ); rig.add(tr.obj);
  const bl = blower(); bl.obj.position.set(-1.25, B0, -0.5); rig.add(bl.obj);
  const inlet = tr.inlet.clone().add(V(TX, B0, TZ));
  const outlet = bl.outlet.clone().add(V(-1.25, B0 + 0.01, -0.5));
  rig.add(softTube([outlet, outlet.clone().add(V(-0.08, 0, 0)), V(inlet.x, Y0 + 0.06, outlet.z + 0.06), V(inlet.x, Y0 + 0.05, inlet.z - 0.12), inlet], 0.03, 0x5d6168));

  // ---- xe trượt + lực kế ----
  const gl = glider({ Lg: 0.56 }); const car = new THREE.Group(); car.add(gl.obj);
  const fs = forceSensor(); fs.obj.position.set(SENS, 0.235, 0); car.add(fs.obj);
  const brk = rbox(0.2, 0.09, 0.05, 0.01, P.steel); brk.position.set(0.3, 0.14, 0); car.add(brk);
  car.position.set(XS, B0 + 0.164, TZ); rig.add(car);

  // ---- tời trên bục ----
  const WX = 1.8;
  const riser = rbox(0.58, 0.16, 0.5, 0.02, 0x5a6068); riser.position.set(WX - 0.06, B0, TZ + 0.02); rig.add(riser);
  const wn = winch({ title: 'TỜI ĐIỆN' }); wn.obj.position.set(WX, B0 + 0.16, TZ); rig.add(wn.obj);
  const ropeY = B0 + 0.164 + 0.235;                  // độ cao móc lực kế
  const drumTop = wn.rope.clone().add(wn.obj.position);
  const ropeMat = new THREE.MeshBasicMaterial({ color: 0x6b5a3a });
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 6).translate(0, 0.5, 0), ropeMat);
  rope.raycast = () => {}; rig.add(rope);
  // ròng rọc dẫn hướng trên trụ nhỏ trước tời: dây nằm ngang tới đỉnh ròng rọc rồi xuống tang
  const pulX = drumTop.x - 0.16;
  const pPost = rbox(0.05, ropeY - B0 - 0.16 - 0.05, 0.05, 0.01, 0x4a4f57); pPost.position.set(pulX, B0 + 0.16, TZ); rig.add(pPost);
  const pul = new THREE.Group(); pul.position.set(pulX, ropeY - 0.035, TZ); rig.add(pul);
  const pw = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 8, 20), new THREE.MeshBasicMaterial({ color: 0x8d949b })); pul.add(pw);
  const ropeEnd = V(pulX, ropeY, TZ);
  const ropeDown = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 1, 6).translate(0, 0.5, 0), ropeMat);
  { const a = V(pulX + 0.035, ropeY - 0.035, TZ), b = V(drumTop.x, drumTop.y, TZ), d = b.clone().sub(a); ropeDown.position.copy(a); ropeDown.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); ropeDown.scale.y = d.length(); }
  rig.add(ropeDown);
  const placeRope = (on) => {
    rope.visible = on;
    const a = V(car.position.x + SENS + 0.225, ropeY, TZ);
    const d = ropeEnd.clone().sub(a);
    rope.position.copy(a); rope.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); rope.scale.y = Math.max(0.01, d.length());
  };

  // ---- cổng quang + đồng hồ ----
  const gx = (m) => XS + m / M_PER;                 // cờ ở tâm xe
  const g1 = photoGate({ yHead: 0.36 }), g2 = photoGate({ yHead: 0.36 });
  g1.obj.position.set(gx(G1), B0, TZ); g2.obj.position.set(gx(G2), B0, TZ);
  rig.add(g1.obj, g2.obj);
  const tm = timerBox(); tm.obj.position.set(-0.33, B0, -0.66); rig.add(tm.obj);
  const inA = tm.inA.clone().add(tm.obj.position), inB = tm.inB.clone().add(tm.obj.position);
  const c1 = g1.cable.clone().add(g1.obj.position), c2 = g2.cable.clone().add(g2.obj.position);
  const cab = (c, inp, lane) => routeWire([c, V(c.x, Y0, c.z), V(c.x, Y0, lane), V(inp.x, Y0, lane), V(inp.x, Y0, inp.z + 0.06), V(inp.x, inp.y, inp.z + 0.04), inp], 0x2d2d30, { r: 0.011 });
  rig.add(cab(c1, inA, -0.24), cab(c2, inB, -0.12));

  // ---- vectơ + nhãn ----
  const aF = vec(ON.force, { r: 0.02, head: 0.09 }); rig.add(aF);
  const aA = vec(ON.acc, { r: 0.02, head: 0.09 }); rig.add(aA);
  const aV = vec(ON.vel, { r: 0.017, head: 0.08 }); rig.add(aV);
  const rA = readout('a = 0,00 m/s²', V(0, 1.0, TZ), V(0, 0.7, TZ), { color: '#b8651f', minChars: 13, h: 0.1 }); rig.add(rA.obj);
  rig.scale.setScalar(SR); rig.position.set(OX, B0 * (1 - SR), OZ);
  ctx.add(rig);

  // ---- ô tô 1000 kg (Như đề) ở phía trước bàn ----
  const rd = road(2.3, 0.5); rd.position.set(-1.25, B0, 1.52); ctx.add(rd);
  const cr = toyCar({ hex: 0x2f7fc1, label: '1000 kg' }); const CX0 = -1.95; cr.obj.position.set(CX0, B0 + 0.02, 1.52); ctx.add(cr.obj);
  const cF = vec(ON.force, { r: 0.022, head: 0.1 }); ctx.add(cF, { pop: false }); cF.visible = false;
  const cA = vec(ON.acc, { r: 0.022, head: 0.1 }); ctx.add(cA, { pop: false }); cA.visible = false;
  const rC = readout('F = 2000 N', V(0, 0.95, 1.5), V(0, 0.5, 1.5), { color: '#c8553d', minChars: 10, h: 0.12 }); ctx.add(rC.obj, { pop: false }); rC.obj.visible = false;
  const rCa = readout('a = 2 m/s²', V(0, 0.95, 1.5), V(0, 0.5, 1.5), { color: '#b8651f', minChars: 10, h: 0.11 }); ctx.add(rCa.obj, { pop: false }); rCa.obj.visible = false;
  const carVecs = (on) => {
    cF.visible = cA.visible = rC.obj.visible = rCa.obj.visible = on; if (!on) return;
    const p = cr.obj.position;
    cF.set(V(p.x + 0.57, B0 + 0.2, p.z), V(p.x + 1.15, B0 + 0.2, p.z));
    cA.set(V(p.x - 0.25, B0 + 0.52, p.z), V(p.x + 0.35, B0 + 0.52, p.z));
    rC.at(V(p.x + 1.0, B0 + 0.62, p.z + 0.05)); rC.move(V(p.x + 0.95, B0 + 0.24, p.z));
    rCa.at(V(p.x - 0.05, B0 + 0.85, p.z)); rCa.move(V(p.x + 0.05, B0 + 0.54, p.z));
  };

  // ---- đồ thị v–t ----
  const ch = stripChart({ w: 2.6, d: 0.85, tMax: 2, rows: [{ name: 'v', unit: 'm/s', yMin: 0, yMax: 3, color: ON.vel }], title: 'Đồ thị vận tốc – thời gian của xe trượt' });
  ch.obj.position.set(0.25, 0.003, 2.42); ctx.add(ch.obj);

  /* ---------- trạng thái ---------- */
  let F = 1.0, n = 1, busy = false, mode = 'idle', t = 0, x0 = 0, v0 = 0, aNow = 0, pull = true, hum = null, air = null, lastG = 0, step = null;
  const M = () => 0.25 + 0.25 * n;
  const status = (h, b) => ctx.status(`<div class="st-op">${h}</div>${b}`);
  const vecs = () => {
    const top = car.position.y + 0.5;
    if (pull && F > 0) aF.set(V(car.position.x + SENS - 0.12, ropeY + 0.13, TZ), V(car.position.x + SENS - 0.12 + 0.12 + F * 0.15, ropeY + 0.13, TZ)); else aF.visible = false;
    const a = mode === 'run' ? aNow : (pull ? accel(F, M()) : 0);
    if (a > 0.01) aA.set(V(car.position.x - 0.2, top, TZ), V(car.position.x - 0.2 + 0.1 + a * 0.08, top, TZ)); else aA.visible = false;
    rA.at(V(car.position.x - 0.15, top + 0.22, TZ)); rA.move(V(car.position.x - 0.15, top + 0.03, TZ));
    rA.set(`a = ${fix(a, 2)} m/s²`);
    const vv = mode === 'run' ? v0 + aNow * t : 0;
    if (vv > 0.02) aV.set(V(car.position.x - 0.28, car.position.y + 0.06, TZ + 0.24), V(car.position.x - 0.28 + 0.08 + vv * 0.09, car.position.y + 0.06, TZ + 0.24)); else aV.visible = false;
  };
  const showSensor = () => fs.show(pull ? `${fix(F, 2)} N` : '0,00 N');
  const idleScreens = () => { tm.l1.show('t₁₂ = 0,000 s'); tm.l2.show('v₂ = 0,00 m/s'); };
  const knob = () => { wn.screen.show(`F = ${fix(F, 2)} N`); wn.knob.turn(F / 2); };

  const sF = rangeCtl({ label: 'Lực kéo F', min: 0.2, max: 2, step: 0.1, value: F, unit: 'N', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; F = v; pull = true; showSensor(); knob(); vecs(); hint(); } });
  const sN = rangeCtl({ label: 'Gia trọng', min: 0, max: 3, step: 1, value: n, unit: 'cặp', show: (v) => `${v} (m = ${fix(0.25 + 0.25 * v, 2)} kg)`, onInput: (v) => { if (busy) return; n = v; gl.setMass(n); so.clack(); vecs(); hint(); } });
  function hint() {
    status(`F = ${fix(F, 1)} N · m = ${fix(M(), 2)} kg → a = F/m = ${fix(accel(F, M()), 2)} m/s²`, 'Ray đệm khí gần như không có ma sát nên lực kéo của tời chính là hợp lực. Bấm "Thả xe" để đo bằng hai cổng quang.');
  }

  /** chạy một lượt: kéo với F (withPull) hoặc đẩy rồi buông (vStart > 0, F = 0) */
  let prevLine = null;   // nét đứt: lượt đo trước (dự đoán gấp đôi)
  async function runOnce({ withPull = true, vStart = 0, keep = false, carToo = false } = {}) {
    if (!carToo) { carVecs(false); cr.obj.position.x = CX0; }
    await reset();
    if (!ctx.alive) return null;
    pull = withPull; showSensor(); placeRope(pull);
    const a = pull ? accel(F, M()) : 0;
    const dEnd = (XE - XS) * M_PER, tEnd = a > 0 ? (-vStart + Math.sqrt(vStart * vStart + 2 * a * dEnd)) / a : dEnd / vStart;
    const vEnd = vStart + a * tEnd;
    ch.reset();
    if (!keep) {
      prevLine = null;
      ch.setRange(0, 0, Math.max(1, Math.ceil(vEnd * 1.15 * 2) / 2));
      ch.setTMax(Math.max(1, Math.ceil(tEnd * 1.15 * 4) / 4));
    } else ch.setTMax(Math.max(1, Math.ceil(Math.max(tEnd, prevLine ? prevLine[1][0] : 0) * 1.15 * 4) / 4));
    ch.guide(0, keep && prevLine ? prevLine : [[0, vStart], [tEnd, vEnd]]);
    const thisLine = [[0, vStart], [tEnd, vEnd]];
    idleScreens();
    so.click(); air = loop(ctx, 'wind', { rate: 0.3, vol: 0.3 });
    if (pull) hum = loop(ctx, 'motor', { rpm: 0, vol: 0.35 });
    mode = 'run'; aNow = a; v0 = vStart; t = 0; x0 = car.position.x; lastG = 0;
    const res = { t1: null, t2: null, v2: null, a };
    const tAt = (d) => (a > 0 ? (-v0 + Math.sqrt(v0 * v0 + 2 * a * d)) / a : d / v0);   // thời điểm cờ qua cổng (chính xác)
    shot(ctx, W2(V(-0.2, 0.5, TZ)), { zoom: 0.62, hold: 0 });
    await new Promise((done) => {
      step = (dt) => {
        if (!ctx.alive || mode !== 'run') { done(); return; }
        dt = Math.min(dt, 0.05); t += dt;
        const s = v0 * t + 0.5 * a * t * t;
        car.position.x = Math.min(XE, x0 + s / M_PER);
        ch.push(t, [v0 + a * t]); ch.cursor(t); ch.flush();
        if (pull) { wn.spin(-(dt * (v0 + a * t)) / M_PER / 0.065); hum.rate((v0 + a * t) * 60 / (2 * Math.PI * M_PER * 0.065)); placeRope(true); }
        if (lastG === 0 && s >= G1) { lastG = 1; res.t1 = tAt(G1); so.beep(1700); g1.__k = 1; }
        if (lastG === 1 && s >= G2) {
          lastG = 2; res.t2 = tAt(G2); res.v2 = v0 + a * res.t2; so.beep(1900); g2.__k = 1;
          tm.l1.show(`t₁₂ = ${fix(res.t2 - res.t1, 3)} s`); tm.l2.show(`v₂ = ${fix(res.v2, 2)} m/s`);
        }
        vecs();
        if (car.position.x >= XE) { mode = 'stop'; done(); }
      };
    });
    step = null;
    if (hum) { hum.stop(); hum = null; }
    air.stop(); air = null;
    if (ctx.alive) sfx.thud({ mass: M(), vol: 0.65 });
    aNow = 0; v0 = 0; mode = 'idle'; vecs();
    ch.cursor(null); ch.flush(true); prevLine = thisLine;
    ctx.sleep(1400).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
    return res;
  }
  async function reset() {
    if (Math.abs(car.position.x - XS) < 1e-3) { placeRope(pull); return; }
    mode = 'back';
    const from = car.position.x;
    so.click();
    await ctx.tween(800, (k) => { car.position.x = from + (XS - from) * k; placeRope(pull); vecs(); });
    mode = 'idle'; idleScreens();
  }
  ctx.onFrame((dt) => {
    if (step) step(dt);
    [g1, g2].forEach((g) => g.blink((g.__k = (g.__k ?? 0) * 0.9)));
  });

  async function go(fn) { if (busy) return; busy = true; sF.disable(true); sN.disable(true); try { await fn(); } finally { busy = false; sF.disable(false); sN.disable(false); } }
  const aMeasured = (r) => { const dt = r.t2 - r.t1, v1 = r.v2 - r.a * dt; return (2 * ((G2 - G1) - v1 * dt)) / (dt * dt); };

  ctx.controls([
    { label: oic('cart', 'Thả xe'), primary: true, onClick: () => go(async () => {
      const r = await runOnce();
      if (!r) return;
      status(`Đo được a = ${fix(aMeasured(r), 2)} m/s² — đúng bằng F/m = ${fix(F, 1)}/${fix(M(), 2)}`, 'Đồ thị v–t là đường thẳng đi lên: vận tốc tăng đều vì hợp lực không đổi. Độ dốc của đường chính là gia tốc.');
    }) },
    { label: oic('car', 'Như đề: ô tô 1000 kg'), onClick: () => go(async () => {
      cr.obj.position.x = CX0; carVecs(false);
      shot(ctx, V(-1.2, 0.5, 1.5), { zoom: 0.55, hold: 0 });
      status('Như đề: ô tô 1000 kg tăng tốc với a = 2 m/s², bỏ qua ma sát', 'Hợp lực theo phương ngang chính là lực kéo của động cơ: F = m·a = 1000 · 2 = 2000 N.');
      carVecs(true); so.select(520);
      await ctx.tween(2600, (k) => { const x = CX0 + 1.25 * k * k; cr.roll(x - cr.obj.position.x); cr.obj.position.x = x; carVecs(true); }, (k) => k);
      await ctx.sleep(500);
      // thu nhỏ 1000 lần trên ray: m = 1,00 kg, F = 2,00 N
      n = 3; F = DE.F; sN.set(3); sF.set(2); gl.setMass(3); knob(); showSensor(); vecs();
      status('Thu nhỏ 1000 lần trên ray: m = 1,00 kg, F = 2,00 N', 'Cùng tỉ số F/m = 2 nên xe trượt cũng có a = 2 m/s².');
      const r = await runOnce({ carToo: true });
      if (!r) return;
      ctx.info('Như đề (Dạng 1)', `Ô tô 1000 kg, a = 2 m/s² → F = m·a = 1000 · 2 = <b>2000 N</b>.<br>Kiểm chứng thu nhỏ: xe 1,00 kg, lực kế chỉ 2,00 N → đo được a = <b>${fix(aMeasured(r), 2)} m/s²</b>.`);
      so.done();
    }) },
    { label: oic('pushIn', 'Đẩy rồi buông (F = 0)'), onClick: () => go(async () => {
      status('Định luật I: xe đã chuyển động, tời nhả dây', 'Trên ray đệm khí hợp lực bằng 0 nên xe đi thẳng đều.');
      const r = await runOnce({ withPull: false, vStart: 0.45 });
      if (!r) return;
      status('Hợp lực = 0 → xe chuyển động thẳng đều (định luật I)', 'Qua cổng quang thứ hai xe vẫn có v = 0,45 m/s; đồ thị v–t là đường nằm ngang.');
      pull = true; showSensor(); placeRope(true); vecs();
    }) },
    { label: oic('reset', 'Đưa xe về'), onClick: () => go(async () => { pull = true; showSensor(); await reset(); carVecs(false); cr.obj.position.x = CX0; vecs(); }) },
    sF, sN,
  ]);
  ctx.runs.gapdoi = () => go(async () => {
    n = 1; F = 1.0; sN.set(1); sF.set(1); gl.setMass(1); knob(); showSensor();
    status('Lần 1: F = 1,0 N, m = 0,50 kg', 'Đường thứ nhất trên đồ thị v–t.');
    const r1 = await runOnce();
    if (!r1) return;
    await ctx.sleep(700);
    n = 3; sN.set(3); gl.setMass(3); so.clack();
    status('Lần 2: giữ F = 1,0 N, thêm gia trọng → m = 1,00 kg', 'Nét đứt là lần 1; nét liền là lần 2: độ dốc chỉ còn một nửa.');
    const r2 = await runOnce({ keep: true });
    if (!r2) return;
    ctx.info('Kiểm tra', `m = 0,50 kg → a = 1,0/0,50 = <b>${fix(aMeasured(r1), 1)} m/s²</b>; m = 1,00 kg → a = 1,0/1,00 = <b>${fix(aMeasured(r2), 1)} m/s²</b>.<br>Giữ nguyên F, khối lượng gấp đôi thì gia tốc <b>giảm còn một nửa</b>.`);
  });

  // trạng thái đầu
  gl.setMass(n); showSensor(); idleScreens(); knob(); placeRope(true); vecs();
  ch.guide(0, [[0, 0], [2, 2 * accel(F, M())]]);
  wireShort(ctx.page);
  hint();
}

export const page81 = {
  title: 'Định luật I và II Newton',
  caption: ['Hình 8.1. Ray đệm khí, tời giữ lực kéo không đổi, hai cổng quang', 'Chỉnh F, gia trọng rồi Thả xe; Như đề: ô tô 1000 kg'],
  html: T81,
  scene,
};
