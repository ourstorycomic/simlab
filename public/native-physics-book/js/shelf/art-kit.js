// Bộ công cụ vẽ SVG cho bìa/gáy sách trên kệ: bảng màu chung, chữ, đường sóng, hình loang, bánh răng, biểu tượng nét.
export const CV_W = 600, SP_W = 112, ART_H = 794;

/** Bảng màu chung của cả bộ sách: tông ấm, trầm để các bìa khác phong cách vẫn hợp nhau khi đứng cạnh nhau. */
export const C = {
  cream: '#efe6d2', paper: '#f6eedc', ink: '#1f2a33', brick: '#c8553d', mustard: '#d9a441', navy: '#1f3d5c',
  slate: '#4f7cac', moss: '#5b9a68', forest: '#2f5d4f', teal: '#2f7f7a', sand: '#d9c4a0', gold: '#d9b46a',
  plum: '#4a2536', aubergine: '#3f2f5c', oxblood: '#5c2318', bronze: '#c38b4c', sea: '#2f5f78', charcoal: '#2f3438',
  orange: '#d9783a', green: '#2f4a36',
};

const FONTS = {
  sans: 'Be Vietnam Pro, system-ui, sans-serif',
  serif: 'Noto Serif, Georgia, serif',
  mono: 'JetBrains Mono, Consolas, monospace',
};

/** Phông tựa sách cho từng môn (bộ "Sách Xưa" — fonts.phucnt.org, OFL): [họ phông, độ đậm, kiểu]. Khoá = `emblem`. */
export const TITLE_FONT = {
  toan: ['Khai Tri', 800, 'normal'], van: ['Vet Tay', 600, 'italic'], 'vat-li': ['Tri Thuc', 900, 'normal'],
  hoa: ['No Mau', 900, 'normal'], sinh: ['Mo Phai', 900, 'normal'], su: ['Lich Su', 900, 'italic'],
  dia: ['Que Huong', 900, 'normal'], luat: ['Ba Ra', 800, 'normal'], anh: ['Tre Con', 500, 'normal'],
  tin: ['Vong Dai', 900, 'normal'], 'cong-nghe': ['Tam Suoi', 900, 'italic'],
};
/** Chuỗi `font` CSS cho canvas / thuộc tính của một phông tựa. */
export const fontCss = ([fam, w, st], px) => `${st} ${w} ${px}px "${fam}", "Noto Serif", serif`;
/** Tải trước các phông tựa (để đo bề rộng chữ đúng). Trả về khi xong hoặc sau tối đa `ms`. */
export function loadTitleFonts(ms = 2500) {
  if (!document.fonts?.load) return Promise.resolve();
  const all = Promise.all(Object.values(TITLE_FONT).map((f) => document.fonts.load(fontCss(f, 40), 'Tiếng Việt').catch(() => {})));
  return Promise.race([all, new Promise((r) => setTimeout(r, ms))]);
}
let cvs = null;
/** Hộp chữ thật ở cỡ 100 px: { w, asc, desc } (asc/desc gồm cả dấu tiếng Việt); null nếu phông chưa sẵn sàng. */
export function box100(s, f) {
  if (!document.fonts?.check?.(fontCss(f, 100), s)) return null;
  cvs ||= document.createElement('canvas').getContext('2d');
  cvs.font = fontCss(f, 100);
  const m = cvs.measureText(s);
  return { w: m.width, asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent };
}
/** Bề rộng thật của chuỗi theo phông f ở cỡ 100 px (null nếu phông chưa sẵn sàng). */
export const measure100 = (s, f) => box100(s, f)?.w ?? null;

export const esc =(s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const n1 = (v) => +v.toFixed(1);

/** Một dòng chữ SVG (thuộc tính ghi thẳng, vì lớp CSS không chắc áp vào bản sao trong <use>). */
export function txt(x, y, s, o = {}) {
  const { font = 'sans', w = 700, size = 20, fill = C.ink, anchor = 'start', ls = 0, italic = false, op, extra = '' } = o;
  return `<text x="${x}" y="${y}" font-family="${FONTS[font] || font}" font-weight="${w}" font-size="${size}" fill="${fill}"`
    + (anchor !== 'start' ? ` text-anchor="${anchor}"` : '') + (ls ? ` letter-spacing="${ls}"` : '')
    + (italic ? ' font-style="italic"' : '') + (op != null ? ` opacity="${op}"` : '') + ` ${extra}>${esc(s)}</text>`;
}

/** Cỡ chữ lớn nhất để chuỗi dài nhất vừa bề rộng maxW (k = bề rộng trung bình một kí tự theo cỡ chữ). */
export const fitFs = (lines, maxW, k, max) => Math.min(max, Math.floor(maxW / (Math.max(...lines.map((s) => s.length)) * k)));

/** Đường sóng sin nằm ngang. */
export function wave(x0, x1, y, amp, period, phase = 0, step = 5) {
  let d = '';
  for (let x = x0; x <= x1 + 0.01; x += step) d += `${d ? 'L' : 'M'}${n1(x)} ${n1(y - amp * Math.sin(((x - x0) / period) * Math.PI * 2 + phase))} `;
  return d;
}
/** Đường sóng sin chạy dọc (chuỗi xoắn ADN). */
export function vwave(y0, y1, x, amp, period, phase = 0, step = 5) {
  let d = '';
  for (let y = y0; y <= y1 + 0.01; y += step) d += `${d ? 'L' : 'M'}${n1(x + amp * Math.sin(((y - y0) / period) * Math.PI * 2 + phase))} ${n1(y)} `;
  return d;
}
/** Hình loang khép kín (đảo, đường đồng mức): bán kính dao động theo vài điều hoà cố định. */
export function blob(cx, cy, R, harm = [[0.13, 3, 0.4], [0.08, 5, 1.3], [0.04, 8, 2.1]]) {
  let d = '';
  for (let a = 0; a < 360; a += 5) {
    const t = (a * Math.PI) / 180;
    const r = R * (1 + harm.reduce((s, [amp, f, ph]) => s + amp * Math.sin(f * t + ph), 0));
    d += `${d ? 'L' : 'M'}${n1(cx + r * Math.cos(t))} ${n1(cy + r * Math.sin(t) * 0.92)} `;
  }
  return d + 'Z';
}
/** Răng bánh xe: n răng, bán kính trong r1, ngoài r2. */
export function gearPath(cx, cy, r1, r2, n) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, w = Math.PI / n;
    const p = [[r1, a - w * 0.55], [r2, a - w * 0.32], [r2, a + w * 0.32], [r1, a + w * 0.55]]
      .map(([r, t]) => `${n1(cx + r * Math.cos(t))} ${n1(cy + r * Math.sin(t))}`);
    d += (i ? 'L' : 'M') + p.join(' L') + ' ';
  }
  return d + 'Z';
}
/** Ngôi sao n cánh (mặt trống đồng). */
export function starPath(cx, cy, r1, r2, n) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 ? r1 : r2, t = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${n1(cx + r * Math.cos(t))} ${n1(cy + r * Math.sin(t))}`);
  }
  return `M${pts.join(' L')} Z`;
}
/** Toạ độ trên vòng tròn (góc độ). */
export const polar = (cx, cy, r, deg) => [n1(cx + r * Math.cos((deg * Math.PI) / 180)), n1(cy + r * Math.sin((deg * Math.PI) / 180))];

/** Biểu tượng nét mảnh trong ô 200 × 200 (dùng ở đầu gáy sách). */
export const EMBLEM = {
  toan: `<path d="M34 164 H170 L34 44 Z"/><path d="M34 128 A36 36 0 0 1 70 164"/><path d="M34 150 H48 V164"/>
    <text x="132" y="104" font-family="${FONTS.serif}" font-style="italic" font-weight="700" stroke="none" fill="currentColor" font-size="64">π</text>`,
  van: `<path d="M18 150 Q58 132 100 150 Q142 132 182 150 V74 Q142 56 100 74 Q58 56 18 74 Z"/><path d="M100 74 V150"/>
    <path d="M168 16 Q118 40 104 118"/><path d="M168 16 Q160 58 112 98"/>`,
  'vat-li': `<ellipse cx="100" cy="100" rx="84" ry="30"/><ellipse cx="100" cy="100" rx="84" ry="30" transform="rotate(60 100 100)"/>
    <ellipse cx="100" cy="100" rx="84" ry="30" transform="rotate(-60 100 100)"/><circle cx="100" cy="100" r="11" stroke="none" fill="currentColor"/>`,
  hoa: `<path d="M78 22 H122 M88 22 V82 L42 162 Q38 176 54 176 H146 Q162 176 158 162 L112 82 V22"/>
    <path d="M58 136 Q78 128 100 136 Q122 144 142 136" /><circle cx="86" cy="154" r="6"/><circle cx="112" cy="148" r="4"/>`,
  sinh: `<path d="M66 16 C140 52 140 72 100 100 C60 128 60 148 134 184"/><path d="M134 16 C60 52 60 72 100 100 C140 128 140 148 66 184"/>
    <path d="M80 34 H120 M90 56 H110 M76 142 H124 M88 164 H112" opacity=".75"/>`,
  su: `<circle cx="100" cy="100" r="84"/><circle cx="100" cy="100" r="60" stroke-dasharray="6 7"/>
    <path d="${starPath(100, 100, 12, 40, 12)}" stroke="none" fill="currentColor"/>`,
  dia: `<circle cx="100" cy="96" r="72"/><ellipse cx="100" cy="96" rx="34" ry="72"/><path d="M100 24 V168 M28 96 H172 M38 60 H162 M38 132 H162"/>`,
  luat: `<path d="M100 26 V172 M66 172 H134 M30 52 H170"/><circle cx="100" cy="26" r="7" stroke="none" fill="currentColor"/>
    <path d="M30 52 L10 112 H50 Z M170 52 L150 112 H190 Z"/><path d="M10 112 Q30 128 50 112 M150 112 Q170 128 190 112"/>`,
  anh: `<rect x="14" y="30" width="110" height="74" rx="16"/><path d="M40 104 L34 128 L62 104"/>
    <rect x="80" y="92" width="106" height="70" rx="16"/><path d="M158 162 L166 184 L138 162"/>`,
  tin: `<rect x="22" y="28" width="156" height="104" rx="10"/><path d="M84 132 L76 160 H124 L116 132 M58 172 H142"/>
    <path d="M78 62 L56 80 L78 98 M122 62 L144 80 L122 98 M108 56 L92 104"/>`,
  'cong-nghe': `<path d="${gearPath(92, 104, 52, 70, 10)}"/><circle cx="92" cy="104" r="24"/>
    <path d="${gearPath(162, 46, 20, 30, 8)}"/><circle cx="162" cy="46" r="9"/>`,
};
