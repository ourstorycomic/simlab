// Chương 5 · trang 5.2: máy phát điện xoay chiều kiểu khung dây quay (Dạng 2).
// Nam châm chữ C: cực N (đỏ) ở trên, S (xanh) ở dưới → B hướng xuống. Khung dây quay quanh trục NẰM NGANG trái – phải (trục x);
// mô hình đặt thẳng (bản quay nghiêng bị chê 2026-11-30). Động cơ kéo bên trái, vành khuyên + chổi quét + cầu đấu bên phải. Góc θ = góc giữa pháp tuyến khung và B:
// Φ = NBS·cosθ, e = NBSω·sinθ (θ = ωt). θ = 0: mặt khung ⊥ đường sức → Φ cực đại, e = 0; θ = 90°: mặt khung ∥ đường sức → e cực đại.
// Mạch ngoài: chổi 1 → nút A, chổi 2 → nút B của cầu đấu (A₁ B₁ B₂ A₂, thanh đồng nối A₁–A₂ và B₁–B₂).
// Vôn kế xoay chiều (trái) nối A₁–B₁, bóng đèn (phải) nối A₂–B₂ (xoay chiều nên đổi đầu dây không ảnh hưởng).
// Như đề: N = 200, S = 100 cm², B = 0,2 T, n = 50 vòng/s → ω = 100π, E₀ = 40π ≈ 126 V, E ≈ 88,9 V.
import { sfx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, cm2, genE0, genAt, rms } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, readout, routeWire, tipOf, post, arrow, lampHolder, lcdPlate, stripChart, shot } from './mem-kit.js';
import { acMeter, XC } from './xc-kit.js';

const DE = { N: 200, S: 100, B: 0.2, n: 50 };
const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a, NORM = 0x3f7a4c, SLOW = 100;
const CX = -0.2, CY = 1.0, CZ = -0.1, A = 0.38, LX = 0.4;   // A: nửa bề rộng khung (quét quanh trục), LX: nửa chiều dài khung dọc trục
const cfgOf = (N, n) => ({ N, B: DE.B, S: cm2(DE.S), n });

/* ---------- Hình 5.2a: nhìn dọc trục quay ---------- */
function drawFig(cv, th) {
  const W = 560, H = 250, g = fig2d(cv, W, H);
  const cx = 150, cy = 125;
  g.fillStyle = '#cf3a2e'; g.fillRect(50, 14, 200, 34); g.fillStyle = '#3d68b0'; g.fillRect(50, 202, 200, 34);
  g.fillStyle = '#fff'; g.font = '800 24px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText('N', cx, 40); g.fillText('S', cx, 228);
  for (let k = -2; k <= 2; k++) arrow2d(g, cx + k * 40, 54, cx + k * 40, 196, 'rgba(47,90,154,0.4)', 1.3);
  const c = Math.cos(th), s = Math.sin(th);
  // nhìn dọc trục quay (từ đầu bên phải): khung là đoạn thẳng ⊥ pháp tuyến; θ = 0 → khung nằm ngang, n hướng xuống cùng chiều B
  g.strokeStyle = '#a0603a'; g.lineWidth = 8; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx + 62 * c, cy + 62 * s); g.lineTo(cx - 62 * c, cy - 62 * s); g.stroke();
  arrow2d(g, cx, cy, cx - 70 * s, cy + 70 * c, '#3f7a4c', 3);
  g.fillStyle = '#3f7a4c'; g.font = 'italic 800 16px "Be Vietnam Pro"'; g.fillText('n', cx - 84 * s + 10, cy + 84 * c);
  g.fillStyle = INK2D; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill();
  // đồ thị Φ, e theo θ
  const x0 = 330, x1 = 540, yc = 125, X = (a) => x0 + ((x1 - x0) * a) / (2 * Math.PI);
  arrow2d(g, x0, yc, x1 + 12, yc, INK2D, 1.4); arrow2d(g, x0, 215, x0, 30, INK2D, 1.4);
  g.lineWidth = 2.5;
  [['#3f7a4c', Math.cos, 'Φ'], ['#a0603a', Math.sin, 'e']].forEach(([col, fn, nm], j) => {
    g.strokeStyle = col; g.beginPath();
    for (let i = 0; i <= 120; i++) { const a = (i / 120) * 2 * Math.PI, y = yc - 70 * fn(a); i ? g.lineTo(X(a), y) : g.moveTo(X(a), y); }
    g.stroke(); g.fillStyle = col; g.font = 'italic 800 15px "Be Vietnam Pro"'; g.fillText(nm, x1 + 6, 50 + j * 20);
  });
  const a = ((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
  g.strokeStyle = '#2f6fb0'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(a), 35); g.lineTo(X(a), 215); g.stroke();
  g.fillStyle = INK2D; g.font = '600 13px "JetBrains Mono"'; g.textAlign = 'left'; g.fillText(`θ = ${Math.round((a * 180) / Math.PI)}°`, x0 + 6, 240);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Trang 4.6 cho khung dây quay một góc rồi dừng. Bây giờ cho khung <b>quay đều mãi</b>: từ thông qua khung lên xuống theo hình cos,
suất điện động lên xuống theo hình sin — ta có <b>máy phát điện xoay chiều</b>.</p>

<h3>1. Nguyên tắc và cấu tạo</h3>
<p><b>Nguyên tắc:</b> hiện tượng <b>cảm ứng điện từ</b>. Khung dây quay đều trong từ trường (hoặc nam châm quay trước cuộn dây) làm từ thông
qua khung biến thiên điều hoà → trong khung xuất hiện suất điện động xoay chiều.</p>
<ul>
  <li><b>Phần cảm</b>: tạo ra từ trường (nam châm vĩnh cửu hoặc nam châm điện) — trên mô hình là nam châm chữ C (cực N ở trên, S ở dưới).</li>
  <li><b>Phần ứng</b>: các cuộn dây xuất hiện suất điện động — trên mô hình là khung dây quay.</li>
  <li>Máy nhỏ: điện được đưa ra ngoài qua <b>hai vành khuyên</b> (quay cùng khung) và <b>hai chổi quét</b> (đứng yên, tì vào vành).</li>
</ul>
${keybox('Suất điện động của máy phát (khung dây quay)', `
<div class="fx"><b>Φ = NBS·cos(ωt + φ)</b><b>e = NBSω·sin(ωt + φ)</b></div>
<div class="fx"><b>E₀ = NBSω</b><span>ω = 2πn</span><span>E = E₀/√2</span></div><span class="fx-note">n: số vòng quay mỗi giây</span>
<p>ω vừa là tốc độ góc của khung, vừa là tần số góc của suất điện động.</p>`)}

<h3>2. Khi nào e lớn nhất, khi nào e = 0?</h3>
<ul>
  <li>Mặt khung <b>vuông góc</b> với đường sức (θ = 0): số đường sức xuyên qua nhiều nhất, Φ cực đại — nhưng lúc này Φ gần như không đổi → <b>e = 0</b>.</li>
  <li>Mặt khung <b>song song</b> với đường sức (θ = 90°): Φ = 0 nhưng đang thay đổi <b>nhanh nhất</b> → <b>e cực đại</b>.</li>
</ul>
<p><b>Quay nhanh hơn</b> thì cả biên độ E₀ = NBSω lẫn tần số đều tăng. Vì vậy nhà máy điện phải giữ tốc độ rôto ổn định để lưới điện đúng 50 Hz.</p>
<figure class="vl-fig">
  <canvas id="xc-b-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 5.2a.</b> Nhìn dọc trục quay (từ đầu bên phải): vị trí khung và pháp tuyến n lúc này; bên phải là Φ và e theo góc θ — luôn khớp với mô hình.</figcaption>
</figure>

<h3>3. Ví dụ (Dạng 2)</h3>
<p>Khung dây <b>200 vòng</b>, diện tích mỗi vòng <b>100 cm²</b>, quay đều <b>50 vòng/giây</b> trong từ trường đều <b>0,2 T</b> (trục quay vuông góc với B).
Tính suất điện động cực đại và hiệu dụng.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>ω = 2π·50 = 100π rad/s</div>
<div>E₀ = NBSω = 200 · 0,2 · 0,01 · 100π = <b>40π ≈ 126 V</b></div>
<div>E = E₀/√2 ≈ <b>88,9 V</b>.</div>
</div>

${predict({
  q: 'Máy phát trong ví dụ đang quay 50 vòng/s. Nếu cho khung quay 25 vòng/s thì',
  options: ['E₀ giảm một nửa, tần số giữ 50 Hz', 'E₀ giữ nguyên, tần số giảm còn 25 Hz', 'E₀ và tần số đều giảm một nửa', 'E₀ giảm 4 lần'],
  answer: 'c', run: 'quaycham',
  explain: 'E₀ = NBS·2πn tỉ lệ với n và f = n: quay chậm một nửa thì E₀ còn ≈ 63 V, f còn 25 Hz.',
})}

${tf({
  stem: 'Khung dây 200 vòng, 100 cm², quay đều 50 vòng/s trong từ trường đều 0,2 T, trục quay vuông góc với đường sức.',
  items: [
    { s: 'Suất điện động cực đại của khung xấp xỉ 126 V.', a: true, why: 'E₀ = 200·0,2·0,01·100π = 40π ≈ 126 V.' },
    { s: 'Khi mặt khung vuông góc với đường sức thì suất điện động cảm ứng có độ lớn cực đại.', a: false, why: 'Lúc đó Φ cực đại nhưng không thay đổi → e = 0. e cực đại khi mặt khung song song với đường sức.' },
    { s: 'Vôn kế xoay chiều mắc vào hai chổi quét chỉ khoảng 88,9 V.', a: true, why: 'Vôn kế chỉ giá trị hiệu dụng: E = E₀/√2 ≈ 88,9 V (bỏ qua điện trở trong).' },
    { s: 'Hai vành khuyên giúp dòng điện ở mạch ngoài chỉ chạy theo một chiều.', a: false, why: 'Vành khuyên + chổi quét chỉ dẫn điện ra ngoài; dòng ở mạch ngoài vẫn là xoay chiều (đèn LED đôi sẽ sáng luân phiên).' },
  ],
})}

${shortAns([
  { q: 'Khung dây 500 vòng, mỗi vòng 200 cm², quay đều 3000 vòng/phút trong từ trường đều 0,1 T (trục ⊥ B). Suất điện động cực đại bằng bao nhiêu vôn? (làm tròn đến hàng đơn vị)', a: 314, tol: 0.005, unit: 'V',
    why: 'n = 3000/60 = 50 vòng/s → ω = 100π; E₀ = 500·0,1·0,02·100π = 100π ≈ 314 V.' },
])}

${teacher(`<p>Mô hình vẽ khung nhỏ hơn 100 cm² theo tỉ lệ để thấy rõ; số vòng vẽ theo quy ước <b>mỗi vòng vẽ = 50 vòng thật</b> (200 vòng → 4 vòng vẽ).
Hoạt cảnh phát chậm ×${SLOW}; số trên vôn kế, đồ thị là số của khung thật (n vòng/s).</p>
<p>Đồ thị in trên giấy chạy 0,1 s thời gian thật: n = 50 vòng/s vẽ được 5 chu kì, n = 10 vòng/s chỉ 1 chu kì và biên độ nhỏ hơn 5 lần.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const S = 1.22, OZ = 0.22, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * S, y * S + B0 * (1 - S), z * S + OZ);
  const add = (o) => { rig.add(o); return o; };

  /* nam châm hình chữ C (phần cảm): lưng thép phía sau, cực N (đỏ) ở trên, cực S (xanh) ở dưới → B hướng xuống */
  const back = add(rbox(1.0, CY + 0.68 - B0, 0.2, 0.05, P.yoke)); back.position.set(CX, B0, CZ - 0.5);
  const ped = add(rbox(1.0, CY - 0.68 - B0, 0.62, 0.04, P.yoke)); ped.position.set(CX, B0, CZ - 0.05);
  const armS = add(rbox(1.0, 0.2, 0.86, 0.05, P.spole)); armS.position.set(CX, CY - 0.68, CZ - 0.13);
  const armN = add(rbox(1.0, 0.2, 0.86, 0.05, P.npole)); armN.position.set(CX, CY + 0.48, CZ - 0.13);
  const dN = add(decal('N', { h: 0.17 })); dN.position.set(CX, CY + 0.58, CZ + 0.302);
  const dS = add(decal('S', { h: 0.17 })); dS.position.set(CX, CY - 0.58, CZ + 0.302);
  // đường sức B (N → S, hướng xuống) ở hai đầu khung, không cắt đường quay của khung
  [-0.47, 0.47].forEach((dx) => [-0.22, 0.22].forEach((dz) => { const a = add(arrow(LINE, { r: 0.009, head: 0.055 })); a.aim(Vc(CX + dx, CY + 0.47, CZ + dz), Vc(0, -1, 0), 0.94); }));
  let lab = null;
  const label = () => {};   // người dùng bỏ dòng chữ dưới cực S (2026-11-30); số vòng, B, S ghi ở trang chữ và thanh trượt

  /* ổ đỡ trái/phải + trục nằm ngang (trục x) */
  const XB = [CX - 0.64, CX + 0.92];
  XB.forEach((x) => {
    const p = add(rbox(0.12, CY - B0 - 0.06, 0.2, 0.03, P.bakelite)); p.position.set(x, B0, CZ);
    const hub = add(disc(0.07, 0.12, P.brass, { seg: 24, y0: -0.06 })); hub.rotation.z = Math.PI / 2; hub.position.set(x, CY, CZ);
    const foot = add(rbox(0.22, 0.04, 0.36, 0.015, P.bakelite)); foot.position.set(x, B0, CZ);
  });
  const rot = new THREE.Group(); rot.position.set(CX, CY, CZ); add(rot);
  const axle = disc(0.026, 1.85, P.steel, { seg: 16, crease: 0, y0: -0.85 }); axle.rotation.z = -Math.PI / 2; rot.add(axle);
  // vành khuyên quay cùng trục (bên phải) + vòng cách điện
  const RX = [0.62, 0.76];
  RX.forEach((x) => {
    const r = disc(0.095, 0.06, P.brass, { seg: 32, y0: -0.03 }); r.rotation.z = -Math.PI / 2; r.position.x = x; rot.add(r);
    const ins = disc(0.07, 0.08, P.bakelite, { seg: 24, crease: 0, y0: -0.04 }); ins.rotation.z = -Math.PI / 2; ins.position.x = x + 0.07; rot.add(ins);
  });
  // tay đỡ khung (bakelit) ở hai đầu khung
  [-LX - 0.02, LX + 0.02].forEach((x) => { const b = rbox(0.04, 0.04, 2 * A + 0.08, 0.012, P.bakelite, { crease: 0 }); b.position.set(x, -0.02, 0); rot.add(b); });
  // khung dây (phần ứng): mặt khung nằm ngang khi θ = 0 (pháp tuyến hướng xuống, cùng chiều B); vòng vẽ = N/50
  const coilG = new THREE.Group(); rot.add(coilG);
  function buildCoil(N) {
    coilG.clear();
    const k = Math.max(1, Math.round(N / 50));
    for (let i = 0; i < k; i++) {
      const dy = (i - (k - 1) / 2) * 0.03, a = LX, b = A;
      const p = new THREE.CurvePath(), pts = [Vc(-a, dy, -b), Vc(a, dy, -b), Vc(a, dy, b), Vc(-a, dy, b), Vc(-a, dy, -b)];
      for (let j = 0; j < 4; j++) p.add(new THREE.LineCurve3(pts[j], pts[j + 1]));
      coilG.add(solid(new THREE.TubeGeometry(p, 64, 0.016, 8, true), P.copper, { crease: 0 }));
    }
    // hai đầu dây khung chạy dọc trục tới hai vành khuyên
    [[RX[0], -1], [RX[1], 1]].forEach(([x, s]) => coilG.add(routeWire([Vc(LX, 0, s * 0.05), Vc(LX + 0.06, 0, s * 0.035), Vc(x - 0.03, 0, s * 0.035), Vc(x, 0, s * 0.07)], P.copper, { r: 0.008, rad: 0.03 })));
    label(N);
  }
  const nArr = arrow(NORM, { r: 0.016, head: 0.08 }); nArr.aim(Vc(0, 0, 0), Vc(0, -1, 0), 0.34); rot.add(nArr);

  /* chổi quét (dưới hai vành khuyên) + cầu đấu A₁ B₁ B₂ A₂ phía trước */
  const XR = CX + 0.69;
  const pil = add(rbox(0.26, CY - 0.22 - B0, 0.16, 0.03, P.bakelite)); pil.position.set(XR, B0, CZ);
  RX.forEach((x) => {
    const arm = add(rbox(0.05, 0.05, 0.1, 0.012, P.brass, { crease: 0 })); arm.position.set(CX + x, CY - 0.2, CZ);
    const carbon = add(rbox(0.045, 0.075, 0.05, 0.01, 0x3a3a3c)); carbon.position.set(CX + x, CY - 0.17, CZ);
  });
  const TB = { x: XR, z: CZ + 0.58 };
  const tb = add(rbox(0.86, 0.05, 0.28, 0.02, P.bakelite)); tb.position.set(TB.x, B0, TB.z);
  const PX = [-0.29, -0.1, 0.1, 0.29], names = ['A₁', 'B₁', 'B₂', 'A₂'];
  const posts = PX.map((dx, i) => { const p = post(i === 0 || i === 3 ? P.wireRed : P.wireBlack, 0.8); p.position.set(TB.x + dx, B0 + 0.05, TB.z + 0.05); add(p); const t = add(decal(names[i], { h: 0.04, color: '#e0d9cc', weight: 700 })); t.rotation.x = -Math.PI / 2; t.position.set(TB.x + dx, B0 + 0.052, TB.z + 0.12); return p; });
  const yS = B0 + 0.056;
  add(routeWire([Vc(TB.x + PX[0], yS, TB.z + 0.05), Vc(TB.x + PX[0], yS, TB.z - 0.08), Vc(TB.x + PX[3], yS, TB.z - 0.08), Vc(TB.x + PX[3], yS, TB.z + 0.05)], P.brass, { r: 0.011, rad: 0.03 }));
  add(routeWire([Vc(TB.x + PX[1], yS, TB.z + 0.05), Vc(TB.x + PX[2], yS, TB.z + 0.05)], P.brass, { r: 0.011, rad: 0.03 }));
  // dây từ chổi quét xuống mặt trước trụ đỡ rồi tới thanh đồng: chổi trái → thanh A (phía sau), chổi phải → thanh B (phía trước, nâng qua thanh A)
  const zP = CZ + 0.09;
  add(routeWire([Vc(CX + RX[0], CY - 0.2, CZ + 0.05), Vc(CX + RX[0], CY - 0.2, zP), Vc(CX + RX[0], yS + 0.02, zP), Vc(CX + RX[0], yS + 0.01, TB.z - 0.08)], P.copper, { r: 0.008, rad: 0.04 }));
  add(routeWire([Vc(CX + RX[1], CY - 0.2, CZ + 0.05), Vc(CX + RX[1], CY - 0.2, zP + 0.02), Vc(CX + RX[1], yS + 0.14, zP + 0.02), Vc(CX + RX[1], yS + 0.14, TB.z + 0.05), Vc(CX + RX[1], yS + 0.01, TB.z + 0.05)], P.copper, { r: 0.008, rad: 0.04 }));

  /* động cơ kéo bên trái + bộ điều tốc phía sau */
  const mx = CX - 1.12;
  const mped = add(rbox(0.46, CY - 0.18 - B0, 0.42, 0.04, P.yoke)); mped.position.set(mx, B0, CZ);
  const motor = add(disc(0.18, 0.42, 0x4f7cac, { seg: 32, y0: -0.21 })); motor.rotation.z = Math.PI / 2; motor.position.set(mx, CY, CZ);
  for (let i = 0; i < 6; i++) { const f = add(disc(0.19, 0.012, 0x3f6690, { seg: 32, crease: 0, edge: false, y0: -0.006 })); f.rotation.z = Math.PI / 2; f.position.set(mx - 0.15 + i * 0.06, CY, CZ); }
  const coup = disc(0.06, 0.08, P.brass, { seg: 20, y0: -0.04 }); coup.rotation.z = Math.PI / 2; coup.position.x = -0.82; rot.add(coup);
  const tach = add(rbox(0.7, 0.42, 0.4, 0.05, XC.cream)); tach.position.set(1.45, B0, -0.85);
  const tlcd = lcdPlate(0.5, 0.15); tlcd.position.set(1.45, B0 + 0.28, -0.85 + 0.204); add(tlcd);
  const tl = add(decal('BỘ ĐIỀU TỐC ĐỘNG CƠ', { h: 0.035, color: '#5a5e64', weight: 800 })); tl.position.set(1.45, B0 + 0.1, -0.85 + 0.204);
  add(routeWire([Vc(1.1, B0 + 0.15, -0.85), Vc(0.8, B0 + 0.15, -0.85), Vc(0.8, Y0, -0.85), Vc(mx, Y0, -0.85), Vc(mx, Y0, CZ - 0.22), Vc(mx, B0 + 0.1, CZ - 0.21)], 0x2a2a2e, { r: 0.016 }));

  /* vôn kế xoay chiều (trái, trước), bóng đèn (phải, trước) */
  const vm = acMeter({ sym: 'V', max: 250, major: 50, minor: 5 }); vm.obj.position.set(-1.5, B0, 0.55); add(vm.obj);
  const lamp = lampHolder(); lamp.obj.scale.setScalar(1.3); lamp.obj.position.set(1.4, B0, 0.62); add(lamp.obj);
  const [tA1, tB1, tB2, tA2] = posts.map(tipOf), tVM = tipOf(vm.minus), tVP = tipOf(vm.plus), tLA = tipOf(lamp.a), tLB = tipOf(lamp.b);
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];
  const IN = 1.08, OUT = 1.24;
  const wV1 = routeWire([...up(tA1).reverse(), Vc(tA1.x, Y0, IN), Vc(tVP.x, Y0, IN), ...front(tVP).reverse()], P.wireRed);
  const wV2 = routeWire([...up(tB1).reverse(), Vc(tB1.x, Y0, OUT), Vc(tVM.x, Y0, OUT), ...front(tVM).reverse()], P.wireBlack);
  const wL1 = routeWire([...up(tA2).reverse(), Vc(tA2.x, Y0, IN), Vc(tLA.x, Y0, IN), ...up(tLA)], P.wireRed);
  const wL2 = routeWire([...up(tB2).reverse(), Vc(tB2.x, Y0, OUT), Vc(tLB.x, Y0, OUT), ...up(tLB)], P.wireBlack);
  [wV1, wV2, wL1, wL2].forEach(add);
  const dL1 = currentDots(wL1.userData.curve, 8, CUR), dL2 = currentDots(wL2.userData.curve, 9, CUR);
  add(dL1.obj); add(dL2.obj);
  const rE = readout('e = 0 V', Vc(CX + 1.15, 1.75, CZ + 0.35), Vc(CX + 0.36, CY + 0.05, CZ + 0.3), { color: '#a0602a', minChars: 9, h: 0.12 }); add(rE.obj);

  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), OZ);
  ctx.add(rig);

  // đồ thị in trên giấy trước bàn: 0,1 s thời gian thật
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 0.1, tFmt: (v) => fix(v, 2), rows: [
    { name: 'Φ', unit: 'Wb', yMin: -0.9, yMax: 0.9, color: NORM },
    { name: 'e', unit: 'V', yMin: -300, yMax: 300, color: 0xa0602a },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let N = DE.N, n = DE.n, th = 0, tau = 0, spin = false, busy = false, eNow = 0, lastFig = -1;
  const fig = ctx.page.querySelector('#xc-b-fig');
  const redraw = () => { if (fig) drawFig(fig, th); };
  const E0 = () => genE0(cfgOf(N, n));
  function show() {
    rot.rotation.x = th;
    const c = cfgOf(N, n), w = 2 * Math.PI * n;
    eNow = spin ? N * c.B * c.S * w * Math.sin(th) : 0;
    rE.set(`e = ${fix(eNow, 0)} V`);
    vm.set(spin ? rms(E0()) : 0);
    lamp.set(spin ? Math.min(1, (eNow / 200) ** 2 * 1.3) : 0);
    dL1.set(Math.abs(eNow) > 3); dL2.set(Math.abs(eNow) > 3);
    tlcd.show(spin ? `n = ${n} vòng/s` : 'n = 0');
    const fd = Math.round((((th % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) * 30);
    if (fd !== lastFig) { lastFig = fd; redraw(); }
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (spin && !busy) {
      tau += dt / SLOW; th = 2 * Math.PI * n * tau;
      if (tau > 0.1) { tau = 0; chart.reset(); }
      const s = genAt(cfgOf(N, n), tau); chart.push(tau, [s.phi, s.e]); chart.cursor(tau);
    }
    vm.update(dt);
    const sp = (eNow / 160) * 0.8;
    dL1.update(dt, sp); dL2.update(dt, -sp);
    show(); chart.flush();
  });
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  const coilShot = (hold = 3800) => shot(ctx, W2(CX + 0.2, CY - 0.1, CZ + 0.3), { zoom: 0.55, hold });
  function info() {
    status(`E₀ = NBSω = ${fix(E0(), 0)} V · E = ${fix(rms(E0()), 1)} V · f = ${n} Hz`, `N = ${N} vòng, S = 100 cm², B = 0,2 T, n = ${n} vòng/s → ω = ${2 * n}π rad/s. Vôn kế chỉ hiệu dụng E = E₀/√2. Phát chậm ×${SLOW}.`);
  }
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  let spinBtn, motorAudio;
  const setSpin = (v) => {
    if (!ctx.alive) return;
    if (v !== spin) sfx.toggle(v, { vol: 0.45 });
    if (v) {
      if (!motorAudio?.on) motorAudio = loop(ctx, 'motor', { rpm: n * 60, vol: 0.4 });
      else motorAudio.rate(n * 60);
    } else motorAudio?.stop();
    spin = v;
    if (spinBtn) spinBtn.innerHTML = spin ? ic('stop', 'Dừng máy') : ic('play', 'Cho máy quay');
    if (spin) { tau = (th / (2 * Math.PI * n)) % 0.1; chart.reset(); }
  };
  const sN = rangeCtl({ label: 'N', min: 50, max: 400, step: 50, value: N, unit: 'vòng', onInput: (v) => { N = v; buildCoil(N); info(); } });
  const sn = rangeCtl({ label: 'n', min: 10, max: 60, step: 5, value: n, unit: 'vòng/s', onInput: (v) => { n = v; motorAudio?.rate(n * 60); tau = 0; chart.reset(); info(); } });
  const btns = ctx.controls([
    { label: ic('play', 'Cho máy quay'), primary: true, onClick: () => { if (busy) return; setSpin(!spin); if (spin) { coilShot(); info(); } else status('Máy đã dừng', 'Khung đứng yên → từ thông không đổi → e = 0, đèn tắt.'); } },
    { label: ic('target', 'Như đề: 200 vòng, 50 vòng/s'), onClick: () => go(async () => {
      N = DE.N; n = DE.n; sN.set(N); sn.set(n); buildCoil(N); setSpin(true); coilShot(5000);
      await ctx.sleep(400);
      info();
      ctx.info('Như đề (Dạng 2)', `ω = 2π·50 = 100π rad/s; E₀ = 200 · 0,2 · 0,01 · 100π = 40π ≈ <b>${fix(genE0(cfgOf(DE.N, DE.n)), 0)} V</b>; vôn kế chỉ E = E₀/√2 ≈ <b>${fix(rms(genE0(cfgOf(DE.N, DE.n))), 1)} V</b>.`);
    }) },
    { label: ic('rotate', 'Hai vị trí đặc biệt'), onClick: () => go(async () => {
      setSpin(false); spin = true; coilShot(9000);
      const go2 = async (to, ms) => { const from = th; await ctx.tween(ms, (k) => { th = from + (to - from) * k; }); th = to; };
      const base = Math.ceil(th / (2 * Math.PI)) * 2 * Math.PI;
      await go2(base, 900);
      if (!ctx.alive) return;
      sfx.pitchOf(0, { vol: 0.55 });
      const w = 2 * Math.PI * n, c = cfgOf(N, n);
      status('θ = 0: mặt khung ⊥ đường sức → Φ cực đại, e = 0', `Φ = NBS = ${fix(N * c.B * c.S, 2)} Wb nhưng lúc này Φ không đổi → e = 0. Đèn tắt.`);
      eNow = 0; await ctx.sleep(2600);
      if (!ctx.alive) return;
      await go2(base + Math.PI / 2, 1400);
      if (!ctx.alive) return;
      sfx.pitchOf(0.85, { vol: 0.55 });
      status('θ = 90°: mặt khung ∥ đường sức → Φ = 0, e cực đại', `Φ = 0 nhưng thay đổi nhanh nhất → |e| = E₀ = NBSω = ${fix(N * c.B * c.S * w, 0)} V. Đèn sáng nhất.`);
      await ctx.sleep(2800);
      spin = false;
    }) },
    sN, sn,
  ]);
  spinBtn = btns[0];
  ctx.runs.quaycham = () => go(async () => {
    N = DE.N; sN.set(N); buildCoil(N);
    n = 50; sn.set(50); setSpin(true); coilShot(9000);
    await ctx.sleep(3500); const e50 = genE0(cfgOf(N, 50));
    if (!ctx.alive) return;
    n = 25; motorAudio?.rate(n * 60); sn.set(25); tau = 0; chart.reset(); info();
    await ctx.sleep(4500);
    ctx.info('Kiểm tra', `n = 50 vòng/s: E₀ ≈ ${fix(e50, 0)} V, f = 50 Hz. n = 25 vòng/s: E₀ ≈ <b>${fix(genE0(cfgOf(N, 25)), 0)} V</b>, f = <b>25 Hz</b> — cả hai cùng giảm một nửa (đồ thị: sóng thưa hơn và thấp hơn).`);
  });
  buildCoil(N);
  wireShort(ctx.page);
  redraw(); show();
  status('Máy phát điện xoay chiều — khung dây quay', 'Bấm "Cho máy quay": khung quay giữa hai cực, đèn sáng chập chờn, đồ thị Φ–t và e–t vẽ dần. Bấm "Hai vị trí đặc biệt" để xem lúc e = 0 và lúc e cực đại.');
}

export const page52 = {
  title: 'Máy phát điện xoay chiều',
  caption: ['Hình 5.2. Máy phát điện xoay chiều khung quay', 'Cho máy quay, Như đề, xem hai vị trí đặc biệt; kéo N và n'],
  html,
  scene,
};
