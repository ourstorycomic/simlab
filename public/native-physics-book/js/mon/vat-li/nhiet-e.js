// Chương 1 — Vật lí nhiệt · trang 1.9 (cân bằng nhiệt), 1.10 (đun bằng dụng cụ điện, hiệu suất), 1.11 (ôn tập).
import { sfx as fx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher, mcq } from '../../engine/ui.js';
import { fix, fmt, toC, mixT, mixIce, heatQ, latentQ, kettle, kettleTempAt, firstLaw, C_WATER, LAMBDA_ICE, heatTime } from './vl-core.js';
import { P, bench, solid, rbox, disc, routeWire, arrow, shot, unshot } from './mem-kit.js';
import {
  NM, V3, waterColor, glassBeaker, calorimeter, probeThermo, iceCube, qColumns, hotplate, meterBox,
  glassKettle, liquid, cutLathe, bubbles, boilBubbles, steam, puffs, paperTable, paperCard, sfx, sfxK,
} from './nhiet-mem.js';
import { ic } from './icons.js';
import { barsHTML, kvHTML, linesHTML, colsSVG } from '../../engine/fig-dom.js';
import { rangeCtl, figure, fig2d, INK2D, arrow2d, hatch2d, shortAns, wireShort } from './vl-ui.js';

/* ---------- Bộ dụng cụ trộn nước và thả đá ---------- */
function mixRig(add, B0, { CX = -0.28, CZ = 0.22, source = true, tray = true, cutaway = false } = {}) {
  const vessel = { R: 0.63, H: 1.12, Ri: 0.48, Hi: 0.88, K: 0.1, lid: false };
  const cal = calorimeter({ ...vessel, cut: false });   // bình nguyên, nhìn nước qua miệng bình (góp ý 2026-12-06)
  const full = null; void cutaway;
  for (const item of [cal, full].filter(Boolean)) {
    item.obj.position.set(CX, B0, CZ);
    item.stirrer.position.set(0.15, 0, -0.28);   // que khuấy sau – phải
    add(item.obj, { pop: false });
  }
  if (full) full.obj.visible = false;
  const tipY = B0 + cal.yIn + 0.025;
  const tipX = CX + 0.36, tipZ = CZ - 0.08;   // đầu dò bên phải, ngay sau mặt cắt (thấy mũi dò trong nước)
  const tm = probeThermo({ L: 1.03 });
  tm.obj.position.set(tipX, tipY, tipZ);
  add(tm.obj);
  // Trụ và kẹp đứng SAU – PHẢI bình: bên trái là đường cốc nước nóng đi qua khi rót.
  const stand = new THREE.Group();
  const sx = CX + 0.62, sz = CZ - 0.8;
  stand.position.set(sx, B0, sz);
  const foot = rbox(0.32, 0.067, 0.47, 0.033, 0xa6afb4);
  const socket = disc(0.060, 0.07, P.brass, { y0: 0.067 });
  const rod = disc(0.022, 1.37, P.steel, { y0: 0.11, seg: 16 });
  const joint = rbox(0.115, 0.105, 0.11, 0.024, P.brass);
  const armY = tipY - B0 + 0.91;
  joint.position.y = armY - 0.053;
  stand.add(foot, socket, rod, joint);
  for (const z of [-0.15, 0.15]) {
    const screw = disc(0.025, 0.012, P.bakelite, { y0: 0.067, seg: 12 });
    screw.position.z = z;
    stand.add(screw);
  }
  stand.add(routeWire([V3(0, armY, 0), V3(0, armY, tipZ - sz), V3(tipX - sx, armY, tipZ - sz)], P.steel, { r: 0.016 }));
  const jaw = rbox(0.095, 0.065, 0.076, 0.018, P.bakelite);
  jaw.position.set(tipX - sx, armY - 0.035, tipZ - sz);
  stand.add(jaw);
  add(stand);

  const BX = -1.75, BZ = 0.07;
  const TX = 1.21, TZ = 0.17, trayY = B0 + 0.055;
  const dish = new THREE.Group();
  dish.position.set(TX, B0, TZ);
  if (tray) {
    dish.add(rbox(0.94, 0.055, 0.84, 0.047, 0x7a929d));
    for (const x of [-0.44, 0.44]) {
      const rail = rbox(0.05, 0.075, 0.84, 0.023, P.steel);
      rail.position.x = x;
      dish.add(rail);
    }
    for (const z of [-0.39, 0.39]) {
      const rail = rbox(0.84, 0.075, 0.05, 0.023, P.steel);
      rail.position.z = z;
      dish.add(rail);
    }
    add(dish, { pop: false });
  }

  const pg = new THREE.Group();
  let pour, plate, rest, lip, stream, streamGlint, lipAngle, showTiltWater;
  const white = new THREE.Color(0xffffff);
  if (source) {
    plate = hotplate({ w: 0.97, d: 0.91, title: 'BẾP ĐIỆN', glowK: 0.3 });
    plate.obj.position.set(BX, B0, BZ);
    add(plate.obj, { pop: false });
    pour = glassBeaker({ R: 0.36, H: 0.88, K: 0.1, mlStep: 50, maxMl: 250 });
    // Khi xoay cốc quanh trục đứng, mỏ gốc sau–trái quay về phía bình nhận.
    const lipX = pour.R * 1.035, lipY = pour.H + 0.012;
    pour.obj.rotation.y = -3 * Math.PI / 4;
    pour.obj.position.set(-lipX, -lipY, 0);
    pg.add(pour.obj);
    rest = V3(BX + lipX, B0 + plate.topY + lipY, BZ);
    pg.position.copy(rest);
    lip = V3(CX + 0.1, B0 + cal.H + 0.74, CZ - 0.06);   // mỏ cốc trên miệng bình, đủ cao để đáy cốc nghiêng không chạm thành
    // Trong cốc nghiêng, mặt thoáng luôn nằm ngang. Mặt nước và thành nước
    // dùng cùng các đỉnh nên nước không chọc xuyên ra ngoài thành kính.
    const floor = pour.yIn, rim = pour.H - 0.004, radius = pour.rIn - 0.006;
    const slices = Array.from({ length: 48 }, (_, i) => {
      const x = radius * (2 * (i + 0.5) / 48 - 1);
      return { x, width: Math.sqrt(radius * radius - x * x) };
    });
    const weight = slices.reduce((sum, sample) => sum + sample.width, 0);
    const clampY = (y) => THREE.MathUtils.clamp(y, floor, rim);
    const meanDepth = (intercept, slope) => slices.reduce(
      (sum, { x, width }) => sum + (clampY(intercept + slope * x) - floor) * width, 0,
    ) / weight;
    lipAngle = (ml) => {
      const depth = pour.yOfMl(ml) - floor;
      let low = 0, high = 1.545;
      for (let i = 0; i < 15; i++) {
        const mid = (low + high) / 2, slope = Math.tan(mid);
        if (meanDepth(rim - slope * radius, slope) > depth) low = mid;
        else high = mid;
      }
      return (low + high) / 2;
    };
    const outline = Array.from({ length: 48 }, (_, i) => {
      const angle = i * Math.PI * 2 / 48;
      return V3(radius * Math.cos(angle), 0, radius * Math.sin(angle));
    });
    const fluidSide = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.46, depthWrite: false, side: THREE.DoubleSide });
    const fluidFace = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
    const waterGeo = new THREE.BufferGeometry();
    const vertices = new THREE.BufferAttribute(new Float32Array(48 * 9 * 3 + 54), 3).setUsage(THREE.DynamicDrawUsage);
    waterGeo.setAttribute('position', vertices);
    const tiltWater = new THREE.Mesh(waterGeo, [fluidSide, fluidFace]);
    tiltWater.position.set(-lipX, -lipY, 0);
    tiltWater.frustumCulled = false;
    tiltWater.renderOrder = 2;
    tiltWater.visible = false;
    tiltWater.raycast = () => {};
    pg.add(tiltWater);
    showTiltWater = (temp) => {
      const angle = -pg.rotation.z;
      tiltWater.visible = angle > 0.002 && pour.ml > 0.05;
      pour.liq.obj.visible = !tiltWater.visible && pour.ml > 0.05;
      if (!tiltWater.visible) return;
      const slope = Math.tan(angle), depth = pour.yOfMl(pour.ml) - floor;
      let low = floor - slope * radius, high = rim + slope * radius;
      for (let i = 0; i < 15; i++) {
        const mid = (low + high) / 2;
        if (meanDepth(mid, slope) < depth) low = mid; else high = mid;
      }
      const intercept = (low + high) / 2;
      const wet = [];
      for (let i = 0; i < outline.length; i++) {
        const a = outline[i], b = outline[(i + 1) % outline.length];
        const ha = intercept + slope * a.x - floor, hb = intercept + slope * b.x - floor;
        if (ha >= 0) wet.push(a);
        if ((ha < 0) !== (hb < 0)) wet.push(a.clone().lerp(b, ha / (ha - hb)));
      }
      let at = 0;
      const point = (p, y) => vertices.setXYZ(at++, p.x, y, p.z);
      const yAt = (p) => clampY(intercept + slope * p.x);
      for (let i = 0; i < wet.length; i++) {
        const a = wet[i], b = wet[(i + 1) % wet.length], ya = yAt(a), yb = yAt(b);
        point(a, floor); point(b, floor); point(b, yb);
        point(a, floor); point(b, yb); point(a, ya);
      }
      const faceStart = at;
      for (let i = 1; i < wet.length - 1; i++) {
        for (const p of [wet[0], wet[i], wet[i + 1]]) point(p, yAt(p));
      }
      waterGeo.clearGroups();
      waterGeo.addGroup(0, faceStart, 0);
      waterGeo.addGroup(faceStart, at - faceStart, 1);
      waterGeo.setDrawRange(0, at);
      vertices.needsUpdate = true;
      fluidSide.color.copy(waterColor(temp));
      fluidFace.color.copy(fluidSide.color).lerp(white, 0.22);
    };


    add(pg, { pop: false });
    stream = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.019, 1, 20),
      new THREE.MeshBasicMaterial({ color: NM.water, transparent: true, opacity: 0.78, depthWrite: false }));
    stream.renderOrder = 5;
    stream.raycast = () => {};
    streamGlint = disc(0.005, 1, 0xe7f4f7, { y0: -0.5, edge: false, shadow: false, seg: 8 });
    streamGlint.position.z = 0.019;
    stream.add(streamGlint);
    stream.visible = false;
    add(stream, { pop: false });
  }

  const setMl = (ml) => { cal.setMl(ml); full?.setMl(ml); };
  const setColor = (t) => {
    const color = waterColor(t);
    cal.setColor(color);
    full?.setColor(color);
  };
  const setCut = (cut) => { cal.obj.visible = cut; if (full) full.obj.visible = !cut; };
  const stir = (k) => { cal.stir(k); full?.stir(k); };
  const ringMat = new THREE.MeshBasicMaterial({ color: 0xe2f5fa, transparent: true, depthWrite: false, opacity: 0 });
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.renderOrder = 6;
  ring.visible = false;
  ring.raycast = () => {};
  add(ring, { pop: false });
  function ripple(x, z, k) {
    ring.visible = k < 0.995;
    ring.position.set(x, B0 + cal.topY() + 0.006, z);
    ring.scale.setScalar(0.035 + k * 0.16);
    ringMat.opacity = (1 - k) * 0.72;
  }

  async function pourIn(ctx, temp, onPour) {
    const rock = -lipAngle(pour.ml);
    const approach = Math.max(rock, -0.42);
    let finalAngle = rock;
    const clear = B0 + cal.H + pour.H + 0.1;           // đáy cốc dựng đứng vẫn cao hơn miệng bình
    const up = rest.clone().setY(Math.max(rest.y + 0.27, clear));
    await ctx.tween(700, (k) => pg.position.lerpVectors(rest, up, k));
    if (!ctx.alive) return;
    await ctx.tween(1100, (k) => {
      pg.position.set(THREE.MathUtils.lerp(up.x, lip.x, k), THREE.MathUtils.lerp(up.y, lip.y, k * k), THREE.MathUtils.lerp(up.z, lip.z, k));
      pg.rotation.z = approach * Math.min(1, k * 1.6);   // nghiêng sớm để đáy cốc nhấc lên trước khi vào trên miệng bình
      showTiltWater(temp);
    });
    if (!ctx.alive) return;
    await ctx.tween(560, (k) => {
      pg.rotation.z = THREE.MathUtils.lerp(approach, rock, k);
      showTiltWater(temp);
    });
    if (!ctx.alive) return;
    stream.material.color.copy(waterColor(temp));
    stream.visible = true;
    const waterSound = loop(ctx, 'water', { vol: 0.43, rate: 0.9 });
    const down = V3(0, 1, 0), mouth = lip.clone(), surface = lip.clone();
    await ctx.tween(3200, (k) => {
      onPour(k);
      finalAngle = -lipAngle(pour.ml);
      pg.rotation.z = finalAngle;
      showTiltWater(temp);
      stir(0.25 * Math.sin(k * Math.PI * 8));
      surface.set(lip.x + 0.025, B0 + cal.topY(), lip.z + 0.02);
      stream.position.copy(mouth).lerp(surface, 0.5);
      stream.quaternion.setFromUnitVectors(down, mouth.clone().sub(surface).normalize());
      const width = Math.max(0.12, Math.min(1, (1 - k) * 6));
      stream.scale.set(width, mouth.distanceTo(surface), width);
      waterSound.rate(width);
      streamGlint.position.x = Math.sin(k * 48) * 0.009;
      ripple(surface.x, surface.z, (k * 7) % 1);
    }, (k) => k);
    waterSound.stop();
    if (!ctx.alive) return;
    stream.visible = ring.visible = false;
    stir(0);
    await ctx.tween(1000, (k) => {
      pg.rotation.z = finalAngle * Math.max(0, 1 - k * 1.6);
      pg.position.set(THREE.MathUtils.lerp(lip.x, up.x, k), THREE.MathUtils.lerp(lip.y, up.y, Math.sqrt(k)), THREE.MathUtils.lerp(lip.z, up.z, k));
    });
    if (!ctx.alive) return;
    await ctx.tween(490, (k) => pg.position.lerpVectors(up, rest, k));
    if (ctx.alive) fx.glass({ vol: 0.38 });
  }

  async function dropIce(ctx, list) {
    const hi = B0 + cal.H + 0.35;
    const from = list.map((c) => c.position.clone());
    await ctx.tween(530, (k) => list.forEach((c, i) => c.position.copy(from[i]).setY(from[i].y + (hi - from[i].y) * k)));
    if (!ctx.alive) return;
    await ctx.tween(900, (k) => list.forEach((c, i) => {
      const p = c.userData.inside;
      c.position.set(THREE.MathUtils.lerp(from[i].x, p.x, k), hi, THREE.MathUtils.lerp(from[i].z, p.z, k));
    }));
    if (!ctx.alive) return;
    await ctx.tween(580, (k) => list.forEach((c) => {
      const p = c.userData.inside;
      const floating = B0 + cal.topY() - c.userData.side * c.scale.x * 0.34;
      c.position.set(p.x, THREE.MathUtils.lerp(hi, floating, k), p.z);
    }), (k) => k * k);
    if (!ctx.alive) return;
    fx.splash({ size: 0.65, vol: 0.58 });
    await ctx.tween(380, (k) => ripple(CX + 0.14, CZ + 0.12, k));
    if (!ctx.alive) return;
    ring.visible = false;
  }
  return { cal, tm, pour, pg, rest, plate, dish, CX, CZ, TX, TZ, trayY, setMl, setColor, setCut, stir, pourIn, dropIce };
}

/** Đá xếp một lớp trên khay, chừa khe giữa các viên và chừa chỗ cho đầu dò. */
function iceSet(add, rig, n, side, spacing = 0.35) {
  return Array.from({ length: n }, (_, i) => {
    const c = iceCube(side);
    const dx = ((i % 2) - 0.5) * spacing;
    const dz = (Math.floor(i / 2) - 0.5) * spacing;
    c.userData.side = side;
    c.userData.home = V3(rig.TX + dx, rig.trayY + side / 2, rig.TZ + dz);
    c.userData.inside = V3(rig.CX + ((i % 2) - 0.5) * 0.31 + 0.035, 0, rig.CZ + (Math.floor(i / 2) - 0.5) * 0.31 + 0.023);
    c.rotation.y = i % 2 ? 0.045 : -0.04;
    c.position.copy(c.userData.home);
    add(c, { pop: false });
    return c;
  });
}

/* ======================================================================
 * 1.9 · CÂN BẰNG NHIỆT
 * ====================================================================== */
const DE19a = { m1: 0.2, t1: 80, m2: 0.3, t2: 20 };       // nước nóng rót vào nước lạnh
const DE19b = { mIce: 0.1, tIce: 0, mW: 0.4, tW: 30 };     // thả đá 0 °C vào nước
const r19a = mixT(DE19a.m1, DE19a.t1, DE19a.m2, DE19a.t2), r19b = mixIce(DE19b);

function drawFig19(cv, kase, d) {
  const W = 600, H = 300, g = fig2d(cv, W, H);
  const vessel = (x, w, h, lvl, col, label) => {
    hatch2d(g, x - w / 2 - 6, 260 - h, 6, h, 'metal'); hatch2d(g, x + w / 2, 260 - h, 6, h, 'metal'); hatch2d(g, x - w / 2 - 6, 260, w + 12, 6, 'metal');
    g.fillStyle = col; g.fillRect(x - w / 2, 260 - lvl, w, lvl);
    g.fillStyle = INK2D; g.font = '600 14px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(label, x, 292);
  };
  if (kase === 'a') {
    vessel(150, 150, 160, 70, 'rgba(79,124,172,0.45)', `m₂ = ${fix(d.m2 * 1000, 0)} g · t₂ = ${d.t2} °C`);
    vessel(440, 110, 120, 50, 'rgba(200,85,61,0.45)', `m₁ = ${fix(d.m1 * 1000, 0)} g · t₁ = ${d.t1} °C`);
  } else {
    vessel(150, 150, 160, 80, 'rgba(143,182,204,0.5)', `nước ${fix(d.mW * 1000, 0)} g · ${d.tW} °C`);
    g.fillStyle = '#dfeef5'; g.strokeStyle = INK2D; g.lineWidth = 1.2;
    [[410, 220], [445, 215], [475, 222], [428, 190], [460, 192]].forEach(([x, y]) => { g.fillRect(x, y, 26, 26); g.strokeRect(x, y, 26, 26); });
    g.fillStyle = INK2D; g.font = '600 14px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(`đá ${fix(d.mIce * 1000, 0)} g · 0 °C`, 445, 292);
  }
  arrow2d(g, 390, 120, 250, 120, INK2D, 2.5);
  g.fillStyle = INK2D; g.font = '700 15px "Be Vietnam Pro"'; g.textAlign = 'center';
  g.fillText(kase === 'a' ? 'rót vào' : 'thả vào', 320, 108);
  g.font = '600 13px "Be Vietnam Pro"'; g.fillText('Bình cách nhiệt, bỏ qua nhiệt lượng bình thu', 300, 30);
}

const html19 = `
<p class="lead">Khi hai vật có nhiệt độ khác nhau tiếp xúc trong một hệ <b>cô lập</b> (không trao đổi nhiệt với bên ngoài), vật nóng toả nhiệt,
vật lạnh thu nhiệt cho đến khi cùng nhiệt độ — <b>cân bằng nhiệt</b>. Năng lượng không mất đi nên nhiệt lượng toả ra bằng nhiệt lượng thu vào.</p>

${keybox('Phương trình cân bằng nhiệt', `
<div class="fx"><span><b>Q<sub>toả</sub> = Q<sub>thu</sub></b> ⇔ ΣQᵢ = 0</span></div>
<p>Cách làm: liệt kê vật toả / vật thu; viết từng Q theo mcΔt (hoặc λm, Lm nếu có chuyển thể); giải nhiệt độ cân bằng t.</p>`)}

<h3>a) Không chuyển thể</h3>
<p>Rót <b>${fix(DE19a.m1 * 1000, 0)} g nước ${DE19a.t1} °C</b> vào bình cách nhiệt chứa <b>${fix(DE19a.m2 * 1000, 0)} g nước ${DE19a.t2} °C</b>, bỏ qua nhiệt lượng bình thu.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>${fix(DE19a.m1, 1)}·c·(${DE19a.t1} − t) = ${fix(DE19a.m2, 1)}·c·(t − ${DE19a.t2})</div>
<div>→ t = (${fix(DE19a.m1, 1)}·${DE19a.t1} + ${fix(DE19a.m2, 1)}·${DE19a.t2}) / ${fix(DE19a.m1 + DE19a.m2, 1)} = <b>${fmt(r19a, 2)} °C</b></div>
</div>

<h3>b) Có nước đá — phải kiểm tra trước</h3>
<p>Thả <b>${fix(DE19b.mIce * 1000, 0)} g nước đá 0 °C</b> vào <b>${fix(DE19b.mW * 1000, 0)} g nước ${DE19b.tW} °C</b>.</p>
<ol>
<li>Nhiệt lượng để đá tan hết: λm = 3,34·10⁵ · ${fix(DE19b.mIce, 1)} = ${fmt(r19b.Qneed, 3)} J.</li>
<li>Nước hạ về 0 °C toả được tối đa: ${fix(DE19b.mW, 1)}·4200·${DE19b.tW} = ${fmt(r19b.QwMax, 3)} J ${r19b.QwMax >= r19b.Qneed ? '&gt;' : '&lt;'} ${fmt(r19b.Qneed, 3)} J → đá <b>${r19b.allMelt ? 'tan hết' : 'không tan hết'}</b>.</li>
<li>${fix(DE19b.mW, 1)}·4200·(${DE19b.tW} − t) = ${fmt(r19b.Qneed, 3)} + ${fix(DE19b.mIce, 1)}·4200·t → t = <b>${fmt(r19b.t, 2)} °C</b>.</li>
</ol>
<p>Nếu bỏ qua bước kiểm tra mà đặt ẩn t ngay, khi đá không tan hết sẽ ra nhiệt độ âm hoặc vô lí (xem trang ôn tập).</p>

${figure('fig19', '600/300', '<b>Hình 1.9.</b> Hình vẽ như trong đề cho trường hợp đang chọn.')}

${predict({
  q: `Rót ${fix(DE19a.m1 * 1000, 0)} g nước ${DE19a.t1} °C vào ${fix(DE19a.m2 * 1000, 0)} g nước ${DE19a.t2} °C. Nhiệt độ cân bằng là bao nhiêu?`,
  options: [`${(DE19a.t1 + DE19a.t2) / 2} °C — trung bình cộng`, `${fmt(r19a, 2)} °C`, `${fmt(mixT(DE19a.m2, DE19a.t1, DE19a.m1, DE19a.t2), 2)} °C`, `${DE19a.t1 - DE19a.t2} °C`],
  answer: 'b', run: 'ron',
  explain: `Nước lạnh nhiều hơn nên nhiệt độ cân bằng gần ${DE19a.t2} °C hơn: t = ${fmt(r19a, 2)} °C. Trên mô hình, hai cột Q toả và Q thu luôn cao bằng nhau trong suốt lúc rót: ${fmt(heatQ(DE19a.m1, C_WATER, DE19a.t1 - r19a), 3)} J.`,
})}

${tf({
  stem: `Thả ${fix(DE19b.mIce * 1000, 0)} g nước đá 0 °C vào ${fix(DE19b.mW * 1000, 0)} g nước ${DE19b.tW} °C trong bình cách nhiệt (bỏ qua bình).`,
  items: [
    { s: `Nhiệt lượng cần để làm tan hết đá là ${fmt(r19b.Qneed, 3)} J.`, a: true, why: `λm = 3,34·10⁵ · ${fix(DE19b.mIce, 1)} = ${fmt(r19b.Qneed, 3)} J.` },
    { s: 'Có thể đặt ngay ẩn t và giải phương trình mà không cần xét đá có tan hết hay không.', a: false, why: 'Bẫy hay gặp: luôn so sánh trước nhiệt lượng nước toả được khi về 0 °C với nhiệt lượng làm tan hết đá.' },
    { s: `Nhiệt độ cân bằng xấp xỉ ${fmt(r19b.t, 2)} °C.`, a: true, why: `t = (${fmt(r19b.QwMax, 3)} − ${fmt(r19b.Qneed, 3)}) / ((${fix(DE19b.mW, 1)} + ${fix(DE19b.mIce, 1)})·4200) ≈ ${fmt(r19b.t, 2)} °C.` },
    { s: 'Nhiệt lượng nước nóng toả ra bằng nhiệt lượng làm tan đá.', a: false, why: `Nước toả ${fmt(r19b.Qhot, 3)} J = ${fmt(r19b.Qneed, 3)} J (làm tan đá) + ${fmt(r19b.Qhot - r19b.Qneed, 3)} J (làm nóng nước đá tan từ 0 °C lên ${fmt(r19b.t, 2)} °C).` },
  ],
})}

${teacher(`<p>Màu nước trên mô hình mang nghĩa (xanh = lạnh, đỏ = nóng), không phải màu thật. Hai cột Q được tính lại ở mỗi bước rót/tan nên học sinh thấy
Q<sub>toả</sub> = Q<sub>thu</sub> không chỉ ở cuối mà ở <b>mọi lúc</b> trong hệ cô lập.</p>`)}
`;

function scene19(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const add = (obj, opts) => ctx.add(obj, opts);
  const rig = mixRig(add, B0);
  const { cal, tm, pour, pg, dish, plate } = rig;
  const ices = iceSet(add, rig, 4, 0.23, 0.37);
  const bars = qColumns({
    items: [{ name: 'Q toả', color: NM.hot }, { name: 'Q thu', color: NM.cold }],
    max: 55, title: 'NHIỆT LƯỢNG', unit: 'kJ', H: 0.73, colW: 0.38, gap: 0.28,
  });
  bars.obj.position.set(1.45, B0, 1.27); ctx.add(bars.obj, { pop: false });
  const table = paperTable({ w: 2.65, d: 0.84, title: 'Cân bằng nhiệt' });
  table.obj.position.set(-1.0, 0.003, 2.42); ctx.add(table.obj, { pop: false });
  const result = paperTable({ w: 1.92, d: 0.84, title: 'Theo dõi kết quả' });
  result.obj.position.set(1.42, 0.003, 2.42); ctx.add(result.obj, { pop: false });

  const fig = ctx.page.querySelector('#fig19');
  const da = { ...DE19a }, db = { ...DE19b };
  const focus = V3(rig.CX - 0.15, 1.2, rig.CZ);   // nhìn cao lên: cốc rót ở trên miệng bình
  const kg = (m) => `${fix(m * 1000, 0)} g`;
  const deg = (t) => `${fix(t, Number.isInteger(t) ? 0 : 1)} °C`;
  const heat = (q) => `${fmt(q, 3)} J`;
  const showQ = (a, b, names) => {
    bars.set(0, a / 1000);
    bars.set(1, b / 1000);
    bars.draw({ names, text: [fmt(a / 1000, 3), fmt(b / 1000, 3)] });
  };
  let kase = 'a', busy = false, sliders = [];
  function lock(on) {
    busy = on;
    sliders.forEach((slider) => slider.disable(on));
  }

  function setupA() {
    kase = 'a';
    ices.forEach((c) => { c.visible = false; });
    dish.visible = false;
    pg.visible = plate.obj.visible = true;
    plate.set(0.2 + (da.t1 - 40) / 185);
    pg.rotation.z = 0; pg.position.copy(rig.rest);
    rig.setMl(da.m2 * 1000); rig.setColor(da.t2);
    pour.setMl(da.m1 * 1000); pour.setColor(waterColor(da.t1));
    tm.show(`${fix(da.t2)} °C`);
    const t = mixT(da.m1, da.t1, da.m2, da.t2);
    bars.setMax(Math.max(10, Math.ceil(heatQ(da.m1, C_WATER, da.t1 - t) / 1000 / 5) * 5 + 5));
    showQ(0, 0);
    table.draw([
      ['Nước nóng trong cốc', `${kg(da.m1)} · ${deg(da.t1)}`, '#b2413a'],
      ['Nước lạnh trong bình', `${kg(da.m2)} · ${deg(da.t2)}`, '#3f5f8a'],
      ['Q toả', `${fix(da.m1, 2)}·4200·(${fix(da.t1, 0)} − t)`, '#b2413a'],
      ['Q thu', `${fix(da.m2, 2)}·4200·(t − ${fix(da.t2, 0)})`, '#3f5f8a'],
    ]);
    result.draw([['Nhiệt độ cân bằng', `${fmt(t, 3)} °C`]]);
    if (fig) drawFig19(fig, 'a', da);
    ctx.status(`<div class="st-op">a) Rót ${kg(da.m1)} nước ${deg(da.t1)} vào ${kg(da.m2)} nước ${deg(da.t2)}</div>Bấm Rót nước nóng để quan sát. Hai cột Q toả và Q thu luôn bằng nhau.`);
  }

  function setupB() {
    kase = 'b';
    pg.visible = plate.obj.visible = false;
    dish.visible = true;
    const r = mixIce(db), scale = Math.cbrt(db.mIce / 0.1);
    ices.forEach((c) => {
      c.visible = true;
      c.scale.setScalar(scale);
      c.position.copy(c.userData.home);
      c.position.y = rig.trayY + c.userData.side * scale / 2;
    });
    rig.setMl(db.mW * 1000); rig.setColor(db.tW);
    tm.show(`${fix(db.tW)} °C`);
    bars.setMax(Math.ceil(Math.max(r.QwMax, r.Qneed) / 1000 / 5) * 5 + 5);
    showQ(0, 0, ['Toả tối đa', 'Tan hết cần']);
    table.draw([
      ['Nước đá trong khay', `${kg(db.mIce)} · ${deg(db.tIce)}`, '#3f5f8a'],
      ['Nước trong bình', `${kg(db.mW)} · ${deg(db.tW)}`, '#b2413a'],
      ['Nước về 0 °C toả tối đa', heat(r.QwMax), '#b2413a'],
      ['Đá tan hết cần', heat(r.Qneed), '#3f5f8a'],
    ]);
    result.draw([['Trạng thái đá', r.allMelt ? 'Tan hết' : 'Còn đá'], ['Nhiệt độ cân bằng', `${fmt(r.t, 3)} °C`]]);
    if (fig) drawFig19(fig, 'b', db);
    ctx.status(`<div class="st-op">b) Thả ${kg(db.mIce)} đá ${deg(db.tIce)} vào ${kg(db.mW)} nước ${deg(db.tW)}</div>So sánh hai nhiệt lượng trước, rồi mới thả đá.`);
  }

  async function runA() {
    if (busy) return;
    const previous = kase;
    setupA();
    if (previous !== 'a') controls();
    lock(true);
    shot(ctx, focus, { zoom: 0.52, hold: 0 });
    sfx.click();
    plate.set(0);
    await rig.pourIn(ctx, da.t1, (k) => {
      const m = da.m1 * k;
      const t = mixT(m, da.t1, da.m2, da.t2);
      rig.setMl((da.m2 + m) * 1000); rig.setColor(t);
      pour.setMl((da.m1 - m) * 1000);
      showQ(heatQ(m, C_WATER, da.t1 - t), heatQ(da.m2, C_WATER, t - da.t2));
      tm.show(`${fix(t)} °C`);
    });
    if (!ctx.alive) return;
    lock(false);
    const t = mixT(da.m1, da.t1, da.m2, da.t2), Q = heatQ(da.m1, C_WATER, da.t1 - t);
    shot(ctx, focus, { zoom: 0.52, hold: 1500 });
    ctx.info('Cân bằng nhiệt', `t = <b>${fmt(t, 3)} °C</b>. Q toả = ${fix(da.m1, 2)}·4200·(${fix(da.t1, 0)} − ${fmt(t, 3)}) = ${heat(Q)} = Q thu.`);
  }

  async function runB() {
    if (busy) return;
    setupB(); lock(true);
    const r = mixIce(db), names = ['Toả tối đa', 'Tan hết cần'];
    shot(ctx, V3(1.45, 0.46, 1.14), { zoom: 0.54, hold: 0 });
    sfx.click();
    ctx.status('<div class="st-op">1. Kiểm tra đá có tan hết không</div>So sánh nhiệt lượng nước có thể toả với nhiệt lượng cần để làm tan hết đá.');
    await ctx.tween(1200, (k) => showQ(r.QwMax * k, r.Qneed * k, names));
    if (!ctx.alive) return;
    sfxK.beep();
    ctx.status(`<div class="st-op">Kiểm tra: ${heat(r.QwMax)} ${r.QwMax >= r.Qneed ? '≥' : '&lt;'} ${heat(r.Qneed)} → đá ${r.allMelt ? 'tan hết' : 'không tan hết'}</div>Nước hạ về 0 °C toả tối đa ${heat(r.QwMax)}; để đá tan hết cần ${heat(r.Qneed)}.`);
    await ctx.sleep(1800);
    if (!ctx.alive) return;
    shot(ctx, V3(rig.CX + 0.34, 0.82, rig.CZ), { zoom: 0.52, hold: 0 });
    ctx.status('<div class="st-op">2. Thả đá và theo dõi cân bằng</div>Quan sát đá co lại, mực nước dâng và số chỉ nhiệt kế giảm.');
    await rig.dropIce(ctx, ices);
    if (!ctx.alive) return;
    const base = ices.map((c) => c.scale.x);
    showQ(0, 0);
    await ctx.tween(4500, (k) => {
      const q = r.Qhot * k;
      const melted = Math.min(q, latentQ(db.mIce, LAMBDA_ICE) * (r.allMelt ? 1 : r.melted / db.mIce)) / LAMBDA_ICE;
      const tw = db.tW - q / (db.mW * C_WATER);
      const scale = Math.cbrt(Math.max(db.mIce - melted, 0) / db.mIce);
      rig.setMl((db.mW + melted) * 1000); rig.setColor(tw);
      ices.forEach((c, i) => {
        c.visible = scale > 0.05;
        c.scale.setScalar(Math.max(base[i] * scale, 0.001));
        c.position.y = B0 + cal.topY() - c.userData.side * c.scale.x * 0.34;
      });
      tm.show(`${fix(tw)} °C`);
      showQ(q, q);
    }, (k) => k);
    if (!ctx.alive) return;
    lock(false);
    fx.pitchOf(r.t / 60, { vol: 0.46 });
    shot(ctx, focus, { zoom: 0.52, hold: 1500 });
    ctx.info('Cân bằng nhiệt', r.allMelt
      ? `Đá tan hết. t = <b>${fmt(r.t, 3)} °C</b>. Nước toả ${heat(r.Qhot)} = ${heat(r.Qneed)} (tan đá) + ${heat(r.Qhot - r.Qneed)} (làm nóng nước đá tan).`
      : `Đá không tan hết: hệ dừng ở <b>0 °C</b>, còn ${fmt(r.iceLeft * 1000, 3)} g nước đá.`);
  }

  function controls() {
    const inA = kase === 'a';
    const mk = (data, key, label, min, max, step, unit, mass = false) => rangeCtl({
      label, min, max, step, unit, value: mass ? data[key] * 1000 : data[key],
      show: (v) => fix(v, 0),
      onInput: (v) => { if (!busy) { data[key] = mass ? v / 1000 : v; (inA ? setupA : setupB)(); } },
    });
    sliders = inA ? [
      mk(da, 'm1', 'm₁', 50, 250, 10, 'g', true),
      mk(da, 't1', 't₁', 40, 95, 1, '°C'),
      mk(da, 'm2', 'm₂', 100, 300, 10, 'g', true),
    ] : [
      mk(db, 'mIce', 'm đá', 20, 200, 10, 'g', true),
      mk(db, 'mW', 'm nước', 200, 400, 10, 'g', true),
      mk(db, 'tW', 't nước', 10, 60, 1, '°C'),
    ];
    ctx.controls([
      { label: ic(inA ? 'drop' : 'play', inA ? 'Rót nước nóng' : 'Kiểm tra rồi thả đá'), primary: true, onClick: inA ? runA : runB },
      { label: ic('swap', inA ? 'Chuyển sang: thả đá' : 'Chuyển sang: rót nước'), onClick: () => {
        if (busy) return;
        sfx.select(620); (inA ? setupB : setupA)(); controls();
      } },
      ...sliders,
    ]);
  }
  ctx.onFrame((dt) => { if (plate.obj.visible) plate.update(dt); });
  ctx.runs.ron = runA;
  setupA(); controls();
}

export const page19 = {
  title: 'Cân bằng nhiệt',
  caption: ['Hình 1.9. Nhiệt lượng kế và hai cột Q toả – Q thu', 'Rót nước nóng; "Chuyển sang" để thử trường hợp có nước đá'],
  html: html19,
  scene: scene19,
};

/* ======================================================================
 * 1.10 · ĐUN BẰNG DỤNG CỤ ĐIỆN — HIỆU SUẤT
 * ====================================================================== */
const DE110 = { V: 1.5, P: 1500, H: 0.8, t1: 25, t2: 100 };
const k110 = kettle(DE110);

const html110 = `
<p class="lead">Dụng cụ điện (ấm, bếp, bình nóng lạnh) biến điện năng thành nhiệt. Không phải toàn bộ nhiệt đó làm nóng nước: một phần
làm nóng vỏ ấm và toả ra không khí. Tỉ số giữa phần có ích và phần toàn phần là <b>hiệu suất</b>.</p>

${keybox('Nhiệt lượng do dụng cụ điện cung cấp và hiệu suất', `
<div class="fx"><b>Q<sub>tp</sub> = P·t = U·I·t</b><b>H = Q<sub>có ích</sub> / Q<sub>tp</sub></b></div>
<p>P (W), t (s), U (V), I (A); H không có đơn vị, thường ghi %. Nhiệt có ích dùng làm nóng nước (và hoá hơi nếu có): Q<sub>có ích</sub> = H·P·t.</p>`)}

<h3>Dữ kiện</h3>
<p>Ấm điện <b>${DE110.P} W</b>, hiệu suất <b>${fix(DE110.H * 100, 0)} %</b>, đun <b>${fix(DE110.V)} L</b> nước từ <b>${DE110.t1} °C</b> đến sôi (100 °C). Lấy 1 L nước ≈ 1 kg, c = 4200 J/(kg·K).</p>
<ol>
<li>Nhiệt có ích: Q = mcΔt = ${fix(DE110.V)}·4200·${DE110.t2 - DE110.t1} = ${fmt(k110.Q, 4)} J.</li>
<li>Thời gian: t = Q/(H·P) = ${fmt(k110.Q, 4)} / (${fix(DE110.H, 1)}·${DE110.P}) ≈ <b>${fmt(k110.time, 3)} s ≈ ${fix(k110.time / 60)} phút</b>.</li>
<li>Điện năng tiêu thụ: P·t ≈ ${fmt(k110.E, 3)} J, trong đó hao phí ≈ ${fmt(k110.Qloss, 3)} J.</li>
</ol>

${predict({
  q: `Ấm ${DE110.P} W, hiệu suất ${fix(DE110.H * 100, 0)} %, đun ${fix(DE110.V)} L nước từ ${DE110.t1} °C đến sôi. Cần khoảng bao lâu?`,
  options: [`≈ ${fmt(k110.Q / DE110.P, 3)} s`, `≈ ${fmt(k110.time, 3)} s`, `≈ ${fmt(k110.Q * DE110.H / DE110.P, 3)} s`, `≈ ${fmt(heatQ(DE110.V, C_WATER, DE110.t2) / DE110.P, 3)} s`],
  answer: 'b', run: 'dun',
  explain: `Chỉ ${fix(DE110.H * 100, 0)} % công suất làm nóng nước: t = Q/(HP) = ${fmt(k110.Q, 4)}/(${fix(DE110.H, 1)}·${DE110.P}) ≈ ${fmt(k110.time, 3)} s. Phương án ${fmt(k110.Q / DE110.P, 3)} s là quên hiệu suất.`,
})}

${tf({
  stem: `Với ấm điện ở trên (${DE110.P} W, H = ${fix(DE110.H * 100, 0)} %, ${fix(DE110.V)} L nước, ${DE110.t1} °C → 100 °C):`,
  items: [
    { s: `Nhiệt lượng nước thu vào là ${fmt(k110.Q, 4)} J.`, a: true, why: `Q = ${fix(DE110.V)}·4200·${DE110.t2 - DE110.t1} = ${fmt(k110.Q, 4)} J.` },
    { s: `Điện năng ấm tiêu thụ cũng là ${fmt(k110.Q, 4)} J.`, a: false, why: `Điện năng toàn phần = Q/H = ${fmt(k110.E, 3)} J, lớn hơn nhiệt có ích.` },
    { s: `Thời gian đun xấp xỉ ${fix(k110.time / 60)} phút.`, a: true, why: `t ≈ ${fmt(k110.time, 3)} s ≈ ${fix(k110.time / 60)} phút.` },
    { s: 'Đun 3 L nước trong cùng điều kiện cần gấp đôi thời gian.', a: true, why: 'Q tỉ lệ với m, còn H và P không đổi nên t tỉ lệ với m.' },
  ],
})}

${teacher(`<p>Mô hình tua nhanh khoảng 40 lần. Sơ đồ dòng năng lượng in trên giấy có bề rộng dải tỉ lệ với năng lượng: dải vào = P·t, tách thành dải có ích (vào nước)
và dải hao phí (ra không khí). Mũi tên đỏ quanh thân ấm là nhiệt thất thoát.</p>`)}
`;

function scene110(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const KX = -0.91, KZ = 0.03, R = 0.60, H = 1.34;
  const pot = glassKettle({ R, H, K: 0.078, maxL: 1.75 });
  pot.obj.position.set(KX, B0, KZ);
  // Thân kính nguyên và mặt cắt dùng chung một đế, quai, mỏ và mâm nhiệt.
  const glass = pot.body.children.find((part) => part.renderOrder === 3);
  const gw = R - 0.012;
  const cutGlass = cutLathe([
    [gw - 0.016, 0.10], [gw, 0.10], [gw, H - 0.06], [gw - 0.016, H - 0.06],
  ], P.acrylic, { opacity: 0.22, shadow: false, capHex: 0x9bbecb });
  cutGlass.renderOrder = 3;
  cutGlass.traverse((part) => { if (part.material) part.material.depthWrite = false; });
  const cutWater = liquid(pot.liq.r, { cut: true });
  pot.body.add(cutGlass, cutWater.obj);
  const pre = bubbles(26, pot.liq.r, 0.048);
  const boiling = boilBubbles(34, pot.liq.r, 0.43);
  const vapor = steam(36, 0.041);
  vapor.obj.position.copy(pot.spout);
  pot.obj.add(pre.obj, boiling.obj, vapor.obj);
  const loss = [0, 1].map((i) => {
    const puff = puffs(16, { color: '#e9956e', size: 0.18, rise: 0.31 });
    puff.obj.position.set(i ? -R + 0.10 : R - 0.09, i ? 0.49 : 0.72, i ? -0.22 : 0.33);
    pot.obj.add(puff.obj);
    return puff;
  });
  const heatArrow = arrow(NM.heat, { r: 0.017, head: 0.09 });
  heatArrow.visible = false;
  ctx.add(pot.obj, { pop: false });
  ctx.add(heatArrow, { pop: false });

  // Oát kế kiểu ổ cắm nối tiếp. Hốc tiếp điểm hướng về phích, lối dây nằm sau ấm.
  const MX = 1.46, MZ = -0.48;
  const wm = meterBox({ title: 'OÁT KẾ', unit: 'W', w: 1.12, h: 0.38, d: 0.56 });
  wm.obj.position.set(MX, B0, MZ);
  const sw = meterBox({ title: 'ĐỒNG HỒ', unit: 's', w: 1.12, h: 0.38, d: 0.56 });
  sw.obj.position.set(MX, B0, 0.86);
  const outlet = new THREE.Group(), OX = 0.72;
  outlet.position.set(OX, B0, MZ);
  outlet.add(rbox(0.42, 0.19, 0.39, 0.035, 0xd6ceba));
  const face = rbox(0.039, 0.16, 0.31, 0.016, 0xe6dfcf);
  face.position.set(-0.215, 0.017, 0);
  outlet.add(face);
  for (const z of [-0.057, 0.057]) {
    const slot = rbox(0.008, 0.055, 0.028, 0.008, P.bakelite, { edge: false });
    slot.position.set(-0.236, 0.071, z);
    outlet.add(slot);
  }
  for (const z of [-0.125, 0.125]) {
    const screw = disc(0.016, 0.011, P.steel, { seg: 12 });
    screw.rotation.z = Math.PI / 2;
    screw.position.set(-0.236, 0.099, z);
    outlet.add(screw);
  }
  const plug = new THREE.Group();
  plug.add(rbox(0.20, 0.125, 0.23, 0.035, P.bakelite));
  for (const z of [-0.057, 0.057]) {
    const pin = rbox(0.068, 0.024, 0.025, 0.008, P.brass, { edge: false });
    pin.position.set(0.125, 0.084, z);
    plug.add(pin);
  }
  for (const i of [0, 1, 2, 3]) {
    const rib = disc(0.027 - i * 0.002, 0.022, P.bakelite, { seg: 14 });
    rib.rotation.z = Math.PI / 2;
    rib.position.set(-0.097 - i * 0.024, 0.057, 0);
    plug.add(rib);
  }
  const cableY = B0 + 0.017, join = V3(-0.12, cableY, MZ);
  const cable = routeWire([
    V3(KX, B0 + 0.061, KZ - R - 0.059), V3(KX, cableY, -0.91),
    V3(join.x, cableY, -0.91), join,
  ], P.wireBlack, { r: 0.019 });
  const tail = solid(new THREE.CylinderGeometry(0.019, 0.019, 1, 15), P.wireBlack, { crease: 0, edge: false });
  const yAxis = V3(0, 1, 0);
  function seat(k) {
    plug.position.set(OX - 0.34 - 0.11 * (1 - k), B0, MZ);
    const end = V3(plug.position.x - 0.174, B0 + 0.057, MZ);
    tail.position.copy(join).lerp(end, 0.5);
    tail.quaternion.setFromUnitVectors(yAxis, end.clone().sub(join).normalize());
    tail.scale.y = join.distanceTo(end);
  }
  seat(0);
  ctx.add(outlet, { pop: false }); ctx.add(plug, { pop: false });
  ctx.add(cable, { pop: false }); ctx.add(tail, { pop: false });
  ctx.add(wm.obj); ctx.add(sw.obj);

  // bản HTML (điện thoại): sơ đồ dòng năng lượng vẽ bằng SVG
  let figK = null;
  const sankSVG = () => {
    if (!figK) return '';
    const { E, HieuSuat, Emax } = figK, W = 330, Hh = 170, total = Math.max(0.5, (E / Emax) * 120), use = total * HieuSuat, lost = total - use;
    const y = 90 - total / 2, x0 = 132, x1 = 194, x2 = 210;
    const band = (c, a, b, dest, wd) => (wd <= 0 ? '' : `<path d="M${x0} ${a}C${x0 + 30} ${a} ${x1 - 24} ${dest - wd / 2} ${x1} ${dest - wd / 2}L${x1 + 8} ${dest}L${x1} ${dest + wd / 2}C${x1 - 24} ${dest + wd / 2} ${x0 + 30} ${b} ${x0} ${b}Z" fill="${c}"/>`);
    return `<svg viewBox="0 0 ${W} ${Hh}"><rect x="96" y="${y}" width="${x0 - 96}" height="${total}" fill="#d5a03c"/>
      ${band('#bb513c', y, y + use, 50, use)}${band('#8b7666', y + use, y + total, 128, lost)}
      <text x="4" y="78" class="mk" fill="#755117">Điện năng</text><text x="4" y="94" class="mk" fill="#755117">100 %</text><text x="4" y="110" class="tk">${fmt(E / 1000, 3)} kJ</text>
      <text x="${x2}" y="46" class="mk" fill="#a93e2f">Có ích · ${fix(HieuSuat * 100, 0)} %</text><text x="${x2}" y="62" class="tk">${fmt((E * HieuSuat) / 1000, 3)} kJ</text>
      <text x="${x2}" y="124" class="mk" fill="#6f5c4e">Hao phí · ${fix((1 - HieuSuat) * 100, 0)} %</text><text x="${x2}" y="140" class="tk">${fmt((E * (1 - HieuSuat)) / 1000, 3)} kJ</text></svg>`;
  };
  const sank = paperCard(2.65, 0.87, { px: 1400, fig: { title: 'Dòng năng lượng', paint: (b) => { b.innerHTML = sankSVG(); } } });
  sank.obj.position.set(-1.0, 0.003, 2.42); ctx.add(sank.obj, { pop: false });
  const table = paperTable({ w: 1.95, d: 0.84, title: 'Dữ kiện của ấm' });
  table.obj.position.set(1.43, 0.003, 2.42); ctx.add(table.obj, { pop: false });
  function drawSankey(E, HieuSuat, Emax) {
    figK = { E, HieuSuat, Emax };
    const entry = fmt(E / 1000, 3), useful = fmt(E * HieuSuat / 1000, 3), waste = fmt(E * (1 - HieuSuat) / 1000, 3);
    sank.draw((g, w, h) => {
      g.save();
      g.scale(w / 1400, h / 460);
      g.fillStyle = '#2a2d33'; g.textBaseline = 'middle';
      g.font = '800 45px "Be Vietnam Pro", sans-serif'; g.fillText('Dòng năng lượng', 38, 51);
      g.strokeStyle = '#d6cfbe'; g.lineWidth = 2; g.beginPath(); g.moveTo(38, 87); g.lineTo(1362, 87); g.stroke();
      const total = (E / Emax) * 185;
      const use = total * HieuSuat, lost = total - use;
      const y = 248 - total / 2;
      const band = (color, a, b, dest, width) => {
        if (width <= 0) return;
        g.fillStyle = color;
        g.beginPath(); g.moveTo(652, a);
        g.bezierCurveTo(750, a, 818, dest - width / 2, 923, dest - width / 2);
        g.lineTo(949, dest); g.lineTo(923, dest + width / 2);
        g.bezierCurveTo(818, dest + width / 2, 750, b, 652, b);
        g.closePath(); g.fill();
      };
      g.fillStyle = '#d5a03c'; g.fillRect(385, y, 268, total);
      band('#bb513c', y, y + use, 192, use);
      band('#8b7666', y + use, y + total, 349, lost);
      const label = (x, yy, title, value, color) => {
        g.fillStyle = color; g.font = '800 36px "Be Vietnam Pro", sans-serif'; g.fillText(title, x, yy);
        g.fillStyle = '#2a2d33'; g.font = '700 35px "JetBrains Mono", monospace'; g.fillText(value, x, yy + 49);
      };
      label(38, 218, 'Điện năng · 100 %', `${entry} kJ`, '#755117');
      label(970, 164, `Có ích · ${fix(HieuSuat * 100, 0)} %`, `${useful} kJ`, '#a93e2f');
      label(970, 321, `Hao phí · ${fix((1 - HieuSuat) * 100, 0)} %`, `${waste} kJ`, '#6f5c4e');
      g.restore();
    }, `${entry}|${useful}|${waste}|${HieuSuat}`);
  }

  const cfg = { ...DE110 };
  const focus = V3(KX + 0.12, 0.79, KZ);
  let time = 0, busy = false, running = false, afterBoil = 0, cut = false, sliders = [];   // thân kính trong suốt: không cần mặt cắt
  let metrics = kettle(cfg), T = cfg.t1, kettleSound;
  function render() {
    T = kettleTempAt(cfg, time);
    const color = waterColor(T);
    pot.setL(cfg.V); pot.setColor(color);
    const floor = pot.floorY - pot.bh;
    cutWater.set(floor, pot.topY() - pot.floorY);
    cutWater.color(color);
    cutWater.obj.visible = cut; pot.liq.obj.visible = !cut;
    cutGlass.visible = cut; glass.visible = !cut;
    wm.show(fix(cfg.P, 0)); sw.show(fix(time, 0)); pot.show(`${fix(T)} °C`);
    pot.heat(running ? 0.55 + 0.45 * cfg.P / 2200 : 0);
    drawSankey(cfg.P * time, cfg.H, 2200 * 600);
  }
  function reset() {
    kettleSound?.stop(); kettleSound = null;
    time = 0; afterBoil = 0; metrics = kettle(cfg);
    seat(0); render();
    table.draw([
      ['Thể tích nước', `${fix(cfg.V)} L`],
      ['Nhiệt độ ban đầu', `${fix(cfg.t1, 0)} °C`],
      ['Hiệu suất', `${fix(cfg.H * 100, 0)} %`],
      ['Thời gian dự kiến', `${fmt(metrics.time, 3)} s`],
    ]);
    ctx.status(`<div class="st-op">${fix(cfg.V)} L nước ${fix(cfg.t1, 0)} °C → 100 °C · ${fix(cfg.P, 0)} W · H = ${fix(cfg.H * 100, 0)} %</div>
      Q có ích = ${fix(cfg.V)}·4200·${fix(100 - cfg.t1, 0)} = ${fmt(metrics.Q, 4)} J → t = Q/(HP) ≈ <b>${fmt(metrics.time, 3)} s</b> (${fix(metrics.time / 60)} phút).`);
  }

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    pot.update(dt);
    afterBoil = Math.max(0, afterBoil - dt);
    const nearBoil = running && T > 75 ? Math.min(1, (T - 75) / 24) : 0;
    const boilRate = afterBoil ? Math.min(1, afterBoil / 1.1) : running && T > 94 ? (T - 94) / 6 : 0;
    const intensity = running ? Math.max(0.42 * nearBoil, boilRate) : 0;
    if (intensity > 0) {
      if (!kettleSound) kettleSound = loop(ctx, 'boil', { vol: 0.4, rate: intensity });
      else kettleSound.rate(intensity);
    } else if (kettleSound) {
      kettleSound.stop(); kettleSound = null;
    }
    pre.obj.visible = nearBoil > 0;
    boiling.obj.visible = vapor.obj.visible = boilRate > 0 || nearBoil > 0;
    pre.update(dt, 0.42 * nearBoil * (1 - boilRate), pot.floorY, pot.topY());
    boiling.update(dt, boilRate, pot.floorY, pot.topY());
    vapor.update(dt, boilRate + nearBoil * 0.15 * (1 - boilRate), 0, 0.16);
    const qLoss = running ? 1 - cfg.H : 0;
    loss.forEach((puff, i) => puff.update(dt, qLoss * 1.7, i ? -0.11 : 0.14));
    heatArrow.visible = qLoss > 0;
    if (heatArrow.visible) heatArrow.aim(V3(KX + R + 0.04, 0.55, KZ + 0.24), V3(0.88, 0.47, 0.13), 0.16 + 0.68 * qLoss);
  });

  async function boil() {
    if (busy) return;
    busy = true;
    sliders.forEach((sl) => sl.disable(true));
    reset();
    shot(ctx, V3(0.30, 0.35, MZ), { zoom: 0.54, hold: 0 });
    await ctx.tween(620, seat);
    if (!ctx.alive) return;
    fx.clunk({ vol: 0.4, ring: 0.2 });
    shot(ctx, focus, { zoom: 0.55, hold: 0 });
    ctx.status('<div class="st-op">Ấm đang đun · thời gian mô phỏng ×40</div>Mâm nhiệt đỏ lên. Điện năng chia thành phần làm nóng nước và phần toả ra quanh thân ấm.');
    running = true;
    render();
    await ctx.tween(metrics.time * 1000 / 40, (k) => {
      time = k * metrics.time;
      render();
    }, (k) => k);
    if (!ctx.alive) return;
    kettleSound?.stop(); kettleSound = null;
    time = metrics.time; running = false; afterBoil = 2.7;
    render();
    fx.relay({ vol: 0.55 });
    shot(ctx, focus, { zoom: 0.55, hold: 1500 });
    busy = false;
    sliders.forEach((sl) => sl.disable(false));
    ctx.info('Nước sôi — ấm tự ngắt', `t = Q/(H·P) = ${fmt(metrics.Q, 4)} / (${fix(cfg.H, 2)}·${fix(cfg.P, 0)}) ≈ <b>${fmt(time, 3)} s</b> (${fix(time / 60)} phút).<br>
      Điện năng ${fmt(metrics.E, 3)} J; có ích ${fmt(metrics.Q, 4)} J; hao phí ${fmt(metrics.Qloss, 3)} J.`);
  }

  const mk = (key, label, min, max, step, unit, scale = 1, digits = 0) => rangeCtl({
    label, min, max, step, unit, value: DE110[key] * scale, show: (v) => fix(v, digits),
    onInput: (v) => { if (!busy) { cfg[key] = v / scale; reset(); } },
  });
  sliders = [
    mk('P', 'P', 1000, 2200, 100, 'W'), mk('H', 'H', 50, 100, 1, '%', 100),
    mk('V', 'V', 0.5, 1.7, 0.1, 'L', 1, 1), mk('t1', 't₁', 10, 40, 1, '°C'),
  ];
  ctx.runs.dun = boil;
  ctx.controls([
    { label: ic('flame', 'Đun đến sôi (×40)'), primary: true, onClick: boil },
    { label: ic('pullOut', 'Đúng dữ kiện đề'), onClick: () => {
      if (busy) return;
      Object.assign(cfg, DE110);
      [cfg.P, cfg.H * 100, cfg.V, cfg.t1].forEach((v, i) => sliders[i].set(v));
      sfx.click(); reset();
    } },
    ...sliders,
  ]);
  reset();
}

export const page110 = {
  title: 'Đun bằng dụng cụ điện – hiệu suất',
  caption: ['Hình 1.10. Ấm điện siêu tốc (mặt cắt) và dòng năng lượng', 'Bấm đun; đổi P, H, V, t₁ bằng thanh trượt'],
  html: html110,
  scene: scene110,
};

/* ======================================================================
 * 1.11 · ÔN TẬP CHƯƠNG 1
 * ====================================================================== */
const DE111 = { mIce: 0.2, tIce: 0, mW: 0.3, tW: 20 };
const r111 = mixIce(DE111);
const wrong111 = (r111.QwMax - r111.Qneed) / ((DE111.mW + DE111.mIce) * C_WATER);   // lời giải sai (cho đá tan hết)
// số liệu các trạm kiểm chứng của trang ôn tập (cùng số với câu trả lời ngắn)
const S2 = { m1: 0.15, t1: 90, m2: 0.35, t2: 10 };
const S3 = { m: 0.2, P: 500 };
const S4 = { V: 2, P: 2000, H: 0.84, t1: 20 };
const r2 = mixT(S2.m1, S2.t1, S2.m2, S2.t2), Q3 = latentQ(S3.m, LAMBDA_ICE), k4 = kettle(S4);
const SA = [
  { q: 'Trộn 150 g nước ở 90 °C với 350 g nước ở 10 °C trong bình cách nhiệt (bỏ qua bình). Nhiệt độ cân bằng là bao nhiêu °C?', a: mixT(0.15, 90, 0.35, 10), unit: '°C', why: `t = (0,15·90 + 0,35·10)/0,5 = ${fmt(mixT(0.15, 90, 0.35, 10), 2)} °C.` },
  { q: 'Nhiệt lượng cần để làm tan hoàn toàn 0,2 kg nước đá ở 0 °C là bao nhiêu kJ? (λ = 3,34·10⁵ J/kg)', a: latentQ(0.2, LAMBDA_ICE) / 1000, unit: 'kJ', why: `Q = λm = 3,34·10⁵·0,2 = ${fmt(latentQ(0.2, LAMBDA_ICE), 3)} J = ${fix(latentQ(0.2, LAMBDA_ICE) / 1000)} kJ.` },
  { q: 'Ấm điện 2000 W, hiệu suất 84 %, đun 2 L nước từ 20 °C đến sôi. Thời gian đun là bao nhiêu giây? (c = 4200 J/(kg·K))', a: kettle({ V: 2, P: 2000, H: 0.84, t1: 20 }).time, unit: 's', why: `Q = 2·4200·80 = ${fmt(heatQ(2, C_WATER, 80), 3)} J; t = Q/(HP) = ${fmt(heatQ(2, C_WATER, 80), 3)}/(0,84·2000) = ${fmt(kettle({ V: 2, P: 2000, H: 0.84, t1: 20 }).time, 3)} s.` },
];

const html111 = `
<p class="lead">Tổng kết chương: cấu tạo chất, nội năng và định luật I, nhiệt độ, nhiệt lượng và chuyển thể. Làm các câu theo đúng ba phần của đề thi.</p>

${keybox('Công thức của chương', `
<ul>
<li>T = t + 273; ΔT = Δt</li>
<li>ΔU = A + Q (nhận dương, cho âm)</li>
<li>Q = mcΔT · Q = λm · Q = Lm</li>
<li>Q<sub>toả</sub> = Q<sub>thu</sub> (hệ cô lập) — có nước đá thì kiểm tra trước đá tan hết hay không</li>
<li>Q<sub>tp</sub> = Pt = UIt; H = Q<sub>có ích</sub>/Q<sub>tp</sub></li>
</ul>`)}

<h3>Phần I. Trắc nghiệm nhiều lựa chọn</h3>
${mcq([
  { q: 'Nội năng của một vật là', options: ['tổng động năng và thế năng của vật', 'tổng động năng chuyển động nhiệt và thế năng tương tác của các phân tử cấu tạo nên vật', 'nhiệt lượng vật nhận được', 'động năng của vật khi chuyển động'], answer: 'b', explain: 'Định nghĩa nội năng: tổng động năng chuyển động nhiệt và thế năng tương tác của các phân tử.' },
  { q: 'Nhiệt lượng cần để đun 0,5 kg nước từ 20 °C lên 100 °C (c = 4200 J/(kg·K)) là', options: ['42 000 J', '168 000 J', '210 000 J', '168 J'], answer: 'b', explain: `Q = 0,5·4200·80 = ${fmt(heatQ(0.5, C_WATER, 80), 3)} J.` },
  { q: 'Sự chuyển từ thể khí sang thể rắn (ví dụ sương muối) gọi là', options: ['ngưng tụ', 'thăng hoa', 'ngưng kết', 'đông đặc'], answer: 'c', explain: 'Khí → rắn: ngưng kết. Khí → lỏng: ngưng tụ. Rắn → khí: thăng hoa.' },
  { q: 'Một lượng khí nhận công 100 J và toả ra 40 J nhiệt lượng. Độ biến thiên nội năng của khí là', options: ['+140 J', '−60 J', '+60 J', '−140 J'], answer: 'c', explain: `ΔU = A + Q = 100 + (−40) = ${firstLaw(100, -40)} J.` },
  { q: 'Nhiệt độ 300 K ứng với', options: ['27 °C', '573 °C', '−27 °C', '300 °C'], answer: 'a', explain: `t = T − 273 = ${toC(300)} °C.` },
  { q: 'Phát biểu nào về sự bay hơi là đúng?', options: ['Chỉ xảy ra ở nhiệt độ sôi', 'Xảy ra cả trong lòng chất lỏng', 'Xảy ra ở mọi nhiệt độ, chỉ ở mặt thoáng', 'Làm chất lỏng nóng lên'], answer: 'c', explain: 'Bay hơi xảy ra ở mọi nhiệt độ, chỉ ở mặt thoáng, và làm chất lỏng lạnh đi.' },
])}

<h3>Phần II. Đúng/Sai</h3>
<p>Thả <b>${fix(DE111.mIce * 1000, 0)} g nước đá ở 0 °C</b> vào <b>${fix(DE111.mW * 1000, 0)} g nước ở ${DE111.tW} °C</b> trong bình cách nhiệt (mô hình bên phải), bỏ qua nhiệt lượng bình thu.
Cho c = 4200 J/(kg·K), λ = 3,34·10⁵ J/kg.</p>
${tf({
  stem: 'Xét các phát biểu sau:',
  items: [
    { s: `Nước hạ nhiệt độ về 0 °C toả ra tối đa ${fmt(r111.QwMax, 3)} J.`, a: true, why: `${fix(DE111.mW, 1)}·4200·${DE111.tW} = ${fmt(r111.QwMax, 3)} J.` },
    { s: `Nhiệt lượng cần để làm tan hết lượng đá là ${fmt(r111.Qneed, 3)} J.`, a: true, why: `λm = 3,34·10⁵·${fix(DE111.mIce, 1)} = ${fmt(r111.Qneed, 3)} J.` },
    { s: `Giải phương trình cân bằng nhiệt như khi đá tan hết, được t ≈ ${fmt(wrong111, 3)} °C; đó là nhiệt độ cân bằng của hệ.`, a: false, why: `${fmt(r111.QwMax, 3)} J < ${fmt(r111.Qneed, 3)} J nên đá không tan hết; hệ dừng ở 0 °C. Nhiệt độ âm là dấu hiệu đã đặt ẩn sai.` },
    { s: `Khi cân bằng, trong bình còn khoảng ${fmt(r111.iceLeft * 1000, 3)} g nước đá.`, a: true, why: `Đá tan được ${fmt(r111.QwMax, 3)}/3,34·10⁵ = ${fmt(r111.melted * 1000, 3)} g; còn ${fmt(DE111.mIce * 1000, 3)} − ${fmt(r111.melted * 1000, 3)} ≈ ${fmt(r111.iceLeft * 1000, 3)} g.` },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns(SA)}

${teacher(`<p>Mô hình có bốn trạm, mỗi câu một trạm có hoạt cảnh riêng: <b>Phần II</b> so sánh hai cột nhiệt lượng rồi thả đá — đá tan dần đến 0 °C thì dừng,
còn khoảng ${fmt(r111.iceLeft * 1000, 3)} g; <b>III.1</b> rót nước nóng vào nước lạnh, nhiệt kế dừng ở ${fmt(r2, 3)} °C; <b>III.2</b> bếp làm tan đá, joule kế dừng ở
${fmt(Q3 / 1000, 3)} kJ trong khi nhiệt kế đứng yên 0 °C (công suất bếp ${S3.P} W chỉ để chạy hoạt cảnh); <b>III.3</b> ấm điện, đồng hồ dừng ở ${fmt(k4.time, 3)} s.
Nút "Lời giải sai" cho thấy vì sao không được đặt ẩn ngay ở Phần II.</p>`)}
`;

function scene111(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  wireShort(ctx.page);

  const names = {
    A: 'Phần II · đá không tan hết',
    B: 'III.1 · trộn nước nóng với nước lạnh',
    C: 'III.2 · làm tan hết 0,2 kg nước đá',
    D: 'III.3 · ấm điện 2000 W',
  };
  const scale = { A: 1.06, B: 1.09, C: 1.24, D: 1.19 };
  const groups = {}, sheets = {};
  function size(key, k) {
    const s = Math.max(0.001, scale[key] * k);
    groups[key].scale.setScalar(s);
    groups[key].position.y = B0 * (1 - s);
  }
  for (const key of Object.keys(names)) {
    const group = new THREE.Group();
    groups[key] = group; size(key, 1); group.visible = key === 'A';
    const sheet = paperTable({ w: 2.65, d: 0.84, title: names[key] });
    sheet.obj.position.set(-0.66, 0.003, 2.42);
    sheet.obj.visible = group.visible; sheets[key] = sheet;
  }

  const put = (key) => (obj) => groups[key].add(obj);
  const kg = (m) => `${fmt(m * 1000, 3)} g`;
  const deg = (t) => `${fix(t)} °C`;

  /* ---------- Phần II: so sánh năng lượng trước khi thả đá ---------- */
  const A = mixRig(put('A'), B0, { CX: -0.72, CZ: 0.14, source: false });
  const icesA = iceSet(put('A'), A, 4, 0.29, 0.35);
  const barsA = qColumns({
    items: [{ name: 'Toả tối đa', color: NM.hot }, { name: 'Tan hết cần', color: NM.cold }],
    max: 70, unit: 'kJ', title: 'NHIỆT LƯỢNG', H: 0.79, colW: 0.37, gap: 0.27,
  });
  barsA.obj.position.set(1.50, B0, 1.19); groups.A.add(barsA.obj);
  function showA(a, b) {
    barsA.set(0, a / 1000); barsA.set(1, b / 1000);
    barsA.draw({ text: [fmt(a / 1000, 3), fmt(b / 1000, 3)] });
  }
  function sheetA(done) {
    sheets.A.draw([
      ['Nước ban đầu', `${kg(DE111.mW)} · ${deg(DE111.tW)}`],
      ['Đá ban đầu', `${kg(DE111.mIce)} · ${deg(DE111.tIce)}`],
      ['Đá còn lại', done ? kg(r111.iceLeft) : 'Chờ kiểm chứng', '#2f5a9a'],
    ]);
  }
  function resetA() {
    icesA.forEach((c) => { c.visible = true; c.scale.setScalar(1); c.position.copy(c.userData.home); });
    A.setMl(DE111.mW * 1000); A.setColor(DE111.tW); A.tm.show(deg(DE111.tW));
    showA(0, 0); sheetA(false);
  }

  /* ---------- III.1: cốc rót, bình nhận và đầu dò ---------- */
  const B = mixRig(put('B'), B0, { CX: 0.47, CZ: 0.11, tray: false });
  function sheetB(done) {
    sheets.B.draw([
      ['Nước nóng', `${kg(S2.m1)} · ${deg(S2.t1)}`, '#b2413a'],
      ['Nước lạnh', `${kg(S2.m2)} · ${deg(S2.t2)}`, '#3f5f8a'],
      ['Nhiệt độ cân bằng', done ? deg(r2) : 'Chờ kiểm chứng'],
    ]);
  }
  function resetB() {
    B.pg.rotation.z = 0; B.pg.position.copy(B.rest);
    B.plate.set(0.45);
    B.setMl(S2.m2 * 1000); B.setColor(S2.t2);
    B.pour.setMl(S2.m1 * 1000); B.pour.setColor(waterColor(S2.t1));
    B.tm.show(deg(S2.t2)); sheetB(false);
  }

  /* ---------- III.2: bếp, cốc đá, đầu dò và joule kế ---------- */
  const CX = -0.84, CZ = 0.04;
  const hp = hotplate({ w: 1.03, d: 0.99, title: `BẾP ${fix(S3.P, 0)} W`, glowK: 0.3 });
  hp.obj.position.set(CX, B0, CZ);
  const cup = glassBeaker({ R: 0.41, H: 0.74, mlStep: 50, maxMl: 300 });
  cup.obj.position.set(CX, B0 + hp.topY, CZ);
  const tc = probeThermo({ L: 0.82 });
  tc.obj.position.set(CX - 0.03, cup.obj.position.y + cup.yIn + 0.023, CZ - 0.23);
  const clamp = new THREE.Group();
  clamp.position.set(CX - 0.69, B0, CZ - 0.24);
  const clampY = tc.obj.position.y - B0 + 0.73;
  clamp.add(rbox(0.3, 0.065, 0.42, 0.028, 0xa6afb4), disc(0.022, 1.22, P.steel, { y0: 0.065, seg: 16 }));
  const jaw = rbox(0.10, 0.08, 0.075, 0.02, P.brass);
  jaw.position.set(0.66, clampY - 0.04, 0);
  clamp.add(jaw, routeWire([V3(0, clampY, 0), V3(0.66, clampY, 0)], P.steel, { r: 0.017 }));
  const jm = meterBox({ title: 'JOULE KẾ', unit: 'kJ', w: 1.23, h: 0.40, d: 0.57 });
  jm.obj.position.set(1.10, B0, 0.19);
  const lane = B0 + 0.017, edgeX = CX + 0.52, meterEdge = jm.obj.position.x - jm.w / 2;
  const link = routeWire([
    V3(edgeX, B0 + 0.065, CZ - 0.11), V3(edgeX + 0.12, lane, CZ - 0.11),
    V3(edgeX + 0.12, lane, 0.19), V3(meterEdge - 0.08, lane, 0.19), V3(meterEdge, B0 + 0.07, 0.19),
  ], P.wireBlack);
  groups.C.add(hp.obj, cup.obj, tc.obj, clamp, jm.obj, link);
  const side = 0.195;
  const icesC = Array.from({ length: 8 }, (_, i) => {
    const c = iceCube(side);
    c.userData.at = [((i % 2) - 0.5) * 0.215, (Math.floor(i / 2) % 2 - 0.5) * 0.215 + 0.055, i < 4 ? 0 : 1];
    c.rotation.y = i % 2 ? 0.08 : -0.05;
    cup.obj.add(c);
    return c;
  });
  function placeIceC(left) {
    const k = Math.cbrt(Math.max(left / S3.m, 0)), a = side * k;
    cup.setMl((S3.m - left) * 1000);
    icesC.forEach((c) => {
      const [x, z, layer] = c.userData.at;
      c.visible = k > 0.05; c.scale.setScalar(Math.max(k, 0.001));
      c.position.set(x, Math.max(cup.yIn + a / 2 + layer * a, cup.topY() - a * 0.34 + layer * a * 0.88), z);
    });
  }
  function sheetC(done) {
    sheets.C.draw([
      ['Nước đá', `${kg(S3.m)} · ${deg(0)}`],
      ['Công suất bếp', `${fix(S3.P, 0)} W`],
      ['Nhiệt lượng nóng chảy', done ? `${fmt(Q3 / 1000, 3)} kJ` : 'Chờ kiểm chứng'],
    ]);
  }
  function resetC() {
    placeIceC(S3.m); cup.setColor(waterColor(0)); hp.set(0);
    tc.show(deg(0)); jm.show(fix(0)); sheetC(false);
  }

  /* ---------- III.3: theo dõi nhiệt độ ấm và đồng hồ ---------- */
  const DX = -0.83, DZ = 0.02;
  const pot = glassKettle({ R: 0.56, H: 1.16, K: 0.070, maxL: 2.1 });
  pot.obj.position.set(DX, B0, DZ);
  const bd = boilBubbles(32, pot.liq.r, 0.41);
  const sd = steam(30, 0.045);
  sd.obj.position.copy(pot.spout);
  pot.obj.add(bd.obj, sd.obj);
  const wm = meterBox({ title: 'OÁT KẾ', unit: 'W', w: 1.03, h: 0.36, d: 0.5 });
  const sw = meterBox({ title: 'ĐỒNG HỒ', unit: 's', w: 1.03, h: 0.36, d: 0.5 });
  wm.obj.position.set(1.12, B0, -0.37);
  sw.obj.position.set(1.12, B0, 0.45);
  const meterLeft = wm.obj.position.x - wm.w / 2;
  const lead = routeWire([
    V3(DX, B0 + 0.063, DZ - pot.R - 0.064), V3(DX, lane, -0.83),
    V3(meterLeft - 0.16, lane, -0.83), V3(meterLeft - 0.16, lane, -0.37),
    V3(meterLeft - 0.07, lane, -0.37), V3(meterLeft, B0 + 0.072, -0.37),
  ], P.wireBlack, { r: 0.018 });
  groups.D.add(pot.obj, wm.obj, sw.obj, lead);
  let td = S4.t1, steamD = 0, heatD = false;
  function sheetD(done) {
    sheets.D.draw([
      ['Nước ban đầu', `${fix(S4.V, 0)} L · ${deg(S4.t1)}`],
      ['Hiệu suất', `${fix(S4.H * 100, 0)} %`],
      ['Thời gian đến khi sôi', done ? `${fmt(k4.time, 3)} s` : 'Chờ kiểm chứng'],
    ]);
  }
  function resetD() {
    td = S4.t1; steamD = 0; heatD = false;
    pot.setL(S4.V); pot.setColor(waterColor(td)); pot.heat(0); pot.show(deg(td));
    wm.show(fix(S4.P, 0)); sw.show(fix(0, 0)); sheetD(false);
  }

  for (const key of Object.keys(names)) {
    ctx.add(groups[key], { pop: false }); ctx.add(sheets[key].obj, { pop: false });
  }
  let active = 'A', busy = false, switching = false;
  const focus = {
    A: V3(A.CX + 0.16, 0.81, A.CZ),
    B: V3(B.CX - 0.32, 0.81, B.CZ),
    C: V3(CX + 0.24, 0.63, CZ),
    D: V3(DX + 0.18, 0.74, DZ),
  };
  function zoomAt(p, hold = 0) { shot(ctx, p, { zoom: 0.53, hold }); }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (active === 'B') B.plate.update(dt);
    if (active === 'C') hp.update(dt);
    if (active !== 'D') return;
    pot.update(dt);
    steamD = Math.max(0, steamD - dt);
    const rate = heatD ? Math.max(0, (td - 86) / 14) : Math.min(1, steamD);
    bd.update(dt, rate, pot.floorY, pot.topY());
    sd.update(dt, rate, 0, 0.14);
  });

  async function runA() {
    resetA();
    zoomAt(V3(1.50, 0.49, 1.14));
    await ctx.tween(1200, (k) => showA(r111.QwMax * k, r111.Qneed * k));
    if (!ctx.alive) return;
    sfxK.beep();
    ctx.status(`<div class="st-op">Phần II · ${fmt(r111.QwMax, 3)} J &lt; ${fmt(r111.Qneed, 3)} J → đá không tan hết</div>Nước về 0 °C chỉ toả được ${fmt(r111.QwMax, 3)} J, chưa đủ ${fmt(r111.Qneed, 3)} J để làm tan hết đá.`);
    await ctx.sleep(1000);
    if (!ctx.alive) return;
    zoomAt(focus.A);
    await A.dropIce(ctx, icesA);
    if (!ctx.alive) return;
    await ctx.tween(4500, (k) => {
      const q = r111.QwMax * k, melted = q / LAMBDA_ICE;
      const tw = DE111.tW - q / (DE111.mW * C_WATER);
      const s = Math.cbrt((DE111.mIce - melted) / DE111.mIce);
      A.setMl((DE111.mW + melted) * 1000); A.setColor(tw);
      icesA.forEach((c) => {
        c.scale.setScalar(s);
        c.position.y = B0 + A.cal.topY() - c.userData.side * s * 0.34;
      });
      A.tm.show(deg(tw));
    }, (k) => k);
    if (!ctx.alive) return;
    sheetA(true);
    ctx.info('Kiểm chứng Phần II', `Nhiệt kế dừng ở <b>0,0 °C</b>, trong bình còn <b>${kg(r111.iceLeft)}</b> nước đá.<br>Ý a), b), d) đúng; ý c) sai.`);
  }
  async function runB() {
    resetB();
    zoomAt(focus.B);
    ctx.status('<div class="st-op">III.1 · Rót nước nóng vào bình cách nhiệt</div>Theo dõi màu nước, mực nước và nhiệt độ trong bình nhận.');
    B.plate.set(0);
    await B.pourIn(ctx, S2.t1, (k) => {
      const m = S2.m1 * k, t = mixT(m, S2.t1, S2.m2, S2.t2);
      B.setMl((S2.m2 + m) * 1000); B.setColor(t);
      B.pour.setMl((S2.m1 - m) * 1000);
      B.tm.show(deg(t));
    });
    if (!ctx.alive) return;
    sheetB(true);
    ctx.info('Kiểm chứng III.1', `t = (0,15·90 + 0,35·10)/0,5 = <b>${fmt(r2, 3)} °C</b> — đúng số trên nhiệt kế.`);
  }
  async function runC() {
    resetC();
    zoomAt(focus.C);
    ctx.status('<div class="st-op">III.2 · Bếp truyền nhiệt cho nước đá</div>Đọc nhiệt lượng tích luỹ trên joule kế và theo dõi nhiệt kế trong lúc đá tan.');
    hp.set(1); fx.toggle(true, { vol: 0.48 });
    const T = heatTime(Q3, S3.P);
    await ctx.tween(5000, (k) => {
      const q = Q3 * k;
      placeIceC(S3.m - q / LAMBDA_ICE);
      jm.show(fmt(q / 1000, 3));
    }, (k) => k);
    if (!ctx.alive) return;
    hp.set(0); fx.toggle(false, { vol: 0.48 }); sheetC(true);
    ctx.info('Kiểm chứng III.2', `Joule kế: <b>${fmt(Q3 / 1000, 3)} kJ</b> khi viên đá cuối cùng tan (bếp ${fix(S3.P, 0)} W chạy ${fmt(T, 4)} s). Trong suốt quá trình nhiệt kế chỉ 0,0 °C.`);
  }
  async function runD() {
    resetD();
    zoomAt(focus.D);
    ctx.status('<div class="st-op">III.3 · Đun nước đến sôi</div>Đọc thời gian trên đồng hồ khi ấm tự ngắt.');
    heatD = true; pot.heat(1); fx.toggle(true, { vol: 0.48 });
    await ctx.tween(5000, (k) => {
      const s = k4.time * k;
      td = kettleTempAt({ ...S4, t2: 100 }, s);
      pot.show(deg(td)); pot.setColor(waterColor(td)); sw.show(fix(s, 0));
    }, (k) => k);
    if (!ctx.alive) return;
    heatD = false; steamD = 2.7; pot.heat(0); sheetD(true);
    fx.relay({ vol: 0.55 });
    ctx.info('Kiểm chứng III.3', `Q = 2·4200·80 = ${fmt(k4.Q, 3)} J; t = Q/(HP) = ${fmt(k4.Q, 3)}/(0,84·2000) = <b>${fmt(k4.time, 3)} s</b> — đồng hồ dừng đúng lúc nước sôi.`);
  }

  function wrong() {
    if (busy || switching) return;
    sfx.click();
    ctx.info('Lời giải sai (Phần II)', `Đặt ẩn ngay: ${fix(DE111.mW, 1)}·4200·(${fix(DE111.tW, 0)} − t) = ${fmt(r111.Qneed, 3)} + ${fix(DE111.mIce, 1)}·4200·t → t ≈ <b>${fmt(wrong111, 3)} °C</b>.<br>
      Vô lí: nước đá tan hết thành nước lỏng mà nhiệt độ lại dưới 0 °C. Nguyên nhân: bỏ bước kiểm tra trước nên giả thiết “đá tan hết” sai.`);
  }
  const run = { A: runA, B: runB, C: runC, D: runD };
  const reset = { A: resetA, B: resetB, C: resetC, D: resetD };
  function say() {
    ctx.status(`<div class="st-op">Trạm ${names[active]}</div>Làm bài ở trang trái trước, rồi bấm Kiểm chứng trạm này. Kết quả của mỗi trạm được giữ lại khi chuyển trạm.`);
  }
  async function verify() {
    if (busy || switching) return;
    busy = true; sfx.click();
    await run[active]();
    if (!ctx.alive) return;
    sfxK.done(); zoomAt(focus[active], 1500);
    busy = false;
  }
  async function pick(key) {
    if (key === active || switching || busy) return;
    switching = true;
    const old = active;
    unshot(ctx); fx.vanish({ vol: 0.5 });
    await ctx.tween(350, (k) => size(old, 1 - k));
    if (!ctx.alive) return;
    groups[old].visible = sheets[old].obj.visible = false;
    groups[key].visible = sheets[key].obj.visible = true;
    active = key;
    size(key, 0);
    fx.appear({ vol: 0.48 });
    await ctx.tween(450, (k) => size(key, k), (k) => 1 - (1 - k) ** 3);
    if (!ctx.alive) return;
    switching = false;
    btns.forEach((b, i) => b.classList.toggle('primary', 'ABCD'[i] === active));
    say();
  }
  const selectors = [['A', 'Phần II'], ['B', 'III.1'], ['C', 'III.2'], ['D', 'III.3']];
  const btns = ctx.controls([
    { label: ic('play', 'Kiểm chứng trạm này'), onClick: verify },
    ...selectors.map(([key, label]) => ({ label: ic('table', label), primary: key === 'A', onClick: () => pick(key) })),
    { label: ic('erase', 'Lời giải sai'), onClick: wrong },
    { label: ic('pullOut', 'Làm lại trạm'), onClick: () => {
      if (busy || switching) return;
      sfx.click(); reset[active](); say();
    } },
  ]).slice(1, 5);
  ctx.runs.all = verify;
  Object.values(reset).forEach((f) => f());
  say();
}

export const page111 = {
  title: 'Ôn tập Chương 1',
  caption: ['Hình 1.11. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm chạy; kết quả mỗi trạm được giữ lại'],
  html: html111,
  scene: scene111,
};
