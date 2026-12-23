// Chương 7 · trang 7.1: thí nghiệm tán xạ hạt α (Rutherford) và mô hình nguyên tử có hạt nhân (Dạng 1).
// Mô hình: buồng chân không (đế thép, thành mica trong, nắp trong) đặt trên bàn; trong buồng: nguồn α trong hộp chì, lá vàng trên giá ở tâm,
// màn huỳnh quang dạng vòng quanh lá vàng; kính hiển vi chạy trên ray tròn bên ngoài, ngắm vào màn để đếm chớp sáng; bơm chân không phía sau.
// Góc lệch của mỗi hạt α: phần lớn đi gần như thẳng; một phần nhỏ đi gần một hạt nhân → θ = 2·arctan(b₀/b) (b: khoảng cách ngắm,
// b₀ tỉ lệ nghịch năng lượng α). TỈ LỆ HẠT BỊ LỆCH / BẬT NGƯỢC ĐÃ PHÓNG ĐẠI để thấy được (người dùng duyệt 2026-11-30, ghi "minh hoạ").
// Giấy phía trước: trái = bảng đếm đi thẳng / lệch / bật ngược + biểu đồ nửa vòng số chớp theo góc; phải = hình phóng to lá vàng (hạt α
// bay giữa các nguyên tử, lệch mạnh khi đi sát hạt nhân — tính bằng lực đẩy Coulomb, hạt nhân vẽ to hơn thật rất nhiều).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl, figure, fig2d, INK2D, arrow2d } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot, canvas2d, routeWire } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML } from '../../engine/fig-dom.js';
import { HN, leadPig, ballSet, displayBox, hnSfx, trefoilDecal } from './hn-kit.js';

const B0 = 0.07;
const C = new THREE.Vector3(-0.45, B0, 0.2);      // tâm buồng (lá vàng)
const RS = 0.86;                                   // bán kính màn huỳnh quang
const RAIL = 1.22;                                 // bán kính ray kính hiển vi
const YB = 0.3;                                    // độ cao chùm tia so với mặt đế buồng
const BASE_H = 0.08;
const D2R = Math.PI / 180;

const html = `
<p class="lead">Đầu thế kỉ XX, người ta chưa biết bên trong nguyên tử có gì. Rutherford "soi" nguyên tử bằng cách bắn những viên đạn tí hon, các <b>hạt α</b>, vào một lá vàng thật mỏng rồi xem chúng bay đi đâu.</p>

<h3>1. Thí nghiệm</h3>
<ul>
  <li>Nguồn phóng xạ trong hộp chì phát ra một <b>chùm hạt α</b> hẹp (hạt α mang điện dương, khá nặng).</li>
  <li>Chùm hạt bắn vào một <b>lá vàng rất mỏng</b> đặt trong buồng chân không.</li>
  <li>Xung quanh có <b>màn huỳnh quang</b>: mỗi hạt α đập vào làm loé một chấm sáng; nhìn qua kính hiển vi để <b>đếm số chớp sáng</b> ở từng góc.</li>
</ul>
${figure('fig71', '16/9', 'Hình như trong đề: sơ đồ thí nghiệm tán xạ hạt α (nhìn từ trên xuống).')}

<h3>2. Kết quả và kết luận</h3>
<table class="vl-table">
<tr><th>Quan sát</th><th>Kết luận</th></tr>
<tr><td><b>Hầu hết</b> hạt α đi <b>thẳng</b> qua lá vàng</td><td>Nguyên tử phần lớn là <b>khoảng trống</b></td></tr>
<tr><td><b>Một số ít</b> bị lệch góc lớn; <b>rất ít</b> bị <b>bật ngược</b> lại</td><td>Có một vùng <b>rất nhỏ</b>, mang <b>điện tích dương</b>, chứa gần như <b>toàn bộ khối lượng</b> nguyên tử: <b>hạt nhân</b></td></tr>
</table>
<p>Hạt α chỉ bị đẩy mạnh khi bay <b>rất sát</b> hạt nhân. Vì hạt nhân quá nhỏ nên rất hiếm hạt đi sát như vậy, hầu hết hạt α bay qua khoảng trống mà không bị cản.</p>

${keybox('Mô hình hành tinh nguyên tử (Rutherford)', `
<p>Hạt nhân nhỏ, mang điện dương, ở tâm; các electron chuyển động xung quanh.</p>
<div class="fx"><b>nguyên tử ~ 10⁻¹⁰ m</b><b>hạt nhân ~ 10⁻¹⁵ – 10⁻¹⁴ m</b></div>
<p>Nguyên tử lớn hơn hạt nhân khoảng <b>10 000 – 100 000 lần</b>. Nếu hạt nhân to bằng một hạt đậu (5 mm) thì nguyên tử rộng cỡ 50 m – 500 m, cỡ một sân vận động.</p>`)}

<p><b>Bẫy hay gặp:</b> việc <b>phần lớn</b> hạt α đi thẳng <b>không</b> cho biết hạt nhân mang điện dương; nó chỉ cho biết nguyên tử chủ yếu là khoảng trống. Chính các hạt <b>bị lệch / bật ngược</b> mới cho thấy hạt nhân mang điện dương và tập trung khối lượng.</p>

${predict({
  q: 'Trong thí nghiệm Rutherford, kết quả "phần lớn hạt α đi thẳng qua lá vàng" chứng tỏ điều gì?',
  options: ['Hạt nhân mang điện tích dương', 'Nguyên tử phần lớn là khoảng trống', 'Electron có khối lượng rất lớn', 'Hạt α không mang điện'],
  answer: 'b', run: 'thang',
  explain: 'Hạt α đi thẳng vì không gặp gì cản trên đường bay: nguyên tử chủ yếu là khoảng trống. Điện tích dương của hạt nhân được suy ra từ các hạt bị đẩy lệch.',
})}

${tf({
  stem: 'Trong thí nghiệm bắn chùm hạt α vào lá vàng mỏng:',
  items: [
    { s: 'Việc phần lớn hạt α đi thẳng qua lá vàng chứng tỏ hạt nhân mang điện tích dương.', a: false, why: 'Kết quả đó chứng tỏ nguyên tử chủ yếu là khoảng trống; các hạt bị lệch/bật ngược mới cho thấy hạt nhân mang điện dương.' },
    { s: 'Một số rất ít hạt α bị bật ngược lại chứng tỏ có một vùng rất nhỏ tập trung gần như toàn bộ khối lượng nguyên tử.', a: true, why: 'Chỉ một vật nặng, nhỏ, mang điện dương mới đẩy được hạt α bật ngược.' },
    { s: 'Kích thước hạt nhân nhỏ hơn kích thước nguyên tử khoảng 10 000 đến 100 000 lần.', a: true, why: 'Nguyên tử cỡ 10⁻¹⁰ m, hạt nhân cỡ 10⁻¹⁵ – 10⁻¹⁴ m.' },
    { s: 'Hạt α bị lệch hướng là do va chạm với các electron của nguyên tử vàng.', a: false, why: 'Electron rất nhẹ, không làm hạt α (nặng hơn hàng nghìn lần) lệch đáng kể; hạt α bị lực đẩy của hạt nhân làm lệch.' },
  ],
})}

${teacher(`<p>Tỉ lệ hạt bị lệch và bật ngược trên mô hình đã được <b>phóng đại</b> để học sinh nhìn thấy trong vài phút (trong thí nghiệm thật, hạt bật ngược hiếm hơn nhiều).
Góc lệch của hạt đi gần hạt nhân theo θ = 2·arctan(b₀/b): b là khoảng cách ngắm, b₀ nhỏ khi hạt α có năng lượng lớn. Biểu đồ nửa vòng dùng thang lôgarit cho số chớp sáng.
Gợi ý: cho học sinh xoay kính hiển vi tới 150° rồi chờ: lâu lắm mới đếm được một chớp.</p>`)}
`;

function drawFig(cv) {
  const W = 560, H = 315, g = fig2d(cv, W, H);
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H);
  const cx = 300, cy = 160, R = 120;
  // màn huỳnh quang
  g.strokeStyle = '#7fae6a'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R, (200 * Math.PI) / 180, (160 * Math.PI) / 180 + 2 * Math.PI); g.stroke();
  // nguồn trong hộp chì
  g.fillStyle = '#6c727a'; g.fillRect(cx - 105, cy - 22, 60, 44); g.fillStyle = '#fbf6ea'; g.fillRect(cx - 60, cy - 5, 15, 10);
  g.fillStyle = '#f2b33a'; g.beginPath(); g.arc(cx - 85, cy, 5, 0, 7); g.fill();
  // lá vàng
  g.fillStyle = '#d4a62a'; g.fillRect(cx - 2, cy - 32, 4, 64);
  // quỹ đạo
  g.strokeStyle = '#c8553d'; g.lineWidth = 2;
  [[0, 0], [-6, 0], [6, 0], [-3, -0.25], [4, 0.45], [1, 2.7]].forEach(([dy, th]) => {
    g.beginPath(); g.moveTo(cx - 45, cy + dy); g.lineTo(cx, cy + dy);
    g.lineTo(cx + Math.cos(th) * (R - 6), cy + dy - Math.sin(th) * (R - 6)); g.stroke();
  });
  // kính hiển vi
  const a = -0.7; const mx = cx + Math.cos(a) * (R + 30), my = cy + Math.sin(a) * (R + 30);
  g.save(); g.translate(mx, my); g.rotate(a); g.fillStyle = '#4a5560'; g.fillRect(-16, -9, 54, 18); g.fillRect(36, -12, 12, 24); g.restore();
  g.fillStyle = INK2D; g.font = '600 13px "Be Vietnam Pro"'; g.textAlign = 'left';
  g.fillText('nguồn α (hộp chì)', 18, cy + 46); arrow2d(g, 110, cy + 38, cx - 90, cy + 22, INK2D, 1.4);
  g.fillText('lá vàng', cx + 12, cy + 58); arrow2d(g, cx + 14, cy + 48, cx + 3, cy + 30, INK2D, 1.4);
  g.fillText('màn huỳnh quang', cx + R - 10, cy + 108);
  g.fillText('kính hiển vi', mx + 20, my - 22);
  g.fillText('bật ngược', cx - 128, cy - 52); g.fillText('đi thẳng', cx + R + 14, cy + 4);
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const ch = new THREE.Group(); ch.position.copy(C); ch.scale.setScalar(1.15); ctx.add(ch);           // mọi thứ của buồng trong toạ độ tâm buồng
  const yb = BASE_H + YB;

  /* ---------- buồng chân không ---------- */
  ch.add(disc(1.12, BASE_H, P.steel, { seg: 64, bevel: 0.02 }));
  const flange = disc(1.09, 0.035, 0x8d949b, { seg: 64, rTop: 1.07 }); flange.position.y = BASE_H; ch.add(flange);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, b = disc(0.022, 0.02, 0x5e6268, { seg: 8, crease: 0 }); b.position.set(Math.cos(a) * 1.08, BASE_H + 0.035, Math.sin(a) * 1.08); ch.add(b); }
  const wall = solid(new THREE.CylinderGeometry(1.04, 1.04, 0.62, 72, 1, true).translate(0, 0.31, 0), P.acrylic, { opacity: 0.16, crease: 0, side: THREE.DoubleSide });
  wall.position.y = BASE_H + 0.035; ch.add(wall);
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(1.045, 0.025, 10, 72), new THREE.MeshBasicMaterial({ color: 0x8d949b })); topRim.rotation.x = Math.PI / 2; topRim.position.y = BASE_H + 0.66; topRim.raycast = () => {}; ch.add(topRim);
  const lid = solid(new THREE.CircleGeometry(1.04, 72).rotateX(-Math.PI / 2), P.acrylic, { opacity: 0.08, crease: 0, side: THREE.DoubleSide }); lid.position.y = BASE_H + 0.66; ch.add(lid);
  const lidKnob = disc(0.07, 0.06, P.bakelite, { seg: 20 }); lidKnob.position.y = BASE_H + 0.66; ch.add(lidKnob);
  // màn huỳnh quang vòng (chừa khe phía nguồn), mặt trong phủ lớp phát quang xanh nhạt, mép trên viền thép
  const scrGeo = new THREE.CylinderGeometry(RS, RS, 0.2, 96, 1, true, 1.5 * Math.PI + 0.24, 2 * Math.PI - 0.48).translate(0, 0.1, 0);
  const scr = solid(scrGeo, 0x9fc98a, { opacity: 0.5, crease: 0, side: THREE.DoubleSide }); scr.position.y = BASE_H + YB - 0.1; ch.add(scr);
  const scrRim = new THREE.Mesh(new THREE.TorusGeometry(RS, 0.008, 6, 96, 2 * Math.PI - 0.48), new THREE.MeshBasicMaterial({ color: 0x5f7f52 }));
  scrRim.rotation.set(Math.PI / 2, 0, Math.PI + 0.24); scrRim.position.y = BASE_H + YB + 0.1; scrRim.raycast = () => {}; ch.add(scrRim);
  [0.6, 2.2, 3.4, 4.6].forEach((a) => { const s = disc(0.012, YB + 0.1, 0x8d949b, { seg: 8, crease: 0 }); s.position.set(Math.cos(a) * RS, BASE_H, Math.sin(a) * RS); ch.add(s); });
  // nguồn α trong hộp chì + ống chuẩn trực
  const pig = leadPig({ w: 0.36, h: 0.3, d: 0.3, slot: 0.05, label: 'α' });
  const mouthY = pig.userData.mouth.y;
  pig.position.set(-0.68, BASE_H + YB - mouthY, 0); ch.add(pig);
  const coll = disc(0.035, 0.18, HN.lead, { seg: 16, y0: -0.09 }); coll.rotation.z = -Math.PI / 2; coll.position.set(-0.41, yb, 0); ch.add(coll);
  // lá vàng trên khung vòng + trụ
  const foilPost = disc(0.02, YB - 0.12, P.steel, { seg: 10 }); foilPost.position.set(0, BASE_H, 0); ch.add(foilPost);
  const foilRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 10, 40), new THREE.MeshBasicMaterial({ color: 0x8d949b })); foilRing.rotation.y = Math.PI / 2; foilRing.position.set(0, yb, 0); foilRing.raycast = () => {}; ch.add(foilRing);
  const foil = solid(new THREE.CircleGeometry(0.11, 40).rotateY(Math.PI / 2), 0xd9ab2c, { crease: 0, side: THREE.DoubleSide, edge: false }); foil.position.set(0, yb, 0); ch.add(foil);
  const foilT = flatText('lá vàng', { h: 0.05, color: '#e9e4da', weight: 700 }); foilT.position.set(0.0, BASE_H + 0.002, 0.2); ch.add(foilT);
  // nhãn trên đế
  const baseT = decal('BUỒNG CHÂN KHÔNG', { h: 0.045, color: '#3a3f46' }); baseT.position.set(0, BASE_H / 2, 1.122); ch.add(baseT);

  /* ---------- ray tròn + kính hiển vi ---------- */
  const rail = new THREE.Mesh(new THREE.TorusGeometry(RAIL, 0.02, 10, 96), new THREE.MeshBasicMaterial({ color: 0xb08a3a })); rail.rotation.x = Math.PI / 2; rail.position.y = 0.025; rail.raycast = () => {}; ch.add(rail);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, f = rbox(0.06, 0.025, 0.06, 0.01, 0x5e6268, { crease: 0 }); f.position.set(Math.cos(a) * RAIL, 0, Math.sin(a) * RAIL); ch.add(f); }
  // thước góc in trên đế quanh ray (0° → 180° phía sau)
  for (let d = 0; d <= 180; d += 10) {
    const a = -d * D2R, tk = rbox(0.012, 0.006, d % 30 ? 0.05 : 0.09, 0.003, 0x2a2d33, { crease: 0, edge: false, shadow: false });
    tk.position.set(Math.cos(a) * (RAIL + 0.08), 0.0, Math.sin(a) * (RAIL + 0.08)); tk.rotation.y = -a + Math.PI / 2; ch.add(tk);
    if (d % 30 === 0) { const lt = flatText(`${d}°`, { h: 0.06, color: '#e9e4da', weight: 700 }); lt.position.set(Math.cos(a) * (RAIL + 0.2), 0.004, Math.sin(a) * (RAIL + 0.2)); ch.add(lt); }
  }
  const mic = new THREE.Group(); ch.add(mic);
  const car = rbox(0.16, 0.06, 0.12, 0.02, 0x4a5560); car.position.set(RAIL, 0.02, 0); mic.add(car);
  const pillar = disc(0.022, yb - 0.05, P.steel, { seg: 10 }); pillar.position.set(RAIL + 0.02, 0.06, 0); mic.add(pillar);
  const tubeM = disc(0.045, 0.34, 0x3e4a56, { seg: 20, y0: -0.17 }); tubeM.rotation.z = Math.PI / 2; tubeM.position.set(RAIL + 0.02, yb, 0); mic.add(tubeM);
  const obj = disc(0.03, 0.08, P.steel, { seg: 16, y0: -0.04 }); obj.rotation.z = Math.PI / 2; obj.position.set(RAIL - 0.17, yb, 0); mic.add(obj);
  const eye = disc(0.055, 0.1, P.bakelite, { seg: 20, y0: -0.05 }); eye.rotation.z = Math.PI / 2; eye.position.set(RAIL + 0.23, yb, 0); mic.add(eye);
  const focusK = disc(0.04, 0.03, P.brass, { seg: 16, y0: -0.015 }); focusK.position.set(RAIL + 0.02, yb - 0.08, 0.05); focusK.rotation.x = Math.PI / 2; mic.add(focusK);
  const aimLine = new THREE.Mesh(new THREE.BoxGeometry(RAIL - RS - 0.2, 0.004, 0.004), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0.6 }));
  aimLine.position.set((RAIL - 0.21 + RS) / 2, yb, 0); aimLine.raycast = () => {}; mic.add(aimLine);
  const spot = glow('#c8ff9a', 0.2); spot.position.set(RS + 0.01, yb, 0); spot.set(0.35); mic.add(spot);

  /* ---------- bơm chân không + ống nối ---------- */
  const pump = new THREE.Group(); pump.position.set(-2.15, B0, -0.78); ctx.add(pump);
  pump.add(rbox(0.82, 0.36, 0.5, 0.05, 0x4f7cac));
  const motor = disc(0.15, 0.4, 0xc8cdd2, { seg: 24, y0: -0.2 }); motor.rotation.z = Math.PI / 2; motor.position.set(-0.12, 0.5, 0); pump.add(motor);
  for (let i = 0; i < 6; i++) { const fin = disc(0.165, 0.012, 0x9aa1a8, { seg: 24, y0: -0.006, crease: 0 }); fin.rotation.z = Math.PI / 2; fin.position.set(-0.26 + i * 0.05, 0.5, 0); pump.add(fin); }
  const gaugeP = disc(0.1, 0.04, P.steel, { seg: 24 }); gaugeP.rotation.x = Math.PI / 2; gaugeP.position.set(0.24, 0.25, 0.25); pump.add(gaugeP);
  const [gc, gg] = canvas2d(128, 128); gg.fillStyle = '#f6f2e6'; gg.beginPath(); gg.arc(64, 64, 62, 0, 7); gg.fill(); gg.strokeStyle = '#2b2b2e'; gg.lineWidth = 4; gg.beginPath(); gg.arc(64, 70, 46, Math.PI * 1.15, Math.PI * 1.85); gg.stroke(); gg.lineWidth = 5; gg.beginPath(); gg.moveTo(64, 70); gg.lineTo(30, 46); gg.stroke();
  const gface = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(gc) })); gface.position.set(0.24, 0.25, 0.272); gface.raycast = () => {}; pump.add(gface);
  const pt = decal('BƠM CHÂN KHÔNG', { h: 0.04, color: '#eef1f3' }); pt.position.set(-0.08, 0.15, 0.251); pump.add(pt);
  const hoseP = [Vc(-2.4, B0 + 0.12, -0.52), Vc(-2.4, B0 + 0.09, 0.52), Vc(-1.78, B0 + 0.09, 0.52)];
  ctx.add(routeWire(hoseP, 0x3a3a3e, { r: 0.032, rad: 0.12 }), { pop: false });
  const port = disc(0.05, 0.1, P.steel, { seg: 14, y0: -0.05 }); port.rotation.z = Math.PI / 2; port.position.set(-1.76, B0 + 0.09, 0.52); ctx.add(port);

  /* ---------- bộ đếm (hộp màn hình) ---------- */
  const box = displayBox({ title: 'BỘ ĐẾM CHỚP SÁNG', w: 1.1, rows: 2 }); box.obj.position.set(1.72, B0, 0.82); ctx.add(box.obj);
  const [lA, lB] = box.lcds;
  const sg = trefoilDecal(0.06); sg.position.set(-0.45, 0.18, box.D / 2 + 0.025); box.obj.add(sg);

  /* ---------- giấy: bảng đếm + biểu đồ nửa vòng · hình phóng to ---------- */
  const stat = paperCard(1.3, 0.85, { px: 900, fig: { title: 'Số hạt α đếm được', paint: (b) => { b.innerHTML = statHTML(); } } });
  stat.obj.position.set(-0.6, 0.003, 2.42); ctx.add(stat.obj, { pop: false });
  const zoom = paperCard(1.3, 0.85, { px: 900, fig: { mirror: true } }); zoom.obj.position.set(0.85, 0.003, 2.42); ctx.add(zoom.obj, { pop: false });

  /* ---------- hạt α trong buồng ---------- */
  const NA_ = 70, TR = 4;
  const balls = ballSet(NA_ * TR, HN.alpha, { shadow: false }); ch.add(balls.obj);
  const parts = [];                      // { p, d, phase, th, hist }
  const flashes = Array.from({ length: 24 }, () => { const s = glow('#d8ff9a', 0.22); s.userData.t = 0; ch.add(s); return s; });
  let fi = 0;
  const bins = new Array(18).fill(0);
  const cnt = { tot: 0, str: 0, dev: 0, back: 0, mic: 0 };
  const st = { run: true, E: 1, thick: 1, micA: 30, rate: 9, acc: 0, fast: false };
  let detectorAudio = false;
  const src = Vc(-0.32, yb, 0);

  function sampleTheta() {
    const pHit = 0.1 * st.thick;
    if (Math.random() < pHit) {
      const b0 = 1 / st.E, b = 3 * Math.sqrt(Math.random()) + 1e-4;
      return 2 * Math.atan(b0 / b);
    }
    const s = 1.6 * D2R * Math.sqrt(st.thick) / st.E;
    return Math.abs(s * Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(Math.random() * 6.283));
  }
  function spawn() {
    if (parts.length >= NA_) return;
    const jz = (Math.random() - 0.5) * 0.03, jy = (Math.random() - 0.5) * 0.03;
    parts.push({ p: src.clone().add(Vc(0, jy, jz)), d: Vc(1, 0, 0), ph: 0, th: 0, side: Math.random() < 0.5 ? -1 : 1, hist: [] });
  }
  function hitScreen(o) {
    const th = o.th, side = o.side;
    cnt.tot++;
    if (th < 10 * D2R) cnt.str++; else if (th < 90 * D2R) cnt.dev++; else cnt.back++;
    bins[Math.min(17, Math.floor(th / (10 * D2R)))]++;
    const f = flashes[fi++ % flashes.length]; f.position.copy(o.p); f.userData.t = 1; f.set(1);
    // kính hiển vi ngắm ở phía sau (z âm): đếm hạt đập vào màn trong ±8° quanh góc kính
    if (side < 0 && Math.abs(th / D2R - st.micA) <= 8) { cnt.mic++; if (detectorAudio && !st.fast) hnSfx.geiger(); spot.set(1); setTimeout(() => spot.set(0.35), 160); }
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (st.run) { st.acc += dt * st.rate; while (st.acc >= 1) { st.acc -= 1; spawn(); } }
    const v = st.fast ? 3.2 : 1.7;
    for (let i = parts.length - 1; i >= 0; i--) {
      const o = parts[i];
      o.hist.unshift(o.p.clone()); if (o.hist.length > TR * 2) o.hist.pop();
      o.p.addScaledVector(o.d, v * dt);
      if (o.ph === 0 && o.p.x >= 0) {
        o.ph = 1; o.th = sampleTheta();
        o.d.set(Math.cos(o.th), 0, o.side * Math.sin(o.th));
        o.p.set(0, o.p.y, o.p.z);
      } else if (o.ph === 1 && Math.hypot(o.p.x, o.p.z) >= RS - 0.01) {
        hitScreen(o); parts.splice(i, 1);
      }
    }
    for (let i = 0; i < NA_; i++) {
      const o = parts[i];
      for (let k = 0; k < TR; k++) {
        const idx = i * TR + k;
        if (!o) { balls.put(idx, 0, 0, 0, 0); continue; }
        const q = k === 0 ? o.p : o.hist[k * 2 - 1];
        if (!q) { balls.put(idx, 0, 0, 0, 0); continue; }
        balls.put(idx, q.x, q.y, q.z, 0.024 * (1 - k * 0.22));
      }
    }
    balls.flush();
    flashes.forEach((f) => { if (f.userData.t > 0) { f.userData.t -= dt * 1.6; f.set(Math.max(0, f.userData.t)); } });
    paintStat(); paintZoom(dt);
    lA.show(`θ=${st.micA}°: ${cnt.mic} chớp`); lB.show(`tổng ${cnt.tot} hạt α`);
  });

  /* ---------- bản HTML (điện thoại): bảng đếm + biểu đồ nửa vòng SVG ---------- */
  function statHTML() {
    const pc = (v) => (cnt.tot ? `${fix((100 * v) / cnt.tot, 1)} %` : '—');
    const rows = [['Đi thẳng (< 10°)', cnt.str, '#2f6a3c'], ['Lệch (10° – 90°)', cnt.dev, '#b27a1e'], ['Bật ngược (> 90°)', cnt.back, '#b2413a']];
    const W = 300, Hh = 170, cx = 150, cy = 150, R = 128, mx = Math.max(1, ...bins), lg = (v) => Math.log10(1 + v) / Math.log10(1 + mx);
    const pt = (a, r) => `${(cx + Math.cos(a) * r).toFixed(1)} ${(cy + Math.sin(a) * r).toFixed(1)}`;
    const wedges = bins.map((v, i) => {
      const a0 = Math.PI + (Math.PI * (17 - i)) / 18 + 0.01, a1 = a0 + Math.PI / 18 - 0.02, r = Math.max(2, R * lg(v));
      return `<path d="M${cx} ${cy}L${pt(a0, r)}A${r} ${r} 0 0 1 ${pt(a1, r)}Z" fill="${i === 0 ? '#2f6a3c' : i < 9 ? '#d29a3a' : '#c8553d'}"/>`;
    }).join('');
    const rings = [0.33, 0.66, 1].map((k) => `<path d="M${pt(Math.PI, R * k)}A${R * k} ${R * k} 0 0 1 ${pt(0, R * k)}" fill="none" stroke="#e0d8c6"/>`).join('');
    const am = Math.PI + (Math.PI * (180 - st.micA)) / 180;
    return kvHTML(rows.map(([n, v, c]) => [n, `${v} · ${pc(v)}`, c]))
      + `<svg viewBox="0 0 ${W} ${Hh + 22}" style="margin-top:8px">${rings}${wedges}
        <line x1="${cx}" y1="${cy}" x2="${pt(am, R + 8).split(' ')[0]}" y2="${pt(am, R + 8).split(' ')[1]}" stroke="#2f6fb0" stroke-width="2" stroke-dasharray="5 4"/>
        <text x="${cx + R + 4}" y="${cy + 14}" class="tk" text-anchor="middle">0°</text><text x="${cx}" y="${cy - R - 6}" class="tk" text-anchor="middle">90°</text>
        <text x="${cx - R - 4}" y="${cy + 14}" class="tk" text-anchor="middle">180°</text>
        <text x="${cx}" y="${Hh + 18}" class="ax" text-anchor="middle">số chớp theo góc lệch (thang log) · nét xanh = kính hiển vi</text></svg>
      <div class="fig-note">Tỉ lệ lệch / bật ngược đã phóng đại (minh hoạ).</div>`;
  }
  /* ---------- vẽ bảng đếm + biểu đồ nửa vòng ---------- */
  function paintStat() {
    const key = `${cnt.tot}|${st.micA}`;
    stat.draw((g, W, H) => {
      g.fillStyle = '#2a2d33'; g.font = '800 34px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Số hạt α đếm được', 30, 40);
      const rows = [['Đi thẳng (< 10°)', cnt.str, '#2f6a3c'], ['Lệch (10° – 90°)', cnt.dev, '#b27a1e'], ['Bật ngược (> 90°)', cnt.back, '#b2413a']];
      rows.forEach(([n, v, c], i) => {
        const y = 100 + i * 62;
        g.fillStyle = c; g.beginPath(); g.arc(42, y, 11, 0, 7); g.fill();
        g.fillStyle = '#2a2d33'; g.font = '700 28px "Be Vietnam Pro"'; g.fillText(n, 64, y);
        g.font = '700 30px "JetBrains Mono"'; g.textAlign = 'right';
        g.fillText(String(v), 400, y);
        g.fillStyle = '#6b6f75'; g.font = '600 26px "JetBrains Mono"'; g.fillText(cnt.tot ? `${fix((100 * v) / cnt.tot, 1)} %` : '—', 400, y + 28);
        g.textAlign = 'left';
      });
      g.fillStyle = '#6b6f75'; g.font = 'italic 600 22px "Be Vietnam Pro"'; g.fillText('tỉ lệ lệch / bật ngược đã phóng đại (minh hoạ)', 30, H - 26);
      // biểu đồ nửa vòng: mỗi nan 10°, độ dài theo log(1 + số chớp)
      const cx = 660, cy = H - 70, R = 210, mx = Math.max(1, ...bins), lg = (v) => Math.log10(1 + v) / Math.log10(1 + mx);
      g.strokeStyle = '#cfc6b3'; g.lineWidth = 2; [0.33, 0.66, 1].forEach((k) => { g.beginPath(); g.arc(cx, cy, R * k, Math.PI, 2 * Math.PI); g.stroke(); });
      bins.forEach((v, i) => {
        const a0 = Math.PI + (Math.PI * (17 - i)) / 18, a1 = a0 + Math.PI / 18;
        const r = R * lg(v);
        g.fillStyle = i === 0 ? '#2f6a3c' : i < 9 ? '#d29a3a' : '#c8553d';
        g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, Math.max(2, r), a0 + 0.01, a1 - 0.01); g.closePath(); g.fill();
      });
      // vạch góc kính hiển vi
      const am = Math.PI + (Math.PI * (180 - st.micA)) / 180;
      g.strokeStyle = '#2f6fb0'; g.lineWidth = 4; g.setLineDash([10, 8]); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(am) * (R + 14), cy + Math.sin(am) * (R + 14)); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#2a2d33'; g.font = '700 24px "JetBrains Mono"'; g.textAlign = 'center';
      g.fillText('0°', cx + R + 22, cy + 4); g.fillText('90°', cx, cy - R - 20); g.fillText('180°', cx - R - 30, cy + 4);
      g.font = '700 24px "Be Vietnam Pro"'; g.fillText('số chớp theo góc lệch (thang log)', cx, cy + 42);
    }, key);
  }

  /* ---------- hình phóng to: lưới nguyên tử vàng, hạt α bị hạt nhân đẩy ---------- */
  const ZW = 900, ZH = Math.round((900 * 0.85) / 1.3);
  const nuclei = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) nuclei.push({ x: 300 + c * 160 + (r % 2) * 80, y: 140 + r * 150 });
  const alphas = [];
  let zAcc = 0, zLast = 0, zClock = 0;
  function newAlpha() {
    // phần lớn đi ngẫu nhiên; thỉnh thoảng nhắm sát một hạt nhân để thấy bị đẩy mạnh / bật ngược
    let y = 70 + Math.random() * (ZH - 150);
    if (Math.random() < 0.25) { const n = nuclei[Math.floor(Math.random() * nuclei.length)]; y = n.y + (Math.random() - 0.5) * 14; }
    alphas.push({ x: 40, y, vx: 260 * Math.sqrt(st.E), vy: 0, tr: [] });
  }
  function paintZoom(dt) {
    zClock += dt; zAcc += dt;
    if (zAcc > 0.45) { zAcc = 0; if (alphas.length < 7) newAlpha(); }
    const K = 2.2e6 / st.E;                // cường độ lực đẩy (px³/s²)
    alphas.forEach((a) => {
      for (let s = 0; s < 4; s++) {
        const h = dt / 4; let ax = 0, ay = 0;
        nuclei.forEach((n) => { const dx = a.x - n.x, dy = a.y - n.y, r2 = dx * dx + dy * dy + 9; if (r2 < 160 * 160) { const r = Math.sqrt(r2); ax += (K * dx) / (r2 * r); ay += (K * dy) / (r2 * r); } });
        a.vx += ax * h; a.vy += ay * h; a.x += a.vx * h; a.y += a.vy * h;
      }
      a.tr.push([a.x, a.y]); if (a.tr.length > 90) a.tr.shift();
    });
    for (let i = alphas.length - 1; i >= 0; i--) { const a = alphas[i]; if (a.x < -20 || a.x > ZW + 20 || a.y < -20 || a.y > ZH + 20) alphas.splice(i, 1); }
    if (zClock - zLast < 0.06) return; zLast = zClock;
    zoom.draw((g, W, H) => {
      g.fillStyle = '#2a2d33'; g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Phóng to lá vàng', 24, 34);
      g.fillStyle = '#6b6f75'; g.font = 'italic 600 21px "Be Vietnam Pro"'; g.fillText('hạt nhân vẽ to hơn thật hàng nghìn lần', 24, 66);
      nuclei.forEach((n) => {
        g.fillStyle = 'rgba(217,171,44,0.16)'; g.beginPath(); g.arc(n.x, n.y, 70, 0, 7); g.fill();
        g.strokeStyle = 'rgba(160,120,40,0.45)'; g.setLineDash([6, 6]); g.lineWidth = 2; g.beginPath(); g.arc(n.x, n.y, 70, 0, 7); g.stroke(); g.setLineDash([]);
        g.fillStyle = '#b8332a'; g.beginPath(); g.arc(n.x, n.y, 5, 0, 7); g.fill();
        g.fillStyle = '#2f7fc1'; for (let k = 0; k < 3; k++) { const a = zClock * (1.3 + k * 0.4) + k * 2.1 + n.x; g.beginPath(); g.arc(n.x + Math.cos(a) * 52, n.y + Math.sin(a) * 52, 3, 0, 7); g.fill(); }
      });
      alphas.forEach((a) => {
        g.strokeStyle = 'rgba(200,85,61,0.75)'; g.lineWidth = 3; g.beginPath(); a.tr.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        g.fillStyle = '#c8553d'; g.beginPath(); g.arc(a.x, a.y, 8, 0, 7); g.fill();
      });
      g.fillStyle = '#2a2d33'; g.font = '600 20px "Be Vietnam Pro"'; g.textAlign = 'right';
      g.fillStyle = '#b8332a'; g.fillText('● hạt nhân (+)', W - 24, H - 58); g.fillStyle = '#2f7fc1'; g.fillText('● electron', W - 24, H - 30);
      g.fillStyle = '#c8553d'; g.textAlign = 'left'; g.fillText('● hạt α', 24, H - 30);
    });
  }

  /* ---------- điều khiển ---------- */
  const placeMic = () => { mic.rotation.y = st.micA * D2R; };
  placeMic();
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const resetCnt = () => { Object.keys(cnt).forEach((k) => { cnt[k] = 0; }); bins.fill(0); };
  const sE = rangeCtl({ label: 'Năng lượng α', min: 0.6, max: 1.6, step: 0.1, value: 1, unit: '×', show: (v) => fix(v, 1), onInput: (v) => { st.E = v; resetCnt(); status(`Năng lượng hạt α ×${fix(v, 1)}`, v > 1 ? 'Hạt α nhanh hơn khó bị đẩy lệch: góc lệch nhỏ hơn, ít hạt bật ngược hơn.' : 'Hạt α chậm hơn dễ bị hạt nhân đẩy lệch: nhiều hạt lệch góc lớn hơn.'); } });
  const sT = rangeCtl({ label: 'Độ dày lá vàng', min: 1, max: 4, step: 1, value: 1, unit: 'lớp', onInput: (v) => { st.thick = v; resetCnt(); status(`Lá vàng dày ×${v}`, 'Lá dày hơn → mỗi hạt α đi qua nhiều lớp nguyên tử hơn → nhiều hạt bị lệch hơn. Nhưng phần lớn vẫn đi thẳng.'); } });
  const sM = rangeCtl({ label: 'Kính hiển vi θ', min: 0, max: 170, step: 10, value: st.micA, unit: '°', onInput: (v) => { detectorAudio = true; sfx.ratchet({ n: 1, vol: 0.45 }); st.micA = v; cnt.mic = 0; placeMic(); status(`Kính hiển vi ngắm vào góc ${v}°`, v < 10 ? 'Ở góc nhỏ, chớp sáng liên tục: hầu hết hạt α đi thẳng.' : v < 90 ? 'Ở góc lớn, chớp sáng thưa hẳn: chỉ hạt đi gần hạt nhân mới bị lệch tới đây.' : 'Phía sau lá vàng: rất lâu mới thấy một chớp, đó là hạt α bị bật ngược.'); } });
  const btns = ctx.controls([
    { label: ic('stop', 'Dừng chùm α'), onClick: () => { st.run = !st.run; detectorAudio = true; sfx.toggle(st.run); btns[0].innerHTML = st.run ? ic('stop', 'Dừng chùm α') : ic('play', 'Bắn chùm α'); if (st.run) shot(ctx, C.clone().add(Vc(-0.2, yb, 0)), { zoom: 0.55, hold: 3500 }); } },
    { label: ic('erase', 'Đếm lại'), onClick: () => { sfx.click(); resetCnt(); status('Đã đặt lại bộ đếm', 'Chờ một lúc để số liệu ổn định rồi so sánh ba nhóm.'); } },
    sE, sT, sM,
  ]);
  async function burst(n = 400) {
    resetCnt(); st.run = true; btns[0].innerHTML = ic('stop', 'Dừng chùm α'); st.fast = true; st.rate = 60;
    shot(ctx, C.clone().add(Vc(0.2, yb, 0)), { zoom: 0.6, hold: 6500 });
    status(`Bắn nhanh ${n} hạt α…`, 'Đếm số hạt ở từng nhóm góc lệch.');
    while (ctx.alive && cnt.tot < n) await ctx.sleep(100);
    st.fast = false; st.rate = 9;
  }
  ctx.runs.thang = async () => {
    await burst(400); if (!ctx.alive) return;
    ctx.info('Kiểm tra', `Trong ${cnt.tot} hạt α: <b>${cnt.str}</b> hạt đi gần như thẳng (${fix((100 * cnt.str) / cnt.tot, 0)} %), ${cnt.dev} hạt bị lệch, ${cnt.back} hạt bật ngược. Phần lớn đi thẳng vì nguyên tử chủ yếu là <b>khoảng trống</b>.`);
  };
  const fig = ctx.page.querySelector('#fig71'); if (fig) drawFig(fig);
  status('Chùm hạt α bắn vào lá vàng mỏng', 'Mỗi chấm loé trên màn huỳnh quang là một hạt α đập tới. Xoay kính hiển vi để đếm ở từng góc; xem bảng đếm và hình phóng to in trên giấy phía trước.');
}

export const page71 = {
  title: 'Thí nghiệm Rutherford',
  caption: ['Hình 7.1. Thí nghiệm tán xạ hạt α trên lá vàng', 'Xoay kính hiển vi; đổi năng lượng α, độ dày lá'],
  html,
  scene,
};
