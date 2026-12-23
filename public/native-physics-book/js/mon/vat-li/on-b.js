// Chương 8 — Ôn tập lớp 10–11 · trang 8.2: định luật III Newton, cân bằng lực.
// Trạm chính (phía sau): hai xe trượt trên ray đệm khí, lò xo nén giữa hai xe giữ bằng chốt. Rút chốt → trong thời gian tiếp xúc τ = 0,25 s
// lò xo đẩy mỗi xe một lực 3 N (lí tưởng hoá: lực không đổi) → F₁₂ = −F₂₁ (cùng độ lớn, ngược chiều, đặt vào HAI xe), a = F/m khác nhau.
// Hoạt cảnh phát chậm ×4 (ghi ở thanh thông báo), số trên đồ thị là thời gian thật.
// Trạm phụ (trước – phải): quả nặng treo dưới lực kế lò xo trên giá: trọng lực P và lực căng T cân bằng trên CÙNG một vật;
// lực của vật kéo móc lực kế (đặt vào lực kế) là phản lực của T — cặp lực III.
// Như đề: xe 1 = 0,5 kg, xe 2 = 1 kg, lò xo đẩy mỗi xe 3 N → a₁ = 6 m/s², a₂ = 3 m/s².
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, accel, weight } from './on-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { P, bench, readout, tagPill, softTube, stripChart, shot, rbox, solid, disc, glow } from './mem-kit.js';
import { V, ON, oic, so, airTrack, blower, glider, coilSpring, vec, gallows, springScale, hangMass, cbox } from './on-kit.js';
import { T82 } from './on-text.js';

const B0 = 0.07, TZ = -0.25, L = 3.7, TX = 0, M_PER = 0.5, SLOW = 8, TAU = 0.25, FS = 3;
const GL = 0.5;                     // chiều dài xe
const XA0 = -0.35, XB0 = 0.35;       // tâm hai xe khi lò xo nén
const XMIN = TX - L / 2 + 0.29, XMAX = TX + L / 2 - 0.29;

/** Khinh khí cầu: vỏ khí 8 múi hai màu (tiện xoay), viền váy, 4 dây treo, giỏ mây, đầu đốt + ngọn lửa. Gốc ở đáy giỏ. */
function balloon() {
  const obj = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 24; i++) { const u = i / 24, y = 0.36 + u * 0.98, r = u < 0.62 ? 0.12 + 0.34 * Math.sin((u / 0.62) * Math.PI / 2) ** 0.8 : 0.46 * Math.cos(((u - 0.62) / 0.38) * Math.PI / 2) ** 0.7; prof.push(new THREE.Vector2(Math.max(0.002, r), y)); }
  for (let k = 0; k < 8; k++) {
    const g = new THREE.LatheGeometry(prof, 6, (k / 8) * Math.PI * 2, Math.PI / 4);
    obj.add(solid(g, k % 2 ? 0xe0a92a : 0xd2452e, { crease: 0 }));
  }
  const skirt = disc(0.125, 0.06, 0x8a5520, { seg: 20, rTop: 0.11 }); skirt.position.y = 0.32; obj.add(skirt);
  const basket = rbox(0.2, 0.15, 0.2, 0.03, 0x9a6a36); obj.add(basket);
  for (let i = 0; i < 3; i++) { const b = rbox(0.205, 0.012, 0.205, 0.02, 0x7a5228, { crease: 0, edge: false }); b.position.y = 0.03 + i * 0.045; obj.add(b); }
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const a = new THREE.Vector3(sx * 0.09, 0.15, sz * 0.09), b = new THREE.Vector3(sx * 0.1, 0.33, sz * 0.1), d = b.clone().sub(a);
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, d.length(), 5).translate(0, d.length() / 2, 0), new THREE.MeshBasicMaterial({ color: 0x4a3a28 }));
    r.position.copy(a); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); obj.add(r);
  });
  const burner = disc(0.035, 0.05, 0x8d949b, { seg: 14 }); burner.position.y = 0.2; obj.add(burner);
  const flame = solid(new THREE.ConeGeometry(0.035, 0.12, 14).translate(0, 0.06, 0), 0xf0a030, { crease: 0, edge: false, shadow: false }); flame.position.y = 0.25; obj.add(flame);
  const gl = glow('#ffb347', 0.45); gl.position.y = 0.3; obj.add(gl);
  return { obj, burn(k) { flame.visible = k > 0.02; flame.scale.set(0.6 + 0.6 * k, 0.4 + 1.4 * k, 0.6 + 0.6 * k); gl.set(k); } };
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.014;
  const rigT = new THREE.Group(), rigH = new THREE.Group();   // trạm ray (phóng ST) · trạm giá treo (phóng SH)

  // ---- ray, máy thổi khí ----
  const tr = airTrack({ L, H0: 0.16, scaleM: (L - 0.3) * M_PER }); tr.obj.position.set(TX, B0, TZ); rigT.add(tr.obj);
  const bl = blower(); bl.obj.position.set(-1.15, B0, -0.75); bl.obj.scale.setScalar(0.85); rigT.add(bl.obj);
  const inlet = tr.inlet.clone().add(V(TX, B0, TZ)), outlet = bl.outlet.clone().multiplyScalar(0.85).add(V(-1.15, B0 + 0.01, -0.75));
  rigT.add(softTube([outlet, outlet.clone().add(V(-0.08, 0, 0)), V(inlet.x, Y0 + 0.06, outlet.z + 0.06), V(inlet.x, Y0 + 0.05, inlet.z - 0.08), inlet], 0.028, 0x5d6168));

  // ---- hai xe ----
  const gA = glider({ Lg: GL, hex: ON.glider, flag: false }), gB = glider({ Lg: GL, hex: 0xd08a3a, flag: false });
  const cA = new THREE.Group(), cB = new THREE.Group(); cA.add(gA.obj); cB.add(gB.obj);
  const tagA = rbox(0.16, 0.08, 0.004, 0.01, 0xf3efe4, { crease: 0 }); tagA.position.set(0, 0.06, 0.12); tagA.rotation.x = -0.79; cA.add(tagA);
  const tagB = tagA.clone(); cB.add(tagB);
  const yC = B0 + 0.164;
  cA.position.set(XA0, yC, TZ); cB.position.set(XB0, yC, TZ); rigT.add(cA, cB);
  // lò xo gắn ở đuôi xe 2, tì vào đầu xe 1; chốt giữ (thanh thép gác qua hai tai)
  const sp = coilSpring({ r: 0.045, wire: 0.008, turns: 10 }); sp.position.set(-GL / 2 - 0.0, 0.13, 0); sp.rotation.y = Math.PI; cB.add(sp);
  const lugA = cbox(0.04, 0.08, 0.03, 0.008, P.steel); lugA.position.set(GL / 2 + 0.02, 0.2, 0.07); cA.add(lugA);
  const lugB = cbox(0.04, 0.08, 0.03, 0.008, P.steel); lugB.position.set(-GL / 2 - 0.02, 0.2, 0.07); cB.add(lugB);
  const pin = new THREE.Group(); rigT.add(pin);
  const pinRod = cbox(XB0 - XA0 - GL + 0.12, 0.018, 0.018, 0.006, 0xc8553d); pin.add(pinRod);
  const pinRing = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.007, 8, 16), new THREE.MeshBasicMaterial({ color: 0xc8553d })); pinRing.position.x = (XB0 - XA0 - GL) / 2 + 0.09; pin.add(pinRing);
  const pinHome = V((XA0 + XB0) / 2, yC + 0.235, TZ + 0.07);
  pin.position.copy(pinHome);
  const springGap = () => cB.position.x - cA.position.x - GL;
  const setSpring = () => { const gap = springGap(); const ext = Math.min(gap, 0.36); sp.setLen(Math.max(0.05, ext)); };

  // ---- vectơ (trên mỗi xe) ----
  const fOnA = vec(ON.react, { r: 0.022, head: 0.1 }), fOnB = vec(ON.force, { r: 0.022, head: 0.1 });
  const aOnA = vec(ON.acc, { r: 0.02, head: 0.09 }), aOnB = vec(ON.acc, { r: 0.02, head: 0.09 });
  [fOnA, fOnB, aOnA, aOnB].forEach((a) => { rigT.add(a); a.visible = false; });
  const rFA = readout('F₂₁ = 3 N', V(0, 0.9, TZ), V(0, 0.6, TZ), { color: '#9c3b6e', minChars: 9, h: 0.11 });
  const rFB = readout('F₁₂ = 3 N', V(0, 0.9, TZ), V(0, 0.6, TZ), { color: '#c8553d', minChars: 9, h: 0.11 });
  [rFA, rFB].forEach((r) => { rigT.add(r.obj); r.obj.visible = false; });

  // ---- trạm phụ: giá treo + lực kế + quả nặng ----
  const GX = 0, GZ = 0;
  const gw = gallows({ h: 1.3, reach: 0.6 }); gw.obj.position.set(GX, B0, GZ); rigH.add(gw.obj);
  const hangP = gw.hang.clone().add(gw.obj.position);
  const ss = springScale({ L: 0.5, maxN: 30 }); ss.obj.position.copy(hangP); rigH.add(ss.obj);
  const hm = hangMass('1 kg', { r: 0.1, h: 0.16 }); rigH.add(hm.obj);
  const aP = vec(ON.force, { r: 0.022, head: 0.1 }), aT = vec(0x2f6fb0, { r: 0.022, head: 0.1 }), aH = vec(ON.react, { r: 0.018, head: 0.08 });
  [aP, aT, aH].forEach((a) => rigH.add(a));
  const rP = readout('P = 10 N', V(GX + 0.7, 0.55, GZ), V(GX + 0.6, 0.4, GZ), { color: '#c8553d', minChars: 8, h: 0.11 }); rigH.add(rP.obj);
  const rT = readout('T = 10 N', V(GX + 0.72, 1.05, GZ), V(GX + 0.62, 0.9, GZ), { color: '#2f6fb0', minChars: 8, h: 0.11 }); rigH.add(rT.obj);
  let mh = 1, hangK = 1;                      // khối lượng quả nặng, độ treo (0 = đang cầm lên, 1 = treo hẳn)
  function placeHang() {
    const k = (weight(mh) / 30) * hangK;
    ss.set(k);
    const hy = hangP.y + ss.hookY();
    hm.obj.position.set(hangP.x, hy - 0.0, hangP.z);
    const top = V(hangP.x, hy - 0.02, hangP.z);
    const sP = 0.03 * weight(mh), sT = 0.03 * weight(mh) * hangK, bot = hy - 0.09 - (0.12 + 0.03 * mh);
    // P: từ đáy quả nặng hướng xuống (không đổi); T: tại móc quả nặng hướng lên (bên phải); phản lực lên lực kế: tại móc lực kế hướng xuống (bên trái), dài bằng T
    aP.set(V(hangP.x, bot, hangP.z + 0.05), V(hangP.x, bot - 0.04 - sP, hangP.z + 0.05));
    if (sT > 0.02) { aT.set(V(hangP.x + 0.1, top.y - 0.06, hangP.z + 0.06), V(hangP.x + 0.1, top.y - 0.06 + 0.04 + sT, hangP.z + 0.06)); aH.set(V(hangP.x - 0.1, top.y + 0.04 + 0.04 + sT, hangP.z + 0.06), V(hangP.x - 0.1, top.y + 0.04, hangP.z + 0.06)); } else { aT.visible = aH.visible = false; }
    rP.move(V(hangP.x, bot - 0.04 - sP * 0.7, hangP.z + 0.05)); rP.at(V(hangP.x - 0.55, bot - 0.2, hangP.z + 0.12));
    rT.move(V(hangP.x + 0.1, top.y + sT * 0.7, hangP.z + 0.06)); rT.at(V(hangP.x + 0.62, top.y + 0.25, hangP.z + 0.12));
    const nN = (v) => fix(v, Math.abs(v - Math.round(v)) < 0.05 ? 0 : 1);
    rP.set(`P = ${nN(weight(mh))} N`); rT.set(`T = ${nN(weight(mh) * hangK)} N`);
    hm.obj.visible = true;
  }
  // quả nặng đổi nhãn khi đổi khối lượng: dựng lại nhãn bằng cách thay vật
  let hmObj = hm;
  function setMassObj(m) {
    rigH.remove(hmObj.obj); hmObj.obj.visible = false;
    const nm = hangMass(`${fix(m, m % 1 ? 1 : 0)} kg`, { r: 0.08 + 0.02 * Math.min(2, m), h: 0.12 + 0.03 * m });
    rigH.add(nm.obj); hmObj = nm; hm.obj = nm.obj;
  }
  const ST = 1.2, SH = 1.25, HX = -1.75, HZ = 1.35;
  rigT.scale.setScalar(ST); rigT.position.set(0, B0 * (1 - ST), 0.0);
  rigH.scale.setScalar(SH); rigH.position.set(HX, B0 * (1 - SH), HZ);
  ctx.add(rigT); ctx.add(rigH);
  const HW = (x, y, z) => V(HX + x * SH, y * SH + B0 * (1 - SH), HZ + z * SH);

  // ---- khinh khí cầu (cân bằng lực) ở trước – phải: cọc neo + dây neo lỏng ----
  const KX = 1.55, KZ = 1.3;
  const pad = rbox(0.7, 0.03, 0.55, 0.02, 0x5b9a68, { crease: 0 }); pad.position.set(KX, B0, KZ); ctx.add(pad);
  const stake = disc(0.025, 0.09, 0x6b4a2e, { seg: 10 }); stake.position.set(KX - 0.25, B0 + 0.03, KZ + 0.15); ctx.add(stake);
  const bal = balloon(); bal.obj.scale.setScalar(1.05); bal.obj.position.set(KX, B0 + 0.03, KZ); ctx.add(bal.obj);
  const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 5).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x4a3a28 })); tether.raycast = () => {}; ctx.add(tether, { pop: false });
  const kUp = vec(0x2f6fb0, { r: 0.022, head: 0.1 }), kDn = vec(ON.force, { r: 0.022, head: 0.1 });
  ctx.add(kUp, { pop: false }); ctx.add(kDn, { pop: false });
  const tUp = tagPill('F nâng', V(0, 0, 0), null, { h: 0.1 }), tDn = tagPill('P', V(0, 0, 0), null, { h: 0.1 }); ctx.add(tUp.obj, { pop: false }); ctx.add(tDn.obj, { pop: false });
  let ky = 0, kLift = 1, burnK = 0.35;     // độ cao bay thêm, tỉ số F nâng / P
  function placeBalloon() {
    bal.obj.position.y = B0 + 0.03 + ky;
    const a = V(KX - 0.25, B0 + 0.12, KZ + 0.15), b = V(KX - 0.1, B0 + 0.03 + ky + 0.05, KZ + 0.1), d = b.clone().sub(a);
    tether.position.copy(a); tether.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); tether.scale.y = d.length();
    const yTop = B0 + 0.03 + ky + 1.36 * 1.05, yBot = B0 + 0.03 + ky;
    const P0 = 0.42;
    kUp.set(V(KX - 0.56, yTop - 0.6, KZ), V(KX - 0.56, yTop - 0.6 + P0 * kLift, KZ));
    kDn.set(V(KX - 0.68, yTop - 0.62, KZ), V(KX - 0.68, yTop - 0.62 - P0, KZ));
    tUp.at(V(KX - 0.42, yTop - 0.6 + P0 * kLift + 0.02, KZ)); tDn.at(V(KX - 0.82, yTop - 0.62 - P0 - 0.02, KZ));
    bal.burn(burnK);
  }

  // ---- đồ thị v–t hai xe ----
  const ch = stripChart({ w: 2.6, d: 0.85, tMax: 1, rows: [{ name: 'v₁ (xe 1, sang trái)', unit: 'm/s', yMin: 0, yMax: 2, color: ON.glider }, { name: 'v₂ (xe 2, sang phải)', unit: 'm/s', yMin: 0, yMax: 2, color: 0xd08a3a }], title: 'Tốc độ hai xe' });
  ch.obj.position.set(-0.45, 0.003, 2.42); ctx.add(ch.obj);

  /* ---------- trạng thái ---------- */
  const mA = 0.5; let mB = 1.0, nB = 2, busy = false, step = null;
  const status = (h, b) => ctx.status(`<div class="st-op">${h}</div>${b}`);
  const labelCars = () => {
    const paint = (mesh, txt, hex) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
      g.fillStyle = '#f3efe4'; g.fillRect(0, 0, 256, 128); g.fillStyle = hex; g.font = '800 52px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 128, 66);
      mesh.material = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }); mesh.material.map.colorSpace = THREE.SRGBColorSpace;
      mesh.children.forEach((ch2) => { ch2.visible = false; });
    };
    paint(tagA, `${fix(mA, 2)} kg`, '#1f6f73'); paint(tagB, `${fix(mB, 2)} kg`, '#8a5520');
  };
  const showVecs = (on, k = 1) => {
    [fOnA, fOnB, aOnA, aOnB, rFA.obj, rFB.obj].forEach((o) => { o.visible = on; });
    if (!on) return;
    const yF = yC + 0.13, yAcc = yC + 0.42, fl = 0.12 + FS * 0.09 * k;
    const xa = cA.position.x, xb = cB.position.x;
    fOnA.set(V(xa - GL / 2 - 0.02, yF, TZ + 0.13), V(xa - GL / 2 - 0.02 - fl, yF, TZ + 0.13));
    fOnB.set(V(xb + GL / 2 + 0.02, yF, TZ + 0.13), V(xb + GL / 2 + 0.02 + fl, yF, TZ + 0.13));
    aOnA.set(V(xa, yAcc, TZ), V(xa - accel(FS, mA) * 0.07 * k, yAcc, TZ));
    aOnB.set(V(xb, yAcc, TZ), V(xb + accel(FS, mB) * 0.07 * k, yAcc, TZ));
    rFA.at(V(xa - GL / 2 - 0.25, yF + 0.42, TZ + 0.13)); rFA.move(V(xa - GL / 2 - 0.1, yF + 0.02, TZ + 0.13));
    rFB.at(V(xb + GL / 2 + 0.25, yF + 0.42, TZ + 0.13)); rFB.move(V(xb + GL / 2 + 0.1, yF + 0.02, TZ + 0.13));
    rFA.set(`F₂₁ = ${fix(FS, 0)} N`); rFB.set(`F₁₂ = ${fix(FS, 0)} N`);
  };
  function hint() {
    status(`Xe 1: ${fix(mA, 1)} kg · xe 2: ${fix(mB, 1)} kg · lò xo đẩy mỗi xe ${FS} N`, `Dự đoán: a₁ = ${FS}/${fix(mA, 1)} = ${fix(accel(FS, mA), 1)} m/s², a₂ = ${FS}/${fix(mB, 1)} = ${fix(accel(FS, mB), 1)} m/s². Bấm "Rút chốt".`);
  }

  async function reset() {
    showVecs(false);
    const a0 = cA.position.x, b0 = cB.position.x;
    if (Math.abs(a0 - XA0) + Math.abs(b0 - XB0) > 1e-3) {
      so.click();
      await ctx.tween(900, (k) => { cA.position.x = a0 + (XA0 - a0) * k; cB.position.x = b0 + (XB0 - b0) * k; setSpring(); });
    }
    pin.visible = true; pin.position.copy(pinHome); pin.rotation.set(0, 0, 0);
    setSpring();
  }
  async function release({ keep = false } = {}) {
    await reset();
    if (!ctx.alive) return null;
    shot(ctx, V(0, 0.6, TZ * 1.2), { zoom: 0.6, hold: 0 });
    // rút chốt
    await ctx.tween(500, (k) => { pin.position.set(pinHome.x, pinHome.y + 0.35 * k, pinHome.z + 0.25 * k); pin.rotation.z = 0.6 * k; });
    pin.visible = false;
    if (!keep) ch.reset();
    if (ctx.alive) sfx.latch({ vol: 0.5 });
    so.boing();
    const aA = accel(FS, mA), aB = accel(FS, mB);
    const vA = aA * TAU, vB = aB * TAU;
    ch.guide(0, [[0, 0], [TAU, vA], [1, vA]]); ch.guide(1, [[0, 0], [TAU, vB], [1, vB]]);
    let t = 0, stoppedA = false, stoppedB = false;
    const xA0 = cA.position.x, xB0 = cB.position.x;
    const pos = (a, tt) => (tt < TAU ? 0.5 * a * tt * tt : 0.5 * a * TAU * TAU + a * TAU * (tt - TAU));
    status(`Lò xo đang đẩy (τ = 0,25 s, phát chậm ×${SLOW})`, `Hai mũi tên lực trên hai xe luôn dài bằng nhau và ngược chiều; mũi tên gia tốc tỉ lệ 1/m: a₁ : a₂ = ${fix(accel(FS, mA), 1)} : ${fix(accel(FS, mB), 1)}.`);
    showVecs(true);
    await new Promise((done) => {
      step = (dt) => {
        if (!ctx.alive) { done(); return; }
        t += Math.min(dt, 0.05) / SLOW;
        if (!stoppedA) { cA.position.x = xA0 - pos(aA, t) / M_PER; if (cA.position.x <= XMIN) { cA.position.x = XMIN; stoppedA = true; sfx.thud({ mass: mA, vol: 0.6 }); } }
        if (!stoppedB) { cB.position.x = xB0 + pos(aB, t) / M_PER; if (cB.position.x >= XMAX) { cB.position.x = XMAX; stoppedB = true; sfx.thud({ mass: mB, vol: 0.6 }); } }
        setSpring();
        if (t < TAU) showVecs(true); else if (fOnA.visible) { showVecs(false); status('Lò xo đã rời xe 1: hết lực, hai xe đi thẳng đều', `v₁ = ${fix(vA, 2)} m/s sang trái, v₂ = ${fix(vB, 2)} m/s sang phải.`); }
        if (t <= 1) { ch.push(t, [stoppedA ? null : (t < TAU ? aA * t : vA), stoppedB ? null : (t < TAU ? aB * t : vB)]); ch.cursor(t); ch.flush(); }
        if ((stoppedA && stoppedB) || t > 3) done();
      };
    });
    step = null; ch.cursor(null); ch.flush(true);
    ctx.sleep(1200).then(() => { if (ctx.alive && !busy) ctx.unfocus(); });
    return { aA, aB, vA, vB };
  }
  ctx.onFrame((dt) => { if (step) step(dt); });
  async function go(fn) { if (busy) return; busy = true; sB.disable(true); sM.disable(true); try { await fn(); } finally { busy = false; sB.disable(false); sM.disable(false); } }

  const sB = rangeCtl({ label: 'Xe 2', min: 0, max: 4, step: 1, value: nB, unit: '', show: (v) => `${fix(0.5 + 0.25 * v, 2)} kg`, onInput: (v) => { if (busy) return; nB = v; mB = 0.5 + 0.25 * v; gB.setMass(v); labelCars(); so.clack(); hint(); } });
  const sM = rangeCtl({ label: 'Quả nặng', min: 0.5, max: 2, step: 0.5, value: mh, unit: 'kg', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; mh = v; setMassObj(v); placeHang(); status(`Quả nặng ${fix(v, 1)} kg: P = ${fix(weight(v), 0)} N`, 'Lực kế chỉ đúng P: trọng lực và lực căng cân bằng nhau trên cùng một vật.'); } });

  ctx.controls([
    { label: oic('spring', 'Rút chốt'), primary: true, onClick: () => go(async () => {
      const r = await release();
      if (!r) return;
      ctx.info('Định luật III', `Lực xe 2 đẩy xe 1 và lực xe 1 đẩy xe 2 đều <b>${FS} N</b>, ngược chiều, đặt vào <b>hai xe khác nhau</b>.<br>Gia tốc: a₁ = ${FS}/${fix(mA, 1)} = <b>${fix(r.aA, 1)} m/s²</b>; a₂ = ${FS}/${fix(mB, 2)} = <b>${fix(r.aB, 1)} m/s²</b>.`);
    }) },
    { label: oic('target', 'Như đề: 0,5 kg và 1 kg'), onClick: () => go(async () => {
      nB = 2; mB = 1; sB.set(2); gB.setMass(2); labelCars();
      const r = await release();
      if (!r) return;
      ctx.info('Như đề', `Mỗi xe chịu lực <b>3 N</b> (cặp lực – phản lực).<br>a₁ = 3/0,5 = <b>6 m/s²</b>; a₂ = 3/1 = <b>3 m/s²</b>. Xe nhẹ có gia tốc gấp đôi, nhưng lực thì bằng nhau.`);
      so.done();
    }) },
    { label: oic('weight', 'Treo quả nặng'), onClick: () => go(async () => {
      shot(ctx, HW(0.2, 0.9, 0), { zoom: 0.55, hold: 4500 });
      await ctx.tween(500, (k) => { hangK = 1 - k; placeHang(); });
      await ctx.sleep(300);
      if (ctx.alive) sfx.boing({ vol: 0.55 });
      // thả: dao động tắt dần quanh vị trí cân bằng
      await ctx.tween(1800, (k) => { hangK = 1 + 0.25 * Math.exp(-4 * k) * Math.sin(k * 18); placeHang(); }, (k) => k);
      hangK = 1; placeHang();
      status(`Cân bằng: T = P = ${fix(weight(mh), 0)} N (hai lực trên CÙNG quả nặng)`, 'Còn quả nặng kéo móc lực kế xuống một lực cũng bằng T (mũi tên mận): đó là phản lực, đặt vào lực kế.');
    }) },
    { label: oic('flame', 'Khinh khí cầu'), onClick: () => go(async () => {
      shot(ctx, V(KX, 1.0, KZ), { zoom: 0.55, hold: 9000 });
      const fire = loop(ctx, 'fire', { rate: 0.35, vol: 0.4 });
      status('Đốt mạnh: không khí trong vỏ nóng lên, lực nâng > trọng lực', 'Hợp lực hướng lên → khinh khí cầu tăng tốc đi lên (mũi tên xanh dài hơn mũi tên đỏ).');
      await ctx.tween(1200, (k) => { burnK = 0.35 + 0.65 * k; fire.rate(burnK); kLift = 1 + 0.45 * k; placeBalloon(); });
      let v = 0, last = 0;
      await ctx.tween(1600, (k) => { const dt = (k - last) * 1.6; last = k; v += 0.09 * dt; ky += v * dt; placeBalloon(); }, (k) => k);
      status('Giảm lửa mạnh: lực nâng < trọng lực → hợp lực hướng xuống, khí cầu đi lên chậm dần', 'Mũi tên xanh ngắn hơn mũi tên đỏ trong lúc hãm.');
      burnK = 0.15; fire.rate(burnK); kLift = 0.75; placeBalloon(); last = 0;
      const v0 = v; await ctx.tween(1600, (k) => { const dt = (k - last) * 1.6; last = k; v = Math.max(0, v0 * (1 - k)); ky += v * dt; placeBalloon(); }, (k) => k);
      fire.stop();
      kLift = 1; burnK = 0.35; placeBalloon();
      status('Lửa vừa đủ: F nâng = P → hợp lực bằng 0, khí cầu đứng yên lơ lửng', 'Đây là bài cân bằng lực theo định luật I, giống thanh treo trong từ trường hay cân dòng điện.');
      await ctx.sleep(2500);
      const ky0 = ky; await ctx.tween(1500, (k) => { ky = ky0 * (1 - k); placeBalloon(); });
    }) },
    { label: oic('reset', 'Đặt lại'), onClick: () => go(async () => { await reset(); hint(); }) },
    sB, sM,
  ]);
  ctx.runs.phanluc = () => go(async () => {
    nB = 2; mB = 1; sB.set(2); gB.setMass(2); labelCars();
    const r = await release();
    if (!r) return;
    ctx.info('Kiểm tra', `Hai mũi tên lực (đỏ và mận) trên hai xe <b>luôn dài bằng nhau</b>: lực xe nhẹ chịu <b>bằng</b> lực xe nặng chịu (3 N).<br>Chỉ gia tốc khác nhau: 6 m/s² và 3 m/s².`);
  });

  gB.setMass(nB); labelCars(); setSpring(); placeHang(); placeBalloon();
  ctx.onFrame(() => { if (!busy) { burnK = 0.3 + 0.08 * Math.sin(performance.now() / 160); bal.burn(burnK); } });
  wireShort(ctx.page);
  hint();
}

export const page82 = {
  title: 'Định luật III Newton · cân bằng lực',
  caption: ['Hình 8.2. Hai xe đẩy nhau, vật treo dưới lực kế, khinh khí cầu', 'Rút chốt; Treo quả nặng; Khinh khí cầu'],
  html: T82,
  scene,
};
