// BỘ CÔNG CỤ CHƯƠNG 7 — Vật lí hạt nhân và phóng xạ (phong cách "minh hoạ mềm", dựng trên mem-kit).
// - Màu mang nghĩa thống nhất cả chương: proton đỏ, neutron xám; tia α đỏ gạch, β⁻ lam, β⁺ tím, γ vàng; năng lượng toả ra vàng sáng.
// - nucleus(): hạt nhân xếp chặt từ các viên bi (InstancedMesh dùng shader 4 dải sáng + viền như solid) — chịu được tới ~260 nucleon.
// - Nhãn kí hiệu ᴬ_Z X (số khối trên, số proton dưới, căn phải): drawNuc (canvas), nucBadge (viên thuốc nổi), nucPlate (bảng in trên giá).
// - Dụng cụ: leadPig (hộp chì đựng nguồn), geiger (máy đếm + ống đếm), beamBalance (cân đĩa), displayBox (hộp màn hình số), energyTube,
//   trefoil (biển cảnh báo phóng xạ), photon (bó sóng γ), flash (loé sáng), hnSfx (âm thanh tổng hợp).
import * as THREE from 'three';
import { P, solid, rbox, disc, tones, LIGHT, glow, lcdPlate, decal, flatText, canvas2d, canvasTex, post, spring } from './mem-kit.js';
import { sound } from '../../engine/sound.js';
import { sfx } from './sd-sound.js';

export const HN = {
  p: 0xd2452e, n: 0x9aa1a8, alpha: 0xd2452e, betaM: 0x2f7fc1, betaP: 0x7d4fc9, gamma: 0xe0a92a, e: 0x2f7fc1,
  lead: 0x6c727a, energy: 0xffc94a, fuel: 0xd9862e, water: 0x5fa7d4, concrete: 0xb9b3a6, cream: 0xe6e0d2, panel: 0x8d99a6,
  ok: '#2f6a3c', bad: '#b2413a', ink: '#2a2d33',
};
const SANS = '"Be Vietnam Pro", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const V = (x, y, z) => new THREE.Vector3(x, y, z);

/* ======================================================================
 * Bi hạt nhân dạng InstancedMesh — cùng kiểu tô 4 dải sáng + viền như solid() của mem-kit
 * ====================================================================== */
const I_VS = /* glsl */`
varying vec3 vN; varying vec3 vW;
void main() {
  vec3 nn = mat3(instanceMatrix) * normal;
  vN = normalize(normalMatrix * nn);
  vW = normalize(mat3(modelMatrix) * nn);
  gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
}`;
const I_FS = /* glsl */`
uniform vec3 c0; uniform vec3 c1; uniform vec3 c2; uniform vec3 c3; uniform vec3 cTop; uniform vec3 uL; uniform float uOpacity;
varying vec3 vN; varying vec3 vW;
vec3 band(float i) { return i < 0.5 ? c0 : (i < 1.5 ? c1 : (i < 2.5 ? c2 : c3)); }
void main() {
  vec3 n = normalize(vN), w = normalize(vW);
  float f = clamp((dot(n, uL) * 0.5 + 0.5) * 4.0, 0.0, 3.999);
  float b = floor(f), fr = f - b;
  float aa = clamp(fwidth(f) * 0.9, 0.0001, 0.5);
  vec3 col = mix(band(b), band(min(b + 1.0, 3.0)), smoothstep(1.0 - aa, 1.0, fr));
  col = mix(col, cTop, smoothstep(0.72, 0.8, w.y));
  gl_FragColor = vec4(col, uOpacity);
  #include <colorspace_fragment>
}`;
const RES = { value: new THREE.Vector2(1000, 640) }, WID = { value: 1.15 };
const _v2 = new THREE.Vector2();
const O_VS = /* glsl */`
uniform vec2 uRes; uniform float uW;
void main() {
  vec4 c = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  vec3 n = normalize(normalMatrix * (mat3(instanceMatrix) * normal));
  vec2 d = (projectionMatrix * vec4(n, 0.0)).xy; float l = length(d); if (l > 1e-5) d /= l;
  c.xy += d * uW * 2.0 * c.w / uRes;
  gl_Position = c;
}`;
const O_FS = /* glsl */`uniform vec3 uC; void main() { gl_FragColor = vec4(uC, 1.0);
  #include <colorspace_fragment>
}`;
const IMATS = new Map();
function instMat(hex, opacity = 1) {
  const k = `${hex}|${opacity}`;
  if (!IMATS.has(k)) {
    const t = tones(hex);
    const m = new THREE.ShaderMaterial({ vertexShader: I_VS, fragmentShader: I_FS, transparent: opacity < 1, depthWrite: opacity >= 1,
      uniforms: { c0: { value: t.s0 }, c1: { value: t.s1 }, c2: { value: t.s2 }, c3: { value: t.s3 }, cTop: { value: t.top }, uL: LIGHT, uOpacity: { value: opacity } } });
    m.userData.shared = true; IMATS.set(k, m);
  }
  return IMATS.get(k);
}
const OMATS = new Map();
function instOut(hex) {
  if (!OMATS.has(hex)) {
    const m = new THREE.ShaderMaterial({ vertexShader: O_VS, fragmentShader: O_FS, side: THREE.BackSide, uniforms: { uRes: RES, uW: WID, uC: { value: tones(hex).hi } } });
    m.userData.shared = true; OMATS.set(hex, m);
  }
  return OMATS.get(hex);
}
const SPH = new THREE.SphereGeometry(1, 18, 12);
/**
 * Bộ n viên bi cùng màu (InstancedMesh + viền). put(i, x, y, z, r) đặt viên i (r = 0 → ẩn); flush() cập nhật.
 * Trả { obj (Group), mesh, put, flush, count(n) }.
 */
export function ballSet(n, hex, { outline = true, shadow = true, geo = SPH } = {}) {
  const obj = new THREE.Group();
  const mesh = new THREE.InstancedMesh(geo, instMat(hex), n);
  mesh.castShadow = shadow; mesh.raycast = () => {}; mesh.frustumCulled = false;
  obj.add(mesh);
  let out = null;
  if (outline) {
    out = new THREE.InstancedMesh(geo, instOut(hex), n); out.raycast = () => {}; out.frustumCulled = false;
    out.instanceMatrix = mesh.instanceMatrix;    // dùng chung ma trận
    out.onBeforeRender = (r) => { r.getDrawingBufferSize(_v2); RES.value.copy(_v2); WID.value = 1.1 * r.getPixelRatio(); };
    obj.add(out);
  }
  const M = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < n; i++) mesh.setMatrixAt(i, Z);
  return {
    obj, mesh,
    put(i, x, y, z, r) { if (r <= 0) mesh.setMatrixAt(i, Z); else { M.makeScale(r, r, r); M.setPosition(x, y, z); mesh.setMatrixAt(i, M); } },
    flush() { mesh.instanceMatrix.needsUpdate = true; },
    count(k) { mesh.count = k; if (out) out.count = k; },
  };
}

/* ---------- Xếp chặt nucleon (mạng lập phương tâm mặt, lấy các điểm gần tâm nhất) ---------- */
const FCC = (() => {
  const pts = [];
  for (let i = -7; i <= 7; i++) for (let j = -7; j <= 7; j++) for (let k = -7; k <= 7; k++) {
    if ((i + j + k) & 1) continue;
    const h = Math.sin(i * 12.9898 + j * 78.233 + k * 37.719) * 43758.5453;
    pts.push({ p: V(i, j, k).multiplyScalar(Math.SQRT1_2), d: Math.hypot(i, j, k) * Math.SQRT1_2 + (h - Math.floor(h)) * 0.02 });
  }
  pts.sort((a, b) => a.d - b.d);
  return pts.slice(0, 320).map((o) => o.p);
})();
/** Vị trí (đơn vị: khoảng cách hai tâm bi = 1) của A nucleon, tâm khối ở gốc; isP[i] = viên i là proton (rải đều theo bán kính). */
export function packNucleons(Z, N) {
  const A = Z + N, pos = FCC.slice(0, A).map((p) => p.clone());
  const c = new THREE.Vector3(); pos.forEach((p) => c.add(p)); if (A) c.divideScalar(A); pos.forEach((p) => p.sub(c));
  const isP = []; for (let i = 0; i < A; i++) isP.push(Math.floor(((i + 1) * Z) / A) > Math.floor((i * Z) / A));
  return { pos, isP };
}
/**
 * Hạt nhân: các viên bi proton (đỏ) và neutron (xám) xếp chặt. r = bán kính một viên. Gốc ở TÂM hạt nhân.
 * set(Z, N) dựng lại; R = bán kính ngoài hiện tại; wobble(k) rung (trước khi vỡ). cap = số nucleon tối đa.
 */
export function nucleus({ Z = 2, N = 2, r: r0 = 0.06, cap = 260, shadow = true } = {}) {
  let r = r0;
  const obj = new THREE.Group();
  const bp = ballSet(cap, HN.p, { shadow }), bn = ballSet(cap, HN.n, { shadow });
  obj.add(bp.obj, bn.obj);
  const api = { obj, R: 0, Z: 0, N: 0, pos: [], isP: [] };
  let wob = 0, t = 0, spread = 1;
  function write() {
    const d = r * 1.82 * spread;
    let ip = 0, iN = 0;
    for (let i = 0; i < cap; i++) { bp.put(i, 0, 0, 0, 0); bn.put(i, 0, 0, 0, 0); }
    api.pos.forEach((p, i) => {
      const j = wob ? Math.sin(t * 31 + i * 1.7) * wob * r * 0.5 : 0;
      const x = p.x * d + j, y = p.y * d - j * 0.6, z = p.z * d + j * 0.4;
      if (api.isP[i]) bp.put(ip++, x, y, z, r); else bn.put(iN++, x, y, z, r);
    });
    bp.flush(); bn.flush();
  }
  api.set = (Zn, Nn) => {
    api.Z = Zn; api.N = Nn;
    const pk = packNucleons(Zn, Nn); api.pos = pk.pos; api.isP = pk.isP;
    api.R = (api.pos.reduce((m, p) => Math.max(m, p.length()), 0) * 1.82 * spread + 1) * r;
    write();
    return api;
  };
  /** Toạ độ cục bộ của nucleon i (để bay ra / bay vào). */
  api.at = (i) => api.pos[i].clone().multiplyScalar(r * 1.82 * spread);
  /** giãn khoảng cách giữa các nucleon (1 = xếp chặt; 1,7 = rời nhau) */
  api.setSpread = (k) => { spread = k; api.R = (api.pos.reduce((m, p) => Math.max(m, p.length()), 0) * 1.82 * spread + 1) * r; write(); };
  api.setR = (rr) => { r = rr; api.setSpread(spread); };
  api.wobble = (k, dt = 0.016) => { wob = k; t += dt; write(); };
  api.set(Z, N);
  return api;
}

/* ======================================================================
 * Kí hiệu hạt nhân ᴬ_Z X
 * ====================================================================== */
/** Vẽ ᴬ_Z X lên canvas, (x, y) = điểm giữa – trái của cụm chữ; trả bề rộng đã vẽ. */
export function drawNuc(g, x, y, A, Z, sym, px = 80, color = HN.ink) {
  g.save();
  g.fillStyle = color; g.textBaseline = 'middle';
  const small = Math.round(px * 0.5);
  g.font = `700 ${small}px ${SANS}`;
  const sA = String(A), sZ = String(Z).replace('-', '−');
  const wn = Math.max(g.measureText(sA).width, g.measureText(sZ).width);
  g.textAlign = 'right';
  g.fillText(sA, x + wn, y - px * 0.34);
  g.fillText(sZ, x + wn, y + px * 0.4);
  g.font = `800 ${px}px ${SANS}`; g.textAlign = 'left';
  g.fillText(sym, x + wn + px * 0.06, y + px * 0.04);
  const w = wn + px * 0.06 + g.measureText(sym).width;
  g.restore();
  return w;
}
/** Đo bề rộng của ᴬ_Z X (để căn giữa). */
export function nucWidth(g, A, Z, sym, px = 80) {
  g.save(); g.font = `700 ${Math.round(px * 0.5)}px ${SANS}`;
  const wn = Math.max(g.measureText(String(A)).width, g.measureText(String(Z)).width);
  g.font = `800 ${px}px ${SANS}`; const w = wn + px * 0.06 + g.measureText(sym).width; g.restore(); return w;
}
/** Nhãn viên thuốc nổi (sprite) chứa ᴬ_Z X + chữ phụ. set(A, Z, sym, sub, color). */
export function nucBadge({ h = 0.24, color = '#2a2d33', border = '#4a4f57' } = {}) {
  const [c, g] = canvas2d(640, 240); const t = canvasTex(c);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, depthWrite: false }));
  sp.renderOrder = 20; sp.raycast = () => {};
  let key = '';
  sp.set = (A, Z, sym, sub = '', col = color, bd = border) => {
    const k = `${A}|${Z}|${sym}|${sub}|${col}|${bd}`; if (k === key) return; key = k;
    g.clearRect(0, 0, 640, 240);
    g.font = `800 120px ${SANS}`;
    const wn = nucWidth(g, A, Z, sym, 120);
    g.font = `700 54px ${SANS}`; const ws = sub ? g.measureText(sub).width + 30 : 0;
    const W = Math.min(632, wn + ws + 90);
    const x0 = (640 - W) / 2;
    g.fillStyle = '#fffdf8'; g.strokeStyle = bd; g.lineWidth = 7;
    g.beginPath(); g.roundRect(x0, 34, W, 172, 86); g.fill(); g.stroke();
    drawNuc(g, x0 + 44, 120, A, Z, sym, 120, col);
    if (sub) { g.fillStyle = col; g.font = `700 54px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(sub, x0 + 44 + wn + 26, 124); }
    t.needsUpdate = true;
  };
  sp.scale.set((h * 640) / 240, h, 1);
  return sp;
}
/** Bảng kí hiệu in trên giá đỡ nhỏ (đứng, mặt hướng +z): ᴬ_Z X lớn + tên + dòng phụ. set(A, Z, sym, name, line2). */
export function nucPlate({ w = 0.9, h = 0.62, stand = 0.28, hex = 0x8a6a44 } = {}) {
  const obj = new THREE.Group();
  // giá gỗ: hai chân chữ A + thanh đỡ
  [-1, 1].forEach((s) => { const leg = rbox(0.05, stand + h * 0.6, 0.05, 0.015, hex); leg.position.set(s * (w / 2 - 0.08), 0, -0.1); leg.rotation.x = -0.12; obj.add(leg); });
  const ledge = rbox(w + 0.06, 0.04, 0.09, 0.015, hex); ledge.position.set(0, stand, 0.02); obj.add(ledge);
  const board = rbox(w, h, 0.035, 0.02, 0xf2e8d2); board.position.set(0, stand + 0.03, -0.01); board.rotation.x = -0.12; obj.add(board);
  const [c, g] = canvas2d(900, Math.round((900 * h) / w)); const t = canvasTex(c);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.92, h * 0.9), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.position.set(0, h / 2, 0.019); face.raycast = () => {}; board.add(face);
  let key = '';
  obj.set = (A, Z, sym, name = '', line2 = '', col = HN.ink) => {
    const k = `${A}|${Z}|${sym}|${name}|${line2}|${col}`; if (k === key) return; key = k;
    const W = c.width, H = c.height;
    g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#c9b48c'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
    const px = Math.round(H * 0.36);
    g.font = `800 ${px}px ${SANS}`;
    const wn = nucWidth(g, A, Z, sym, px);
    drawNuc(g, (W - wn) / 2, H * 0.36, A, Z, sym, px, col);
    g.fillStyle = '#4a4f57'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (name) { g.font = `700 ${Math.round(H * 0.12)}px ${SANS}`; g.fillText(name, W / 2, H * 0.68); }
    if (line2) { g.font = `600 ${Math.round(H * 0.095)}px ${MONO}`; g.fillText(line2, W / 2, H * 0.84); }
    t.needsUpdate = true;
  };
  return obj;
}

/* ======================================================================
 * Biển cảnh báo phóng xạ (tam diệp đen trên nền vàng)
 * ====================================================================== */
export function drawTrefoil(g, cx, cy, r, { bg = '#f2c230', fg = '#1e1e20', ring = true } = {}) {
  g.save();
  if (bg) { g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); }
  if (ring) { g.strokeStyle = fg; g.lineWidth = r * 0.06; g.beginPath(); g.arc(cx, cy, r * 0.97, 0, 7); g.stroke(); }
  g.fillStyle = fg;
  g.beginPath(); g.arc(cx, cy, r * 0.17, 0, 7); g.fill();
  for (let i = 0; i < 3; i++) {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / 3 - Math.PI / 6 + Math.PI / 3;
    g.beginPath(); g.arc(cx, cy, r * 0.82, a0 - Math.PI / 6, a0 + Math.PI / 6); g.arc(cx, cy, r * 0.27, a0 + Math.PI / 6, a0 - Math.PI / 6, true); g.closePath(); g.fill();
  }
  g.restore();
}
/** Biển tam giác/tròn cảnh báo trên cọc (đứng, mặt hướng +z). */
export function trefoilSign({ size = 0.36, poleH = 0.5, text = 'PHÓNG XẠ' } = {}) {
  const obj = new THREE.Group();
  const foot = disc(0.1, 0.03, P.bakelite, { seg: 20 }); obj.add(foot);
  const pole = disc(0.016, poleH, P.steel, { seg: 10, crease: 0 }); pole.position.y = 0.03; obj.add(pole);
  const plate = rbox(size, size * 1.25, 0.02, 0.02, 0xf2c230); plate.position.set(0, poleH, 0.02); obj.add(plate);
  const [c, g] = canvas2d(400, 500); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 400, 500);
  g.strokeStyle = '#1e1e20'; g.lineWidth = 14; g.strokeRect(14, 14, 372, 472);
  drawTrefoil(g, 200, 210, 150, { bg: null, ring: false });
  g.fillStyle = '#1e1e20'; g.font = `800 58px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 200, 430);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.94, size * 1.18), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  f.position.set(0, poleH + size * 0.625, 0.031); f.raycast = () => {}; obj.add(f);
  return obj;
}
/** Nhãn tam diệp tròn dán phẳng (mặt XY hướng +z). */
export function trefoilDecal(r = 0.08) {
  const [c, g] = canvas2d(256, 256); drawTrefoil(g, 128, 128, 124);
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.raycast = () => {};
  return m;
}

/* ======================================================================
 * Hộp chì đựng nguồn phóng xạ — chùm tia ra theo +x qua khe
 * ====================================================================== */
export function leadPig({ w = 0.5, h = 0.38, d = 0.42, slot = 0.07, label = 'NGUỒN', sub = '' } = {}) {
  const obj = new THREE.Group();
  const L = HN.lead, t = (h - slot) / 2;
  // thân: tấm dưới + tấm trên + hai thành bên + thành sau → để lộ khe ngang ở mặt +x
  const bot = rbox(w, t, d, 0.03, L); obj.add(bot);
  const top = rbox(w, t, d, 0.03, L); top.position.y = t + slot; obj.add(top);
  [-1, 1].forEach((s) => { const sw = rbox(w, slot + 0.02, (d - slot) / 2, 0.01, L, { crease: 0 }); sw.position.set(0, t - 0.01, s * (d / 4 + slot / 4)); obj.add(sw); });
  const back = rbox(0.12, slot + 0.02, slot + 0.01, 0.01, L, { crease: 0 }); back.position.set(-w / 2 + 0.06, t - 0.01, 0); obj.add(back);
  // nguồn: viên nang thép có đầu phát sáng nhẹ, nằm trong khe
  const cap = disc(0.026, 0.12, P.steel, { seg: 16, crease: 0, y0: -0.06 }); cap.rotation.z = -Math.PI / 2; cap.position.set(-w / 2 + 0.18, t + slot / 2, 0); obj.add(cap);
  const hot = glow('#ffcf6a', 0.16); hot.position.set(-w / 2 + 0.25, t + slot / 2, 0); hot.set(0.7); obj.add(hot);
  // nắp: tay nắm thép
  const hb = rbox(0.24, 0.04, 0.05, 0.015, P.steel); hb.position.set(0, h + 0.07, 0); obj.add(hb);
  [-1, 1].forEach((s) => { const lg = rbox(0.035, 0.08, 0.04, 0.01, P.steel, { crease: 0 }); lg.position.set(s * 0.1, h, 0); obj.add(lg); });
  // nhãn: tam diệp trên mặt trước + chữ in nổi
  const tf = trefoilDecal(0.075); tf.position.set(-w / 2 + 0.11, t / 2 + slot / 2 + 0.02, d / 2 + 0.002); obj.add(tf);
  const lb = decal(label, { h: 0.05, color: '#eef0f2' }); lb.position.set(0.06, h * 0.62, d / 2 + 0.002); obj.add(lb);
  if (sub) { const sb = decal(sub, { h: 0.04, color: '#eef0f2', weight: 700 }); sb.position.set(0.06, h * 0.38, d / 2 + 0.002); obj.add(sb); }
  const tt = flatText('Pb', { h: 0.09, color: '#e6e8ea' }); tt.position.set(-0.14, h + 0.002, 0.1); obj.add(tt);
  obj.userData.mouth = V(w / 2, t + slot / 2, 0);
  obj.userData.glow = hot;
  return obj;
}

/** Vỏ máy kiểu bàn điều khiển: mặt trước cao H, mặt trên dốc lên phía sau thêm rise (nhìn nghiêng là hình thang). Gốc ở đáy giữa. */
export function consoleBody(w, H, D, rise, hex) {
  const sh = new THREE.Shape();
  sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(D / 2, H); sh.lineTo(-D / 2, H + rise); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: w - 0.04, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 });
  geo.translate(0, 0, -(w - 0.04) / 2); geo.rotateY(-Math.PI / 2);
  return solid(geo, hex, { crease: 35 });
}

/* ======================================================================
 * Máy đếm Geiger: hộp đếm (LCD, loa, núm, đèn báo) + ống đếm cầm tay có cửa sổ mica
 * ====================================================================== */
export function geiger({ title = 'MÁY ĐẾM GEIGER', w = 0.9, unit = 'xung' } = {}) {
  const obj = new THREE.Group();
  const H = 0.36, D = 0.5;
  const RISE = 0.16;
  obj.add(consoleBody(w, H, D, RISE, HN.cream));
  const slope = new THREE.Group(); slope.position.set(0, H + 0.024, D / 2 + 0.012); slope.rotation.x = Math.atan2(RISE, D); obj.add(slope);
  const face = rbox(w - 0.06, 0.035, 0.34, 0.02, 0x6f7b88); face.position.set(0, -0.03, -0.17); slope.add(face);
  const lcd = lcdPlate(0.52, 0.13); lcd.rotation.x = -Math.PI / 2; lcd.position.set(-0.1, 0.008, -0.2); slope.add(lcd);
  const lcd2 = lcdPlate(0.52, 0.08); lcd2.rotation.x = -Math.PI / 2; lcd2.position.set(-0.1, 0.008, -0.06); slope.add(lcd2);
  // đèn báo + loa (lỗ tròn)
  const led = disc(0.022, 0.015, 0x8a2b22, { seg: 14, crease: 0 }); led.position.set(w / 2 - 0.14, 0.0, -0.27); slope.add(led);
  const ledG = glow('#ff5a3a', 0.16); ledG.position.set(w / 2 - 0.14, 0.03, -0.27); slope.add(ledG);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const hle = disc(0.009, 0.004, 0x2b2b2e, { seg: 8, crease: 0, edge: false, shadow: false }); hle.position.set(w / 2 - 0.19 + i * 0.05, 0.0, -0.17 + j * 0.05); slope.add(hle); }
  const kb = disc(0.04, 0.035, P.bakelite, { seg: 18 }); kb.position.set(w / 2 - 0.06, 0.0, -0.08); slope.add(kb);
  lcd.show('0'); lcd2.show('G–M');
  const tl = decal(title, { h: 0.042, color: '#2a2d33' }); tl.position.set(0, H * 0.45, D / 2 + 0.024); obj.add(tl);
  const ut = decal(unit, { h: 0.03, color: '#5a5f66', weight: 700 }); ut.position.set(0, H * 0.2, D / 2 + 0.024); obj.add(ut);
  // ổ cắm cáp ở mặt bên phải
  const sock = disc(0.03, 0.04, P.steel, { seg: 14 }); sock.rotation.z = -Math.PI / 2; sock.position.set(w / 2, H * 0.4, 0.05); obj.add(sock);
  // ống đếm (trục +x, cửa sổ mica ở đầu +x), tay cầm đen ở đầu −x; gốc ở tâm ống
  const probe = new THREE.Group();
  const tube = disc(0.05, 0.34, P.steel, { seg: 22, bevel: 0.01, y0: -0.17 }); tube.rotation.z = -Math.PI / 2; probe.add(tube);
  const win = disc(0.045, 0.012, 0x8a6a3a, { seg: 22, crease: 0, y0: 0 }); win.rotation.z = -Math.PI / 2; win.position.x = 0.17; probe.add(win);
  const ring = disc(0.055, 0.02, 0x8d949b, { seg: 22, crease: 0, y0: -0.01 }); ring.rotation.z = -Math.PI / 2; ring.position.x = 0.165; probe.add(ring);
  const hnd = disc(0.042, 0.2, P.bakelite, { seg: 18, rTop: 0.036, y0: -0.2 }); hnd.rotation.z = -Math.PI / 2; hnd.position.x = -0.17; probe.add(hnd);
  const lab = decal('G–M', { h: 0.04, color: '#3a3f46' }); lab.position.set(0, 0, 0.052); probe.add(lab);
  probe.userData.tail = V(-0.37, 0, 0);
  probe.userData.window = V(0.18, 0, 0);
  let n = 0, last = 0;
  const api = {
    obj, probe, lcd, lcd2,
    sock: V(w / 2 + 0.02, H * 0.4, 0.05),
    /** một xung: đèn loé + tiếng tách; quiet = không kêu (khi quá nhiều xung) */
    click(quiet = false) {
      n++; ledG.set(1); last = performance.now();
      if (!quiet) sfx.tick();
    },
    update() { if (performance.now() - last > 70) ledG.set(0); },
    get n() { return n; }, set n(v) { n = v; },
  };
  return api;
}

/* ======================================================================
 * Hộp màn hình số (vỏ kem, mặt nghiêng, 1–3 LCD, tên in trên mặt trước)
 * ====================================================================== */
export function displayBox({ title = '', w = 1.0, rows = 2, lcdW, hex = HN.cream } = {}) {
  const obj = new THREE.Group();
  const H = 0.3 + rows * 0.04, D = 0.18 + rows * 0.14;
  const RISE = D * 0.42;
  obj.add(consoleBody(w, H, D, RISE, hex));
  const slope = new THREE.Group(); slope.position.set(0, H + 0.024, D / 2 + 0.012); slope.rotation.x = Math.atan2(RISE, D); obj.add(slope);
  slope.add(Object.assign(rbox(w - 0.06, 0.03, rows * 0.15 + 0.06, 0.02, 0x6f7b88), {}));
  slope.children[0].position.set(0, -0.025, -(rows * 0.15 + 0.06) / 2);
  const lcds = [];
  for (let i = 0; i < rows; i++) { const l = lcdPlate(lcdW ?? w - 0.16, 0.12); l.rotation.x = -Math.PI / 2; l.position.set(0, 0.008, -0.1 - (rows - 1 - i) * 0.15); l.show('—'); slope.add(l); lcds.push(l); }
  if (title) { const t = decal(title, { h: 0.045, color: '#2a2d33' }); t.position.set(0, H * 0.45, D / 2 + 0.024); obj.add(t); }
  return { obj, lcds, H, D };
}

/* ======================================================================
 * Cân đĩa (cân Roberval kiểu treo): đòn cân đồng thau trên trụ, kim chỉ + thang, hai đĩa treo bằng 3 thanh
 * panL / panR: nhóm có gốc ở MẶT ĐĨA (đặt vật lên đây). setTilt(góc, dương = bên trái thấp). update(dt) mỗi khung.
 * ====================================================================== */
export function beamBalance({ arm = 0.9, H = 1.05, panR = 0.34, hang = 0.5, base = 1.0, hex = P.brass } = {}) {
  const obj = new THREE.Group();
  const bw = base * 2 * 0.9 + 0.3;
  obj.add(rbox(bw, 0.08, 0.6, 0.04, P.wood));
  const foot = rbox(0.34, 0.06, 0.34, 0.03, 0x5e6268); foot.position.y = 0.08; obj.add(foot);
  const col = disc(0.05, H - 0.14, P.steel, { seg: 18 }); col.position.y = 0.14; obj.add(col);
  const head = rbox(0.14, 0.1, 0.12, 0.03, 0x5e6268); head.position.y = H - 0.05; obj.add(head);
  // thang chia + kim chỉ
  const sc = new THREE.Group(); sc.position.set(0, 0.32, 0.07); obj.add(sc);
  const [c, g] = canvas2d(400, 220);
  g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 400, 220); g.strokeStyle = '#2b2b2e'; g.lineWidth = 4;
  for (let i = -5; i <= 5; i++) { const x = 200 + i * 34; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, i % 5 === 0 ? 120 : 70); g.stroke(); }
  g.fillStyle = '#2f5a9a'; g.font = `800 60px ${SANS}`; g.textAlign = 'center'; g.fillText('0', 200, 185);
  const scale = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  scale.raycast = () => {}; sc.add(Object.assign(rbox(0.44, 0.26, 0.02, 0.01, 0x5e6268), {})); sc.children[0].position.set(0, -0.13, -0.012);
  scale.position.z = 0.0; sc.add(scale);
  // đòn cân
  const beam = new THREE.Group(); beam.position.set(0, H + 0.02, 0.0); obj.add(beam);
  const bar = rbox(2 * arm + 0.1, 0.06, 0.05, 0.02, hex); bar.position.y = -0.03; beam.add(bar);
  const knife = disc(0.035, 0.05, P.steel, { seg: 12 }); knife.rotation.x = Math.PI / 2; knife.position.z = -0.03; beam.add(knife);
  const ptr = rbox(0.016, H - 0.4, 0.012, 0.005, 0x2b2b2e, { crease: 0 }); ptr.position.set(0, -(H - 0.4) - 0.02, 0.06); beam.add(ptr);
  const tipM = disc(0.012, 0.03, P.npole, { seg: 10, crease: 0 }); tipM.position.set(0, -(H - 0.4) - 0.03, 0.06); beam.add(tipM);
  [-1, 1].forEach((s) => { const k = disc(0.025, 0.05, P.steel, { seg: 12 }); k.position.set(s * arm, -0.07, 0); beam.add(k); });
  // đĩa treo
  const mkPan = () => {
    const pg = new THREE.Group();
    const dish = disc(panR, 0.04, hex, { seg: 40, rTop: panR * 0.92 }); dish.position.y = -0.04; pg.add(dish);
    const rimN = new THREE.Mesh(new THREE.TorusGeometry(panR * 0.97, 0.012, 8, 48), new THREE.MeshBasicMaterial({ color: tones(hex).lo })); rimN.rotation.x = Math.PI / 2; rimN.position.y = -0.002; pg.add(rimN);
    const hook = disc(0.02, 0.04, P.steel, { seg: 10 }); hook.position.y = hang - 0.02; pg.add(hook);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6, p0 = V(Math.cos(a) * panR * 0.92, 0, Math.sin(a) * panR * 0.92), p1 = V(0, hang, 0);
      const dvec = p1.clone().sub(p0), L = dvec.length();
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, L, 6).translate(0, L / 2, 0), new THREE.MeshBasicMaterial({ color: 0x7a7f86 }));
      rod.quaternion.setFromUnitVectors(V(0, 1, 0), dvec.normalize()); rod.position.copy(p0); rod.raycast = () => {}; pg.add(rod);
    }
    obj.add(pg); return pg;
  };
  const pL = mkPan(), pR = mkPan();
  const sp = spring(18);
  const place = () => {
    beam.rotation.z = sp.x;
    [[pL, -1], [pR, 1]].forEach(([pg, s]) => {
      const e = V(s * arm, -0.09, 0).applyAxisAngle(V(0, 0, 1), sp.x).add(beam.position);
      pg.position.set(e.x, e.y - hang, e.z);
    });
  };
  place();
  return {
    obj, beam, panL: pL, panR: pR,
    setTilt(a, now = false) { sp.t = a; if (now) { sp.x = a; sp.v = 0; place(); } },
    update(dt) { sp.step(dt); place(); },
    get tilt() { return sp.x; },
  };
}

/* ======================================================================
 * Ống năng lượng (ống thuỷ tinh đứng, cột sáng vàng dâng lên) — set(k) 0…1
 * ====================================================================== */
export function energyTube({ h = 0.9, r = 0.07, title = 'NĂNG LƯỢNG' } = {}) {
  const obj = new THREE.Group();
  obj.add(disc(r + 0.06, 0.06, P.bakelite, { seg: 24 }));
  const glass = disc(r, h, P.acrylic, { seg: 24, opacity: 0.25, crease: 0 }); glass.position.y = 0.06; glass.material.depthWrite = false; obj.add(glass);
  const fillM = new THREE.MeshBasicMaterial({ color: HN.energy, transparent: true, opacity: 0.9 });
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 1, 20).translate(0, 0.5, 0), fillM); fill.position.y = 0.07; fill.raycast = () => {}; obj.add(fill);
  const cap = disc(r + 0.02, 0.04, P.bakelite, { seg: 24 }); cap.position.y = 0.06 + h; obj.add(cap);
  const gl = glow('#ffd27a', 0.5); obj.add(gl);
  for (let i = 1; i < 10; i++) { const tk = rbox(0.03, 0.006, 0.006, 0.002, 0x2a2d33, { crease: 0, edge: false, shadow: false }); tk.position.set(r + 0.015, 0.06 + (h * i) / 10, r * 0.3); obj.add(tk); }
  if (title) { const t = decal(title, { h: 0.04, color: '#e8e4da' }); t.position.set(0, 0.03, r + 0.061); obj.add(t); }
  obj.set = (k) => { k = Math.max(0, Math.min(1, k)); fill.scale.y = Math.max(0.0001, k * (h - 0.02)); fill.visible = k > 0.002; gl.position.y = 0.07 + k * h; gl.set(k > 0.02 ? 0.5 + 0.4 * k : 0); };
  obj.set(0);
  return obj;
}

/* ======================================================================
 * Bó sóng γ (đoạn sin ngắn, trục +x) và loé sáng
 * ====================================================================== */
export function photon(hex = HN.gamma, { len = 0.34, amp = 0.05, waves = 4, r = 0.012 } = {}) {
  const pts = []; for (let i = 0; i <= 64; i++) { const u = i / 64; pts.push(V(-len / 2 + len * u, amp * Math.sin(u * Math.PI * 2 * waves) * Math.sin(u * Math.PI), 0)); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, r, 6), new THREE.MeshBasicMaterial({ color: hex }));
  m.raycast = () => {};
  const g = new THREE.Group(); g.add(m);
  const gl = glow('#ffe07a', len * 0.9); gl.set(0.5); g.add(gl);
  return g;
}
/** Loé sáng tại pos (toạ độ của parent), tự tắt. */
export function flash(ctx, parent, pos, { color = '#ffd27a', size = 0.8, ms = 600 } = {}) {
  const gl = glow(color, size); gl.position.copy(pos); parent.add(gl);
  ctx.tween(ms, (k) => gl.set(k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85)).then(() => { parent.remove(gl); gl.material.map?.dispose(); gl.material.dispose(); });
  return gl;
}

/* ======================================================================
 * Âm thanh chương 7 (tổng hợp WebAudio, theo nút tắt tiếng của sách)
 * ====================================================================== */
const AC = () => sound.ctx();
function tone(a, { f0, f1 = f0, dur = 0.12, type = 'sine', vol = 0.05, at = 0 }) {
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.85);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
}
function noise(a, { dur = 0.2, f = 800, q = 1, vol = 0.1, type = 'bandpass', at = 0 }) {
  const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = a.createBufferSource(); s.buffer = b;
  const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = a.createGain(); g.gain.value = vol;
  s.connect(fl).connect(g).connect(a.destination); s.start(a.currentTime + at);
}
export const hnSfx = {
  ...sfx,
  /** tiếng tách sắc của ống Geiger */
  geiger() { const a = AC(); if (!a) return; noise(a, { dur: 0.012, f: 3500, q: 0.8, vol: 0.35, type: 'highpass' }); },
  /** tiếng "bụp" khi hạt nhân vỡ (phân hạch) */
  pop(k = 1) { const a = AC(); if (!a) return; tone(a, { f0: 220, f1: 60, dur: 0.22, type: 'triangle', vol: 0.06 * k }); noise(a, { dur: 0.15, f: 600, vol: 0.08 * k }); },
  /** tiếng "vút" khi hạt bay ra / bay vào */
  whoosh(up = true) { const a = AC(); if (!a) return; tone(a, { f0: up ? 400 : 900, f1: up ? 900 : 380, dur: 0.22, type: 'sine', vol: 0.025 }); },
  /** hai hạt nhân nhập lại (nhiệt hạch) */
  fuse() { const a = AC(); if (!a) return; tone(a, { f0: 520, f1: 1560, dur: 0.35, type: 'triangle', vol: 0.04 }); tone(a, { f0: 2093, dur: 0.6, vol: 0.02, at: 0.25 }); },
  /** bật ngược / va chạm nảy ra */
  bounce() { const a = AC(); if (!a) return; tone(a, { f0: 700, f1: 420, dur: 0.1, type: 'square', vol: 0.02 }); },
  /** cân đĩa lệch / thăng bằng */
  clunk() { const a = AC(); if (!a) return; tone(a, { f0: 160, f1: 120, dur: 0.12, type: 'triangle', vol: 0.05 }); noise(a, { dur: 0.05, f: 1200, vol: 0.05 }); },
  /** chuông báo (sai) */
  buzz() { const a = AC(); if (!a) return; tone(a, { f0: 180, dur: 0.25, type: 'square', vol: 0.025 }); },
  /** đúng */
  ok() { const a = AC(); if (!a) return; tone(a, { f0: 660, dur: 0.12, type: 'triangle', vol: 0.04 }); tone(a, { f0: 990, dur: 0.2, type: 'triangle', vol: 0.04, at: 0.1 }); },
};
export { post };

/** Kí hiệu hạt nhân trong trang chữ HTML: số khối A ở trên, số proton Z ở dưới, căn phải, sát chữ X. */
export const nucH = (A, Z, X) => `<span class="nucH" style="display:inline-flex;align-items:center;white-space:nowrap"><span style="display:inline-flex;flex-direction:column;align-items:flex-end;font-size:0.62em;line-height:1.02;margin-right:0.08em">
<span>${A}</span><span>${String(Z).replace('-', '−')}</span></span>${X}</span>`.replace(/\n/g, '');

/** Kí hiệu nguyên tố Z = 1 … 94 (bảng tuần hoàn thu gọn). */
export const SYMS = ['n', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn',
  'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr', 'Rb', 'Sr', 'Y', 'Zr', 'Nb', 'Mo', 'Tc', 'Ru', 'Rh', 'Pd', 'Ag', 'Cd', 'In', 'Sn', 'Sb', 'Te', 'I', 'Xe', 'Cs', 'Ba',
  'La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu', 'Hf', 'Ta', 'W', 'Re', 'Os', 'Ir', 'Pt', 'Au', 'Hg', 'Tl', 'Pb',
  'Bi', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Th', 'Pa', 'U', 'Np', 'Pu'];
