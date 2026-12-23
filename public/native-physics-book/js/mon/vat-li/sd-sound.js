// Hiệu ứng âm thanh cho mô hình Chương 6 (tổng hợp WebAudio, không có tệp âm thanh). Tôn trọng nút tắt tiếng của sách (sound.ctx() = null khi tắt).
// Tiếng ngắn: click, ring (một hồi chuông điện thoại), beep, ping (radar), echo, ding, tick (máy đếm).
// Tiếng kéo dài: hum({ f, type, vol, noise }) → { set(vol), stop() } — tự tắt khi trang đã lật (ctx.alive = false) hoặc khi người dùng tắt tiếng.
import { sound } from '../../engine/sound.js';

const A = () => sound.ctx();

function tone(a, { f0, f1 = f0, dur = 0.12, type = 'sine', vol = 0.05, at = 0, out }) {
  const t = a.currentTime + at;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.85);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out || a.destination); o.start(t); o.stop(t + dur + 0.03);
}
function noiseBuf(a, dur) {
  const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

export const sfx = {
  /** tiếng cạch của khoá K / nút bấm */
  click() {
    const a = A(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = noiseBuf(a, 0.05);
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 2;
    const g = a.createGain(); const t = a.currentTime; g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f).connect(g).connect(a.destination); s.start();
    tone(a, { f0: 180, f1: 90, dur: 0.06, type: 'square', vol: 0.025 });
  },
  /** một hồi chuông điện thoại (hai nốt rung xen kẽ ~0,9 s); k = âm lượng 0…1 (không khí loãng → nhỏ dần) */
  ring(k = 1) {
    const a = A(); if (!a || k < 0.02) return;
    for (let i = 0; i < 12; i++) {
      const f = i % 2 ? 1320 : 1760;
      tone(a, { f0: f, dur: 0.07, type: 'triangle', vol: 0.05 * k, at: i * 0.075 });
      tone(a, { f0: f * 0.5, dur: 0.07, type: 'sine', vol: 0.02 * k, at: i * 0.075 });
    }
  },
  /** tiếng "bíp" nhỏ (điều khiển ti vi, nút lò vi sóng) */
  beep(f = 1500) { const a = A(); if (a) tone(a, { f0: f, dur: 0.08, type: 'square', vol: 0.025 }); },
  /** xung radar phát đi */
  ping() { const a = A(); if (!a) return; tone(a, { f0: 1800, f1: 1400, dur: 0.35, vol: 0.05 }); tone(a, { f0: 3600, dur: 0.12, vol: 0.012 }); },
  /** tiếng vọng radar nhận về */
  echo() { const a = A(); if (!a) return; tone(a, { f0: 1400, f1: 1300, dur: 0.5, vol: 0.03 }); tone(a, { f0: 1400, dur: 0.25, vol: 0.012, at: 0.18 }); },
  /** chuông "ting" khi lò vi sóng chạy xong */
  ding() { const a = A(); if (!a) return; tone(a, { f0: 2093, dur: 1.4, vol: 0.06 }); tone(a, { f0: 4186, dur: 0.6, vol: 0.015 }); tone(a, { f0: 2637, dur: 1.0, vol: 0.02, at: 0.02 }); },
  /** tiếng tách của máy đếm / màn hình đổi kênh */
  tick() { const a = A(); if (a) tone(a, { f0: 900, f1: 600, dur: 0.03, type: 'square', vol: 0.03 }); },
  /** tiếng "pụp" khi chọn một vùng */
  select(f = 660) { const a = A(); if (!a) return; tone(a, { f0: f, f1: f * 1.5, dur: 0.12, type: 'triangle', vol: 0.035 }); },

  /**
   * Âm kéo dài (vo ve, rì rì): f tần số cơ bản, type dạng sóng, noise = độ lẫn tiếng ồn (0…1), lp = lọc thông thấp.
   * Trả { set(v), stop() }. Truyền ctx để tự tắt khi lật trang.
   */
  hum(ctx, { f = 100, type = 'sawtooth', vol = 0.03, noise = 0, lp = 900, wobble = 0 } = {}) {
    const a = A(); if (!a) return { set() {}, stop() {} };
    const out = a.createGain(); out.gain.value = 0.0001;
    const filt = a.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = lp;
    filt.connect(out).connect(a.destination);
    const nodes = [];
    const o = a.createOscillator(); o.type = type; o.frequency.value = f; o.connect(filt); o.start(); nodes.push(o);
    const o2 = a.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2.01; const g2 = a.createGain(); g2.gain.value = 0.35; o2.connect(g2).connect(filt); o2.start(); nodes.push(o2);
    if (wobble) { const l = a.createOscillator(), lg = a.createGain(); l.frequency.value = wobble; lg.gain.value = f * 0.03; l.connect(lg).connect(o.frequency); l.start(); nodes.push(l); }
    if (noise > 0) { const s = a.createBufferSource(); s.buffer = noiseBuf(a, 2); s.loop = true; const ng = a.createGain(); ng.gain.value = noise; s.connect(ng).connect(filt); s.start(); nodes.push(s); }
    let alive = true, level = vol;
    out.gain.setTargetAtTime(level, a.currentTime, 0.08);
    const stop = () => {
      if (!alive) return; alive = false; clearInterval(iv);
      out.gain.setTargetAtTime(0.0001, a.currentTime, 0.08);
      setTimeout(() => nodes.forEach((n) => { try { n.stop(); } catch { /* đã dừng */ } }), 400);
    };
    const iv = setInterval(() => { if (!ctx?.alive || sound.muted) stop(); }, 250);
    return { set(v) { if (alive) { level = v; out.gain.setTargetAtTime(Math.max(0.0001, v), a.currentTime, 0.1); } }, stop };
  },
};
