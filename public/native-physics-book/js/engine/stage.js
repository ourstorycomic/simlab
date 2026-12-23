// Sân khấu 3D: bàn, cuốn sách mở/đóng được, trang chữ (CSS3D) bên trái,
// mô hình bật lên bên phải, hiệu ứng lật trang có độ cong.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ease, lerp } from './tween.js';
import { sketch, toon, label, disposeDeep, INK } from './sketch.js';
import { sound } from './sound.js';
import { makeScenery } from './scenery.js';
import { FIGS } from './fig-dom.js';

export const PW = 5.8;          // bề rộng một trang
export const PD = 7.6;          // chiều sâu trang
const COVER_H = 0.12;
const BLOCK_H = 0.3;
const MAT_H = 0;               // đã bỏ tấm lót dưới sách: sách đặt thẳng trên mặt bàn
const LEAF_PX = 620;            // bề rộng phần chữ (px) trên trang trái
const LEAF_W = PW - 0.75;
const LEAF_D = PD - 1.2;        // chừa chỗ cho dòng tiêu đề in trên đầu trang và số trang
const LEAF_SCALE = LEAF_W / LEAF_PX;
const FLIP_MS = 1000;
const GRID_BG = 0xf8f8f6;       // nền lưới trắng của điện thoại (màu nền cảnh = màu giấy lưới để lưới tan vào sương)
const GRID_BG_CSS = '#f8f8f6';

const curveY = (d) => 0.035 * Math.sin(Math.min(Math.max(d / PW, 0), 1) * Math.PI * 0.9);

/* ---------- Giấy ---------- */
function makeNoise(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    if (Math.random() < 0.12) {
      img.data[i] = 120; img.data[i + 1] = 95; img.data[i + 2] = 60;
      img.data[i + 3] = 6 + Math.random() * 14;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function drawPaper(c, noise, side, { head = '', caption = '', hint = '', pageNo = '' } = {}) {
  const g = c.getContext('2d');
  const W = c.width, H = c.height, left = side === 'left';
  g.fillStyle = '#f8f1e2';
  g.fillRect(0, 0, W, H);
  g.drawImage(noise, 0, 0);
  const gr = g.createLinearGradient(left ? W : 0, 0, left ? W - 170 : 170, 0);
  gr.addColorStop(0, 'rgba(90,68,38,0.30)');
  gr.addColorStop(1, 'rgba(90,68,38,0)');
  g.fillStyle = gr;
  g.fillRect(left ? W - 170 : 0, 0, 170, H);
  const er = g.createLinearGradient(left ? 0 : W, 0, left ? 60 : W - 60, 0);
  er.addColorStop(0, 'rgba(150,120,70,0.12)');
  er.addColorStop(1, 'rgba(150,120,70,0)');
  g.fillStyle = er;
  g.fillRect(left ? 0 : W - 60, 0, 60, H);

  const mx = 78;
  g.fillStyle = '#8a7c63';
  g.font = 'italic 26px "Noto Serif", serif';
  g.textAlign = left ? 'left' : 'right';
  g.fillText(head, left ? mx : W - mx, 62);
  g.strokeStyle = 'rgba(138,124,99,0.4)';
  g.lineWidth = 2;
  g.beginPath(); g.moveTo(mx, 80); g.lineTo(W - mx, 80); g.stroke();
  g.font = '26px "Noto Serif", serif';
  g.fillText(pageNo, left ? mx : W - mx, H - 46);

  if (caption) {
    // chừa chỗ cho số trang ở góc ngoài (trang phải: góc phải) để chú thích không đè lên số trang
    const reserve = pageNo ? g.measureText(pageNo).width + 44 : 0;
    const maxW = W - mx * 2 - reserve;
    const font = (style, size) => { g.font = `${style} ${size}px "Noto Serif", serif`; };
    // thu chữ tới cỡ tối thiểu; vẫn dài thì xuống dòng (tối đa 2 dòng) thay vì thu chữ tí hon
    const layout = (text, style, size, min) => {
      font(style, size);
      while (size > min && g.measureText(text).width > maxW) font(style, --size);
      if (g.measureText(text).width <= maxW) return { size, lines: [text] };
      const words = text.split(' ');
      let a = '';
      for (const w of words) {
        const t = a ? `${a} ${w}` : w;
        if (g.measureText(t).width > maxW && a) break;
        a = t;
      }
      return { size, lines: [a, text.slice(a.length).trim()] };
    };
    const cap = layout(caption, '600', 27, 22);
    const hin = hint ? layout(hint, 'italic', 24, 20) : { size: 0, lines: [] };
    g.textAlign = 'left';
    // xếp từ dưới lên: dòng gợi ý cuối cùng ngang số trang
    let y = H - 50;
    const rows = [];
    for (let i = hin.lines.length - 1; i >= 0; i--) { rows.push({ t: hin.lines[i], s: hin.size, st: 'italic', c: '#7b6f58', y }); y -= hin.size + 8; }
    if (hin.lines.length) y -= 4;
    for (let i = cap.lines.length - 1; i >= 0; i--) { rows.push({ t: cap.lines[i], s: cap.size, st: '600', c: '#3a342a', y }); y -= cap.size + 8; }
    for (const r of rows) { font(r.st, r.s); g.fillStyle = r.c; g.fillText(r.t, mx, r.y); }
  }
}

function paperTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

class PaperSheet {
  constructor(side, noise) {
    this.side = side;
    this.noise = noise;
    this.c = document.createElement('canvas');
    this.c.width = noise.width; this.c.height = noise.height;
    this.tex = paperTexture(this.c);
    this.draw({});
  }
  draw(info) { drawPaper(this.c, this.noise, this.side, info); this.tex.needsUpdate = true; }
  snapshot(info) {
    const c = document.createElement('canvas');
    c.width = this.c.width; c.height = this.c.height;
    drawPaper(c, this.noise, this.side, info);
    return paperTexture(c);
  }
}

function pagePlane(sheet, side) {
  const geo = new THREE.PlaneGeometry(PW, PD, 48, 1);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setY(i, curveY(side === 'left' ? PW / 2 - x : x + PW / 2));
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: sheet.tex }));
  m.receiveShadow = true;
  return m;
}

/** Mép giấy của khối trang: từng tờ một, đậm nhạt khác nhau, hơi ngả vàng và sẫm dần về hai mặt bìa. */
function pageEdgeTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 512;
  const g = c.getContext('2d');
  for (let y = 0; y < 512; y++) {
    const s = 230 + Math.random() * 16;
    g.fillStyle = `rgb(${s + 6},${s - 2},${s - 22})`;
    g.fillRect(0, y, 256, 1);
  }
  // các tập giấy (khoảng 28 tập) ngăn bằng vệt mảnh sẫm hơn → nhìn ra độ dày nhiều tờ
  for (let y = 9; y < 512; y += 16 + Math.random() * 6) {
    g.fillStyle = `rgba(130,104,66,${0.35 + Math.random() * 0.25})`;
    g.fillRect(0, Math.round(y), 256, 2);
    g.fillStyle = 'rgba(255,251,240,.5)';
    g.fillRect(0, Math.round(y) + 2, 256, 1);
  }
  // vài tờ thò ra / thụt vào: vệt sáng tối ngắn theo chiều ngang
  for (let i = 0; i < 90; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(120,96,60,.14)' : 'rgba(255,250,236,.35)';
    g.fillRect(Math.random() * 256, Math.random() * 512, 20 + Math.random() * 120, 1);
  }
  // sẫm ở hai rìa (sát bìa) như giấy bị ép
  const v = g.createLinearGradient(0, 0, 0, 512);
  v.addColorStop(0, 'rgba(110,86,50,.28)'); v.addColorStop(0.08, 'rgba(110,86,50,0)');
  v.addColorStop(0.92, 'rgba(110,86,50,0)'); v.addColorStop(1, 'rgba(110,86,50,.28)');
  g.fillStyle = v; g.fillRect(0, 0, 256, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.shared = true;
  return t;
}

/** Vải bọc bìa: sợi dệt ngang dọc mảnh + vết sờn nhẹ. Trả cả bản đồ màu và bản đồ gồ ghề. */
function clothTextures(hex) {
  const N = 512;
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const col = mk(), bump = mk();
  const g = col.getContext('2d'), b = bump.getContext('2d');
  g.fillStyle = hex; g.fillRect(0, 0, N, N);
  b.fillStyle = '#808080'; b.fillRect(0, 0, N, N);
  for (let i = 0; i < N; i += 2) {
    const a = Math.random() * 0.06;
    g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(0, i, N, 1);
    g.fillStyle = `rgba(0,0,0,${Math.random() * 0.08})`; g.fillRect(i, 0, 1, N);
    b.fillStyle = `rgba(255,255,255,${0.15 + Math.random() * 0.15})`; b.fillRect(0, i, N, 1);
    b.fillStyle = `rgba(0,0,0,${0.15 + Math.random() * 0.15})`; b.fillRect(i, 0, 1, N);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.035})`;
    g.beginPath(); g.ellipse(Math.random() * N, Math.random() * N, 20 + Math.random() * 60, 8 + Math.random() * 30, Math.random() * 3, 0, Math.PI * 2); g.fill();
  }
  const tex = (c, srgb) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 4);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  return { map: tex(col, true), bump: tex(bump, false) };
}

/** Bìa mặc định (môn Tin học) — mỗi môn truyền cấu hình riêng qua `new Stage({ book })` (xem js/mon/<môn>/mon.js). */
export const DEFAULT_BOOK = {
  cloth: '#1f3d5c', spine: '#18324c', groove: 0x132a40, gold: '#d9b46a',
  title: 'Tin học', badge: '3D', tagline: 'Ôn thi Tốt nghiệp THPT', head: 'Sách 3D · Tin học',
};

/** mode 'art' = hình bìa màu; 'foil' = mặt nạ trắng/đen cho phần nhũ vàng (ánh kim + dập nổi). */
function coverTexture(mode = 'art', book = DEFAULT_BOOK) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = Math.round(1024 * (PD + 0.4) / (PW + 0.25));
  const g = c.getContext('2d');
  const W = c.width, H = c.height;
  const foil = mode === 'foil';
  const gold = foil ? '#ffffff' : book.gold;
  g.translate(W, 0);
  g.scale(-1, 1); // mặt bìa bị lật gương khi nửa trái gập lại
  // Bìa giống hệt hình bìa trên kệ sách (js/shelf/cover-image.js dựng sẵn canvas): in phẳng, không nhũ kim loại
  if (book.coverImage) {
    if (foil) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    else {
      // mặt bìa nằm ở mặt dưới tấm bìa nửa trái (lật khi gập) → ảnh in xoay 180° (đã đo trên trình duyệt)
      g.setTransform(-1, 0, 0, -1, W, H);
      g.drawImage(book.coverImage, 0, 0, W, H);
      for (let i = 0; i < H; i += 3) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`; g.fillRect(0, i, W, 1); }   // sợi vải rất nhẹ
    }
    const t = new THREE.CanvasTexture(c);
    if (!foil) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  if (foil) { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
  else {
    g.fillStyle = book.cloth; g.fillRect(0, 0, W, H);
    // sợi vải + sờn nhẹ ở mép bìa
    for (let i = 0; i < H; i += 2) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; g.fillRect(0, i, W, 1); }
    for (let i = 0; i < W; i += 2) { g.fillStyle = `rgba(0,0,0,${Math.random() * 0.07})`; g.fillRect(i, 0, 1, H); }
    const ed = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.72);
    ed.addColorStop(0, 'rgba(255,255,255,0)'); ed.addColorStop(1, 'rgba(160,190,215,.16)');
    g.fillStyle = ed; g.fillRect(0, 0, W, H);
  }
  g.strokeStyle = gold; g.lineWidth = 6;
  g.strokeRect(46, 46, W - 92, H - 92);
  g.lineWidth = 2; g.strokeRect(62, 62, W - 124, H - 124);
  // hoa văn góc khung
  [[62, 62, 1, 1], [W - 62, 62, -1, 1], [62, H - 62, 1, -1], [W - 62, H - 62, -1, -1]].forEach(([x, y, sx, sy]) => {
    g.lineWidth = 3; g.beginPath();
    g.moveTo(x + sx * 10, y + sy * 46); g.quadraticCurveTo(x + sx * 10, y + sy * 10, x + sx * 46, y + sy * 10); g.stroke();
    g.beginPath(); g.arc(x + sx * 22, y + sy * 22, 5, 0, Math.PI * 2); g.fillStyle = gold; g.fill();
  });
  g.fillStyle = gold;
  g.textAlign = 'center';
  // thương hiệu SuperBook: chữ đậm nhũ vàng, hai bên có gạch ngang + hình thoi
  g.font = '800 76px "Be Vietnam Pro", sans-serif';
  g.fillText('SuperBook', W / 2, 172);
  const bw = g.measureText('SuperBook').width / 2;
  [-1, 1].forEach((s) => {
    const x0 = W / 2 + s * (bw + 26), x1 = W / 2 + s * (bw + 110);
    g.fillRect(Math.min(x0, x1), 144, Math.abs(x1 - x0), 6);
    g.save(); g.translate(x0, 147); g.rotate(Math.PI / 4); g.fillRect(-10, -10, 20, 20); g.restore();
  });
  g.font = '600 32px "Be Vietnam Pro", sans-serif';
  g.fillText('SÁCH GIÁO KHOA TƯƠNG TÁC', W / 2, 262);
  // tên môn: tự co cỡ chữ cho vừa khung; tên dài (ví dụ GD Kinh tế & Pháp luật) xuống hai dòng bằng '\n'
  const lines = String(book.title).split('\n');
  let fs = 150;
  const fit = () => { g.font = `italic 700 ${fs}px "Noto Serif", serif`; return Math.max(...lines.map((s) => g.measureText(s).width)); };
  while (fs > 60 && fit() > W - 220) fs -= 4;
  lines.forEach((s, i) => g.fillText(s, W / 2, 420 - (lines.length - 1 - i) * fs * 1.02));
  g.font = '700 120px "Be Vietnam Pro", sans-serif';
  g.fillText(book.badge, W / 2, 560);
  g.fillRect(W / 2 - 90, 610, 180, 4);
  g.font = 'italic 40px "Noto Serif", serif';
  g.fillText(book.tagline, W / 2, 690);
  const base = H - 330;
  [3, 6, 2, 8, 5, 7, 4].forEach((v, i) => {
    const x = W / 2 - 245 + i * 70, h = v * 22;
    g.fillStyle = i === 3 ? gold : foil ? 'rgba(255,255,255,0.2)' : 'rgba(217,180,106,0.25)';
    g.fillRect(x, base - h, 48, h);
    g.strokeStyle = gold; g.lineWidth = 3; g.strokeRect(x, base - h, 48, h);
  });
  g.fillStyle = gold;
  g.font = '30px "Be Vietnam Pro", sans-serif';
  g.fillText('Bản thử nghiệm · 2026', W / 2, H - 140);
  const t = new THREE.CanvasTexture(c);
  if (!foil) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.flipY = false;
  return t;
}

/* ---------- Ngữ cảnh của một trang ---------- */
class PageCtx {
  constructor(stage, leaf) {
    this.stage = stage;
    this.page = leaf;
    this.alive = true;
    this.runs = {};
    this.readyAt = 0;
    this.group = new THREE.Group();
    // gắn vào cuốn sách (không phải cảnh) để mô hình đi theo sách khi sách trượt vào giữa lúc mở
    this.group.position.set(PW / 2, stage.surfaceY + 0.04 - stage.bookRoot.position.y, 0);
    stage.bookRoot.add(this.group);
    this.tweens = new Set();
    this.frames = new Set();
    this.popCount = 0;
  }
  /** Thời gian chờ còn lại cho tới khi trang lật xong. */
  get wait() { return Math.max(0, this.readyAt - performance.now()); }

  add(obj, { pop = true, delay, fade = false, parent } = {}) {
    if (!this.alive) return obj;
    (parent || this.group).add(obj);
    if (pop) this.pop(obj, delay ?? 150 + this.popCount++ * 75);
    if (fade) this.fadeIn(obj, delay ?? 150);
    return obj;
  }
  remove(obj) {
    obj.parent?.remove(obj);
    disposeDeep(obj);
  }
  /** Bật lên từ mặt giấy như sách pop-up (gốc vật ở đáy). */
  pop(obj, delay = 0) {
    const rx = obj.rotation.x, s = obj.scale.clone();
    obj.userData.popped = true;
    obj.rotation.x = rx - Math.PI / 2;
    obj.scale.setScalar(0.0001);
    let played = false;
    return this.tween(750, (k) => {
      if (!played && k > 0) { played = true; sound.pop(); }
      obj.rotation.x = rx - (Math.PI / 2) * (1 - k);
      obj.scale.copy(s).multiplyScalar(Math.max(0.0001, Math.min(k * 1.5, 1)));
    }, ease.spring, delay + this.wait);
  }
  fadeIn(obj, delay = 0) {
    const mats = [];
    obj.traverse((o) => { if (o.material && !o.material.userData?.shared) mats.push(o.material); });
    mats.forEach((m) => { m.transparent = true; m.opacity = 0; });
    return this.tween(600, (k) => mats.forEach((m) => { m.opacity = k; }), ease.out, delay + this.wait);
  }
  tween(ms, fn, e = ease.inOut, delay = 0) {
    if (!this.alive) return Promise.resolve();
    return new Promise((resolve) => {
      const tw = { start: performance.now() + delay, ms: Math.max(ms, 1), fn, e, resolve };
      this.tweens.add(tw);
      this.stage.tweens.add(tw);
    });
  }
  sleep(ms) { return this.tween(ms, () => {}); }
  onFrame(fn) { this.frames.add(fn); this.stage.frames.add(fn); }
  pick(obj, fn) { obj.userData.onPick = fn; }

  /** Di chuyển vật dọc theo một đường gấp khúc. */
  travel(obj, pts, speed = 3.2, e = ease.inOut) {
    const lens = [];
    let total = 0;
    for (let i = 1; i < pts.length; i++) { const l = pts[i].distanceTo(pts[i - 1]); lens.push(l); total += l; }
    obj.position.copy(pts[0]);
    return this.tween((total / speed) * 1000, (k) => {
      let d = k * total, i = 0;
      while (i < lens.length - 1 && d > lens[i]) { d -= lens[i]; i++; }
      const t = lens[i] ? Math.min(d / lens[i], 1) : 1;
      obj.position.lerpVectors(pts[i], pts[i + 1], t);
    }, e);
  }
  bounce(obj, h = 0.25) {
    const y = obj.position.y;
    return this.tween(420, (k) => { obj.position.y = y + Math.sin(Math.PI * k) * h; }, ease.out);
  }
  /** Nảy co giãn (squash & stretch) tại chỗ. */
  squash(obj, amt = 0.18, ms = 520) {
    const s = obj.scale.clone();
    return this.tween(ms, (k) => {
      const w = Math.sin(k * Math.PI * 3) * Math.exp(-k * 4) * amt;
      obj.scale.set(s.x * (1 + w), s.y * (1 - w), s.z * (1 + w));
    }, ease.linear);
  }
  async flash(text, pos, { bg = '#fffdf6', fg = '#23262f', border = '#23262f', ms = 1500, h = 0.3 } = {}) {
    const s = label(text, { bg, fg, border, h });
    s.position.copy(pos);
    this.add(s, { pop: false });
    const sc = s.scale.clone();
    await this.tween(260, (k) => s.scale.copy(sc).multiplyScalar(k), ease.outBack);
    await this.sleep(ms);
    await this.tween(300, (k) => { s.material.opacity = 1 - k; });
    this.remove(s);
  }
  // trang đã bị lật qua thì không được đụng tới giao diện nữa
  info(title, html) { if (this.alive) this.stage.showInfo(title, html); }
  status(html) { if (this.alive) this.stage.setStatus(html); }
  view(name, ms) { if (this.alive) this.stage.setView(name, ms); }
  /** Camera lướt lại gần một điểm (toạ độ trang phải). */
  focus(local, zoom = 0.72) { if (this.alive) this.stage.focusOn(this.group.localToWorld(local.clone()), zoom); }
  unfocus() { if (this.alive) this.stage.unfocus(); }

  controls(defs) {
    if (!this.alive) return [];
    const box = this.stage.ui.controls;
    box.innerHTML = '';
    const out = defs.map((d) => {
      if (d instanceof HTMLElement) { box.append(d); return d; }
      const b = document.createElement('button');
      b.className = 'pill' + (d.primary ? ' primary' : '');
      b.innerHTML = d.label;
      if (d.title) b.title = d.title;
      b.addEventListener('click', () => d.onClick(b));
      box.append(b);
      return b;
    });
    box.hidden = !defs.length;
    return out;
  }

  /** Dừng mọi hoạt cảnh, giữ lại mô hình để còn gập xuống. */
  stop() {
    this.alive = false;
    for (const tw of this.tweens) { this.stage.tweens.delete(tw); tw.resolve(); }
    for (const f of this.frames) this.stage.frames.delete(f);
  }
}

/* ---------- Stage ---------- */
export class Stage {
  constructor({ canvas, wrap, cssLayer, flatPage, ui, book }) {
    this.book = { ...DEFAULT_BOOK, ...book };
    this.canvas = canvas;
    this.wrap = wrap;
    this.flatPage = flatPage;
    this.ui = ui;
    this.tweens = new Set();
    this.frames = new Set();
    this.ctx = null;
    this.isOpen = false;
    this.viewName = 'closed';
    this.surfaceY = MAT_H + COVER_H + BLOCK_H;

    const r = (this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true }));
    r.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.outputColorSpace = THREE.SRGBColorSpace;
    // mặt phẳng cắt theo từng vật liệu (mặt cắt mô hình Vật lí); vật không gán clippingPlanes thì không bị ảnh hưởng
    r.localClippingEnabled = true;

    this.css = new CSS3DRenderer();
    this.css.domElement.className = 'css3d';
    cssLayer.append(this.css.domElement);

    const s = (this.scene = new THREE.Scene());
    s.background = new THREE.Color(0xeae1cf);
    s.fog = new THREE.Fog(0xeae1cf, 26, 55);
    const pmrem = new THREE.PMREMGenerator(r);
    s.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    this.camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, {
      enableDamping: true, dampingFactor: 0.08,
      minDistance: 4, maxDistance: 26,
      minPolarAngle: 0.1, maxPolarAngle: 1.25,
      minAzimuthAngle: -1.0, maxAzimuthAngle: 1.0,
    });

    // ánh sáng ấm như buổi chiều bên cửa sổ
    s.add(new THREE.HemisphereLight(0xfff4e2, 0xb8a786, 0.9));
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.1);
    sun.position.set(-6, 14, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 10, bottom: -10, near: 1, far: 40 });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    s.add(sun);
    this.sun = sun;
    const fill = new THREE.DirectionalLight(0xcfe0ff, 0.45);
    fill.position.set(8, 6, -4);
    s.add(fill);

    const desk = (this.desk = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), toon(0xe0cfae)));
    desk.rotation.x = -Math.PI / 2;
    desk.receiveShadow = true;
    s.add(desk);

    this.buildBook();
    this.buildFlipSheet();
    // gom mọi bộ phận cuốn sách vào một nhóm để ẩn được cả cuốn (nền lưới điện thoại) mà nhóm mô hình trang vẫn hiện
    this.bookBody = new THREE.Group();
    this.bookBody.add(...this.bookRoot.children);
    this.bookRoot.add(this.bookBody);
    this.buildGrid();
    this.scenery = makeScenery(this);
    this.controls.addEventListener('start', () => { this.userMovedAt = performance.now(); });
    // chú thích hình in trên giấy trang phải → ở điện thoại (không có giấy) in thành dòng chữ dưới khung mô hình
    this.setupSplit();
    this.flatCap = document.createElement('div');
    this.flatCap.className = 'flat-caption';
    flatPage.prepend(this.flatCap);
    // đồ thị / bảng / sơ đồ in giấy của mô hình → ở điện thoại đưa xuống dải dưới khung 3D (scanFigures)
    this.flatFigs = document.createElement('div');
    this.flatFigs.className = 'flat-figs';
    this.flatCap.after(this.flatFigs);
    this.figs = [];
    this.setupPicking();

    // điện thoại: màn hẹp (dọc) hoặc màn ngang thấp (điện thoại nằm ngang) → chế độ phẳng
    this.mq = window.matchMedia('(max-width: 820px), (max-height: 520px) and (orientation: landscape)');
    this.mq.addEventListener('change', () => this.applyLayout());
    new ResizeObserver(() => this.resize()).observe(wrap);
    this.resize();
    this.applyLayout();
    this.setView('closed', 0);

    this.last = performance.now();
    r.setAnimationLoop((t) => this.tick(t));
  }

  /** Tạm dừng vẽ (khi kệ sách che kín sách) để đỡ tốn máy; resume() vẽ tiếp. */
  pause() { this.renderer.setAnimationLoop(null); }
  resume() { this.last = performance.now(); this.renderer.setAnimationLoop((t) => this.tick(t)); }

  buildBook() {
    const root = (this.bookRoot = new THREE.Group());
    root.position.y = MAT_H;
    this.scene.add(root);
    this.noise = makeNoise(1024, Math.round(1024 * PD / PW));
    this.sheetL = new PaperSheet('left', this.noise);
    this.sheetR = new PaperSheet('right', this.noise);
    const edgeTex = pageEdgeTexture();
    const sideMat = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.92, envMapIntensity: 0.4 });
    sideMat.userData.shared = true;
    const topMat = new THREE.MeshStandardMaterial({ color: 0xf3ead6, roughness: 0.95, envMapIntensity: 0.4 });
    const B = this.book;
    // vải bọc bìa: màu + vân sợi gồ ghề, mép bo tròn bắt sáng
    const cloth = clothTextures(B.cloth);
    const cm = new THREE.MeshStandardMaterial({ map: cloth.map, bumpMap: cloth.bump, bumpScale: 0.6, roughness: 0.82, envMapIntensity: 0.6 });
    const spineCloth = clothTextures(B.spine);
    const sm = new THREE.MeshStandardMaterial({ map: spineCloth.map, bumpMap: spineCloth.bump, bumpScale: 0.6, roughness: 0.8, envMapIntensity: 0.6 });
    const board = (w, d, mat) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, COVER_H, d, 3, 0.035), mat);
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const block = () => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(PW - 0.08, BLOCK_H, PD),
        [sideMat, sideMat, topMat, topMat, sideMat, sideMat]);
      b.castShadow = b.receiveShadow = true;
      return b;
    };
    /** vòng chỉ đầu gáy (headband): cuộn chỉ sọc đỏ – vàng ở hai đầu gáy sách */
    const headbandTex = (() => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 8;
      const g = c.getContext('2d');
      for (let x = 0; x < 64; x += 8) { g.fillStyle = '#7e2522'; g.fillRect(x, 0, 4, 8); g.fillStyle = '#c9a25a'; g.fillRect(x + 4, 0, 4, 8); }
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(4, 1);
      return t;
    })();
    const headband = (len) => {
      const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, len, 4, 10), new THREE.MeshStandardMaterial({ map: headbandTex, roughness: 0.55 }));
      m.rotation.z = Math.PI / 2;
      return m;
    };

    const right = new THREE.Group();
    root.add(right);
    const back = board(PW + 0.25, PD + 0.4, cm);
    back.position.set((PW + 0.25) / 2, COVER_H / 2, 0);
    right.add(back);
    // gáy cong bọc vải: nối mép bìa sau với mép bìa trước, dựng lại theo góc mở (updateSpine)
    this.spineMat = sm;
    this.spine = new THREE.Mesh(new THREE.BufferGeometry(), sm);
    this.spine.castShadow = this.spine.receiveShadow = true;
    root.add(this.spine);
    // rãnh bản lề trên bìa, sát gáy
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.01, PD + 0.36), new THREE.MeshStandardMaterial({ color: B.groove, roughness: 0.9 }));
    groove.position.set(0.3, COVER_H + 0.001, 0);
    right.add(groove);
    const rb = block();
    rb.position.set(PW / 2, COVER_H + BLOCK_H / 2 - 0.004, 0);
    right.add(rb);
    const rp = pagePlane(this.sheetR, 'right');
    rp.position.set(PW / 2, COVER_H + BLOCK_H, 0);
    right.add(rp);
    [-1, 1].forEach((s) => {
      // nằm sát khe gáy, lấp một nửa vào trong khối giấy
      const hb = headband(0.07);
      hb.position.set(0.03, COVER_H + BLOCK_H - 0.035, s * (PD / 2 - 0.008));
      right.add(hb);
    });
    right.add(this.buildRibbon());

    const left = (this.leftHalf = new THREE.Group());
    left.position.set(0, COVER_H + BLOCK_H, 0);
    root.add(left);
    const lp = pagePlane(this.sheetL, 'left');
    lp.position.set(-PW / 2, 0, 0);
    left.add(lp);
    const lb = block();
    lb.position.set(-PW / 2, -BLOCK_H / 2 - 0.004, 0);
    left.add(lb);
    [-1, 1].forEach((s) => {
      const hb = headband(0.07);
      hb.position.set(-0.03, -0.035, s * (PD / 2 - 0.008));
      left.add(hb);
    });
    const front = board(PW + 0.25, PD + 0.4, cm);
    front.position.set(-(PW + 0.25) / 2, -BLOCK_H - COVER_H / 2, 0);
    // mặt bìa: hình in + nhũ vàng (ánh kim, dập nổi) dán sát mặt dưới tấm bìa (thành mặt trên khi gập sách)
    const foil = coverTexture('foil', B);
    const art = new THREE.Mesh(new THREE.PlaneGeometry(PW + 0.25 - 0.05, PD + 0.4 - 0.05), new THREE.MeshStandardMaterial({
      map: coverTexture('art', B), metalnessMap: foil, metalness: 1, roughness: 0.5,
      bumpMap: foil, bumpScale: 1.2, envMapIntensity: 1.1,
    }));
    art.rotation.x = Math.PI / 2;
    art.position.y = -COVER_H / 2 - 0.0015;
    art.receiveShadow = true;
    front.add(art);
    const fgroove = groove.clone();
    fgroove.position.set((PW + 0.25) / 2 - 0.3, -COVER_H / 2 - 0.002, 0);
    front.add(fgroove);
    front.userData.onPick = () => this.onCoverPick?.();
    left.add(front);
    this.coverMesh = front;

    this.leaf = document.createElement('div');
    this.leaf.className = 'leaf';
    this.leafObj = new CSS3DObject(this.leaf);
    this.leafObj.position.set(-PW / 2, 0.075, 0.06);
    this.enableLeafScroll();
    this.leafObj.rotation.x = -Math.PI / 2;
    this.leafObj.scale.setScalar(LEAF_SCALE);
    left.add(this.leafObj);

    left.rotation.z = -Math.PI;
    this.leaf.style.visibility = 'hidden';
    this.updateSpine();
    root.position.x = this.bookShift();
  }

  /** Vị trí ngang của cả cuốn sách: gập → tâm sách gập ở x = 0; mở → khe gáy ở x = 0. */
  bookShift(theta = this.leftHalf.rotation.z) {
    const k = Math.min(1, Math.max(0, -theta / Math.PI)); // 1 = gập, 0 = mở
    return -((PW + 0.25) / 2) * k;
  }

  /**
   * Dựng gáy sách theo góc mở theta của nửa trái: mặt cắt hình cung (dày bằng bìa) nối điểm ngoài
   * của bìa sau (0, 0) với điểm ngoài của bìa trước (quay quanh bản lề), đùn theo chiều dài sách.
   */
  updateSpine(theta = this.leftHalf.rotation.z) {
    if (this.spineTheta === theta) return;
    this.spineTheta = theta;
    const H = COVER_H + BLOCK_H, D = PD + 0.4;
    const A = new THREE.Vector2(0, 0);
    // bìa trước: điểm ngoài (0, −H) trong nửa trái, quay theta quanh bản lề (0, H)
    const B = new THREE.Vector2(H * Math.sin(theta), H - H * Math.cos(theta));
    const len = A.distanceTo(B);
    this.spine.visible = len > 0.05;
    if (!this.spine.visible) return;
    const n = new THREE.Vector2(-(B.y - A.y), B.x - A.x).normalize();
    const C = A.clone().add(B).multiplyScalar(0.5).addScaledVector(n, len * 0.36);
    C.y = Math.max(C.y, 0.01); // lúc đang mở dở, gáy không cắm xuống dưới mặt bàn
    const N = 18, outer = [], inner = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const p = new THREE.Vector2(
        (1 - t) ** 2 * A.x + 2 * t * (1 - t) * C.x + t * t * B.x,
        (1 - t) ** 2 * A.y + 2 * t * (1 - t) * C.y + t * t * B.y,
      );
      const d = new THREE.Vector2(2 * (1 - t) * (C.x - A.x) + 2 * t * (B.x - C.x), 2 * (1 - t) * (C.y - A.y) + 2 * t * (B.y - C.y)).normalize();
      const nn = new THREE.Vector2(-d.y, d.x); // pháp tuyến hướng ra ngoài (cùng phía n)
      outer.push(p);
      inner.push(p.clone().addScaledVector(nn, -COVER_H * 0.9));
    }
    const shape = new THREE.Shape([...outer, ...inner.reverse()]);
    const geo = new THREE.ExtrudeGeometry(shape, { depth: D, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 2, curveSegments: 1 });
    geo.translate(0, 0, -D / 2);
    this.spine.geometry.dispose();
    this.spine.geometry = geo;
  }

  /**
   * Dây đánh dấu bằng lụa: kẹp giữa các tờ, ló ra ở mặt trước khối giấy, rủ xuống bìa rồi duỗi ra mặt bàn;
   * đuôi cắt hình chữ V. Dải phẳng bề rộng theo trục x (đường đi nằm gần mặt phẳng y–z).
   */
  buildRibbon() {
    // Đường đi dựng từng đoạn (thẳng + góc bo) để dây luôn nằm NGOÀI khối giấy và bìa:
    // mặt trang → bo qua góc trên khối giấy → thẳng xuống mặt trước khối giấy → nằm trên phần bìa thò ra
    // → bo qua mép bìa → xuống mặt bàn → duỗi ra phía trước.
    const top = COVER_H + BLOCK_H + 0.007, edge = PD / 2, gap = 0.012, x0 = 0.17; // x0: bên phải chỉ đầu gáy (x ≤ 0.09)
    const v = (y, z) => new THREE.Vector3(x0, y, z);
    const r = 0.05;
    const coverEdge = edge + 0.2; // bìa sau thò ra 0.2 so với khối giấy
    const path = new THREE.CurvePath();
    const L = (a, b) => path.add(new THREE.LineCurve3(a, b));
    const Q = (a, c, b) => path.add(new THREE.QuadraticBezierCurve3(a, c, b));
    // dây kẹp giữa các tờ: đầu dây giấu trong khối giấy, chỉ ló ra từ mặt trước (không chạy trên mặt trang)
    const tuck = top - 0.07;
    Q(v(tuck, edge - 0.25), v(tuck, edge + gap), v(tuck - r, edge + gap));                              // ló ra khỏi khe giấy
    L(v(tuck - r, edge + gap), v(COVER_H + gap + r, edge + gap));                                       // mặt trước khối giấy
    Q(v(COVER_H + gap + r, edge + gap), v(COVER_H + gap, edge + gap), v(COVER_H + gap, edge + gap + r)); // chân khối giấy
    L(v(COVER_H + gap, edge + gap + r), v(COVER_H + gap, coverEdge - 0.04));                            // trên phần bìa thò ra
    Q(v(COVER_H + gap, coverEdge - 0.04), v(COVER_H + gap, coverEdge + gap), v(COVER_H * 0.4, coverEdge + gap + 0.02)); // mép bìa
    Q(v(COVER_H * 0.4, coverEdge + gap + 0.02), v(0.006, coverEdge + 0.05), v(0.006, coverEdge + 0.2)); // chạm bàn
    L(v(0.006, coverEdge + 0.2), new THREE.Vector3(0.3, 0.006, coverEdge + 1.2));                      // duỗi ra trước, hơi chéo
    const n = 240, w = 0.15;
    const pos = [], uv = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const p = path.getPointAt(i / n);
      pos.push(p.x - w / 2, p.y, p.z, p.x + w / 2, p.y, p.z);
      uv.push(0, i / n, 1, i / n);
      if (i < n) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    // đuôi chữ V + ánh lụa (sọc dọc mảnh)
    const c = document.createElement('canvas'); c.width = 64; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 512);
    // CanvasTexture lật trục dọc: v = 1 (đuôi dây) nằm ở đỉnh canvas
    g.fillStyle = '#000'; g.beginPath(); g.moveTo(0, 0); g.lineTo(32, 14); g.lineTo(64, 0); g.fill();
    const alpha = new THREE.CanvasTexture(c);
    const s = document.createElement('canvas'); s.width = 64; s.height = 8;
    const sg = s.getContext('2d');
    for (let x = 0; x < 64; x++) { const k = 150 + Math.random() * 30; sg.fillStyle = `rgb(${k},${k * 0.33},${k * 0.3})`; sg.fillRect(x, 0, 1, 8); }
    const sat = new THREE.CanvasTexture(s); sat.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
      map: sat, alphaMap: alpha, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.32, envMapIntensity: 0.9,
    }));
    m.castShadow = m.receiveShadow = true;
    return m;
  }

  /**
   * Chrome không cuộn được phần tử đã bị biến đổi 3D (nhất là khi camera
   * phóng to/thu nhỏ), nên tự xử lý con lăn chuột và thao tác vuốt.
   */
  enableLeafScroll() {
    // Không dựa vào việc trình duyệt dò phần tử dưới con trỏ (sai khi nhìn sách từ phía đối diện
    // hoặc nhìn thẳng từ trên xuống). Thay vào đó bắn tia từ camera xuống mặt trang trái.
    const leaf = this.leaf;
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -(MAT_H + COVER_H + BLOCK_H + 0.075));
    const hit = new THREE.Vector3();
    const overLeaf = (x, y) => {
      if (this.flat || !this.isOpen) return false;
      const r = this.wrap.getBoundingClientRect();
      ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, this.camera);
      if (!ray.ray.intersectPlane(plane, hit)) return false;
      return hit.x > -PW / 2 - LEAF_W / 2 - 0.2 && hit.x < -0.1
        && Math.abs(hit.z - 0.06) < LEAF_D / 2 + 0.2;
    };
    const wrap = this.wrap;
    wrap.addEventListener('wheel', (e) => {
      if (!overLeaf(e.clientX, e.clientY)) return;
      // để ô code tự cuộn nếu nó đang có thanh cuộn
      const inner = e.target.closest?.('.trypy-out, textarea');
      if (inner && inner.scrollHeight > inner.clientHeight) return;
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? leaf.clientHeight : 1;
      leaf.scrollTop += e.deltaY * unit;
      e.preventDefault();
      e.stopPropagation();
    }, { passive: false, capture: true });
    let lastY = null;
    wrap.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1 && overLeaf(e.touches[0].clientX, e.touches[0].clientY)) {
        lastY = e.touches[0].clientY;
        this.controls.enabled = false;
      }
    }, { passive: true, capture: true });
    wrap.addEventListener('touchmove', (e) => {
      if (lastY === null || e.touches.length !== 1) return;
      const y = e.touches[0].clientY;
      leaf.scrollTop += (lastY - y) * 1.4;
      lastY = y;
      e.preventDefault();
    }, { passive: false, capture: true });
    const end = () => { if (lastY !== null) { lastY = null; this.controls.enabled = true; } };
    wrap.addEventListener('touchend', end, { capture: true });
    wrap.addEventListener('touchcancel', end, { capture: true });
  }

  /**
   * Điện thoại: thanh kéo ở ranh giới khung mô hình / trang lý thuyết — kéo lên xuống đổi chiều cao khung 3D
   * (25–85 % màn hình), nhấp đúp để về mặc định 60 %. Lưu tỉ lệ trong localStorage 'splitH'.
   * ResizeObserver của khung tự đổi cỡ vẽ và canh lại camera.
   */
  setupSplit() {
    // dọc: kéo lên/xuống đổi chiều cao khung (--stage-h, 'splitH'); ngang (flat-wide): kéo trái/phải đổi bề rộng khung (--stage-w, 'splitW')
    const MODE = {
      v: { min: 0.25, max: 0.85, def: 0.6, key: 'splitH', css: '--stage-h', unit: 'svh' },
      h: { min: 0.35, max: 0.75, def: 0.56, key: 'splitW', css: '--stage-w', unit: 'vw' },
    };
    const vh = () => (window.visualViewport?.height || window.innerHeight);
    const vw = () => (window.visualViewport?.width || window.innerWidth);
    const mode = () => (this.wide ? MODE.h : MODE.v);
    this.splitK = {};
    const apply = (m, k) => {
      this.splitK[m.key] = Math.min(m.max, Math.max(m.min, k));
      document.body.style.setProperty(m.css, `${(this.splitK[m.key] * 100).toFixed(1)}${m.unit}`);
    };
    for (const m of Object.values(MODE)) {
      let saved = NaN;
      try { saved = parseFloat(localStorage.getItem(m.key)); } catch { /* bỏ qua */ }
      if (saved >= m.min && saved <= m.max) apply(m, saved);
    }
    const h = document.createElement('div');
    h.className = 'split-handle';
    h.setAttribute('role', 'separator');
    h.setAttribute('aria-label', 'Kéo để đổi cỡ khung mô hình');
    h.tabIndex = 0;
    h.innerHTML = '<i></i>';
    this.wrap.append(h);
    const save = (m) => { try { localStorage.setItem(m.key, String(this.splitK[m.key])); } catch { /* bỏ qua */ } };
    const cur = (m) => this.splitK[m.key] ?? (m === MODE.h ? this.wrap.getBoundingClientRect().width / vw() : this.wrap.getBoundingClientRect().height / vh());
    let drag = null;
    h.addEventListener('pointerdown', (e) => {
      if (!this.flat) return;
      e.preventDefault();
      h.setPointerCapture(e.pointerId);
      const m = mode();
      drag = { m, x0: e.clientX, y0: e.clientY, k0: cur(m) };
      h.classList.add('drag'); document.body.classList.add('splitting');
    });
    h.addEventListener('pointermove', (e) => {
      if (!drag) return;
      // khung mô hình ở bên phải → kéo sang trái thì khung rộng ra
      if (drag.m === MODE.h) apply(drag.m, drag.k0 - (e.clientX - drag.x0) / vw());
      else apply(drag.m, drag.k0 + (e.clientY - drag.y0) / vh());
    });
    const end = () => { if (!drag) return; save(drag.m); drag = null; h.classList.remove('drag'); document.body.classList.remove('splitting'); };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    h.addEventListener('dblclick', () => { const m = mode(); apply(m, m.def); save(m); });
    // bàn phím: mũi tên đổi 5 % (dọc: lên/xuống; ngang: trái/phải)
    h.addEventListener('keydown', (e) => {
      const m = mode();
      const d = m === MODE.h ? { ArrowLeft: 0.05, ArrowRight: -0.05 }[e.key] : { ArrowDown: 0.05, ArrowUp: -0.05 }[e.key];
      if (!d) return;
      e.preventDefault();
      apply(m, cur(m) + d); save(m);
    });
  }


  /* ---------- Nền lưới trắng (điện thoại, sách đang mở) ---------- */
  buildGrid() {
    // canvas 512 px = 2 đơn vị cảnh: ô lớn 1 đơn vị, ô nhỏ 0,25; nét đặt lệch nửa ô để lặp liền mạch
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = GRID_BG_CSS;
    g.fillRect(0, 0, 512, 512);
    for (let p = 32; p < 512; p += 64) {
      const major = (p - 32) % 256 === 0;
      g.fillStyle = major ? '#d3d7dd' : '#e7e9ed';
      const w = major ? 3 : 2;
      g.fillRect(p - w / 2, 0, w, 512);
      g.fillRect(0, p - w / 2, 512, w);
    }
    const SIZE = 90;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(SIZE / 2, SIZE / 2);
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const grp = (this.gridFloor = new THREE.Group());
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE), new THREE.MeshBasicMaterial({ map: tex }));
    floor.rotation.x = -Math.PI / 2;
    // bóng đổ của mô hình rơi xuống lưới (vật liệu nền không nhận bóng)
    const shade = new THREE.Mesh(new THREE.PlaneGeometry(SIZE, SIZE),
      new THREE.ShadowMaterial({ color: 0x1c2230, opacity: 0.16, depthWrite: false }));
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.002;
    shade.receiveShadow = true;
    grp.add(floor, shade);
    // ngay dưới mặt giấy cũ (nhóm mô hình đặt ở surfaceY + 0,04) để vật vẫn "đứng" trên nền
    grp.position.set(PW / 2, this.surfaceY + 0.03 - this.bookRoot.position.y, 0);
    grp.visible = false;
    this.bookRoot.add(grp);
  }

  /** Điện thoại + sách đang mở → bỏ sách, bàn, phong cảnh; mô hình nằm trên nền lưới trắng. */
  updateBackdrop() {
    const grid = !!(this.flat && this.isOpen);
    if (grid === this.grid) return;
    this.grid = grid;
    this.bookBody.visible = !grid;
    this.desk.visible = !grid;
    this.gridFloor.visible = grid;
    if (this.scenery?.root) this.scenery.root.visible = !grid;
    const col = grid ? GRID_BG : (this.scenery?.bg ?? 0xeae1cf);
    this.scene.background.setHex(col);
    this.scene.fog.color.setHex(col);
    this.scene.fog.near = grid ? 16 : 26;
    this.scene.fog.far = grid ? 44 : 55;
  }

  /* ---------- Tờ giấy lật ---------- */
  buildFlipSheet() {
    this.flipSeg = 48;
    const geo = (this.flipGeo = new THREE.PlaneGeometry(PW, PD, this.flipSeg, 1));
    this.flipFront = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ side: THREE.FrontSide }));
    this.flipBack = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ side: THREE.BackSide }));
    const g = (this.flipSheet = new THREE.Group());
    g.add(this.flipFront, this.flipBack);
    for (const m of [this.flipFront, this.flipBack]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; }
    g.position.y = COVER_H + BLOCK_H + 0.008;
    g.visible = false;
    this.bookRoot.add(g);
  }

  /** theta: 0 = nằm bên phải, π = nằm bên trái. dir: +1 lật tới, −1 lật lui. */
  setFlip(theta, dir) {
    const n = this.flipSeg, dd = PW / n;
    const xs = [0], ys = [0];
    let x = 0, y = 0;
    for (let k = 1; k <= n; k++) {
      const d = (k - 0.5) * dd;
      const a = Math.min(Math.PI, Math.max(0, theta + dir * 0.9 * Math.sin(theta) * Math.pow(d / PW, 1.3)));
      x += Math.cos(a) * dd;
      y += Math.sin(a) * dd;
      xs.push(x); ys.push(y);
    }
    const flat = Math.abs(Math.cos(theta));
    const pos = this.flipGeo.attributes.position, uv = this.flipGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const k = Math.round(uv.getX(i) * n);
      pos.setXYZ(i, xs[k], ys[k] + curveY(k * dd) * flat, (0.5 - uv.getY(i)) * PD);
    }
    pos.needsUpdate = true;
    this.flipGeo.computeVertexNormals();
    this.flipGeo.computeBoundingSphere();
  }

  async flipPage(dir, left, right) {
    this.finishFlip?.();
    const token = (this.flipToken = Symbol('flip'));
    let A, B;
    if (dir > 0) { A = this.sheetR.snapshot(this.lastRight); B = this.sheetL.snapshot(left); this.sheetR.draw(right); }
    else { B = this.sheetL.snapshot(this.lastLeft); A = this.sheetR.snapshot(right); this.sheetL.draw(left); }
    B.repeat.x = -1; B.offset.x = 1;
    this.flipFront.material.map = A; this.flipFront.material.needsUpdate = true;
    this.flipBack.material.map = B; this.flipBack.material.needsUpdate = true;
    this.setFlip(dir > 0 ? 0 : Math.PI, dir);
    this.flipSheet.visible = true;
    sound.flip();
    const done = () => {
      if (this.flipToken !== token) return;
      this.flipToken = null;
      this.finishFlip = null;
      if (dir > 0) this.sheetL.draw(left); else this.sheetR.draw(right);
      this.flipSheet.visible = false;
      A.dispose(); B.dispose();
      this.leaf.style.transition = 'opacity .35s';
      this.leaf.style.opacity = '1';
    };
    this.finishFlip = done;
    await new Promise((resolve) => this.tweens.add({
      start: performance.now(), ms: FLIP_MS, e: ease.inOut, resolve,
      fn: (k) => { if (this.flipToken === token) this.setFlip(dir > 0 ? k * Math.PI : (1 - k) * Math.PI, dir); },
    }));
    done();
  }

  /** Gập các mô hình của trang cũ xuống mặt giấy rồi xoá. */
  foldAway(group) {
    const kids = [...group.children];
    const t0 = performance.now();
    kids.forEach((o, i) => {
      const rx = o.rotation.x, s = o.scale.clone(), popped = o.userData.popped;
      // dây cáp, khung, nhãn… không gập được thì ẩn ngay, tránh co về một điểm trông lạ
      if (!popped) { o.visible = false; return; }
      this.tweens.add({
        start: t0 + i * 18, ms: 380, e: ease.in, resolve: () => {},
        fn: (k) => {
          if (popped) o.rotation.x = rx - (Math.PI / 2) * k;
          o.scale.copy(s).multiplyScalar(Math.max(0.0001, 1 - k));
        },
      });
    });
    setTimeout(() => { group.parent?.remove(group); disposeDeep(group); }, 440 + kids.length * 18);
  }

  async open(ms = 1700) {
    if (this.isOpen) return;
    this.isOpen = true;
    const z0 = this.leftHalf.rotation.z;
    this.setView(this.flat ? 'model' : 'book', ms + 200);
    sound.flip();
    await new Promise((resolve) => {
      this.tweens.add({
        start: performance.now(), ms: Math.max(ms, 1), e: ease.inOut, resolve,
        fn: (k) => {
          this.leftHalf.rotation.z = lerp(z0, 0, k);
          // trượt cả cuốn sách để tâm hình luôn ở giữa trong lúc mở; gáy duỗi theo
          this.bookRoot.position.x = this.bookShift();
          this.updateSpine();
          if (k > 0.9 && !this.flat) this.leaf.style.visibility = 'visible';
        },
      });
    });
    if (!this.flat) this.leaf.style.visibility = 'visible';
    this.updateBackdrop();
    if (this.flat) this.setView('model', 600);
  }

  /** Gập sách lại ngay (về bìa đóng) — dùng khi từ kệ bấm "Mở sách"/"Đọc thử" lúc sách đang mở dở. */
  close() {
    if (!this.isOpen) return;
    this.isOpen = false;
    // dọn cảnh 3D + thông báo + nút của trang đang mở (không để mô hình nằm trên bìa đóng)
    if (this.ctx) { this.ctx.stop(); this.ctx.group.parent?.remove(this.ctx.group); this.ctx = null; }
    this.finishFlip?.();
    this.hideInfo(); this.setStatus('');
    this.ui.controls.innerHTML = ''; this.ui.controls.hidden = true;
    this.lastLeft = null;
    this.leaf.style.visibility = 'hidden';
    this.leftHalf.rotation.z = -Math.PI;
    this.bookRoot.position.x = this.bookShift();
    this.updateSpine();
    this.updateBackdrop();
    this.setView('closed', 0);
  }

  applyLayout() {
    this.flat = this.mq.matches;
    document.body.classList.toggle('flat', this.flat);
    // điện thoại nằm ngang: chia đôi — trang chữ bên trái, khung mô hình bên phải (css body.flat-wide)
    this.wide = this.flat && window.innerWidth > window.innerHeight;
    document.body.classList.toggle('flat-wide', this.wide);
    this.wrap.querySelector('.split-handle')?.setAttribute('aria-orientation', this.wide ? 'vertical' : 'horizontal');
    if (this.flat) {
      this.flatPage.append(this.leaf);
      const op = this.leaf.style.opacity;
      this.leaf.style.cssText = '';
      this.leaf.style.opacity = op;
      this.leafObj.visible = false;
    } else {
      this.leafObj.visible = true;
      // CSS3DRenderer nhớ chuỗi transform cũ nên không ghi lại nếu không đổi; mà ở chế độ phẳng ta đã xoá
      // style của trang chữ → khi quay lại 3D trang bị mất. Đổi tỉ lệ nhẹ vài khung hình để buộc vẽ lại.
      this.leafObj.scale.setScalar(LEAF_SCALE * 1.001);
      requestAnimationFrame(() => requestAnimationFrame(() => this.leafObj.scale.setScalar(LEAF_SCALE)));
      if (this.leaf.parentElement === this.flatPage) this.flatPage.removeChild(this.leaf);
      this.leaf.style.position = 'absolute';
      this.leaf.style.pointerEvents = 'auto';
      this.leaf.style.width = LEAF_PX + 'px';
      this.leaf.style.height = Math.round(LEAF_PX * LEAF_D / LEAF_W) + 'px';
      this.leaf.style.visibility = this.isOpen ? 'visible' : 'hidden';
    }
    // vừa từ màn hình nhỏ (chỉ xem mô hình) trở lại màn hình lớn → cho thấy cả quyển sách
    // điện thoại: cho chụm hai ngón lại gần hơn để đọc số trên mô hình
    Object.assign(this.controls, this.flat ? { minDistance: 2.5, maxDistance: 18 } : { minDistance: 4, maxDistance: 26 });
    this.updateBackdrop();
    this.setQuality(!!this.lite);
    this.scanFigures();
    const back = !this.flat && this.wasFlat;
    this.wasFlat = this.flat;
    if (this.isOpen) this.setView(this.flat ? 'model' : (!back && this.viewName === 'model') ? 'model' : 'book', 0);
  }

  views() {
    const h = PW / 2;
    return {
      // sách gập nằm giữa (bookShift) → camera bìa nhìn thẳng vào x = 0
      closed: { pos: [3.5, 10.5, 12], target: [0, 0.3, 0.4] },
      // target lùi về trước một chút để mép trên màn hình lộ thêm phong cảnh sau sách
      book: { pos: [0, 12.2, 8.6], target: [0, 0, 0.85] },
      text: { pos: [-h + 0.4, 15.2, 4.2], target: [-h + 0.4, 0, 0.45] },
      // điện thoại: chỉ hướng nhìn có nghĩa (khoảng cách + điểm ngắm do fitContent canh theo mô hình thật)
      model: this.flat
        ? { pos: [h, 7.0, 7.6], target: [h, 0.4, 0] }
        : { pos: [h, 8.0, 9.0], target: [h, 0.7, 0.2] },
      top: this.flat ? { pos: [h, 11, 2.6], target: [h, 0, 0] } : { pos: [h, 11.5, 4.5], target: [h, 0, 0.3] },
    };
  }

  moveCamera(pos, target, ms) {
    const p0 = this.camera.position.clone(), t0 = this.controls.target.clone();
    if (this.camTween) { this.tweens.delete(this.camTween); }
    if (!ms) { this.camera.position.copy(pos); this.controls.target.copy(target); return; }
    this.camTween = {
      start: performance.now(), ms, e: ease.inOut, resolve: () => {},
      fn: (k) => { this.camera.position.lerpVectors(p0, pos, k); this.controls.target.lerpVectors(t0, target, k); },
    };
    this.tweens.add(this.camTween);
  }

  /** Vị trí camera chuẩn của một góc nhìn (đã tính theo tỉ lệ khung hình). */
  viewPose(name) {
    const v = this.views()[name] || this.views().book;
    const target = new THREE.Vector3(...v.target);
    const pos = new THREE.Vector3(...v.pos);
    // tỉ lệ rộng/cao tối thiểu để thấy trọn vùng cần xem (trang chữ: cả trang trái)
    const need = name === 'book' ? 1.55 : name === 'closed' ? 1.0 : name === 'text' ? 0.8 : 0.85;
    const f = Math.max(1, need / this.camera.aspect);
    pos.sub(target).multiplyScalar(f).add(target);
    if (name === 'book' && !this.flat) return this.fitBook(pos, target);
    // góc nhìn trang mô hình: khung rộng mà thấp thì trước đây mép trước trang (mô hình, chú thích) bị thanh nút che,
    // phía trên lại thừa bàn → canh trọn trang phải vào vùng giữa thông báo và thanh nút như góc nhìn cả sách
    if ((name === 'model' || name === 'top') && !this.flat) {
      return this.fitBook(pos, target, [[-0.05, 0.3, PD / 2 + 0.22], [PW + 0.12, 0.3, PD / 2 + 0.22], [PW / 2, 0.3, -(PD / 2 + 0.22)]]);
    }
    if ((name === 'model' || name === 'top') && this.flat && this.isOpen) return this.fitContent(pos, target);
    return { pos, target };
  }

  /**
   * Điện thoại: canh camera theo HỘP BAO THẬT của mô hình trang đang mở (không theo cả trang giấy) — mô hình nhỏ
   * thì lại gần, mô hình rộng thì lùi xa — và đặt vào vùng giữa thẻ thông báo thu gọn và thanh nút.
   */
  fitContent(pos, target) {
    const box = this.contentBox();
    const c = box.getCenter(new THREE.Vector3());
    c.y = box.min.y + (box.max.y - box.min.y) * 0.35;
    const t = this.bookRoot.localToWorld(c);
    const p = t.clone().add(pos.clone().sub(target));
    // đo bằng góc hộp bao của TỪNG vật (sát hơn hộp chung: góc trên – sau của hộp chung chiếu lên cao hơn mọi vật thật)
    const pts = [];
    const corners = (b) => { for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) pts.push([x, y, z]); };
    (box.parts?.length ? box.parts : [box]).forEach(corners);
    return this.fitBook(p, t, pts, true);
  }

  /** Hộp bao (toạ độ của bookRoot) các vật đang hiện của mô hình trang, giới hạn trong khổ trang phải. */
  contentBox() {
    const yS = this.surfaceY - this.bookRoot.position.y;
    const page = new THREE.Box3(new THREE.Vector3(0, yS, -PD / 2), new THREE.Vector3(PW, yS + 3.2, PD / 2));
    const box = new THREE.Box3();
    const g = this.ctx?.group;
    const parts = [];
    if (g) {
      this.bookRoot.updateWorldMatrix(true, true);
      const inv = this.bookRoot.matrixWorld.clone().invert();
      const tmp = new THREE.Box3(), m = new THREE.Matrix4();
      let part = null;
      const walk = (o) => {
        // bỏ nhãn nổi (sprite), vật ẩn, tấm bắt chạm trong suốt, tấm nhận bóng
        if (!o.visible || o.isSprite || o.userData.noFit) return;
        if ((o.isMesh || o.isLine || o.isPoints) && o.geometry) {
          const mat = Array.isArray(o.material) ? o.material[0] : o.material;
          const ghost = !mat || mat.visible === false || mat.isShadowMaterial || (mat.transparent && mat.opacity < 0.05);
          if (!ghost) {
            if (o.isInstancedMesh) { o.computeBoundingBox(); tmp.copy(o.boundingBox); }
            else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); tmp.copy(o.geometry.boundingBox); }
            if (!tmp.isEmpty()) { tmp.applyMatrix4(m.multiplyMatrices(inv, o.matrixWorld)); box.union(tmp); part.union(tmp); }
          }
        }
        o.children.forEach(walk);
      };
      for (const c of g.children) {
        part = new THREE.Box3();
        walk(c);
        if (!part.isEmpty() && !part.intersect(page).isEmpty()) parts.push(part);
      }
    }
    box.intersect(page);
    if (box.isEmpty()) { box.copy(page); box.max.y = yS + 0.8; }
    box.min.y = yS;
    box.expandByVector(new THREE.Vector3(0.12, 0, 0.12));
    // mô hình rất nhỏ cũng không phóng to quá mức
    const s = box.getSize(new THREE.Vector3()), cc = box.getCenter(new THREE.Vector3());
    if (s.x < 2.6) { box.min.x = cc.x - 1.3; box.max.x = cc.x + 1.3; }
    if (s.z < 2.0) { box.min.z = cc.z - 1.0; box.max.z = cc.z + 1.0; }
    // mô hình nhỏ / chưa bật lên: đo cả hộp đã nới; bình thường đo từng vật
    box.parts = parts.length && s.x >= 2.6 && s.z >= 2.0 ? parts : null;
    return box;
  }

  /** Vùng giao diện che khung 3D trên điện thoại (px): trên = nút Tùy chỉnh / thẻ thông báo thu gọn, dưới = thanh nút. */
  uiReserve() {
    const wr = this.wrap.getBoundingClientRect();
    let bottom = 10;
    const ctl = this.ui.controls;
    if (ctl && !ctl.hidden && ctl.childElementCount) {
      const r = ctl.getBoundingClientRect();
      if (r.height) bottom = Math.max(bottom, wr.bottom - r.top + 6);
    }
    return { top: 50, bottom };
  }

  /**
   * Góc nhìn cả cuốn sách: lùi camera cho sách lọt trọn chiều ngang và chiều cao khả dụng, rồi dịch lên
   * để mép dưới sách nằm trên vùng thanh nút + thanh dưới (trước đây cửa sổ thấp thì thanh nút đè lên mép sách).
   */
  // area = 3 điểm (toạ độ sách): góc trước – trái, góc trước – phải, giữa mép sau; mặc định cả cuốn sách mở
  // fit = true (điện thoại): vừa khít cả hai chiều — được phép LẠI GẦN, canh giữa vùng trống; area là các góc hộp bao mô hình
  fitBook(pos, target, area = [[-PW - 0.12, 0.3, PD / 2 + 0.22], [PW + 0.12, 0.3, PD / 2 + 0.22], [0, 0.3, -(PD / 2 + 0.22)]], fit = false) {
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight;
    if (!w || !h) return { pos, target };
    // px: vùng giao diện phía dưới (thanh nút + thanh dưới), phía trên (nút Ẩn thông báo + thẻ thu gọn ở góc phải, cao tới y = 93), lề hai bên
    const ui = fit ? this.uiReserve() : null;
    const RESERVE = fit ? ui.bottom : 132, TOP = fit ? ui.top : 98, SIDE = 8;
    const cam = this.camera.clone();
    this.bookRoot.updateWorldMatrix(true, false);
    const pts = area.map((p) => this.bookRoot.localToWorld(new THREE.Vector3(...p)));
    const measure = (p, t) => {
      cam.position.copy(p); cam.up.set(0, 1, 0); cam.lookAt(t); cam.updateMatrixWorld(true);
      const s = pts.map((q) => { const v = q.clone().project(cam); return [((v.x + 1) / 2) * w, ((1 - v.y) / 2) * h]; });
      const xs = s.map((q) => q[0]), ys = s.map((q) => q[1]);
      return { l: Math.min(...xs), r: Math.max(...xs), b: Math.max(...ys), t: Math.min(...ys) };
    };
    let p = pos.clone();
    const t = target.clone();
    let m = measure(p, t);
    if (fit) {
      const minD = this.controls.minDistance + 0.05, maxD = this.controls.maxDistance - 0.05;
      const camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
      for (let i = 0; i < 3; i++) {
        // khoảng cách: vừa khít chiều nào chật hơn (phối cảnh làm tỉ lệ lệch chút → lặp vài lần)
        const k = Math.max((m.b - m.t) / Math.max(80, h - RESERVE - TOP - 12), (m.r - m.l) / Math.max(120, w - 2 * SIDE - 8));
        const d = THREE.MathUtils.clamp(p.distanceTo(t) * k, minD, maxD);
        p = t.clone().add(p.clone().sub(t).setLength(d));
        m = measure(p, t);
        // dời cho tâm mô hình nằm giữa vùng trống (trừ thẻ thông báo trên, thanh nút dưới)
        const vis = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
        camRight.set(1, 0, 0).applyQuaternion(cam.quaternion);
        camUp.set(0, 1, 0).applyQuaternion(cam.quaternion);
        const dx = (m.l + m.r) / 2 - w / 2, dy = (TOP + h - RESERVE) / 2 - (m.t + m.b) / 2;
        const sh = camRight.multiplyScalar((dx / h) * vis).add(camUp.multiplyScalar((dy / h) * vis));
        p.add(sh); t.add(sh);
        m = measure(p, t);
      }
      return { pos: p, target: t };
    }
    // chỉ lùi để chừa vùng thông báo khi sách thật sự chạm tới nó; chừa 24px dư cho phần giấy trống phía trên trang
    const k = Math.max(1, (m.b - m.t) / Math.max(120, h - RESERVE - TOP + 24), (m.r - m.l) / Math.max(200, w - 2 * SIDE));
    if (k > 1.001) { p = t.clone().add(p.clone().sub(t).multiplyScalar(k)); m = measure(p, t); }
    // px cần dịch sách: âm = lên (đáy đang đè vùng nút), dương = xuống (đỉnh đang đè vùng thông báo)
    const px = m.b > h - RESERVE ? -(m.b - (h - RESERVE)) : m.t < TOP ? TOP - m.t : 0;
    if (Math.abs(px) > 0.5) {
      const vis = 2 * p.distanceTo(t) * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)); // chiều cao nhìn thấy tại điểm ngắm
      const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
      const sh = (px / h) * vis; // camera đi lên thì nội dung trôi xuống
      p.addScaledVector(camUp, sh); t.addScaledVector(camUp, sh);
    }
    return { pos: p, target: t };
  }

  setView(name, ms = 1000) {
    this.viewName = name;
    this.focused = false;
    const { pos, target } = this.viewPose(name);
    this.moveCamera(pos, target, ms);
  }

  /** Tiến lại gần một điểm. Luôn tính từ góc nhìn chuẩn nên không bị phóng to dồn. */
  focusOn(point, zoom = 0.72, ms = 900) {
    const { pos: p0, target: t0 } = this.viewPose(this.viewName);
    const target = t0.clone().lerp(point, 0.65);
    const pos = target.clone().add(p0.clone().sub(t0).multiplyScalar(zoom));
    this.focused = true;
    this.moveCamera(pos, target, ms);
  }
  unfocus(ms = 1000) {
    if (!this.focused) return;
    this.focused = false;
    const { pos, target } = this.viewPose(this.viewName);
    this.moveCamera(pos, target, ms);
  }

  /* ---------- Trang ---------- */
  showPage({ html, head, caption, hint, pageNoL, pageNoR, scene }, dir = 0) {
    const left = { head, pageNo: pageNoL };
    const right = { head: this.book.head, caption, hint, pageNo: pageNoR };
    if (this.ctx) { this.ctx.stop(); this.foldAway(this.ctx.group); }
    // mỗi trang mới đều bắt đầu từ góc nhìn chuẩn
    // (điện thoại: chờ mô hình bật lên xong rồi mới canh camera theo hộp bao — xem cuối hàm)
    if (this.isOpen && !this.flat) this.setView(this.viewName === 'closed' ? 'book' : this.viewName, 700);
    this.flatCap.innerHTML = '';
    for (const [t, cls] of [[caption, 'fc-title'], [hint, 'fc-hint']]) {
      if (!t) continue;
      const d = document.createElement('div');
      d.className = cls; d.textContent = t;
      this.flatCap.append(d);
    }
    this.hideInfo();
    this.setStatus('');
    this.ui.controls.innerHTML = '';
    this.ui.controls.hidden = true;
    this.leaf.innerHTML = html;
    this.leaf.scrollTop = 0;
    const flipping = dir !== 0 && this.isOpen && this.lastLeft;
    if (flipping) {
      this.leaf.style.transition = 'none';
      this.leaf.style.opacity = '0';
      this.flipPage(dir, left, right);
    } else {
      this.finishFlip?.();
      this.sheetL.draw(left);
      this.sheetR.draw(right);
      this.leaf.style.opacity = '1';
    }
    this.lastLeft = left;
    this.lastRight = right;
    const ctx = (this.ctx = new PageCtx(this, this.leaf));
    if (flipping) {
      // giấu toàn bộ cảnh mới tới khi tờ giấy lật xong (cả lật tới và lật lui),
      // kể cả các vật không có hiệu ứng bật lên (dây cáp, khung, nhãn)
      ctx.readyAt = performance.now() + FLIP_MS;
      ctx.group.visible = false;
      this.tweens.add({
        start: ctx.readyAt, ms: 1, e: (k) => k, resolve: () => {},
        fn: () => { if (ctx.alive) ctx.group.visible = true; },
      });
    }
    try { scene?.(ctx); } catch (err) { console.error(err); }
    this.keepCaptionClear(ctx.group);
    ctx.shownAt = performance.now();
    this.scanFigures();
    this.refitSoon(ctx.wait + 950 + Math.min(ctx.popCount, 16) * 75);
    return ctx;
  }

  /** Điện thoại: canh lại camera theo mô hình sau ms (mô hình đã bật lên xong / giấy in vừa chuyển xuống dưới). */
  refitSoon(ms) {
    const ctx = this.ctx;
    if (!this.flat || !this.isOpen || !ctx) return;
    clearTimeout(this.fitTimer);
    this.fitTimer = setTimeout(() => {
      // người đọc đã tự xoay/chụm, hoặc hoạt cảnh đang zoom → không giật camera
      if (this.ctx !== ctx || !ctx.alive || this.focused || (this.userMovedAt || 0) > ctx.shownAt) return;
      if (this.viewName === 'model' || this.viewName === 'top') this.setView(this.viewName, 700);
    }, ms);
  }

  /**
   * Điện thoại: tờ giấy in đồ thị / bảng có bản HTML (fig-dom.js — paperGraph, paperTable, stripChart) được ẩn khỏi cảnh 3D
   * và hiện bản HTML ở dải dưới khung mô hình, cùng phông và cỡ chữ với trang. Chạy mỗi khung hình (tập FIGS rất nhỏ) nên tờ
   * giấy bị ẩn ngay từ lúc tạo, không bật lên trong 3D rồi mới chuyển xuống. Tờ giấy vẽ tay riêng (không đăng kí) giữ trong 3D.
   */
  scanFigures() {
    const ctx = this.ctx;
    const found = [];
    const live = this.flat && this.isOpen && ctx?.alive;
    for (const o of FIGS) {
      let inPage = false, shown = true, attached = false;
      for (let p = o.parent; p; p = p.parent) {
        if (p === ctx?.group) inPage = true;
        if (p === this.scene) { attached = true; break; }
        if (!inPage && !p.visible) shown = false;           // thuộc trạm đang ẩn
      }
      // vừa tạo, chưa gắn vào cảnh → chờ; đã từng gắn mà nay rời cảnh (trang cũ đã dọn) → bỏ
      if (!attached) { if (o.userData.figSeen) { FIGS.delete(o); o.userData.fig?.hide(); } continue; }
      o.userData.figSeen = true;
      if (live && inPage && shown) found.push(o);
    }
    if (found.length > 1) {
      const pos = new Map(found.map((o) => [o, o.getWorldPosition(new THREE.Vector3())]));
      found.sort((a, b) => pos.get(a).z - pos.get(b).z || pos.get(a).x - pos.get(b).x);
    }
    const same = found.length === this.figs.length && found.every((o, i) => o === this.figs[i]);
    if (same) return;
    for (const o of this.figs) {
      if (found.includes(o)) continue;
      o.userData.fig.hide();
      // trả tờ giấy về cảnh 3D (rời điện thoại, trạm đổi); giấy của trang cũ đang gập đi thì để ẩn luôn
      let inPage = false;
      for (let p = o.parent; p; p = p.parent) if (p === ctx?.group) inPage = true;
      if (!this.flat || inPage) { o.visible = true; o.userData.figWith?.forEach((x) => { x.visible = true; }); }
    }
    for (const o of found) { o.visible = false; o.userData.figWith?.forEach((x) => { x.visible = false; }); }
    this.figs = found;
    this.flatFigs.replaceChildren(...found.map((o) => o.userData.fig.el));
    for (const o of found) o.userData.fig.show(); // vẽ lại khi đã có bề rộng thật trong trang
    if (found.length) this.refitSoon(250);
  }

  /** Khung vùng (pageZone) không được tràn xuống chú thích hình ở mép dưới trang phải. */
  keepCaptionClear(group) {
    const LIMIT = 2.95;
    group.children.forEach((o) => {
      const z = o.userData.zone;
      if (!z) return;
      const top = o.position.z - z.d / 2, bottom = o.position.z + z.d / 2;
      if (bottom <= LIMIT) return;
      const d = LIMIT - top;
      o.scale.y = d / z.d;
      o.position.z = top + d / 2;
    });
  }

  /*
   * Thông báo góc phải trên: chỉ MỘT thẻ hiện mỗi lúc (thẻ thông tin khi có, nếu không thì thẻ trạng thái),
   * hiện đầy đủ khi vừa cập nhật rồi tự thu gọn thành một dòng sau vài giây hoặc khi bấm vào cảnh 3D;
   * bấm vào thẻ thu gọn để mở lại. Tránh hai thẻ chồng nhau che trang mô hình (góp ý ở trang 9.3).
   */
  showInfo(title, html) {
    const el = this.ui.info;
    el.innerHTML = `<button class="info-x" aria-label="Đóng">×</button><h4>${title}</h4><div>${html}</div>`;
    el.hidden = false;
    el.querySelector('.info-x').onclick = (e) => { e.stopPropagation(); this.hideInfo(); };
    this.layoutNotice(true);
  }
  hideInfo() { this.ui.info.hidden = true; this.layoutNotice(false); }
  setStatus(html) { this.ui.status.innerHTML = html; this.statusOn = !!html; this.layoutNotice(!!html); }

  layoutNotice(fresh) {
    const { info, status } = this.ui;
    status.hidden = !this.statusOn || !info.hidden; // thẻ thông tin đang mở thì tạm ẩn thẻ trạng thái
    const box = this.ui.cards || (this.ui.cards = info.parentElement);
    if (!this.noticeWired) {
      this.noticeWired = true;
      // bấm vào thẻ đang thu gọn → mở lại đầy đủ
      box.addEventListener('click', (e) => {
        if (!box.classList.contains('mini') || e.target.closest('button, a, input')) return;
        this.expandNotice(9000);
      });
      // bấm/kéo trong cảnh 3D → thu gọn ngay để nhìn rõ trang
      this.canvas.addEventListener('pointerdown', () => this.collapseNotice());
      this.setupNoticeToggle(box);
    }
    box.classList.toggle('empty', status.hidden && info.hidden);
    if (fresh && this.noticesOff) this.noticeBtn.classList.add('new'); // đang ẩn: chỉ báo bằng chấm đỏ
    // điện thoại: khung mô hình nhỏ → thẻ luôn thu gọn một dòng, chỉ nháy báo có tin mới; chạm để đọc
    if (fresh && this.flat) {
      if (!box.classList.contains('empty')) box.classList.add('mini');
      box.classList.remove('ping'); void box.offsetWidth; box.classList.add('ping');
    } else if (fresh) this.expandNotice(5000);
  }
  /** Nút "Ẩn / Hiện thông báo" phía trên thẻ; lựa chọn lưu trong localStorage. */
  setupNoticeToggle(box) {
    const EYE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    const EYE_OFF = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a10 10 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pill notice-toggle';
    box.prepend(b);
    try { this.noticesOff = localStorage.getItem('noticesOff') === '1'; } catch { this.noticesOff = false; }
    const sync = () => {
      const off = this.noticesOff;
      box.classList.toggle('off', off);
      b.innerHTML = off ? `${EYE_OFF}<span>Hiện thông báo</span><span class="nt-dot"></span>` : `${EYE}<span>Ẩn thông báo</span>`;
      b.title = off ? 'Hiện lại thẻ thông báo của mô hình' : 'Ẩn thẻ thông báo để nhìn rõ mô hình';
      b.setAttribute('aria-pressed', String(off));
    };
    b.addEventListener('click', (e) => {
      e.stopPropagation();
      this.noticesOff = !this.noticesOff;
      try { localStorage.setItem('noticesOff', this.noticesOff ? '1' : '0'); } catch { /* bỏ qua */ }
      b.classList.remove('new');
      sync();
      if (!this.noticesOff) this.expandNotice(6000); // hiện lại: mở đầy đủ thẻ đang có
    });
    this.noticeBtn = b;
    sync();
  }
  expandNotice(ms) {
    const box = this.ui.cards;
    if (!box) return;
    box.classList.remove('mini');
    clearTimeout(this.noticeTimer);
    this.noticeTimer = setTimeout(() => this.collapseNotice(), ms);
  }
  collapseNotice() {
    clearTimeout(this.noticeTimer);
    const box = this.ui.cards;
    if (box && (!this.ui.status.hidden || !this.ui.info.hidden)) box.classList.add('mini');
  }

  /* ---------- Chạm / chọn vật, sáng lên khi rê chuột ---------- */
  setupPicking() {
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const hit = (e) => {
      const r = this.canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, this.camera);
      const roots = [this.coverMesh];
      if (this.ctx?.alive) roots.push(this.ctx.group);
      for (const h of ray.intersectObjects(roots, true)) {
        let o = h.object;
        // ghi lại điểm chạm (có toạ độ uv) để vật như màn hình trình duyệt biết bấm vào đâu
        while (o) { if (o.userData.onPick) { this.lastHit = h; return o; } o = o.parent; }
      }
      return null;
    };
    const glow = (o, on) => o?.traverse((m) => {
      const mat = m.material;
      if (!mat || !mat.emissive || mat.userData?.shared) return;
      if (on) { m.userData.em = mat.emissive.getHex(); mat.emissive.setHex(0x3a2c14); }
      else if (m.userData.em !== undefined) { mat.emissive.setHex(m.userData.em); delete m.userData.em; }
    });
    let down = null, hovered = null;
    this.canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
    this.canvas.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down[0], e.clientY - down[1]);
      down = null;
      if (moved < 6) { const o = hit(e); if (o) o.userData.onPick(o, this.lastHit); }
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.buttons) return;
      const o = hit(e);
      if (o !== hovered) { glow(hovered, false); glow(o, true); hovered = o; }
      this.canvas.style.cursor = o ? 'pointer' : 'grab';
    });
  }

  /**
   * Chế độ máy yếu (settings.js): vẽ ở độ phân giải 1×, tắt bóng đổ mặt trời.
   * three.js tự dựng lại shader khi số đèn đổ bóng thay đổi nên không cần đánh dấu từng vật liệu.
   */
  setQuality(lite) {
    this.lite = lite;
    // điện thoại (nền lưới, không vẽ sách + phong cảnh) nhẹ hơn nhiều → giữ độ nét cao cho chữ trên mô hình,
    // kể cả khi tự bật Máy yếu (điện thoại nào cũng dpr 2–3, vẽ ở 1× thì chữ nhoè)
    const dpr = window.devicePixelRatio || 1;
    this.renderer.setPixelRatio(this.flat ? Math.min(dpr, lite ? 1.5 : 2) : lite ? 1 : Math.min(dpr, 2));
    this.sun.castShadow = !lite;
    this.resize();
  }

  resize() {
    // dự phòng: sự kiện change của matchMedia có lúc không tới (xoay máy, giả lập cỡ màn hình) → tự đổi bố cục khi lệch
    // xoay máy giữa dọc và ngang mà vẫn ở chế độ phẳng thì matchMedia không báo → tự đổi khi hướng lệch
    if (this.mq && this.leafObj && (this.mq.matches !== !!this.flat || (this.flat && (window.innerWidth > window.innerHeight) !== !!this.wide))) { this.applyLayout(); return; }
    const w = this.wrap.clientWidth, h = this.wrap.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.css.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.setView(this.viewName, 0);
  }

  tick(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    for (const tw of this.tweens) {
      if (now < tw.start) continue;
      const k = Math.min(1, (now - tw.start) / tw.ms);
      tw.fn(tw.e(k));
      if (k >= 1) { this.tweens.delete(tw); tw.resolve(); }
    }
    for (const f of this.frames) f(dt, now / 1000);
    if (FIGS.size || this.figs.length) this.scanFigures();
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    if (!this.flat) this.css.render(this.scene, this.camera);
  }
}

export { INK };
