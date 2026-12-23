// Chương 7 · trang 7.2: cấu tạo hạt nhân, kí hiệu ᴬ_Z X, đồng vị, lực hạt nhân; số hạt nhân trong một khối chất (Dạng 2).
// Mô hình: bàn lắp ráp hạt nhân — khay bi proton (đỏ) và khay bi neutron (xám) bên trái; giá đỡ ở giữa giữ hạt nhân xếp chặt; bảng kí hiệu
// ᴬ_Z X trên giá gỗ; kệ đồng vị (các đồng vị cùng Z) phía sau – phải; cân điện tử với lọ mẫu 1 g + hộp màn hình tính N = m/M·NA phía trước – phải;
// bảng tuần hoàn thu gọn in trên giấy trước bàn (ô của Z hiện tại tô đỏ). Nút +/− proton/neutron có hoạt cảnh viên bi bay giữa khay và hạt nhân.
// Nút "Lực hạt nhân": vạch nối vàng giữa các nucleon KỀ NHAU (lực hút rất mạnh nhưng tầm tác dụng rất ngắn ~10⁻¹⁵ m).
import * as THREE from 'three';
import { sfx as fx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, ELEMENTS, nucleiCount, NA } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, decal, flatText, shot, lcdPlate, solid, glow, arrow } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { HN, nucleus, nucPlate, displayBox, hnSfx, nucH, SYMS, flash } from './hn-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const R1 = 0.068;                                        // bán kính một nucleon trên mô hình
const PED = new THREE.Vector3(-0.7, B0, 0.05);         // giá đỡ hạt nhân
const CRADLE = 0.55;                                     // độ cao vành đỡ
const TRAY_P = new THREE.Vector3(-2.05, B0, -0.62), TRAY_N = new THREE.Vector3(-2.05, B0, 0.22);
const ISO = { 1: [1, 2, 3], 2: [3, 4], 3: [6, 7], 6: [12, 13, 14], 7: [14, 15], 8: [16, 17, 18], 13: [27], 26: [54, 56, 57, 58], 27: [59, 60], 53: [127, 131], 82: [206, 207, 208], 88: [226], 92: [234, 235, 238], 94: [239] };
const nameOf = (Z, A) => (Z === 1 && A === 2 ? 'deuterium' : Z === 1 && A === 3 ? 'tritium' : ELEMENTS[Z] ? ELEMENTS[Z][1] : SYMS[Z] || '?');

const html = `
<p class="lead">Hạt nhân ở tâm nguyên tử được ghép từ hai loại hạt rất nhỏ. Bên phải là bàn lắp ráp: thêm, bớt từng hạt để thấy kí hiệu hạt nhân thay đổi ra sao.</p>

<h3>1. Nucleon: proton và neutron</h3>
<ul>
  <li><b>Proton</b> (bi đỏ): mang điện tích <b>+e</b>.</li>
  <li><b>Neutron</b> (bi xám): <b>không mang điện</b>.</li>
  <li>Proton và neutron gọi chung là <b>nucleon</b>.</li>
</ul>

${keybox('Kí hiệu hạt nhân', `
<div class="fx"><b>${nucH('A', 'Z', 'X')}</b><b>A = Z + N</b></div>
<ul>
  <li><b>Z</b> (số dưới) = <b>số proton</b> = nguyên tử số = số thứ tự trong bảng tuần hoàn.</li>
  <li><b>A</b> (số trên) = <b>số khối</b> = tổng số nucleon.</li>
  <li>Số neutron: <b>N = A − Z</b>.</li>
</ul>`)}

<h3>2. Ví dụ (Dạng 2)</h3>
<p>Hạt nhân ${nucH(56, 26, 'Fe')} có bao nhiêu proton, neutron?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Số proton: Z = 26</div>
<div>Số neutron: N = A − Z = 56 − 26 = <b>30</b></div>
</div>

<h3>3. Đồng vị</h3>
<p><b>Đồng vị</b> là các hạt nhân có <b>cùng Z</b> nhưng <b>khác A</b> (khác số neutron). Ví dụ ${nucH(1, 1, 'H')}, ${nucH(2, 1, 'H')} (deuterium), ${nucH(3, 1, 'H')} (tritium); ${nucH(235, 92, 'U')} và ${nucH(238, 92, 'U')}.
Các đồng vị cùng số proton nên có cùng số electron, <b>cùng tính chất hoá học</b>.</p>

<h3>4. Lực hạt nhân</h3>
<p>Các proton đẩy nhau bằng lực điện, vậy mà hạt nhân vẫn không tan rã. Đó là nhờ <b>lực hạt nhân</b>: lực <b>hút rất mạnh</b> giữa các nucleon, <b>không phụ thuộc điện tích</b>, nhưng <b>tầm tác dụng rất ngắn</b> (cỡ 10⁻¹⁵ m), chỉ giữa các nucleon nằm sát nhau.</p>

<h3>5. Số hạt nhân trong một khối chất</h3>
<div class="fx"><b>N = (m/M)·N<sub>A</sub></b><span class="fx-note">m (g), M (g/mol) ≈ A, N<sub>A</sub> = 6,02·10²³ mol⁻¹</span></div>
<div class="sol"><div class="sol-h">Ví dụ: 1 g ${nucH(235, 92, 'U')}</div>
<div>N = (1/235)·6,02·10²³ ≈ <b>2,56·10²¹</b> hạt nhân</div>
</div>
<p><b>Bẫy hay gặp:</b> nhầm Z và A — số <b>trên</b> là số khối, số <b>dưới</b> là số proton; neutron = trên − dưới.</p>

${predict({
  q: `Hạt nhân ${nucH(238, 92, 'U')} có bao nhiêu neutron?`,
  options: ['92', '146', '238', '330'],
  answer: 'b', run: 'u238',
  explain: 'N = A − Z = 238 − 92 = 146.',
})}

${tf({
  stem: `Xét hai hạt nhân ${nucH(235, 92, 'U')} và ${nucH(238, 92, 'U')}:`,
  items: [
    { s: 'Hai hạt nhân này là đồng vị của nhau.', a: true, why: 'Cùng Z = 92, khác A.' },
    { s: 'Hai hạt nhân có cùng số neutron.', a: false, why: 'U-235 có 143 neutron, U-238 có 146 neutron.' },
    { s: 'Hạt nhân U-238 có 238 proton.', a: false, why: '238 là số khối (số nucleon); số proton là 92.' },
    { s: 'Hai nguyên tử urani này có cùng tính chất hoá học.', a: true, why: 'Cùng số proton → cùng số electron → cùng tính chất hoá học.' },
  ],
})}

${shortAns([
  { q: `Hạt nhân ${nucH(27, 13, 'Al')} có bao nhiêu neutron?`, a: 14, tol: 0, unit: 'neutron', why: 'N = 27 − 13 = 14.' },
  { q: 'Trong 2 g heli-4 (M = 4 g/mol) có bao nhiêu proton? Viết kết quả dưới dạng x·10²³, điền x.', a: 6.02, tol: 0.01, unit: '·10²³ proton', why: 'Số hạt nhân: (2/4)·6,02·10²³ = 3,01·10²³; mỗi hạt nhân He có 2 proton → 6,02·10²³ proton.' },
])}

${teacher(`<p>Hạt nhân trên mô hình xếp các nucleon theo mạng xếp chặt; proton và neutron được rải đều trong khối (vị trí từng hạt là minh hoạ, không phải cấu trúc thật).
Lọ mẫu 1 g dùng gần đúng M ≈ A (g/mol). Có thể cho học sinh tự lắp ${nucH(4, 2, 'He')} bằng các nút +/− rồi so với bảng kí hiệu.</p>`)}
`;

/* vị trí ô trong bảng tuần hoàn (cột 0…17, hàng 0…8; hàng 7, 8 là họ lantan, actini) */
function cell(Z) {
  if (Z === 1) return [0, 0]; if (Z === 2) return [17, 0];
  if (Z <= 10) return Z <= 4 ? [Z - 3, 1] : [Z + 7, 1];
  if (Z <= 18) return Z <= 12 ? [Z - 11, 2] : [Z - 1, 2];
  if (Z <= 36) return [Z - 19, 3];
  if (Z <= 54) return [Z - 37, 4];
  if (Z <= 56) return [Z - 55, 5];
  if (Z <= 71) return [Z - 57 + 2, 7];
  if (Z <= 86) return [Z - 72 + 3, 5];
  if (Z <= 88) return [Z - 87, 6];
  return [Z - 89 + 2, 8];
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- khay proton / neutron ---------- */
  const trays = {};
  [['p', TRAY_P, HN.p, 'PROTON', 'điện tích +e'], ['n', TRAY_N, HN.n, 'NEUTRON', 'không mang điện']].forEach(([k, at, hex, name, sub]) => {
    const g = new THREE.Group(); g.position.copy(at); ctx.add(g);
    g.add(rbox(0.78, 0.05, 0.56, 0.03, P.wood));
    [[0, -0.27, 0.78, 0.03], [0, 0.27, 0.78, 0.03]].forEach(([x, z, w, d]) => { const r = rbox(w, 0.06, d, 0.012, P.wood); r.position.set(x, 0.05, z); g.add(r); });
    [[-0.38, 0], [0.38, 0]].forEach(([x]) => { const r = rbox(0.03, 0.06, 0.56, 0.012, P.wood); r.position.set(x, 0.05, 0); g.add(r); });
    const spots = [];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const x = -0.27 + i * 0.18, z = -0.15 + j * 0.15;
      const dimple = disc(0.05, 0.006, 0x8a5f30, { seg: 16, crease: 0, edge: false, shadow: false }); dimple.position.set(x, 0.05, z); g.add(dimple);
      const b = ball(R1, hex); b.position.set(x, 0.05 + R1, z); g.add(b); spots.push(b);
    }
    const t = decal(name, { h: 0.06, color: '#3a2a1a' }); t.position.set(0, 0.07, 0.286); g.add(t);
    const s = flatText(sub, { h: 0.05, color: '#e9e4da', weight: 700 }); s.position.set(0, 0.002, 0.38); g.add(s);
    trays[k] = { g, spots, hex };
  });

  /* ---------- giá đỡ hạt nhân ---------- */
  const ped = new THREE.Group(); ped.position.copy(PED); ctx.add(ped);
  ped.add(disc(0.4, 0.06, P.wood, { seg: 40 }));
  const col = disc(0.035, CRADLE - 0.06, P.brass, { seg: 16 }); col.position.y = 0.06; ped.add(col);
  const cradle = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.016, 10, 40), new THREE.MeshBasicMaterial({ color: 0xa8843a })); cradle.rotation.x = Math.PI / 2; cradle.position.y = CRADLE; cradle.raycast = () => {}; ped.add(cradle);
  [0, 2.09, 4.19].forEach((a) => { const arm = rbox(0.12, 0.012, 0.014, 0.004, P.brass, { crease: 0 }); arm.position.set(Math.cos(a) * 0.06, CRADLE - 0.006, Math.sin(a) * 0.06); arm.rotation.y = -a; ped.add(arm); });
  const nu = nucleus({ Z: 26, N: 30, r: R1 });
  const holder = new THREE.Group(); ped.add(holder); holder.add(nu.obj);
  // lực hạt nhân: "thanh nối" vàng giữa các nucleon KỀ NHAU (InstancedMesh hình trụ) — chỉ hiện trong hoạt cảnh, khi các nucleon đã giãn ra cho dễ nhìn
  const BMAX = 1200;
  const bondMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 10), new THREE.MeshBasicMaterial({ color: 0xf2c230 }), BMAX);
  bondMesh.count = 0; bondMesh.raycast = () => {}; bondMesh.frustumCulled = false; nu.obj.add(bondMesh);
  const bondGlow = glow('#ffe58a', 0.5); nu.obj.add(bondGlow);
  let pairs = [], bondR = 0, spreadNow = 1;
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _sc = new THREE.Vector3(), _a = new THREE.Vector3(), _b = new THREE.Vector3(), _Y = new THREE.Vector3(0, 1, 0);
  // nhíp kéo nucleon (hai càng thép)
  const tweez = new THREE.Group(); tweez.visible = false; nu.obj.add(tweez);
  [-1, 1].forEach((sd) => { const pr = rbox(0.018, 0.5, 0.03, 0.008, P.steel, { crease: 0 }); pr.position.set(sd * 0.05, 0.06, 0); pr.rotation.z = -sd * 0.08; tweez.add(pr); });
  const tHandle = rbox(0.09, 0.08, 0.04, 0.015, 0x3a3f46); tHandle.position.y = 0.5; tweez.add(tHandle);
  const repel = arrow(0xc8553d, { r: 0.022, head: 0.1 }); repel.visible = false; nu.obj.add(repel);
  const placeNu = () => { holder.position.y = CRADLE + Math.max(R1, nu.R * 0.92); };

  /* ---------- bảng kí hiệu ---------- */
  const plate = nucPlate({ w: 1.15, h: 0.74, stand: 0.26 }); plate.position.set(0.6, B0, -0.5); ctx.add(plate);

  /* ---------- kệ đồng vị ---------- */
  const shelf = new THREE.Group(); shelf.position.set(1.9, B0, -0.55); ctx.add(shelf);
  shelf.add(rbox(1.3, 0.05, 0.42, 0.02, P.wood));
  [-0.62, 0.62].forEach((x) => { const s = rbox(0.05, 0.42, 0.42, 0.015, P.wood); s.position.x = x; shelf.add(s); });
  const shelfTop = rbox(1.3, 0.04, 0.42, 0.015, P.wood); shelfTop.position.y = 0.42; shelf.add(shelfTop);
  const shT = decal('ĐỒNG VỊ CÙNG Z', { h: 0.045, color: '#3a2a1a' }); shT.position.set(0, 0.44, 0.212); shelf.add(shT);
  const isoSlots = [0, 1, 2].map((i) => {
    const x = -0.4 + i * 0.4;
    const n = nucleus({ Z: 1, N: 0, r: 0.028, cap: 260, shadow: false }); n.obj.position.set(x, 0.2, 0); shelf.add(n.obj);
    const cup = disc(0.06, 0.02, P.brass, { seg: 20 }); cup.position.set(x, 0.05, 0); shelf.add(cup);
    const [c, g] = [document.createElement('canvas'), null]; c.width = 256; c.height = 128;
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    tag.material.map.colorSpace = THREE.SRGBColorSpace;
    tag.position.set(x, 0.1, 0.22); tag.rotation.x = -0.35; tag.raycast = () => {}; shelf.add(tag);
    void g;
    return { n, tag, c, x };
  });
  function paintIso() {
    const list = ISO[nu.Z] || [nu.Z + nu.N];
    isoSlots.forEach((s, i) => {
      const A = list[i];
      s.n.obj.visible = A != null && A > 0 && A <= 240;
      const g = s.c.getContext('2d'); g.clearRect(0, 0, 256, 128);
      if (!s.n.obj.visible) { s.tag.visible = false; return; }
      s.tag.visible = true;
      s.n.set(nu.Z, A - nu.Z); s.n.obj.position.y = 0.07 + Math.max(0.03, s.n.R * 0.95);
      const cur = A === nu.Z + nu.N;
      g.fillStyle = cur ? '#fff1d8' : '#f6f2e6'; g.strokeStyle = cur ? '#c8553d' : '#8a7a5a'; g.lineWidth = cur ? 10 : 5;
      g.beginPath(); g.roundRect(6, 6, 244, 116, 18); g.fill(); g.stroke();
      g.fillStyle = '#2a2d33'; g.font = '800 62px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(`${SYMS[nu.Z]}-${A}`, 128, 66);
      s.tag.material.map.needsUpdate = true;
    });
  }

  /* ---------- cân + lọ mẫu 1 g + hộp tính số hạt ---------- */
  const scale = new THREE.Group(); scale.position.set(0.45, B0, 1.12); ctx.add(scale);
  scale.add(rbox(0.7, 0.1, 0.56, 0.035, 0xd9d4c8));
  const pan = disc(0.22, 0.02, P.steel, { seg: 36 }); pan.position.set(0, 0.1, -0.05); scale.add(pan);
  const sl = lcdPlate(0.34, 0.08); sl.position.set(0, 0.06, 0.282); scale.add(sl);
  const st = decal('CÂN ĐIỆN TỬ', { h: 0.028, color: '#3a3f46' }); st.position.set(-0.22, 0.06, 0.282); st.scale.setScalar(0.9); scale.add(st);
  const vial = new THREE.Group(); vial.position.set(0, 0.12, -0.05); scale.add(vial);
  const glass = disc(0.07, 0.2, P.acrylic, { seg: 24, opacity: 0.35, crease: 0 }); glass.material.depthWrite = false; vial.add(glass);
  const powder = disc(0.06, 0.05, 0x5d6b52, { seg: 24, crease: 0 }); powder.position.y = 0.01; vial.add(powder);
  const capV = disc(0.075, 0.05, 0x3a3f46, { seg: 24 }); capV.position.y = 0.2; vial.add(capV);
  const vl = decal('1 g', { h: 0.05, color: '#2a2d33' }); vl.position.set(0, 0.12, 0.072); vial.add(vl);
  const calc = displayBox({ title: 'SỐ HẠT NHÂN TRONG MẪU', w: 1.05, rows: 2 }); calc.obj.position.set(1.95, B0, 1.1); ctx.add(calc.obj);
  const [lc1, lc2] = calc.lcds;

  /* ---------- so sánh kích thước: sân vận động (nguyên tử) và hạt đậu (hạt nhân) ---------- */
  const std = new THREE.Group(); std.position.set(-1.75, B0, 1.2); ctx.add(std);
  const ell = (a, b) => { const sp = new THREE.Shape(); sp.absellipse(0, 0, a, b, 0, Math.PI * 2, false, 0); return sp; };
  const tier = (a, b, a2, b2, h, hex) => { const sp = ell(a, b); sp.holes.push(ell(a2, b2)); const g = new THREE.ExtrudeGeometry(sp, { depth: h, bevelEnabled: false, curveSegments: 48 }); g.rotateX(-Math.PI / 2); return solid(g, hex, { crease: 30 }); };
  std.add(tier(0.6, 0.4, 0.44, 0.27, 0.06, 0xb9b3a6));
  const t2 = tier(0.66, 0.45, 0.52, 0.33, 0.12, 0x8d99a6); t2.position.y = 0.0; std.add(t2);
  const field = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x5f9a54 })); field.scale.set(0.44, 0.27, 1); field.rotation.x = -Math.PI / 2; field.position.y = 0.004; field.raycast = () => {}; std.add(field);
  const lineM = new THREE.MeshBasicMaterial({ color: 0xf2efe4 });
  const mid = new THREE.Mesh(new THREE.PlaneGeometry(0.006, 0.4), lineM); mid.rotation.x = -Math.PI / 2; mid.position.y = 0.006; std.add(mid);
  const cc = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.056, 32), lineM); cc.rotation.x = -Math.PI / 2; cc.position.y = 0.006; std.add(cc);
  const pea = ball(0.016, 0x6aa64a); pea.position.set(0, 0.025, 0); std.add(pea);
  const peaG = glow('#fff1a0', 0.14); peaG.position.set(0, 0.04, 0); peaG.set(0.8); std.add(peaG);
  const stT = flatText('nguyên tử ≈ sân vận động · hạt nhân ≈ hạt đậu', { h: 0.055, color: '#e9e4da', weight: 700 }); stT.position.set(0.05, 0.003, 0.56); std.add(stT);

  /* ---------- bảng tuần hoàn in trên giấy ---------- */
  const pt = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Bảng tuần hoàn thu gọn: ô số Z = số proton', paint: (b) => { b.innerHTML = tableHTML(); } } });
  pt.obj.position.set(0.2, 0.003, 2.42); ctx.add(pt.obj, { pop: false });
  // bản HTML (điện thoại): dòng kết quả lớn + lưới ô nguyên tố, ô đang chọn tô đỏ
  function tableHTML() {
    const cw = 19, chh = 19, cells = [];
    for (let Z = 1; Z <= 94; Z++) {
      const [cx, cy] = cell(Z), x = cx * cw, y = cy * chh + (cy >= 7 ? 6 : 0), on = Z === nu.Z;
      cells.push(`<rect x="${x + 0.5}" y="${y + 0.5}" width="${cw - 1}" height="${chh - 1}" rx="2" fill="${on ? '#c8553d' : cy >= 7 ? '#e6dcc4' : '#f4ecd8'}" stroke="${on ? '#7a2a1e' : '#c9bc9c'}" stroke-width="${on ? 1.4 : 0.6}"/>`
        + `<text x="${x + cw / 2}" y="${y + chh / 2 + 3}" text-anchor="middle" style="font-size:9px;font-weight:${on ? 800 : 600}" fill="${on ? '#fff' : '#3a3f46'}">${SYMS[Z]}</text>`);
    }
    const head = nu.Z >= 1 ? `<div class="fig-lines"><div class="big" style="color:#c8553d">Z = ${nu.Z} → ô số ${nu.Z}: ${nameOf(nu.Z, nu.Z + nu.N)}</div></div>` : '';
    return `${head}<svg viewBox="0 0 ${18 * cw} ${9 * chh + 8}">${cells.join('')}</svg>`;
  }
  function paintTable() {
    pt.draw((g, W, H) => {
      const x0 = 60, y0 = 46, cw = 64, chh = 38;
      g.fillStyle = '#2a2d33'; g.font = '800 28px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Bảng tuần hoàn thu gọn: ô số Z = số proton', x0, 22);
      for (let Z = 1; Z <= 94; Z++) {
        const [cx, cy] = cell(Z), x = x0 + cx * cw, y = y0 + cy * chh + (cy >= 7 ? 10 : 0);
        const on = Z === nu.Z;
        g.fillStyle = on ? '#c8553d' : cy >= 7 ? '#e6dcc4' : '#f4ecd8'; g.fillRect(x + 1, y + 1, cw - 2, chh - 2);
        g.strokeStyle = on ? '#7a2a1e' : '#b9ab8a'; g.lineWidth = on ? 3 : 1.2; g.strokeRect(x + 1, y + 1, cw - 2, chh - 2);
        g.fillStyle = on ? '#fff' : '#3a3f46'; g.font = `${on ? 800 : 700} 19px "Be Vietnam Pro"`; g.textAlign = 'center';
        g.fillText(SYMS[Z], x + cw / 2 + 6, y + chh / 2 + 2);
        g.font = '600 11px "JetBrains Mono"'; g.textAlign = 'left'; g.fillText(String(Z), x + 4, y + 9);
      }
      if (nu.Z >= 1) {
        g.fillStyle = '#c8553d'; g.font = '800 26px "Be Vietnam Pro"'; g.textAlign = 'left';
        g.fillText(`Z = ${nu.Z} → ô số ${nu.Z}: ${nameOf(nu.Z, nu.Z + nu.N)}`, x0 + 3 * cw, y0 + 0.5 * chh + 2);
      }
    }, `${nu.Z}|${nu.N}`);
  }

  /* ---------- cập nhật hiển thị ---------- */
  function refresh() {
    const Z = nu.Z, A = Z + nu.N, sym = SYMS[Z] || '?';
    plate.set(A, Z, Z === 0 ? 'n' : sym, Z === 0 ? 'chỉ có neutron' : nameOf(Z, A), `Z = ${Z} · N = ${nu.N} · A = ${A}`);
    placeNu(); paintIso(); paintTable();
    sl.show('1,000 g');
    if (A > 0 && Z > 0) { lc1.show(`M ≈ ${A} g/mol`); lc2.show(`N=${sciA(nucleiCount(1, A), 2)}`); } else { lc1.show('M = —'); lc2.show('N = —'); }
  }
  function findPairs() {
    pairs = [];
    for (let i = 0; i < nu.pos.length; i++) for (let j = i + 1; j < nu.pos.length; j++) if (nu.pos[i].distanceTo(nu.pos[j]) < 1.05 && pairs.length < BMAX) pairs.push([i, j]);
  }
  // vẽ thanh nối; thanh bị kéo dài quá RANGE (tính theo khoảng cách lúc xếp chặt) thì đứt — tầm tác dụng rất ngắn
  const RANGE = 1.5;
  function drawBonds() {
    const d = R1 * 1.82 * spreadNow; let k = 0;
    pairs.forEach(([i, j]) => {
      _a.copy(nu.pos[i]).multiplyScalar(d); _b.copy(nu.pos[j]).multiplyScalar(d);
      const L = _a.distanceTo(_b), stretch = L / d;            // 1 = như lúc đầu
      if (stretch > RANGE || bondR <= 0) return;
      const r = bondR * Math.max(0.3, 1 - (stretch - 1) * 1.4);
      _q.setFromUnitVectors(_Y, _sc.copy(_b).sub(_a).normalize());
      _sc.set(r, L, r); _m.compose(_a.clone().add(_b).multiplyScalar(0.5), _q, _sc);
      bondMesh.setMatrixAt(k++, _m);
    });
    bondMesh.count = k; bondMesh.instanceMatrix.needsUpdate = true;
  }
  /** hoạt cảnh lực hạt nhân: giãn ra → thấy thanh nối → nhíp kéo một proton ra → thanh căng, đứt khi ra ngoài tầm → chỉ còn lực đẩy điện → trả về */
  async function forceDemo() {
    nu.obj.rotation.y = 0; findPairs();
    const front = nu.pos.map((p, i) => [i, p.z + 0.4 * p.y]).filter(([i]) => nu.isP[i]).sort((a, b) => b[1] - a[1])[0];
    if (!front) { status('Hạt nhân này không có proton', 'Chọn một hạt nhân khác rồi thử lại.'); return; }
    const k = front[0], base = nu.pos[k].clone(), dir = base.clone().normalize();
    if (dir.lengthSq() < 1e-6) dir.set(0, 0, 1);
    const SP = nu.pos.length > 60 ? 1.35 : 1.6;
    shot(ctx, PED.clone().add(Vc(0, CRADLE + nu.R + 0.2, 0.2)), { zoom: 0.42, hold: 0 });
    status('1. Giãn các nucleon ra cho dễ nhìn', 'Thanh vàng nối hai nucleon NẰM SÁT NHAU: đó là lực hạt nhân — lực hút rất mạnh, giữ các nucleon lại với nhau, không phụ thuộc điện tích (proton – proton, proton – neutron, neutron – neutron đều hút).');
    hnSfx.whoosh(true);
    await ctx.tween(1200, (t) => { spreadNow = 1 + (SP - 1) * t; bondR = 0.016 * t; nu.setSpread(spreadNow); drawBonds(); });
    bondGlow.position.set(0, 0, 0); bondGlow.set(0.4);
    await ctx.sleep(1800); if (!ctx.alive) return;
    // nhíp tiến tới
    const d0 = () => R1 * 1.82 * spreadNow;
    const placeTw = (ext) => { const p = base.clone().addScaledVector(dir, ext).multiplyScalar(d0()); tweez.position.copy(p).addScaledVector(dir, R1 * 0.6); tweez.quaternion.setFromUnitVectors(_Y, dir); };
    tweez.visible = true; placeTw(0.6);
    await ctx.tween(600, (t) => placeTw(0.6 * (1 - t)));
    status('2. Dùng nhíp kéo một proton ra ngoài…', 'Các thanh nối của proton này căng ra (mảnh dần): lực hạt nhân níu nó lại.');
    sfx.click();
    let broken = false;
    await ctx.tween(3200, (t) => {
      const ext = 1.4 * t;
      nu.pos[k].copy(base).addScaledVector(dir, ext); nu.setSpread(spreadNow); drawBonds(); placeTw(ext);
      if (!broken && ext / spreadNow > RANGE - 1 + 0.05) {
        broken = true; hnSfx.pop(0.5); flash(ctx, nu.obj, base.clone().addScaledVector(dir, ext * 0.6).multiplyScalar(d0()), { color: '#ffe58a', size: 0.35, ms: 500 });
        status('3. Đứt! Ra ngoài tầm tác dụng của lực hạt nhân', 'Chỉ cần lệch ra cỡ một đường kính nucleon (~10⁻¹⁵ m) là lực hạt nhân mất hẳn: tầm tác dụng của nó rất ngắn.');
      }
    }, (t) => t * t);
    if (!ctx.alive) return;
    // proton tự do: chỉ còn lực đẩy điện của các proton còn lại
    tweez.visible = false;
    const pk = () => nu.pos[k].clone().multiplyScalar(d0());
    repel.visible = true;
    status('4. Proton bị cả khối đẩy văng ra', 'Ra khỏi tầm lực hạt nhân, proton chỉ còn chịu lực ĐẨY điện của các proton trong hạt nhân (mũi tên đỏ). Bên trong hạt nhân, lực hạt nhân mạnh hơn lực đẩy đó rất nhiều nên hạt nhân không tan rã.');
    await ctx.tween(1600, (t) => { const ext = 1.4 + 1.3 * t * t; nu.pos[k].copy(base).addScaledVector(dir, ext); nu.setSpread(spreadNow); const p = pk(); repel.aim(p.clone().addScaledVector(dir, R1 * 1.2), dir, 0.22 + 0.15 * t); });
    await ctx.sleep(1800); if (!ctx.alive) return;
    repel.visible = false;
    status('5. Đưa proton trở lại sát các nucleon khác', 'Vừa vào tới tầm ~10⁻¹⁵ m, các thanh nối liền lại ngay: lực hạt nhân lại giữ chặt proton.');
    await ctx.tween(1400, (t) => { const ext = 2.7 * (1 - t); nu.pos[k].copy(base).addScaledVector(dir, ext); nu.setSpread(spreadNow); drawBonds(); }, (t) => t * (2 - t));
    nu.pos[k].copy(base); if (ctx.alive) fx.snap({ vol: 0.5 });
    await ctx.sleep(1400);
    await ctx.tween(900, (t) => { spreadNow = SP - (SP - 1) * t; bondR = 0.016 * (1 - t); nu.setSpread(spreadNow); drawBonds(); });
    spreadNow = 1; bondR = 0; nu.setSpread(1); drawBonds(); bondGlow.set(0);
    shot(ctx, PED.clone().add(Vc(0, CRADLE + nu.R, 0)), { zoom: 0.6, hold: 300 });
  }
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const describe = () => {
    const Z = nu.Z, N = nu.N, A = Z + N;
    status(`${SYMS[Z]}-${A}: ${Z} proton, ${N} neutron, A = ${A}`, Z === 0 ? 'Không có proton thì không phải hạt nhân của nguyên tố nào.' : `Số proton Z = ${Z} quyết định nguyên tố (${nameOf(Z, A)}); thêm/bớt neutron chỉ đổi sang đồng vị khác của cùng nguyên tố.`);
  };

  /* ---------- hoạt cảnh ---------- */
  let busy = false;
  async function fly(kind, add) {
    const tr = trays[kind], spot = tr.spots[(nu.Z + nu.N) % tr.spots.length];
    const from = spot.getWorldPosition(new THREE.Vector3()), top = ped.position.clone().add(Vc(0, CRADLE + nu.R * 1.8 + 0.05, 0));
    ctx.group.worldToLocal(from);
    const b = ball(R1, tr.hex); ctx.add(b, { pop: false });
    const a = add ? from : top, z = add ? top : from;
    spot.visible = !add ? spot.visible : false;
    hnSfx.whoosh(add);
    await ctx.tween(650, (k) => { b.position.copy(a).lerp(z, k); b.position.y += Math.sin(k * Math.PI) * 0.6; }, (k) => k * k * (3 - 2 * k));
    ctx.remove(b);
    spot.visible = true;
  }
  async function change(dZ, dN) {
    if (busy) return; const Z = nu.Z + dZ, N = nu.N + dN;
    if (Z < 0 || N < 0 || Z + N < 1 || Z > 94 || Z + N > 250) { hnSfx.buzz(); return; }
    busy = true;
    try {
      shot(ctx, PED.clone().add(Vc(-0.6, 0.5, 0.1)), { zoom: 0.5, hold: 2600 });
      const add = dZ + dN > 0;
      if (add) { await fly(dZ ? 'p' : 'n', true); nu.set(Z, N); }
      else { nu.set(Z, N); refresh(); await fly(dZ ? 'p' : 'n', false); }
      if (ctx.alive) { if (add) fx.snap({ vol: 0.5 }); else fx.knock({ vol: 0.5 }); }
      refresh(); describe();
    } finally { busy = false; }
  }
  async function preset(Z, N, note) {
    if (busy) return; busy = true;
    try {
      await ctx.tween(260, (k) => holder.scale.setScalar(Math.max(0.001, 1 - k)));
      nu.set(Z, N); refresh();
      await ctx.tween(380, (k) => holder.scale.setScalar(Math.max(0.001, k)), (k) => 1 - (1 - k) ** 3);
      if (ctx.alive) fx.appear({ vol: 0.55 }); describe();
      if (note) ctx.info(note[0], note[1]);
    } finally { busy = false; }
  }
  let hIdx = 0, uIdx = 0;
  ctx.controls([
    { label: ic('target', 'Như đề: Fe-56'), primary: true, onClick: async () => {
      shot(ctx, PED.clone().add(Vc(0.5, 0.6, -0.3)), { zoom: 0.55, hold: 4000 });
      await preset(26, 30, ['Như đề (Dạng 2)', `${nucH(56, 26, 'Fe')}: số dưới Z = 26 → <b>26 proton</b>; số trên A = 56 → neutron N = 56 − 26 = <b>30</b>.`]);
    } },
    { label: ic('plus', 'Proton'), onClick: () => change(1, 0) },
    { label: ic('minus', 'Proton'), onClick: () => change(-1, 0) },
    { label: ic('plus', 'Neutron'), onClick: () => change(0, 1) },
    { label: ic('minus', 'Neutron'), onClick: () => change(0, -1) },
    { label: ic('swap', 'Đồng vị hydrogen'), onClick: async () => {
      hIdx = (hIdx % 3) + 1;
      shot(ctx, Vc(1.5, 0.6, -0.4), { zoom: 0.55, hold: 3500 });
      await preset(1, hIdx - 1, null);
      status(`Đồng vị ${hIdx}/3 của hydrogen: ${['hydrogen thường', 'deuterium', 'tritium'][hIdx - 1]}`, 'Cả ba đều có 1 proton (cùng Z = 1) nên cùng là hydrogen; chỉ khác số neutron (0, 1, 2). Kệ phía sau bày đủ ba đồng vị.');
    } },
    { label: ic('swap', 'Urani 235 / 238'), onClick: async () => {
      uIdx = 1 - uIdx;
      shot(ctx, PED.clone().add(Vc(0.2, 0.8, 0)), { zoom: 0.5, hold: 3500 });
      await preset(92, uIdx ? 146 : 143, null);
      status(uIdx ? 'U-238: 92 proton, 146 neutron' : 'U-235: 92 proton, 143 neutron', 'Hai đồng vị urani chỉ khác nhau 3 neutron. 1 g mẫu có số hạt nhân N = (1/A)·6,02·10²³ (màn hình phía trước).');
    } },
    { label: ic('lines', 'Lực hạt nhân: kéo thử một proton'), onClick: async () => { if (busy) return; busy = true; try { await forceDemo(); } finally { busy = false; } } },
  ]);
  ctx.runs.u238 = async () => {
    uIdx = 1; shot(ctx, PED.clone().add(Vc(0.4, 0.7, -0.2)), { zoom: 0.5, hold: 4500 });
    await preset(92, 146, ['Kiểm tra', `Bảng kí hiệu: Z = 92 proton, A = 238 nucleon → N = 238 − 92 = <b>146 neutron</b> (bi xám trên mô hình).`]);
  };
  ctx.onFrame((dt) => { if (!busy) nu.obj.rotation.y += Math.min(dt, 0.05) * 0.25; isoSlots.forEach((s) => { s.n.obj.rotation.y += Math.min(dt, 0.05) * 0.3; }); });
  wireShort(ctx.page);
  refresh(); placeNu();
  void fix; void NA;
  status('Hạt nhân sắt Fe-56: 26 proton, 30 neutron', 'Bấm +/− để thêm, bớt từng proton (đỏ) hay neutron (xám); bảng kí hiệu, kệ đồng vị và bảng tuần hoàn đổi theo.');
}

export const page72 = {
  title: 'Cấu tạo hạt nhân',
  caption: ['Hình 7.2. Bàn lắp ráp hạt nhân và bảng kí hiệu', 'Thêm, bớt proton/neutron; đổi đồng vị'],
  html,
  scene,
};
