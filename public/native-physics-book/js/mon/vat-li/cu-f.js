// Chương 4 — Cảm ứng điện từ · trang 4.6: khung dây quay — từ thông đổi vì góc α đổi (Dạng 5).
// Cặp cuộn Helmholtz trục trước–sau tạo từ trường đều B = 0,1 T hướng về phía người xem (+z) — vòng dây không che khung.
// Khung vuông 50 vòng, 100 cm² trên trục đứng của mâm xoay có thước góc; hai vành trượt + chổi than đưa dòng ra điện kế số 0 ở giữa.
// Pháp tuyến n = (sinα, 0, cosα) → Φ = NBS·cosα. Như đề: 0° → 90° trong 0,05 s → e_tb = 1 V; 0° → 180°: ΔΦ = −2NBS.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, flux, fluxTurn, emf, cm2 } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, readout, routeWire, tipOf, post, arrow, galvo, canvas2d, canvasTex, stripChart, shot } from './mem-kit.js';

const DE = { N: 50, S: 100, B: 0.1, dt: 0.05 };
const CFG = { N: DE.N, B: DE.B, S: cm2(DE.S) };
const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a, NORM = 0x3f7a4c;
const CX = -0.6, CY = 1.0, CZ = 0.1, SIDE = 0.7, RH = 0.82, ZR = 0.46;
const wb = (x) => (Math.abs(x) < 1e-12 ? '0 Wb' : `${fix(x, 3)} Wb`);

/* ---------- Hình 2D: nhìn từ trên xuống ---------- */
function drawFig(cv, a1, a2) {
  const W = 560, H = 260, g = fig2d(cv, W, H);
  const draw = (cx, a, label) => {
    const ar = (a * Math.PI) / 180, r = 70;
    for (let k = -2; k <= 2; k++) arrow2d(g, cx + k * 34, 40, cx + k * 34, 215, 'rgba(47,90,154,0.45)', 1.4);   // B hướng +z (xuống dưới hình)
    // khung nhìn từ trên: đoạn thẳng ⊥ pháp tuyến
    const nx = Math.sin(ar), ny = Math.cos(ar);         // hình: x sang phải, +z xuống dưới → n = (sinα, cosα)
    g.strokeStyle = '#a0603a'; g.lineWidth = 7; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx + Math.cos(ar) * r, 130 - Math.sin(ar) * r); g.lineTo(cx - Math.cos(ar) * r, 130 + Math.sin(ar) * r); g.stroke();
    arrow2d(g, cx, 130, cx + nx * 90, 130 + ny * 90, '#3f7a4c', 3);
    g.fillStyle = '#3f7a4c'; g.font = 'italic 800 17px "Be Vietnam Pro"'; g.fillText('n', cx + nx * 102 - 4, 130 + ny * 102 + 5);
    g.fillStyle = INK2D; g.font = '700 15px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(label, cx, 245); g.textAlign = 'left';
  };
  draw(140, a1, `Lúc đầu: α = ${a1}°, Φ₁ = ${fix(flux(CFG, a1), 3)} Wb`);
  draw(420, a2, `Lúc sau: α = ${a2}°, Φ₂ = ${fix(flux(CFG, a2), 3)} Wb`);
  arrow2d(g, 235, 130, 325, 130, INK2D, 2);
  g.fillStyle = '#2f5a9a'; g.font = 'italic 700 16px "Be Vietnam Pro"'; g.fillText('B ↓', 14, 220);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Không đổi B, không đổi S — chỉ cần <b>quay</b> khung dây là từ thông thay đổi, vì góc α giữa pháp tuyến và B thay đổi.
Đây là nguyên tắc của máy phát điện.</p>

<h3>1. Cách tính (Dạng 5)</h3>
${keybox('Khung dây quay từ vị trí 1 sang vị trí 2', `
<ol>
  <li>Tính Φ₁ = NBS·cosα₁ và Φ₂ = NBS·cosα₂ (α giữa <b>pháp tuyến</b> và B).</li>
  <li>ΔΦ = Φ₂ − Φ₁.</li>
  <li>Suất điện động cảm ứng trung bình: <b>|e<sub>tb</sub>| = |ΔΦ| / Δt</b>.</li>
</ol>`)}
<p><b>Ví dụ.</b> Khung <b>50 vòng</b>, diện tích <b>100 cm²</b>, trong từ trường <b>0,1 T</b>. Trong <b>0,05 s</b> khung quay từ vị trí mặt khung
<b>vuông góc</b> với đường sức đến vị trí <b>song song</b> với đường sức.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Φ₁ = 50 · 0,1 · 0,01 = <b>0,05 Wb</b> &nbsp;(α = 0°)</div>
<div>Φ₂ = 0 &nbsp;(α = 90°)</div>
<div>|e| = 0,05 / 0,05 = <b>1 V</b></div>
</div>
<figure class="vl-fig">
  <canvas id="cu-f-fig" style="width:100%;aspect-ratio:560/260;display:block"></canvas>
  <figcaption><b>Hình 4.6a.</b> Nhìn từ trên xuống: vị trí đầu và cuối của khung trong lần quay gần nhất trên mô hình.</figcaption>
</figure>

<h3>2. Bẫy: quay nửa vòng</h3>
<p>Quay 180°: mặt khung lại vuông góc đường sức nhưng "lật mặt", Φ₂ = −NBS nên</p>
<div class="fx"><b>ΔΦ = −NBS − NBS = −2NBS</b></div>
<p>— <b>không phải 0</b>. Quay trọn 360° thì ΔΦ = 0 (nhưng trong lúc quay vẫn có dòng điện, chỉ là đổi chiều qua lại).</p>
<p>Quay đều liên tục, Φ biến thiên theo hình cos, e biến thiên theo hình sin và <b>đổi chiều hai lần mỗi vòng</b> — đó là dòng điện xoay chiều (Chương 5).</p>

${predict({
  q: 'Khung 50 vòng, 100 cm², B = 0,1 T. Quay khung từ α = 0° đến α = 180° trong 0,1 s. Suất điện động cảm ứng trung bình có độ lớn',
  options: ['1 V', '0 V vì từ thông đầu và cuối bằng nhau về độ lớn', '0,5 V', '2 V'],
  answer: 'a', run: 'nuavong',
  explain: 'Φ₁ = +0,05 Wb, Φ₂ = −0,05 Wb → ΔΦ = −0,1 Wb = −2NBS → |e| = 0,1/0,1 = 1 V. Không được lấy ΔΦ = 0.',
})}

${tf({
  stem: 'Khung dây 50 vòng, mỗi vòng 100 cm², quay trong từ trường đều B = 0,1 T.',
  items: [
    { s: 'Khi mặt khung vuông góc với đường sức, từ thông qua khung là 0,05 Wb.', a: true, why: 'α = 0° → Φ = NBS = 50·0,1·0,01 = 0,05 Wb.' },
    { s: 'Quay khung từ vị trí mặt khung vuông góc sang song song với đường sức trong 0,05 s thì |e| = 1 V.', a: true, why: 'ΔΦ = 0 − 0,05 → |e| = 0,05/0,05 = 1 V.' },
    { s: 'Quay khung 180° từ vị trí mặt khung vuông góc với đường sức thì ΔΦ = 0.', a: false, why: 'Φ đổi từ +NBS sang −NBS → ΔΦ = −2NBS = −0,1 Wb.' },
    { s: 'Quay khung đều quanh trục vuông góc với B thì dòng điện trong khung đổi chiều.', a: true, why: 'Φ lúc tăng lúc giảm → dòng cảm ứng đổi chiều mỗi nửa vòng.' },
  ],
})}

${shortAns([
  { q: 'Khung dây 100 vòng, mỗi vòng 50 cm², trong từ trường đều 0,2 T. Trong 0,02 s khung quay từ vị trí mặt khung song song với đường sức đến vị trí mặt khung vuông góc với đường sức. Độ lớn suất điện động cảm ứng trung bình bằng bao nhiêu vôn?', a: 5, tol: 0.01, unit: 'V',
    why: 'Φ₁ = 0; Φ₂ = 100·0,2·50·10⁻⁴ = 0,1 Wb → |e| = 0,1/0,02 = 5 V.' },
])}

${teacher(`<p>Từ trường đều trên mô hình do cặp cuộn Helmholtz tạo ra (để vòng dây không che khung); con số 0,1 T lấy theo đề.
Khung 10 cm × 10 cm vẽ theo tỉ lệ 0,07 đơn vị/cm. Hai vành trượt + chổi than chỉ để dẫn điện ra ngoài khi khung quay (chưa phải bộ góp).</p>
<p>Hoạt cảnh "Như đề" và "Quay 180°" phát chậm để kịp nhìn; số e là giá trị trung bình theo Δt thật của đề.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const later = [];

  // cặp cuộn Helmholtz (trục z) trên giá gỗ
  [-ZR, ZR].forEach((dz) => {
    const ring = solid(new THREE.TorusGeometry(RH, 0.06, 14, 72), P.copper, { crease: 0 }); ring.position.set(CX, CY, CZ + dz); ctx.add(ring);
    const foot = rbox(0.62, 0.08, 0.2, 0.03, P.wood); foot.position.set(CX, B0, CZ + dz); ctx.add(foot);
    const leg = rbox(0.12, CY - RH - B0 - 0.02, 0.1, 0.03, P.wood); leg.position.set(CX, B0 + 0.08, CZ + dz); ctx.add(leg);
  });
  const lab = decal('CUỘN HELMHOLTZ · B = 0,1 T', { h: 0.045, color: '#3a2a1a', weight: 700 }); lab.position.set(CX, B0 + 0.045, CZ + ZR + 0.101); ctx.add(lab, { pop: false });
  // đường sức (hướng +z, về phía người xem) – nhạt, nằm ngoài vùng khung quay
  [[-0.55, 0.45], [0.55, 0.45], [-0.55, -0.45], [0.55, -0.45], [0, 0.6], [0, -0.6]].forEach(([dx, dy]) => {
    const a = arrow(LINE, { r: 0.009, head: 0.06 }); a.aim(V(CX + dx, CY + dy, CZ - ZR + 0.06), V(0, 0, 1), 2 * ZR - 0.12); ctx.add(a, { pop: false });
  });

  // mâm xoay + thước góc
  const base = disc(0.36, 0.06, P.bakelite, { seg: 48 }); base.position.set(CX, B0, CZ); ctx.add(base);
  const [sc, sg] = canvas2d(512, 512);
  sg.fillStyle = '#eeeae0'; sg.beginPath(); sg.arc(256, 256, 250, 0, 7); sg.fill();
  sg.strokeStyle = '#2a2d33'; sg.fillStyle = '#2a2d33'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.font = '700 36px "Be Vietnam Pro"';
  for (let d = 0; d < 360; d += 15) {
    // góc α đo từ +z (phía người xem) quay về +x: trên ảnh (đã xoay nằm ngang) +z là phía dưới ảnh
    const r = (d * Math.PI) / 180, x = Math.sin(r), y = Math.cos(r), L = d % 45 ? 14 : 30;
    sg.lineWidth = d % 45 ? 2 : 4; sg.beginPath(); sg.moveTo(256 + 240 * x, 256 + 240 * y); sg.lineTo(256 + (240 - L) * x, 256 + (240 - L) * y); sg.stroke();
    if (d % 90 === 0) sg.fillText(`${d}°`, 256 + 185 * x, 256 + 185 * y);
  }
  const scale = new THREE.Mesh(new THREE.CircleGeometry(0.34, 64), new THREE.MeshBasicMaterial({ map: canvasTex(sc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  scale.rotation.x = -Math.PI / 2; scale.position.set(CX, B0 + 0.062, CZ); scale.raycast = () => {}; ctx.add(scale, { pop: false });
  const turn = new THREE.Group(); turn.position.set(CX, 0, CZ); ctx.add(turn, { pop: false });
  const ptr = rbox(0.03, 0.012, 0.3, 0.006, P.npole, { crease: 0 }); ptr.position.set(0, B0 + 0.066, 0.17); turn.add(ptr);
  const shaft = disc(0.024, CY - SIDE / 2 - B0 - 0.06, P.steel, { seg: 14, crease: 0 }); shaft.position.y = B0 + 0.06; turn.add(shaft);
  const SR = [0.22, 0.32];
  SR.forEach((y) => { const r = disc(0.065, 0.045, P.brass, { seg: 28 }); r.position.y = B0 + y; turn.add(r); const ins = disc(0.045, 0.05, P.bakelite, { seg: 20, crease: 0 }); ins.position.y = B0 + y + 0.045; turn.add(ins); });
  // khung 50 vòng (bó dây đồng) + pháp tuyến
  const frame = new THREE.Group(); frame.position.y = CY; turn.add(frame);
  const path = new THREE.CurvePath(), a = SIDE / 2;
  const pts = [V(-a, -a, 0), V(a, -a, 0), V(a, a, 0), V(-a, a, 0), V(-a, -a, 0)];
  for (let i = 0; i < 4; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
  frame.add(solid(new THREE.TubeGeometry(path, 80, 0.034, 10, true), P.copper, { crease: 0 }));
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([s, t]) => { const k = solid(new THREE.SphereGeometry(0.035, 12, 8), P.copper, { crease: 0, edge: false }); k.position.set(s * a, t * a, 0); frame.add(k); });
  const pane = solid(new THREE.PlaneGeometry(SIDE, SIDE), 0xd9a441, { opacity: 0.12, crease: 0, edge: false, shadow: false, side: THREE.DoubleSide }); pane.material.depthWrite = false; frame.add(pane);
  const nArr = arrow(NORM, { r: 0.02, head: 0.1 }); nArr.aim(V(0, 0, 0), V(0, 0, 1), 0.5); frame.add(nArr);
  const tagF = decal('50 vòng · 100 cm²', { h: 0.05, color: '#6b3a1c', weight: 700 }); tagF.position.set(0, -a - 0.07, 0.04); frame.add(tagF);
  const frameDots = currentDots(new THREE.CatmullRomCurve3(pts.slice(0, 4).map((p) => p.clone().multiplyScalar(1.0).add(V(0, 0, 0.045))), true, 'catmullrom', 0), 16, CUR);
  frame.add(frameDots.obj);

  // chổi than + điện kế
  const bh = new THREE.Group(); bh.position.set(CX + 0.32, B0, CZ); ctx.add(bh);
  bh.add(rbox(0.16, 0.36, 0.22, 0.03, P.bakelite));
  SR.forEach((y, i) => { const br = rbox(0.18, 0.04, 0.05, 0.012, 0x3a3a3c); br.position.set(-0.17, y + 0.003, i ? 0.03 : -0.03); bh.add(br); });
  const bp1 = post(P.wireRed, 0.8), bp2 = post(P.wireBlack, 0.8);
  bp1.position.set(CX + 0.55, B0, CZ + 0.12); bp2.position.set(CX + 0.55, B0, CZ - 0.06);
  const gal = galvo({ max: 5 }); gal.obj.position.set(1.15, B0, -0.75);
  later.push(bp1, bp2, gal.obj);
  const tb1 = tipOf(bp1), tb2 = tipOf(bp2), tGM = tipOf(gal.minus), tGP = tipOf(gal.plus);
  later.forEach((o) => ctx.add(o));
  const front = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];
  const W = [
    routeWire([tb2, V(tb2.x + 0.05, tb2.y + 0.01, tb2.z), V(0.3, Y0, tb2.z), V(0.3, Y0, -0.2), V(tGM.x, Y0, -0.2), ...front(tGM).reverse()], P.wireBlack),
    routeWire([tb1, V(tb1.x + 0.05, tb1.y + 0.01, tb1.z), V(0.45, Y0, tb1.z), V(0.45, Y0, -0.08), V(tGP.x, Y0, -0.08), ...front(tGP).reverse()], P.wireRed),
  ];
  // nối chổi than → cọc (dây ngắn: ra khỏi giá chổi rồi xuống đầu cọc)
  [[SR[0], -0.03, tb2], [SR[1], 0.03, tb1]].forEach(([y, dz, t]) => {
    const w = routeWire([V(CX + 0.4, B0 + y + 0.02, CZ + dz), V(t.x, B0 + y + 0.02, CZ + dz), V(t.x, t.y + 0.04, t.z), t], P.copper, { r: 0.01, rad: 0.04 });
    ctx.add(w, { pop: false });
  });
  W.forEach((w) => ctx.add(w, { pop: false }));
  const wDots = W.map((w) => { const d = currentDots(w.userData.curve, 10, CUR); ctx.add(d.obj, { pop: false }); return d; });

  const rE = readout('e = 0 V', V(1.95, 1.05, -0.4), V(1.35, B0 + 0.6, -0.5), { color: '#a0602a', minChars: 9, h: 0.13 }); ctx.add(rE.obj, { pop: false });
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 360, tName: 'α', tUnit: '°', tFmt: (v) => String(Math.round(v)), rows: [
    { name: 'Φ', unit: 'Wb', yMin: -0.06, yMax: 0.06, color: 0x3f7a4c },
    { name: 'e', unit: 'V', yMin: -2, yMax: 2, color: 0xa0602a },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });   // trên mặt giấy, ngoài nền xám
  chart.guide(0, Array.from({ length: 73 }, (_, i) => [i * 5, flux(CFG, i * 5)]));

  /* ---------- trạng thái ---------- */
  let al = 0, e = 0, spin = false, busy = false, a1 = 0, a2 = 90, sAref = null;
  const fig = ctx.page.querySelector('#cu-f-fig');
  const redrawFig = () => { if (fig) drawFig(fig, a1, a2); };
  function show() {
    turn.rotation.y = (al * Math.PI) / 180;
    const ph = flux(CFG, al);
    rE.set(`e = ${fix(e, 2)} V`);
    sAref?.set(Math.round(((al % 360) + 360) % 360));
    gal.set(e * 2.4);
    const live = Math.abs(e) > 0.02;
    frameDots.set(live); wDots.forEach((d) => d.set(live));
  }
  let lastPeak = 0;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (spin) {
      // quay đều 5 vòng/s, phát chậm ×20 → trên màn hình 0,25 vòng/s
      const w = 2 * Math.PI * 5, slow = 20;
      al += ((w * dt) / slow) * (180 / Math.PI);
      const peak = Math.floor((al + 90) / 180);
      if (peak !== lastPeak) {
        const maxE = DE.N * DE.B * cm2(DE.S) * w;
        sfx.pitchOf(0.5 + (peak % 2 ? 1 : -1) * maxE / 4, { vol: 0.48 });
        lastPeak = peak;
      }
      e = DE.N * DE.B * cm2(DE.S) * w * Math.sin((al * Math.PI) / 180);
      const am = ((al % 360) + 360) % 360;
      if (am < 3) chart.reset();
      chart.push(am, [flux(CFG, am), e]); chart.cursor(am);
      show();
    }
    gal.update(dt);
    const s = Math.sign(e) * (0.25 + Math.min(1, Math.abs(e)) * 0.5);
    frameDots.update(dt, s); wDots[0].update(dt, -s); wDots[1].update(dt, s);
    chart.flush();
  });
  // quay từ góc hiện tại tới a (độ) trong Δt thật, phát chậm cho kéo dài ~2,2 s; e hiện giá trị TRUNG BÌNH trong lúc quay
  async function turnTo(aEnd, dT) {
    const aS = al, eAvg = emf(fluxTurn(CFG, aS, aEnd), dT);
    a1 = Math.round(aS); a2 = Math.round(aEnd); redrawFig();
    chart.reset();
    if (!ctx.alive) return;
    let sounded = false;
    await ctx.tween(2200, (k) => {
      al = aS + (aEnd - aS) * k; e = eAvg; const am = ((al % 360) + 360) % 360;
      chart.push(am, [flux(CFG, al), eAvg]); chart.cursor(am); show();
      if (!sounded) { sfx.pitchOf(0.5 + eAvg / 4, { vol: 0.5 }); sounded = true; }
    }, (k) => k);
    al = aEnd; e = 0; show();
    chart.mark(1, Math.min(330, Math.max(30, (aS + aEnd) / 2)), eAvg, `e_tb = ${fix(eAvg, 2)} V`);
    return eAvg;
  }
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const look = () => shot(ctx, V(CX + 0.3, CY - 0.1, CZ + 0.2), { zoom: 0.55, hold: 3800 });
  async function reset0() { if (Math.abs(al) > 0.5) { const s0 = al % 360; await ctx.tween(600, (k) => { al = s0 * (1 - k); show(); }); } al = 0; e = 0; show(); }
  const sA = rangeCtl({ label: 'α', min: 0, max: 360, step: 5, value: 0, unit: '°', onInput: (v) => { if (spin || busy) return; al = v; e = 0; show(); } });
  sAref = sA;
  ctx.controls([
    { label: ic('target', 'Như đề: 0° → 90° trong 0,05 s'), primary: true, onClick: () => go(async () => {
      spin = false; await reset0(); look();
      const eAvg = await turnTo(90, DE.dt);
      status(`ΔΦ = ${wb(fluxTurn(CFG, 0, 90))} → |e_tb| = ${fix(Math.abs(eAvg), 2)} V`, 'Φ₁ = NBS = 0,05 Wb (mặt khung ⊥ đường sức), Φ₂ = 0 (mặt khung ∥ đường sức); |e| = 0,05 / 0,05 = 1 V.');
      ctx.info('Như đề (Dạng 5)', 'Φ₁ = 50 · 0,1 · 0,01 = 0,05 Wb; Φ₂ = 0; |e| = |ΔΦ|/Δt = 0,05/0,05 = <b>1 V</b>.');
    }) },
    { label: ic('rotate', 'Quay 0° → 180° trong 0,1 s'), onClick: () => go(async () => {
      spin = false; await reset0(); look();
      const eAvg = await turnTo(180, 0.1);
      status(`ΔΦ = ${wb(fluxTurn(CFG, 0, 180))} = −2NBS → |e_tb| = ${fix(Math.abs(eAvg), 2)} V`, 'Từ thông đi từ +0,05 Wb qua 0 về −0,05 Wb. ΔΦ = −0,1 Wb, không phải 0.');
    }) },
    { label: ic('play', 'Quay đều liên tục'), onClick: (b) => {
      if (busy) return;
      spin = !spin; sfx.toggle(spin, { vol: 0.55 }); if (spin) { lastPeak = Math.floor((al + 90) / 180); chart.reset(); shot(ctx, V(CX + 0.6, CY - 0.2, CZ), { zoom: 0.7, hold: 3000 }); }
      else { e = 0; show(); }
      b.innerHTML = spin ? ic('stop', 'Dừng quay') : ic('play', 'Quay đều liên tục');
      status(spin ? 'Quay đều 5 vòng/s (phát chậm ×20)' : 'Đã dừng', spin ? 'Φ biến thiên theo hình cos, e theo hình sin: kim điện kế lệch qua lại, dòng điện đổi chiều hai lần mỗi vòng (dòng điện xoay chiều — Chương 5).' : 'Khung đứng yên → e = 0.');
    } },
    sA,
  ]);
  ctx.runs.nuavong = () => go(async () => {
    spin = false; await reset0(); look();
    const eAvg = await turnTo(180, 0.1);
    ctx.info('Kiểm tra', `Φ₁ = +0,05 Wb, Φ₂ = −0,05 Wb → ΔΦ = −0,1 Wb → |e| = 0,1/0,1 = <b>${fix(Math.abs(eAvg), 0)} V</b>.`);
  });
  wireShort(ctx.page);
  redrawFig(); show();
  status('Khung 50 vòng, 100 cm² trong từ trường đều 0,1 T', 'Kéo α để đọc Φ = NBScosα; bấm "Như đề" để quay 0° → 90° trong 0,05 s, hoặc quay 180°, quay đều liên tục.');
}

export const page46 = {
  title: 'Khung dây quay',
  caption: ['Hình 4.6. Khung 50 vòng quay trong từ trường B = 0,1 T', 'Như đề: 0° → 90°; thử quay 180° và quay đều; kéo α để đọc Φ'],
  html,
  scene,
};
