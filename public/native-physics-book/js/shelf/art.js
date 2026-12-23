// Hình bìa + gáy sách của kệ SuperBook, vẽ bằng SVG (không cần tệp ảnh).
// Mỗi môn có hai <symbol>: #cv-<id> (bìa trước, 600 × 794 — đúng tỉ lệ bìa sách 3D) và #sp-<id> (gáy, 112 × 794).
// Các mặt sách trên kệ và tấm áp phích ở trang chi tiết đều <use> lại hai symbol này.
// Phần vẽ riêng từng môn nằm ở covers.js; tệp này thêm KHUNG NHẬN DIỆN CHUNG của bộ sách lên trên.
import { CV_W, SP_W, ART_H, C, EMBLEM, txt, esc, box100 } from './art-kit.js';
import { DESIGNS, titleFit, fontAttr } from './covers.js';

export { CV_W, SP_W, ART_H };

/** Khung chung cho mọi bìa: chữ SuperBook, dấu tròn huy hiệu, dải chân bìa. */
function series(m, c) {
  return `
    ${txt(44, 70, 'SuperBook', { size: 30, w: 800, fill: c.ink, ls: -0.5 })}
    <circle cx="538" cy="60" r="30" fill="${c.roundel}"/>
    ${txt(538, 70, m.badge, { size: 26, w: 800, fill: c.roundelInk, anchor: 'middle' })}
    <rect y="736" width="600" height="58" fill="${c.strip}"/>
    ${txt(44, 771, (m.tagline || '').toUpperCase(), { size: 15, w: 700, fill: c.stripInk, ls: 2.5 })}
    ${txt(556, 771, m.available ? 'BẢN THỬ NGHIỆM · 2026' : 'SẮP RA MẮT', { size: 15, w: 500, fill: c.stripInk, ls: 2, anchor: 'end', op: 0.85 })}`;
}

function cover(m) {
  const d = DESIGNS[m.emblem] || DESIGNS.tin;
  return `
  <symbol id="cv-${m.id}" viewBox="0 0 ${CV_W} ${ART_H}">
    ${d.cover(m)}
    ${series(m, d.series)}
    <rect width="600" height="794" fill="url(#sb-vig)"/>
  </symbol>`;
}

function spine(m) {
  const d = DESIGNS[m.emblem] || DESIGNS.tin, s = d.spine;
  const t = m.title.replace('\n', ' ');
  // chữ dọc gáy nằm trong y ≈ 180…640, cùng phông tựa với bìa
  // cỡ chữ: vừa chiều dài 420 VÀ chiều cao thật của chữ (kể cả dấu) chiếm tối đa ~70 / 112 bề ngang gáy
  // (to hơn thì chữ đậm như Toán, Tin, Công nghệ trông chật, khó chịu — người dùng góp ý)
  const ls = s.ls || 0; // giãn chữ (phông hẹp như Vật lí trông đầy đặn hơn)
  const { f, fs: fsW0 } = titleFit(m, [t], 420, 200);
  const fsW = ls ? Math.floor(fsW0 * 420 / (420 + ls * (t.length - 1) * 1.0)) : fsW0;
  const b = box100(t, f) || { asc: 95, desc: 22 };
  const fs = Math.min(fsW, Math.floor(((s.textH || 60) * 100) / (b.asc + b.desc)));
  // chữ xoay 90°: phần trên đường chân chữ nằm bên phải → đặt đường chân chữ để hộp chữ nằm giữa gáy
  const bx = 56 - ((b.asc - b.desc) / 2) * (fs / 100);
  const em = EMBLEM[m.emblem] || '';
  return `
  <symbol id="sp-${m.id}" viewBox="0 0 ${SP_W} ${ART_H}">
    <rect width="112" height="794" fill="${s.bg}"/>
    <rect width="112" height="794" fill="url(#sb-weave)"/>
    ${s.deco || ''}
    <g transform="translate(24 66) scale(.32)" fill="none" stroke="${s.accent}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" color="${s.accent}">${em}</g>
    <text transform="translate(${bx.toFixed(1)} 410) rotate(90)" ${fontAttr(f)} font-size="${fs}"${ls ? ` letter-spacing="${ls}"` : ''} fill="${s.ink}" text-anchor="middle">${esc(t)}</text>
    <rect y="672" width="112" height="84" fill="${s.strip}"/>
    ${txt(56, 704, 'Super', { size: 18, w: 800, fill: s.stripInk, anchor: 'middle' })}
    ${txt(56, 725, 'Book', { size: 18, w: 800, fill: s.stripInk, anchor: 'middle' })}
    ${txt(56, 745, m.available ? 'THPT · 3D' : 'SẮP RA', { size: 10, w: 600, fill: s.stripInk, anchor: 'middle', ls: 1.5, op: 0.8 })}
    <rect width="112" height="794" fill="url(#sb-round)"/>
  </symbol>`;
}

/** Một thẻ <svg> ẩn chứa mọi symbol + hoạ tiết dùng chung; gắn vào document một lần. */
export function artDefs(subjects) {
  return `<svg class="sb-defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <pattern id="sb-weave" width="4" height="4" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="rgba(255,255,255,.05)"/><rect width="1" height="4" fill="rgba(0,0,0,.07)"/>
    </pattern>
    <pattern id="sb-grid-dk" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0 H0 V40" fill="none" stroke="rgba(31,42,51,.09)" stroke-width="1"/>
    </pattern>
    <pattern id="sb-grid-lt" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M20 0 H0 V20" fill="none" stroke="rgba(170,200,235,.12)" stroke-width="1"/>
    </pattern>
    <pattern id="sb-grid-lt2" width="100" height="100" patternUnits="userSpaceOnUse">
      <path d="M100 0 H0 V100" fill="none" stroke="rgba(170,200,235,.22)" stroke-width="1.2"/>
    </pattern>
    <pattern id="sb-lattice" width="28" height="28" patternUnits="userSpaceOnUse">
      <path d="M14 3 L25 14 L14 25 L3 14 Z" fill="none" stroke="rgba(217,180,106,.2)" stroke-width="1.2"/>
      <circle cx="0" cy="0" r="1.6" fill="rgba(217,180,106,.28)"/><circle cx="28" cy="28" r="1.6" fill="rgba(217,180,106,.28)"/>
    </pattern>
    <pattern id="sb-dots" width="16" height="16" patternUnits="userSpaceOnUse">
      <circle cx="8" cy="8" r="2" fill="rgba(120,60,20,.13)"/>
    </pattern>
    <pattern id="sb-hazard" width="24" height="24" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="24" height="24" fill="${C.charcoal}"/><rect width="12" height="24" fill="${C.orange}"/>
    </pattern>
    <radialGradient id="sb-vig" cx="50%" cy="45%" r="75%">
      <stop offset="60%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".2"/>
    </radialGradient>
    <linearGradient id="sb-round" x1="0" x2="1">
      <stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset=".22" stop-color="#fff" stop-opacity=".06"/>
      <stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset=".8" stop-color="#000" stop-opacity=".05"/>
      <stop offset="1" stop-color="#000" stop-opacity=".38"/>
    </linearGradient>
  </defs>
  ${subjects.map((m) => cover(m) + spine(m)).join('')}
</svg>`;
}
