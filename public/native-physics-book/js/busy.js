// Viên báo "đang tải" ở giữa màn hình: hiện sau 150 ms (tải nhanh thì không nháy), busy('') để tắt.
let el = null, timer = 0;
export function busy(text) {
  clearTimeout(timer);
  if (!text) { if (el) el.hidden = true; return; }
  timer = setTimeout(() => {
    if (!el) { el = document.createElement('div'); el.className = 'busy-pill'; el.setAttribute('role', 'status'); document.body.append(el); }
    el.textContent = text; el.hidden = false;
  }, 150);
}
