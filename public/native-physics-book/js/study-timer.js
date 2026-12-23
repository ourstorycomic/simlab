// Đồng hồ học tập: học N phút → nghỉ M phút, tự chuyển lượt, chuông báo, đếm số phiên học trong ngày.
// Hiện thành một viên kính nhỏ cạnh nút "Tùy chỉnh" (bấm để tạm dừng / chạy tiếp); cài đặt trong bảng Tùy chỉnh.
// Trạng thái lưu localStorage theo mốc giờ kết thúc, nên tải lại trang vẫn đếm tiếp đúng.
import { sound } from './engine/sound.js';

const KEY = 'studyTimer';
const today = () => new Date().toISOString().slice(0, 10);
const LIMIT = { study: [5, 90], rest: [1, 30] };

let st = { study: 25, rest: 5, phase: 'study', running: false, endAt: 0, remain: 0, day: today(), count: 0 };
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { /* bỏ qua */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* bỏ qua */ } };
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());

const len = (phase) => (phase === 'study' ? st.study : st.rest) * 60000;
const left = () => (st.running ? Math.max(0, st.endAt - Date.now()) : st.remain);
const active = () => st.running || st.remain > 0;
export const fmt = (ms) => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

let onPhaseEnd = () => {};

export const timer = {
  get state() { return st; },
  get left() { return left(); },
  get active() { return active(); },
  get todayCount() { return st.day === today() ? st.count : 0; },
  onChange(f) { listeners.add(f); },
  setLength(kind, min) {
    const [a, b] = LIMIT[kind];
    st[kind] = Math.max(a, Math.min(b, Math.round(min))); // lượt đang chạy giữ nguyên, lượt sau dùng thời lượng mới
    save(); emit();
  },
  start() {
    if (st.running) return;
    const ms = st.remain > 0 ? st.remain : len(st.phase);
    st.running = true; st.endAt = Date.now() + ms; st.remain = 0;
    save(); emit();
  },
  pause() {
    if (!st.running) return;
    st.remain = Math.max(1000, st.endAt - Date.now()); st.running = false;
    save(); emit();
  },
  toggle() { st.running ? this.pause() : this.start(); },
  reset() {
    st.running = false; st.remain = 0; st.phase = 'study';
    save(); emit();
  },
  /** Bỏ qua lượt hiện tại, sang lượt kế tiếp ngay. */
  skip() { next(false); },
};

function next(natural) {
  if (st.phase === 'study' && natural) {
    if (st.day !== today()) { st.day = today(); st.count = 0; }
    st.count++;
  }
  const ended = st.phase;
  st.phase = st.phase === 'study' ? 'rest' : 'study';
  st.running = true; st.remain = 0; st.endAt = Date.now() + len(st.phase);
  save(); emit();
  if (natural) onPhaseEnd(ended);
}

/* ---------- viên đồng hồ nổi cạnh nút Tùy chỉnh ---------- */
export function initTimerPill(wrap, { notify } = {}) {
  const pill = document.createElement('button');
  pill.type = 'button';
  pill.className = 'pill study-pill';
  pill.innerHTML = '<span class="sp-dot"></span><span class="sp-t"></span><span class="sp-bar"><i></i></span>';
  wrap.append(pill);
  const t = pill.querySelector('.sp-t'), bar = pill.querySelector('.sp-bar i');
  let ringing = 0;

  const draw = () => {
    pill.hidden = !active();
    if (pill.hidden) return;
    const ms = left();
    const label = st.phase === 'study' ? 'Học' : 'Nghỉ';
    t.textContent = ringing > Date.now() ? (st.phase === 'study' ? 'Vào học thôi!' : 'Nghỉ tay nào!') : `${label} ${fmt(ms)}${st.running ? '' : ' · tạm dừng'}`;
    bar.style.width = `${(1 - ms / len(st.phase)) * 100}%`;
    pill.dataset.phase = st.phase;
    pill.classList.toggle('paused', !st.running);
    pill.classList.toggle('ring', ringing > Date.now());
    pill.title = st.running ? 'Bấm để tạm dừng' : 'Bấm để chạy tiếp';
  };
  pill.addEventListener('click', () => timer.toggle());

  onPhaseEnd = (ended) => {
    ringing = Date.now() + 6000;
    sound.chime(ended === 'rest'); // hết nghỉ → chuông đi lên (vào học); hết học → đi xuống (nghỉ)
    notify?.(ended === 'study'
      ? { title: `Hết ${st.study} phút học`, html: `Nghỉ <b>${st.rest} phút</b>: đứng dậy, uống nước, nhìn ra xa cho mắt nghỉ. Hôm nay bạn đã học <b>${timer.todayCount}</b> phiên.` }
      : { title: 'Hết giờ nghỉ', html: `Bắt đầu phiên học <b>${st.study} phút</b> tiếp theo.` });
  };

  setInterval(() => {
    if (st.running && Date.now() >= st.endAt) next(true);
    draw();
  }, 500);
  timer.onChange(draw);
  draw();
  return pill;
}
