// Gọi API tài khoản của máy chủ SuperBook (server/api.mjs). Dùng chung cho kệ sách, trang đăng nhập, trang quản trị.
export async function api(path, body, method) {
  const opt = { method: method || (body ? 'POST' : 'GET'), credentials: 'same-origin', headers: {} };
  if (body !== undefined) { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body); }
  let r;
  try { r = await fetch(path, opt); } catch { throw new Error('Không kết nối được máy chủ. Hãy kiểm tra mạng.'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(j.error || `Lỗi ${r.status}`), { status: r.status });
  return j;
}

export const me = () => api('/api/me').then((j) => j.user).catch(() => null);
export const logout = () => api('/api/logout', {});

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const initials = (name) => String(name || '?').trim().split(/\s+/).slice(-2).map((w) => w[0]).join('').toUpperCase();
