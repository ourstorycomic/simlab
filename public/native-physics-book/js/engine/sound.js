// Âm thanh tổng hợp bằng WebAudio (không cần file âm thanh).
let ac = null;
let unlocked = false;
let muted = false;
try { muted = localStorage.getItem('muted') === '1'; } catch { /* bỏ qua */ }

const unlock = () => { unlocked = true; };
window.addEventListener('pointerdown', unlock, { once: true, capture: true });
window.addEventListener('keydown', unlock, { once: true, capture: true });

function audio() {
  if (muted || !unlocked) return null;
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}

function tone(a, { f0, f1 = f0, dur = 0.12, type = 'sine', vol = 0.06, at = 0 }) {
  const t = a.currentTime + at;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.8);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

let lastPop = 0;
const muteListeners = new Set();

export const sound = {
  get muted() { return muted; },
  setMuted(v) {
    muted = v;
    try { localStorage.setItem('muted', v ? '1' : '0'); } catch { /* bỏ qua */ }
    muteListeners.forEach((f) => f(v));
  },
  /** AudioContext dùng chung cho hiệu ứng riêng của từng sách (null khi đang tắt tiếng / chưa chạm lần nào). */
  ctx() { return audio(); },
  /** Báo khi bật/tắt tiếng (âm thanh nền ambient.js nghe theo). */
  onMute(f) { muteListeners.add(f); },
  /** tiếng sột soạt khi lật giấy */
  flip() {
    const a = audio(); if (!a) return;
    const dur = 0.5, n = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, n, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.4);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 0.8;
    const t = a.currentTime;
    f.frequency.setValueAtTime(700, t);
    f.frequency.exponentialRampToValueAtTime(3200, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.09);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(a.destination);
    src.start();
  },
  /** tiếng "póc" nhỏ khi mô hình bật lên */
  pop() {
    const now = performance.now();
    if (now - lastPop < 70) return;
    lastPop = now;
    const a = audio(); if (!a) return;
    tone(a, { f0: 420 + Math.random() * 160, f1: 900, dur: 0.09, vol: 0.035 });
  },
  send() { const a = audio(); if (a) tone(a, { f0: 500, f1: 760, dur: 0.14, type: 'triangle', vol: 0.04 }); },
  ok() {
    const a = audio(); if (!a) return;
    tone(a, { f0: 660, dur: 0.14, vol: 0.05 });
    tone(a, { f0: 990, dur: 0.22, vol: 0.05, at: 0.1 });
  },
  no() { const a = audio(); if (a) tone(a, { f0: 260, f1: 180, dur: 0.22, type: 'triangle', vol: 0.05 }); },
  ping() { const a = audio(); if (a) tone(a, { f0: 1200, f1: 1500, dur: 0.1, vol: 0.03 }); },
  /** chuông báo hết giờ (đồng hồ học tập): 3 tiếng chuông ngân, đi lên khi bắt đầu học, đi xuống khi bắt đầu nghỉ */
  chime(up = true) {
    const a = audio(); if (!a) return;
    const notes = up ? [660, 830, 990] : [990, 830, 660];
    notes.forEach((f, i) => {
      tone(a, { f0: f, dur: 1.1, vol: 0.07, at: i * 0.32 });
      tone(a, { f0: f * 2.01, dur: 0.6, vol: 0.015, at: i * 0.32 });
    });
  },
};
