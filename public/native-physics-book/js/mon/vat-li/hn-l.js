// Chương 7 · trang 7.12: độ phóng xạ H = λN (Bq, Ci), đổi λ ra s⁻¹ (Dạng 11); định tuổi bằng C-14 (Dạng 12). Hai trạm, mỗi lần một trạm:
// A · bàn đo tuổi: hộp đếm có thành chì, ống đếm Geiger trên tay quay xoay qua lại giữa hai đĩa mẫu — lát gỗ tươi (vân năm) và mảnh gỗ cổ
//     (từ hố khai quật nhỏ phía sau). Máy đếm kêu tách theo đúng tỉ lệ H/H₀; thanh trượt tỉ lệ H/H₀ của mẫu cổ → tuổi t = T·log₂(H₀/H).
//     Đồ thị in giấy H/H₀ – t của C-14 (T = 5730 năm) có điểm đánh dấu mẫu.
// B · lọ 1 g Ra-226 trong hộp chì mở nắp trên cân; máy đo độ phóng xạ đọc H (Bq, Ci); hạt bắn ra liên tục (tượng trưng); thanh trượt khối lượng m.
//     Giấy trước bàn: các bước tính λ, N, H (số từ vl-core).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, ageFrom, remainFrac, decayConst, nucleiCount, activityOfMass, YEAR_S, CI_BQ } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot, canvas2d, canvasTex, stripChart, routeWire, lcdPlate } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { HN, leadPig, geiger, displayBox, hnSfx, nucH, trefoilDecal, ballSet, flash } from './hn-kit.js';

const B0 = 0.07;
const T14 = 5730, TRA = 1600;
const age10 = (r) => Math.round(ageFrom(r, T14) / 10) * 10;      // tuổi làm tròn tới hàng chục năm như lời giải
const CPM0 = 60;                                    // số đếm mẫu tươi (xung/phút, minh hoạ)

const html = `
<p class="lead">Không thể đếm từng hạt nhân trong mẫu, nhưng có thể đếm số tia phát ra mỗi giây. Con số đó cho biết mẫu còn bao nhiêu chất phóng xạ và thậm chí mẫu đã bao nhiêu tuổi.</p>

<h3>1. Độ phóng xạ</h3>
${keybox('Độ phóng xạ H', `
<p>H = số hạt nhân phân rã trong 1 giây. Đơn vị <b>becquerel (Bq)</b> = 1 phân rã/giây; 1 Ci = 3,7·10¹⁰ Bq.</p>
<div class="fx"><b>H = λN = H₀·2<sup>−t/T</sup></b><b>λ = ln2/T</b></div>
<span class="fx-note">muốn H tính bằng Bq thì λ phải tính bằng s⁻¹ (đổi T ra giây)</span>`)}
<div class="sol"><div class="sol-h">Dạng 11: độ phóng xạ của 1 g ${nucH(226, 88, 'Ra')} (T = 1600 năm; 1 năm ≈ 3,156·10⁷ s)</div>
<div>λ = 0,693 / (1600·3,156·10⁷) ≈ 1,37·10⁻¹¹ s⁻¹</div>
<div>N = (1/226)·6,02·10²³ ≈ 2,66·10²¹</div>
<div>H = λN ≈ <b>3,66·10¹⁰ Bq ≈ 1 Ci</b></div>
</div>

<h3>2. Định tuổi bằng C-14</h3>
<p>Cơ thể sống luôn trao đổi carbon với môi trường nên tỉ lệ C-14 trong cơ thể ổn định. Khi chết, C-14 chỉ còn phân rã mà <b>không được bổ sung</b>. Đo độ phóng xạ còn lại, so với mẫu sống cùng khối lượng, suy ra thời gian đã trôi qua:</p>
${keybox('Tuổi mẫu vật', `<div class="fx"><b>t = T·log₂(N₀/N) = T·log₂(H₀/H)</b></div>`)}
<div class="sol"><div class="sol-h">Dạng 12: mẫu gỗ cổ có độ phóng xạ C-14 bằng 70 % mẫu gỗ tươi (T = 5730 năm)</div>
<div>t = 5730·log₂(1/0,7) ≈ 5730·0,515</div>
<div>t ≈ <b>2950 năm</b></div>
</div>
<p><b>Bẫy hay gặp:</b> tính H mà để λ theo năm⁻¹ hay ngày⁻¹; quên rằng H₀ là độ phóng xạ của mẫu sống <b>cùng khối lượng</b>.</p>

${predict({
  q: 'Một mẫu gỗ cổ có độ phóng xạ C-14 chỉ bằng 1/4 mẫu gỗ tươi cùng khối lượng (T = 5730 năm). Tuổi mẫu gỗ khoảng',
  options: ['1432 năm', '5730 năm', '11 460 năm', '22 920 năm'],
  answer: 'c', run: 'mot4',
  explain: '1/4 = 2⁻² → t = 2T = 11 460 năm.',
})}

${tf({
  stem: 'Một mẫu chất phóng xạ có chu kì bán rã 8 ngày, độ phóng xạ ban đầu 8·10⁶ Bq.',
  items: [
    { s: 'Sau 8 ngày, độ phóng xạ còn 4·10⁶ Bq.', a: true, why: 'H giảm theo cùng quy luật với N: sau 1 chu kì còn một nửa.' },
    { s: 'Hằng số phóng xạ của chất này khoảng 0,0866 s⁻¹.', a: false, why: 'λ = 0,693/8 ≈ 0,0866 ngày⁻¹; đổi ra giây: 0,693/(8·86 400) ≈ 1,0·10⁻⁶ s⁻¹.' },
    { s: 'Số hạt nhân ban đầu khoảng 8·10¹² hạt.', a: true, why: 'N = H/λ = 8·10⁶/1,0·10⁻⁶ ≈ 8·10¹² hạt.' },
    { s: '1 Bq bằng 3,7·10¹⁰ Ci.', a: false, why: 'Ngược lại: 1 Ci = 3,7·10¹⁰ Bq.' },
  ],
})}

${shortAns([
  { q: 'Một tượng gỗ cổ có độ phóng xạ C-14 bằng 0,5 lần mẫu gỗ tươi cùng khối lượng. Biết T = 5730 năm. Tuổi tượng là bao nhiêu năm?', a: 5730, tol: 0.001, unit: 'năm', why: '0,5 = 2⁻¹ → t = T = 5730 năm.' },
  { q: 'Tính độ phóng xạ (đơn vị 10¹⁰ Bq, làm tròn hai chữ số thập phân) của 2 g Ra-226 (T = 1600 năm, 1 năm = 3,156·10⁷ s).', a: 7.31, tol: 0.01, unit: '·10¹⁰ Bq', why: 'H tỉ lệ với khối lượng: 2·3,66·10¹⁰ ≈ 7,31·10¹⁰ Bq.' },
])}

${teacher(`<p>Số đếm "xung/phút" của mẫu tươi trên mô hình là số minh hoạ (${CPM0} xung/phút); tỉ lệ giữa hai mẫu và tuổi tính được là chính xác.
Trạm B: số hạt bắn ra trên mô hình chỉ tượng trưng; số trên máy đo là H = λN tính đúng.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group() };

  /* ================= TRẠM A ================= */
  const A = G.A;
  // bàn đo: tấm chì nền + tường chì sau, hai đĩa mẫu, trụ xoay ở giữa có tay mang ống đếm
  const C0 = Vc(-0.45, B0, 0.42);
  const base = rbox(2.2, 0.06, 1.0, 0.03, HN.lead); base.position.copy(C0); A.add(base);
  const wall = rbox(2.2, 0.5, 0.12, 0.03, HN.lead); wall.position.set(C0.x, B0 + 0.06, C0.z - 0.5); A.add(wall);
  [-1, 1].forEach((s) => { const w = rbox(0.12, 0.5, 1.0, 0.03, HN.lead); w.position.set(C0.x + s * 1.1, B0 + 0.06, C0.z); A.add(w); });
  const pbT = decal('THÀNH CHÌ CHE NỀN PHÓNG XẠ', { h: 0.045, color: '#e6e8ea' }); pbT.position.set(C0.x, B0 + 0.36, C0.z - 0.438); A.add(pbT);
  const dish = (x, label) => {
    const g = new THREE.Group(); g.position.set(x, B0 + 0.06, C0.z + 0.05); A.add(g);
    g.add(disc(0.3, 0.04, P.steel, { seg: 36 }));
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.012, 8, 36), new THREE.MeshBasicMaterial({ color: 0x8d949b })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.04; rim.raycast = () => {}; g.add(rim);
    const t = flatText(label, { h: 0.06, color: '#e6e8ea', weight: 800 }); t.position.set(x, B0 + 0.064, C0.z + 0.43); A.add(t);
    return g;
  };
  const dF = dish(C0.x - 0.55, 'GỖ TƯƠI'), dO = dish(C0.x + 0.55, 'GỖ CỔ');
  // lát gỗ tươi có vân năm
  const [rc, rg] = canvas2d(256, 256);
  rg.fillStyle = '#d9b47a'; rg.beginPath(); rg.arc(128, 128, 126, 0, 7); rg.fill();
  for (let r = 12; r < 120; r += 10 + (r % 7)) { rg.strokeStyle = 'rgba(140,90,40,0.55)'; rg.lineWidth = 3; rg.beginPath(); rg.arc(128 + Math.sin(r) * 3, 128, r, 0, 7); rg.stroke(); }
  rg.strokeStyle = '#7a4f28'; rg.lineWidth = 10; rg.beginPath(); rg.arc(128, 128, 122, 0, 7); rg.stroke();
  const slice = disc(0.22, 0.06, 0xa8743f, { seg: 36 }); slice.position.y = 0.04; dF.add(slice);
  const sTop = new THREE.Mesh(new THREE.CircleGeometry(0.218, 36), new THREE.MeshBasicMaterial({ map: canvasTex(rc) })); sTop.rotation.x = -Math.PI / 2; sTop.position.y = 0.101; sTop.raycast = () => {}; dF.add(sTop);
  const leaf = solid(new THREE.SphereGeometry(0.05, 12, 8), 0x3f9a5c, { crease: 0 }); leaf.scale.set(1.6, 0.3, 0.8); leaf.position.set(0.12, 0.12, 0.08); dF.add(leaf);
  // mảnh gỗ cổ (mái chèo gãy) màu sẫm
  const old = new THREE.Group(); old.position.y = 0.04; dO.add(old);
  const blade = rbox(0.34, 0.05, 0.16, 0.03, 0x5a3f28); blade.rotation.y = 0.3; old.add(blade);
  const handle = rbox(0.2, 0.04, 0.05, 0.02, 0x4a3320); handle.position.set(-0.2, 0.005, 0.07); handle.rotation.y = 0.3; old.add(handle);
  const crack = rbox(0.12, 0.052, 0.012, 0.004, 0x2e2015, { crease: 0, edge: false }); crack.position.set(0.05, 0.0, 0.02); crack.rotation.y = 0.9; old.add(crack);
  // trụ xoay + tay mang ống đếm
  const pivot = new THREE.Group(); pivot.position.set(C0.x, B0 + 0.06, C0.z - 0.25); A.add(pivot);
  pivot.add(disc(0.09, 0.05, 0x5e6268, { seg: 20 }));
  const col = disc(0.03, 0.55, P.steel, { seg: 12 }); col.position.y = 0.05; pivot.add(col);
  const arm = new THREE.Group(); arm.position.y = 0.58; pivot.add(arm);
  const gm = geiger({ title: 'MÁY ĐẾM', w: 0.9, unit: 'xung / phút' }); gm.obj.position.set(1.7, B0, -0.68); A.add(gm.obj);
  // tay đòn quay quanh trụ, ống đếm treo đứng ở đầu tay (cửa sổ mica hướng xuống mẫu)
  const ext = rbox(0.68, 0.035, 0.045, 0.012, 0x8d949b); ext.position.set(0.32, 0, 0); arm.add(ext);
  const clamp = rbox(0.08, 0.08, 0.08, 0.02, 0x5e6268); clamp.position.set(0.626, -0.02, 0); arm.add(clamp);
  gm.probe.rotation.z = -Math.PI / 2; gm.probe.position.set(0.626, -0.2, 0); arm.add(gm.probe);
  arm.add(routeWire([new THREE.Vector3(0.626, 0.17, 0), new THREE.Vector3(0.626, 0.06, 0), new THREE.Vector3(0.04, 0.06, 0), new THREE.Vector3(0.04, -0.3, 0)], 0x2a2a2e, { r: 0.012, rad: 0.05 }));
  const setArm = (k) => { arm.rotation.y = -0.5 + ((1 - k) / 2) * (Math.PI + 1); };
  A.add(routeWire([Vc(C0.x + 0.05, B0 + 0.1, C0.z - 0.25), Vc(C0.x + 0.05, B0 + 0.1, C0.z - 0.4), Vc(C0.x + 0.05, B0 + 0.6, C0.z - 0.4), Vc(C0.x + 0.05, B0 + 0.6, C0.z - 0.62), Vc(C0.x + 0.05, B0 + 0.02, C0.z - 0.62), Vc(1.2, B0 + 0.02, C0.z - 0.62), Vc(1.2, B0 + 0.02, -0.66), Vc(1.27, B0 + 0.12, -0.66)], 0x2a2a2e, { r: 0.014 }));
  // hố khai quật nhỏ (phía sau – trái)
  const dig = new THREE.Group(); dig.position.set(-2.05, B0, 1.3); A.add(dig);
  dig.add(rbox(0.8, 0.12, 0.6, 0.03, P.wood));
  const soil = rbox(0.72, 0.02, 0.52, 0.01, 0x7a5a3a, { crease: 0 }); soil.position.y = 0.12; dig.add(soil);
  for (let i = 0; i < 12; i++) { const s = solid(new THREE.SphereGeometry(0.025, 8, 6), 0x8a7a64, { crease: 0 }); s.position.set((Math.sin(i * 7) * 0.3), 0.14, Math.cos(i * 5) * 0.2); s.scale.y = 0.5; dig.add(s); }
  const brush = new THREE.Group(); brush.position.set(0.25, 0.16, 0.12); brush.rotation.set(0, 0.6, 0.3); dig.add(brush);
  brush.add(rbox(0.22, 0.03, 0.03, 0.012, P.wood)); const bristle = rbox(0.07, 0.04, 0.05, 0.01, 0x3a3a3e); bristle.position.x = 0.13; brush.add(bristle);
  const digT = flatText('HỐ KHAI QUẬT', { h: 0.05, color: '#e9e4da', weight: 800 }); digT.position.set(-2.05, B0 + 0.003, 1.72); A.add(digT);
  // màn hình tuổi
  const boxA = displayBox({ title: 'KẾT QUẢ ĐỊNH TUỔI', w: 1.2, rows: 3 }); boxA.obj.position.set(1.75, B0, 1.1); A.add(boxA.obj);
  const [a1, a2, a3] = boxA.lcds;
  // hạt β phát ra từ C-14 trong hai mẫu (chấm xanh): gỗ tươi phát dày, gỗ cổ phát thưa; hạt bay vào cửa sổ ống đếm → tiếng tách + đếm
  const NB = 120;
  const betaSet = ballSet(NB, HN.betaM, { shadow: false }); A.add(betaSet.obj);
  const betas = [];
  const srcOf = (k) => (k < 0 ? dF : dO).position.clone().add(Vc(0, 0.11, 0));
  // đồ thị H/H₀ – t
  const chA = stripChart({ w: 2.6, d: 0.85, tMax: 25000, tName: 't', tUnit: 'năm', tFmt: (v) => String(Math.round(v)), title: 'Độ phóng xạ C-14 còn lại (H/H₀) theo thời gian, T = 5730 năm', rows: [{ name: 'H/H₀', unit: '%', yMin: 0, yMax: 100, color: 0x8a5a2a, fmt: (v) => String(Math.round(v)) }] });
  chA.obj.position.set(0.2, 0.003, 2.42); A.add(chA.obj);

  /* ================= TRẠM B ================= */
  const Bg = G.B;
  const scale = new THREE.Group(); scale.position.set(-1.2, B0, 0.1); Bg.add(scale);
  scale.add(rbox(1.0, 0.12, 0.8, 0.04, 0xd9d4c8));
  const sl = lcdPlate(0.4, 0.09); sl.position.set(0, 0.06, 0.402); scale.add(sl);
  const pig = leadPig({ w: 0.5, h: 0.36, d: 0.42, slot: 0.06, label: 'Ra-226' }); pig.position.set(0, 0.12, -0.05); scale.add(pig);
  const vial = new THREE.Group(); vial.position.set(0, 0.48, -0.05); scale.add(vial);
  const vg = disc(0.06, 0.22, P.acrylic, { seg: 20, opacity: 0.35, crease: 0 }); vg.material.depthWrite = false; vial.add(vg);
  const pw = disc(0.05, 0.05, 0xe8e0c8, { seg: 20, crease: 0 }); pw.position.y = 0.01; vial.add(pw);
  const vglow = glow('#c8ffd0', 0.35); vglow.position.y = 0.04; vglow.set(0.6); vial.add(vglow);
  const meterB = displayBox({ title: 'MÁY ĐO ĐỘ PHÓNG XẠ', w: 1.2, rows: 3 }); meterB.obj.position.set(0.6, B0, -0.45); Bg.add(meterB.obj);
  const [b1, b2, b3] = meterB.lcds;
  const probeB = disc(0.05, 0.36, P.steel, { seg: 18, y0: -0.18 }); probeB.rotation.z = Math.PI / 2; probeB.position.set(-0.55, B0 + 0.65, -0.05); Bg.add(probeB);
  const pStand = disc(0.02, 0.6, P.steel, { seg: 8 }); pStand.position.set(-0.4, B0, -0.05); Bg.add(pStand);
  Bg.add(Object.assign(disc(0.1, 0.03, P.bakelite, { seg: 16 }), {})); Bg.children[Bg.children.length - 1].position.set(-0.4, B0, -0.05);
  Bg.add(routeWire([Vc(-0.37, B0 + 0.65, -0.05), Vc(-0.3, B0 + 0.02, -0.05), Vc(0.0, B0 + 0.02, -0.05), Vc(0.0, B0 + 0.1, -0.35)], 0x2a2a2e, { r: 0.014 }));
  const sign = trefoilDecal(0.12); sign.rotation.x = -Math.PI / 2; sign.position.set(1.85, B0 + 0.004, 0.45); Bg.add(sign);
  let figT = '', figL = [];
  const card = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Độ phóng xạ của Ra-226', paint: (b) => { b.innerHTML = linesHTML([{ text: figT, note: true }, ...figL.map((t, i) => (i === 3 ? { text: t, color: '#c8553d', big: true } : t))]); } } });
  card.obj.position.set(0.2, 0.003, 2.42); Bg.add(card.obj);
  const sparks = Array.from({ length: 24 }, () => { const s = glow('#b8ffc4', 0.1); s.userData.t = Math.random(); s.userData.d = Vc(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.5).normalize(); vial.add(s); return s; });

  // trạm B nhỏ so với bàn → gom dụng cụ (trừ giấy in, biển) vào nhóm phóng to ×1,35
  const rigB = new THREE.Group();
  [...Bg.children].forEach((c) => { if (c !== card.obj && c !== sign) rigB.add(c); });
  rigB.scale.setScalar(1.35); rigB.position.set(0.3, B0 * (1 - 1.35), 0.1); Bg.add(rigB);

  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  const st = { r: 0.7, side: 1, m: 1, acc: [0, 0], arm: 1, t: 0, meas: null, count: 0 };
  const res = { f: null, o: null };                                      // kết quả đo: xung/phút của gỗ tươi, gỗ cổ
  const winPos = () => { const p = gm.probe.localToWorld(gm.probe.userData.window.clone()); return A.worldToLocal(p); };
  function emitBeta(k) {
    if (betas.length >= NB) return;
    const o = srcOf(k).add(Vc((Math.random() - 0.5) * 0.3, 0, (Math.random() - 0.5) * 0.25));
    const under = (k < 0 && st.arm < -0.95) || (k > 0 && st.arm > 0.95);
    let d, hit = false;
    if (under && Math.random() < 0.5) { d = winPos().sub(o).normalize(); hit = true; }
    else { const a = Math.random() * Math.PI * 2, el = 0.5 + Math.random() * 0.9; d = Vc(Math.cos(a) * Math.cos(el), Math.sin(el), Math.sin(a) * Math.cos(el)); }
    betas.push({ p: o, d, hit, life: 0 });
  }
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function placeArm(k) { st.arm = k; setArm(k); }
  function updA() {
    const age = ageFrom(st.r, T14);
    a1.show(`H₀ (gỗ tươi): ${res.f == null ? '—' : res.f} xung/ph`); a2.show(`H (gỗ cổ): ${res.o == null ? '—' : res.o} xung/ph`);
    a3.show(res.f != null && res.o != null ? `${fix((100 * res.o) / res.f, 0)} % → ${fix(age10(st.r), 0)} năm` : 'H/H₀ = ? → tuổi = ?');
    chA.reset();
    const pts = []; for (let k = 0; k <= 60; k++) { const t = (25000 * k) / 60; pts.push([t, 100 * remainFrac(t, T14)]); }
    chA.guide(0, pts);
    chA.push(0, [st.r * 100]); chA.push(age, [st.r * 100]);
    chA.mark(0, age, st.r * 100, `${fix(age10(st.r), 0)} năm`); chA.cursor(age); chA.flush(true);
    old.children.forEach((c) => c.material?.uniforms && 0);
  }
  function updB() {
    const H = activityOfMass(st.m, 226, TRA * YEAR_S);
    sl.show(`${fix(st.m, 2)} g`);
    b1.show(`H = ${sciA(H, 2)} Bq`); b2.show(`H ≈ ${fix(H / CI_BQ, 2)} Ci`); b3.show(`λ = ${sciA(decayConst(TRA * YEAR_S), 2)} s⁻¹`);
    const N = nucleiCount(st.m, 226);
    card.draw((g, W, Hc) => {
      g.fillStyle = '#2a2d33'; g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText(`Độ phóng xạ của ${fix(st.m, 2)} g Ra-226 (T = 1600 năm)`, 40, 34);
      g.font = '700 30px "JetBrains Mono"';
      const L = [`T = 1600 · 3,156·10⁷ = ${sciA(TRA * YEAR_S, 2)} s`, `λ = ln2/T = ${sciA(decayConst(TRA * YEAR_S), 2)} s⁻¹`, `N = (m/M)·Nₐ = (${fix(st.m, 2)}/226)·6,02·10²³ = ${sciA(N, 2)}`, `H = λN = ${sciA(H, 2)} Bq ≈ ${fix(H / CI_BQ, 2)} Ci`];
      L.forEach((s, i) => { g.fillStyle = i === 3 ? '#c8553d' : '#2a2d33'; g.fillText(s, 40, 100 + i * 66); });
      figL = L; figT = `${fix(st.m, 2)} g Ra-226 · T = 1600 năm`;
    }, String(st.m));
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); st.t += dt;
    if (G.A.visible) {
      // tốc độ phát (minh hoạ, tỉ lệ đúng với H): gỗ tươi 14 hạt/s, gỗ cổ 14·(H/H₀) hạt/s
      [[-1, 14], [1, 14 * st.r]].forEach(([k, rate], i) => { st.acc[i] += dt * rate; while (st.acc[i] >= 1) { st.acc[i] -= 1; emitBeta(k); } });
      const wp = winPos();
      for (let i = betas.length - 1; i >= 0; i--) {
        const b = betas[i]; b.life += dt; b.p.addScaledVector(b.d, dt * 0.9);
        if (b.hit && b.p.distanceTo(wp) < 0.05) { betas.splice(i, 1); gm.click(true); if (st.meas) { st.count++; sfx.geiger({ vol: 0.55 }); } continue; }
        if (b.life > 1.0 || b.p.y > B0 + 1.1) betas.splice(i, 1);
      }
      for (let i = 0; i < NB; i++) { const b = betas[i]; if (b) betaSet.put(i, b.p.x, b.p.y, b.p.z, 0.028); else betaSet.put(i, 0, 0, 0, 0); }
      betaSet.flush(); gm.update();
    }
    if (G.B.visible) sparks.forEach((s) => { s.userData.t += dt * (0.8 + st.m * 0.6); if (s.userData.t > 1) { s.userData.t = 0; s.userData.d.set(Math.random() - 0.5, Math.random() * 0.8 + 0.2, Math.random() - 0.5).normalize(); } s.position.copy(s.userData.d).multiplyScalar(0.05 + s.userData.t * 0.4).add(Vc(0, 0.2, 0)); s.set(1 - s.userData.t); });
  });
  async function swing(k) {
    const from = st.arm;
    if (ctx.alive && from !== k) sfx.slide({ dur: 0.7, vol: 0.55 });
    await ctx.tween(700, (q) => placeArm(from + (k - from) * q), (q) => q * q * (3 - 2 * q)); placeArm(k);
  }
  /** đo trong 1 phút (đồng hồ chạy nhanh: 1 phút ≈ 5 s) — máy đếm cộng dồn các xung, cuối cùng ghi kết quả vào màn hình */
  let measuring = false;
  async function measure(k) {
    if (measuring) return; measuring = true;
    try {
      await swing(k);
      shot(ctx, Vc(C0.x + 0.55 * k, B0 + 0.45, C0.z + 0.1), { zoom: 0.48, hold: 0 });
      const target = k < 0 ? CPM0 : Math.round(CPM0 * st.r);
      status(k < 0 ? 'Đo lát gỗ TƯƠI trong 1 phút…' : 'Đo mảnh gỗ CỔ trong 1 phút…', 'Mỗi chấm xanh là một hạt β do một hạt nhân C-14 trong mẫu phân rã phát ra. Hạt nào bay vào cửa sổ ống đếm thì máy kêu "tách" và đếm thêm 1.');
      st.meas = k; st.count = 0;
      await ctx.tween(5200, (q) => { gm.lcd2.show(`đo: ${Math.round(60 * q)} s / 60 s`); gm.lcd.show(`${Math.round(target * q)} xung`); }, (q) => q);
      st.meas = null; gm.lcd.show(`${target} xung/phút`); gm.lcd2.show('xong · 60 s');
      if (k < 0) res.f = target; else res.o = target;
      updA(); if (ctx.alive && G.A.visible) sfx.beep({ f: 850, vol: 0.5 }); flash(ctx, A, boxA.obj.position.clone().add(Vc(0, 0.5, 0)), { size: 0.5 });
      shot(ctx, Vc(0.6, B0 + 0.5, 0.9), { zoom: 0.7, hold: 2600 });
      const both = res.f != null && res.o != null;
      status(k < 0 ? `Gỗ tươi: ${target} xung/phút = H₀` : `Gỗ cổ: ${target} xung/phút`,
        both ? `H/H₀ = ${res.o}/${res.f} = ${fix((100 * res.o) / res.f, 0)} % → t = 5730·log₂(H₀/H) ≈ ${fix(age10(st.r), 0)} năm.` : (k < 0 ? 'Cây còn sống luôn được bổ sung C-14 nên độ phóng xạ ổn định: đây là mốc H₀. Giờ đo mảnh gỗ cổ.' : 'Gỗ đã chết, C-14 chỉ còn phân rã nên phát ít hạt β hơn. Đo thêm gỗ tươi để có mốc H₀.'));
    } finally { measuring = false; }
  }

  /* ---------- trạm + nút ---------- */
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return; switching = true;
    const o = G[active], nw = G[k];
    await ctx.tween(320, (t) => o.scale.setScalar(Math.max(0.001, 1 - t))); o.visible = false; o.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    if (ctx.alive) sfx.appear({ vol: 0.5 });
    await ctx.tween(420, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false; showCtl();
    if (k === 'A') status('Trạm A · định tuổi bằng C-14', 'Xoay ống đếm giữa gỗ tươi và gỗ cổ; kéo tỉ lệ H/H₀ của mẫu cổ để xem tuổi.');
    else status('Trạm B · độ phóng xạ của Ra-226', 'Máy đo đọc H = λN; giấy phía trước ghi từng bước tính (đổi T ra giây!).');
  }
  const sR = rangeCtl({ label: 'Mẫu cổ H/H₀', min: 5, max: 100, step: 1, value: 70, unit: '%', onInput: (v) => { st.r = v / 100; res.o = null; updA(); status(`Mẫu gỗ cổ khác: còn ${v} % C-14 so với gỗ tươi`, `Mẫu phát hạt β thưa hơn. Bấm "Đo gỗ cổ 1 phút" để đo lại; tuổi dự kiến t = 5730·log₂(100/${v}) ≈ ${fix(age10(st.r), 0)} năm (điểm trên đồ thị).`); } });
  const sM = rangeCtl({ label: 'Khối lượng Ra-226', min: 0.1, max: 2, step: 0.1, value: 1, unit: 'g', show: (v) => fix(v, 1), onInput: (v) => { st.m = v; updB(); sfx.pitchOf((v - 0.1) / 1.9, { vol: 0.55 }); status(`${fix(v, 1)} g Ra-226: H = ${sciA(activityOfMass(v, 226, TRA * YEAR_S), 2)} Bq`, 'H tỉ lệ thuận với số hạt nhân N, tức tỉ lệ với khối lượng mẫu.'); } });
  const ctl = ctx.controls([
    { label: 'Trạm A · C-14', onClick: () => pick('A') },
    { label: 'Trạm B · Ra-226', onClick: () => pick('B') },
    { label: ic('target', 'Như đề: gỗ cổ 70 %'), primary: true, onClick: async () => { if (measuring) return; st.r = 0.7; sR.set(70); res.f = res.o = null; updA(); await measure(-1); await measure(1); if (ctx.alive) ctx.info('Như đề (Dạng 12)', `Gỗ tươi ${res.f} xung/phút, gỗ cổ ${res.o} xung/phút → H = 70 % H₀ → t = 5730·log₂(1/0,7) ≈ 5730·0,515 ≈ <b>2950 năm</b>.`); } },
    { label: ic('clock', 'Đo gỗ tươi 1 phút'), onClick: () => measure(-1) },
    { label: ic('clock', 'Đo gỗ cổ 1 phút'), onClick: () => measure(1) },
    sR,
    { label: ic('target', 'Như đề: 1 g Ra-226'), onClick: () => { st.m = 1; sM.set(1); updB(); shot(ctx, Vc(1.1, B0 + 0.6, -0.5), { zoom: 0.55, hold: 4000 }); sfx.pitchOf((1 - 0.1) / 1.9, { vol: 0.55 }); ctx.info('Như đề (Dạng 11)', `λ = 0,693/(1600·3,156·10⁷) ≈ 1,37·10⁻¹¹ s⁻¹; N ≈ 2,66·10²¹ → H = λN ≈ <b>${sciA(activityOfMass(1, 226, TRA * YEAR_S), 2)} Bq ≈ 1 Ci</b>.`); } },
    sM,
  ]);
  function showCtl() {
    ctl[0].classList.toggle('primary', active === 'A'); ctl[1].classList.toggle('primary', active === 'B');
    [2, 3, 4, 5].forEach((i) => { ctl[i].style.display = active === 'A' ? '' : 'none'; });
    [6, 7].forEach((i) => { ctl[i].style.display = active === 'B' ? '' : 'none'; });
  }
  ctx.runs.mot4 = async () => {
    if (active !== 'A') await pick('A');
    st.r = 0.25; sR.set(25); res.o = null; updA(); if (res.f == null) await measure(-1); await measure(1);
    if (ctx.alive) ctx.info('Kiểm tra', 'H/H₀ = 1/4 = 2⁻² → t = 2T = <b>11 460 năm</b> (điểm trên đồ thị nằm ở mốc 2T).');
  };
  wireShort(ctx.page);
  placeArm(1); updA(); updB(); showCtl(); gm.lcd2.show('sẵn sàng đo'); gm.lcd.show('—');
  status('Trạm A · định tuổi mảnh gỗ cổ bằng C-14', 'Chấm xanh: hạt β do C-14 trong mẫu phát ra — gỗ tươi phát dày, gỗ cổ phát thưa. Bấm "Đo … 1 phút": ống đếm xoay tới mẫu, đếm số hạt bay vào nó trong 1 phút rồi ghi kết quả.');
}

export const page712 = {
  title: 'Độ phóng xạ, định tuổi bằng C-14',
  caption: ['Hình 7.12. Bàn định tuổi bằng C-14 và mẫu Ra-226', 'Đo gỗ tươi, gỗ cổ; kéo H/H₀; Như đề 1 g Ra-226'],
  html,
  scene,
};
