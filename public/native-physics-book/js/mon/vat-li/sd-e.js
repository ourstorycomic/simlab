// Chương 6 · trang 6.5: xác định chiều E, B, v (Dạng 4) — tam diện thuận E → B → v (E × B cùng hướng v), quy tắc bàn tay phải.
// Hướng địa lí → trục cảnh: Lên = +y, Đông = +x, Bắc = −z (vào trong trang), Nam = +z, Tây = −x. Kiểm tra: (+x) × (−z) = +y ✓ (Đông × Bắc = Lên).
// Bàn tay phải (fist của mem-kit): ngón cái theo v, bốn ngón khum quay từ E sang B. Mọi kết quả lấy từ vl-core (bFromEV).
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { bFromEV, GEO } from './vl-core.js';
import { fig2d, arrow2d, INK2D } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, disc, ball, solid, arrow, tagPill, fist, compass, canvas2d, canvasTex, shot } from './mem-kit.js';
import { SD, paperCard } from './sd-kit.js';
import { kvHTML, linesHTML } from '../../engine/fig-dom.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const DIRS = ['Lên', 'Xuống', 'Đông', 'Tây', 'Bắc', 'Nam'];
/** vectơ địa lí [Đông, Bắc, Lên] → vectơ cảnh (x, y, z) */
// hoa gió xoay ROT quanh trục đứng để Bắc chếch về phía sau – trái, Đông chếch sau – phải: ba vectơ không chồng nhau khi nhìn từ phía trước
const ROT = 0.7;
const toScene = (n) => { const g = GEO[n]; return new THREE.Vector3(g[0], g[2], -g[1]).applyAxisAngle(new THREE.Vector3(0, 1, 0), ROT); };
const perp = (v) => DIRS.filter((d) => GEO[d].reduce((s, c, i) => s + c * GEO[v][i], 0) === 0);

function drawFig(cv, { v, E, B }) {
  const W = 560, H = 230, g = fig2d(cv, W, H);
  // phối cảnh: Đông → phải, Bắc → xiên lên trái, Lên → lên
  const P2 = (n) => { const a = GEO[n]; return [a[0] * 90 - a[1] * 52, -a[2] * 90 + a[1] * 34]; };
  const O = [170, 128];
  g.setLineDash([4, 4]); g.strokeStyle = '#b9ae99'; g.lineWidth = 1;
  ['Đông', 'Bắc', 'Lên'].forEach((n) => { const [x, y] = P2(n); g.beginPath(); g.moveTo(O[0] - x, O[1] - y); g.lineTo(O[0] + x, O[1] + y); g.stroke(); });
  g.setLineDash([]);
  g.font = '600 12px "Be Vietnam Pro"'; g.fillStyle = '#8a7c63'; g.textAlign = 'center';
  ['Đông', 'Tây', 'Bắc', 'Nam', 'Lên', 'Xuống'].forEach((n) => { const [x, y] = P2(n); g.fillText(n, O[0] + x * 1.2, O[1] + y * 1.2 + 4); });
  [[v, '#3f8a4f', 'v'], [E, '#c8553d', 'E'], [B, '#2f5a9a', 'B']].filter(([n]) => GEO[n]).forEach(([n, col, lab]) => {
    const [x, y] = P2(n); arrow2d(g, O[0], O[1], O[0] + x * 0.95, O[1] + y * 0.95, col, 3);
    g.fillStyle = col; g.font = 'italic 800 17px "Be Vietnam Pro"'; g.fillText(lab, O[0] + x * 0.75 + 12, O[1] + y * 0.75 - 6);
  });
  g.textAlign = 'left'; g.fillStyle = INK2D; g.font = '700 15px "Be Vietnam Pro"';
  g.fillText(`v hướng ${v}`, 340, 70); g.fillText(`E hướng ${E}`, 340, 100);
  g.fillStyle = '#2f5a9a'; g.fillText(`→ B hướng ${B}`, 340, 134);
  g.fillStyle = INK2D; g.font = '600 13px "Be Vietnam Pro"'; g.fillText('E × B cùng hướng v (tam diện thuận)', 340, 170);
}

const html = `
<p class="lead">Đề thi hay cho biết chiều truyền sóng và chiều của một vectơ (E hoặc B) tại một điểm, rồi hỏi chiều của vectơ còn lại.
Chỉ cần nhớ một điều: <b>E, B, v theo thứ tự đó tạo thành tam diện thuận</b>.</p>

<h3>1. Tam diện thuận E → B → v</h3>
${keybox('Quy tắc', `
<p>Tại mỗi điểm, E, B và v <b>đôi một vuông góc</b>, theo thứ tự E → B → v tạo thành <b>tam diện thuận</b>: <b>E × B cùng hướng v</b>.</p>
<p><b>Quy tắc bàn tay phải:</b> khum bốn ngón tay phải sao cho chúng <b>quay từ E sang B</b> (quay góc 90°), thì <b>ngón cái</b> chỉ chiều truyền sóng <b>v</b>.</p>`)}
<p>Khi biết hai vectơ và cần tìm vectơ thứ ba, ta xoay vòng thứ tự E → B → v → E:</p>
<div class="fx"><b>v = E × B</b><b>B = v × E</b><b>E = B × v</b></div>
<p>Với các hướng địa lí, dùng hệ thuận <b>Đông × Bắc = Lên</b> (giống x × y = z), rồi suy ra: Bắc × Lên = Đông, Lên × Đông = Bắc. Đổi thứ tự hai vectơ thì kết quả đổi chiều.</p>

<h3>2. Ví dụ (Dạng 4)</h3>
<p>Sóng điện từ truyền thẳng đứng <b>hướng lên</b>. Tại một điểm, E hướng về phía <b>Đông</b>. Khi đó B hướng về đâu?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Cần E × B hướng Lên, với E hướng Đông.</div>
<div>Đông × Bắc = Lên → B hướng về phía <b>Bắc</b>.</div>
<div>Kiểm tra bằng bàn tay phải: ngón cái chỉ lên, bốn ngón khum quay từ Đông sang Bắc ✓</div>
</div>
<figure class="vl-fig">
  <canvas id="sd-e-fig" style="width:100%;aspect-ratio:560/230;display:block"></canvas>
  <figcaption><b>Hình 6.5a.</b> Ba vectơ E, B, v tại một điểm — vẽ theo trường hợp đang đặt trên mô hình.</figcaption>
</figure>
<p><b>Bẫy hay gặp:</b> dùng nhầm bàn tay trái, hoặc khum ngón từ B sang E (ra chiều ngược lại). Một lỗi khác là đặt E và B song song: chúng luôn vuông góc với nhau và với v.</p>

${predict({
  q: 'Sóng điện từ truyền thẳng đứng hướng lên. Tại một điểm E hướng về phía Đông. B tại điểm đó hướng về',
  options: ['phía Tây', 'phía Bắc', 'phía Nam', 'hướng lên'],
  answer: 'b', run: 'nhuDe',
  explain: 'E × B phải hướng lên; Đông × Bắc = Lên nên B hướng về phía Bắc.',
})}

${tf({
  stem: 'Một sóng điện từ truyền theo phương ngang, hướng về phía Bắc. Tại điểm M, E hướng thẳng đứng lên trên.',
  items: [
    { s: 'Tại M, B có phương thẳng đứng.', a: false, why: 'B vuông góc với cả E (thẳng đứng) và v (hướng Bắc) nên B nằm ngang theo phương Đông – Tây.' },
    { s: 'Tại M, B hướng về phía Đông.', a: true, why: 'B = v × E = Bắc × Lên = Đông.' },
    { s: 'Nếu E đổi chiều (hướng xuống) thì B cũng đổi chiều (hướng Tây).', a: true, why: 'Bắc × Xuống = Tây; E và B cùng pha nên cùng đổi chiều.' },
    { s: 'E, B, v theo thứ tự đó tạo thành tam diện nghịch.', a: false, why: 'E → B → v tạo thành tam diện THUẬN: E × B cùng hướng v.' },
  ],
})}

${teacher(`<p>Trên mô hình, hoa gió được xoay chếch để ba vectơ không chồng lên nhau khi nhìn từ phía trước: Bắc chếch về phía sau – trái, Đông chếch về phía sau – phải, Lên là phương thẳng đứng; la bàn bên phải giúp học sinh định hướng.
Bàn tay phải hiện bằng nút "Bàn tay phải": ngón cái theo v, cung vàng chỉ chiều khum ngón từ E sang B. Chế độ "Hỏi" ẩn B để học sinh tự đoán trước.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  // bàn la bàn gỗ in hoa gió
  const RX = -0.35, RZ = 0.45, RR = 1.15;
  const rose = new THREE.Group(); rose.position.set(RX, B0, RZ);
  rose.add(disc(RR, 0.07, P.wood, { seg: 64, bevel: 0.02 }));
  const [c, g] = canvas2d(1024, 1024);
  g.fillStyle = '#ead9b5'; g.beginPath(); g.arc(512, 512, 506, 0, 7); g.fill();
  g.strokeStyle = '#8a6a44'; g.lineWidth = 6; g.beginPath(); g.arc(512, 512, 470, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.arc(512, 512, 330, 0, 7); g.stroke();
  for (let i = 0; i < 72; i++) { const a = (i / 72) * Math.PI * 2, l = i % 9 === 0 ? 34 : 14; g.lineWidth = i % 9 === 0 ? 4 : 2; g.beginPath(); g.moveTo(512 + 470 * Math.sin(a), 512 - 470 * Math.cos(a)); g.lineTo(512 + (470 - l) * Math.sin(a), 512 - (470 - l) * Math.cos(a)); g.stroke(); }
  // sao 8 cánh
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2, L = i % 2 ? 230 : 330, w = i % 2 ? 34 : 52;
    [-1, 1].forEach((s) => { g.fillStyle = s > 0 ? (i % 2 ? '#b58f5e' : '#7a5530') : (i % 2 ? '#d9bb8a' : '#c49a62'); g.beginPath(); g.moveTo(512, 512); g.lineTo(512 + L * Math.sin(a), 512 - L * Math.cos(a)); g.lineTo(512 + w * Math.sin(a + s * Math.PI / 2), 512 - w * Math.cos(a + s * Math.PI / 2)); g.closePath(); g.fill(); });
  }
  g.fillStyle = '#3a2a1a'; g.font = '800 64px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  [['BẮC', 0], ['ĐÔNG', 90], ['NAM', 180], ['TÂY', 270]].forEach(([t, deg]) => { const a = (deg * Math.PI) / 180; g.save(); g.translate(512 + 400 * Math.sin(a), 512 - 400 * Math.cos(a)); g.rotate(ROT); g.fillText(t, 0, 0); g.restore(); });
  const top = new THREE.Mesh(new THREE.CircleGeometry(RR - 0.03, 64), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.072; top.raycast = () => {}; rose.add(top);
  rose.rotation.y = ROT;
  ctx.add(rose);
  // trụ mica giữ điểm O
  const OY = B0 + 0.95, O = Vc(RX, OY, RZ);
  const rod = disc(0.025, OY - B0 - 0.07 - 0.03, P.acrylic, { seg: 14, opacity: 0.45, crease: 0 }); rod.material.depthWrite = false; rod.position.set(RX, B0 + 0.07, RZ); ctx.add(rod, { pop: false });
  const oBall = ball(0.04, 0xd9a441); oBall.position.copy(O); ctx.add(oBall);
  // ba vectơ + nhãn
  const L = 0.8;
  const aV = arrow(SD.V, { r: 0.03, head: 0.13 }), aE = arrow(SD.E, { r: 0.03, head: 0.13 }), aB = arrow(SD.B, { r: 0.03, head: 0.13 });
  [aV, aE, aB].forEach((a) => ctx.add(a, { pop: false }));
  const tV = tagPill('v', O, null, { h: 0.13, color: '#3f8a4f' }), tE = tagPill('E', O, null, { h: 0.13, color: '#c8553d' }), tB = tagPill('B', O, null, { h: 0.13, color: '#2f5a9a' });
  [tV, tE, tB].forEach((t) => ctx.add(t.obj, { pop: false }));
  // cung chỉ chiều khum ngón (từ E sang B)
  const arcG = new THREE.Group(); ctx.add(arcG, { pop: false });
  const arcMat = new THREE.MeshBasicMaterial({ color: 0xd9a441 });
  let arcMesh = null, arcHead = null;
  // bàn tay phải
  const hand = new THREE.Group(); const fh = fist(0.035); fh.scale.setScalar(0.95); hand.add(fh); hand.visible = false; ctx.add(hand, { pop: false });
  // la bàn thật bên phải để định hướng Bắc
  const cp = compass(0.24); cp.obj.position.set(1.95, B0, 1.05); cp.aim(-Math.sin(ROT), -Math.cos(ROT)); cp.snap(); ctx.add(cp.obj);
  const cpTag = tagPill('La bàn: kim đỏ chỉ Bắc', Vc(1.95, 0.75, 1.05), Vc(1.95, B0 + 0.08, 0.83), { h: 0.11 }); ctx.add(cpTag.obj, { pop: false });
  // bảng kết quả in trên giấy trước bàn
  const card = paperCard(2.6, 0.62, { px: 1100, fig: { title: 'Ba vectơ của sóng điện từ', paint: (b) => {
    b.innerHTML = kvHTML([['Tốc độ truyền sóng v', v, '#3f8a4f'], ['Điện trường E', E, '#c8553d'], ['Từ trường B = v × E', hide ? '?' : B, '#2f5a9a']])
      + '<div class="fig-note">Tam diện thuận: E × B cùng hướng v · Đông × Bắc = Lên</div>';
  } } });
  card.obj.position.set(0.2, 0.003, 2.42); ctx.add(card.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let v = 'Lên', E = 'Đông', B = bFromEV(E, v), hide = false;
  const cur = { v: toScene(v), E: toScene(E), B: toScene(B) };
  const fig = ctx.page.querySelector('#sd-e-fig');
  function drawCard() {
    card.draw((g2, W, H) => {
      g2.fillStyle = '#2a2d33'; g2.font = '700 44px "Be Vietnam Pro"'; g2.textAlign = 'left'; g2.textBaseline = 'middle';
      g2.fillStyle = '#3f8a4f'; g2.fillText(`v: ${v}`, 40, H * 0.32);
      g2.fillStyle = '#c8553d'; g2.fillText(`E: ${E}`, 330, H * 0.32);
      g2.fillStyle = '#2f5a9a'; g2.fillText(`B = v × E: ${hide ? '?' : B}`, 620, H * 0.32);
      g2.fillStyle = '#5a5e64'; g2.font = '600 32px "Be Vietnam Pro"'; g2.fillText('Tam diện thuận: E × B cùng hướng v   ·   Đông × Bắc = Lên', 40, H * 0.75);
    }, `${v}|${E}|${B}|${hide}`);
  }
  function setArc(eDir, bDir) {
    if (arcMesh) { arcG.remove(arcMesh); arcG.remove(arcHead); arcMesh.geometry.dispose(); }
    const r = 0.42, pts = [];
    for (let i = 0; i <= 24; i++) { const a = (i / 24) * (Math.PI / 2) * 0.86 + 0.1; pts.push(O.clone().addScaledVector(eDir, r * Math.cos(a)).addScaledVector(bDir, r * Math.sin(a))); }
    const cv = new THREE.CatmullRomCurve3(pts);
    arcMesh = new THREE.Mesh(new THREE.TubeGeometry(cv, 32, 0.014, 8), arcMat); arcMesh.raycast = () => {};
    arcHead = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 14), arcMat); arcHead.position.copy(cv.getPointAt(1)); arcHead.quaternion.setFromUnitVectors(Vc(0, 1, 0), cv.getTangentAt(1));
    arcG.add(arcMesh, arcHead);
  }
  function place() {
    aV.aim(O, cur.v, L); aE.aim(O, cur.E, L); aB.aim(O, cur.B, L);
    tV.at(O.clone().addScaledVector(cur.v, L + 0.14)); tE.at(O.clone().addScaledVector(cur.E, L + 0.14)); tB.at(O.clone().addScaledVector(cur.B, L + 0.14));
    aB.visible = tB.obj.visible = !hide;
    setArc(cur.E, cur.B); arcG.visible = !hide;
    // bàn tay: ngón cái (trục +y của fist) theo v, đặt lùi về phía ngược v để không che gốc ba vectơ
    hand.quaternion.setFromUnitVectors(Vc(0, 1, 0), cur.v);
    // xoay quanh trục v để mu bàn tay quay về phía người xem nhiều nhất
    const q = new THREE.Quaternion(), view = Vc(0, 0.4, 1).normalize(); let best = 0, bestK = -9;
    for (let k = 0; k < 12; k++) { q.setFromAxisAngle(cur.v, (k / 12) * Math.PI * 2); const side = Vc(0, 0, 1).applyQuaternion(hand.quaternion).applyQuaternion(q); const d = side.dot(view); if (d > bestK) { bestK = d; best = k; } }
    hand.quaternion.premultiply(q.setFromAxisAngle(cur.v, (best / 12) * Math.PI * 2));
    hand.position.copy(O).addScaledVector(cur.v, -0.42);
    drawCard();
    if (fig) drawFig(fig, { v, E, B: hide ? '?' : B });
  }
  async function animTo(nv, nE) {
    sfx.select(560 + 80 * DIRS.indexOf(nv));
    v = nv; E = nE; B = bFromEV(E, v);
    const from = { v: cur.v.clone(), E: cur.E.clone(), B: cur.B.clone() }, to = { v: toScene(v), E: toScene(E), B: toScene(B) };
    const qa = new THREE.Quaternion(), slerp = (a, b, k) => { qa.setFromUnitVectors(a, b); return a.clone().applyQuaternion(new THREE.Quaternion().slerp(qa, k)); };
    await ctx.tween(600, (k) => { ['v', 'E', 'B'].forEach((n) => { const a = from[n], b = to[n]; cur[n] = a.dot(b) < -0.999 ? (k < 0.5 ? a.clone() : b.clone()) : slerp(a, b, k); }); place(); });
    Object.assign(cur, to); place();
  }
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const explain = () => status(`v ${v}, E ${E} → B ${B}`, `B = v × E = ${v} × ${E} = ${B}. Kiểm tra: E × B = ${E} × ${B} = ${v} ✓ (tam diện thuận).`);
  let busy = false;
  const go = async (fn) => { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } };
  let handBtn;
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: v Lên, E Đông'), primary: true, onClick: () => go(async () => { hide = false; await animTo('Lên', 'Đông'); shot(ctx, O, { zoom: 0.55, hold: 3500 }); explain(); ctx.info('Như đề (Dạng 4)', 'Cần E × B hướng Lên, E hướng Đông. Đông × Bắc = Lên → B hướng về phía <b>Bắc</b>.'); }) },
    { label: ic('rotate', 'Đổi v'), onClick: () => go(async () => { const nv = DIRS[(DIRS.indexOf(v) + 1) % 6]; const ps = perp(nv); const nE = ps.includes(E) ? E : ps[0]; await animTo(nv, nE); if (!hide) explain(); else status(`v ${v}, E ${E} → B hướng nào?`, 'Dùng bàn tay phải rồi bấm "Hiện B".'); }) },
    { label: ic('rotate', 'Đổi E'), onClick: () => go(async () => { const ps = perp(v); await animTo(v, ps[(ps.indexOf(E) + 1) % ps.length]); if (!hide) explain(); else status(`v ${v}, E ${E} → B hướng nào?`, 'Dùng bàn tay phải rồi bấm "Hiện B".'); }) },
    { label: ic('hand', 'Bàn tay phải'), onClick: () => { hand.visible = !hand.visible; if (hand.visible) fx.appear({ vol: 0.45 }); else fx.vanish({ vol: 0.45 }); handBtn.innerHTML = ic('hand', hand.visible ? 'Ẩn bàn tay' : 'Bàn tay phải'); if (hand.visible) { shot(ctx, O.clone().addScaledVector(cur.v, -0.2), { zoom: 0.5, hold: 3500 }); status('Bàn tay phải: ngón cái theo v', 'Bốn ngón khum quay từ E sang B (cung vàng). Đổi v hoặc E, bàn tay xoay theo.'); } } },
    { label: ic('eye', 'Hỏi: B hướng nào?'), onClick: () => { hide = !hide; place(); if (hide) fx.vanish({ vol: 0.45 }); else fx.appear({ vol: 0.45 }); if (hide) status(`v ${v}, E ${E} → B hướng nào?`, 'Tự xác định bằng tam diện thuận hoặc bàn tay phải, rồi bấm lại nút này để hiện B.'); else { shot(ctx, O, { zoom: 0.55, hold: 3000 }); explain(); } } },
  ]);
  handBtn = btns[3];
  ctx.runs.nhuDe = () => go(async () => {
    hide = true; place(); await animTo('Lên', 'Đông');
    hand.visible = true; handBtn.innerHTML = ic('hand', 'Ẩn bàn tay');
    shot(ctx, O, { zoom: 0.5, hold: 5000 });
    await ctx.sleep(1500); hide = false; place();
    if (!ctx.alive) return;
    ctx.info('Kiểm tra', 'Ngón cái tay phải chỉ lên (v); bốn ngón khum quay từ Đông (E) sang <b>Bắc</b>. Vậy B hướng về phía Bắc.');
  });
  void solid;
  ctx.onFrame((dt) => cp.update(dt));
  place();
  status('Sóng truyền thẳng đứng hướng lên (v), E hướng Đông', `B hướng ${B}. Đọc hướng trên hoa gió in trên bàn (la bàn bên phải chỉ Bắc). Bấm "Bàn tay phải", "Đổi v", "Đổi E" hoặc chế độ "Hỏi".`);
}

export const page65 = {
  title: 'Chiều của E, B và v',
  caption: ['Hình 6.5. Ba vectơ E, B, v trên bàn la bàn', 'Như đề; đổi v, đổi E; bàn tay phải; chế độ hỏi'],
  html,
  scene,
};
