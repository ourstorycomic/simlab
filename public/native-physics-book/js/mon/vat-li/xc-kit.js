// Bộ dụng cụ Chương 5 — Dòng điện xoay chiều · Máy biến áp · Truyền tải (phong cách "minh hoạ mềm" của mem-kit.js).
// Mọi vật dựng bằng solid / rbox / disc / routeWire; mỗi vật một màu gốc; gốc toạ độ ở ĐÁY giữa, mặt trước hướng +z (trừ khi ghi khác).
import * as THREE from 'three';
import { P, solid, rbox, disc, rodX, ball, decal, flatText, post, lcdPlate, canvas2d, canvasTex, glow, anaMeter, css } from './mem-kit.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SANS = '"Be Vietnam Pro", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
export const XC = {
  cream: 0xd9d4c8, panel: 0xe8e3d6, scopeBody: 0x8d99a6, steelDark: 0x7d858d, line: 0x2f5a9a, cur: 0xd9a441, force: 0xc8553d,
  hot: 0xc8553d, cold: 0x4f7cac, water: 0x6f9fc4, roof: 0x9a4a36, wall: 0xe4d6b8, grass: 0x7fa65a, conc: 0xb8b2a6, tank: 0x7f8fa6,
};

/** Bảng mặt in (canvas) dán lên mặt trước một hộp: draw(g, W, H) vẽ; trả mesh phẳng XY hướng +z. */
function panelMesh(w, h, px, draw) {
  const H = Math.round((px * h) / w);
  const [c, g] = canvas2d(px, H);
  draw(g, px, H);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  m.raycast = () => {};
  return m;
}
/** Núm xoay có vạch chỉ, mặt hướng +z. Trả nhóm; .turn(k) quay vạch (k 0…1). */
function knob(r = 0.055, hex = P.bakelite) {
  const g = new THREE.Group();
  const k = disc(r, 0.05, hex, { seg: 22 }); k.rotation.x = Math.PI / 2; g.add(k);
  const skirt = disc(r * 1.25, 0.012, 0x8d9096, { seg: 24, crease: 0 }); skirt.rotation.x = Math.PI / 2; g.add(skirt);
  const mark = rbox(0.008, r * 0.8, 0.006, 0.002, 0xf0ece2, { crease: 0, edge: false, shadow: false }); mark.position.set(0, 0, 0.051); g.add(mark);
  g.turn = (t) => { g.rotation.z = 2.2 - 4.4 * Math.min(1, Math.max(0, t)); };
  return g;
}
/** Cọc nằm ngang ở mặt trước (đầu cắm hướng +z). */
function frontPost(hex, s = 0.85) { const p = post(hex, s); p.rotation.x = Math.PI / 2; return p; }

/* ---------- Máy phát âm tần (nguồn xoay chiều điều chỉnh tần số, biên độ) ---------- */
export function funcGen({ title = 'MÁY PHÁT ÂM TẦN', sub = 'NGUỒN XOAY CHIỀU' } = {}) {
  const obj = new THREE.Group();
  const W = 1.12, H = 0.5, D = 0.62;
  obj.add(rbox(W, H, D, 0.05, XC.cream));
  const feet = [-1, 1].map((s) => { const f = rbox(0.12, 0.03, 0.5, 0.012, P.bakelite, { crease: 0 }); f.position.set(s * 0.42, -0.0, 0); return f; });
  feet.forEach((f) => { f.position.y = 0; obj.add(f); });
  obj.children[0].position.y = 0.03;
  const pan = panelMesh(1.04, 0.44, 900, (g, w, h) => {
    g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a4f57'; g.font = `800 34px ${SANS}`; g.fillText(title, 32, 50);
    g.font = `600 22px ${SANS}`; g.fillStyle = '#7a7d82'; g.fillText(sub, 32, 80);
    g.fillStyle = '#5a5e64'; g.font = `700 22px ${SANS}`; g.textAlign = 'center';
    g.fillText('TẦN SỐ', 610, 290); g.fillText('BIÊN ĐỘ', 760, 290); g.fillText('OUTPUT', 690, 372);
    // hình sin in trên bảng
    g.strokeStyle = '#2f5a9a'; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i <= 80; i++) { const x = 760 + i * 1.3, y = 52 - 16 * Math.sin((i / 80) * Math.PI * 2); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = '#9a9283'; g.lineWidth = 2; g.strokeRect(24, 100, 470, 170);
  });
  pan.position.set(0, 0.03 + H / 2, D / 2 + 0.003); obj.add(pan);
  const screen = lcdPlate(0.5, 0.17); screen.position.set(-0.26, 0.03 + H / 2 + 0.035, D / 2 + 0.006); obj.add(screen);
  const kF = knob(0.06), kU = knob(0.06); kF.position.set(0.2, 0.36, D / 2 + 0.03); kU.position.set(0.37, 0.36, D / 2 + 0.03); obj.add(kF, kU);
  const pwr = disc(0.022, 0.02, 0x4f9a5b, { seg: 12, crease: 0 }); pwr.rotation.x = Math.PI / 2; pwr.position.set(-0.46, 0.13, D / 2 + 0.005); obj.add(pwr);
  const sw = rbox(0.09, 0.06, 0.03, 0.012, P.bakelite, { crease: 0 }); sw.position.set(-0.36, 0.1, D / 2); obj.add(sw);
  const a = frontPost(P.wireRed), b = frontPost(P.wireBlack);
  a.position.set(0.21, 0.15, D / 2); b.position.set(0.37, 0.15, D / 2); obj.add(a, b);
  const sine = decal('~', { h: 0.08, color: '#5a5e64' }); sine.position.set(0.29, 0.15, D / 2 + 0.004); obj.add(sine);
  // tay cầm + lỗ thoát nhiệt hai bên
  [-1, 1].forEach((s) => { for (let i = 0; i < 4; i++) { const v = rbox(0.005, 0.03, 0.3, 0.002, 0x8d8a82, { crease: 0, edge: false, shadow: false }); v.position.set(s * (W / 2 + 0.001), 0.16 + i * 0.07, 0); obj.add(v); } });
  return { obj, a, b, screen, kF, kU, pwr };
}

/* ---------- Dao động kí (màn hình lưới 10 × 8 ô, vết sáng xanh) ---------- */
export function scope({ title = 'DAO ĐỘNG KÍ' } = {}) {
  const obj = new THREE.Group();
  const W = 1.25, H = 0.9, D = 0.8;
  const body = rbox(W, H, D, 0.06, XC.scopeBody); body.position.y = 0.03; obj.add(body);
  [-1, 1].forEach((s) => { const f = rbox(0.14, 0.035, 0.6, 0.012, P.bakelite, { crease: 0 }); f.position.set(s * 0.45, 0, 0.05); obj.add(f); });
  const bezel = rbox(0.8, 0.62, 0.04, 0.03, 0x2e3237); bezel.position.set(-0.17, 0.17, D / 2 + 0.01); obj.add(bezel);
  const px = 640, ph = 512;
  const [c, g] = canvas2d(px, ph); const t = canvasTex(c);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.576), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  scr.position.set(-0.17, 0.17 + 0.31, D / 2 + 0.032); scr.raycast = () => {}; obj.add(scr);
  const pan = panelMesh(0.36, 0.78, 300, (g2, w, h) => {
    g2.fillStyle = '#8d99a6'; g2.fillRect(0, 0, w, h);
    g2.fillStyle = '#23282e'; g2.font = `800 26px ${SANS}`; g2.textAlign = 'center'; g2.fillText(title, w / 2, 40);
    g2.font = `600 18px ${SANS}`; g2.fillStyle = '#2f353c';
    g2.fillText('VOLTS/DIV', w / 2, 120); g2.fillText('TIME/DIV', w / 2, 330); g2.fillText('CH1', w * 0.3, 600); g2.fillText('⏚', w * 0.72, 600);
  });
  pan.position.set(0.44, 0.03 + H / 2, D / 2 + 0.003); obj.add(pan);
  const k1 = knob(0.075, 0x2e3237), k2 = knob(0.075, 0x2e3237); k1.position.set(0.44, 0.62, D / 2 + 0.02); k2.position.set(0.44, 0.38, D / 2 + 0.02); obj.add(k1, k2);
  const a = frontPost(P.wireRed, 0.9), b = frontPost(P.wireBlack, 0.9);
  a.position.set(0.37, 0.16, D / 2); b.position.set(0.53, 0.16, D / 2); obj.add(a, b);
  // tay xách trên nóc
  const hd = rodX(0.9, 0.02, 0x2e3237); hd.position.set(0, H + 0.13, 0); obj.add(hd);
  [-0.45, 0.45].forEach((x) => { const s = rbox(0.04, 0.12, 0.05, 0.012, 0x2e3237, { crease: 0 }); s.position.set(x, H + 0.02, 0); obj.add(s); });
  const NX = 10, NY = 8;
  /** traces: [{ f(u) → số ô (−4…4), u ∈ [0,1] trên trục thời gian, color }]; marks: [{ u, y, text }]; vline: u */
  function plot({ traces = [], marks = [], vlines = [], hlines = [], label = '' } = {}) {
    g.fillStyle = '#16261d'; g.fillRect(0, 0, px, ph);
    const cx = (u) => 20 + u * (px - 40), cy = (y) => ph / 2 - (y * (ph - 40)) / NY;
    g.strokeStyle = 'rgba(120,200,150,0.22)'; g.lineWidth = 1.5;
    for (let i = 0; i <= NX; i++) { g.beginPath(); g.moveTo(cx(i / NX), cy(4)); g.lineTo(cx(i / NX), cy(-4)); g.stroke(); }
    for (let j = -4; j <= 4; j++) { g.beginPath(); g.moveTo(cx(0), cy(j)); g.lineTo(cx(1), cy(j)); g.stroke(); }
    g.strokeStyle = 'rgba(150,230,170,0.45)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(cx(0), cy(0)); g.lineTo(cx(1), cy(0)); g.stroke(); g.beginPath(); g.moveTo(cx(0.5), cy(4)); g.lineTo(cx(0.5), cy(-4)); g.stroke();
    hlines.forEach(({ y, color = '#e7c46a' }) => { g.setLineDash([10, 8]); g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx(0), cy(y)); g.lineTo(cx(1), cy(y)); g.stroke(); g.setLineDash([]); });
    vlines.forEach(({ u, color = '#e7c46a' }) => { g.setLineDash([10, 8]); g.strokeStyle = color; g.lineWidth = 2.5; g.beginPath(); g.moveTo(cx(u), cy(4)); g.lineTo(cx(u), cy(-4)); g.stroke(); g.setLineDash([]); });
    traces.forEach(({ f, color = '#8dffb0', upTo = 1 }) => {
      g.strokeStyle = color; g.lineWidth = 5; g.shadowColor = color; g.shadowBlur = 10; g.beginPath();
      const n = 320;
      for (let i = 0; i <= n * upTo; i++) { const u = i / n, y = Math.max(-4.2, Math.min(4.2, f(u))); i ? g.lineTo(cx(u), cy(y)) : g.moveTo(cx(u), cy(y)); }
      g.stroke(); g.shadowBlur = 0;
    });
    marks.forEach(({ u, y, text, color = '#e7c46a' }) => {
      g.fillStyle = color; g.beginPath(); g.arc(cx(u), cy(y), 7, 0, 7); g.fill();
      g.font = `700 24px ${MONO}`; g.textAlign = u > 0.7 ? 'right' : 'left'; g.textBaseline = 'bottom';
      g.fillText(text, cx(u) + (u > 0.7 ? -10 : 10), cy(y) - 8);
    });
    if (label) { g.fillStyle = '#b8f0c8'; g.font = `600 22px ${MONO}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(label, 26, 10); }
    t.needsUpdate = true;
  }
  plot();
  return { obj, a, b, plot, k1, k2, W, H, D };
}

/* ---------- Điện trở công suất trên đế (ống sứ quấn dây, vòng màu) ---------- */
export function resistor({ label = 'R' } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(0.62, 0.06, 0.3, 0.025, P.bakelite));
  [-1, 1].forEach((s) => { const k = rbox(0.04, 0.16, 0.12, 0.01, P.steel, { crease: 0 }); k.position.set(s * 0.22, 0.06, -0.04); obj.add(k); });
  const tube = rodX(0.4, 0.06, P.ceramic); tube.position.set(0, 0.2, -0.04); obj.add(tube);
  [[-0.1, 0x7a4a2a], [-0.04, 0x2d2d30], [0.02, 0xc9372c], [0.12, 0xc9a04a]].forEach(([x, c]) => { const b = rodX(0.025, 0.0625, c, { edge: false }); b.position.set(x, 0.2, -0.04); obj.add(b); });
  const a = post(P.wireRed, 0.8), b = post(P.wireBlack, 0.8);
  a.position.set(-0.22, 0.06, 0.09); b.position.set(0.22, 0.06, 0.09); obj.add(a, b);
  const t = decal(label, { h: 0.045, color: '#e0d9cc', weight: 700 }); t.position.set(0, 0.03, 0.151); obj.add(t);
  return { obj, a, b };
}

/** Vôn kế / ampe kế xoay chiều (kim, đo giá trị HIỆU DỤNG). */
export function acMeter({ sym = 'V', max = 300, major = 50, minor = 10, w = 0.8, h = 0.64, d = 0.5 } = {}) {
  return anaMeter({ min: 0, max, major, minor, sym: `${sym}~`, w, h, d, note: `XOAY CHIỀU · số chỉ hiệu dụng` });
}

/* ---------- Đồng hồ đa năng số (vỏ vàng, LCD, núm chọn thang, hai cọc) ---------- */
export function multimeter({ title = 'ĐỒNG HỒ SỐ', unit = 'V~' } = {}) {
  const obj = new THREE.Group();
  const body = rbox(0.42, 0.13, 0.62, 0.05, 0xd9a441); obj.add(body);
  const face = rbox(0.36, 0.02, 0.56, 0.03, 0x34302d, { crease: 0 }); face.position.y = 0.13; obj.add(face);
  const scr = lcdPlate(0.3, 0.12); scr.rotation.x = -Math.PI / 2; scr.position.set(0, 0.152, -0.17); obj.add(scr);
  const dial = disc(0.08, 0.03, 0x4a4f57, { seg: 24 }); dial.position.set(0, 0.15, 0.04); obj.add(dial);
  const ptr = rbox(0.012, 0.012, 0.07, 0.004, 0xf0ece2, { crease: 0, edge: false }); ptr.position.set(0, 0.18, 0.0); obj.add(ptr);
  const tt = flatText(title, { h: 0.034, color: '#e0d9cc', weight: 700 }); tt.position.set(0, 0.151, -0.06); obj.add(tt);
  const tu = flatText(unit, { h: 0.05, color: '#e7c46a', weight: 800 }); tu.position.set(0.1, 0.151, 0.1); obj.add(tu);
  const a = post(P.wireRed, 0.75), b = post(P.wireBlack, 0.75);
  a.position.set(0.09, 0.14, 0.21); b.position.set(-0.09, 0.14, 0.21); obj.add(a, b);
  return { obj, a, b, show: (s) => scr.show(s) };
}

/* ---------- Bình thuỷ tinh có nước (trong suốt, vạch chia), nắp bakelit có hai cọc + dây nung xoắn ---------- */
export function heaterJar({ r = 0.3, h = 0.72, level = 0.5, label = '' } = {}) {
  const obj = new THREE.Group();
  const prof = [[r - 0.012, 0.012], [r, 0], [r, h], [r - 0.012, h]].map(([x, y]) => new THREE.Vector2(x, y));
  const glass = solid(new THREE.LatheGeometry([new THREE.Vector2(0.0001, 0), new THREE.Vector2(r, 0), new THREE.Vector2(r, h)], 48), P.acrylic, { opacity: 0.2, crease: 0, edge: false, shadow: false, side: THREE.DoubleSide });
  glass.material.depthWrite = false; glass.renderOrder = 5; obj.add(glass);
  void prof;
  const rimRing = solid(new THREE.TorusGeometry(r, 0.012, 8, 48).rotateX(Math.PI / 2), P.acrylic, { crease: 0, edge: false, opacity: 0.5 }); rimRing.position.y = h; rimRing.material.depthWrite = false; obj.add(rimRing);
  let wHex = XC.water;
  const water = disc(r - 0.008, h * level, wHex, { bevel: 0.004, seg: 40, opacity: 0.55, edge: false, crease: 0, shadow: false });
  water.material = water.material.clone(); water.material.depthWrite = false; water.renderOrder = 3; water.position.y = 0.006; obj.add(water);
  // vạch chia
  for (let i = 1; i <= 6; i++) { const m = rbox(i % 2 ? 0.05 : 0.08, 0.005, 0.004, 0.001, 0x5a6670, { crease: 0, edge: false, shadow: false }); m.position.set(-r * 0.55, (h * i) / 7.5, r * 0.84); obj.add(m); }
  // nắp + hai cọc + dây nung xoắn ốc nhúng trong nước
  const lid = disc(r + 0.03, 0.06, P.bakelite, { seg: 40 }); lid.position.y = h; obj.add(lid);
  const a = post(P.wireRed, 0.8), b = post(P.wireBlack, 0.8);
  a.position.set(-0.13, h + 0.06, 0.12); b.position.set(0.13, h + 0.06, 0.12); obj.add(a, b);
  const pts = [], R0 = 0.07, yTop = h * level - 0.05, yBot = 0.1, turns = 9;
  pts.push(V(-0.13, h, 0.12), V(-0.13, yTop + 0.02, 0.12), V(-R0, yTop, 0));
  for (let i = 0; i <= turns * 20; i++) { const u = i / (turns * 20), a2 = Math.PI + u * turns * Math.PI * 2; pts.push(V(R0 * Math.cos(a2), yTop - (yTop - yBot) * u, R0 * Math.sin(a2))); }
  pts.push(V(0.02, yBot - 0.01, 0), V(0.13, yBot + 0.02, 0.12), V(0.13, h, 0.12));
  const coilMat = new THREE.MeshBasicMaterial({ color: 0x6b4f3a });
  const coilCurve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2);
  const coil = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 600, 0.011, 6), coilMat);
  // quầng nóng: ống trong mờ cộng màu bọc dây nung + đốm sáng dọc cuộn (hiện khi đun)
  const haloMat = new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const halo = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 300, 0.03, 6), haloMat); halo.raycast = () => {}; halo.renderOrder = 6;
  const sparks = [0.3, 0.5, 0.7].map((u) => { const s = glow('#ff9a4a', 0.42); s.position.copy(coilCurve.getPointAt(u)); obj.add(s); return s; });
  coil.raycast = () => {}; obj.add(coil, halo);
  if (label) { const t = decal(label, { h: 0.06, color: '#3a2a1a', weight: 800 }); t.position.set(0, h * 0.12, r + 0.004); obj.add(t); }
  const dimC = new THREE.Color(0x6b4f3a), hotC = new THREE.Color(0xffc060);
  return {
    obj, a, b, h, r,
    heat(k) { k = Math.min(1, Math.max(0, k)); coilMat.color.copy(dimC).lerp(hotC, Math.min(1, k * 1.3)); haloMat.opacity = 0.55 * k; sparks.forEach((s, i) => s.set(k * (0.75 + 0.25 * Math.sin(performance.now() / 180 + i * 2)))); },
    tint(hex) { if (hex === wHex) return; wHex = hex; const m = water.material; m.uniforms.c0.value = new THREE.Color(css(hex, 0, 0.24)); m.uniforms.c1.value = new THREE.Color(css(hex, 0, 0.12)); m.uniforms.c2.value = new THREE.Color(css(hex)); m.uniforms.c3.value = new THREE.Color(css(hex, 1, 0.12)); m.uniforms.cTop.value = new THREE.Color(css(hex, 1, 0.28)); },
  };
}
/** Màu nước theo nhiệt độ (20 °C xanh → 60 °C đỏ gạch). */
export function waterColor(t) {
  const k = Math.min(1, Math.max(0, (t - 20) / 40));
  const c = new THREE.Color(XC.water).lerp(new THREE.Color(0xc8704a), k);
  return c.getHex();
}

/** Nhiệt kế điện tử dạng bút (mem): que thép + đầu có màn hình nghiêng về người xem. Gốc = đầu mũi dò. */
export function penProbe({ stem = 0.62, title = '°C' } = {}) {
  const obj = new THREE.Group();
  const s = disc(0.012, stem, P.steel, { seg: 10, crease: 0, bevel: 0.004 }); obj.add(s);
  const col = disc(0.03, 0.06, P.bakelite, { seg: 16 }); col.position.y = stem; obj.add(col);
  const head = rbox(0.26, 0.16, 0.08, 0.035, 0xe7e1d2); head.position.y = stem + 0.06; obj.add(head);
  const scr = lcdPlate(0.2, 0.08); scr.position.set(0, stem + 0.15, 0.041); obj.add(scr);
  const tt = decal(title, { h: 0.03, color: '#5a5e64', weight: 700 }); tt.position.set(0.08, stem + 0.085, 0.041); obj.add(tt);
  return { obj, show: (x) => scr.show(x), top: stem + 0.22 };
}

/** Đồng hồ bấm giây để bàn (mặt số 60 s, kim giây + kim phút nhỏ). set(giây). Mặt hướng +z, gốc ở đáy. */
export function stopwatch({ r = 0.2 } = {}) {
  const obj = new THREE.Group();
  const stand = rbox(0.3, 0.05, 0.2, 0.02, P.bakelite); obj.add(stand);
  const body = disc(r, 0.08, 0xc9cdd2, { seg: 40, y0: -0.04 }); body.rotation.x = Math.PI / 2; body.position.set(0, 0.05 + r, 0); obj.add(body);
  const crown = disc(0.03, 0.05, 0xc9a04a, { seg: 14 }); crown.position.set(0, 0.05 + 2 * r, 0); obj.add(crown);
  const [c, g] = canvas2d(512, 512);
  g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill();
  g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, l = i % 5 ? 14 : 30; g.lineWidth = i % 5 ? 3 : 6; g.beginPath(); g.moveTo(256 + 230 * Math.sin(a), 256 - 230 * Math.cos(a)); g.lineTo(256 + (230 - l) * Math.sin(a), 256 - (230 - l) * Math.cos(a)); g.stroke(); if (!(i % 5)) { g.font = `700 34px ${SANS}`; g.fillText(String(i || 60), 256 + 172 * Math.sin(a), 256 - 172 * Math.cos(a)); } }
  g.strokeStyle = '#6b6f75'; g.lineWidth = 3; g.beginPath(); g.arc(256, 340, 56, 0, 7); g.stroke();
  for (let i = 0; i < 15; i++) { const a = (i / 15) * Math.PI * 2; g.beginPath(); g.moveTo(256 + 56 * Math.sin(a), 340 - 56 * Math.cos(a)); g.lineTo(256 + 46 * Math.sin(a), 340 - 46 * Math.cos(a)); g.stroke(); }
  g.font = `600 20px ${SANS}`; g.fillText('phút', 256, 372);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.88, 48), new THREE.MeshBasicMaterial({ map: canvasTex(c) }));
  face.position.set(0, 0.05 + r, 0.044); face.raycast = () => {}; obj.add(face);
  const mkHand = (len, w, hex, y0 = 0) => {
    const p = new THREE.Group(); const hnd = new THREE.Mesh(new THREE.BoxGeometry(w, len, 0.004).translate(0, len / 2 - 0.02, 0), new THREE.MeshBasicMaterial({ color: hex }));
    p.add(hnd); p.position.set(0, 0.05 + r + y0, 0.049); obj.add(p); return p;
  };
  const sec = mkHand(r * 0.82, 0.008, 0xc8553d), min = mkHand(r * 0.2, 0.008, 0x2a2d33, -r * 0.33);
  const hub = disc(0.014, 0.01, 0xc8553d, { seg: 12, edge: false, crease: 0 }); hub.rotation.x = Math.PI / 2; hub.position.set(0, 0.05 + r, 0.05); obj.add(hub);
  return { obj, set(s) { sec.rotation.z = -((s % 60) / 60) * Math.PI * 2; min.rotation.z = -((s / 60) % 15 / 15) * Math.PI * 2; } };
}

/* ---------- Ổ cắm điện + oát kế cắm ổ ---------- */
/** Ổ cắm điện trên tấm gỗ đứng (mặt trước +z) + công tơ/oát kế cắm vào ổ: LCD hiện công suất, dây ra phía trước. */
export function socketMeter() {
  const obj = new THREE.Group();
  const board = rbox(0.62, 0.62, 0.06, 0.02, P.wood); board.position.z = -0.03; obj.add(board);
  const plate = rbox(0.42, 0.3, 0.03, 0.03, 0xeeeae0); plate.position.set(0, 0.06, 0.015); obj.add(plate);
  const m = rbox(0.36, 0.34, 0.16, 0.05, 0xe7e1d2); m.position.set(0, 0.04, 0.1); obj.add(m);
  const scr = lcdPlate(0.28, 0.1); scr.position.set(0, 0.3, 0.181); obj.add(scr);
  const t = decal('OÁT KẾ · 220 V~ 50 Hz', { h: 0.024, color: '#5a5e64', weight: 700 }); t.position.set(0, 0.215, 0.181); obj.add(t);
  // ổ cắm phía trước oát kế (hai lỗ tròn)
  const sock = disc(0.075, 0.02, 0xd9d4c8, { seg: 28 }); sock.rotation.x = Math.PI / 2; sock.position.set(0, 0.12, 0.18); obj.add(sock);
  [-0.025, 0.025].forEach((x) => { const h = disc(0.009, 0.006, 0x34302d, { seg: 10, edge: false, crease: 0 }); h.rotation.x = Math.PI / 2; h.position.set(x, 0.12, 0.191); obj.add(h); });
  return { obj, show: (s) => scr.show(s), plugAt: V(0, 0.12, 0.2) };
}

/* ---------- Bàn là: đế thép mũi nhọn, thân vỏ trong (thấy dây nung), tay cầm, núm nhiệt, đèn báo, dây điện ---------- */
export function flatIron() {
  const obj = new THREE.Group();
  const sh = new THREE.Shape();
  sh.moveTo(-0.42, -0.2); sh.lineTo(0.18, -0.2); sh.quadraticCurveTo(0.46, -0.12, 0.54, 0); sh.quadraticCurveTo(0.46, 0.12, 0.18, 0.2); sh.lineTo(-0.42, 0.2); sh.quadraticCurveTo(-0.46, 0.2, -0.46, 0.16); sh.lineTo(-0.46, -0.16); sh.quadraticCurveTo(-0.46, -0.2, -0.42, -0.2);
  const base = solid(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }).rotateX(-Math.PI / 2), P.steel);
  base.position.y = 0.01; obj.add(base);
  // dây nung (vòng chữ U) nằm trên đế
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * Math.PI; pts.push(V(-0.3 + 0.62 * Math.sin(a) * 0.62 + 0.06, 0.085, 0.12 * Math.cos(a))); }
  const elMat = new THREE.MeshBasicMaterial({ color: 0x6b4f3a });
  const el = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.016, 8), elMat); el.raycast = () => {}; obj.add(el);
  // thân vỏ trong suốt
  const sh2 = new THREE.Shape(); sh2.moveTo(-0.4, -0.17); sh2.lineTo(0.15, -0.17); sh2.quadraticCurveTo(0.4, -0.1, 0.47, 0); sh2.quadraticCurveTo(0.4, 0.1, 0.15, 0.17); sh2.lineTo(-0.4, 0.17); sh2.lineTo(-0.4, -0.17);
  const shell = solid(new THREE.ExtrudeGeometry(sh2, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }).rotateX(-Math.PI / 2), 0x4f7cac, { opacity: 0.3, crease: 0, shadow: false });
  shell.position.y = 0.08; shell.material.depthWrite = false; shell.renderOrder = 4; obj.add(shell);
  // tay cầm (cung) + hai chân
  const hp = [V(-0.36, 0.22, 0), V(-0.34, 0.42, 0), V(0.0, 0.45, 0), V(0.22, 0.4, 0), V(0.3, 0.22, 0)];
  obj.add(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), 40, 0.045, 14), 0x34302d, { crease: 0 }));
  const dial = disc(0.07, 0.04, 0xc8553d, { seg: 22 }); dial.position.set(0.12, 0.25, 0); obj.add(dial);
  const lamp = ball(0.02, 0x8a4a3a); lamp.position.set(-0.05, 0.26, 0.1); obj.add(lamp);
  const lg = glow('#ff7a4a', 0.16); lg.position.copy(lamp.position); obj.add(lg);
  const t = decal('220 V – 1000 W', { h: 0.05, color: '#f3efe4', weight: 800 }); t.position.set(-0.05, 0.12, 0.19); obj.add(t);
  // đuôi dây (gốc cáp) ở sau tay cầm
  const tail = rodX(0.12, 0.03, 0x34302d); tail.position.set(-0.48, 0.24, 0); obj.add(tail);
  const dim = new THREE.Color(0x6b4f3a), hot = new THREE.Color(0xff7a32);
  return {
    obj, cordAt: V(-0.55, 0.24, 0),
    heat(k) { elMat.color.copy(dim).lerp(hot, Math.min(1, k)); lg.set(k > 0.05 ? 0.9 : 0); },
  };
}

/* ---------- Máy biến áp lõi lá thép: lõi khung chữ nhật (mặt phẳng XY), hai cuộn trên hai trụ đứng ---------- */
/**
 * W, H: kích thước ngoài của lõi; t: bề rộng thanh lõi; dz: bề dày lõi (chồng lá theo z).
 * laminated: true = nhiều lá mỏng (thấy khe), false = khối thép đặc. Trả { obj, core, flux (đường cong tâm lõi), coil(side, nDraw, opts) }.
 */
export function xfCore({ W = 1.5, H = 1.2, t = 0.22, dz = 0.3, laminated = true, hex = P.iron } = {}) {
  const obj = new THREE.Group();
  const core = new THREE.Group(); obj.add(core);
  const sh = new THREE.Shape();
  sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, H); sh.lineTo(-W / 2, H); sh.lineTo(-W / 2, 0);
  const hole = new THREE.Path(); hole.moveTo(-W / 2 + t, t); hole.lineTo(-W / 2 + t, H - t); hole.lineTo(W / 2 - t, H - t); hole.lineTo(W / 2 - t, t); hole.lineTo(-W / 2 + t, t);
  sh.holes.push(hole);
  const n = laminated ? 11 : 1, gap = laminated ? 0.006 : 0, th = (dz - gap * (n - 1)) / n;
  const plates = [];
  for (let i = 0; i < n; i++) {
    const geo = new THREE.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false });
    const p = solid(geo, laminated && i % 2 ? hex : laminated ? 0x55665e : hex, { crease: 30 });
    p.position.z = -dz / 2 + i * (th + gap); core.add(p); plates.push(p);
  }
  // đường tâm lõi (từ thông chạy vòng), theo chiều kim đồng hồ khi nhìn từ trước: lên ở trụ trái
  const xL = -W / 2 + t / 2, xR = W / 2 - t / 2, yB = t / 2, yT = H - t / 2, zf = dz / 2 + 0.03;
  const flux = new THREE.CurvePath();
  const pts = [V(xL, yB, zf), V(xL, yT, zf), V(xR, yT, zf), V(xR, yB, zf), V(xL, yB, zf)];
  for (let i = 0; i < 4; i++) flux.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  /** Cuộn dây trên trụ trái (side −1) hoặc phải (+1): ống cuộn + nDraw vòng đếm được (tối đa 2 lớp). */
  function coil(side, nDraw, { hexW = P.copper, bob = 0xcdbf9f, h = H - 2 * t - 0.08 } = {}) {
    const g = new THREE.Group();
    const x = side < 0 ? xL : xR, y0 = t + 0.04, y1 = y0 + h;
    const rb = Math.hypot(t, dz) / 2 + 0.02;
    const ring = (r0, r1, len, hx) => {
      const pp = [[r0, 0], [r1, 0], [r1, len], [r0, len], [r0, 0]].map(([a, b]) => new THREE.Vector2(a, b));
      return solid(new THREE.LatheGeometry(pp, 40), hx, { crease: 50, side: THREE.DoubleSide });
    };
    const tube = ring(rb - 0.012, rb, h, bob); tube.position.set(x, y0, 0); g.add(tube);
    [y0 - 0.02, y1].forEach((yy) => { const f = ring(rb - 0.012, rb + 0.09, 0.02, 0x6d5a45); f.position.set(x, yy, 0); g.add(f); });
    const layers = nDraw > 22 ? 2 : 1, per = Math.ceil(nDraw / layers), rw = Math.min(0.022, (h / per) * 0.42);
    let ends = null;
    for (let L = 0; L < layers; L++) {
      const cnt = Math.min(per, nDraw - L * per), R = rb + rw + L * 2.1 * rw, P2 = [];
      const nS = Math.max(1, cnt) * 28;
      for (let i = 0; i <= nS; i++) {
        const u = i / nS, a = u * cnt * Math.PI * 2;
        const yy = L % 2 ? y1 - 0.02 - (h - 0.04) * u : y0 + 0.02 + (h - 0.04) * u;
        P2.push(V(x + R * Math.sin(a), yy, R * Math.cos(a)));
      }
      if (cnt === 1) { P2.splice(0, 0, V(x + R * 0.0, y0 + 0.02, R)); }
      g.add(solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P2), nS, rw, 8), hexW, { crease: 0 }));
      if (L === 0) ends = { a: P2[0].clone() }; ends.b = P2[P2.length - 1].clone();
    }
    g.userData = { x, y0, y1, rb, ends };
    return g;
  }
  return { obj, core, plates, flux, coil, W, H, t, dz, xL, xR };
}

/* ---------- Cột điện cao thế (khung giàn thép), gốc ở chân giữa; xà ngang theo x ---------- */
/** h: chiều cao; arms: số tầng xà; trả { obj, hooks: [Vector3 cục bộ điểm treo dây] }. */
export function pylon({ h = 1.5, w = 0.34, arm = 0.42, hex = 0x8d949b } = {}) {
  const obj = new THREE.Group();
  const bar = (p, q, r = 0.012) => {
    const d = q.clone().sub(p), m = disc(r, d.length(), hex, { seg: 6, bevel: 0.002, crease: 0, edge: false });
    m.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); m.position.copy(p); obj.add(m);
  };
  const top = w * 0.28, legAt = (sx, sz, y) => { const k = y / h, ww = w / 2 + (top / 2 - w / 2) * k; return V(sx * ww, y, sz * ww); };
  const C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  C.forEach(([sx, sz]) => bar(legAt(sx, sz, 0), legAt(sx, sz, h), 0.016));
  const lv = [0, 0.25, 0.5, 0.72, 0.88, 1].map((k) => k * h);
  for (let i = 0; i < lv.length - 1; i++) for (let j = 0; j < 4; j++) {
    const [ax, az] = C[j], [bx, bz] = C[(j + 1) % 4];
    bar(legAt(ax, az, lv[i]), legAt(bx, bz, lv[i + 1]), 0.008);
    bar(legAt(ax, az, lv[i + 1]), legAt(bx, bz, lv[i + 1]), 0.008);
  }
  const hooks = [];
  [0.86, 0.68].forEach((k, i) => {
    const y = h * k, L = arm * (i ? 1.1 : 0.85);
    [-1, 1].forEach((s) => {
      bar(V(0, y, 0), V(s * L, y, 0), 0.014); bar(V(0, y + 0.1, 0), V(s * L, y, 0), 0.008);
      // chuỗi sứ cách điện
      for (let q = 0; q < 4; q++) { const d = disc(0.03, 0.012, 0xb9c6c9, { seg: 14, crease: 0 }); d.position.set(s * L, y - 0.03 - q * 0.025, 0); obj.add(d); }
      hooks.push(V(s * L, y - 0.13, 0));
    });
  });
  const cap = disc(0.02, 0.1, hex, { seg: 6, crease: 0 }); cap.position.y = h; obj.add(cap);
  const foot = rbox(w + 0.12, 0.04, w + 0.12, 0.015, XC.conc, { crease: 0 }); obj.add(foot);
  return { obj, hooks };
}

/** Nhà một tầng mái ngói, cửa sổ sáng khi có điện. Gốc ở đáy giữa, mặt trước +z. set(k) độ sáng 0…1. */
export function house({ w = 0.42, d = 0.36, h = 0.28, wall = XC.wall, roof = XC.roof } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(w, h, d, 0.015, wall));
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 - 0.04, 0); tri.lineTo(w / 2 + 0.04, 0); tri.lineTo(0, 0.2); tri.lineTo(-w / 2 - 0.04, 0);
  const r = solid(new THREE.ExtrudeGeometry(tri, { depth: d + 0.06, bevelEnabled: false }), roof); r.position.set(0, h, -d / 2 - 0.03); obj.add(r);
  const door = rbox(0.08, 0.15, 0.01, 0.005, 0x6d4a32, { crease: 0 }); door.position.set(-0.1, 0, d / 2); obj.add(door);
  const winMat = new THREE.MeshBasicMaterial({ color: 0x3e4a56 });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.09), winMat); win.position.set(0.07, 0.15, d / 2 + 0.004); win.raycast = () => {}; obj.add(win);
  const fr = rbox(0.14, 0.012, 0.012, 0.004, 0xf0ece2, { crease: 0, edge: false }); fr.position.set(0.07, 0.096, d / 2 + 0.004); obj.add(fr);
  const gl = glow('#ffd27a', 0.32); gl.position.set(0.07, 0.15, d / 2 + 0.03); obj.add(gl);
  const off = new THREE.Color(0x3e4a56), on = new THREE.Color(0xffe2a0);
  return { obj, set(k) { k = Math.max(0, Math.min(1, k)); winMat.color.copy(off).lerp(on, k); gl.set(k * 0.8); } };
}

/** Trạm biến áp ngoài trời: thùng dầu có cánh tản nhiệt, ba sứ xuyên trên nắp, biển tên. Gốc ở đáy giữa, mặt trước +z. */
export function xfStation({ label = 'TĂNG ÁP', s = 1 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(0.5 * s, 0.04, 0.4 * s, 0.015, XC.conc, { crease: 0 }));
  const tank = rbox(0.36 * s, 0.32 * s, 0.26 * s, 0.03, XC.tank); tank.position.y = 0.04; obj.add(tank);
  for (let i = 0; i < 5; i++) [-1, 1].forEach((sx) => { const f = rbox(0.06 * s, 0.26 * s, 0.012, 0.004, XC.tank, { crease: 0 }); f.position.set(sx * 0.21 * s, 0.07, (-0.1 + i * 0.05) * s); obj.add(f); });
  const bush = [];
  [-0.11, 0, 0.11].forEach((x) => {
    for (let q = 0; q < 4; q++) { const d = disc(0.026 * s, 0.022 * s, 0xb9c6c9, { seg: 14, crease: 0 }); d.position.set(x * s, 0.36 * s + 0.04 + q * 0.026 * s, 0); obj.add(d); }
    bush.push(V(x * s, 0.36 * s + 0.04 + 0.11 * s, 0));
  });
  const plate = decal(label, { h: 0.05 * s, color: '#f3efe4', weight: 800 }); plate.position.set(0, 0.04 + 0.17 * s, 0.131 * s); obj.add(plate);
  return { obj, bush };
}

/** Nhà máy điện: nhà tua-bin mái răng cưa, ống khói, biển tên. Gốc ở đáy giữa, mặt trước +z. */
export function powerPlant() {
  const obj = new THREE.Group();
  obj.add(rbox(0.9, 0.04, 0.6, 0.02, XC.conc, { crease: 0 }));
  const hall = rbox(0.74, 0.42, 0.46, 0.02, 0xd6cbb2); hall.position.y = 0.04; obj.add(hall);
  for (let i = 0; i < 3; i++) {
    const tri = new THREE.Shape(); tri.moveTo(0, 0); tri.lineTo(0.247, 0); tri.lineTo(0.247, 0.12); tri.lineTo(0, 0);
    const r = solid(new THREE.ExtrudeGeometry(tri, { depth: 0.46, bevelEnabled: false }), 0x8a7a64); r.position.set(-0.37 + i * 0.247, 0.46, -0.23); obj.add(r);
  }
  for (let i = 0; i < 4; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.12), new THREE.MeshBasicMaterial({ color: 0xffe2a0 })); w.position.set(-0.27 + i * 0.18, 0.28, 0.231); w.raycast = () => {}; obj.add(w); }
  const st = disc(0.07, 0.95, 0xb5aa98, { seg: 20, rTop: 0.055 }); st.position.set(0.3, 0.04, -0.12); obj.add(st);
  [0.6, 0.8].forEach((y) => { const b = disc(0.064, 0.04, 0xc8553d, { seg: 20, crease: 0 }); b.position.set(0.3, y, -0.12); obj.add(b); });
  const t = decal('NHÀ MÁY ĐIỆN', { h: 0.06, color: '#3a2f24', weight: 800 }); t.position.set(0, 0.13, 0.232); obj.add(t);
  return { obj };
}

/** Chữ in trên GIẤY (trước bàn) màu mực đậm. */
export const paperInk = (text, h = 0.12, color = '#2a2d33', weight = 800) => flatText(text, { h, color, weight });

/* ---------- Nguồn xoay chiều / một chiều có hai màn hình U, I và cần chọn "~ / =" ---------- */
/** Mặt trước +z. Trả { obj, a, b, showU(s), showI(s), setMode(ac, ctx) }. */
export function acdcSource({ title = 'NGUỒN ĐIỆN', sub = 'xoay chiều ~ / một chiều =' } = {}) {
  const obj = new THREE.Group();
  const W = 1.1, H = 0.56, D = 0.62;
  const body = rbox(W, H, D, 0.05, XC.cream); body.position.y = 0.03; obj.add(body);
  [-1, 1].forEach((s) => { const f = rbox(0.12, 0.035, 0.5, 0.012, P.bakelite, { crease: 0 }); f.position.set(s * 0.42, 0, 0); obj.add(f); });
  const pan = panelMesh(1.02, 0.5, 900, (g, w, h) => {
    g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a4f57'; g.font = `800 34px ${SANS}`; g.fillText(title, 30, 46);
    g.font = `600 22px ${SANS}`; g.fillStyle = '#7a7d82'; g.fillText(sub, 30, 76);
    g.fillStyle = '#5a5e64'; g.font = `700 24px ${SANS}`; g.textAlign = 'center';
    g.fillText('~', 70, 420); g.fillText('=', 200, 420); g.fillText('U', 640, 120); g.fillText('I', 640, 225);
  });
  pan.position.set(0, 0.03 + H / 2, D / 2 + 0.003); obj.add(pan);
  const sU = lcdPlate(0.36, 0.11), sI = lcdPlate(0.36, 0.11);
  sU.position.set(0.21, 0.03 + H / 2 + 0.12, D / 2 + 0.006); sI.position.set(0.21, 0.03 + H / 2 - 0.01, D / 2 + 0.006); obj.add(sU, sI);
  const k = knob(0.05); k.position.set(-0.3, 0.38, D / 2 + 0.03); obj.add(k);
  const lever = new THREE.Group(); lever.position.set(-0.4, 0.14, D / 2 + 0.01);
  lever.add(rbox(0.026, 0.11, 0.026, 0.01, P.steel, { crease: 0 }));
  const lk = disc(0.024, 0.03, P.npole, { seg: 12, crease: 0 }); lk.position.y = 0.1; lever.add(lk);
  lever.rotation.z = 0.55; obj.add(lever);
  const a = frontPost(P.wireRed), b = frontPost(P.wireBlack);
  a.position.set(0.2, 0.14, D / 2); b.position.set(0.38, 0.14, D / 2); obj.add(a, b);
  return {
    obj, a, b, knob: k,
    showU: (s) => sU.show(s), showI: (s) => sI.show(s),
    async setMode(ac, ctx) { const to = ac ? 0.55 : -0.55, from = lever.rotation.z; if (ctx) await ctx.tween(300, (t) => { lever.rotation.z = from + (to - from) * t; }); else lever.rotation.z = to; },
  };
}

/**
 * Bảng tải: hộp màu kem, mặt nghiêng NGỬA VỀ PHÍA NGƯỜI XEM (thấp ở trước, cao ở sau) có hai màn hình U, I (xoay chiều),
 * đèn trên nóc phía sau, hai cọc ở bậc phía trước. set(k) độ sáng.
 * (Sửa 2026-11-30: bản đầu mặt dốc quay ra SAU nên hai màn hình chìm trong hộp, nhìn thành mảng xanh đen.)
 */
export function loadPanel({ title = 'BẢNG TẢI' } = {}) {
  const obj = new THREE.Group();
  const ZF = 0.3, ZB = -0.3, YF = 0.2, YB = 0.5;
  const sh = new THREE.Shape(); sh.moveTo(ZF, 0); sh.lineTo(ZF, YF); sh.lineTo(ZB, YB); sh.lineTo(ZB, 0); sh.lineTo(ZF, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  geo.rotateY(-Math.PI / 2); geo.translate(0.4, 0, 0);     // trục hình (x) → z thế giới, chiều đùn → x
  const box = solid(geo, XC.cream); obj.add(box);
  const ang = Math.atan2(ZF - ZB, YB - YF);                 // góc giữa pháp tuyến mặt dốc và +z
  const nY = Math.sin(ang), nZ = Math.cos(ang);
  const tilt = new THREE.Group(); tilt.position.set(0, (YF + YB) / 2 + 0.024 * nY, 0.024 * nZ); tilt.rotation.x = -ang; obj.add(tilt);
  const face = rbox(0.74, 0.004, 0.5, 0.02, 0x3c4046, { crease: 0, edge: false, shadow: false }); face.rotation.x = Math.PI / 2; face.position.z = -0.003; tilt.add(face);
  const sU = lcdPlate(0.3, 0.11), sI = lcdPlate(0.3, 0.11);
  sU.position.set(-0.18, 0.03, 0.004); sI.position.set(0.18, 0.03, 0.004); tilt.add(sU, sI);
  const lab = (t, x) => { const d = decal(t, { h: 0.034, color: '#e3e6ea', weight: 700 }); d.position.set(x, -0.065, 0.004); tilt.add(d); };
  lab('U (V~)', -0.18); lab('I (A~)', 0.18);
  const tt = decal(title, { h: 0.038, color: '#e3e6ea', weight: 800 }); tt.position.set(0, 0.155, 0.004); tilt.add(tt);
  // đèn trên nóc phía sau
  const yTop = YB - 0.02;
  const sock = disc(0.08, 0.1, P.brass, { seg: 24 }); sock.position.set(0, yTop, -0.2); obj.add(sock);
  const glass = solid(new THREE.SphereGeometry(0.15, 28, 20), P.acrylic, { opacity: 0.22, crease: 0, edge: false, shadow: false });
  glass.position.set(0, yTop + 0.24, -0.2); glass.material.depthWrite = false; glass.renderOrder = 4; obj.add(glass);
  const filMat = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
  const fil = []; for (let i = 0; i <= 40; i++) { const t = i / 40; fil.push(V(-0.06 + 0.12 * t, yTop + 0.24 + 0.014 * Math.sin(t * Math.PI * 10), -0.2 + 0.014 * Math.cos(t * Math.PI * 10))); }
  const fm = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fil), 80, 0.004, 6), filMat); fm.raycast = () => {}; obj.add(fm);
  const gl = glow('#ffcf6a', 0.9); gl.position.set(0, yTop + 0.24, -0.2); obj.add(gl);
  const step = rbox(0.6, 0.04, 0.14, 0.015, XC.cream); step.position.set(0, 0, 0.47); obj.add(step);
  const a = post(P.wireRed, 0.85), b = post(P.wireBlack, 0.85);
  a.position.set(-0.2, 0.04, 0.47); b.position.set(0.2, 0.04, 0.47); obj.add(a, b);
  const dim = new THREE.Color(0x5a4a3a), hot = new THREE.Color(0xffe2a0);
  return { obj, a, b, showU: (s) => sU.show(s), showI: (s) => sI.show(s), set(k) { k = Math.max(0, Math.min(1, k)); gl.set(k); filMat.color.copy(dim).lerp(hot, Math.min(1, k * 1.6)); } };
}

/**
 * Nền sa bàn ngoài trời đặt trên bàn thí nghiệm: khung gỗ nâu sẫm + mặt đất cỏ xanh lá ấm (khác hẳn màu dụng cụ),
 * có tấm nhận bóng riêng (tấm cỏ che mất lớp nhận bóng của bench). Gốc ở đáy giữa; userData.top = độ cao mặt cỏ.
 */
export function terrain(w = 5.0, d = 2.75, { grass = XC.grass, path = 0xb59a6a } = {}) {
  const g = new THREE.Group();
  const frame = rbox(w, 0.05, d, 0.03, 0x6b4a2e, { crease: 0 }); g.add(frame);
  const top = rbox(w - 0.1, 0.02, d - 0.1, 0.02, grass, { crease: 0, shadow: false, edge: false }); top.position.y = 0.05; g.add(top);
  // đường đất mảnh chạy dọc để mặt cỏ đỡ đơn điệu
  const road = rbox(w - 0.3, 0.004, 0.16, 0.02, path, { crease: 0, edge: false, shadow: false }); road.position.set(0, 0.07, d / 2 - 0.35); g.add(road);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, d - 0.12), new THREE.ShadowMaterial({ color: 0x10140c, opacity: 0.38, depthWrite: false }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.0735; catcher.receiveShadow = true; catcher.raycast = () => {}; catcher.renderOrder = 1; g.add(catcher);
  g.userData.top = 0.07;
  return g;
}

/** Ổn áp (biến áp tự ngẫu) để bàn: vỏ kem, đồng hồ kim U (0–250 V), núm xoay lớn, đèn nguồn. Mặt trước +z. set(U) đặt kim. */
export function variac() {
  const obj = new THREE.Group();
  const body = rbox(0.78, 0.62, 0.52, 0.05, XC.cream); obj.add(body);
  const [c, g] = canvas2d(512, 300);
  g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, 512, 300);
  const C = 256, base = 270, R = 210, A0 = -1.0, A1 = 1.0, ang = (v) => A0 + ((A1 - A0) * v) / 250;
  g.strokeStyle = '#2b2b2e'; g.lineWidth = 4; g.beginPath(); g.arc(C, base, R, -Math.PI / 2 + A0, -Math.PI / 2 + A1); g.stroke();
  for (let v = 0; v <= 250; v += 10) { const a = ang(v), L = v % 50 ? 14 : 28; g.lineWidth = v % 50 ? 3 : 5; g.beginPath(); g.moveTo(C + R * Math.sin(a), base - R * Math.cos(a)); g.lineTo(C + (R + L) * Math.sin(a), base - (R + L) * Math.cos(a)); g.stroke(); if (!(v % 50)) { g.fillStyle = '#2f5a9a'; g.font = '700 30px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(String(v), C + (R - 30) * Math.sin(a), base - (R - 30) * Math.cos(a) + 10); } }
  g.fillStyle = '#2b2b2e'; g.font = '800 54px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText('V~', C, base - 70);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.29), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  face.position.set(0, 0.43, 0.262); face.raycast = () => {}; obj.add(face);
  const rim = rbox(0.54, 0.02, 0.02, 0.008, 0x34302d, { crease: 0 }); rim.position.set(0, 0.575, 0.265); obj.add(rim);
  const piv = new THREE.Group(); piv.position.set(0, 0.43 - 0.145 + 0.29 * (30 / 300), 0.266); obj.add(piv);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.2, 0.003).translate(0, 0.1, 0), new THREE.MeshBasicMaterial({ color: 0xc8553d })); piv.add(needle);
  const k = knob(0.09); k.position.set(-0.12, 0.15, 0.27); obj.add(k);
  const lamp = disc(0.022, 0.02, 0x4f9a5b, { seg: 12, crease: 0 }); lamp.rotation.x = Math.PI / 2; lamp.position.set(0.25, 0.15, 0.262); obj.add(lamp);
  const t = decal('ỔN ÁP 0 – 250 V', { h: 0.036, color: '#4a4f57', weight: 800 }); t.position.set(0.12, 0.06, 0.262); obj.add(t);
  return { obj, set(U) { piv.rotation.z = -ang(Math.max(0, Math.min(250, U))); k.turn(U / 250); } };
}

/** Ampe kìm: thân vàng có màn hình, hàm kìm tròn ôm quanh một dây (dây chạy theo trục x qua tâm hàm). Gốc = tâm hàm. */
export function clampMeter({ r = 0.09 } = {}) {
  const obj = new THREE.Group();
  const jaw = solid(new THREE.TorusGeometry(r, 0.028, 10, 36, Math.PI * 1.85).rotateY(Math.PI / 2).rotateX(0.2), 0xc8553d, { crease: 0 });
  obj.add(jaw);
  const body = rbox(0.06, 0.32, 0.17, 0.03, 0xd9a441); body.position.set(0, r + 0.0, 0); obj.add(body);
  const scr = lcdPlate(0.14, 0.07); scr.position.set(0, r + 0.22, 0.087); obj.add(scr);
  return { obj, show: (s) => scr.show(s) };
}

/**
 * Toạ độ của điểm v (cục bộ của obj) trong hệ của CHA obj — chỉ dùng vị trí + hướng của obj (không phụ thuộc matrixWorld).
 * Bỏ qua obj.scale: sau ctx.add, hiệu ứng bật lên đang thu tỉ lệ về ~0 (lỗi 2026-11-30: dây cao thế 5.8 co về một điểm).
 * Vật có phóng to riêng thì truyền s.
 */
export function toParent(obj, v, s = 1) {
  return v.clone().applyMatrix4(new THREE.Matrix4().compose(obj.position, obj.quaternion, new THREE.Vector3(s, s, s)));
}

/* ---------- Nước chảy: vân sáng trôi theo dòng (kết cấu canvas cuộn dọc đường đi) ---------- */
let WATER_CV = null;
function waterCanvas() {
  if (WATER_CV) return WATER_CV;
  const [c, g] = canvas2d(256, 128);
  g.fillStyle = '#3f86c4'; g.fillRect(0, 0, 256, 128);
  for (let i = 0; i < 46; i++) {
    const x = (i * 97) % 256, y = (i * 53) % 128, w = 30 + ((i * 31) % 60), a = 0.18 + ((i * 7) % 10) / 30;
    g.strokeStyle = `rgba(220,240,255,${a})`; g.lineWidth = 2 + (i % 3); g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.3, y - 4, x + w * 0.7, y + 4, x + w, y); g.stroke();
  }
  WATER_CV = c;
  return c;
}
/**
 * Dòng nước chảy dọc một đường cong (trong ống trong suốt / máng): ống nước mờ có vân sáng trôi theo chiều vẽ đường.
 * Trả { obj, update(dt, speed) } — speed > 0 chảy theo chiều vẽ, 0 = nước đứng yên.
 */
export function flowWater(curve, r = 0.07, { rep = 6, opacity = 0.85, seg } = {}) {
  const t = canvasTex(waterCanvas()); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(Math.max(1, Math.round(curve.getLength() * rep)), 2);
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, seg ?? Math.max(48, Math.round(curve.getLength() * 60)), r, 14), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false }));
  m.raycast = () => {}; m.renderOrder = 3;
  return { obj: m, update(dt, speed) { t.offset.x -= dt * speed; } };
}
/** Mặt nước phẳng (hồ, kênh) nằm ngang, vân trôi theo hướng dir = [x, z]. Trả { obj, update(dt, speed) }. */
export function waterSheet(w, d, { rep = 3, dir = [0, 1], opacity = 0.9 } = {}) {
  const t = canvasTex(waterCanvas()); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.center.set(0.5, 0.5); t.rotation = Math.atan2(dir[1], dir[0]);
  t.repeat.set(Math.max(1, w * rep), Math.max(1, d * rep));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.raycast = () => {}; m.renderOrder = 3;
  return { obj: m, update(dt, speed) { t.offset.x -= dt * speed; } };
}

/**
 * Biển tên nổi khối 3D đặt trên nóc một vật (trạm biến áp…): tấm biển bo góc dày, viền, chữ trắng đậm, hai chân thép.
 * Mặt biển hướng +z, hơi ngả ra sau cho dễ đọc. Gốc ở chân biển (đặt vào nóc vật). h = chiều cao chân.
 */
export function signBoard(text, { w = 0.78, bh = 0.2, h = 0.3, color = 0x2f5a9a } = {}) {
  const g = new THREE.Group();
  [-1, 1].forEach((s) => { const leg = disc(0.012, h, P.steel, { seg: 8, crease: 0 }); leg.position.x = s * (w / 2 - 0.08); g.add(leg); });
  const board = new THREE.Group(); board.position.y = h; board.rotation.x = -0.25; g.add(board);
  const plate = rbox(w, bh, 0.05, 0.03, color); board.add(plate);
  const rim = rbox(w - 0.05, bh - 0.05, 0.004, 0.02, 0xf3efe4, { crease: 0, edge: false, shadow: false }); rim.position.set(0, 0.025, 0.026); board.add(rim);
  const inner = rbox(w - 0.08, bh - 0.08, 0.006, 0.018, color, { crease: 0, edge: false, shadow: false }); inner.position.set(0, 0.04, 0.027); board.add(inner);
  // chữ chiếm ~40 % chiều cao biển, chừa lề rộng quanh chữ (góp ý: biển nhỏ so với chữ)
  const t = decal(text, { h: bh * 0.4, color: '#ffffff', weight: 900 }); t.position.set(0, bh / 2, 0.032); board.add(t);
  const back = decal(text, { h: bh * 0.4, color: '#ffffff', weight: 900 }); back.rotation.y = Math.PI; back.position.set(0, bh / 2, -0.026); board.add(back);
  return g;
}
