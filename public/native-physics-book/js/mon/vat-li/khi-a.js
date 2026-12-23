// Chương 2 — Khí lí tưởng · trang 2.3 (định luật Boyle) · TRANG MẪU phong cách mô hình Vật lí:
// xi lanh thuỷ tinh – pit-tông đúng tỉ lệ (vạch chia cm trên ống), áp kế Bourdon, nhiệt kế điện tử, máy đếm va chạm (minh hoạ mềm),
// hình vẽ 2D "như trong đề" ở trang trái luôn khớp với mô hình 3D. Mọi số liệu tính bằng vl-core.js.
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { pistonState, fix, fmt, sci, toC } from './vl-core.js';
import { P, bench, disc, routeWire, arrow, readout, shot } from './mem-kit.js';
import { rangeCtl } from './vl-ui.js';
import { ic } from './icons.js';
import { gasCyl, lcdMeter, paperGraph, ink, sfxK, sfx, V3 } from './khi-mem.js';
void THREE;

/* ---------- Dữ kiện đề (một nguồn duy nhất cho cả trang chữ lẫn mô hình) ---------- */
const DE = { S: 40, h0: 10, p0: 1e5, T: 300, pa: 1e5 };   // cm², cm, Pa, K, Pa
const H_MIN = 3, H_MAX = 10.5, H_DE = 5;                       // cm
const s0 = pistonState(DE, DE.h0), sDe = pistonState(DE, H_DE);

/* ---------- Kích thước dụng cụ (cm) — dùng cho hình 2D ---------- */
const TUBE_CM = 12, ROD_CM = 8.5;

/* ---------- Hình 2D "như trong đề" (vẽ lại mỗi khi trạng thái đổi) ---------- */
function drawFigure(cv, s) {
  const dpr = 2, W = 600, H = 520;
  if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, H);
  const k = 16, ax = 230, yb = 460;               // 16 px / cm, trục, đáy cột khí
  const rin = Math.sqrt(DE.S / Math.PI) * k, rout = rin + 0.25 * k;
  const yTop = yb - TUBE_CM * k, yP = yb - s.h * k, yPt = yP - 1.2 * k, yRod = yPt - ROD_CM * k;
  const ink = '#2a2d33';
  const hatch = (x, y, w, h, kind) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    g.fillStyle = kind === 'glass' ? '#e4eff3' : kind === 'rubber' ? '#2b2b2e' : '#c3c9ce'; g.fillRect(x, y, w, h);
    g.strokeStyle = kind === 'glass' ? '#5f8191' : kind === 'rubber' ? '#777' : ink; g.lineWidth = 1.1;
    const step = kind === 'glass' ? 12 : 6;
    for (let o = -h; o < w + h; o += step) {
      g.beginPath(); g.moveTo(x + o, y + h); g.lineTo(x + o + h, y); g.stroke();
      if (kind === 'glass') { g.beginPath(); g.moveTo(x + o + 3, y + h); g.lineTo(x + o + 3 + h, y); g.stroke(); }
    }
    g.restore(); g.strokeStyle = ink; g.lineWidth = 1.6; g.strokeRect(x, y, w, h);
  };
  // khí: chấm phân bố đều theo mật độ (số chấm cố định → cột khí thấp thì dày hơn)
  g.fillStyle = 'rgba(207,226,233,0.55)'; g.fillRect(ax - rin, yP, 2 * rin, yb - yP);
  g.fillStyle = '#3f6f9e';
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 70; i++) { g.beginPath(); g.arc(ax - rin + 4 + rnd() * (2 * rin - 8), yP + 4 + rnd() * (yb - yP - 8), 1.8, 0, 7); g.fill(); }
  // đế, thành ống (mặt cắt), pit-tông + gioăng
  hatch(ax - 5 * k, yb, 10 * k, 0.7 * k, 'metal');
  hatch(ax - rout, yTop, rout - rin, yb - yTop, 'glass');
  hatch(ax + rin, yTop, rout - rin, yb - yTop, 'glass');
  hatch(ax - rin, yPt, 2 * rin, 1.2 * k, 'metal');
  g.fillStyle = '#2b2b2e';
  [ax - rin + 3, ax + rin - 3].forEach((x) => { g.beginPath(); g.arc(x, yP - 0.6 * k, 3.2, 0, 7); g.fill(); });
  // cần pit-tông KHÔNG cắt dọc (quy ước bản vẽ kĩ thuật: trục đặc không gạch)
  g.fillStyle = '#e9e4d8'; g.strokeStyle = ink; g.lineWidth = 1.6;
  g.fillRect(ax - 0.3 * k, yRod, 0.6 * k, yPt - yRod); g.strokeRect(ax - 0.3 * k, yRod, 0.6 * k, yPt - yRod);
  g.fillRect(ax - 2.2 * k, yRod - 0.8 * k, 4.4 * k, 0.8 * k); g.strokeRect(ax - 2.2 * k, yRod - 0.8 * k, 4.4 * k, 0.8 * k);
  // đường trục (nét chấm gạch)
  g.setLineDash([14, 4, 3, 4]); g.lineWidth = 0.9; g.beginPath(); g.moveTo(ax, yRod - 20); g.lineTo(ax, yb + 0.7 * k + 12); g.stroke(); g.setLineDash([]);
  // kích thước h
  const xd = ax - rout - 26;
  g.lineWidth = 1.2; g.beginPath(); g.moveTo(ax - rin, yP); g.lineTo(xd - 8, yP); g.moveTo(ax - rin, yb); g.lineTo(xd - 8, yb); g.stroke();
  g.beginPath(); g.moveTo(xd, yP); g.lineTo(xd, yb); g.stroke();
  const arrow = (x, y, dir) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 4, y + 10 * dir); g.lineTo(x + 4, y + 10 * dir); g.fill(); };
  g.fillStyle = ink; arrow(xd, yP, 1); arrow(xd, yb, -1);
  g.save(); g.translate(xd - 10, (yP + yb) / 2); g.rotate(-Math.PI / 2);
  g.font = '600 14px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(`h = ${fix(s.h)} cm`, 0, 0); g.restore();
  // áp kế + ống nối từ đế
  const gx = 460, gy = 250, gr = 46;
  g.strokeStyle = '#2b2b2e'; g.lineWidth = 5; g.beginPath(); g.moveTo(ax + 5 * k, yb + 6); g.lineTo(gx, yb + 6); g.lineTo(gx, gy + gr + 14); g.stroke();
  g.fillStyle = '#c9a66b'; g.fillRect(gx - 8, gy + gr - 2, 16, 18);
  g.fillStyle = '#f3ead6'; g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.arc(gx, gy, gr, 0, 7); g.fill(); g.stroke();
  for (let v = 0; v <= 4; v++) {
    const a = (-135 + 67.5 * v) * Math.PI / 180;
    g.beginPath(); g.moveTo(gx + (gr - 10) * Math.sin(a), gy - (gr - 10) * Math.cos(a)); g.lineTo(gx + (gr - 3) * Math.sin(a), gy - (gr - 3) * Math.cos(a)); g.stroke();
    g.font = '600 10px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ink;
    g.fillText(String(v), gx + (gr - 19) * Math.sin(a), gy - (gr - 19) * Math.cos(a));
  }
  const an = (-135 + 67.5 * Math.min(s.p / 1e5, 4)) * Math.PI / 180;
  g.strokeStyle = '#c8553d'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + (gr - 12) * Math.sin(an), gy - (gr - 12) * Math.cos(an)); g.stroke();
  g.fillStyle = ink; g.font = '600 13px "Be Vietnam Pro"'; g.textBaseline = 'alphabetic';
  g.fillText(`p = ${sci(s.p, 5)} Pa`, gx, gy - gr - 12);
  // nhiệt kế: đầu dò trong khí
  const tx = ax - rin + 12;
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, yb); g.lineTo(tx, yb - 3.5 * k); g.stroke();
  g.lineWidth = 1.5; g.beginPath(); g.moveTo(tx, yb + 0.7 * k); g.lineTo(tx, yb + 30); g.lineTo(70, yb + 30); g.lineTo(70, yb - 10); g.stroke();
  g.fillStyle = '#3d4650'; g.fillRect(40, yb - 46, 64, 36); g.fillStyle = '#c4cfb0'; g.fillRect(45, yb - 41, 54, 22);
  g.fillStyle = '#1e2a1a'; g.font = '600 12px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(`${fix(toC(s.T))}°C`, 72, yb - 25);
  // lực F trên tay cầm
  if (Math.abs(s.F) > 0.5) {
    const up = s.F < 0, y1 = yRod - 0.8 * k - 6, len = Math.min(70, 12 + Math.abs(s.F) / 8);
    g.strokeStyle = '#c8553d'; g.fillStyle = '#c8553d'; g.lineWidth = 3;
    if (!up) { g.beginPath(); g.moveTo(ax, y1 - len); g.lineTo(ax, y1 - 8); g.stroke(); arrow(ax, y1, -1); }
    else { g.beginPath(); g.moveTo(ax, y1); g.lineTo(ax, y1 - len + 8); g.stroke(); arrow(ax, y1 - len, 1); }
    g.font = '700 13px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(`F = ${fmt(Math.abs(s.F), 3)} N`, ax + 8, y1 - len + 10);
  }
  // nhãn đánh số
  const tag = (n, x, y, tx2, ty2) => {
    g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(tx2, ty2); g.stroke();
    g.fillStyle = '#fbf5e6'; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.stroke();
    g.fillStyle = ink; g.font = '700 12px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), x, y + 0.5);
    g.textBaseline = 'alphabetic';
  };
  tag(1, ax + rout + 40, yTop + 30, ax + rout, yTop + 40);
  tag(2, ax + rout + 40, yPt - 20, ax + rin - 6, yPt + 6);
  tag(3, gx + gr + 22, gy - 30, gx + gr * 0.7, gy - gr * 0.6);
  tag(4, 30, yb - 70, 52, yb - 46);
  // chú giải quy ước mặt cắt
  const ly = 22;
  [['metal', 'Kim loại'], ['glass', 'Thuỷ tinh'], ['rubber', 'Cao su']].forEach(([kd, t], i) => {
    hatch(20 + i * 104, ly - 9, 22, 16, kd);
    g.fillStyle = ink; g.font = '500 12px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(t, 48 + i * 104, ly + 4);
  });
  g.fillStyle = 'rgba(207,226,233,0.9)'; g.fillRect(332, ly - 9, 22, 16); g.strokeStyle = ink; g.strokeRect(332, ly - 9, 22, 16);
  g.fillStyle = '#3f6f9e'; [[337, ly - 4], [345, ly + 2], [350, ly - 5]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); });
  g.fillStyle = ink; g.fillText('Khí', 360, ly + 4);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Đề thi thường cho <b>hình vẽ một bộ thí nghiệm</b> rồi hỏi nhiều ý về cùng một tình huống. Mô hình bên phải
dựng đúng <b>kích thước và số liệu</b> của đề dưới đây; ống thuỷ tinh trong suốt cho thấy cột khí và các phân tử bên trong.</p>

<h3>Dữ kiện</h3>
<p>Một xi lanh thẳng đứng, tiết diện trong <b>S = 40 cm²</b>, chứa khí bị nhốt dưới một pit-tông nhẹ, kín, trượt không ma sát (hình 2.3a).
Ban đầu cột khí cao <b>h₀ = 10,0 cm</b>, áp suất <b>p₀ = 1,00·10⁵ Pa</b> bằng áp suất khí quyển, nhiệt độ <b>27 °C</b>.
Ấn pit-tông xuống <b>thật chậm</b> (nhiệt độ khí không đổi) đến khi cột khí cao <b>5,0 cm</b>.</p>

<figure class="vl-fig">
  <canvas id="vl-fig" style="width:100%;aspect-ratio:600/520;display:block"></canvas>
  <figcaption><b>Hình 2.3a.</b> Hình vẽ như trong đề — mặt cắt dọc qua trục, luôn khớp với mô hình 3D.
  (1) Ống thuỷ tinh có vạch chia cm · (2) Pit-tông có gioăng cao su · (3) Áp kế · (4) Nhiệt kế điện tử.</figcaption>
</figure>

${keybox('Định luật Boyle (đẳng nhiệt)', `
<p>Với một lượng khí xác định, ở <b>nhiệt độ không đổi</b>, áp suất <b>tỉ lệ nghịch</b> với thể tích: <b>pV = hằng số ⇒ p₁V₁ = p₂V₂</b>.</p>
<p>Đồ thị p–V: đường <b>hypebol</b>; nhiệt độ càng cao, hypebol càng <b>xa gốc toạ độ</b> (bấm nút <i>Đường đẳng nhiệt 87 °C</i> trên mô hình).</p>
<p>Được dùng đơn vị bất kì cho p và V, miễn hai vế giống nhau.</p>`)}

<h3>Ví dụ (Dạng 3)</h3>
<p>Nén đẳng nhiệt 2 L khí ở 1 atm xuống còn 0,5 L. Áp suất mới: p₂ = 1·2/0,5 = <b>4 atm</b>.</p>
<p><b>Vì sao?</b> Nén thể tích còn một nửa → mật độ phân tử gấp đôi → số cú đập lên thành mỗi giây gấp đôi → áp suất gấp đôi
(tốc độ phân tử không đổi vì nhiệt độ không đổi).</p>

<h3>Bài toán xi lanh như trong đề</h3>

${keybox('Áp dụng cho xi lanh tiết diện đều', `
<p>Nhiệt độ không đổi: <b>p₁V₁ = p₂V₂</b>. Vì V = S·h và S không đổi nên chỉ cần chiều cao cột khí:</p>
<div class="fx"><b>p₁h₁ = p₂h₂</b></div>
<p>Pit-tông đứng yên khi tổng lực bằng 0: lực ấn thêm <b>F = (p − pₐ)·S</b>, với pₐ là áp suất khí quyển bên ngoài.</p>`)}

${predict({
  q: 'Ấn pit-tông xuống đến khi cột khí còn 5,0 cm (một nửa ban đầu). Áp kế chỉ bao nhiêu?',
  options: ['1,00·10⁵ Pa — nhiệt độ không đổi nên áp suất không đổi', '2,00·10⁵ Pa', '4,00·10⁵ Pa', '0,50·10⁵ Pa'],
  answer: 'b', run: 'nen',
  explain: 'Thể tích còn một nửa, nhiệt độ không đổi → áp suất gấp đôi: p = 1,00·10⁵ · 10,0 / 5,0 = 2,00·10⁵ Pa. Trong mô hình, số phân tử không đổi nhưng dồn vào nửa thể tích nên va chạm lên pit-tông dày gấp đôi.',
})}

${tf({
  stem: 'Với dữ kiện ở trên, khi cột khí đã cao 5,0 cm và pit-tông đứng yên:',
  items: [
    { s: 'Áp suất khí trong xi lanh là 2,00·10⁵ Pa.', a: true, why: `p = p₀h₀/h = 1,00·10⁵ · 10,0 / 5,0 = ${sci(sDe.p, 5)} Pa.` },
    { s: 'Trong quá trình nén chậm, động năng trung bình của các phân tử khí tăng nên áp suất tăng.', a: false, why: 'Nhiệt độ không đổi nên động năng trung bình không đổi; áp suất tăng vì mật độ phân tử tăng.' },
    { s: 'Lượng khí trong xi lanh xấp xỉ 0,016 mol.', a: true, why: `n = p₀V₀/(RT) = 1,00·10⁵ · 4,00·10⁻⁴ / (8,31 · 300) ≈ ${fmt(s0.n, 2)} mol.` },
    { s: 'Để giữ pit-tông đứng yên cần ấn thêm một lực 800 N.', a: false, why: `Khí quyển cũng đẩy pit-tông xuống: F = (p − pₐ)S = (2,00 − 1,00)·10⁵ · 40·10⁻⁴ = ${fmt(sDe.F, 3)} N. Con số 800 N là pS, quên áp suất khí quyển.` },
  ],
})}

${teacher(`<p>Cho học sinh <b>đọc số trên dụng cụ</b> (thước, áp kế) trước khi tính, rồi so với kết quả tính. Hình 2.3a và mô hình 3D dùng chung một bộ số liệu nên kéo thanh h là hình vẽ đổi theo — dùng để luyện chuyển từ hình 2D trong đề sang hình dung 3D.</p>
<p>Phân tử khí trong mô hình chỉ là <b>tượng trưng</b> (kích thước, tốc độ không theo tỉ lệ); xi lanh vẽ đúng tỉ lệ (đọc chiều cao cột khí trên vạch chia cm của ống). Máy đếm va chạm lên pit-tông cho thấy: thể tích còn một nửa thì số va chạm mỗi giây gần gấp đôi.</p>`)}
`;

/* ---------- Mô hình 3D (phong cách minh hoạ mềm, vẽ lại 2026-11-30) ---------- */
// Bàn thí nghiệm: xi lanh thuỷ tinh tiết diện 40 cm² (vạch chia cm in trên ống) trước – trái, áp kế trên ống đồng,
// nhiệt kế điện tử (đầu dò trong khí, nhiệt độ giữ 27 °C), máy đếm va chạm lên pit-tông; đồ thị p–V in trên giấy trước bàn.
const B0 = 0.07, K = 0.1;
const CX = -1.25, CZ = 0.3;
function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const cyl = gasCyl({ S: DE.S, tubeCm: 12, h0: DE.h0, K, rod: true, rodCm: 9.5, N: 90, gauge: { max: 4, major: 1, unit: '×10⁵ Pa', r: 0.38 }, gaugeY: 1.2, gaugeDX: 0.85 });
  cyl.obj.position.set(CX, B0, CZ); ctx.add(cyl.obj);
  // nhiệt kế điện tử: đầu dò thép cắm qua đế vào khí (phía sau – trái), cáp đi sát bàn tới hộp số
  const probe = disc(0.012, 0.42, P.steel, { seg: 10, crease: 0 }); probe.position.set(CX - cyl.Rin * 0.55, B0 + cyl.Y0 - 0.02, CZ - cyl.Rin * 0.5); ctx.add(probe);
  const thermo = lcdMeter({ title: 'NHIỆT ĐỘ KHÍ', w: 0.74, h: 0.3, d: 0.4 });
  thermo.obj.position.set(-1.95, B0 + 0.02, 1.3); thermo.obj.rotation.y = 0.25; ctx.add(thermo.obj);
  thermo.show('27,0 °C');
  const Y0w = B0 + 0.017;
  const cable = routeWire([V3(CX - cyl.baseR + 0.02, B0 + 0.06, CZ - 0.12), V3(CX - cyl.baseR - 0.18, Y0w, CZ - 0.12), V3(-2.3, Y0w, CZ - 0.12), V3(-2.3, Y0w, 1.12), V3(-2.12, B0 + 0.12, 1.15)], 0x3b4048, { r: 0.013, rad: 0.08 });
  ctx.add(cable, { pop: false });
  // máy đếm va chạm lên pit-tông (phía sau – phải)
  const hitM = lcdMeter({ title: 'VA CHẠM LÊN PIT-TÔNG', w: 1.25, h: 0.42, d: 0.5, unit: '/s' });
  hitM.obj.position.set(1.55, B0 + 0.02, 0.35); hitM.obj.rotation.y = -0.2; ctx.add(hitM.obj);
  // mũi tên lực ấn (phía TRÊN tay cầm, mũi chạm tay cầm)
  const fArrow = arrow(0xc8553d, { r: 0.024, head: 0.12 });
  ctx.add(fArrow, { pop: false });
  const rF = readout('F = 0 N', V3(CX + 0.85, 2.25, CZ + 0.2), V3(CX + 0.12, 2.0, CZ), { color: '#c8553d', minChars: 9, h: 0.13 });
  ctx.add(rF.obj, { pop: false });
  // đồ thị p–V in trên giấy trước bàn
  const graph = paperGraph({ w: 3.0, d: 0.86, x: [0, 500, 50, 'V (cm³)'], y: [0, 4, 1, 'p (10⁵ Pa)'], title: 'Đồ thị p – V (đẳng nhiệt)', xFmt: (v) => (v % 100 ? '' : String(v)), px: 1300 });
  graph.obj.position.set(0.75, 0.003, 2.42); ctx.add(graph.obj, { pop: false });
  const note = ink('Xi lanh đúng tỉ lệ (vạch cm trên ống) · phân tử tượng trưng', 0.075, '#6b6250', 600);
  note.position.set(-1.55, 0.004, 2.12); ctx.add(note, { pop: false });

  /* ---------- trạng thái ---------- */
  const fig = ctx.page.querySelector('#vl-fig');
  const trail = [];
  let s = s0, lastFig = 0, hot = false, busy = false, clock = 0, lastUi = 0, showMol = true;
  const hitLog = [];
  const rain = sfxK.rain({ k: 0.45, vol: 0.07, f: 2600 });
  let heardCollisions = false;
  const kIso = (s0.Vcm3 * s0.p) / 1e5;
  const iso = (k) => Array.from({ length: 80 }, (_, i) => { const V = 40 + i * 6; return [V, k / V]; });
  function drawGraph(force = false) {
    graph.draw({
      series: [
        { pts: iso(kIso), color: 'rgba(47,90,154,0.35)', width: 4, dash: [12, 10] },
        ...(hot ? [{ pts: iso((kIso * 360) / 300), color: 'rgba(210,69,46,0.55)', width: 4, dash: [12, 10] }] : []),
        { pts: trail, color: '#2f5a9a', width: 7 },
      ],
      marks: [{ x: s0.Vcm3, y: s0.p / 1e5, text: '1' }, { x: sDe.Vcm3, y: sDe.p / 1e5, text: '2' }, ...(hot ? [{ x: 470, y: (kIso * 1.2) / 470, text: '87 °C', color: '#c8553d', dx: -96, dy: -26 }] : [])],
      point: { x: s.Vcm3, y: s.p / 1e5 }, note: `${fix(s.p / 1e5, 2)}·10⁵ Pa`,
    }, force);
  }
  let curH = DE.h0;
  function setH(h, { log = false } = {}) {
    const prevH = curH; curH = h;
    s = pistonState(DE, h);
    cyl.setH(h);
    cyl.gauge.set(s.p / 1e5);
    if (log) {
      // kéo thanh trượt nhảy cóc (bấm thẳng vào thanh) → chèn các trạng thái trung gian trên đường đẳng nhiệt,
      // nếu không đường vết nối thẳng hai điểm xa nhau thành dây cung cắt ngang đồ thị
      if (!trail.length) { const s1 = pistonState(DE, prevH); trail.push([s1.Vcm3, s1.p / 1e5, prevH]); }
      const last = trail.at(-1);
      if (last && Math.abs(last[2] - h) > 0.12) {
        const n = Math.ceil(Math.abs(last[2] - h) / 0.1);
        for (let i = 1; i < n; i++) { const hh = last[2] + ((h - last[2]) * i) / n, si = pistonState(DE, hh); trail.push([si.Vcm3, si.p / 1e5, hh]); }
      }
      trail.push([s.Vcm3, s.p / 1e5, h]);
    }
    drawGraph();
    const yH = B0 + cyl.handleY();
    const fLen = Math.abs(s.F) > 0.5 ? 0.12 + Math.min(0.5, Math.abs(s.F) / 160) : 0;
    if (s.F >= 0) fArrow.aim(V3(CX, yH + 0.03 + fLen, CZ), V3(0, -1, 0), fLen);
    else fArrow.aim(V3(CX, yH + 0.03, CZ), V3(0, 1, 0), fLen);
    rF.set(`F = ${fmt(Math.abs(s.F), 3)} N`);
    rF.move(V3(CX + 0.05, yH + 0.06 + fLen * 0.6, CZ));
    rF.obj.visible = fLen > 0;
    const now = performance.now();
    if (fig && now - lastFig > 40) { drawFigure(fig, s); lastFig = now; }
    hSl.set(+h.toFixed(1));
    ctx.status(`<div class="st-op">h = ${fix(h)} cm → p = ${sci(s.p, 5)} Pa</div>
      V = S·h = 40 · ${fix(h)} = ${fmt(s.Vcm3, 3)} cm³ · nhiệt độ giữ ${fix(toC(s.T))} °C<br>
      Lực ấn thêm lên pit-tông: F = (p − pₐ)S = <b>${fmt(Math.abs(s.F), 3)} N</b>${s.F < -0.5 ? ' (phải kéo lên)' : ''}`);
  }
  // phân tử: tốc độ không đổi (nhiệt độ không đổi); đếm va chạm lên pit-tông trung bình 2 s
  ctx.onFrame((dt) => {
    clock += dt;
    cyl.update(dt, 1.1);
    hitLog.push([clock, cyl.gas.hitsTop]);
    if (heardCollisions) rain.feed(cyl.gas.hitsTop, dt);
    while (hitLog.length && hitLog[0][0] < clock - 2.5) hitLog.shift();
    if (clock - lastUi > 0.4) {
      lastUi = clock;
      const span = Math.min(2.5, clock);
      hitM.show(span > 0.5 ? String(Math.round(hitLog.reduce((a, b) => a + b[1], 0) / span)) : '—');
    }
    graph.flush();
  });

  async function compress(to = H_DE) {
    if (busy) return; busy = true;
    heardCollisions = true;
    const from = s.h;
    shot(ctx, V3(CX + 0.4, 1.3, CZ), { zoom: 0.5, hold: 0 });
    if (from !== to) sfxK.slide((Math.abs(from - to) * 520 + 400) / 1000, 0.03, 520);
    await ctx.tween(Math.abs(from - to) * 520 + 400, (k) => setH(from + (to - from) * k, { log: true }));
    if (!ctx.alive) { busy = false; return; }
    if (from !== to) fx.pitchOf((s.p / 1e5 - 0.8) / 3.2, { vol: 0.46 });
    shot(ctx, V3(CX + 1.0, 1.0, CZ), { zoom: 0.42, hold: 2600 });
    busy = false;
    ctx.info('Kết quả', `Cột khí còn <b>${fix(to)} cm</b> → áp kế chỉ <b>${sci(s.p, 5)} Pa</b> (gấp ${fmt(s0.h / to, 3)} lần).<br>
      Nhiệt độ vẫn ${fix(toC(s.T))} °C nên phân tử không chạy nhanh hơn — chúng chỉ <b>dày đặc hơn</b>: máy đếm cho thấy số va chạm lên pit-tông mỗi giây tăng khoảng gấp đôi.`);
  }
  ctx.runs.nen = () => compress(H_DE);
  const hSl = rangeCtl({ label: 'h', min: H_MIN, max: H_MAX, step: 0.1, value: DE.h0, unit: 'cm', show: (v) => fix(v), onInput: (v) => { if (!busy) { heardCollisions = true; setH(v, { log: true }); } } });
  ctx.controls([
    { label: ic('pushIn', `Ấn chậm đến ${fix(H_DE)} cm`), primary: true, onClick: () => compress(H_DE) },
    { label: ic('pullOut', 'Trạng thái đầu'), onClick: async () => { if (busy) return; trail.length = 0; busy = true; const f = s.h; heardCollisions = true; if (f !== DE.h0) sfxK.slide(0.8, 0.025, 600); await ctx.tween(800, (k) => setH(f + (DE.h0 - f) * k)); busy = false; drawGraph(true); } },
    { label: ic('graph', 'Đẳng nhiệt 87 °C'), onClick: (b) => {
      hot = !hot; b.classList.toggle('on', hot); sfx.select(hot ? 880 : 600); drawGraph(true);
      if (hot) ctx.info('Hai đường đẳng nhiệt', 'Cùng lượng khí, ở 87 °C (360 K) thì pV lớn gấp 360/300 = 1,2 lần so với ở 27 °C: hypebol nằm <b>xa gốc toạ độ</b> hơn.');
    } },
    { label: ic('eye', 'Ẩn phân tử'), onClick: (b) => { showMol = !showMol; cyl.gas.obj.visible = showMol; b.innerHTML = ic('eye', showMol ? 'Ẩn phân tử' : 'Hiện phân tử'); } },
    { label: ic('mic', 'Tắt tiếng va chạm'), onClick: (b) => { rain.on = !rain.on; heardCollisions = true; b.innerHTML = ic('mic', rain.on ? 'Tắt tiếng va chạm' : 'Nghe tiếng va chạm'); } },
    hSl,
  ]);

  setH(DE.h0);
  cyl.gauge.set(s0.p / 1e5, true);
  drawGraph(true);
  if (fig) drawFigure(fig, s0);
}
export const pageXiLanh = {
  title: 'Xi lanh – pit-tông: định luật Boyle',
  caption: ['Hình 2.3. Nén khí đẳng nhiệt trong xi lanh – pit-tông', 'Kéo h hoặc ấn pit-tông; xem áp kế và máy đếm va chạm'],
  html,
  scene,
};
