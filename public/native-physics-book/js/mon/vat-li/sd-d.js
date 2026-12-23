// Chương 6 · trang 6.4: sóng điện từ trong không gian 3D — sóng ngang, E ⊥ B ⊥ v (tam diện thuận), E và B cùng pha; λ = v/f, đổi môi trường thì f không đổi.
// Thang mô hình: 1 đơn vị = 1 m (thước in trên giấy). f thật 150–600 MHz → λ = 2 m … 0,5 m trong chân không.
// Thuỷ tinh: v = 2·10⁸ m/s (SỐ MINH HOẠ, người dùng duyệt) → λ giảm 1,5 lần. Chuyển động đã làm chậm (tốc độ hiển thị tỉ lệ 3 : 2 giữa hai môi trường).
// E dựng theo +y (đỏ), B nằm theo +z (xanh), sóng truyền theo +x: E × B = (+y) × (+z) = +x ✓.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, waveLambda, C_LIGHT, V_GLASS } from './vl-core.js';
import { rangeCtl, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, solid, arrow, readout, tagPill, shot } from './mem-kit.js';
import { SD, dipole, waveTrain, counter, tapeRuler, fTxt, sciTxt } from './sd-kit.js';

const B0 = 0.07;
const X0 = -2.05, X1 = 2.35, WY = B0 + 0.9, WZ = 0.75, XB = 0.25;   // trục sóng; XB = mặt trước khối thuỷ tinh
const VV = 0.55;                                                  // tốc độ hiển thị trong chân không (đơn vị/giây)
const DE = { f: 300e6 };                                          // ví dụ: 300 MHz → λ = 1 m (chân không), 0,67 m (thuỷ tinh)

function drawFig(cv) {
  const W = 560, H = 230, g = fig2d(cv, W, H);
  const ox = 60, oy = 130, L = 440;
  // trục truyền
  arrow2d(g, ox, oy, ox + L + 30, oy, INK2D, 1.6);
  g.fillStyle = '#3f8a4f'; g.font = 'italic 800 16px "Be Vietnam Pro"'; g.fillText('v', ox + L + 26, oy + 22);
  // E (đứng) — sin, B (nằm, vẽ xiên như phối cảnh) — cùng pha
  const lam = 200;
  g.lineWidth = 2.4; g.strokeStyle = '#c8553d'; g.beginPath();
  for (let i = 0; i <= L; i++) { const y = oy - 70 * Math.cos((2 * Math.PI * i) / lam); i ? g.lineTo(ox + i, y) : g.moveTo(ox + i, y); } g.stroke();
  for (let i = 0; i <= L; i += 20) { g.lineWidth = 1; g.beginPath(); g.moveTo(ox + i, oy); g.lineTo(ox + i, oy - 70 * Math.cos((2 * Math.PI * i) / lam)); g.stroke(); }
  g.strokeStyle = '#2f5a9a'; g.lineWidth = 2.4; g.beginPath();
  for (let i = 0; i <= L; i++) { const c = Math.cos((2 * Math.PI * i) / lam); const x = ox + i - 34 * c, y = oy + 30 * c; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  for (let i = 0; i <= L; i += 20) { const c = Math.cos((2 * Math.PI * i) / lam); g.lineWidth = 1; g.beginPath(); g.moveTo(ox + i, oy); g.lineTo(ox + i - 34 * c, oy + 30 * c); g.stroke(); }
  g.fillStyle = '#c8553d'; g.font = 'italic 800 16px "Be Vietnam Pro"'; g.fillText('E', ox + 6, oy - 76);
  g.fillStyle = '#2f5a9a'; g.fillText('B', ox - 44, oy + 44);
  // bước sóng
  arrow2d(g, ox + lam + 4, 34, ox + 2 * lam - 2, 34, INK2D, 1.2); arrow2d(g, ox + 2 * lam - 4, 34, ox + lam + 2, 34, INK2D, 1.2);
  g.fillStyle = INK2D; g.font = 'italic 700 15px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText('λ', ox + 1.5 * lam, 28);
  g.textAlign = 'left'; g.font = '600 12px "Be Vietnam Pro"'; g.fillText('E và B cùng đạt cực đại, cùng bằng 0 tại một điểm', ox, 220);
}

const html = `
<p class="lead">Ở mỗi điểm trên đường sóng điện từ đi qua có hai vectơ: cường độ điện trường <b>E</b> và cảm ứng từ <b>B</b>.
Mô hình bên phải vẽ hai vectơ đó dọc theo phương truyền sóng: E màu đỏ dựng đứng, B màu xanh nằm ngang.</p>

<h3>1. Tính chất của sóng điện từ</h3>
<ul>
  <li><b>Sóng ngang</b>: tại mỗi điểm, E, B và phương truyền v <b>đôi một vuông góc</b>. Theo thứ tự E → B → v chúng tạo thành <b>tam diện thuận</b>: E × B cùng hướng v (trang 6.5).</li>
  <li>Tại một điểm, E và B luôn <b>dao động cùng pha</b>: cùng đạt cực đại, cùng bằng 0. Bấm "Đóng băng" để thấy chỗ E lớn nhất cũng là chỗ B lớn nhất.</li>
  <li>Truyền được trong <b>chân không</b> với tốc độ c ≈ 3·10⁸ m/s; trong các môi trường khác truyền chậm hơn.</li>
  <li>Có đủ các tính chất của sóng: <b>phản xạ, khúc xạ, giao thoa, nhiễu xạ</b>.</li>
  <li><b>Mang năng lượng</b>. Tần số càng cao (bước sóng càng ngắn) thì khả năng đâm xuyên và tác dụng sinh học càng mạnh.</li>
  <li><b>Ánh sáng là sóng điện từ.</b></li>
</ul>
<figure class="vl-fig">
  <canvas id="sd-d-fig" style="width:100%;aspect-ratio:560/230;display:block"></canvas>
  <figcaption><b>Hình 6.4a.</b> Sóng điện từ tại một thời điểm: E (đỏ) và B (xanh) vuông góc nhau, cùng pha, cùng vuông góc với phương truyền v.</figcaption>
</figure>

<h3>2. Bước sóng, tần số, tốc độ</h3>
${keybox('Liên hệ λ – f – T', `
<div class="fx"><b>λ = c/f = cT</b><span>c ≈ 3·10⁸ m/s</span></div>
<p>λ (m): bước sóng; f (Hz): tần số; T (s): chu kì. Trong môi trường có tốc độ truyền v: <b>λ = v/f</b>.</p>
<p>Khi sóng đi từ môi trường này sang môi trường khác, <b>tần số không đổi</b>; tốc độ và bước sóng thay đổi.</p>`)}
<p><b>Ví dụ.</b> Sóng có tần số 300 MHz. Tính bước sóng trong chân không và trong một loại thuỷ tinh có v = 2·10⁸ m/s (số minh hoạ).</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>f = 300 MHz = 3·10⁸ Hz</div>
<div>Chân không: λ = c/f = 3·10⁸ / 3·10⁸ = <b>1 m</b></div>
<div>Thuỷ tinh: tần số giữ nguyên, λ' = v/f = 2·10⁸ / 3·10⁸ ≈ <b>0,67 m</b></div>
</div>
<p><b>Bẫy hay gặp:</b> "sóng điện từ là sóng dọc" — sai, là sóng <b>ngang</b>. "E và B lệch pha nhau π/2" — sai, chúng <b>cùng pha</b>.
Khi sóng đổi môi trường, đại lượng giữ nguyên là <b>tần số</b>, không phải bước sóng.</p>

${predict({
  q: 'Sóng điện từ đi từ chân không vào khối thuỷ tinh. Đại lượng nào của sóng KHÔNG thay đổi?',
  options: ['Tốc độ truyền', 'Bước sóng', 'Tần số', 'Cả ba đều thay đổi'],
  answer: 'c', run: 'vaoThuyTinh',
  explain: 'Tần số do nguồn quyết định nên giữ nguyên; tốc độ giảm nên bước sóng λ = v/f cũng giảm.',
})}

${tf({
  stem: 'Một sóng điện từ có tần số 300 MHz truyền trong chân không.',
  items: [
    { s: 'Sóng điện từ là sóng dọc.', a: false, why: 'Sóng điện từ là sóng ngang: E, B vuông góc với phương truyền.' },
    { s: 'Tại một điểm, E và B dao động lệch pha nhau π/2.', a: false, why: 'E và B tại một điểm luôn dao động cùng pha.' },
    { s: 'Bước sóng của sóng này trong chân không là 1 m.', a: true, why: 'λ = c/f = 3·10⁸ / 3·10⁸ = 1 m.' },
    { s: 'Khi sóng đi vào thuỷ tinh, tần số không đổi còn bước sóng giảm.', a: true, why: 'Tốc độ trong thuỷ tinh nhỏ hơn c, f giữ nguyên nên λ = v/f giảm.' },
  ],
})}

${teacher(`<p>Mô hình chạy chậm hơn sóng thật rất nhiều lần; tỉ lệ tốc độ giữa chân không và thuỷ tinh (3 : 2) được giữ đúng nên bước sóng trong thuỷ tinh ngắn hơn 1,5 lần.
v = 2·10⁸ m/s là số minh hoạ cho thuỷ tinh. Độ dài các vectơ chỉ thể hiện E và B cùng pha; mô hình không so sánh độ lớn E với B (hai đại lượng khác đơn vị).</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  // ăng-ten phát ở đầu trái, dãy vectơ sóng
  const ant = dipole({ yc: 0.9, half: 0.42, base: 0.4 }); ant.obj.position.set(-2.38, B0, WZ - 0.02); ctx.add(ant.obj);
  const wave = waveTrain({ x0: X0, x1: X1, y: WY, z: WZ, n: 170, ampE: 0.55, ampB: 0.55 });
  ctx.add(wave.obj, { pop: false });
  // khối thuỷ tinh (ẩn khi là chân không)
  const glass = new THREE.Group();
  const gb = rbox(X1 + 0.25 - XB, 1.75, 1.6, 0.05, 0x9cc4d2, { opacity: 0.2, crease: 30, shadow: false }); gb.material.depthWrite = false; gb.renderOrder = 7;
  const GX = (XB + X1 + 0.25) / 2;
  glass.position.set(GX, B0, WZ); glass.add(gb);
  const gTag = tagPill('Thuỷ tinh · v = 2·10⁸ m/s', Vc(1.55 - GX, 2.1 - B0, 0), Vc(1.55 - GX, 1.75, 0.3), { h: 0.12 }); glass.add(gTag.obj);
  glass.visible = false; ctx.add(glass, { pop: false });
  // máy đếm tần số phía sau
  const cnt = counter({ title: 'MÁY ĐẾM TẦN SỐ', w: 1.05 }); cnt.obj.position.set(-1.0, B0, -0.85); ctx.add(cnt.obj);
  // thước in trên giấy trước bàn (0 tại đầu dãy sóng)
  const ruler = tapeRuler(X1 - X0, { d: 0.3 }); ruler.obj.position.set((X0 + X1) / 2, 0.003, 2.2); ctx.add(ruler.obj, { pop: false });
  ruler.setScale(X1 - X0, 'm', 0.5);
  // điểm M: vòng đánh dấu + ba vectơ E, B, v
  const mark = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 32).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9a441 })); ctx.add(mark, { pop: false });
  const aE = arrow(SD.E, { r: 0.022, head: 0.1 }), aB = arrow(SD.B, { r: 0.022, head: 0.1 }), aV = arrow(SD.V, { r: 0.022, head: 0.1 });
  [aE, aB, aV].forEach((a) => ctx.add(a, { pop: false }));
  const tE = tagPill('E', Vc(0, 0, 0), null, { h: 0.11, color: '#c8553d' }), tB = tagPill('B', Vc(0, 0, 0), null, { h: 0.11, color: '#2f5a9a' }), tV = tagPill('v', Vc(0, 0, 0), null, { h: 0.11, color: '#3f8a4f' });
  [tE, tB, tV].forEach((t) => ctx.add(t.obj, { pop: false }));
  // thước đo bước sóng (hiện khi bấm "Đo bước sóng")
  const meas = new THREE.Group(); meas.visible = false; ctx.add(meas, { pop: false });
  const mBar = rbox(1, 0.012, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); meas.add(mBar);
  const mT = [0, 1].map(() => { const t = rbox(0.012, 0.18, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); meas.add(t); return t; });
  const rL = readout('λ = 1,00 m', Vc(0, WY + 0.95, WZ), null, { minChars: 10, h: 0.13 }); meas.add(rL.obj);

  /* ---------- trạng thái ---------- */
  let f = DE.f, inGlass = false, frozen = false, tt = 0, xf = X0, xM = -0.6;
  const fig = ctx.page.querySelector('#sd-d-fig'); if (fig) drawFig(fig);
  const lam1 = () => waveLambda(f), vRatio = () => (inGlass ? V_GLASS / C_LIGHT : 1);
  const kOf = (x) => (2 * Math.PI) / (lam1() * (inGlass && x > XB ? vRatio() : 1));
  const phase = (x) => {
    const w = (2 * Math.PI * VV) / lam1();
    if (!inGlass || x <= XB) return w * tt - kOf(-9) * (x - X0);
    return w * tt - kOf(-9) * (XB - X0) - kOf(9) * (x - XB);
  };
  const field = (x) => Math.cos(phase(x));
  const speedAt = (x) => VV * (inGlass && x > XB ? vRatio() : 1);
  function placeM() {
    const on = xM <= xf, val = on ? field(xM) : 0;
    mark.position.set(xM, WY, WZ);
    const o = Vc(xM, WY, WZ);
    aE.aim(o, Vc(0, Math.sign(val) || 1, 0), Math.abs(val) * 0.62 + 0.001); aB.aim(o, Vc(0, 0, Math.sign(val) || 1), Math.abs(val) * 0.62 + 0.001);
    aV.aim(o.clone().add(Vc(0.05, 0, 0)), Vc(1, 0, 0), 0.55);
    tE.at(Vc(xM, WY + val * 0.62 + Math.sign(val || 1) * 0.12, WZ)); tB.at(Vc(xM - 0.05, WY + 0.05, WZ + val * 0.62 + Math.sign(val || 1) * 0.14)); tV.at(Vc(xM + 0.72, WY + 0.08, WZ));
    tE.obj.visible = tB.obj.visible = Math.abs(val) > 0.15;
  }
  function draw() {
    wave.set(field, (xx) => (xx <= xf ? 1 : 0));
    placeM();
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (!frozen) { tt += dt; if (xf < X1 + 0.1) xf += dt * speedAt(xf); }
    draw();
    cnt.lcd.show(fTxt(f));
  });
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function lamNow(xx) { return lam1() * (inGlass && xx > XB ? vRatio() : 1); }
  function hint() {
    const l1 = lam1();
    status(`f = ${fTxt(f)} → λ = c/f = ${fix(l1, 2)} m`, inGlass ? `Trong thuỷ tinh tần số vẫn là ${fTxt(f)}, tốc độ còn 2·10⁸ m/s nên λ' = v/f = ${fix(l1 * vRatio(), 2)} m — các đỉnh sóng sít lại.` : 'Sóng ngang: E (đỏ) đứng, B (xanh) nằm, cùng vuông góc với phương truyền v (xanh rêu).');
  }
  function measure() {
    // đo giữa hai đỉnh liên tiếp gần M (cùng môi trường)
    frozen = true;
    const l = lamNow(xM);
    let best = null;
    for (let xx = Math.max(X0, xM - l); xx <= Math.min(X1, xM + l); xx += 0.002) { const c = field(xx); if (c > 0.9995 && (best == null || Math.abs(xx - xM) < Math.abs(best - xM))) best = xx; }
    if (best == null) best = xM;
    let a = best, b = best + l;
    if (b > X1 || (inGlass && a <= XB && b > XB)) { b = best; a = best - l; }
    const yB = WY + 0.72;
    mBar.scale.x = b - a; mBar.position.set((a + b) / 2, yB, WZ);
    mT[0].position.set(a, yB - 0.12, WZ); mT[1].position.set(b, yB - 0.12, WZ);
    rL.at(Vc((a + b) / 2, yB + 0.16, WZ)); rL.set(`λ = ${fix(l, 2)} m`);
    meas.visible = true;
    sfx.pitchOf(l / 2, { vol: 0.55 });
    return (a + b) / 2;
  }
  const sF = rangeCtl({ label: 'f', min: 150, max: 600, step: 10, value: f / 1e6, unit: 'MHz', onInput: (v) => { f = v * 1e6; meas.visible = false; frozen = false; xf = Math.min(xf, X1 + 0.1); hint(); } });
  const sM = rangeCtl({ label: 'Điểm M', min: -1.9, max: 2.2, step: 0.02, value: xM, unit: 'm', show: (v) => fix(v - X0, 2), onInput: (v) => { xM = v; } });
  let frzBtn, medBtn;
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: 300 MHz'), primary: true, onClick: () => { f = DE.f; sF.set(300); xM = -0.6; sM.set(-0.6); frozen = false; meas.visible = false; hint(); shot(ctx, Vc(-0.6, WY, WZ), { zoom: 0.55, hold: 3500 }); ctx.info('Như đề', 'f = 300 MHz = 3·10⁸ Hz → λ = c/f = <b>1 m</b> trong chân không. Bật "Thuỷ tinh" để thấy λ\' = 2·10⁸/3·10⁸ ≈ <b>0,67 m</b>.'); } },
    { label: ic('stop', 'Đóng băng'), onClick: () => { frozen = !frozen; sfx.click({ vol: 0.45 }); meas.visible = false; frzBtn.innerHTML = frozen ? ic('play', 'Chạy tiếp') : ic('stop', 'Đóng băng'); if (frozen) { shot(ctx, Vc(xM, WY, WZ), { zoom: 0.5, hold: 4000 }); status('Đóng băng: E và B cùng pha', 'Chỗ E lớn nhất (đỉnh đỏ) cũng là chỗ B lớn nhất (đỉnh xanh); chỗ E = 0 thì B = 0. Ba vectơ E, B, v tại M đôi một vuông góc.'); } } },
    { label: ic('layers', 'Thuỷ tinh'), onClick: () => setGlass(!inGlass) },
    { label: ic('zoom', 'Đo bước sóng'), onClick: () => { const cx = measure(); frzBtn.innerHTML = ic('play', 'Chạy tiếp'); shot(ctx, Vc(cx, WY + 0.4, WZ), { zoom: 0.5, hold: 4000 }); status(`Bước sóng tại M: λ = ${fix(lamNow(xM), 2)} m`, `Khoảng cách giữa hai đỉnh liên tiếp. ${inGlass && xM > XB ? 'Trong thuỷ tinh: λ\' = v/f.' : 'Trong chân không: λ = c/f.'}`); } },
    sF, sM,
  ]);
  frzBtn = btns[1]; medBtn = btns[2];
  async function setGlass(v) {
    const changed = inGlass !== v;
    inGlass = v; meas.visible = false;
    medBtn.innerHTML = v ? ic('layers', 'Chân không') : ic('layers', 'Thuỷ tinh');
    if (changed) { if (v) sfx.appear({ vol: 0.45 }); else sfx.vanish({ vol: 0.45 }); }
    // giữ pha liên tục: dựng lại đầu sóng tại mặt thuỷ tinh
    if (v) { if (xf > XB) xf = XB + 0.001; glass.visible = true; glass.scale.setScalar(0.001); await ctx.tween(400, (k) => glass.scale.setScalar(Math.max(0.001, k)), (k) => 1 - (1 - k) ** 3); }
    else { await ctx.tween(300, (k) => glass.scale.setScalar(Math.max(0.001, 1 - k))); glass.visible = false; }
    hint();
    if (v) shot(ctx, Vc(XB + 0.4, WY, WZ), { zoom: 0.5, hold: 3500 });
  }
  ctx.runs.vaoThuyTinh = async () => {
    f = DE.f; sF.set(300); frozen = false;
    await setGlass(true);
    await ctx.sleep(3000);
    if (!ctx.alive) return;
    xM = 1.4; sM.set(1.4); measure(); frzBtn.innerHTML = ic('play', 'Chạy tiếp');
    shot(ctx, Vc(1.4, WY + 0.3, WZ), { zoom: 0.5, hold: 4000 });
    ctx.info('Kiểm tra', `Máy đếm vẫn chỉ <b>${fTxt(f)}</b>: tần số không đổi. Trong thuỷ tinh sóng chậm hơn (2·10⁸ m/s) nên các đỉnh sít lại: λ' ≈ <b>${fix(lam1() * vRatio(), 2)} m</b> &lt; 1 m.`);
  };
  void sciTxt; void P; void solid;
  draw();
  status('Sóng điện từ phát ra từ ăng-ten', 'E (đỏ) dao động theo phương đứng, B (xanh) theo phương ngang, sóng truyền sang phải. Kéo "Điểm M" để xem ba vectơ E, B, v tại một điểm.');
}

export const page64 = {
  title: 'Tính chất sóng điện từ',
  caption: ['Hình 6.4. Sóng điện từ: E đứng, B nằm, truyền theo v', 'Đóng băng; đổi f; bật thuỷ tinh; đo bước sóng; kéo điểm M'],
  html,
  scene,
};
