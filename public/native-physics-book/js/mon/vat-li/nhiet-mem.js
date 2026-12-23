// BỘ CÔNG CỤ "MINH HOẠ MỀM" CHO CHƯƠNG 1 — VẬT LÍ NHIỆT (vẽ lại 2026-12-05 cho đồng bộ với Chương 2–8).
// Dựng trên mem-kit.js (solid/rbox/disc: 4 dải sáng, viền cùng tông) + khi-mem.js (khí, áp kế, bếp, cân, giấy in, âm thanh).
// CHỈ chương 1 dùng tệp này. Quy ước: gốc vật ở ĐÁY giữa (trừ khi ghi khác), mặt trước hướng +z, mặt cắt 1/4 ở trước – phải.
// Gồm: glassBeaker (cốc thuỷ tinh có vạch mL), liquid (khối chất lỏng đổi mức/màu, có bản cắt 1/4), calorimeter (nhiệt lượng kế cắt 1/4),
// probeThermo (nhiệt kế điện tử dạng bút), glassThermo (nhiệt kế chất lỏng, bảng chia °C | K), meterBox (hộp số có cọc nối),
// qColumns (cột nhiệt lượng 3D có bảng chia), hcoil (dây nung xoắn đỏ dần), iceCube, glassKettle (ấm siêu tốc thân kính),
// deskFan (quạt bàn), bikePump (bơm xe đạp thân trong, nằm ngang), molCloud (đám phân tử InstancedMesh).
import * as THREE from 'three';
import { P, solid, rbox, disc, rodX, decal, flatText, lcdPlate, canvas2d, canvasTex, glow, css, post, tipOf } from './mem-kit.js';
import { KM, molMat, gasSim, ringSolid, cutLathe, lcdMeter } from './khi-mem.js';
import { tempColor } from './vl-lab.js';
export { tempColor };
export { bubbles, boilBubbles, steam } from './vl-lab.js';
export { KM, gasSim, puffs, dialGauge, hotplate, scaleBal, lcdMeter, gasCyl, glassBox, thermoPlate, paperGraph, paperTable, paperCard, ink, sfxK, sfx, easelBoard, ringSolid, cutLathe } from './khi-mem.js';

const SANS = '"Be Vietnam Pro", system-ui, sans-serif';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
export { V3 };

/** Màu riêng chương 1 (tươi, đậm vừa — góp ý 2026-11-30). */
export const NM = {
  hot: 0xd2452e, cold: 0x2f7fc1, water: 0x7fb7d6, ice: 0xcfe7f2, cream: 0xd9d4c8, foam: 0xe8d9a8, steelDark: 0x7b848c,
  heat: 0xd2452e, work: 0xd98a2a, latent: 0x7d4fc9, ink: '#2a2d33', mol: 0x2f7fc1,
};
/** Màu nước theo nhiệt độ (mang nghĩa): lạnh xanh → nước trong → nóng đỏ. */
export const waterColor = (t) => tempColor(t, 0, 30, 100);

/* ======================================================================
 * CHẤT LỎNG
 * ====================================================================== */
/**
 * Khối chất lỏng hình trụ bán kính r (đổi mức, đổi màu). cut = true → bỏ phần tư trước – phải (khớp cutLathe) + hai mặt cắt.
 * set(y0, h): đáy ở y0, cao h. color(c: THREE.Color). Mặt thoáng sáng hơn một chút để đọc được mức.
 */
export function liquid(r, { cut = false, opacity = 0.5 } = {}) {
  const obj = new THREE.Group();
  const mBody = new THREE.MeshBasicMaterial({ color: NM.water, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide });
  const mTop = new THREE.MeshBasicMaterial({ color: NM.water, transparent: true, opacity: Math.min(0.85, opacity + 0.25), depthWrite: false, side: THREE.DoubleSide });
  const pts = [V3(0.0001, 0), V3(r, 0), V3(r, 1), V3(0.0001, 1)].map((v) => new THREE.Vector2(v.x, v.y));
  const body = new THREE.Mesh(cut ? new THREE.LatheGeometry(pts, 40, Math.PI / 2, Math.PI * 1.5) : new THREE.LatheGeometry(pts, 48), mBody);
  const unit = new THREE.Group(); unit.add(body);
  if (cut) {
    [0, Math.PI / 2].forEach((phi) => {
      const cap = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, 1), new THREE.Vector2(0, 1)])), mTop);
      cap.rotation.y = phi - Math.PI / 2; unit.add(cap);
    });
  }
  obj.add(unit);
  const top = new THREE.Mesh(cut ? new THREE.CircleGeometry(r, 40, 0, Math.PI * 1.5) : new THREE.CircleGeometry(r, 48), mTop);
  top.rotation.x = -Math.PI / 2; obj.add(top);
  // vành mặt thoáng (khum) — viền mảnh đậm hơn
  const rim = new THREE.Mesh(new THREE.TorusGeometry(r - 0.004, 0.004, 6, 48), new THREE.MeshBasicMaterial({ color: 0x3c6f8f, transparent: true, opacity: 0.6, depthWrite: false }));
  rim.rotation.x = Math.PI / 2; if (!cut) obj.add(rim);
  [body, top, rim, ...unit.children].forEach((m) => { m.raycast = () => {}; m.renderOrder = 2; });
  let H = 0, Y0 = 0;
  const api = {
    obj, r,
    set(y0, h) { Y0 = y0; H = Math.max(0.0005, h); unit.position.y = y0; unit.scale.y = H; top.position.y = y0 + H; rim.position.y = y0 + H; obj.visible = h > 0.0008; },
    color(c) { const k = c.isColor ? c : new THREE.Color(c); mBody.color.copy(k); mTop.color.copy(k).lerp(new THREE.Color(0xffffff), 0.25); },
    get top() { return Y0 + H; },
    surface: top,
  };
  api.set(0, 0.001); api.color(new THREE.Color(NM.water));
  return api;
}

/** Vạch chia in trên mặt trụ (dải cong phía trước – trái): marks = [[y cục bộ, chữ hoặc '', dài?], …]. */
function scaleBand(R, H, y0, marks, { th0 = -1.15, thL = 0.8, color = '#2a2d33' } = {}) {
  const [c, g] = canvas2d(256, 1024);
  g.strokeStyle = color; g.fillStyle = color; g.textAlign = 'right'; g.textBaseline = 'middle';
  marks.forEach(([y, text, big]) => {
    const py = 1024 - ((y - y0) / H) * 1024;
    g.lineWidth = big ? 6 : 3; g.beginPath(); g.moveTo(250, py); g.lineTo(big ? 160 : 205, py); g.stroke();
    if (text) { g.font = `800 50px ${SANS}`; g.fillText(text, 150, py); }
  });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 24, 1, true, th0, thL), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthWrite: false }));
  m.position.y = y0 + H / 2; m.raycast = () => {}; m.renderOrder = 4;
  return m;
}

/* ======================================================================
 * CỐC THUỶ TINH
 * ====================================================================== */
/**
 * Cốc thuỷ tinh chịu nhiệt: thân trong (acrylic mờ), đáy dày, miệng loe có mỏ rót, vạch mL in phía trước – trái, vệt sáng.
 * R, H theo đơn vị cảnh; K = đơn vị cảnh / cm (để đổi mL ↔ độ cao). Gốc ở đáy.
 * Trả { obj, rIn, yIn, H, R, setMl(ml), ml, topY(), setColor(c), liq }.
 */
export function glassBeaker({ R = 0.42, H = 0.9, K = 0.1, mlStep = 50, maxMl, cut = false } = {}) {
  const obj = new THREE.Group();
  const wall = 0.018, bt = 0.035, rIn = R - wall;
  const prof = [[R - 0.012, 0], [R, 0.012], [R, H], [R + 0.018, H + 0.012], [R + 0.012, H + 0.02], [rIn, H], [rIn, bt], [0.0001, bt], [0.0001, 0]];
  const glass = cut
    ? cutLathe(prof, P.acrylic, { opacity: 0.2, shadow: false })
    : solid(new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(r, y)), 48), P.acrylic, { opacity: 0.2, shadow: false, side: THREE.DoubleSide, crease: 50 });
  glass.renderOrder = 3; glass.traverse((m) => { if (m.material) m.material.depthWrite = false; });
  obj.add(glass);
  // mỏ rót ở phía sau – trái (không lẫn với mặt cắt)
  const lip = solid(new THREE.ConeGeometry(0.035, 0.05, 3), P.acrylic, { opacity: 0.25, crease: 0, shadow: false });
  lip.rotation.set(Math.PI / 2, 0, 0); lip.position.set(-R * 0.72, H + 0.012, -R * 0.72); lip.rotation.y = Math.PI / 4; obj.add(lip);
  // đáy dày hơi xanh
  const base = disc(R - 0.01, bt, 0xbfd9e2, { opacity: 0.35, bevel: 0.008, shadow: false, edge: false }); base.renderOrder = 3; obj.add(base);
  // vạch mL
  const rCm = rIn / K, mlPerY = Math.PI * rCm * rCm / K;   // mL trên mỗi đơn vị cảnh
  const yOfMl = (ml) => bt + ml / mlPerY;
  const top = maxMl ?? Math.floor(((H - 0.06 - bt) * mlPerY) / mlStep) * mlStep;
  const marks = [];
  for (let ml = mlStep / 2; ml <= top + 1e-6; ml += mlStep / 2) { const big = Math.abs(ml / mlStep - Math.round(ml / mlStep)) < 1e-6; marks.push([yOfMl(ml), big ? String(ml) : '', big]); }
  marks.push([yOfMl(top) + 0.05, 'mL', false]);
  obj.add(scaleBand(R + 0.002, H - bt, bt, marks));
  // vệt sáng
  [[-0.62, 0.07], [-0.4, 0.03]].forEach(([th, wd]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.003, R + 0.003, H * 0.8, 8, 1, true, th + Math.PI, wd), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
    m.position.y = H * 0.48; m.raycast = () => {}; obj.add(m);
  });
  const liq = liquid(rIn - 0.003, { cut });
  obj.add(liq.obj);
  let ml = 0;
  const api = {
    obj, R, H, rIn, yIn: bt, K, liq, yOfMl, mlPerY,
    setMl(v) { ml = Math.max(0, v); liq.set(bt, Math.min(H - 0.01, yOfMl(ml)) - bt); },
    get ml() { return ml; },
    topY() { return liq.top; },
    setColor(c) { liq.color(c); },
  };
  api.setMl(0);
  return api;
}

/* ======================================================================
 * NHIỆT LƯỢNG KẾ (cắt 1/4 trước – phải)
 * ====================================================================== */
/**
 * Vỏ ngoài kem + lớp xốp cách nhiệt (vàng nhạt ở mặt cắt) + cốc trong bằng thép, đệm đáy, que khuấy, nắp tuỳ chọn (2 lỗ).
 * Gốc ở đáy. Trả { obj, rI, yIn, H, setMl(ml), topY(), setColor(c), stir(y), holeA, holeB, liq }.
 */
export function calorimeter({ R = 0.62, H = 0.95, Ri = 0.42, Hi = 0.78, K = 0.1, lid = true, cut = true } = {}) {
  const obj = new THREE.Group();
  const shellIn = Ri + 0.06, yIn = H - Hi + 0.012;
  const shell = [[shellIn, 0.04], [R - 0.02, 0.04], [R, 0.06], [R, H], [shellIn, H], [shellIn, 0.04]];
  const floor = [[0.0001, 0], [R - 0.02, 0], [R, 0.02], [R, 0.06], [0.0001, 0.06]];
  const cup = [[Ri, H - Hi], [Ri + 0.014, H - Hi], [Ri + 0.014, H + 0.01], [Ri + 0.03, H + 0.012], [Ri + 0.03, H + 0.022], [Ri, H + 0.022]];
  const cupB = [[0.0001, H - Hi], [Ri + 0.014, H - Hi], [Ri + 0.014, H - Hi + 0.012], [0.0001, H - Hi + 0.012]];
  const foam = [[Ri + 0.014, H - Hi - 0.0], [shellIn, H - Hi], [shellIn, H], [Ri + 0.014, H]];
  const pad = [[0.0001, 0.06], [Ri * 0.8, 0.06], [Ri * 0.8, H - Hi], [0.0001, H - Hi]];
  const L = (p, hex, cap, o = {}) => (cut ? cutLathe(p, hex, { capHex: cap, ...o }) : solid(new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), 48), hex, { crease: 50, ...o }));
  obj.add(L(shell, NM.cream, 0xc9c2b2), L(floor, NM.cream, 0xc9c2b2), L(foam, NM.foam, NM.foam, { edge: false }), L(pad, 0x6d5a45, 0x5a4a3a, { edge: false }));
  obj.add(L(cup, P.steel, 0x9aa3ab), L(cupB, P.steel, 0x9aa3ab));
  // nhãn in trên vỏ (phía trước – trái, ngoài vùng cắt)
  {
    const [c, g] = canvas2d(512, 128); g.font = `800 64px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#5a5e64'; g.fillText('NHIỆT LƯỢNG KẾ', 256, 66);
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.003, R + 0.003, 0.11, 24, 1, true, -1.35, 1.1), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthWrite: false }));
    lab.position.y = H * 0.28; lab.raycast = () => {}; obj.add(lab);
  }
  const liq = liquid(Ri - 0.004, { cut });
  obj.add(liq.obj);
  // que khuấy: thanh thép + vòng ở đáy (nằm phía sau – trái, không vướng mặt cắt)
  const stirrer = new THREE.Group(); stirrer.position.set(-Ri * 0.45, 0, -Ri * 0.45);
  const sRod = disc(0.011, Hi + 0.25, P.steel, { seg: 10, crease: 0, edge: false }); sRod.position.y = yIn + 0.02; stirrer.add(sRod);
  const sRing = solid(new THREE.TorusGeometry(Ri * 0.32, 0.01, 6, 28), P.steel, { crease: 0, edge: false }); sRing.rotation.x = Math.PI / 2; sRing.position.y = yIn + 0.03; stirrer.add(sRing);
  const sKnob = disc(0.03, 0.05, P.bakelite, { seg: 14 }); sKnob.position.y = yIn + Hi + 0.27; stirrer.add(sKnob);
  obj.add(stirrer);
  const holeA = V3(Ri * 0.45, 0, -Ri * 0.45), holeB = V3(0, 0, -Ri * 0.6);
  if (lid) {
    const lp = [[0.0001, H + 0.022], [R + 0.01, H + 0.022], [R + 0.01, H + 0.06], [R - 0.01, H + 0.075], [0.0001, H + 0.075]];
    const lidM = L(lp, P.bakelite, 0x4a4542);
    obj.add(lidM);
    const knob = disc(0.05, 0.05, P.bakelite, { seg: 16 }); knob.position.set(Ri * 0.2, H + 0.075, -Ri * 0.6); obj.add(knob);
  }
  const rCm = (Ri - 0.004) / K, mlPerY = Math.PI * rCm * rCm / K;
  let ml = 0;
  const api = {
    obj, R, H, rI: Ri, yIn, liq, stirrer, holeA, holeB, mlPerY,
    setMl(v) { ml = Math.max(0, v); liq.set(yIn, Math.min(H - yIn - 0.01, ml / mlPerY)); },
    get ml() { return ml; },
    topY() { return liq.top; },
    setColor(c) { liq.color(c); },
    stir(k) { stirrer.position.y = k * 0.12; },
  };
  api.setMl(0);
  return api;
}

/* ======================================================================
 * NHIỆT KẾ
 * ====================================================================== */
/** Nhiệt kế điện tử dạng bút: mũi dò thép, cổ đen, đầu kem có màn LCD nghiêng về người xem, nút bấm. Gốc = mũi dò. */
export function probeThermo({ L = 0.9, title = 'NHIỆT KẾ' } = {}) {
  const obj = new THREE.Group();
  const stem = disc(0.011, L, P.steel, { rTop: 0.014, seg: 12, crease: 0, edge: false, bevel: 0.004 }); obj.add(stem);
  const collar = disc(0.03, 0.07, P.bakelite, { seg: 16 }); collar.position.y = L; obj.add(collar);
  const head = new THREE.Group(); head.position.y = L + 0.07; head.rotation.x = -0.4; obj.add(head);
  head.add(rbox(0.34, 0.22, 0.09, 0.035, NM.cream));
  const lcd = lcdPlate(0.27, 0.085); lcd.position.set(0, 0.145, 0.046); head.add(lcd);
  const t = decal(title, { h: 0.032, color: '#5a5e64', weight: 800 }); t.position.set(-0.04, 0.055, 0.046); head.add(t);
  const btn = disc(0.016, 0.012, 0xc8553d, { seg: 12, edge: false }); btn.rotation.x = Math.PI / 2; btn.position.set(0.12, 0.055, 0.045); head.add(btn);
  lcd.show('-- °C');
  return { obj, show: (s) => lcd.show(s), top: L + 0.3 };
}

/**
 * Nhiệt kế chất lỏng thuỷ tinh gắn trên bảng chia: thang °C bên trái, K bên phải (cùng vạch).
 * Gốc = TÂM bầu. Bảng bắt đầu từ y = y0b (trên bầu). t ∈ [tMin, tMax]. set(t, now), update(dt), yOf(t).
 */
export function glassThermo({ tMin = -20, tMax = 120, step = 20, minor = 5, L = 1.5, y0b = 0.12, w = 0.36, liquidHex = 0xd2452e } = {}) {
  const obj = new THREE.Group();
  const yA = y0b + 0.1, yB = y0b + L - 0.1;   // vạch tMin … tMax
  const yOf = (t) => yA + ((t - tMin) / (tMax - tMin)) * (yB - yA);
  const board = rbox(w, L, 0.03, 0.015, 0xeee6d2, { crease: 0 }); board.position.set(0, y0b, -0.035); obj.add(board);
  const [c, g] = canvas2d(320, Math.round((320 * L) / w));
  const ppu = c.height / L, Y = (t) => c.height - (yOf(t) - y0b) * ppu, cx = 160;
  g.fillStyle = '#f2ebda'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textBaseline = 'middle';
  for (let t = tMin; t <= tMax + 1e-6; t += minor) {
    const big = Math.abs(t / step - Math.round(t / step)) < 1e-6, y = Y(t);
    g.lineWidth = big ? 4 : 2;
    g.beginPath(); g.moveTo(cx - 18, y); g.lineTo(cx - (big ? 58 : 38), y); g.moveTo(cx + 18, y); g.lineTo(cx + (big ? 58 : 38), y); g.stroke();
    if (big) { g.font = `800 34px ${SANS}`; g.textAlign = 'right'; g.fillText(String(t).replace('-', '−'), cx - 64, y); g.textAlign = 'left'; g.fillStyle = '#2f5a9a'; g.fillText(String(t + 273), cx + 64, y); g.fillStyle = '#2a2d33'; }
  }
  g.font = `900 38px ${SANS}`; g.textAlign = 'center'; g.fillText('°C', 62, 34); g.fillStyle = '#2f5a9a'; g.fillText('K', c.width - 52, 34);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, L - 0.02), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  face.position.set(0, y0b + L / 2, -0.019); face.raycast = () => {}; obj.add(face);
  // ống mao dẫn + bầu
  const tubeL = L + y0b - 0.02;
  const tube = ringSolid(0.008, 0.02, tubeL, P.acrylic, { opacity: 0.3, shadow: false }); tube.renderOrder = 3; obj.add(tube);
  const cap = solid(new THREE.SphereGeometry(0.02, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), P.acrylic, { opacity: 0.3, crease: 0, shadow: false }); cap.position.y = tubeL; obj.add(cap);
  const bulb = solid(new THREE.SphereGeometry(0.045, 20, 14), liquidHex, { crease: 0 }); bulb.scale.y = 1.5; obj.add(bulb);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 1, 10).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: liquidHex }));
  col.raycast = () => {}; obj.add(col);
  // kẹp đồng thau giữ ống trên bảng
  [y0b + 0.25, y0b + L - 0.2].forEach((y) => { const cl = rbox(0.07, 0.03, 0.05, 0.01, P.brass, { crease: 0 }); cl.position.set(0, y, -0.012); obj.add(cl); });
  let cur = tMin, tgt = tMin;
  const place = () => { col.scale.y = Math.max(0.001, yOf(Math.max(tMin - 3, Math.min(tMax + 3, cur)))); };
  place();
  return {
    obj, yOf, top: y0b + L,
    set(t, now = false) { tgt = t; if (now) { cur = t; place(); } },
    update(dt, k = 2.5) { cur += (tgt - cur) * Math.min(1, dt * k); place(); },
    get value() { return cur; },
  };
}

/* ======================================================================
 * HỘP SỐ, CỘT NHIỆT LƯỢNG, DÂY NUNG
 * ====================================================================== */
/**
 * Hộp số đo (joule kế, oát kế, đồng hồ bấm giây…): lcdMeter vỏ kem + (tuỳ chọn) hai cọc nối nằm ngang ở hai góc dưới mặt trước.
 * Trả { obj, show, plus, minus, w, h, d }. Lấy điểm cắm dây bằng tipOf(plus) TRƯỚC ctx.add.
 */
export function meterBox({ title = '', unit = '', w = 0.9, h = 0.36, d = 0.46, posts = false } = {}) {
  const m = lcdMeter({ title, w, h, d, unit });
  let plus = null, minus = null;
  if (posts) {
    plus = post(P.wireRed, 0.8); minus = post(P.wireBlack, 0.8);
    [minus, plus].forEach((p, i) => { p.rotation.x = Math.PI / 2; p.position.set((i ? 1 : -1) * (w / 2 - 0.07), h * 0.2, d / 2); m.obj.add(p); });
  }
  m.show('0');
  return { obj: m.obj, show: m.show, plus, minus, w, h, d };
}

/**
 * Bảng cột 3D (ví dụ Q toả – Q thu, ΔU hai bơm): đế kem, bảng chia đứng phía sau có vạch, mỗi cột một khối màu cao theo giá trị,
 * dải giấy in trên mặt trước đế ghi tên + số. items = [{ name, color }]. set(i, v), setMax(m), draw({ names, text }).
 */
export function qColumns({ items, max = 10, H = 0.85, colW = 0.2, gap = 0.16, unit = '', title = '' } = {}) {
  const obj = new THREE.Group();
  const n = items.length, W = n * colW + (n + 1) * gap, D = 0.34;
  obj.add(rbox(W + 0.1, 0.06, D, 0.025, NM.cream));
  const back = rbox(W + 0.1, H + 0.12, 0.03, 0.015, 0xeee6d2, { crease: 0 }); back.position.set(0, 0.06, -D / 2 + 0.03); obj.add(back);
  const [bc, bg] = canvas2d(512, Math.round((512 * (H + 0.12)) / (W + 0.1)));
  const bt = canvasTex(bc);
  const bFace = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.08, H + 0.1), new THREE.MeshBasicMaterial({ map: bt, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  bFace.position.set(0, 0.06 + (H + 0.12) / 2, -D / 2 + 0.046); bFace.raycast = () => {}; obj.add(bFace);
  let M = max;
  const drawBoard = () => {
    const ch = bc.height, ppu = ch / (H + 0.12), y0 = ch - 0.06 * ppu;
    bg.fillStyle = '#f2ebda'; bg.fillRect(0, 0, 512, ch);
    const stepV = M / 5;
    bg.strokeStyle = '#c9bfa8'; bg.lineWidth = 3; bg.fillStyle = '#4a4f57'; bg.font = `700 34px ${SANS}`; bg.textAlign = 'left'; bg.textBaseline = 'middle';
    for (let k = 0; k <= 5; k++) { const y = y0 - (k / 5) * H * ppu; bg.beginPath(); bg.moveTo(90, y); bg.lineTo(512, y); bg.stroke(); bg.fillText(String(+(k * stepV).toFixed(2)).replace('.', ','), 8, y); }
    if (title || unit) { bg.font = `800 34px ${SANS}`; bg.fillStyle = '#2a2d33'; bg.textAlign = 'right'; bg.fillText(`${title}${unit ? ` (${unit})` : ''}`, 504, 26); }
    bt.needsUpdate = true;
  };
  drawBoard();
  const cols = items.map((it, i) => {
    const x = -W / 2 + gap + colW / 2 + i * (colW + gap);
    const c = rbox(colW, 1, colW * 0.9, 0.02, it.color, { crease: 0 }); c.position.set(x, 0.06, 0.02); c.scale.y = 0.001; obj.add(c);
    return c;
  });
  const [lc, lg] = canvas2d(1024, 200);
  const lt = canvasTex(lc);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.06, (W + 0.06) * 200 / 1024), new THREE.MeshBasicMaterial({ map: lt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  strip.rotation.x = -Math.PI / 2; strip.position.set(0, 0.0005, D / 2 + 0.02 + ((W + 0.06) * 100) / 1024); strip.raycast = () => {};
  const paper = rbox(W + 0.1, 0.006, (W + 0.1) * 200 / 1024 + 0.02, 0.008, P.card, { crease: 0, shadow: false }); paper.position.set(0, -0.006, strip.position.z);
  strip.position.y = 0.002;
  obj.add(paper, strip);
  const vals = items.map(() => 0);
  let last = '';
  const api = {
    obj, W, D,
    set(i, v) { vals[i] = v; cols[i].scale.y = Math.max(0.001, (Math.min(Math.max(v, 0), M * 1.04) / M) * H); },
    setMax(m) { if (m !== M) { M = m; drawBoard(); vals.forEach((v, i) => api.set(i, v)); } },
    draw({ names, text } = {}) {
      const key = JSON.stringify([names, text]); if (key === last) return; last = key;
      lg.fillStyle = '#eeeae0'; lg.fillRect(0, 0, 1024, 200);
      items.forEach((it, i) => {
        const x = ((gap + colW / 2 + i * (colW + gap) + 0.05) / (W + 0.1)) * 1024;
        lg.textAlign = 'center'; lg.textBaseline = 'middle';
        lg.fillStyle = css(it.color, 0, 0.2); lg.font = `800 ${n > 2 ? 44 : 54}px ${SANS}`; lg.fillText((names || [])[i] ?? it.name, x, 58);
        if (text && text[i] != null) { lg.fillStyle = '#2a2d33'; lg.font = `800 ${n > 2 ? 40 : 48}px "JetBrains Mono", monospace`; lg.fillText(text[i], x, 142); }
      });
      lt.needsUpdate = true;
    },
  };
  api.draw({});
  return api;
}

/** Dây nung xoắn ốc (bán kính r, cao h, đứng): đồng sẫm → đỏ cam → vàng khi set(k) tăng, có quầng sáng. Gốc ở đáy. */
export function hcoil({ r = 0.12, h = 0.1, turns = 5, wire = 0.012, glowSize } = {}) {
  const obj = new THREE.Group();
  const pts = [];
  for (let i = 0; i <= turns * 32; i++) { const a = (i / 32) * Math.PI * 2; pts.push(V3(r * Math.cos(a), (i / (turns * 32)) * h, r * Math.sin(a))); }
  const mat = new THREE.MeshBasicMaterial({ color: 0x6a4a3a });
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 32, wire, 8), mat); m.raycast = () => {}; obj.add(m);
  const gl = glow('#ff8a4a', glowSize ?? r * 5); gl.position.y = h / 2; obj.add(gl);
  const dim = new THREE.Color(0x6a4a3a), hot = new THREE.Color(0xff6a2a), white = new THREE.Color(0xffd28a);
  let cur = 0, tgt = 0;
  return {
    obj, ends: [pts[0], pts[pts.length - 1]],
    set(k) { tgt = Math.max(0, Math.min(1, k)); },
    update(dt) { cur += (tgt - cur) * Math.min(1, dt * 2.5); mat.color.copy(dim).lerp(hot, Math.min(1, cur * 1.3)); if (cur > 0.75) mat.color.lerp(white, (cur - 0.75) * 1.2); gl.set(cur * 0.8); },
    get level() { return cur; },
  };
}

/** Viên nước đá: hộp bo góc trong mờ xanh nhạt, vệt sáng. Gốc ở TÂM. a = cạnh (đơn vị cảnh). */
export function iceCube(a = 0.2) {
  const g = new THREE.Group();
  const b = rbox(a, a, a, a * 0.2, NM.ice, { opacity: 0.7, shadow: false, crease: 30 });
  b.position.y = -a / 2; b.renderOrder = 4; g.add(b);
  const hi = new THREE.Mesh(new THREE.PlaneGeometry(a * 0.5, a * 0.12), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7, depthWrite: false }));
  hi.position.set(-a * 0.12, a * 0.2, a / 2 + 0.002); hi.rotation.z = 0.5; hi.raycast = () => {}; g.add(hi);
  return g;
}

/* ======================================================================
 * ẤM SIÊU TỐC THÂN KÍNH
 * ====================================================================== */
/**
 * Ấm siêu tốc thân thuỷ tinh (thấy nước bên trong — không cần mặt cắt): đế nguồn bakelit có màn LCD + đèn báo, đáy thép có mâm nhiệt
 * (vòng nung đỏ dần), thân kính có vạch lít, nắp + núm, quai bakelit bên trái, mỏ rót bên phải. Gốc ở đáy đế.
 * K = đơn vị cảnh / cm. setL(lít), setColor(c), heat(k), update(dt), show(text) màn hình đế. Trả thêm floorY, topY(), spout (điểm mỏ).
 */
export function glassKettle({ R = 0.5, H = 1.15, K = 0.065, maxL = 1.7 } = {}) {
  const obj = new THREE.Group();
  const bh = 0.12;
  obj.add(disc(R + 0.08, bh, P.bakelite, { bevel: 0.03, seg: 48 }));
  const lcd = lcdPlate(0.3, 0.08); lcd.position.set(0, bh * 0.5, R + 0.081); obj.add(lcd);
  const led = glow('#ff6a4a', 0.1); led.position.set(R * 0.6, bh * 0.55, R + 0.06); obj.add(led);
  const body = new THREE.Group(); body.position.y = bh; obj.add(body);
  const fh = 0.1;   // đáy thép
  body.add(disc(R, fh, P.steel, { bevel: 0.015, seg: 48 }));
  const coil = hcoil({ r: R * 0.55, h: 0.012, turns: 3, wire: 0.012, glowSize: R * 2.2 }); coil.obj.position.y = fh; body.add(coil.obj);
  const plate = disc(R - 0.02, 0.012, 0x9aa3ab, { seg: 48, edge: false }); plate.position.y = fh + 0.014; body.add(plate);
  const gw = R - 0.012;
  const glass = ringSolid(gw - 0.016, gw, H - fh - 0.06, P.acrylic, { opacity: 0.2, shadow: false }); glass.position.y = fh; glass.renderOrder = 3;
  glass.traverse((m) => { if (m.material) m.material.depthWrite = false; }); body.add(glass);
  const collar = ringSolid(gw - 0.02, R + 0.005, 0.06, P.steel); collar.position.y = H - 0.06; body.add(collar);
  const lidM = disc(R + 0.01, 0.06, P.bakelite, { bevel: 0.02, seg: 48 }); lidM.position.y = H; body.add(lidM);
  const knob = disc(0.06, 0.06, P.bakelite, { seg: 20, rTop: 0.045 }); knob.position.y = H + 0.06; body.add(knob);
  // quai: khung bakelit chữ C bên trái, hai chân ôm thân
  const hp = [V3(-R, 0.25, 0), V3(-R - 0.2, 0.32, 0), V3(-R - 0.24, H * 0.55, 0), V3(-R - 0.2, H - 0.1, 0), V3(-R, H - 0.05, 0)];
  body.add(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp, false, 'centripetal'), 40, 0.045, 12), P.bakelite, { crease: 0 }));
  [0.25, H - 0.05].forEach((y) => { const m = rbox(0.07, 0.1, 0.11, 0.02, P.bakelite); m.position.set(-R + 0.01, y - 0.05, 0); body.add(m); });
  // mỏ rót bên phải ở đỉnh
  const sp = solid(new THREE.CylinderGeometry(0.05, 0.09, 0.16, 16, 1, true).rotateZ(-0.9).translate(R + 0.05, H - 0.07, 0), P.steel, { crease: 0, side: THREE.DoubleSide });
  body.add(sp);
  // vạch lít in trên kính (phía trước – trái)
  const rIn = gw - 0.02, rCm = rIn / K, Lpy = (Math.PI * rCm * rCm) / K / 1000;   // lít / đơn vị cảnh
  const y0 = fh + 0.03;
  const marks = [];
  for (let l = 0.25; l <= maxL + 1e-6; l += 0.25) { const big = Math.abs(l * 2 - Math.round(l * 2)) < 1e-6; marks.push([y0 + l / Lpy, big ? `${String(l).replace('.', ',')}` : '', big]); }
  marks.push([y0 + (maxL + 0.15) / Lpy, 'L', false]);
  body.add(scaleBand(gw + 0.002, H - 0.06 - y0, y0, marks.filter(([y]) => y < H - 0.07), { th0: -1.25, thL: 0.7 }));
  const liq = liquid(rIn - 0.003); body.add(liq.obj);
  let Lv = 0;
  const api = {
    obj, body, R, H, bh, floorY: bh + y0, liq, coil, spout: V3(R + 0.13, bh + H - 0.02, 0),
    setL(v) { Lv = v; liq.set(y0, Math.min(H - 0.08 - y0, v / Lpy)); },
    get L() { return Lv; },
    topY() { return bh + liq.top; },
    setColor(c) { liq.color(c); },
    heat(k) { coil.set(k); led.set(k > 0.01 ? 0.9 : 0); },
    update(dt) { coil.update(dt); },
    show: (s) => lcd.show(s),
  };
  api.setL(1); lcd.show('25 °C');
  return api;
}

/* ======================================================================
 * QUẠT BÀN
 * ====================================================================== */
/** Quạt bàn: đế tròn có phím, trụ, động cơ, lồng nan thép, 3 cánh xanh. Thổi theo +x. Gốc ở đáy; hub = độ cao trục. spin(dt, on). */
export function deskFan({ hub = 1.0, R = 0.3 } = {}) {
  const obj = new THREE.Group();
  obj.add(disc(0.26, 0.07, NM.cream, { bevel: 0.025, seg: 32 }));
  [-0.07, 0, 0.07].forEach((x, i) => { const k = rbox(0.045, 0.025, 0.05, 0.01, i ? P.bakelite : 0x3f9a5c, { crease: 0 }); k.position.set(x, 0.06, 0.17); obj.add(k); });
  const pole = disc(0.025, hub - 0.07, P.steel, { seg: 12, crease: 0 }); pole.position.y = 0.07; obj.add(pole);
  const head = new THREE.Group(); head.position.y = hub; obj.add(head);
  const mot = disc(0.1, 0.24, NM.cream, { bevel: 0.03, seg: 24 }); mot.rotation.z = Math.PI / 2; mot.position.x = 0.02; head.add(mot);
  const blades = new THREE.Group(); blades.position.x = 0.1; head.add(blades);
  const hubM = disc(0.05, 0.05, P.bakelite, { seg: 16 }); hubM.rotation.z = -Math.PI / 2; blades.add(hubM);
  for (let i = 0; i < 3; i++) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0.03); sh.quadraticCurveTo(0.1, R * 0.5, 0.06, R * 0.92); sh.quadraticCurveTo(-0.04, R * 0.95, -0.07, R * 0.6); sh.quadraticCurveTo(-0.05, 0.1, 0, 0.03);
    const b = solid(new THREE.ExtrudeGeometry(sh, { depth: 0.01, bevelEnabled: false }), 0x2f7fc1, { crease: 0 });
    const arm = new THREE.Group(); arm.rotation.x = (i / 3) * Math.PI * 2; b.rotation.y = Math.PI / 2 + 0.3; b.position.x = 0.04; arm.add(b); blades.add(arm);
  }
  // lồng: hai vòng + nan
  [0.02, 0.2].forEach((x) => { const r = solid(new THREE.TorusGeometry(R + 0.02, 0.008, 6, 48), P.steel, { crease: 0, edge: false, shadow: false }); r.rotation.y = Math.PI / 2; r.position.x = x; head.add(r); });
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, pts = [V3(0.02, (R + 0.02) * Math.cos(a), (R + 0.02) * Math.sin(a)), V3(0.24, (R * 0.3) * Math.cos(a), (R * 0.3) * Math.sin(a))];
    const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(pts[0], V3(0.2, (R + 0.02) * Math.cos(a), (R + 0.02) * Math.sin(a))), 2, 0.004, 4), new THREE.MeshBasicMaterial({ color: 0x8a9098 }));
    s.raycast = () => {}; head.add(s); void pts;
  }
  const grill = disc(0.05, 0.02, P.steel, { seg: 16 }); grill.rotation.z = -Math.PI / 2; grill.position.x = 0.21; head.add(grill);
  let w = 0;
  return { obj, head, hub, spin(dt, on) { w += ((on ? 14 : 0) - w) * Math.min(1, dt * 1.5); blades.rotation.x += w * dt; }, get speed() { return w; } };
}

/* ======================================================================
 * BƠM XE ĐẠP (thân trong suốt, nằm ngang)
 * ====================================================================== */
/**
 * Bơm xe đạp thí nghiệm: ống trong suốt nằm ngang (thấy khí + pit-tông), đầu bịt đồng thau + nút cao su ở bên PHẢI,
 * nắp cuối bên trái có lỗ cho cần, cần thép + tay cầm chữ T, hai giá đỡ chữ V. Trục ống dọc x, gốc tại tâm đầu bịt ở độ cao trục.
 * Đơn vị: K = đơn vị cảnh / cm; Rcm bán kính trong, Lcm chiều dài ống. setL(ℓ cm) = chiều dài cột khí.
 * Trả { obj, gas, setL, x(ℓ) (toạ độ x cục bộ của điểm cách đầu bịt ℓ cm), Ro, update(dt, speed) }.
 */
export function bikePump({ Rcm = 1.13, Lcm = 17, K = 0.11, L0 = 16, rodCm = 13, N = 60, y = 0.35 } = {}) {
  const obj = new THREE.Group();
  const axis = new THREE.Group(); axis.position.y = y; axis.rotation.z = Math.PI / 2; obj.add(axis);   // trục cục bộ +y → −x thế giới
  const Ri = Rcm * K, Ro = Ri + 0.022, Lb = Lcm * K;
  const barrel = ringSolid(Ri, Ro, Lb, P.acrylic, { opacity: 0.2, shadow: false }); barrel.renderOrder = 3; barrel.traverse((m) => { if (m.material) m.material.depthWrite = false; }); axis.add(barrel);
  // dải in vạch cm trên ống
  const marks = []; for (let c = 0; c <= Lcm; c++) marks.push([c * K, c % 2 === 0 && c > 0 && c < Lcm ? String(c) : '', c % 2 === 0]);
  axis.add(scaleBand(Ro + 0.002, Lb, 0, marks, { th0: Math.PI - 0.55, thL: 0.75 }));
  const head = disc(Ro + 0.02, 0.12, P.brass, { bevel: 0.02, seg: 32, y0: -0.12 }); axis.add(head);
  const nip = disc(0.035, 0.1, P.brass, { seg: 6, y0: -0.22 }); axis.add(nip);
  const plug = disc(0.042, 0.06, KM.rubber, { seg: 16, y0: -0.28 }); axis.add(plug);
  const end = ringSolid(0.022, Ro + 0.012, 0.05, P.bakelite); end.position.y = Lb; axis.add(end);
  const gasVol = new THREE.Mesh(new THREE.CylinderGeometry(Ri - 0.003, Ri - 0.003, 1, 32).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: KM.gasTint, transparent: true, opacity: 0.22, depthWrite: false }));
  gasVol.raycast = () => {}; gasVol.renderOrder = 2; axis.add(gasVol);
  const gas = gasSim({ shape: 'cyl', N, R: Ri - 0.004, y0: 0, H: L0 * K, r: 0.022, color: KM.air });
  axis.add(gas.obj);
  const piston = new THREE.Group(); axis.add(piston);
  piston.add(disc(Ri - 0.003, 0.08, 0x3a3634, { bevel: 0.01, seg: 32 }));
  const cup = solid(new THREE.TorusGeometry(Ri - 0.008, 0.01, 8, 32), KM.rubber, { crease: 0 }); cup.rotation.x = Math.PI / 2; cup.position.y = 0.02; piston.add(cup);
  const rod = disc(0.018, rodCm * K, P.steel, { seg: 12, crease: 0 }); rod.position.y = 0.08; piston.add(rod);
  const tH = new THREE.Group(); tH.position.y = 0.08 + rodCm * K; piston.add(tH);
  const grip = disc(0.045, 0.5, P.bakelite, { seg: 16, bevel: 0.02, y0: -0.25 }); grip.rotation.x = Math.PI / 2; tH.add(grip);
  // giá đỡ chữ V
  [0.02, Lb - 0.06].forEach((ly) => {
    const blk = rbox(0.12, y - Ro * 0.6, 0.3, 0.02, P.wood); blk.position.set(-ly, 0, 0); obj.add(blk);
  });
  let L = L0;
  const api = {
    obj, gas, Ro, Ri, K, y, piston,
    x: (l) => -l * K,
    setL(l) { L = l; const yy = l * K; piston.position.y = yy; gas.setTop(yy); gasVol.scale.y = Math.max(0.001, yy); },
    get L() { return L; },
    update(dt, speed = 1) { gas.update(dt, speed); },
  };
  api.setL(L0);
  return api;
}

/* ======================================================================
 * ĐÁM PHÂN TỬ (InstancedMesh, bóng tô dải sáng)
 * ====================================================================== */
/** N phân tử bán kính r. set(i, x, y, z), flush(), color(i, hex). */
export function molCloud(N, r = 0.05, hex = NM.mol) {
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), molMat(), N);
  mesh.frustumCulled = false; mesh.raycast = () => {};
  const c = new THREE.Color(hex);
  for (let i = 0; i < N; i++) mesh.setColorAt(i, c);
  const M = new THREE.Matrix4();
  return {
    obj: mesh,
    set(i, x, y, z, s = r) { M.makeScale(s, s, s).setPosition(x, y, z); mesh.setMatrixAt(i, M); },
    flush() { mesh.instanceMatrix.needsUpdate = true; },
    color(i, h) { mesh.setColorAt(i, c.setHex(h)); mesh.instanceColor.needsUpdate = true; },
  };
}

/** Giá thí nghiệm nhỏ có kẹp: đế, trụ, tay ngang chìa theo +x dài reach ở độ cao h. Gốc ở tâm đế. clampAt = đầu kẹp (cục bộ). */
export function clampStand({ h = 1.3, reach = 0.4 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(0.36, 0.05, 0.26, 0.02, P.bakelite));
  const col = disc(0.02, h + 0.15, P.steel, { seg: 12, crease: 0 }); col.position.set(-0.1, 0.05, 0); obj.add(col);
  const boss = rbox(0.07, 0.07, 0.07, 0.015, P.yoke); boss.position.set(-0.1, h - 0.035, 0); obj.add(boss);
  const arm = rodX(reach, 0.014, P.steel); arm.position.set(-0.1 + reach / 2, h, 0); obj.add(arm);
  const jaw = rbox(0.07, 0.06, 0.06, 0.015, P.brass); jaw.position.set(-0.1 + reach, h - 0.03, 0); obj.add(jaw);
  return { obj, clampAt: V3(-0.1 + reach, h, 0) };
}

export { tipOf, post, flatText, decal };
