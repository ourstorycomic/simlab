// Âm thanh nền tổng hợp bằng WebAudio (không cần tệp âm thanh, không lo bản quyền):
// tiếng mưa, tiếng lửa tí tách, nhạc lofi chill (piano điện + trống nhẹ + tiếng đĩa than).
// Có thể bật nhiều âm cùng lúc; nút loa ở thanh dưới (sound.muted) tắt cả âm thanh nền.
import { sound } from './sound.js';

export const AMBIENT = [
  { id: 'rain', name: 'Tiếng mưa' },
  { id: 'fire', name: 'Lửa lò sưởi' },
  { id: 'lofi', name: 'Nhạc lofi' },
];

let ac = null, master = null, reverb = null;
let vol = 0.5;
const active = new Map(); // id → { out, stop() }

function audio() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = sound.muted ? 0 : vol;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
const applyGain = () => { if (master) master.gain.setTargetAtTime(sound.muted ? 0 : vol, ac.currentTime, 0.15); };
sound.onMute?.(applyGain);

/* ---------- Bộ đệm nhiễu ---------- */
const bufs = {};
function noise(a, kind, sec = 4) {
  const key = kind + sec;
  if (bufs[key]) return bufs[key];
  const n = Math.floor(a.sampleRate * sec);
  const b = a.createBuffer(2, n, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (kind === 'white') d[i] = w;
      else if (kind === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; }
      else { // hồng (Paul Kellet)
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
      }
    }
    // làm mềm chỗ nối vòng lặp
    const f = Math.min(2000, n / 4);
    for (let i = 0; i < f; i++) { const k = i / f; d[i] = d[i] * k + d[n - f + i] * (1 - k); }
  }
  bufs[key] = b;
  return b;
}

/** Vang phòng: xung đáp ứng là nhiễu tắt dần. */
function getReverb(a) {
  if (reverb) return reverb;
  const sec = 2.6, n = Math.floor(a.sampleRate * sec);
  const b = a.createBuffer(2, n, a.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
  }
  reverb = a.createConvolver();
  reverb.buffer = b;
  reverb.connect(master);
  return reverb;
}

const filt = (a, type, freq, Q = 0.7) => { const f = a.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = Q; return f; };
const gain = (a, v) => { const g = a.createGain(); g.gain.value = v; return g; };
const pan = (a, p) => { if (!a.createStereoPanner) return gain(a, 1); const s = a.createStereoPanner(); s.pan.value = p; return s; };
const rnd = (a, b) => a + Math.random() * (b - a);
const expGap = (mean) => -Math.log(1 - Math.random()) * mean;

/** Nhiễu vòng lặp liên tục qua chuỗi bộ lọc. */
function bed(a, kind, chain, out, sources) {
  const s = a.createBufferSource();
  s.buffer = noise(a, kind, 5);
  s.loop = true;
  s.loopStart = Math.random();
  let node = s;
  chain.forEach((c) => { node.connect(c); node = c; });
  node.connect(out);
  s.start();
  sources.push(s);
  return s;
}

/** Một tiếng nhiễu ngắn (giọt mưa, tiếng nổ lách tách…). */
function burst(a, t, out, { dur, type = 'bandpass', freq, Q = 1, v, p = 0, kind = 'white' }) {
  const s = a.createBufferSource();
  s.buffer = noise(a, kind, 1);
  const f = filt(a, type, freq, Q);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.004, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(pan(a, p)).connect(out);
  s.start(t, Math.random() * 0.8, dur + 0.02);
}

/** Một nốt có đường bao âm lượng (dùng cho piano, bass, giọt nước). */
function note(a, t, out, { f, dur, type = 'sine', v, att = 0.01, det = null }) {
  const o = a.createOscillator();
  o.type = type;
  o.frequency.value = f;
  if (det) det.connect(o.detune);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + att);
  g.gain.exponentialRampToValueAtTime(v * 0.45, t + att + dur * 0.35);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** Lập lịch trước 2 s (trình duyệt hãm hẹn giờ khi tab chạy nền, đệm dài để không bị hụt). */
function scheduler(a, fn) {
  let next = a.currentTime + 0.15;
  const tick = () => { while (next < a.currentTime + 2) next = fn(next); };
  tick();
  const id = setInterval(tick, 250);
  return () => clearInterval(id);
}

/* ---------- Tiếng mưa ---------- */
function rain(a, out, sources) {
  bed(a, 'pink', [filt(a, 'highpass', 350), filt(a, 'lowpass', 2800), gain(a, 0.55)], out, sources);   // màn mưa
  bed(a, 'brown', [filt(a, 'lowpass', 320), gain(a, 0.35)], out, sources);                             // mưa xa, trầm
  const stops = [
    scheduler(a, (t) => { // hạt mưa lộp độp
      burst(a, t, out, { dur: rnd(0.015, 0.05), freq: rnd(1800, 6000), Q: 1.4, v: rnd(0.02, 0.09), p: rnd(-0.8, 0.8) });
      return t + expGap(0.035);
    }),
    scheduler(a, (t) => { // giọt nước rơi từ mái hiên
      const f = rnd(1100, 2300);
      note(a, t, out, { f, dur: 0.09, v: rnd(0.015, 0.035), att: 0.002 });
      note(a, t + 0.012, out, { f: f * 1.5, dur: 0.05, v: 0.008, att: 0.002 });
      return t + expGap(0.9);
    }),
  ];
  return () => stops.forEach((s) => s());
}

/* ---------- Lửa lò sưởi ---------- */
function fire(a, out, sources) {
  const rumble = gain(a, 0.55);
  bed(a, 'brown', [filt(a, 'lowpass', 520), rumble], out, sources);
  const hiss = gain(a, 0.05);
  bed(a, 'pink', [filt(a, 'bandpass', 2600, 0.6), hiss], out, sources);
  // ngọn lửa phập phồng: dao động chậm lên âm lượng nền
  [[0.27, 0.16, rumble], [0.11, 0.12, rumble], [0.43, 0.025, hiss]].forEach(([hz, depth, g]) => {
    const l = a.createOscillator(); l.frequency.value = hz;
    const d = gain(a, depth); l.connect(d).connect(g.gain); l.start(); sources.push(l);
  });
  const stops = [
    scheduler(a, (t) => { // tiếng lách tách: từng chùm 1–4 tiếng nổ nhỏ
      const k = 1 + Math.floor(Math.random() ** 2 * 4), p = rnd(-0.6, 0.6);
      for (let i = 0; i < k; i++) burst(a, t + i * rnd(0.006, 0.03), out, { dur: rnd(0.004, 0.016), type: 'highpass', freq: rnd(1200, 3500), v: rnd(0.05, 0.3), p });
      return t + expGap(0.16);
    }),
    scheduler(a, (t) => { // tiếng củi nổ "póc" to hơn, thưa
      burst(a, t, out, { dur: rnd(0.025, 0.05), freq: rnd(500, 1100), Q: 1.2, v: rnd(0.2, 0.4), p: rnd(-0.4, 0.4) });
      return t + rnd(1.5, 5);
    }),
  ];
  return () => stops.forEach((s) => s());
}

/* ---------- Nhạc lofi chill ---------- */
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
// vòng hợp âm đi xuống quen thuộc của lofi: Fmaj9 – Em7 – Dm9 – Cmaj7
const CHORDS = [
  { bass: 41, notes: [57, 60, 64, 67] },
  { bass: 40, notes: [55, 59, 62, 64] },
  { bass: 38, notes: [53, 57, 60, 64] },
  { bass: 36, notes: [52, 55, 59, 62] },
];
const PENTA = [72, 74, 76, 79, 81, 84];

function lofi(a, out, sources) {
  const BEAT = 60 / 72, E = BEAT / 2, SWING = E * 0.16;
  // dải âm "ấm": cắt bớt tần số cao như băng cát-xét
  const warm = filt(a, 'lowpass', 3600); warm.connect(out);
  const keys = gain(a, 0.5); const keysLp = filt(a, 'lowpass', 1700); keys.connect(keysLp).connect(warm);
  const send = gain(a, 0.32); keysLp.connect(send).connect(getReverb(a));
  const drums = gain(a, 0.55); drums.connect(filt(a, 'lowpass', 5200)).connect(warm);
  // tiếng đĩa than: hiss nhẹ + lách tách thưa
  bed(a, 'pink', [filt(a, 'highpass', 1200), filt(a, 'lowpass', 5000), gain(a, 0.02)], out, sources);
  // băng chạy chênh: dao động chậm lên cao độ piano (wow & flutter)
  const wow = a.createOscillator(); wow.frequency.value = 0.45;
  const wowDepth = gain(a, 9); wow.connect(wowDepth); wow.start(); sources.push(wow);

  let step = 0;
  const stops = [
    scheduler(a, (t0) => {
      const i = step % 8, bar = Math.floor(step / 8), ch = CHORDS[bar % CHORDS.length];
      const t = t0 + (i % 2 ? SWING : 0);
      // piano điện: rải hợp âm ở phách 1, nhắc lại nhẹ ở nửa sau phách 3
      if (i === 0 || i === 5) {
        const v = i === 0 ? 0.11 : 0.06;
        ch.notes.forEach((m, k) => {
          note(a, t + k * 0.028, keys, { f: hz(m), dur: i === 0 ? BEAT * 2.6 : BEAT * 1.5, type: 'triangle', v, att: 0.02, det: wowDepth });
          note(a, t + k * 0.028, keys, { f: hz(m + 12), dur: BEAT * 1.2, v: v * 0.25, att: 0.01, det: wowDepth });
        });
      }
      // bass
      if (i === 0) note(a, t, warm, { f: hz(ch.bass), dur: BEAT * 1.6, v: 0.3, att: 0.015 });
      if (i === 5) note(a, t, warm, { f: hz(ch.bass + (bar % 2 ? 7 : 12)), dur: BEAT * 1.1, v: 0.22, att: 0.015 });
      // giai điệu ngẫu hứng thưa trên thang ngũ cung
      if (i % 2 === 0 && bar % 2 === 1 && Math.random() < 0.35) {
        note(a, t, keys, { f: hz(PENTA[Math.floor(Math.random() * PENTA.length)]), dur: BEAT * 1.3, v: 0.07, att: 0.015, det: wowDepth });
      }
      // trống: kick 1 và "và" của 3; snare 2, 4; hi-hat mọi phách tám
      if (i === 0 || i === 5 || (i === 3 && bar % 4 === 3)) {
        const o = a.createOscillator(), g = a.createGain();
        o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
        o.connect(g).connect(drums); o.start(t); o.stop(t + 0.42);
      }
      if (i === 2 || i === 6) {
        burst(a, t, drums, { dur: 0.2, freq: 1700, Q: 0.7, v: 0.22 });
        note(a, t, drums, { f: 185, dur: 0.09, type: 'triangle', v: 0.1, att: 0.002 });
      }
      burst(a, t, drums, { dur: i % 2 ? 0.03 : 0.045, type: 'highpass', freq: 7500, v: i % 2 ? 0.035 : 0.06, p: 0.25 });
      if (Math.random() < 0.18) burst(a, t + rnd(0, E), out, { dur: 0.006, type: 'highpass', freq: 2500, v: rnd(0.03, 0.08), p: rnd(-0.7, 0.7) });
      step++;
      return t0 + E;
    }),
  ];
  return () => stops.forEach((s) => s());
}

const MAKERS = { rain, fire, lofi };
const LEVEL = { rain: 0.9, fire: 0.85, lofi: 0.8 }; // cân bằng độ to giữa các âm

export const ambient = {
  /** dùng khi kiểm tra: đo mức âm ở đầu ra */
  _nodes() { return { ac, master }; },
  get volume() { return vol; },
  setVolume(v) { vol = Math.max(0, Math.min(1, v)); if (master) applyGain(); },
  isOn(id) { return active.has(id); },
  /** Bật/tắt một âm nền (phải gọi trong lúc người dùng bấm/chạm để trình duyệt cho phát tiếng). */
  set(id, on) {
    if (on === active.has(id)) return;
    if (on) {
      const a = audio(); if (!a || !MAKERS[id]) return;
      const out = a.createGain();
      out.gain.setValueAtTime(0.0001, a.currentTime);
      out.gain.exponentialRampToValueAtTime(LEVEL[id], a.currentTime + 1.5); // hiện dần
      out.connect(master);
      const sources = [];
      const stopSched = MAKERS[id](a, out, sources);
      active.set(id, {
        stop() {
          stopSched();
          const t = a.currentTime;
          out.gain.cancelScheduledValues(t);
          out.gain.setValueAtTime(Math.max(out.gain.value, 0.0001), t);
          out.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); // nhỏ dần rồi ngắt
          setTimeout(() => { sources.forEach((s) => { try { s.stop(); } catch { /* đã dừng */ } }); out.disconnect(); }, 2600);
        },
      });
    } else {
      active.get(id).stop();
      active.delete(id);
    }
  },
};
