// Thiết kế bìa + gáy riêng cho từng môn. Học cách các bộ sách thật làm:
//  • Một KHUNG NHẬN DIỆN CHUNG cho cả bộ (chữ SuperBook góc trái trên, dấu tròn "3D" góc phải, dải chân bìa
//    "ÔN THI TỐT NGHIỆP THPT"; trên gáy: khối SuperBook ở chân gáy) → các cuốn khác nhau vẫn thành một bộ.
//  • Mỗi môn một PHONG CÁCH MINH HOẠ gợi đúng môn: Toán kiểu Thuỵ Sĩ hình học, Văn kiểu bìa vải dán nhãn giấy,
//    Lý kiểu bản vẽ xanh, Hoá ô bảng tuần hoàn, Sinh tranh thực vật học, Sử hoa văn trống đồng Đông Sơn,
//    Địa bản đồ đồng mức, GDKT&PL kiểu Art Deco, Anh kiểu chữ lớn pop, Tin bảng mạch + cửa sổ lệnh, Công nghệ bản vẽ kĩ thuật.
//  • Màu lấy chung từ bảng C (ấm, trầm), xen kẽ bìa sáng – tối để kệ sách có nhịp.
// Mỗi môn: { series: màu khung chung, cover(m): phần vẽ riêng của bìa 600×794, spine: { bg, ink, accent, strip, stripInk, font, deco } }.
import { C, txt, wave, vwave, blob, gearPath, starPath, polar, TITLE_FONT, measure100, esc } from './art-kit.js';

/** Phông tựa của môn + cỡ chữ lớn nhất để mọi dòng vừa maxW (đo bằng canvas; phông chưa tải thì ước lượng). */
export function titleFit(m, lines, maxW, max) {
  const f = TITLE_FONT[m.emblem] || TITLE_FONT.tin;
  const w100 = Math.max(...lines.map((s) => measure100(s, f) ?? s.length * 60));
  return { f, fs: Math.min(max, Math.floor((maxW * 100) / w100)) };
}
export const fontAttr = (f) => `font-family="'${f[0]}', 'Noto Serif', serif" font-weight="${f[1]}" font-style="${f[2]}"`;

/** Tên môn cỡ lớn bằng phông tựa "Sách Xưa" riêng của môn, tự co cho vừa maxW. */
function title(m, x, y, o = {}) {
  const { size = 104, maxW = 512, anchor = 'start', fill = C.ink, lh = 1.08, kick } = o;
  const lines = m.title.split('\n');
  const { f, fs } = titleFit(m, lines, maxW, size);
  // dòng tên tiếng Anh nhỏ phía trên: cách đủ xa để dấu tiếng Việt (Ố, Ọ, Ệ…) của chữ tựa không chạm vào
  const k = kick ? kicker(x + 4, Math.round(y - (lines.length - 1) * fs * lh - fs * 0.98 - 8), m.en, kick) : '';
  return k + lines.map((s, i) => `<text x="${x}" y="${(y - (lines.length - 1 - i) * fs * lh).toFixed(1)}" ${fontAttr(f)} font-size="${fs}" fill="${fill}"`
    + `${anchor !== 'start' ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`).join('');
}
const kicker = (x, y, s, fill, anchor = 'start', size = 17) => txt(x, y, s, { size, fill, anchor, ls: 5, w: 700 });

/* ===================================================================== TOÁN — hình học kiểu Thuỵ Sĩ */
const toan = {
  series: { ink: C.ink, roundel: C.brick, roundelInk: C.cream, strip: C.ink, stripInk: C.cream },
  cover: (m) => `
    <rect width="600" height="794" fill="${C.cream}"/>
    <rect width="600" height="794" fill="url(#sb-grid-dk)"/>
    <circle cx="400" cy="330" r="160" fill="${C.brick}"/>
    <path d="M70 560 H300 L70 330 Z" fill="${C.navy}"/>
    <path d="M300 560 A90 90 0 0 1 480 560 Z" fill="${C.mustard}" style="mix-blend-mode:multiply"/>
    ${txt(470, 330, 'π', { font: 'serif', italic: true, size: 120, fill: C.cream, anchor: 'middle' })}
    <g stroke="${C.ink}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M40 560 H560 M548 552 L560 560 L548 568"/><path d="M70 600 V110 M62 122 L70 110 L78 122"/>
      <path d="M120 130 Q300 770 480 130" stroke-width="4.5"/>
      <path d="M300 450 V560 M300 450 H70" stroke-dasharray="6 7" opacity=".55"/>
    </g>
    ${[[210, 370], [300, 450], [390, 370]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="${C.cream}" stroke="${C.ink}" stroke-width="3"/>`).join('')}
    ${txt(250, 150, 'y = ax² + bx + c', { font: 'mono', size: 21, w: 600, fill: C.ink, anchor: 'middle' })}
    ${title(m, 40, 702, { kick: C.brick })}`,
  spine: {
    bg: C.cream, ink: C.ink, accent: C.brick, strip: C.ink, stripInk: C.cream, font: 'sans', textH: 48,
    deco: `<rect width="112" height="794" fill="url(#sb-grid-dk)"/><circle cx="104" cy="14" r="46" fill="${C.brick}"/>
      <path d="M0 794 V744 L52 794 Z" fill="${C.navy}"/><path d="M62 794 A26 26 0 0 1 112 794 Z" fill="${C.mustard}"/>`,
  },
};

/* ===================================================================== NGỮ VĂN — bìa vải dán nhãn giấy */
const van = {
  series: { ink: C.gold, roundel: C.gold, roundelInk: C.green, strip: '#22372a', stripInk: C.gold },
  cover: (m) => `
    <rect width="600" height="794" fill="${C.green}"/>
    <rect width="600" height="794" fill="url(#sb-weave)"/>
    <rect width="600" height="794" fill="url(#sb-lattice)"/>
    <rect x="22" y="96" width="556" height="624" fill="none" stroke="${C.gold}" stroke-width="1.5" opacity=".7"/>
    <rect x="86" y="128" width="428" height="540" rx="5" fill="#eee2c6"/>
    <rect x="98" y="140" width="404" height="516" fill="none" stroke="${C.green}" stroke-width="2.5"/>
    <rect x="105" y="147" width="390" height="502" fill="none" stroke="${C.green}" stroke-width="1"/>
    ${kicker(300, 200, m.en, C.brick, 'middle')}
    ${title(m, 300, 300, { font: 'serif', italic: true, w: 700, size: 96, maxW: 360, anchor: 'middle', fill: C.green })}
    <path d="M190 330 H284 M316 330 H410" stroke="${C.brick}" stroke-width="2"/>
    <rect x="293" y="323" width="14" height="14" fill="${C.brick}" transform="rotate(45 300 330)"/>
    <g stroke-linecap="round" stroke-linejoin="round">
      <path d="M140 430 Q160 392 204 366" stroke="${C.green}" stroke-width="2.5" fill="none"/>
      ${[[150, 412, -60], [164, 392, 20], [176, 382, -80], [190, 372, 10], [200, 366, -40]].map(([x, y, a]) =>
        `<ellipse cx="${x}" cy="${y}" rx="15" ry="5.5" fill="${C.moss}" transform="rotate(${a} ${x} ${y})"/>`).join('')}
      <path d="M168 574 Q236 552 300 578 V464 Q236 440 168 460 Z M432 574 Q364 552 300 578 V464 Q364 440 432 460 Z" fill="${C.green}"/>
      <path d="M178 560 Q240 540 300 562 V452 Q240 430 178 450 Z M422 560 Q360 540 300 562 V452 Q360 430 422 450 Z"
        fill="#f8f0dc" stroke="${C.green}" stroke-width="3"/>
      <g stroke="${C.green}" stroke-width="2" fill="none" opacity=".45">
        ${[0, 1, 2, 3, 4].map((i) => `<path d="M194 ${472 + i * 16} Q240 ${458 + i * 16} 286 ${474 + i * 16}"/><path d="M314 ${474 + i * 16} Q360 ${458 + i * 16} 406 ${472 + i * 16}"/>`).join('')}
      </g>
      <path d="M326 468 C356 420 402 372 454 344 C432 392 388 440 334 474 Z" fill="${C.brick}"/>
      <path d="M314 482 L454 344" stroke="#3a2a20" stroke-width="2.5"/>
      <g stroke="#f3e3c4" stroke-width="1.5" opacity=".6">${[0, 1, 2, 3, 4, 5].map((i) => {
        const x = 344 + i * 17, y = 452 - i * 16.5; return `<path d="M${x} ${y} l14 -2"/>`; }).join('')}</g>
    </g>
    ${txt(300, 624, 'Đọc hiểu · Nghị luận', { font: 'serif', italic: true, w: 400, size: 22, fill: C.green, anchor: 'middle', op: 0.85 })}`,
  spine: {
    bg: C.green, ink: C.green, accent: C.gold, strip: '#22372a', stripInk: C.gold, font: 'serif', textH: 58,
    deco: `<rect width="112" height="794" fill="url(#sb-lattice)"/>
      <rect x="15" y="158" width="82" height="500" rx="3" fill="#eee2c6"/>
      <rect x="21" y="164" width="70" height="488" fill="none" stroke="${C.green}" stroke-width="1.5"/>`,
  },
};

/* ===================================================================== VẬT LÍ — bản vẽ xanh (blueprint) */
const vatLi = {
  series: { ink: C.cream, roundel: C.mustard, roundelInk: C.navy, strip: '#172f4b', stripInk: C.cream },
  cover: (m) => `
    <rect width="600" height="794" fill="#213f63"/>
    <rect width="600" height="794" fill="url(#sb-grid-lt)"/>
    <rect width="600" height="794" fill="url(#sb-grid-lt2)"/>
    <g stroke="${C.cream}" stroke-width="2.5" fill="none" stroke-linecap="round">
      <path d="M100 150 H200"/><path d="${[110, 130, 150, 170, 190].map((x) => `M${x} 150 L${x - 12} 136`).join(' ')}" stroke-width="1.5"/>
      <path d="M150 150 L230 340"/><path d="M150 150 L70 340" stroke-dasharray="5 6" opacity=".55"/>
      <path d="M70 340 A206 206 0 0 0 230 340" stroke-dasharray="7 7" opacity=".6"/>
      <path d="M150 200 A50 50 0 0 0 170 196" stroke-width="1.5"/>
      <circle cx="70" cy="340" r="22" stroke-dasharray="5 5" opacity=".55"/>
      ${[0, 60, -60].map((r) => `<ellipse cx="430" cy="260" rx="105" ry="36" transform="rotate(${r} 430 260)"/>`).join('')}
      <path d="M40 466 H560" stroke-dasharray="4 7" opacity=".35"/>
      <path d="M240 422 V394 M400 422 V394" stroke-dasharray="3 4" stroke-width="1.5"/>
      <path d="M244 404 H396 M252 397 L244 404 L252 411 M388 397 L396 404 L388 411" stroke-width="1.8"/>
    </g>
    <circle cx="230" cy="340" r="22" fill="${C.mustard}"/>
    <circle cx="430" cy="260" r="13" fill="${C.mustard}"/>
    ${[[535, 260], [482.5, 350.9], [377.5, 350.9]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="${C.cream}"/>`).join('')}
    <path d="${wave(40, 560, 466, 42, 160)}" stroke="${C.mustard}" stroke-width="4.5" fill="none" stroke-linecap="round"/>
    ${txt(166, 228, 'θ', { font: 'serif', italic: true, size: 24, fill: C.cream })}
    ${txt(320, 390, 'λ', { font: 'serif', italic: true, size: 28, fill: C.cream, anchor: 'middle' })}
    ${txt(60, 404, 'T = 2π√(l/g)', { font: 'mono', size: 20, w: 600, fill: C.cream, op: 0.85 })}
    ${title(m, 40, 706, { fill: C.cream, size: 180, kick: C.mustard })}`,
  spine: {
    bg: '#213f63', ink: C.cream, accent: C.mustard, strip: C.mustard, stripInk: C.navy, font: 'sans', ls: 9,
    deco: `<rect width="112" height="794" fill="url(#sb-grid-lt)"/>
      <path d="${wave(0, 112, 30, 10, 56)}" stroke="${C.mustard}" stroke-width="3" fill="none"/>
      <path d="${wave(0, 112, 774, 8, 37, 1)}" stroke="${C.cream}" stroke-width="2" fill="none" opacity=".6"/>`,
  },
};

/* ===================================================================== HOÁ HỌC — ô bảng tuần hoàn */
const TILE = [ // [kí hiệu, số hiệu, hàng, cột, màu]
  ['H', 1, 0, 0, C.slate], ['He', 2, 0, 4, C.sand],
  ['Li', 3, 1, 0, C.brick], ['C', 6, 1, 2, C.teal], ['N', 7, 1, 3, C.teal], ['O', 8, 1, 4, C.teal],
  ['Na', 11, 2, 0, C.brick], ['Mg', 12, 2, 1, C.mustard], ['S', 16, 2, 3, C.sand], ['Cl', 17, 2, 4, C.sand],
  ['K', 19, 3, 0, C.brick], ['Fe', 26, 3, 2, C.mustard], ['Cu', 29, 3, 3, C.mustard],
];
const LIGHT = new Set([C.sand, C.mustard]);
const hoa = {
  series: { ink: C.cream, roundel: C.mustard, roundelInk: C.aubergine, strip: '#2e2245', stripInk: C.mustard },
  cover: (m) => {
    const hex = Array.from({ length: 6 }, (_, k) => polar(300, 166, 40, -90 + k * 60).join(' ')).join(' L');
    return `
    <rect width="600" height="794" fill="${C.aubergine}"/>
    <rect width="600" height="794" fill="url(#sb-weave)"/>
    ${TILE.map(([s, z, r, c, col]) => {
      const x = 60 + c * 98, y = 120 + r * 98, ink = LIGHT.has(col) ? C.ink : C.cream;
      return `<rect x="${x}" y="${y}" width="92" height="92" rx="6" fill="${col}"/>
        ${txt(x + 9, y + 21, String(z), { font: 'mono', size: 15, w: 600, fill: ink, op: 0.85 })}
        ${txt(x + 46, y + 68, s, { font: 'serif', size: 42, w: 700, fill: ink, anchor: 'middle' })}`;
    }).join('')}
    <g stroke="${C.cream}" stroke-width="3" fill="none" stroke-linejoin="round">
      <path d="M${hex} Z"/><circle cx="300" cy="166" r="23"/><path d="M334.6 146 L362 130"/>
      <path d="M478 424 H518 M486 424 V454 L462 498 Q460 504 466 504 H530 Q536 504 534 498 L510 454 V424"/>
    </g>
    <path d="M470 486 Q498 478 526 486 L534 498 Q536 504 530 504 H466 Q460 504 462 498 Z" fill="${C.mustard}"/>
    ${[[496, 470, 5], [510, 456, 3.5], [500, 444, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${C.cream}" stroke-width="2"/>`).join('')}
    ${txt(366, 138, 'OH', { size: 22, w: 700, fill: C.cream })}
    ${txt(204, 470, 'C₆H₆', { font: 'serif', italic: true, size: 26, w: 400, fill: C.cream, anchor: 'middle', op: 0.8 })}
    ${title(m, 40, 690, { fill: C.cream, kick: C.mustard })}`;
  },
  spine: {
    bg: C.aubergine, ink: C.cream, accent: C.mustard, strip: '#2e2245', stripInk: C.mustard, font: 'sans',
    deco: [C.brick, C.teal, C.mustard, C.sand].map((c, i) => `<rect x="${8 + i * 25}" y="10" width="22" height="22" rx="3" fill="${c}"/>`
      + `<rect x="${8 + i * 25}" y="764" width="22" height="22" rx="3" fill="${c}"/>`).join(''),
  },
};

/* ===================================================================== SINH HỌC — tranh thực vật học */
const leaf = (x, y, len, a, col) => `<g transform="translate(${x} ${y}) rotate(${a})">
  <path d="M0 0 Q${len * 0.5} ${-len * 0.34} ${len} 0 Q${len * 0.5} ${len * 0.34} 0 0 Z" fill="${col}"/>
  <path d="M2 0 H${len - 6}" stroke="${C.cream}" stroke-width="1.5" opacity=".55"/></g>`;
const sinh = {
  series: { ink: C.forest, roundel: C.brick, roundelInk: C.cream, strip: C.forest, stripInk: C.cream },
  cover: (m) => {
    const y0 = 318, y1 = 676, P = 150, A = 46;
    let rungs = '';
    for (let y = y0 + 8, i = 0; y < y1; y += 17, i++) {
      const a = Math.sin(((y - y0) / P) * Math.PI * 2) * A;
      if (Math.abs(a) < 12) continue;
      rungs += `<path d="M${300 + a} ${y} H${300 - a}" stroke="${i % 2 ? C.mustard : C.brick}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return `
    <rect width="600" height="794" fill="${C.paper}"/>
    <rect x="24" y="96" width="552" height="628" fill="none" stroke="${C.forest}" stroke-width="1.5"/>
    <rect x="31" y="103" width="538" height="614" fill="none" stroke="${C.forest}" stroke-width=".8"/>
    ${kicker(300, 152, m.en, C.brick, 'middle')}
    ${title(m, 300, 238, { font: 'serif', italic: true, w: 700, size: 92, maxW: 440, anchor: 'middle', fill: C.forest })}
    <path d="M220 266 H380" stroke="${C.forest}" stroke-width="1.5"/>
    ${rungs}
    <path d="${vwave(y0, y1, 300, A, P, Math.PI)}" stroke="${C.moss}" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="${vwave(y0, y1, 300, A, P)}" stroke="${C.forest}" stroke-width="7" fill="none" stroke-linecap="round"/>
    ${leaf(300, 318, 52, -52, C.moss)}${leaf(300, 318, 52, -128, C.forest)}
    ${leaf(346, 356, 62, -18, C.forest)}${leaf(254, 432, 62, 196, C.moss)}
    ${leaf(346, 506, 58, -10, C.moss)}${leaf(254, 582, 60, 190, C.forest)}${leaf(346, 656, 50, 12, C.forest)}
    <g fill="${C.brick}"><circle cx="124" cy="420" r="50" fill-opacity=".12" stroke="${C.brick}" stroke-width="3"/>
      <circle cx="132" cy="412" r="17" fill-opacity=".75"/><circle cx="104" cy="444" r="5" fill-opacity=".5"/><circle cx="150" cy="446" r="4" fill-opacity=".5"/>
      <circle cx="478" cy="566" r="40" fill-opacity=".12" stroke="${C.brick}" stroke-width="3"/>
      <circle cx="470" cy="560" r="13" fill-opacity=".75"/><circle cx="494" cy="584" r="4" fill-opacity=".5"/></g>
    ${txt(120, 498, 'tế bào', { font: 'serif', italic: true, w: 400, size: 18, fill: C.forest, anchor: 'middle', op: 0.75 })}
    ${txt(300, 706, 'Tế bào · Di truyền · Tiến hoá', { font: 'serif', italic: true, w: 400, size: 20, fill: C.forest, anchor: 'middle', op: 0.85 })}`;
  },
  spine: {
    bg: C.paper, ink: C.forest, accent: C.moss, strip: C.forest, stripInk: C.cream, font: 'serif',
    deco: `${leaf(56, 40, 40, -150, C.moss)}${leaf(56, 40, 40, -30, C.forest)}${leaf(56, 778, 36, -160, C.forest)}${leaf(56, 778, 36, -20, C.moss)}`,
  },
};

/* ===================================================================== LỊCH SỬ — mặt trống đồng Đông Sơn */
function drum(cx, cy, col) {
  let s = `<g stroke="${col}" fill="none">`;
  s += `<circle cx="${cx}" cy="${cy}" r="296" stroke-width="4"/><circle cx="${cx}" cy="${cy}" r="272" stroke-width="2"/>`;
  for (let a = 0; a < 360; a += 3) { const [x1, y1] = polar(cx, cy, 276, a), [x2, y2] = polar(cx, cy, 292, a); s += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke-width="2"/>`; }
  s += `<circle cx="${cx}" cy="${cy}" r="214" stroke-width="2"/>`;
  for (let a = 0; a < 360; a += 9) { const [x, y] = polar(cx, cy, 199, a); s += `<circle cx="${x}" cy="${y}" r="7" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2" fill="${col}"/>`; }
  s += `<circle cx="${cx}" cy="${cy}" r="184" stroke-width="2"/>`;
  let z = '';
  for (let a = 0; a <= 360; a += 4) { const [x, y] = polar(cx, cy, a % 8 ? 158 : 178, a); z += `${z ? 'L' : 'M'}${x} ${y} `; }
  s += `<path d="${z}" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="150" stroke-width="2"/>`;
  for (let a = 0; a < 360; a += 5) { const [x1, y1] = polar(cx, cy, 112, a), [x2, y2] = polar(cx, cy, 140, a); s += `<path d="M${x1} ${y1} L${x2} ${y2}" stroke-width="2"/>`; }
  s += `<circle cx="${cx}" cy="${cy}" r="104" stroke-width="2"/></g>`;
  // chim Lạc bay quanh vành
  for (let a = 0; a < 360; a += 30) {
    const [x, y] = polar(cx, cy, 244, a);
    s += `<path transform="translate(${x} ${y}) rotate(${a + 90})" fill="${col}" d="M-32 3 Q-10 -6 10 -4 L36 -14 L27 -3 L38 1 L10 5 Q-10 9 -32 3 Z M0 -4 L-12 -20 L8 -6 Z M-24 2 L-40 -6 L-34 6 Z"/>`;
  }
  s += `<path d="${starPath(cx, cy, 30, 96, 14)}" fill="${col}"/><circle cx="${cx}" cy="${cy}" r="26" fill="${C.oxblood}" stroke="${col}" stroke-width="3"/>`;
  return s;
}
const su = {
  series: { ink: C.cream, roundel: C.bronze, roundelInk: C.oxblood, strip: '#3f160f', stripInk: C.bronze },
  cover: (m) => `
    <rect width="600" height="794" fill="${C.oxblood}"/>
    <rect width="600" height="794" fill="url(#sb-weave)"/>
    <g opacity=".92">${drum(300, 650, C.bronze)}</g>
    ${kicker(300, 134, m.en, C.bronze, 'middle')}
    ${title(m, 300, 242, { font: 'serif', w: 700, size: 108, maxW: 460, anchor: 'middle', fill: C.cream })}
    <path d="M170 278 H284 M316 278 H430" stroke="${C.bronze}" stroke-width="2"/>
    <rect x="293" y="271" width="14" height="14" fill="${C.bronze}" transform="rotate(45 300 278)"/>`,
  spine: {
    bg: C.oxblood, ink: C.cream, accent: C.bronze, strip: C.bronze, stripInk: C.oxblood, font: 'serif', textH: 50,
    deco: (() => {
      let z = '', t = '';
      for (let x = 0; x <= 112; x += 8) z += `${z ? 'L' : 'M'}${x} ${x % 16 ? 38 : 28} `;
      for (let x = 4; x < 112; x += 7) t += `M${x} 8 V20 M${x} 770 V782 `;
      return `<g stroke="${C.bronze}" fill="none" stroke-width="2"><path d="${t}"/><path d="${z}"/><path d="M0 46 H112 M0 762 H112"/></g>`;
    })(),
  },
};

/* ===================================================================== ĐỊA LÍ — bản đồ đường đồng mức */
const LAYERS = [[1.22, '#4b86a0'], [1, C.sand], [0.82, '#b3c48c'], [0.65, '#86a96a'], [0.49, '#5f8f5a'], [0.34, '#a8875a'], [0.2, '#8a6440'], [0.08, C.cream]];
const dia = {
  series: { ink: C.cream, roundel: C.sand, roundelInk: C.sea, strip: '#234a5e', stripInk: C.cream },
  cover: (m) => `
    <rect width="600" height="794" fill="${C.sea}"/>
    <g stroke="${C.cream}" stroke-width="1.2" stroke-dasharray="3 7" opacity=".28">
      ${[170, 300, 430, 560].map((y) => `<path d="M0 ${y} H600"/>`).join('')}${[130, 270, 410, 550].map((x) => `<path d="M${x} 90 V736"/>`).join('')}
    </g>
    ${LAYERS.map(([k, col], i) => `<path d="${blob(322 + i * 3, 336 - i * 4, 170 * k)}" fill="${col}" ${i ? 'stroke="rgba(50,35,20,.35)" stroke-width="1.5"' : ''}/>`).join('')}
    <g stroke="${C.cream}" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round">
      ${[[60, 150], [470, 140], [80, 560], [520, 520], [150, 620]].map(([x, y]) => `<path d="${wave(x, x + 36, y, 4, 18)}"/>`).join('')}
    </g>
    <path d="M150 446 Q220 406 260 376 T352 306" stroke="${C.brick}" stroke-width="3" stroke-dasharray="8 7" fill="none"/>
    <path d="M352 306 l-6 -22 a8 8 0 1 1 12 0 Z" fill="${C.brick}"/><circle cx="352" cy="279" r="3" fill="${C.cream}"/>
    <g transform="translate(510 650)">
      <circle r="44" fill="none" stroke="${C.cream}" stroke-width="1.5" opacity=".6"/>
      <path d="M0 -40 L8 -8 L40 0 L8 8 L0 40 L-8 8 L-40 0 L-8 -8 Z" fill="${C.cream}" opacity=".9"/>
      <path d="M0 -40 L8 -8 L0 0 Z M40 0 L8 8 L0 0 Z M0 40 L-8 8 L0 0 Z M-40 0 L-8 -8 L0 0 Z" fill="${C.sea}" opacity=".5"/>
      ${txt(0, -52, 'B', { size: 18, w: 800, fill: C.cream, anchor: 'middle' })}
    </g>
    ${title(m, 40, 706, { fill: C.cream, size: 104, maxW: 400, kick: C.sand })}`,
  spine: {
    bg: C.sea, ink: C.cream, accent: C.sand, strip: C.sand, stripInk: '#1d3f50', font: 'sans',
    deco: `<g stroke="${C.sand}" fill="none" stroke-width="1.6" opacity=".55">
      ${[14, 26, 38].map((y, i) => `<path d="${wave(0, 112, y, 5 - i, 45 + i * 8, i)}"/>`).join('')}
      ${[766, 778].map((y, i) => `<path d="${wave(0, 112, y, 4, 40 + i * 9, i + 1)}"/>`).join('')}</g>`,
  },
};

/* ===================================================================== GDKT & PL — Art Deco */
const luat = {
  series: { ink: C.gold, roundel: C.gold, roundelInk: C.plum, strip: '#351a27', stripInk: C.gold },
  cover: (m) => {
    let rays = '';
    for (let i = 0; i < 24; i += 2) {
      const a1 = 180 + i * 7.5, a2 = a1 + 7.5, [x1, y1] = polar(300, 736, 640, a1), [x2, y2] = polar(300, 736, 640, a2);
      rays += `<path d="M300 736 L${x1} ${y1} L${x2} ${y2} Z"/>`;
    }
    return `
    <rect width="600" height="794" fill="${C.plum}"/>
    <rect width="600" height="794" fill="url(#sb-weave)"/>
    <clipPath id="cp-arch-${m.id}"><path d="M128 736 V472 A172 172 0 0 1 472 472 V736 Z"/></clipPath>
    <g clip-path="url(#cp-arch-${m.id})" fill="${C.gold}" opacity=".16">${rays}</g>
    <g stroke="${C.gold}" fill="none">
      <rect x="22" y="96" width="556" height="626" stroke-width="1.5"/>
      <path d="M22 140 H44 V118 H66 V96 M578 140 H556 V118 H534 V96 M22 678 H44 V700 H66 V722 M578 678 H556 V700 H534 V722" stroke-width="1.5"/>
      <path d="M110 736 V470 A190 190 0 0 1 490 470 V736" stroke-width="3"/>
      <path d="M128 736 V472 A172 172 0 0 1 472 472 V736" stroke-width="1.2"/>
      <path d="M286 282 H314 M280 290 H320" stroke-width="2"/>
    </g>
    <g transform="translate(175 392) scale(1.25)" fill="none" stroke="${C.gold}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" color="${C.gold}">
      <path d="M100 26 V172 M66 172 H134 M30 52 H170"/><circle cx="100" cy="26" r="7" stroke="none" fill="currentColor"/>
      <path d="M30 52 L10 112 H50 Z M170 52 L150 112 H190 Z"/><path d="M10 112 Q30 128 50 112 M150 112 Q170 128 190 112" fill="${C.gold}" fill-opacity=".35"/>
    </g>
    <g stroke="${C.gold}" stroke-width="2" fill="${C.plum}">
      ${[714, 700, 686, 672].map((y) => `<path d="M44 ${y} V${y - 8} A26 9 0 0 1 96 ${y - 8} V${y} A26 9 0 0 1 44 ${y} Z"/><ellipse cx="70" cy="${y - 8}" rx="26" ry="9"/>`).join('')}
      ${[[504, 30], [522, 50], [540, 76]].map(([x, h]) => `<rect x="${x}" y="${716 - h}" width="12" height="${h}" fill="${C.gold}" fill-opacity=".5"/>`).join('')}
    </g>
    ${kicker(300, 136, m.en, C.gold, 'middle', 15)}
    ${title(m, 300, 252, { font: 'serif', italic: true, w: 700, size: 54, maxW: 470, anchor: 'middle', fill: C.gold, lh: 1.15 })}`;
  },
  spine: {
    bg: C.plum, ink: C.gold, accent: C.gold, strip: C.gold, stripInk: C.plum, font: 'serif',
    deco: `<g stroke="${C.gold}" fill="none" stroke-width="2">${[10, 22, 34].map((y) => `<path d="M0 ${y + 10} L56 ${y} L112 ${y + 10}"/>`).join('')}
      ${[764, 776].map((y) => `<path d="M0 ${y} L56 ${y + 10} L112 ${y}"/>`).join('')}</g>`,
  },
};

/* ===================================================================== TIẾNG ANH — chữ lớn kiểu pop */
const anh = {
  series: { ink: C.navy, roundel: C.navy, roundelInk: C.mustard, strip: C.navy, stripInk: '#e8bf62' },
  cover: (m) => `
    <rect width="600" height="794" fill="#e3b04b"/>
    <rect width="600" height="794" fill="url(#sb-dots)"/>
    ${txt(20, 474, 'A', { size: 400, w: 800, fill: C.navy })}
    ${txt(254, 520, 'b', { size: 340, w: 800, fill: C.brick, extra: 'style="mix-blend-mode:multiply"' })}
    ${txt(410, 500, 'c', { size: 290, w: 800, fill: C.paper, op: 0.92 })}
    <rect x="44" y="104" width="104" height="54" rx="27" fill="${C.navy}"/><path d="M78 156 L70 178 L100 156 Z" fill="${C.navy}"/>
    ${txt(96, 141, 'Hi!', { size: 26, w: 800, fill: C.paper, anchor: 'middle' })}
    <rect x="306" y="110" width="244" height="76" rx="38" fill="${C.paper}"/><path d="M384 184 L372 214 L414 184 Z" fill="${C.paper}"/>
    ${txt(428, 161, 'Hello!', { size: 36, w: 800, fill: C.navy, anchor: 'middle' })}
    ${title(m, 40, 692, { fill: C.navy, size: 96, kick: C.brick })}`,
  spine: {
    bg: '#e3b04b', ink: C.navy, accent: C.navy, strip: C.navy, stripInk: '#e8bf62', font: 'sans',
    deco: `<rect width="112" height="794" fill="url(#sb-dots)"/>
      ${txt(56, 52, '“', { font: 'serif', size: 90, w: 700, fill: C.brick, anchor: 'middle' })}
      <rect x="0" y="766" width="112" height="8" fill="${C.brick}"/><rect x="0" y="780" width="112" height="4" fill="${C.navy}"/>`,
  },
};

/* ===================================================================== TIN HỌC — bảng mạch + cửa sổ lệnh */
const TRACES = [
  ['M240 418 H190 L160 388 H80', 80, 388], ['M240 448 H100', 100, 448], ['M240 478 H190 L160 508 H90', 90, 508],
  ['M360 418 H420 L450 388 H530', 530, 388], ['M360 448 H500', 500, 448], ['M360 478 H410 L440 508 H520', 520, 508],
  ['M300 400 V332', 300, 332], ['M330 400 V376 L360 346 H430', 430, 346], ['M270 400 V376 L240 346 H170', 170, 346],
  ['M280 496 V540', 280, 540], ['M320 496 V520 L344 544 H400', 400, 544],
];
const tin = {
  series: { ink: C.cream, roundel: C.mustard, roundelInk: '#142a3f', strip: '#0b1a28', stripInk: '#6fc0b8' },
  cover: (m) => `
    <rect width="600" height="794" fill="#142a3f"/>
    <rect width="600" height="794" fill="url(#sb-grid-lt)"/>
    <g stroke="${C.teal}" stroke-width="3" fill="none" stroke-linejoin="round" opacity=".9">${TRACES.map(([d]) => `<path d="${d}"/>`).join('')}</g>
    ${TRACES.map(([, x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${C.mustard}"/>`).join('')}
    <rect x="240" y="400" width="120" height="96" rx="8" fill="#1d3a55" stroke="${C.teal}" stroke-width="2.5"/>
    ${txt(300, 456, 'CPU', { font: 'mono', size: 22, w: 600, fill: C.cream, anchor: 'middle' })}
    <rect x="60" y="116" width="480" height="214" rx="14" fill="#0b1a28" stroke="${C.teal}" stroke-opacity=".7" stroke-width="2"/>
    <circle cx="86" cy="142" r="6" fill="${C.brick}"/><circle cx="108" cy="142" r="6" fill="${C.mustard}"/><circle cx="130" cy="142" r="6" fill="${C.moss}"/>
    <path d="M60 162 H540" stroke="${C.teal}" stroke-opacity=".35"/>
    <text x="84" y="202" font-family="JetBrains Mono, monospace" font-size="21" font-weight="600" fill="${C.cream}"><tspan fill="#6fc0b8">&gt;&gt;&gt; </tspan>print("Xin chào!")</text>
    ${txt(84, 236, 'Xin chào!', { font: 'mono', size: 21, w: 600, fill: C.mustard })}
    <text x="84" y="270" font-family="JetBrains Mono, monospace" font-size="21" font-weight="600" fill="${C.cream}"><tspan fill="#6fc0b8">&gt;&gt;&gt; </tspan>SELECT * FROM HOCSINH</text>
    ${txt(84, 304, '>>>', { font: 'mono', size: 21, w: 600, fill: '#6fc0b8' })}<rect x="140" y="286" width="13" height="23" fill="${C.mustard}"/>
    ${title(m, 40, 694, { fill: C.cream, kick: '#6fc0b8' })}`,
  spine: {
    bg: '#142a3f', ink: C.cream, accent: '#6fc0b8', strip: C.teal, stripInk: '#0b1a28', font: 'sans', textH: 48,
    deco: `<g stroke="${C.teal}" stroke-width="2.5" fill="none"><path d="M20 0 V20 L34 34 V48 M56 0 V44 M92 0 V16 L78 30 V48"/>
      <path d="M24 794 V774 L40 760 M88 794 V770"/></g>
      ${[[34, 48], [56, 44], [78, 48], [40, 760], [88, 770]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${C.mustard}"/>`).join('')}`,
  },
};

/* ===================================================================== CÔNG NGHỆ — bản vẽ kĩ thuật */
const ISO = 'matrix(.866 .5 -.866 .5 0 0)';
const congNghe = {
  series: { ink: C.cream, roundel: C.orange, roundelInk: C.charcoal, strip: C.orange, stripInk: C.charcoal },
  cover: (m) => `
    <rect width="600" height="794" fill="${C.charcoal}"/>
    <rect width="600" height="794" fill="url(#sb-grid-lt)"/>
    ${kicker(44, 134, m.en, C.orange)}
    ${title(m, 40, 220, { fill: C.cream, size: 92 })}
    <g stroke="${C.cream}" fill="none" stroke-width="1.4" opacity=".55">
      <path d="M50 436 H470 M250 340 V530" stroke-dasharray="18 5 3 5"/>
      <path d="M60 296 V340 M440 296 V340" stroke-dasharray="3 4"/>
    </g>
    <path d="M64 304 H436 M74 298 L64 304 L74 310 M426 298 L436 304 L426 310" stroke="${C.orange}" stroke-width="1.8" fill="none"/>
    ${txt(250, 294, 'Ø 220', { font: 'mono', size: 18, w: 600, fill: C.orange, anchor: 'middle' })}
    <g transform="translate(250 460)"><g transform="${ISO}"><path d="${gearPath(0, 0, 90, 110, 18)}" fill="#1f2326" stroke="${C.cream}" stroke-width="1.6" stroke-opacity=".5"/></g></g>
    <g transform="translate(250 436)"><g transform="${ISO}">
      <path d="${gearPath(0, 0, 90, 110, 18)}" fill="${C.orange}" stroke="${C.cream}" stroke-width="2"/>
      <circle r="58" fill="none" stroke="${C.charcoal}" stroke-width="3" stroke-opacity=".5"/>
      <circle r="24" fill="${C.charcoal}" stroke="${C.cream}" stroke-width="2"/></g></g>
    <g transform="translate(449 436)"><g transform="${ISO}"><path d="${gearPath(0, 0, 44, 56, 10)}" fill="#1f2326" stroke="${C.cream}" stroke-width="1.6" stroke-opacity=".5"/></g></g>
    <g transform="translate(449 414)"><g transform="${ISO}">
      <path d="${gearPath(0, 0, 44, 56, 10)}" fill="${C.charcoal}" stroke="${C.cream}" stroke-width="2.2"/>
      <circle r="14" fill="none" stroke="${C.cream}" stroke-width="2"/></g></g>
    <path d="M44 600 H86 L94 586 L106 614 L118 586 L130 614 L142 586 L150 600 H200 M200 588 V612 M210 594 V606 M210 600 H270"
      stroke="${C.cream}" stroke-width="2.4" fill="none" stroke-linejoin="round" opacity=".85"/>
    ${txt(44, 640, 'Mạch điện · Cơ khí · Bản vẽ', { size: 16, w: 500, fill: C.cream, op: 0.7 })}
    <rect x="44" y="660" width="250" height="24" fill="url(#sb-hazard)"/>
    <g stroke="${C.cream}" stroke-width="1.5" fill="none"><rect x="324" y="588" width="232" height="122"/>
      <path d="M324 620 H556 M324 650 H556 M324 680 H556 M404 620 V710"/></g>
    ${txt(440, 610, 'BẢN VẼ KĨ THUẬT', { font: 'mono', size: 14, w: 600, fill: C.cream, anchor: 'middle', ls: 1 })}
    ${[['Tỉ lệ', '1 : 1', 640], ['Vật liệu', 'Thép C45', 670], ['Số', '11 / 11', 700]].map(([a, b, y]) =>
      txt(334, y, a, { font: 'mono', size: 13, w: 400, fill: C.cream, op: 0.7 }) + txt(414, y, b, { font: 'mono', size: 13, w: 600, fill: C.orange })).join('')}`,
  spine: {
    bg: C.charcoal, ink: C.cream, accent: C.orange, strip: C.orange, stripInk: C.charcoal, font: 'sans', textH: 48,
    deco: `<rect width="112" height="794" fill="url(#sb-grid-lt)"/><rect y="12" width="112" height="22" fill="url(#sb-hazard)"/><rect y="766" width="112" height="22" fill="url(#sb-hazard)"/>`,
  },
};

/** Thiết kế theo `emblem` của môn (id cũ vẫn khớp). */
export const DESIGNS = { toan, van, 'vat-li': vatLi, hoa, sinh, su, dia, luat, anh, tin, 'cong-nghe': congNghe };
