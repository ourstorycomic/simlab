// Chương 6 — Điện từ trường · trang 6.1: từ trường biến thiên sinh ra ĐIỆN TRƯỜNG XOÁY (đường sức khép kín); so sánh với điện trường tĩnh (Dạng 1).
// Mô hình: nguồn một chiều → khoá K → nam châm điện (cuộn dây quanh lõi sắt đứng). Quanh đầu lõi đặt một vòng dây đồng kín có cặp LED ngược chiều.
// Quy ước: dòng vào cọc ĐỎ của nam châm điện → B trong lõi hướng LÊN. B tăng → E xoáy quay theo chiều KIM ĐỒNG HỒ nhìn từ trên (chiều âm quanh +y),
// electron trong vòng dây chạy ngược chiều E. Bên phải: hai quả cầu tích điện +/− (điện trường tĩnh, đường sức hở đi từ + sang −).
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, solid, decal, arrow, routeWire, tipOf, dcSupply, knifeSwitch, ledLamp, stripChart, tagPill, shot } from './mem-kit.js';
import { SD, electromagnet, fieldLoop, fieldLine } from './sd-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07, CUR = 0xd9a441, BMAX = 0.5;
const RATES = [4, 2, 1];                 // thời gian (s) để B tăng 0 → 0,5 T: chậm / vừa / nhanh
const RATE_TXT = ['chậm', 'vừa', 'nhanh'];

/** Đường tròn nằm ngang (tham số t: chiều quay dương quanh +y). */
class Circle3 extends THREE.Curve {
  constructor(c, r, a0 = 0, a1 = Math.PI * 2) { super(); this.c = c; this.r = r; this.a0 = a0; this.a1 = a1; }
  getPoint(t, out = new THREE.Vector3()) { const a = this.a0 + (this.a1 - this.a0) * t; return out.set(this.c.x + this.r * Math.cos(a), this.c.y, this.c.z - this.r * Math.sin(a)); }
}

/* ---------- Hình 6.1a: so sánh đường sức (như trong sách) ---------- */
function drawFig(cv) {
  const W = 560, H = 230, g = fig2d(cv, W, H);
  g.font = '700 14px "Be Vietnam Pro"'; g.fillStyle = INK2D; g.textAlign = 'center';
  // trái: điện trường tĩnh
  const c1 = [70, 120], c2 = [230, 120];
  g.strokeStyle = '#c8553d'; g.lineWidth = 1.8;
  for (let k = -3; k <= 3; k++) {
    const th = k * 0.42, x0 = c1[0] + 16 * Math.cos(th), y0 = c1[1] - 16 * Math.sin(th), x3 = c2[0] - 16 * Math.cos(th), y3 = c2[1] - 16 * Math.sin(th);
    const bulge = 70 * (1 + Math.abs(k) * 0.35);
    g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(c1[0] + bulge * Math.cos(th), c1[1] - bulge * Math.sin(th), c2[0] - bulge * Math.cos(th), c2[1] - bulge * Math.sin(th), x3, y3); g.stroke();
    const mx = (x0 + x3) / 2, my = (y0 + y3) / 2 - 0.75 * Math.sin(th) * bulge * 0.95;
    arrow2d(g, mx - 6, my, mx + 4, my, '#c8553d', 1.6);
  }
  [[c1, '+', '#c8553d'], [c2, '−', '#2f5a9a']].forEach(([c, s, col]) => { g.fillStyle = '#e9e5da'; g.strokeStyle = INK2D; g.lineWidth = 1.5; g.beginPath(); g.arc(c[0], c[1], 15, 0, 7); g.fill(); g.stroke(); g.fillStyle = col; g.font = '800 18px "Be Vietnam Pro"'; g.fillText(s, c[0], c[1] + 6); });
  g.fillStyle = INK2D; g.font = '700 13px "Be Vietnam Pro"'; g.fillText('Điện trường tĩnh: đường sức HỞ', 150, 222);
  // phải: điện trường xoáy quanh vùng B tăng
  const cx = 420, cy = 112;
  g.fillStyle = '#2f5a9a';
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { if (i * i + j * j > 1) continue; const x = cx + i * 18, y = cy + j * 18; g.beginPath(); g.arc(x, y, 6, 0, 7); g.strokeStyle = '#2f5a9a'; g.lineWidth = 1.5; g.stroke(); g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
  g.fillStyle = '#2f5a9a'; g.font = 'italic 700 13px "Be Vietnam Pro"'; g.fillText('B tăng (hướng ra)', cx, cy - 32);
  [52, 78, 100].forEach((r, k) => {
    g.strokeStyle = '#c8553d'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(cx, cy, r, r * 0.86, 0, 0, 7); g.stroke();
    const a = 0.8 + k * 1.3, x = cx + r * Math.cos(a), y = cy + r * 0.86 * Math.sin(a);
    const tx = Math.sin(a), ty = -0.86 * Math.cos(a);              // chiều kim đồng hồ trên màn hình (nhìn từ phía B hướng ra)
    arrow2d(g, x - tx * 7, y - ty * 7, x + tx * 5, y + ty * 5, '#c8553d', 1.6);
  });
  g.fillStyle = INK2D; g.font = '700 13px "Be Vietnam Pro"'; g.fillText('Điện trường xoáy: đường sức KHÉP KÍN', cx, 222);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Ở Chương 4, đưa nam châm lại gần vòng dây kín thì trong vòng xuất hiện dòng điện cảm ứng. Nhưng vòng dây không nối với pin nào,
vậy <b>cái gì đã đẩy các electron chạy vòng quanh dây</b>? Câu trả lời là một loại điện trường mới: <b>điện trường xoáy</b>.</p>

<h3>1. Từ trường biến thiên sinh ra điện trường xoáy</h3>
<p>Khi từ trường tại một vùng <b>biến thiên theo thời gian</b> (tăng hoặc giảm), xung quanh vùng đó xuất hiện một điện trường.
Đường sức của điện trường này là những <b>đường cong khép kín</b> bao quanh vùng từ trường biến thiên, nên gọi là <b>điện trường xoáy</b>.</p>
<ul>
  <li>Điện trường xoáy có mặt <b>cả khi không có vòng dây</b>. Vòng dây chỉ giúp ta "nhìn thấy" nó: các electron tự do trong dây bị đẩy chạy vòng quanh, tạo ra dòng điện cảm ứng.</li>
  <li>Từ trường <b>không đổi</b> thì <b>không</b> sinh ra điện trường xoáy, dù từ trường đó mạnh đến đâu.</li>
  <li>Từ trường biến thiên càng nhanh thì điện trường xoáy càng mạnh. B tăng hay B giảm thì chiều của điện trường xoáy ngược nhau.</li>
</ul>
${keybox('So sánh hai loại điện trường', `
<table class="vl-table">
<tr><th></th><th>Điện trường tĩnh</th><th>Điện trường xoáy</th></tr>
<tr><td>Sinh ra bởi</td><td>điện tích đứng yên</td><td>từ trường biến thiên</td></tr>
<tr><td>Đường sức</td><td><b>hở</b>: đi ra từ điện tích dương, kết thúc ở điện tích âm</td><td><b>khép kín</b>, bao quanh vùng từ trường biến thiên</td></tr>
</table>`)}

<h3>2. Liên hệ với cảm ứng điện từ</h3>
<p>Dòng điện cảm ứng trong vòng dây ở Chương 4 chính là do <b>điện trường xoáy</b> đẩy các electron. Trên mô hình: đóng khoá K, dòng điện trong cuộn dây tăng dần
nên từ trường trong lõi sắt tăng → quanh lõi có các vòng điện trường xoáy (màu đỏ gạch) → electron (chấm xanh) trong vòng dây đồng chạy vòng → đèn LED sáng.
Khi dòng điện đã ổn định, từ trường không đổi → các vòng điện trường biến mất, LED tắt.</p>
<figure class="vl-fig">
  <canvas id="sd-a-fig" style="width:100%;aspect-ratio:560/230;display:block"></canvas>
  <figcaption><b>Hình 6.1a.</b> Đường sức của điện trường tĩnh và của điện trường xoáy.</figcaption>
</figure>
<p><b>Bẫy hay gặp:</b> nghĩ rằng cứ có từ trường là có điện trường xoáy. Phải là từ trường <b>biến thiên</b>. Một lỗi khác là cho rằng mọi đường sức điện đều đi từ điện tích dương sang điện tích âm. Điều này chỉ đúng với điện trường tĩnh.</p>

${predict({
  q: 'Đóng khoá K, sau vài giây dòng điện trong cuộn dây đã ổn định. Lúc đó đèn LED trên vòng dây đồng thế nào?',
  options: ['Sáng mạnh nhất vì từ trường mạnh nhất', 'Vẫn sáng đều', 'Tắt', 'Nhấp nháy liên tục'],
  answer: 'c', run: 'giuB',
  explain: 'Từ trường không đổi thì không sinh ra điện trường xoáy → không đẩy electron chạy vòng → không có dòng điện, LED tắt.',
})}

${tf({
  stem: 'Một nam châm điện được nối với nguồn qua khoá K. Quanh đầu lõi sắt đặt một vòng dây kín.',
  items: [
    { s: 'Đường sức của điện trường xoáy là những đường cong hở, bắt đầu ở điện tích dương và kết thúc ở điện tích âm.', a: false, why: 'Đó là đường sức của điện trường tĩnh. Đường sức của điện trường xoáy là đường cong khép kín.' },
    { s: 'Ngay sau khi đóng khoá K, từ trường trong lõi tăng nên quanh lõi xuất hiện điện trường xoáy.', a: true, why: 'Từ trường biến thiên (đang tăng) sinh ra điện trường xoáy.' },
    { s: 'Khi dòng điện đã ổn định, quanh lõi vẫn có điện trường xoáy vì từ trường trong lõi rất mạnh.', a: false, why: 'Từ trường không đổi thì không sinh ra điện trường xoáy, dù mạnh đến đâu.' },
    { s: 'Dòng điện cảm ứng trong vòng dây là do điện trường xoáy đẩy các electron tự do chuyển động.', a: true, why: 'Điện trường xoáy tác dụng lực lên electron trong dây, đẩy chúng chạy vòng quanh dây.' },
  ],
})}

${teacher(`<p>Mô hình cố ý vẽ điện trường xoáy cả ở những chỗ không có dây (các vòng đỏ ở trên và dưới vòng dây) để nhấn mạnh: trường tồn tại trong không gian, vòng dây chỉ là "dụng cụ dò".
Cặp LED mắc ngược chiều cho thấy B tăng và B giảm làm electron chạy theo hai chiều ngược nhau. Độ lớn B và E trên đồ thị là minh hoạ định tính.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const later = [];
  // cả bộ dựng trong rig (toạ độ cục bộ) rồi phóng to SR lần cho đầy bàn
  const SR = 1.12, OZ = 0.08, rig = new THREE.Group();
  const W2 = (v) => new THREE.Vector3(v.x * SR, v.y * SR + B0 * (1 - SR), v.z * SR + OZ);

  // nam châm điện ở giữa – trái
  const EX = -0.6, EZ = 0.0;
  const em = electromagnet({ R: 0.3, H: 0.8, rCore: 0.13, coreUp: 0.34, turns: 18 });
  em.obj.position.set(EX, B0, EZ);
  const sup = dcSupply({ title: 'NGUỒN MỘT CHIỀU', flipLabel: '' }); sup.obj.position.set(-1.76, B0, -0.62);   // trong rig ×1,12: mép trái −2,3·1,12 = −2,58 vẫn nằm trên nền xám
  const sw = knifeSwitch(); sw.obj.position.set(-1.6, B0, 1.0); sw.obj.scale.setScalar(1.15);
  const tSP = tipOf(sup.plus), tSM = tipOf(sup.minus), tA = tipOf(em.a), tB = tipOf(em.b), tKa = tipOf(sw.a), tKb = tipOf(sw.b);
  later.push(em.obj, sup.obj, sw.obj);
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];
  // mạch: (+) → cọc đỏ nam châm điện → cuộn dây → cọc đen → khoá K → (−); dây sát bàn, không bắt chéo
  const W = [
    routeWire([...front(tSP), Vc(tSP.x, Y0, 0.62), Vc(tA.x, Y0, 0.62), ...up(tA)], P.wireRed),
    routeWire([...up(tB).reverse(), Vc(tB.x, Y0, 1.32), Vc(tKb.x, Y0, 1.32), ...up(tKb)], P.wireBlack),
    routeWire([...up(tKa).reverse(), Vc(-2.08, Y0, tKa.z + 0.12), Vc(-2.08, Y0, 0.3), Vc(tSM.x, Y0, 0.3), ...front(tSM).reverse()], P.wireBlack),
  ];
  W.forEach((w) => rig.add(w));
  const dots = W.map((w) => { const d = currentDots(w.userData.curve, Math.max(6, Math.round(w.userData.curve.getLength() * 5)), CUR); rig.add(d.obj); return d; });
  const coilDots = currentDots(em.helix, 40, CUR); em.obj.add(coilDots.obj);

  // vòng dây đồng kín quanh đầu lõi, có khối LED ở phía trước (khe hở ở góc −π/2 → hướng +z)
  const RY = B0 + 0.07 + 0.8 + 0.13, RR = 0.62, GAP = 0.16;
  const ringC = Vc(EX, RY, EZ);
  const arc = new Circle3(ringC, RR, -Math.PI / 2 + GAP, (3 * Math.PI) / 2 - GAP);
  const ring = solid(new THREE.TubeGeometry(arc, 160, 0.022, 10), P.copper, { crease: 0 }); ring.raycast = () => {};
  const ringG = new THREE.Group(); ringG.add(ring);
  const blk = rbox(0.26, 0.07, 0.1, 0.02, P.bakelite); blk.position.set(EX, RY - 0.035, EZ + RR); ringG.add(blk);
  const ledR = ledLamp(0xd8463a, '#ff6a4a'), ledG = ledLamp(0x4f9a5b, '#7dff8f');
  ledR.position.set(EX - 0.06, RY + 0.035, EZ + RR); ledG.position.set(EX + 0.06, RY + 0.035, EZ + RR); ringG.add(ledR, ledG);
  // hai trụ mica đỡ vòng dây
  [0, Math.PI].forEach((a) => {
    const x = EX + RR * Math.cos(a);
    const rod = disc(0.025, RY - B0 - 0.02, P.acrylic, { seg: 14, opacity: 0.45, crease: 0 }); rod.material.depthWrite = false; rod.position.set(x, B0, EZ); ringG.add(rod);
    const foot = disc(0.09, 0.03, P.bakelite, { seg: 20 }); foot.position.set(x, B0, EZ); ringG.add(foot);
    const cl = rbox(0.08, 0.06, 0.07, 0.015, P.brass); cl.position.set(x, RY - 0.05, EZ); ringG.add(cl);
  });
  rig.add(ringG);
  // electron trong vòng dây (chấm xanh), chạy theo tham số dương của vòng = chiều quay dương quanh +y
  const eDots = currentDots(new Circle3(ringC, RR, -Math.PI / 2 + GAP, (3 * Math.PI) / 2 - GAP), 22, SD.electron); rig.add(eDots.obj);

  // mũi tên cảm ứng từ B ló ra từ đầu lõi
  const topY = B0 + em.top.y;
  const bArrows = [[0, 0], [0.075, 0], [-0.075, 0], [0, 0.075], [0, -0.075]].map(([dx, dz]) => { const a = arrow(SD.B, { r: 0.012, head: 0.06 }); a.position.set(EX + dx, topY + 0.01, EZ + dz); rig.add(a); return a; });

  // các vòng điện trường xoáy (đỏ gạch) quanh vùng từ trường biến thiên — cả chỗ không có dây
  const loops = [];
  [[B0 + 0.55, [0.5, 0.82]], [RY, [0.36, 0.86, 1.1]], [topY + 0.2, [0.3, 0.6]]].forEach(([y, rs]) => rs.forEach((r) => {
    const L = fieldLoop(r, SD.E, { tube: 0.011, heads: r > 0.5 ? 5 : 3 }); L.obj.position.set(EX, y, EZ); L.setK(0); rig.add(L.obj); loops.push(L);
  }));
  const tagE = tagPill('Điện trường xoáy: đường sức khép kín', Vc(EX - 0.25, 2.05, 0.1), Vc(EX - 0.85, RY, EZ + 0.6), { h: 0.12 });
  tagE.obj.visible = false; rig.add(tagE.obj);

  // bên phải: điện trường tĩnh của hai quả cầu tích điện +/−
  const SY = 0.8, cP = Vc(1.08, SY, 0.35), cM = Vc(2.12, SY, 0.35), r0 = 0.15;
  const stat = new THREE.Group();
  [[cP, '+', '#c8553d'], [cM, '−', '#2f5a9a']].forEach(([c, s, col]) => {
    const base = disc(0.17, 0.05, P.bakelite, { seg: 24 }); base.position.set(c.x, B0, c.z); stat.add(base);
    const rod = disc(0.022, SY - B0 - r0 + 0.02, P.acrylic, { seg: 12, opacity: 0.5, crease: 0 }); rod.material.depthWrite = false; rod.position.set(c.x, B0 + 0.05, c.z); stat.add(rod);
    const sp = ball(r0, P.alu); sp.position.copy(c); stat.add(sp);
    const t = decal(s, { h: 0.2, color: col, weight: 900 }); t.position.set(c.x, c.y - 0.01, c.z + r0 + 0.004); stat.add(t);
  });
  for (let k = -3; k <= 3; k++) {
    const th = k * 0.42, d0 = Vc(Math.cos(th), 0, -Math.sin(th)), d3 = Vc(-Math.cos(th), 0, -Math.sin(th));
    const bul = 0.42 * (1 + Math.abs(k) * 0.32);
    const cv = new THREE.CubicBezierCurve3(cP.clone().addScaledVector(d0, r0), cP.clone().addScaledVector(d0, bul), cM.clone().addScaledVector(d3, bul), cM.clone().addScaledVector(d3, r0));
    stat.add(fieldLine(cv, SD.E, { heads: [0.5] }));
  }
  [1, 2].forEach((k) => {
    const th = k * 0.5, d0 = Vc(Math.cos(th), Math.sin(th), 0), d3 = Vc(-Math.cos(th), Math.sin(th), 0), bul = 0.42 * (1 + k * 0.32);
    stat.add(fieldLine(new THREE.CubicBezierCurve3(cP.clone().addScaledVector(d0, r0), cP.clone().addScaledVector(d0, bul), cM.clone().addScaledVector(d3, bul), cM.clone().addScaledVector(d3, r0)), SD.E, { heads: [0.5] }));
  });
  rig.add(stat);
  const tagS = tagPill('Điện trường tĩnh: đường sức hở', Vc(1.6, 1.6, 0.3), Vc(1.6, SY + 0.42, 0.35), { h: 0.12 }); rig.add(tagS.obj);

  later.forEach((o) => rig.add(o));
  rig.scale.setScalar(SR); rig.position.set(0, B0 * (1 - SR), OZ);
  ctx.add(rig);

  // đồ thị in giấy trước bàn: B trong lõi và E xoáy theo thời gian
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 8, title: 'Từ trường trong lõi và điện trường xoáy quanh lõi', rows: [
    { name: 'B', unit: 'T', yMin: 0, yMax: BMAX, color: SD.B },
    { name: 'E xoáy', unit: 'tương đối', yMin: -1, yMax: 1, color: SD.E },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let B = 0, dB = 0, rate = 1, busy = false, t = 0, rec = false;
  const fig = ctx.page.querySelector('#sd-a-fig'); if (fig) drawFig(fig);
  const guide = () => { const T = RATES[rate]; chart.guide(0, [[0, 0], [0.5, 0], [0.5 + T, BMAX], [8, BMAX]]); chart.flush(true); };
  function apply(dt) {
    const k = Math.min(1, Math.abs(dB) / (BMAX / RATES[2]));     // độ mạnh E xoáy theo tốc độ biến thiên (nhanh nhất = 1)
    const sE = dB > 0 ? -1 : 1;                                   // B (lên) tăng → E quay chiều âm quanh +y
    loops.forEach((L) => { L.setDir(sE); L.setK(dB === 0 ? 0 : 0.35 + 0.65 * k); L.spin(dt, sE * (0.6 + 1.6 * k)); });
    tagE.obj.visible = dB !== 0;
    eDots.set(dB !== 0); eDots.update(dt, -sE * (0.3 + 0.9 * k));
    ledR.userData.set(dB > 0 ? 0.4 + 0.6 * k : 0); ledG.userData.set(dB < 0 ? 0.4 + 0.6 * k : 0);
    bArrows.forEach((a, i) => a.setLen((B / BMAX) * (i ? 0.32 : 0.45)));
    const on = sw.on && B > 0.005;
    dots.forEach((d) => { d.set(on); d.update(dt, 0.5); }); coilDots.set(on); coilDots.update(dt, 0.5);
    sup.screen.show(sw.on ? `${fix((B / BMAX) * 2, 2)} A` : '0,00 A');
    if (rec) { chart.push(t, [B, dB === 0 ? 0 : sE * (0.35 + 0.65 * k)]); chart.cursor(t); chart.flush(); }
  }
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); if (rec) t += dt; apply(dt); });
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  async function ramp(to, T) {
    const from = B, n0 = performance.now();
    if (!ctx.alive) return;
    dB = Math.sign(to - from) * (BMAX / T);
    if (dB) fx.pitchOf(Math.min(1, Math.abs(dB) / BMAX), { vol: 0.55 });
    await ctx.tween(T * 1000 * Math.abs(to - from) / BMAX, (k) => { B = from + (to - from) * k; }, (k) => k);
    B = to; dB = 0; void n0;
  }
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  function startRec() { if (!rec || t > 7.5) { chart.reset(); guide(); t = 0; rec = true; } }
  const closeK = () => go(async () => {
    if (sw.on) { status('Khoá K đã đóng', 'Bấm "Ngắt khoá K" để từ trường giảm.'); return; }
    startRec();
    shot(ctx, W2(Vc(EX, RY, EZ + 0.3)), { zoom: 0.55, hold: 3000 + RATES[rate] * 1000 });
    sfx.click(); await sw.set(true, ctx);
    if (!ctx.alive) return;
    status('Đóng K: dòng điện tăng → B trong lõi TĂNG', 'Quanh lõi xuất hiện các vòng điện trường xoáy khép kín (đỏ gạch). Electron trong vòng dây chạy vòng, LED đỏ sáng.');
    await ctx.sleep(500);
    await ramp(BMAX, RATES[rate]);
    status('Dòng điện ổn định → B KHÔNG ĐỔI', 'Không còn điện trường xoáy: các vòng đỏ biến mất, electron đứng yên, LED tắt — dù từ trường trong lõi đang mạnh nhất.');
  });
  const openK = () => go(async () => {
    if (!sw.on) { status('Khoá K đang ngắt', 'Bấm "Đóng khoá K" trước.'); return; }
    startRec();
    shot(ctx, W2(Vc(EX, RY, EZ + 0.3)), { zoom: 0.55, hold: 2500 + RATES[rate] * 1000 });
    status('Ngắt K: B trong lõi GIẢM', 'Điện trường xoáy đổi chiều (quay ngược kim đồng hồ nhìn từ trên), electron chạy ngược lại, LED xanh sáng.');
    sfx.click(); await sw.set(false, ctx);
    await ramp(0, RATES[rate] * 0.6);
    status('B = 0 và không đổi', 'Không có điện trường xoáy. Từ trường chỉ sinh ra điện trường khi nó BIẾN THIÊN.');
  });
  const sR = rangeCtl({ label: 'Biến thiên', min: 0, max: 2, step: 1, value: rate, show: (v) => RATE_TXT[v], onInput: (v) => { rate = v; guide(); status(`Tốc độ biến thiên: ${RATE_TXT[v]}`, `B tăng từ 0 lên 0,5 T trong ${RATES[v]} s (đường nét đứt trên đồ thị). Biến thiên càng nhanh, điện trường xoáy càng mạnh: vòng đỏ đậm hơn, chạy nhanh hơn, LED sáng hơn.`); } });
  const kBtns = ctx.controls([
    // một nút duy nhất bật / tắt khoá K (người dùng yêu cầu 2026-11-30)
    { label: ic('switchK', 'Đóng khoá K'), primary: true, onClick: async () => { if (busy) return; await (sw.on ? openK() : closeK()); kBtn.innerHTML = ic('switchK', sw.on ? 'Ngắt khoá K' : 'Đóng khoá K'); } },
    sR,
  ]);
  const kBtn = kBtns[0];
  ctx.runs.giuB = () => go(async () => {
    if (sw.on) { sfx.click(); await sw.set(false, ctx); await ramp(0, 0.6); }
    if (!ctx.alive) return;
    startRec();
    shot(ctx, W2(Vc(EX, RY, EZ + 0.3)), { zoom: 0.55, hold: 6500 });
    sfx.click(); await sw.set(true, ctx); kBtn.innerHTML = ic('switchK', 'Ngắt khoá K');
    await ramp(BMAX, 1.5);
    await ctx.sleep(2500);
    if (!ctx.alive) return;
    ctx.info('Kiểm tra', 'Dòng điện đã ổn định → từ trường trong lõi <b>không đổi</b> → không có điện trường xoáy → electron không chạy vòng → LED <b>tắt</b>.');
  });
  guide(); apply(0);
  status('Nam châm điện, khoá K đang ngắt', 'Bấm nút khoá K để đóng (B tăng) rồi bấm lần nữa để ngắt (B giảm); quan sát vòng dây đồng có cặp LED. Bên phải là điện trường tĩnh của hai quả cầu ± để so sánh.');
}

export const page61 = {
  title: 'Điện trường xoáy',
  caption: ['Hình 6.1. Nam châm điện, vòng dây có LED và hai quả cầu tích điện', 'Đóng / ngắt khoá K; đổi tốc độ biến thiên; so sánh điện trường tĩnh'],
  html,
  scene,
};
