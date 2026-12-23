// Mô hình phong cách "đồ chơi trên giấy pop-up": khối bo tròn, màu tươi, chất liệu mềm.
// Quy ước: gốc toạ độ ở đáy vật, mặt trước hướng +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { label } from './sketch.js';

export const PAL = {
  coral: 0xff7a59, sky: 0x4fb3ff, pink: 0xff7eb0, violet: 0x8b7cff,
  mustard: 0xffbe3d, teal: 0x22b5a5, mint: 0x6fd08c, lavender: 0xb7a6ff,
  cream: 0xfff6e6, white: 0xfdfbf6, slate: 0x4a5068, ink: 0x2d3142,
  led: 0x52e07c, ledOff: 0x3b4152,
};
export const hex = (c) => '#' + c.toString(16).padStart(6, '0');

export function toy(color, { rough = 0.55, map = null } = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0, map, envMapIntensity: 0.55 });
}

export function rbox(w, h, d, color, r = Math.min(w, h, d) * 0.3, opts) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), toy(color, opts));
  m.castShadow = m.receiveShadow = true;
  return m;
}

function cyl(r, h, color, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), toy(color));
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.redraw = (...a) => { const g = c.getContext('2d'); g.textRendering = 'optimizeSpeed'; draw(g, w, h, ...a); t.needsUpdate = true; };
  t.userData.redraw();
  return t;
}

export function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }

/* ---------- Máy tính đồ chơi, màn hình hiển thị chữ cái + trạng thái ---------- */
const SCREEN = {
  idle: { bg: '#e9f4ff', fg: '#2d3142' },
  send: { bg: '#fff1c2', fg: '#7a4b00' },
  ok: { bg: '#d6f7dd', fg: '#17692f' },
  no: { bg: '#ffe0dc', fg: '#a3261a' },
  wait: { bg: '#f1ecff', fg: '#4a3aa8' },
};

/** Màn hình: chữ lớn (letter) + dòng nhỏ; dòng nhỏ mặc định là `sub`. */
function screenTex(letter, sub = '', aspect = 256 / 168) {
  const W = 256, H = Math.round(W / aspect);
  return canvasTex(W, H, (c, w, h, state = 'idle', text = sub) => {
    const s = SCREEN[state] || SCREEN.idle;
    c.fillStyle = s.bg; c.fillRect(0, 0, w, h);
    c.fillStyle = s.fg; c.textAlign = 'center'; c.textBaseline = 'middle';
    let big = Math.min(h * (text ? 0.5 : 0.66), w * 0.44);
    c.font = `700 ${big}px "Be Vietnam Pro", sans-serif`;
    while (big > 20 && c.measureText(letter).width > w - 24) c.font = `700 ${--big}px "Be Vietnam Pro", sans-serif`;
    c.fillText(letter, w / 2, text ? h * 0.38 : h / 2 + 6);
    if (text) {
      let fs = Math.min(30, h * 0.18);
      c.font = `600 ${fs}px "Be Vietnam Pro", sans-serif`;
      while (fs > 14 && c.measureText(text).width > w - 16) c.font = `600 ${--fs}px "Be Vietnam Pro", sans-serif`;
      c.fillText(text, w / 2, h * 0.8);
    }
  });
}

export function toyPC(letter, color, sub = '') {
  const g = new THREE.Group();
  const base = rbox(0.52, 0.06, 0.36, PAL.cream, 0.025); base.position.y = 0.03; g.add(base);
  const neck = cyl(0.05, 0.28, PAL.cream, 12); neck.position.set(0, 0.2, -0.06); g.add(neck);
  // màn hình ngả ra sau để nhìn rõ từ trên xuống
  const head = new THREE.Group();
  head.position.set(0, 0.32, -0.06);
  head.rotation.x = -0.38;
  g.add(head);
  const mon = rbox(1.02, 0.74, 0.14, color, 0.07); mon.position.set(0, 0.36, 0.01); head.add(mon);
  const tex = screenTex(letter, sub);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.56), new THREE.MeshBasicMaterial({ map: tex }));
  scr.position.set(0, 0.36, 0.085);
  head.add(scr);
  const kb = rbox(0.76, 0.05, 0.24, PAL.white, 0.02); kb.position.set(0, 0.025, 0.36); g.add(kb);
  const mouse = rbox(0.12, 0.05, 0.17, color, 0.024); mouse.position.set(0.52, 0.025, 0.38); g.add(mouse);
  g.userData.setScreen = (state, text) => tex.userData.redraw(state, text);
  g.userData.screenMesh = scr;
  return g;
}

/* ---------- Hub / Switch: hộp bo tròn, nhãn in trên nắp, 4 cổng có đèn ---------- */
export function toyNetBox(kind) {
  const isHub = kind === 'hub';
  const color = isHub ? PAL.mustard : PAL.teal;
  const g = new THREE.Group();
  const body = rbox(1.5, 0.32, 0.66, color, 0.09); body.position.y = 0.16; g.add(body);
  const top = canvasTex(512, 224, (c, w, h) => {
    c.fillStyle = hex(color); c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,0.92)';
    rr(c, 14, 14, w - 28, h - 28, 30); c.fill();
    c.fillStyle = hex(PAL.ink); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '800 70px "Be Vietnam Pro", sans-serif';
    c.fillText(isHub ? 'HUB' : 'SWITCH', w / 2 + 40, h / 2 + 4);
    // biểu tượng: hub = sóng toả ra mọi phía, switch = mũi tên đúng đích
    c.strokeStyle = hex(color); c.lineWidth = 9; c.lineCap = 'round';
    const cx = isHub ? 92 : 80, cy = h / 2;
    if (isHub) {
      c.fillStyle = hex(color); c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill();
      for (const r of [32, 52]) { c.beginPath(); c.arc(cx, cy, r, 0, Math.PI * 2); c.stroke(); }
    } else {
      c.beginPath(); c.moveTo(cx - 40, cy); c.lineTo(cx + 34, cy); c.stroke();
      c.beginPath(); c.moveTo(cx + 12, cy - 22); c.lineTo(cx + 36, cy); c.lineTo(cx + 12, cy + 22); c.stroke();
    }
  });
  const lid = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.5), toy(0xffffff, { map: top, rough: 0.6 }));
  lid.rotation.x = -Math.PI / 2;
  lid.position.y = 0.322;
  lid.receiveShadow = true;
  g.add(lid);
  const leds = [], ports = [];
  for (let i = 0; i < 4; i++) {
    const x = -0.48 + i * 0.32;
    const p = rbox(0.17, 0.11, 0.04, PAL.ink, 0.02); p.position.set(x, 0.13, 0.33); g.add(p);
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: PAL.ledOff }));
    l.position.set(x, 0.25, 0.335); g.add(l);
    leds.push(l);
    ports.push(new THREE.Vector3(x, 0.13, 0.36));
  }
  g.userData.leds = leds;
  g.userData.ports = ports;
  g.userData.setLed = (i, on) => leds[i].material.color.setHex(on ? PAL.led : PAL.ledOff);
  return g;
}

/* ---------- Phong bì = gói tin ---------- */
export function envelope(text = '', color = PAL.coral) {
  const g = new THREE.Group();
  const body = rbox(0.42, 0.06, 0.3, PAL.white, 0.025); g.add(body);
  const shape = new THREE.Shape();
  shape.moveTo(-0.2, 0); shape.lineTo(0.2, 0); shape.lineTo(0, -0.16); shape.closePath();
  const flap = new THREE.Mesh(new THREE.ShapeGeometry(shape), toy(color));
  flap.rotation.x = -Math.PI / 2;
  flap.position.set(0, 0.032, -0.15);
  g.add(flap);
  const stamp = rbox(0.08, 0.012, 0.08, color, 0.01); stamp.position.set(0.14, 0.034, 0.08); g.add(stamp);
  if (text) {
    const s = label(text, { h: 0.2, border: hex(color) });
    s.position.y = 0.1;
    g.add(s);
  }
  return g;
}

/* ---------- Tấm bìa giấy màu làm nền cho một vùng ---------- */
export function paperCard(w, d, color, title, accent = PAL.ink) {
  const tex = canvasTex(1024, Math.round(1024 * d / w), (c, W, H) => {
    c.fillStyle = hex(color); c.fillRect(0, 0, W, H);
    // vân giấy
    for (let i = 0; i < 1800; i++) {
      c.fillStyle = `rgba(255,255,255,${Math.random() * 0.12})`;
      c.fillRect(Math.random() * W, Math.random() * H, 2, 2);
    }
    c.setLineDash([18, 14]);
    c.strokeStyle = 'rgba(45,49,66,0.28)'; c.lineWidth = 4;
    rr(c, 22, 22, W - 44, H - 44, 26); c.stroke();
    c.setLineDash([]);
    if (title) {
      c.font = '700 46px "Be Vietnam Pro", sans-serif';
      const tw = c.measureText(title).width;
      const x = (W - tw) / 2;
      c.fillStyle = 'rgba(255,255,255,0.85)';
      rr(c, x - 24, 40, tw + 48, 70, 35); c.fill();
      c.fillStyle = hex(accent); c.textBaseline = 'middle';
      c.fillText(title, x, 77);
    }
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), [
    toy(color, { rough: 0.9 }), toy(color, { rough: 0.9 }), toy(0xffffff, { rough: 0.85, map: tex }),
    toy(color, { rough: 0.9 }), toy(color, { rough: 0.9 }), toy(color, { rough: 0.9 }),
  ]);
  m.receiveShadow = true;
  m.castShadow = true;
  m.position.y = 0.015;
  const g = new THREE.Group();
  g.add(m);
  g.rotation.y = (Math.random() - 0.5) * 0.03; // lệch nhẹ như cắt dán bằng tay
  return g;
}

/* ---------- Dây cáp mềm, có thể "vẽ dần" và loé sáng khi có dữ liệu chạy qua ---------- */
export function softCable(points, color) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.4);
  const geo = new THREE.TubeGeometry(curve, 64, 0.03, 8);
  const mat = toy(color, { rough: 0.45 });
  mat.emissive = new THREE.Color(0x000000);
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  m.userData.curve = curve;
  geo.setDrawRange(0, 0);
  return m;
}

/** Bảng địa chỉ MAC dạng tấm thẻ giấy nổi (Sprite luôn quay về camera). */
export function macTable(rows, title = 'Bảng địa chỉ MAC', color = PAL.teal) {
  const tex = canvasTex(520, 120 + rows.length * 64, (c, w, h, hi = -1) => {
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#fffdf6'; c.strokeStyle = hex(PAL.ink); c.lineWidth = 6;
    rr(c, 4, 4, w - 8, h - 8, 26); c.fill(); c.stroke();
    c.fillStyle = hex(color);
    rr(c, 4, 4, w - 8, 80, 26); c.fill();
    c.fillRect(4, 50, w - 8, 34);
    c.fillStyle = '#fff'; c.font = '700 34px "Be Vietnam Pro", sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
    c.fillText(title, 30, 46);
    c.font = '600 32px "Be Vietnam Pro", sans-serif';
    rows.forEach(([mac, port], i) => {
      const y = 116 + i * 64;
      if (i === hi) { c.fillStyle = '#fff1c2'; rr(c, 16, y - 28, w - 32, 56, 14); c.fill(); }
      c.fillStyle = hex(PAL.ink);
      c.textAlign = 'left'; c.fillText(mac, 34, y);
      c.textAlign = 'right'; c.fillText(port, w - 34, y);
    });
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  const h = 0.32 + rows.length * 0.17;
  s.scale.set(h * 520 / (120 + rows.length * 64), h, 1);
  s.center.set(0.5, 0);
  s.renderOrder = 30;
  s.userData.highlight = (i) => tex.userData.redraw(i);
  return s;
}

/* ---------- Thiết bị khác ---------- */
function tagOn(g, text, y) {
  if (!text) return;
  const s = label(text, { h: 0.24, border: hex(PAL.ink) });
  s.position.y = y;
  g.add(s);
}

/** Nắp hộp có in tên + biểu tượng nhỏ. */
function lidDecal(w, d, color, text, icon) {
  const tex = canvasTex(512, Math.round(512 * d / w), (c, W, H) => {
    c.fillStyle = hex(color); c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.92)';
    rr(c, 14, 14, W - 28, H - 28, 30); c.fill();
    c.fillStyle = hex(PAL.ink); c.textAlign = 'center'; c.textBaseline = 'middle';
    let fs = 64;
    c.font = `800 ${fs}px "Be Vietnam Pro", sans-serif`;
    while (c.measureText(text).width > W - 170) c.font = `800 ${--fs}px "Be Vietnam Pro", sans-serif`;
    c.fillText(text, W / 2 + 36, H / 2 + 4);
    c.strokeStyle = hex(color); c.fillStyle = hex(color); c.lineWidth = 9; c.lineCap = 'round'; c.lineJoin = 'round';
    icon?.(c, 82, H / 2);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.88, d * 0.78), toy(0xffffff, { map: tex, rough: 0.6 }));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}

function ledColumn(g, n, x0, dx, y, z, color = PAL.led) {
  const leds = [];
  for (let i = 0; i < n; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color }));
    l.position.set(x0 + i * dx, y, z);
    g.add(l);
    leds.push(l);
  }
  g.userData.leds = leds;
  return leds;
}

export function toyRouter() {
  const g = new THREE.Group();
  const body = rbox(1.25, 0.32, 0.8, PAL.coral, 0.1); body.position.y = 0.16; g.add(body);
  const lid = lidDecal(1.25, 0.8, PAL.coral, 'ROUTER', (c, x, y) => {
    c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x, y); c.lineTo(x + 34, y - 26); c.moveTo(x, y); c.lineTo(x + 34, y + 26); c.stroke();
    c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill();
  });
  lid.position.y = 0.322; g.add(lid);
  for (const x of [-0.45, 0.45]) {
    const a = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.5, 4, 10), toy(PAL.ink));
    a.position.set(x, 0.55, -0.3); a.rotation.z = x > 0 ? -0.18 : 0.18; a.castShadow = true;
    g.add(a);
  }
  ledColumn(g, 4, -0.3, 0.2, 0.18, 0.405, 0x5bd0ff);
  return g;
}

export function toyAP() {
  const g = new THREE.Group();
  const foot = rbox(0.42, 0.05, 0.42, PAL.white, 0.02); foot.position.y = 0.025; g.add(foot);
  const pole = cyl(0.05, 0.5, PAL.white, 12); pole.position.y = 0.3; g.add(pole);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toy(PAL.white));
  dome.scale.y = 0.42; dome.position.y = 0.56; dome.castShadow = true; g.add(dome);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.035, 10, 48), toy(PAL.sky));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.56; g.add(rim);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10), new THREE.MeshBasicMaterial({ color: 0x5bd0ff }));
  led.position.y = 0.77; g.add(led);
  g.userData.leds = [led];
  tagOn(g, 'Access Point', 1.0);
  return g;
}

export function toyModem() {
  const g = new THREE.Group();
  const foot = rbox(0.56, 0.06, 0.34, PAL.ink, 0.025); foot.position.y = 0.03; g.add(foot);
  const body = rbox(0.86, 0.6, 0.24, PAL.violet, 0.07); body.position.y = 0.36; g.add(body);
  const face = canvasTex(256, 180, (c, W, H) => {
    c.fillStyle = '#ffffff'; rr(c, 0, 0, W, H, 26); c.fill();
    c.fillStyle = hex(PAL.ink); c.textAlign = 'center'; c.font = '800 48px "Be Vietnam Pro", sans-serif';
    c.fillText('MODEM', W / 2, 74);
    c.font = '600 22px "Be Vietnam Pro", sans-serif'; c.fillStyle = '#8a8fa3';
    c.fillText('PON   LAN   Wi-Fi', W / 2, 150);
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.44), new THREE.MeshBasicMaterial({ map: face, transparent: true }));
  panel.position.set(0, 0.37, 0.122); g.add(panel);
  ledColumn(g, 3, -0.23, 0.23, 0.28, 0.125, PAL.mustard);
  return g;
}

export function toyCloud(text = 'Internet') {
  const g = new THREE.Group();
  const post = cyl(0.035, 1.4, PAL.white, 10); post.position.y = 0.7; g.add(post);
  const puff = new THREE.Group();
  puff.position.y = 1.7;
  for (const [x, y, r] of [[0, 0, 0.42], [-0.45, -0.1, 0.32], [0.46, -0.08, 0.34], [0.18, 0.26, 0.3], [-0.2, 0.22, 0.27]]) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), toy(0xffffff, { rough: 0.8 }));
    s.position.set(x, y, 0); s.castShadow = true;
    puff.add(s);
  }
  g.add(puff);
  g.userData.top = 1.7;
  tagOn(g, text, 2.2);
  return g;
}

export function toyISP() {
  const g = new THREE.Group();
  const b = rbox(1.1, 1.3, 0.9, 0xcfe6ff, 0.06); b.position.y = 0.65; g.add(b);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.18), new THREE.MeshBasicMaterial({ color: (r + c) % 2 ? 0xfff1c2 : 0x6f9bd8 }));
    w.position.set(-0.32 + c * 0.32, 0.38 + r * 0.32, 0.452);
    g.add(w);
  }
  const roof = rbox(1.2, 0.1, 1.0, PAL.sky, 0.04); roof.position.y = 1.33; g.add(roof);
  const mast = cyl(0.035, 0.7, PAL.ink, 8); mast.position.set(0.3, 1.7, 0); g.add(mast);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: PAL.coral }));
  tip.position.set(0.3, 2.07, 0); g.add(tip);
  tagOn(g, 'Nhà mạng (ISP)', 2.25);
  return g;
}

export function toyLaptop(letter, color, sub = '') {
  const g = new THREE.Group();
  const base = rbox(0.9, 0.06, 0.62, color, 0.025); base.position.y = 0.03; g.add(base);
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.3), toy(0xf2efe9));
  keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.062, 0.02); g.add(keys);
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.06, -0.29);
  hinge.rotation.x = -0.32;
  g.add(hinge);
  const lid = rbox(0.9, 0.6, 0.04, color, 0.018); lid.position.y = 0.3; hinge.add(lid);
  const tex = screenTex(letter, sub, 0.8 / 0.5);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: tex }));
  scr.position.set(0, 0.3, 0.022); hinge.add(scr);
  g.userData.setScreen = (state, text) => tex.userData.redraw(state, text);
  return g;
}

export function toyPhone(letter, color, sub = '') {
  const g = new THREE.Group();
  const stand = rbox(0.4, 0.06, 0.3, PAL.white, 0.025); stand.position.y = 0.03; g.add(stand);
  const body = rbox(0.36, 0.66, 0.05, color, 0.04); body.position.set(0, 0.38, -0.02); body.rotation.x = -0.32; g.add(body);
  const tex = screenTex(letter, sub, 0.3 / 0.54);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.54), new THREE.MeshBasicMaterial({ map: tex }));
  scr.position.set(0, 0, 0.027); body.add(scr);
  g.userData.setScreen = (state, text) => tex.userData.redraw(state, text);
  return g;
}

/** Khung vùng in thẳng lên trang sách: nét đứt + nhãn tên (nền trong suốt). */
export function pageZone(w, d, title, accent = PAL.ink) {
  const tex = canvasTex(1024, Math.round(1024 * d / w), (c, W, H) => {
    c.clearRect(0, 0, W, H);
    c.setLineDash([22, 16]);
    c.strokeStyle = hex(accent); c.globalAlpha = 0.55; c.lineWidth = 6;
    rr(c, 10, 10, W - 20, H - 20, 34); c.stroke();
    c.globalAlpha = 1; c.setLineDash([]);
    if (title) {
      c.font = 'italic 700 46px "Noto Serif", serif';
      const tw = c.measureText(title).width, x = (W - tw) / 2;
      c.fillStyle = '#f8f1e2';
      c.fillRect(x - 22, 0, tw + 44, 64);
      c.fillStyle = hex(accent); c.textBaseline = 'middle';
      c.fillText(title, x, 34);
    }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.004;
  m.renderOrder = 1;
  m.userData.zone = { d }; // stage tự co khung để không đè lên chú thích hình
  return m;
}

/* ---------- Máy chủ, nhà, địa cầu, tường lửa, bậc tầng ---------- */
export function toyServer(text = 'Máy chủ', color = PAL.slate) {
  const g = new THREE.Group();
  const body = rbox(0.7, 1.15, 0.6, color, 0.06); body.position.y = 0.575; g.add(body);
  for (let i = 0; i < 4; i++) {
    const slot = rbox(0.56, 0.16, 0.02, 0x2d3142, 0.02); slot.position.set(0, 0.25 + i * 0.25, 0.305); g.add(slot);
  }
  ledColumn(g, 4, -0.2, 0, 0.25, 0.32, PAL.led).forEach((l, i) => { l.position.y = 0.25 + i * 0.25; });
  tagOn(g, text, 1.35);
  return g;
}

export function toyHouse(text = '', color = PAL.cream, roof = PAL.coral) {
  const g = new THREE.Group();
  const body = rbox(0.9, 0.62, 0.8, color, 0.05); body.position.y = 0.31; g.add(body);
  const r = new THREE.Mesh(new THREE.ConeGeometry(0.72, 0.42, 4), toy(roof));
  r.rotation.y = Math.PI / 4; r.position.y = 0.83; r.castShadow = true; g.add(r);
  const door = rbox(0.2, 0.32, 0.02, PAL.ink, 0.02); door.position.set(0, 0.16, 0.41); g.add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.16), new THREE.MeshBasicMaterial({ color: 0xfff1c2 }));
  win.position.set(0.26, 0.4, 0.405); g.add(win);
  tagOn(g, text, 1.15);
  return g;
}

/** Quả địa cầu: các nút mạng trên bề mặt, nối bằng các cung sáng. */
export function globe(r = 1.3) {
  const g = new THREE.Group();
  const stand = cyl(0.06, 0.5, PAL.ink, 10); stand.position.y = 0.25; g.add(stand);
  const foot = rbox(0.7, 0.08, 0.7, PAL.ink, 0.03); foot.position.y = 0.04; g.add(foot);
  const ball = new THREE.Group(); ball.position.y = 0.5 + r; g.add(ball);
  const sea = new THREE.Mesh(new THREE.SphereGeometry(r, 40, 28), toy(0x6fc3e8, { rough: 0.7 }));
  sea.castShadow = true; ball.add(sea);
  // "lục địa": các mảng tròn màu xanh lá
  const land = toy(PAL.mint, { rough: 0.8 });
  const nodes = [];
  for (let i = 0; i < 16; i++) {
    const u = Math.acos(2 * ((i * 0.618) % 1) - 1), v = i * 2.4;
    const p = new THREE.Vector3(Math.sin(u) * Math.cos(v), Math.cos(u), Math.sin(u) * Math.sin(v));
    if (i % 2 === 0) {
      const patch = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 12, 8), land);
      patch.position.copy(p).multiplyScalar(r * 0.94); patch.scale.set(1, 0.35, 1);
      patch.lookAt(0, 0, 0); patch.rotateX(Math.PI / 2);
      ball.add(patch);
    }
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd166 }));
    dot.position.copy(p).multiplyScalar(r * 1.02);
    ball.add(dot);
    nodes.push(dot.position.clone());
  }
  const arcs = [];
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i], b = nodes[(i * 5 + 3) % nodes.length];
    const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(r * 1.45);
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)),
      new THREE.LineBasicMaterial({ color: 0xffb703, transparent: true, opacity: 0.7 }));
    ball.add(line);
    arcs.push(curve);
  }
  g.userData = { ball, arcs };
  return g;
}

/** Bức tường gạch (tường lửa). Gốc ở giữa chân tường. */
export function brickWall(w = 2.4, h = 0.7, gap = 0) {
  const g = new THREE.Group();
  const bw = 0.36, bh = 0.17;
  for (let row = 0; row * bh < h; row++) {
    const off = row % 2 ? bw / 2 : 0;
    for (let x = -w / 2 + off; x < w / 2 - 0.05; x += bw) {
      if (gap && Math.abs(x + bw / 2) < gap / 2) continue;
      const b = rbox(bw - 0.02, bh - 0.02, 0.22, row % 2 ? 0xe76f51 : 0xf4845f, 0.02);
      b.position.set(x + bw / 2, row * bh + bh / 2, 0);
      g.add(b);
    }
  }
  return g;
}

/** Bậc (bục) có chữ in trên mặt trước. */
export function platform(w, h, d, color, text, visibleFrom = 0) {
  const g = new THREE.Group();
  // chữ đặt ở dải trên cùng của mặt trước (phần không bị bậc phía trước che)
  const band = (h - visibleFrom) / h;
  const tex = canvasTex(1024, Math.max(96, Math.round(1024 * h / w)), (c, W, H) => {
    c.fillStyle = hex(color); c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff'; c.textBaseline = 'middle';
    let fs = Math.min(H * band * 0.6, 64);
    c.font = `700 ${fs}px "Be Vietnam Pro", sans-serif`;
    while (c.measureText(text).width > W - 60) c.font = `700 ${--fs}px "Be Vietnam Pro", sans-serif`;
    c.fillText(text, 30, H * band / 2 + 2);
  });
  const m = toy(color, { rough: 0.7 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, m, m, toy(0xffffff, { map: tex, rough: 0.7 }), m]);
  box.position.y = h / 2;
  box.castShadow = box.receiveShadow = true;
  g.add(box);
  return g;
}

/** Ổ khoá đồ chơi. */
export function padlock(color = PAL.mustard) {
  const g = new THREE.Group();
  const body = rbox(0.34, 0.28, 0.14, color, 0.05); body.position.y = 0.14; g.add(body);
  const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20, Math.PI), toy(0x9aa0b4));
  shackle.position.y = 0.28; g.add(shackle);
  g.userData.shackle = shackle;
  return g;
}

/* ---------- Học sinh cầm thẻ số (dùng cho bài sắp xếp) ---------- */
const SKIN = [0xf6d2b3, 0xeab994, 0xf3c7a2, 0xe2a97f];
const HAIR = [0x2b2b33, 0x4a3426, 0x1f1d2b, 0x5b3a29];

export function student(value, { height = 1.4, w = 0.45, seed = 0, shirt = 0xf7f5ef } = {}) {
  const g = new THREE.Group();
  const legH = height * 0.3, torsoH = height * 0.42;
  const headR = Math.min(w * 0.42, 0.22);
  const legs = rbox(w * 0.66, legH, w * 0.42, 0x34446e, Math.min(0.05, w * 0.1));
  legs.position.y = legH / 2;
  g.add(legs);
  const r = w * 0.36;
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.02, torsoH - 2 * r), 6, 16), toy(shirt, { rough: 0.7 }));
  torso.position.y = legH + torsoH / 2 - 0.02;
  torso.castShadow = torso.receiveShadow = true;
  g.add(torso);
  // thẻ số cầm trước ngực
  const cardTex = canvasTex(160, 120, (c, W, H) => {
    c.fillStyle = '#ffffff'; rr(c, 0, 0, W, H, 18); c.fill();
    c.strokeStyle = hex(PAL.ink); c.lineWidth = 6; rr(c, 3, 3, W - 6, H - 6, 16); c.stroke();
    c.fillStyle = hex(PAL.ink); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `800 ${String(value).length > 1 ? 78 : 92}px "Be Vietnam Pro", sans-serif`;
    c.fillText(String(value), W / 2, H / 2 + 4);
  });
  const card = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, w * 0.65), new THREE.MeshBasicMaterial({ map: cardTex, transparent: true }));
  card.position.set(0, legH + torsoH * 0.12, r + 0.06);
  card.rotation.x = -0.35;
  g.add(card);
  // vòng màu dưới chân: báo trạng thái, nhìn rõ từ trên xuống
  const disc = new THREE.Mesh(new THREE.CircleGeometry(w * 0.62, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }));
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.008;
  g.add(disc);
  const head = new THREE.Mesh(new THREE.SphereGeometry(headR, 20, 14), toy(SKIN[seed % SKIN.length], { rough: 0.75 }));
  const hy = legH + torsoH + headR * 0.85;
  head.position.y = hy;
  head.castShadow = true;
  g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(headR * 1.06, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.45), toy(HAIR[seed % HAIR.length], { rough: 0.8 }));
  hair.position.y = hy;
  hair.rotation.x = -0.25;
  g.add(hair);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(headR * 0.12, 8, 6), new THREE.MeshBasicMaterial({ color: PAL.ink }));
    eye.position.set(sx * headR * 0.36, hy + headR * 0.05, headR * 0.9);
    g.add(eye);
  }
  const star = label('★', { h: Math.max(0.22, w * 0.55), bg: null, fg: '#f5b301', weight: 700 });
  star.position.y = hy + headR + 0.05;
  star.visible = false;
  g.add(star);
  g.userData = { v: value, body: torso, star, disc, top: hy + headR };
  return g;
}

/** Chữ in phẳng trên mặt giấy (bị vật đứng phía trước che một cách tự nhiên). Gốc ở mép trái. */
export function printedText(text, { h = 0.3, color = '#3a342a', italic = true, weight = 700 } = {}) {
  const px = 72;
  const font = `${italic ? 'italic ' : ''}${weight} ${px}px "Noto Serif", serif`;
  const probe = document.createElement('canvas').getContext('2d');
  probe.font = font;
  const W = Math.ceil(probe.measureText(text).width) + 16, H = px + 28;
  const tex = canvasTex(W, H, (c) => {
    c.clearRect(0, 0, W, H);
    c.font = font; c.fillStyle = color; c.textBaseline = 'middle';
    c.fillText(text, 8, H / 2 + 2);
  });
  const w = h * W / H;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.geometry.translate(w / 2, 0, 0);
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.006;
  return m;
}

/** Vòng sóng loang ra trên mặt giấy. */
export function wave(color) {
  const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 64),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** Robot đồ chơi (đại diện cho AI). Mặt trước hướng +z; userData: eyes, bulb, head, arms. */
export function toyRobot(color = PAL.sky, text = '') {
  const g = new THREE.Group();
  const legs = rbox(0.36, 0.16, 0.28, PAL.slate, 0.05); legs.position.y = 0.08; g.add(legs);
  const body = rbox(0.58, 0.44, 0.4, color, 0.1); body.position.y = 0.38; g.add(body);
  const belly = rbox(0.3, 0.2, 0.02, PAL.white, 0.03); belly.position.set(0, 0.38, 0.205); g.add(belly);
  const head = new THREE.Group(); head.position.y = 0.84; g.add(head);
  const skull = rbox(0.52, 0.38, 0.38, PAL.white, 0.1); head.add(skull);
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshBasicMaterial({ color: PAL.ink }));
    e.position.set(s * 0.12, 0.02, 0.19); head.add(e); return e;
  });
  const ant = cyl(0.02, 0.16, PAL.slate, 8); ant.position.y = 0.27; head.add(ant);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: PAL.mustard }));
  bulb.position.y = 0.38; head.add(bulb);
  const arms = [-1, 1].map((s) => { const a = rbox(0.1, 0.34, 0.1, color, 0.04); a.position.set(s * 0.37, 0.4, 0); g.add(a); return a; });
  if (text) tagOn(g, text, 1.4);
  Object.assign(g.userData, { eyes, bulb, head, arms });
  return g;
}
