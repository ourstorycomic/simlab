// Chương 2 — Khí lí tưởng · trang 2.10 (áp suất, động năng phân tử và nhiệt độ), 2.11 (định luật Dalton), 2.12 (ôn tập).
// Phân tử chỉ là TƯỢNG TRƯNG; tốc độ trên mô hình tỉ lệ đúng với v_rms (cùng một hệ số cho mọi khí) để so sánh được.
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, mcq, keybox, teacher } from '../../engine/ui.js';
import {
  fix, fmt, sciA, toK, toC, meanKE, vrms, MOLAR, dalton, charles, moles, mercuryTube, stateT, ATM,
} from './vl-core.js';
import { P, bench, rbox, disc, rodX, readout, routeWire, shot } from './mem-kit.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { kvHTML, esc } from '../../engine/fig-dom.js';
import {
  KM, gasSim, glassBox, thermoPlate, bottle, valveWheel, dialGauge, lcdMeter, gasCyl, hotplate, safetyValve, puffs, hgBoard,
  paperTable, paperCard, ink, sfx, sfxK, css, V3,
} from './khi-mem.js';

/* ======================================================================
 * 2.10 · ÁP SUẤT, ĐỘNG NĂNG PHÂN TỬ VÀ NHIỆT ĐỘ
 * ====================================================================== */
const DE210 = { t: 27 };
const GAS210 = {
  H2: { name: 'H₂', M: MOLAR.H2, color: 0xb5652a },
  O2: { name: 'O₂', M: MOLAR.O2, color: 0x3c6fa8 },
  N2: { name: 'N₂', M: MOLAR.N2, color: 0x4f6f8f },
};

const html210 = `
<p class="lead">Nhiệt độ của khí, nhìn ở cấp phân tử, là <b>thước đo động năng trung bình</b> của chuyển động nhiệt.
Từ đó suy ra áp suất và tốc độ của phân tử.</p>

${keybox('Áp suất theo mô hình động học phân tử', `
<div class="fx"><b>p = ⅓·μ·m₀·v̄² = ⅔·μ·Ē<sub>đ</sub></b></div>
<p>μ = N/V (m⁻³): mật độ phân tử · m₀ (kg): khối lượng một phân tử · v̄² (m²/s²): trung bình bình phương tốc độ ·
Ē<sub>đ</sub> = ½m₀v̄² (J): động năng tịnh tiến trung bình.</p>`)}

${keybox('Động năng trung bình và nhiệt độ', `
<div class="fx"><b>Ē<sub>đ</sub> = 3/2·kT</b><span>k = R/N<sub>A</sub> = 1,38·10⁻²³ J/K</span></div>
<div class="fx"><b>√(v̄²) = √(3kT/m₀) = √(3RT/M)</b></div><span class="fx-note">M theo kg/mol</span>
<p>Hệ quả: <b>p = μkT</b>.</p>`)}

<h3>Cùng nhiệt độ: cùng động năng, khác tốc độ</h3>
<p>Mọi chất khí ở <b>cùng nhiệt độ</b> có <b>cùng động năng trung bình</b> 3/2·kT. Nhưng khí nhẹ (H₂) có tốc độ lớn hơn khí nặng (O₂):
√(v̄²) tỉ lệ với 1/√M, nên H₂ (M = 2 g/mol) nhanh gấp √16 = <b>4 lần</b> O₂ (M = 32 g/mol).
Trên mô hình, vệt chuyển động của H₂ dài gấp 4 lần vệt của O₂.</p>

<h3>Ví dụ (Dạng 11)</h3>
<p>Tính động năng tịnh tiến trung bình của phân tử khí và tốc độ căn quân phương của phân tử nitrogen (M = 28 g/mol) ở 27 °C.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Ē = 1,5 · 1,38·10⁻²³ · 300 = <b>${sciA(meanKE(300))} J</b></div>
<div>√(v̄²) = √(3·8,31·300/0,028) ≈ <b>${fmt(vrms(300, MOLAR.N2), 3)} m/s</b>.</div>
<div><i>Chọn khí N₂ ở hộp bên phải để kiểm tra.</i></div>
</div>

${predict({
  q: 'Ở cùng 27 °C, so sánh phân tử hydrogen và phân tử oxygen.',
  options: ['Cùng tốc độ trung bình vì cùng nhiệt độ', 'Cùng động năng trung bình; H₂ nhanh hơn O₂ khoảng 4 lần', 'O₂ nhanh hơn vì nặng hơn nên đà lớn hơn', 'H₂ có động năng trung bình lớn hơn vì chạy nhanh hơn'],
  answer: 'b', run: 'sosanh',
  explain: `Ē = 3/2·kT chỉ phụ thuộc T: cả hai cùng ${sciA(meanKE(300))} J. √(v̄²) ~ 1/√M: H₂ ≈ ${fmt(vrms(300, MOLAR.H2), 3)} m/s, O₂ ≈ ${fmt(vrms(300, MOLAR.O2), 3)} m/s — gấp 4 lần.`,
})}

${tf({
  stem: 'Cho k = 1,38·10⁻²³ J/K, R = 8,31 J/(mol·K).',
  items: [
    { s: `Ở 27 °C, động năng tịnh tiến trung bình của một phân tử khí là ${sciA(meanKE(300))} J.`, a: true, why: 'Ē = 1,5 · 1,38·10⁻²³ · 300.' },
    { s: 'Ở cùng nhiệt độ, phân tử hydrogen và phân tử oxygen có cùng tốc độ trung bình.', a: false, why: 'Cùng động năng, nhưng H₂ nhẹ hơn nên nhanh hơn 4 lần.' },
    { s: 'Nhiệt độ tuyệt đối tăng gấp đôi thì động năng trung bình của phân tử tăng gấp đôi.', a: true, why: 'Ē tỉ lệ thuận với T.' },
    { s: 'Nhiệt độ tuyệt đối tăng gấp đôi thì tốc độ căn quân phương của phân tử tăng gấp đôi.', a: false, why: '√(v̄²) tỉ lệ với √T: tăng √2 ≈ 1,41 lần.' },
  ],
})}

${teacher(`<p>Hai hộp cùng số phân tử, cùng thể tích, cùng nhiệt độ. Tốc độ chấm trên mô hình tỉ lệ đúng với √(v̄²) (cùng một hệ số cho hai hộp),
kích thước chấm là tượng trưng. Áp suất hai hộp bằng nhau: phân tử H₂ đập nhiều hơn nhưng mỗi cú nhẹ hơn — p = ⅔μĒ chỉ phụ thuộc μ và Ē.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): hai hộp kính giống nhau (18 × 9 × 10 cm, cùng 40 phân tử, cùng tấm nung), H₂ (đỏ) và O₂/N₂;
// tốc độ chấm tỉ lệ đúng v_rms (cùng hệ số), vệt dài theo tốc độ; mỗi hộp một đồng hồ v_rms; nhãn Ē chung ở giữa.
const B0 = 0.07, K10 = 0.09;
function scene210(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const W = 18 * K10, H = 9 * K10, D = 10 * K10, Z = 0.0;
  const mk = (x, color) => {
    const pl = thermoPlate({ w: W + 0.28, d: D + 0.26, h: 0.11, title: 'TẤM NUNG' }); pl.obj.position.set(x, B0, Z); ctx.add(pl.obj);
    const bx = glassBox({ W, H, D }); bx.obj.position.set(x, B0 + pl.topY, Z); ctx.add(bx.obj);
    const gs = gasSim({ shape: 'box', N: 40, W, H, D, y0: bx.BY, r: 0.034, color, streaks: true, streakLen: 0.12 });
    gs.obj.position.copy(bx.obj.position); ctx.add(gs.obj, { pop: false });
    return { pl, bx, gs };
  };
  const L = mk(-1.2, KM.H2), Rb = mk(1.2, KM.O2);
  const mL = lcdMeter({ title: '√(v̄²) · H₂ (M = 2 g/mol)', titleH: 0.055, w: 1.25, h: 0.36, d: 0.44, unit: 'm/s' });
  const mR = lcdMeter({ title: '√(v̄²) · O₂ (M = 32 g/mol)', titleH: 0.055, w: 1.25, h: 0.36, d: 0.44, unit: 'm/s' });
  mL.obj.position.set(-1.2, B0, 1.3); mR.obj.position.set(1.2, B0, 1.3); ctx.add(mL.obj); ctx.add(mR.obj);
  const rE = readout('Ē = 6,21·10⁻²¹ J', V3(0, 1.55, 0.1), null, { color: '#c8553d', minChars: 14, h: 0.14, mono: false });
  ctx.add(rE.obj, { pop: false });
  const tab = paperTable({ w: 3.4, d: 0.84, title: 'Cùng T · cùng số phân tử · cùng V' });
  tab.obj.position.set(0.2, 0.003, 2.42); ctx.add(tab.obj, { pop: false });
  let t = DE210.t, right = 'O2', heardBoth = false;
  // tiếng va chạm hai hộp: H₂ đập nhiều hơn nhưng mỗi cú nhẹ hơn (tiếng cao, nhỏ), O₂ đập thưa hơn nhưng nặng hơn (tiếng trầm)
  const rainH = sfxK.rain({ k: 0.06, vol: 0.045, f: 2350 }), rainO = sfxK.rain({ k: 0.06, vol: 0.075, f: 1900 });
  const VIS = 0.00105;
  function render() {
    const T = toK(t), E = meanKE(T), vH = vrms(T, MOLAR.H2), vR = vrms(T, GAS210[right].M);
    mL.show(fmt(vH, 4)); mR.show(fmt(vR, 3));
    L.pl.set(t); Rb.pl.set(t);
    rE.set(`Ē = ${sciA(E)} J`);
    tab.draw([
      ['Nhiệt độ T', `${fmt(T, 3)} K (${fix(t, 0)} °C)`],
      ['Ē = 3/2·kT (cả hai khí)', `${sciA(E)} J`, '#9a3b2c'],
      [`√(v̄²) H₂ : √(v̄²) ${GAS210[right].name}`, `${fmt(vH, 4)} : ${fmt(vR, 3)} = ${fix(vH / vR, 2)}`],
    ]);
    ctx.status(`<div class="st-op">${fix(t, 0)} °C: Ē = ${sciA(E)} J ở cả hai hộp</div>
      √(v̄²) H₂ = ${fmt(vH, 4)} m/s, ${GAS210[right].name} = ${fmt(vR, 3)} m/s — vệt H₂ dài gấp ${fix(vH / vR, 2)} lần.<br>
      Cùng Ē và cùng mật độ nên hai hộp cùng áp suất (p = ⅔μĒ).`);
  }
  ctx.onFrame((dt) => {
    const T = toK(t);
    const hitsH = L.gs.update(dt, vrms(T, MOLAR.H2) * VIS);
    const hitsRight = Rb.gs.update(dt, vrms(T, GAS210[right].M) * VIS);
    if (heardBoth) { rainH.feed(hitsH, dt); rainO.feed(hitsRight, dt); }
  });
  const setT = (v) => { t = v; tSl.set(v); render(); };
  ctx.runs.sosanh = () => {
    heardBoth = true;
    setT(27); sfx.select();
    shot(ctx, V3(0, 0.8, 0.2), { zoom: 0.7, hold: 3500 });
    ctx.info('Cùng 27 °C', `Ē<sub>H₂</sub> = Ē<sub>O₂</sub> = <b>${sciA(meanKE(300))} J</b>.<br>√(v̄²): H₂ <b>${fmt(vrms(300, MOLAR.H2), 4)} m/s</b>, O₂ <b>${fmt(vrms(300, MOLAR.O2), 3)} m/s</b> — tỉ số √(32/2) = 4.`);
  };
  const tSl = rangeCtl({ label: 't', min: -73, max: 327, step: 1, value: t, unit: '°C', onInput: (v) => { heardBoth = true; setT(v); } });
  ctx.controls([
    { label: ic('play', 'So sánh ở 27 °C'), primary: true, onClick: ctx.runs.sosanh },
    { label: ic('swap', 'Hộp phải: đổi sang N₂'), onClick: async (b) => {
      right = right === 'O2' ? 'N2' : 'O2';
      for (let i = 0; i < 40; i++) Rb.gs.setColor(i, KM[right]);
      b.innerHTML = ic('swap', `Hộp phải: đổi sang ${right === 'O2' ? 'N₂' : 'O₂'}`);
      // đổi tên in trên đồng hồ: dựng lại đồng hồ phải
      const nm = lcdMeter({ title: `√(v̄²) · ${GAS210[right].name} (M = ${fmt(GAS210[right].M * 1000, 2)} g/mol)`, titleH: 0.055, w: 1.25, h: 0.36, d: 0.44, unit: 'm/s' });
      nm.obj.position.copy(mR.obj.position); ctx.remove(mR.obj); ctx.add(nm.obj); mR.obj = nm.obj; mR.show = nm.show;
      heardBoth = true;
      fx.pitchOf(vrms(toK(t), GAS210[right].M) / 850, { vol: 0.52 });
      shot(ctx, V3(1.2, 0.8, 0.3), { zoom: 0.5, hold: 2500 });
      render();
    } },
    { label: ic('wave', 'Vệt chuyển động'), onClick: (b) => { const on = b.classList.toggle('on'); L.gs.setStreaks(!on, 0.12); Rb.gs.setStreaks(!on, 0.12); b.innerHTML = ic('wave', on ? 'Hiện vệt chuyển động' : 'Vệt chuyển động'); } },
    { label: ic('mic', 'Tắt tiếng va chạm'), onClick: (b) => { rainH.on = rainO.on = !rainH.on; heardBoth = true; b.innerHTML = ic('mic', rainH.on ? 'Tắt tiếng va chạm' : 'Nghe tiếng va chạm'); } },
    tSl,
  ]);
  render();
}
export const page210 = {
  title: 'Động năng phân tử và nhiệt độ',
  caption: ['Hình 2.10. H₂ và O₂ cùng nhiệt độ: vệt dài theo tốc độ phân tử', 'Kéo t; đổi khí ở hộp phải; bật/tắt vệt chuyển động'],
  html: html210,
  scene: scene210,
};

/* ======================================================================
 * 2.11 · ĐỊNH LUẬT DALTON
 * ====================================================================== */
const DE211 = { V: 2e-3, t: 27, nO2: 0.02, nN2: 0.06 };     // m³, °C, mol, mol
const UNIT = 0.001;                                          // mỗi phân tử tượng trưng = 0,001 mol
const NO = 60, NN = 80;                                      // số chỗ tối đa mỗi khí
const d211 = (nO, nN) => dalton([{ n: nO }, { n: nN }], toK(DE211.t), DE211.V);

const html211 = `
<p class="lead">Không khí là hỗn hợp của nhiều khí. Khi các khí <b>không phản ứng hoá học</b> với nhau, mỗi khí gây áp suất
như thể nó <b>một mình</b> chiếm cả bình.</p>

${keybox('Định luật Dalton', `
<p>Áp suất của hỗn hợp bằng tổng <b>áp suất riêng phần</b> của các khí thành phần:</p>
<div class="fx"><b>p = p₁ + p₂ + …</b><b>pᵢ = nᵢRT/V</b></div>
<p>Áp suất riêng phần pᵢ là áp suất khí thứ i gây ra nếu một mình nó chiếm cả bình. Tương đương: p = (n₁ + n₂ + …)RT/V.</p>`)}

<h3>Ví dụ (Dạng 10)</h3>
<p>Bình 10 L ở 27 °C chứa 0,1 mol O₂ và 0,3 mol N₂. Tính áp suất riêng phần của O₂ và áp suất hỗn hợp.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>p<sub>O₂</sub> = 0,1·8,31·300/10⁻² = <b>24 930 Pa</b></div>
<div>p = 0,4·8,31·300/10⁻² = <b>99 720 Pa</b> ≈ 1,0·10⁵ Pa.</div>
</div>
<p>Mô hình dùng bình kính <b>2,00 L</b> với lượng khí giảm cùng tỉ lệ (0,020 mol O₂ + 0,060 mol N₂) nên các áp suất <b>đúng bằng</b> ví dụ trên.</p>

${predict({
  q: 'Bình 2,00 L ở 27 °C đang chứa 0,020 mol O₂ (áp kế chỉ 24 930 Pa). Nạp thêm 0,060 mol N₂, nhiệt độ không đổi. Áp kế chỉ bao nhiêu?',
  options: ['24 930 Pa — O₂ vẫn thế', '74 790 Pa', '99 720 Pa', '49 860 Pa'],
  answer: 'c', run: 'tron',
  explain: 'N₂ gây thêm áp suất riêng phần 0,06·8,31·300/0,002 = 74 790 Pa; áp suất của O₂ không đổi. Tổng p = 24 930 + 74 790 = 99 720 Pa.',
})}

${tf({
  stem: 'Bình 2,00 L ở 27 °C chứa 0,020 mol O₂ và 0,060 mol N₂ (R = 8,31 J/(mol·K)).',
  items: [
    { s: 'Áp suất riêng phần của N₂ gấp 3 lần của O₂.', a: true, why: 'Cùng V, T: pᵢ tỉ lệ nᵢ (0,060 : 0,020).' },
    { s: 'Áp suất riêng phần của O₂ là áp suất của O₂ khi nó chiếm 1/4 thể tích bình.', a: false, why: 'Áp suất riêng phần tính khi O₂ một mình chiếm CẢ bình.' },
    { s: 'Áp suất hỗn hợp là 99 720 Pa.', a: true, why: '0,08·8,31·300/0,002 = 99 720 Pa.' },
    { s: 'Nếu nung bình lên 327 °C thì áp suất hỗn hợp tăng gấp đôi.', a: true, why: 'Lượng khí và thể tích không đổi, T từ 300 K lên 600 K → mỗi áp suất riêng phần gấp đôi.' },
  ],
})}

${teacher(`<p>Mỗi chấm tượng trưng cho 0,001 mol (20 chấm O₂, 60 chấm N₂). Nút "Hiện" cho thấy định nghĩa áp suất riêng phần: ẩn N₂ thì
áp kế chỉ đúng p<sub>O₂</sub> — áp suất O₂ gây ra khi một mình chiếm cả bình. Cột chồng bên trái là p<sub>O₂</sub> + p<sub>N₂</sub>.</p>`)}
`;


// Mô hình (vẽ lại 2026-11-30): bình kính 20 × 10 × 10 cm = 2,00 L, áp kế trên nắp; bình O₂ (trái) và N₂ (phải) có van tay quay,
// ống đồng nạp vào hai thành bên. Mỗi chấm = 0,001 mol (xanh lam O₂, xanh lá N₂). Giấy in trước bàn: cột áp suất chồng p₁ + p₂ và số liệu.
function scene211(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const KB = 0.1, W = 20 * KB, H = 10 * KB, D = 10 * KB, BX = 0.0, BZ = 0.15;
  const stand = rbox(W + 0.3, 0.1, D + 0.26, 0.03, KM.cream); stand.position.set(BX, B0, BZ); ctx.add(stand);
  const box = glassBox({ W, H, D }); box.obj.position.set(BX, B0 + 0.1, BZ); ctx.add(box.obj);
  const gas = gasSim({ shape: 'box', N: NO + NN, W, H, D, y0: box.BY, r: 0.032, colors: (i) => (i < NO ? KM.O2 : KM.N2) });
  gas.obj.position.copy(box.obj.position); ctx.add(gas.obj, { pop: false });
  const yB = B0 + 0.1;
  const gauge = dialGauge({ max: 1.5, major: 0.5, minor: 0.1, unit: '×10⁵ Pa', r: 0.27, stem: 0.08 });
  gauge.obj.position.set(BX + W / 2 - 0.35, yB + box.topY + 0.27 + 0.07 + 0.08, BZ - D / 2 + 0.25); ctx.add(gauge.obj);
  const bottles = [['O2', 'O₂', -2.05], ['N2', 'N₂', 2.05]].map(([k, name, x]) => {
    const v = bottle({ R: 0.22, H: 0.72, neckR: 0.055, neckH: 0.06, wall: 0.025, cut: false, hex: k === 'O2' ? 0x3d5f8a : 0x3f6e4c, band: { text: name, hex: 0xe9dfc6, fg: k === 'O2' ? '#2f5a9a' : '#2f6a3c' }, N: 0 });
    v.obj.position.set(x, B0, BZ - 0.1); ctx.add(v.obj);
    const side = Math.sign(BX - x);
    const vw = valveWheel({ s: 0.9 }); vw.obj.position.set(x, B0 + v.yTop, BZ - 0.1); vw.obj.rotation.y = side > 0 ? 0 : Math.PI; ctx.add(vw.obj);
    const out = V3(x + side * vw.outlet.x, B0 + v.yTop + vw.outlet.y, BZ - 0.1);
    const inlet = V3(BX - side * (W / 2 + 0.02), yB + box.BY + H * 0.72, BZ - 0.1);
    const pipe = routeWire([out, V3(out.x + side * 0.12, out.y, out.z), V3(out.x + side * 0.12, inlet.y, inlet.z), inlet], P.copper, { r: 0.02, rad: 0.06 });
    ctx.add(pipe, { pop: false });
    const nip = rbox(0.05, 0.08, 0.08, 0.015, P.brass); nip.position.set(inlet.x + side * 0.0, inlet.y - 0.04, inlet.z); ctx.add(nip);
    return { k, v, vw, inlet };
  });
  // giấy in: cột áp suất chồng (nằm ngang) + số liệu
  let figS = null;   // số liệu lần vẽ giấy gần nhất (bản HTML ở điện thoại)
  const card = paperCard(5.2, 0.86, { px: 1700, fig: { title: 'Áp suất riêng phần và áp suất tổng', paint: (b) => {
    if (!figS) return;
    const { d, pO, pN } = figS, max = 120000, w = (v) => ((100 * v) / max).toFixed(1);
    b.innerHTML = `<div class="fig-stack"><i style="width:${w(pO)}%;background:${css(KM.O2)}">${pO > 15000 ? 'p₁ (O₂)' : ''}</i><i style="width:${w(pN)}%;background:${css(KM.N2)}">${pN > 15000 ? 'p₂ (N₂)' : ''}</i></div>
      <div class="fig-scale"><span>0</span><span>60 000</span><span>120 000 Pa</span></div>`
      + kvHTML([[`O₂: ${fix(nO, 3)} mol`, `p₁ = ${fmt(d.parts[0], 5)} Pa`, css(KM.O2, 0, 0.2)], [`N₂: ${fix(nN, 3)} mol`, `p₂ = ${fmt(d.parts[1], 5)} Pa`, css(KM.N2, 0, 0.2)], ['p = p₁ + p₂', `${fmt(d.total, 5)} Pa`, '#9a3b2c']]);
  } } });
  card.obj.position.set(0, 0.003, 2.42); ctx.add(card.obj, { pop: false });
  const note = ink('mỗi chấm = 0,001 mol (tượng trưng)', 0.075, '#6b6250', 600); note.position.set(-1.6, 0.004, 2.0); ctx.add(note, { pop: false });

  let nO = DE211.nO2, nN = DE211.nN2, show = 'both', busy = false;
  const rain = sfxK.rain({ k: 0.1, vol: 0.06, f: 2600 });
  let heardMixture = false;
  const visO = () => show !== 'N2', visN = () => show !== 'O2';
  function apply() {
    const kO = Math.round(nO / UNIT), kN = Math.round(nN / UNIT);
    for (let i = 0; i < NO; i++) gas.setOn(i, visO() && i < kO);
    for (let i = 0; i < NN; i++) gas.setOn(NO + i, visN() && i < kN);
  }
  function drawCard(d, pO, pN) {
    figS = { d, pO, pN };
    card.draw((g, Wp, Hp) => {
      const L0 = 430, L1 = Wp - 60, max = 120000, X = (v) => L0 + ((L1 - L0) * v) / max, y0 = 46, bh = 62;
      g.fillStyle = '#2a2d33'; g.font = '800 38px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('Áp suất (Pa)', 30, y0 + bh / 2);
      g.strokeStyle = '#d6cfbe'; g.lineWidth = 2;
      for (let v = 0; v <= max; v += 20000) { g.beginPath(); g.moveTo(X(v), y0 - 8); g.lineTo(X(v), y0 + bh + 8); g.stroke(); g.fillStyle = '#6b6f75'; g.font = '600 26px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(fmt(v, 6), X(v), y0 + bh + 30); }
      g.fillStyle = css(KM.O2); g.fillRect(X(0), y0, X(pO) - X(0), bh);
      g.fillStyle = css(KM.N2); g.fillRect(X(pO), y0, X(pO + pN) - X(pO), bh);
      g.strokeStyle = '#2a2d33'; g.lineWidth = 3; g.strokeRect(X(0), y0, X(pO + pN) - X(0), bh);
      g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillStyle = '#fff';
      if (pO > 9000) g.fillText('p₁ (O₂)', (X(0) + X(pO)) / 2, y0 + bh / 2);
      if (pN > 9000) g.fillText('p₂ (N₂)', (X(pO) + X(pO + pN)) / 2, y0 + bh / 2);
      const row = (x, color, t1, t2) => { g.fillStyle = color; g.font = '800 34px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(t1, x, 196); g.font = '700 34px "JetBrains Mono"'; g.fillStyle = '#2a2d33'; g.fillText(t2, x, 244); };
      row(40, css(KM.O2, 0, 0.2), `O₂: ${fix(nO, 3)} mol`, `p₁ = ${fmt(d.parts[0], 5)} Pa`);
      row(600, css(KM.N2, 0, 0.2), `N₂: ${fix(nN, 3)} mol`, `p₂ = ${fmt(d.parts[1], 5)} Pa`);
      row(1160, '#9a3b2c', 'p = p₁ + p₂', `${fmt(d.total, 5)} Pa`);
    }, `${nO}|${nN}|${show}`);
  }
  function render() {
    apply();
    const d = d211(nO, nN), pO = visO() ? d.parts[0] : 0, pN = visN() ? d.parts[1] : 0;
    gauge.set((pO + pN) / 1e5);
    drawCard(d, pO, pN);
    ctx.status(`<div class="st-op">${show === 'both' ? `Hỗn hợp: p = ${fmt(d.parts[0], 5)} + ${fmt(d.parts[1], 5)} = ${fmt(d.total, 5)} Pa` : show === 'O2' ? `Chỉ O₂ chiếm cả bình: p = p₁ = ${fmt(d.parts[0], 5)} Pa` : `Chỉ N₂ chiếm cả bình: p = p₂ = ${fmt(d.parts[1], 5)} Pa`}</div>
      Áp suất riêng phần = áp suất mỗi khí gây ra khi một mình chiếm cả bình. pᵢ = nᵢRT/V.`);
  }
  ctx.onFrame((dt) => {
    const hits = gas.update(dt, 0.8);
    if (heardMixture) rain.feed(hits, dt);
    gauge.update(dt);
  });
  async function refill() {
    if (busy) return; busy = true;
    heardMixture = true;
    show = 'both'; showBtn.innerHTML = ic('eye', 'Hiện: cả hai');
    const tO = DE211.nO2, tN = DE211.nN2;
    nO = 0; nN = 0; render();
    for (const b of bottles) {
      shot(ctx, V3(b.k === 'O2' ? -1.0 : 1.0, 1.0, BZ), { zoom: 0.55, hold: 0 });
      if (!ctx.alive) return;
      fx.slide({ dur: 0.4, f: 680, vol: 0.5 });
      await ctx.tween(400, (q) => b.vw.turn(-q * 3));
      if (!ctx.alive) return;
      const target = b.k === 'O2' ? tO : tN, base = b.k === 'O2' ? 0 : NO, side = b.k === 'O2' ? 1 : -1;
      const interval = b.k === 'O2' ? 70 : 35;
      fx.hiss({ dur: Math.round(target / UNIT) * interval / 1000, f: 2600, vol: 0.55 });
      for (let i = 0; i < Math.round(target / UNIT) && ctx.alive; i++) {
        gas.inject(base + i, V3(-side * (W / 2 - 0.05), box.BY + H * 0.72, -0.1 - (BZ - BZ)), V3(side, 0, 0));
        if (b.k === 'O2') nO = (i + 1) * UNIT; else nN = (i + 1) * UNIT;
        const d = d211(nO, nN); gauge.set(d.total / 1e5); drawCard(d, d.parts[0], d.parts[1]);
        await ctx.sleep(interval);
      }
      if (!ctx.alive) return;
      await ctx.tween(400, (q) => b.vw.turn(-3 + 3 * q));
      if (!ctx.alive) return;
      fx.latch({ vol: 0.43 });
      await ctx.sleep(400);
    }
    shot(ctx, V3(BX + W / 2 - 0.35, 1.6, BZ - 0.2), { zoom: 0.45, hold: 2500 });
    busy = false; render();
    if (!ctx.alive) return;
    ctx.info('Trộn hai khí', `Sau khi nạp O₂: áp kế <b>24 930 Pa</b>. Nạp thêm N₂: áp kế <b>99 720 Pa</b> = 24 930 + 74 790.<br>Áp suất riêng phần của O₂ không đổi khi có thêm N₂.`);
  }
  ctx.runs.tron = refill;
  const nOSl = rangeCtl({ label: 'n O₂', min: 0, max: 0.06, step: 0.01, value: nO, unit: 'mol', show: (v) => fix(v, 2), onInput: (v) => { if (!busy) { heardMixture = true; nO = v; render(); } } });
  const nNSl = rangeCtl({ label: 'n N₂', min: 0, max: 0.08, step: 0.01, value: nN, unit: 'mol', show: (v) => fix(v, 2), onInput: (v) => { if (!busy) { heardMixture = true; nN = v; render(); } } });
  const [, showBtn] = ctx.controls([
    { label: ic('play', 'Nạp lại: O₂ rồi N₂'), primary: true, onClick: refill },
    { label: ic('eye', 'Hiện: cả hai'), onClick: (b) => { if (busy) return; show = show === 'both' ? 'O2' : show === 'O2' ? 'N2' : 'both'; b.innerHTML = ic('eye', `Hiện: ${show === 'both' ? 'cả hai' : show === 'O2' ? 'chỉ O₂' : 'chỉ N₂'}`); sfx.select(); render(); } },
    { label: ic('target', 'Đúng đề'), onClick: () => { if (busy) return; nO = DE211.nO2; nN = DE211.nN2; nOSl.set(nO); nNSl.set(nN); render(); } },
    { label: ic('mic', 'Tắt tiếng va chạm'), onClick: (b) => { rain.on = !rain.on; heardMixture = true; b.innerHTML = ic('mic', rain.on ? 'Tắt tiếng va chạm' : 'Nghe tiếng va chạm'); } },
    nOSl, nNSl,
  ]);
  gauge.set(d211(nO, nN).total / 1e5, true);
  render();
}
export const page211 = {
  title: 'Hỗn hợp khí: định luật Dalton',
  caption: ['Hình 2.11. Hỗn hợp O₂ và N₂ trong bình 2,00 L: p = p₁ + p₂', 'Nạp lại từng khí; ẩn một khí để thấy áp suất riêng phần'],
  html: html211,
  scene: scene211,
};

/* ======================================================================
 * 2.12 · ÔN TẬP CHƯƠNG 2
 * ====================================================================== */
const DEA = { S: 50, h1: 8, t1: 27, t2: 87, p: 1 };            // Phần II: đẳng áp
const VA1 = DEA.S * DEA.h1, VA2 = charles(VA1, toK(DEA.t1), toK(DEA.t2));
const nA = moles(ATM, VA1 * 1e-6, toK(DEA.t1));
const DEB = { l0: 15, h: 12, p0: 76, a0: 90 };                  // III.1 ống nằm ngang → dựng đứng miệng trên
const lB = mercuryTube(DEB, 0).l;
const DEC = { p1: 3, t1: 27, pV: 3.6 };                         // III.2 đẳng tích, van mở
const tC = toC(stateT(DEC.p1, 1, toK(DEC.t1), DEC.pV, 1));
const vD = vrms(300, MOLAR.O2);                                // III.3

const SA = [
  { q: `Ống nhỏ tiết diện đều một đầu kín nằm ngang, cột khí dài ${DEB.l0} cm bị nhốt bởi cột thuỷ ngân dài ${DEB.h} cm; p₀ = ${DEB.p0} cmHg. Dựng ống thẳng đứng, miệng ở trên. Cột khí dài bao nhiêu cm? (làm tròn đến một chữ số thập phân)`,
    a: lB, tol: 0.01, unit: 'cm', why: `p₁ = 76 cmHg, p₂ = 76 + 12 = 88 cmHg; ℓ₂ = 76·15/88 ≈ ${fix(lB, 2)} cm.` },
  { q: `Bình kín chứa khí ở ${DEC.p1} atm, ${DEC.t1} °C, có van an toàn mở khi áp suất đạt ${fix(DEC.pV, 1)} atm. Đun nóng bình (thể tích không đổi) tới nhiệt độ bao nhiêu °C thì van mở?`,
    a: tC, tol: 0.01, unit: '°C', why: `T₂ = 300·3,6/3 = 360 K → t₂ = ${fix(tC, 0)} °C.` },
  { q: 'Tốc độ căn quân phương của phân tử oxygen (M = 32 g/mol) ở 27 °C là bao nhiêu m/s? (R = 8,31 J/(mol·K), làm tròn đến hàng đơn vị)',
    a: vD, tol: 0.005, unit: 'm/s', why: `√(v̄²) = √(3·8,31·300/0,032) ≈ ${fmt(vD, 3)} m/s.` },
];

const html212 = `
<p class="lead">Tổng kết chương: mô hình động học phân tử, lượng chất, các đẳng quá trình, phương trình trạng thái và Clapeyron,
định luật Dalton, động năng phân tử. Làm các câu theo đúng ba phần của đề thi.</p>

${keybox('Công thức của chương', `
<ul>
<li>n = m/M = N/N<sub>A</sub></li>
<li>Boyle: p₁V₁ = p₂V₂ · Charles: V₁/T₁ = V₂/T₂ · Đẳng tích: p₁/T₁ = p₂/T₂</li>
<li>Trạng thái: p₁V₁/T₁ = p₂V₂/T₂ (lượng khí không đổi) · Clapeyron: pV = nRT (Pa, m³, K)</li>
<li>Dalton: p = Σpᵢ, pᵢ = nᵢRT/V</li>
<li>p = ⅔μĒ = μkT · Ē = 3/2·kT · √(v̄²) = √(3RT/M)</li>
</ul>`)}

<h3>Phần I. Trắc nghiệm nhiều lựa chọn</h3>
${mcq([
  { q: 'Đơn vị nào sau đây KHÔNG phải đơn vị áp suất?', options: ['Pa', 'mmHg', 'N/m', 'atm'], answer: 'c', explain: '1 Pa = 1 N/m², không phải N/m.' },
  { q: 'Nén đẳng nhiệt 2 L khí ở 1 atm xuống còn 0,5 L. Áp suất mới là', options: ['0,25 atm', '2 atm', '4 atm', '1 atm'], answer: 'c', explain: 'p₂ = 1·2/0,5 = 4 atm.' },
  { q: 'Trên hệ trục V–T, đường đẳng áp là', options: ['đường hypebol', 'đường thẳng song song trục T', 'đường thẳng kéo dài đi qua gốc toạ độ', 'đường thẳng song song trục V'], answer: 'c', explain: 'V/T không đổi → đường thẳng qua O.' },
  { q: 'Trong phương trình pV = nRT với R = 8,31 J/(mol·K), các đơn vị phải là', options: ['atm, L, °C', 'Pa, m³, K', 'Pa, L, K', 'atm, m³, K'], answer: 'b', explain: 'Bắt buộc SI: Pa, m³, K.' },
  { q: 'Bình chứa hỗn hợp hai khí không phản ứng, áp suất riêng phần 0,4·10⁵ Pa và 0,7·10⁵ Pa. Áp suất hỗn hợp là', options: ['0,3·10⁵ Pa', '0,55·10⁵ Pa', '1,1·10⁵ Pa', '0,28·10⁵ Pa'], answer: 'c', explain: 'Dalton: p = 0,4 + 0,7 = 1,1·10⁵ Pa.' },
  { q: 'Khi nhiệt độ tuyệt đối của khí tăng 4 lần thì tốc độ căn quân phương của phân tử', options: ['tăng 4 lần', 'tăng 2 lần', 'tăng 16 lần', 'không đổi'], answer: 'b', explain: '√(v̄²) ~ √T: √4 = 2.' },
])}

<h3>Phần II. Đúng/Sai</h3>
<p>Xi lanh thẳng đứng tiết diện <b>${DEA.S} cm²</b>, pit-tông nhẹ trượt không ma sát, cột khí cao <b>${DEA.h1} cm</b> ở <b>${DEA.t1} °C</b>,
áp suất khí quyển 1 atm = 1,013·10⁵ Pa. Đun nóng khí tới <b>${DEA.t2} °C</b> (trạm Phần II bên phải).</p>
${tf({
  stem: 'Xét các phát biểu sau:',
  items: [
    { s: 'Quá trình đun nóng là quá trình đẳng áp.', a: true, why: 'Pit-tông nhẹ, bên trên là khí quyển: áp suất khí luôn bằng 1 atm.' },
    { s: `Nhiệt độ °C tăng ${fix(DEA.t2 / DEA.t1, 1)} lần nên thể tích khí tăng ${fix(DEA.t2 / DEA.t1, 1)} lần.`, a: false, why: `Phải dùng K: V₂/V₁ = 360/300 = 1,2.` },
    { s: `Khi ở ${DEA.t2} °C, pit-tông đã đi lên ${fix((VA2 - VA1) / DEA.S)} cm.`, a: true, why: `V₂ = 400·360/300 = ${fmt(VA2, 3)} cm³ → h₂ = ${fix(VA2 / DEA.S)} cm, tăng ${fix((VA2 - VA1) / DEA.S)} cm.` },
    { s: `Lượng khí trong xi lanh xấp xỉ ${fmt(nA, 3)} mol.`, a: true, why: `n = 1,013·10⁵ · 4·10⁻⁴ / (8,31·300) ≈ ${fmt(nA, 3)} mol.` },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns(SA)}

${teacher(`<p>Mỗi câu một trạm kiểm chứng, mỗi lần chỉ hiện một trạm: <b>Phần II</b> đun xi lanh pit-tông nhẹ, thước dừng ở ${fix(VA2 / DEA.S)} cm;
<b>III.1</b> dựng ống thuỷ ngân từ nằm ngang lên thẳng đứng (tỉ lệ 1:2), cột khí còn ${fix(lB, 1)} cm; <b>III.2</b> đun bình kín tới khi van mở ở
${fix(tC, 0)} °C; <b>III.3</b> hộp O₂ ở 27 °C, đồng hồ √(v̄²) ${fmt(vD, 3)} m/s.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): 4 trạm kiểm chứng, MỖI LẦN CHỈ HIỆN MỘT TRẠM (mẫu tu-k / xc-k): trạm cũ thu nhỏ rồi trạm mới bật lên,
// kết quả từng trạm giữ lại. A (Phần II) xi lanh pit-tông nhẹ trên bếp · B (III.1) ống thuỷ ngân trên bảng xoay · C (III.2) bình kín
// có van an toàn 3,6 atm trên bếp · D (III.3) hộp O₂ + đồng hồ v_rms.
function scene212(ctx) {
  wireShort(ctx.page);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group(), D: new THREE.Group() };
  const SC = { A: 1, B: 1, C: 1.45, D: 1 };
  const tags = {};
  function tag(k, text, done = false) {
    if (tags[k]) G[k].remove(tags[k]);
    const t = ink(text, 0.16 / SC[k], done ? '#2f6a3c' : '#3a2f24', 800);
    t.position.set(0.3 * (1 - 1 / SC[k]), (0.004 - B0 * (1 - SC[k])) / SC[k], 2.3 / SC[k]); G[k].add(t); tags[k] = t;
  }
  /* ----- Trạm A: xi lanh pit-tông nhẹ trên bếp ----- */
  const hpA = hotplate({ w: 1.5, d: 1.35, h: 0.17 }); hpA.obj.position.set(-0.7, B0, 0.3); G.A.add(hpA.obj);
  const cylA = gasCyl({ S: DEA.S, tubeCm: 11, h0: DEA.h1, K: 0.13, rod: false, N: 90, molR: 0.03, gauge: { max: 2, major: 0.5, minor: 0.1, unit: 'atm', r: 0.3 }, gaugeY: 0.95, gaugeDX: 0.4, legDown: hpA.topY });
  cylA.obj.position.set(-0.7, B0 + hpA.topY, 0.3); G.A.add(cylA.obj);
  const rA = readout('h = 8,0 cm', V3(-2.05, 1.55, 0.7), V3(-0.95, 1.1, 0.3), { minChars: 10, h: 0.14 }); G.A.add(rA.obj);
  /* ----- Trạm B: ống thuỷ ngân ----- */
  const trayB = rbox(1.55, 0.05, 1.0, 0.03, 0x8d949b); trayB.position.set(-0.4, B0, 0.3); G.B.add(trayB);
  const tube = hgBoard({ Lcm: 38, KT: 0.05 }); tube.obj.position.set(-0.4, B0 + 0.05, 0.3); G.B.add(tube.obj);
  const rB = readout('ℓ = 15,0 cm', V3(1.25, 1.55, 0.6), V3(-0.4, 1.2, 0.3), { minChars: 11, h: 0.14 }); G.B.add(rB.obj);
  /* ----- Trạm C: bình kín có van an toàn trên bếp ----- */
  const hpC = hotplate({ w: 1.15, d: 1.0, h: 0.17 }); hpC.obj.position.set(-0.6, B0, 0.3); G.C.add(hpC.obj);
  const vesC = bottle({ R: 0.4, H: 0.62, dome: 0.2, neckR: 0.075, neckH: 0.08, wall: 0.035, band: { text: 'KHÍ NÉN', hex: 0xe9dfc6 }, N: 100, molR: 0.028 });
  vesC.obj.position.set(-0.6, B0 + hpC.topY, 0.3); G.C.add(vesC.obj);
  const yNC = B0 + hpC.topY + vesC.yTop;
  const teeC = rbox(0.16, 0.15, 0.16, 0.035, P.brass); teeC.position.set(-0.6, yNC, 0.3); G.C.add(teeC);
  const svC = safetyValve({ s: 1.15 }); svC.obj.position.set(-0.6, yNC + 0.15, 0.3); G.C.add(svC.obj);
  const armC = rodX(0.42, 0.026, P.brass); armC.position.set(-0.32, yNC + 0.075, 0.3); G.C.add(armC);
  const gC = dialGauge({ max: 4, major: 1, minor: 0.1, unit: 'atm', r: 0.32, red: [DEC.pV, 4], stem: 0 });
  // áp kế ngang tầm khớp chữ T (ống đồng vào cạnh trái vỏ áp kế), cột đỡ thép xuống bàn — thấp để trạm phóng to ×1,45 không cắt đỉnh
  gC.obj.position.set(0.2, yNC + 0.075, 0.3); G.C.add(gC.obj);
  const postC = disc(0.03, yNC + 0.075 - 0.32 - 0.03 - B0, P.steel, { seg: 12, crease: 0 }); postC.position.set(0.2, B0, 0.22); G.C.add(postC);
  const pbC = disc(0.13, 0.05, P.bakelite, { seg: 20 }); pbC.position.set(0.2, B0, 0.22); G.C.add(pbC);
  const stmC = puffs(26, { size: 0.18 }); stmC.obj.position.set(-0.6, yNC + 0.15 + svC.top - 0.08, 0.3); G.C.add(stmC.obj);
  const rC = readout('t = 27 °C', V3(1.3, 1.45, 0.6), null, { minChars: 9, h: 0.14 }); G.C.add(rC.obj);
  /* ----- Trạm D: hộp O₂ + đồng hồ v_rms ----- */
  const plD = thermoPlate({ w: 2.3, d: 1.3, h: 0.11, title: 'TẤM NUNG' }); plD.obj.position.set(-0.3, B0, -0.05); G.D.add(plD.obj);
  const boxD = glassBox({ W: 2.0, H: 1.0, D: 1.0 }); boxD.obj.position.set(-0.3, B0 + plD.topY, -0.05); G.D.add(boxD.obj);
  const gsD = gasSim({ shape: 'box', N: 50, W: 2.0, H: 1.0, D: 1.0, y0: boxD.BY, r: 0.034, color: KM.O2, streaks: true, streakLen: 0.12 });
  gsD.obj.position.copy(boxD.obj.position); G.D.add(gsD.obj);
  const mD = lcdMeter({ title: '√(v̄²) của O₂', titleH: 0.075, w: 1.3, h: 0.38, d: 0.46, unit: 'm/s' }); mD.obj.position.set(1.7, B0, 0.95); mD.obj.rotation.y = -0.25; G.D.add(mD.obj);

  Object.entries(G).forEach(([k, g], i) => { g.visible = i === 0; g.scale.setScalar(SC[k]); g.position.set(0.3 * (1 - SC[k]), B0 * (1 - SC[k]), 0); ctx.add(g, { pop: false }); });

  /* ----- trạng thái từng trạm ----- */
  let tA = DEA.t1, aB = DEB.a0, tCc = DEC.t1, steamOn = 0, tD = -73, wasOpen = false;
  function drawA() { const V = charles(VA1, toK(DEA.t1), toK(tA)); cylA.setH(V / DEA.S); rA.set(`h = ${fix(V / DEA.S)} cm`); }
  function drawB() { const s = mercuryTube(DEB, aB); tube.set(s.l, DEB.h, aB); rB.set(`ℓ = ${fix(s.l, 1)} cm`); }
  function drawC() {
    const p = Math.min(DEC.pV, (DEC.p1 * toK(tCc)) / toK(DEC.t1)), open = p >= DEC.pV - 1e-9;
    if (open && !wasOpen && G.C.visible) fx.hiss({ dur: 1.1, f: 2600, vol: 0.65 });
    wasOpen = open;
    gC.set(p); svC.setOpen(open ? 1 : 0); steamOn = open ? 1 : 0; rC.set(`t = ${fix(tCc, 0)} °C`);
  }
  function drawD() { mD.show(fmt(vrms(toK(tD), MOLAR.O2), 3)); plD.set(tD); }
  const RESET = {
    A: () => { tA = DEA.t1; drawA(); tag('A', 'Phần II · đun đẳng áp 27 → 87 °C'); },
    B: () => { aB = DEB.a0; drawB(); tag('B', 'III.1 · dựng ống lên: ℓ = ? cm'); },
    C: () => { tCc = DEC.t1; wasOpen = false; drawC(); tag('C', 'III.2 · van mở ở t = ? °C'); },
    D: () => { tD = -73; drawD(); tag('D', 'III.3 · √(v̄²) của O₂ ở 27 °C = ? m/s'); },
  };
  const busy = { A: false, B: false, C: false, D: false };
  ctx.onFrame((dt) => {
    if (G.A.visible) { cylA.update(dt, 1.05 * Math.sqrt(toK(tA) / 300)); hpA.update(dt); }
    if (G.B.visible) tube.update(dt);
    if (G.C.visible) { vesC.update(dt, 1.05 * Math.sqrt(toK(tCc) / 300)); gC.update(dt); hpC.update(dt); stmC.update(dt, steamOn, 0.05); }
    if (G.D.visible) gsD.update(dt, vrms(toK(tD), MOLAR.O2) * 0.00105);
  });
  const RUN = {
    async A() {
      RESET.A(); hpA.set(1); fx.toggle(true, { vol: 0.48 });
      shot(ctx, V3(-0.7, 1.2, 0.3), { zoom: 0.55, hold: 4600 });
      await ctx.tween(4000, (k) => { tA = DEA.t1 + (DEA.t2 - DEA.t1) * k; drawA(); }, (k) => k);
      hpA.set(0);
      if (!ctx.alive) return;
      if (G.A.visible) fx.toggle(false, { vol: 0.48 });
      sfxK.done();
      tag('A', `Phần II · h = ${fix(VA2 / DEA.S)} cm (tăng ${fix((VA2 - VA1) / DEA.S)} cm) ✓`, true);
      ctx.info('Kiểm chứng Phần II', `Áp kế đứng yên 1 atm (đẳng áp). Vạch chia: ${fix(DEA.h1)} → <b>${fix(VA2 / DEA.S)} cm</b>, V tăng 1,2 lần (không phải 3,2 lần).<br>Ý a), c), d) đúng; ý b) sai.`);
    },
    async B() {
      RESET.B();
      shot(ctx, V3(-0.4, 1.2, 0.3), { zoom: 0.55, hold: 4200 });
      sfxK.slide(3.5, 0.022, 420);
      await ctx.tween(3500, (k) => { aB = DEB.a0 * (1 - k); drawB(); });
      if (!ctx.alive) return;
      sfxK.done();
      tag('B', `III.1 · ℓ = ${fix(lB, 1)} cm ✓`, true);
      ctx.info('Kiểm chứng III.1', `Nằm ngang p₁ = 76 cmHg; miệng ở trên p₂ = 88 cmHg → ℓ₂ = 76·15/88 = <b>${fix(lB, 2)} cm</b>.`);
    },
    async C() {
      RESET.C(); hpC.set(1); fx.toggle(true, { vol: 0.48 });
      shot(ctx, V3(-0.3, 1.3, 0.3), { zoom: 0.55, hold: 5200 });
      await ctx.tween(4500, (k) => { tCc = DEC.t1 + (tC + 8 - DEC.t1) * k; drawC(); }, (k) => k);
      hpC.set(0);
      if (!ctx.alive) return;
      if (G.C.visible) fx.toggle(false, { vol: 0.48 });
      rC.set(`t = ${fix(tC, 0)} °C`);
      sfxK.done();
      tag('C', `III.2 · van mở ở ${fix(tC, 0)} °C ✓`, true);
      ctx.info('Kiểm chứng III.2', `Áp kế chạm ${fix(DEC.pV, 1)} atm đúng lúc t = <b>${fix(tC, 0)} °C</b> (T = 300·3,6/3 = 360 K); van mở, hơi thoát ra.`);
    },
    async D() {
      RESET.D();
      shot(ctx, V3(0.6, 0.8, 0.4), { zoom: 0.6, hold: 3800 });
      await ctx.tween(3000, (k) => { tD = -73 + 100 * k; drawD(); });
      if (!ctx.alive) return;
      if (G.D.visible) fx.pitchOf(vD / 650, { vol: 0.5 });
      tag('D', `III.3 · √(v̄²) = ${fmt(vD, 3)} m/s ✓`, true);
      ctx.info('Kiểm chứng III.3', `√(v̄²) = √(3·8,31·300/0,032) ≈ <b>${fmt(vD, 3)} m/s</b>.`);
    },
  };
  const NAME = { A: 'Phần II · xi lanh đẳng áp', B: 'III.1 · ống thuỷ ngân', C: 'III.2 · bình kín có van', D: 'III.3 · tốc độ phân tử O₂' };
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return;
    switching = true; fx.vanish({ vol: 0.46 });
    const old = G[active], nw = G[k], so = SC[active], sn = SC[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    if (!ctx.alive) return;
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    fx.appear({ vol: 0.46 });
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    ctx.status(`<div class="st-op">Trạm ${NAME[k]}</div>Bấm Kiểm chứng. Kết quả của từng trạm được giữ lại khi chuyển trạm.`);
  }
  const btns = ctx.controls([
    { label: ic('play', 'Kiểm chứng trạm này'), onClick: async () => { if (switching || busy[active]) return; busy[active] = true; const k = active; await RUN[k](); busy[k] = false; } },
    { label: 'Phần II', onClick: () => pick('A') }, { label: 'III.1', onClick: () => pick('B') }, { label: 'III.2', onClick: () => pick('C') }, { label: 'III.3', onClick: () => pick('D') },
    { label: ic('erase', 'Làm lại trạm'), onClick: () => { if (!busy[active] && !switching) RESET[active](); } },
  ]);
  const sel = btns.slice(1, 5); sel.forEach((b, i) => { b.dataset.k = 'ABCD'[i]; b.classList.toggle('primary', i === 0); });
  Object.values(RESET).forEach((f) => f());
  gC.set(DEC.p1, true); cylA.gauge.set(1, true);
  ctx.status('<div class="st-op">Trạm Phần II · xi lanh đẳng áp</div>Làm bài ở trang trái trước. Chọn trạm bằng các nút Phần II / III.1 / III.2 / III.3, bấm Kiểm chứng; kết quả mỗi trạm được giữ lại.');
}
export const page212 = {
  title: 'Ôn tập Chương 2',
  caption: ['Hình 2.12. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm chạy; kết quả mỗi trạm được giữ lại'],
  html: html212,
  scene: scene212,
};
