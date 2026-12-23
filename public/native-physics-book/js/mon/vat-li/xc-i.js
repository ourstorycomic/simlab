// Chương 5 · trang 5.9: điện trở đường dây R = ρℓ/S với ℓ = TỔNG chiều dài hai dây = 2 × khoảng cách (Dạng 8) và độ giảm điện áp ΔU = IR.
// Sa bàn: tủ điện đầu nguồn (trái) — hai dây trên 4 cột gỗ — tủ điện cuối đường dây (phải). Thước gỗ ghi khoảng cách d.
// Chế độ "Đo điện trở": nối tắt hai dây ở cuối (thanh đồng), ôm kế ở tủ đầu nguồn đo cả vòng đi – về → R = ρ·2d/S.
// Chế độ "Cấp điện": P = 100 kW, U nguồn chỉnh được → I = P/U, ΔU = IR, U' = U − ΔU (cosφ = 1).
// Như đề: dây đồng ρ = 1,7·10⁻⁸ Ω·m, S = 0,5 cm², d = 5 km → R = 3,4 Ω.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, lineR } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import { P, bench, rbox, disc, decal, lcdPlate, canvas2d, canvasTex, readout, glow, shot } from './mem-kit.js';
import { XC, terrain } from './xc-kit.js';

const DE = { d: 5, S: 0.5, rho: 1.7e-8 };
const RHO = { cu: 1.7e-8, al: 2.8e-8 };
const B0 = 0.07, CUR = 0xd9a441, PL = 1e5, XL = -1.45, XR = 1.45, YW = 0.82, ZW = [-0.12, 0.12];
const num = (x, d = 2) => { const r = +x.toFixed(d); return Math.abs(r) >= 1e4 ? fmt(Math.round(r), String(Math.round(Math.abs(r))).length) : String(r).replace('.', ','); };

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Điện trở của đường dây quyết định hao phí. Để tính nó cần biết vật liệu, tiết diện và — dễ sai nhất — <b>tổng chiều dài dây</b>.</p>

<h3>1. Điện trở của dây dẫn</h3>
${keybox('Điện trở đường dây', `
<div class="fx"><b>R = ρ·ℓ/S</b></div>
<ul>
  <li>ρ (Ω·m): điện trở suất của vật liệu (đồng ≈ 1,7·10⁻⁸ Ω·m, nhôm ≈ 2,8·10⁻⁸ Ω·m — đề sẽ cho).</li>
  <li>ℓ (m): <b>tổng chiều dài dây</b>. Dòng điện đi trên một dây rồi quay về trên dây kia → với hai dây, <b>ℓ = 2 × khoảng cách</b>.</li>
  <li>S (m²): tiết diện dây — nhớ đổi: 1 cm² = 10⁻⁴ m², 1 mm² = 10⁻⁶ m².</li>
</ul>`)}

<h3>2. Ví dụ (Dạng 8)</h3>
<p>Đường dây hai sợi đồng (ρ = 1,7·10⁻⁸ Ω·m), tiết diện 0,5 cm², dẫn điện đi xa 5 km. Tính điện trở đường dây.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>ℓ = 2 · 5 km = 10⁴ m</div>
<div>S = 0,5 cm² = 5·10⁻⁵ m²</div>
<div>R = 1,7·10⁻⁸ · 10⁴/(5·10⁻⁵) = <b>3,4 Ω</b>.</div>
</div>

<h3>3. Độ giảm điện áp trên đường dây</h3>
<p>Khi có dòng điện I, một phần điện áp "mất" trên dây: <b>ΔU = IR</b>. Điện áp nơi tiêu thụ <b>U' = U − ΔU</b> (khi cosφ = 1).
Đây là lí do cuối đường dây dài, đèn thường sáng yếu hơn.</p>
<p><b>Ví dụ.</b> Đường dây trên (R = 3,4 Ω) truyền 100 kW với điện áp nơi phát 2000 V.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>I = P/U = 100 000/2000 = 50 A</div>
<div>ΔU = IR = 50·3,4 = <b>170 V</b> → U' = <b>1830 V</b></div>
<div>ΔP = I²R = 50²·3,4 = <b>8,5 kW</b></div>
</div>

${predict({
  q: 'Hai sợi dây đồng tiết diện 0,5 cm² nối từ trạm tới một xưởng cách 5 km. Bạn An tính R = ρ·5000/S = 1,7 Ω. Kết quả đúng là',
  options: ['1,7 Ω', '3,4 Ω', '0,85 Ω', '6,8 Ω'],
  answer: 'b', run: 'haidau',
  explain: 'Dòng điện đi 5 km trên dây thứ nhất rồi về 5 km trên dây thứ hai: ℓ = 10 km → R = 3,4 Ω. An quên nhân 2.',
})}

${tf({
  stem: 'Một đường dây hai sợi bằng nhôm (ρ = 2,8·10⁻⁸ Ω·m) dài 10 km (khoảng cách), tiết diện mỗi dây 1 cm².',
  items: [
    { s: 'Tổng chiều dài dây dùng để tính điện trở là 20 km.', a: true, why: 'ℓ = 2 × 10 km = 20 km = 2·10⁴ m.' },
    { s: 'Điện trở đường dây là 2,8 Ω.', a: false, why: 'R = 2,8·10⁻⁸ · 2·10⁴ / 10⁻⁴ = 5,6 Ω. (2,8 Ω là khi quên nhân 2.)' },
    { s: 'Thay bằng dây đồng cùng kích thước thì điện trở đường dây nhỏ hơn.', a: true, why: 'Đồng có ρ nhỏ hơn nhôm.' },
    { s: 'Tăng tiết diện dây lên gấp đôi thì điện trở đường dây tăng gấp đôi.', a: false, why: 'R tỉ lệ nghịch với S: S gấp đôi → R giảm một nửa.' },
  ],
})}

${shortAns([
  { q: 'Đường dây hai sợi đồng (ρ = 1,7·10⁻⁸ Ω·m), tiết diện 0,5 cm², dài 5 km (khoảng cách), truyền dòng điện 50 A. Độ giảm điện áp trên đường dây bằng bao nhiêu vôn?', a: 170, tol: 0.001, unit: 'V',
    why: 'R = 1,7·10⁻⁸·10⁴/(5·10⁻⁵) = 3,4 Ω → ΔU = IR = 50·3,4 = 170 V.' },
])}

${teacher(`<p>Mô hình không theo tỉ lệ chiều dài; thước gỗ ghi khoảng cách d theo thanh trượt. Bấm "Đo điện trở" để thấy ôm kế đo cả vòng đi – về (thanh nối tắt ở cuối đường dây).</p>
<p>Tấm in trên giấy trước bàn là mặt cắt ngang dây: diện tích hình tròn theo S đang chọn, kèm công thức với số đang đặt.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const ter = terrain(5.0, 2.75, { grass: 0x2f7a45, path: 0x8f7a58 }); ter.position.set(0, B0, 0.35); ctx.add(ter, { pop: false });
  const SR = 1.4, OZ = 0.9, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * SR, y * SR + B0 * (1 - SR), z * SR + OZ);
  const G0 = B0 + 0.07 / 1.4;   // mặt cỏ của nền sa bàn (cao 0,07) quy về toạ độ rig (SR = 1,4)
  // tủ điện hai đầu
  const cab = (x, title) => {
    const g = new THREE.Group(); g.position.set(x, G0, 0); rig.add(g);
    g.add(rbox(0.75, 0.04, 0.6, 0.015, XC.conc, { crease: 0 }));
    const box = rbox(0.62, 0.78, 0.44, 0.04, 0xcfd3cf); box.position.y = 0.04; g.add(box);
    const door = rbox(0.5, 0.66, 0.02, 0.02, 0xbfc5bf); door.position.set(0, 0.1, 0.225); g.add(door);
    const l1 = lcdPlate(0.42, 0.12), l2 = lcdPlate(0.42, 0.12); l1.position.set(0, 0.6, 0.237); l2.position.set(0, 0.44, 0.237); g.add(l1, l2);
    const t = decal(title, { h: 0.036, color: '#3a3f46', weight: 800 }); t.position.set(0, 0.25, 0.237); g.add(t);
    // hai sứ đầu cáp trên nóc
    ZW.forEach((z) => { for (let q = 0; q < 3; q++) { const d = disc(0.03, 0.02, 0xb9c6c9, { seg: 14, crease: 0 }); d.position.set(0, 0.82 + q * 0.025, z); g.add(d); } });
    return { g, l1, l2 };
  };
  const cL = cab(XL, 'TỦ ĐIỆN ĐẦU NGUỒN'), cR = cab(XR, 'TỦ ĐIỆN CUỐI ĐƯỜNG DÂY');
  // cột gỗ có xà và sứ
  const PX = [-0.75, -0.25, 0.25, 0.75];
  PX.forEach((x) => {
    const pole = disc(0.035, YW + 0.12, 0x7a5a3a, { seg: 12, crease: 0 }); pole.position.set(x, G0, 0); rig.add(pole);
    const arm = rbox(0.05, 0.04, 0.4, 0.01, 0x7a5a3a); arm.position.set(x, G0 + YW + 0.02, 0); rig.add(arm);
    ZW.forEach((z) => { const ins = disc(0.022, 0.05, 0xb9c6c9, { seg: 12, crease: 0 }); ins.position.set(x, G0 + YW + 0.06, z); rig.add(ins); });
  });
  // hai dây: đi (z = −0,12) và về (z = +0,12); vẽ theo CHIỀU dòng điện: dây đi trái → phải, dây về phải → trái
  const yTop = G0 + YW + 0.11, yCab = G0 + 0.9;
  const pathOf = (z, back) => {
    const pts = [Vc(XL, yCab, z), Vc(XL + 0.35, yTop + 0.02, z)];
    PX.forEach((x, i) => { if (i) pts.push(Vc((PX[i - 1] + x) / 2, yTop - 0.06, z)); pts.push(Vc(x, yTop, z)); });
    pts.push(Vc(XR - 0.35, yTop + 0.02, z), Vc(XR, yCab, z));
    return new THREE.CatmullRomCurve3(back ? pts.reverse() : pts);
  };
  const curves = [pathOf(ZW[0], false), pathOf(ZW[1], true)];
  const wireMats = curves.map(() => new THREE.MeshBasicMaterial({ color: 0xb06a3a }));
  let wireMeshes = [];
  function buildWires(Scm2) {
    wireMeshes.forEach((m) => rig.remove(m)); wireMeshes = [];
    // dây to dần theo √S nhưng có giới hạn; chấm dòng điện luôn to hơn dây để không bị che (lỗi S = 2 cm² trước đây)
    const r = 0.007 + 0.007 * Math.sqrt(Scm2 / 0.5);
    curves.forEach((c, i) => { const m = new THREE.Mesh(new THREE.TubeGeometry(c, 200, r, 8), wireMats[i]); m.raycast = () => {}; rig.add(m); wireMeshes.push(m); });
    const k = Math.max(1, (r + 0.012) / 0.022);
    dots.forEach((d) => d.obj.children.forEach((m) => m.scale.setScalar(k)));
  }
  const dots = curves.map((c) => { const d = currentDots(c, 22, CUR); rig.add(d.obj); return d; });
  // xung sáng chạy dọc dây (hoạt cảnh ℓ = 2d)
  const pulse = glow('#ffe07a', 0.5); rig.add(pulse);
  // thanh nối tắt ở cuối đường dây (chế độ đo điện trở)
  const shortBar = rbox(0.05, 0.03, 0.3, 0.01, P.brass); shortBar.position.set(XR, G0 + 0.86, 0); shortBar.visible = false; rig.add(shortBar);
  // thước gỗ khoảng cách d
  const ruler = rbox(XR - XL, 0.03, 0.16, 0.01, P.wood); ruler.position.set(0, G0, 0.55); rig.add(ruler);
  for (let k = 0; k <= 10; k++) { const tk = rbox(0.008, 0.004, k % 5 ? 0.05 : 0.09, 0.002, 0x3a2a1a, { crease: 0, edge: false, shadow: false }); tk.position.set(XL + ((XR - XL) * k) / 10, G0 + 0.03, 0.55 - 0.04); rig.add(tk); }
  let rLab = null;
  const rulerLab = (txt) => { if (rLab) rig.remove(rLab); rLab = decal(txt, { h: 0.07, color: '#3a2a1a', weight: 800 }); rLab.rotation.x = -Math.PI / 2; rLab.position.set(0, G0 + 0.032, 0.59); rig.add(rLab); };
  // hình mặt cắt ngang dây: IN TRÊN GIẤY trước bàn (người dùng 2026-11-30: ảnh nổi 3D che mô hình) + công thức với số đang đặt
  const [ic2, ig] = canvas2d(1100, 360); const itex = canvasTex(ic2);
  const card = new THREE.Group();
  card.add(rbox(2.68, 0.006, 0.93, 0.012, P.card, { crease: 0, shadow: false }));
  const cardFace = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.85), new THREE.MeshBasicMaterial({ map: itex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  cardFace.rotation.x = -Math.PI / 2; cardFace.position.y = 0.008; cardFace.raycast = () => {}; card.add(cardFace);
  card.position.set(0.2, 0.003, 2.42);
  let figIn = null;   // bản HTML (điện thoại): mặt cắt dây (SVG) + công thức
  const figV = dock(card, htmlView('Mặt cắt ngang dây dẫn', (b) => {
    if (!figIn) return;
    const { S, mat } = figIn, r0 = lineR(RHO[mat], d * 1000, S * 1e-4), r = 22 + 30 * Math.sqrt(S / 2), fill = mat === 'cu' ? '#c06a35' : '#b9bec4';
    const strands = Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * Math.PI * 2, x = 80 + (k ? r * 0.55 * Math.cos(a) : 0), y = 78 + (k ? r * 0.55 * Math.sin(a) : 0); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.32).toFixed(1)}" fill="none" stroke="rgba(0,0,0,0.35)"/>`; }).join('');
    b.innerHTML = `<div style="display:flex;gap:10px;align-items:center"><svg viewBox="0 0 160 170" style="width:38%;flex:none"><circle cx="80" cy="78" r="70" fill="none" stroke="#9a9283" stroke-dasharray="5 4"/><circle cx="80" cy="78" r="${r.toFixed(1)}" fill="${fill}"/>${strands}<text x="80" y="166" text-anchor="middle" style="font-size:18px;font-weight:700">S = ${num(S)} cm²</text></svg>
      <div style="flex:1">${linesHTML([{ text: mat === 'cu' ? 'Dây đồng · ρ = 1,7·10⁻⁸ Ω·m' : 'Dây nhôm · ρ = 2,8·10⁻⁸ Ω·m', note: true }, `ℓ = 2d = 2 · ${num(d)} km = ${num(2 * d * 1000)} m`, `S = ${num(S)}·10⁻⁴ m²`, { text: `R = ρ·ℓ/S = ${num(r0)} Ω`, big: true, color: '#c0392b' }])}</div></div>`;
  }));
  function drawInset(S, mat) {
    figIn = { S, mat };
    ig.fillStyle = '#eeeae0'; ig.fillRect(0, 0, 1100, 360);
    // mặt cắt (bên trái): hình tròn diện tích tỉ lệ S, các sợi bện
    const cx = 190, cy = 175, r = 50 + 70 * Math.sqrt(S / 2);
    ig.strokeStyle = '#9a9283'; ig.setLineDash([10, 8]); ig.lineWidth = 3; ig.beginPath(); ig.arc(cx, cy, 160, 0, 7); ig.stroke(); ig.setLineDash([]);
    ig.fillStyle = mat === 'cu' ? '#c06a35' : '#b9bec4'; ig.beginPath(); ig.arc(cx, cy, r, 0, 7); ig.fill();
    ig.strokeStyle = 'rgba(0,0,0,0.35)'; ig.lineWidth = 2; for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; ig.beginPath(); ig.arc(cx + (k ? r * 0.55 * Math.cos(a) : 0), cy + (k ? r * 0.55 * Math.sin(a) : 0), r * 0.32, 0, 7); ig.stroke(); }
    ig.fillStyle = '#2a2d33'; ig.font = '800 34px "Be Vietnam Pro"'; ig.textAlign = 'center'; ig.fillText(`S = ${num(S)} cm²`, cx, 345);
    // công thức (bên phải)
    const r0 = lineR(RHO[mat], d * 1000, S * 1e-4);
    ig.textAlign = 'left'; ig.fillStyle = '#2a2d33';
    ig.font = '700 30px "Be Vietnam Pro"'; ig.fillText(mat === 'cu' ? 'Mặt cắt dây đồng  ·  ρ = 1,7·10⁻⁸ Ω·m' : 'Mặt cắt dây nhôm  ·  ρ = 2,8·10⁻⁸ Ω·m', 400, 70);
    ig.font = '600 30px "Be Vietnam Pro"'; ig.fillText(`ℓ = 2d = 2 · ${num(d)} km = ${num(2 * d * 1000)} m`, 400, 140);
    ig.fillText(`S = ${num(S)} cm² = ${num(S)}·10⁻⁴ m²`, 400, 200);
    ig.fillStyle = '#c0392b'; ig.font = '800 40px "Be Vietnam Pro"'; ig.fillText(`R = ρ·ℓ/S = ${num(r0)} Ω`, 400, 285);
    itex.needsUpdate = true;
    figV.set(true);
  }

  rig.scale.setScalar(SR); rig.position.set(0, B0 * (1 - SR), OZ); ctx.add(rig);
  ctx.add(card, { pop: false });

  /* ---------- trạng thái ---------- */
  let d = DE.d, S = DE.S, mat = 'cu', U = 2000, mode = 'measure', busy = false, ph = 0;
  const R = () => lineR(RHO[mat], d * 1000, S * 1e-4);
  function show() {
    const r = R();
    if (mode === 'measure') {
      shortBar.visible = true;
      cL.l1.show(`Ω: ${num(r)}`); cL.l2.show('ÔM KẾ'); cR.l1.show('NỐI TẮT'); cR.l2.show('—');
      dots.forEach((x) => x.set(false));
    } else {
      shortBar.visible = false;
      const I = PL / U, dU = I * r;
      cL.l1.show(`U = ${num(U)} V`); cL.l2.show(`I = ${num(I)} A`);
      cR.l1.show(`U' = ${num(U - dU)} V`); cR.l2.show(`ΔU = ${num(dU)} V`);
      dots.forEach((x) => x.set(true));
    }
    rulerLab(`d = ${d} km   ·   ℓ = 2d = ${2 * d} km`);
    drawInset(S, mat);
    const hot = mode === 'power' ? Math.min(1, ((PL / U) ** 2 * r) / PL / 0.2) : 0;
    wireMats.forEach((m) => m.color.setRGB((mat === 'cu' ? 0.69 : 0.72) + 0.3 * hot, (mat === 'cu' ? 0.42 : 0.74) - 0.3 * hot, (mat === 'cu' ? 0.23 : 0.77) - 0.5 * hot));
  }
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); ph += dt; const I = PL / U; dots.forEach((x) => x.update(dt, Math.min(2, I / 30) * 0.5)); });
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  function hint() {
    const r = R();
    if (mode === 'measure') status(`R = ρ·2d/S = ${num(r)} Ω`, `${mat === 'cu' ? 'Đồng' : 'Nhôm'} ρ = ${mat === 'cu' ? '1,7' : '2,8'}·10⁻⁸ Ω·m; ℓ = 2 · ${d} km = ${2 * d * 1000} m; S = ${num(S)} cm² = ${num(S)}·10⁻⁴ m². Ôm kế đo cả vòng đi – về nhờ thanh nối tắt ở cuối đường dây.`);
    else { const I = PL / U; status(`ΔU = IR = ${num(I)} · ${num(r)} = ${num(I * r)} V`, `Truyền 100 kW với U = ${num(U)} V → I = P/U = ${num(I)} A; U' = U − ΔU = ${num(U - I * r)} V; hao phí ΔP = I²R = ${num((I * I * r) / 1000)} kW.`); }
  }
  const sd = rangeCtl({ label: 'd', min: 1, max: 10, step: 0.5, value: d, unit: 'km', show: (v) => num(v), onInput: (v) => { if (busy) return; d = v; show(); hint(); } });
  const sS = rangeCtl({ label: 'S', min: 0.25, max: 2, step: 0.05, value: S, unit: 'cm²', show: (v) => num(v), onInput: (v) => { if (busy) return; S = v; buildWires(S); show(); hint(); } });
  const sU = rangeCtl({ label: 'U nguồn', min: 1000, max: 5000, step: 100, value: U, unit: 'V', onInput: (v) => { U = v; show(); hint(); } });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  async function trace() {
    // xung sáng đi trên dây 1 (trái → phải) rồi về trên dây 2 (phải → trái)
    if (!ctx.alive) return;
    pulse.set(1);
    for (const [k, c] of curves.entries()) {
      await ctx.tween(1700, (t) => { pulse.position.copy(c.getPointAt(t)); status(k ? 'Dây về: thêm d nữa' : 'Dây đi: d', k ? `ℓ = d + d = 2d = ${2 * d} km` : `Dòng điện đi ${d} km tới cuối đường dây…`); }, (t) => t);
      if (!ctx.alive) return;
      sfx.tick({ hi: k === 1, vol: 0.55 });
    }
    pulse.set(0);
  }
  let matBtn;
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: đồng, 0,5 cm², 5 km'), primary: true, onClick: () => go(async () => {
      d = DE.d; S = DE.S; mat = 'cu'; mode = 'measure'; sd.set(5); sS.set(0.5); buildWires(S); matBtn.innerHTML = ic('swap', 'Đổi sang dây nhôm'); show();
      shot(ctx, W2(0, 0.9, 0.1), { zoom: 0.8, hold: 4200 });
      await trace();
      shot(ctx, W2(XL, 0.6, 0.2), { zoom: 0.5, hold: 3000 });
      hint();
      ctx.info('Như đề (Dạng 8)', 'ℓ = 2·5 km = 10⁴ m; S = 5·10⁻⁵ m² → R = 1,7·10⁻⁸·10⁴/(5·10⁻⁵) = <b>3,4 Ω</b> (ôm kế ở tủ đầu nguồn).');
    }) },
    { label: ic('bolt', 'Cấp điện: đo ΔU'), onClick: () => { if (busy) return; mode = mode === 'power' ? 'measure' : 'power'; sfx.toggle(mode === 'power', { vol: 0.45 }); if (mode === 'measure') sfx.clunk({ ring: 0.15, vol: 0.35 }); btns[1].innerHTML = mode === 'power' ? ic('stop', 'Ngắt điện: đo R') : ic('bolt', 'Cấp điện: đo ΔU'); show(); hint(); if (mode === 'power') shot(ctx, W2(XR, 0.6, 0.2), { zoom: 0.5, hold: 3500 }); } },
    { label: ic('swap', 'Đổi sang dây nhôm'), onClick: () => { if (busy) return; mat = mat === 'cu' ? 'al' : 'cu'; sfx.swap({ vol: 0.45 }); matBtn.innerHTML = ic('swap', mat === 'cu' ? 'Đổi sang dây nhôm' : 'Đổi sang dây đồng'); show(); hint(); } },
    sd, sS, sU,
  ]);
  matBtn = btns[2];
  ctx.runs.haidau = () => go(async () => {
    d = 5; S = 0.5; mat = 'cu'; mode = 'measure'; sd.set(5); sS.set(0.5); buildWires(S); show();
    shot(ctx, W2(0, 0.9, 0.1), { zoom: 0.8, hold: 4000 });
    await trace(); hint();
    ctx.info('Kiểm tra', 'Xung sáng đi 5 km trên dây thứ nhất rồi quay về 5 km trên dây thứ hai: ℓ = <b>10 km</b> → R = <b>3,4 Ω</b>, không phải 1,7 Ω.');
  });
  void fix;
  buildWires(S); show(); hint();
  wireShort(ctx.page);
  status('Đường dây hai sợi: đo điện trở cả vòng đi – về', 'Kéo d, S, đổi vật liệu; bấm "Như đề" để xem vì sao ℓ = 2d; "Cấp điện" để đo độ giảm điện áp ΔU = IR.');
}

export const page59 = {
  title: 'Điện trở đường dây, độ giảm điện áp',
  caption: ['Hình 5.9. Điện trở và độ giảm điện áp trên đường dây', 'Như đề: R = 3,4 Ω; Cấp điện để đọc U, U\', ΔU; kéo d, S, U'],
  html,
  scene,
};
