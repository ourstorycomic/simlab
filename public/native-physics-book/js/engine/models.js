// Mô hình thiết bị dựng từ khối cơ bản, phong cách nét vẽ phác.
// Quy ước: gốc toạ độ ở đáy vật, mặt trước hướng +z.
import * as THREE from 'three';
import { sketch, hull, glow, label, C } from './sketch.js';

const box = (w, h, d, color = C.paper) => {
  const m = sketch(new THREE.BoxGeometry(w, h, d), color);
  m.position.y = h / 2;
  return m;
};

function tag(g, text, y, opts = {}) {
  if (!text) return;
  const s = label(text, { h: 0.26, ...opts });
  s.position.y = y;
  g.add(s);
  g.userData.tag = s;
}

function ledRow(g, n, x0, dx, y, z, color = 0x51cf66) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const l = glow(new THREE.BoxGeometry(0.05, 0.05, 0.02), color);
    l.position.set(x0 + i * dx, y, z);
    g.add(l);
    out.push(l);
  }
  g.userData.leds = out;
  return out;
}

function screen(w, h, color = C.sky) {
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color }));
}

export function pc(name = '') {
  const g = new THREE.Group();
  const base = box(0.46, 0.04, 0.3); g.add(base);
  const neck = box(0.08, 0.34, 0.06); neck.position.set(0, 0.21, -0.06); g.add(neck);
  const mon = sketch(new THREE.BoxGeometry(0.96, 0.62, 0.07)); mon.position.set(0, 0.66, -0.05); g.add(mon);
  const scr = screen(0.84, 0.5); scr.position.set(0, 0.66, -0.01); g.add(scr);
  const kb = box(0.78, 0.03, 0.22); kb.position.set(0, 0.015, 0.36); g.add(kb);
  g.userData.screen = scr;
  tag(g, name, 1.08);
  return g;
}

export function laptop(name = '') {
  const g = new THREE.Group();
  g.add(box(0.86, 0.04, 0.58));
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.04, -0.28);
  hinge.rotation.x = -0.28;
  const lid = sketch(new THREE.BoxGeometry(0.86, 0.56, 0.03));
  lid.position.set(0, 0.28, 0);
  hinge.add(lid);
  const scr = screen(0.76, 0.46);
  scr.position.set(0, 0.28, 0.017);
  hinge.add(scr);
  g.add(hinge);
  g.userData.screen = scr;
  tag(g, name, 0.8);
  return g;
}

export function phone(name = '') {
  const g = new THREE.Group();
  const stand = box(0.36, 0.04, 0.24); g.add(stand);
  const body = sketch(new THREE.BoxGeometry(0.3, 0.58, 0.04));
  body.position.set(0, 0.32, 0); body.rotation.x = -0.22; g.add(body);
  const scr = screen(0.25, 0.48);
  scr.position.set(0, 0, 0.021); body.add(scr);
  g.userData.screen = scr;
  tag(g, name, 0.72);
  return g;
}

/** Hub hoặc Switch: hộp dẹt có dãy cổng phía trước. */
export function netBox(name = 'Switch', color = C.paper) {
  const g = new THREE.Group();
  g.add(box(1.5, 0.22, 0.56, color));
  for (let i = 0; i < 6; i++) {
    const p = glow(new THREE.BoxGeometry(0.13, 0.08, 0.02), 0x343a40);
    p.position.set(-0.55 + i * 0.22, 0.09, 0.285);
    g.add(p);
  }
  ledRow(g, 6, -0.55, 0.22, 0.17, 0.285);
  tag(g, name, 0.42);
  return g;
}

export function router(name = 'Router') {
  const g = new THREE.Group();
  g.add(box(1.1, 0.22, 0.7));
  for (const x of [-0.4, 0, 0.4]) {
    const a = sketch(new THREE.CylinderGeometry(0.03, 0.035, 0.6, 8));
    a.position.set(x, 0.5, -0.3);
    a.rotation.x = -0.15;
    g.add(a);
  }
  ledRow(g, 4, -0.3, 0.2, 0.12, 0.355, 0x339af0);
  tag(g, name, 0.95);
  return g;
}

export function accessPoint(name = 'Access Point') {
  const g = new THREE.Group();
  g.add(box(0.36, 0.04, 0.36));
  const pole = sketch(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 10));
  pole.position.y = 0.29; g.add(pole);
  const dome = sketch(new THREE.CylinderGeometry(0.42, 0.48, 0.14, 32));
  dome.position.y = 0.6; g.add(dome);
  const led = glow(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 16), 0x339af0);
  led.position.y = 0.68; g.add(led);
  g.userData.leds = [led];
  tag(g, name, 0.9);
  return g;
}

export function modem(name = 'Modem') {
  const g = new THREE.Group();
  g.add(box(0.5, 0.04, 0.32));
  const body = sketch(new THREE.BoxGeometry(0.78, 0.5, 0.2));
  body.position.set(0, 0.29, 0); g.add(body);
  ledRow(g, 4, -0.27, 0.18, 0.42, 0.105, 0xfab005);
  tag(g, name, 0.7);
  return g;
}

export function cloud(name = 'Internet') {
  const g = new THREE.Group();
  const post = sketch(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8));
  post.position.y = 0.75; g.add(post);
  const puff = new THREE.Group();
  puff.position.y = 1.75;
  for (const [x, y, r] of [[0, 0, 0.45], [-0.48, -0.12, 0.33], [0.5, -0.1, 0.36], [0.18, 0.28, 0.32], [-0.22, 0.22, 0.28]]) {
    const s = hull(sketch(new THREE.SphereGeometry(r, 20, 14), C.paper, { edges: false }), 1.06);
    s.position.set(x, y, 0);
    puff.add(s);
  }
  g.add(puff);
  g.userData.top = 1.75;
  tag(g, name, 2.35);
  return g;
}

export function isp(name = 'Nhà mạng (ISP)') {
  const g = new THREE.Group();
  g.add(box(1.1, 1.3, 0.9, 0xf1e9d8));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const w = glow(new THREE.PlaneGeometry(0.2, 0.18), 0x9fb7d6);
    w.position.set(-0.32 + c * 0.32, 0.35 + r * 0.32, 0.452);
    g.add(w);
  }
  const mast = sketch(new THREE.CylinderGeometry(0.03, 0.05, 0.8, 8));
  mast.position.set(0.3, 1.7, 0); g.add(mast);
  tag(g, name, 2.2);
  return g;
}

/** Dây cáp nằm trên mặt giấy, nối các điểm (x,z). */
export function cable(pts, color = C.cable) {
  const v = pts.map((p) => new THREE.Vector3(p.x, 0.035, p.z));
  const path = new THREE.CurvePath();
  for (let i = 1; i < v.length; i++) path.add(new THREE.LineCurve3(v[i - 1], v[i]));
  const m = sketch(new THREE.TubeGeometry(path, 24 * (v.length - 1), 0.035, 6), color, { edges: false });
  m.castShadow = false;
  return m;
}

/** Gói tin: khối nhỏ có màu, kèm nhãn tuỳ chọn. */
export function packet(color = C.blue, text = '') {
  const g = new THREE.Group();
  const m = sketch(new THREE.BoxGeometry(0.22, 0.16, 0.16), color);
  g.add(m);
  if (text) {
    const s = label(text, { h: 0.2 });
    s.position.y = 0.14;
    g.add(s);
  }
  return g;
}

export function signal(color = C.orange, text = '') {
  const g = new THREE.Group();
  g.add(hull(sketch(new THREE.SphereGeometry(0.12, 16, 12), color, { edges: false }), 1.12));
  if (text) {
    const s = label(text, { h: 0.2 });
    s.position.y = 0.16;
    g.add(s);
  }
  return g;
}

/** Khung nét đứt trên mặt giấy, có tiêu đề. */
export function zone(w, d, text) {
  const g = new THREE.Group();
  const pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]]
    .map(([x, z]) => new THREE.Vector3(x, 0.012, z));
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineDashedMaterial({ color: 0x8a7c63, dashSize: 0.18, gapSize: 0.12 }));
  line.computeLineDistances();
  g.add(line);
  if (text) {
    const s = label(text, { h: 0.24, bg: null, fg: '#7b6f58', serif: true, italic: true });
    s.position.set(-w / 2 + 0.2, 0.02, -d / 2 + 0.05);
    s.center.set(0, 0);
    g.add(s);
  }
  return g;
}

export function ring(color = C.blue) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 64),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

export function dashedCircle(r, color = 0x4c6ef5) {
  const pts = [];
  for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.015, Math.sin(a) * r)); }
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineDashedMaterial({ color, dashSize: 0.2, gapSize: 0.14 }));
  line.computeLineDistances();
  return line;
}
