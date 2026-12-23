// Bìa sách 3D dùng CHÍNH hình bìa SVG của kệ sách (art.js / covers.js) để hai nơi trông giống hệt nhau.
// SVG được vẽ thành ảnh rồi chép lên canvas. Ảnh SVG không được dùng phông của trang → nhúng thẳng các phông cần
// (phông tựa "Sách Xưa" của môn + Be Vietnam Pro, Noto Serif của Google) dưới dạng base64 trong <style>.
// Lỗi bất kì (mạng, phông) → trả null, sách 3D quay về bìa vẽ tay cũ trong stage.js.
import { artDefs, CV_W, ART_H } from './art.js';
import { DESIGNS } from './covers.js';
import { TITLE_FONT } from './art-kit.js';

const GOOGLE = '/native-physics-book/vendor/cover-fonts.css';
const b64 = async (url) => {
  const buf = new Uint8Array(await (await fetch(url)).arrayBuffer());
  let s = ''; for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
};
let googleCss = null;
/** @font-face của Be Vietnam Pro + Noto Serif, mọi tệp woff2 đã đổi sang data URL (chỉ làm một lần). */
async function googleFaces() {
  if (googleCss) return googleCss;
  googleCss = (async () => {
    // chỉ giữ bộ chữ bìa cần (Latin, tiếng Việt, Hi Lạp) — bỏ Kirin… cho đỡ tải và đỡ nhúng
    let css = (await (await fetch(GOOGLE)).text()).split(/(?=\/\* [\w-]+ \*\/)/)
      .filter((r) => /^\/\* (latin|vietnamese|greek) \*\//.test(r)).join('');
    const urls = [...new Set([...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]))];
    const data = await Promise.all(urls.map((u) => b64(u).then((d) => [u, d])));
    data.forEach(([u, d]) => { css = css.split(u).join(`data:font/woff2;base64,${d}`); });
    return css;
  })();
  return googleCss;
}
/** @font-face của phông tựa môn (đọc từ sach-xua.css, cùng nguồn gốc). */
async function titleFace(m) {
  const f = TITLE_FONT[m.emblem]; if (!f) return '';
  const css = await (await fetch('fonts/sach-xua/sach-xua.css')).text();
  const rule = css.split('@font-face').find((r) => r.includes(`'${f[0]}'`)); if (!rule) return '';
  const file = rule.match(/url\('([^']+)'\)/)?.[1]; if (!file) return '';
  return `@font-face${rule.replace(file, `data:font/woff2;base64,${await b64('fonts/sach-xua/' + file)}`)}`;
}

/** Màu nền chính của bìa kệ (để mặt sau + gáy sách 3D cùng màu); null nếu không đọc được. */
export function coverColors(m) {
  const d = DESIGNS[m.emblem] || DESIGNS.tin;
  const bg = d.cover(m).match(/<rect width="600" height="794" fill="(#[0-9a-fA-F]{3,6})"/)?.[1] || null;
  return { cloth: bg, spine: d.spine?.bg?.startsWith('#') ? d.spine.bg : bg };
}

/** Canvas w × h vẽ bìa trước của môn m giống hệt trên kệ. Trả null nếu không dựng được trong `ms`. */
export async function coverCanvas(m, w = 1024, h = Math.round((1024 * ART_H) / CV_W), ms = 6000) {
  const job = (async () => {
    const [g, t] = await Promise.all([googleFaces().catch(() => ''), titleFace(m).catch(() => '')]);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${CV_W} ${ART_H}" preserveAspectRatio="none">`
      + `<style>${g}${t}</style>${artDefs([m]).replace('<svg class="sb-defs"', '<svg')}<use href="#cv-${m.id}" xlink:href="#cv-${m.id}" width="${CV_W}" height="${ART_H}"/></svg>`;
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    await img.decode();
    await new Promise((r) => setTimeout(r, 60));   // để phông nhúng kịp áp dụng trước khi chép
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    URL.revokeObjectURL(img.src);
    return c;
  })();
  return Promise.race([job, new Promise((r) => setTimeout(() => r(null), ms))]).catch(() => null);
}
