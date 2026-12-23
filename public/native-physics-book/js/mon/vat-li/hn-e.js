// Chương 7 · trang 7.5: phản ứng hạt nhân — bảo toàn số nucleon A và điện tích Z (Dạng 4); năng lượng phản ứng Q toả / thu (Dạng 5).
// Mô hình, hàng sau: "máy bắn hạt" — nguồn trong hộp chì (α hoặc D) bắn vào bình bia thuỷ tinh có hạt nhân bia (phóng to), hạt nhẹ sinh ra
// bay sang ống đếm Geiger. Hàng giữa: các khối chữ ghép phương trình  A + B → C + ?  (khối "?" nhận hạt người học chọn từ khay hạt bên phải).
// Hàng trước: hai cân nhỏ — CÂN SỐ KHỐI (mỗi khối gỗ = 1 nucleon) và CÂN ĐIỆN TÍCH (khối đỏ = +1, bóng xanh kéo lên = −1 của electron).
// Chọn đúng hạt → hai cân thăng bằng; chọn sai → cân lệch. "Chạy phản ứng" diễn lại trong bình bia; hộp màn hình đọc Σm trước, Σm sau, Q.
// Ba phản ứng: N-14 + α → O-17 + p (Dạng 4, Q = −1,20 MeV thu) · D + T → He-4 + n (Dạng 5, 17,6 MeV toả) · C-14 → N-14 + e⁻ (β⁻ tự phát).
import * as THREE from 'three';
import { sound } from '../../engine/sound.js';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, NUCLIDES, reactionQ, MU_P, MU_N, MU_E } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, ball, decal, flatText, shot, canvas2d, canvasTex, glow, routeWire } from './mem-kit.js';
import { HN, nucleus, leadPig, geiger, beamBalance, displayBox, hnSfx, flash, nucH, drawNuc, photon } from './hn-kit.js';

const B0 = 0.07;
const M_C14 = 13.99995;                                     // khối lượng hạt nhân C-14 (u), số liệu tham khảo
const PART = {
  n: { A: 1, Z: 0, sym: 'n', name: 'neutron', m: MU_N },
  p: { A: 1, Z: 1, sym: 'p', name: 'proton', m: MU_P },
  a: { A: 4, Z: 2, sym: 'He', name: 'hạt α', m: 4.0015 },
  em: { A: 0, Z: -1, sym: 'e', name: 'electron', m: MU_E },
  ep: { A: 0, Z: 1, sym: 'e', name: 'positron', m: MU_E },
  g: { A: 0, Z: 0, sym: 'γ', name: 'photon γ', m: 0 },
};
const NU = (id) => ({ ...NUCLIDES[id], id });
const REACT = [
  { key: 'N', title: 'N-14 + α → O-17 + ?', L: [NU('N-14'), { ...PART.a, id: 'a' }], R: [NU('O-17')], X: 'p', proj: 'a', target: 'N-14', product: 'O-17', src: 'α' },
  { key: 'DT', title: 'D + T → He-4 + ?', L: [NU('H-2'), NU('H-3')], R: [NU('He-4')], X: 'n', proj: 'H-2', target: 'H-3', product: 'He-4', src: 'D' },
  { key: 'C', title: 'C-14 → N-14 + ?', L: [{ Z: 6, A: 14, m: M_C14, sym: 'C', name: 'carbon', id: 'C-14' }], R: [NU('N-14')], X: 'em', proj: null, target: 'C-14', product: 'N-14', src: '' },
];

const html = `
<p class="lead">Bắn một hạt α vào hạt nhân nitrogen, hạt nhân biến thành oxygen và văng ra một hạt nhỏ. Hạt nhỏ đó là gì? Hai định luật bảo toàn cho ta câu trả lời mà không cần nhìn thấy nó.</p>

<h3>1. Phản ứng hạt nhân</h3>
<p>Là quá trình các hạt nhân <b>tương tác với nhau và biến đổi thành hạt nhân khác</b>. Có hai loại:</p>
<ul>
  <li><b>tự phát</b>: phóng xạ (một hạt nhân tự biến đổi);</li>
  <li><b>kích thích</b>: bắn phá hạt nhân, phân hạch, nhiệt hạch.</li>
</ul>

<h3>2. Các định luật bảo toàn</h3>
${keybox('Phản ứng A₁Z₁A + A₂Z₂B → A₃Z₃C + A₄Z₄D', `
<div class="fx"><b>A₁ + A₂ = A₃ + A₄</b><b>Z₁ + Z₂ = Z₃ + Z₄</b></div>
<p>Bảo toàn: <b>số nucleon A</b>, <b>điện tích Z</b>, năng lượng toàn phần, động lượng.</p>
<p><b>Không</b> bảo toàn: khối lượng nghỉ; số proton và số neutron riêng rẽ.</p>`)}
<p>Kí hiệu các hạt hay gặp: neutron ${nucH(1, 0, 'n')}, proton ${nucH(1, 1, 'p')} (hay ${nucH(1, 1, 'H')}), hạt α = ${nucH(4, 2, 'He')}, electron ${nucH(0, -1, 'e')}, positron ${nucH(0, '+1', 'e')}, photon γ (A = 0, Z = 0).</p>

<h3>3. Ví dụ (Dạng 4)</h3>
<p>Hoàn thành phản ứng ${nucH(14, 7, 'N')} + ${nucH(4, 2, 'He')} → ${nucH(17, 8, 'O')} + X.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>A<sub>X</sub> = 14 + 4 − 17 = 1</div>
<div>Z<sub>X</sub> = 7 + 2 − 8 = 1</div>
<div>→ X là <b>proton</b> ${nucH(1, 1, 'H')}</div>
</div>

<h3>4. Năng lượng của phản ứng</h3>
${keybox('Năng lượng toả / thu', `
<div class="fx"><b>Q = (m<sub>trước</sub> − m<sub>sau</sub>)·c²</b></div>
<span class="fx-note">khối lượng theo u → nhân 931,5 ra MeV</span>
<p>Q &gt; 0: <b>toả</b> năng lượng (khối lượng trước lớn hơn sau); Q &lt; 0: <b>thu</b> năng lượng.</p>`)}
<div class="sol"><div class="sol-h">Ví dụ (Dạng 5): ${nucH(2, 1, 'H')} + ${nucH(3, 1, 'H')} → ${nucH(4, 2, 'He')} + ${nucH(1, 0, 'n')}</div>
<div>m<sub>D</sub> = 2,0136 u; m<sub>T</sub> = 3,0155 u; m<sub>He</sub> = 4,0015 u; m<sub>n</sub> = 1,0087 u</div>
<div>Δm = (2,0136 + 3,0155) − (4,0015 + 1,0087) = 0,0189 u</div>
<div>Q ≈ 0,0189·931,5 ≈ <b>17,6 MeV</b> (toả)</div>
</div>
<p><b>Bẫy hay gặp:</b> "phản ứng hạt nhân bảo toàn khối lượng" — <b>sai</b>; chính phần khối lượng chênh lệch biến thành năng lượng.</p>

${predict({
  q: `Trong phản ứng ${nucH(14, 7, 'N')} + ${nucH(4, 2, 'He')} → ${nucH(17, 8, 'O')} + X, hạt X là`,
  options: ['neutron', 'proton', 'electron', 'hạt α'],
  answer: 'b', run: 'nhuDe',
  explain: 'A = 18 − 17 = 1, Z = 9 − 8 = 1 → proton.',
})}

${tf({
  stem: `Xét phản ứng ${nucH(2, 1, 'H')} + ${nucH(3, 1, 'H')} → ${nucH(4, 2, 'He')} + X toả năng lượng 17,6 MeV.`,
  items: [
    { s: 'X là neutron.', a: true, why: 'A = 5 − 4 = 1, Z = 2 − 2 = 0.' },
    { s: 'Tổng khối lượng các hạt trước phản ứng bằng tổng khối lượng các hạt sau phản ứng.', a: false, why: 'Khối lượng trước lớn hơn sau 0,0189 u; phần chênh lệch biến thành 17,6 MeV toả ra.' },
    { s: 'Tổng số proton trước và sau phản ứng bằng nhau.', a: true, why: 'Trước: 1 + 1 = 2; sau: 2 + 0 = 2 (ở phản ứng này; trong phóng xạ β số proton có thể đổi).' },
    { s: 'Phản ứng này thu năng lượng vì tạo ra hạt nhân nặng hơn.', a: false, why: 'Q > 0 → toả năng lượng.' },
  ],
})}

${shortAns([
  { q: `Trong phản ứng ${nucH(27, 13, 'Al')} + ${nucH(4, 2, 'He')} → ${nucH(30, 15, 'P')} + X, hạt X có số khối bằng bao nhiêu?`, a: 1, tol: 0, unit: '', why: 'A = 27 + 4 − 30 = 1; Z = 13 + 2 − 15 = 0 → X là neutron.' },
  { q: 'Phản ứng có tổng khối lượng các hạt trước là 18,00073 u và sau là 18,00202 u. Phản ứng toả hay thu bao nhiêu MeV? (Ghi số âm nếu thu năng lượng, làm tròn hai chữ số thập phân.)', a: -1.2, tol: 0.01, unit: 'MeV', why: 'Q = (18,00073 − 18,00202)·931,5 ≈ −1,20 MeV → thu 1,20 MeV.' },
])}

${teacher(`<p>Bình bia trên mô hình phóng to hạt nhân để thấy hạt bay vào – hạt bay ra; phản ứng N-14 + α là phản ứng Rutherford dùng để phát hiện proton.
Khối lượng N-14, O-17, C-14 lấy từ bảng khối lượng hạt nhân tham khảo; D, T, He-4, n đúng số của đề.
Bóng xanh trên cân điện tích là điện tích −1 của electron (kéo đĩa lên một đơn vị).</p>`)}
`;

/* ---------- khối chữ ghép phương trình (mặt nghiêng có in kí hiệu) ---------- */
function eqTile(w = 0.5) {
  const obj = new THREE.Group();
  const sh = new THREE.Shape(); const D = 0.32, H0 = 0.06, H1 = 0.3;
  sh.moveTo(-D / 2, 0); sh.lineTo(D / 2, 0); sh.lineTo(D / 2, H0); sh.lineTo(-D / 2, H1); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2 });
  geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2);
  obj.add(solid(geo, P.wood, { crease: 35 }));
  const [c, g] = canvas2d(512, 384); const t = canvasTex(c);
  const ang = Math.atan2(H1 - H0, D), L = Math.hypot(D, H1 - H0);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.9, L * 0.86), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.rotation.x = -Math.PI / 2 + ang; face.position.set(0, (H0 + H1) / 2 + 0.013, 0); face.raycast = () => {};
  obj.add(face);
  let key = '';
  obj.set = (A, Z, sym, name, state = 'n') => {
    const k = `${A}|${Z}|${sym}|${name}|${state}`; if (k === key) return; key = k;
    g.fillStyle = state === 'ok' ? '#e3f1dc' : state === 'bad' ? '#f6dcd6' : state === 'q' ? '#fff3d0' : '#fbf4e2'; g.fillRect(0, 0, 512, 384);
    g.strokeStyle = state === 'ok' ? '#2f6a3c' : state === 'bad' ? '#b2413a' : '#c9b48c'; g.lineWidth = 12; g.strokeRect(8, 8, 496, 368);
    if (sym === '?') { g.fillStyle = '#b27a1e'; g.font = '800 220px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 256, 200); }
    else {
      g.font = '800 170px "Be Vietnam Pro"';
      const px = 170, ww = (() => { g.save(); g.font = `700 ${px / 2}px "Be Vietnam Pro"`; const a = Math.max(g.measureText(String(A)).width, g.measureText(String(Z)).width); g.font = `800 ${px}px "Be Vietnam Pro"`; const r = a + px * 0.06 + g.measureText(sym).width; g.restore(); return r; })();
      drawNuc(g, 256 - ww / 2, 170, A, Z, sym, px, '#2a2d33');
      g.fillStyle = '#5a5f66'; g.font = '700 46px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, 256, 330);
    }
    t.needsUpdate = true;
  };
  return obj;
}
/** dấu + / → nổi trên bàn */
function sign(ch) {
  const g = new THREE.Group();
  const bar = (w, h, x = 0, y = 0, rz = 0) => { const b = rbox(w, h, 0.05, 0.015, 0x2a2d33, { crease: 0 }); b.position.set(x, y, 0); b.rotation.z = rz; g.add(b); };
  if (ch === '+') { bar(0.18, 0.045, 0, 0.12); bar(0.045, 0.18, 0, 0.03); }
  else { bar(0.26, 0.045, -0.02, 0.12); bar(0.12, 0.045, 0.08, 0.152, -0.6); bar(0.12, 0.045, 0.08, 0.088 - 0.002, 0.6); }
  return g;
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const ZB = -0.6, YBm = B0 + 0.3;                            // trục chùm hạt

  /* ---------- máy bắn hạt ---------- */
  const pig = leadPig({ w: 0.5, h: 0.4, d: 0.42, slot: 0.07, label: 'NGUỒN' });
  const PY0 = YBm - pig.userData.mouth.y;                     // đáy hộp chì
  pig.position.set(-2.05, PY0, ZB); ctx.add(pig);
  const riser = rbox(0.56, PY0 - B0, 0.46, 0.02, 0x5e6268); riser.position.set(-2.05, B0, ZB); ctx.add(riser);
  const srcTag = decal('α', { h: 0.12, color: '#f2c230' }); srcTag.position.set(-2.05 + 0.17, PY0 + 0.3, ZB + 0.212); ctx.add(srcTag, { pop: false });
  const guide = disc(0.04, 0.55, HN.lead, { seg: 16, y0: -0.275 }); guide.rotation.z = -Math.PI / 2; guide.position.set(-1.5, YBm, ZB); ctx.add(guide);
  [-1.66, -1.34].forEach((x) => { const s = rbox(0.05, YBm - B0 - 0.04, 0.12, 0.015, 0x5e6268); s.position.set(x, B0, ZB); ctx.add(s); });
  // bình bia
  const CELL = Vc(-0.55, B0, ZB);
  const cellG = new THREE.Group(); cellG.position.copy(CELL); ctx.add(cellG);
  cellG.add(disc(0.42, 0.06, P.steel, { seg: 40 }));
  const glass = solid(new THREE.CylinderGeometry(0.36, 0.36, 0.56, 48, 1, true).translate(0, 0.28, 0), P.acrylic, { opacity: 0.2, crease: 0, side: THREE.DoubleSide }); glass.position.y = 0.06; cellG.add(glass);
  const lidC = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 10, 48), new THREE.MeshBasicMaterial({ color: 0x8d949b })); lidC.rotation.x = Math.PI / 2; lidC.position.y = 0.62; lidC.raycast = () => {}; cellG.add(lidC);
  [[-0.36, 'in'], [0.36, 'out']].forEach(([x]) => { const pt = disc(0.05, 0.1, P.steel, { seg: 14, y0: -0.05 }); pt.rotation.z = Math.PI / 2; pt.position.set(x, YBm - B0, 0); cellG.add(pt); });
  const cellT = decal('BÌNH BIA (phóng to)', { h: 0.04, color: '#3a3f46' }); cellT.position.set(0, 0.03, 0.422); cellG.add(cellT);
  const tgt = nucleus({ Z: 7, N: 7, r: 0.055 }); tgt.obj.position.set(0, YBm - B0, 0); cellG.add(tgt.obj);
  // máy đếm Geiger: ống đếm trên giá, hộp đếm phía sau
  const gm = geiger({ title: 'MÁY ĐẾM', w: 0.8, unit: 'hạt bay ra' }); gm.obj.position.set(1.0, B0, ZB - 0.08); gm.obj.scale.setScalar(0.85); ctx.add(gm.obj);
  const probeStand = new THREE.Group(); probeStand.position.set(0.2, B0, ZB); ctx.add(probeStand);
  probeStand.add(disc(0.1, 0.03, P.bakelite, { seg: 20 }));
  const pPost = disc(0.018, YBm - B0 - 0.02, P.steel, { seg: 10 }); pPost.position.y = 0.03; probeStand.add(pPost);
  gm.probe.rotation.y = Math.PI; gm.probe.position.set(0.0, YBm - B0, 0); probeStand.add(gm.probe);
  ctx.add(routeWire([Vc(0.56, YBm, ZB), Vc(0.6, B0 + 0.02, ZB), Vc(0.68, B0 + 0.02, ZB)], 0x2a2a2e, { r: 0.014, rad: 0.05 }), { pop: false });

  /* ---------- màn hình Σm, Q ---------- */
  const box = displayBox({ title: 'KHỐI LƯỢNG · NĂNG LƯỢNG', w: 1.15, rows: 3 }); box.obj.position.set(1.95, B0, ZB); ctx.add(box.obj);
  const [l1, l2, l3] = box.lcds;

  /* ---------- phương trình bằng khối chữ ---------- */
  const EZ = 0.28;
  const tiles = { L0: eqTile(), L1: eqTile(), R0: eqTile(), X: eqTile() };
  const XS = { L0: -2.05, s1: -1.6, L1: -1.15, ar: -0.62, R0: -0.08, s2: 0.37, X: 0.82 };
  Object.entries(tiles).forEach(([k, t]) => { t.position.set(XS[k], B0, EZ); ctx.add(t); });
  const s1 = sign('+'); s1.position.set(XS.s1, B0, EZ); ctx.add(s1);
  const ar = sign('→'); ar.position.set(XS.ar, B0, EZ); ctx.add(ar);
  const s2 = sign('+'); s2.position.set(XS.s2, B0, EZ); ctx.add(s2);

  /* ---------- khay hạt ---------- */
  const tray = new THREE.Group(); tray.position.set(1.95, B0, 0.42); ctx.add(tray);
  tray.add(rbox(1.15, 0.05, 0.62, 0.03, P.wood));
  const KEYS = ['n', 'p', 'a', 'em', 'ep', 'g'];
  const tokens = {};
  KEYS.forEach((k, i) => {
    const pt = PART[k], x = -0.38 + (i % 3) * 0.38, z = -0.14 + Math.floor(i / 3) * 0.28;
    const tk = new THREE.Group(); tk.position.set(x, 0.05, z); tray.add(tk);
    tk.add(disc(0.15, 0.04, 0xf2e8d2, { seg: 28 }));
    const [c, g] = canvas2d(256, 256); g.fillStyle = '#fbf4e2'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    const col = k === 'em' ? '#2f7fc1' : k === 'ep' ? '#7d4fc9' : k === 'g' ? '#b27a1e' : k === 'n' ? '#5e6268' : '#c8553d';
    if (k === 'g') { g.fillStyle = col; g.font = '800 130px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('γ', 128, 120); }
    else { const px = 110; g.font = `800 ${px}px "Be Vietnam Pro"`; drawNuc(g, k === 'a' ? 40 : 62, 118, pt.A, k === 'ep' ? '+1' : pt.Z, pt.sym, px, col); }
    g.fillStyle = '#5a5f66'; g.font = '700 30px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(pt.name, 128, 212);
    const f = new THREE.Mesh(new THREE.CircleGeometry(0.14, 32), new THREE.MeshBasicMaterial({ map: canvasTex(c) })); f.rotation.x = -Math.PI / 2; f.position.y = 0.042; f.raycast = () => {}; tk.add(f);
    const hit = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.1, 16), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })); hit.position.y = 0.05; tk.add(hit);
    ctx.pick(hit, () => choose(k));
    tokens[k] = tk;
  });
  const trayT = flatText('KHAY HẠT · chạm để chọn', { h: 0.05, color: '#e9e4da', weight: 700 }); trayT.position.set(1.95, B0 + 0.003, 0.84); ctx.add(trayT, { pop: false });

  /* ---------- hai cân ---------- */
  const BZ = 1.32;
  const balA = beamBalance({ arm: 0.55, H: 0.72, panR: 0.24, hang: 0.3, base: 0.55, hex: P.brass }); balA.obj.position.set(-1.35, B0, BZ); ctx.add(balA.obj);
  const balZ = beamBalance({ arm: 0.55, H: 0.72, panR: 0.24, hang: 0.3, base: 0.55, hex: P.brass }); balZ.obj.position.set(0.25, B0, BZ); ctx.add(balZ.obj);
  const tA = flatText('CÂN SỐ KHỐI A', { h: 0.06, color: '#e9e4da', weight: 800 }); tA.position.set(-1.35, B0 + 0.003, BZ + 0.42); ctx.add(tA, { pop: false });
  const tZ = flatText('CÂN ĐIỆN TÍCH Z', { h: 0.06, color: '#e9e4da', weight: 800 }); tZ.position.set(0.25, B0 + 0.003, BZ + 0.42); ctx.add(tZ, { pop: false });
  const lbl = (txt, x) => { const t = flatText(txt, { h: 0.045, color: '#c9c3b5', weight: 700 }); t.position.set(x, B0 + 0.003, BZ + 0.3); ctx.add(t, { pop: false }); };
  lbl('trước', -1.9); lbl('sau', -0.8); lbl('trước', -0.3); lbl('sau', 0.8);
  const cubeGeo = new THREE.BoxGeometry(0.055, 0.055, 0.055);
  function fillPan(pan, n, hex, neg = 0) {
    pan.children.filter((c) => c.userData.cube).forEach((c) => pan.remove(c));
    for (let i = 0; i < n; i++) {
      const layer = Math.floor(i / 9), j = i % 9;
      const c = solid(cubeGeo, hex, { crease: 10 }); c.position.set(((j % 3) - 1) * 0.062, 0.028 + layer * 0.058, (Math.floor(j / 3) - 1) * 0.062); c.userData.cube = true; pan.add(c);
    }
    for (let i = 0; i < neg; i++) {
      const b = ball(0.06, HN.e); b.position.set(0.12, 0.42 + i * 0.13, 0); b.userData.cube = true; pan.add(b);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.36, 4), new THREE.MeshBasicMaterial({ color: 0x5a5f66 })); str.position.set(0.12, 0.2, 0); str.userData.cube = true; pan.add(str);
      const ml = decal('−1', { h: 0.06, color: '#ffffff' }); ml.position.set(0.12, 0.42 + i * 0.13, 0.062); ml.userData.cube = true; pan.add(ml);
    }
  }

  /* ---------- trạng thái ---------- */
  let R = REACT[0], chosen = null, busy = false;
  const sumA = (l) => l.reduce((s, p) => s + p.A, 0), sumZ = (l) => l.reduce((s, p) => s + p.Z, 0);
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function paintEq() {
    const [a, b] = R.L, c = R.R[0];
    tiles.L0.set(a.A, a.Z, a.sym, a.id === 'a' ? 'hạt α' : a.id === 'H-2' ? 'deuterium' : a.name);
    tiles.L1.visible = !!b; s1.visible = !!b;
    if (b) tiles.L1.set(b.A, b.Z, b.sym, b.id === 'a' ? 'hạt α' : b.id === 'H-3' ? 'tritium' : b.name);
    tiles.R0.set(c.A, c.Z, c.sym, c.name);
    if (!chosen) tiles.X.set(' ', ' ', '?', '', 'q');
    else { const p = PART[chosen], ok = chosen === R.X; tiles.X.set(p.A, chosen === 'ep' ? '+1' : p.Z, p.sym, p.name, ok ? 'ok' : 'bad'); }
  }
  function weigh() {
    const L = R.L, Rr = chosen ? [...R.R, PART[chosen]] : R.R;
    const aL = sumA(L), aR = sumA(Rr), zL = sumZ(L), zR = sumZ(Rr);
    fillPan(balA.panL, aL, 0xd9b46a); fillPan(balA.panR, aR, 0xd9b46a);
    const zPos = (l) => l.reduce((s, p) => s + Math.max(0, p.Z), 0), zNeg = (l) => l.reduce((s, p) => s + Math.max(0, -p.Z), 0);
    fillPan(balZ.panL, zPos(L), HN.p, zNeg(L)); fillPan(balZ.panR, zPos(Rr), HN.p, zNeg(Rr));
    balA.setTilt(Math.max(-0.35, Math.min(0.35, (aL - aR) * 0.12)));
    balZ.setTilt(Math.max(-0.35, Math.min(0.35, (zL - zR) * 0.12)));
    return { aL, aR, zL, zR };
  }
  function masses() {
    const mL = R.L.reduce((s, p) => s + p.m, 0), mR = [...R.R, PART[R.X]].reduce((s, p) => s + p.m, 0);
    return { mL, mR, Q: reactionQ(R.L.map((p) => p.m), [...R.R, PART[R.X]].map((p) => p.m)) };
  }
  function setReaction(i) {
    R = REACT[i]; chosen = null;
    tgt.set(R.L[R.L.length - 1].Z === 6 ? 6 : NUCLIDES[R.target]?.Z ?? 6, (NUCLIDES[R.target]?.A ?? 14) - (NUCLIDES[R.target]?.Z ?? 6));
    srcTag.visible = !!R.src; if (R.src) { srcTag.material.map.dispose(); const nd = decal(R.src, { h: 0.12, color: '#f2c230' }); srcTag.material.map = nd.material.map; srcTag.geometry.dispose(); srcTag.geometry = nd.geometry; }
    paintEq(); weigh();
    l1.show('Σm trước = …'); l2.show('Σm sau = …'); l3.show('Q = …');
    Object.values(tokens).forEach((t) => { t.visible = true; t.position.y = 0.05; });
    status(`Phản ứng ${R.title}`, 'Chạm một hạt trên khay (hoặc bấm nút) để đặt vào ô "?". Hai cân phía trước cho biết số khối A và điện tích Z hai vế đã bằng nhau chưa.');
  }
  async function choose(k) {
    if (busy) return; busy = true;
    try {
      // hạt bay từ khay vào ô "?"
      Object.values(tokens).forEach((t) => { t.visible = true; });
      const tk = tokens[k], from = tk.getWorldPosition(new THREE.Vector3()); ctx.group.worldToLocal(from);
      const to = Vc(XS.X, B0 + 0.4, EZ);
      const fly = tk.clone(); fly.position.copy(from); ctx.add(fly, { pop: false }); tk.visible = false;
      hnSfx.whoosh(true);
      await ctx.tween(600, (q) => { fly.position.copy(from).lerp(to, q); fly.position.y += Math.sin(q * Math.PI) * 0.5; }, (q) => q * q * (3 - 2 * q));
      ctx.remove(fly);
      chosen = k; paintEq();
      shot(ctx, Vc(-0.55, B0 + 0.5, BZ), { zoom: 0.55, hold: 3500 });
      const w = weigh(); if (ctx.alive) sfx.knock({ vol: 0.45 });
      const ok = k === R.X;
      if (ok) { if (ctx.alive) sound.ok(); status(`Đúng: X là ${PART[k].name}`, `Số khối: ${w.aL} = ${w.aR} · điện tích: ${w.zL} = ${w.zR}. Cả hai cân thăng bằng. Bấm "Chạy phản ứng" để xem trong bình bia.`); }
      else { if (ctx.alive) sound.no(); status(`Chưa đúng: ${PART[k].name} làm cân lệch`, `Số khối: trước ${w.aL}, sau ${w.aR}${w.aL === w.aR ? ' (bằng)' : ''} · điện tích: trước ${w.zL}, sau ${w.zR}${w.zL === w.zR ? ' (bằng)' : ''}. Cần A = ${w.aL - sumA(R.R)}, Z = ${w.zL - sumZ(R.R)}.`); }
    } finally { busy = false; }
  }
  async function run() {
    if (busy) return; busy = true;
    try {
      if (chosen !== R.X) { chosen = R.X; paintEq(); weigh(); }
      const c = CELL.clone().add(Vc(0, YBm - B0, 0));
      shot(ctx, c.clone().add(Vc(0.3, 0.1, 0)), { zoom: 0.5, hold: 6000 });
      if (R.proj) {
        const pj = R.proj === 'a' ? { Z: 2, N: 2 } : { Z: 1, N: 1 };
        const p = nucleus({ ...pj, r: 0.045 }); p.obj.position.set(-1.78, YBm, ZB); ctx.add(p.obj, { pop: false });
        status(R.proj === 'a' ? 'Hạt α bay ra khỏi nguồn…' : 'Hạt nhân D bay ra khỏi nguồn…', 'Hạt được bắn vào hạt nhân bia trong bình.');
        hnSfx.whoosh(true);
        await ctx.tween(1300, (q) => p.obj.position.lerpVectors(Vc(-1.78, YBm, ZB), c.clone().add(Vc(-0.1, 0, 0)), q), (q) => q);
        ctx.remove(p.obj);
      } else {
        status('Hạt nhân C-14 tự phân rã…', 'Không cần bắn gì vào: đây là phản ứng tự phát (phóng xạ β⁻).');
        for (let i = 0; i < 25; i++) { tgt.wobble(0.2 + i * 0.03); await ctx.sleep(30); if (!ctx.alive) return; }
        tgt.wobble(0);
      }
      flash(ctx, ctx.group, c, { color: '#ffd27a', size: 0.9, ms: 700 }); hnSfx.pop(0.7);
      const pr = NUCLIDES[R.product]; tgt.set(pr.Z, pr.A - pr.Z);
      // hạt nhẹ bay ra sang ống đếm
      const X = PART[R.X];
      let out;
      if (R.X === 'g') out = photon(); else if (R.X === 'p') out = ball(0.045, HN.p); else if (R.X === 'n') out = ball(0.045, HN.n); else out = ball(0.03, HN.e);
      out.position.copy(c); ctx.add(out, { pop: false });
      await ctx.tween(900, (q) => out.position.lerpVectors(c, Vc(0.05, YBm, ZB), q), (q) => q);
      ctx.remove(out); gm.click(true); if (ctx.alive) sfx.geiger({ vol: 0.6 });
      const m = masses();
      l1.show(`Σm trước=${fix(m.mL, 5)} u`); l2.show(`Σm sau=${fix(m.mR, 5)} u`); l3.show(`Q=${fix(m.Q, 2)} MeV`);
      status(`${R.title.replace('?', X.name)}: Q = ${fix(m.Q, 2)} MeV (${m.Q > 0 ? 'toả' : 'thu'} năng lượng)`,
        m.Q > 0 ? `Khối lượng trước lớn hơn sau ${fix(m.mL - m.mR, 5)} u → phần chênh lệch biến thành năng lượng toả ra.` : `Khối lượng sau lớn hơn trước ${fix(m.mR - m.mL, 5)} u → phản ứng thu năng lượng: hạt α phải có động năng đủ lớn mới gây được phản ứng.`);
    } finally { busy = false; }
  }
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); balA.update(dt); balZ.update(dt); gm.update(); tgt.obj.rotation.y += dt * 0.4; });
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: N-14 + α'), primary: true, onClick: async () => {
      if (busy) return; setReaction(0); await choose('p'); await run();
      if (ctx.alive) ctx.info('Như đề (Dạng 4)', 'A<sub>X</sub> = 14 + 4 − 17 = 1; Z<sub>X</sub> = 7 + 2 − 8 = 1 → X là <b>proton</b>. Hai cân thăng bằng; ống đếm ghi nhận hạt bay ra. Phản ứng này thu 1,20 MeV.');
    } },
    { label: ic('merge', 'D + T'), onClick: () => { if (!busy) { setReaction(1); sfx.appear({ vol: 0.55 }); } } },
    { label: ic('radiation', 'C-14 (β⁻)'), onClick: () => { if (!busy) { setReaction(2); sfx.appear({ vol: 0.55 }); } } },
    { label: ic('play', 'Chạy phản ứng'), onClick: () => run() },
    { label: ic('erase', 'Bỏ chọn'), onClick: () => { if (!busy) { chosen = null; paintEq(); weigh(); Object.values(tokens).forEach((t) => { t.visible = true; }); } } },
  ]);
  void btns;
  ctx.runs.nhuDe = async () => { setReaction(0); await choose('p'); await run(); if (ctx.alive) ctx.info('Kiểm tra', 'Chỉ khi đặt <b>proton</b> vào ô "?" thì cả cân số khối (18 = 18) và cân điện tích (9 = 9) mới thăng bằng.'); };
  wireShort(ctx.page);
  setReaction(0);
  balA.setTilt(balA.tilt, true);
}

export const page75 = {
  title: 'Phản ứng hạt nhân',
  caption: ['Hình 7.5. Máy bắn hạt, phương trình phản ứng và hai cân bảo toàn', 'Chạm hạt trên khay; Chạy phản ứng; đổi phản ứng'],
  html,
  scene,
};
