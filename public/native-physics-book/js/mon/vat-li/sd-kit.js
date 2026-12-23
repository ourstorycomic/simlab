// Bộ dụng cụ Chương 6 — Điện từ trường · Sóng điện từ (phong cách "minh hoạ mềm" của mem-kit.js).
// Mọi vật dựng bằng solid / rbox / disc / routeWire; mỗi vật một màu gốc; gốc toạ độ ở ĐÁY giữa, mặt trước hướng +z (trừ khi ghi khác).
// Màu mang nghĩa của chương: điện trường E = đỏ gạch, từ trường B = xanh mực, chiều truyền sóng v = xanh rêu (khác xanh của B cho dễ phân biệt).
import * as THREE from 'three';
import { P, solid, rbox, disc, rodX, ball, decal, flatText, post, lcdPlate, canvas2d, canvasTex, glow, css } from './mem-kit.js';
import { fix, fmt } from './vl-core.js';
import { paperFig } from '../../engine/fig-dom.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SANS = '"Be Vietnam Pro", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
export const SD = {
  E: 0xc8553d, B: 0x2f5a9a, V: 0x3f8a4f, cur: 0xd9a441, electron: 0x2f6fb0,
  cream: 0xd9d4c8, panel: 0xe8e3d6, dark: 0x2e3237, glass: 0xdfe9ec, plastic: 0x5d636b, white: 0xe9e5da,
  skinWarm: P.skin, shirt: 0x4f7cac, pants: 0x3e4a5c, hair: 0x3a2a22, wood: P.wood, lead: 0x6f7378,
};

/* ---------- Định dạng số ---------- */
const SUPD = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
export const pow10 = (n) => `10${String(n).split('').map((c) => SUPD[c]).join('')}`;
/** Bước sóng đọc dễ: km, m, cm, mm, µm, nm, pm, hoặc a·10ⁿ m khi quá nhỏ. */
export function lamTxt(l, sig = 3) {
  const u = [[1e3, 'km'], [1, 'm'], [1e-2, 'cm'], [1e-3, 'mm'], [1e-6, 'µm'], [1e-9, 'nm'], [1e-12, 'pm']];
  if (l < 1e-12 * 0.999) { const n = Math.floor(Math.log10(l)); return `${fix(l / 10 ** n, 1)}·${pow10(n)} m`; }
  for (const [k, s] of u) if (l >= k * 0.9995) return `${fmt(l / k, sig)} ${s}`;
  return `${fmt(l / 1e-12, sig)} pm`;
}
/** Tần số đọc dễ: Hz, kHz, MHz, GHz, THz, hoặc a·10ⁿ Hz. */
export function fTxt(f, sig = 3) {
  const u = [[1e12, 'THz'], [1e9, 'GHz'], [1e6, 'MHz'], [1e3, 'kHz'], [1, 'Hz']];
  if (f >= 1e15) { const n = Math.floor(Math.log10(f)); return `${fix(f / 10 ** n, 1)}·${pow10(n)} Hz`; }
  for (const [k, s] of u) if (f >= k * 0.9995) return `${fmt(f / k, sig)} ${s}`;
  return `${fmt(f, sig)} Hz`;
}
/** a·10ⁿ đơn vị (thời gian µs, s…). */
export function sciTxt(x, d = 2) {
  const n = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  return `${fix(x / 10 ** n, d)}·${pow10(n)}`;
}

/* ---------- Tấm giấy in (canvas) nằm trên bàn / trên giấy ---------- */
/** Tấm giấy w × d nằm ngang, draw(g, W, H) vẽ; redraw(fn) vẽ lại. Gốc ở tâm, đáy y = 0. */
// fig: bản HTML hiện dưới khung mô hình ở điện thoại (engine/fig-dom.js paperFig)
export function paperCard(w, d, { px = 1000, hex = P.card, fig } = {}) {
  const H = Math.round((px * d) / w);
  const [c, g] = canvas2d(px, H); g.textRendering = 'optimizeSpeed';
  const t = canvasTex(c);
  const obj = new THREE.Group();
  obj.add(rbox(w + 0.06, 0.006, d + 0.06, 0.012, hex, { crease: 0, shadow: false }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.008; m.raycast = () => {}; obj.add(m);
  let last = '';
  const toFig = paperFig(obj, c, fig);
  return {
    obj, W: px, H,
    draw(fn, key) { if (key != null && key === last) return; last = key; g.clearRect(0, 0, px, H); g.fillStyle = '#eeeae0'; g.fillRect(0, 0, px, H); fn(g, px, H); t.needsUpdate = true; toFig(); },
  };
}

/** Bảng mặt in (canvas) dán lên một mặt phẳng hướng +z. */
export function panelMesh(w, h, px, draw) {
  const H = Math.round((px * h) / w);
  const [c, g] = canvas2d(px, H);
  draw(g, px, H);
  const t = canvasTex(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  m.raycast = () => {};
  m.redraw = (fn) => { fn(g, px, H); t.needsUpdate = true; };
  return m;
}
/** Màn hình canvas (vẽ lại được), mặt phẳng XY hướng +z. */
export function screenMesh(w, h, px = 512) {
  const H = Math.round((px * h) / w);
  const [c, g] = canvas2d(px, H); g.textRendering = 'optimizeSpeed';
  const t = canvasTex(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.raycast = () => {};
  let last = null;
  m.paint = (fn, key) => { if (key != null && key === last) return; last = key; fn(g, px, H); t.needsUpdate = true; };
  m.W = px; m.H = H;
  return m;
}

/** Núm xoay có vạch chỉ, mặt hướng +z. */
export function knob(r = 0.055, hex = P.bakelite) {
  const g = new THREE.Group();
  const k = disc(r, 0.05, hex, { seg: 22 }); k.rotation.x = Math.PI / 2; g.add(k);
  const skirt = disc(r * 1.25, 0.012, 0x8d9096, { seg: 24, crease: 0 }); skirt.rotation.x = Math.PI / 2; g.add(skirt);
  const mark = rbox(0.008, r * 0.8, 0.006, 0.002, 0xf0ece2, { crease: 0, edge: false, shadow: false }); mark.position.set(0, 0, 0.051); g.add(mark);
  g.turn = (t) => { g.rotation.z = 2.2 - 4.4 * Math.min(1, Math.max(0, t)); };
  return g;
}
/** Cọc nằm ngang ở mặt trước (đầu cắm hướng +z). */
export function frontPost(hex, s = 0.85) { const p = post(hex, s); p.rotation.x = Math.PI / 2; return p; }

/* ---------- Đường sức khép kín có mũi tên chạy vòng ---------- */
/**
 * Vòng đường sức khép kín bán kính r nằm trong mặt phẳng ⊥ trục `axis` (mặc định trục y → vòng nằm ngang).
 * Mũi tên chạy dọc vòng: spin(dt, tốc độ có dấu) — dấu + là chiều quay dương quanh trục (ngược kim đồng hồ khi nhìn từ đầu trục).
 * setK(k) độ đậm 0…1 (0 = ẩn). Màu phẳng như nét vẽ minh hoạ.
 */
export function fieldLoop(r, hex, { tube = 0.013, heads = 4, axis = V(0, 1, 0), dashed = false } = {}) {
  const obj = new THREE.Group();
  const inner = new THREE.Group(); obj.add(inner);
  obj.quaternion.setFromUnitVectors(V(0, 1, 0), axis.clone().normalize());
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex), transparent: true, opacity: 1, depthWrite: true });
  const tg = new THREE.TorusGeometry(r, tube, 8, Math.max(48, Math.round(r * 120)), dashed ? Math.PI * 2 : Math.PI * 2);
  tg.rotateX(Math.PI / 2);
  const ring = new THREE.Mesh(tg, mat); ring.raycast = () => {}; inner.add(ring);
  const hg = new THREE.Group(); inner.add(hg);
  const cones = [];
  for (let i = 0; i < heads; i++) {
    const a = (i / heads) * Math.PI * 2;
    const c = new THREE.Mesh(new THREE.ConeGeometry(tube * 3.4, tube * 9, 14), mat); c.raycast = () => {};
    c.position.set(r * Math.cos(a), 0, -r * Math.sin(a));
    c.userData.a = a; hg.add(c); cones.push(c);
  }
  let dir = 1;
  const orient = () => cones.forEach((c) => { const a = c.userData.a; c.quaternion.setFromUnitVectors(V(0, 1, 0), V(-Math.sin(a), 0, -Math.cos(a)).multiplyScalar(dir)); });
  orient();
  return {
    obj, ring, mat,
    setDir(s) { s = s >= 0 ? 1 : -1; if (s !== dir) { dir = s; orient(); } },
    setK(k) { k = Math.max(0, Math.min(1, k)); mat.opacity = k; obj.visible = k > 0.02; mat.depthWrite = k > 0.9; },
    spin(dt, speed) { hg.rotation.y += dt * speed; },
  };
}

/** Đường sức hở dọc một đường cong (điện trường tĩnh): ống mảnh + 1–2 mũi tên theo chiều vẽ. */
export function fieldLine(curve, hex, { tube = 0.011, heads = [0.5] } = {}) {
  const obj = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex) });
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, tube, 8), mat); m.raycast = () => {}; obj.add(m);
  heads.forEach((u) => {
    const c = new THREE.Mesh(new THREE.ConeGeometry(tube * 3.4, tube * 9, 14), mat); c.raycast = () => {};
    c.position.copy(curve.getPointAt(u)); c.quaternion.setFromUnitVectors(V(0, 1, 0), curve.getTangentAt(u)); obj.add(c);
  });
  return obj;
}

/* ---------- Sóng điện từ: hai dãy vectơ E (đứng) và B (nằm) dọc trục x ---------- */
/**
 * Dãy n vectơ dọc trục x từ x0 tới x1 ở độ cao y: E dựng theo +y, B nằm theo +z (cùng pha → E × B hướng +x).
 * set(fn(x) → giá trị −1…1, ampE, ampB). Đầu mỗi vectơ có hạt tròn → nối lại thành đường sin.
 */
export function waveTrain({ x0 = -2.3, x1 = 2.3, y = 1.0, n = 150, ampE = 0.55, ampB = 0.55, z = 0 } = {}) {
  const obj = new THREE.Group();
  const mk = (geo, hex) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(hex) }), n); m.raycast = () => {}; m.frustumCulled = false; obj.add(m); return m; };
  const stemGeo = new THREE.CylinderGeometry(0.0075, 0.0075, 1, 6).translate(0, 0.5, 0);
  const beadGeo = new THREE.SphereGeometry(0.022, 10, 8);
  const sE = mk(stemGeo, css(SD.E, 1, 0.25)), sB = mk(stemGeo, css(SD.B, 1, 0.3));
  const bE = mk(beadGeo, SD.E), bB = mk(beadGeo, SD.B);
  [sE, sB, bE, bB].forEach((m) => { m.material.color.set(m.material.color); });
  sE.material.color = new THREE.Color(css(SD.E, 1, 0.3)); sB.material.color = new THREE.Color(css(SD.B, 1, 0.35));
  bE.material.color = new THREE.Color(SD.E); bB.material.color = new THREE.Color(SD.B);
  const axis = rodX(x1 - x0 + 0.1, 0.012, 0x4a4f57, { edge: false }); axis.position.set((x0 + x1) / 2, y, z); obj.add(axis);
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), qB = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2), sc = new THREE.Vector3(), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const xs = Array.from({ length: n }, (_, i) => x0 + ((x1 - x0) * i) / (n - 1));
  let aE = ampE, aB = ampB;
  function set(fn, mask) {
    for (let i = 0; i < n; i++) {
      const x = xs[i], on = mask ? mask(x) : 1, v = fn(x) * on;
      const e = v * aE, b = v * aB;
      p.set(x, y, z);
      sc.set(on ? 1 : 0.0001, Math.abs(e) < 1e-4 ? 1e-4 : e, 1); M.compose(p, q.identity(), sc); sE.setMatrixAt(i, M);
      sc.set(on ? 1 : 0.0001, Math.abs(b) < 1e-4 ? 1e-4 : b, 1); M.compose(p, qB, sc); sB.setMatrixAt(i, M);
      p.set(x, y + e, z); sc.setScalar(on ? 1 : 0.0001); M.compose(p, q.identity(), sc); bE.setMatrixAt(i, M);
      p.set(x, y, z + b); M.compose(p, q.identity(), sc); bB.setMatrixAt(i, M);
    }
    [sE, sB, bE, bB].forEach((m) => { m.instanceMatrix.needsUpdate = true; });
    void one;
  }
  return { obj, set, xs, setAmp(e, b) { aE = e; aB = b; }, y, z };
}

/* ---------- Nam châm điện (cuộn dây quanh lõi sắt đứng) ---------- */
/**
 * Lõi sắt đứng ló khỏi cuộn dây; cuộn quấn trên ống nhựa có hai bích, đặt trên đế gỗ có hai cọc ở mép trước.
 * Dây quấn sao cho dòng vào cọc ĐỎ (a) cho B trong lõi hướng LÊN (+y). Trả { obj, a, b, top (đỉnh lõi), coilTop, helix }.
 */
export function electromagnet({ R = 0.24, H = 0.66, rCore = 0.12, coreUp = 0.32, turns = 16 } = {}) {
  const obj = new THREE.Group();
  const baseH = 0.07;
  obj.add(rbox(1.05, baseH, 0.82, 0.03, P.wood));
  // bích dưới + trên, ống lõi
  const y0 = baseH, y1 = baseH + H;
  [y0, y1 - 0.04].forEach((y) => { const f = disc(R + 0.08, 0.04, 0x6d5a45, { seg: 40 }); f.position.y = y; obj.add(f); });
  const bob = disc(R - 0.01, H, 0xcdbf9f, { seg: 36, crease: 0 }); bob.position.y = y0; obj.add(bob);
  // lõi sắt (thép lá ghép, đỉnh phẳng)
  const core = disc(rCore, H + coreUp + 0.02, P.iron, { seg: 32, bevel: 0.015 }); core.position.y = y0; obj.add(core);
  // dây quấn: xoắn ốc nhiều vòng, chiều quay dương quanh +y khi đi lên → dòng a (dưới) → b (trên) cho B hướng lên
  const Rw = R + 0.006, ya = y0 + 0.06, yb = y1 - 0.07, nS = turns * 28;
  const pts = [];
  for (let i = 0; i <= nS; i++) { const u = i / nS, a = Math.PI / 2 + u * turns * Math.PI * 2; pts.push(V(Rw * Math.cos(a), ya + (yb - ya) * u, -Rw * Math.sin(a))); }
  const helix = new THREE.CatmullRomCurve3(pts);
  const coil = solid(new THREE.TubeGeometry(helix, nS, 0.019, 8), P.copper, { crease: 0 }); coil.raycast = () => {}; obj.add(coil);
  // cọc ở mép trước đế + dây ra
  const a = post(P.wireRed, 0.85), b = post(P.wireBlack, 0.85);
  a.position.set(-0.26, baseH, 0.32); b.position.set(0.26, baseH, 0.32); obj.add(a, b);
  const pA = pts[0], pB = pts[pts.length - 1];
  const lead = (p0, p, yUp) => {
    const t = p.position.clone().add(p.userData.tip.clone().multiplyScalar(0.85));
    const path = new THREE.CurvePath();
    const w = [p0, V(p0.x, p0.y, R + 0.12), V(t.x, yUp, R + 0.12), V(t.x, yUp, t.z), t];
    for (let i = 0; i < w.length - 1; i++) path.add(new THREE.LineCurve3(w[i], w[i + 1]));
    return solid(new THREE.TubeGeometry(path, 80, 0.01, 8), P.copper, { crease: 0 });
  };
  obj.add(lead(pA, a, baseH + 0.12), lead(pB, b, baseH + 0.12));
  const lab = decal('NAM CHÂM ĐIỆN', { h: 0.045, color: '#3a2a1a', weight: 800 }); lab.position.set(0, 0.035, 0.412); obj.add(lab);
  return { obj, a, b, top: V(0, y0 + H + coreUp + 0.02, 0), coilTop: y1, helix, R, rCore };
}

/* ---------- Ăng-ten lưỡng cực trên giá ---------- */
/**
 * Hai thanh đồng thẳng đứng (nửa trên / nửa dưới) có quả cầu ở đầu, hộp cấp điện ở giữa trên giá cách điện.
 * Gốc ở đáy giá; tâm ăng-ten ở (0, yc, 0). Trả { obj, yc, half, a, b (cọc ở đế), feed }.
 */
export function dipole({ yc = 1.0, half = 0.55, base = 0.5 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(base, 0.06, base * 0.75, 0.025, P.bakelite));
  const mast = disc(0.03, yc - 0.18, 0x8d949b, { seg: 16, crease: 0 }); mast.position.set(0, 0.06, -0.12); obj.add(mast);
  const arm = rbox(0.06, 0.06, 0.16, 0.015, 0x8d949b); arm.position.set(0, yc - 0.15, -0.07); obj.add(arm);
  const feed = rbox(0.14, 0.18, 0.12, 0.025, SD.cream); feed.position.set(0, yc - 0.09, 0); obj.add(feed);
  [1, -1].forEach((s) => {
    const r = disc(0.022, half - 0.1, P.copper, { seg: 16, crease: 0 });
    if (s > 0) r.position.set(0, yc + 0.09, 0); else { r.rotation.x = Math.PI; r.position.set(0, yc - 0.09, 0); }
    obj.add(r);
    const k = ball(0.05, P.brass); k.position.set(0, yc + s * (half + 0.0), 0); obj.add(k);
  });
  // cáp đồng trục đi dọc cột xuống đế, ra hai cọc trước đế
  const a = post(P.wireRed, 0.75), b = post(P.wireBlack, 0.75);
  a.position.set(-0.11, 0.06, base * 0.26); b.position.set(0.11, 0.06, base * 0.26); obj.add(a, b);
  const cab = new THREE.CurvePath(); const w = [V(0, yc - 0.18, 0.04), V(0, yc - 0.3, 0.04), V(0, 0.1, 0.04), V(0, 0.08, 0.1)];
  for (let i = 0; i < w.length - 1; i++) cab.add(new THREE.LineCurve3(w[i], w[i + 1]));
  obj.add(solid(new THREE.TubeGeometry(cab, 40, 0.016, 8), 0x2a2a2e, { crease: 0 }));
  return { obj, yc, half, a, b, feed };
}

/* ---------- Tụ điện phẳng hai bản tròn NẰM NGANG (bản dưới trên trụ sứ, bản trên treo vào giá phía sau) ---------- */
/**
 * Bản dưới tâm (0, y1, 0), bản trên tâm (0, y1 + gap, 0); điện trường giữa hai bản theo phương y.
 * Hai cọc ở mép TRÁI đế (A nối bản dưới, B nối bản trên), dây đồng cứng đi ở phía trái nên không che khe giữa hai bản.
 */
export function capPlates({ R = 0.55, gap = 0.5, y1 = 0.55, postHex = 0x8d949b } = {}) {
  const obj = new THREE.Group();
  const bh = 0.06;
  obj.add(rbox(2 * R + 0.75, bh, 2 * R + 0.45, 0.03, P.wood));
  const plate = (y) => { const g = new THREE.Group(); g.add(disc(R, 0.035, P.alu, { seg: 64, bevel: 0.01, y0: -0.0175 })); g.position.y = y; obj.add(g); return g; };
  const lo = plate(y1), hi = plate(y1 + gap);
  // trụ sứ đỡ bản dưới
  const pil = disc(0.06, y1 - bh - 0.02, P.ceramic, { seg: 20 }); pil.position.y = bh; obj.add(pil);
  for (let i = 0; i < 3; i++) { const r = disc(0.085, 0.02, P.ceramic, { seg: 20, crease: 0 }); r.position.y = bh + 0.08 + i * ((y1 - bh - 0.2) / 2); obj.add(r); }
  // giá phía sau: trụ thép, khớp, tay ngang, đoạn sứ treo bản trên
  const zS = -R - 0.13, top = y1 + gap + 0.2;
  const col = disc(0.026, top - bh, P.steel, { seg: 16, crease: 0 }); col.position.set(0, bh, zS); obj.add(col);
  const boss = rbox(0.09, 0.09, 0.09, 0.02, P.yoke); boss.position.set(0, top - 0.09, zS); obj.add(boss);
  const arm = disc(0.022, R + 0.13, P.steel, { seg: 14, crease: 0 }); arm.rotation.x = Math.PI / 2; arm.position.set(0, top - 0.045, zS); obj.add(arm);
  const hang = disc(0.04, top - 0.045 - (y1 + gap) - 0.02, P.ceramic, { seg: 16 }); hang.position.set(0, y1 + gap + 0.02, 0); obj.add(hang);
  // hai cọc ở mép trái đế
  const a = post(postHex, 0.8), b = post(postHex, 0.8);
  const xP = -R - 0.25;
  a.position.set(xP, bh, -0.12); b.position.set(xP, bh, 0.18); obj.add(a, b);
  const wire = (pts) => { const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1])); obj.add(solid(new THREE.TubeGeometry(path, 60, 0.012, 8), P.copper, { crease: 0 })); };
  const tip = (p) => p.position.clone().add(p.userData.tip.clone().multiplyScalar(0.8));
  const ta = tip(a), tb = tip(b);
  // tai nối ở mép trái mỗi bản
  [lo, hi].forEach((g) => { const t = rbox(0.1, 0.02, 0.06, 0.008, P.brass, { crease: 0 }); t.position.set(-R - 0.03, -0.01, 0); g.add(t); });
  wire([V(-R - 0.07, y1, 0), V(xP + 0.06, y1, 0), V(xP + 0.06, y1, -0.12), V(xP + 0.06, ta.y + 0.1, -0.12), V(ta.x, ta.y + 0.1, ta.z), ta]);
  wire([V(-R - 0.07, y1 + gap, 0), V(xP - 0.02, y1 + gap, 0), V(xP - 0.02, y1 + gap, 0.18), V(xP - 0.02, tb.y + 0.14, 0.18), V(tb.x, tb.y + 0.14, tb.z), tb]);
  return { obj, a, b, lo, hi, R, gap, y1 };
}

/* ---------- Máy phát (nguồn) để bàn ---------- */
export function generator({ title = 'MÁY PHÁT', sub = '', W = 1.1, H = 0.5, D = 0.6 } = {}) {
  const obj = new THREE.Group();
  const body = rbox(W, H, D, 0.05, SD.cream); body.position.y = 0.03; obj.add(body);
  [-1, 1].forEach((s) => { const f = rbox(0.12, 0.03, D * 0.8, 0.012, P.bakelite, { crease: 0 }); f.position.set(s * (W / 2 - 0.13), 0, 0); obj.add(f); });
  const pan = panelMesh(W - 0.08, H - 0.06, 900, (g, w, h) => {
    g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a4f57'; g.font = `800 ${Math.round(w * 0.038)}px ${SANS}`; g.fillText(title, 30, 50);
    g.font = `600 ${Math.round(w * 0.024)}px ${SANS}`; g.fillStyle = '#7a7d82'; g.fillText(sub, 30, 82);
    g.strokeStyle = '#9a9283'; g.lineWidth = 2; g.strokeRect(24, 100, w * 0.52, h * 0.42);
    g.fillStyle = '#5a5e64'; g.font = `700 ${Math.round(w * 0.022)}px ${SANS}`; g.textAlign = 'center';
    g.fillText('TẦN SỐ', w * 0.66, h * 0.72); g.fillText('BIÊN ĐỘ', w * 0.83, h * 0.72); g.fillText('ĐẦU RA', w * 0.745, h * 0.95);
    g.strokeStyle = '#2f5a9a'; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i <= 80; i++) { const x = w * 0.78 + i * 1.6, y = 52 - 16 * Math.sin((i / 80) * Math.PI * 2); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  });
  pan.position.set(0, 0.03 + H / 2, D / 2 + 0.003); obj.add(pan);
  const screen = lcdPlate(W * 0.46, 0.15); screen.position.set(-W / 2 + 0.04 + W * 0.27, 0.03 + H * 0.52, D / 2 + 0.006); obj.add(screen);
  const kF = knob(0.055), kU = knob(0.055); kF.position.set(W * 0.16, 0.03 + H * 0.66, D / 2 + 0.03); kU.position.set(W * 0.33, 0.03 + H * 0.66, D / 2 + 0.03); obj.add(kF, kU);
  const pwr = disc(0.022, 0.02, 0x4f9a5b, { seg: 12, crease: 0 }); pwr.rotation.x = Math.PI / 2; pwr.position.set(-W / 2 + 0.08, 0.13, D / 2 + 0.005); obj.add(pwr);
  const a = frontPost(P.wireRed), b = frontPost(P.wireBlack);
  a.position.set(W * 0.17, 0.14, D / 2); b.position.set(W * 0.32, 0.14, D / 2); obj.add(a, b);
  [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { const v = rbox(0.005, 0.03, D * 0.5, 0.002, 0x8d8a82, { crease: 0, edge: false, shadow: false }); v.position.set(s * (W / 2 + 0.001), 0.16 + i * 0.07, 0); obj.add(v); } });
  return { obj, a, b, screen, kF, kU, pwr, W, H, D };
}

/* ---------- Điện thoại di động đứng trên giá ---------- */
/** Điện thoại (vỏ, viền, màn hình canvas, camera, loa) dựng nghiêng trên giá đỡ nhỏ. Mặt màn hình hướng +z. */
export function phone({ hex = 0x3b4048, w = 0.3, h = 0.6 } = {}) {
  const obj = new THREE.Group();
  const stand = new THREE.Group(); obj.add(stand);
  stand.add(rbox(w * 0.9, 0.03, 0.26, 0.012, 0x8d949b));
  const lip = rbox(w * 0.9, 0.06, 0.03, 0.01, 0x8d949b); lip.position.set(0, 0.02, 0.1); stand.add(lip);
  const back = rbox(w * 0.6, h * 0.55, 0.03, 0.01, 0x8d949b); back.position.set(0, 0.02, -0.06); back.rotation.x = -0.28; stand.add(back);
  const body = new THREE.Group(); body.position.set(0, 0.04, 0.06); body.rotation.x = -0.2; obj.add(body);
  body.add(rbox(w, h, 0.04, 0.04, hex));
  const scr = screenMesh(w - 0.03, h - 0.06, 360); scr.position.set(0, h / 2, 0.0205); body.add(scr);
  const cam = disc(0.009, 0.004, 0x111111, { seg: 10, edge: false, crease: 0, shadow: false }); cam.rotation.x = Math.PI / 2; cam.position.set(0, h - 0.018, 0.021); body.add(cam);
  return { obj, body, scr, w, h };
}
/** Vẽ màn hình điện thoại: kiểu 'call' (cuộc gọi đến), 'calling' (đang gọi), 'off', 'tv'. */
export function paintPhone(scr, mode, name = 'Bạn Minh', t = 0) {
  scr.paint((g, W, H) => {
    if (mode === 'off') { g.fillStyle = '#121418'; g.fillRect(0, 0, W, H); return; }
    const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#2c4a6e'); grd.addColorStop(1, '#16273c');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = '#dfe9f3'; g.textAlign = 'center'; g.font = `600 ${W * 0.07}px ${SANS}`;
    g.fillText(mode === 'call' ? 'Cuộc gọi đến' : 'Đang gọi…', W / 2, H * 0.14);
    g.font = `800 ${W * 0.1}px ${SANS}`; g.fillText(name, W / 2, H * 0.24);
    const r = W * 0.17 * (1 + 0.06 * Math.sin(t * 8));
    g.fillStyle = '#8fb3d9'; g.beginPath(); g.arc(W / 2, H * 0.45, r, 0, 7); g.fill();
    g.fillStyle = '#2c4a6e'; g.beginPath(); g.arc(W / 2, H * 0.42, r * 0.38, 0, 7); g.fill(); g.beginPath(); g.ellipse(W / 2, H * 0.53, r * 0.62, r * 0.36, 0, Math.PI, 0); g.fill();
    if (mode === 'call') {
      g.fillStyle = '#4f9a5b'; g.beginPath(); g.arc(W * 0.7, H * 0.82, W * 0.09, 0, 7); g.fill();
      g.fillStyle = '#c8553d'; g.beginPath(); g.arc(W * 0.3, H * 0.82, W * 0.09, 0, 7); g.fill();
    } else { g.fillStyle = '#c8553d'; g.beginPath(); g.arc(W * 0.5, H * 0.82, W * 0.09, 0, 7); g.fill(); }
    // vạch sóng góc trên
    g.fillStyle = '#dfe9f3'; for (let i = 0; i < 4; i++) g.fillRect(W * 0.08 + i * W * 0.04, H * 0.05 - i * H * 0.008, W * 0.025, H * 0.008 * (i + 1) + 4);
  }, `${mode}|${name}|${Math.round(t * 8) % 12}`);
}

/* ---------- Người (mô hình minh hoạ) ---------- */
/**
 * Người đứng / ngồi kiểu tượng minh hoạ: đầu có tóc, mắt, mũi; thân áo, tay áo, cánh tay, bàn tay, quần, giày.
 * Gốc ở chân (đứng) hoặc ở mặt ghế (ngồi). Quay mặt về +z. Cao ~1,25 khi đứng (s = 1).
 */
export function person({ seated = false, shirt = SD.shirt, pants = SD.pants, hair = SD.hair, skin = P.skin } = {}) {
  const obj = new THREE.Group();
  const parts = { skin: [], shirt: [], pants: [], hair: [] };
  const add = (m, k) => { obj.add(m); if (k) parts[k].push(m); return m; };
  const hipY = seated ? 0.06 : 0.56;
  // chân
  [-1, 1].forEach((s) => {
    if (seated) {
      const th = rbox(0.13, 0.12, 0.42, 0.05, pants); th.position.set(s * 0.08, 0.0, 0.17); add(th, 'pants');
      const sh = rbox(0.11, 0.45, 0.12, 0.045, pants); sh.position.set(s * 0.08, -0.45, 0.33); add(sh, 'pants');
      const shoe = rbox(0.12, 0.07, 0.2, 0.03, 0x2b2b2e); shoe.position.set(s * 0.08, -0.5, 0.37); add(shoe);
    } else {
      const leg = disc(0.065, 0.5, pants, { seg: 16, rTop: 0.072, bevel: 0.02 }); leg.position.set(s * 0.08, 0.05, 0); add(leg, 'pants');
      const shoe = rbox(0.12, 0.07, 0.22, 0.03, 0x2b2b2e); shoe.position.set(s * 0.08, 0, 0.04); add(shoe);
    }
  });
  // thân
  const hips = rbox(0.3, 0.12, 0.18, 0.05, pants); hips.position.set(0, hipY, 0); add(hips, 'pants');
  const torso = rbox(0.34, 0.42, 0.2, 0.08, shirt); torso.position.set(0, hipY + 0.1, 0); add(torso, 'shirt');
  const collar = disc(0.06, 0.04, shirt, { seg: 16 }); collar.position.set(0, hipY + 0.52, 0); add(collar, 'shirt');
  const neck = disc(0.045, 0.06, skin, { seg: 16, crease: 0 }); neck.position.set(0, hipY + 0.53, 0); add(neck, 'skin');
  // đầu
  const head = solid(new THREE.SphereGeometry(0.13, 28, 20), skin, { crease: 0 }); head.scale.set(1, 1.1, 1); head.position.set(0, hipY + 0.71, 0); add(head, 'skin');
  const hairG = solid(new THREE.SphereGeometry(0.137, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, { crease: 0 }); hairG.scale.set(1, 1.1, 1); hairG.position.copy(head.position); hairG.rotation.x = -0.35; add(hairG, 'hair');
  [-1, 1].forEach((s) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: 0x2a2320 })); e.position.set(s * 0.045, hipY + 0.73, 0.122); obj.add(e);
    const ear = solid(new THREE.SphereGeometry(0.03, 12, 8), skin, { crease: 0 }); ear.scale.set(0.5, 1, 0.8); ear.position.set(s * 0.13, hipY + 0.71, 0); add(ear, 'skin');
  });
  const nose = solid(new THREE.SphereGeometry(0.02, 10, 8), skin, { crease: 0, edge: false }); nose.position.set(0, hipY + 0.69, 0.135); add(nose, 'skin');
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 16, Math.PI), new THREE.MeshBasicMaterial({ color: 0x7a3b2e })); mouth.rotation.z = Math.PI; mouth.position.set(0, hipY + 0.655, 0.122); obj.add(mouth);
  // tay
  [-1, 1].forEach((s) => {
    const sl = disc(0.065, 0.2, shirt, { seg: 16, bevel: 0.02 }); sl.rotation.z = Math.PI + s * 0.12; sl.position.set(s * 0.21, hipY + 0.5, 0); add(sl, 'shirt');
    const arm = disc(0.045, 0.24, skin, { seg: 14, crease: 0 }); arm.rotation.z = Math.PI + s * 0.12; arm.position.set(s * 0.235, hipY + 0.32, 0); add(arm, 'skin');
    const hand = solid(new THREE.SphereGeometry(0.05, 14, 10), skin, { crease: 0 }); hand.scale.set(0.8, 1.15, 0.6); hand.position.set(s * 0.265, hipY + 0.06, 0); add(hand, 'skin');
  });
  obj.userData.parts = parts;
  obj.userData.headY = hipY + 0.71;
  return obj;
}

/* ---------- Đĩa radar ---------- */
/** Chảo parabol trên trục quay (mâm + cột + khớp nghiêng), loa thu phát ở tiêu điểm có 3 thanh giằng. Mặt chảo hướng +z khi tilt = 0. */
export function radarDish({ R = 0.55, depth = 0.22 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(0.9, 0.12, 0.9, 0.04, 0xb8b2a6));
  const ped = disc(0.12, 0.55, 0x8d949b, { seg: 24, rTop: 0.09 }); ped.position.y = 0.12; obj.add(ped);
  const turn = new THREE.Group(); turn.position.y = 0.67; obj.add(turn);
  turn.add(disc(0.16, 0.06, 0x6f767e, { seg: 28 }));
  [-1, 1].forEach((s) => { const y = rbox(0.05, 0.36, 0.12, 0.015, 0x8d949b); y.position.set(s * 0.15, 0.06, 0); turn.add(y); });
  const tilt = new THREE.Group(); tilt.position.y = 0.36; turn.add(tilt);
  const ax = rodX(0.36, 0.03, 0x6f767e); tilt.add(ax);
  const pts = [];
  for (let i = 0; i <= 20; i++) { const r = (R * i) / 20; pts.push(new THREE.Vector2(Math.max(r, 0.001), (depth * r * r) / (R * R))); }
  for (let i = 20; i >= 0; i--) { const r = (R * i) / 20; pts.push(new THREE.Vector2(Math.max(r, 0.001), (depth * r * r) / (R * R) - 0.025)); }
  const dish = solid(new THREE.LatheGeometry(pts, 48), 0xe7e1d2, { crease: 60, side: THREE.DoubleSide });
  dish.rotation.x = Math.PI / 2; dish.position.z = 0.03; tilt.add(dish);
  // loa ở tiêu điểm (f = R²/(4·depth))
  const fz = (R * R) / (4 * depth) + 0.03;
  const horn = disc(0.05, 0.12, 0x6f767e, { seg: 16, rTop: 0.03 }); horn.rotation.x = -Math.PI / 2; horn.position.z = fz + 0.06; tilt.add(horn);
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + Math.PI / 2, rim = V(R * 0.92 * Math.cos(a), R * 0.92 * Math.sin(a), depth * 0.85 + 0.03);
    const tip = V(0, 0, fz), d = tip.clone().sub(rim);
    const st = disc(0.008, d.length(), 0x8d949b, { seg: 8, crease: 0, edge: false }); st.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); st.position.copy(rim); tilt.add(st);
  }
  return { obj, turn, tilt, focus: V(0, 0.67 + 0.36, fz), fz };
}

/* ---------- Máy bay chở khách nhỏ (mô hình) ---------- */
/** Thân trụ thon, cánh, đuôi đứng/ngang, động cơ dưới cánh, cửa sổ. Mũi hướng −x. Gốc ở tâm thân. */
export function airplane({ s = 1, hex = 0xe7e3d8, trim = 0x2f5a9a } = {}) {
  const obj = new THREE.Group();
  const L = 1.0 * s, r = 0.07 * s;
  const prof = [[0.001, -L / 2], [r * 0.6, -L / 2 + 0.05 * s], [r, -L / 2 + 0.16 * s], [r, L / 2 - 0.22 * s], [r * 0.45, L / 2 - 0.02 * s], [0.001, L / 2]].map(([a, b]) => new THREE.Vector2(a, b));
  const body = solid(new THREE.LatheGeometry(prof, 28), hex, { crease: 70 }); body.rotation.z = Math.PI / 2; obj.add(body);
  const stripe = rodX(L * 0.62, r * 1.01, trim, { edge: false }); stripe.scale.set(1, 0.28, 1); stripe.position.set(0.02 * s, -r * 0.3, 0); obj.add(stripe);
  const wing = rbox(0.24 * s, 0.018 * s, 0.95 * s, 0.008, hex); wing.position.set(0.0, -0.035 * s, 0); obj.add(wing);
  const tail = rbox(0.12 * s, 0.014 * s, 0.36 * s, 0.006, hex); tail.position.set(0.42 * s, 0.0, 0); obj.add(tail);
  const fin = rbox(0.14 * s, 0.17 * s, 0.016 * s, 0.006, trim); fin.position.set(0.43 * s, 0.02 * s, 0); obj.add(fin);
  [-1, 1].forEach((k) => { const e = rodX(0.14 * s, 0.03 * s, 0x8d949b); e.position.set(-0.04 * s, -0.07 * s, k * 0.22 * s); obj.add(e); });
  for (let i = 0; i < 7; i++) [-1, 1].forEach((k) => { const w = new THREE.Mesh(new THREE.CircleGeometry(0.011 * s, 10), new THREE.MeshBasicMaterial({ color: 0x2e3237 })); w.position.set(-0.24 * s + i * 0.075 * s, 0.022 * s, k * (r + 0.001)); if (k < 0) w.rotation.y = Math.PI; obj.add(w); });
  const cock = new THREE.Mesh(new THREE.SphereGeometry(0.03 * s, 12, 8, 0, Math.PI), new THREE.MeshBasicMaterial({ color: 0x2e3237 })); cock.position.set(-0.44 * s, 0.03 * s, 0); cock.rotation.y = -Math.PI / 2; cock.scale.set(1, 0.5, 1); obj.add(cock);
  return obj;
}

/* ---------- Lò vi sóng để bàn (nhỏ) ---------- */
export function microwaveSmall({ W = 0.95, H = 0.55, D = 0.62 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(W, H, D, 0.04, 0xd9d4c8));
  const door = rbox(W * 0.68, H - 0.08, 0.03, 0.02, 0x3a3e44); door.position.set(-W * 0.14, 0.04, D / 2); obj.add(door);
  const win = screenMesh(W * 0.5, H - 0.2, 300);
  win.paint((g, w, h) => { g.fillStyle = '#20252b'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a414a'; for (let y = 6; y < h; y += 12) for (let x = 6; x < w; x += 12) { g.beginPath(); g.arc(x, y, 3.4, 0, 7); g.fill(); } });
  win.position.set(-W * 0.17, H / 2, D / 2 + 0.032); obj.add(win);
  const handle = rbox(0.03, H * 0.6, 0.05, 0.012, 0x8d949b); handle.position.set(W * 0.17, H * 0.2, D / 2 + 0.03); obj.add(handle);
  const pan = panelMesh(W * 0.24, H - 0.1, 200, (g, w, h) => {
    g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = '#e8e3d6'; g.fillRect(18 + c * 58, h * 0.34 + r * 54, 46, 38); }
  });
  pan.position.set(W * 0.36, H / 2, D / 2 + 0.003); obj.add(pan);
  const lcd = lcdPlate(W * 0.2, 0.08); lcd.position.set(W * 0.36, H * 0.82, D / 2 + 0.006); obj.add(lcd); lcd.show('2,45 GHz');
  return { obj, lcd };
}

/* ---------- Bộ phát Wi-Fi ---------- */
export function router() {
  const obj = new THREE.Group();
  obj.add(rbox(0.7, 0.12, 0.42, 0.05, 0x3a3e44));
  for (let i = 0; i < 5; i++) { const l = disc(0.012, 0.006, i < 3 ? 0x4f9a5b : 0xd9a441, { seg: 10, edge: false, crease: 0, shadow: false }); l.rotation.x = Math.PI / 2; l.position.set(-0.2 + i * 0.07, 0.07, 0.211); obj.add(l); }
  [-0.26, 0, 0.26].forEach((x, k) => { const a = disc(0.022, 0.48, 0x2e3237, { seg: 12, rTop: 0.016 }); a.position.set(x, 0.1, -0.16); a.rotation.z = (k - 1) * 0.2; obj.add(a); });
  const t = decal('Wi-Fi', { h: 0.05, color: '#dfe3e8', weight: 700 }); t.position.set(0.2, 0.06, 0.212); obj.add(t);
  return obj;
}

/* ---------- Đài FM (radio để bàn) ---------- */
export function radioSet() {
  const obj = new THREE.Group();
  obj.add(rbox(0.9, 0.48, 0.34, 0.05, 0xa8743f));
  const grill = screenMesh(0.38, 0.32, 256);
  grill.paint((g, w, h) => { g.fillStyle = '#5a4630'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b2d1f'; for (let y = 8; y < h; y += 14) for (let x = 8 + ((y / 14) % 2) * 7; x < w; x += 14) { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); } });
  grill.position.set(-0.2, 0.25, 0.171); obj.add(grill);
  const dial = screenMesh(0.36, 0.12, 360);
  dial.paint((g, w, h) => {
    g.fillStyle = '#efe6cf'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a2a1a'; g.font = `700 22px ${MONO}`; g.textAlign = 'center';
    [88, 92, 96, 100, 104, 108].forEach((v, i) => { const x = 24 + i * 62; g.fillRect(x - 1, h * 0.55, 2, h * 0.3); g.fillText(String(v), x, h * 0.42); });
    g.fillText('MHz', w - 30, h * 0.92);
  });
  dial.position.set(0.2, 0.33, 0.171); obj.add(dial);
  const needle = rbox(0.008, 0.11, 0.004, 0.002, 0xc8553d, { crease: 0, edge: false, shadow: false }); needle.position.set(0.2, 0.275, 0.175); obj.add(needle);
  const k1 = knob(0.04), k2 = knob(0.04); k1.position.set(0.12, 0.14, 0.17); k2.position.set(0.3, 0.14, 0.17); obj.add(k1, k2);
  const ant = disc(0.012, 0.85, 0x9aa1a8, { seg: 10, rTop: 0.007, crease: 0 }); ant.position.set(0.38, 0.45, -0.1); ant.rotation.z = -0.35; obj.add(ant);
  const tip = ball(0.016, 0x9aa1a8); tip.position.set(0.38 + Math.sin(0.35) * 0.85, 0.45 + Math.cos(0.35) * 0.85, -0.1); obj.add(tip);
  const handle = rbox(0.6, 0.04, 0.05, 0.02, 0x3a2a1a); handle.position.set(-0.05, 0.5, 0); obj.add(handle);
  // vạch f trên mặt số: x_px = 24 + (f − 88)/4 · 62 trên canvas 360 px rộng 0,36 → 1 px = 0,001
  return { obj, needle, setF(fMHz) { const f = Math.max(86, Math.min(108, fMHz)); needle.position.x = 0.2 - 0.18 + (24 + ((f - 88) / 4) * 62) * 0.001; } };
}

/* ---------- Đồng hồ đếm tần số / thời gian (máy đo để bàn) ---------- */
export function counter({ title = 'MÁY ĐẾM TẦN SỐ', w = 1.0 } = {}) {
  const obj = new THREE.Group();
  const H = 0.36, D = 0.5;
  const b = rbox(w, H, D, 0.04, SD.cream); b.position.y = 0.02; obj.add(b);
  const pan = panelMesh(w - 0.06, H - 0.06, 800, (g, ww) => { g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, ww, 400); g.fillStyle = '#4a4f57'; g.font = `800 34px ${SANS}`; g.fillText(title, 28, 46); });
  pan.position.set(0, 0.02 + H / 2, D / 2 + 0.003); obj.add(pan);
  const lcd = lcdPlate(w * 0.82, 0.16); lcd.position.set(0, 0.02 + H * 0.4, D / 2 + 0.006); obj.add(lcd);
  [-1, 1].forEach((s) => { const f = rbox(0.1, 0.025, D * 0.8, 0.01, P.bakelite, { crease: 0 }); f.position.set(s * (w / 2 - 0.1), 0, 0); obj.add(f); });
  return { obj, lcd };
}

/** Thước dài in vạch trên giấy (canvas) nằm trên bàn, dọc trục x. setScale(Lthực, đơn vị) vẽ lại. */
export function tapeRuler(len = 4.6, { d = 0.26 } = {}) {
  const card = paperCard(len, d, { px: 2000, hex: 0xe9d9a8 });
  function setScale(Lm, unitTxt = 'm', step) {
    card.draw((g, W, H) => {
      g.fillStyle = '#f2e2a8'; g.fillRect(0, 0, W, H);
      const st = step ?? (() => { const r = Lm / 10, e = 10 ** Math.floor(Math.log10(r)); for (const k of [1, 2, 5, 10]) if (k * e >= r) return k * e; return 10 * e; })();
      const n = Math.round(Lm / st);
      g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'center';
      for (let i = 0; i <= n * 5; i++) {
        const x = 10 + ((W - 20) * (i * st / 5)) / Lm; if (x > W - 4) break;
        const big = i % 5 === 0; g.lineWidth = big ? 4 : 2;
        g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H * (big ? 0.42 : 0.22)); g.stroke();
        if (big) { g.font = `700 ${H * 0.3}px ${MONO}`; g.fillText(String(+(i / 5 * st).toPrecision(4)).replace('.', ','), x, H * 0.78); }
      }
      g.textAlign = 'right'; g.font = `800 ${H * 0.3}px ${SANS}`; g.fillText(unitTxt, W - 14, H * 0.78);
    }, `${Lm}|${unitTxt}`);
  }
  return { obj: card.obj, setScale };
}
