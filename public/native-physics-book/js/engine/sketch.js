// Phong cách "nét vẽ phác": vật liệu toon màu giấy + viền mực đen.
import * as THREE from 'three';

export const INK = 0x23262f;

export const C = {
  paper: 0xfbf7ee,
  paperDark: 0xece3cf,
  ink: INK,
  blue: 0x4c6ef5,
  sky: 0xcfe3ff,
  red: 0xe03131,
  green: 0x2f9e44,
  yellow: 0xf59f00,
  purple: 0x7048e8,
  teal: 0x1098ad,
  orange: 0xf76707,
  cable: 0x5c5f66,
};

let gradientMap = null;
function grad() {
  if (!gradientMap) {
    gradientMap = new THREE.DataTexture(new Uint8Array([120, 195, 255]), 3, 1, THREE.RedFormat);
    gradientMap.needsUpdate = true;
  }
  return gradientMap;
}

export function toon(color = C.paper, map = null) {
  return new THREE.MeshToonMaterial({ color, map, gradientMap: grad() });
}

const lineMat = new THREE.LineBasicMaterial({ color: INK });
lineMat.userData.shared = true;
const hullMat = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });
hullMat.userData.shared = true;

/** Lưới toon + đường viền các cạnh (EdgesGeometry). */
export function sketch(geometry, color = C.paper, { edges = true, angle = 25, shadow = true } = {}) {
  const mesh = new THREE.Mesh(geometry, toon(color));
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  if (edges) {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, angle), lineMat);
    l.raycast = () => {};
    mesh.add(l);
  }
  return mesh;
}

/** Viền ngoài kiểu "inverted hull" cho vật tròn (cầu, mây...). */
export function hull(mesh, scale = 1.07) {
  const o = new THREE.Mesh(mesh.geometry, hullMat);
  o.scale.setScalar(scale);
  o.raycast = () => {};
  mesh.add(o);
  return mesh;
}

export function glow(geometry, color) {
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ color }));
}

/** Nhãn chữ luôn quay về phía camera. Gốc đặt ở cạnh dưới. */
export function label(text, {
  h = 0.3, fg = '#23262f', bg = '#fffdf6', border = '#23262f',
  weight = 600, italic = false, serif = false,
} = {}) {
  const px = 64, pad = bg ? 24 : 6;
  const font = `${italic ? 'italic ' : ''}${weight} ${px}px ${serif ? '"Noto Serif", serif' : '"Be Vietnam Pro", system-ui, sans-serif'}`;
  const c = document.createElement('canvas');
  let g = c.getContext('2d');
  g.font = font;
  const W = Math.ceil(g.measureText(text).width) + pad * 2;
  const H = px + 34;
  c.width = W; c.height = H;
  g = c.getContext('2d');
  g.textRendering = 'optimizeSpeed'; // không gộp kí tự (<=, ==)
  if (bg) {
    g.fillStyle = bg;
    g.strokeStyle = border;
    g.lineWidth = 5;
    g.beginPath();
    if (g.roundRect) g.roundRect(3, 3, W - 6, H - 6, 18); else g.rect(3, 3, W - 6, H - 6);
    g.fill();
    g.stroke();
  }
  g.font = font;
  g.fillStyle = fg;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, W / 2, H / 2 + 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  s.center.set(0.5, 0);
  s.scale.set((h * W) / H, h, 1);
  s.renderOrder = 20;
  return s;
}

/** Giải phóng bộ nhớ GPU của một cây đối tượng. */
export function disposeDeep(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      if (m.userData?.shared) continue;
      if (m.map && !m.map.userData?.shared) m.map.dispose();
      m.dispose();
    }
  });
}
