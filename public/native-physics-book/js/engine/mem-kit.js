// BỘ CÔNG CỤ "MINH HOẠ MỀM" — dùng từ Chương 3 (người dùng chọn 2026-11-28, học theo phòng thí nghiệm ảo studentintelligence.ai/labs).
// Bí quyết của phong cách đó (họ vẽ bằng SVG, ở đây dịch sang shader Three.js):
//  1. Mỗi vật chỉ có MỘT màu gốc; mọi sắc độ suy ra từ nó: mặt trên pha 28 % trắng, mặt bên chia đúng 4 dải sáng
//     (pha 24 % đen · 12 % đen · màu gốc · 12 % trắng) theo hướng nhìn → tương phản thấp, không loá, không "nhựa".
//  2. Viền ngoài vẽ bằng chính màu đó pha đen (không dùng một màu mực chung) → vật đỏ viền nâu đỏ, vật đồng viền nâu đồng.
//  3. Mọi khối bo góc / vát mép (RoundedBox, tiện xoay có vát); dây điện là ống cong mềm.
//  4. Không phản chiếu môi trường, không bóng loáng; bóng đổ chỉ in xuống giấy / mặt bàn thí nghiệm.
//  5. Số đo hiện trên nhãn viên thuốc nền trắng viền đỏ, chữ đơn cách (0.00 A), có đường dẫn mảnh tới dụng cụ.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { dock, stripView } from './fig-dom.js';

/** Bảng màu gốc (sRGB) — lấy theo phòng thí nghiệm mẫu, chỉnh nhẹ cho hợp nền giấy. */
export const P = {
  bench: 0x3e4248, npole: 0xcf3a2e, spole: 0x3d68b0, brass: 0xc9a04a, copper: 0xc06a35, steel: 0xc8cdd2,
  wood: 0xa8743f, bakelite: 0x34302d, yoke: 0x565c63, wireRed: 0xd23a2f, wireBlack: 0x2d2d30, iron: 0x4a5a53,
  card: 0xeeeae0, face: 0xf6f3ea, cell: 0xc9372c, alu: 0xb9bec4, ceramic: 0xe7e1d2, skin: 0xe2b38c, acrylic: 0xdfe9ec,
};
export const READ = '#c0392b';                 // màu nhãn số đo
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const SANS = '"Be Vietnam Pro", system-ui, sans-serif';

/* ---------- Sắc độ suy ra từ một màu ---------- */
const mixS = (hex, to, k) => {
  const r = ((hex >> 16) & 255) / 255, g = ((hex >> 8) & 255) / 255, b = (hex & 255) / 255;
  return new THREE.Color().setRGB(r + (to - r) * k, g + (to - g) * k, b + (to - b) * k, THREE.SRGBColorSpace);
};
const TONES = new Map();
export function tones(hex) {
  if (!TONES.has(hex)) {
    TONES.set(hex, {
      s0: mixS(hex, 0, 0.24), s1: mixS(hex, 0, 0.12), s2: mixS(hex, 0, 0), s3: mixS(hex, 1, 0.12),
      top: mixS(hex, 1, 0.28), hi: mixS(hex, 0, 0.6), lo: mixS(hex, 0, 0.32), faint: mixS(hex, 0, 0.16),
    });
  }
  return TONES.get(hex);
}
/** Chuỗi CSS của một sắc độ (vẽ canvas cùng tông). */
export const css = (hex, to = 0, k = 0) => '#' + mixS(hex, to, k).getHexString(THREE.SRGBColorSpace);

/* ---------- Vật liệu 4 dải sáng ---------- */
// ánh sáng đặt theo hướng nhìn (trên – trái – trước) như tranh minh hoạ: xoay sách thì vật vẫn sáng cùng một kiểu
export const LIGHT = { value: new THREE.Vector3(-0.55, 0.6, 0.58).normalize() };
const VS = /* glsl */`
varying vec3 vN;
varying vec3 vW;
void main() {
  vN = normalize(normalMatrix * normal);
  vW = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;
const FS = /* glsl */`
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 cTop;
uniform vec3 uL; uniform float uOpacity; uniform float uTopK;
varying vec3 vN;
varying vec3 vW;
vec3 band(float i) { return i < 0.5 ? c0 : (i < 1.5 ? c1 : (i < 2.5 ? c2 : c3)); }
void main() {
  vec3 n = normalize(vN), w = normalize(vW);
  if (!gl_FrontFacing) { n = -n; w = -w; }
  float f = clamp((dot(n, uL) * 0.5 + 0.5) * 4.0, 0.0, 3.999);
  float b = floor(f), fr = f - b;
  float aa = clamp(fwidth(f) * 0.9, 0.0001, 0.5);
  vec3 col = mix(band(b), band(min(b + 1.0, 3.0)), smoothstep(1.0 - aa, 1.0, fr));
  col = mix(col, cTop, smoothstep(0.72, 0.8, w.y) * uTopK);
  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
}`;
const MATS = new Map();
export function softMat(hex, { opacity = 1, topK = 1, side = THREE.FrontSide } = {}) {
  const key = `${hex}|${opacity}|${topK}|${side}`;
  if (MATS.has(key)) return MATS.get(key);
  const t = tones(hex);
  const m = new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: FS, side,
    uniforms: {
      c0: { value: t.s0 }, c1: { value: t.s1 }, c2: { value: t.s2 }, c3: { value: t.s3 }, cTop: { value: t.top },
      uL: LIGHT, uOpacity: { value: opacity }, uTopK: { value: topK },
    },
    transparent: opacity < 1, depthWrite: opacity >= 1,
    polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
  });
  m.userData.shared = true;   // ctx.fadeIn không đụng tới vật liệu dùng chung
  MATS.set(key, m);
  return m;
}

/* ---------- Viền ngoài (vỏ lật mặt, nở theo điểm ảnh màn hình) ---------- */
const RES = { value: new THREE.Vector2(1000, 640) }, WIDTH = { value: 1.2 };
const _v2 = new THREE.Vector2();
const OUT_VS = /* glsl */`
uniform vec2 uRes; uniform float uW;
void main() {
  vec4 c = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * normal);
  vec2 d = (projectionMatrix * vec4(n, 0.0)).xy;
  float l = length(d);
  if (l > 1e-5) d /= l;
  c.xy += d * uW * 2.0 * c.w / uRes;
  gl_Position = c;
}`;
const OUT_FS = /* glsl */`
uniform vec3 uC;
void main() { gl_FragColor = vec4(uC, 1.0);
  #include <colorspace_fragment>
}`;
const OUTS = new Map();
function outMat(color) {
  const key = color.getHex();
  if (!OUTS.has(key)) {
    const m = new THREE.ShaderMaterial({ vertexShader: OUT_VS, fragmentShader: OUT_FS, side: THREE.BackSide, uniforms: { uRes: RES, uW: WIDTH, uC: { value: color } } });
    m.userData.shared = true;
    OUTS.set(key, m);
  }
  return OUTS.get(key);
}
function hullGeo(geo) {
  if (geo.userData.hull) return geo.userData.hull;
  let g = new THREE.BufferGeometry();
  g.setAttribute('position', geo.attributes.position.clone());
  if (geo.index) g.setIndex(geo.index.clone());
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  geo.userData.hull = g;
  return g;
}
const updRes = (r) => { r.getDrawingBufferSize(_v2); RES.value.copy(_v2); WIDTH.value = 1.15 * r.getPixelRatio(); };
export function outline(mesh, hex) {
  const h = new THREE.Mesh(hullGeo(mesh.geometry), outMat(tones(hex).hi));
  h.raycast = () => {};
  h.onBeforeRender = updRes;
  h.castShadow = false;
  mesh.add(h);
  return mesh;
}
const LINES = new Map();
const lineMat = (color, opacity = 1) => {
  const key = `${color.getHex()}|${opacity}`;
  if (!LINES.has(key)) {
    const m = new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity });
    m.userData.shared = true; LINES.set(key, m);
  }
  return LINES.get(key);
};

/**
 * Vật đặc tô 4 dải sáng + viền ngoài + nếp gãy (cạnh gấp > crease độ) cùng tông màu.
 * opacity < 1 cho vật trong (mica): không có viền vỏ, chỉ nếp gãy.
 */
export function solid(geo, hex, { crease = 40, edge = true, opacity = 1, topK = 1, shadow = true, side } = {}) {
  const m = new THREE.Mesh(geo, softMat(hex, { opacity, topK, side }));
  if (edge && opacity >= 1) outline(m, hex);
  if (crease) {
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, crease), lineMat(tones(hex).lo, opacity < 1 ? 0.6 : 1));
    e.raycast = () => {};
    m.add(e);
  }
  m.castShadow = shadow && opacity >= 1;
  return m;
}

/* ---------- Hình khối cơ bản (gốc ở ĐÁY trừ khi ghi khác) ---------- */
/** Hộp bo góc, đáy ở y = 0. */
export function rbox(w, h, d, r, hex, o = {}) {
  const geo = new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.999);
  geo.translate(0, h / 2, 0);
  return solid(geo, hex, o);
}
/** Trụ tiện xoay có vát mép (đáy y = 0, trục đứng). */
// y0: dời cả biên dạng theo trục (ví dụ −h/2 để tâm ở gốc). KHÔNG translate hình khối sau khi tạo — viền và nếp gãy đã tính sẵn.
export function disc(r, h, hex, { bevel = Math.min(h * 0.2, r * 0.2), seg = 40, rTop = r, y0 = 0, ...o } = {}) {
  const b = Math.min(bevel, rTop * 0.5, h * 0.45);
  const pts = [[0, 0], [r - b, 0], [r, b], [rTop, h - b], [rTop - b, h], [0, h]].map(([x, y]) => new THREE.Vector2(Math.max(x, 0.0005), y + y0));
  pts[0].x = 0.0001; pts[5].x = 0.0001;
  return solid(new THREE.LatheGeometry(pts, seg), hex, { crease: 50, ...o });
}
/** Thanh tròn nằm ngang dọc trục x, tâm ở gốc. */
export function rodX(len, r, hex, o = {}) {
  const m = disc(r, len, hex, { bevel: r * 0.35, seg: 20, y0: -len / 2, ...o });
  m.rotation.z = -Math.PI / 2;
  const g = new THREE.Group(); g.add(m);
  return g;
}
export function ball(r, hex, o = {}) { return solid(new THREE.SphereGeometry(r, 24, 16), hex, { crease: 0, ...o }); }
/** Ống mềm qua các điểm (dây điện: cong đều, không gãy khúc). */
export function softTube(pts, r, hex, { tension = 0.5, seg } = {}) {
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', tension);
  const m = solid(new THREE.TubeGeometry(curve, seg ?? Math.max(48, pts.length * 20), r, 10), hex, { crease: 0 });
  m.userData.curve = curve;
  m.raycast = () => {};
  return m;
}
/**
 * Dây đi gọn như dây thật trên bàn thí nghiệm: các đoạn THẲNG nối các điểm góc, mỗi góc bo tròn bán kính `rad`
 * (không dùng Catmull-Rom vì đường cong vồng quá điểm, cắt vào vật). Điểm góc tự đặt: dây nằm sát mặt bàn,
 * đi theo phương x/z, leo thẳng lên cọc nối; chỗ hai dây bắt chéo thì nâng một dây lên (thêm điểm có y cao hơn).
 */
export function routeWire(pts, hex, { r = 0.016, rad = 0.09 } = {}) {
  const path = new THREE.CurvePath();
  let cur = pts[0].clone();
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (i === pts.length - 1) { path.add(new THREE.LineCurve3(cur, p.clone())); break; }
    const n = pts[i + 1];
    const dIn = p.distanceTo(cur), dOut = p.distanceTo(n);
    const k = Math.min(rad, dIn * 0.5, dOut * 0.5);
    const a = p.clone().addScaledVector(cur.clone().sub(p).normalize(), k);
    const b = p.clone().addScaledVector(n.clone().sub(p).normalize(), k);
    if (a.distanceTo(cur) > 1e-4) path.add(new THREE.LineCurve3(cur, a));
    path.add(new THREE.QuadraticBezierCurve3(a, p.clone(), b));
    cur = b;
  }
  const len = path.getLength();
  const m = solid(new THREE.TubeGeometry(path, Math.max(64, Math.round(len * 90)), r, 10), hex, { crease: 0 });
  m.userData.curve = path;
  m.raycast = () => {};
  return m;
}
export const wireR = (pts) => softTube(pts, 0.016, P.wireRed);
export const wireB = (pts) => softTube(pts, 0.016, P.wireBlack);

/** Mũi tên 3D (gốc ở chân, hướng +y); setLen(l) đổi chiều dài thân. */
export function arrow(hex, { r = 0.028, head = 0.13, len = 0.6 } = {}) {
  const g = new THREE.Group();
  const shaft = solid(new THREE.CylinderGeometry(r, r, 1, 14).translate(0, 0.5, 0), hex, { crease: 0 });
  const tip = solid(new THREE.ConeGeometry(r * 2.6, head, 18).translate(0, head / 2, 0), hex, { crease: 0 });
  g.add(shaft, tip);
  g.setLen = (l) => { const s = Math.max(l - head, 0.001); shaft.scale.y = s; tip.position.y = s; g.visible = l > 0.02; };
  g.setLen(len);
  /** đặt mũi tên từ điểm `from` theo hướng `dir` (Vector3) dài l */
  g.aim = (from, dir, l) => {
    g.position.copy(from);
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    g.setLen(l);
  };
  return g;
}

/* ---------- Chữ ---------- */
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textRendering = 'optimizeSpeed'; return [c, g]; }
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
/** Chữ in phẳng trên một mặt (decal), mặt phẳng XY hướng +z; h = cao chữ. */
export function decal(text, { h = 0.1, color = '#ffffff', weight = 800, font = SANS, italic = false } = {}) {
  const px = 128, f = `${italic ? 'italic ' : ''}${weight} ${px}px ${font}`;
  let [c, g] = cv(8, 8); g.font = f;
  const W = Math.ceil(g.measureText(text).width) + 16;
  [c, g] = cv(W, px + 24);
  g.font = f; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, W / 2, (px + 24) / 2 + 6);
  const w = (h * W) / px, d = (h * (px + 24)) / px;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.raycast = () => {};
  return m;
}
/** Chữ in nằm trên mặt ngang (giấy, mặt bàn, mặt trên khối). */
export function flatText(text, o = {}) { const m = decal(text, o); m.rotation.x = -Math.PI / 2; return m; }

/**
 * Nhãn số đo kiểu viên thuốc: nền trắng ngà, viền + chữ đỏ đơn cách, luôn vẽ đè. Có đường dẫn mảnh tới điểm `to`.
 * Trả { obj, set(text), move(to) }. minChars giữ bề rộng cố định khi số đổi.
 */
export function readout(text, at, to, { color = READ, h = 0.16, minChars = 7, mono = true } = {}) {
  const obj = new THREE.Group();
  const px = 64, padX = 26, H = px + 30;
  const font = `700 ${px}px ${mono ? MONO : SANS}`;
  let [c, g] = cv(8, 8); g.font = font;
  const ch = g.measureText('0').width;
  const W = Math.ceil(Math.max(minChars * ch, g.measureText(text).width) + padX * 2);
  [c, g] = cv(W, H);
  const t = tex(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false }));
  sp.renderOrder = 20;
  sp.scale.set((h * W) / H, h, 1);
  sp.position.copy(at);
  sp.raycast = () => {};
  const draw = (s) => {
    g.clearRect(0, 0, W, H);
    g.fillStyle = '#fffdf8'; g.strokeStyle = color; g.lineWidth = 6;
    g.beginPath(); g.roundRect(4, 4, W - 8, H - 8, (H - 8) / 2); g.fill(); g.stroke();
    g.font = font; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    let fs = px; while (g.measureText(s).width > W - padX * 1.4 && fs > 20) { fs -= 4; g.font = `700 ${fs}px ${mono ? MONO : SANS}`; }
    g.fillText(s, W / 2, H / 2 + 3);
    t.needsUpdate = true;
  };
  draw(text);
  const lg = new THREE.BufferGeometry().setFromPoints([at, to ?? at]);
  const line = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: new THREE.Color(color), transparent: true, opacity: 0.85 }));
  line.raycast = () => {};
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(color) }));
  dot.position.copy(to ?? at); dot.raycast = () => {};
  obj.add(line, dot, sp);
  line.visible = dot.visible = !!to;
  let shown = text;
  return {
    obj,
    set(s) { if (s !== shown) { shown = s; draw(s); } },
    move(p) { lg.setFromPoints([sp.position, p]); dot.position.copy(p); },
    at(p) { sp.position.copy(p); lg.setFromPoints([p, dot.position]); },
  };
}

/** Nhãn chữ thường kiểu viên thuốc (tên dụng cụ) — nền trắng, viền mảnh xám. */
export function tagPill(text, at, to, o = {}) {
  return readout(text, at, to, { color: '#4a4f57', mono: false, minChars: 0, h: 0.14, ...o });
}

/* ---------- Dụng cụ dùng chung ---------- */
/** Tấm đế thí nghiệm xám than (như bàn thí nghiệm của phòng lab mẫu), mặt trên ở y = h. */
export function bench(w, d, h = 0.07) {
  const g = new THREE.Group();
  const top = rbox(w, h, d, 0.05, P.bench, { crease: 0, shadow: false });
  g.add(top);
  // vít bắt ở bốn góc
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const s = disc(0.022, 0.006, 0x8a9098, { bevel: 0.003, seg: 12, edge: false, crease: 0, shadow: false });
    s.position.set(sx * (w / 2 - 0.08), h, sz * (d / 2 - 0.08)); g.add(s);
  });
  // vùng sáng dịu giữa bàn (như đèn bàn chiếu xuống) — mặt bàn không còn phẳng một màu
  const [lc, lg] = cv(256, 256);
  const grd = lg.createRadialGradient(118, 112, 8, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,246,228,0.16)'); grd.addColorStop(0.55, 'rgba(255,246,228,0.06)'); grd.addColorStop(1, 'rgba(255,246,228,0)');
  lg.fillStyle = grd; lg.fillRect(0, 0, 256, 256);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.95, d * 0.95), new THREE.MeshBasicMaterial({ map: tex(lc), transparent: true, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = h + 0.0008; pool.raycast = () => {};
  g.add(pool);
  // lớp nhận bóng: vật liệu mềm (ShaderMaterial) không nhận bóng nên phủ một tấm ShadowMaterial lên mặt bàn để thấy bóng đổ của dụng cụ
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.04, d - 0.04), new THREE.ShadowMaterial({ color: 0x14161a, opacity: 0.34, depthWrite: false }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = h + 0.0015; catcher.receiveShadow = true; catcher.raycast = () => {};
  catcher.renderOrder = 1;
  g.add(catcher);
  g.userData.top = h;
  return g;
}

/** Cọc nối dây: chân đồng thau khía + núm màu. Gốc ở đáy; userData.tip = điểm cắm dây (toạ độ cục bộ). */
export function post(capHex = P.wireRed, s = 1) {
  const g = new THREE.Group();
  const foot = disc(0.04 * s, 0.035 * s, P.brass, { bevel: 0.008 * s, seg: 20 });
  const neck = disc(0.018 * s, 0.03 * s, P.brass, { bevel: 0.004 * s, seg: 14, crease: 0 }); neck.position.y = 0.035 * s;
  const cap = disc(0.034 * s, 0.045 * s, capHex, { bevel: 0.012 * s, seg: 20 }); cap.position.y = 0.065 * s;
  g.add(foot, neck, cap);
  g.userData.tip = new THREE.Vector3(0, 0.05 * s, 0);
  return g;
}
/** Điểm cắm dây (toạ độ thế giới) của một cọc đã đặt vào cảnh. */
export function tipOf(p) { p.updateWorldMatrix(true, false); return p.localToWorld(p.userData.tip.clone()); }

/** Lò xo giảm chấn tới hạn cho kim, la bàn… */
export function spring(k = 60) {
  const d = 2 * Math.sqrt(k);
  const s = { x: 0, v: 0, t: 0, step(dt) { dt = Math.min(dt, 0.05); s.v += (k * (s.t - s.x) - d * s.v) * dt; s.x += s.v * dt; return s.x; } };
  return s;
}

/**
 * Đồng hồ kim (ampe kế / vôn kế) kiểu phòng thí nghiệm: hộp bakelit, mặt số trắng ngà nghiêng, thang cung,
 * kim đen, hai cọc đỏ (+) đen (−). Gốc ở đáy, mặt số hướng +z. Trả { obj, set(v), update(dt), plus, minus }.
 */
export function anaMeter({ min = 0, max = 3, major = 1, minor = 0.1, sym = 'A', w = 0.78, h = 0.62, d = 0.5, fmtN = (v) => String(v).replace('.', ',').replace('-', '−'), note } = {}) {
  const obj = new THREE.Group();
  const body = rbox(w, h, d, 0.05, P.bakelite);
  obj.add(body);
  // mặt số trên mặt trước, nghiêng ra sau 12°
  const fw = w * 0.84, fh = h * 0.62;
  const [c, g] = cv(1024, Math.round((1024 * fh) / fw));
  const C = c.width / 2, base = c.height * 0.92, R = c.height * 0.78;
  g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, c.width, c.height);
  const A0 = -0.85, A1 = 0.85, ang = (v) => A0 + ((A1 - A0) * (v - min)) / (max - min);
  g.strokeStyle = '#2b2b2e'; g.lineCap = 'round';
  g.lineWidth = 4; g.beginPath(); g.arc(C, base, R, -Math.PI / 2 + A0, -Math.PI / 2 + A1); g.stroke();
  // dải gương chống thị sai (như đồng hồ thật)
  g.strokeStyle = '#c9ced4'; g.lineWidth = 10; g.beginPath(); g.arc(C, base, R - 30, -Math.PI / 2 + A0, -Math.PI / 2 + A1); g.stroke();
  for (let i = 0; i <= Math.round((max - min) / minor); i++) {
    const v = min + i * minor, a = ang(v), mj = Math.abs(v / major - Math.round(v / major)) < 1e-6, half = !mj && Math.abs((v * 2) / major - Math.round((v * 2) / major)) < 1e-6;
    const l = mj ? 44 : half ? 30 : 18;
    g.strokeStyle = '#2b2b2e'; g.lineWidth = mj ? 5 : 3;
    g.beginPath(); g.moveTo(C + R * Math.sin(a), base - R * Math.cos(a)); g.lineTo(C + (R + l) * Math.sin(a), base - (R + l) * Math.cos(a)); g.stroke();
    if (mj) {
      g.fillStyle = '#2f5a9a'; g.font = `700 52px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(fmtN(+v.toFixed(3)), C + (R + 82) * Math.sin(a), base - (R + 82) * Math.cos(a));
    }
  }
  g.fillStyle = '#2b2b2e'; g.font = `800 110px ${SANS}`; g.textAlign = 'center'; g.fillText(sym, C, base - R * 0.38);
  g.font = `600 30px ${MONO}`; g.fillStyle = '#6b6f75'; g.fillText(note ?? (min < 0 ? `${fmtN(min)} … 0 … +${fmtN(max)}  ·  số 0 ở giữa` : `0 – ${fmtN(max)} ${sym}  ·  DC`), C, base - 26);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshBasicMaterial({ map: tex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  face.raycast = () => {};
  const tilt = new THREE.Group();
  tilt.position.set(0, h * 0.5, d / 2 + 0.004);
  tilt.rotation.x = -0.0;
  face.position.y = h * 0.08;
  tilt.add(face);
  // viền khung mặt số
  const rim = rbox(fw + 0.05, 0.03, 0.03, 0.012, 0x2a2725, { crease: 0 });
  rim.position.set(0, h * 0.08 + fh / 2 - 0.015, 0.01); tilt.add(rim);
  // kim: trục ở đáy cung
  const pivot = new THREE.Group();
  pivot.position.set(0, h * 0.08 - fh / 2 + (fh * (c.height - base)) / c.height, 0.012);
  const nlen = (fh * (R + 30)) / c.height;
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.008, nlen, 0.004).translate(0, nlen / 2, 0), new THREE.MeshBasicMaterial({ color: 0x1e1e20 }));
  const hub = disc(0.03, 0.012, 0x1e1e20, { seg: 16, edge: false, crease: 0, shadow: false }); hub.rotation.x = Math.PI / 2;
  pivot.add(needle, hub);
  tilt.add(pivot);
  obj.add(tilt);
  // cọc nối phía trước, dưới mặt số
  const plus = post(P.wireRed, 0.9), minus = post(P.wireBlack, 0.9);
  plus.rotation.x = Math.PI / 2; minus.rotation.x = Math.PI / 2;
  plus.position.set(w * 0.3, h * 0.13, d / 2); minus.position.set(-w * 0.3, h * 0.13, d / 2);
  obj.add(plus, minus);
  const lab = decal('+', { h: 0.06, color: '#e0d9cc' }); lab.position.set(w * 0.3 - 0.07, h * 0.13, d / 2 + 0.002); obj.add(lab);
  const lab2 = decal('−', { h: 0.06, color: '#e0d9cc' }); lab2.position.set(-w * 0.3 + 0.07, h * 0.13, d / 2 + 0.002); obj.add(lab2);
  const sp = spring(45);
  const place = () => { pivot.rotation.z = -ang(Math.max(min - 0.03 * (max - min), Math.min(sp.x, max + 0.04 * (max - min)))); };
  place();
  return {
    obj, plus, minus,
    set(v, now = false) { sp.t = v; if (now) { sp.x = v; sp.v = 0; place(); } },
    update(dt) { sp.step(dt); place(); },
  };
}

/** Hộp pin: khay đen + n pin đỏ nằm ngang + hai cọc. Gốc ở đáy. */
export function cellPack(n = 2) {
  const obj = new THREE.Group();
  const L = 0.36, gap = 0.1, W = n * gap + 0.08;
  obj.add(rbox(L + 0.1, 0.06, W, 0.025, P.bakelite));
  for (let i = 0; i < n; i++) {
    const z = -W / 2 + 0.04 + gap * (i + 0.5);
    const cell = rodX(L - 0.04, 0.042, P.cell); cell.position.set(0, 0.095, z);
    const capA = rodX(0.03, 0.03, P.alu); capA.position.set(L / 2 - 0.005, 0.095, z);
    const capB = rodX(0.02, 0.04, P.alu); capB.position.set(-L / 2 + 0.01, 0.095, z);
    obj.add(cell, capA, capB);
  }
  const plus = post(P.wireRed, 0.8), minus = post(P.wireBlack, 0.8);
  plus.position.set(L / 2 + 0.02, 0.06, W / 2 + 0.05); minus.position.set(-L / 2 - 0.02, 0.06, W / 2 + 0.05);
  const tray = rbox(L + 0.18, 0.06, 0.1, 0.02, P.bakelite); tray.position.z = W / 2 + 0.05;
  obj.add(tray, plus, minus);
  return { obj, plus, minus };
}

/** Khoá K kiểu cầu dao nhỏ: đế bakelit, hai ngàm đồng thau, lưỡi đồng có tay nắm đen. set(on) có hoạt cảnh qua ctx. */
export function knifeSwitch() {
  const obj = new THREE.Group();
  obj.add(rbox(0.46, 0.05, 0.2, 0.02, P.bakelite));
  const a = post(P.wireRed, 0.75), b = post(P.wireBlack, 0.75);
  a.position.set(-0.19, 0.05, 0.05); b.position.set(0.19, 0.05, 0.05);
  const hinge = rbox(0.05, 0.08, 0.06, 0.01, P.brass); hinge.position.set(-0.11, 0.05, -0.03);
  const jaw = rbox(0.05, 0.08, 0.06, 0.01, P.brass); jaw.position.set(0.13, 0.05, -0.03);
  obj.add(a, b, hinge, jaw);
  const arm = new THREE.Group(); arm.position.set(-0.11, 0.115, -0.03);
  const blade = rbox(0.26, 0.016, 0.03, 0.006, P.brass, { crease: 0 }); blade.position.x = 0.13; blade.position.y = -0.008;
  const knob = disc(0.022, 0.07, P.bakelite, { seg: 14 }); knob.position.set(0.27, 0, 0);
  arm.add(blade, knob);
  obj.add(arm);
  let on = false;
  const OPEN = 0.95;
  arm.rotation.z = OPEN;
  return {
    obj, a, b,
    get on() { return on; },
    async set(v, ctx) {
      on = v; const from = arm.rotation.z, to = v ? 0 : OPEN;
      if (ctx) await ctx.tween(380, (k) => { arm.rotation.z = from + (to - from) * k; }); else arm.rotation.z = to;
    },
  };
}

/** La bàn: vỏ đồng thau, mặt số trắng ngà có chữ N, kim hai nửa đỏ (cực Bắc) / xanh (cực Nam). Gốc ở đáy.
 *  aim(dx, dz) đặt hướng cực Bắc của kim; update(dt) quay mượt (lò xo, đi đường ngắn nhất). */
export function compass(r = 0.14) {
  const obj = new THREE.Group();
  const cup = disc(r, 0.05, P.brass, { bevel: 0.012, seg: 32 });
  obj.add(cup);
  const [c, g] = cv(256, 256);
  g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
  g.strokeStyle = '#6b6f75'; g.lineWidth = 3;
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, l = i % 4 ? 10 : 20; g.beginPath(); g.moveTo(128 + 112 * Math.sin(a), 128 - 112 * Math.cos(a)); g.lineTo(128 + (112 - l) * Math.sin(a), 128 - (112 - l) * Math.cos(a)); g.stroke(); }
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.84, 32), new THREE.MeshBasicMaterial({ map: tex(c) }));
  face.rotation.x = -Math.PI / 2; face.position.y = 0.051; face.raycast = () => {};
  obj.add(face);
  const needle = new THREE.Group(); needle.position.y = 0.062;
  const half = (hex, sgn) => {
    const s = new THREE.Shape(); const L = r * 0.74, W = r * 0.16;
    s.moveTo(0, -W); s.lineTo(sgn * L, 0); s.lineTo(0, W); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }); geo.rotateX(Math.PI / 2); geo.translate(0, 0.006, 0);
    return solid(geo, hex, { crease: 0, shadow: false });
  };
  needle.add(half(P.npole, 1), half(P.spole, -1));
  const cap = disc(0.016, 0.014, P.brass, { seg: 12, edge: false, crease: 0, shadow: false }); cap.position.y = 0.006; needle.add(cap);
  obj.add(needle);
  let cur = 0, tgt = 0, vel = 0;
  return {
    obj,
    aim(dx, dz) { if (Math.hypot(dx, dz) < 1e-9) return; tgt = Math.atan2(-dz, dx); },
    snap() { cur = tgt; vel = 0; needle.rotation.y = cur; },
    update(dt) {
      dt = Math.min(dt, 0.05);
      let e = tgt - cur; e = Math.atan2(Math.sin(e), Math.cos(e));
      vel += (50 * e - 9 * vel) * dt; cur += vel * dt; needle.rotation.y = cur;   // hơi thiếu cản → kim rung nhẹ rồi đứng như thật
    },
    get angle() { return cur; },
  };
}

/** Thanh nam châm: nửa đỏ N, nửa xanh S (dọc trục x, N ở phía +x), chữ trắng trên mặt. Gốc ở đáy, tâm giữa. */
export function barMagnet(L = 1.2, w = 0.26, h = 0.16) {
  const obj = new THREE.Group();
  const n = rbox(L / 2, h, w, 0.03, P.npole); n.position.x = L / 4;
  const s = rbox(L / 2, h, w, 0.03, P.spole); s.position.x = -L / 4;
  obj.add(n, s);
  const tN = flatText('N', { h: h * 0.9 }); tN.position.set(L / 2 - 0.14, h + 0.002, 0);
  const tS = flatText('S', { h: h * 0.9 }); tS.position.set(-L / 2 + 0.14, h + 0.002, 0);
  obj.add(tN, tS);
  return obj;
}

/** Nam châm chữ U nằm trên mặt: hai nhánh (N đỏ ở z = +gap/2, S xanh ở z = −gap/2) hướng +x, lưng thép xám ở phía −x. */
export function uMagnet({ arm = 0.9, w = 0.24, h = 0.18, gap = 0.5 } = {}) {
  const obj = new THREE.Group();
  const back = rbox(w, h, gap + 2 * w, 0.04, P.yoke); back.position.x = -arm / 2 - w / 2 + 0.02;
  const aN = rbox(arm, h, w, 0.035, P.npole); aN.position.set(0, 0, gap / 2 + w / 2);
  const aS = rbox(arm, h, w, 0.035, P.spole); aS.position.set(0, 0, -gap / 2 - w / 2);
  obj.add(back, aN, aS);
  const tN = flatText('N', { h: h * 0.85 }); tN.position.set(arm / 2 - 0.12, h + 0.002, gap / 2 + w / 2);
  const tS = flatText('S', { h: h * 0.85 }); tS.position.set(arm / 2 - 0.12, h + 0.002, -gap / 2 - w / 2);
  obj.add(tN, tS);
  return obj;
}

/**
 * Mạt sắt: N mẩu nhỏ trên một mặt ngang (InstancedMesh). place(i, x, z) vị trí; dir(i, dx, dz) hướng.
 * Mẩu sắt vẽ màu xám than, không viền (quá nhỏ), hơi khác nhau về độ dài cho tự nhiên.
 */
export function filings(N, { len = 0.05, color = 0x5d6168 } = {}) {
  const geo = new THREE.BoxGeometry(1, 0.006, 0.0075);
  const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color }), N);
  m.raycast = () => {};
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  const st = Array.from({ length: N }, (_, i) => ({ x: 0, y: 0, z: 0, a: 0, l: len * (0.6 + ((i * 7919) % 97) / 97 * 0.8), on: 1 }));
  const write = (i) => { const o = st[i]; p.set(o.x, o.y, o.z); q.setFromAxisAngle(Y, o.a); s.set(o.l * o.on + 1e-5, 1, o.on + 1e-5); M.compose(p, q, s); m.setMatrixAt(i, M); };
  return {
    obj: m, st,
    write(i) { write(i); },
    flush() { m.instanceMatrix.needsUpdate = true; },
    all() { for (let i = 0; i < N; i++) write(i); m.instanceMatrix.needsUpdate = true; },
  };
}

/** Bàn tay mô hình (mặt nạ găng): ngón chỉ +x, lòng bàn tay hướng +y, ngón cái +z (tay PHẢI) hoặc −z (tay TRÁI). */
export function flatHand(left = true, hex = P.skin) {
  const g = new THREE.Group();
  const palm = rbox(0.34, 0.08, 0.3, 0.035, hex, { crease: 0 }); palm.position.set(0, -0.04, 0); g.add(palm);
  for (let i = 0; i < 4; i++) {
    const L = [0.3, 0.34, 0.32, 0.26][i];
    const f = rbox(L, 0.065, 0.066, 0.03, hex, { crease: 0 });
    f.position.set(0.17 + L / 2 - 0.02, -0.0325, (i - 1.5) * 0.072); g.add(f);
  }
  const th = rbox(0.24, 0.07, 0.075, 0.032, hex, { crease: 0 });
  th.position.set(-0.02, -0.035, 0); th.rotation.y = Math.PI / 2; th.position.z = (left ? -1 : 1) * 0.24;
  th.position.x = -0.02;
  g.add(th);
  const mount = new THREE.Group(); mount.add(g);
  return mount;
}

/**
 * Nắm tay PHẢI ôm một dây thẳng đứng (trục dây = trục y qua gốc): ngón cái chỉ +y (chiều dòng điện),
 * bốn ngón khum ngược chiều kim đồng hồ khi nhìn từ trên xuống (chiều đường sức). Lật ngược (rotation.z = π, ngón cái vẫn ở phía người xem) khi dòng đi xuống.
 */
export function fist(rWire = 0.03, hex = P.skin, { sleeve = 0x4f7cac } = {}) {
  const g = new THREE.Group();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // điểm trên vòng ôm: góc a đo từ +z sang +x (tăng a = quay dương quanh +y = ngược kim đồng hồ nhìn từ trên)
  const at = (R, a, y) => V(R * Math.sin(a), y, R * Math.cos(a));
  const D = Math.PI / 180;
  const sph = (r, p) => { const s = solid(new THREE.SphereGeometry(r, 20, 14), hex, { crease: 0 }); s.position.copy(p); return s; };
  const arc = (R, a1, a2, y1, y2, r) => {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(at(R, a1 + (a2 - a1) * t, y1 + (y2 - y1) * t)); }
    return solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 14), hex, { crease: 0 });
  };
  // bốn ngón: ngón trỏ trên cùng (sát ngón cái), út dưới cùng nhỏ nhất; mỗi ngón 3 đốt, khớp là khối cầu → thấy rõ đốt ngón
  const FING = [{ y: 0, r: 0.037 }, { y: -0.078, r: 0.039 }, { y: -0.154, r: 0.036 }, { y: -0.224, r: 0.031 }];
  const A0 = -62 * D, SEG = [92, 72, 58];
  FING.forEach(({ y, r }, k) => {
    const R = rWire + r + 0.004;
    let a = A0 - k * 4 * D, rr = r;
    g.add(sph(r * 1.18, at(R + 0.01, a, y)));             // khớp gốc ngón (u đốt ngón tay)
    SEG.forEach((deg, j) => {
      const a2 = a + deg * D, r2 = rr * 0.93;
      const Rj = R + (j === 0 ? 0.008 : 0);
      g.add(arc(Rj, a, a2, y, y, rr));
      g.add(sph(j === 2 ? rr * 0.98 : rr * 1.04, at(Rj, a2, y)));
      a = a2; rr = r2;
    });
  });
  // lòng + mu bàn tay: khối bo tròn bên trái dây, đầu các ngón tì vào đây
  const aBody = -112 * D, Rb = rWire + 0.1;
  const body = rbox(0.2, 0.33, 0.15, 0.065, hex, { crease: 0 });
  body.position.copy(at(Rb, aBody, -0.27)); body.rotation.y = aBody;
  g.add(body);
  // cổ tay + cẳng tay chìa ra phía sau – trái, hơi chúc xuống; cổ tay áo màu
  const dir = at(1, aBody - 8 * D, 0).add(V(0, -0.18, 0)).normalize();
  const wristBase = at(Rb + 0.06, aBody, -0.11);
  const arm = disc(0.078, 0.34, hex, { bevel: 0.03, seg: 20, crease: 0 });
  arm.quaternion.setFromUnitVectors(V(0, 1, 0), dir); arm.position.copy(wristBase);
  g.add(arm);
  const cuff = disc(0.096, 0.16, sleeve, { bevel: 0.025, seg: 22 });
  cuff.quaternion.copy(arm.quaternion); cuff.position.copy(wristBase).addScaledVector(dir, 0.3);
  g.add(cuff);
  // ngón cái: gốc ở góc trên – trước của bàn tay, hai đốt dựng thẳng áp vào dây, đầu ngón chỉ +y (chiều dòng điện)
  const aT = -28 * D, RT = rWire + 0.04;
  const tBase = at(RT + 0.05, aT - 30 * D, 0.03), tMid = at(RT + 0.012, aT, 0.15), tTip = at(RT, aT, 0.27);
  const bone = (p, q, r) => {
    const d = q.clone().sub(p), m = disc(r, d.length(), hex, { bevel: r * 0.9, seg: 16, crease: 0 });
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.position.copy(p); return m;
  };
  g.add(sph(0.05, tBase), bone(tBase, tMid, 0.044), sph(0.044, tMid), bone(tMid, tTip, 0.04), sph(0.04, tTip));
  // móng ngón cái (nhìn thấy từ phía trước) để đọc ngay ra "ngón cái chỉ lên"
  const nail = solid(new THREE.SphereGeometry(0.03, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0xf1d2b8, { crease: 0 });
  nail.scale.set(1, 0.35, 1.3);
  const out = at(1, aT, 0).normalize();
  nail.quaternion.setFromUnitVectors(V(0, 1, 0), out); nail.position.copy(tTip).addScaledVector(out, 0.03).add(V(0, -0.02, 0));
  g.add(nail);
  return g;
}

/** Màn hình số kiểu đồng hồ đo (nền xanh xám, chữ đơn cách) trên một mặt phẳng XY hướng +z. show(text) chỉ vẽ lại khi đổi. */
export function lcdPlate(w = 0.4, h = 0.14) {
  const [c, g] = cv(512, Math.round((512 * h) / w));
  const t = tex(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.raycast = () => {};
  let shown = null;
  m.show = (s) => {
    if (s === shown) return; shown = s;
    g.fillStyle = '#c6d0b4'; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = '#8f9a80'; g.lineWidth = 8; g.strokeRect(4, 4, c.width - 8, c.height - 8);
    const fs = Math.round(Math.min(c.height * 0.64, (c.width - 40) / (s.length * 0.62)));
    g.fillStyle = '#1f2a1b'; g.font = `600 ${fs}px ${MONO}`; g.textAlign = 'right'; g.textBaseline = 'middle';
    g.fillText(s, c.width - 22, c.height / 2 + 4);
    t.needsUpdate = true;
  };
  return m;
}
export { cv as canvas2d, tex as canvasTex };

/**
 * Biến trở con chạy: ống sứ quấn dây hợp kim (xoắn ốc thật), hai giá thép, thanh đồng thau + con chạy.
 * Nằm dọc trục x, dài len, gốc ở đáy giữa. setT(t) đặt con chạy (0 = sát đầu A, 1 = đầu kia). a, c = cọc nối (đầu A, đầu thanh).
 */
export function rheostat(len = 1.1) {
  const obj = new THREE.Group();
  const H = 0.24, R = 0.1;
  [-1, 1].forEach((s) => { const b = rbox(0.08, H + 0.2, 0.24, 0.02, P.steel); b.position.x = s * (len / 2 - 0.04); obj.add(b); });
  const tube = rodX(len - 0.16, R, P.ceramic); tube.position.y = H; obj.add(tube);
  // dây quấn: xoắn ốc 70 vòng
  const turns = 70, L0 = len - 0.3;
  const pts = [];
  for (let i = 0; i <= turns * 24; i++) { const u = i / 24, a = u * Math.PI * 2; pts.push(new THREE.Vector3(-L0 / 2 + (L0 * u) / turns, H + (R + 0.004) * Math.cos(a), (R + 0.004) * Math.sin(a))); }
  const coil = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 24, 0.0055, 6), 0x9b6a45, { crease: 0, edge: false, shadow: false });
  obj.add(coil);
  const barY = H + R + 0.11;
  const bar = rbox(len - 0.04, 0.035, 0.035, 0.008, P.brass, { crease: 0 }); bar.position.y = barY - 0.0175; obj.add(bar);
  const slider = new THREE.Group();
  const blk = rbox(0.1, 0.07, 0.08, 0.02, P.bakelite); blk.position.y = barY - 0.035; slider.add(blk);
  const finger = rbox(0.02, 0.08, 0.03, 0.006, P.brass, { crease: 0 }); finger.position.y = barY - 0.105; slider.add(finger);
  obj.add(slider);
  const a = post(P.wireBlack, 0.8); a.position.set(-len / 2 + 0.04, 0.0, 0.17); obj.add(a);
  const aFoot = rbox(0.1, 0.03, 0.12, 0.01, P.steel, { crease: 0 }); aFoot.position.set(-len / 2 + 0.04, 0, 0.13); obj.add(aFoot);
  a.position.y = 0.03;
  const c = post(P.wireRed, 0.8); c.position.set(len / 2 - 0.04, H + 0.2, 0); obj.add(c);
  const setT = (t) => { slider.position.x = -L0 / 2 + L0 * Math.min(1, Math.max(0, t)); };
  setT(0.5);
  return { obj, a, c, setT };
}

/** Giá thí nghiệm: đế nặng, trụ đứng, khớp nối, thanh ngang chìa ra theo +z. Gốc ở tâm đế. */
export function standZ({ h = 1.7, reach = 1.4 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(0.5, 0.06, 0.34, 0.03, P.bakelite));
  const col = disc(0.026, h, P.steel, { bevel: 0.008, seg: 16, crease: 0 }); col.position.y = 0.06; obj.add(col);
  const boss = rbox(0.09, 0.09, 0.09, 0.02, P.yoke); boss.position.set(0, h - 0.1, 0); obj.add(boss);
  const screw = disc(0.018, 0.06, P.brass, { seg: 12, crease: 0 }); screw.rotation.z = -Math.PI / 2; screw.position.set(0.045, h - 0.055, 0); obj.add(screw);
  const arm = disc(0.022, reach, P.steel, { bevel: 0.006, seg: 14, crease: 0 }); arm.rotation.x = Math.PI / 2; arm.position.set(0, h - 0.055, 0); obj.add(arm);
  obj.userData.armY = h - 0.055;
  return obj;
}

/**
 * Nguồn điện một chiều để bàn: vỏ kem bo góc, bảng mặt in chữ, màn hình số, núm chỉnh, cần gạt ĐẢO CHIỀU, cọc (−) đen và (+) đỏ
 * nằm ngang ở mặt trước. Gốc ở đáy giữa, mặt trước hướng +z. Trả { obj, plus, minus, screen, flip(ctx) → Promise }.
 */
export function dcSupply({ title = 'NGUỒN MỘT CHIỀU', flipLabel = 'ĐẢO CHIỀU' } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(1.1, 0.52, 0.62, 0.05, 0xd9d4c8));
  const [pc, pg] = cv(880, 400);
  pg.fillStyle = '#e8e3d6'; pg.fillRect(0, 0, 880, 400);
  pg.fillStyle = '#5a5e64'; pg.font = `700 40px ${SANS}`; pg.fillText(title, 40, 64);
  pg.font = `600 30px ${SANS}`; pg.fillText(flipLabel, 46, 360); pg.fillText('−', 612, 360); pg.fillText('+', 752, 360);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.45), new THREE.MeshBasicMaterial({ map: tex(pc), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  panel.position.set(0, 0.26, 0.311); panel.raycast = () => {};
  obj.add(panel);
  const screen = lcdPlate(0.5, 0.15); screen.position.set(-0.12, 0.33, 0.314); obj.add(screen);
  const knob = disc(0.06, 0.05, P.bakelite, { seg: 20 }); knob.rotation.x = Math.PI / 2; knob.position.set(0.35, 0.34, 0.31); obj.add(knob);
  const lever = new THREE.Group(); lever.position.set(-0.36, 0.17, 0.32);
  lever.add(rbox(0.03, 0.12, 0.03, 0.012, P.steel, { crease: 0 }));
  const levKnob = disc(0.025, 0.03, P.npole, { seg: 12, crease: 0 }); levKnob.position.y = 0.11; lever.add(levKnob);
  lever.rotation.z = 0.5;
  obj.add(lever);
  const minus = post(P.wireBlack, 0.85), plus = post(P.wireRed, 0.85);
  [minus, plus].forEach((p, i) => { p.rotation.x = Math.PI / 2; p.position.set(0.13 + i * 0.16, 0.13, 0.31); obj.add(p); });
  return {
    obj, plus, minus, screen,
    async flip(ctx) { const from = lever.rotation.z, to = -from; await ctx.tween(300, (k) => { lever.rotation.z = from + (to - from) * k; }); },
  };
}

/**
 * "Cảnh quay" theo hành động (người dùng yêu cầu 2026-11-28: thực hiện hành động nào thì zoom vào hành động đó như một thước phim):
 * camera lướt lại gần điểm p (toạ độ trang phải), giữ `hold` ms rồi tự lùi về góc nhìn chuẩn — trừ khi đã có cảnh quay mới chen vào.
 * Chỉ gọi khi người học bấm nút / chạy hoạt cảnh, KHÔNG gọi lúc mở trang hay khi kéo thanh trượt. hold = 0 → giữ tới lần unshot().
 */
export function shot(ctx, p, { zoom = 0.55, hold = 3200 } = {}) {
  if (!ctx.alive) return;
  const id = (ctx.__shot = (ctx.__shot || 0) + 1);
  ctx.focus(p.clone ? p.clone() : new THREE.Vector3(...p), zoom);
  if (hold) ctx.sleep(hold).then(() => { if (ctx.alive && ctx.__shot === id) ctx.unfocus(); });
}
export function unshot(ctx) { ctx.__shot = (ctx.__shot || 0) + 1; ctx.unfocus(); }

/**
 * Bàn tay PHẢI ôm một ống trụ to (ống dây) — tỉ lệ bàn tay thật: các ngón chỉ cong được ~110° quanh ống, ngón cái DUỖI THẲNG dọc
 * theo mặt ống chỉ chiều `th` (chiều đường sức trong lòng ống), các ngón cong theo chiều quay dương quanh `th` (chiều dòng điện).
 * Toạ độ trả về: gốc = một điểm trên trục ống. `up` ⊥ th là hướng "góc 0"; góc φ đo theo chiều quay dương quanh th.
 * palmA = góc hàng khớp gốc ngón (chọn sao cho các ngón nằm ở phía người xem thấy). R = bán kính mặt ống.
 */
export function gripHand({ R, th, up, palmA, hex = P.skin, sleeve = 0x4f7cac, fr = 0.07 }) {
  // palmA = góc của HÀNG KHỚP GỐC NGÓN (nằm dọc theo ống). Cấu trúc như tay thật:
  //   · bốn ngón mọc từ hàng khớp, cong theo chiều quay dương quanh th (chiều dòng điện) ~110°;
  //   · lòng bàn tay là tấm TIẾP TUYẾN với mặt ống tại hàng khớp, chạy NGƯỢC chiều cong của ngón → cổ tay ở cuối tấm đó,
  //     cẳng tay nối tiếp ra ngoài, gần vuông góc với ống (như cầm búa mà ngón cái duỗi dọc cán);
  //   · gốc ngón cái ở góc cổ tay phía ngón trỏ, ngón cái duỗi dọc mặt ống chỉ chiều th.
  const g = new THREE.Group();
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const side = th.clone().cross(up);                                   // hướng tại φ = 90°
  const dir = (a) => up.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
  const at = (a, s, r) => th.clone().multiplyScalar(s).addScaledVector(dir(a), r);
  const D = Math.PI / 180;
  const sph = (r, p, sc) => { const m = solid(new THREE.SphereGeometry(r, 20, 14), hex, { crease: 0 }); m.position.copy(p); if (sc) m.scale.copy(sc); return m; };
  const tube = (pts, r) => solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 14), hex, { crease: 0 });
  const aK = palmA;
  const n = dir(aK), tc = th.clone().cross(n).normalize(), back = tc.clone().negate();   // tc: chiều cong ngón; back: về phía cổ tay
  // bốn ngón (trỏ sát ngón cái, út xa nhất), mỗi ngón 3 đốt bám mặt ống, khớp tròn, móng ở đầu ngón
  const FING = [{ s: 0, r: fr, L: [42, 34, 26] }, { s: -0.15, r: fr * 1.05, L: [44, 36, 27] }, { s: -0.295, r: fr * 0.98, L: [42, 34, 26] }, { s: -0.425, r: fr * 0.85, L: [36, 30, 23] }];
  FING.forEach(({ s, r, L }) => {
    const rad = R + r * 0.95;
    let a = aK;
    g.add(sph(r * 1.18, at(a, s, rad + 0.02)));                          // u khớp gốc ngón (đốt ngón trên mu tay)
    L.forEach((deg, j) => {
      const a2 = a + deg * D, rr = r * (1 - 0.07 * j);
      const pts = []; for (let i = 0; i <= 8; i++) pts.push(at(a + ((a2 - a) * i) / 8, s, rad));
      g.add(tube(pts, rr));
      g.add(sph(rr * (j === 2 ? 1.0 : 1.06), at(a2, s, rad)));
      a = a2;
    });
    const nail = solid(new THREE.SphereGeometry(r * 0.62, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xf1d2b8, { crease: 0 });
    nail.scale.set(1, 0.3, 1.25);
    nail.quaternion.setFromUnitVectors(V(0, 1, 0), dir(a)); nail.position.copy(at(a - 6 * D, s, rad + r * 0.82)); g.add(nail);
  });
  // lòng/mu bàn tay: tấm bo tròn tiếp tuyến tại hàng khớp, rộng bằng 4 ngón (dọc th), dài về phía cổ tay
  const PL = 0.52;
  const palm = rbox(0.62, PL, 0.15, 0.07, hex, { crease: 0 });
  palm.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(th, back, n));
  palm.position.copy(at(aK, -0.215, R + 0.078)).addScaledVector(back, -0.03); g.add(palm);
  // gò ngón cái (phía ngón trỏ, gần cổ tay) + ngón cái duỗi dọc mặt ống, móng hướng ra ngoài
  // ngón cái gần như THẲNG: gốc, khớp giữa và đầu ngón nằm trên một đường, chỉ võng rất nhẹ vào mặt ống
  const aT = aK - 10 * D;
  const base = at(aK, 0.05, R + 0.085).addScaledVector(back, 0.17);
  g.add(sph(0.11, at(aK, 0.0, R + 0.085).addScaledVector(back, 0.2), V(1.15, 1.1, 0.8)));
  const t2 = at(aT + 4 * D, 0.44, R + 0.06);                          // ngón cái ngắn hơn ngón trỏ như tay thật
  const t1 = base.clone().lerp(t2, 0.52).addScaledVector(n, -0.006);
  g.add(tube([base, base.clone().lerp(t1, 0.5), t1], 0.074), sph(0.075, t1));
  g.add(tube([t1, t1.clone().lerp(t2, 0.5), t2], 0.064), sph(0.064, t2));
  const tn = solid(new THREE.SphereGeometry(0.046, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0xf1d2b8, { crease: 0 });
  tn.scale.set(1, 0.3, 1.3); tn.quaternion.setFromUnitVectors(V(0, 1, 0), dir(aT + 4 * D)); tn.position.copy(at(aT + 3 * D, 0.39, R + 0.115)); g.add(tn);
  // cổ tay ở cuối lòng bàn tay, cẳng tay nối tiếp ra ngoài (gần vuông góc với ống), cổ tay áo
  const wrist = at(aK, -0.2, R + 0.085).addScaledVector(back, PL - 0.08);
  const fwd = back.clone().multiplyScalar(0.8).addScaledVector(n, 0.45).normalize();
  const wristBall = sph(0.15, wrist, V(1.25, 1, 0.75)); g.add(wristBall);
  const arm = disc(0.135, 0.5, hex, { bevel: 0.05, seg: 22, crease: 0, rTop: 0.125 });
  arm.quaternion.setFromUnitVectors(V(0, 1, 0), fwd); arm.position.copy(wrist); g.add(arm);
  const cuff = disc(0.155, 0.16, sleeve, { bevel: 0.035, seg: 24 });
  cuff.quaternion.copy(arm.quaternion); cuff.position.copy(wrist).addScaledVector(fwd, 0.4); g.add(cuff);
  return g;
}

/* ======================================================================
 * Dụng cụ Chương 4 — Cảm ứng điện từ (2026-11-29)
 * ====================================================================== */
/** Điện kế (galvanomet) số 0 ở giữa: kim lệch trái/phải theo chiều dòng điện (anaMeter thang đối xứng). */
export function galvo({ max = 5, w = 0.82, h = 0.64, d = 0.5 } = {}) {
  return anaMeter({ min: -max, max, major: Math.max(1, Math.round(max / 5)), minor: max / 25, sym: 'G', w, h, d, note: 'ĐIỆN KẾ · số 0 ở giữa' });
}

/** Quầng sáng cộng màu (sprite) — đèn, LED. set(k) với k ∈ [0, 1]. */
export function glow(color = '#ffd27a', size = 0.4) {
  const [c, g] = cv(128, 128);
  const grd = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, color); grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  const m = new THREE.SpriteMaterial({ map: tex(c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const sp = new THREE.Sprite(m); sp.raycast = () => {}; sp.renderOrder = 8; sp.visible = false;
  sp.set = (k) => { k = Math.max(0, Math.min(1, k)); m.opacity = k; sp.visible = k > 0.01; sp.scale.setScalar(size * (0.55 + 0.45 * k)); };
  return sp;
}

/** Một đèn LED 5 mm đứng (chân thép, vành, thân, đầu tròn). Gốc ở chân. userData.set(k) sáng. */
export function ledLamp(hex = 0xd8463a, glowCss = '#ff6a4a') {
  const obj = new THREE.Group();
  [-0.018, 0.018].forEach((x) => { const l = disc(0.005, 0.1, P.steel, { seg: 8, crease: 0, edge: false, shadow: false }); l.position.x = x; obj.add(l); });
  const rim = disc(0.05, 0.014, hex, { seg: 24 }); rim.position.y = 0.1; obj.add(rim);
  const body = disc(0.042, 0.07, hex, { seg: 24, bevel: 0.002, crease: 0 }); body.position.y = 0.114; obj.add(body);
  const dome = solid(new THREE.SphereGeometry(0.042, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hex, { crease: 0 }); dome.position.y = 0.184; obj.add(dome);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 10), new THREE.MeshBasicMaterial({ color: 0xfff1d6, transparent: true, opacity: 0, depthWrite: false }));
  core.position.y = 0.17; core.raycast = () => {}; obj.add(core);
  const gl = glow(glowCss, 0.5); gl.position.y = 0.18; obj.add(gl);
  obj.userData.set = (k) => { core.material.opacity = Math.min(1, k * 1.4); gl.set(k); };
  return obj;
}

/**
 * Cặp LED mắc song song ngược chiều trên đế bakelit (chỉ chiều dòng điện): dòng vào cọc a ra cọc b → LED đỏ sáng;
 * ngược lại → LED xanh sáng. Gốc ở đáy giữa, cọc ở mép trước (+z). set(i, iMax).
 */
export function ledPair() {
  const obj = new THREE.Group();
  obj.add(rbox(0.56, 0.07, 0.34, 0.025, P.bakelite));
  const red = ledLamp(0xd8463a, '#ff6a4a'), grn = ledLamp(0x4f9a5b, '#7dff8f');
  red.position.set(-0.11, 0.07, -0.05); grn.position.set(0.11, 0.07, -0.05);
  obj.add(red, grn);
  const a = post(P.wireRed, 0.8), b = post(P.wireBlack, 0.8);
  a.position.set(-0.2, 0.07, 0.1); b.position.set(0.2, 0.07, 0.1); obj.add(a, b);
  const t1 = flatText('a→b', { h: 0.045, color: '#e0d9cc', weight: 700 }); t1.position.set(-0.08, 0.072, 0.085); obj.add(t1);
  const t2 = flatText('b→a', { h: 0.045, color: '#e0d9cc', weight: 700 }); t2.position.set(0.08, 0.072, 0.085); obj.add(t2);
  return {
    obj, a, b, red, grn,
    set(i, iMax = 1) { red.userData.set(Math.max(0, i / iMax)); grn.userData.set(Math.max(0, -i / iMax)); },
  };
}

/** Bóng đèn sợi đốt nhỏ trên đế sứ có hai cọc. Gốc ở đáy, cọc ở mép trước (+z). set(k) độ sáng. */
export function lampHolder() {
  const obj = new THREE.Group();
  obj.add(rbox(0.4, 0.07, 0.32, 0.025, P.ceramic));
  const sock = disc(0.075, 0.12, P.brass, { seg: 24 }); sock.position.y = 0.07; obj.add(sock);
  const neck = disc(0.06, 0.05, P.brass, { seg: 24, crease: 0 }); neck.position.y = 0.19; obj.add(neck);
  const glass = solid(new THREE.SphereGeometry(0.13, 28, 20), P.acrylic, { opacity: 0.22, crease: 0, edge: false, shadow: false });
  glass.position.y = 0.33; glass.material.depthWrite = false; glass.renderOrder = 4; obj.add(glass);
  const fil = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; fil.push(new THREE.Vector3(-0.05 + 0.1 * t, 0.33 + 0.012 * Math.sin(t * Math.PI * 10), 0.012 * Math.cos(t * Math.PI * 10))); }
  const filMat = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
  const filament = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fil), 80, 0.004, 6), filMat); filament.raycast = () => {}; obj.add(filament);
  [-0.05, 0.05].forEach((x) => { const s = disc(0.003, 0.1, P.steel, { seg: 6, crease: 0, edge: false, shadow: false }); s.position.set(x, 0.23, 0); obj.add(s); });
  const gl = glow('#ffcf6a', 0.8); gl.position.y = 0.33; obj.add(gl);
  const a = post(P.wireRed, 0.8), b = post(P.wireBlack, 0.8);
  a.position.set(-0.13, 0.07, 0.1); b.position.set(0.13, 0.07, 0.1); obj.add(a, b);
  const dim = new THREE.Color(0x5a4a3a), hot = new THREE.Color(0xffe2a0);
  return { obj, a, b, set(k) { k = Math.max(0, Math.min(1, k)); gl.set(k); filMat.color.copy(dim).lerp(hot, Math.min(1, k * 1.6)); } };
}

/**
 * Ống dây quấn trên lõi nhựa rỗng có hai bích, đặt trên đế gỗ có hai cọc ở mép trước. Trục ống dọc x, tâm ở (0, H, 0).
 * Dây quấn theo chiều quay DƯƠNG quanh +x khi đi từ đầu −x (cọc a) sang đầu +x (cọc b) → dòng a→b cho B trong lòng ống hướng +x.
 * Trả { obj, a, b, helix (toạ độ cục bộ, từ a tới b), leadA, leadB (đường cong, chiều từ cuộn ra cọc), H, L, Rw, bore, Rf }.
 */
export function coilSpool({ R = 0.2, L = 0.8, turns = 22, bore = 0.165, label = '', wireHex = P.copper, baseD = 0.62 } = {}) {
  const obj = new THREE.Group();
  const Rf = R + 0.075, H = 0.06 + Rf + 0.005;
  obj.add(rbox(L + 0.34, 0.06, baseD, 0.025, P.wood));
  const ring = (r0, r1, len, hex) => {
    const pts = [[r0, -len / 2], [r1, -len / 2], [r1, len / 2], [r0, len / 2], [r0, -len / 2]].map(([x, y]) => new THREE.Vector2(x, y));
    const m = solid(new THREE.LatheGeometry(pts, 48), hex, { crease: 50, side: THREE.DoubleSide });
    m.rotation.z = -Math.PI / 2; m.position.y = H; return m;
  };
  obj.add(ring(bore, R - 0.012, L + 0.04, 0xcdbf9f));
  [-1, 1].forEach((s) => { const f = ring(bore, Rf, 0.035, 0x6d5a45); f.position.x = s * (L / 2 + 0.017); obj.add(f); });
  const Rw = R + 0.004, x0 = -L / 2 + 0.03, x1 = L / 2 - 0.03;
  const pts = [];
  const nS = turns * 28;
  for (let i = 0; i <= nS; i++) { const u = i / nS, a = Math.PI / 2 + u * turns * Math.PI * 2; pts.push(new THREE.Vector3(x0 + (x1 - x0) * u, H + Rw * Math.cos(a), Rw * Math.sin(a))); }
  const helix = new THREE.CatmullRomCurve3(pts);
  const coil = solid(new THREE.TubeGeometry(helix, nS, 0.017, 8), wireHex, { crease: 0 });
  coil.raycast = () => {}; obj.add(coil);
  const a = post(P.wireRed, 0.85), b = post(P.wireBlack, 0.85);
  const zP = Rf + 0.04;
  a.position.set(x0 - 0.02, 0.06, zP); b.position.set(x1 + 0.02, 0.06, zP); obj.add(a, b);
  const tipA = a.position.clone().add(a.userData.tip.clone().multiplyScalar(0.85)), tipB = b.position.clone().add(b.userData.tip.clone().multiplyScalar(0.85));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const leadPts = (p0, tip) => [p0, V(p0.x, p0.y - 0.04, Rw + 0.05), V(tip.x, 0.06 + 0.12, tip.z), tip];
  const lA = routeWire(leadPts(pts[0], tipA), wireHex, { r: 0.011, rad: 0.05 });
  const lB = routeWire(leadPts(pts[pts.length - 1], tipB), wireHex, { r: 0.011, rad: 0.05 });
  obj.add(lA, lB);
  if (label) { const t = decal(label, { h: 0.05, color: '#3a2a1a', weight: 700 }); t.position.set(0, 0.03, baseD / 2 + 0.002); obj.add(t); }
  return { obj, a, b, helix, leadA: lA.userData.curve, leadB: lB.userData.curve, H, L, Rw, bore, Rf, x0, x1 };
}

/**
 * Đồ thị in trên tấm giấy nằm trên bàn, nhiều hàng chung trục thời gian (ví dụ Φ–t phía trên, e–t phía dưới).
 * rows: [{ name, unit, yMin, yMax, color, fmt }]. push(t, [y…]) thêm điểm; guide(i, pts) đường mẫu nét đứt; mark(i, t, y, chữ);
 * cursor(t); flush() vẽ lại tối đa ~12 lần/giây khi có thay đổi. Gốc ở tâm tấm giấy, đáy giấy y = 0 cục bộ.
 */
export function stripChart({ w = 1.6, d = 0.9, tMax = 1, tName = 't', tUnit = 's', tFmt, rows, title = '', px = 1100 }) {
  const H = Math.round((px * d) / w);
  const [c, g] = cv(px, H);
  const t = tex(c);
  const obj = new THREE.Group();
  const paper = rbox(w + 0.08, 0.006, d + 0.08, 0.012, P.card, { crease: 0, shadow: false }); obj.add(paper);
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  plot.rotation.x = -Math.PI / 2; plot.position.y = 0.008; plot.raycast = () => {}; obj.add(plot);
  const view = dock(obj, stripView({ title })); // bản HTML ở điện thoại
  const n = rows.length, L = 150, Rm = 40, T = title ? 64 : 28, B = 64, gap = 34;
  const ph = (H - T - B - gap * (n - 1)) / n;
  const data = rows.map(() => []), guides = rows.map(() => null), marks = rows.map(() => []);
  let cur = null, dirty = true, last = 0, tM = tMax;
  const nf = (v) => String(+v.toFixed(3)).replace('.', ',').replace('-', '−');
  const X = (tt) => L + ((px - L - Rm) * tt) / tM;
  const Y = (i, y) => { const r = rows[i], top = T + i * (ph + gap); return top + ph * (1 - (y - r.yMin) / (r.yMax - r.yMin)); };
  function draw() {
    g.fillStyle = '#eeeae0'; g.fillRect(0, 0, px, H);
    if (title) { g.fillStyle = '#2a2d33'; g.font = `700 32px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, L, 34); }
    rows.forEach((r, i) => {
      const top = T + i * (ph + gap), f = r.fmt || nf;
      g.strokeStyle = '#d3ccbb'; g.lineWidth = 2;
      for (let k = 1; k <= 5; k++) { const xx = X((tM * k) / 5); g.beginPath(); g.moveTo(xx, top); g.lineTo(xx, top + ph); g.stroke(); }
      g.strokeStyle = '#2a2d33'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(L, top - 6); g.lineTo(L, top + ph); g.stroke();
      const y0 = r.yMin < 0 && r.yMax > 0 ? Y(i, 0) : top + ph;
      g.beginPath(); g.moveTo(L, y0); g.lineTo(px - Rm + 10, y0); g.stroke();
      g.fillStyle = '#2a2d33'; g.font = `600 26px ${MONO}`; g.textAlign = 'right'; g.textBaseline = 'middle';
      g.fillText(f(r.yMax), L - 10, top + 8); g.fillText(f(r.yMin), L - 10, top + ph - 6);
      if (r.yMin < 0 && r.yMax > 0) g.fillText('0', L - 10, y0);
      g.fillStyle = css(r.color ?? 0x2a2d33, 0, 0.2); g.font = `italic 800 34px ${SANS}`; g.textAlign = 'left';
      g.fillText(`${r.name}${r.unit ? ` (${r.unit})` : ''}`, L + 14, top + 18);
      if (guides[i]) {
        g.setLineDash([12, 10]); g.strokeStyle = '#9a9283'; g.lineWidth = 4; g.beginPath();
        guides[i].forEach(([tt, y], k) => (k ? g.lineTo(X(tt), Y(i, y)) : g.moveTo(X(tt), Y(i, y)))); g.stroke(); g.setLineDash([]);
      }
      const dd = data[i];
      if (dd.length > 1) {
        g.strokeStyle = css(r.color ?? 0x2a2d33); g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath();
        dd.forEach(([tt, y], k) => { const yy = Math.max(top, Math.min(top + ph, Y(i, y))); k ? g.lineTo(X(tt), yy) : g.moveTo(X(tt), yy); }); g.stroke();
      }
      marks[i].forEach(({ t: tt, y, text }) => {
        g.fillStyle = css(r.color ?? 0x2a2d33, 0, 0.25); g.font = `700 26px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'bottom';
        g.fillText(text, X(tt), Math.max(top + 26, Math.min(top + ph - 4, Y(i, y) - 10)));
      });
    });
    const bot = T + n * ph + (n - 1) * gap;
    g.fillStyle = '#2a2d33'; g.font = `600 26px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'top';
    for (let k = 0; k <= 5; k++) g.fillText((tFmt || nf)((tM * k) / 5), X((tM * k) / 5), bot + 10);
    g.font = `italic 700 28px ${SANS}`; g.textAlign = 'right'; g.fillText(`${tName} (${tUnit})`, px - Rm + 10, bot + 34);
    if (cur != null) { g.strokeStyle = '#2f6fb0'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(cur), T - 8); g.lineTo(X(cur), bot); g.stroke(); }
    t.needsUpdate = true; dirty = false;
    view.set({ rows, data, guides, marks, cur, tM, tName, tUnit, tFmt });
  }
  draw();
  return {
    obj, paper,
    reset() { data.forEach((a) => (a.length = 0)); marks.forEach((a) => (a.length = 0)); cur = null; dirty = true; },
    push(tt, ys) { ys.forEach((y, i) => { if (y != null) data[i].push([tt, y]); }); dirty = true; },
    guide(i, pts) { guides[i] = pts; dirty = true; },
    mark(i, tt, y, text) { marks[i].push({ t: tt, y, text }); dirty = true; },
    cursor(tt) { cur = tt; dirty = true; },
    setTMax(v) { tM = v; dirty = true; },
    setRange(i, yMin, yMax) { rows[i] = { ...rows[i], yMin, yMax }; dirty = true; },
    flush(force = false) { const now = performance.now(); if (dirty && (force || now - last > 80)) { last = now; draw(); } },
  };
}

/**
 * Khối tiện xoay CẮT NỬA TRƯỚC (giữ nửa z < 0) kèm mặt cắt phẳng ở z = 0 — nhìn thẳng vào bên trong dụng cụ (loa, micro, đinamo…).
 * prof = [[r, y], …] biên dạng khép kín quanh trục y. (Bản dùng chung của halfLathe trong tu-h.js.)
 */
export function halfLathe(prof, hex, o = {}) {
  const g = new THREE.Group();
  const V2 = (x, y) => new THREE.Vector2(x, y);
  g.add(solid(new THREE.LatheGeometry(prof.map(([r, y]) => V2(Math.max(r, 0.0001), y)), 40, Math.PI / 2, Math.PI), hex, { crease: 50, ...o }));
  [1, -1].forEach((s) => {
    const cap = solid(new THREE.ShapeGeometry(new THREE.Shape(prof.map(([r, y]) => V2(s * r, y)))), hex, { crease: 0, edge: false, ...o });
    cap.position.z = 0.0005; g.add(cap);
  });
  return g;
}
/** Biên dạng vành khăn (ống) cho halfLathe: bán kính r0…r1, cao y0…y1. */
export const ringProf = (r0, r1, y0, y1) => [[r0, y0], [r1, y0], [r1, y1], [r0, y1]];
