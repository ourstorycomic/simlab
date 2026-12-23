// DỤNG CỤ PHÒNG THÍ NGHIỆM DÙNG CHUNG (bắt đầu từ Chương 1 — Vật lí nhiệt; dùng lại cho các chương sau):
// cốc thuỷ tinh, bếp điện, dây nung, đồng hồ số, cân điện tử, nhiệt lượng kế (có mặt cắt), nhiệt kế bảng chia °C|K,
// giá thí nghiệm, mũi tên 3D, bảng cột nhiệt lượng, đồ thị / bảng số in trên giấy, bọt và hơi nước.
// Cùng phong cách "bản vẽ kĩ thuật sống" và tỉ lệ CM của vl-kit.js.
import * as THREE from 'three';
import { CM, COL, INKS, mat, inkEdges, inkLine, canvas, texOf, lcd, paperText, capRect, hose } from './vl-kit.js';

const FONT = '"Be Vietnam Pro", system-ui, sans-serif';

/** Màu mang nghĩa, thống nhất cả cuốn. */
export const HOT = 0xc8553d, COLD = 0x4f7cac, WATER = 0x8fb6cc, ELEC = 0xd9a441, FORCE = 0xb5652a, VEL = 0x3c6fa8, ELECTRON = 0x2f6fb0;
const cHot = new THREE.Color(HOT), cCold = new THREE.Color(COLD), cWater = new THREE.Color(WATER);
/** Màu nước theo nhiệt độ: lạnh = xanh xám, ~40 °C = nước trong, nóng = đỏ gạch (màu mang nghĩa, không phải màu thật). */
export function tempColor(t, cold = 0, warm = 40, hot = 100) {
  if (t <= warm) return cCold.clone().lerp(cWater, Math.min(Math.max((t - cold) / (warm - cold), 0), 1));
  return cWater.clone().lerp(cHot, Math.min(Math.max((t - warm) / (hot - warm), 0), 1));
}
export function liquidMat(color = WATER, opacity = 0.55) {
  // hai mặt: khi bị mặt cắt bỏ một phần tư vẫn thấy khối chất lỏng phía trong
  return new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.15, metalness: 0, depthWrite: false, envMapIntensity: 0.8, side: THREE.DoubleSide });
}
export function iceMat() {
  return new THREE.MeshStandardMaterial({ color: 0xdfeef5, transparent: true, opacity: 0.8, roughness: 0.12, metalness: 0, envMapIntensity: 1.4 });
}
/** Vòng tròn mực (viền miệng / đáy) — giữ dáng vật bằng thuỷ tinh trên nền giấy. */
export function inkRing(r, y, opacity = 0.55) {
  return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(
    Array.from({ length: 64 }, (_, i) => new THREE.Vector3(r * Math.cos((i / 64) * Math.PI * 2), y, r * Math.sin((i / 64) * Math.PI * 2)))), inkLine(opacity));
}
/** Hai mặt vật liệu cho hộp có một mặt in (thứ tự mặt BoxGeometry: +x, −x, +y, −y, +z, −z). */
function faced(face, base = 0xd8c9a6, side = 4) {
  return Array.from({ length: 6 }, (_, i) => (i === side ? face : mat('plastic', base)));
}

/* ---------- Cốc thuỷ tinh ---------- */
/**
 * Cốc thuỷ tinh có vạch chia mL. Gốc = tâm đáy ngoài trên mặt bàn.
 * Trả { obj, rIn, yIn (đáy trong), H, liquid, surface, setLevel(cm), level, topY(), setColor(c) }.
 */
export function beaker({ rCm = 3.5, hCm = 9, levelCm = 5, liquid = WATER, marks = true, mlStep = 50 } = {}) {
  const obj = new THREE.Group();
  const rOut = rCm * CM, rIn = (rCm - 0.2) * CM, H = hCm * CM, yIn = 0.3 * CM;
  const g1 = new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, H, 48, 1, true), mat('glass'));
  const g2 = new THREE.Mesh(new THREE.CylinderGeometry(rIn, rIn, H - yIn, 48, 1, true), mat('glass'));
  g1.position.y = H / 2; g2.position.y = yIn + (H - yIn) / 2;
  const bottom = new THREE.Mesh(new THREE.CylinderGeometry(rOut, rOut, yIn, 48), mat('glass', 0xbfd6de));
  bottom.position.y = yIn / 2;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(rOut - 0.05 * CM, 0.12 * CM, 8, 48), mat('glass', 0xbfd6de));
  lip.rotation.x = Math.PI / 2; lip.position.y = H;
  obj.add(g1, g2, bottom, lip, inkRing(rOut, 0.002), inkRing(rOut + 0.07 * CM, H, 0.5));
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(rIn - 0.003, rIn - 0.003, 1, 40), liquidMat(liquid));
  const surf = new THREE.Mesh(new THREE.CircleGeometry(rIn - 0.003, 40), liquidMat(liquid, 0.35));
  surf.rotation.x = -Math.PI / 2;
  obj.add(liq, surf);
  if (marks) {
    const [c, g] = canvas(256, 1024);
    g.strokeStyle = INKS; g.fillStyle = INKS; g.textAlign = 'left'; g.textBaseline = 'middle';
    const area = (Math.PI * rIn ** 2) / CM ** 2;          // cm²: 1 cm chiều cao = area mL
    const maxMl = Math.floor((((H - yIn) / CM - 1) * area) / mlStep) * mlStep;
    const yPx = (ml) => 1024 - ((yIn + (ml / area) * CM) / H) * 1024;
    for (let v = mlStep / 2; v <= maxMl; v += mlStep / 2) {
      const big = v % mlStep === 0;
      g.lineWidth = big ? 7 : 4; g.beginPath(); g.moveTo(20, yPx(v)); g.lineTo(big ? 120 : 80, yPx(v)); g.stroke();
      if (big) { g.font = `700 54px ${FONT}`; g.fillText(String(v), 132, yPx(v)); }
    }
    g.font = `700 50px ${FONT}`; g.fillText('mL', 132, Math.max(40, yPx(maxMl) - 80));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(rOut + 0.002, rOut + 0.002, H, 24, 1, true, -0.55, 0.8),
      new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false }));
    band.position.y = H / 2; band.raycast = () => {};
    obj.add(band);
  }
  let level = levelCm;
  const api = {
    obj, rIn, rOut, yIn, H, liquid: liq, surface: surf,
    get level() { return level; },
    /** Mức chất lỏng tính từ đáy trong (cm). */
    setLevel(cm) {
      level = Math.max(0, cm);
      const h = Math.max(0.0005, level * CM);
      liq.scale.y = h; liq.position.y = yIn + h / 2;
      surf.position.y = yIn + h + 0.001;
      liq.visible = surf.visible = level > 0.01;
    },
    topY() { return yIn + level * CM; },
    setColor(col) { liq.material.color.set(col); surf.material.color.set(col); },
    /** Mức (cm) ứng với thể tích V (mL). */
    levelOf(ml) { return ml / ((Math.PI * rIn ** 2) / CM ** 2); },
  };
  api.setLevel(levelCm);
  return api;
}

/* ---------- Dây nung, bếp điện ---------- */
/** Dây nung hình lò xo — setHeat(0…1) làm dây đỏ dần lên. Gốc ở đáy, trục y. */
export function heaterCoil({ rCm = 1.2, hCm = 3, turns = 7, wireCm = 0.18 } = {}) {
  const pts = [];
  for (let i = 0; i <= turns * 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    pts.push(new THREE.Vector3(rCm * CM * Math.cos(a), (i / (turns * 32)) * hCm * CM, rCm * CM * Math.sin(a)));
  }
  const m = new THREE.MeshStandardMaterial({ color: 0x6b5a4c, metalness: 0.6, roughness: 0.4, emissive: HOT, emissiveIntensity: 0 });
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 32, (wireCm * CM) / 2, 6), m);
  return { obj: coil, material: m, setHeat(k) { m.emissiveIntensity = 1.4 * k; } };
}

/**
 * Bếp điện: thân thép tối, mâm tròn có dây nung xoắn ốc, núm vặn và đèn báo ở mặt trước.
 * Gốc = tâm đáy. Trả { obj, topY, setHeat(k) }.
 */
export function hotplate({ wCm = 16, dCm = 16, hCm = 4 } = {}) {
  const obj = new THREE.Group();
  const W = wCm * CM, D = dCm * CM, H = hCm * CM;
  const body = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat('dark')));
  body.position.y = H / 2;
  const R = Math.min(W, D) * 0.4;
  const plate = inkEdges(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.4 * CM, 48), mat('steel', 0x6d747b)));
  plate.position.y = H + 0.2 * CM;
  const pts = [];
  for (let i = 0; i <= 400; i++) { const a = (i / 400) * Math.PI * 2 * 4.5, r = R * (0.15 + 0.8 * (i / 400)); pts.push(new THREE.Vector3(r * Math.cos(a), 0, r * Math.sin(a))); }
  const coilMat = new THREE.MeshStandardMaterial({ color: 0x3b3f45, roughness: 0.6, emissive: HOT, emissiveIntensity: 0 });
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.18 * CM, 6), coilMat);
  coil.position.y = H + 0.42 * CM;
  const knob = inkEdges(new THREE.Mesh(new THREE.CylinderGeometry(0.9 * CM, 0.9 * CM, 0.8 * CM, 20), mat('plastic', 0x2c3238)));
  knob.rotation.x = Math.PI / 2; knob.position.set(-W * 0.25, H * 0.5, D / 2 + 0.4 * CM);
  const lampMat = new THREE.MeshStandardMaterial({ color: 0x5a3a33, emissive: HOT, emissiveIntensity: 0 });
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35 * CM, 12, 8), lampMat);
  lamp.position.set(W * 0.25, H * 0.5, D / 2 + 0.05 * CM);
  obj.add(body, plate, coil, knob, lamp);
  return {
    obj, topY: H + 0.6 * CM, W, D, H,
    setHeat(k) { coilMat.emissiveIntensity = 1.3 * k; lampMat.emissiveIntensity = k > 0.02 ? 1.2 : 0; knob.rotation.y = -k * 2.4; },
  };
}

/* ---------- Đồng hồ số, cân ---------- */
/** Thân dụng cụ đo có màn hình số và tên in trên mặt (oát kế, joulemeter, đồng hồ bấm giây, nhiệt kế điện tử). */
export function meter({ title = '', wCm = 11, dCm = 7, hCm = 3.2, color = COL.plastic, posts = false } = {}) {
  const obj = new THREE.Group();
  const W = wCm * CM, D = dCm * CM, H = hCm * CM;
  const body = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat('plastic', color)));
  body.position.y = H / 2;
  const scr = lcd(W * 0.86, D * 0.44);
  scr.mesh.rotation.x = -Math.PI / 2; scr.mesh.position.set(0, H + 0.002, -D * 0.15);
  obj.add(body, scr.mesh);
  if (title) {
    const t = paperText(title, { h: Math.min(D * 0.2, 0.1), color: '#efe6d2', weight: 700 });
    t.position.set(posts ? -W * 0.08 : 0, H + 0.003, D * 0.3);
    obj.add(t);
  }
  if (posts) {
    [[-1, 0xb2413a], [1, 0x2b2b2e]].forEach(([s, c]) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * CM, 0.45 * CM, 1 * CM, 12), mat('plastic', c));
      p.position.set(s * W * 0.4, H + 0.5 * CM, D * 0.3); obj.add(p);
    });
  }
  return { obj, show: (s) => scr.show(s), W, D, H, post: (s) => new THREE.Vector3(s * W * 0.4, H + 0.9 * CM, D * 0.3) };
}

/** Cân điện tử: thân dẹt, đĩa cân thép, màn hình ở phía trước. Gốc = tâm đáy. */
export function balance({ wCm = 18, dCm = 21, hCm = 2.6 } = {}) {
  const obj = new THREE.Group();
  const W = wCm * CM, D = dCm * CM, H = hCm * CM;
  const body = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat('plastic', 0xbfb6a3)));
  body.position.y = H / 2;
  const pan = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(W * 0.86, 0.35 * CM, D * 0.66), mat('steel')));
  pan.position.set(0, H + 0.18 * CM, -D * 0.13);
  const scr = lcd(W * 0.62, D * 0.15);
  scr.mesh.rotation.x = -Math.PI / 2; scr.mesh.position.set(0, H + 0.003, D * 0.37);
  obj.add(body, pan, scr.mesh);
  return { obj, topY: H + 0.35 * CM, panZ: -D * 0.13, show: (s) => scr.show(s) };
}

/* ---------- Nhiệt lượng kế ---------- */
/**
 * Nhiệt lượng kế: vỏ ngoài thép, bình trong bằng nhôm trên đệm cách nhiệt, nắp nhựa có lỗ, que khuấy.
 * Gốc = tâm đáy ngoài. `clip` = danh sách vật cho cutaway().clip; caps(cut) gắn mặt cắt gạch.
 */
export function calorimeter({ rCm = 5.5, hCm = 10, rInCm = 4, hInCm = 8.4, levelCm = 4, liquid = WATER, lid = true } = {}) {
  const obj = new THREE.Group();
  const T = 0.2 * CM;
  const rO = rCm * CM, H = hCm * CM, rI = rInCm * CM, HI = hInCm * CM, yI = 1 * CM;
  const clip = [];
  const can = (r, h, y0, color) => {
    const material = mat('steel', color); material.side = THREE.DoubleSide;
    const side = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 56, 1, true), material);
    side.position.y = y0 + h / 2;
    const side2 = new THREE.Mesh(new THREE.CylinderGeometry(r - T, r - T, h, 56, 1, true), material);
    side2.position.y = y0 + h / 2;
    const bot = new THREE.Mesh(new THREE.CylinderGeometry(r, r, T, 56), material);
    bot.position.y = y0 + T / 2;
    const rim = new THREE.Mesh(new THREE.RingGeometry(r - T, r, 56), material);
    rim.rotation.x = -Math.PI / 2; rim.position.y = y0 + h;
    const g = new THREE.Group(); g.add(side, side2, bot, rim);
    clip.push(side, side2, bot, rim);
    return g;
  };
  obj.add(can(rO, H, 0, 0x8f979e), can(rI, HI, yI, 0xc9ced2));
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(rI * 0.8, rI * 0.8, yI - T, 32), mat('plastic', 0xb8a47e));
  pad.position.y = T + (yI - T) / 2; clip.push(pad);
  // viền mực miệng / đáy cũng phải bị mặt cắt cắt theo, nếu không nét tròn vắt qua phần đã bỏ, lấn sang vật bên cạnh
  const rings = [inkRing(rO, 0.002), inkRing(rO, H, 0.6), inkRing(rI, yI + HI, 0.45)];
  obj.add(pad, ...rings); clip.push(...rings);
  // CHẤT LỎNG không dùng clipping (vật trong suốt bị cắt hiển thị sai): khối nguyên khi chưa cắt; khi đã cắt xong dùng khối 3/4
  // + hai mặt cắt chất lỏng (đăng kí bằng cut.cap trong caps()) → mặt cắt rõ, đáy không còn lỗ hổng.
  const rL = rI - T - 0.003;
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(rL, rL, 1, 40), liquidMat(liquid, 0.72));
  const surf = new THREE.Mesh(new THREE.CircleGeometry(rL, 40), liquidMat(liquid, 0.5));
  surf.rotation.x = -Math.PI / 2;
  const liqP = new THREE.Mesh(new THREE.CylinderGeometry(rL, rL, 1, 40, 1, false, Math.PI / 2, Math.PI * 1.5), liquidMat(liquid, 0.72));
  const surfP = new THREE.Mesh(new THREE.CircleGeometry(rL, 40, 0, Math.PI * 1.5), liquidMat(liquid, 0.5));
  surfP.rotation.x = -Math.PI / 2;
  const capMatL = new THREE.MeshStandardMaterial({ color: liquid, transparent: true, opacity: 0.8, roughness: 0.3, side: THREE.DoubleSide, depthWrite: false });
  const capLX = new THREE.Mesh(new THREE.PlaneGeometry(rL, 1), capMatL); capLX.rotation.y = -Math.PI / 2;
  const capLZ = new THREE.Mesh(new THREE.PlaneGeometry(rL, 1), capMatL);
  [liqP, surfP, capLX, capLZ].forEach((m) => { m.visible = false; m.userData.cap = true; m.raycast = () => {}; m.renderOrder = 2; });
  [liq, surf].forEach((m) => { m.raycast = () => {}; m.renderOrder = 2; });
  liq.onBeforeRender = () => { const on = liqP.visible; liq.material.visible = !on; surf.material.visible = !on; };
  obj.add(liq, surf, liqP, surfP, capLX, capLZ);
  const lidG = new THREE.Group();
  if (lid) {
    const shape = new THREE.Shape(); shape.absarc(0, 0, rO + 0.15 * CM, 0, Math.PI * 2);
    const hole = (x, z, r) => { const h = new THREE.Path(); h.absarc(x, z, r, 0, Math.PI * 2, true); shape.holes.push(h); };
    hole(-rI * 0.5, 0, 0.5 * CM); hole(rI * 0.5, 0, 0.3 * CM); hole(0, -rI * 0.45, 0.45 * CM);
    const lg = new THREE.ExtrudeGeometry(shape, { depth: 0.7 * CM, bevelEnabled: false, curveSegments: 40 });
    lg.rotateX(Math.PI / 2); lg.translate(0, 0.7 * CM, 0);
    const lm = inkEdges(new THREE.Mesh(lg, mat('plastic', 0x34393f)), 40, 0.4);
    lm.position.y = H; lidG.add(lm); clip.push(lm);
    obj.add(lidG);
  }
  const stir = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * CM, 0.12 * CM, HI + 3 * CM, 10), mat('steel'));
  rod.position.y = (HI + 3 * CM) / 2;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(rI * 0.55, 0.1 * CM, 6, 32), mat('steel'));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.5 * CM;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.4 * CM, 12, 8), mat('plastic', 0x2c3238));
  knob.position.y = HI + 3 * CM;
  stir.add(rod, ring, knob); stir.position.set(rI * 0.5, yI + T, 0);
  obj.add(stir);
  let level = levelCm;
  const api = {
    obj, clip, lid: lidG, stirrer: stir, rI: rI - T, yIn: yI + T, H, rO, liquid: liq, surface: surf,
    holeA: new THREE.Vector3(-rI * 0.5, 0, 0), holeB: new THREE.Vector3(0, 0, -rI * 0.45),
    get level() { return level; },
    setLevel(cm) {
      level = Math.max(0, cm);
      const h = Math.max(0.0005, level * CM);
      const y0 = yI + T;
      liq.scale.y = h; liq.position.y = y0 + h / 2; surf.position.y = y0 + h + 0.001;
      liqP.scale.y = h; liqP.position.y = y0 + h / 2; surfP.position.y = y0 + h + 0.001;
      capLX.scale.y = h; capLX.position.set(0.001, y0 + h / 2, rL / 2);
      capLZ.scale.y = h; capLZ.position.set(rL / 2, y0 + h / 2, 0.001);
      liq.visible = surf.visible = level > 0.01;
    },
    topY() { return yI + T + level * CM; },
    setColor(col) { [liq, surf, liqP, surfP].forEach((m) => m.material.color.set(col)); capMatL.color.set(col); },
    levelOf(ml) { return ml / ((Math.PI * (rI - T) ** 2) / CM ** 2); },
    /** Gắn mặt cắt gạch: kim loại cho hai vỏ, vật liệu cách nhiệt (gạch lưới) cho đệm, nhựa cho nắp. */
    caps(cut) {
      const add = (m) => obj.add(cut.cap(m));
      [liqP, surfP, capLX, capLZ].forEach((m) => cut.cap(m));
      ['x', 'z'].forEach((p) => {
        add(capRect('metal', p, rO - T, rO, 0, H)); add(capRect('metal', p, 0, rO, 0, T));
        add(capRect('metal', p, rI - T, rI, yI, yI + HI)); add(capRect('metal', p, 0, rI, yI, yI + T));
        add(capRect('insul', p, 0, rI * 0.8, T, yI));
        if (lid) add(capRect('dark', p, 0, rO + 0.15 * CM, H, H + 0.7 * CM));
      });
    },
  };
  api.setLevel(levelCm);
  return api;
}

/* ---------- Nhiệt kế bảng chia ---------- */
/**
 * Nhiệt kế chất lỏng gắn bảng chia (thang °C bên trái, K bên phải khi kelvin = true).
 * Gốc = đầu bầu. Thân dưới (stemCm) nhúng vào chất lỏng, bảng chia (boardCm) ở phía trên, mặt chữ hướng +z.
 * Trả { obj, set(t, instant), update(dt), value, top }.
 */
export function thermometer({ tMin = -10, tMax = 110, step = 10, minor = 2, stemCm = 5, boardCm = 10, wCm = 3.6, kelvin = true } = {}) {
  const obj = new THREE.Group();
  const stem = stemCm * CM, BH = boardCm * CM, BW = wCm * CM;
  const y0 = stem + 0.8 * CM, y1 = stem + BH - 1.3 * CM;
  const yOf = (t) => y0 + ((t - tMin) / (tMax - tMin)) * (y1 - y0);
  const ppu = 1500, [c, g] = canvas(Math.round(BW * ppu), Math.round(BH * ppu));
  g.fillStyle = '#efe6cf'; g.fillRect(0, 0, c.width, c.height);
  const px = (y) => c.height - (y - stem) * ppu, mid = c.width / 2;
  const fs = Math.round(Math.min(c.width * 0.15, (step / (tMax - tMin)) * (y1 - y0) * ppu * 0.8));
  g.strokeStyle = INKS; g.fillStyle = INKS; g.textBaseline = 'middle';
  for (let t = tMin; t <= tMax + 1e-9; t += minor) {
    const big = Math.abs(((t - tMin) / step) % 1) < 1e-9 || Math.abs(t % step) < 1e-9, y = px(yOf(t));
    g.lineWidth = big ? 4 : 2;
    g.beginPath(); g.moveTo(mid - 22 - (big ? 34 : 14), y); g.lineTo(mid - 22, y); g.stroke();
    if (kelvin) { g.beginPath(); g.moveTo(mid + 22, y); g.lineTo(mid + 22 + (big ? 34 : 14), y); g.stroke(); }
    if (Math.abs(t % step) < 1e-9) {
      g.font = `700 ${fs}px ${FONT}`;
      g.textAlign = 'right'; g.fillText(String(t), mid - 64, y);
      if (kelvin) { g.textAlign = 'left'; g.fillText(String(t + 273), mid + 64, y); }
    }
  }
  g.font = `800 ${fs}px ${FONT}`; g.textAlign = 'center';
  g.fillText('°C', kelvin ? mid - c.width * 0.27 : mid - c.width * 0.2, px(y1) - fs * 1.1);
  if (kelvin) g.fillText('K', mid + c.width * 0.27, px(y1) - fs * 1.1);
  const board = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(BW, BH, 0.5 * CM),
    faced(new THREE.MeshBasicMaterial({ map: texOf(c), color: 0xe4ddca }))));
  board.position.set(0, stem + BH / 2, -0.4 * CM);
  const tubeR = 0.28 * CM, capR = 0.1 * CM;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(tubeR, tubeR, stem + BH - 1.2 * CM, 16), mat('glass'));
  tube.position.y = (stem + BH - 1.2 * CM) / 2 + 0.6 * CM;
  const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.3 * CM, 1.0 * CM, 6, 14), new THREE.MeshStandardMaterial({ color: HOT, roughness: 0.3 }));
  bulb.position.y = 0.8 * CM;
  const col = new THREE.Mesh(new THREE.CylinderGeometry(capR, capR, 1, 8), new THREE.MeshStandardMaterial({ color: HOT, roughness: 0.35 }));
  obj.add(board, tube, bulb, col);
  let cur = 20, target = 20;
  const place = () => {
    const top = yOf(Math.min(Math.max(cur, tMin - 1.5), tMax + 0.5)), b = 1.2 * CM;
    col.scale.y = top - b; col.position.y = (top + b) / 2;
  };
  place();
  return {
    obj, yOf, stem, top: stem + BH,
    get value() { return cur; },
    set(t, instant = false) { target = t; if (instant) { cur = t; place(); } },
    /** Cột chất lỏng dâng/hạ dần như thật (bầu nhiệt kế cần thời gian để cân bằng nhiệt). */
    update(dt, rate = 3) { cur += (target - cur) * Math.min(1, dt * rate); place(); },
  };
}

/** Giá thí nghiệm: đế, trụ đứng, khớp nối, tay kẹp hướng +z. Gốc = tâm đế; kẹp ở clampAt. */
export function stand({ hCm = 20, armCm = 8, clampY = 14 } = {}) {
  const obj = new THREE.Group();
  const base = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(8 * CM, 1 * CM, 6 * CM), mat('dark')));
  base.position.set(0, 0.5 * CM, -1 * CM);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.45 * CM, 0.45 * CM, hCm * CM, 16), mat('steel'));
  rod.position.set(0, (hCm * CM) / 2, -2 * CM);
  const boss = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.6 * CM, 1.6 * CM, 1.6 * CM), mat('dark')));
  boss.position.set(0, clampY * CM, -2 * CM);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.3 * CM, 0.3 * CM, armCm * CM, 12), mat('steel'));
  arm.rotation.x = Math.PI / 2; arm.position.set(0, clampY * CM, -2 * CM + (armCm * CM) / 2);
  const jaw = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(2 * CM, 1.2 * CM, 1 * CM), mat('brass')));
  jaw.position.set(0, clampY * CM, -2 * CM + armCm * CM);
  obj.add(base, rod, boss, arm, jaw);
  return { obj, clampAt: new THREE.Vector3(0, clampY * CM, -2 * CM + armCm * CM) };
}

/**
 * Nhiệt kế bút kẹp trên giá: gốc nhóm = điểm trên mặt giấy ngay dưới trục bút; mũi dò ở độ cao tipY.
 * Giá đặt phía sau (−z) cách armCm. Trả { obj, show }.
 */
export function penOnStand({ stemCm = 10, tipY = 0, armCm = 11, title = 'NHIỆT KẾ' } = {}) {
  const pen = penThermo({ stemCm, title });
  pen.obj.position.set(0, tipY, 0);
  const collarY = tipY + stemCm * CM + 0.4 * CM;
  const s = stand({ hCm: collarY / CM + 2.5, armCm, clampY: collarY / CM });
  s.obj.position.set(0, 0, -s.clampAt.z);
  const g = new THREE.Group(); g.add(pen.obj, s.obj);
  return { obj: g, show: pen.show, top: tipY + pen.top };
}

/* ---------- Mũi tên, bảng cột ---------- */
/** Mũi tên 3D (vectơ lực, dòng nhiệt…): set(from, to) — dài đúng khoảng cách, ẩn khi quá ngắn. */
export function arrow3(color = HOT, r = 0.035) {
  const obj = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 10), m);
  const head = new THREE.Mesh(new THREE.ConeGeometry(r * 2.6, r * 6, 14), m);
  obj.add(shaft, head);
  obj.raycast = () => {};
  const up = new THREE.Vector3(0, 1, 0);
  return {
    obj, material: m,
    set(from, to) {
      const d = to.clone().sub(from), L = d.length();
      obj.visible = L > r * 4;
      if (!obj.visible) return;
      const hl = Math.min(r * 6, L * 0.5);
      obj.position.copy(from);
      obj.quaternion.setFromUnitVectors(up, d.clone().normalize());
      shaft.scale.y = L - hl; shaft.position.y = (L - hl) / 2;
      head.scale.y = hl / (r * 6); head.position.y = L - hl / 2;
    },
  };
}

/**
 * Bảng cột nhiệt lượng: cột 3D đứng trước bảng có vạch chia, tên cột và giá trị in trên bảng.
 * items = [{ name, color }], max = giá trị ứng với chiều cao hCm. set(i, v) rồi draw({ text:[...] }).
 */
export function qBars({ items, max, unit = 'J', hCm = 12, colCm = 2.4, gapCm = 1.6, title = '', fmtV = (v) => String(Math.round(v)) } = {}) {
  const obj = new THREE.Group();
  const n = items.length, CW = colCm * CM, G = gapCm * CM, H = hCm * CM, LM = 3.4 * CM;
  const W = n * CW + (n + 1) * G + LM;
  const BH = H + 4.2 * CM, yB = 2.2 * CM;
  const ppu = 1000, [c, g] = canvas(Math.round(W * ppu), Math.round(BH * ppu));
  const tex = texOf(c);
  const board = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(W, BH, 0.4 * CM), faced(new THREE.MeshBasicMaterial({ map: tex, color: 0xe4ddca }))));
  board.position.set(0, BH / 2, -0.4 * CM);
  obj.add(board);
  const x0 = -W / 2 + LM + G;
  const vals = items.map(() => 0);
  const cols = items.map((it, i) => {
    const m = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(CW, 1, CW * 0.6), new THREE.MeshStandardMaterial({ color: it.color, roughness: 0.55 })), 35, 0.5);
    m.position.set(x0 + i * (CW + G) + CW / 2, 0, 0.15 * CM);
    obj.add(m);
    return m;
  });
  const PX = (x) => (x + W / 2) * ppu, PY = (y) => c.height - y * ppu;
  const fsz = Math.round(ppu * Math.min(0.07, (CW + G) * 0.42));
  let mx = max;
  function draw(extra = {}) {
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = INKS; g.fillStyle = INKS;
    const raw = mx / 4, p10 = 10 ** Math.floor(Math.log10(raw));
    let stepV = p10; for (const k of [1, 2, 2.5, 5, 10]) if (k * p10 >= raw) { stepV = k * p10; break; }
    g.textAlign = 'right'; g.textBaseline = 'middle'; g.font = `600 ${fsz}px ${FONT}`;
    for (let v = 0; v <= mx + 1e-9; v += stepV) {
      const y = PY(yB + (v / mx) * H);
      g.lineWidth = 2; g.globalAlpha = 0.25; g.beginPath(); g.moveTo(PX(-W / 2 + LM - 0.2 * CM), y); g.lineTo(c.width - 10, y); g.stroke(); g.globalAlpha = 1;
      g.fillText(fmtV(v), PX(-W / 2 + LM - 0.4 * CM), y);
    }
    g.font = `700 ${fsz}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillText(`${title}${title ? ' ' : ''}(${unit})`, 12, 10);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    items.forEach((it, i) => {
      const x = PX(x0 + i * (CW + G) + CW / 2);
      g.font = `700 ${fsz}px ${FONT}`; g.fillStyle = INKS;
      g.fillText(extra.names?.[i] ?? it.name, x, PY(yB / 2));
      const v = vals[i];
      g.font = `800 ${Math.round(fsz * 0.95)}px ${FONT}`;
      g.fillText(extra.text?.[i] ?? fmtV(v), x, PY(Math.min(yB + (Math.max(v, 0) / mx) * H, yB + H) + 0.7 * CM));
    });
    tex.needsUpdate = true;
  }
  const api = {
    obj, W, H: BH,
    setMax(v) { mx = v; },
    set(i, v) {
      vals[i] = v;
      const h = Math.max(0.002, (Math.min(Math.max(v, 0), mx * 1.03) / mx) * H);
      cols[i].scale.y = h; cols[i].position.y = yB + h / 2;
    },
    draw,
  };
  items.forEach((_, i) => api.set(i, 0));
  draw();
  return api;
}

/* ---------- In trên giấy: đồ thị, bảng số ---------- */
/**
 * Đồ thị in trên giấy. x = [min, max, bước chia, nhãn trục], y = [min, max, bước, nhãn].
 * draw({ series:[{ pts:[[x,y]], color, width, dash }], point:{x,y}, note, marks:[{x,y,text,color}] }).
 */
export function paperPlot({ w = 2.6, d = 2, x = [0, 10, 1, 'x'], y = [0, 10, 1, 'y'], title = '', xFmt = String, yFmt = String } = {}) {
  const PX = 1100, PY = Math.round((PX * d) / w);
  const [c, g] = canvas(PX, PY);
  const tex = texOf(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.raycast = () => {};
  const L = 170, Rm = 80, T = 120, B = 130, gw = PX - L - Rm, gh = PY - T - B;
  const X = (v) => L + ((v - x[0]) / (x[1] - x[0])) * gw, Y = (v) => T + gh - ((v - y[0]) / (y[1] - y[0])) * gh;
  const isMajor = (v, a) => Math.abs((((v - a[0]) / a[2]) % 1 + 1) % 1) < 1e-6 || Math.abs((((v - a[0]) / a[2]) % 1 + 1) % 1 - 1) < 1e-6;
  function draw({ series = [], point = null, marks = [], note = '' } = {}) {
    g.clearRect(0, 0, PX, PY);
    g.fillStyle = 'rgba(250,245,232,0.55)'; g.fillRect(0, 0, PX, PY);
    g.lineWidth = 2;
    for (let v = x[0]; v <= x[1] + 1e-9; v += x[2] / 2) { g.strokeStyle = isMajor(v, x) ? 'rgba(42,45,51,0.18)' : 'rgba(42,45,51,0.07)'; g.beginPath(); g.moveTo(X(v), Y(y[0])); g.lineTo(X(v), Y(y[1])); g.stroke(); }
    for (let v = y[0]; v <= y[1] + 1e-9; v += y[2] / 2) { g.strokeStyle = isMajor(v, y) ? 'rgba(42,45,51,0.18)' : 'rgba(42,45,51,0.07)'; g.beginPath(); g.moveTo(X(x[0]), Y(v)); g.lineTo(X(x[1]), Y(v)); g.stroke(); }
    const yAxis = Y(Math.max(y[0], Math.min(0, y[1])));
    g.strokeStyle = INKS; g.fillStyle = INKS; g.lineWidth = 5;
    g.beginPath(); g.moveTo(X(x[0]), Y(y[1]) - 30); g.lineTo(X(x[0]), Y(y[0])); g.stroke();
    g.beginPath(); g.moveTo(X(x[0]), yAxis); g.lineTo(X(x[1]) + 30, yAxis); g.stroke();
    g.beginPath(); g.moveTo(X(x[0]), Y(y[1]) - 46); g.lineTo(X(x[0]) - 12, Y(y[1]) - 18); g.lineTo(X(x[0]) + 12, Y(y[1]) - 18); g.fill();
    g.beginPath(); g.moveTo(X(x[1]) + 46, yAxis); g.lineTo(X(x[1]) + 18, yAxis - 12); g.lineTo(X(x[1]) + 18, yAxis + 12); g.fill();
    g.font = `600 42px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top';
    for (let v = x[0]; v <= x[1] + 1e-9; v += x[2]) g.fillText(xFmt(v), X(v), Y(y[0]) + 12);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let v = y[0]; v <= y[1] + 1e-9; v += y[2]) g.fillText(yFmt(v), X(x[0]) - 14, Y(v));
    g.font = `700 44px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'top'; g.fillText(x[3], X(x[1]) + 60, Y(y[0]) + 64);
    g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(y[3], X(x[0]) + 18, Y(y[1]) - 20);
    if (title) { g.textAlign = 'right'; g.font = `700 46px ${FONT}`; g.fillText(title, X(x[1]), Y(y[1]) - 20); }
    for (const s of series) {
      if (!s.pts.length) continue;
      g.strokeStyle = s.color || 'rgba(63,111,158,0.9)'; g.lineWidth = s.width || 6; g.setLineDash(s.dash || []);
      g.lineJoin = 'round';
      g.beginPath(); s.pts.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b)))); g.stroke();
      g.setLineDash([]);
    }
    for (const mk of marks) {
      g.fillStyle = mk.color || INKS; g.font = `700 ${mk.size || 40}px ${FONT}`; g.textAlign = mk.align || 'center'; g.textBaseline = mk.base || 'bottom';
      g.fillText(mk.text, X(mk.x) + (mk.dx || 0), Y(mk.y) - 10 + (mk.dy || 0));
    }
    if (point) {
      g.setLineDash([12, 10]); g.strokeStyle = 'rgba(200,85,61,0.9)'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(X(x[0]), Y(point.y)); g.lineTo(X(point.x), Y(point.y)); g.lineTo(X(point.x), Y(y[0])); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#c8553d'; g.beginPath(); g.arc(X(point.x), Y(point.y), 14, 0, Math.PI * 2); g.fill();
      g.strokeStyle = INKS; g.lineWidth = 3; g.stroke();
      if (note) { g.fillStyle = INKS; g.font = `700 42px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(note, Math.min(X(point.x) + 20, PX - 380), Y(point.y) - 14); }
    }
    tex.needsUpdate = true;
  }
  return { mesh: m, draw, X, Y, canvas: c, ctx2d: g };
}

/** Bảng số in trên giấy (Q, A, ΔU …): draw([[nhãn, giá trị, màu]]). */
export function paperTable({ w = 2, d = 1, title = '' } = {}) {
  const PX = 900, PY = Math.round((PX * d) / w);
  const [c, g] = canvas(PX, PY);
  const tex = texOf(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.raycast = () => {};
  function draw(rows) {
    g.clearRect(0, 0, PX, PY);
    g.fillStyle = 'rgba(250,245,232,0.7)'; g.fillRect(0, 0, PX, PY);
    g.strokeStyle = INKS; g.lineWidth = 4; g.strokeRect(6, 6, PX - 12, PY - 12);
    let y0 = 10;
    if (title) { g.fillStyle = INKS; g.font = `700 44px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(title, 26, 22); y0 = 80; }
    const rh = (PY - y0 - 10) / rows.length;
    rows.forEach(([k, v, col], i) => {
      const y = y0 + rh * (i + 0.5);
      if (i) { g.globalAlpha = 0.3; g.lineWidth = 2; g.beginPath(); g.moveTo(20, y - rh / 2); g.lineTo(PX - 20, y - rh / 2); g.stroke(); g.globalAlpha = 1; }
      // co chữ cho vừa: nhãn + giá trị không được chồng nhau
      let fk = Math.min(46, rh * 0.5), fv = Math.min(50, rh * 0.55);
      g.font = `600 ${fk}px ${FONT}`; const wk = g.measureText(k).width;
      g.font = `800 ${fv}px ${FONT}`; const wv = g.measureText(v).width;
      const sc = Math.min(1, (PX - 100) / (wk + wv));
      fk *= sc; fv *= sc;
      g.textBaseline = 'middle'; g.font = `600 ${fk}px ${FONT}`; g.fillStyle = INKS; g.textAlign = 'left'; g.fillText(k, 30, y);
      g.font = `800 ${fv}px ${FONT}`; g.fillStyle = col || INKS; g.textAlign = 'right'; g.fillText(v, PX - 30, y);
    });
    tex.needsUpdate = true;
  }
  return { mesh: m, draw };
}

/* ---------- Bọt, hơi ---------- */
/** Bọt hơi dâng lên trong chất lỏng hình trụ bán kính r: update(dt, rate 0…1, y đáy, y mặt thoáng). */
export function bubbles(N, r, size = 0.07) {
  const pos = new Float32Array(N * 3).fill(-99), life = new Float32Array(N).fill(-1);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const [c, g] = canvas(64, 64);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(32, 32, 25, 0, Math.PI * 2); g.fill();
  g.strokeStyle = 'rgba(245,250,252,1)'; g.lineWidth = 7; g.stroke();
  g.strokeStyle = 'rgba(40,70,100,0.55)'; g.lineWidth = 2; g.beginPath(); g.arc(32, 32, 29, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(24, 23, 6, 0, Math.PI * 2); g.fill();
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, map: texOf(c), transparent: true, depthWrite: false }));
  pts.raycast = () => {}; pts.frustumCulled = false; pts.renderOrder = 8;
  let acc = 0;
  return {
    obj: pts,
    update(dt, rate, y0, y1) {
      acc = Math.min(acc + dt * rate * N * 0.8, 3);
      const p = geo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        if (life[i] < 0) {
          if (acc >= 1) { acc -= 1; const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r * 0.85; p.set([rr * Math.cos(a), y0 + 0.01, rr * Math.sin(a)], i * 3); life[i] = 0; } else { p[i * 3 + 1] = -99; continue; }
        }
        life[i] += dt;
        p[i * 3 + 1] += dt * (0.15 + life[i] * 0.5);
        p[i * 3] += Math.sin(life[i] * 9 + i) * dt * 0.03;
        if (p[i * 3 + 1] > y1) { life[i] = -1; p[i * 3 + 1] = -99; }
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/**
 * Bọt hơi khi SÔI: khối cầu nhỏ sinh ra ở đáy, LỚN DẦN khi nổi lên rồi vỡ ở mặt thoáng (dễ thấy hơn bubbles dạng điểm).
 * update(dt, rate 0…1, y đáy, y mặt). Trả thêm số bọt vừa vỡ trong khung hình (để phun hơi).
 */
export function boilBubbles(N, r, rMaxCm = 0.55) {
  const geo = new THREE.SphereGeometry(1, 12, 8);
  const m = new THREE.MeshStandardMaterial({ color: 0xf4f9fb, transparent: true, opacity: 0.85, roughness: 0.05, metalness: 0, emissive: 0x9fb8c6, emissiveIntensity: 0.35, depthWrite: false });
  const mesh = new THREE.InstancedMesh(geo, m, N);
  mesh.renderOrder = 8; mesh.frustumCulled = false; mesh.raycast = () => {};
  const st = Array.from({ length: N }, () => ({ on: false, x: 0, y: 0, z: 0, s: 0, ph: 0 }));
  const dummy = new THREE.Object3D(), R = rMaxCm * CM;
  let acc = 0;
  const hide = (i) => { dummy.position.set(0, -99, 0); dummy.scale.setScalar(0.0001); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix); };
  for (let i = 0; i < N; i++) hide(i);
  return {
    obj: mesh,
    update(dt, rate, y0, y1) {
      acc = Math.min(acc + dt * rate * N * 0.9, 4);
      let burst = 0;
      for (let i = 0; i < N; i++) {
        const b = st[i];
        if (!b.on) {
          if (acc >= 1) {
            acc -= 1; const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r * 0.8;
            Object.assign(b, { on: true, x: rr * Math.cos(a), z: rr * Math.sin(a), y: y0 + 0.004, s: 0.25 + Math.random() * 0.2, ph: Math.random() * 6 });
          } else { hide(i); continue; }
        }
        b.s = Math.min(1, b.s + dt * 0.7);
        b.y += dt * (0.12 + b.s * 0.45);
        b.ph += dt * 8; b.x += Math.sin(b.ph) * dt * 0.02;
        if (b.y > y1 - R * b.s * 0.5) { b.on = false; burst++; hide(i); continue; }
        dummy.position.set(b.x, b.y, b.z); dummy.scale.setScalar(R * b.s); dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      return burst;
    },
  };
}

/** Hơi nước mờ bốc lên từ một mặt tròn (tượng trưng). update(dt, rate, y mặt, gió). */
export function steam(N, r, color = 0xf2efe8) {
  const pos = new Float32Array(N * 3).fill(-99), life = new Float32Array(N).fill(-1), vx = new Float32Array(N);
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const [c, g] = canvas(64, 64);
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 30); gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.22, map: texOf(c), color, transparent: true, opacity: 0.7, depthWrite: false }));
  pts.raycast = () => {}; pts.frustumCulled = false;
  let acc = 0;
  return {
    obj: pts,
    update(dt, rate, y0, wind = 0) {
      acc = Math.min(acc + dt * rate * N * 0.5, 3);
      const p = geo.attributes.position.array;
      for (let i = 0; i < N; i++) {
        if (life[i] < 0) {
          if (acc >= 1) { acc -= 1; const a = Math.random() * 6.283, rr = Math.sqrt(Math.random()) * r; p.set([rr * Math.cos(a), y0, rr * Math.sin(a)], i * 3); life[i] = 0; vx[i] = (Math.random() - 0.5) * 0.05; } else { p[i * 3 + 1] = -99; continue; }
        }
        life[i] += dt;
        p[i * 3 + 1] += dt * 0.28; p[i * 3] += dt * (vx[i] + wind * 0.6);
        if (life[i] > 2.2 || p[i * 3 + 1] > y0 + 0.8) { life[i] = -1; p[i * 3 + 1] = -99; }
      }
      geo.attributes.position.needsUpdate = true;
    },
  };
}

/** Dây điện mềm (đỏ / đen) đi qua các điểm. */
export const wire = (points, color = 0xb2413a, r = 0.014) => hose(points, r, color);

/**
 * Dây đi theo đường gấp khúc có bo góc (không võng tự do như CatmullRom nên không xuyên vật):
 * pts là các điểm góc đã chọn để né vật; góc được bo bán kính `bend`. Trả mesh, kèm userData.curve để chạy chấm dòng điện.
 */
export function routeWire(pts, color = 0xb2413a, r = 0.014, bend = 0.06) {
  const path = new THREE.CurvePath();
  let prev = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], c = pts[i + 1];
    if (!c) { path.add(new THREE.LineCurve3(prev, b.clone())); break; }
    const d1 = b.clone().sub(a), d2 = c.clone().sub(b);
    const k = Math.min(bend, d1.length() / 2, d2.length() / 2);
    const p1 = b.clone().addScaledVector(d1.normalize(), -k), p2 = b.clone().addScaledVector(d2.normalize(), k);
    path.add(new THREE.LineCurve3(prev, p1));
    path.add(new THREE.QuadraticBezierCurve3(p1, b.clone(), p2));
    prev = p2;
  }
  const m = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(32, pts.length * 24), r, 8), mat('rubber', color));
  m.castShadow = true; m.raycast = () => {};
  m.userData.curve = path;
  return m;
}

/** Chấm dòng điện chạy dọc một dây (màu vàng mật, theo chiều quy ước). set(on), update(dt). */
export function currentDots(curve, n = 8, color = ELEC) {
  const g = new THREE.Group();
  const dm = new THREE.MeshBasicMaterial({ color });
  const dots = Array.from({ length: n }, () => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), dm); g.add(d); return d; });
  let t = 0, on = false;
  const L = curve.getLength();
  const place = () => dots.forEach((d, i) => { d.position.copy(curve.getPointAt(((t + i / n) % 1 + 1) % 1)); });
  place(); g.visible = false;
  return {
    obj: g,
    set(v) { on = v; g.visible = v; },
    update(dt, speed = 0.5) { if (!on) return; t = (t + (dt * speed) / L) % 1; place(); },
  };
}

/**
 * Nhiệt kế điện tử dạng bút: thân dò bằng thép (stemCm), đầu hiển thị lớn ở trên, màn hình nghiêng về phía người xem.
 * Gốc = đầu mũi dò. Không cần dây nối → bớt rối. Trả { obj, show(text), top }.
 */
export function penThermo({ stemCm = 10, title = 'NHIỆT KẾ' } = {}) {
  const obj = new THREE.Group();
  const L = stemCm * CM;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * CM, 0.12 * CM, L, 12), mat('steel'));
  stem.position.y = L / 2;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.5 * CM, 0.5 * CM, 0.8 * CM, 16), mat('plastic', 0x2c3238));
  collar.position.y = L + 0.4 * CM;
  const head = new THREE.Group(); head.position.y = L + 0.8 * CM;
  const W = 5.4 * CM, H = 3.2 * CM, D = 1.6 * CM;
  const body = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mat('plastic', COL.plastic)));
  body.position.y = H / 2;
  const scr = lcd(W * 0.84, H * 0.5);
  scr.mesh.position.set(0, H * 0.58, D / 2 + 0.002);
  const t = paperText(title, { h: H * 0.16, color: '#efe6d2', weight: 700 });
  t.rotation.x = 0; t.position.set(0, H * 0.18, D / 2 + 0.003);
  head.add(body, scr.mesh, t);
  head.rotation.x = -0.45;   // nghiêng màn hình lên phía camera
  obj.add(stem, collar, head);
  return { obj, show: (s) => scr.show(s), top: L + 0.8 * CM + H };
}

/** Viên đá (khối lập phương bo nhẹ) cạnh aCm. */
export function iceCube(aCm = 2.2) {
  const a = aCm * CM;
  const m = new THREE.Mesh(new THREE.BoxGeometry(a, a, a, 2, 2, 2), iceMat());
  const p = m.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); v.multiplyScalar(1 - 0.08 * (Math.abs(v.x) + Math.abs(v.y) + Math.abs(v.z)) / (1.5 * a)); p.setXYZ(i, v.x, v.y, v.z); }
  m.geometry.computeVertexNormals();
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), inkLine(0.35)));
  return m;
}
