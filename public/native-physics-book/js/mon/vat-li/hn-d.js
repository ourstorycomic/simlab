// Chương 7 · trang 7.4: năng lượng liên kết riêng ε theo số khối A — độ bền hạt nhân; vì sao phân hạch và nhiệt hạch đều toả năng lượng.
// Mô hình: "sườn đồi" ε–A đùn khối trên bàn (đường đỉnh = đồ thị ε(A)), bảng lưới phía sau ghi trục ε; 10 hạt nhân (cụm bi thật, to theo A)
// ngồi trên đỉnh dải đúng vị trí A, độ cao ε. Đỉnh ở vùng sắt (Fe-56) — vùng bền nhất. Chạm vào hạt nhân → màn hình ghi W và ε.
// "Phân hạch": neutron bay vào U-235 → rung → vỡ thành Ba-141 + Kr-92 trượt lên sườn đồi; "Nhiệt hạch": D + T nhập lại → He-4 nhảy lên đỉnh nhọn + 1 n.
// Năng lượng toả ra Q = ΣW sau − ΣW trước (số từ bảng khối lượng hạt nhân tham khảo trong vl-core). Đường đỉnh giữa các điểm số liệu: đường cong
// trơn minh hoạ (công thức bán thực nghiệm), các hạt nhân đặt đúng ε tính từ khối lượng.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, NUCLIDES, epsOf, wOf } from './vl-core.js';
import { wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, flatText, shot, canvas2d, canvasTex, ball, decal, arrow } from './mem-kit.js';
import { HN, nucleus, hnSfx, flash, nucH, photon } from './hn-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';

const B0 = 0.07;
const X0 = -2.3, X1 = 2.3, AMAX = 245, YS = 0.14, RZ = 0.3, RD = 0.5, YB = B0 + 0.02;
// thang A giãn ở vùng nhẹ (0–30 chiếm 1,4 đơn vị) để các hạt nhân nhẹ không chồng lên nhau
const XL = 1.4;
const xA = (A) => (A <= 30 ? X0 + (A / 30) * XL : X0 + XL + ((A - 30) / (AMAX - 30)) * (X1 - X0 - XL));
const TICKS = [0, 10, 20, 30, 60, 100, 150, 200, 240];
const yE = (e) => YB + e * YS;
const SHOW = ['H-2', 'H-3', 'He-4', 'Li-7', 'C-12', 'O-16', 'Fe-56', 'Kr-92', 'Ba-141', 'U-235'];
// ε minh hoạ cho đường đỉnh (công thức bán thực nghiệm với Z ổn định), điểm nhẹ lấy theo số liệu
function semf(A) {
  const Z = A / (1.98 + 0.015 * A ** (2 / 3));
  const B = 15.75 * A - 17.8 * A ** (2 / 3) - (0.711 * Z * (Z - 1)) / A ** (1 / 3) - (23.7 * (A - 2 * Z) ** 2) / A;
  return B / A;
}
const LIGHT = [[1, 0], [2, 1.09], [3, 2.8], [4, 7.07], [5, 5.4], [6, 5.33], [7, 5.6], [9, 6.46], [12, 7.68], [14, 7.48], [16, 7.98], [20, 8.03]];
function epsCurve(A) {
  if (A <= 20) { for (let i = 0; i < LIGHT.length - 1; i++) { const [a0, e0] = LIGHT[i], [a1, e1] = LIGHT[i + 1]; if (A <= a1) return e0 + ((e1 - e0) * (A - a0)) / (a1 - a0); } }
  const k = Math.min(1, (A - 20) / 8);
  return (1 - k) * 8.03 + k * semf(A);
}

const html = `
<p class="lead">Hạt nhân có năng lượng liên kết lớn hơn có bền hơn không? Chưa chắc. Phải chia đều cho từng nucleon: <b>năng lượng liên kết riêng ε</b>.</p>

<h3>1. ε đặc trưng cho độ bền</h3>
${keybox('Năng lượng liên kết riêng', `
<div class="fx"><b>ε = W<sub>lk</sub>/A</b><span class="fx-note">(MeV/nucleon)</span></div>
<p>ε càng lớn → mỗi nucleon được giữ càng chặt → hạt nhân <b>càng bền</b>.</p>
<p>Các hạt nhân có A khoảng <b>50 – 80</b> (vùng sắt, niken) <b>bền nhất</b>, ε khoảng <b>8,8 MeV/nucleon</b>.</p>`)}
<p>Đồ thị ε theo A có dạng một sườn đồi: tăng nhanh ở các hạt nhân nhẹ, đạt đỉnh ở vùng sắt rồi giảm chậm về phía các hạt nhân nặng như urani (ε ≈ 7,6 MeV/nucleon).</p>

<h3>2. So sánh độ bền: dùng ε, không dùng W</h3>
<table class="vl-table">
<tr><th>Hạt nhân</th><th>W<sub>lk</sub> (MeV)</th><th>ε (MeV/nucleon)</th></tr>
<tr><td>${nucH(56, 26, 'Fe')}</td><td>≈ ${fix(wOf('Fe-56'), 0)}</td><td><b>≈ ${fix(epsOf('Fe-56'), 2)}</b></td></tr>
<tr><td>${nucH(235, 92, 'U')}</td><td><b>≈ ${fix(wOf('U-235'), 0)}</b></td><td>≈ ${fix(epsOf('U-235'), 2)}</td></tr>
</table>
<p>U-235 có W lớn hơn Fe-56 gần 4 lần (vì có nhiều nucleon hơn), nhưng ε nhỏ hơn → <b>U-235 kém bền hơn</b>.</p>

<h3>3. Vì sao phân hạch và nhiệt hạch đều toả năng lượng?</h3>
<ul>
  <li><b>Phân hạch</b>: hạt nhân <b>rất nặng</b> (U-235) vỡ thành hai hạt nhân trung bình — sản phẩm nằm cao hơn trên sườn đồi.</li>
  <li><b>Nhiệt hạch</b>: hai hạt nhân <b>rất nhẹ</b> (D, T) hợp thành He-4 — sản phẩm cũng nằm cao hơn.</li>
</ul>
<p>Cả hai đều tạo sản phẩm <b>bền hơn</b> (ε lớn hơn) → tổng năng lượng liên kết tăng → phần chênh lệch <b>toả ra</b>:</p>
<div class="fx"><b>Q = ΣW<sub>lk,sau</sub> − ΣW<sub>lk,trước</sub></b></div>

${predict({
  q: 'Hạt nhân nào sau đây bền vững nhất?',
  options: [`${nucH(4, 2, 'He')} (ε ≈ 7,07 MeV)`, `${nucH(56, 26, 'Fe')} (ε ≈ 8,79 MeV)`, `${nucH(235, 92, 'U')} (ε ≈ 7,59 MeV)`, `${nucH(2, 1, 'H')} (ε ≈ 1,09 MeV)`],
  answer: 'b', run: 'benNhat',
  explain: 'So năng lượng liên kết riêng: Fe-56 có ε lớn nhất (đỉnh sườn đồi) nên bền nhất.',
})}

${tf({
  stem: 'Dựa vào đồ thị năng lượng liên kết riêng theo số khối:',
  items: [
    { s: 'Hạt nhân có năng lượng liên kết càng lớn thì càng bền.', a: false, why: 'Phải so năng lượng liên kết riêng ε; U-235 có W lớn nhưng kém bền hơn Fe-56.' },
    { s: 'Các hạt nhân có số khối trong khoảng 50 – 80 là bền nhất.', a: true, why: 'Đỉnh đồ thị ở vùng sắt, niken, ε ≈ 8,8 MeV/nucleon.' },
    { s: 'Khi một hạt nhân rất nặng vỡ thành hai hạt nhân trung bình thì năng lượng liên kết riêng của các hạt tăng lên.', a: true, why: 'Sản phẩm phân hạch nằm gần đỉnh hơn → ε lớn hơn → toả năng lượng.' },
    { s: 'Phản ứng nhiệt hạch thu năng lượng vì tạo ra hạt nhân nặng hơn.', a: false, why: 'Sản phẩm (He-4) có ε lớn hơn hẳn D, T → phản ứng toả năng lượng (17,6 MeV).' },
  ],
})}

${teacher(`<p>Mười hạt nhân đặt đúng ε tính từ bảng khối lượng hạt nhân (m<sub>p</sub> = 1,00728 u, m<sub>n</sub> = 1,00866 u). Đường đỉnh giữa các điểm là đường cong trơn minh hoạ.
Phân hạch U-235 + n → Ba-141 + Kr-92 + 3n cho Q ≈ ${fix(wOf('Ba-141') + wOf('Kr-92') - wOf('U-235'), 0)} MeV ngay lúc vỡ; tính trung bình mỗi phân hạch toả khoảng 200 MeV (số dùng trong đề).</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- sườn đồi ε–A ---------- */
  const sh = new THREE.Shape();
  sh.moveTo(xA(1), YB);
  for (let A = 1; A <= AMAX; A += A < 24 ? 0.5 : 3) sh.lineTo(xA(A), yE(epsCurve(A)));
  sh.lineTo(xA(AMAX), YB); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: RD, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 4 });
  geo.translate(0, 0, RZ - RD / 2);
  const ridge = solid(geo, 0x2f8a8f, { crease: 70 }); ctx.add(ridge);
  // dải tô vùng bền nhất (A 50 – 80) trên mặt trước
  const band = new THREE.Mesh(new THREE.PlaneGeometry(xA(80) - xA(50), 1.25), new THREE.MeshBasicMaterial({ color: 0xffe07a, transparent: true, opacity: 0.22, depthWrite: false }));
  band.position.set((xA(50) + xA(80)) / 2, YB + 0.63, RZ + RD / 2 + 0.017); band.raycast = () => {}; ctx.add(band, { pop: false });
  // đế gỗ dưới sườn đồi
  const plinth = rbox(X1 - X0 + 0.3, 0.02, RD + 0.25, 0.01, P.wood); plinth.position.set(0, B0, RZ); ctx.add(plinth);

  /* ---------- bảng lưới phía sau ---------- */
  const BW = X1 - X0 + 0.3, BH = 1.45, BZ = RZ - RD / 2 - 0.12;
  const board = rbox(BW, BH, 0.04, 0.02, 0xf2e8d2); board.position.set(0, B0, BZ); ctx.add(board);
  const [bc, bg] = canvas2d(2048, Math.round((2048 * BH) / BW));
  {
    const W = bc.width, H = bc.height, px = (x) => ((x - (X0 - 0.15)) / BW) * W, py = (y) => H - ((y - B0) / BH) * H;
    bg.fillStyle = '#fbf4e2'; bg.fillRect(0, 0, W, H);
    for (let e = 0; e <= 9; e++) {
      bg.strokeStyle = e % 3 ? '#e5d9bd' : '#cdbf9c'; bg.lineWidth = e % 3 ? 2 : 3; bg.beginPath(); bg.moveTo(px(X0), py(yE(e))); bg.lineTo(px(X1), py(yE(e))); bg.stroke();
      bg.fillStyle = '#4a4f57'; bg.font = '700 34px "JetBrains Mono"'; bg.textAlign = 'right'; bg.textBaseline = 'middle'; bg.fillText(String(e), px(X0) - 10, py(yE(e)));
    }
    for (const A of TICKS) { bg.strokeStyle = '#e5d9bd'; bg.lineWidth = 2; bg.beginPath(); bg.moveTo(px(xA(A)), py(yE(0))); bg.lineTo(px(xA(A)), py(yE(9.2))); bg.stroke(); }
    bg.fillStyle = '#2a2d33'; bg.font = 'italic 800 42px "Be Vietnam Pro"'; bg.textAlign = 'left'; bg.fillText('ε (MeV/nucleon)', px(X0) + 14, py(yE(9.6)));
    bg.fillStyle = '#8a8f96'; bg.font = 'italic 600 28px "Be Vietnam Pro"'; bg.textAlign = 'center'; bg.fillText('(thang A giãn ở vùng A < 30)', px(xA(15)), py(yE(-0.0)) - 18);
    bg.fillStyle = '#9a7a1e'; bg.font = '800 38px "Be Vietnam Pro"'; bg.textAlign = 'center'; bg.fillText('BỀN NHẤT', px(xA(62)), py(yE(9.5)));
    bg.fillStyle = '#6b6f75'; bg.font = '700 32px "Be Vietnam Pro"';
    bg.fillText('← nhiệt hạch: hạt nhẹ hợp lại', px(xA(34)), py(yE(3.2)));
    bg.fillText('phân hạch: hạt nặng vỡ ra →', px(xA(170)), py(yE(3.2)));
  }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.04, BH - 0.04), new THREE.MeshBasicMaterial({ map: canvasTex(bc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.position.set(0, B0 + BH / 2, BZ + 0.021); face.raycast = () => {}; ctx.add(face, { pop: false });
  // trục A in trên bàn trước sườn đồi
  for (const A of TICKS) { const t = flatText(String(A), { h: 0.075, color: '#e9e4da', weight: 700 }); t.position.set(xA(A), B0 + 0.003, RZ + RD / 2 + 0.52); ctx.add(t, { pop: false }); }
  const tA = flatText('A (số khối)', { h: 0.08, color: '#e9e4da', weight: 800 }); tA.position.set(X1 - 0.35, B0 + 0.003, RZ + RD / 2 + 0.68); ctx.add(tA, { pop: false });

  /* ---------- các hạt nhân trên đỉnh ---------- */
  // mỗi hạt nhân đặt trên một cọc mảnh TRƯỚC mặt sườn đồi, tâm đúng độ cao ε (đặt trên đỉnh dải thì bị chính sườn đồi che — góp ý 2026-12-01)
  const ZF = RZ + RD / 2 + 0.16;
  const rOf = (A) => 0.022 + 0.0022 * Math.cbrt(A);
  const spots = {};
  const names = [];
  const pinGeo = new THREE.CylinderGeometry(0.006, 0.006, 1, 6).translate(0, 0.5, 0), pinMat = new THREE.MeshBasicMaterial({ color: 0x6b7078 });
  SHOW.forEach((id) => {
    const n = NUCLIDES[id], e = epsOf(id), r = rOf(n.A);
    const nu = nucleus({ Z: n.Z, N: n.A - n.Z, r, cap: 240 });
    const pos = Vc(xA(n.A), yE(e), ZF);
    nu.obj.position.copy(pos); ctx.add(nu.obj);
    const pin = new THREE.Mesh(pinGeo, pinMat); pin.position.set(pos.x, B0, ZF); pin.scale.y = Math.max(0.01, pos.y - nu.R - B0); pin.raycast = () => {}; ctx.add(pin, { pop: false });
    const foot = disc(0.03, 0.012, 0x6b7078, { seg: 12, crease: 0, shadow: false }); foot.position.set(pos.x, B0, ZF); ctx.add(foot, { pop: false });
    // vạch ngắn nối hạt nhân với đúng điểm trên đường đỉnh
    const tick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, ZF - RZ, 6).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffe07a })); tick.position.set(pos.x, yE(e), (ZF + RZ) / 2); tick.raycast = () => {}; ctx.add(tick, { pop: false });
    const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.09, nu.R * 1.2), 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    hit.position.copy(pos); ctx.add(hit, { pop: false });
    ctx.pick(hit, () => showNuc(id));
    spots[id] = { nu, pos, e, pin, tick };
    // tên in trên giấy ngay trước chân cọc
    const lab = flatText(`${n.sym}-${n.A}`, { h: 0.06, color: '#e9e4da', weight: 800 });
    const row2 = ['H-3', 'Li-7', 'O-16'].includes(id);              // vùng nhẹ chen chúc → nhãn so le hai hàng
    lab.position.set(xA(n.A), B0 + 0.003, ZF + (row2 ? 0.21 : 0.11));
    ctx.add(lab, { pop: false }); names.push(lab);
  });
  // neutron dùng cho hoạt cảnh
  const neutron = ball(0.03, HN.n); neutron.visible = false; ctx.add(neutron, { pop: false });
  // dấu năng lượng: vạch mức ε ban đầu (nét đứt vàng) + mũi tên đi lên tới mức ε của sản phẩm — xoá khi chạy hoạt cảnh mới
  const marks = new THREE.Group(); ctx.add(marks, { pop: false });
  const gold = new THREE.MeshBasicMaterial({ color: 0xe0a92a });
  function levelLine(x0, x1, e) {
    const n = Math.max(2, Math.round(Math.abs(x1 - x0) / 0.09));
    for (let i = 0; i < n; i += 1) { const a = x0 + ((x1 - x0) * (i + 0.15)) / n, b = x0 + ((x1 - x0) * (i + 0.65)) / n; const m = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, Math.abs(b - a), 6).rotateZ(Math.PI / 2), gold); m.position.set((a + b) / 2, yE(e), ZF + 0.02); m.raycast = () => {}; marks.add(m); }
  }
  function upArrow(x, e0, e1) {
    const a = arrow(0xe0a92a, { r: 0.022, head: 0.09 }); a.aim(Vc(x, yE(e0), ZF + 0.06), Vc(0, 1, 0), Math.max(0.05, yE(e1) - yE(e0) - 0.03)); marks.add(a); return a;
  }
  const clearMarks = () => { while (marks.children.length) marks.remove(marks.children[0]); };
  // vệt mờ phía sau hạt chuyển động (neutron)
  function trail(obj, hex = 0x9aa1a8, n = 6) {
    const pts = Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.5 })); m.raycast = () => {}; ctx.add(m, { pop: false }); return m; });
    const hist = [];
    return { step() { hist.unshift(obj.position.clone()); if (hist.length > n * 3) hist.pop(); pts.forEach((m, i) => { const q = hist[i * 3]; m.visible = !!q && obj.visible; if (q) { m.position.copy(q); m.scale.setScalar(1 - i / n); m.material.opacity = 0.5 * (1 - i / n); } }); }, remove() { pts.forEach((m) => ctx.remove(m)); } };
  }

  /* ---------- màn hình ---------- */
  // số đọc in trên giấy trước bàn (không đặt hộp màn hình che mặt trước sườn đồi)
  const card = paperCard(2.6, 0.62, { px: 1300, fig: { title: 'Đọc số', paint: (b) => { b.innerHTML = linesHTML([{ text: LN[0], big: true, color: '#c8553d' }, LN[1], LN[2]]); } } });
  card.obj.position.set(0.2, 0.003, 2.5); ctx.add(card.obj, { pop: false });
  const LN = ['', '', ''];
  const paintCard = () => card.draw((g, W, H) => {
    g.fillStyle = '#2a2d33'; g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('Đọc số', 40, 40);
    g.fillStyle = '#c8553d'; g.font = '800 64px "JetBrains Mono"'; g.fillText(LN[0], 40, 120);
    g.fillStyle = '#2a2d33'; g.font = '700 50px "JetBrains Mono"'; g.fillText(LN[1], 40, 205); g.fillText(LN[2], 40, 270);
  }, LN.join('|'));
  const mkL = (i) => ({ show(t) { LN[i] = t; paintCard(); } });
  const l1 = mkL(0), l2 = mkL(1), l3 = mkL(2);
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function showNuc(id, quiet = false) {
    const n = NUCLIDES[id];
    l1.show(`${n.sym}-${n.A}`); l2.show(`W = ${fix(wOf(id), wOf(id) > 100 ? 0 : 1)} MeV`); l3.show(`ε = ${fix(epsOf(id), 2)} MeV/nucleon`);
    const s = spots[id]; flash(ctx, ctx.group, s.pos, { color: '#fff1b0', size: 0.4, ms: 500 }); if (!quiet) sfx.pitchOf(epsOf(id) / 9, { vol: 0.7 });
    status(`${n.sym}-${n.A}: W = ${fix(wOf(id), 1)} MeV, ε = ${fix(epsOf(id), 2)} MeV/nucleon`, id === 'Fe-56' ? 'Đỉnh sườn đồi: ε lớn nhất → bền nhất.' : n.A > 80 ? 'Hạt nhân nặng: W lớn nhưng ε giảm dần → kém bền hơn vùng sắt.' : 'Hạt nhân nhẹ: ε còn nhỏ, có thể hợp lại thành hạt nhân bền hơn.');
  }
  let busy = false;
  const step = (n, h, t) => status(`${n}. ${h}`, t);
  async function fission() {
    busy = true; clearMarks();
    try {
      const U = spots['U-235'], Ba = spots['Ba-141'], Kr = spots['Kr-92'];
      const P0 = U.pos.clone();
      shot(ctx, P0.clone().add(Vc(-0.2, 0, 0)), { zoom: 0.5, hold: 0 });
      // 1. neutron chậm bay tới
      step(1, 'Một neutron chậm bay tới hạt nhân U-235', 'Neutron không mang điện nên không bị đẩy, lại gần được hạt nhân.');
      neutron.visible = true; const tr = trail(neutron); hnSfx.whoosh(false);
      const from = P0.clone().add(Vc(0.75, 0.45, 0.35));
      await ctx.tween(2200, (k) => { neutron.position.copy(from).lerp(P0, k); tr.step(); }, (k) => k);
      neutron.visible = false; tr.remove();
      // 2. hấp thụ → U-236 dao động
      U.nu.set(92, 144); if (ctx.alive) sfx.snap({ vol: 0.45 });
      step(2, 'U-235 hấp thụ neutron → U-236 ở trạng thái kích thích', 'Hạt nhân nhận thêm 1 neutron (thành 92 p + 144 n) và bắt đầu dao động mạnh.');
      for (let i = 0; i < 50; i++) { U.nu.wobble(0.2 + i * 0.02); await ctx.sleep(30); if (!ctx.alive) return; }
      // 3. dãn dài thành hình quả tạ
      step(3, 'Hạt nhân bị kéo dài thành hình quả tạ', 'Lực đẩy giữa các proton kéo hai đầu ra xa, phần "eo" ở giữa thắt lại…');
      await ctx.tween(1800, (k) => { U.nu.obj.scale.set(1 + 0.7 * k, 1 - 0.25 * k, 1 - 0.25 * k); U.nu.wobble(1.1); });
      U.nu.wobble(0);
      // 4. vỡ đôi + 3 neutron
      step(4, 'Vỡ đôi: Ba-141 + Kr-92 + 3 neutron', 'Hai mảnh bay ra hai phía, kèm 3 neutron mới. Năng lượng toả ra rất lớn.');
      U.nu.obj.visible = false; U.nu.obj.scale.setScalar(1);
      hnSfx.pop(1); flash(ctx, ctx.group, P0, { color: '#ffd27a', size: 1.5, ms: 1200 });
      const fr = [['Ba-141', Ba, -1], ['Kr-92', Kr, 1]].map(([id, sp, sd]) => {
        const n = NUCLIDES[id], m = nucleus({ Z: n.Z, N: n.A - n.Z, r: rOf(n.A) }); m.obj.position.copy(P0); ctx.add(m.obj, { pop: false }); return { m, sp, sd, A: n.A };
      });
      const ns = [0, 1, 2].map((i) => { const b = ball(0.03, HN.n); b.position.copy(P0); ctx.add(b, { pop: false }); return { b, t: trail(b), d: Vc(Math.cos(i * 2.1 + 0.9) * 0.6, 0.55, Math.sin(i * 2.1 + 0.9) * 0.6 + 0.3).normalize() }; });
      await ctx.tween(1600, (k) => {
        fr.forEach(({ m, sd }) => m.obj.position.copy(P0).add(Vc(sd * 0.32 * k, 0.1 * Math.sin(k * Math.PI), 0)));
        ns.forEach(({ b, t, d }) => { b.position.copy(P0).addScaledVector(d, k * 1.2); t.step(); });
      }, (k) => 1 - (1 - k) ** 2);
      ns.forEach(({ b, t }) => { ctx.remove(b); t.remove(); });
      await ctx.sleep(600);
      // 5. hai mảnh "leo" lên sườn đồi tới đúng vị trí A
      step(5, 'Hai mảnh nằm CAO hơn U-235 trên sườn đồi', 'Ba-141 và Kr-92 có năng lượng liên kết riêng lớn hơn → bền hơn. Vạch vàng nét đứt là mức ε của U-235; mũi tên vàng là phần ε tăng thêm.');
      shot(ctx, Vc(xA(165), yE(7.9), ZF), { zoom: 0.62, hold: 0 });
      const start = fr.map(({ m }) => m.obj.position.clone());
      await ctx.tween(3000, (k) => {
        fr.forEach(({ m, sp, A }, i) => {
          const a0 = 235 + (i ? 0.32 : -0.32) * 0, a = 235 + (A - 235) * k;
          const p = Vc(xA(a), yE(epsCurve(a)) + 0.12 * Math.sin(k * Math.PI), ZF);
          m.obj.position.copy(start[i]).lerp(p, Math.min(1, k * 1.4)); if (k > 0.7) m.obj.position.lerp(sp.pos, (k - 0.7) / 0.3); void a0;
        });
      }, (k) => k * k * (3 - 2 * k));
      fr.forEach(({ m, sp }) => { ctx.remove(m.obj); flash(ctx, ctx.group, sp.pos, { color: '#fff1b0', size: 0.5, ms: 500 }); });
      levelLine(xA(92) - 0.15, xA(235) + 0.1, epsOf('U-235'));
      upArrow(xA(141) + 0.12, epsOf('U-235'), epsOf('Ba-141'));
      upArrow(xA(92) + 0.12, epsOf('U-235'), epsOf('Kr-92'));
      const Q = wOf('Ba-141') + wOf('Kr-92') - wOf('U-235');
      l1.show(`Q ≈ ${fix(Q, 0)} MeV (toả)`); l2.show(`W: ${fix(wOf('U-235'), 0)} → ${fix(wOf('Ba-141') + wOf('Kr-92'), 0)} MeV`); l3.show(`ε: ${fix(epsOf('U-235'), 2)} → ${fix(epsOf('Kr-92'), 2)} · ${fix(epsOf('Ba-141'), 2)}`);
      if (ctx.alive) sfx.pitchOf(epsOf('Ba-141') / 9, { vol: 0.7 });
      step(6, `Phân hạch toả Q ≈ ${fix(Q, 0)} MeV`, `Tổng năng lượng liên kết tăng từ ${fix(wOf('U-235'), 0)} MeV lên ${fix(wOf('Ba-141') + wOf('Kr-92'), 0)} MeV; phần tăng thêm Q chính là năng lượng toả ra (trung bình mỗi phân hạch khoảng 200 MeV).`);
      U.nu.set(92, 143);
      await ctx.sleep(1200);
      U.nu.obj.visible = true; U.nu.obj.scale.setScalar(0.001);
      await ctx.tween(500, (k) => U.nu.obj.scale.setScalar(Math.max(0.001, k)));
      shot(ctx, Vc(0, 0.7, RZ), { zoom: 0.95, hold: 2500 });
    } finally { busy = false; }
  }
  async function fusion() {
    busy = true; clearMarks();
    try {
      const D = spots['H-2'], T = spots['H-3'], He = spots['He-4'];
      const meet = Vc(xA(10), yE(5.4), ZF + 0.3);
      shot(ctx, Vc(xA(5), yE(4), ZF), { zoom: 0.42, hold: 0 });
      const mk = (id) => { const n = NUCLIDES[id], m = nucleus({ Z: n.Z, N: n.A - n.Z, r: rOf(n.A) }); m.obj.position.copy(spots[id].pos); ctx.add(m.obj, { pop: false }); spots[id].nu.obj.visible = false; return m; };
      const d = mk('H-2'), t = mk('H-3');
      // 1. bay tới vị trí gặp nhau
      step(1, 'Hai hạt nhân nhẹ D và T (nhiên liệu rất nóng)', 'Ở nhiệt độ hàng chục – hàng trăm triệu độ, chúng chuyển động rất nhanh.');
      const dA = meet.clone().add(Vc(-0.45, 0, 0)), tA = meet.clone().add(Vc(0.45, 0, 0));
      await ctx.tween(1500, (k) => { d.obj.position.copy(D.pos).lerp(dA, k); t.obj.position.copy(T.pos).lerp(tA, k); }, (k) => k * (2 - k));
      // 2. lao vào nhau, chậm lại vì lực đẩy
      step(2, 'Lao vào nhau… bị lực đẩy điện hãm lại', 'Cả hai đều mang điện dương nên đẩy nhau (mũi tên đỏ). Chỉ khi đủ nhanh chúng mới vượt qua được.');
      const rA = arrow(0xc8553d, { r: 0.012, head: 0.06 }), rB = arrow(0xc8553d, { r: 0.012, head: 0.06 }); marks.add(rA, rB);
      hnSfx.whoosh(true);
      await ctx.tween(2200, (k) => {
        const gap = 0.45 * (1 - k) + 0.05;
        d.obj.position.copy(meet).add(Vc(-gap, 0, 0)); t.obj.position.copy(meet).add(Vc(gap, 0, 0));
        const L = 0.06 + 0.25 * k;
        rA.aim(d.obj.position.clone().add(Vc(-d.R, 0.12, 0)), Vc(-1, 0, 0), L); rB.aim(t.obj.position.clone().add(Vc(t.R, 0.12, 0)), Vc(1, 0, 0), L);
      }, (k) => 1 - (1 - k) ** 3);
      marks.remove(rA, rB);
      // 3. chạm nhau, nhập lại
      step(3, 'Chạm nhau: lực hạt nhân kéo chúng nhập lại', 'Khi đã sát nhau (~10⁻¹⁵ m), lực hạt nhân rất mạnh thắng lực đẩy: 2 proton + 3 neutron nhập thành một khối.');
      ctx.remove(d.obj); ctx.remove(t.obj);
      hnSfx.fuse(); flash(ctx, ctx.group, meet, { color: '#ffd27a', size: 1.2, ms: 1100 });
      const c5 = nucleus({ Z: 2, N: 3, r: rOf(5) }); c5.obj.position.copy(meet); ctx.add(c5.obj, { pop: false });
      for (let i = 0; i < 40; i++) { c5.wobble(0.6); await ctx.sleep(30); if (!ctx.alive) return; }
      ctx.remove(c5.obj);
      // 4. tách He-4 + neutron
      step(4, 'Bắn ra 1 neutron, còn lại hạt nhân He-4', 'Neutron mang đi phần lớn năng lượng toả ra (17,6 MeV mỗi phản ứng).');
      const he = nucleus({ Z: 2, N: 2, r: rOf(4) }); he.obj.position.copy(meet); ctx.add(he.obj, { pop: false });
      const n1 = ball(0.03, HN.n); n1.position.copy(meet); ctx.add(n1, { pop: false }); const t1 = trail(n1);
      const ph = photon(HN.gamma, { len: 0.28 }); ph.position.copy(meet); ctx.add(ph, { pop: false });
      await ctx.tween(1600, (k) => { n1.position.copy(meet).add(Vc(1.0 * k, 0.45 * k, 0.35 * k)); t1.step(); ph.position.copy(meet).add(Vc(-0.15 * k, 0.8 * k, 0.2 * k)); }, (k) => k);
      ctx.remove(n1); t1.remove(); ctx.remove(ph);
      // 5. He-4 lên đỉnh nhọn
      step(5, 'He-4 nằm trên đỉnh nhọn, cao hơn hẳn D và T', 'Vạch vàng nét đứt: mức ε của D và của T; mũi tên vàng: ε tăng lên khi tạo thành He-4.');
      await ctx.tween(2000, (k) => { he.obj.position.copy(meet).lerp(He.pos, k); he.obj.position.y += Math.sin(k * Math.PI) * 0.18; }, (k) => k * k * (3 - 2 * k));
      ctx.remove(he.obj); flash(ctx, ctx.group, He.pos, { color: '#fff1b0', size: 0.5, ms: 500 });
      [D, T].forEach((s) => { s.nu.obj.visible = true; });
      levelLine(xA(1.2), xA(4.6), epsOf('H-2')); levelLine(xA(2.3), xA(4.6), epsOf('H-3'));
      upArrow(xA(4) + 0.11, epsOf('H-2'), epsOf('He-4'));
      const Q = wOf('He-4') - wOf('H-2') - wOf('H-3');
      l1.show(`Q ≈ ${fix(Q, 1)} MeV (toả)`); l2.show(`W: ${fix(wOf('H-2') + wOf('H-3'), 1)} → ${fix(wOf('He-4'), 1)} MeV`); l3.show(`ε: ${fix(epsOf('H-2'), 2)} · ${fix(epsOf('H-3'), 2)} → ${fix(epsOf('He-4'), 2)}`);
      if (ctx.alive) sfx.pitchOf(epsOf('He-4') / 9, { vol: 0.7 });
      step(6, `Nhiệt hạch toả Q ≈ ${fix(Q, 1)} MeV`, `Tổng năng lượng liên kết tăng từ ${fix(wOf('H-2') + wOf('H-3'), 1)} MeV lên ${fix(wOf('He-4'), 1)} MeV; phần tăng thêm là năng lượng toả ra.`);
      await ctx.sleep(1500);
      shot(ctx, Vc(0, 0.7, RZ), { zoom: 0.95, hold: 2500 });
    } finally { busy = false; }
  }
  ctx.controls([
    { label: ic('split', 'Phân hạch U-235'), primary: true, onClick: () => { if (!busy) fission(); } },
    { label: ic('merge', 'Nhiệt hạch D + T'), onClick: () => { if (!busy) fusion(); } },
    { label: ic('scale', 'So sánh U-235 và Fe-56'), onClick: () => {
      if (busy) return;
      shot(ctx, Vc(xA(140), yE(8.2), RZ), { zoom: 0.65, hold: 5000 });
      l1.show('Fe-56 ↔ U-235'); l2.show(`W ${fix(wOf('Fe-56'), 0)} ↔ ${fix(wOf('U-235'), 0)} MeV`); l3.show(`ε ${fix(epsOf('Fe-56'), 2)} ↔ ${fix(epsOf('U-235'), 2)}`);
      flash(ctx, ctx.group, spots['Fe-56'].pos, { size: 0.5 }); flash(ctx, ctx.group, spots['U-235'].pos, { size: 0.5 }); hnSfx.select(700);
      status('W lớn chưa chắc bền hơn', `U-235 có W ≈ ${fix(wOf('U-235'), 0)} MeV lớn gấp gần 4 lần Fe-56 (${fix(wOf('Fe-56'), 0)} MeV) nhưng ε nhỏ hơn (${fix(epsOf('U-235'), 2)} < ${fix(epsOf('Fe-56'), 2)}) → U-235 kém bền hơn. Trên sườn đồi: Fe-56 ở đỉnh, U-235 thấp hơn.`);
    } },
  ]);
  ctx.runs.benNhat = async () => {
    clearMarks(); shot(ctx, spots['Fe-56'].pos.clone(), { zoom: 0.55, hold: 4000 }); showNuc('Fe-56');
    ctx.info('Kiểm tra', `Fe-56 nằm ở <b>đỉnh</b> sườn đồi: ε ≈ ${fix(epsOf('Fe-56'), 2)} MeV/nucleon, lớn nhất trong bốn hạt nhân → bền nhất.`);
  };
  ctx.onFrame((dt) => { Object.values(spots).forEach((s, i) => { s.nu.obj.rotation.y += Math.min(dt, 0.05) * (0.2 + i * 0.02); }); });
  wireShort(ctx.page);
  showNuc('Fe-56', true);
  status('Đồ thị năng lượng liên kết riêng theo số khối', 'Mỗi hạt nhân đứng trên cọc trước sườn đồi, ở đúng độ cao ε của nó (vạch vàng chỉ điểm trên đường đỉnh). Chạm vào một hạt nhân để đọc W và ε; bấm Phân hạch / Nhiệt hạch để xem sản phẩm leo lên cao hơn.');
}

export const page74 = {
  title: 'Năng lượng liên kết riêng',
  caption: ['Hình 7.4. Sườn đồi năng lượng liên kết riêng ε theo A', 'Chạm hạt nhân; Phân hạch; Nhiệt hạch'],
  html,
  scene,
};
