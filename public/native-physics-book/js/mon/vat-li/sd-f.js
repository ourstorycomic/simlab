// Chương 6 · trang 6.6: tính bước sóng / tần số λ = c/f (Dạng 2). Đổi MHz, GHz sang Hz.
// Ba thiết bị phía sau (đài FM 100 MHz, bộ phát Wi-Fi 2,4 GHz, lò vi sóng 2,45 GHz); chọn thiết bị hoặc kéo thanh trượt f (thang log).
// Phía trước: một đoạn sóng nằm trên thước dài; thước tự đổi thang để luôn thấy khoảng 4 bước sóng; thước đo λ giữa hai đỉnh.
// Như đề: FM 100 MHz → 3 m; lò vi sóng 2,45 GHz → 0,122 m ≈ 12,2 cm.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, waveLambda } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, readout, glow, shot } from './mem-kit.js';
import { SD, radioSet, router, microwaveSmall, counter, tapeRuler, paperCard, fTxt, lamTxt } from './sd-kit.js';
import { kvHTML, linesHTML } from '../../engine/fig-dom.js';

const B0 = 0.07;
const XA = -2.3, XB2 = 2.3, WY = B0 + 0.5, WZ = 0.55;   // đoạn sóng trên bàn
const DEV = [
  { id: 'fm', name: 'Đài FM', f: 100e6, x: -1.65 },
  { id: 'wifi', name: 'Bộ phát Wi-Fi', f: 2.4e9, x: 0.0 },
  { id: 'mw', name: 'Lò vi sóng', f: 2.45e9, x: 1.65 },
];
/** thang thước đẹp ≥ 3,6 λ */
function niceLen(l) { const t = 3.6 * l, e = 10 ** Math.floor(Math.log10(t)); for (const k of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (k * e >= t) return k * e; return 10 * e; }
/** "a·10ⁿ" cho số Hz */
function hzSci(f) { const n = Math.floor(Math.log10(f) + 1e-9); const m = f / 10 ** n; const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }; return `${Math.abs(m - 1) < 1e-9 ? '' : fmt(m, 3) + '·'}10${String(n).split('').map((c) => SUP[c]).join('')}`; }

const html = `
<p class="lead">Đài FM ghi "100 MHz", bộ phát Wi-Fi ghi "2,4 GHz". Từ tần số ta tính được <b>bước sóng</b>, tức độ dài của một "nhịp" sóng điện từ trong không gian.</p>

<h3>1. Công thức</h3>
${keybox('Bước sóng – tần số', `
<div class="fx"><b>λ = c/f = cT</b><span>c ≈ 3·10⁸ m/s</span></div>
<p>Đổi đơn vị trước khi thay số: <b>1 kHz = 10³ Hz</b>; <b>1 MHz = 10⁶ Hz</b>; <b>1 GHz = 10⁹ Hz</b>. Bước sóng nhỏ: 1 cm = 10⁻² m; 1 nm = 10⁻⁹ m.</p>`)}
<p>Tần số càng lớn thì bước sóng càng ngắn: <b>f tăng bao nhiêu lần thì λ giảm bấy nhiêu lần</b>.</p>

<h3>2. Ví dụ (Dạng 2)</h3>
<p>Đài FM phát sóng tần số 100 MHz; lò vi sóng dùng tần số 2,45 GHz. Tính bước sóng mỗi loại.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Đài FM: f = 100 MHz = 10⁸ Hz → λ₁ = c/f = 3·10⁸ / 10⁸ = <b>3 m</b></div>
<div>Lò vi sóng: f = 2,45 GHz = 2,45·10⁹ Hz → λ₂ = 3·10⁸ / 2,45·10⁹ ≈ 0,122 m ≈ <b>12,2 cm</b></div>
</div>
<p>Bấm hai nút "Như đề" trên mô hình: thước tự đổi thang, đo khoảng cách giữa hai đỉnh sóng liên tiếp đúng bằng các số trên.</p>
<p><b>Bẫy hay gặp:</b> quên đổi MHz, GHz ra Hz (ra λ = 3·10⁶ m là sai); nhầm λ = f/c. Kiểm tra nhanh: sóng FM dài cỡ mét, vi sóng dài cỡ centimét.</p>

${predict({
  q: 'Tăng tần số của máy phát từ 100 MHz lên 200 MHz. Bước sóng trong không khí sẽ',
  options: ['tăng gấp đôi', 'giảm một nửa', 'không đổi', 'giảm 4 lần'],
  answer: 'b', run: 'gapDoi',
  explain: 'λ = c/f: f tăng 2 lần thì λ giảm 2 lần, từ 3 m xuống 1,5 m.',
})}

${tf({
  stem: 'Một bộ phát Wi-Fi hoạt động ở tần số 2,4 GHz (lấy c = 3·10⁸ m/s).',
  items: [
    { s: 'Tần số của sóng là 2,4·10⁶ Hz.', a: false, why: '1 GHz = 10⁹ Hz nên 2,4 GHz = 2,4·10⁹ Hz.' },
    { s: 'Bước sóng của sóng là 12,5 cm.', a: true, why: 'λ = 3·10⁸ / 2,4·10⁹ = 0,125 m = 12,5 cm.' },
    { s: 'Sóng Wi-Fi có bước sóng dài hơn sóng của đài FM 100 MHz.', a: false, why: 'Tần số lớn hơn thì bước sóng ngắn hơn: 12,5 cm < 3 m.' },
    { s: 'Chu kì của sóng là khoảng 4,2·10⁻¹⁰ s.', a: true, why: 'T = 1/f = 1/(2,4·10⁹) ≈ 4,17·10⁻¹⁰ s.' },
  ],
})}

${shortAns([
  { q: 'Một đài phát thanh phát sóng tần số 75 MHz. Bước sóng của sóng này là bao nhiêu mét?', a: 4, tol: 0.01, unit: 'm', why: 'λ = 3·10⁸ / 75·10⁶ = 4 m.' },
  { q: 'Sóng điện từ có bước sóng 6 cm trong chân không. Tần số của sóng là bao nhiêu GHz?', a: 5, tol: 0.01, unit: 'GHz', why: 'f = c/λ = 3·10⁸ / 0,06 = 5·10⁹ Hz = 5 GHz.' },
])}

${teacher(`<p>Đoạn sóng trên mô hình chỉ vẽ một thành phần (E) cho gọn; thước tự đổi thang (m hoặc cm) để luôn thấy khoảng 4 bước sóng.
Thanh trượt đi theo thang logarit từ khoảng 30 MHz đến 30 GHz; tốc độ sóng trên mô hình đã làm chậm.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  // ba thiết bị phía sau
  const radio = radioSet(); radio.obj.scale.setScalar(1.15); radio.obj.position.set(DEV[0].x, B0, -0.72); ctx.add(radio.obj);
  const rt = router(); rt.scale.setScalar(1.25); rt.position.set(DEV[1].x, B0, -0.72); ctx.add(rt);
  const mw = microwaveSmall(); mw.obj.position.set(DEV[2].x, B0, -0.75); ctx.add(mw.obj);
  // vòng sáng dưới thiết bị đang chọn
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.7, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9a441, transparent: true, opacity: 0.9, depthWrite: false }));
  halo.position.set(DEV[0].x, B0 + 0.003, -0.72); ctx.add(halo, { pop: false });
  const halG = glow('#ffd27a', 0.6); ctx.add(halG, { pop: false });
  // thước dài + đoạn sóng phía trên
  const ruler = tapeRuler(XB2 - XA, { d: 0.3 }); ruler.obj.position.set(0, B0 + 0.002, 1.15); ctx.add(ruler.obj, { pop: false });
  const waveMat = new THREE.MeshBasicMaterial({ color: SD.E });
  let waveMesh = null;
  const axisBar = rbox(XB2 - XA + 0.1, 0.012, 0.012, 0.004, 0x4a4f57, { crease: 0, edge: false, shadow: false }); axisBar.position.set(0, WY - 0.006, WZ); ctx.add(axisBar, { pop: false });
  // thước đo λ
  const meas = new THREE.Group(); ctx.add(meas, { pop: false });
  const mBar = rbox(1, 0.012, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); meas.add(mBar);
  const mT = [0, 1].map(() => { const t = rbox(0.012, 0.16, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); meas.add(t); return t; });
  const rL = readout('λ = 3 m', Vc(0, WY + 0.62, WZ), null, { minChars: 12, h: 0.14 }); meas.add(rL.obj);
  // máy đếm tần số + thẻ lời giải
  const cnt = counter({ title: 'MÁY ĐẾM TẦN SỐ', w: 1.0 }); cnt.obj.position.set(-1.75, B0, 1.55); cnt.obj.scale.setScalar(0.85); ctx.add(cnt.obj);
  const card = paperCard(2.6, 0.62, { px: 1100, fig: { title: 'Tần số và bước sóng', paint: (b) => {
    b.innerHTML = linesHTML([{ text: `f = ${fTxt(f)} = ${hzSci(f)} Hz`, big: true }, { text: `λ = c/f = 3·10⁸ / ${hzSci(f)} ≈ ${lamTxt(waveLambda(f))}`, big: true, color: '#c8553d' }]);
  } } });
  card.obj.position.set(0.2, 0.003, 2.42); ctx.add(card.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let f = DEV[0].f, sel = 0, ph = 0, Lm = 12, lamS = 1;
  function setScale() {
    const l = waveLambda(f);
    Lm = niceLen(l); lamS = ((XB2 - XA) * l) / Lm;
    if (Lm >= 1) ruler.setScale(Lm, 'm'); else ruler.setScale(+(Lm * 100).toPrecision(4), 'cm');
    const lt = lamTxt(l);
    rL.set(`λ = ${lt}`);
    card.draw((g, W, H) => {
      g.fillStyle = '#2a2d33'; g.textBaseline = 'middle'; g.textAlign = 'left';
      g.font = '700 42px "Be Vietnam Pro"'; g.fillText(`f = ${fTxt(f)} = ${hzSci(f)} Hz`, 40, H * 0.3);
      g.fillStyle = '#c8553d'; g.fillText(`λ = c/f = 3·10⁸ / ${hzSci(f)} ≈ ${lt}`, 40, H * 0.72);
    }, `${f}`);
    cnt.lcd.show(fTxt(f));
    radio.setF(f / 1e6);
  }
  function drawWave() {
    const pts = [];
    const n = 260;
    for (let i = 0; i <= n; i++) { const x = XA + ((XB2 - XA) * i) / n; pts.push(Vc(x, WY + 0.28 * Math.cos(((x - XA) / lamS) * Math.PI * 2 - ph), WZ)); }
    if (waveMesh) { ctx.group.remove(waveMesh); waveMesh.geometry.dispose(); }
    waveMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.018, 6), waveMat); waveMesh.raycast = () => {};
    ctx.group.add(waveMesh);
    // thước λ giữa hai đỉnh gần giữa
    const k0 = Math.ceil(((-0.2 - XA) / lamS) - ph / (2 * Math.PI));
    let a = XA + (k0 + ph / (2 * Math.PI)) * lamS; if (a + lamS > XB2) a -= lamS;
    const b = a + lamS, yB = WY + 0.42;
    mBar.scale.x = b - a; mBar.position.set((a + b) / 2, yB, WZ);
    mT[0].position.set(a, yB - 0.12, WZ); mT[1].position.set(b, yB - 0.12, WZ);
    rL.at(Vc((a + b) / 2, yB + 0.17, WZ));
  }
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); ph += dt * 2.2; drawWave(); });
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const frequencyTone = () => sfx.pitchOf((Math.log10(f) - 7.5) / 3, { vol: 0.6 });
  async function pick(i, info = false) {
    sfx.click({ vol: 0.45 });
    sel = i; const d = DEV[i];
    const f0 = f, f1 = d.f;
    sF.set(Math.log10(f1));
    halo.position.x = d.x; halG.position.set(d.x, B0 + 0.9, -0.72); halG.set(0.7);
    await ctx.tween(700, (k) => { f = 10 ** (Math.log10(f0) + (Math.log10(f1) - Math.log10(f0)) * k); setScale(); });
    f = f1; setScale();
    if (ctx.alive) frequencyTone();
    shot(ctx, Vc(0, WY + 0.2, WZ), { zoom: 0.55, hold: 3500 });
    status(`${d.name}: f = ${fTxt(f)} → λ = ${lamTxt(waveLambda(f))}`, `λ = c/f = 3·10⁸ / ${hzSci(f)} Hz. Thước phía trước đã đổi thang; đo khoảng cách giữa hai đỉnh liên tiếp.`);
    if (info) ctx.info('Như đề (Dạng 2)', i === 0 ? 'f = 100 MHz = 10⁸ Hz → λ = 3·10⁸/10⁸ = <b>3 m</b>.' : 'f = 2,45 GHz = 2,45·10⁹ Hz → λ = 3·10⁸/2,45·10⁹ ≈ <b>0,122 m ≈ 12,2 cm</b>.');
    setTimeout(() => halG.set(0), 1200);
  }
  const sF = rangeCtl({ label: 'f', min: 7.5, max: 10.5, step: 0.01, value: 8, show: (v) => fTxt(10 ** v), onInput: (v) => { f = 10 ** v; setScale(); frequencyTone(); halG.set(0); status(`f = ${fTxt(f)} → λ = ${lamTxt(waveLambda(f))}`, 'Kéo f lớn lên: bước sóng ngắn lại (thước tự đổi thang để vẫn thấy khoảng 4 bước sóng).'); } });
  ctx.controls([
    { label: ic('target', 'Như đề: đài FM 100 MHz'), primary: true, onClick: () => pick(0, true) },
    { label: ic('target', 'Như đề: lò vi sóng 2,45 GHz'), onClick: () => pick(2, true) },
    { label: ic('wave', 'Wi-Fi 2,4 GHz'), onClick: () => pick(1) },
    sF,
  ]);
  ctx.runs.gapDoi = async () => {
    await pick(0);
    await ctx.sleep(800);
    if (!ctx.alive) return;
    const f0 = f;
    await ctx.tween(1800, (k) => { f = f0 * (1 + k); setScale(); sF.set(Math.log10(f)); });
    f = 2e8; setScale();
    shot(ctx, Vc(0, WY + 0.2, WZ), { zoom: 0.55, hold: 3500 });
    if (!ctx.alive) return;
    frequencyTone();
    ctx.info('Kiểm tra', 'f: 100 MHz → 200 MHz (gấp đôi) thì λ: 3 m → <b>1,5 m</b> (giảm một nửa). Trên thước 0–6 m giờ có 4 bước sóng.');
  };
  void P; void fix;
  wireShort(ctx.page);
  setScale(); drawWave();
  status('Đài FM 100 MHz → λ = 3 m', 'Đoạn sóng nằm trên thước dài phía trước. Chọn thiết bị hoặc kéo thanh trượt f để thấy bước sóng thay đổi.');
}

export const page66 = {
  title: 'Bước sóng và tần số',
  caption: ['Hình 6.6. Đài FM, bộ phát Wi-Fi, lò vi sóng và thước đo bước sóng', 'Chọn thiết bị (Như đề) hoặc kéo f; đọc λ trên thước'],
  html,
  scene,
};
