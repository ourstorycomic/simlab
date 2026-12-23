// Chương 2 — Khí lí tưởng · trang 2.1 (mô hình động học phân tử chất khí) và 2.2 (lượng chất: mol, N_A, M).
// Phân tử chỉ là TƯỢNG TRƯNG; dụng cụ (hộp kính, bình thép, cân) vẽ theo tỉ lệ CM. Số liệu đi qua vl-core.js.
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, sci, sciA, toK, pressureOf, molecules, MOLAR, moles } from './vl-core.js';
import { P, bench, rbox, routeWire, shot } from './mem-kit.js';
import { rangeCtl } from './vl-ui.js';
import { ic } from './icons.js';
import { sfx } from './sd-sound.js';
import { gridHTML, linesHTML } from '../../engine/fig-dom.js';
import { KM, gasSim, glassBox, thermoPlate, bottle, valveWheel, dialGauge, lcdMeter, scaleBal, paperTable, paperCard, ink, sfxK, css, V3 } from './khi-mem.js';
void THREE;

/* ======================================================================
 * 2.1 · MÔ HÌNH ĐỘNG HỌC PHÂN TỬ CHẤT KHÍ
 * ====================================================================== */
// Hộp kính trong 22 × 11 × 13 cm = 3,15 L; 60 phân tử tượng trưng ở 27 °C ứng với áp suất 1,00·10⁵ Pa.
const DE21 = { Wcm: 22, Hcm: 11, Dcm: 13, N0: 60, t0: 27, p0: 1e5 };
const V21 = (DE21.Wcm * DE21.Hcm * DE21.Dcm) * 1e-6;             // m³
const n21 = moles(DE21.p0, V21, toK(DE21.t0));                    // mol ứng với N0 phân tử tượng trưng
const p21 = (N, T) => pressureOf((n21 * N) / DE21.N0, T, V21);

const html21 = `
<p class="lead">Không nhìn thấy được phân tử khí, nhưng một mô hình đơn giản giải thích được gần như mọi tính chất của chất khí:
vì sao khí dễ nén, vì sao khí gây áp suất lên thành bình, vì sao nóng lên thì áp suất tăng.</p>

${keybox('Mô hình động học phân tử chất khí', `
<ol>
<li>Chất khí gồm rất nhiều phân tử có kích thước <b>rất nhỏ</b> so với khoảng cách giữa chúng.</li>
<li>Các phân tử chuyển động <b>hỗn loạn không ngừng</b>; nhiệt độ càng cao, chuyển động càng nhanh.</li>
<li>Khi chuyển động, phân tử <b>va chạm</b> với nhau và với thành bình; va chạm với thành bình gây ra <b>áp suất</b> khí.</li>
</ol>
<p><b>Khí lí tưởng:</b> phân tử coi như <b>chất điểm</b>, chỉ tương tác khi <b>va chạm</b> (bỏ qua lực hút, lực đẩy khi chưa va chạm).
Khí thực ở áp suất thấp, nhiệt độ không quá thấp gần đúng là khí lí tưởng.</p>`)}

<h3>Áp suất từ đâu ra?</h3>
<p>Hàng tỉ tỉ phân tử liên tục đập vào thành bình như mưa đá đập vào mái tôn. Mỗi cú đập rất nhỏ nhưng tổng cộng tạo ra
một lực đều đặn lên thành. Trên mô hình, mỗi chỗ thành bình <b>loé sáng</b> là một cú va chạm; màn hình bên trái đếm số va chạm mỗi giây.</p>
<ul>
<li><b>Nhiều phân tử hơn</b> (cùng nhiệt độ): số cú đập mỗi giây tăng theo đúng tỉ lệ → áp suất tăng theo tỉ lệ đó.</li>
<li><b>Nóng hơn</b> (cùng số phân tử): phân tử chạy nhanh hơn nên đập <b>nhiều hơn</b> và <b>mạnh hơn</b> → áp suất tăng.</li>
</ul>

<h3>Thông số trạng thái và đơn vị</h3>
<p>Trạng thái của một lượng khí xác định bởi ba <b>thông số trạng thái</b>: áp suất <b>p</b>, thể tích <b>V</b>, nhiệt độ tuyệt đối <b>T</b>.
Quá trình giữ một thông số không đổi gọi là <b>đẳng quá trình</b>: đẳng nhiệt (T không đổi), đẳng áp (p không đổi), đẳng tích (V không đổi).</p>
<table class="vl-table">
<tr><th>Áp suất</th><td>1 Pa = 1 N/m² · 1 bar = 10⁵ Pa · 1 atm = 1,013·10⁵ Pa = 760 mmHg · 1 mmHg ≈ 133 Pa</td></tr>
<tr><th>Thể tích</th><td>1 L = 1 dm³ = 10⁻³ m³ · 1 mL = 1 cm³ = 10⁻⁶ m³</td></tr>
<tr><th>Cột chất lỏng</th><td>p = ρgh; bài ống thuỷ ngân thường tính áp suất bằng cmHg cho gọn</td></tr>
</table>

${predict({
  q: 'Giữ nguyên nhiệt độ 27 °C, bơm thêm vào hộp kín một lượng khí bằng lượng đang có (số phân tử gấp đôi). Áp suất trong hộp thay đổi thế nào?',
  options: ['Không đổi vì nhiệt độ không đổi', 'Tăng gấp đôi', 'Tăng gấp bốn', 'Giảm một nửa vì hộp chật hơn'],
  answer: 'b', run: 'gapdoi',
  explain: 'Nhiệt độ không đổi nên mỗi phân tử vẫn đập vào thành với tốc độ như cũ; số phân tử gấp đôi nên số cú đập mỗi giây gấp đôi → áp suất gấp đôi. Trên mô hình: số va chạm mỗi giây và áp kế cùng tăng gấp đôi.',
})}

${tf({
  stem: 'Theo mô hình động học phân tử chất khí:',
  items: [
    { s: 'Khoảng cách giữa các phân tử khí rất lớn so với kích thước của chúng nên chất khí dễ nén.', a: true, why: 'Phần lớn thể tích khí là khoảng trống giữa các phân tử.' },
    { s: 'Áp suất khí lên thành bình là do các phân tử khí hút thành bình.', a: false, why: 'Áp suất do các phân tử va chạm (đập) lên thành bình; khí lí tưởng bỏ qua lực hút.' },
    { s: 'Trong mô hình khí lí tưởng, các phân tử chỉ tương tác với nhau khi va chạm.', a: true, why: 'Phân tử coi như chất điểm, bỏ qua lực hút/đẩy khi chưa va chạm.' },
    { s: 'Ở 0 °C các phân tử khí đứng yên nên khí không gây áp suất.', a: false, why: 'Bẫy hay gặp: ở 0 °C (273 K) phân tử vẫn chuyển động hỗn loạn. Nhiệt độ cao hơn chỉ làm chúng chuyển động nhanh hơn.' },
  ],
})}

${teacher(`<p>Hộp kính vẽ đúng kích thước (22 × 11 × 13 cm = 3,15 L). <b>60 phân tử chỉ là tượng trưng</b> cho khoảng
${fmt(molecules(n21), 3)} phân tử thật (${fmt(n21, 3)} mol) — vì vậy áp kế đọc theo công thức p = nRT/V với lượng khí thật,
còn số va chạm đếm trên mô hình chỉ có ý nghĩa <b>so sánh</b> (gấp đôi, gấp rưỡi…).</p>
<p>Nút "Đổi sang khí thực" phóng to phân tử và cho chúng hút nhau khi ở gần, chỉ để thấy <b>vì sao</b> khí lí tưởng là một mô hình gần đúng: khí thực khác
khí lí tưởng rõ khi phân tử bị dồn sát nhau (áp suất cao) hoặc chạy chậm (nhiệt độ thấp).</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30, phong cách minh hoạ mềm): hộp kính 22 × 11 × 13 cm trên tấm nung/làm lạnh, bình khí nạp có van tay quay,
// áp kế trên nắp, máy đếm va chạm; mỗi cú va chạm lên thành loé sáng. Bảng số in trên giấy trước bàn.
const B0 = 0.07, K21 = 0.088;
function scene21(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const BX = -0.35, BZ = 0.25;
  const W = DE21.Wcm * K21, H = DE21.Hcm * K21, D = DE21.Dcm * K21;
  const plate = thermoPlate({ w: W + 0.34, d: D + 0.3, h: 0.12 });
  plate.obj.position.set(BX, B0, BZ); ctx.add(plate.obj);
  const box = glassBox({ W, H, D });
  box.obj.position.set(BX, B0 + plate.topY, BZ); ctx.add(box.obj);
  const gas = gasSim({ shape: 'box', N: 120, W, H, D, y0: box.BY, r: 0.03, color: KM.air, flashes: true, streaks: true, streakLen: 0.16 });
  gas.setStreaks(false);
  gas.obj.position.copy(box.obj.position); ctx.add(gas.obj, { pop: false });
  gas.setN(DE21.N0);
  const yBox = B0 + plate.topY;
  // bình khí nạp bên trái + van tay quay + ống đồng vào thành trái
  const bot = bottle({ R: 0.17, H: 0.62, neckR: 0.05, neckH: 0.06, wall: 0.02, cut: false, band: { text: 'KHÍ', hex: 0xe9dfc6 }, N: 0 });
  const BTX = BX - W / 2 - 0.62;
  bot.obj.position.set(BTX, B0, BZ - 0.15); ctx.add(bot.obj);
  const vw = valveWheel({ s: 0.9 }); vw.obj.position.set(BTX, B0 + bot.yTop, BZ - 0.15); ctx.add(vw.obj);
  const out = vw.obj.position.clone().add(vw.outlet);
  const inY = yBox + box.BY + H * 0.55;
  const pipe = routeWire([out, V3(out.x + 0.12, out.y, out.z), V3(out.x + 0.2, inY, BZ - 0.15), V3(BX - W / 2 - 0.02, inY, BZ - 0.15)], P.copper, { r: 0.02, rad: 0.07 });
  ctx.add(pipe, { pop: false });
  const nip = rbox(0.05, 0.08, 0.08, 0.015, P.brass); nip.position.set(BX - W / 2 - 0.04, inY - 0.04, BZ - 0.15); ctx.add(nip);
  // áp kế trên nắp (góc sau – phải), cuống đồng
  const gauge = dialGauge({ max: 4, major: 1, unit: '×10⁵ Pa', r: 0.27, stem: 0.08 });
  const GX = BX + W / 2 - 0.3, GZ = BZ - D / 2 + 0.22;
  gauge.obj.position.set(GX, yBox + box.topY + 0.27 + 0.07 + 0.08, GZ); ctx.add(gauge.obj);
  // máy đếm va chạm (phải)
  const hitM = lcdMeter({ title: 'VA CHẠM LÊN THÀNH', w: 1.2, h: 0.42, d: 0.5, unit: '/s' });
  hitM.obj.position.set(1.75, B0 + 0.02, 0.45); hitM.obj.rotation.y = -0.25; ctx.add(hitM.obj);
  // bảng số in trên giấy trước bàn
  const tab = paperTable({ w: 2.6, d: 0.84, title: 'Hộp kính 22 × 11 × 13 cm = 3,15 L' });
  tab.obj.position.set(-0.9, 0.003, 2.42); ctx.add(tab.obj, { pop: false });
  const note = ink('Phân tử: tượng trưng, không theo tỉ lệ · hộp kính đúng kích thước', 0.07, '#6b6250', 600);
  note.position.set(1.4, 0.004, 2.25); ctx.add(note, { pop: false });

  /* ---------- trạng thái ---------- */
  let N = DE21.N0, t = DE21.t0, real = false, busy = false;
  const rain = sfxK.rain({ k: 0.16, vol: 0.07, f: 3000 });
  let heardCollisions = false;
  const hitLog = [];
  let clock = 0, shownRate = 0, lastUi = 0;
  const speed = () => 0.95 * Math.sqrt(toK(t) / 300);
  function render() {
    const T = toK(t), p = p21(N, T);
    gauge.set(p / 1e5);
    plate.set(t);
    tab.draw([
      ['Số phân tử (tượng trưng)', `${N}`],
      ['Nhiệt độ T', `${fmt(T, 3)} K`],
      ['Va chạm lên thành (đếm)', `${fmt(shownRate, 3)} /s`],
      ['Áp suất p = nRT/V', `${sci(p, 5)} Pa`, '#9a3b2c'],
    ]);
  }
  function say() {
    const T = toK(t), p = p21(N, T);
    ctx.status(`<div class="st-op">${N} phân tử, ${fix(t, 0)} °C → p = ${sci(p, 5)} Pa</div>
      ${real ? '<b>Khí thực:</b> phân tử có kích thước, hút nhau khi ở gần — dồn thành cụm, ít đập vào thành hơn.' : '<b>Khí lí tưởng:</b> phân tử là chất điểm, chỉ tương tác khi va chạm.'}<br>
      Mỗi chỗ loé sáng trên thành là một cú va chạm. Nhiều phân tử hơn → đập nhiều hơn; nóng hơn → đập nhiều hơn và mạnh hơn.`);
  }
  ctx.onFrame((dt) => {
    clock += dt;
    gauge.update(dt);
    const h = gas.update(dt, speed());
    hitLog.push([clock, h]);
    while (hitLog.length && hitLog[0][0] < clock - 2) hitLog.shift();
    if (heardCollisions) rain.feed(h, dt, Math.sqrt(toK(t) / 300));
    if (clock - lastUi > 0.4) {
      lastUi = clock;
      const span = Math.min(2, clock);
      shownRate = span > 0.3 ? hitLog.reduce((a, b) => a + b[1], 0) / span : 0;
      hitM.show(fmt(shownRate, 2));
      render();
    }
  });
  function setN(n) { N = n; gas.setN(n); nSl.set(n); render(); say(); }
  function setT(v) { t = v; tSl.set(v); render(); say(); }

  async function doubleN() {
    if (busy) return; busy = true;
    const from = N, to = Math.min(120, N * 2);
    shot(ctx, V3(BX - 0.4, 1.0, BZ), { zoom: 0.5, hold: 0 });
    heardCollisions = true;
    fx.slide({ dur: 0.5, f: 680, vol: 0.5 });
    await ctx.tween(500, (k) => vw.turn(-k * 3));
    if (!ctx.alive) return;
    if (to > from) fx.hiss({ dur: 1.4, f: 2600, vol: 0.55 });
    for (let i = from; i < to && ctx.alive; i++) {
      gas.inject(i, V3(-W / 2 + 0.05, box.BY + H * 0.55, -0.15), V3(1, 0, 0));
      N = i + 1; nSl.set(N); render();
      await ctx.sleep(1400 / (to - from));
    }
    if (!ctx.alive) return;
    await ctx.tween(500, (k) => vw.turn(-3 + k * 3));
    if (!ctx.alive) return;
    fx.latch({ vol: 0.43 });
    say();
    shot(ctx, V3(1.2, 0.9, 0.2), { zoom: 0.55, hold: 2800 });
    await ctx.sleep(2300);   // đợi số đếm trung bình 2 s ổn định
    busy = false;
    if (!ctx.alive) return;
    const T = toK(t);
    ctx.info('Số phân tử gấp đôi', `Số phân tử ${from} → <b>${to}</b>, nhiệt độ giữ ${fix(t, 0)} °C.<br>
      Áp suất ${sci(p21(from, T), 5)} → <b>${sci(p21(to, T), 5)} Pa</b> (gấp ${fmt(to / from, 2)} lần).<br>
      Số va chạm đếm được mỗi giây cũng tăng xấp xỉ gấp đôi (số đếm trên mô hình dao động quanh giá trị trung bình).`);
  }
  ctx.runs.gapdoi = doubleN;
  const nSl = rangeCtl({ label: 'N', min: 20, max: 120, step: 10, value: N, onInput: (v) => { if (!busy) { heardCollisions = true; setN(v); } } });
  const tSl = rangeCtl({ label: 't', min: -73, max: 327, step: 1, value: t, unit: '°C', onInput: (v) => { if (!busy) { heardCollisions = true; setT(v); } } });
  ctx.controls([
    { label: ic('play', 'Gấp đôi số phân tử'), primary: true, onClick: doubleN },
    { label: ic('pullOut', 'Trạng thái đầu'), onClick: () => { if (busy) return; setT(DE21.t0); setN(DE21.N0); } },
    { label: ic('layers', 'Đổi sang khí thực'), onClick: (b) => {
      heardCollisions = true;
      real = !real; sfx.select(real ? 500 : 760); gas.setReal(real); gas.setRadius(real ? 0.065 : 0.03);
      b.innerHTML = ic('layers', real ? 'Về khí lí tưởng' : 'Đổi sang khí thực'); say();
      shot(ctx, V3(BX, 0.8, BZ), { zoom: 0.5, hold: 3000 });
    } },
    { label: ic('wave', 'Vệt chuyển động'), onClick: (b) => { const on = !b.classList.contains('on'); b.classList.toggle('on', on); gas.setStreaks(on, 0.16); } },
    { label: ic('mic', 'Tắt tiếng va chạm'), onClick: (b) => { rain.on = !rain.on; heardCollisions = true; b.innerHTML = ic('mic', rain.on ? 'Tắt tiếng va chạm' : 'Nghe tiếng va chạm'); } },
    nSl, tSl,
  ]);
  gauge.set(p21(N, toK(t)) / 1e5, true);
  render(); say();
}
export const page21 = {
  title: 'Mô hình động học phân tử chất khí',
  caption: ['Hình 2.1. Hộp khí: thành loé sáng mỗi lần phân tử va chạm', 'Kéo N, t; bơm thêm khí; đổi khí lí tưởng / khí thực'],
  html: html21,
  scene: scene21,
};

/* ======================================================================
 * 2.2 · LƯỢNG CHẤT — MOL, SỐ AVOGADRO, KHỐI LƯỢNG MOL
 * ====================================================================== */
// Ba bình thép cùng thể tích trong 1,00 L, cùng 27 °C, chứa cùng số mol n của O₂, N₂, H₂.
const DE22 = { V: 1e-3, t: 27, n0: 0.1, nDe: 0.25 };
const GASES = [
  { key: 'O2', name: 'O₂', M: MOLAR.O2, bg: '#d5dde6', fg: '#24466e', color: 0x4f6f8f },
  { key: 'N2', name: 'N₂', M: MOLAR.N2, bg: '#ddd6c8', fg: '#2a2d33', color: 0x5f625f },
  { key: 'H2', name: 'H₂', M: MOLAR.H2, bg: '#e8d3c9', fg: '#8a2f22', color: 0x8a4a3c },
];
const p22 = (n) => pressureOf(n, toK(DE22.t), DE22.V);

const html22 = `
<p class="lead">Đề thi hay cho khối lượng khí rồi hỏi số phân tử, hoặc cho số mol rồi hỏi khối lượng. Ba đại lượng nối với nhau
qua <b>khối lượng mol</b> và <b>số Avogadro</b>.</p>

<h3>Mol và khối lượng mol</h3>
<p><b>Mol</b> là lượng chất chứa số hạt bằng số nguyên tử trong 12 g carbon-12, tức <b>N<sub>A</sub> = 6,02·10²³</b> hạt.</p>
<p><b>Khối lượng mol M</b> là khối lượng của 1 mol chất:</p>
<ul>
<li>M<sub>O₂</sub> = 32 g/mol = 0,032 kg/mol</li>
<li>M<sub>N₂</sub> = 28 g/mol &nbsp;·&nbsp; M<sub>H₂</sub> = 2 g/mol &nbsp;·&nbsp; không khí ≈ 29 g/mol</li>
</ul>

${keybox('Lượng chất', `
<div class="fx"><b>n = m/M = N/N<sub>A</sub></b></div>
<p>n (mol): số mol · m: khối lượng · M: khối lượng mol (<b>cùng đơn vị khối lượng với m</b>: g với g/mol, kg với kg/mol) · N: số phân tử.</p>`)}

<h3>Ví dụ (Dạng 1)</h3>
<p>8 g khí oxygen (M = 32 g/mol) chứa bao nhiêu phân tử?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>n = 8/32 = 0,25 mol</div>
<div>N = 0,25 · 6,02·10²³ ≈ <b>1,51·10²³</b> phân tử.</div>
</div>

<h3>Mô hình: cùng số mol, khác khối lượng</h3>
<p>Ba bình thép bên phải cùng thể tích trong <b>1,00 L</b>, cùng <b>27 °C</b>, mỗi bình chứa <b>cùng số mol</b> một khí khác nhau.
Cân điện tử đã trừ khối lượng vỏ bình nên chỉ khối lượng khí. Kéo thanh n để thay đổi lượng khí nạp vào cả ba bình.</p>

${predict({
  q: 'Nạp vào mỗi bình 0,25 mol khí. Cân và áp kế của ba bình chỉ thế nào?',
  options: ['Ba cân chỉ như nhau, ba áp kế khác nhau', 'Ba cân khác nhau (bình O₂ nặng nhất), ba áp kế chỉ như nhau', 'Cả cân lẫn áp kế đều khác nhau', 'Bình H₂ nặng nhất vì phân tử H₂ chạy nhanh nhất'],
  answer: 'b', run: 'nap',
  explain: 'Khối lượng m = nM nên bình O₂ nặng nhất (8,00 g), N₂ 7,00 g, H₂ chỉ 0,500 g. Cùng số mol thì cùng số phân tử (1,51·10²³); cùng V và T nên p = nRT/V như nhau ở cả ba bình: khoảng 6,2·10⁵ Pa.',
})}

${tf({
  stem: 'Cho N<sub>A</sub> = 6,02·10²³ mol⁻¹, M<sub>O₂</sub> = 32 g/mol, M<sub>H₂</sub> = 2 g/mol.',
  items: [
    { s: '16 g khí oxygen có 0,5 mol.', a: true, why: 'n = m/M = 16/32 = 0,5 mol.' },
    { s: '1 g khí hydrogen chứa số phân tử nhiều hơn 1 g khí oxygen.', a: true, why: `n<sub>H₂</sub> = 0,5 mol, n<sub>O₂</sub> = ${fmt(1 / 32, 3)} mol: số phân tử H₂ gấp 16 lần.` },
    { s: '0,25 mol khí bất kì đều có khối lượng 8 g.', a: false, why: 'Khối lượng còn phụ thuộc M: 0,25 mol H₂ chỉ nặng 0,5 g.' },
    { s: 'Số mol của 8 g O₂ tính bằng n = 8 / 0,032 = 250 mol.', a: false, why: 'Bẫy đơn vị: m tính bằng g thì M phải là g/mol (32). Viết M = 0,032 kg/mol thì m phải là 0,008 kg → n = 0,25 mol.' },
  ],
})}

${teacher(`<p>Ba bình thép 1,00 L cắt một phần tư phía trước để thấy phân tử bên trong. Áp kế đọc p = nRT/V:
với 0,25 mol ở 27 °C là ${sci(p22(0.25), 5)} Pa — bình thép chịu được áp suất này. Số chấm phân tử trong bình tỉ lệ với n nhưng chỉ là tượng trưng.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): ba cân điện tử, mỗi cân một bình thép 1,00 L cắt 1/4 phía trước – phải (thấy phân tử bên trong),
// van tay quay + áp kế trên cổ bình; giấy in trước bàn ghi M, m, N, p của từng bình.
function scene22(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const XS = [-1.72, 0, 1.72], Z = 0.15;
  const MOLC = { O2: KM.O2, N2: KM.N2, H2: KM.H2 };
  const BAND = { O2: 0xdfe7f1, N2: 0xdcebdc, H2: 0xf1dcd6 };
  const rigs = GASES.map((G, i) => {
    const bal = scaleBal({ w: 0.92, d: 0.82 });
    bal.obj.position.set(XS[i], B0, Z); ctx.add(bal.obj);
    const v = bottle({ R: 0.3, H: 0.66, neckR: 0.065, neckH: 0.08, wall: 0.03, hex: KM.steelTank, band: { text: G.name, hex: BAND[G.key], fg: css(MOLC[G.key], 0, 0.25) }, N: 90, molColor: MOLC[G.key], molR: 0.024 });
    v.obj.position.set(XS[i], B0 + bal.topY, Z + bal.panZ); ctx.add(v.obj);
    const vw = valveWheel({ s: 0.85 });
    vw.obj.position.set(XS[i], B0 + bal.topY + v.yTop, Z + bal.panZ); ctx.add(vw.obj);
    const o = vw.obj.position.clone().add(vw.outlet);
    const g = dialGauge({ max: 10, major: 2, minor: 0.5, unit: '×10⁵ Pa', r: 0.19, stem: 0.05 });
    g.obj.position.set(o.x + 0.2, o.y + 0.19 + 0.07 + 0.05 - 0.01, o.z); ctx.add(g.obj);
    const foot = g.obj.position.clone().add(g.obj.userData.foot);
    ctx.add(routeWire([o, V3(foot.x, o.y, o.z), foot], P.brass, { r: 0.018, rad: 0.05 }), { pop: false });
    ctx.pick(v.obj, () => ctx.info(`Bình ${G.name}`, `n = ${fix(n, 3)} mol → m = n·M = ${fix(n, 3)} · ${fmt(G.M * 1000, 2)} = <b>${fmt(n * G.M * 1000, 3)} g</b><br>
      N = n·N<sub>A</sub> = <b>${sciA(molecules(n))}</b> phân tử — bằng hai bình còn lại.`));
    return { bal, v, vw, g, G };
  });
  // giấy in trước bàn: ba cột ứng với ba bình
  const card = paperCard(5.2, 0.86, { px: 1700, fig: { title: 'Ba bình cùng số mol', paint: (b) => {
    b.innerHTML = gridHTML(['Khí', 'm', 'N'], rigs.map(({ G }) => ({ cells: [`${G.name} · M = ${fmt(G.M * 1000, 2)} g/mol`, `${fmt(n * G.M * 1000, 3)} g`, sciA(molecules(n))], color: css(MOLC[G.key], 0, 0.15) })))
      + linesHTML([{ text: `p = ${sci(p22(n), 5)} Pa (cả ba bình)`, color: '#9a3b2c' }]);
  } } });
  card.obj.position.set(0, 0.003, 2.42); ctx.add(card.obj, { pop: false });

  let n = DE22.n0, busy = false;
  function drawCard() {
    const p = p22(n);
    card.draw((g, W, H) => {
      rigs.forEach(({ G }, i) => {
        const cx = (W * (XS[i] + 2.6)) / 5.2, col = css(MOLC[G.key], 0, 0.15);
        g.textAlign = 'center'; g.textBaseline = 'middle';
        g.fillStyle = col; g.font = `900 52px ${'"Be Vietnam Pro", sans-serif'}`; g.fillText(`${G.name} · M = ${fmt(G.M * 1000, 2)} g/mol`, cx, 52);
        g.fillStyle = '#2a2d33'; g.font = `700 40px "JetBrains Mono", monospace`;
        g.fillText(`m = ${fmt(n * G.M * 1000, 3)} g`, cx, 128);
        g.fillStyle = '#4a4f57'; g.font = `600 34px "JetBrains Mono", monospace`;
        g.fillText(`N = ${sciA(molecules(n))}`, cx, 184);
        g.fillStyle = '#9a3b2c'; g.fillText(`p = ${sci(p, 5)} Pa`, cx, 236);
        if (i) { g.strokeStyle = '#d6cfbe'; g.lineWidth = 3; g.beginPath(); g.moveTo((W * (XS[i] - 0.86 + 2.6)) / 5.2, 20); g.lineTo((W * (XS[i] - 0.86 + 2.6)) / 5.2, H - 20); g.stroke(); }
      });
    }, `${n}`);
  }
  function setN(v) {
    n = v;
    nSl.set(v);
    const p = p22(n);
    rigs.forEach(({ bal, v: ves, g, G }) => {
      bal.show(`${fmt(n * G.M * 1000, 3)} g`);
      g.set(p / 1e5);
      ves.setN(Math.round((n / 0.4) * 90));
    });
    drawCard();
    ctx.status(`<div class="st-op">n = ${fix(n, 3)} mol mỗi bình → O₂ ${fmt(n * MOLAR.O2 * 1000, 3)} g · N₂ ${fmt(n * MOLAR.N2 * 1000, 3)} g · H₂ ${fmt(n * MOLAR.H2 * 1000, 3)} g</div>
      Cùng số mol nên cùng số phân tử (${sciA(molecules(n))}) và cùng áp suất; chỉ khối lượng khác nhau vì m = n·M.<br>Chạm vào một bình để xem lời giải.`);
  }
  ctx.onFrame((dt) => rigs.forEach(({ v, g }) => { v.update(dt, 1); g.update(dt); }));
  async function fill() {
    if (busy) return; busy = true;
    const a = n, b = DE22.nDe;
    shot(ctx, V3(0, 1.0, Z), { zoom: 0.62, hold: 0 });
    fx.slide({ dur: 0.5, f: 680, vol: 0.5 });
    await ctx.tween(500, (k) => rigs.forEach(({ vw }) => vw.turn(-k * 3)));
    if (!ctx.alive) return;
    if (a !== b) fx.hiss({ dur: 2.2, f: 2600, vol: 0.56 });
    await ctx.tween(2200, (k) => setN(Math.round((a + (b - a) * k) * 1000) / 1000));
    if (!ctx.alive) return;
    await ctx.tween(500, (k) => rigs.forEach(({ vw }) => vw.turn(-3 + 3 * k)));
    if (!ctx.alive) return;
    fx.latch({ vol: 0.43 });
    shot(ctx, V3(0, 0.45, 0.9), { zoom: 0.55, hold: 2800 });
    busy = false;
    if (!ctx.alive) return;
    ctx.info('Nạp 0,25 mol vào mỗi bình', `Cân: O₂ <b>${fmt(b * MOLAR.O2 * 1000, 3)} g</b> (đúng 8 g của Dạng 1) · N₂ <b>${fmt(b * MOLAR.N2 * 1000, 3)} g</b> · H₂ <b>${fmt(b * MOLAR.H2 * 1000, 3)} g</b>.<br>
      Mỗi bình chứa N = 0,25 · 6,02·10²³ ≈ <b>${sciA(molecules(b))}</b> phân tử; ba áp kế cùng chỉ ${sci(p22(b), 5)} Pa.`);
  }
  ctx.runs.nap = fill;
  const nSl = rangeCtl({ label: 'n', min: 0.05, max: 0.4, step: 0.01, value: n, unit: 'mol', show: (v) => fix(v, 2), onInput: (v) => { if (!busy) setN(v); } });
  ctx.controls([
    { label: ic('play', 'Nạp 0,25 mol (8 g O₂)'), primary: true, onClick: fill },
    { label: ic('pullOut', 'Về 0,10 mol'), onClick: () => { if (!busy) { setN(DE22.n0); fx.click({ vol: 0.45 }); } } },
    nSl,
  ]);
  setN(n);
  rigs.forEach(({ g }) => g.set(p22(n) / 1e5, true));
}
export const page22 = {
  title: 'Lượng chất: mol, số Avogadro',
  caption: ['Hình 2.2. Ba bình 1,00 L chứa cùng số mol O₂, N₂, H₂ trên cân', 'Kéo n hoặc nạp khí; chạm vào một bình để xem lời giải'],
  html: html22,
  scene: scene22,
};

