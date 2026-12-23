// Chương 3 — Từ trường · trang 3.5: độ lớn lực từ F = B·I·L·sinθ và cách xác định chiều (Dạng 2, Dạng 3).
// Mô hình: nam châm lớn hình chữ C nằm ngang (cực N phía trước, cực S phía sau → B đều nằm ngang theo phương trước–sau), giữa khe là mâm xoay có
// thước đo góc; trên mâm có thanh đồng gác trên hai gối cách điện, hộp pin nối hai đầu thanh (quay cùng mâm). Xoay mâm = đổi θ.
// B thẳng ngang, dây nằm ngang → F thẳng đứng (lên/xuống), độ dài mũi tên ∝ sinθ. Số liệu: ví dụ Dạng 3 (20 cm, 5 A, 0,04 T).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, magForce } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import {
  P, bench, rbox, disc, routeWire, solid, flatText, decal, readout, post, tipOf, cellPack, arrow, flatHand, canvas2d, canvasTex, shot,
 } from './mem-kit.js';

const DE = { B: 0.04, I: 5, L: 0.2, theta: 30 };
const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, LINE = 0x2f5a9a;
const TX = -0.5, TZ = 0.15;        // tâm mâm xoay
const TT = B0 + 0.1;                 // mặt mâm xoay
const ROD = 1.44, RY = TT + 0.13;    // thanh đồng: dài, độ cao trục
const deg = (r) => (r * 180) / Math.PI;

/* ---------- Hình 2D nhìn từ trên xuống ---------- */
function drawFig(cv, th, sI, sB) {
  const W = 560, H = 330, g = fig2d(cv, W, H);
  const cx = 250, cy = 160;
  // hai má cực: trên = phía sau, dưới = phía trước (N ở trước khi sB = +1)
  const nFront = sB > 0;
  g.lineWidth = 1.5;
  [[-1, nFront ? 'S' : 'N'], [1, nFront ? 'N' : 'S']].forEach(([s, t]) => {
    g.fillStyle = t === 'N' ? '#e07a70' : '#7f9fd0'; g.strokeStyle = t === 'N' ? '#8f2a22' : '#2a4677';
    g.fillRect(cx - 170, cy + s * 128 - 18, 340, 36); g.strokeRect(cx - 170, cy + s * 128 - 18, 340, 36);
    g.fillStyle = '#fff'; g.font = '800 22px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, cx - 145, cy + s * 128);
  });
  for (let k = -2; k <= 2; k++) arrow2d(g, cx + k * 62, cy + 100 * sB, cx + k * 62, cy - 100 * sB, 'rgba(47,90,154,0.4)', 1.5);
  g.fillStyle = '#2f5a9a'; g.font = 'italic 700 18px "Be Vietnam Pro"'; g.fillText('B', cx + 2 * 62 + 18, cy - 80 * sB);
  // thanh + chiều dòng điện; I = (sinθ, cosθ) trên giấy (x sang phải, y xuống = phía trước)
  const a = (th * Math.PI) / 180, ux = Math.sin(a) * sI, uy = Math.cos(a) * sI;
  const L = 95;
  g.strokeStyle = '#a0603a'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - ux * L, cy - uy * L); g.lineTo(cx + ux * L, cy + uy * L); g.stroke(); g.lineCap = 'butt';
  arrow2d(g, cx + ux * 22, cy + uy * 22, cx + ux * 78, cy + uy * 78, '#c79022', 3);
  g.fillStyle = '#9a6c10'; g.font = 'italic 700 16px "Be Vietnam Pro"'; g.fillText('I', cx + ux * 96 + 10, cy + uy * 96 + 4);
  // góc θ giữa I và B
  const aB = Math.atan2(-sB, 0), aI = Math.atan2(uy, ux);
  let d = aI - aB; d = Math.atan2(Math.sin(d), Math.cos(d));
  if (Math.abs(d) > 0.04 && Math.abs(d) < Math.PI - 0.04) {
    g.strokeStyle = INK2D; g.lineWidth = 1.2; g.beginPath(); g.arc(cx, cy, 40, Math.min(aB, aB + d), Math.max(aB, aB + d)); g.stroke();
    g.fillStyle = INK2D; g.font = 'italic 600 15px "Be Vietnam Pro"'; g.fillText('θ', cx + 56 * Math.cos(aB + d / 2), cy + 56 * Math.sin(aB + d / 2));
  }
  // lực: ⊙ lên (ra khỏi mặt giấy khi nhìn từ trên) / ⊗ xuống
  const F = Math.sin(a) * sI * sB;
  const fx = 445, fy = cy;
  g.textAlign = 'left';
  if (Math.abs(F) > 0.02) {
    g.strokeStyle = '#c8553d'; g.fillStyle = '#c8553d'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(fx, fy, 14, 0, 7); g.stroke();
    if (F > 0) { g.beginPath(); g.arc(fx, fy, 4.5, 0, 7); g.fill(); }
    else { g.beginPath(); g.moveTo(fx - 9, fy - 9); g.lineTo(fx + 9, fy + 9); g.moveTo(fx + 9, fy - 9); g.lineTo(fx - 9, fy + 9); g.stroke(); }
    g.font = 'italic 700 17px "Be Vietnam Pro"'; g.fillText('F', fx + 22, fy - 2);
    g.font = '600 13px "Be Vietnam Pro"'; g.fillText(F > 0 ? 'hướng lên' : 'hướng xuống', fx - 30, fy + 34);
  } else {
    g.fillStyle = '#c8553d'; g.font = '600 15px "Be Vietnam Pro"'; g.fillText('F = 0', fx - 10, fy);
  }
  g.fillStyle = INK2D; g.font = '600 13px "Be Vietnam Pro"'; g.textBaseline = 'alphabetic';
  g.fillText(`Nhìn từ trên xuống · θ = ${Math.round(th)}° · F = ${fix(magForce(DE.B, DE.I, DE.L, th), 3)} N`, 12, H - 8);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Lực từ lên một đoạn dây không chỉ phụ thuộc B, I, L mà còn phụ thuộc <b>góc giữa dây và đường sức</b>. Xoay mâm trên
mô hình để thấy lực lớn dần, nhỏ dần rồi biến mất.</p>

<h3>1. Độ lớn lực từ</h3>
${keybox('Công thức', `
<div class="fx"><b>F = B·I·L·sinθ</b></div>
<p>F (N): lực từ · B (T): cảm ứng từ · I (A): cường độ dòng điện · L (m): chiều dài đoạn dây <b>nằm trong từ trường</b> ·
θ: góc giữa <b>chiều dòng điện</b> và <b>B</b>.</p>`)}
<ul>
  <li>θ = 90° (dây <b>vuông góc</b> với đường sức): sinθ = 1 → lực <b>lớn nhất</b> F = BIL.</li>
  <li>θ = 0° hoặc 180° (dây <b>song song</b> với đường sức): sinθ = 0 → <b>F = 0</b>.</li>
  <li>θ và 180° − θ cho cùng độ lớn lực; chỉ <b>chiều</b> lực khác nhau khi dòng điện đổi chiều.</li>
</ul>
<p><b>Ví dụ (Dạng 3).</b> Đoạn dây dài 20 cm mang dòng 5 A trong từ trường đều 0,04 T, hợp với đường sức góc 30°:
F = 0,04 · 5 · 0,2 · sin30° = <b>0,02 N</b>. Bấm <b>Như đề</b> để mô hình dựng đúng tình huống này.</p>

<h3>2. Chiều lực từ</h3>
<p>Lực từ luôn <b>vuông góc với mặt phẳng chứa dây và B</b>. Trên mô hình dây và B cùng nằm ngang nên lực từ thẳng đứng: hướng lên
hoặc hướng xuống. Chiều xác định bằng <b>quy tắc bàn tay trái</b> (đường sức xuyên vào lòng bàn tay, chiều cổ tay → ngón giữa là chiều
dòng điện, ngón cái choãi 90° chỉ chiều lực). Khi dây xiên góc, bốn ngón tay đặt theo <b>thành phần của dòng điện vuông góc với B</b>.</p>
${keybox('Biết hai, tìm cái thứ ba (Dạng 2)', `
<ul>
  <li>Biết I và B → bàn tay trái cho chiều F.</li>
  <li>Biết F và B → xoay bàn tay trái cho ngón cái theo F, lòng bàn tay đón B → bốn ngón chỉ chiều I.</li>
  <li>Đổi chiều <b>một</b> trong hai (I hoặc B) → lực đổi chiều; đổi chiều <b>cả hai</b> → lực giữ nguyên chiều.</li>
</ul>`)}
<p><b>Ví dụ.</b> Dây nằm ngang, dòng điện chạy từ Tây sang Đông, từ trường hướng thẳng đứng lên trên. Đường sức đi từ dưới lên xuyên vào
lòng bàn tay trái → lòng bàn tay <b>úp xuống</b>; bốn ngón chỉ hướng Đông → ngón cái chỉ hướng <b>Nam</b>.</p>

<figure class="vl-fig">
  <canvas id="tu-e-fig" style="width:100%;aspect-ratio:560/330;display:block"></canvas>
  <figcaption><b>Hình 3.5a.</b> Hình chiếu từ trên xuống, luôn khớp với mô hình 3D. ⊙: lực hướng lên (ra khỏi mặt giấy), ⊗: hướng xuống.</figcaption>
</figure>

${predict({
  q: 'Xoay mâm cho thanh nằm dọc theo đường sức (θ = 0°), vẫn giữ dòng điện 5 A. Lực từ lên thanh:',
  options: ['Bằng 0', 'Lớn nhất vì cả đoạn dây nằm dọc đường sức', 'Bằng một nửa giá trị lớn nhất', 'Đổi chiều nhưng giữ độ lớn'],
  answer: 'a', run: 'song',
  explain: 'θ = 0° → sinθ = 0 → F = 0, dù dòng điện và từ trường vẫn có.',
})}

${tf({
  stem: 'Đoạn dây dài 20 cm mang dòng 5 A đặt trong từ trường đều 0,04 T.',
  items: [
    { s: 'Khi dây hợp với đường sức góc 30°, lực từ có độ lớn 0,02 N.', a: true, why: 'F = 0,04 · 5 · 0,2 · 0,5 = 0,02 N.' },
    { s: 'Lực từ lớn nhất bằng 0,04 N, khi dây vuông góc với đường sức.', a: true, why: 'F = BIL = 0,04 · 5 · 0,2 = 0,04 N.' },
    { s: 'Khi dây nằm dọc theo đường sức, lực từ lớn nhất vì toàn bộ dây nằm trong từ trường.', a: false, why: 'θ = 0° → sinθ = 0 → F = 0.' },
    { s: 'Đổi chiều đồng thời cả dòng điện và từ trường thì lực từ đổi chiều.', a: false, why: 'Đổi chiều cả hai thì lực từ giữ nguyên chiều.' },
  ],
})}

${shortAns([
  { q: 'Giữ B = 0,04 T, I = 5 A, L = 20 cm. Góc θ (từ 0° đến 90°) bằng bao nhiêu độ thì lực từ bằng 0,030 N? (làm tròn đến hàng phần mười)', a: 48.6, tol: 0.005, unit: '°',
    why: 'sinθ = F/(BIL) = 0,030/0,04 = 0,75 → θ ≈ 48,6°. Kéo thanh θ trên mô hình tới 49° để đối chiếu nhãn F.' },
])}

${teacher(`<p>Lỗi hay gặp: lấy θ là góc giữa dây và mặt phẳng, hoặc quên sinθ. Cho học sinh xoay mâm qua 30°, 90°, 150° để thấy 30° và 150°
cho cùng độ lớn. Mô hình: cực N phía trước, cực S phía sau → B hướng ra sau; hộp pin quay cùng mâm nên dòng điện trong thanh luôn
cùng chiều so với thanh.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.4); ctx.add(bn);

  // nam châm chữ C nằm ngang: lưng thép bên trái, hai má cực trước / sau đối diện nhau qua khe rộng → B đều theo phương trước–sau.
  // (B theo phương trước–sau thì bàn tay trái quay lòng/mu về phía người xem — dễ nhìn.)
  const PH = 0.36, PZ = 1.08;
  const yoke = rbox(0.36, PH, 2 * PZ + 0.3, 0.05, P.yoke); yoke.position.set(TX - 1.2, B0, TZ); ctx.add(yoke);
  // má cực: hai bộ màu (N đỏ / S xanh) để đổi chiều B; s = +1 phía trước
  const faces = [1, -1].map((s) => [P.npole, P.spole].map((col) => {
    const f = rbox(1.9, PH, 0.3, 0.05, col); f.position.set(TX - 0.15, B0, TZ + s * PZ); f.visible = false; ctx.add(f, { pop: false }); return f;
  }));
  const poleTxt = [1, -1].map((s) => ['N', 'S'].map((t) => {
    const m = flatText(t, { h: 0.22 }); m.position.set(TX + 0.55, B0 + PH + 0.004, TZ + s * PZ); m.visible = false; ctx.add(m, { pop: false }); return m;
  }));

  // đế thước đo góc (cố định) + mâm xoay
  const ring = disc(0.95, 0.06, P.bakelite, { seg: 64 }); ring.position.set(TX, B0, TZ); ctx.add(ring);
  const [sc, sg] = canvas2d(1024, 1024);
  sg.clearRect(0, 0, 1024, 1024); sg.translate(512, 512);
  sg.strokeStyle = '#e8e2d2'; sg.fillStyle = '#e8e2d2'; sg.lineCap = 'round';
  for (let d = 0; d <= 360; d += 5) {
    const a = (d * Math.PI) / 180, big = d % 30 === 0, mid = d % 10 === 0;
    const r1 = 500, r2 = big ? 440 : mid ? 458 : 474;
    sg.lineWidth = big ? 7 : 4; sg.beginPath(); sg.moveTo(r1 * Math.cos(a), r1 * Math.sin(a)); sg.lineTo(r2 * Math.cos(a), r2 * Math.sin(a)); sg.stroke();
    if (big && d <= 180) { const b = ((90 - d) * Math.PI) / 180; sg.font = '700 42px "Be Vietnam Pro"'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillText(`${d}°`, 400 * Math.cos(b), 400 * Math.sin(b)); }
  }
  const scale = new THREE.Mesh(new THREE.CircleGeometry(0.95, 64), new THREE.MeshBasicMaterial({ map: canvasTex(sc), transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  scale.rotation.x = -Math.PI / 2; scale.position.set(TX, B0 + 0.061, TZ); scale.raycast = () => {};
  ctx.add(scale, { pop: false });

  const table = new THREE.Group(); table.position.set(TX, 0, TZ);
  const top = disc(0.74, 0.04, P.wood, { seg: 56 }); top.position.y = B0 + 0.06; table.add(top);
  // thanh đồng trên hai gối cách điện, cọc nối ở hai đầu; kim chỉ góc ở đầu "dòng điện ra"
  [-1, 1].forEach((s) => { const g = rbox(0.1, RY - TT - 0.02, 0.1, 0.02, P.bakelite); g.position.set(s * 0.58, TT, 0); table.add(g); });
  const rod = disc(0.028, ROD, P.copper, { bevel: 0.01, seg: 18, crease: 0, y0: -ROD / 2 });
  rod.rotation.z = Math.PI / 2; rod.position.set(0, RY, 0); table.add(rod);
  const tips = [-1, 1].map((s) => { const p = post(s > 0 ? P.wireRed : P.wireBlack, 0.75); p.position.set(s * 0.58, RY + 0.028, 0.0); table.add(p); return p; });
  const needle = rbox(0.18, 0.012, 0.03, 0.006, P.npole, { crease: 0 }); needle.position.set(0.82, B0 + 0.1, 0); table.add(needle);
  const cells = cellPack(2); cells.obj.position.set(0, TT, -0.46); table.add(cells.obj);
  table.updateWorldMatrix(true, true);      // lấy toạ độ cọc TRƯỚC khi đưa vào cảnh (hiệu ứng bật lên làm lệch)
  // dây trên mâm (toạ độ cục bộ của mâm): (+) → đầu phải thanh · đầu trái → (−); đổi chiều = cắm đổi chỗ hai dây ở hai đầu thanh
  const toLocal = (o) => table.worldToLocal(tipOf(o));
  const lp = toLocal(cells.plus), lm = toLocal(cells.minus), lR = toLocal(tips[1]), lL = toLocal(tips[0]);
  const Y0 = TT + 0.017;
  const land = (t, ox, oz) => [V(t.x + ox, Y0, t.z + oz), V(t.x + ox * 0.3, t.y + 0.012, t.z + oz * 0.3), t];
  let pair = null;
  function wires(rev) {
    if (pair) pair.forEach((o) => table.remove(o));
    const toR = rev ? lm : lp, toL = rev ? lp : lm;
    const hop = (x, z) => [V(x + 0.05, Y0, z), V(x, Y0 + 0.045, z), V(x - 0.05, Y0, z)];
    const wa = routeWire([toR, V(toR.x, toR.y, toR.z + 0.07), V(toR.x, Y0, rev ? -0.1 : -0.18), V(lR.x - 0.0, Y0, rev ? -0.1 : -0.18), ...land(lR, 0, -0.1).slice(1)], rev ? P.wireBlack : P.wireRed, { r: 0.014 });
    const wbPts = [toL, V(toL.x, toL.y, toL.z + 0.07), V(toL.x, Y0, rev ? -0.18 : -0.1)];
    if (rev) wbPts.push(...hop(toR.x, -0.18));
    wbPts.push(V(lL.x, Y0, rev ? -0.18 : -0.1), ...land(lL, 0, -0.1).slice(1));
    const wb = routeWire(wbPts, rev ? P.wireRed : P.wireBlack, { r: 0.014 });
    const dA = currentDots(wa.userData.curve, 6, CUR), dB = currentDots(wb.userData.curve, 6, CUR);
    [wa, wb, dA.obj, dB.obj].forEach((o) => table.add(o));
    pair = [wa, wb, dA.obj, dB.obj]; pair.dots = [dA, dB];
  }
  wires(false);
  const rodPath = new THREE.LineCurve3(V(0.62, RY + 0.035, 0), V(-0.62, RY + 0.035, 0));
  const rodDots = currentDots(rodPath, 9, CUR); table.add(rodDots.obj);
  ctx.add(table);

  // đường sức B trong khe (ở trên cao để không đè thanh)
  const bArrows = [-0.55, 0, 0.55].map((x) => { const a = arrow(LINE, { r: 0.014, head: 0.08 }); ctx.add(a, { pop: false }); a.userData.x = TX + x; return a; });
  // lực từ, dòng điện
  const fArrow = arrow(FORCE, { r: 0.026, head: 0.13 }); ctx.add(fArrow, { pop: false });
  const iArrow = arrow(CUR, { r: 0.018, head: 0.1 }); ctx.add(iArrow, { pop: false });
  const rF = readout('F = 0,000 N', V(0.75, 1.3, 0.1), V(TX, RY + 0.3, TZ), { color: '#c8553d', minChars: 11, h: 0.14 });
  ctx.add(rF.obj, { pop: false });
  const hand = flatHand(true); hand.visible = false; ctx.add(hand, { pop: false });

  // đồ thị F theo θ in trên tấm giấy ở mép trước bàn
  const [pc, pg] = canvas2d(1100, 440);
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.6), new THREE.MeshBasicMaterial({ map: canvasTex(pc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  plot.rotation.x = -Math.PI / 2; plot.position.set(1.75, B0 + 0.006, 0.55); plot.raycast = () => {};
  const paper = rbox(1.62, 0.005, 0.7, 0.01, P.card, { crease: 0 }); paper.position.set(1.75, B0, 0.55);
  ctx.add(paper); ctx.add(plot, { pop: false });
  const Fmax = magForce(DE.B, DE.I, DE.L, 90);
  // bản HTML (điện thoại) của đồ thị F – θ
  const figV = dock(plot, graphView({ title: 'Lực từ theo góc θ', x: [0, 180, 30, 'θ'], y: [0, 0.045, 0.01, 'F (N)'], xFmt: (d) => `${d}°` }), paper);
  function drawPlot(th) {
    pg.fillStyle = '#eeeae0'; pg.fillRect(0, 0, 1100, 440);
    const x0 = 110, y0 = 360, w = 900, h = 280, X = (d) => x0 + (w * d) / 180, Y = (f) => y0 - (h * f) / Fmax;
    pg.strokeStyle = '#c9c3b4'; pg.lineWidth = 2;
    for (let d = 0; d <= 180; d += 30) { pg.beginPath(); pg.moveTo(X(d), y0); pg.lineTo(X(d), y0 - h); pg.stroke(); }
    [0.01, 0.02, 0.03, 0.04].forEach((f) => { pg.beginPath(); pg.moveTo(x0, Y(f)); pg.lineTo(x0 + w, Y(f)); pg.stroke(); });
    pg.strokeStyle = '#2a2d33'; pg.lineWidth = 4; pg.beginPath(); pg.moveTo(x0, y0 - h - 20); pg.lineTo(x0, y0); pg.lineTo(x0 + w + 20, y0); pg.stroke();
    pg.fillStyle = '#2a2d33'; pg.font = '600 30px "Be Vietnam Pro"'; pg.textAlign = 'center';
    for (let d = 0; d <= 180; d += 30) pg.fillText(`${d}°`, X(d), y0 + 40);
    pg.textAlign = 'right'; [0.01, 0.02, 0.03, 0.04].forEach((f) => pg.fillText(String(f).replace('.', ','), x0 - 12, Y(f) + 10));
    pg.font = 'italic 700 34px "Be Vietnam Pro"'; pg.textAlign = 'left'; pg.fillText('F (N)', x0 + 12, y0 - h - 20); pg.fillText('θ', x0 + w + 26, y0 + 10);
    pg.strokeStyle = '#c8553d'; pg.lineWidth = 6; pg.beginPath();
    for (let d = 0; d <= 180; d += 2) { const f = magForce(DE.B, DE.I, DE.L, d); if (d) pg.lineTo(X(d), Y(f)); else pg.moveTo(X(d), Y(f)); }
    pg.stroke();
    const f = magForce(DE.B, DE.I, DE.L, th);
    pg.setLineDash([10, 8]); pg.strokeStyle = '#6b6f75'; pg.lineWidth = 3;
    pg.beginPath(); pg.moveTo(X(th), y0); pg.lineTo(X(th), Y(f)); pg.lineTo(x0, Y(f)); pg.stroke(); pg.setLineDash([]);
    pg.fillStyle = '#c8553d'; pg.beginPath(); pg.arc(X(th), Y(f), 13, 0, 7); pg.fill();
    pg.fillStyle = '#2a2d33'; pg.font = '700 30px "JetBrains Mono", monospace'; pg.textAlign = 'right';
    pg.fillText(`F = B·I·L·sinθ = 0,04·5·0,2·sin${Math.round(th)}°`, x0 + w, 46);
    plot.material.map.needsUpdate = true;
    const curve = []; for (let d = 0; d <= 180; d += 3) curve.push([d, magForce(DE.B, DE.I, DE.L, d)]);
    figV.set({ series: [{ pts: curve, color: '#c8553d' }], point: { x: th, y: f }, note: `F = 0,04·5·0,2·sin${Math.round(th)}° = ${fix(f, 3)} N` });
  }

  /* ---------- trạng thái ---------- */
  let th = 90, sI = 1, sB = 1, showHand = false, busy = false;
  const fig = ctx.page.querySelector('#tu-e-fig');
  let lastKey = '';
  function update() {
    const a = (th * Math.PI) / 180;
    table.rotation.y = a + Math.PI / 2;      // trên mâm dòng điện chạy từ đầu phải sang đầu trái (−x cục bộ) → I = (sinθ, 0, cosθ)
    // chiều dòng điện thật trong thanh (thế giới): I = sI·(cosθ, 0, sinθ)
    const Iv = V(Math.sin(a), 0, Math.cos(a)).multiplyScalar(sI);
    const Bv = V(0, 0, -sB);                         // cực N phía trước (sB = +1) → B hướng ra sau
    const Fv = Iv.clone().cross(Bv);                 // I × B
    const F = magForce(DE.B, DE.I, DE.L, th);
    // nam châm
    const nF = sB > 0;
    faces[0][0].visible = nF; faces[0][1].visible = !nF; faces[1][0].visible = !nF; faces[1][1].visible = nF;
    poleTxt[0][0].visible = nF; poleTxt[0][1].visible = !nF; poleTxt[1][0].visible = !nF; poleTxt[1][1].visible = nF;
    bArrows.forEach((ar) => ar.aim(V(ar.userData.x, B0 + 0.62, TZ + 0.85 * sB), Bv, 1.7));
    const c = V(TX, RY, TZ);
    // lực hướng lên: mũi tên mọc từ đỉnh thanh lên trên; hướng xuống: mũi tên đặt PHÍA TRÊN thanh, mũi nhọn chạm đỉnh thanh
    // (nếu vẽ từ thanh xuống thì mũi tên chìm vào mâm xoay, không nhìn thấy)
    const fLen = F > 1e-5 ? 0.22 + F * 14 : 0, upF = Fv.y >= 0;
    fArrow.aim(c.clone().add(V(0, upF ? 0.06 : 0.06 + fLen, 0)), V(0, upF ? 1 : -1, 0), fLen);
    iArrow.aim(c.clone().addScaledVector(Iv, 0.2).setY(RY + 0.09), Iv, 0.34);
    rF.set(`F = ${fix(F, 3)} N`);
    rF.move(c.clone().setY(RY + 0.06 + fLen * (upF ? 1 : 0.5)));
    // bàn tay trái: ngón theo thành phần I ⊥ B, lòng bàn tay đón B (pháp tuyến lòng tay = −B), ngón cái theo F
    if (F > 1e-5) {
      const Ip = Iv.clone().sub(Bv.clone().multiplyScalar(Iv.dot(Bv))).normalize();
      const Fn = Fv.clone().normalize();
      hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(Ip, Bv.clone().negate(), Fn.clone().negate()));
      hand.position.copy(c).add(V(0, 0.78, 0)).addScaledVector(Ip, -0.15);
      hand.visible = showHand;
    } else hand.visible = false;
    const key = `${th}|${sI}|${sB}`;
    if (key !== lastKey) { lastKey = key; drawPlot(th); if (fig) drawFig(fig, th, sI, sB); }
    [...pair.dots, rodDots].forEach((d) => d.set(true));
  }
  function statusNow() {
    const F = magForce(DE.B, DE.I, DE.L, th);
    const up = (sI * sB * Math.sin((th * Math.PI) / 180)) > 0;
    ctx.status(`<div class="st-op">θ = ${Math.round(th)}° → F = ${fix(F, 3)} N${F > 1e-5 ? `, hướng ${up ? 'lên' : 'xuống'}` : ''}</div>
      F = B·I·L·sinθ = 0,04 · 5 · 0,2 · sin${Math.round(th)}° = ${fix(F, 3)} N.
      ${F < 1e-5 ? 'Dây song song với đường sức → không có lực từ.' : th === 90 ? 'Dây vuông góc với đường sức → lực lớn nhất.' : ''}`);
  }
  const soundForce = () => sfx.pitchOf(magForce(DE.B, DE.I, DE.L, th) / (DE.B * DE.I * DE.L), { vol: 0.5 });
  async function goTo(t, ms = 900) {
    if (busy) return; busy = true;
    const from = th;
    await ctx.tween(ms, (k) => { th = Math.round(from + (t - from) * k); update(); });
    th = t; update(); statusNow(); slider.set(t); busy = false;
    if (ctx.alive) soundForce();
    shot(ctx, V(TX, RY + 0.2, TZ), { zoom: 0.5 });
  }
  ctx.runs.song = async () => { await goTo(0, 1400); ctx.info('Kiểm tra', 'θ = 0°: thanh nằm dọc theo đường sức, mũi tên lực biến mất — F = 0.'); };

  ctx.onFrame((dt) => { pair.dots.forEach((d, i) => d.update(dt, 0.5 * (i ? -1 : 1) * sI)); rodDots.update(dt, 0.5 * sI); });

  const slider = rangeCtl({ label: 'θ', min: 0, max: 180, step: 1, value: th, unit: '°', show: (v) => String(Math.round(v)), onInput: (v) => { th = Math.round(v); update(); statusNow(); } });
  slider.addEventListener('change', () => { soundForce(); });
  ctx.controls([
    { label: ic('play', 'Như đề: θ = 30°'), primary: true, onClick: () => goTo(DE.theta) },
    { label: ic('swap', 'Đổi chiều dòng điện'), onClick: () => { sI = -sI; wires(sI < 0); sfx.snap({ vol: 0.36 }); update(); statusNow(); shot(ctx, V(TX, RY + 0.25, TZ), { zoom: 0.5 }); } },
    { label: ic('magnetU', 'Đổi chiều B'), onClick: () => { sB = -sB; sfx.swap({ vol: 0.42 }); update(); statusNow(); shot(ctx, V(TX, RY + 0.25, TZ), { zoom: 0.62 }); ctx.info('Đổi chiều từ trường', 'Hai má cực đổi chỗ N ↔ S: B đổi chiều nên lực từ đổi chiều (độ lớn giữ nguyên).'); } },
    { label: ic('hand', 'Bàn tay trái: ẩn'), onClick: (b) => {
      showHand = !showHand; update(); if (showHand) shot(ctx, V(TX, RY + 0.7, TZ), { zoom: 0.48 }); b.innerHTML = ic('hand', `Bàn tay trái: ${showHand ? 'hiện' : 'ẩn'}`);
      if (showHand) ctx.info('Bàn tay trái', 'Lòng bàn tay đón đường sức (B xuyên vào lòng tay), bốn ngón theo chiều dòng điện (phần vuông góc với B), ngón cái choãi 90° chỉ chiều lực từ — thẳng đứng.');
    } },
    slider,
  ]);
  wireShort(ctx.page);
  update(); statusNow();
}

export const page35 = {
  title: 'Lực từ F = B·I·L·sinθ',
  caption: ['Hình 3.5. F = BIL·sinθ: thanh đồng trên mâm xoay giữa hai cực', 'Kéo θ hoặc bấm Như đề; đổi chiều I hoặc B; bật bàn tay trái'],
  html,
  scene,
};
