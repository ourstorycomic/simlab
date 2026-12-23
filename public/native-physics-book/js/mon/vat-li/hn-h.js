// Chương 7 · trang 7.8: phản ứng nhiệt hạch — điều kiện (nhiệt độ rất cao), năng lượng D + T → He-4 + n + 17,6 MeV, nguồn năng lượng Mặt Trời,
// so sánh với phân hạch (Dạng 5, 7). Hai trạm, mỗi lần một trạm:
// A · buồng giam plasma hình xuyến (MINH HOẠ, người dùng duyệt — không giảng về cấu tạo thật): nửa sau vỏ thép + cuộn dây quanh ống, vành plasma
//     phát sáng theo nhiệt độ; các hạt nhân D (1p 1n) và T (1p 2n) chạy vòng. Va chạm: nhiệt độ thấp → hai hạt chậm lại, bị đẩy bật ra (lực đẩy
//     giữa hai điện tích dương); đủ nóng → nhập lại thành He-4, loé sáng, neutron (không mang điện) bay thẳng ra ngoài. Đếm số phản ứng × 17,6 MeV.
// B · Mặt Trời cắt bỏ một phần tư: lõi (nhiệt hạch, loé sáng liên tục), vùng bức xạ, vùng đối lưu; tia sáng tới Trái Đất nhỏ.
// Giấy trước bàn: năng lượng toả ra khi 1 kg nhiên liệu phản ứng hết — phân hạch U-235 vs nhiệt hạch D + T (vl-core fuelEnergyJ).
import * as THREE from 'three';
import { sfx as fx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, fuelEnergyJ, reactionQ } from './vl-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot, ball, canvas2d, canvasTex, tagPill } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { HN, nucleus, displayBox, hnSfx, flash, nucH } from './hn-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const QDT = reactionQ([2.0136, 3.0155], [4.0015, 1.0087]);          // 17,6 MeV
const E_FIS = fuelEnergyJ(1000, 235, 200), E_FUS = fuelEnergyJ(1000, 5, QDT);   // J/kg

const html = `
<p class="lead">Mặt Trời đã chiếu sáng hàng tỉ năm mà không cần ai tiếp nhiên liệu. Bí mật nằm trong lõi của nó: các hạt nhân rất nhẹ liên tục nhập lại với nhau.</p>

<h3>1. Phản ứng nhiệt hạch</h3>
<p>Hai hạt nhân <b>rất nhẹ</b> kết hợp thành một hạt nhân <b>nặng hơn</b> và toả năng lượng. Ví dụ:</p>
<div class="fx"><b>${nucH(2, 1, 'H')} + ${nucH(3, 1, 'H')} → ${nucH(4, 2, 'He')} + ${nucH(1, 0, 'n')} + 17,6 MeV</b></div>

<h3>2. Điều kiện xảy ra</h3>
${keybox('Vì sao cần nhiệt độ rất cao?', `
<p>Hai hạt nhân đều mang điện dương nên <b>đẩy nhau</b>. Muốn lại đủ gần để lực hạt nhân (tầm rất ngắn) kéo chúng vào nhau, chúng phải lao vào nhau rất nhanh, tức là nhiên liệu phải có <b>nhiệt độ rất cao</b>: hàng chục đến hàng trăm triệu độ.</p>
<p>Ngoài ra <b>mật độ</b> hạt và <b>thời gian giam giữ</b> phải đủ lớn để có nhiều va chạm.</p>`)}

<h3>3. Nguồn năng lượng của Mặt Trời và các ngôi sao</h3>
<p>Phản ứng nhiệt hạch xảy ra trong lõi rất nóng của Mặt Trời và các ngôi sao: đó là nguồn năng lượng của chúng.</p>

<h3>4. So sánh với phân hạch</h3>
<table class="vl-table">
<tr><th></th><th>Phân hạch</th><th>Nhiệt hạch</th></tr>
<tr><td>Nhiên liệu</td><td>hạt nhân rất nặng (U, Pu)</td><td>hạt nhân rất nhẹ (D, T)</td></tr>
<tr><td>Điều kiện</td><td>neutron chậm, đủ khối lượng tới hạn</td><td>nhiệt độ rất cao</td></tr>
<tr><td>Năng lượng (cùng khối lượng nhiên liệu)</td><td>lớn</td><td><b>lớn hơn nhiều</b></td></tr>
<tr><td>Nhiên liệu</td><td>urani khai thác từ quặng</td><td><b>dồi dào</b> (deuterium trong nước biển)</td></tr>
<tr><td>Chất thải phóng xạ</td><td>nhiều</td><td><b>ít</b></td></tr>
<tr><td>Hiện nay</td><td>đã dùng trong nhà máy điện</td><td><b>chưa khai thác thương mại</b></td></tr>
</table>
<div class="sol"><div class="sol-h">Tính cho 1 kg nhiên liệu</div>
<div>Phân hạch U-235 (200 MeV mỗi hạt nhân): E ≈ ${sciA(E_FIS, 1)} J</div>
<div>Nhiệt hạch D + T (17,6 MeV mỗi cặp, 5 g/mol): E ≈ ${sciA(E_FUS, 1)} J</div>
<div>→ nhiệt hạch toả nhiều hơn khoảng <b>${fix(E_FUS / E_FIS, 0)} lần</b></div>
</div>

${predict({
  q: 'Muốn phản ứng nhiệt hạch D + T xảy ra, điều kiện quan trọng nhất là',
  options: ['có neutron chậm', 'khối lượng nhiên liệu đạt khối lượng tới hạn', 'nhiệt độ rất cao', 'có thanh điều khiển'],
  answer: 'c', run: 'nong',
  explain: 'Hạt nhân phải chuyển động rất nhanh (nhiệt độ hàng chục đến hàng trăm triệu độ) mới thắng được lực đẩy giữa hai điện tích dương.',
})}

${tf({
  stem: `Xét phản ứng ${nucH(2, 1, 'H')} + ${nucH(3, 1, 'H')} → ${nucH(4, 2, 'He')} + ${nucH(1, 0, 'n')} + 17,6 MeV.`,
  items: [
    { s: 'Đây là phản ứng nhiệt hạch.', a: true, why: 'Hai hạt nhân rất nhẹ hợp thành hạt nhân nặng hơn.' },
    { s: 'Phản ứng chỉ xảy ra khi hai hạt nhân được làm chậm lại bằng nước.', a: false, why: 'Ngược lại: cần nhiệt độ rất cao để hai hạt nhân lao vào nhau đủ nhanh, thắng lực đẩy Coulomb.' },
    { s: 'Tính theo cùng khối lượng nhiên liệu, phản ứng này toả nhiều năng lượng hơn phân hạch U-235.', a: true, why: `≈ ${sciA(E_FUS, 1)} J/kg so với ≈ ${sciA(E_FIS, 1)} J/kg.` },
    { s: 'Hiện nay các nhà máy điện nhiệt hạch đã được dùng phổ biến.', a: false, why: 'Nhiệt hạch có kiểm soát hiện chưa khai thác thương mại được.' },
  ],
})}

${teacher(`<p>Buồng hình xuyến ở trạm A chỉ là <b>minh hoạ</b> cho ý "giam giữ nhiên liệu rất nóng"; sách không giảng cấu tạo thiết bị thật.
Xác suất hai hạt nhân nhập lại trên mô hình tăng theo nhiệt độ (gần 0 khi dưới vài chục triệu độ). Mặt Trời ở trạm B vẽ theo các vùng định tính, không theo tỉ lệ.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group() };

  /* ================= TRẠM A: buồng plasma hình xuyến ================= */
  const A = G.A;
  const TC = Vc(-0.45, B0 + 0.6, -0.05), RM = 0.95, rm = 0.3;
  // giá đỡ
  [-1, 1].forEach((s) => [-1, 1].forEach((t) => { const leg = rbox(0.08, TC.y - B0 - rm + 0.02, 0.08, 0.02, 0x5e6268); leg.position.set(TC.x + s * 0.7, B0, TC.z + t * 0.55); A.add(leg); }));
  const cradle = rbox(1.7, 0.05, 1.3, 0.02, 0x8d949b); cradle.position.set(TC.x, TC.y - rm - 0.03, TC.z); A.add(cradle);
  // nửa sau vỏ thép
  const shellGeo = new THREE.TorusGeometry(RM, rm, 24, 64, Math.PI);
  const shell = solid(shellGeo, 0xb9bec4, { crease: 0, side: THREE.DoubleSide }); shell.rotation.set(Math.PI / 2, 0, Math.PI); shell.position.copy(TC); A.add(shell);
  // vành mép cắt
  [-1, 1].forEach((s) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(rm, 0.018, 8, 32), new THREE.MeshBasicMaterial({ color: 0x5e6268 })); ring.position.set(TC.x + s * RM, TC.y, TC.z); ring.rotation.y = 0; ring.raycast = () => {}; A.add(ring); });
  // cuộn dây quanh ống (nửa sau + hai đầu)
  for (let i = 0; i <= 8; i++) {
    const a = Math.PI + (i / 8) * Math.PI, coil = solid(new THREE.TorusGeometry(rm + 0.07, 0.04, 10, 36), 0xc06a35, { crease: 0 });
    coil.position.set(TC.x + RM * Math.cos(a), TC.y, TC.z + RM * Math.sin(a)); coil.rotation.y = -a; A.add(coil);
  }
  // plasma
  const plasmaM = new THREE.MeshBasicMaterial({ color: 0xff7ab8, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false });
  const plasma = new THREE.Mesh(new THREE.TorusGeometry(RM, rm * 0.55, 16, 80), plasmaM); plasma.rotation.x = Math.PI / 2; plasma.position.copy(TC); plasma.raycast = () => {}; A.add(plasma);
  const plasmaCore = new THREE.Mesh(new THREE.TorusGeometry(RM, rm * 0.25, 12, 80), new THREE.MeshBasicMaterial({ color: 0xffe0f0, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
  plasmaCore.rotation.x = Math.PI / 2; plasmaCore.position.copy(TC); plasmaCore.raycast = () => {}; A.add(plasmaCore);
  const lab = decal('BUỒNG GIAM PLASMA (minh hoạ)', { h: 0.05, color: '#2a2d33' }); lab.position.set(TC.x, TC.y - rm - 0.005, TC.z + 0.652); A.add(lab);
  // hạt nhân D, T chạy vòng
  const parts = [];
  for (let i = 0; i < 12; i++) {
    const isD = i % 2 === 0, nu = nucleus({ Z: 1, N: isD ? 1 : 2, r: 0.046, cap: 4 });
    const o = { nu, isD, a: (i / 12) * Math.PI * 2, rr: (Math.random() - 0.5) * 0.25, yy: (Math.random() - 0.5) * 0.18, busy: false };
    A.add(nu.obj); parts.push(o);
  }
  const posOf = (a, rr, yy) => Vc(TC.x + (RM + rr) * Math.cos(a), TC.y + yy, TC.z + (RM + rr) * Math.sin(a));
  const boxA = displayBox({ title: 'BỘ ĐẾM PHẢN ỨNG', w: 1.15, rows: 3 }); boxA.obj.position.set(1.85, B0, 0.95); A.add(boxA.obj);
  const [a1, a2, a3] = boxA.lcds;
  // máy đo nhiệt độ (mặt số) cạnh buồng
  const th = new THREE.Group(); th.position.set(1.75, B0, -0.65); A.add(th);
  th.add(rbox(0.7, 0.55, 0.3, 0.04, 0xe6e0d2));
  const [tc, tg] = canvas2d(512, 360); const tt = canvasTex(tc);
  const tface = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.42), new THREE.MeshBasicMaterial({ map: tt })); tface.position.set(0, 0.3, 0.152); tface.raycast = () => {}; th.add(tface);
  function paintT(T) {
    tg.fillStyle = '#f6f2e6'; tg.fillRect(0, 0, 512, 360);
    tg.fillStyle = '#2a2d33'; tg.font = '800 34px "Be Vietnam Pro"'; tg.textAlign = 'center'; tg.fillText('NHIỆT ĐỘ PLASMA', 256, 40);
    const x0 = 40, x1 = 472, y = 150;
    const grd = tg.createLinearGradient(x0, 0, x1, 0); grd.addColorStop(0, '#4f7cac'); grd.addColorStop(0.35, '#d9a441'); grd.addColorStop(1, '#d2452e');
    tg.fillStyle = '#ddd5c2'; tg.fillRect(x0, y - 20, x1 - x0, 40);
    tg.fillStyle = grd; tg.fillRect(x0, y - 20, ((x1 - x0) * T) / 200, 40);
    tg.fillStyle = '#2a2d33'; tg.font = '600 24px "JetBrains Mono"'; [0, 50, 100, 150, 200].forEach((v) => tg.fillText(String(v), x0 + ((x1 - x0) * v) / 200, y + 50));
    tg.font = '800 54px "JetBrains Mono"'; tg.fillText(`${T} triệu K`, 256, 290);
    tt.needsUpdate = true;
  }

  /* ================= TRẠM B: Mặt Trời cắt một phần tư ================= */
  const Bg = G.B;
  const SC = Vc(-0.5, B0 + 0.98, -0.05), SR = 0.82;
  const sStand = disc(0.45, 0.05, P.bakelite, { seg: 32 }); sStand.position.set(SC.x, B0, SC.z); Bg.add(sStand);
  const sPost = disc(0.04, 0.2, P.brass, { seg: 12 }); sPost.position.set(SC.x, B0 + 0.05, SC.z); Bg.add(sPost);
  const sun = new THREE.Group(); sun.position.copy(SC); Bg.add(sun);
  const surf = solid(new THREE.SphereGeometry(SR, 48, 32, Math.PI, 1.5 * Math.PI), 0xe8902a, { crease: 0, side: THREE.DoubleSide }); sun.add(surf);
  // mặt cắt: hai nửa đĩa in các vùng
  const [zc, zg] = canvas2d(512, 512);
  {
    const c = 256; const rr = (k) => k * 254;
    zg.fillStyle = '#e8902a'; zg.beginPath(); zg.arc(c, c, rr(1), 0, 7); zg.fill();
    // vùng đối lưu: ô đối lưu
    zg.fillStyle = '#d2452e'; zg.beginPath(); zg.arc(c, c, rr(0.98), 0, 7); zg.fill();
    zg.strokeStyle = 'rgba(255,200,120,0.55)'; zg.lineWidth = 5;
    for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; zg.beginPath(); zg.arc(c + Math.cos(a) * rr(0.84), c + Math.sin(a) * rr(0.84), rr(0.1), 0, 7); zg.stroke(); }
    zg.fillStyle = '#f0a43a'; zg.beginPath(); zg.arc(c, c, rr(0.7), 0, 7); zg.fill();
    zg.strokeStyle = 'rgba(255,240,200,0.5)'; zg.lineWidth = 3;
    for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; zg.beginPath(); zg.moveTo(c + Math.cos(a) * rr(0.32), c + Math.sin(a) * rr(0.32)); zg.lineTo(c + Math.cos(a + 0.12) * rr(0.48), c + Math.sin(a + 0.12) * rr(0.48)); zg.lineTo(c + Math.cos(a) * rr(0.66), c + Math.sin(a) * rr(0.66)); zg.stroke(); }
    const core = zg.createRadialGradient(c, c, 4, c, c, rr(0.3)); core.addColorStop(0, '#fffbe8'); core.addColorStop(0.6, '#ffe58a'); core.addColorStop(1, '#f7c44a');
    zg.fillStyle = core; zg.beginPath(); zg.arc(c, c, rr(0.3), 0, 7); zg.fill();
  }
  const ztex = canvasTex(zc);
  const half = (rotY, th0) => { const m = new THREE.Mesh(new THREE.CircleGeometry(SR, 48, th0, Math.PI), new THREE.MeshBasicMaterial({ map: ztex, side: THREE.DoubleSide })); m.rotation.y = rotY; m.raycast = () => {}; return m; };
  sun.add(half(0, -Math.PI / 2));                 // mặt z = 0, phần x > 0
  sun.add(half(Math.PI / 2, Math.PI / 2));        // mặt x = 0, phần z > 0
  const coreFl = Array.from({ length: 10 }, () => { const s = glow('#fff6c8', 0.16); s.userData.t = Math.random(); sun.add(s); return s; });
  const sunGlow = glow('#ffcf6a', 2.6); sunGlow.set(0.35); sun.add(sunGlow);
  const tCore = tagPill('lõi: nhiệt hạch', Vc(SC.x + 0.95, SC.y + 0.75, SC.z + 0.5), Vc(SC.x + 0.12, SC.y + 0.08, SC.z + 0.12), { h: 0.13 }); Bg.add(tCore.obj);
  const tRad = tagPill('vùng bức xạ', Vc(SC.x + 1.15, SC.y + 0.35, SC.z + 0.4), Vc(SC.x + 0.4, SC.y + 0.08, SC.z + 0.01), { h: 0.12 }); Bg.add(tRad.obj);
  const tCon = tagPill('vùng đối lưu', Vc(SC.x + 1.2, SC.y - 0.15, SC.z + 0.55), Vc(SC.x + 0.68, SC.y - 0.12, SC.z + 0.01), { h: 0.12 }); Bg.add(tCon.obj);
  // Trái Đất nhỏ + tia sáng
  const earth = new THREE.Group(); earth.position.set(1.95, B0 + 0.55, 0.25); Bg.add(earth);
  const eS = solid(new THREE.SphereGeometry(0.14, 32, 20), 0x2f7fc1, { crease: 0 }); earth.add(eS);
  for (let i = 0; i < 5; i++) { const l = solid(new THREE.SphereGeometry(0.06, 12, 8), 0x3f9a5c, { crease: 0, edge: false }); l.position.set(Math.cos(i * 1.3) * 0.11, Math.sin(i * 2.1) * 0.08, Math.sin(i * 1.3) * 0.11); l.scale.set(1, 0.5, 1); earth.add(l); }
  const ePost = disc(0.02, 0.48, P.steel, { seg: 8 }); ePost.position.set(1.95, B0, 0.25); Bg.add(ePost);
  const eFoot = disc(0.12, 0.03, P.bakelite, { seg: 20 }); eFoot.position.set(1.95, B0, 0.25); Bg.add(eFoot);
  const rays = [];
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.8 })); r.raycast = () => {}; Bg.add(r); rays.push(r); }
  const placeRays = (ph) => rays.forEach((r, i) => {
    const a = Vc(SC.x + SR * 0.95, SC.y - 0.15 + i * 0.07, SC.z + 0.1), b = earth.position.clone().add(Vc(-0.14, -0.08 + i * 0.04, 0));
    const d = b.clone().sub(a); r.position.copy(a); r.quaternion.setFromUnitVectors(Vc(0, 1, 0), d.clone().normalize()); r.scale.y = d.length() * (0.25 + 0.75 * ((ph + i * 0.2) % 1)); r.material.opacity = 0.8 * (1 - ((ph + i * 0.2) % 1)) + 0.15;
  });
  const eT = flatText('Trái Đất (không theo tỉ lệ)', { h: 0.05, color: '#e9e4da', weight: 700 }); eT.position.set(1.95, B0 + 0.003, 0.55); Bg.add(eT);

  /* ---------- giấy: năng lượng 1 kg nhiên liệu ---------- */
  const card = paperCard(2.6, 0.62, { px: 1300, fig: { title: 'Năng lượng toả ra khi 1 kg nhiên liệu phản ứng hết', paint: (b) => {
    b.innerHTML = barsHTML([
      { label: 'Phân hạch U-235', value: E_FIS, color: '#d9862e', text: `${sciA(E_FIS, 1)} J` },
      { label: 'Nhiệt hạch D + T', value: E_FUS, color: '#c8417a', text: `${sciA(E_FUS, 1)} J` },
    ], { max: E_FUS }) + `<div class="fig-note">Nhiệt hạch ≈ ${fix(E_FUS / E_FIS, 0)} lần phân hạch (tính theo khối lượng).</div>`;
  } } });
  card.obj.position.set(0.2, 0.003, 2.5); ctx.add(card.obj, { pop: false });
  card.draw((g, W, Hc) => {
    g.fillStyle = '#2a2d33'; g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('Năng lượng toả ra khi 1 kg nhiên liệu phản ứng hết', 40, 36);
    const x0 = 330, w = W - x0 - 230, mx = E_FUS;
    [['Phân hạch U-235', E_FIS, '#d9862e'], ['Nhiệt hạch D + T', E_FUS, '#c8417a']].forEach(([n, v, c], i) => {
      const y = 115 + i * 95;
      g.fillStyle = '#2a2d33'; g.font = '700 32px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText(n, x0 - 20, y);
      g.fillStyle = c; g.fillRect(x0, y - 28, (w * v) / mx, 56);
      g.fillStyle = '#2a2d33'; g.font = '700 32px "JetBrains Mono"'; g.textAlign = 'left'; g.fillText(`${sciA(v, 1)} J`, x0 + (w * v) / mx + 14, y);
    });
    g.fillStyle = '#5a5f66'; g.font = 'italic 600 24px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(`nhiệt hạch ≈ ${fix(E_FUS / E_FIS, 0)} lần phân hạch (tính theo khối lượng)`, x0, Hc - 28);
  });

  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- mô phỏng trạm A ---------- */
  const st = { T: 30, n: 0, acc: 0, ev: 0, t: 0 };
  const pFuse = () => Math.max(0, Math.min(1, (st.T - 25) / 90)) ** 1.5;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const updA = () => { a1.show(`T = ${st.T} triệu K`); a2.show(`số phản ứng: ${st.n}`); a3.show(`E = ${fix(st.n * QDT, 1)} MeV`); };
  async function collide(force = false) {
    const free = parts.filter((p) => !p.busy);
    const d = free.find((p) => p.isD), t = free.find((p) => !p.isD);
    if (!d || !t) return;
    d.busy = t.busy = true;
    const meet = posOf(Math.PI / 2 + (Math.random() - 0.5) * 0.8, 0, 0);       // phía trước (thấy rõ, không có vỏ che)
    const fuse = force ? st.T >= 60 : Math.random() < pFuse();
    const dirIn = Vc(1, 0, 0);
    const pd0 = d.nu.obj.position.clone(), pt0 = t.nu.obj.position.clone();
    const a0 = meet.clone().addScaledVector(dirIn, -0.32), b0 = meet.clone().addScaledVector(dirIn, 0.32);
    await ctx.tween(600, (k) => { d.nu.obj.position.lerpVectors(pd0, a0, k); t.nu.obj.position.lerpVectors(pt0, b0, k); });
    const sp = Math.sqrt(st.T / 100);
    if (fuse) {
      await ctx.tween(380, (k) => { d.nu.obj.position.lerpVectors(a0, meet, k); t.nu.obj.position.lerpVectors(b0, meet, k); }, (k) => k * k);
      d.nu.obj.visible = t.nu.obj.visible = false;
      flash(ctx, A, meet, { color: '#ffe6a0', size: 1.0, ms: 800 }); if (force && ctx.alive && G.A.visible) hnSfx.fuse();
      const he = nucleus({ Z: 2, N: 2, r: 0.046, cap: 4 }); he.obj.position.copy(meet); A.add(he.obj);
      const n = ball(0.035, HN.n); n.position.copy(meet); A.add(n);
      st.n++; updA();
      await ctx.tween(900, (k) => { he.obj.position.copy(meet).add(Vc(0, 0.25 * k, -0.1 * k)); he.obj.scale.setScalar(1 - k * 0.7); n.position.copy(meet).add(Vc(0.3 * k, 0.2 * k, 1.4 * k)); });
      A.remove(he.obj); A.remove(n);
      d.nu.obj.visible = t.nu.obj.visible = true;
    } else {
      // tới gần, chậm lại, bị đẩy bật ra
      const stop = 0.32 - 0.26 * Math.min(1, sp);
      await ctx.tween(380, (k) => { d.nu.obj.position.lerpVectors(a0, meet.clone().addScaledVector(dirIn, -stop), k); t.nu.obj.position.lerpVectors(b0, meet.clone().addScaledVector(dirIn, stop), k); }, (k) => 1 - (1 - k) ** 2);
      if (force && ctx.alive && G.A.visible) hnSfx.bounce();
      await ctx.tween(380, (k) => { d.nu.obj.position.copy(meet).addScaledVector(dirIn, -stop - 0.3 * k).add(Vc(0, 0.1 * k, 0)); t.nu.obj.position.copy(meet).addScaledVector(dirIn, stop + 0.3 * k).add(Vc(0, -0.1 * k, 0)); }, (k) => k * k);
    }
    d.busy = t.busy = false;
    return fuse;
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); st.t += dt;
    if (G.A.visible) {
      const sp = 0.25 + 1.4 * Math.sqrt(st.T / 200);
      parts.forEach((p) => { if (p.busy) return; p.a += dt * sp * (p.isD ? 1.05 : 0.95); p.nu.obj.position.copy(posOf(p.a, p.rr + 0.03 * Math.sin(st.t * 3 + p.a * 5), p.yy)); p.nu.obj.rotation.y += dt; });
      plasmaM.opacity = 0.08 + 0.4 * Math.min(1, st.T / 150) + 0.04 * Math.sin(st.t * 7);
      plasmaCore.material.opacity = 0.1 + 0.45 * Math.min(1, st.T / 180);
      st.acc += dt;
      if (st.acc > 1.6) { st.acc = 0; if (!st.busyRun) collide(); }
    }
    if (G.B.visible) {
      coreFl.forEach((s) => { s.userData.t += dt * 1.8; if (s.userData.t > 1) { s.userData.t = 0; const r = Math.random() * SR * 0.26, a = Math.random() * Math.PI / 2; s.position.set(Math.cos(a) * r, (Math.random() - 0.5) * SR * 0.4, Math.sin(a) * r); } s.set(Math.sin(s.userData.t * Math.PI)); });
      sunGlow.set(0.3 + 0.05 * Math.sin(st.t * 2)); placeRays(st.t * 0.6);
    }
  });

  /* ---------- trạm + nút ---------- */
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return; switching = true;
    const o = G[active], nw = G[k];
    await ctx.tween(320, (t) => o.scale.setScalar(Math.max(0.001, 1 - t))); o.visible = false; o.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    if (ctx.alive) fx.appear({ vol: 0.5 });
    await ctx.tween(420, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false; showCtl();
    if (k === 'A') status('Trạm A · buồng giam plasma (minh hoạ)', 'Kéo nhiệt độ: nguội thì D và T chỉ bật nhau ra; đủ nóng chúng mới nhập lại thành He-4.');
    else status('Trạm B · Mặt Trời: lõi là lò nhiệt hạch', 'Trong lõi rất nóng của Mặt Trời, các hạt nhân nhẹ liên tục nhập lại, toả năng lượng; năng lượng truyền ra ngoài qua vùng bức xạ, vùng đối lưu rồi toả vào không gian.');
  }
  const sT = rangeCtl({ label: 'Nhiệt độ', min: 10, max: 200, step: 10, value: st.T, unit: 'triệu K', onInput: (v) => { st.T = v; fx.pitchOf((v - 10) / 190, { vol: 0.55 }); paintT(v); updA(); status(`Plasma ${v} triệu K`, v < 40 ? 'Còn quá "nguội": hạt nhân chưa đủ nhanh để thắng lực đẩy giữa hai điện tích dương, va chạm chỉ làm chúng bật ra.' : v < 100 ? 'Bắt đầu có phản ứng nhưng còn hiếm.' : 'Đủ nóng: phần lớn va chạm D – T nhập lại thành He-4 và bắn ra neutron.'); } });
  const ctl = ctx.controls([
    { label: 'Trạm A · buồng plasma', onClick: () => pick('A') },
    { label: 'Trạm B · Mặt Trời', onClick: () => pick('B') },
    { label: ic('merge', 'Cho D và T va nhau'), primary: true, onClick: async () => {
      if (st.busyRun) return; st.busyRun = true;
      shot(ctx, posOf(Math.PI / 2, 0, 0).add(Vc(0, 0.05, 0)), { zoom: 0.45, hold: 3500 });
      const ok = await collide(true); st.busyRun = false;
      status(ok ? `Nhiệt hạch: D + T → He-4 + n, toả ${fix(QDT, 1)} MeV` : 'Bị đẩy bật ra: chưa đủ nóng', ok ? 'Neutron không mang điện nên bay thẳng ra khỏi vùng giam; năng lượng của nó có thể dùng để đun nóng.' : 'Ở nhiệt độ này hai hạt nhân lao vào nhau chưa đủ nhanh: lực đẩy Coulomb làm chúng chậm lại rồi đẩy văng ra. Kéo nhiệt độ lên trên 60 triệu K rồi thử lại.');
    } },
    sT,
    { label: ic('zoom', 'Soi lõi Mặt Trời'), onClick: () => { shot(ctx, SC.clone(), { zoom: 0.45, hold: 4500 }); sfx.select(520); status('Lõi Mặt Trời: phản ứng nhiệt hạch', 'Các chấm loé trong lõi tượng trưng cho các phản ứng nhiệt hạch liên tục xảy ra; đó là nguồn năng lượng của Mặt Trời và các ngôi sao.'); } },
  ]);
  function showCtl() {
    ctl[0].classList.toggle('primary', active === 'A'); ctl[1].classList.toggle('primary', active === 'B');
    [ctl[2], ctl[3]].forEach((e) => { e.style.display = active === 'A' ? '' : 'none'; });
    ctl[4].style.display = active === 'B' ? '' : 'none';
  }
  ctx.runs.nong = async () => {
    if (active !== 'A') await pick('A');
    st.T = 20; sT.set(20); paintT(20); updA(); st.busyRun = true;
    shot(ctx, posOf(Math.PI / 2, 0, 0), { zoom: 0.45, hold: 7000 });
    await collide(true);
    st.T = 150; sT.set(150); paintT(150); updA();
    await ctx.sleep(400); await collide(true); st.busyRun = false;
    if (ctx.alive) ctx.info('Kiểm tra', 'Ở 20 triệu K, D và T bị đẩy bật ra; ở 150 triệu K chúng nhập lại thành He-4. Điều kiện quyết định là <b>nhiệt độ rất cao</b>.');
  };
  wireShort(ctx.page);
  paintT(st.T); updA(); showCtl();
  status('Trạm A · buồng giam plasma (minh hoạ)', 'Các hạt nhân D (1 proton, 1 neutron) và T (1 proton, 2 neutron) chạy vòng trong plasma. Kéo nhiệt độ lên rồi bấm "Cho D và T va nhau".');
}

export const page78 = {
  title: 'Phản ứng nhiệt hạch',
  caption: ['Hình 7.8. Buồng giam plasma (minh hoạ) và Mặt Trời', 'Chỉnh nhiệt độ, cho D và T va nhau; xem lõi Mặt Trời'],
  html,
  scene,
};
