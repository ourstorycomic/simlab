// BỘ CÔNG CỤ VẼ MÔ HÌNH VẬT LÍ — phong cách "bản vẽ kĩ thuật sống":
// dụng cụ đúng kích thước, vật liệu thật (thép, đồng thau, thuỷ tinh, cao su), vạch chia đọc được,
// mặt cắt có gạch theo quy ước bản vẽ kĩ thuật, nhãn đánh số có đường dẫn (như hình trong đề).
// Không dùng khối bo tròn kiểu đồ chơi của sách Tin học.
import * as THREE from 'three';
import { label } from '../../engine/sketch.js';

/** 1 cm ngoài đời = 0,12 đơn vị cảnh. Mọi bộ phận dùng chung tỉ lệ này → tỉ lệ giữa các bộ phận đúng như thật.
 *  Giữ mô hình cao ≤ khoảng 2,5 đơn vị như các mô hình sách Tin học, để góc nhìn "mô hình" thấy trọn. */
export const CM = 0.12;

/** Bảng màu trầm (hợp nền giấy). */
export const COL = {
  ink: 0x2a2d33, steel: 0xa3abb3, dark: 0x4a535c, brass: 0xb08d57, rubber: 0x2b2b2e,
  glass: 0xcfe2e9, gas: 0x3f6f9e, brick: 0xc8553d, moss: 0x5b9a68, honey: 0xd9a441, plastic: 0x3d4650,
};
export const INKS = '#2a2d33';
const FONT = '"Be Vietnam Pro", system-ui, sans-serif';

/* ---------- Vật liệu ---------- */
export function mat(kind, color) {
  const S = (o) => new THREE.MeshStandardMaterial({ envMapIntensity: 1, ...o });
  switch (kind) {
    case 'steel': return S({ color: color ?? COL.steel, metalness: 0.75, roughness: 0.3 });
    case 'dark': return S({ color: color ?? COL.dark, metalness: 0.5, roughness: 0.45 });
    case 'brass': return S({ color: color ?? COL.brass, metalness: 0.85, roughness: 0.33 });
    case 'rubber': return S({ color: color ?? COL.rubber, metalness: 0, roughness: 0.85 });
    case 'plastic': return S({ color: color ?? COL.plastic, metalness: 0.05, roughness: 0.55 });
    case 'glass': return S({
      color: color ?? COL.glass, metalness: 0.1, roughness: 0.04, transparent: true, opacity: 0.2,
      depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6,
    });
    default: return S({ color: color ?? 0xcccccc, roughness: 0.6 });
  }
}
export const inkLine = (opacity = 0.55) => new THREE.LineBasicMaterial({ color: COL.ink, transparent: true, opacity });

/** Thêm nét viền mực (cạnh sắc) cho một mesh — giữ chất "bản vẽ" trên nền giấy. */
export function inkEdges(mesh, angle = 35, opacity = 0.5) {
  const l = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, angle), inkLine(opacity));
  l.raycast = () => {};
  mesh.add(l);
  return mesh;
}
export function shadowed(o) { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; }

export function canvas(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); g.textRendering = 'optimizeSpeed';
  return [c, g];
}
export function texOf(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

/* ---------- Gạch mặt cắt theo quy ước bản vẽ kĩ thuật ---------- */
const HATCH = {
  metal: { bg: '#c3c9ce', line: '#2a2d33', step: 16, w: 3 },            // kim loại: gạch chéo 45° đều
  dark: { bg: '#8b939b', line: '#23262b', step: 16, w: 3 },
  glass: { bg: '#e4eff3', line: '#5f8191', step: 32, w: 2, double: true }, // thuỷ tinh: cặp nét mảnh thưa
  rubber: { bg: '#2b2b2e', line: '#6a6d73', step: 16, w: 2, cross: true }, // cao su / vật liệu phi kim: gạch lưới đậm
  insul: { bg: '#e2d3b0', line: '#8a7650', step: 18, w: 2, cross: true },  // vật liệu cách nhiệt (đệm, gỗ): gạch lưới thưa, màu sáng
};
const hatchCanvas = new Map();
export function hatchTexture(kind, repeatX = 1, repeatY = 1) {
  if (!hatchCanvas.has(kind)) {
    const s = HATCH[kind], [c, g] = canvas(128, 128);
    g.fillStyle = s.bg; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = s.line; g.lineWidth = s.w;
    const diag = (o, flip) => { g.beginPath(); if (flip) { g.moveTo(o, 0); g.lineTo(o + 128, 128); } else { g.moveTo(o, 128); g.lineTo(o + 128, 0); } g.stroke(); };
    for (let o = -128; o <= 128; o += s.step) {
      diag(o, false);
      if (s.double) diag(o + 7, false);
      if (s.cross) diag(o, true);
    }
    hatchCanvas.set(kind, c);
  }
  const t = texOf(hatchCanvas.get(kind));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  return t;
}
const TILE = 0.3; // một ô gạch = 0,3 đơn vị cảnh

/**
 * Mặt cắt phẳng hình chữ nhật trong hệ toạ độ của khối bị cắt (trục khối = trục y qua gốc):
 * plane 'x' = nằm trên mặt x = 0, trải theo z ∈ [a0, a1]; plane 'z' = nằm trên mặt z = 0, trải theo x ∈ [a0, a1].
 */
export function capRect(kind, plane, a0, a1, y0, y1) {
  const w = a1 - a0, h = y1 - y0;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({
    map: hatchTexture(kind, w / TILE, h / TILE), roughness: 0.85, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }));
  if (plane === 'x') { m.rotation.y = Math.PI / 2; m.position.set(0.0015, (y0 + y1) / 2, (a0 + a1) / 2); }
  else m.position.set((a0 + a1) / 2, (y0 + y1) / 2, 0.0015);
  const edge = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), inkLine(0.9));
  m.add(edge);
  m.userData.cap = true;
  return m;
}
/** Mặt cắt tròn (tiết diện dây, gioăng). */
export function capCircle(kind, plane, a, y, r) {
  const m = new THREE.Mesh(new THREE.CircleGeometry(r, 24), new THREE.MeshStandardMaterial({
    map: hatchTexture(kind, (2 * r) / TILE, (2 * r) / TILE), roughness: 0.85, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  }));
  if (plane === 'x') { m.rotation.y = Math.PI / 2; m.position.set(0.0015, y, a); } else m.position.set(a, y, 0.0015);
  m.userData.cap = true;
  return m;
}

/**
 * MẶT CẮT 1/4: bỏ đi góc phần tư phía trước – bên phải (x > 0 và z > 0 trong hệ toạ độ của `root`)
 * để thấy bên trong mà vẫn giữ 3/4 vỏ ngoài. Mặt phẳng cắt tính theo toạ độ thế giới nên cập nhật mỗi khung hình
 * (sách trượt khi mở, vật bật lên lúc lật trang).
 * cut.clip(obj)  — gán mặt phẳng cắt cho vật liệu của obj (trừ các mặt cắt `cap`)
 * cut.cap(mesh)  — mặt cắt (gạch) chỉ hiện khi đã cắt xong
 * cut.set(on, ctx) — hoạt cảnh lưỡi cắt quét vào / rút ra
 */
export function cutaway(root, R) {
  const local = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
  const world = local.map((p) => p.clone());
  const caps = [];
  const OPEN = R + 0.3;          // lưỡi cắt nằm ngoài vật = chưa cắt
  let off = OPEN, on = false;
  const showCaps = (v) => caps.forEach((c) => { c.visible = v; });
  const api = {
    world,
    get on() { return on; },
    clip(obj) {
      obj.traverse((o) => {
        if (!o.material || o.userData.cap || o.parent?.userData.cap) return;
        for (const m of [].concat(o.material)) { m.clippingPlanes = world; m.clipIntersection = true; m.clipShadows = true; }
      });
      return obj;
    },
    cap(m) { caps.push(m); m.visible = on && off < 1e-3; return m; },
    update() {
      root.updateWorldMatrix(true, false);
      local.forEach((p, i) => { world[i].copy(p); world[i].constant = off; world[i].applyMatrix4(root.matrixWorld); });
    },
    async set(v, ctx, ms = 900) {
      on = v;
      if (!v) showCaps(false);
      const a = off, b = v ? 0 : OPEN;
      await ctx.tween(ms, (k) => { off = a + (b - a) * k; });
      off = b;
      if (v && on) showCaps(true);
    },
  };
  return api;
}

/* ---------- Chữ in trên giấy ---------- */
/** Dòng chữ in phẳng trên mặt giấy (bị vật che tự nhiên). h = chiều cao chữ (đơn vị cảnh). */
export function paperText(text, { h = 0.16, color = INKS, weight = 600, align = 'center', italic = false } = {}) {
  const px = 96, font = `${italic ? 'italic ' : ''}${weight} ${px}px ${FONT}`;
  let [c, g] = canvas(8, 8); g.font = font;
  const W = Math.ceil(g.measureText(text).width) + 24;
  [c, g] = canvas(W, px + 36);
  g.font = font; g.fillStyle = color; g.textBaseline = 'middle'; g.textAlign = 'left';
  g.fillText(text, 12, (px + 36) / 2 + 4);
  const w = (h * W) / px, d = (h * (px + 36)) / px;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: texOf(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.geometry.translate(align === 'left' ? w / 2 : align === 'right' ? -w / 2 : 0, 0, 0);
  m.position.y = 0.004;
  m.raycast = () => {};
  return m;
}

/* ---------- Nhãn đánh số có đường dẫn (như hình trong đề) ---------- */
export function callout(n, at, to) {
  const g = new THREE.Group();
  const s = label(String(n), { h: 0.24, bg: '#fbf5e6', fg: INKS, border: INKS, weight: 700 });
  s.position.copy(at);
  const geo = new THREE.BufferGeometry().setFromPoints([at.clone(), to.clone()]);
  const line = new THREE.Line(geo, inkLine(0.85));
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: COL.ink }));
  dot.position.copy(to);
  g.add(line, dot, s);
  g.userData.move = (newTo) => {
    geo.setFromPoints([at.clone(), newTo.clone()]);
    dot.position.copy(newTo);
  };
  return g;
}

/* ---------- Đồng hồ áp kế kim ---------- */
/**
 * Áp kế mặt tròn: thang 0 → max, vạch chính mỗi 1, vạch phụ 0,1; kim quay 270°.
 * Trả { obj, set(v), update(dt) } — kim chạy mượt tới giá trị đích (như kim thật, có quán tính nhẹ).
 */
export function dialGauge({ max = 4, unit = '×10⁵ Pa', title = 'ÁP KẾ', r = 0.42 } = {}) {
  const obj = new THREE.Group();
  const [c, g] = canvas(768, 768), C = 384, Rp = 350;
  g.fillStyle = '#f3ead6'; g.beginPath(); g.arc(C, C, Rp, 0, Math.PI * 2); g.fill();
  g.strokeStyle = INKS; g.lineWidth = 6; g.stroke();
  const ang = (v) => (-135 + (270 * v) / max) * (Math.PI / 180);
  for (let i = 0; i <= max * 10; i++) {
    const v = i / 10, a = ang(v), major = i % 10 === 0, mid = i % 5 === 0;
    const r1 = Rp - 18, r0 = r1 - (major ? 52 : mid ? 36 : 20);
    g.lineWidth = major ? 7 : mid ? 4.5 : 2.5;
    g.beginPath(); g.moveTo(C + r0 * Math.sin(a), C - r0 * Math.cos(a)); g.lineTo(C + r1 * Math.sin(a), C - r1 * Math.cos(a)); g.stroke();
    if (major) {
      g.fillStyle = INKS; g.font = `700 64px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      const rt = Rp - 118; g.fillText(String(v), C + rt * Math.sin(a), C - rt * Math.cos(a));
    }
  }
  g.fillStyle = INKS; g.font = `700 50px ${FONT}`; g.textAlign = 'center';
  g.fillText(title, C, C + 120);
  g.font = `600 46px ${FONT}`; g.fillText(unit, C, C + 180);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.16, 56), mat('brass'));
  body.rotation.x = Math.PI / 2;
  // mặt số không nhận ánh sáng (MeshBasic, hơi trầm): đèn + phản chiếu môi trường làm mặt giấy trắng loá, mất vạch chia
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 64), new THREE.MeshBasicMaterial({ map: texOf(c), color: 0xd8d0be }));
  face.position.z = 0.081;
  const pivot = new THREE.Group(); pivot.position.z = 0.1;
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.022, r * 0.86, 0.01), new THREE.MeshStandardMaterial({ color: COL.brick, roughness: 0.5 }));
  needle.position.y = r * 0.3;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), mat('dark'));
  hub.rotation.x = Math.PI / 2;
  pivot.add(needle, hub);
  // kính mặt đồng hồ rất mỏng, gần như không phản chiếu để không che mặt số
  const cover = new THREE.Mesh(new THREE.CircleGeometry(r + 0.01, 48), new THREE.MeshStandardMaterial({ color: 0xcfe2e9, transparent: true, opacity: 0.06, roughness: 0.4, envMapIntensity: 0.2, depthWrite: false }));
  cover.position.z = 0.13;
  obj.add(body, face, pivot, cover);
  let cur = 0, target = 0, vel = 0;
  const place = () => { pivot.rotation.z = -ang(Math.min(Math.max(cur, 0), max)); };
  place();
  return {
    obj,
    set(v, instant = false) { target = v; if (instant) { cur = v; vel = 0; place(); } },
    update(dt) { // lò xo tắt dần tới hạn → kim không giật
      const k = 60, d = 2 * Math.sqrt(k);
      vel += (k * (target - cur) - d * vel) * dt; cur += vel * dt; place();
    },
  };
}

/* ---------- Màn hình số (nhiệt kế điện tử, đồng hồ đo) ---------- */
export function lcd(w = 0.56, h = 0.2) {
  const [c, g] = canvas(512, Math.round((512 * h) / w));
  const tex = texOf(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, emissive: 0x1d2416, emissiveIntensity: 0.25 }));
  return {
    mesh: m,
    show(text) {
      if (text === m.userData.shown) return;   // không vẽ lại / tải lại texture khi số không đổi (đỡ giật)
      m.userData.shown = text;
      g.fillStyle = '#c4cfb0'; g.fillRect(0, 0, c.width, c.height);
      // cỡ chữ vừa cả chiều cao lẫn chiều ngang màn hình (chữ đơn cách ≈ 0,6 em mỗi kí tự)
      const fs = Math.round(Math.min(c.height * 0.62, (c.width - 48) / (text.length * 0.62)));
      g.fillStyle = '#1e2a1a'; g.font = `600 ${fs}px "JetBrains Mono", monospace`;
      g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(text, c.width - 24, c.height / 2 + 4);
      tex.needsUpdate = true;
    },
  };
}

/* ---------- Thước đo thẳng đứng (mm) ---------- */
/** Thước cao `len` cm, vạch 0 cao `zeroY` (đơn vị cảnh) so với chân thước. Mặt có vạch hướng +z. */
export function ruler(len, zeroY) {
  const H = zeroY + len * CM + 0.12, W = 0.22, D = 0.035;
  const ppu = 900; // điểm ảnh / đơn vị cảnh
  const [c, g] = canvas(Math.round(W * ppu), Math.round(H * ppu));
  g.fillStyle = '#efe4c8'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = INKS; g.fillStyle = INKS; g.textAlign = 'right'; g.textBaseline = 'middle';
  const yPx = (cm) => c.height - (zeroY + cm * CM) * ppu;
  for (let mm = 0; mm <= len * 10; mm++) {
    const y = yPx(mm / 10), cmMark = mm % 10 === 0, half = mm % 5 === 0;
    g.lineWidth = cmMark ? 3 : 1.6;
    g.beginPath(); g.moveTo(0, y); g.lineTo(cmMark ? 70 : half ? 48 : 30, y); g.stroke();
    if (cmMark) { g.font = `600 44px ${FONT}`; g.fillText(String(mm / 10), c.width - 10, y); }
  }
  g.font = `700 34px ${FONT}`; g.textAlign = 'center'; g.fillText('cm', c.width / 2, yPx(len) - 50);
  const mats = [mat('plastic', 0xd8c9a6), mat('plastic', 0xd8c9a6), mat('plastic', 0xd8c9a6), mat('plastic', 0xd8c9a6),
    new THREE.MeshStandardMaterial({ map: texOf(c), roughness: 0.75 }), mat('plastic', 0xd8c9a6)];
  const m = new THREE.Mesh(new THREE.BoxGeometry(W, H, D), mats);
  m.position.y = H / 2;
  const g0 = new THREE.Group(); g0.add(m);
  return g0;
}

/* ---------- Đồ thị in trên giấy ---------- */
/**
 * Đồ thị p–V: trục V (cm³) 0 → Vmax, trục p (×10⁵ Pa) 0 → pmax; đường đẳng nhiệt p = k/V; điểm trạng thái + vết.
 * Trả { mesh, draw(state) } với state = { V (cm³), p (×10⁵ Pa), k (pV của đường đẳng nhiệt), trail:[[V,p]] }.
 */
export function pvGraph({ w = 2.6, d = 2.2, Vmax = 600, pmax = 4, title = 'Đồ thị p – V' } = {}) {
  const PX = 1024, PY = Math.round((PX * d) / w);
  const [c, g] = canvas(PX, PY);
  const tex = texOf(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.004; m.raycast = () => {};
  const L = 150, Rm = 60, T = 110, B = 120, gw = PX - L - Rm, gh = PY - T - B;
  const X = (V) => L + (V / Vmax) * gw, Y = (p) => T + gh - (p / pmax) * gh;
  function draw({ V, p, k, k2 = 0, k2Label = '', trail = [], note = '' }) {
    g.clearRect(0, 0, PX, PY);
    g.fillStyle = 'rgba(250,245,232,0.55)'; g.fillRect(0, 0, PX, PY);
    // lưới mm
    for (let v = 0; v <= Vmax; v += 50) { g.strokeStyle = v % 100 ? 'rgba(42,45,51,0.08)' : 'rgba(42,45,51,0.18)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(v), Y(0)); g.lineTo(X(v), Y(pmax)); g.stroke(); }
    for (let q = 0; q <= pmax + 1e-9; q += 0.5) { g.strokeStyle = Math.abs(q % 1) > 1e-9 ? 'rgba(42,45,51,0.08)' : 'rgba(42,45,51,0.18)'; g.beginPath(); g.moveTo(X(0), Y(q)); g.lineTo(X(Vmax), Y(q)); g.stroke(); }
    // trục
    g.strokeStyle = INKS; g.fillStyle = INKS; g.lineWidth = 5;
    g.beginPath(); g.moveTo(X(0), Y(pmax) - 30); g.lineTo(X(0), Y(0)); g.lineTo(X(Vmax) + 30, Y(0)); g.stroke();
    g.beginPath(); g.moveTo(X(0), Y(pmax) - 46); g.lineTo(X(0) - 12, Y(pmax) - 18); g.lineTo(X(0) + 12, Y(pmax) - 18); g.fill();
    g.beginPath(); g.moveTo(X(Vmax) + 46, Y(0)); g.lineTo(X(Vmax) + 18, Y(0) - 12); g.lineTo(X(Vmax) + 18, Y(0) + 12); g.fill();
    g.font = `600 36px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'top';
    for (let v = 0; v <= Vmax; v += 100) g.fillText(String(v), X(v), Y(0) + 12);
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let q = 0; q <= pmax; q += 1) g.fillText(String(q), X(0) - 14, Y(q));
    g.font = `700 38px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'top';
    g.fillText('V (cm³)', X(Vmax) + 40, Y(0) + 58);
    g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText('p (×10⁵ Pa)', X(0) + 18, Y(pmax) - 20);
    g.textAlign = 'right'; g.font = `700 40px ${FONT}`; g.fillText(title, X(Vmax), Y(pmax) - 20);
    // đường đẳng nhiệt
    g.strokeStyle = 'rgba(63,111,158,0.85)'; g.lineWidth = 5; g.beginPath();
    let first = true;
    for (let v = k / pmax; v <= Vmax; v += 2) { const x = X(v), y = Y(k / v); if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
    g.stroke();
    // đường đẳng nhiệt thứ hai (nhiệt độ cao hơn → nằm xa gốc toạ độ hơn)
    if (k2) {
      g.strokeStyle = 'rgba(200,85,61,0.75)'; g.lineWidth = 4; g.setLineDash([14, 10]); g.beginPath();
      let f2 = true;
      for (let v = k2 / pmax; v <= Vmax; v += 2) { const x = X(v), y = Y(k2 / v); if (f2) { g.moveTo(x, y); f2 = false; } else g.lineTo(x, y); }
      g.stroke(); g.setLineDash([]);
      if (k2Label) { g.fillStyle = '#9a3b2c'; g.font = `700 32px ${FONT}`; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(k2Label, X(Vmax) - 6, Y(k2 / Vmax) - 10); }
    }
    // vết các trạng thái đã đi qua
    g.fillStyle = 'rgba(200,85,61,0.35)';
    for (const [tv, tp] of trail) { g.beginPath(); g.arc(X(tv), Y(tp), 6, 0, Math.PI * 2); g.fill(); }
    // đường gióng + điểm hiện tại
    g.setLineDash([12, 10]); g.strokeStyle = 'rgba(200,85,61,0.9)'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(X(0), Y(p)); g.lineTo(X(V), Y(p)); g.lineTo(X(V), Y(0)); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#c8553d'; g.beginPath(); g.arc(X(V), Y(p), 15, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INKS; g.lineWidth = 3; g.stroke();
    g.fillStyle = INKS; g.font = `700 36px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'bottom';
    const lx = Math.min(X(V) + 22, PX - 330);
    g.fillText(note, lx, Y(p) - 14);
    tex.needsUpdate = true;
  }
  return { mesh: m, draw };
}

/* ---------- Phân tử khí ---------- */
let dotTex = null;
function dot() {
  if (!dotTex) {
    const [c, g] = canvas(64, 64);
    const gr = g.createRadialGradient(28, 26, 4, 32, 32, 30);
    gr.addColorStop(0, '#a9c8e4'); gr.addColorStop(0.5, '#2f5f8f'); gr.addColorStop(0.85, '#24496f'); gr.addColorStop(1, 'rgba(36,73,111,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(32, 32, 30, 0, Math.PI * 2); g.fill();
    dotTex = texOf(c);
  }
  return dotTex;
}
/**
 * N phân tử chuyển động thẳng đều giữa các va chạm, nảy trên thành trụ bán kính r, đáy y0 và nắp y1 (thay đổi được).
 * Kích thước và tốc độ là tượng trưng (KHÔNG theo tỉ lệ) — chỉ số lượng là cố định (khối khí xác định).
 */
export function gasParticles(N, r, y0, y1) {
  const pos = new Float32Array(N * 3), vel = [];
  for (let i = 0; i < N; i++) {
    const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * (r - 0.03);
    pos.set([rr * Math.cos(a), y0 + 0.03 + Math.random() * (y1 - y0 - 0.06), rr * Math.sin(a)], i * 3);
    const v = new THREE.Vector3().randomDirection();
    vel.push(v);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.12, map: dot(), transparent: true, depthWrite: false, sizeAttenuation: true }));
  pts.raycast = () => {};
  let top = y1, hits = 0;
  return {
    obj: pts,
    setTop(y) { top = y; },
    /** speed: đơn vị cảnh/giây (tượng trưng, tỉ lệ √T). Trả số va chạm lên nắp trong bước này. */
    update(dt, speed) {
      hits = 0;
      const p = geo.attributes.position.array, rmax = r - 0.03;
      for (let i = 0; i < N; i++) {
        const v = vel[i];
        let x = p[i * 3] + v.x * speed * dt, y = p[i * 3 + 1] + v.y * speed * dt, z = p[i * 3 + 2] + v.z * speed * dt;
        const d = Math.hypot(x, z);
        if (d > rmax) { // phản xạ trên thành trụ
          const nx = x / d, nz = z / d, dotv = v.x * nx + v.z * nz;
          if (dotv > 0) { v.x -= 2 * dotv * nx; v.z -= 2 * dotv * nz; }
          x = nx * rmax; z = nz * rmax;
        }
        if (y < y0 + 0.03) { y = y0 + 0.03; v.y = Math.abs(v.y); }
        if (y > top - 0.03) { if (v.y > 0) hits++; y = top - 0.03; v.y = -Math.abs(v.y); }
        p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z;
      }
      geo.attributes.position.needsUpdate = true;
      return hits;
    },
  };
}

/** Ống mềm (cao su) đi qua các điểm. */
export function hose(points, radius = 0.035, color = COL.rubber) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, radius, 10), mat('rubber', color));
  m.castShadow = true;
  return m;
}
