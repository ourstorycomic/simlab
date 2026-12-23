// Bộ dụng cụ riêng của Chương 8 (Ôn tập lớp 10–11) — phong cách "minh hoạ mềm" (mem-kit).
// Tách riêng để không đụng tệp chung trong lúc phiên Chương 7 đang chạy song song.
// Gốc mọi vật ở ĐÁY, mặt trước hướng +z (về phía người xem) trừ khi ghi khác.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { P, solid, rbox, disc, rodX, ball, softTube, routeWire, arrow, decal, flatText, lcdPlate, canvas2d, canvasTex, css, glow, post } from './mem-kit.js';
import { knob, screenMesh, panelMesh } from './sd-kit.js';
import { ic } from './icons.js';
import { sound } from '../../engine/sound.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SANS = '"Be Vietnam Pro", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';

/** Màu mang nghĩa trong chương 8. */
export const ON = {
  force: 0xc8553d,       // lực: đỏ gạch
  react: 0x9c3b6e,       // phản lực (định luật III): mận
  vel: 0x2f6fb0,         // vận tốc: xanh
  acc: 0xe0892a,         // gia tốc: cam (khác lực)
  accR: 0xd2452e,        // gia tốc hướng tâm / gia tốc dao động: đỏ
  wt: 0x2f7fc1, wd: 0xd2452e, w: 0xe0a92a, loss: 0x8d8a82, elec: 0xd9a441,
  glider: 0x26969c, cream: 0xe7dfcc, alu: 0xb9bec4, dark: 0x34302d, wood: 0xa8743f, rope: 0xd8c9a3,
  x: 0x2f5a9a, v: 0x3f9a5c, a: 0xd2452e,  // ba đồ thị x, v, a (8.11)
};

/* ---------- Biểu tượng nút riêng (SVG nét, cùng kiểu icons.js) ---------- */
const S = (body) => `<svg class="vl-ic" viewBox="0 0 24 24" width="1.15em" height="1.15em" aria-hidden="true" style="vertical-align:-0.22em;margin-right:0.4em;flex:none" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const MY = {
  cart: S('<rect x="4" y="8" width="13" height="7" rx="1.5"/><circle cx="7.5" cy="17.5" r="1.6"/><circle cx="13.5" cy="17.5" r="1.6"/><path d="M17 11.5h4M19 9.5l2 2-2 2"/>'),
  spring: S('<path d="M3 12h2l1.5-4 2 8 2-8 2 8 2-8 2 8 1.5-4H21"/>'),
  weight: S('<path d="M9 7a3 3 0 1 1 6 0"/><path d="M6.5 9h11l2 11h-15z"/>'),
  crate: S('<rect x="4" y="7" width="16" height="12" rx="1.2"/><path d="M4 11h16M4 15h16M9 7v12M15 7v12"/>'),
  fan: S('<circle cx="12" cy="10" r="1.6"/><path d="M12 8.4c0-4 4-5 4-2s-2 3.6-4 3.6M13.4 10.8c3.4 2 2.5 6 .4 4.2s-2.3-3.6-1.8-5M10.6 10.6c-3.4 2-6.3-.9-3.8-2.1s3.8.3 5.2 1.5"/><path d="M12 12v7M8 20h8"/>'),
  flash: S('<path d="M13 3 6 13.5h5L10 21l8-11h-5.5z"/>'),
  dam: S('<path d="M3 20h18"/><path d="M5 20V9l4-2v13"/><path d="M9 11h11M9 15h11"/><path d="M12 11c1 1.3 1 2.7 0 4M16 11c1 1.3 1 2.7 0 4"/>'),
  ruler: S('<rect x="3" y="8" width="18" height="8" rx="1.2"/><path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4"/>'),
  pen: S('<path d="M15.5 4.5 19.5 8.5 9 19H5v-4z"/><path d="M13 7l4 4"/>'),
  dial: S('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 12l5-5.5"/><path d="M12 6.5A5.5 5.5 0 0 1 17.5 12" stroke-dasharray="2 2"/>'),
  drop: S('<circle cx="12" cy="6" r="2.6"/><path d="M12 10v8M9 15.5l3 3 3-3"/><path d="M5 21h14"/>'),
  pause: S('<rect x="7" y="5.5" width="3.2" height="13" rx="1"/><rect x="13.8" y="5.5" width="3.2" height="13" rx="1"/>'),
  reset: S('<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>'),
  car: S('<path d="M3.5 15v-3l2.5-4h9l3 4h2v3z"/><circle cx="7.5" cy="16" r="1.8"/><circle cx="16.5" cy="16" r="1.8"/>'),
  sunrise: S('<path d="M4 18h16"/><path d="M7 18a5 5 0 0 1 10 0"/>'),
};
/** Nhãn nút: biểu tượng riêng của chương 8 hoặc của icons.js. */
export const oic = (name, text = '') => (MY[name] ? `${MY[name]}${text ? `<span>${text}</span>` : ''}` : ic(name, text));

/* ---------- Âm thanh (WebAudio, tôn trọng nút tắt tiếng của sách) ---------- */
const AC = () => sound.ctx();
function tone({ f0, f1 = f0, dur = 0.12, type = 'sine', vol = 0.04, at = 0 }) {
  const a = AC(); if (!a) return;
  const t = a.currentTime + at, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur * 0.85);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.03);
}
function noise({ dur = 0.2, f = 1200, q = 1, vol = 0.12, type = 'bandpass' }) {
  const a = AC(); if (!a) return;
  const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = a.createBufferSource(); s.buffer = b;
  const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = a.createGain(), t = a.currentTime; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(a.destination); s.start();
}
export const so = {
  click() { noise({ dur: 0.05, f: 2400, q: 2, vol: 0.2 }); tone({ f0: 180, f1: 90, dur: 0.06, type: 'square', vol: 0.02 }); },
  boing() { tone({ f0: 320, f1: 140, dur: 0.35, type: 'triangle', vol: 0.05 }); tone({ f0: 640, f1: 300, dur: 0.2, vol: 0.015 }); },
  thud() { tone({ f0: 120, f1: 45, dur: 0.25, vol: 0.09 }); noise({ dur: 0.12, f: 400, q: 0.7, vol: 0.15, type: 'lowpass' }); },
  clack() { noise({ dur: 0.04, f: 3200, q: 3, vol: 0.18 }); },
  beep(f = 1500) { tone({ f0: f, dur: 0.08, type: 'square', vol: 0.022 }); },
  done() { tone({ f0: 880, dur: 0.12, vol: 0.04 }); tone({ f0: 1320, dur: 0.22, vol: 0.035, at: 0.1 }); },
  tick() { tone({ f0: 1900, f1: 1200, dur: 0.02, type: 'square', vol: 0.02 }); },
  flash() { noise({ dur: 0.03, f: 5000, q: 1, vol: 0.06, type: 'highpass' }); },
  select(f = 660) { tone({ f0: f, f1: f * 1.5, dur: 0.12, type: 'triangle', vol: 0.03 }); },
  /** Tiếng kéo dài: { set(vol), freq(f), stop() } — tự tắt khi lật trang / tắt tiếng. */
  hum(ctx, { f = 110, type = 'sawtooth', vol = 0.025, noiseK = 0, lp = 900 } = {}) {
    const a = AC(); if (!a) return { set() {}, freq() {}, stop() {} };
    const out = a.createGain(); out.gain.value = 0.0001;
    const fl = a.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; fl.connect(out).connect(a.destination);
    const o = a.createOscillator(); o.type = type; o.frequency.value = f; o.connect(fl); o.start();
    const nodes = [o];
    if (noiseK > 0) {
      const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const s = a.createBufferSource(); s.buffer = b; s.loop = true; const g = a.createGain(); g.gain.value = noiseK; s.connect(g).connect(fl); s.start(); nodes.push(s);
    }
    let alive = true;
    out.gain.setTargetAtTime(vol, a.currentTime, 0.08);
    const stop = () => {
      if (!alive) return; alive = false; clearInterval(iv);
      out.gain.setTargetAtTime(0.0001, a.currentTime, 0.08);
      setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch { /* đã dừng */ } }), 400);
    };
    const iv = setInterval(() => { if (!ctx?.alive || sound.muted) stop(); }, 250);
    return {
      set(v) { if (alive) out.gain.setTargetAtTime(Math.max(0.0001, v), a.currentTime, 0.1); },
      freq(v) { if (alive) o.frequency.setTargetAtTime(v, a.currentTime, 0.1); },
      stop,
    };
  },
};

/* ---------- Khối tiện ích ---------- */
/** Hộp bo góc có TÂM ở gốc (khác rbox: đáy ở gốc). */
export function cbox(w, h, d, r, hex, o = {}) {
  return solid(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2) * 0.999), hex, o);
}
/** Trụ đứng (tâm đáy ở gốc) — gọn hơn disc cho chi tiết nhỏ. */
const cyl = (r, h, hex, o = {}) => disc(r, h, hex, { seg: 18, bevel: Math.min(r, h) * 0.2, ...o });
/** Vít đầu tròn nhìn từ trước (mặt +z). */
function screwHead(r = 0.014, hex = 0x8a9098) { const s = disc(r, 0.008, hex, { seg: 12, edge: false, crease: 0, shadow: false }); s.rotation.x = Math.PI / 2; return s; }
/** Tấm mặt in canvas hướng +z (đặt sát mặt trước). */
export function face(w, h, px, draw) { return panelMesh(w, h, px, draw); }

/** Lò xo xoắn dọc trục x từ 0 tới 1 (setLen(L) đổi chiều dài thật bằng scale.x). */
export function coilSpring({ r = 0.06, wire = 0.009, turns = 14, hex = 0x9aa1a8 } = {}) {
  class Helix extends THREE.Curve {
    getPoint(t, out = new THREE.Vector3()) {
      const a = t * turns * Math.PI * 2;
      return out.set(t, r * Math.sin(a), r * Math.cos(a));
    }
  }
  const geo = new THREE.TubeGeometry(new Helix(), turns * 24, wire, 8, false);
  const m = solid(geo, hex, { crease: 0, shadow: true });
  const g = new THREE.Group(); g.add(m);
  g.setLen = (L) => { m.scale.x = Math.max(0.02, L); };
  return g;
}

/** Mũi tên phẳng nổi (vectơ) đặt giữa hai điểm, màu c; set(from, to) cập nhật. Ẩn khi quá ngắn. */
export function vec(hex, { r = 0.022, head = 0.11 } = {}) {
  const a = arrow(hex, { r, head, len: 0.5 });
  a.renderOrder = 6;
  a.set = (from, to) => {
    const d = to.clone().sub(from), l = d.length();
    if (l < 0.03) { a.visible = false; return; }
    a.visible = true; a.aim(from, d, l);
  };
  return a;
}

/* ===================================================================================================
 *  CƠ HỌC: ray đệm khí, xe trượt, cổng quang, đồng hồ đo thời gian, lực kế, máy thổi khí, tời
 * =================================================================================================== */

/** Ray đệm khí nằm dọc trục x (dài L). Đỉnh sống ray ở y = top. Có chân chỉnh thăng bằng, thước m, đầu chặn, ống dẫn khí. */
export function airTrack({ L = 4.4, H0 = 0.16, scaleM = 1.8 } = {}) {
  const obj = new THREE.Group();
  // dầm đỡ thép + thước in mặt trước
  const beam = rbox(L - 0.1, 0.07, 0.11, 0.015, 0x6c737b); beam.position.y = H0 - 0.07; obj.add(beam);
  const rul = face(L - 0.3, 0.052, 2400, (g, w, h) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'center';
    const n = Math.round(scaleM * 100);
    for (let i = 0; i <= n; i++) {
      const x = 10 + ((w - 90) * i) / n, big = i % 10 === 0, mid = i % 5 === 0;
      g.lineWidth = big ? 3 : 1.5; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, big ? h * 0.5 : mid ? h * 0.36 : h * 0.22); g.stroke();
      if (big) { g.font = `700 ${h * 0.34}px ${MONO}`; g.fillText((i / 100).toFixed(1).replace('.', ','), x, h * 0.9); }
    }
    g.font = `italic 700 ${h * 0.34}px ${SANS}`; g.textAlign = 'right'; g.fillText('m', w - 8, h * 0.9);
  });
  rul.position.set(0, H0 - 0.035, 0.0565); obj.add(rul);
  // thân ray: biên dạng tam giác (sống ray) đùn dọc x
  const sh = new THREE.Shape();
  sh.moveTo(-0.09, 0); sh.lineTo(0.09, 0); sh.lineTo(0.09, 0.05); sh.lineTo(0, 0.14); sh.lineTo(-0.09, 0.05); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: L, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 });
  geo.translate(0, 0, -L / 2); geo.rotateY(Math.PI / 2);
  const body = solid(geo, ON.alu, { crease: 30 }); body.position.y = H0; obj.add(body);
  // lỗ phun khí trên hai mặt nghiêng
  const holeGeo = new THREE.CircleGeometry(0.0085, 10);
  const holes = new THREE.InstancedMesh(holeGeo, new THREE.MeshBasicMaterial({ color: 0x3c4046 }), 2 * 44);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  let k = 0;
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 44; i++) {
      const x = -L / 2 + 0.12 + ((L - 0.24) * i) / 43;
      e.set(-s * Math.PI / 4 - Math.PI / 2 * 0, 0, 0);
      // pháp tuyến mặt nghiêng: (0, 0.707, s·0.707)
      q.setFromUnitVectors(V(0, 0, 1), V(0, 0.7071, s * 0.7071));
      m4.compose(V(x, H0 + 0.095 + 0.0015, s * 0.045 + s * 0.0015), q, V(1, 1, 1));
      holes.setMatrixAt(k++, m4);
    }
  });
  holes.raycast = () => {}; obj.add(holes);
  // chân đỡ chữ T có vít chỉnh thăng bằng
  [-1, 1].forEach((s) => {
    const x = s * (L / 2 - 0.45);
    const foot = rbox(0.1, 0.025, 0.5, 0.01, 0x4a4f57); foot.position.set(x, 0, 0); obj.add(foot);
    const up = rbox(0.07, H0 - 0.095, 0.07, 0.01, 0x5a6068); up.position.set(x, 0.025, 0); obj.add(up);
    [-0.2, 0.2].forEach((z) => { const sc = cyl(0.022, 0.03, 0x2a2725); sc.position.set(x, -0.005, z); obj.add(sc); });
  });
  // đầu chặn có đệm cao su
  [-1, 1].forEach((s) => {
    const blk = rbox(0.06, 0.2, 0.2, 0.015, 0x4a4f57); blk.position.set(s * (L / 2 + 0.02), H0 - 0.07, 0); obj.add(blk);
    const pad = disc(0.035, 0.03, 0x2a2725, { seg: 16 }); pad.rotation.z = s * Math.PI / 2; pad.position.set(s * (L / 2 - 0.01), H0 + 0.11, 0); obj.add(pad);
  });
  // ống dẫn khí vào ở đầu trái (mặt sau)
  const noz = disc(0.03, 0.08, 0x5a6068, { seg: 16 }); noz.rotation.x = Math.PI / 2; noz.position.set(-L / 2 + 0.12, H0 + 0.03, -0.17); obj.add(noz);
  return { obj, top: H0 + 0.14, slopeY: H0 + 0.095, L, inlet: V(-L / 2 + 0.12, H0 + 0.03, -0.21) };
}

/** Máy thổi khí để bàn (cấp khí cho ray): vỏ kem, khe gió, công tắc, đèn, cửa ra. outlet = điểm nối ống (cục bộ). */
export function blower() {
  const obj = new THREE.Group();
  const body = rbox(0.62, 0.36, 0.4, 0.05, ON.cream); obj.add(body);
  for (let i = 0; i < 6; i++) { const v = rbox(0.4, 0.012, 0.005, 0.004, 0x8d8a82, { crease: 0, edge: false, shadow: false }); v.position.set(-0.03, 0.08 + i * 0.04, 0.201); obj.add(v); }
  const sw = rbox(0.06, 0.08, 0.03, 0.01, ON.dark, { crease: 0 }); sw.position.set(0.22, 0.14, 0.2); obj.add(sw);
  const lamp = disc(0.018, 0.016, 0x4f9a5b, { seg: 12, crease: 0 }); lamp.rotation.x = Math.PI / 2; lamp.position.set(0.22, 0.27, 0.2); obj.add(lamp);
  const out = disc(0.045, 0.1, 0x5a6068, { seg: 18 }); out.rotation.z = Math.PI / 2; out.position.set(-0.31, 0.2, 0); obj.add(out);
  const t = decal('MÁY THỔI KHÍ', { h: 0.032, color: '#4a4f57', weight: 800 }); t.position.set(-0.03, 0.32, 0.202); obj.add(t);
  [-0.22, 0.22].forEach((x) => { const f = rbox(0.1, 0.02, 0.34, 0.008, ON.dark, { crease: 0 }); f.position.set(x, -0.01, 0); obj.add(f); });
  obj.position.y = 0.01;
  const lampMat = lamp.material;
  return { obj, outlet: V(-0.4, 0.2, 0), on(v) { lamp.visible = true; lamp.scale.setScalar(v ? 1.15 : 1); } , lampMat };
}

/**
 * Xe trượt đệm khí (ôm sống ray) — gốc tại tâm đáy xe trên sống ray (đặt obj.position.y = track.slopeY − 0.095 + H0… dùng place()).
 * setMass(n): số đĩa gia trọng trên hai chốt (0…4). Có cờ chắn sáng, móc trước.
 */
export function glider({ Lg = 0.52, hex = ON.glider, flag = true } = {}) {
  const obj = new THREE.Group();
  [-1, 1].forEach((s) => {
    const pl = cbox(Lg, 0.02, 0.15, 0.008, hex); pl.rotation.x = -s * Math.PI / 4;
    pl.position.set(0, 0.0965, -s * 0.0565); obj.add(pl);
  });
  const topPl = cbox(Lg, 0.025, 0.06, 0.008, hex); topPl.position.set(0, 0.158, 0); obj.add(topPl);
  // đầu xe bịt hai mặt (tấm tam giác)
  [-1, 1].forEach((s) => {
    const tri = new THREE.Shape(); tri.moveTo(-0.115, 0.04); tri.lineTo(0.115, 0.04); tri.lineTo(0, 0.17); tri.closePath();
    const g = new THREE.ExtrudeGeometry(tri, { depth: 0.012, bevelEnabled: false }); g.rotateY(Math.PI / 2); g.translate(s * Lg / 2 - (s > 0 ? 0 : 0.012), 0, 0);
    const endP = solid(g, css(hex) ? hex : hex, { crease: 20 }); obj.add(endP);
  });
  // chốt gia trọng + đĩa
  const pegs = [];
  [-1, 1].forEach((s) => {
    const peg = cyl(0.012, 0.16, P.steel); peg.position.set(s * Lg * 0.3, 0.17, 0); obj.add(peg);
    const stack = new THREE.Group(); stack.position.set(s * Lg * 0.3, 0.17, 0); obj.add(stack);
    for (let i = 0; i < 4; i++) {
      const d = disc(0.055, 0.026, P.brass, { seg: 24 }); d.position.y = i * 0.03; stack.add(d);
      const slot = rbox(0.06, 0.027, 0.012, 0.004, 0x8a6b2d, { crease: 0, edge: false, shadow: false }); slot.position.set(0.03, i * 0.03 - 0.0005, 0); stack.add(slot);
      d.visible = slot.visible = false; pegs.push([d, slot]);
    }
  });
  // cờ chắn sáng
  let fl = null;
  if (flag) { fl = rbox(0.1, 0.13, 0.008, 0.004, ON.dark, { crease: 0 }); fl.position.set(0, 0.17, 0); obj.add(fl); }
  // móc trước
  const hook = new THREE.Group(); hook.position.set(Lg / 2 + 0.012, 0.13, 0); obj.add(hook);
  const hr = rodX(0.05, 0.008, P.steel); hr.position.x = 0.025; hook.add(hr);
  const eye = solid(new THREE.TorusGeometry(0.02, 0.006, 8, 18), P.steel, { crease: 0 }); eye.position.x = 0.068; hook.add(eye);
  return {
    obj, Lg, hook: V(Lg / 2 + 0.09, 0.13, 0), back: V(-Lg / 2 - 0.012, 0.13, 0),
    setMass(n) { pegs.forEach(([d, s], i) => { const on = (i % 4) < n; d.visible = s.visible = on; }); },
  };
}

/** Cổng quang: chân đế đặt sau ray, cột đứng, tay ngang, đầu chữ U úp xuống quanh đường đi của cờ chắn sáng. */
export function photoGate({ yHead = 0.44, zBack = -0.34 } = {}) {
  const obj = new THREE.Group();
  const base = rbox(0.18, 0.03, 0.18, 0.012, ON.dark); base.position.set(0, 0, zBack); obj.add(base);
  const pole = cyl(0.016, yHead + 0.08, P.steel); pole.position.set(0, 0.03, zBack); obj.add(pole);
  const clamp = cbox(0.05, 0.05, 0.05, 0.01, ON.dark); clamp.position.set(0, yHead + 0.08, zBack); obj.add(clamp);
  const arm = cbox(0.03, 0.03, -zBack + 0.06, 0.008, P.steel); arm.position.set(0, yHead + 0.08, zBack / 2 + 0.03); obj.add(arm);
  const head = new THREE.Group(); head.position.set(0, yHead, 0.0); obj.add(head);
  const bridge = cbox(0.07, 0.04, 0.2, 0.012, 0x2f3236); bridge.position.y = 0.1; head.add(bridge);
  [-1, 1].forEach((s) => { const prong = cbox(0.07, 0.16, 0.035, 0.012, 0x2f3236); prong.position.set(0, 0.02, s * 0.08); head.add(prong); });
  const led = disc(0.012, 0.01, 0xd8463a, { seg: 10, crease: 0 }); led.rotation.x = Math.PI / 2; led.position.set(0, 0.07, 0.098); head.add(led);
  const gl = glow('#ff6a4a', 0.16); gl.position.set(0, 0.07, 0.11); head.add(gl);
  // điểm ra dây ở chân đế (mặt sau)
  return { obj, cable: V(0, 0.03, zBack - 0.09), blink(k) { gl.set(k); } };
}

/** Đồng hồ đo thời gian hiện số: vỏ kem, 2 màn hình, ổ cắm A/B, nút. Mặt trước +z. */
export function timerBox({ title = 'ĐỒNG HỒ ĐO THỜI GIAN HIỆN SỐ' } = {}) {
  const obj = new THREE.Group();
  const W = 1.0, H = 0.36, D = 0.42;
  const body = rbox(W, H, D, 0.04, ON.cream); obj.add(body);
  const pan = face(W - 0.06, H - 0.06, 900, (g, w, h) => {
    g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a4f57'; g.font = `800 26px ${SANS}`; g.fillText(title, 22, 34);
    g.font = `700 20px ${SANS}`; g.fillStyle = '#7a7d82'; g.textAlign = 'center';
    g.fillText('A', 804, 268); g.fillText('B', 871, 268); g.fillText('RESET', 718, 268);
  });
  pan.position.set(0, H / 2, D / 2 + 0.002); obj.add(pan);
  const l1 = lcdPlate(0.36, 0.11), l2 = lcdPlate(0.36, 0.11);
  l1.position.set(-0.26, 0.19, D / 2 + 0.005); l2.position.set(0.14, 0.19, D / 2 + 0.005); obj.add(l1, l2);
  [0.37, 0.44].forEach((x) => { const s = disc(0.022, 0.02, 0x2a2725, { seg: 14 }); s.rotation.x = Math.PI / 2; s.position.set(x, 0.1, D / 2); obj.add(s); });
  const rb = disc(0.02, 0.02, 0xc8553d, { seg: 14 }); rb.rotation.x = Math.PI / 2; rb.position.set(0.28, 0.1, D / 2); obj.add(rb);
  return { obj, l1, l2, inA: V(0.37, 0.1, D / 2 + 0.02), inB: V(0.44, 0.1, D / 2 + 0.02) };
}

/** Lực kế điện tử nhỏ: hộp xanh, màn hình hướng +z, móc ở hai đầu (trục x). show(text). */
export function forceSensor() {
  const obj = new THREE.Group();
  const body = cbox(0.26, 0.12, 0.12, 0.025, 0x2f6fa8); obj.add(body);
  const scr = lcdPlate(0.17, 0.065); scr.position.set(-0.01, 0.005, 0.0605); obj.add(scr);
  const t = decal('LỰC KẾ', { h: 0.018, color: '#e4ecf3', weight: 800 }); t.position.set(-0.01, 0.047, 0.061); obj.add(t);
  [-1, 1].forEach((s) => {
    const r = rodX(0.06, 0.007, P.steel); r.position.x = s * 0.16; obj.add(r);
    const e = solid(new THREE.TorusGeometry(0.018, 0.005, 8, 16), P.steel, { crease: 0 }); e.position.x = s * 0.205; obj.add(e);
  });
  return { obj, show: (s) => scr.show(s), ends: [V(-0.225, 0, 0), V(0.225, 0, 0)] };
}

/** Tời điện có bộ điều khiển lực: đế, mô-tơ có cánh tản nhiệt, hộp số, tang quấn dây (trục z), hộp điều khiển + núm. */
export function winch({ title = 'TỜI ĐIỆN' } = {}) {
  const obj = new THREE.Group();
  const base = rbox(0.5, 0.04, 0.46, 0.015, 0x4a4f57); obj.add(base);
  const mot = disc(0.1, 0.26, 0x5d7c99, { seg: 24 }); mot.rotation.x = Math.PI / 2; mot.position.set(0.1, 0.16, -0.06); obj.add(mot);
  for (let i = 0; i < 5; i++) { const f = disc(0.112, 0.01, 0x4f6b85, { seg: 24, crease: 0, edge: false }); f.rotation.x = Math.PI / 2; f.position.set(0.1, 0.16, -0.17 + i * 0.045); obj.add(f); }
  const gb = rbox(0.18, 0.2, 0.12, 0.02, 0x6c737b); gb.position.set(0.1, 0.04, 0.12); obj.add(gb);
  const drum = new THREE.Group(); drum.position.set(-0.12, 0.16, 0.02); obj.add(drum);
  const core = disc(0.06, 0.24, 0xc9b98f, { seg: 24 }); core.rotation.x = Math.PI / 2; core.position.z = -0.12; drum.add(core);
  [-0.13, 0.13].forEach((z) => { const fl = disc(0.1, 0.02, 0x6c737b, { seg: 24 }); fl.rotation.x = Math.PI / 2; fl.position.z = z - 0.01; drum.add(fl); });
  const mark = rbox(0.02, 0.1, 0.022, 0.005, 0xc8553d, { crease: 0, edge: false }); mark.position.set(0, 0.03, 0.123); drum.add(mark);
  [-1, 1].forEach((s) => { const sup = rbox(0.04, 0.2, 0.04, 0.008, 0x4a4f57); sup.position.set(-0.12, 0.04, s * 0.17); obj.add(sup); });
  const box = rbox(0.18, 0.16, 0.1, 0.02, ON.cream); box.position.set(0.12, 0.04, 0.17); obj.add(box);
  const k = knob(0.035); k.position.set(0.12, 0.13, 0.225); obj.add(k);
  const scr = lcdPlate(0.12, 0.04); scr.position.set(0.12, 0.175, 0.221); obj.add(scr);
  const t = decal(title, { h: 0.024, color: '#e4ecf3', weight: 800 }); t.position.set(0.1, 0.24, -0.02); t.rotation.x = -Math.PI / 2; obj.add(t);
  return {
    obj, drum, knob: k, screen: scr,
    rope: V(-0.12, 0.16 + 0.065, 0.02),     // đỉnh tang (dây rời tang ở đây)
    spin(da) { drum.rotation.z += da; },
  };
}

/** Thùng hàng gỗ có nẹp góc, ván ngang, quai dây phía trước (+x). hook = điểm buộc dây (cục bộ). */
export function crate({ w = 0.6, h = 0.46, d = 0.5 } = {}) {
  const obj = new THREE.Group();
  const core = rbox(w - 0.04, h - 0.04, d - 0.04, 0.01, 0xb98a52); core.position.y = 0.02; obj.add(core);
  // ván ngang + nẹp
  for (let i = 0; i < 3; i++) {
    const y = 0.03 + i * (h - 0.06) / 2.6;
    [[0, d / 2 - 0.005, w - 0.06, 0.012], [0, -d / 2 + 0.005, w - 0.06, 0.012]].forEach(([x, z, ww]) => { const pl = rbox(ww, 0.1, 0.014, 0.006, 0xa8743f, { crease: 0 }); pl.position.set(x, y, z); obj.add(pl); });
  }
  const edges = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  edges.forEach(([sx, sz]) => { const p = rbox(0.06, h, 0.06, 0.01, 0x7a5432); p.position.set(sx * (w / 2 - 0.03), 0, sz * (d / 2 - 0.03)); obj.add(p); });
  [0, h - 0.05].forEach((y) => [-1, 1].forEach((sz) => { const b = rbox(w, 0.05, 0.05, 0.01, 0x7a5432); b.position.set(0, y, sz * (d / 2 - 0.025)); obj.add(b); }));
  const diag = cbox(Math.hypot(w, h) - 0.12, 0.05, 0.014, 0.006, 0x8f6338); diag.rotation.z = Math.atan2(h, w); diag.position.set(0, h / 2, d / 2 + 0.004); obj.add(diag);
  const stamp = decal('HÀNG', { h: 0.05, color: '#5a3a1c', weight: 900 }); stamp.position.set(0, h * 0.73, d / 2 + 0.012); obj.add(stamp);
  // vòng buộc dây ở mặt +x
  const ring = solid(new THREE.TorusGeometry(0.03, 0.008, 8, 18), P.steel, { crease: 0 }); ring.rotation.y = Math.PI / 2; ring.position.set(w / 2 + 0.03, h * 0.42, 0); obj.add(ring);
  const plate = cbox(0.016, 0.08, 0.08, 0.006, P.steel); plate.position.set(w / 2 + 0.006, h * 0.42, 0); obj.add(plate);
  return { obj, hook: V(w / 2 + 0.055, h * 0.42, 0), w, h, d };
}

/** Lực kế lò xo treo (ống trong có vạch N, kim đỏ, móc dưới). Gốc ở móc treo trên cùng; ext = độ giãn hiển thị (0…1). */
export function springScale({ L = 0.62, maxN = 50 } = {}) {
  const obj = new THREE.Group();
  const top = solid(new THREE.TorusGeometry(0.03, 0.007, 8, 16), P.steel, { crease: 0 }); top.position.y = -0.03; obj.add(top);
  const tube = disc(0.045, L, 0xe8e2d2, { seg: 24, y0: -L - 0.06 }); obj.add(tube);
  const sc = face(0.07, L - 0.08, 200, (g, w, h) => {
    g.fillStyle = '#f6f2e6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'left';
    for (let i = 0; i <= 10; i++) { const y = 40 + ((h - 60) * i) / 10; g.lineWidth = i % 2 ? 3 : 6; g.beginPath(); g.moveTo(0, y); g.lineTo(i % 2 ? 36 : 64, y); g.stroke(); if (!(i % 2)) { g.font = `800 ${w * 0.4}px ${MONO}`; g.fillText(String((maxN * i) / 10), 72, y + 26); } }
    g.font = `italic 800 ${w * 0.36}px ${SANS}`; g.fillText('N', 70, 30);
  });
  sc.position.set(0, -0.06 - L / 2, 0.046); obj.add(sc);
  const ptr = cbox(0.06, 0.008, 0.012, 0.003, 0xc8553d, { crease: 0 }); obj.add(ptr);
  const rod = cyl(0.006, 0.2, P.steel); obj.add(rod);
  const hk = solid(new THREE.TorusGeometry(0.022, 0.006, 8, 16, Math.PI * 1.4), P.steel, { crease: 0 }); hk.rotation.z = Math.PI * 0.8; obj.add(hk);
  const set = (k) => {
    k = Math.max(0, Math.min(1, k));
    ptr.position.set(0, -0.06 - 0.04 - 0.02 - ((L - 0.08 - 0.06) * k), 0.052);
    const len = 0.06 + 0.12 * k;
    rod.position.y = -L - 0.06 - len; rod.scale.y = len / 0.2;
    hk.position.y = -L - 0.06 - len - 0.018;
  };
  set(0);
  return { obj, set, hookY: () => hk.position.y - 0.02 };
}

/** Giá treo chữ Γ: đế nặng, trụ đứng, tay ngang (dọc trục x ra +x). hang = điểm treo (cục bộ). */
export function gallows({ h = 1.9, reach = 0.7 } = {}) {
  const obj = new THREE.Group();
  const base = rbox(0.5, 0.05, 0.36, 0.02, 0x4a4f57); obj.add(base);
  const pole = cyl(0.025, h, P.steel); pole.position.y = 0.05; obj.add(pole);
  const cl = cbox(0.08, 0.08, 0.08, 0.012, ON.dark); cl.position.set(0, h - 0.02, 0); obj.add(cl);
  const arm = rodX(reach, 0.018, P.steel); arm.position.set(reach / 2, h - 0.02, 0); obj.add(arm);
  const hookB = cbox(0.04, 0.05, 0.04, 0.01, ON.dark); hookB.position.set(reach - 0.04, h - 0.05, 0); obj.add(hookB);
  return { obj, hang: V(reach - 0.04, h - 0.08, 0) };
}

/** Quả nặng có móc (kg ghi trên thân). Gốc ở móc trên. */
export function hangMass(label = '1 kg', { r = 0.1, h = 0.18, hex = 0x6c737b } = {}) {
  const obj = new THREE.Group();
  const hk = solid(new THREE.TorusGeometry(0.02, 0.006, 8, 16), P.steel, { crease: 0 }); hk.position.y = -0.02; obj.add(hk);
  const neck = cyl(0.012, 0.05, P.steel); neck.position.y = -0.09; obj.add(neck);
  const body = disc(r, h, hex, { seg: 28, y0: -h - 0.09 }); obj.add(body);
  const t = decal(label, { h: 0.05, color: '#f3efe4', weight: 900 }); t.position.set(0, -0.09 - h / 2, r + 0.002); obj.add(t);
  return { obj, bottom: -h - 0.09 };
}

/* ===================================================================================================
 *  NĂNG LƯỢNG: cột năng lượng 3D, tháp thả vật
 * =================================================================================================== */

/**
 * Bộ cột năng lượng đứng trên bục (mỗi cột một màu, vạch chia, nhãn tên ở chân, số ở đỉnh).
 * items: [{ name, color }]; set(values) với max cố định; maxH chiều cao cột đầy.
 */
export function energyBars({ items, max = 100, unit = 'J', maxH = 1.2, gap = 0.36, colW = 0.24, title = '' }) {
  const obj = new THREE.Group();
  const n = items.length, W = n * gap + 0.2;
  const plinth = rbox(W, 0.06, 0.42, 0.02, 0xd6cbb2); obj.add(plinth);
  // bảng chia phía sau
  const board = face(W, maxH + 0.16, 700, (g, w, h) => {
    g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h);
    const y0 = h - (h * 0.06) / (maxH + 0.16) * 0 - (h * 0.06) / (maxH + 0.16) - 2;
    g.strokeStyle = '#cfc5ae'; g.lineWidth = 2; g.fillStyle = '#5a5e64'; g.font = `700 ${h * 0.035}px ${MONO}`; g.textAlign = 'left';
    for (let i = 0; i <= 4; i++) { const y = y0 - ((h * maxH) / (maxH + 0.16)) * (i / 4); g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); g.fillText(String(Math.round((max * i) / 4)), 8, y - 6); }
    if (title) { g.fillStyle = '#2a2d33'; g.font = `800 ${h * 0.045}px ${SANS}`; g.textAlign = 'center'; g.fillText(title, w / 2, h * 0.055); }
  });
  board.position.set(0, 0.06 + (maxH + 0.16) / 2, -0.17); obj.add(board);
  const frame = rbox(W + 0.04, maxH + 0.2, 0.03, 0.012, 0x8f7a5a); frame.position.set(0, 0.04, -0.19); obj.add(frame);
  const bars = items.map((it, i) => {
    const x = -((n - 1) * gap) / 2 + i * gap;
    const sleeve = rbox(colW + 0.04, maxH + 0.02, colW + 0.04, 0.02, P.acrylic, { opacity: 0.22, shadow: false }); sleeve.position.set(x, 0.06, 0); sleeve.material.depthWrite = false; obj.add(sleeve);
    const geo = new RoundedBoxGeometry(colW, 1, colW, 2, 0.02); geo.translate(0, 0.5, 0);
    const col = solid(geo, it.color, { crease: 0 }); col.position.set(x, 0.06, 0); col.scale.y = 0.001; obj.add(col);
    const nm = decal(it.name, { h: 0.045, color: css(it.color, 0, 0.25), weight: 900, italic: true }); nm.position.set(x, 0.033, 0.212); obj.add(nm);
    return { col, x };
  });
  const labels = items.map((it, i) => { const t = new THREE.Group(); t.position.set(bars[i].x, 0.1, 0.0); obj.add(t); return t; });
  return {
    obj, bars, labels, maxH, top: (i) => V(bars[i].x, 0.06 + Math.max(0.001, bars[i].col.scale.y) + 0.02, 0),
    set(vals) { vals.forEach((v, i) => { const h = Math.max(0.001, (Math.min(max * 1.05, Math.max(0, v)) / max) * maxH); bars[i].col.scale.y = h; bars[i].col.visible = h > 0.002; }); },
  };
}

/* ===================================================================================================
 *  CHUYỂN ĐỘNG TRÒN: quạt bàn, đèn chớp, máy đo tốc độ quay
 * =================================================================================================== */

/**
 * Quạt bàn lớn quay quanh trục z (mặt cánh hướng về người xem): đế tròn, thân, hộp mô-tơ, 3 cánh, lồng bảo vệ thưa, chấm sơn đỏ trên một cánh.
 * Gốc ở đáy; hub = tâm cánh (cục bộ). rotor.rotation.z = góc quay. setDot(r) đặt chấm sơn cách trục r (đơn vị cảnh).
 */
export function deskFan({ R = 0.95, hub = 1.25 } = {}) {
  const obj = new THREE.Group();
  const base = disc(0.42, 0.08, 0x5a6068, { seg: 40 }); obj.add(base);
  const btns = [0, 1, 2].map((i) => { const b = rbox(0.07, 0.03, 0.05, 0.01, i ? ON.cream : 0xc8553d, { crease: 0 }); b.position.set(-0.12 + i * 0.09, 0.08, 0.27); obj.add(b); return b; });
  const lcd = lcdPlate(0.26, 0.07); lcd.rotation.x = -0.9; lcd.position.set(0.14, 0.1, 0.3); obj.add(lcd);
  const pole = cyl(0.045, hub - 0.2, 0x8d949b); pole.position.set(0, 0.08, -0.12); obj.add(pole);
  const motor = disc(0.17, 0.34, 0x5a6068, { seg: 32 }); motor.rotation.x = Math.PI / 2; motor.position.set(0, hub, -0.48); obj.add(motor);
  const neck = cbox(0.1, 0.18, 0.12, 0.03, 0x5a6068); neck.position.set(0, hub - 0.14, -0.2); obj.add(neck);
  const rotor = new THREE.Group(); rotor.position.set(0, hub, -0.08); obj.add(rotor);
  const hubCap = disc(0.11, 0.09, 0x8d949b, { seg: 28, rTop: 0.07 }); hubCap.rotation.x = Math.PI / 2; rotor.add(hubCap);
  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0.08, -0.05); bladeShape.bezierCurveTo(0.4, -0.2, R * 0.9, -0.22, R, -0.06);
  bladeShape.bezierCurveTo(R * 1.02, 0.08, R * 0.8, 0.2, 0.5, 0.16); bladeShape.bezierCurveTo(0.3, 0.12, 0.12, 0.08, 0.08, 0.05); bladeShape.closePath();
  const bGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.012, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 1 });
  for (let i = 0; i < 3; i++) {
    const b = solid(bGeo, 0x7fa9c9, { crease: 30 }); const piv = new THREE.Group(); piv.rotation.z = (i * Math.PI * 2) / 3; b.rotation.x = 0.18; piv.add(b); rotor.add(piv);
  }
  const dot = disc(0.045, 0.012, 0xd2452e, { seg: 20 }); dot.rotation.x = Math.PI / 2; dot.position.set(0.6, 0, 0.03); rotor.add(dot);
  const dotRing = solid(new THREE.TorusGeometry(0.05, 0.006, 6, 20), 0xf3efe4, { crease: 0, edge: false }); dot.add(dotRing); dotRing.rotation.x = Math.PI / 2;
  // lồng bảo vệ: vành trước, vành sau, nan hướng tâm (thưa để thấy cánh)
  const ringF = solid(new THREE.TorusGeometry(R + 0.06, 0.012, 8, 80), 0xa9b0b8, { crease: 0 }); ringF.position.set(0, hub, 0.06); obj.add(ringF);
  const ringB = solid(new THREE.TorusGeometry(R + 0.06, 0.012, 8, 80), 0xa9b0b8, { crease: 0 }); ringB.position.set(0, hub, -0.3); obj.add(ringB);
  const badge = disc(0.1, 0.02, 0xa9b0b8, { seg: 24 }); badge.rotation.x = Math.PI / 2; badge.position.set(0, hub, 0.07); obj.add(badge);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const sp = cbox(R - 0.06, 0.008, 0.008, 0.003, 0xa9b0b8, { crease: 0, edge: false, shadow: false }); sp.rotation.z = a; sp.position.set(Math.cos(a) * (R / 2 + 0.07), hub + Math.sin(a) * (R / 2 + 0.07), 0.062); obj.add(sp);
    const side = cbox(0.008, 0.008, 0.36, 0.003, 0xa9b0b8, { crease: 0, edge: false, shadow: false }); side.position.set(Math.cos(a) * (R + 0.06), hub + Math.sin(a) * (R + 0.06), -0.12); obj.add(side);
  }
  const name = decal('QUẠT BÀN', { h: 0.045, color: '#e9e4d8', weight: 800 }); name.rotation.x = -Math.PI / 2; name.position.set(-0.12, 0.081, 0.12); obj.add(name);
  return {
    obj, rotor, dot, lcd, hub: V(0, hub, 0.03), R,
    setDot(r) { dot.position.x = r; },
  };
}

/** Đèn chớp (stroboscope): hộp trên chân, chóa tròn hướng +z, ống xenon; flash() loé sáng. */
export function strobe() {
  const obj = new THREE.Group();
  const base = rbox(0.26, 0.03, 0.24, 0.01, ON.dark); obj.add(base);
  const pole = cyl(0.015, 0.5, P.steel); pole.position.y = 0.03; obj.add(pole);
  const head = new THREE.Group(); head.position.y = 0.6; obj.add(head);
  const box = cbox(0.3, 0.2, 0.18, 0.03, 0x4a4f57); head.add(box);
  const refl = disc(0.08, 0.04, 0xd6dbe0, { seg: 24, rTop: 0.07 }); refl.rotation.x = Math.PI / 2; refl.position.set(-0.04, 0, 0.09); head.add(refl);
  const tubeL = rodX(0.12, 0.012, 0xf3efe4); tubeL.position.set(-0.04, 0, 0.13); head.add(tubeL);
  const k = knob(0.025); k.position.set(0.1, 0.03, 0.09); head.add(k);
  const scr = lcdPlate(0.08, 0.035); scr.position.set(0.1, -0.05, 0.091); head.add(scr);
  const gl = glow('#e8f2ff', 1.1); gl.position.set(-0.04, 0, 0.2); head.add(gl);
  const t = decal('ĐÈN CHỚP', { h: 0.024, color: '#e4ecf3', weight: 800 }); t.position.set(0, 0.08, 0.091); head.add(t);
  let k0 = 0;
  return { obj, head, screen: scr, flash() { k0 = 1; }, update(dt) { k0 = Math.max(0, k0 - dt * 9); gl.set(k0); } };
}

/** Máy đo tốc độ quay cầm tay (laser) trên giá ba chân nhỏ, LCD hướng +z, tia đỏ tới điểm `to` (toạ độ cục bộ cha). */
export function tachometer() {
  const obj = new THREE.Group();
  [0, 1, 2].forEach((i) => { const a = (i / 3) * Math.PI * 2 + 0.5; const l = cbox(0.012, 0.42, 0.012, 0.004, 0x2a2725); l.position.set(Math.cos(a) * 0.08, 0.2, Math.sin(a) * 0.08); l.rotation.set(Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); obj.add(l); });
  const gun = new THREE.Group(); gun.position.y = 0.44; obj.add(gun);
  const body = cbox(0.11, 0.1, 0.26, 0.03, 0xd9a441); gun.add(body);
  const grip = cbox(0.08, 0.16, 0.07, 0.025, 0x2a2725); grip.position.set(0, -0.1, 0.06); grip.rotation.x = 0.3; gun.add(grip);
  const scr = lcdPlate(0.09, 0.05); scr.position.set(0, 0.051, 0.03); scr.rotation.x = -Math.PI / 2 + 0.4; gun.add(scr);
  const scr2 = lcdPlate(0.09, 0.05); scr2.position.set(0, 0.01, 0.131); gun.add(scr2);
  const lens = disc(0.025, 0.02, 0x2a2725, { seg: 16 }); lens.rotation.x = -Math.PI / 2; lens.position.set(0, 0, -0.14); gun.add(lens);
  const dbox = rbox(0.32, 0.15, 0.1, 0.02, 0x2a2725); dbox.position.set(0, 0, 0.2); obj.add(dbox);
  const scr3 = lcdPlate(0.26, 0.09); scr3.position.set(0, 0.078, 0.252); obj.add(scr3);
  const dl = decal('vòng/phút', { h: 0.022, color: '#d8d2c4', weight: 700 }); dl.position.set(0, 0.018, 0.252); obj.add(dl);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xff3a2a, transparent: true, opacity: 0.75, depthWrite: false });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6).translate(0, 0.5, 0), beamMat); beam.raycast = () => {}; obj.add(beam);
  return {
    obj, gun, show: (s) => { scr2.show(s); scr3.show(s); },
    aim(to) { // to: điểm đích trong hệ của obj
      const from = V(0, 0.44, 0); const d = to.clone().sub(from);
      gun.quaternion.setFromUnitVectors(V(0, 0, -1), d.clone().normalize());
      const tip = from.clone().add(d.clone().normalize().multiplyScalar(0.15));
      beam.position.copy(tip); beam.quaternion.setFromUnitVectors(V(0, 1, 0), d.clone().normalize()); beam.scale.y = Math.max(0.01, d.length() - 0.15);
    },
    laser(on) { beam.visible = on; },
  };
}

/* ===================================================================================================
 *  DAO ĐỘNG: con lắc lò xo nằm ngang trên ray, mâm vòng tròn lượng giác
 * =================================================================================================== */

/**
 * Con lắc lò xo NẰM NGANG: đế gỗ, ray thép đôi, tường chặn trái, lò xo, xe khối trên bánh xe, kim chỉ trên thước cm (số 0 = VTCB).
 * Gốc ở giữa đáy đế. len = chiều dài đế; xEq = vị trí VTCB (theo x cục bộ); u = đơn vị cảnh trên 1 cm; cmMax = nửa thước.
 * set(xCm) đặt li độ; block = nhóm khối (gắn mũi tên). blockTop = độ cao mặt trên khối.
 */
export function springOsc({ len = 3.4, xEq = 0.5, u = 0.12, cmMax = 6, blockW = 0.42, blockHex = 0xc8553d, rulerLabel = 'cm' } = {}) {
  const obj = new THREE.Group();
  const board = rbox(len, 0.06, 0.62, 0.02, ON.wood); obj.add(board);
  [-1, 1].forEach((s) => { const r = rodX(len - 0.2, 0.016, P.steel); r.position.set(0, 0.11, s * 0.12); obj.add(r); [-1, 1].forEach((e) => { const sp = rbox(0.05, 0.05, 0.05, 0.01, 0x4a4f57); sp.position.set(e * (len / 2 - 0.12), 0.06, s * 0.12); obj.add(sp); }); });
  // tường chặn trái
  const wallX = -len / 2 + 0.1;
  const wall = rbox(0.1, 0.5, 0.5, 0.02, 0x4a4f57); wall.position.set(wallX, 0.06, 0); obj.add(wall);
  [[-0.14, 0.42], [0.14, 0.42], [-0.14, 0.14], [0.14, 0.14]].forEach(([z, y]) => { const s = screwHead(); s.rotation.set(0, Math.PI / 2, 0); s.position.set(wallX + 0.052, 0.06 + y, z); obj.add(s); });
  // thước cm phía trước
  const rulW = 2 * cmMax * u + 0.2;
  const rul = rbox(rulW, 0.012, 0.13, 0.01, 0xf2ead6, { crease: 0 }); rul.position.set(xEq, 0.06, 0.24); obj.add(rul);
  const tick = flatRuler(rulW, 0.13, cmMax, rulerLabel); tick.position.set(xEq, 0.073, 0.24); obj.add(tick);
  // lò xo: từ tường tới mặt trái khối
  const sp = coilSpring({ r: 0.07, wire: 0.01, turns: 16 }); sp.position.set(wallX + 0.05, 0.26, 0); obj.add(sp);
  // khối
  const block = new THREE.Group(); obj.add(block);
  const body = rbox(blockW, 0.3, 0.36, 0.035, blockHex); body.position.y = 0.14; block.add(body);
  const lab = decal('m', { h: 0.12, color: '#f6efe2', weight: 900, italic: true }); lab.position.set(0, 0.29, 0.181); block.add(lab);
  [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { const w = disc(0.035, 0.03, ON.dark, { seg: 18 }); w.rotation.x = Math.PI / 2; w.position.set(sx * blockW * 0.3, 0.13, sz * 0.12 + sz * 0.02); block.add(w); }));
  const hook = cbox(0.04, 0.05, 0.05, 0.01, P.steel); hook.position.set(-blockW / 2 - 0.02, 0.26, 0); block.add(hook);
  // kim chỉ thước
  const ptr = new THREE.Group(); block.add(ptr);
  const pArm = cbox(0.012, 0.012, 0.2, 0.004, 0x2a2d33, { crease: 0 }); pArm.position.set(0, 0.11, 0.2); ptr.add(pArm);
  const tri = new THREE.Shape(); tri.moveTo(-0.025, 0); tri.lineTo(0.025, 0); tri.lineTo(0, -0.05); tri.closePath();
  const pTip = solid(new THREE.ExtrudeGeometry(tri, { depth: 0.006, bevelEnabled: false }), 0xc8553d, { crease: 0 }); pTip.rotation.x = -Math.PI / 2; pTip.position.set(0, 0.085, 0.3); ptr.add(pTip);
  const set = (xCm) => {
    const x = xEq + xCm * u;
    block.position.x = x;
    sp.setLen(Math.max(0.05, x - blockW / 2 - 0.04 - (wallX + 0.05)));
  };
  set(0);
  return { obj, block, set, xEq, u, blockTop: 0.44, blockW, wallX };
}
/** Thước cm in trên mặt ngang (−cmMax…cmMax, số 0 ở giữa). */
function flatRuler(w, d, cmMax, unit) {
  const px = 1600, H = Math.round((px * d) / w);
  const [c, g] = canvas2d(px, H);
  g.fillStyle = '#f2ead6'; g.fillRect(0, 0, px, H);
  const X = (cm) => px / 2 + (cm / cmMax) * (px / 2 - (px * 0.1) / w);
  g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'center';
  for (let mm = -cmMax * 10; mm <= cmMax * 10; mm++) {
    const x = X(mm / 10), big = mm % 10 === 0, mid = mm % 5 === 0;
    g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, big ? H * 0.42 : mid ? H * 0.3 : H * 0.17); g.stroke();
    if (big) { g.font = `700 ${H * 0.3}px ${MONO}`; const n = mm / 10; g.fillText(n === 0 ? '0' : (n < 0 ? '−' : '+') + Math.abs(n), x, H * 0.8); }
  }
  g.font = `italic 700 ${H * 0.26}px ${SANS}`; g.textAlign = 'right'; g.fillText(unit, px - 6, H * 0.8);
  g.fillStyle = '#2f6fb0'; g.font = `800 ${H * 0.2}px ${SANS}`; g.textAlign = 'center'; g.fillText('VTCB', X(0), H * 0.98 - 2);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2; m.raycast = () => {};
  return m;
}

/**
 * Mâm vòng tròn lượng giác đứng trên giá (mặt hướng +z): đĩa giấy canvas (vẽ lại bằng paint), kim quay 3D, hạt trượt trên trục x.
 * R = bán kính vòng (đơn vị cảnh). cy = độ cao tâm. setPhase(φ) xoay kim, hạt đặt tại hình chiếu.
 */
export function trigDial({ R = 0.78, cy = 1.15, px = 900 } = {}) {
  const obj = new THREE.Group();
  const base = rbox(1.2, 0.05, 0.5, 0.02, 0x4a4f57); obj.add(base);
  [-1, 1].forEach((s) => { const leg = cbox(0.05, cy + 0.1, 0.05, 0.01, P.steel); leg.position.set(s * 0.4, (cy + 0.1) / 2 + 0.05 - 0.1, -0.12); leg.rotation.x = 0.0; obj.add(leg); });
  const board = rbox(2 * R + 0.42, 2 * R + 0.42, 0.05, 0.04, 0x2f5a9a); board.position.set(0, cy - R - 0.21, -0.07); obj.add(board);
  const scr = screenMesh(2 * R + 0.32, 2 * R + 0.32, px); scr.position.set(0, cy, -0.018); obj.add(scr);
  const hand = new THREE.Group(); hand.position.set(0, cy, 0.0); obj.add(hand);
  const arm = cbox(R, 0.03, 0.02, 0.008, 0x2a2d33, { crease: 0 }); arm.position.x = R / 2; hand.add(arm);
  const tipB = ball(0.05, 0xd9a441); tipB.position.x = R; hand.add(tipB);
  const hub = disc(0.05, 0.04, 0x2a2d33, { seg: 18 }); hub.rotation.x = Math.PI / 2; hand.add(hub);
  const bead = ball(0.045, 0xc8553d); bead.position.set(R, cy, 0.02); obj.add(bead);
  const guide = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 1, 6).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x9a9283 }));
  guide.raycast = () => {}; obj.add(guide);
  // toạ độ điểm (pixel canvas) ↔ cảnh
  const S = px / (2 * R + 0.32), C = px / 2;
  return {
    obj, screen: scr, hand, bead, R, cy, pxR: R * S, C,
    paint: (fn, key) => scr.paint((g, w, h) => fn(g, w, h, C, R * S), key),
    setPhase(phi) {
      hand.rotation.z = phi;
      const x = R * Math.cos(phi), y = R * Math.sin(phi);
      bead.position.set(x, cy, 0.02);
      guide.position.set(x, cy, 0.015); guide.scale.y = Math.max(0.001, Math.abs(y)); guide.rotation.z = y >= 0 ? 0 : Math.PI;
    },
  };
}


/* ===================================================================================================
 *  Ô TÔ MẪU (đầu xe hướng +x) + đoạn đường nhựa
 * =================================================================================================== */
/** Ô tô mẫu dài ~1 đơn vị: thân đùn theo biên dạng, kính, đèn, cản, 4 bánh có la-zăng. label in trên cửa. */
export function toyCar({ hex = 0x2f7fc1, label = '' } = {}) {
  const obj = new THREE.Group();
  const sh = new THREE.Shape();
  const pts = [[-0.5, 0.09], [0.5, 0.09], [0.52, 0.17], [0.4, 0.225], [0.17, 0.245], [0.04, 0.37], [-0.24, 0.37], [-0.4, 0.26], [-0.52, 0.245], [-0.53, 0.14]];
  sh.moveTo(...pts[0]); pts.slice(1).forEach((p) => sh.lineTo(...p)); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 });
  g.translate(0, 0, -0.2);
  obj.add(solid(g, hex, { crease: 35 }));
  // kính hai bên + kính trước/sau
  const win = (zs) => {
    const w = new THREE.Shape(); w.moveTo(-0.37, 0.265); w.lineTo(-0.23, 0.35); w.lineTo(0.03, 0.35); w.lineTo(0.15, 0.255); w.closePath();
    const m = solid(new THREE.ShapeGeometry(w), 0x9cc0d4, { crease: 0, edge: false, shadow: false }); m.position.z = zs * 0.2262; if (zs < 0) m.rotation.y = Math.PI; obj.add(m); if (zs < 0) m.scale.x = -1;
    const post = rbox(0.025, 0.1, 0.004, 0.004, hex, { crease: 0, edge: false, shadow: false }); post.position.set(-0.1, 0.258, zs * 0.2275); obj.add(post);
  };
  win(1); win(-1);
  const ws = cbox(0.01, 0.17, 0.38, 0.004, 0x9cc0d4, { crease: 0 }); ws.rotation.z = 0.805; ws.position.set(0.114, 0.316, 0); obj.add(ws);
  const rw = cbox(0.01, 0.17, 0.38, 0.004, 0x9cc0d4, { crease: 0 }); rw.rotation.z = -0.968; rw.position.set(-0.33, 0.322, 0); obj.add(rw);
  // đèn, cản
  [-1, 1].forEach((s) => {
    const hl = disc(0.035, 0.015, 0xf2df9a, { seg: 14, crease: 0 }); hl.rotation.z = -Math.PI / 2; hl.position.set(0.535, 0.16, s * 0.15); obj.add(hl);
    const tl = cbox(0.015, 0.04, 0.08, 0.006, 0xd2452e, { crease: 0 }); tl.position.set(-0.545, 0.2, s * 0.15); obj.add(tl);
  });
  [0.53, -0.54].forEach((x) => { const b = cbox(0.04, 0.05, 0.46, 0.015, 0x3a3d42); b.position.set(x, 0.105, 0); obj.add(b); });
  // bánh xe
  const wheels = [];
  [[0.3, 1], [0.3, -1], [-0.3, 1], [-0.3, -1]].forEach(([x, s]) => {
    const w = new THREE.Group(); w.position.set(x, 0.095, s * 0.215); obj.add(w);
    const ty = disc(0.095, 0.075, 0x2a2725, { seg: 28, y0: -0.0375 }); ty.rotation.x = Math.PI / 2; w.add(ty);
    const hub = disc(0.05, 0.08, 0xc8cdd2, { seg: 18, y0: -0.04 }); hub.rotation.x = Math.PI / 2; w.add(hub);
    const sp = cbox(0.08, 0.012, 0.084, 0.004, 0x8d949b, { crease: 0, edge: false }); w.add(sp);
    wheels.push(w);
  });
  if (label) { const t = decal(label, { h: 0.06, color: '#f6f2e6', weight: 900 }); t.position.set(-0.08, 0.17, 0.2285); obj.add(t); }
  return { obj, roll(dx) { wheels.forEach((w) => { w.rotation.z -= dx / 0.095; }); }, front: V(0.56, 0.16, 0), top: 0.39 };
}
/** Đoạn đường nhựa dài w (trục x), vạch giữa đứt quãng. */
export function road(w = 2.2, d = 0.5) {
  const obj = new THREE.Group();
  obj.add(rbox(w, 0.02, d, 0.015, 0x4a4d52, { crease: 0 }));
  for (let x = -w / 2 + 0.15; x < w / 2 - 0.1; x += 0.3) { const l = rbox(0.16, 0.004, 0.025, 0.004, 0xe9e2cc, { crease: 0, edge: false, shadow: false }); l.position.set(x + 0.08, 0.02, 0); obj.add(l); }
  [-1, 1].forEach((s) => { const e = rbox(w, 0.004, 0.02, 0.004, 0xe9e2cc, { crease: 0, edge: false, shadow: false }); e.position.set(0, 0.02, s * (d / 2 - 0.03)); obj.add(e); });
  return obj;
}
