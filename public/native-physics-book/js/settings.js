// Bảng "Tùy chỉnh" (nút bánh răng ở góc trái trên).
// Mỗi mục là một phần tử của SECTIONS: { id, title, icon, render(body, ctx) }.
// Muốn thêm tính năng (đếm giờ học, nhạc nền…) chỉ cần thêm một mục mới vào mảng — không phải sửa phần khung.
import { SCENERY } from './engine/scenery.js';
import { AMBIENT, ambient } from './engine/ambient.js';
import { sound } from './engine/sound.js';
import { sfx, setSfxVolume, sfxVolume } from './engine/sfx.js';
import { timer, fmt, initTimerPill } from './study-timer.js';
import { progress } from './progress.js';

const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư: bỏ qua */ } },
};

const GEAR = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09a1.7 1.7 0 0 0-1.1-1.56 1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09A1.7 1.7 0 0 0 15 4.6a1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09A1.7 1.7 0 0 0 19.4 15z"/></svg>`;

/* ---------- Mục: Phong cảnh quanh sách ---------- */
// biểu tượng nét mảnh cùng kiểu với bánh răng (stroke = màu chữ, tự đổi màu khi được chọn)
const svg = (inner) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
const ICONS = {
  // sách mở trên bàn
  desk: svg('<path d="M12 6.5C10 5 7 4.5 3.5 5v12c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z"/><path d="M12 6.5v12"/><path d="M2.5 21h19"/>'),
  // toà nhà
  city: svg('<path d="M3 21h18"/><path d="M5 21V9l5-3v15"/><path d="M10 21V4h6v17"/><path d="M16 21v-9h3v9"/><path d="M12.5 8h1M12.5 11h1M12.5 14h1M7 12h1M7 15h1"/>'),
  // ô trống
  none: svg('<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 20L20 4" opacity=".45"/>'),
  // mây mưa
  rain: svg('<path d="M7 15a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17 7.5a3.75 3.75 0 0 1 .5 7.5z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>'),
  // ngọn lửa
  fire: svg('<path d="M12 21c-3.9 0-6.5-2.6-6.5-6 0-3.2 2.4-5.4 3.6-8.6.5 2 1.6 3.2 2.6 3.7C11.4 7 13 4.6 15 3c-.2 3.3 3.5 6 3.5 11 0 4.1-2.8 7-6.5 7z"/><path d="M12 21c-1.6 0-2.8-1.2-2.8-2.9 0-1.6 1.3-2.6 2-4.1.7 1.2 3.6 2.3 3.6 4.3 0 1.6-1.2 2.7-2.8 2.7z"/>'),
  // hiệu năng: tự động (chữ A trong vòng), đẹp nhất (ngôi sao), máy yếu (lá — nhẹ)
  auto: svg('<circle cx="12" cy="12" r="8.5"/><path d="M8.8 16l3.2-8 3.2 8M10 13.2h4"/>'),
  high: svg('<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>'),
  lite: svg('<path d="M5 19c0-8 5-13 14-14-.5 9-5.5 14-13 14z"/><path d="M5 19l7-7"/>'),
  // tai nghe
  lofi: svg('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.8"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.8"/>'),
};
const option = (id, name, pressed = false) => `
      <button class="set-opt" data-k="${id}" aria-pressed="${pressed}">
        <span class="set-opt-ic">${ICONS[id] || ''}</span>
        <span class="set-opt-t">${name}</span>
      </button>`;

const sceneHooks = { lite: () => {} };
const sceneSection = {
  id: 'scenery',
  title: 'Phong cảnh quanh sách',
  summary: (body) => body.querySelector('.set-opt[aria-pressed="true"] .set-opt-t')?.textContent || '',
  render(body, { stage }) {
    body.innerHTML = `<div class="set-options">${SCENERY.map((s) => option(s.id, s.name)).join('')}</div>`;
    // persist = false: chế độ máy yếu tạm ẩn phong cảnh nhưng vẫn nhớ lựa chọn của người dùng
    const pick = (k, persist = true) => {
      stage.scenery.set(k);
      if (persist) store.set('scenery', k);
      body.querySelectorAll('.set-opt').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    };
    body.addEventListener('click', (e) => { const b = e.target.closest('.set-opt'); if (b) pick(b.dataset.k); });
    let first = store.get('scenery', 'desk');
    try { first = new URLSearchParams(location.search).get('bg') || first; } catch { /* bỏ qua */ }
    first = SCENERY.some((s) => s.id === first) ? first : 'desk';
    pick(first);
    sceneHooks.lite = (on) => pick(on ? 'none' : store.get('scenery', first), false);
  },
};

/* ---------- Mục: Âm thanh nền (mưa, lửa, lofi — bật được nhiều cái cùng lúc) ---------- */
const musicSection = {
  id: 'ambient',
  title: 'Âm thanh nền',
  summary: () => {
    const on = AMBIENT.filter((s) => ambient.isOn(s.id));
    return on.length ? `${on.map((s) => s.name).join(' + ')} · ${Math.round(ambient.volume * 100)}%` : 'Tắt';
  },
  render(body) {
    body.innerHTML = `<div class="set-options">${AMBIENT.map((s) => option(s.id, s.name)).join('')}</div>
      <label class="set-vol"><span>Âm lượng</span><input type="range" min="0" max="100" step="1"><b></b></label>
      <label class="set-vol set-sfx"><span>Tiếng mô hình</span><input type="range" min="0" max="100" step="1"><b></b></label>
      <p class="set-note warn" hidden>Đang tắt tiếng: bấm nút loa ở thanh dưới để nghe.</p>`;
    const slider = body.querySelector('.set-vol input'), out = body.querySelector('.set-vol b');
    const sSl = body.querySelector('.set-sfx input'), sOut = body.querySelector('.set-sfx b');
    sSl.value = String(sfxVolume()); sOut.textContent = `${sSl.value}%`;
    sSl.addEventListener('input', () => { setSfxVolume(Number(sSl.value)); sOut.textContent = `${sSl.value}%`; });
    sSl.addEventListener('change', () => sfx.tap());
    const note = body.querySelector('.set-note');
    const sync = () => {
      body.querySelectorAll('.set-opt').forEach((b) => b.setAttribute('aria-pressed', String(ambient.isOn(b.dataset.k))));
      const any = AMBIENT.some((s) => ambient.isOn(s.id));
      note.hidden = !(sound.muted && any); // chỉ nhắc khi bật âm nền mà loa đang tắt
    };
    const save = () => store.set('ambient', AMBIENT.filter((s) => ambient.isOn(s.id)).map((s) => s.id).join(','));
    body.addEventListener('click', (e) => {
      const b = e.target.closest('.set-opt'); if (!b) return;
      ambient.set(b.dataset.k, !ambient.isOn(b.dataset.k));
      save(); sync();
    });
    const v0 = Number(store.get('ambientVol', '50'));
    slider.value = String(v0); out.textContent = `${v0}%`; ambient.setVolume(v0 / 100);
    slider.addEventListener('input', () => {
      ambient.setVolume(slider.value / 100); out.textContent = `${slider.value}%`;
      store.set('ambientVol', slider.value);
    });
    sound.onMute(sync);
    // bật lại âm đã chọn lần trước: trình duyệt chỉ cho phát tiếng sau lần chạm/bấm phím đầu tiên
    const saved = store.get('ambient', '').split(',').filter((id) => AMBIENT.some((s) => s.id === id));
    if (saved.length) {
      const resume = (e) => {
        if (body.contains(e.target)) return; // bấm thẳng vào mục âm thanh: để chính nút đó quyết định
        window.removeEventListener('pointerdown', resume, true); window.removeEventListener('keydown', resume, true);
        saved.forEach((id) => ambient.set(id, true)); sync();
      };
      window.addEventListener('pointerdown', resume, true); window.addEventListener('keydown', resume, true);
    }
    sync();
  },
};

/* ---------- Mục: Đồng hồ học tập (học N phút → nghỉ M phút, chỉnh được) ---------- */
const stepper = (k, label, v, unit) => `
  <div class="set-step" data-k="${k}"><span>${label}</span>
    <button type="button" class="set-step-b" data-d="-1" aria-label="Giảm">−</button>
    <b>${v}</b><i>${unit}</i>
    <button type="button" class="set-step-b" data-d="1" aria-label="Tăng">+</button>
  </div>`;
const timerSection = {
  id: 'timer',
  title: 'Đồng hồ học tập',
  summary: () => (timer.active ? `${timer.state.phase === 'study' ? 'Học' : 'Nghỉ'} ${fmt(timer.left)}${timer.state.running ? '' : ' · dừng'}` : `${timer.state.study}′ / ${timer.state.rest}′`),
  render(body) {
    const draw = () => {
      const s = timer.state;
      body.innerHTML = `
        ${stepper('study', 'Thời gian học', s.study, 'phút')}
        ${stepper('rest', 'Thời gian nghỉ', s.rest, 'phút')}
        <div class="set-row">
          <button type="button" class="set-btn primary" data-a="toggle">${s.running ? 'Tạm dừng' : timer.active ? 'Chạy tiếp' : 'Bắt đầu học'}</button>
          ${timer.active ? '<button type="button" class="set-btn" data-a="skip">Sang lượt sau</button><button type="button" class="set-btn" data-a="reset">Dừng hẳn</button>' : ''}
        </div>
        <p class="set-note">Hôm nay: ${timer.todayCount} phiên học</p>`;
    };
    body.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const step = b.closest('.set-step');
      if (step) {
        const k = step.dataset.k, cur = timer.state[k];
        const d = Number(b.dataset.d) * (k === 'study' ? 5 : 1);
        timer.setLength(k, cur + d);
      } else if (b.dataset.a === 'toggle') timer.toggle();
      else if (b.dataset.a === 'skip') timer.skip();
      else if (b.dataset.a === 'reset') timer.reset();
    });
    timer.onChange(draw); // nút đổi chữ khi chạy/tạm dừng/sang lượt
    draw();
  },
};

/* ---------- Mục: Tiến độ học ---------- */
const progressSection = {
  id: 'progress',
  title: 'Tiến độ học',
  summary: (body) => body.dataset.sum || '',
  render(body, { chapters }) {
    const draw = () => {
      const t = progress.total(chapters);
      body.dataset.sum = `${t.read}/${t.pages} trang`;
      body.innerHTML = `
        <div class="set-prog">${chapters.map((l) => {
          const s = progress.chapter(l);
          return `<a class="set-prog-row${s.done ? ' done' : ''}" href="#/${l.id}/1"><span>${l.no}. ${l.title}</span>
            <span class="prog-bar"><i style="width:${Math.round((s.read / s.pages) * 100)}%"></i></span>
            <b>${s.read}/${s.pages}</b></a>`;
        }).join('')}</div>
        <div class="set-row"><button type="button" class="set-btn" data-a="reset">Xoá tiến độ</button></div>`;
    };
    body.addEventListener('click', (e) => {
      if (e.target.closest('[data-a="reset"]') && window.confirm('Xoá toàn bộ tiến độ học (trang đã đọc, điểm ôn tập)? Không thể hoàn tác.')) progress.reset();
    });
    progress.onChange(draw);
    draw();
  },
};

/* ---------- Mục: Hiệu năng (chế độ máy yếu) ---------- */
// Tự động: máy ít nhân/ít RAM, hoặc đo được dưới ~28 khung hình/giây trong vài giây đầu → chuyển sang máy yếu.
const PERF = [{ id: 'auto', name: 'Tự động' }, { id: 'high', name: 'Đẹp nhất' }, { id: 'lite', name: 'Máy yếu' }];
const perfState = { mode: store.get('perf', 'auto'), lite: false, slow: false };
const weakHardware = () => (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
const perfSection = {
  id: 'perf',
  title: 'Hiệu năng',
  summary: () => {
    const name = PERF.find((p) => p.id === perfState.mode).name;
    return perfState.mode === 'auto' ? `${name} · ${perfState.lite ? 'máy yếu' : 'đẹp nhất'}` : name;
  },
  render(body, { stage }) {
    body.innerHTML = `<div class="set-options">${PERF.map((p) => option(p.id, p.name)).join('')}</div>
      <p class="set-note">Máy yếu: giảm độ phân giải, tắt bóng đổ, ẩn phong cảnh và hiệu ứng kính mờ.</p>`;
    const apply = () => {
      const lite = perfState.mode === 'lite' || (perfState.mode === 'auto' && (weakHardware() || perfState.slow));
      body.querySelectorAll('.set-opt').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.k === perfState.mode)));
      if (lite === perfState.lite && perfSection.applied) return;
      perfSection.applied = true;
      perfState.lite = lite;
      stage.setQuality(lite);
      document.body.classList.toggle('lite', lite);
      sceneHooks.lite(lite);
    };
    body.addEventListener('click', (e) => {
      const b = e.target.closest('.set-opt'); if (!b) return;
      perfState.mode = b.dataset.k; store.set('perf', perfState.mode); apply();
    });
    apply();
    // đo tốc độ khung hình 5 s (bắt đầu sau 4 s cho trang tải xong); chỉ dùng ở chế độ Tự động
    setTimeout(() => {
      let n = 0; const t0 = performance.now();
      const count = (t) => {
        n++;
        if (t - t0 < 5000) { requestAnimationFrame(count); return; }
        if (document.visibilityState === 'visible' && n / ((t - t0) / 1000) < 28) { perfState.slow = true; apply(); }
      };
      requestAnimationFrame(count);
    }, 4000);
  },
};

/* ---------- Mục: Hướng dẫn (xem lại tour lần đầu, js/tour.js) ---------- */
const helpSection = {
  id: 'help',
  title: 'Hướng dẫn',
  summary: () => 'Xem lại',
  render(body, ctx) {
    body.innerHTML = `<p class="set-note">Cách dùng sách: đọc trang trái, thử mô hình 3D ở trang phải, các nút điều khiển.</p>
      <div class="set-row"><button type="button" class="set-btn" data-a="tour">▶ Xem lại hướng dẫn</button></div>`;
    body.querySelector('[data-a="tour"]').addEventListener('click', async () => {
      document.querySelector('.settings-panel .info-x')?.click(); // đóng bảng Tùy chỉnh trước
      const { startTour } = await import('./tour.js');
      startTour({ stage: ctx.stage, trial: ctx.trial });
    });
  },
};

export const SECTIONS = [timerSection, progressSection, sceneSection, musicSection, perfSection, helpSection];

export function initSettings(ctx) {
  const wrap = document.createElement('div');
  wrap.className = 'settings-wrap';
  const btn = document.createElement('button');
  btn.className = 'pill settings-btn';
  wrap.append(btn);
  btn.type = 'button';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = `${GEAR}<span>Tùy chỉnh</span>`;
  // viên đồng hồ học tập nằm ngay cạnh nút; hết lượt thì báo bằng thẻ thông tin góc phải
  initTimerPill(wrap, { notify: ({ title, html }) => ctx.stage.showInfo(`⏰ ${title}`, html) });

  const panel = document.createElement('div');
  panel.className = 'settings-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Tùy chỉnh');
  panel.hidden = true;
  panel.innerHTML = `<div class="set-head"><h3>Tùy chỉnh</h3><button class="info-x" aria-label="Đóng">×</button></div>`;
  // mỗi mục thu gọn chỉ còn tiêu đề + lựa chọn hiện tại; bấm tiêu đề để sổ xuống
  const refreshers = [];
  SECTIONS.forEach((s) => {
    const sec = document.createElement('section');
    sec.className = 'set-sec';
    sec.dataset.id = s.id; // hướng dẫn (tour.js) tìm mục theo id để mở và rọi sáng
    sec.innerHTML = `
      <button class="set-sec-head" type="button" aria-expanded="false">
        <span class="set-sec-t">${s.title}</span><span class="set-sec-sum"></span><span class="set-sec-arrow" aria-hidden="true">▾</span>
      </button>
      <div class="set-sec-wrap"><div class="set-body"></div></div>`;
    panel.append(sec);
    const head = sec.querySelector('.set-sec-head'), body = sec.querySelector('.set-body'), sum = sec.querySelector('.set-sec-sum');
    s.render(body, ctx);
    const refresh = () => { sum.textContent = s.summary ? s.summary(body) : ''; };
    refreshers.push(refresh);
    refresh();
    head.addEventListener('click', () => {
      const open = !sec.classList.contains('open');
      sec.classList.toggle('open', open);
      head.setAttribute('aria-expanded', String(open));
    });
  });
  // cập nhật dòng tóm tắt sau mỗi lần chọn
  const refreshAll = () => refreshers.forEach((f) => f());
  panel.addEventListener('click', () => setTimeout(refreshAll));
  panel.addEventListener('input', refreshAll);
  timer.onChange(refreshAll);
  progress.onChange(refreshAll);
  setInterval(() => { if (!panel.hidden) refreshAll(); }, 1000); // đồng hồ đang chạy: tóm tắt đếm lùi
  document.body.append(wrap, panel);

  const open = (on) => {
    panel.hidden = !on;
    if (on) refreshAll(); // âm nền có thể vừa tự bật lại sau lần chạm đầu
    btn.setAttribute('aria-expanded', String(on));
    btn.classList.toggle('on', on);
  };
  btn.addEventListener('click', () => open(panel.hidden));
  panel.querySelector('.info-x').addEventListener('click', () => open(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) open(false); });
  document.addEventListener('pointerdown', (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) open(false);
  });
}
