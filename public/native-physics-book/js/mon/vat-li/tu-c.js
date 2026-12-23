// Chương 3 — Từ trường · trang 3.3: lực từ lên đoạn dây dẫn mang dòng điện, quy tắc bàn tay trái, cảm ứng từ, F = BIL·sinθ.
// Thí nghiệm "thanh đồng treo" (Dạng 5): thanh đồng nằm ngang treo bằng hai dây mảnh, đoạn giữa nằm trong khe nam châm
// có từ trường đều thẳng đứng (cực N ở trên) → lực từ nằm ngang, dây treo lệch góc α với tanα = F/P.
// Số liệu: B = 0,20 T, đoạn dây trong từ trường L = 5,0 cm, thanh 10 g, g = 9,8 m/s², I = 0 … 4,0 A.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import {
  P, bench, rbox, disc, softTube, flatText, decal, readout, post, tipOf, anaMeter, cellPack, knifeSwitch, rheostat, standZ,
  arrow, flatHand, routeWire,
  shot,
} from './mem-kit.js';

const DE = { B: 0.2, L: 0.05, m: 0.01, g: 9.8, Imax: 4 };
const force = (I) => DE.B * Math.abs(I) * DE.L;                 // N (dây ⊥ B nên sinθ = 1)
const alphaOf = (I) => Math.atan(force(I) / (DE.m * DE.g));      // rad
const deg = (r) => (r * 180) / Math.PI;

const B0 = 0.07, SX = -0.6, ZC = 0.3, DZ = 0.45;   // DZ: dời mạch điện về phía trước
const ARM_H = 0.3, GAP = 0.42, YG = B0 + ARM_H + GAP / 2, LH = 1.1, YP = YG + LH;
const HALF = 0.6;                                                 // điểm treo cách tâm thanh 0,6 (dọc z)
const ROD = 1.4;                                                   // thanh dài 1,4 đơn vị ≈ 12 cm
const LINE = 0x2f5a9a, FORCE = 0xc8553d, CUR = 0xd9a441;

/* ---------- Hình 2D (nhìn dọc theo thanh, từ phía trước) ---------- */
function drawFig(cv, a, rev, I) {
  const W = 560, H = 400, g = fig2d(cv, W, H);
  const px = 280, py = 50, Lp = 250;                               // điểm treo, chiều dài dây (px)
  // hai cực nam châm
  const top = 205, bot = 335, bw = 330;
  g.fillStyle = '#e07a70'; g.strokeStyle = '#8f2a22'; g.lineWidth = 1.5;
  g.fillRect(px - bw / 2, top - 46, bw, 46); g.strokeRect(px - bw / 2, top - 46, bw, 46);
  g.fillStyle = '#7f9fd0'; g.strokeStyle = '#2a4677';
  g.fillRect(px - bw / 2, bot, bw, 46); g.strokeRect(px - bw / 2, bot, bw, 46);
  g.fillStyle = '#fff'; g.font = '800 26px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('N', px - bw / 2 + 24, top - 23); g.fillText('S', px - bw / 2 + 24, bot + 23);
  // đường sức B (từ N xuống S)
  for (let k = -3; k <= 3; k++) arrow2d(g, px + k * 48, top + 6, px + k * 48, bot - 6, 'rgba(47,90,154,0.45)', 1.5);
  g.fillStyle = '#2f5a9a'; g.font = 'italic 700 18px "Be Vietnam Pro"'; g.fillText('B', px + 3 * 48 + 22, (top + bot) / 2);
  // dây treo + thanh
  const rx = px + Lp * Math.sin(a), ry = py + Lp * Math.cos(a);
  g.setLineDash([5, 5]); g.strokeStyle = '#9a978f'; g.lineWidth = 1; g.beginPath(); g.moveTo(px, py); g.lineTo(px, py + Lp + 20); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#a0603a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(px, py); g.lineTo(rx, ry); g.stroke();
  g.fillStyle = INK2D; g.fillRect(px - 60, py - 10, 120, 10);
  if (Math.abs(a) > 0.01) {
    g.strokeStyle = INK2D; g.lineWidth = 1.2; g.beginPath();
    g.arc(px, py, 70, Math.PI / 2, Math.PI / 2 - a, a > 0); g.stroke();
    g.fillStyle = INK2D; g.font = 'italic 600 16px "Be Vietnam Pro"';
    g.fillText('α', px + 88 * Math.sin(a / 2), py + 88 * Math.cos(a / 2));
  }
  g.fillStyle = '#c06a35'; g.strokeStyle = '#6b3a1c'; g.lineWidth = 2;
  g.beginPath(); g.arc(rx, ry, 13, 0, 7); g.fill(); g.stroke();
  // ⊙ dòng điện ra phía người xem (bình thường), ⊗ khi đảo chiều
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 2;
  if (!rev) { g.beginPath(); g.arc(rx, ry, 3.5, 0, 7); g.fill(); }
  else { g.beginPath(); g.moveTo(rx - 6, ry - 6); g.lineTo(rx + 6, ry + 6); g.moveTo(rx + 6, ry - 6); g.lineTo(rx - 6, ry + 6); g.stroke(); }
  // lực: P, F, T
  const sc = 600;                                                   // px / N
  const Pn = DE.m * DE.g, F = force(I);
  arrow2d(g, rx, ry, rx, ry + Pn * sc * 0.75, INK2D, 2.5);
  g.fillStyle = INK2D; g.font = 'italic 700 16px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText('P', rx + 8, ry + Pn * sc * 0.75 - 6);
  if (F > 1e-4) {
    const d = rev ? -1 : 1;
    arrow2d(g, rx, ry, rx + d * F * sc * 0.75, ry, '#c8553d', 2.5);
    g.fillStyle = '#c8553d'; g.textAlign = 'center'; g.fillText('F', rx + d * (F * sc * 0.75 + 14), ry - 10);
    const T = Math.hypot(F, Pn) * sc * 0.75;
    arrow2d(g, rx, ry, rx - T * Math.sin(a), ry - T * Math.cos(a), '#6b6f75', 2);
    g.fillStyle = '#6b6f75'; g.textAlign = 'left'; g.fillText('T', rx - T * Math.sin(a) + 8, ry - T * Math.cos(a) + 4);
  }
  g.fillStyle = INK2D; g.font = '600 13px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText(`I = ${fix(Math.abs(I), 1)} A ${rev ? '(⊗ vào trong)' : '(⊙ ra ngoài)'}   α = ${fix(deg(Math.abs(a)), 1)}°`, 14, H - 12);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Treo một thanh đồng nằm ngang bằng hai dây mảnh sao cho đoạn giữa nằm trong khe nam châm. Đóng mạch: thanh bị đẩy
lệch sang một bên — từ trường tác dụng <b>lực từ</b> lên dòng điện.</p>

<h3>1. Lực từ lên đoạn dây dẫn mang dòng điện</h3>
<ul>
  <li><b>Điểm đặt:</b> trung điểm đoạn dây nằm trong từ trường.</li>
  <li><b>Phương:</b> vuông góc với cả đoạn dây và đường sức (vuông góc với mặt phẳng chứa dây và <b>B</b>).</li>
  <li><b>Độ lớn:</b> <b>F = B·I·L·sinθ</b>, θ là góc giữa chiều dòng điện và <b>B</b>. Dây song song với đường sức thì F = 0; vuông góc thì F lớn nhất.</li>
</ul>
${keybox('Quy tắc bàn tay trái', `
<p>Đặt bàn tay trái duỗi thẳng sao cho <b>đường sức từ xuyên vào lòng bàn tay</b>, chiều từ <b>cổ tay đến ngón giữa</b> là chiều
<b>dòng điện</b>; khi đó <b>ngón cái choãi ra 90°</b> chỉ chiều <b>lực từ</b>.</p>
<p>Trên mô hình: B hướng xuống (cực N ở trên) → lòng bàn tay ngửa lên; bấm nút <b>Bàn tay trái</b> để xem tay tự đặt đúng tư thế.</p>`)}
<p><b>Đừng nhầm:</b> nắm tay <b>phải</b> → tìm chiều <b>đường sức</b> (dòng điện sinh ra từ trường); bàn tay <b>trái</b> → tìm chiều
<b>lực</b> (từ trường tác dụng lên dòng điện).</p>

<h3>2. Cảm ứng từ</h3>
${keybox('Định nghĩa', `
<p>Cảm ứng từ <b>B</b> là đại lượng vectơ đặc trưng cho từ trường về phương diện tác dụng lực; phương, chiều trùng với từ trường. Độ lớn:</p>
<div class="fx"><b>B = F / (I·L)</b></div><span class="fx-note">đoạn dây vuông góc với đường sức</span>
<p>Đơn vị <b>tesla (T)</b>: 1 T = 1 N/(A·m). Từ trường Trái Đất ~5·10⁻⁵ T; nam châm vĩnh cửu thường 0,01–1 T; máy MRI 1,5–3 T.</p>`)}
<p><b>Ví dụ (Dạng 3).</b> Đoạn dây dài 20 cm, dòng 5 A, trong từ trường đều 0,04 T, hợp với đường sức góc 30°:
F = 0,04·5·0,2·sin30° = <b>0,02 N</b>.</p>

<h3>3. Bài toán thanh treo như trong đề (Dạng 5)</h3>
<p>Thanh đồng khối lượng <b>m = 10 g</b>, dài 12 cm, treo nằm ngang bằng hai dây nhẹ. Chỉ đoạn <b>L = 5,0 cm</b> ở giữa nằm trong
từ trường đều <b>B = 0,20 T</b> hướng thẳng đứng. Lấy g = 9,8 m/s².</p>
<figure class="vl-fig">
  <canvas id="tu-fig" style="width:100%;aspect-ratio:560/400;display:block"></canvas>
  <figcaption><b>Hình 3.4a.</b> Nhìn dọc theo thanh từ phía trước — luôn khớp với mô hình 3D. ⊙: dòng điện hướng ra phía người xem.</figcaption>
</figure>
${keybox('Cân bằng thanh', `
<p>Ba lực: trọng lực <b>P = mg</b> (xuống), lực từ <b>F = BIL</b> (nằm ngang), lực căng <b>T</b> (dọc dây). Tổng lực bằng 0 nên</p>
<div class="fx"><b>tanα = F / P</b></div>
<p><b>L là phần dây nằm trong từ trường</b> (5,0 cm), không phải cả chiều dài thanh.</p>`)}
<div class="sol"><div class="sol-h">Với I = 2,0 A</div>
<div>F = BIL = 0,20·2,0·0,050 = 0,020 N</div>
<div>P = mg = 0,010·9,8 = 0,098 N</div>
<div>tanα = F/P ≈ 0,204 → <b>α ≈ 11,5°</b></div>
</div>

${predict({
  q: 'Thanh đang lệch ra phía ngoài (phía khe hở của nam châm). Nếu đổi chiều dòng điện trong thanh thì:',
  options: ['Thanh lệch vào phía trong (phía lưng nam châm), cùng góc lệch', 'Thanh lệch ra ngoài nhiều hơn', 'Thanh bị nâng thẳng lên', 'Thanh trở về thẳng đứng'],
  answer: 'a', run: 'dao',
  explain: 'Lực từ đổi chiều theo dòng điện (bàn tay trái: bốn ngón quay ngược lại → ngón cái quay ngược lại), độ lớn F = BIL không đổi nên góc lệch như cũ nhưng về phía bên kia.',
})}

${tf({
  stem: 'Với thanh treo ở trên (B = 0,20 T, L = 5,0 cm, m = 10 g, g = 9,8 m/s²):',
  items: [
    { s: 'Khi I = 2,0 A, lực từ tác dụng lên thanh có độ lớn 0,020 N.', a: true, why: 'F = BIL = 0,20 · 2,0 · 0,050 = 0,020 N.' },
    { s: 'Khi I = 2,0 A, dây treo lệch khỏi phương thẳng đứng một góc xấp xỉ 11,5°.', a: true, why: 'tanα = F/P = 0,020/0,098 ≈ 0,204 → α ≈ 11,5°.' },
    { s: 'Lực từ phải tính với L bằng cả chiều dài thanh 12 cm.', a: false, why: 'Chỉ đoạn 5,0 cm nằm trong từ trường mới chịu lực từ.' },
    { s: 'Đổi chiều đồng thời cả dòng điện và từ trường thì thanh lệch về phía ngược lại.', a: false, why: 'Đổi chiều cả hai thì lực từ giữ nguyên chiều cũ (đổi hai lần).' },
  ],
})}

${shortAns([
  { q: 'Cho dòng điện I = 3,0 A chạy qua thanh. Lực từ tác dụng lên thanh bằng bao nhiêu niutơn?', a: 0.03, tol: 0.02, unit: 'N',
    why: 'F = BIL = 0,20 · 3,0 · 0,050 = 0,030 N. Kéo thanh I trên mô hình tới 3,0 A để đối chiếu nhãn F.' },
  { q: 'Tăng dòng điện tới 4,0 A. Góc lệch α của dây treo bằng bao nhiêu độ (làm tròn đến hàng phần mười)?', a: 22.2, tol: 0.01, unit: '°',
    why: 'F = 0,040 N; tanα = 0,040/0,098 ≈ 0,408 → α ≈ 22,2°.' },
])}

${teacher(`<p>Mô hình dựng theo đúng bộ số trên: thanh 1,4 đơn vị ≈ 12 cm, khe nam châm sâu 5,0 cm, dây treo 1,1 đơn vị ≈ 9,2 cm. Góc lệch tính bằng tanα = BIL/(mg);
thanh dao động tắt dần rồi mới đứng yên như con lắc thật.</p>
<p>Hỏi thêm: vì sao lực từ không làm thanh bay lên? (B thẳng đứng, dây nằm ngang → F nằm ngang.) Muốn có thành phần sinθ thì phải xoay dây so với B — ở đây θ = 90°.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.05 + DZ);
  ctx.add(bn);

  // nam châm chữ C: lưng thép xám, nhánh trên đỏ (N), nhánh dưới xanh (S)
  const mag = new THREE.Group();
  const armS = rbox(1.15, ARM_H, 0.6, 0.04, P.spole); armS.position.set(SX - 0.025, B0, ZC);
  const armN = rbox(1.15, ARM_H, 0.6, 0.04, P.npole); armN.position.set(SX - 0.025, B0 + ARM_H + GAP, ZC);
  const yoke = rbox(0.27, ARM_H * 2 + GAP, 0.6, 0.05, P.yoke); yoke.position.set(SX - 0.72, B0, ZC);
  mag.add(armS, armN, yoke);
  const tN = flatText('N', { h: 0.2 }); tN.position.set(SX + 0.36, B0 + 2 * ARM_H + GAP + 0.003, ZC + 0.08); mag.add(tN);
  const tS = decal('S', { h: 0.2 }); tS.position.set(SX + 0.36, B0 + ARM_H / 2, ZC + 0.302); mag.add(tS);
  const tN2 = decal('N', { h: 0.2 }); tN2.position.set(SX + 0.36, B0 + ARM_H * 1.5 + GAP, ZC + 0.302); mag.add(tN2);
  ctx.add(mag);
  // đường sức trong khe (phía trước khe để thấy được)
  const bArrows = [-0.25, 0.25].map((dx) => {
    const a = arrow(LINE, { r: 0.016, head: 0.08 });
    a.aim(V(SX + dx, B0 + ARM_H + GAP - 0.03, ZC + 0.36), V(0, -1, 0), GAP - 0.06);
    ctx.add(a, { pop: false }); return a;
  });
  void bArrows;
  const rB = readout(`B = ${fix(DE.B, 2)} T`, V(SX - 0.5, 0.3, ZC + 1.0), V(SX - 0.25, 0.55, ZC + 0.36), { color: '#2f5a9a', minChars: 9, h: 0.14 });
  ctx.add(rB.obj, { pop: false });

  const later = [];   // vật có cọc nối: lấy toạ độ cọc trước khi đưa vào cảnh
  // giá treo phía sau, thanh ngang chìa ra trước, hai kẹp cách điện có cọc nối
  const ZCOL = ZC - 1.0;
  const st = standZ({ h: YP + 0.095 - B0, reach: 1.85 });
  st.position.set(SX, B0, ZCOL);
  ctx.add(st);
  const clamps = [-1, 1].map((s) => {
    const blk = rbox(0.1, 0.1, 0.09, 0.02, P.bakelite); blk.position.set(SX, YP - 0.005, ZC + s * HALF);
    ctx.add(blk);
    const p = post(s > 0 ? P.wireBlack : P.wireRed, 0.75); p.position.set(SX, YP + 0.095, ZC + s * HALF);
    later.push(p);
    return p;
  });

  // phần lắc: hai dây treo + thanh đồng (gốc ở trục treo)
  const swing = new THREE.Group(); swing.position.set(SX, YP, 0);
  [-1, 1].forEach((s) => {
    const lead = disc(0.007, LH, P.copper, { bevel: 0.002, seg: 8, crease: 0, edge: false });
    lead.position.set(0, -LH, ZC + s * HALF); swing.add(lead);
    const hook = disc(0.022, 0.03, P.brass, { seg: 12, crease: 0 }); hook.position.set(0, -LH - 0.015, ZC + s * HALF); swing.add(hook);
  });
  const rod = disc(0.026, ROD, P.copper, { bevel: 0.01, seg: 18, crease: 0, y0: -ROD / 2 });
  rod.rotation.x = Math.PI / 2; rod.position.set(0, -LH, ZC);
  swing.add(rod);
  ctx.add(swing);
  // dấu chấm dòng điện trong thanh + dây treo (toạ độ cục bộ của phần lắc)
  const rodPath = new THREE.CurvePath();
  rodPath.add(new THREE.LineCurve3(V(0.012, -0.03, ZC - HALF), V(0.012, -LH + 0.02, ZC - HALF)));
  rodPath.add(new THREE.LineCurve3(V(0.012, -LH + 0.02, ZC - HALF), V(0, -LH + 0.035, ZC + HALF)));
  rodPath.add(new THREE.LineCurve3(V(0, -LH + 0.035, ZC + HALF), V(0.012, -0.03, ZC + HALF)));
  const rodDots = currentDots(rodPath, 12, CUR);
  swing.add(rodDots.obj);

  // lực từ, chiều dòng điện (mũi tên trên đoạn thanh ló ra trước khe)
  const fArrow = arrow(FORCE, { r: 0.024, head: 0.12 }); ctx.add(fArrow, { pop: false });
  const iArrow = arrow(CUR, { r: 0.016, head: 0.09 }); ctx.add(iArrow, { pop: false });
  const rF = readout('F = 0,000 N', V(SX + 1.0, 1.05, ZC + 0.85), V(SX, YG, ZC + 0.3), { color: '#c8553d', minChars: 10, h: 0.14 });
  ctx.add(rF.obj, { pop: false });
  const rAl = readout('α = 0,0°', V(SX + 0.55, YP + 0.12, ZC + 1.05), V(SX, YP - 0.4, ZC + HALF), { minChars: 8, h: 0.14 });
  ctx.add(rAl.obj, { pop: false });

  // bàn tay trái (ẩn, bật bằng nút)
  const hand = flatHand(true);
  hand.scale.setScalar(1.25);
  hand.visible = false;
  ctx.add(hand, { pop: false });

  /* ---- mạch điện: một vòng nối tiếp xếp quanh mép bàn, dây nằm sát mặt bàn, rẽ góc vuông bo tròn, không cắt qua vật ----
     pin (+) → khoá K → biến trở → ampe kế (+ → −) → cọc A → kẹp sau → thanh → kẹp trước → cọc B → pin (−)
     Đổi chiều dòng điện = rút hai dây ở cọc A, B cắm đổi chỗ cho nhau. */
  const AM = V(0.95, B0, -0.75), RH = V(1.8, B0, 0.42), CELL = V(0.75, B0, 1.45), SW = V(1.75, B0, 1.55);
  const am = anaMeter({ max: 5, major: 1, minor: 0.1, sym: 'A' });
  am.obj.position.copy(AM); later.push(am.obj);
  const rh = rheostat(1.1); rh.obj.position.copy(RH); later.push(rh.obj);
  const cells = cellPack(2); cells.obj.position.copy(CELL); later.push(cells.obj);
  const sw = knifeSwitch(); sw.obj.position.copy(SW); later.push(sw.obj);
  const rAm = readout('0.00 A', V(AM.x - 0.15, B0 + 1.0, AM.z), V(AM.x, B0 + 0.66, AM.z + 0.05), { minChars: 6 });
  ctx.add(rAm.obj, { pop: false });

  // khối hai cọc A (đỏ, phía sau) / B (đen, phía trước) bên phải nam châm (không bị nam châm che): dây từ hai kẹp chạy dọc giá xuống đây
  const TB = V(0.24, B0, ZCOL);
  const tbBlk = rbox(0.16, 0.05, 0.42, 0.02, P.bakelite); tbBlk.position.copy(TB); ctx.add(tbBlk);
  const terms = [[P.wireRed, -0.1], [P.wireBlack, 0.1]].map(([c, dz]) => {
    const p = post(c, 0.8); p.position.set(TB.x, B0 + 0.05, TB.z + dz); later.push(p); return p;
  });
  const tA_ = decal('A', { h: 0.07, color: '#e0d9cc' }); tA_.position.set(TB.x - 0.055, B0 + 0.051, TB.z - 0.1); tA_.rotation.x = -Math.PI / 2;
  const tB_ = decal('B', { h: 0.07, color: '#e0d9cc' }); tB_.position.set(TB.x - 0.055, B0 + 0.051, TB.z + 0.1); tB_.rotation.x = -Math.PI / 2;
  ctx.add(tA_, { pop: false }); ctx.add(tB_, { pop: false });

  const T = (o) => tipOf(o);
  const tCP = T(cells.plus), tCM = T(cells.minus), tKA = T(sw.a), tKB = T(sw.b), tRA = T(rh.a), tRC = T(rh.c), tAP = T(am.plus), tAM = T(am.minus);
  const [tBack, tFront] = clamps.map(T);
  const [gA, gB] = terms.map(T);
  later.forEach((o) => ctx.add(o));

  const Y0 = B0 + 0.017;                       // dây nằm trên mặt bàn
  const W = (pts, col, sign) => { const w = routeWire(pts, col); w.userData.sign = sign; return w; };
  // cắm vào cọc đứng: đi trên bàn tới sát chân cọc (lệch ox, oz) rồi uốn lên đầu cọc
  const up = (tip, ox, oz) => [V(tip.x + ox, Y0, tip.z + oz), V(tip.x + ox * 0.3, tip.y + 0.012, tip.z + oz * 0.3), tip];
  const down = (tip, ox, oz) => up(tip, ox, oz).reverse();
  // cọc nằm ngang ở mặt trước ampe kế: ra phía trước rồi gập xuống bàn
  const front = (tip) => [tip, V(tip.x, tip.y, tip.z + 0.09), V(tip.x, Y0, tip.z + 0.2)];

  // hai dây từ kẹp: lên khỏi đầu cọc, áp sát cạnh +x của thanh ngang, chạy về trụ, xuống dọc trụ, qua đế giá, ra cọc A/B
  const XW = SX + 0.066, ARMY = YP + 0.04, BASEY = B0 + 0.06 + 0.015;
  const hang = (tip, y, zDown, toTip) => [
    tip, V(SX, tip.y + 0.05, tip.z - 0.03), V(XW, tip.y + 0.03, tip.z - 0.12), V(XW, y, tip.z - 0.26),
    V(XW, y, zDown), V(XW - 0.016, BASEY, zDown), V(SX + 0.26, BASEY, zDown), V(SX + 0.33, Y0, zDown),
    V(toTip.x - 0.3, Y0, zDown), V(toTip.x - 0.15, Y0, toTip.z), V(toTip.x - 0.045, toTip.y + 0.012, toTip.z), toTip,
  ];
  const clampA = W(hang(tBack, ARMY + 0.032, ZCOL - 0.045, gA), P.wireRed, -1);     // A: dòng vào kẹp sau
  const clampB = W(hang(tFront, ARMY - 0.042, ZCOL + 0.045, gB), P.wireBlack, 1);   // B: dòng ra từ kẹp trước
  [clampA, clampB].forEach((w) => ctx.add(w, { pop: false }));
  const clampDots = [clampA, clampB].map((w) => { const d = currentDots(w.userData.curve, 10, CUR); ctx.add(d.obj, { pop: false }); return d; });

  const fixed = [
    // pin (+) → khoá K: dọc mép trước bàn
    W([...down(tCP, 0, 0.18), ...up(tKA, 0, 0.22)], P.wireRed, 1),
    // khoá K → đầu trên biến trở: ra mép phải, chạy về sau, leo thẳng lên ngang đầu cọc rồi cắm vào
    W([...down(tKB, 0, 0.22), V(2.48, Y0, tKB.z + 0.22), V(2.48, Y0, tRC.z), V(2.48, tRC.y + 0.1, tRC.z), V(tRC.x + 0.08, tRC.y + 0.1, tRC.z), tRC], P.wireRed, 1),
    // biến trở (cọc chân, phía trước bên trái) → ampe kế (+): một đường chữ L
    W([...front(tAP), V(tAP.x, Y0, tRA.z), V(tRA.x - 0.05, tRA.y + 0.012, tRA.z), tRA], P.wireRed, -1),
  ];
  fixed.forEach((w) => ctx.add(w, { pop: false }));
  const fixedDots = fixed.map((w) => { const d = currentDots(w.userData.curve, 8, CUR); ctx.add(d.obj, { pop: false }); return d; });

  // hai dây có thể đổi chỗ ở cọc A/B: ampe kế (−) → cọc vào; cọc ra → pin (−)
  let pair = null;
  function wires(rev) {
    if (pair) { pair.forEach((o) => ctx.remove(o)); }
    const into = rev ? gB : gA, out = rev ? gA : gB;
    const XR = 0.5, XRET = 0.39, ZF = tCM.z + 0.18;
    // dây từ ampe kế: sang trái tới x = XR, lùi về ngang cọc vào; đổi chiều thì phải vượt qua dây về → nâng lên một chút
    const hop = rev ? [V(XRET + 0.07, Y0, into.z), V(XRET, Y0 + 0.05, into.z), V(XRET - 0.06, Y0 + 0.02, into.z)] : [];
    const w4 = W([...front(tAM), V(XR, Y0, tAM.z + 0.2), V(XR, Y0, into.z), ...hop, V(into.x + 0.05, into.y + 0.012, into.z), into], P.wireRed, 1);
    // dây về pin: rời cọc ra, chạy thẳng ra trước theo x = XRET, rẽ phải theo mép trước tới cực âm
    const w5 = W([out, V(out.x + 0.05, out.y + 0.012, out.z), V(XRET, Y0, out.z), V(XRET, Y0, ZF), ...up(tCM, 0, 0.18)], P.wireBlack, 1);
    const d4 = currentDots(w4.userData.curve, 10, CUR), d5 = currentDots(w5.userData.curve, 14, CUR);
    [w4, w5, d4.obj, d5.obj].forEach((o) => ctx.add(o, { pop: false }));
    pair = [w4, w5, d4.obj, d5.obj];
    pair.dots = [d4, d5];
  }
  wires(false);

  /* ---------- trạng thái ---------- */
  let I = 2, on = false, rev = false, busy = false, showHand = false;
  let ang = 0, vel = 0;
  const fig = ctx.page.querySelector('#tu-fig');
  let lastFig = '';
  const target = () => (on ? alphaOf(I) * (rev ? -1 : 1) : 0);
  function place() {
    swing.rotation.z = ang;
    const rx = SX + LH * Math.sin(ang), ry = YP - LH * Math.cos(ang);
    const Fn = on ? force(I) : 0, d = rev ? -1 : 1;
    fArrow.aim(V(rx, ry, ZC + 0.36), V(d, 0, 0), Fn > 1e-5 ? 0.18 + Fn * 11 : 0);
    iArrow.aim(V(rx, ry + 0.065, rev ? ZC + 0.66 : ZC + 0.36), V(0, 0, rev ? -1 : 1), on && I > 0 ? 0.3 : 0);
    rF.move(V(rx + d * (0.1 + Fn * 5), ry, ZC + 0.36));
    rAl.move(V(SX + LH * 0.55 * Math.sin(ang), YP - LH * 0.55 * Math.cos(ang), ZC + HALF));
    rAl.set(`α = ${fix(deg(Math.abs(ang)), 1)}°`);
    const key = `${fix(deg(ang), 1)}|${rev}|${on ? I : 0}`;
    if (fig && key !== lastFig) { lastFig = key; drawFig(fig, ang, rev, on ? I : 0); }
  }
  function update() {
    const Ion = on ? I : 0;
    am.set(Ion);
    rAm.set(`${Ion.toFixed(2)} A`);
    rF.set(`F = ${fix(on ? force(I) : 0, 3)} N`);
    rh.setT(1 - I / 4.6);
    [...fixedDots, ...pair.dots, ...clampDots].forEach((dd) => dd.set(on && I > 0));
    rodDots.set(on && I > 0);
    // bàn tay trái: ngón tay theo I, lòng bàn tay đón B (B hướng xuống → lòng bàn tay ngửa lên), ngón cái theo F
    const Iv = V(0, 0, rev ? -1 : 1), up = V(0, 1, 0), Fv = V(rev ? -1 : 1, 0, 0);
    hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Iv, up, Fv.clone().negate()));
    hand.position.set(SX + 0.05, 1.42, ZC + 0.95);
  }
  function statusNow() {
    if (!on) { ctx.status('<div class="st-op">Khoá K mở — chưa có dòng điện</div>Thanh treo thẳng đứng; chỉ có trọng lực và lực căng dây.'); return; }
    const F = force(I), Pn = DE.m * DE.g;
    ctx.status(`<div class="st-op">I = ${fix(I, 1)} A → F = ${fix(F, 3)} N, α = ${fix(deg(alphaOf(I)), 1)}°</div>
      F = BIL = ${fix(DE.B, 2)} · ${fix(I, 1)} · 0,050 = ${fix(F, 3)} N; P = mg = ${fix(Pn, 3)} N;
      tanα = F/P = ${fix(F / Pn, 3)}. Thanh lệch ${rev ? '<b>vào trong</b> (về phía lưng nam châm)' : '<b>ra ngoài</b> (phía khe hở)'}.`);
  }

  async function setSwitch(v) {
    if (busy) return; busy = true;
    await sw.set(v, ctx);
    if (!ctx.alive) return;
    sfx.toggle(v, { vol: 0.55 });
    on = v; update(); statusNow();
    shot(ctx, V(SX + 0.2, YG + 0.2, ZC), { zoom: 0.48 });
    bSw.innerHTML = on ? ic('stop', 'Ngắt khoá K') : ic('switchK', 'Đóng khoá K');
    busy = false;
  }
  async function reverse() {
    if (busy) return; busy = true;
    rev = !rev; wires(rev); update(); statusNow();
    sfx.snap({ vol: 0.36 });
    busy = false;
    shot(ctx, V(SX + 0.2, YG + 0.2, ZC), { zoom: 0.48 });
    ctx.info('Đổi chiều dòng điện', `Hai dây cắm ở cọc A và B đã đổi chỗ cho nhau: dòng điện trong thanh giờ chạy ${rev ? 'từ trước ra sau (⊗)' : 'từ sau ra trước (⊙)'}.
      Lực từ đổi chiều, thanh lệch ${rev ? 'vào trong' : 'ra ngoài'} với cùng góc.`);
  }
  ctx.runs.dao = async () => {
    if (!on) await setSwitch(true);
    await ctx.sleep(1400);
    if (!ctx.alive) return;
    await reverse();
  };

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    // con lắc tắt dần (hơi thiếu cản) tới góc cân bằng
    vel += (38 * (target() - ang) - 2.6 * vel) * dt; ang += vel * dt;
    place();
    am.update(dt);
    const sp = 0.55;
    fixedDots.forEach((d, i) => d.update(dt, fixed[i].userData.sign * sp)); pair.dots.forEach((d) => d.update(dt, sp)); rodDots.update(dt, rev ? -sp : sp);
    clampDots.forEach((d, i) => d.update(dt, [clampA, clampB][i].userData.sign * (rev ? -sp : sp)));
  });

  const slider = rangeCtl({ label: 'I', min: 0, max: DE.Imax, step: 0.1, value: I, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => { I = v; update(); statusNow(); } });
  slider.addEventListener('change', () => { if (on) sfx.pitchOf(force(I) / force(DE.Imax), { vol: 0.5 }); });
  const [bSw] = ctx.controls([
    { label: ic('switchK', 'Đóng khoá K'), primary: true, onClick: () => setSwitch(!on) },
    { label: ic('swap', 'Đổi chiều dòng điện'), onClick: reverse },
    { label: ic('hand', 'Bàn tay trái: ẩn'), onClick: (b) => {
      showHand = !showHand; hand.visible = showHand; if (showHand) shot(ctx, V(SX, 1.25, ZC + 0.7), { zoom: 0.45 }); b.innerHTML = ic('hand', `Bàn tay trái: ${showHand ? 'hiện' : 'ẩn'}`);
      if (showHand) ctx.info('Quy tắc bàn tay trái', 'Đường sức (xanh, hướng xuống) xuyên vào <b>lòng bàn tay</b>; bốn ngón theo <b>chiều dòng điện</b> (vàng); ngón cái choãi 90° chỉ <b>chiều lực từ</b> (đỏ).');
    } },
    slider,
  ]);
  wireShort(ctx.page);
  update(); statusNow(); place();
}

export const page34 = {
  title: 'Lực từ – quy tắc bàn tay trái',
  caption: ['Hình 3.4. Thanh đồng treo trong từ trường B = 0,20 T', 'Đóng K, kéo I, đổi chiều dòng điện; bật bàn tay trái'],
  html,
  scene,
};
