// Định dạng công thức cho trang chữ Vật lí (chạy một lần lúc nạp chương, trên chuỗi HTML).
//  • a/b  → phân số dọc (tử trên, gạch ngang, mẫu dưới) — trừ đơn vị: "3 m/s", "8,31 J/(mol·K)", "(m/s)", "g/mol".
//  • √x, √(…) → dấu căn có gạch trên BAO TRỌN biểu thức dưới căn (nét căn vẽ bằng SVG, nối liền gạch trên).
// Chỉ đụng vào phần chữ giữa các thẻ; bỏ qua <code>, <script>, <style>, <textarea>, <svg> và phần tử có class "no-math".
// Muốn giữ nguyên dấu gạch chéo: viết "a∕b" (U+2215) hoặc "a&#47;b".

const SUB = '₀-₉ₐₑₒₓₕₖₗₘₙₚₛₜᵢⱼ₊₋';
const SUP = '⁰¹²³⁴-⁹⁺⁻ⁿ';
// U+E000–U+E0FF: cụm đã định dạng (căn có ngoặc); U+E100–U+E1FF: <sub>/<sup> giữ chỗ
const POST = `[${SUB}${SUP}'’′″\u0304\\uE100-\\uE1FF]*`;
const NUM = '(?:\\d{1,3}(?:[\\u00A0\\u202F ]\\d{3})+(?!\\d)(?:,\\d+)?|\\d+(?:,\\d+)?)';
const PAREN = '\\((?:[^()]|\\([^()]*\\))*\\)';
const BASE = `(?:${NUM}|[A-Za-zΑ-Ωα-ωℓĒ]+|${PAREN}|⟨[^⟨⟩]*⟩|\\|[^|\\s=]{1,24}\\||[\\uE000-\\uE0FF])`;
const ATOM = `√?${BASE}${POST}`;
const OPER = `${ATOM}(?:·?${ATOM})*`;
// không bắt đầu/kết thúc giữa một từ (chữ tiếng Việt có dấu cũng chặn: "vòng/phút", "Đúng/Sai")
const FRAC = new RegExp(`(?<![\\p{L}\\p{N}_)\\]⟩'’])(?<!\\d,)(${OPER})(?:\\/| \\/ )(${OPER})(?![\\p{L}\\p{N}_(])(?!,\\d)`, 'gu');
const SQRT_P = new RegExp(`√(${PAREN})`, 'g');
const SQRT = new RegExp(`√((?:${NUM}|[A-Za-zΑ-Ωα-ωℓĒ]+|[\\uE000-\\uE0FF])${POST})`, 'gu');
// cặp đơn vị luôn giữ gạch chéo
const UNIT_PAIRS = new Set(('m/s m/s² rad/s g/mol kg/mol J/kg J/K J/(kg·K) J/(mol·K) N/m N/m² N/A kg/m³ m²/s² atm/K atm·cm³/K '
  + 'cm³/K km/h W/m² Wb/s V/m A/m e/m vòng/s').split(' '));

const strip = (s) => (new RegExp(`^${PAREN}$`).test(s) ? s.slice(1, -1) : s);
const RAD = '<svg class="m-rad" viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true">'
  + '<path d="M0.3 12 L2.6 10.6 L5.2 19.3 L9.7 0.7 L10 0.7" vector-effect="non-scaling-stroke"/></svg>';
const rootOf = (x) => `<span class="m-sqrt">${RAD}<span class="m-rc">${x}</span></span>`;

function fmtText(t, keep) {
  if (!/[/√]/.test(t)) return t;
  // 1) căn có ngoặc: định dạng phần bên trong (có thể chứa phân số) rồi thay bằng một kí tự giữ chỗ
  t = t.replace(SQRT_P, (_, g) => keep(rootOf(fmtText(g.slice(1, -1), keep))));
  const simple = (s) => s.replace(SQRT, (_, x) => rootOf(x));
  // 2) phân số
  let out = '', last = 0, m;
  FRAC.lastIndex = 0;
  while ((m = FRAC.exec(t))) {
    let [all, a, b] = m;
    const sp = all.includes(' / ') ? ' / ' : '/';
    const before = t.slice(Math.max(0, m.index - 2), m.index);
    if (UNIT_PAIRS.has(`${a}/${b}`) || /[\d⁰¹²³⁴-⁹%)][\s ]$/.test(before)) continue;   // đơn vị: "3 m/s", "10⁻³ atm/K"
    // "3/2·kT" → hệ số 3/2 nhân kT (tử là số đơn thì mẫu chỉ lấy hạt đầu)
    if (/^\d+(,\d+)?$/.test(a) && b.includes('·') && /^\d/.test(b)) {
      b = b.split('·')[0];
      all = a + sp + b;
    }
    const frac = `<span class="m-frac"><span class="m-num">${simple(strip(a))}</span><span class="m-den">${simple(strip(b))}</span></span>`;
    const end = m.index + all.length;
    if (t[m.index - 1] === '(' && t[end] === ')') {
      // "(N/ℓ)": giữ ngoặc dính với phân số, không để xuống dòng giữa chừng
      out += simple(t.slice(last, m.index - 1)) + `<span class="m-grp">(${frac})</span>`;
      last = end + 1;
    } else {
      out += simple(t.slice(last, m.index)) + frac;
      last = end;
    }
    FRAC.lastIndex = last;
  }
  return out + simple(t.slice(last));
}

const SKIP = /^(code|script|style|textarea|svg|pre)$/i;
const VOID = /^(br|img|input|hr|meta|link|wbr|source|col|path|circle|rect|line)$/;

export function mathHtml(html) {
  if (typeof html !== 'string' || !/[/√]/.test(html)) return html;
  const store = [];
  const keep = (s) => { store.push(s); return String.fromCharCode(0xE000 + store.length - 1); };
  const subs = [];
  html = html.replace(/<(sub|sup)>([^<]{1,14})<\/\1>/g, (s) => { subs.push(s); return String.fromCharCode(0xE100 + subs.length - 1); });
  // thẻ thật: "<" liền sau là chữ cái, "/" hoặc "!" — "p < 86" trong câu chữ không bị coi là thẻ
  const parts = html.split(/(<[a-zA-Z/!][^>]*>)/);
  const stack = [];
  let skip = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (i % 2) {                                                      // thẻ
      const m = /^<(\/?)([a-zA-Z][\w-]*)/.exec(p);
      if (!m || /\/>$/.test(p)) continue;
      const tag = m[2].toLowerCase();
      if (VOID.test(tag)) continue;
      if (m[1]) {
        const top = stack.pop();
        if (top) skip -= top.skip;
      } else {
        const s = SKIP.test(tag) || /class="[^"]*\bno-math\b/.test(p) ? 1 : 0;
        stack.push({ tag, skip: s }); skip += s;
      }
    } else if (!skip && p) {
      parts[i] = fmtText(p, keep);
    }
  }
  let out = parts.join('');
  for (let n = 0; n < 4 && /[-]/.test(out); n++) out = out.replace(/[-]/g, (c) => store[c.charCodeAt(0) - 0xE000]);
  return out.replace(/[-]/g, (c) => subs[c.charCodeAt(0) - 0xE100]);
}

// áp cho mọi trang của một chương (html là chuỗi)
export function mathChapter(ch) {
  for (const pg of ch.pages || []) {
    if (typeof pg.html === 'string') pg.html = mathHtml(pg.html);
    // thông báo góc phải (ctx.status / ctx.info) cũng định dạng công thức như trang chữ
    if (typeof pg.scene === 'function' && !pg.scene.mathWrapped) {
      const scene = pg.scene;
      pg.scene = function (ctx, ...rest) {
        const st = ctx.status.bind(ctx), inf = ctx.info.bind(ctx);
        ctx.status = (html) => st(mathHtml(html));
        ctx.info = (title, html) => inf(title, mathHtml(html));
        return scene.call(this, ctx, ...rest);
      };
      pg.scene.mathWrapped = true;
    }
  }
  return ch;
}
