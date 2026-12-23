// Dụng cụ dựng phong cảnh dùng chung: bàn học, thành phố Tin học, công viên Vật lí…
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toy, canvasTex, rr } from './toys.js';

/* ---------- Bảng màu trầm, ấm (theo góp ý của người dùng) ---------- */
export const K = {
  blue: 0x4f7cac, brick: 0xc8553d, moss: 0x5b9a68, honey: 0xd9a441, plum: 0x8467b5, beige: 0xd9c4a0,
  parch: 0xf2e6cc, wood: 0x9a6b43, ink: 0x2d3142, stone: 0x7d6b52, slate: 0x56607a, teal: 0x3f8f88,
};

/* ---------- Dụng cụ dựng hình ---------- */
export const mesh = (geo, color, { rough = 0.6, shadow = true, mat } = {}) => {
  const m = new THREE.Mesh(geo, mat || toy(color, { rough }));
  m.castShadow = shadow; m.receiveShadow = true;
  return m;
};
export const at = (o, x, y, z) => { o.position.set(x, y, z); return o; };
export const box = (w, h, d, c, r = Math.min(w, h, d) * 0.25) => mesh(new RoundedBoxGeometry(w, h, d, 3, r), c);
export const cyl = (rt, rb, h, c, seg = 24, open = false) => mesh(new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), c);
export const ball = (r, c, seg = 20) => mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), c);
/** vật có đáy ở y = 0 */
export const onFloor = (m, h) => { m.position.y = h / 2; return m; };

export function softDot(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)') {
  return canvasTex(64, 64, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, inner); gr.addColorStop(1, outer);
    g.clearRect(0, 0, w, h); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
}
/** tấm phẳng nằm trên mặt bàn (vệt nắng, bóng lá, quầng đèn) */
export function decal(w, d, tex, { opacity = 1, add = false, y = 0.012 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({
    map: tex, transparent: true, opacity, depthWrite: false,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
  }));
  m.rotation.x = -Math.PI / 2; m.position.y = y; m.renderOrder = 1;
  m.raycast = () => {};
  return m;
}
/** biển chữ nhỏ (in chữ bằng canvas) */
export function sign(text, { w = 1.5, h = 0.45, bg = '#f2e6cc', fg = '#3a342a', fs = 64, sub = '' } = {}) {
  const tex = canvasTex(1024, Math.round(1024 * h / w), (g, W, H) => {
    g.fillStyle = bg; rr(g, 0, 0, W, H, H * 0.22); g.fill();
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = Math.min(fs, H * 0.62);
    // dùng 700 (đã nạp sẵn kèm bộ chữ tiếng Việt trong main.js); 800 không có trong trang → trình duyệt lấy phông khác
    g.font = `700 ${size}px 'Be Vietnam Pro', sans-serif`;
    while (size > 12 && g.measureText(text).width > W * 0.88) g.font = `700 ${--size}px 'Be Vietnam Pro', sans-serif`;
    g.fillText(text, W / 2, sub ? H * 0.38 : H / 2);
    if (sub) { g.font = `600 ${fs * 0.6}px 'Be Vietnam Pro', sans-serif`; g.globalAlpha = 0.75; g.fillText(sub, W / 2, H * 0.74); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 }));
  m.castShadow = true;
  return m;
}

export function tree(s = 1) {
  const g = new THREE.Group();
  g.add(at(cyl(0.06 * s, 0.08 * s, 0.5 * s, K.wood, 8), 0, 0.25 * s, 0));
  g.add(at(ball(0.36 * s, K.moss, 14), 0, 0.72 * s, 0));
  g.add(at(ball(0.24 * s, 0x6aa877, 12), 0.18 * s, 0.9 * s, 0.05));
  return g;
}

export function bush(s = 1) {
  const g = new THREE.Group();
  [[0, 0.16, 0, 0.22], [0.18, 0.12, 0.05, 0.16], [-0.16, 0.12, 0.04, 0.17], [0.03, 0.12, 0.17, 0.14]].forEach(([x, y, z, r], i) =>
    g.add(at(ball(r, i % 2 ? 0x6aa877 : K.moss, 12), x, y, z)));
  g.scale.setScalar(s);
  return g;
}

export function person(shirt) {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CapsuleGeometry(0.11, 0.22, 6, 10), shirt), 0, 0.24, 0));
  g.add(at(ball(0.1, 0xe7c3a0, 12), 0, 0.52, 0));
  return g;
}

export function cloud() {
  const g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ color: 0xfbf6ea, roughness: 0.95 });
  [[0, 0, 0, 0.7], [0.65, -0.1, 0.1, 0.5], [-0.65, -0.12, 0, 0.52], [0.25, 0.3, -0.1, 0.48]].forEach(([x, y, z, r]) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), m); s.position.set(x, y, z); g.add(s);
  });
  g.scale.set(1, 0.7, 0.8);
  return g;
}

/** đường ray vòng quanh sách (chữ nhật bo góc, nằm trên mặt bàn) → { group, path, total } */
export function loopRail({ X = 6.75, Z0 = -4.55, Z1 = 5.3, R = 1.1, rail = 0x6d6a66, tie = K.stone } = {}) {
  const group = new THREE.Group();
  const path = new THREE.CurvePath();
  const Ln = (a, b) => path.add(new THREE.LineCurve3(a, b));
  const Q = (a, c, b) => path.add(new THREE.QuadraticBezierCurve3(a, c, b));
  const v = (x, z) => new THREE.Vector3(x, 0, z);
  Ln(v(-X + R, Z0), v(X - R, Z0)); Q(v(X - R, Z0), v(X, Z0), v(X, Z0 + R));
  Ln(v(X, Z0 + R), v(X, Z1 - R)); Q(v(X, Z1 - R), v(X, Z1), v(X - R, Z1));
  Ln(v(X - R, Z1), v(-X + R, Z1)); Q(v(-X + R, Z1), v(-X, Z1), v(-X, Z1 - R));
  Ln(v(-X, Z1 - R), v(-X, Z0 + R)); Q(v(-X, Z0 + R), v(-X, Z0), v(-X + R, Z0));
  const total = path.getLength();
  const railPts = (off) => {
    const pts = [];
    for (let i = 0; i <= 400; i++) {
      const u = i / 400, p = path.getPointAt(u), t = path.getTangentAt(u);
      pts.push(new THREE.Vector3(p.x - t.z * off, 0.08, p.z + t.x * off));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  };
  [-0.17, 0.17].forEach((off) => group.add(mesh(new THREE.TubeGeometry(railPts(off), 400, 0.03, 6, true), rail, { rough: 0.35 })));
  const nTies = Math.round(total / 0.32);
  const ties = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.12), toy(tie), nTies);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < nTies; i++) {
    const u = i / nTies, p = path.getPointAt(u), t = path.getTangentAt(u);
    dummy.position.set(p.x, 0.065, p.z);
    dummy.rotation.set(0, Math.atan2(-t.z, t.x) + Math.PI / 2, 0);
    dummy.updateMatrix(); ties.setMatrixAt(i, dummy.matrix);
  }
  ties.receiveShadow = true;
  group.add(ties);
  return { group, path, total };
}

/** đặt các toa tàu dọc đường ray lúc t (toa đầu trước, cách nhau gap) */
export function runCars(cars, { path, total }, t, { speed = 1.1, gap = 0.85, y = 0.09 } = {}) {
  const head = ((t * speed) / total) % 1;
  cars.forEach((c, i) => {
    const u = (head - (i * gap) / total + 1) % 1;
    const p = path.getPointAt(u), tg = path.getTangentAt(u);
    c.position.set(p.x, y, p.z);
    c.rotation.y = Math.atan2(-tg.z, tg.x);
  });
}

/** cột ghim nhún nhảy + vòng sáng dưới đất, đánh dấu khu của chương đang đọc */
export function chapterPin(color = K.brick) {
  const group = new THREE.Group();
  const pin = new THREE.Group();
  const pinHead = at(ball(0.32, color, 20), 0, 0.55, 0);
  const pinTip = mesh(new THREE.ConeGeometry(0.24, 0.6, 20), color);
  pinTip.rotation.x = Math.PI; pinTip.position.y = 0.2;
  pinHead.add(at(ball(0.12, K.parch, 12), 0, 0, 0.26));
  pin.add(pinHead, pinTip);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.95, 48), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.6, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  group.add(pin, ring);
  group.visible = false;
  return {
    group,
    /** đặt ghim trên khu d (Object3D), đỉnh cao h */
    tick(t, d, h = 3.3) {
      pin.position.set(d.position.x, h + Math.sin(t * 2.4) * 0.2, d.position.z);
      pin.rotation.y = t * 1.2;
      ring.position.set(d.position.x, 0.13, d.position.z);
      ring.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05);
    },
  };
}
