// Thư viện TIẾNG ĐỘNG cho mô hình 3D (dùng chung mọi môn) — tổng hợp bằng WebAudio, không có tệp âm thanh.
//
// NGUYÊN TẮC (xem docs/AM-THANH.md): mỗi tiếng phải gắn với MỘT sự kiện nhìn thấy được trên mô hình
// (vật chạm bàn → thud, khoá đóng → latch, gói tin tới máy → receive…) hoặc mang THÔNG TIN (cao độ ∝ đại lượng,
// nhịp ∝ tốc độ). Không phát tiếng khi chỉ mở trang; tiếng kéo dài (loop) chỉ chạy khi thiết bị đang chạy trên mô hình.
//
// Mọi tiếng đi qua một bus chung (nén + âm lượng "Tiếng mô hình" trong Tùy chỉnh), tôn trọng nút tắt tiếng của sách
// (sound.ctx() = null khi tắt tiếng hoặc người dùng chưa chạm vào trang lần nào — trình duyệt chặn tự phát).
//
// Dùng:  import { sfx } from '../../engine/sfx.js';
//   sfx.thud({ mass: 2 })          vật nặng đặt xuống bàn
//   sfx.key(); sfx.typing(12)      gõ phím
//   const m = sfx.loop(ctx, 'motor', { rpm: 600 }); m.set(0.5); m.rate(1200); m.stop();
// Hầu hết hàm nhận { vol, pitch } (vol nhân với mức mặc định; pitch nhân tần số), và tự giới hạn tần suất
// (cùng một tiếng gọi dồn trong onFrame không vỡ loa).
import { sound } from './sound.js';

/* ---------------------------------------------------------------- bus chung */
let busCtx = null, bus = null, level = 1;
try { const v = Number(localStorage.getItem('sfxVol')); if (Number.isFinite(v) && localStorage.getItem('sfxVol') !== null) level = Math.max(0, Math.min(1, v / 100)); } catch { /* bỏ qua */ }

function A() {
  const a = sound.ctx();
  if (!a || level <= 0.001) return null;
  if (busCtx !== a) {
    busCtx = a;
    const comp = a.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
    bus = a.createGain(); bus.gain.value = level * 1.6;
    bus.connect(comp).connect(a.destination);
  }
  return a;
}
const OUT = () => bus;

/** Âm lượng tiếng mô hình 0…100 (lưu localStorage 'sfxVol'). */
export function setSfxVolume(v) {
  level = Math.max(0, Math.min(1, v / 100));
  try { localStorage.setItem('sfxVol', String(Math.round(v))); } catch { /* bỏ qua */ }
  if (bus && busCtx) bus.gain.setTargetAtTime(level * 1.6, busCtx.currentTime, 0.05);
}
export const sfxVolume = () => Math.round(level * 100);

/* ---------------------------------------------------------------- giới hạn tần suất */
const last = new Map();
/** true nếu tiếng `name` vừa phát trong `gap` ms (bỏ qua để khỏi dồn tiếng). */
function busy(name, gap) {
  const now = performance.now(), t = last.get(name) || 0;
  if (now - t < gap) return true;
  last.set(name, now); return false;
}

/* ---------------------------------------------------------------- nguyên liệu */
let NB = null;
function noiseBuf(a) {
  if (NB && NB.sampleRate === a.sampleRate) return NB;
  const n = Math.floor(a.sampleRate * 2.5);
  NB = a.createBuffer(1, n, a.sampleRate);
  const d = NB.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return NB;
}
let BROWN = null;
function brownBuf(a) {
  if (BROWN && BROWN.sampleRate === a.sampleRate) return BROWN;
  const n = Math.floor(a.sampleRate * 3);
  BROWN = a.createBuffer(1, n, a.sampleRate);
  const d = BROWN.getChannelData(0); let lastV = 0;
  for (let i = 0; i < n; i++) { lastV = (lastV + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = lastV * 3.5; }
  return BROWN;
}

/** một nốt có đường bao (tấn công nhanh, tắt dần theo hàm mũ) */
function tone(a, { f0, f1 = f0, dur = 0.12, type = 'sine', vol = 0.05, at = 0, atk = 0.008, out = OUT(), curve = 'exp' }) {
  const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(Math.max(1, f0), t);
  if (f1 !== f0) {
    if (curve === 'lin') o.frequency.linearRampToValueAtTime(Math.max(1, f1), t + dur * 0.9);
    else o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur * 0.9);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + atk);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.03);
  return o;
}
/** một vệt nhiễu qua bộ lọc (f có thể quét f→f1) */
function burst(a, { dur = 0.1, f = 1500, f1 = f, q = 1, type = 'bandpass', vol = 0.1, at = 0, atk = 0.004, hold = 0, out = OUT(), brown = false }) {
  const t = a.currentTime + at;
  const s = a.createBufferSource(); s.buffer = brown ? brownBuf(a) : noiseBuf(a);
  const fl = a.createBiquadFilter(); fl.type = type; fl.Q.value = q;
  fl.frequency.setValueAtTime(f, t); if (f1 !== f) fl.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + atk);
  if (hold > 0) g.gain.setValueAtTime(vol, t + atk + hold);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(out);
  s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.05);
}
const R = (k = 0.1) => 1 + (Math.random() * 2 - 1) * k;   // lệch ngẫu nhiên nhỏ cho tự nhiên
const P = (o) => ({ vol: 1, pitch: 1, ...(o || {}) });

/* ================================================================ TIẾNG NGẮN */
export const sfx = {
  /* ---------- phản hồi thao tác ---------- */
  /** chạm chọn một vật / thẻ (nhẹ, gỗ) */
  tap(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('tap', 45)) return; tone(a, { f0: 820 * pitch * R(0.05), f1: 560 * pitch, dur: 0.06, type: 'triangle', vol: 0.05 * vol }); burst(a, { dur: 0.03, f: 3000, q: 2, vol: 0.05 * vol }); },
  /** chọn phương án / chuyển chế độ (pụp có cao độ) */
  select(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('select', 60)) return; tone(a, { f0: 600 * pitch, f1: 900 * pitch, dur: 0.12, type: 'triangle', vol: 0.045 * vol }); },
  /** xong một bước / kiểm chứng đúng (hai nốt đi lên — khác sound.ok của câu hỏi) */
  done(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('done', 200)) return; tone(a, { f0: 880 * pitch, dur: 0.16, type: 'triangle', vol: 0.05 * vol }); tone(a, { f0: 1318 * pitch, dur: 0.4, type: 'triangle', vol: 0.05 * vol, at: 0.11 }); },
  /** bị từ chối / sai luật (trầm, ngắn, không chói) */
  deny(o) { const { vol } = P(o); const a = A(); if (!a || busy('deny', 200)) return; tone(a, { f0: 220, f1: 150, dur: 0.18, type: 'square', vol: 0.03 * vol }); tone(a, { f0: 180, f1: 120, dur: 0.22, type: 'square', vol: 0.025 * vol, at: 0.12 }); },
  /** đếm lên: i = thứ tự (cao dần), dùng khi đếm từng vật / từng bước */
  count(i = 0, o) { const { vol } = P(o); const a = A(); if (!a || busy('count', 35)) return; const f = 520 * Math.pow(2, Math.min(i, 24) / 12); tone(a, { f0: f, dur: 0.09, type: 'triangle', vol: 0.04 * vol }); },
  /** phát âm theo một giá trị 0…1 (so sánh, cột cao thấp): cao độ ∝ v */
  pitchOf(v = 0.5, o) { const { vol } = P(o); const a = A(); if (!a || busy('pitchOf', 30)) return; const f = 260 * Math.pow(2, Math.max(0, Math.min(1, v)) * 2.5); tone(a, { f0: f, dur: 0.11, type: 'triangle', vol: 0.045 * vol }); tone(a, { f0: f * 2, dur: 0.06, vol: 0.01 * vol }); },
  /** hai vật đổi chỗ (vút ngắn hai chiều) */
  swap(o) { const { vol } = P(o); const a = A(); if (!a || busy('swap', 80)) return; burst(a, { dur: 0.22, f: 600, f1: 2400, q: 1.5, vol: 0.05 * vol }); tone(a, { f0: 500, f1: 760, dur: 0.1, type: 'triangle', vol: 0.025 * vol }); tone(a, { f0: 760, f1: 500, dur: 0.1, type: 'triangle', vol: 0.025 * vol, at: 0.1 }); },
  /** vật bay qua / lướt nhanh (đi lên = true: cao dần) */
  whoosh(o) { const { vol, up = true, dur = 0.35 } = P(o); const a = A(); if (!a || busy('whoosh', 70)) return; burst(a, { dur, f: up ? 400 : 2600, f1: up ? 2600 : 400, q: 0.9, vol: 0.07 * vol, atk: dur * 0.4 }); },
  /** vật biến mất (thu nhỏ, tan đi) */
  vanish(o) { const { vol } = P(o); const a = A(); if (!a || busy('vanish', 80)) return; tone(a, { f0: 900, f1: 300, dur: 0.22, type: 'sine', vol: 0.035 * vol }); burst(a, { dur: 0.2, f: 4000, f1: 1200, q: 1, vol: 0.03 * vol }); },
  /** vật xuất hiện / bật lên rõ (khác pop nhỏ của ctx.add) */
  appear(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('appear', 80)) return; tone(a, { f0: 400 * pitch, f1: 1000 * pitch, dur: 0.16, type: 'sine', vol: 0.04 * vol }); tone(a, { f0: 1500 * pitch, dur: 0.1, vol: 0.012 * vol, at: 0.08 }); },
  /** chuông nhỏ "ting" (hoàn thành, nhận thưởng, lò vi sóng) */
  ding(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('ding', 150)) return; tone(a, { f0: 2093 * pitch, dur: 1.2, vol: 0.05 * vol }); tone(a, { f0: 4186 * pitch, dur: 0.5, vol: 0.012 * vol }); tone(a, { f0: 2637 * pitch, dur: 0.9, vol: 0.018 * vol, at: 0.02 }); },
  /** chuông báo (chuông trường, chuông cửa): n hồi */
  bell(o) { const { vol, n = 2 } = P(o); const a = A(); if (!a || busy('bell', 400)) return; for (let i = 0; i < n; i++) { tone(a, { f0: 784, dur: 0.9, vol: 0.05 * vol, at: i * 0.35 }); tone(a, { f0: 1568 * 1.003, dur: 0.5, vol: 0.015 * vol, at: i * 0.35 }); tone(a, { f0: 2350, dur: 0.25, vol: 0.008 * vol, at: i * 0.35 }); } },
  /** chiến thắng / về đích (hợp âm rải) */
  fanfare(o) { const { vol } = P(o); const a = A(); if (!a || busy('fanfare', 800)) return; [523, 659, 784, 1046].forEach((f, i) => tone(a, { f0: f, dur: i === 3 ? 0.7 : 0.2, type: 'triangle', vol: 0.045 * vol, at: i * 0.1 })); },

  /* ---------- cơ khí, va chạm ---------- */
  /** tiếng tách nhựa nhỏ (nút bấm, công tắc, khoá K) */
  click(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('click', 30)) return; burst(a, { dur: 0.04, f: 2600 * pitch, q: 2.2, vol: 0.18 * vol }); tone(a, { f0: 190 * pitch, f1: 90, dur: 0.05, type: 'square', vol: 0.018 * vol }); },
  /** công tắc bật / tắt (on: cao hơn, off: trầm hơn) */
  toggle(on = true, o) { const { vol } = P(o); const a = A(); if (!a || busy('toggle', 60)) return; burst(a, { dur: 0.035, f: on ? 3200 : 1900, q: 3, vol: 0.2 * vol }); burst(a, { dur: 0.03, f: on ? 2200 : 1400, q: 3, vol: 0.12 * vol, at: 0.03 }); },
  /** chốt / khoá cài, cửa đóng khít (kim loại) */
  latch(o) { const { vol } = P(o); const a = A(); if (!a || busy('latch', 80)) return; burst(a, { dur: 0.05, f: 3400, q: 4, vol: 0.18 * vol }); tone(a, { f0: 1250, dur: 0.12, type: 'triangle', vol: 0.03 * vol, at: 0.01 }); tone(a, { f0: 2400, dur: 0.06, vol: 0.012 * vol, at: 0.01 }); },
  /** vật đặt / rơi xuống bàn: mass ~ 0,2 (nhẹ) … 3 (nặng) */
  thud(o) { const { vol, mass = 1 } = P(o); const a = A(); if (!a || busy('thud', 50)) return; const m = Math.max(0.15, Math.min(3, mass)); tone(a, { f0: 170 / Math.sqrt(m), f1: 55 / Math.sqrt(m), dur: 0.16 + 0.08 * m, vol: 0.07 * Math.sqrt(m) * vol }); burst(a, { dur: 0.08, f: 900 / Math.sqrt(m), q: 0.8, type: 'lowpass', vol: 0.12 * vol }); },
  /** gõ / va chạm gỗ */
  knock(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('knock', 40)) return; tone(a, { f0: 420 * pitch * R(0.05), f1: 300 * pitch, dur: 0.08, type: 'triangle', vol: 0.06 * vol }); burst(a, { dur: 0.04, f: 1400 * pitch, q: 3, vol: 0.08 * vol }); },
  /** va chạm kim loại nặng (thép, cánh cửa sắt): ring = độ ngân */
  clunk(o) { const { vol, pitch, ring = 1 } = P(o); const a = A(); if (!a || busy('clunk', 60)) return; tone(a, { f0: 140 * pitch, f1: 90 * pitch, dur: 0.2, type: 'triangle', vol: 0.07 * vol }); [523, 1187, 1913].forEach((f, i) => tone(a, { f0: f * pitch * R(0.02), dur: 0.25 + 0.35 * ring / (i + 1), vol: 0.014 * vol })); burst(a, { dur: 0.05, f: 2500, q: 1.5, vol: 0.1 * vol }); },
  /** va chạm thuỷ tinh / sứ (cốc chạm, đặt lam kính) */
  glass(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('glass', 60)) return; [2600, 3900, 5300].forEach((f, i) => tone(a, { f0: f * pitch * R(0.03), dur: 0.5 / (i + 1), vol: 0.02 * vol })); },
  /** trượt có ma sát (ngăn kéo, pit-tông, thanh trượt) */
  slide(o) { const { vol, dur = 0.6, f = 900 } = P(o); const a = A(); if (!a || busy('slide', 120)) return; burst(a, { dur, f, q: 1.3, vol: 0.05 * vol, atk: 0.06, hold: dur * 0.55 }); },
  /** lò xo bật (boing) */
  boing(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('boing', 100)) return; const t0 = 330 * pitch; const os = tone(a, { f0: t0, f1: t0 * 0.45, dur: 0.45, type: 'triangle', vol: 0.05 * vol }); const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = 18; lg.gain.value = t0 * 0.08; l.connect(lg).connect(os.frequency); l.start(); l.stop(a.currentTime + 0.5); },
  /** bánh cóc / tay quay: n nấc */
  ratchet(o) { const { vol, n = 6, gap = 0.05 } = P(o); const a = A(); if (!a || busy('ratchet', 120)) return; for (let i = 0; i < n; i++) burst(a, { dur: 0.025, f: 2800 * R(0.08), q: 5, vol: 0.12 * vol, at: i * gap }); },
  /** nam châm hút dính / vật bị hút dính vào nhau */
  snap(o) { const { vol } = P(o); const a = A(); if (!a || busy('snap', 60)) return; burst(a, { dur: 0.03, f: 4200, q: 3, vol: 0.2 * vol }); tone(a, { f0: 1800, f1: 900, dur: 0.05, type: 'square', vol: 0.02 * vol }); tone(a, { f0: 160, dur: 0.1, vol: 0.05 * vol }); },
  /** kéo căng / thả dây (dây cao su, dây treo) */
  twang(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('twang', 80)) return; tone(a, { f0: 196 * pitch, dur: 0.7, type: 'sawtooth', vol: 0.02 * vol }); tone(a, { f0: 392 * pitch, dur: 0.4, vol: 0.02 * vol }); },
  /** dập / đóng dấu (con dấu, máy dập) */
  stamp(o) { const { vol } = P(o); const a = A(); if (!a || busy('stamp', 120)) return; tone(a, { f0: 120, f1: 60, dur: 0.15, vol: 0.08 * vol }); burst(a, { dur: 0.06, f: 1200, q: 0.8, vol: 0.14 * vol }); },
  /** giấy sột soạt (thẻ giấy, tờ in, đặt tài liệu) */
  paper(o) { const { vol, dur = 0.25 } = P(o); const a = A(); if (!a || busy('paper', 90)) return; burst(a, { dur, f: 1800, f1: 4200, q: 0.7, vol: 0.09 * vol, atk: 0.03 }); },
  /** bút viết / phấn trên bảng: dur giây */
  scribble(o) { const { vol, dur = 0.6 } = P(o); const a = A(); if (!a || busy('scribble', 150)) return; const n = Math.max(2, Math.round(dur / 0.09)); for (let i = 0; i < n; i++) burst(a, { dur: 0.07, f: 2800 * R(0.25), q: 2, vol: 0.05 * vol, at: i * 0.09 * R(0.2), atk: 0.02 }); },
  /** đồng xu rơi / tiền vào (thanh toán, phần thưởng) */
  coin(o) { const { vol } = P(o); const a = A(); if (!a || busy('coin', 90)) return; tone(a, { f0: 1975, dur: 0.12, type: 'square', vol: 0.02 * vol }); tone(a, { f0: 2637, dur: 0.45, type: 'square', vol: 0.02 * vol, at: 0.08 }); },
  /** bánh xe / băng chuyền lăn ngắn */
  roll(o) { const { vol, dur = 0.7 } = P(o); const a = A(); if (!a || busy('roll', 150)) return; burst(a, { dur, f: 300, q: 0.7, type: 'lowpass', vol: 0.08 * vol, atk: 0.1, hold: dur * 0.5, brown: true }); },

  /* ---------- điện ---------- */
  /** tia lửa điện / chập (rít ngắn) */
  spark(o) { const { vol } = P(o); const a = A(); if (!a || busy('spark', 60)) return; for (let i = 0; i < 4; i++) burst(a, { dur: 0.02, f: 5000 * R(0.3), q: 0.7, type: 'highpass', vol: 0.12 * vol, at: i * 0.025 * R(0.4) }); },
  /** dòng điện chạy qua đèn / cuộn dây (vo ve ngắn): f = 100 Hz với lưới 50 Hz */
  buzz(o) { const { vol, dur = 0.35, f = 100 } = P(o); const a = A(); if (!a || busy('buzz', 100)) return; tone(a, { f0: f, dur, type: 'sawtooth', vol: 0.03 * vol, atk: 0.02 }); tone(a, { f0: f * 3, dur, type: 'square', vol: 0.006 * vol, atk: 0.02 }); },
  /** rơ-le đóng ngắt (cạch kép) */
  relay(o) { const { vol } = P(o); const a = A(); if (!a || busy('relay', 60)) return; burst(a, { dur: 0.02, f: 2200, q: 4, vol: 0.18 * vol }); burst(a, { dur: 0.025, f: 1600, q: 4, vol: 0.12 * vol, at: 0.018 }); },
  /** đèn / màn hình bật sáng (bóng sợi đốt "ting" + tụ sạc) */
  powerOn(o) { const { vol } = P(o); const a = A(); if (!a || busy('powerOn', 150)) return; tone(a, { f0: 200, f1: 1400, dur: 0.35, type: 'sine', vol: 0.03 * vol }); tone(a, { f0: 1400, dur: 0.25, vol: 0.012 * vol, at: 0.3 }); },
  /** máy / đèn tắt (tụt cao độ) */
  powerOff(o) { const { vol } = P(o); const a = A(); if (!a || busy('powerOff', 150)) return; tone(a, { f0: 900, f1: 120, dur: 0.4, type: 'sine', vol: 0.03 * vol }); },
  /** ống Geiger đếm một hạt */
  geiger(o) { const { vol } = P(o); const a = A(); if (!a) return; burst(a, { dur: 0.012, f: 3500, q: 0.8, type: 'highpass', vol: 0.3 * vol }); },

  /* ---------- chất lỏng, nhiệt, khí ---------- */
  /** rót chất lỏng: dur giây */
  pour(o) { const { vol, dur = 1.2 } = P(o); const a = A(); if (!a || busy('pour', 300)) return; burst(a, { dur, f: 900, f1: 600, q: 0.8, vol: 0.08 * vol, atk: 0.15, hold: dur * 0.6 }); for (let i = 0; i < dur * 10; i++) tone(a, { f0: 700 + Math.random() * 900, dur: 0.05, vol: 0.008 * vol, at: Math.random() * dur }); },
  /** vật rơi vào nước / bắn nước */
  splash(o) { const { vol, size = 1 } = P(o); const a = A(); if (!a || busy('splash', 90)) return; burst(a, { dur: 0.35 * size, f: 1600, f1: 500, q: 0.6, vol: 0.12 * vol, atk: 0.01 }); tone(a, { f0: 300 / size, f1: 900 / size, dur: 0.12, vol: 0.03 * vol }); },
  /** giọt nước nhỏ */
  drip(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('drip', 40)) return; tone(a, { f0: 900 * pitch * R(0.1), f1: 1900 * pitch, dur: 0.07, vol: 0.04 * vol, atk: 0.003 }); },
  /** một bong bóng vỡ trên mặt chất lỏng */
  bubble(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('bubble', 25)) return; tone(a, { f0: 400 * pitch * R(0.3), f1: 1100 * pitch * R(0.3), dur: 0.05, vol: 0.03 * vol, atk: 0.003 }); },
  /** xèo (vật nóng chạm nước / đá) */
  sizzle(o) { const { vol, dur = 0.8 } = P(o); const a = A(); if (!a || busy('sizzle', 200)) return; burst(a, { dur, f: 5200, q: 0.6, type: 'highpass', vol: 0.06 * vol, atk: 0.02, hold: dur * 0.3 }); },
  /** xì hơi / khí thoát qua van */
  hiss(o) { const { vol, dur = 0.7, f = 4200 } = P(o); const a = A(); if (!a || busy('hiss', 120)) return; burst(a, { dur, f, q: 0.8, vol: 0.06 * vol, atk: 0.05, hold: dur * 0.5 }); },
  /** bật lửa / đầu đốt bùng cháy (phừng) */
  ignite(o) { const { vol, dur = 0.9 } = P(o); const a = A(); if (!a || busy('ignite', 200)) return; burst(a, { dur: 0.04, f: 4500, q: 2, vol: 0.12 * vol }); burst(a, { dur, f: 300, f1: 1400, q: 0.7, type: 'lowpass', vol: 0.1 * vol, atk: 0.12, at: 0.04 }); },
  /** nổ nhỏ / bóng bay vỡ */
  pop(o) { const { vol } = P(o); const a = A(); if (!a || busy('pop', 60)) return; burst(a, { dur: 0.08, f: 1200, q: 0.5, type: 'lowpass', vol: 0.25 * vol, atk: 0.002 }); tone(a, { f0: 180, f1: 60, dur: 0.12, vol: 0.05 * vol }); },
  /** nhát bơm (phụt trầm) */
  pump(o) { const { vol } = P(o); const a = A(); if (!a || busy('pump', 120)) return; burst(a, { dur: 0.33, f: 900, q: 0.7, type: 'lowpass', vol: 0.12 * vol, atk: 0.05 }); },

  /* ---------- đo đạc ---------- */
  /** bíp của máy đo số khi số đo ổn định */
  beep(o) { const { vol, f = 1900 } = P(o); const a = A(); if (!a || busy('beep', 60)) return; tone(a, { f0: f, dur: 0.09, type: 'square', vol: 0.022 * vol, atk: 0.002 }); },
  /** tiếng tích tắc / nấc thang đo: hi = tiếng cao (nhịp mạnh) */
  tick(o) { const { vol, hi = false } = P(o); const a = A(); if (!a || busy('tick', 25)) return; tone(a, { f0: hi ? 2200 : 1500, f1: hi ? 1500 : 1000, dur: 0.025, type: 'square', vol: 0.025 * vol, atk: 0.001 }); },
  /** bấm đồng hồ bấm giây (start/stop) */
  stopwatch(o) { const { vol } = P(o); const a = A(); if (!a || busy('stopwatch', 80)) return; burst(a, { dur: 0.03, f: 3600, q: 3, vol: 0.18 * vol }); tone(a, { f0: 2400, dur: 0.05, type: 'square', vol: 0.015 * vol }); },
  /** kim đồng hồ đo đập vào chốt / vượt thang */
  peg(o) { const { vol } = P(o); const a = A(); if (!a || busy('peg', 80)) return; burst(a, { dur: 0.025, f: 4000, q: 5, vol: 0.12 * vol }); },
  /** cảnh báo (vượt ngưỡng, quá tải): n hồi */
  alarm(o) { const { vol, n = 3 } = P(o); const a = A(); if (!a || busy('alarm', 600)) return; for (let i = 0; i < n; i++) { tone(a, { f0: 880, dur: 0.14, type: 'square', vol: 0.025 * vol, at: i * 0.3 }); tone(a, { f0: 660, dur: 0.14, type: 'square', vol: 0.025 * vol, at: i * 0.3 + 0.15 }); } },

  /* ---------- máy tính, mạng ---------- */
  /** một phím gõ */
  key(o) { const { vol } = P(o); const a = A(); if (!a || busy('key', 20)) return; burst(a, { dur: 0.03, f: 2200 * R(0.25), q: 2.5, vol: 0.13 * vol }); tone(a, { f0: 140 * R(0.2), dur: 0.03, vol: 0.02 * vol }); },
  /** gõ n phím liên tục (nhịp người gõ) */
  typing(n = 8, o) { const { vol, speed = 1 } = P(o); const a = A(); if (!a || busy('typing', 150)) return; let t = 0; for (let i = 0; i < Math.min(n, 60); i++) { t += (0.06 + Math.random() * 0.07) / speed; burst(a, { dur: 0.028, f: 2200 * R(0.3), q: 2.5, vol: (i % 7 === 6 ? 0.16 : 0.11) * vol, at: t }); } },
  /** phím Enter (chạy lệnh) */
  enter(o) { const { vol } = P(o); const a = A(); if (!a || busy('enter', 120)) return; burst(a, { dur: 0.05, f: 1500, q: 2, vol: 0.18 * vol }); tone(a, { f0: 110, dur: 0.06, vol: 0.03 * vol }); },
  /** chuột bấm */
  mouse(o) { const { vol } = P(o); const a = A(); if (!a || busy('mouse', 40)) return; burst(a, { dur: 0.018, f: 4200, q: 4, vol: 0.13 * vol }); burst(a, { dur: 0.015, f: 3200, q: 4, vol: 0.08 * vol, at: 0.06 }); },
  /** máy tính xử lý (líu lo dữ liệu): dur giây */
  compute(o) { const { vol, dur = 0.8 } = P(o); const a = A(); if (!a || busy('compute', 200)) return; const n = Math.round(dur / 0.045); for (let i = 0; i < n; i++) tone(a, { f0: [880, 1175, 1320, 1568, 1760][Math.floor(Math.random() * 5)], dur: 0.04, type: 'square', vol: 0.009 * vol, at: i * 0.045 }); },
  /** gửi đi một gói tin / tin nhắn (vút lên ngắn) */
  send(o) { const { vol } = P(o); const a = A(); if (!a || busy('send', 60)) return; tone(a, { f0: 520, f1: 1100, dur: 0.13, type: 'sine', vol: 0.04 * vol }); burst(a, { dur: 0.14, f: 1500, f1: 4000, q: 1, vol: 0.03 * vol }); },
  /** gói tin / tin nhắn tới nơi (hai nốt nhẹ) */
  receive(o) { const { vol, pitch } = P(o); const a = A(); if (!a || busy('receive', 60)) return; tone(a, { f0: 1046 * pitch, dur: 0.1, vol: 0.04 * vol }); tone(a, { f0: 1568 * pitch, dur: 0.18, vol: 0.035 * vol, at: 0.08 }); },
  /** gói tin bị chặn / rơi mất (tường lửa, lỗi) */
  drop(o) { const { vol } = P(o); const a = A(); if (!a || busy('drop', 80)) return; tone(a, { f0: 700, f1: 160, dur: 0.3, type: 'triangle', vol: 0.04 * vol }); },
  /** thông báo ứng dụng (pling) */
  notify(o) { const { vol } = P(o); const a = A(); if (!a || busy('notify', 150)) return; tone(a, { f0: 1318, dur: 0.15, vol: 0.04 * vol }); tone(a, { f0: 1760, dur: 0.3, vol: 0.04 * vol, at: 0.12 }); tone(a, { f0: 3520, dur: 0.15, vol: 0.006 * vol, at: 0.12 }); },
  /** lỗi phần mềm (bonk của hệ điều hành) */
  error(o) { const { vol } = P(o); const a = A(); if (!a || busy('error', 200)) return; tone(a, { f0: 330, dur: 0.22, type: 'triangle', vol: 0.05 * vol }); tone(a, { f0: 311, dur: 0.3, type: 'triangle', vol: 0.03 * vol, at: 0.05 }); },
  /** máy tính khởi động (hợp âm êm) */
  boot(o) { const { vol } = P(o); const a = A(); if (!a || busy('boot', 800)) return; [392, 523, 659, 784].forEach((f, i) => tone(a, { f0: f, dur: 1.4, vol: 0.022 * vol, at: i * 0.03, atk: 0.08 })); },
  /** máy in in một trang: dur giây */
  print(o) { const { vol, dur = 1.4 } = P(o); const a = A(); if (!a || busy('print', 400)) return; const n = Math.round(dur / 0.12); for (let i = 0; i < n; i++) { burst(a, { dur: 0.1, f: 1100, q: 1.5, vol: 0.06 * vol, at: i * 0.12, atk: 0.02 }); tone(a, { f0: 180, dur: 0.1, type: 'square', vol: 0.008 * vol, at: i * 0.12 }); } },
  /** máy quét / tia quét dữ liệu */
  scan(o) { const { vol, dur = 0.8 } = P(o); const a = A(); if (!a || busy('scan', 300)) return; tone(a, { f0: 600, f1: 1800, dur, type: 'sine', vol: 0.025 * vol, curve: 'lin', atk: 0.05 }); burst(a, { dur, f: 2000, q: 3, vol: 0.02 * vol, atk: 0.05 }); },
  /** chụp ảnh (màn trập) */
  shutter(o) { const { vol } = P(o); const a = A(); if (!a || busy('shutter', 150)) return; burst(a, { dur: 0.03, f: 3000, q: 1.5, vol: 0.2 * vol }); burst(a, { dur: 0.05, f: 1800, q: 1.5, vol: 0.14 * vol, at: 0.07 }); },
  /** ổ đĩa / truy vấn CSDL (lạch cạch đầu đọc) */
  disk(o) { const { vol, n = 5 } = P(o); const a = A(); if (!a || busy('disk', 200)) return; for (let i = 0; i < n; i++) burst(a, { dur: 0.02, f: 1600 * R(0.3), q: 3, vol: 0.08 * vol, at: i * 0.05 * R(0.4) }); },
  /** robot / AI trả lời (líu lo có cao độ đi lên) */
  robot(o) { const { vol, n = 4 } = P(o); const a = A(); if (!a || busy('robot', 250)) return; for (let i = 0; i < n; i++) tone(a, { f0: 600 + Math.random() * 900, dur: 0.07, type: 'square', vol: 0.014 * vol, at: i * 0.075 }); },
  /** tin nhắn trò chuyện tới (bong bóng chat) */
  chat(o) { const { vol } = P(o); const a = A(); if (!a || busy('chat', 100)) return; tone(a, { f0: 700, f1: 1100, dur: 0.08, vol: 0.04 * vol }); tone(a, { f0: 1100, f1: 1400, dur: 0.1, vol: 0.03 * vol, at: 0.06 }); },
  /** lượt thích / thả tim (pop vui) */
  like(o) { const { vol } = P(o); const a = A(); if (!a || busy('like', 60)) return; tone(a, { f0: 900, f1: 1800, dur: 0.1, vol: 0.04 * vol }); },
};

/* ================================================================ TIẾNG KÉO DÀI */
/**
 * Tiếng chạy liên tục của một thiết bị đang hoạt động trên mô hình. Truyền ctx (PageCtx) để tự tắt khi lật trang;
 * cũng tự tắt khi người dùng tắt tiếng. Trả { set(mức 0…1), rate(giá trị theo loại), stop() }.
 * Loại:
 *   'motor'  động cơ / quạt / máy phát: rate = vòng/phút (cao độ và độ rì theo tốc độ)
 *   'hum'    máy biến áp, đèn huỳnh quang, cuộn dây có dòng xoay chiều: rate = tần số lưới (Hz) — nghe 2f
 *   'fan'    quạt gió / quạt tản nhiệt / máy chủ (nhiễu gió): rate = 0…1 độ mạnh
 *   'boil'   nước đun: rate = 0 (ấm lên, im) … 1 (sôi sùng sục)
 *   'water'  nước chảy (ống, sông, tua-bin): rate = 0…1 lưu lượng
 *   'fire'   lửa cháy lách tách: rate = 0…1 độ lớn ngọn lửa
 *   'wind'   gió / khí thổi: rate = 0…1
 *   'buzz'   vo ve điện (LED, nam châm điện, đèn UV): rate = Hz cơ bản
 *   'tick'   máy đếm / đồng hồ chạy: rate = số tiếng/giây
 *   'server' phòng máy chủ, máy tính đang chạy (quạt + ổ đĩa lạch cạch thưa)
 *   'crowd'  đám đông rì rầm xa (sân trường, phòng học) — rất nhỏ
 */
export function loop(ctx, kind, opts = {}) {
  const none = { set() {}, rate() {}, stop() {}, get on() { return false; } };
  const a = A(); if (!a) return none;
  const out = a.createGain(); out.gain.value = 0.0001; out.connect(OUT());
  const nodes = []; let ticker = null;
  const osc = (type, f, g = 1, dest = out) => { const o = a.createOscillator(), gg = a.createGain(); o.type = type; o.frequency.value = f; gg.gain.value = g; o.connect(gg).connect(dest); o.start(); nodes.push(o); return { o, g: gg }; };
  const noiseSrc = (dest, brown = false) => { const s = a.createBufferSource(); s.buffer = brown ? brownBuf(a) : noiseBuf(a); s.loop = true; s.connect(dest); s.start(0, Math.random() * 1.5); nodes.push(s); return s; };
  const filter = (type, f, q = 0.8, dest = out) => { const fl = a.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; fl.connect(dest); return fl; };
  let base = opts.vol ?? 0.5, lvl = opts.level ?? 1, rateFn = () => {};
  const T = () => a.currentTime;

  switch (kind) {
    case 'motor': {
      const lp = filter('lowpass', 900);
      const m1 = osc('sawtooth', 50, 0.05, lp), m2 = osc('square', 100, 0.015, lp);
      const ng = a.createGain(); ng.gain.value = 0.05; ng.connect(filter('bandpass', 1200, 0.7)); noiseSrc(ng);
      rateFn = (rpm) => { const f = Math.max(20, 30 + rpm / 12); m1.o.frequency.setTargetAtTime(f, T(), 0.3); m2.o.frequency.setTargetAtTime(f * 2, T(), 0.3); lp.frequency.setTargetAtTime(500 + Math.min(rpm, 4000), T(), 0.3); ng.gain.setTargetAtTime(Math.min(0.12, 0.02 + rpm / 20000), T(), 0.3); };
      rateFn(opts.rpm ?? opts.rate ?? 600);
      break;
    }
    case 'hum': {
      const lp = filter('lowpass', 700);
      const h1 = osc('sawtooth', 100, 0.05, lp); const h2 = osc('sine', 200, 0.03, lp); osc('sine', 300, 0.012, lp);
      rateFn = (hz) => { h1.o.frequency.setTargetAtTime(2 * hz, T(), 0.1); h2.o.frequency.setTargetAtTime(4 * hz, T(), 0.1); };
      rateFn(opts.rate ?? 50);
      break;
    }
    case 'fan': case 'wind': {
      const bp = filter('bandpass', kind === 'fan' ? 700 : 500, 0.5);
      const ng = a.createGain(); ng.gain.value = 0.5; ng.connect(bp); noiseSrc(ng, kind === 'wind');
      if (kind === 'fan') osc('sine', 120, 0.01);
      rateFn = (k) => { k = Math.max(0, Math.min(1, k)); bp.frequency.setTargetAtTime((kind === 'fan' ? 400 : 250) + 1200 * k, T(), 0.3); ng.gain.setTargetAtTime(0.15 + 0.6 * k, T(), 0.3); };
      rateFn(opts.rate ?? 0.6);
      break;
    }
    case 'water': {
      const bp = filter('bandpass', 900, 0.6); const ng = a.createGain(); ng.gain.value = 0.4; ng.connect(bp); noiseSrc(ng);
      const lp = filter('lowpass', 400, 0.7); const ng2 = a.createGain(); ng2.gain.value = 0.6; ng2.connect(lp); noiseSrc(ng2, true);
      let k = 0.6;
      ticker = setInterval(() => { if (Math.random() < 0.3 + 0.6 * k) tone(a, { f0: 500 + Math.random() * 1000, f1: 900 + Math.random() * 1200, dur: 0.05, vol: 0.006 * base * lvl * (0.5 + k), out: OUT() }); }, 60);
      rateFn = (v) => { k = Math.max(0, Math.min(1, v)); ng.gain.setTargetAtTime(0.15 + 0.5 * k, T(), 0.3); ng2.gain.setTargetAtTime(0.2 + 0.7 * k, T(), 0.3); bp.frequency.setTargetAtTime(600 + 700 * k, T(), 0.3); };
      rateFn(opts.rate ?? 0.6);
      break;
    }
    case 'boil': {
      const lp = filter('lowpass', 300, 0.7); const ng = a.createGain(); ng.gain.value = 0.2; ng.connect(lp); noiseSrc(ng, true);
      let k = 0.5;
      ticker = setInterval(() => {
        const n = Math.random() < k ? 1 + Math.floor(k * 3) : 0;
        for (let i = 0; i < n; i++) tone(a, { f0: 250 + Math.random() * 500 * (1 + k), f1: 600 + Math.random() * 900, dur: 0.04 + 0.04 * Math.random(), vol: (0.008 + 0.02 * k) * base * lvl, at: Math.random() * 0.06, atk: 0.003, out: OUT() });
      }, 70);
      rateFn = (v) => { k = Math.max(0, Math.min(1, v)); ng.gain.setTargetAtTime(0.1 + 0.8 * k, T(), 0.4); lp.frequency.setTargetAtTime(200 + 500 * k, T(), 0.4); };
      rateFn(opts.rate ?? 0.5);
      break;
    }
    case 'fire': {
      const lp = filter('lowpass', 600, 0.6); const ng = a.createGain(); ng.gain.value = 0.5; ng.connect(lp); noiseSrc(ng, true);
      let k = 0.6;
      ticker = setInterval(() => { if (Math.random() < 0.15 + 0.4 * k) burst(a, { dur: 0.015, f: 2500 + Math.random() * 2500, q: 1, type: 'highpass', vol: (0.04 + 0.08 * Math.random()) * base * lvl, out: OUT() }); }, 55);
      rateFn = (v) => { k = Math.max(0, Math.min(1, v)); ng.gain.setTargetAtTime(0.2 + 0.7 * k, T(), 0.3); lp.frequency.setTargetAtTime(350 + 700 * k, T(), 0.3); };
      rateFn(opts.rate ?? 0.6);
      break;
    }
    case 'buzz': {
      const lp = filter('lowpass', 1800); const b1 = osc('sawtooth', 120, 0.03, lp); const b2 = osc('square', 240, 0.008, lp);
      rateFn = (hz) => { b1.o.frequency.setTargetAtTime(hz, T(), 0.1); b2.o.frequency.setTargetAtTime(hz * 2, T(), 0.1); };
      rateFn(opts.rate ?? 120);
      break;
    }
    case 'tick': {
      let per = 2;
      const go = () => { if (alive && Math.random() < per * 0.05) tone(a, { f0: 1600, f1: 1100, dur: 0.02, type: 'square', vol: 0.025 * base * lvl, atk: 0.001, out: OUT() }); };
      ticker = setInterval(go, 50);
      rateFn = (r) => { per = Math.max(0, r); };
      rateFn(opts.rate ?? 2);
      break;
    }
    case 'server': {
      const bp = filter('bandpass', 900, 0.6); const ng = a.createGain(); ng.gain.value = 0.35; ng.connect(bp); noiseSrc(ng);
      osc('sine', 120, 0.012); osc('sine', 240, 0.005);
      ticker = setInterval(() => { if (Math.random() < 0.12) for (let i = 0; i < 3; i++) burst(a, { dur: 0.018, f: 1700 * R(0.3), q: 3, vol: 0.05 * base * lvl, at: i * 0.04, out: OUT() }); }, 200);
      rateFn = (k) => { ng.gain.setTargetAtTime(0.15 + 0.4 * Math.max(0, Math.min(1, k)), T(), 0.3); };
      rateFn(opts.rate ?? 0.6);
      break;
    }
    case 'crowd': {
      const bp = filter('bandpass', 450, 1.2); const ng = a.createGain(); ng.gain.value = 0.25; ng.connect(bp); noiseSrc(ng, true);
      const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.4; lg.gain.value = 120; lfo.connect(lg).connect(bp.frequency); lfo.start(); nodes.push(lfo);
      break;
    }
    default: return none;
  }

  let alive = true;
  const apply = () => out.gain.setTargetAtTime(Math.max(0.0001, base * lvl * 0.18), T(), 0.12);
  apply();
  const stop = () => {
    if (!alive) return; alive = false; clearInterval(iv); if (ticker) clearInterval(ticker);
    out.gain.setTargetAtTime(0.0001, T(), 0.1);
    setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch { /* đã dừng */ } }); try { out.disconnect(); } catch { /* bỏ qua */ } }, 600);
  };
  const iv = setInterval(() => { if ((ctx && ctx.alive === false) || sound.muted || level <= 0.001) stop(); }, 250);
  return {
    get on() { return alive; },
    /** mức to 0…1 (nhân với vol lúc tạo) */
    set(v) { if (!alive) return; lvl = Math.max(0, v); apply(); },
    /** đổi đại lượng điều khiển (vòng/phút, Hz, 0…1 tuỳ loại) */
    rate(v) { if (alive) rateFn(v); },
    stop,
  };
}
sfx.loop = loop;
