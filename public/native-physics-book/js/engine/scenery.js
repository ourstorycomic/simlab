// Phong cảnh quanh cuốn sách (đặt trên mặt bàn, ngoài tấm lót).
// 'desk' = góc bàn học buổi chiều; 'city' = thành phố của MÔN đang mở (CITY: mỗi môn một kiểu, mặc định thành phố tin học);
// 'none' = mặt bàn trống. Dụng cụ dựng hình dùng chung ở scene-kit.js.
// Toạ độ: tấm lót x ∈ [−8.5, 8.5], z ∈ [−5.75, 5.75]; sách x ∈ [−5.9, 5.9], z ∈ [−3.9, 3.9]; y = 0 là mặt bàn.
// Góc nhìn chuẩn nhìn dốc xuống nên vật đặt SAU sách (z âm) không che trang; dải z ∈ [−6.5, −4.3] hiện ở mép trên màn hình.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toy, canvasTex, rr } from './toys.js';
import { K, mesh, at, box, cyl, ball, softDot, decal, sign, tree, bush, person, cloud, loopRail, runCars, chapterPin } from './scene-kit.js';
import { disposeDeep } from './sketch.js';
import { buildPhysicsPark } from './city-vat-li.js';

/** thành phố riêng của từng môn (khoá = id môn); môn chưa có dùng thành phố tin học */
const CITY = { 'vat-li': buildPhysicsPark };


/* ====================================================================== */
/*  PHƯƠNG ÁN 1 — Góc bàn học buổi chiều                                   */
/* ====================================================================== */
function woodTex() {
  const t = canvasTex(1024, 1024, (g, W, H) => {
    const planks = 6, ph = H / planks;
    for (let i = 0; i < planks; i++) {
      const base = ['#a77a51', '#9f7149', '#ab7f56', '#a3764d'][i % 4];
      g.fillStyle = base; g.fillRect(0, i * ph, W, ph);
      // vân gỗ: các đường lượn sóng mảnh
      for (let k = 0; k < 26; k++) {
        const y0 = i * ph + Math.random() * ph, amp = 2 + Math.random() * 5, f = 0.004 + Math.random() * 0.01, ph0 = Math.random() * 9;
        g.strokeStyle = `rgba(${Math.random() < 0.5 ? '90,58,32' : '190,145,100'},${0.12 + Math.random() * 0.18})`;
        g.lineWidth = 0.8 + Math.random() * 1.6;
        g.beginPath();
        for (let x = 0; x <= W; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph0) * amp + Math.sin(x * f * 3.1) * amp * 0.3);
        g.stroke();
      }
      // mắt gỗ
      if (Math.random() < 0.7) {
        const x = Math.random() * W, y = i * ph + ph * (0.3 + Math.random() * 0.4);
        for (let r = 4; r < 22; r += 4) { g.strokeStyle = 'rgba(80,50,28,.25)'; g.beginPath(); g.ellipse(x, y, r * 2.2, r * 0.7, 0, 0, Math.PI * 2); g.stroke(); }
      }
      // khe ván
      g.fillStyle = 'rgba(60,38,20,.55)'; g.fillRect(0, i * ph, W, 3);
      const cut = Math.random() * W; g.fillRect(cut, i * ph, 3, ph);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(10, 10);
  return t;
}

function deskLamp() {
  const g = new THREE.Group();
  const base = at(cyl(0.62, 0.7, 0.16, K.blue, 32), 0, 0.08, 0);
  const knob = at(ball(0.11, K.ink), 0.35, 0.18, 0.2);
  // tay đèn: hai đoạn, khớp tròn
  const j0 = new THREE.Vector3(0, 0.2, 0), j1 = new THREE.Vector3(0.55, 2.35, 0.25), j2 = new THREE.Vector3(1.75, 2.75, 0.9);
  const seg = (a, b) => {
    const len = a.distanceTo(b);
    const m = cyl(0.06, 0.06, len, K.parch, 12);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    return m;
  };
  const head = new THREE.Group();
  const shade = mesh(new THREE.CylinderGeometry(0.22, 0.62, 0.75, 32, 1, true), K.blue);
  shade.material.side = THREE.DoubleSide;
  const cap = at(ball(0.24, K.blue), 0, 0.38, 0);
  const bulb = ball(0.2, 0xfff1c9);
  bulb.material.emissive = new THREE.Color(0xffd98a); bulb.material.emissiveIntensity = 1.4;
  bulb.position.y = -0.18; bulb.castShadow = false;
  head.add(shade, cap, bulb);
  head.position.copy(j2);
  head.rotation.set(0.75, 0, -0.55);
  g.add(base, knob, seg(j0, j1), seg(j1, j2), at(ball(0.11, K.ink), j1.x, j1.y, j1.z), at(ball(0.09, K.ink), j2.x, j2.y, j2.z), head);
  // ánh đèn ấm hắt xuống bàn
  const light = new THREE.PointLight(0xffc98a, 5, 6.5, 2);
  light.position.set(j2.x + 0.25, j2.y - 0.6, j2.z + 0.5);
  g.add(light);
  g.userData.bulb = bulb;
  return g;
}

function pencilCup() {
  const g = new THREE.Group();
  const cup = mesh(new THREE.CylinderGeometry(0.44, 0.4, 1.05, 32, 1, true), K.brick);
  cup.material.side = THREE.DoubleSide; cup.position.y = 0.525;
  const bottom = at(cyl(0.4, 0.4, 0.05, K.brick, 32), 0, 0.03, 0);
  const rim = at(mesh(new THREE.TorusGeometry(0.44, 0.035, 8, 32), K.brick), 0, 1.05, 0);
  rim.rotation.x = Math.PI / 2;
  g.add(cup, bottom, rim);
  const cols = [K.honey, K.moss, K.blue, K.plum, K.brick];
  cols.forEach((c, i) => {
    const p = new THREE.Group();
    const body = at(cyl(0.065, 0.065, 1.55, c, 6), 0, 0.775, 0);
    const woodTip = at(mesh(new THREE.ConeGeometry(0.065, 0.2, 6), 0xe3c49a), 0, 1.65, 0);
    const lead = at(mesh(new THREE.ConeGeometry(0.022, 0.07, 6), K.ink), 0, 1.76, 0);
    p.add(body, woodTip, lead);
    const a = (i / cols.length) * Math.PI * 2;
    // chân bút gần tâm, nghiêng ít: thân bút (bán kính 0.065) không xuyên qua thành cốc (bán kính 0.4–0.44)
    p.position.set(Math.cos(a) * 0.13, 0.06, Math.sin(a) * 0.13);
    p.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15);
    g.add(p);
  });
  // thước kẻ cắm cùng: có vạch chia và số để nhận ra là thước
  const ruler = new THREE.Group();
  ruler.add(at(box(0.26, 1.7, 0.03, K.beige, 0.008), 0, 0, 0));
  for (let n = 0; n <= 16; n++) {
    const long = n % 4 === 0;
    ruler.add(at(box(long ? 0.11 : 0.06, 0.012, 0.006, K.ink, 0.002), -0.13 + (long ? 0.055 : 0.03), -0.8 + n * 0.1, 0.017));
  }
  ruler.position.set(-0.06, 0.92, -0.2);
  ruler.rotation.set(-0.12, 0, 0.1);
  g.add(ruler);
  return g;
}

function bookStack() {
  const g = new THREE.Group();
  const specs = [[2.3, 0.3, 1.6, K.blue], [2.1, 0.26, 1.5, K.moss], [2.2, 0.32, 1.55, K.honey], [1.9, 0.24, 1.4, K.brick]];
  let y = 0;
  specs.forEach(([w, h, d, c], i) => {
    const b = new THREE.Group();
    b.add(box(w, h, d, c, 0.05));
    // mép giấy bên trong sách
    const pages = at(box(w - 0.12, h * 0.72, 0.05, K.parch, 0.01), 0, 0, d / 2 - 0.02);
    const pagesR = at(box(0.05, h * 0.72, d - 0.12, K.parch, 0.01), w / 2 - 0.02, 0, 0);
    // vạch gáy sách
    const band = at(box(0.06, h * 1.02, d * 1.01, 0xf2e6cc, 0.01), -w / 2 + 0.3, 0, 0);
    b.add(pages, pagesR, band);
    b.position.set((i % 2 ? 0.08 : -0.06), y + h / 2, (i % 2 ? -0.05 : 0.04));
    b.rotation.y = [0.05, -0.12, 0.09, -0.2][i];
    y += h;
    g.add(b);
  });
  // kính đeo mắt đặt trên chồng sách
  const gl = new THREE.Group();
  const lens = (x) => {
    const ring = at(mesh(new THREE.TorusGeometry(0.2, 0.028, 10, 32), K.ink), x, 0, 0);
    const glass = at(new THREE.Mesh(new THREE.CircleGeometry(0.19, 28), new THREE.MeshStandardMaterial({ color: 0xcfe3ee, transparent: true, opacity: 0.35, roughness: 0.1 })), x, 0, 0);
    return [ring, glass];
  };
  const bridge = at(mesh(new THREE.TorusGeometry(0.09, 0.022, 8, 16, Math.PI), K.ink), 0, 0.05, 0);
  const t1 = at(box(0.03, 0.03, 0.7, K.ink, 0.01), -0.4, 0, -0.35), t2 = at(box(0.03, 0.03, 0.7, K.ink, 0.01), 0.4, 0, -0.35);
  gl.add(...lens(-0.24), ...lens(0.24), bridge, t1, t2);
  gl.rotation.x = -Math.PI / 2 + 0.25;
  gl.position.set(0.1, y + 0.08, 0.15);
  gl.rotation.z = 0.3;
  g.add(gl);
  return g;
}

function stickyNote(color, seed = 0) {
  const tex = canvasTex(256, 256, (g, W, H) => {
    g.fillStyle = color; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(0,0,0,.06)'; g.fillRect(0, 0, W, 34);
    g.strokeStyle = 'rgba(45,49,66,.55)'; g.lineWidth = 6; g.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const y = 70 + i * 42, len = 120 + ((seed * 37 + i * 53) % 90);
      g.beginPath(); g.moveTo(30, y);
      for (let x = 30; x < 30 + len; x += 12) g.lineTo(x, y + Math.sin(x * 0.2 + i + seed) * 3);
      g.stroke();
    }
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.015, 0.95), [
    toy(0xddd), toy(0xddd), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), toy(0xddd), toy(0xddd), toy(0xddd),
  ]);
  m.receiveShadow = true;
  m.position.y = 0.01;
  return m;
}

function cactus() {
  const g = new THREE.Group();
  const prof = [[0.0, 0], [0.38, 0], [0.42, 0.05], [0.5, 0.72], [0.56, 0.74], [0.56, 0.86], [0.48, 0.86]].map(([x, y]) => new THREE.Vector2(x, y));
  const pot = mesh(new THREE.LatheGeometry(prof, 32), 0xb9663f);
  const soil = at(cyl(0.47, 0.47, 0.04, 0x5a4030, 28), 0, 0.82, 0);
  const body = at(mesh(new THREE.CapsuleGeometry(0.28, 0.75, 8, 16), K.moss), 0, 1.35, 0);
  const armL = at(mesh(new THREE.CapsuleGeometry(0.13, 0.3, 6, 12), K.moss), -0.36, 1.45, 0);
  const armLu = at(mesh(new THREE.CapsuleGeometry(0.12, 0.25, 6, 12), K.moss), -0.46, 1.65, 0);
  armL.rotation.z = Math.PI / 2;
  const armR = at(mesh(new THREE.CapsuleGeometry(0.12, 0.22, 6, 12), K.moss), 0.33, 1.25, 0);
  armR.rotation.z = Math.PI / 2;
  const armRu = at(mesh(new THREE.CapsuleGeometry(0.11, 0.2, 6, 12), K.moss), 0.42, 1.4, 0);
  // gai: chấm nhỏ màu kem
  const spikes = new THREE.Group();
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2, y = 1.0 + Math.random() * 0.75;
    spikes.add(at(ball(0.018, 0xf2e6cc, 6), Math.cos(a) * 0.285, y, Math.sin(a) * 0.285));
  }
  // bông hoa trên đỉnh
  const flower = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const p = at(mesh(new THREE.SphereGeometry(0.08, 10, 8), 0xd98a8a), Math.cos(i) * 0.08, 0, Math.sin(i) * 0.08);
    p.scale.set(1, 0.45, 0.7); p.rotation.y = -i; flower.add(p);
  }
  flower.add(at(ball(0.045, K.honey, 10), 0, 0.03, 0));
  flower.position.set(0, 1.92, 0);
  g.add(pot, soil, body, armL, armLu, armR, armRu, spikes, flower);
  return g;
}

function teaCup() {
  const g = new THREE.Group();
  const saucer = mesh(new THREE.LatheGeometry([[0, 0], [0.75, 0], [0.82, 0.07], [0.78, 0.09], [0.3, 0.05], [0, 0.05]].map(([x, y]) => new THREE.Vector2(x, y)), 40), K.parch);
  const prof = [[0.0, 0.06], [0.3, 0.06], [0.34, 0.1], [0.46, 0.55], [0.5, 0.72], [0.47, 0.72], [0.43, 0.56], [0.0, 0.14]].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = mesh(new THREE.LatheGeometry(prof, 40), K.parch);
  cup.material.side = THREE.DoubleSide;
  const band = at(mesh(new THREE.TorusGeometry(0.47, 0.025, 8, 40), K.blue), 0, 0.6, 0);
  band.rotation.x = Math.PI / 2;
  const tea = at(new THREE.Mesh(new THREE.CircleGeometry(0.44, 32), toy(0x8a5a2b, { rough: 0.2 })), 0, 0.62, 0);
  tea.rotation.x = -Math.PI / 2;
  const handle = at(mesh(new THREE.TorusGeometry(0.17, 0.045, 10, 24, Math.PI * 1.3), K.parch), 0.5, 0.42, 0);
  handle.rotation.z = -Math.PI * 0.65;
  // thìa nhỏ trên đĩa
  const spoon = new THREE.Group();
  spoon.add(at(box(0.05, 0.02, 0.6, 0xb8b2a6, 0.01), 0, 0, 0.1), at(mesh(new THREE.SphereGeometry(0.09, 12, 8), 0xb8b2a6), 0, 0, -0.25));
  spoon.children[1].scale.set(1, 0.3, 1.4);
  spoon.position.set(-0.55, 0.1, 0.25); spoon.rotation.y = 0.6;
  g.add(saucer, cup, band, tea, handle, spoon);
  g.userData.top = new THREE.Vector3(0, 0.7, 0);
  return g;
}

function paperBall() {
  const geo = new THREE.IcosahedronGeometry(0.32, 1);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(p, i);
    v.multiplyScalar(0.8 + Math.random() * 0.35);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const m = mesh(geo, K.parch, { rough: 0.9 });
  m.material.flatShading = true;
  m.position.y = 0.28;
  return m;
}

function eraser() {
  const g = new THREE.Group();
  g.add(at(box(0.7, 0.24, 0.38, 0xd99a8c, 0.06), 0, 0.12, 0));
  g.add(at(box(0.36, 0.25, 0.39, K.blue, 0.03), 0.18, 0.125, 0));
  return g;
}

/** đồng hồ báo thức: mặt số in, kim giờ – phút – giây chạy theo giờ thật */
function alarmClock() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  const ringGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.32, 40);
  const shell = mesh(ringGeo, K.moss);
  shell.rotation.x = Math.PI / 2;
  const faceTex = canvasTex(256, 256, (c, W, H) => {
    c.fillStyle = '#f2e6cc'; c.beginPath(); c.arc(W / 2, H / 2, W / 2, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#2d3142'; c.font = "700 34px 'Be Vietnam Pro', sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2 - Math.PI / 2; if (i % 3 === 0) c.fillText(String(i), W / 2 + Math.cos(a) * 92, H / 2 + Math.sin(a) * 92); else { c.beginPath(); c.arc(W / 2 + Math.cos(a) * 96, H / 2 + Math.sin(a) * 96, 5, 0, Math.PI * 2); c.fill(); } }
  });
  const face = at(new THREE.Mesh(new THREE.CircleGeometry(0.54, 40), new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.7 })), 0, 0, 0.165);
  const glass = at(new THREE.Mesh(new THREE.SphereGeometry(0.56, 32, 12, 0, Math.PI * 2, 0, 0.5), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, roughness: 0.05 })), 0, 0, 0.02);
  glass.rotation.x = Math.PI / 2;
  const hand = (len, w, c, z) => {
    const h = new THREE.Group();
    const m = at(box(w, len, 0.02, c, 0.008), 0, len / 2 - 0.05, 0);
    m.castShadow = false;
    h.add(m); h.position.z = z;
    return h;
  };
  const hh = hand(0.3, 0.06, K.ink, 0.18), mh = hand(0.42, 0.04, K.ink, 0.19), sh = hand(0.46, 0.018, K.brick, 0.2);
  body.add(shell, face, glass, hh, mh, sh, at(ball(0.04, K.brick, 10), 0, 0, 0.21));
  // hai chuông + búa gõ
  [-1, 1].forEach((s) => {
    const bell = at(mesh(new THREE.SphereGeometry(0.24, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), K.honey), s * 0.36, 0.56, -0.02);
    bell.rotation.z = -s * 0.5;
    body.add(bell);
    const leg = at(cyl(0.035, 0.05, 0.22, K.ink, 8), s * 0.36, -0.62, 0);
    leg.rotation.z = s * 0.35;
    body.add(leg);
  });
  body.add(at(cyl(0.03, 0.03, 0.18, K.ink, 8), 0, 0.68, 0), at(ball(0.06, K.ink, 8), 0, 0.78, 0));
  body.position.y = 0.72;
  g.add(body);
  g.userData.tick = () => {
    const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    sh.rotation.z = -(s / 60) * Math.PI * 2; mh.rotation.z = -(m / 60) * Math.PI * 2; hh.rotation.z = -(h / 12) * Math.PI * 2;
  };
  return g;
}

/** vở mở có chữ viết tay + bút bi đặt chéo */
function notebook(notes) {
  const g = new THREE.Group();
  const pageTex = (side) => canvasTex(512, 640, (c, W, H) => {
    c.fillStyle = '#f7efdc'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(79,124,172,.35)'; c.lineWidth = 2;
    for (let y = 70; y < H; y += 38) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.strokeStyle = 'rgba(200,85,61,.5)'; c.beginPath(); c.moveTo(side ? 40 : W - 40, 0); c.lineTo(side ? 40 : W - 40, H); c.stroke();
    c.fillStyle = '#2f4a78'; c.font = "italic 600 28px 'Noto Serif', serif";
    // chữ ghi trong vở trên bàn: mỗi môn tự đặt ở `notes` (mon.js), mặc định là vở ôn Tin học
    const lines = notes ? notes[side ? 1 : 0] : side
      ? ['for i in range(5):', '    print(i * i)', '', 'TCP → tin cậy', 'UDP → nhanh', '', 'SELECT * FROM HOCSINH', 'WHERE diem >= 8;']
      : ['Ôn thi Tin học', '', '1. Biến, kiểu dữ liệu', '2. if – else', '3. Vòng lặp for', '', 'Nhớ: = gán, == so sánh', ''];
    lines.forEach((t, i) => c.fillText(t, side ? 56 : 28, 62 + i * 38));
    if (!side) { c.strokeStyle = '#c8553d'; c.lineWidth = 3; c.beginPath(); c.ellipse(130, 62 + 6 * 38 - 9, 170, 24, -0.04, 0, Math.PI * 2); c.stroke(); }
  });
  const pw = 1.3, pd = 1.7;
  [0, 1].forEach((side) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(pw, pd), new THREE.MeshStandardMaterial({ map: pageTex(side), roughness: 0.9 }));
    p.rotation.set(-Math.PI / 2, side ? 0.06 : -0.06, 0);
    p.position.set(side ? pw / 2 + 0.02 : -pw / 2 - 0.02, 0.06, 0);
    p.receiveShadow = true;
    g.add(p);
  });
  g.add(at(box(pw * 2 + 0.16, 0.05, pd + 0.12, K.brick, 0.02), 0, 0.025, 0));
  // gáy lò xo
  for (let i = 0; i < 9; i++) {
    const r = at(mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 14), 0x8a8f99), 0, 0.07, -pd / 2 + 0.12 + i * 0.18);
    r.rotation.y = Math.PI / 2;
    g.add(r);
  }
  // bút bi
  const pen = new THREE.Group();
  pen.add(at(cyl(0.045, 0.045, 1.1, K.blue, 12), 0, 0, 0), at(mesh(new THREE.ConeGeometry(0.045, 0.14, 12), 0xb8b2a6), 0, 0.62, 0), at(cyl(0.05, 0.05, 0.3, K.ink, 12), 0, -0.4, 0));
  pen.add(at(box(0.02, 0.32, 0.03, 0xb8b2a6, 0.008), 0.05, -0.35, 0));
  pen.rotation.set(0, 0.7, Math.PI / 2);
  pen.position.set(0.55, 0.12, 0.25);
  g.add(pen);
  return g;
}

function houseplant() {
  const g = new THREE.Group();
  const pot = at(cyl(0.75, 0.6, 1.2, K.beige, 32), 0, 0.6, 0);
  const band = at(cyl(0.77, 0.77, 0.18, K.brick, 32), 0, 1.05, 0);
  g.add(pot, band);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2, tilt = 0.35 + (i % 3) * 0.18;
    const leaf = mesh(new THREE.SphereGeometry(0.5, 14, 10), i % 2 ? K.moss : 0x4f8a5c);
    leaf.scale.set(0.38, 1.25, 0.12);
    const holder = new THREE.Group();
    leaf.position.y = 0.95;
    holder.add(leaf);
    holder.position.y = 1.15;
    holder.rotation.set(Math.sin(a) * tilt, a, Math.cos(a) * tilt);
    holder.userData.sway = { a, tilt };
    g.add(holder);
  }
  return g;
}

function buildDesk(stage) {
  const root = new THREE.Group();
  const parts = [];
  const frames = [];

  // vệt nắng chiều qua ô cửa sổ (không thấy cửa sổ, chỉ thấy vệt sáng in trên bàn)
  const sunTex = canvasTex(512, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.filter = 'blur(10px)';
    g.fillStyle = 'rgba(255,214,150,.95)';
    const p = 40, gap = 18, cw = (W - p * 2 - gap) / 2, ch = (H - p * 2 - gap) / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) g.fillRect(p + i * (cw + gap), p + j * (ch + gap), cw, ch);
  });
  const sunPatch = decal(9, 5.2, sunTex, { opacity: 0.32, add: true });
  sunPatch.position.set(2.2, 0.012, -6.6);
  sunPatch.rotation.z = 0.32;
  // bóng lá cây ngoài cửa sổ lay nhẹ trên vệt nắng
  const leafTex = canvasTex(512, 512, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    g.filter = 'blur(7px)';
    g.fillStyle = 'rgba(70,50,30,1)';
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.ellipse(Math.random() * W, Math.random() * H * 0.7, 18 + Math.random() * 30, 8 + Math.random() * 12, Math.random() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });
  const leaves = decal(9, 5.2, leafTex, { opacity: 0.13, y: 0.014 });
  leaves.position.copy(sunPatch.position);
  leaves.rotation.z = sunPatch.rotation.z;
  root.add(sunPatch, leaves);
  frames.push((dt, t) => {
    leaves.position.x = sunPatch.position.x + Math.sin(t * 0.6) * 0.12 + Math.sin(t * 1.7) * 0.04;
    leaves.position.z = sunPatch.position.z + Math.cos(t * 0.5) * 0.08;
    leaves.rotation.z = sunPatch.rotation.z + Math.sin(t * 0.4) * 0.02;
  });

  // hạt bụi lấp lánh trong vệt nắng
  const N = 70, pos = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) {
    seeds.push({ x: -1 + Math.random() * 7, y: Math.random() * 4.5, z: -8.5 + Math.random() * 3.8, s: 0.08 + Math.random() * 0.15, ph: Math.random() * 9 });
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    size: 0.09, map: softDot('rgba(255,236,190,1)'), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  dust.raycast = () => {};
  root.add(dust);
  frames.push((dt, t) => {
    seeds.forEach((s, i) => {
      s.y += s.s * dt * 0.35; if (s.y > 4.6) s.y = 0.2;
      pos[i * 3] = s.x + Math.sin(t * 0.5 + s.ph) * 0.25;
      pos[i * 3 + 1] = s.y;
      pos[i * 3 + 2] = s.z + Math.cos(t * 0.4 + s.ph) * 0.2;
    });
    dustGeo.attributes.position.needsUpdate = true;
    dust.material.opacity = 0.6 + Math.sin(t * 1.3) * 0.2;
  });

  // đèn bàn ở góc trái phía sau, quầng sáng ấm dưới đèn
  const lamp = at(deskLamp(), -9.2, 0, -6.2);
  lamp.rotation.y = 0.25;
  const glow = decal(4.2, 4.2, softDot('rgba(255,200,120,.9)'), { opacity: 0.35, add: true });
  glow.position.set(-7.3, 0.013, -5.1);
  root.add(lamp, glow);

  // dải sau sách (z ≈ −4.5…−5.3) là phần thấy được khi đang đọc: đặt vật thấp, nhiều chi tiết
  const cup = at(pencilCup(), -6.4, 0, -5.4);
  const books = at(bookStack(), -3.0, 0, -5.15);
  const n1 = at(stickyNote('#e6c873', 1), 0.7, 0, -4.95); n1.rotation.y = 0.18;
  const n2 = at(stickyNote('#dfa29a', 2), 1.75, 0, -5.25); n2.rotation.y = -0.14;
  const n3 = at(stickyNote('#a9c7a0', 3), 8.6, 0, 2.9); n3.rotation.y = 0.4;
  const clock = at(alarmClock(), 8.9, 0, -5.6); clock.rotation.y = -0.45;
  const nb = at(notebook(stage.book?.notes), -9.0, 0, -1.4); nb.rotation.y = 0.35;
  root.add(clock, nb);
  frames.push(() => clock.userData.tick());
  const cac = at(cactus(), 4.3, 0, -5.2); cac.scale.setScalar(0.8);
  const tea = at(teaCup(), 6.5, 0, -4.9);
  // bút chì nằm lăn lóc trên bàn
  [[-0.7, -4.6, 0.3, K.honey], [-1.05, -4.85, -0.2, K.blue]].forEach(([x, z, ry, c]) => {
    const p = new THREE.Group();
    const body = at(cyl(0.07, 0.07, 1.5, c, 6), 0, 0, 0);
    const tip = at(mesh(new THREE.ConeGeometry(0.07, 0.22, 6), 0xe3c49a), 0, 0.86, 0);
    const lead = at(mesh(new THREE.ConeGeometry(0.024, 0.08, 6), K.ink), 0, 0.99, 0);
    const ferrule = at(cyl(0.072, 0.072, 0.12, 0xb8b2a6, 12), 0, -0.79, 0);
    const rub = at(cyl(0.07, 0.07, 0.12, 0xd99a8c, 12), 0, -0.91, 0);
    p.add(body, tip, lead, ferrule, rub);
    p.rotation.set(0, ry, Math.PI / 2);
    p.position.set(x, 0.07, z);
    root.add(p);
  });
  const ball1 = at(paperBall(), -9.4, 0, 2.2);
  const ball2 = at(paperBall(), -10.1, 0, 3.0); ball2.scale.setScalar(0.8);
  const er = at(eraser(), 9.3, 0, -1.2); er.rotation.y = 0.5;
  const plant = at(houseplant(), 10.8, 0, -8.6);
  root.add(cup, books, n1, n2, n3, cac, tea, ball1, ball2, er, plant);

  // hơi trà bốc lên: các đốm khói mềm bay lên, nở ra, mờ dần
  const steamTex = softDot('rgba(255,255,255,.75)');
  const puffs = [];
  for (let i = 0; i < 12; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData.k = i / 12;
    root.add(s); puffs.push(s);
  }
  const top = tea.position.clone().add(tea.userData.top);
  frames.push((dt, t) => {
    puffs.forEach((s, i) => {
      const k = (s.userData.k + t * 0.18) % 1;
      s.position.set(top.x + Math.sin(k * 7 + i) * 0.12 * k + Math.sin(t + i) * 0.03, top.y + k * 2.2, top.z + Math.cos(k * 5 + i) * 0.08 * k);
      s.scale.setScalar(0.18 + k * 0.6);
      s.material.opacity = Math.sin(k * Math.PI) * 0.45;
    });
    plant.children.forEach((h) => {
      const sw = h.userData.sway; if (!sw) return;
      h.rotation.x = Math.sin(sw.a) * sw.tilt + Math.sin(t * 0.9 + sw.a) * 0.025;
    });
  });

  parts.push(lamp);
  return {
    root, frames,
    bg: 0xe8dac2,
    desk: { map: woodTex(), color: 0xffffff },
  };
}

/* ====================================================================== */
/*  PHƯƠNG ÁN 2 — Thành phố tin học thu nhỏ                               */
/* ====================================================================== */
function mapTex() {
  const t = canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = '#b9ae95'; g.fillRect(0, 0, W, H);
    // khối nhà in mờ
    for (let i = 0; i < 70; i++) {
      g.fillStyle = `rgba(${120 + Math.random() * 30},${108 + Math.random() * 24},${84 + Math.random() * 16},.2)`;
      g.fillRect(Math.random() * W, Math.random() * H, 30 + Math.random() * 70, 30 + Math.random() * 70);
    }
    // đường phố
    const road = (x, y, w, h) => { g.fillStyle = '#a39782'; g.fillRect(x, y, w, h); };
    [[0, 230, W, 54], [0, 740, W, 54], [300, 0, 54, H], [760, 0, 54, H]].forEach(([x, y, w, h]) => {
      road(x, y, w, h);
      g.strokeStyle = 'rgba(236,226,200,.7)'; g.lineWidth = 4; g.setLineDash([22, 18]);
      g.beginPath();
      if (w > h) { g.moveTo(0, y + h / 2); g.lineTo(W, y + h / 2); } else { g.moveTo(x + w / 2, 0); g.lineTo(x + w / 2, H); }
      g.stroke(); g.setLineDash([]);
    });
    // công viên nhỏ
    g.fillStyle = 'rgba(120,160,110,.35)';
    g.beginPath(); g.ellipse(560, 500, 90, 60, 0.4, 0, Math.PI * 2); g.fill();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(7, 7);
  return t;
}

function winTex(cols, rows, lit = 0.35) {
  return canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const cw = W / cols, ch = H / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      g.fillStyle = Math.random() < lit ? '#ffd27a' : '#3a3f52';
      g.fillRect(i * cw + cw * 0.2, j * ch + ch * 0.2, cw * 0.6, ch * 0.55);
    }
  });
}
function tower(w, h, d, color, cols = 3, rows = 8) {
  const m = box(w, h, d, color, 0.08);
  const em = winTex(cols, rows);
  const side = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.86, h * 0.86), new THREE.MeshStandardMaterial({
    color: 0x2b2f3d, emissive: 0xffffff, emissiveMap: em, emissiveIntensity: 0.25, roughness: 0.4,
  }));
  side.position.z = d / 2 + 0.005;
  side.material.userData.win = true;
  m.add(side);
  const back = side.clone(); back.material = side.material; back.rotation.y = Math.PI; back.position.z = -d / 2 - 0.005;
  const r = side.clone(); r.material = side.material; r.rotation.y = Math.PI / 2; r.position.set(w / 2 + 0.005, 0, 0); r.scale.x = d / w;
  const l = r.clone(); l.material = side.material; l.rotation.y = -Math.PI / 2; l.position.x = -w / 2 - 0.005;
  m.add(back, r, l);
  m.position.y = h / 2;
  m.userData.windows = side.material;
  return m;
}
function smallHouse(c, roof) {
  const g = new THREE.Group();
  g.add(at(box(0.7, 0.55, 0.6, c, 0.05), 0, 0.275, 0));
  const r = mesh(new THREE.ConeGeometry(0.58, 0.45, 4), roof);
  r.rotation.y = Math.PI / 4; r.position.y = 0.77; r.scale.set(1, 1, 0.85);
  g.add(r);
  g.add(at(box(0.16, 0.26, 0.02, K.ink, 0.02), 0, 0.13, 0.31));
  return g;
}
function streetLamp() {
  const g = new THREE.Group();
  g.add(at(cyl(0.035, 0.05, 1.0, K.ink, 8), 0, 0.5, 0));
  g.add(at(box(0.18, 0.06, 0.18, K.ink, 0.02), 0, 1.02, 0));
  const bulb = at(ball(0.08, 0xffe2a0, 12), 0, 0.94, 0);
  bulb.material.emissive = new THREE.Color(0xffc970); bulb.material.emissiveIntensity = 0.6;
  bulb.castShadow = false;
  g.add(bulb);
  return g;
}
function miniCar(c) {
  const g = new THREE.Group();
  g.add(at(box(0.62, 0.18, 0.32, c, 0.06), 0, 0.15, 0));
  g.add(at(box(0.34, 0.15, 0.28, c, 0.06), -0.04, 0.3, 0));
  const win = at(box(0.36, 0.1, 0.29, 0x9fc3d6, 0.04), -0.04, 0.31, 0);
  g.add(win);
  [-0.2, 0.2].forEach((x) => [-0.15, 0.15].forEach((z) => { const w = at(cyl(0.07, 0.07, 0.05, K.ink, 12), x, 0.07, z); w.rotation.x = Math.PI / 2; g.add(w); }));
  const hl = at(ball(0.035, 0xffe2a0, 8), 0.31, 0.16, 0.1); hl.material.emissive = new THREE.Color(0xffd27a);
  g.add(hl, at(ball(0.035, 0xffe2a0, 8), 0.31, 0.16, -0.1));
  return g;
}
function envelopeMini() {
  const g = new THREE.Group();
  g.add(box(0.36, 0.04, 0.26, K.parch, 0.015));
  const flap = mesh(new THREE.ConeGeometry(0.2, 0.02, 3), K.brick);
  flap.rotation.y = Math.PI; flap.position.set(0, 0.03, -0.02); flap.scale.set(0.9, 1, 0.6);
  g.add(flap);
  return g;
}

/** 9 khu theo 9 chủ đề (mã cố định, xem ORDER): trả về Group, có userData.tick(t) cho chuyển động riêng */
const DISTRICT = {
  1(t) { // Python: toà nhà khối mã + con rắn quấn quanh
    const g = new THREE.Group();
    [[1.3, 0.55, K.blue], [1.1, 0.55, K.honey], [0.9, 0.55, K.moss]].reduce((y, [w, h, c]) => {
      const b = at(box(w, h, w, c, 0.08), 0, y + h / 2, 0); g.add(b); return y + h;
    }, 0);
    const pts = [];
    for (let i = 0; i <= 60; i++) { const a = i * 0.21; pts.push(new THREE.Vector3(Math.cos(a) * 0.82, 0.12 + i * 0.026, Math.sin(a) * 0.82)); }
    const snake = new THREE.Group();
    snake.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.1, 10), 0x5f9b4f));
    const end = pts[pts.length - 1];
    const head = at(ball(0.16, 0x5f9b4f, 14), end.x, end.y + 0.06, end.z); head.scale.set(1, 0.8, 1.3);
    head.add(at(ball(0.035, 0xffffff, 8), 0.08, 0.06, 0.1), at(ball(0.035, 0xffffff, 8), -0.08, 0.06, 0.1));
    snake.add(head);
    g.add(snake);
    g.add(at(smallHouse(K.parch, K.blue), 1.4, 0, 0.7));
    g.userData.tick = (tt) => { snake.rotation.y = tt * 0.35; };
    return g;
  },
  2() { // Mạng: tháp phát sóng + sóng wifi lan ra + nhà
    const g = new THREE.Group();
    const mast = new THREE.Group();
    mast.add(at(cyl(0.05, 0.28, 3.0, K.slate, 4), 0, 1.5, 0));
    [0.6, 1.3, 2.0].forEach((y) => { const r = at(mesh(new THREE.TorusGeometry(0.28 - y * 0.075, 0.025, 6, 4), K.slate), 0, y, 0); r.rotation.x = Math.PI / 2; mast.add(r); });
    const tip = at(ball(0.11, K.brick), 0, 3.08, 0);
    tip.material.emissive = new THREE.Color(K.brick);
    mast.add(tip);
    g.add(mast);
    const waves = [0, 1, 2].map((i) => {
      const w = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.04, 6, 32, Math.PI * 0.7), new THREE.MeshBasicMaterial({ color: K.blue, transparent: true, depthWrite: false }));
      w.position.set(0, 2.9, 0); w.rotation.set(0, 0, Math.PI * 0.15);
      g.add(w); return w;
    });
    g.add(at(smallHouse(K.parch, K.brick), -1.3, 0, 0.6), at(smallHouse(K.beige, K.moss), 1.3, 0, 0.7), at(smallHouse(K.parch, K.honey), 1.0, 0, -0.8));
    g.userData.tick = (tt) => {
      waves.forEach((w, i) => { const k = (tt * 0.5 + i / 3) % 1; w.scale.setScalar(0.4 + k * 2.2); w.material.opacity = (1 - k) * 0.8; });
      tip.material.emissiveIntensity = (Math.sin(tt * 4) > 0) ? 1.2 : 0.1;
    };
    g.userData.top = new THREE.Vector3(0, 3.1, 0);
    return g;
  },
  3() { // AI: xưởng robot, đầu robot khổng lồ trên mái
    const g = new THREE.Group();
    g.add(at(box(2.0, 1.1, 1.5, K.beige, 0.1), 0, 0.55, 0));
    g.add(at(box(0.5, 0.6, 0.04, K.slate, 0.03), 0, 0.3, 0.76));
    const head = new THREE.Group();
    head.add(box(1.2, 0.85, 0.9, 0x8d97ad, 0.2));
    const eyes = [-0.27, 0.27].map((x) => {
      const e = at(ball(0.13, 0x9fe3d8, 14), x, 0.05, 0.43); e.scale.z = 0.4;
      e.material.emissive = new THREE.Color(0x58c4b5); e.material.emissiveIntensity = 0.8; head.add(e); return e;
    });
    head.add(at(box(0.5, 0.08, 0.03, K.ink, 0.03), 0, -0.22, 0.45));
    head.add(at(cyl(0.025, 0.025, 0.4, K.ink, 8), 0, 0.62, 0), at(ball(0.08, K.brick), 0, 0.85, 0));
    head.add(at(cyl(0.12, 0.12, 0.12, K.slate, 16), -0.65, 0, 0).rotateZ(Math.PI / 2), at(cyl(0.12, 0.12, 0.12, K.slate, 16), 0.65, 0, 0).rotateZ(Math.PI / 2));
    head.position.y = 1.55;
    g.add(head);
    g.userData.tick = (tt) => {
      head.rotation.y = Math.sin(tt * 0.7) * 0.5;
      const blink = (tt % 3.2) < 0.12 ? 0.1 : 1;
      eyes.forEach((e) => { e.scale.y = blink; });
    };
    return g;
  },
  4() { // HTML/CSS: lâu đài thẻ HTML, cờ "</>" bay
    const g = new THREE.Group();
    const wallTex = canvasTex(512, 160, (c, W, H) => {
      c.fillStyle = '#d9c4a0'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#c8553d'; c.font = "700 92px 'JetBrains Mono', monospace"; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('<html>', W / 2, H / 2 + 4);
    });
    const wall = box(2.0, 0.8, 0.5, K.beige, 0.05);
    wall.position.y = 0.4;
    const face = at(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.56), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.8 })), 0, 0, 0.255);
    wall.add(face);
    g.add(wall);
    [-1.05, 1.05].forEach((x, i) => {
      g.add(at(cyl(0.38, 0.4, 1.5, i ? K.blue : K.plum, 20), x, 0.75, 0));
      const roof = at(mesh(new THREE.ConeGeometry(0.48, 0.7, 20), K.brick), x, 1.85, 0);
      g.add(roof);
    });
    const flagTex = canvasTex(256, 160, (c, W, H) => {
      c.fillStyle = '#d9a441'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#2d3142'; c.font = "700 84px 'JetBrains Mono', monospace"; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('</>', W / 2, H / 2 + 4);
    });
    const pole = at(cyl(0.025, 0.025, 1.0, K.ink, 8), 1.05, 2.6, 0);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.44, 8, 1), new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 }));
    flag.geometry.translate(0.35, 0, 0);
    flag.position.set(1.07, 2.85, 0);
    flag.castShadow = true;
    g.add(pole, flag);
    const base = flag.geometry.attributes.position.array.slice();
    g.userData.tick = (tt) => {
      const p = flag.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 6 - tt * 4) * 0.06 * x / 0.7); }
      p.needsUpdate = true;
    };
    return g;
  },
  5() { // CSDL: kho dữ liệu hình trụ + băng chuyền thùng hàng
    const g = new THREE.Group();
    [[-0.8, 3], [0.1, 4], [0.95, 2]].forEach(([x, n]) => {
      for (let i = 0; i < n; i++) {
        g.add(at(cyl(0.38, 0.38, 0.32, i % 2 ? K.blue : 0x5d87b5, 28), x, 0.17 + i * 0.36, -0.4));
        g.add(at(cyl(0.385, 0.385, 0.03, K.parch, 28), x, 0.34 + i * 0.36, -0.4));
      }
    });
    const belt = at(box(2.6, 0.12, 0.42, K.ink, 0.04), 0, 0.12, 0.75);
    g.add(belt);
    const crates = [0, 1, 2, 3].map((i) => { const c = at(box(0.26, 0.22, 0.26, [K.honey, K.brick, K.moss, K.plum][i], 0.03), 0, 0.3, 0.75); g.add(c); return c; });
    g.userData.tick = (tt) => crates.forEach((c, i) => { const k = (tt * 0.22 + i / 4) % 1; c.position.x = -1.2 + k * 2.4; c.visible = k > 0.03 && k < 0.97; });
    return g;
  },
  6() { // Học máy: nhà kính có cây lớn dần + bánh răng quay trên mái
    const g = new THREE.Group();
    const glass = new THREE.Mesh(new RoundedBoxGeometry(2.0, 1.0, 1.4, 2, 0.06), new THREE.MeshStandardMaterial({ color: 0xcfe3ee, transparent: true, opacity: 0.3, roughness: 0.1, depthWrite: false }));
    glass.position.y = 0.5;
    const frame = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.0, 1.0, 1.4)), new THREE.LineBasicMaterial({ color: 0x6b7a72 }));
    frame.position.y = 0.5;
    g.add(at(box(2.0, 0.08, 1.4, K.stone, 0.02), 0, 0.04, 0), glass, frame);
    const plants = [];
    for (let i = 0; i < 6; i++) {
      const p = new THREE.Group();
      p.add(at(cyl(0.02, 0.02, 0.4, 0x4f8a5c, 6), 0, 0.2, 0), at(ball(0.13, i % 2 ? K.moss : 0x7bb26a, 10), 0, 0.42, 0));
      p.position.set(-0.7 + (i % 3) * 0.7, 0.08, i < 3 ? -0.3 : 0.3);
      p.userData.ph = i * 0.9;
      g.add(p); plants.push(p);
    }
    const gear = new THREE.Group();
    gear.add(cyl(0.38, 0.38, 0.12, K.honey, 24));
    for (let i = 0; i < 10; i++) { const tth = at(box(0.14, 0.12, 0.14, K.honey, 0.02), Math.cos(i / 10 * Math.PI * 2) * 0.44, 0, Math.sin(i / 10 * Math.PI * 2) * 0.44); tth.rotation.y = -i / 10 * Math.PI * 2; gear.add(tth); }
    gear.add(at(cyl(0.1, 0.1, 0.14, K.ink, 12), 0, 0, 0));
    gear.rotation.x = Math.PI / 2;
    gear.position.set(0.4, 1.5, 0);
    const stand = at(cyl(0.04, 0.04, 0.5, K.ink, 8), 0.4, 1.15, 0);
    g.add(stand, gear);
    g.userData.tick = (tt) => {
      gear.rotation.y = tt * 0.8;
      plants.forEach((p) => p.scale.setScalar(0.55 + 0.45 * (0.5 + 0.5 * Math.sin(tt * 0.6 + p.userData.ph))));
    };
    return g;
  },
  7() { // Nhân văn số: công viên, người trò chuyện, trái tim bay lên
    const g = new THREE.Group();
    const lawn = at(cyl(1.5, 1.5, 0.06, 0x8fb57f, 40), 0, 0.03, 0);
    g.add(lawn, at(tree(1.2), -1.0, 0, -0.6), at(tree(1.0), 1.1, 0, -0.7));
    const bench = new THREE.Group();
    bench.add(at(box(0.9, 0.06, 0.3, K.wood, 0.02), 0, 0.26, 0), at(box(0.9, 0.25, 0.05, K.wood, 0.02), 0, 0.42, -0.13));
    bench.add(at(box(0.05, 0.26, 0.28, K.ink, 0.01), -0.4, 0.13, 0), at(box(0.05, 0.26, 0.28, K.ink, 0.01), 0.4, 0.13, 0));
    bench.position.set(0, 0.06, -0.2);
    const p1 = at(person(K.brick), -0.45, 0.06, 0.35), p2 = at(person(K.blue), 0.45, 0.06, 0.35), p3 = at(person(K.honey), 0.0, 0.06, 0.7);
    p1.rotation.y = 0.6; p2.rotation.y = -0.6;
    g.add(bench, p1, p2, p3);
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, -0.12); heartShape.bezierCurveTo(-0.22, 0.02, -0.12, 0.2, 0, 0.08); heartShape.bezierCurveTo(0.12, 0.2, 0.22, 0.02, 0, -0.12);
    const hearts = [0, 1].map((i) => {
      const h = mesh(new THREE.ExtrudeGeometry(heartShape, { depth: 0.05, bevelEnabled: false }), K.brick, { shadow: false });
      h.material.transparent = true; g.add(h); return h;
    });
    g.userData.tick = (tt) => {
      hearts.forEach((h, i) => {
        const k = (tt * 0.3 + i * 0.5) % 1;
        h.position.set(i ? 0.45 : -0.45, 0.8 + k * 1.2, 0.35);
        h.scale.setScalar(0.8 + k * 0.6); h.material.opacity = Math.sin(k * Math.PI);
      });
      p3.position.y = 0.06 + Math.abs(Math.sin(tt * 3)) * 0.08;
    };
    return g;
  },
  8() { // Nghề CNTT: cao ốc văn phòng sáng đèn + thang máy chạy
    const g = new THREE.Group();
    const t1 = tower(1.2, 3.4, 1.2, K.slate, 3, 9);
    const t2 = at(tower(0.9, 2.0, 0.9, K.blue, 2, 5), 1.1, 1.0, 0.3);
    g.add(t1, t2);
    const lift = at(box(0.14, 0.2, 0.06, 0xffd27a, 0.02), -0.62, 0.3, 0.3);
    lift.material.emissive = new THREE.Color(0xffc060); lift.material.emissiveIntensity = 0.8;
    g.add(lift, at(box(0.05, 3.3, 0.05, K.ink, 0.01), -0.62, 1.65, 0.25));
    g.add(at(cyl(0.02, 0.02, 0.6, K.ink, 6), 0, 3.7, 0), at(ball(0.06, K.brick, 8), 0, 4.0, 0));
    g.add(at(tree(0.8), -1.2, 0, 0.6));
    g.userData.windows = [t1.userData.windows, t2.userData.windows];
    g.userData.tick = (tt) => { lift.position.y = 0.3 + (0.5 - 0.5 * Math.cos(tt * 0.6)) * 2.8; };
    return g;
  },
  9() { // Google Sites: bảng quảng cáo là một trang web + quả địa cầu quay
    const g = new THREE.Group();
    const webTex = canvasTex(512, 320, (c, W, H) => {
      c.fillStyle = '#f2e6cc'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#4f7cac'; c.fillRect(0, 0, W, 80);
      c.fillStyle = '#f2e6cc'; c.font = "700 40px 'Be Vietnam Pro', sans-serif"; c.fillText('Trang của em', 24, 54);
      c.fillStyle = '#d9a441'; rr(c, 24, 104, 210, 150, 10); c.fill();
      c.fillStyle = '#5b9a68'; rr(c, 256, 104, 232, 64, 10); c.fill();
      c.fillStyle = '#c8553d'; rr(c, 256, 186, 232, 68, 10); c.fill();
      c.fillStyle = 'rgba(45,49,66,.5)'; for (let i = 0; i < 3; i++) c.fillRect(24, 272 + i * 14, 300 - i * 70, 6);
    });
    const board = new THREE.Group();
    board.add(box(2.0, 1.3, 0.1, K.ink, 0.04));
    board.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.16), new THREE.MeshStandardMaterial({ map: webTex, roughness: 0.7, emissive: 0xffffff, emissiveMap: webTex, emissiveIntensity: 0.12 })), 0, 0, 0.056));
    board.position.set(-0.3, 1.45, 0);
    g.add(board, at(cyl(0.05, 0.05, 0.85, K.ink, 8), -1.0, 0.42, 0), at(cyl(0.05, 0.05, 0.85, K.ink, 8), 0.4, 0.42, 0));
    const globe = new THREE.Group();
    const sea = ball(0.42, K.blue, 24);
    globe.add(sea);
    for (let i = 0; i < 7; i++) {
      const land = ball(0.16 + Math.random() * 0.08, K.moss, 10);
      const a = Math.random() * Math.PI * 2, b = (Math.random() - 0.5) * 2;
      land.position.set(Math.cos(a) * Math.cos(b) * 0.33, Math.sin(b) * 0.33, Math.sin(a) * Math.cos(b) * 0.33);
      land.scale.set(1, 0.6, 1); land.lookAt(0, 0, 0);
      globe.add(land);
    }
    globe.position.set(1.25, 0.55, 0.6);
    g.add(globe, at(cyl(0.2, 0.26, 0.12, K.ink, 16), 1.25, 0.06, 0.6), at(cyl(0.025, 0.025, 0.12, K.ink, 6), 1.25, 0.14, 0.6));
    g.userData.tick = (tt) => { globe.rotation.y = tt * 0.5; };
    return g;
  },
};
// Các khu trong DISTRICT đánh mã theo chủ đề cũ; ORDER[i] = mã khu của chương số i + 1 (thứ tự sách hiện tại)
const ORDER = [3, 2, 4, 7, 8, 1, 5, 6, 9];
const CH_NAME = ['', 'AI', 'Mạng', 'HTML/CSS', 'Nhân văn số', 'Nghề CNTT', 'Python', 'CSDL', 'Học máy', 'Google Sites'];

function train() {
  const g = new THREE.Group();
  const loco = new THREE.Group();
  loco.add(at(box(0.9, 0.18, 0.46, K.ink, 0.04), 0, 0.17, 0));
  const boiler = at(cyl(0.2, 0.2, 0.6, K.brick, 18), 0.15, 0.42, 0); boiler.rotation.z = Math.PI / 2;
  loco.add(boiler, at(box(0.36, 0.5, 0.46, K.brick, 0.06), -0.25, 0.5, 0), at(box(0.44, 0.06, 0.52, K.ink, 0.02), -0.25, 0.77, 0));
  loco.add(at(cyl(0.07, 0.09, 0.24, K.ink, 10), 0.32, 0.72, 0));
  const lightL = at(ball(0.06, 0xffe2a0, 10), 0.47, 0.42, 0); lightL.material.emissive = new THREE.Color(0xffd27a);
  loco.add(lightL);
  [-0.28, 0.28].forEach((x) => [-0.24, 0.24].forEach((z) => { const w = at(cyl(0.11, 0.11, 0.06, K.slate, 14), x, 0.11, z); w.rotation.x = Math.PI / 2; loco.add(w); }));
  const car = (c, cargo) => {
    const k = new THREE.Group();
    k.add(at(box(0.75, 0.32, 0.46, c, 0.05), 0, 0.28, 0));
    [-0.24, 0.24].forEach((x) => [-0.24, 0.24].forEach((z) => { const w = at(cyl(0.1, 0.1, 0.06, K.slate, 14), x, 0.1, z); w.rotation.x = Math.PI / 2; k.add(w); }));
    if (cargo) { cargo.position.y = 0.5; k.add(cargo); }
    return k;
  };
  const c1 = car(K.blue, envelopeMini());
  const cube = box(0.26, 0.26, 0.26, K.honey, 0.04);
  const c2 = car(K.moss, cube);
  g.userData.cars = [loco, c1, c2];
  g.add(loco, c1, c2);
  g.userData.chimney = new THREE.Vector3(0.32, 0.9, 0);
  return g;
}


function buildCity() {
  const root = new THREE.Group();
  const frames = [];

  // đường ray vòng quanh sách, nằm trên tấm lót
  const rail = loopRail();
  root.add(rail.group);

  const tr = train();
  root.add(tr);
  const smokeTex = softDot('rgba(250,246,236,.95)');
  const smoke = [];
  for (let i = 0; i < 10; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 }));
    s.userData = { k: i / 10, base: new THREE.Vector3() };
    root.add(s); smoke.push(s);
  }
  let lastPuff = 0, puffIdx = 0;
  frames.push((dt, t) => {
    runCars(tr.userData.cars, rail, t);
    // khói ống khói: nhả từng cụm
    if (t - lastPuff > 0.35) {
      lastPuff = t;
      const s = smoke[puffIdx++ % smoke.length];
      s.userData.base.copy(tr.userData.cars[0].localToWorld(tr.userData.chimney.clone()));
      s.userData.born = t;
    }
    smoke.forEach((s) => {
      if (s.userData.born === undefined) return;
      const k = (t - s.userData.born) / 2.2;
      if (k > 1) { s.material.opacity = 0; return; }
      s.position.copy(s.userData.base).add(new THREE.Vector3(0, k * 1.2, 0));
      s.scale.setScalar(0.25 + k * 0.6);
      s.material.opacity = (1 - k) * 0.7;
    });
  });

  // 9 khu theo chương: 5 khu ở hàng sau (luôn thấy ở mép trên), 2 khu mỗi bên
  const spots = [
    [-10.4, 3.4, 1.2], [-10.4, -1.4, 1.35], [-10.2, -7.0, 0.5], [-5.0, -7.0, 0.12], [0, -7.0, 0],
    [5.0, -7.0, -0.12], [10.2, -7.0, -0.5], [10.4, -1.4, -1.35], [10.4, 3.4, -1.2],
  ];
  const districts = [];
  spots.forEach(([x, z, ry], i) => {
    const no = i + 1;
    const d = new THREE.Group();
    const plate = box(4.4, 0.1, 3.2, [0xc9b994, 0xc2b597][i % 2], 0.04);
    plate.position.y = 0.05;
    d.add(plate);
    const content = DISTRICT[ORDER[i]]();
    content.position.y = 0.1;
    d.add(content);
    // biển tên: bảng gỗ đứng gần thẳng, nền sẫm chữ kem, chữ to → đọc được từ xa
    const sg = new THREE.Group();
    sg.add(box(2.25, 0.62, 0.07, K.wood, 0.03));
    const face = sign(`${no} · ${CH_NAME[no]}`, { w: 2.1, h: 0.5, bg: '#2f3448', fg: '#f4e9cf', fs: 150 });
    face.position.z = 0.04;
    sg.add(face);
    sg.position.set(0, 0.62, 1.42);
    sg.rotation.x = -0.32;
    d.add(sg, at(box(0.06, 0.55, 0.06, K.wood, 0.015), -0.85, 0.32, 1.4), at(box(0.06, 0.55, 0.06, K.wood, 0.015), 0.85, 0.32, 1.4));
    d.position.set(x, 0, z);
    d.rotation.y = ry;
    d.userData = { no, content, plate };
    root.add(d);
    districts.push(d);
    if (content.userData.tick) frames.push((dt, t) => content.userData.tick(t));
  });

  // trang trí mỗi khu: cột đèn hai góc trước, bụi cây góc sau
  districts.forEach((d, i) => {
    [-1.95, 1.95].forEach((x) => d.add(at(streetLamp(), x, 0.1, 1.25)));
    d.add(at(bush(0.9 + (i % 3) * 0.15), -1.85, 0.1, -1.25), at(bush(0.8), 1.9, 0.1, -1.2));
  });

  // con đường phía sau hàng khu, có xe nhỏ chạy hai chiều
  const roadZ = -9.6;
  const roadTex = canvasTex(1024, 64, (c, W, H) => {
    c.fillStyle = '#8f8676'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#d9cfb6'; c.fillRect(0, 0, W, 5); c.fillRect(0, H - 5, W, 5);
    c.fillStyle = '#efe4c8'; for (let x = 0; x < W; x += 64) c.fillRect(x, H / 2 - 3, 34, 6);
  });
  roadTex.wrapS = THREE.RepeatWrapping; roadTex.repeat.set(4, 1);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(34, 1.8), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.015, roadZ); road.receiveShadow = true;
  root.add(road);
  const cars = [[K.brick, 1, 0], [K.honey, 1, 0.45], [K.blue, -1, 0.2], [K.moss, -1, 0.7], [K.plum, 1, 0.8]].map(([c, dir, ph]) => {
    const car = miniCar(c); car.userData = { dir, ph }; car.rotation.y = dir > 0 ? 0 : Math.PI; root.add(car); return car;
  });
  frames.push((dt, t) => cars.forEach((c) => {
    const k = (t * 0.045 + c.userData.ph) % 1;
    c.position.set(c.userData.dir > 0 ? -17 + k * 34 : 17 - k * 34, 0.02, roadZ + (c.userData.dir > 0 ? 0.42 : -0.42));
  }));

  // thư (gói tin) bay từ tháp phát sóng (khu 2) tới các khu khác theo đường vòng cung
  const tower2 = districts[1];
  const env = [0, 1, 2].map(() => { const e = envelopeMini(); e.scale.setScalar(1.3); root.add(e); return e; });
  frames.push((dt, t) => {
    const from = tower2.localToWorld(tower2.userData.content.userData.top.clone().add(new THREE.Vector3(0, 0.1, 0)));
    env.forEach((e, i) => {
      const cyc = t * 0.16 + i / 3, k = cyc % 1, target = districts[[3, 5, 0, 4, 6, 2][Math.floor(cyc) % 6]]; // chỉ hàng sau + khu 1 cùng phía
      const to = target.position.clone().setY(2.2);
      // đường cong Bézier vòng ra PHÍA SAU sách (điểm điều khiển ở z = −13) để thư không bay ngang qua trang
      const ctl = new THREE.Vector3((from.x + to.x) / 2, 5.5, -13);
      const p = new THREE.Vector3()
        .addScaledVector(from, (1 - k) * (1 - k)).addScaledVector(ctl, 2 * k * (1 - k)).addScaledVector(to, k * k);
      e.position.copy(p);
      const dir = ctl.clone().sub(from).multiplyScalar(1 - k).add(to.clone().sub(ctl).multiplyScalar(k));
      e.rotation.y = Math.atan2(dir.x, dir.z);
      e.visible = k > 0.02 && k < 0.98;
    });
  });

  // mây giấy trôi chậm phía xa (không đổ bóng lên sách)
  const clouds = [[-9, 7.2, -13, 1.4], [-2, 8, -15, 1.8], [6, 7, -12.5, 1.2], [13, 8.5, -14, 1.6]].map(([x, y, z, s]) => {
    const c = cloud(); c.position.set(x, y, z); c.scale.multiplyScalar(s); c.userData.x0 = x; root.add(c); return c;
  });
  frames.push((dt, t) => clouds.forEach((c, i) => { c.position.x = ((c.userData.x0 + t * 0.25 * (0.6 + i * 0.15) + 22) % 44) - 22; }));

  // cây xanh lác đác giữa các khu
  [[-7.6, -5.6], [-2.5, -5.5], [2.5, -5.5], [7.6, -5.6], [-8.4, 1.0], [8.4, 1.0], [-8.6, 6.2], [8.6, 6.2], [-13.5, -4.5], [13.5, -4.5]].forEach(([x, z], i) => {
    const tr2 = tree(1.1 + (i % 3) * 0.25); tr2.position.set(x, 0, z); root.add(tr2);
  });

  // cột đánh dấu khu của chương đang đọc
  const marker = chapterPin();
  root.add(marker.group);
  let cur = 0;
  frames.push((dt, t) => { if (cur) marker.tick(t, districts[cur - 1]); });

  const setChapter = (no) => {
    cur = no >= 1 && no <= 9 ? no : 0;
    marker.group.visible = !!cur;
    districts.forEach((d) => {
      const on = d.userData.no === cur;
      d.userData.plate.material.emissive.setHex(on ? 0x4a3410 : 0x000000);
      d.traverse((o) => { if (o.material?.userData.win) o.material.emissiveIntensity = on ? 1.1 : 0.25; });
    });
  };

  // dịu màu cả thành phố: ánh sáng + môi trường làm khối sáng gắt → hạ độ sáng màu và độ phản chiếu môi trường
  // (bỏ qua vật liệu có ảnh: biển tên, bảng web… để chữ vẫn rõ)
  const seen = new Set();
  root.traverse((o) => {
    const m = o.material;
    if (!m || seen.has(m) || m.map || !m.color || !m.isMeshStandardMaterial) return;
    seen.add(m);
    m.color.multiplyScalar(0.84);
    m.envMapIntensity = 0.3;
    m.roughness = Math.max(m.roughness, 0.7);
  });

  return { root, frames, setChapter, bg: 0xcfd1c4, desk: { map: mapTex(), color: 0xffffff } };
}

/* ====================================================================== */
/*  TRỐNG — chỉ mặt bàn gỗ, không đồ vật (nhẹ máy)                        */
/* ====================================================================== */
function buildPlain() {
  // chỉ có mặt bàn gỗ như phương án Bàn học, không đồ vật, không thảm → nhẹ máy nhất
  return { root: new THREE.Group(), frames: [], bg: 0xe8dac2, desk: { map: woodTex(), color: 0xffffff } };
}

/* ====================================================================== */
export const SCENERY = [
  { id: 'desk', name: 'Bàn học' },
  { id: 'city', name: 'Thành phố' },
  { id: 'none', name: 'Trống' },
];

/** Gắn phong cảnh vào stage: stage.scene, stage.desk (mặt bàn), stage.frames (vòng cập nhật). */
export function makeScenery(stage) {
  const base = { bg: stage.scene.background.getHex(), deskColor: stage.desk.material.color.getHex() };
  let cur = null, chapter = 0, kind = null;
  const loop = (dt, t) => cur?.frames.forEach((f) => f(dt, t));
  stage.frames.add(loop);
  return {
    get kind() { return kind; },
    get root() { return cur?.root || null; },
    /** màu nền của phong cảnh đang dùng (stage trả lại khi rời nền lưới điện thoại) */
    get bg() { return cur?.bg ?? base.bg; },
    set(k) {
      if (k === kind) return;
      kind = k;
      if (cur) { stage.scene.remove(cur.root); disposeDeep(cur.root); stage.desk.material.map?.dispose(); cur = null; }
      const build = k === 'desk' ? buildDesk : k === 'city' ? (CITY[stage.book?.id] || buildCity) : buildPlain;
      cur = build(stage);
      stage.scene.add(cur.root);
      // điện thoại đang dùng nền lưới trắng: dựng sẵn nhưng ẩn, không đổi màu nền
      cur.root.visible = !stage.grid;
      cur.setChapter?.(chapter);
      const col = cur.bg ?? base.bg;
      if (!stage.grid) {
        stage.scene.background.setHex(col);
        stage.scene.fog.color.setHex(col);
      }
      stage.desk.material.map = cur.desk?.map || null;
      stage.desk.material.color.setHex(cur.desk ? cur.desk.color : base.deskColor);
      stage.desk.material.needsUpdate = true;
    },
    setChapter(no) { chapter = no || 0; cur?.setChapter?.(chapter); },
  };
}
