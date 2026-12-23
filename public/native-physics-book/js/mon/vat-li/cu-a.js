// Chương 4 — Cảm ứng điện từ · trang 4.1: từ thông Φ = N·B·S·cosα.
// Mô hình: nam châm điện hai má cực (N trái, S phải) tạo từ trường đều nằm ngang theo +x; lưới đường sức (mật độ ∝ B).
// Khung dây vuông dựng trên mâm xoay có thước góc; α = góc giữa pháp tuyến n và B. Đường sức xuyên qua khung được tô đậm và đếm.
// Số liệu "Như đề" (Dạng 2): một vòng, S = 50 cm², B = 0,2 T, α = 60° → Φ = 5·10⁻⁴ Wb.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, flux, cm2 } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, softMat, flatText, decal, readout, tagPill, arrow, canvas2d, canvasTex, shot } from './mem-kit.js';

const DE = { N: 1, B: 0.2, S: 50, a: 60 };
const B0 = 0.07, LINE = 0x2f5a9a, NORM = 0x3f7a4c;
const CX = -0.35, CY = 0.92, CZ = 0.15;          // tâm khung
const UPC = 0.1;                                    // 1 cm thật = 0,1 đơn vị cảnh
export const wb = (x) => (Math.abs(x) < 1e-12 ? '0 Wb' : `${sciA(x, 2)} Wb`);

/* ---------- Hình 2D: nhìn từ trên xuống ---------- */
function drawFig(cv, a) {
  const W = 560, H = 300, g = fig2d(cv, W, H);
  for (let k = 0; k < 5; k++) arrow2d(g, 30, 50 + k * 50, W - 30, 50 + k * 50, 'rgba(47,90,154,0.55)', 1.6);
  g.fillStyle = '#2f5a9a'; g.font = 'italic 700 20px "Be Vietnam Pro"'; g.fillText('B', W - 44, 36);
  const cx = 280, cy = 150, r = 95, ar = (a * Math.PI) / 180;
  // mặt khung (nhìn cạnh) vuông góc với pháp tuyến
  const tx = Math.sin(ar), ty = Math.cos(ar);       // hướng mặt khung trên hình (y xuống dưới)
  g.strokeStyle = '#a0603a'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - tx * r, cy - ty * r); g.lineTo(cx + tx * r, cy + ty * r); g.stroke();
  // pháp tuyến n
  const nx = Math.cos(ar), ny = -Math.sin(ar);
  arrow2d(g, cx, cy, cx + nx * 120, cy + ny * 120, '#3f7a4c', 3);
  g.fillStyle = '#3f7a4c'; g.font = 'italic 800 20px "Be Vietnam Pro"'; g.fillText('n', cx + nx * 132 - 4, cy + ny * 132 + 6);
  // góc α giữa n và B
  g.strokeStyle = INK2D; g.lineWidth = 1.4;
  if (a > 1) { g.beginPath(); g.arc(cx, cy, 52, -ar, 0); g.stroke(); g.fillStyle = INK2D; g.font = 'italic 700 18px "Be Vietnam Pro"'; g.fillText('α', cx + 62 * Math.cos(ar / 2), cy - 62 * Math.sin(ar / 2) + 6); }
  // góc β giữa mặt khung và B (nét đứt nâu)
  if (a > 1 && a < 89) { g.strokeStyle = '#a0603a'; g.lineWidth = 1.4; g.setLineDash([4, 4]); g.beginPath(); g.arc(cx, cy, 34, 0, ((90 - a) * Math.PI) / 180); g.stroke(); g.setLineDash([]); g.fillStyle = '#a0603a'; g.font = 'italic 700 16px "Be Vietnam Pro"'; const h = ((90 - a) * Math.PI) / 360; g.fillText('β', cx + 44 * Math.cos(h) + 2, cy + 44 * Math.sin(h) + 6); }
  g.fillStyle = INK2D; g.font = '600 14px "Be Vietnam Pro"'; g.textAlign = 'left';
  g.fillText(`Nhìn từ trên xuống · α = ${a}° (n với B) · góc giữa mặt khung và B: β = ${Math.abs(90 - a)}°`, 14, H - 12);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Đặt một khung dây trong từ trường. "Có bao nhiêu đường sức xuyên qua khung?" — đại lượng đo điều đó là <b>từ thông</b>.
Từ thông là chìa khoá của cả chương: chỉ khi nó <b>thay đổi</b> mới có dòng điện cảm ứng.</p>

<h3>1. Từ thông là gì?</h3>
<p>Từ thông Φ qua một diện tích S đặt trong từ trường đều đo <b>"số đường sức từ xuyên qua"</b> diện tích đó. Muốn nhiều đường sức xuyên qua thì:</p>
<ul>
  <li>từ trường <b>mạnh</b> hơn (B lớn → đường sức dày hơn);</li>
  <li>khung <b>rộng</b> hơn (S lớn);</li>
  <li>khung <b>đón thẳng</b> đường sức: mặt khung vuông góc với đường sức. Nghiêng dần thì ít đường xuyên qua hơn; mặt khung song song với đường sức thì không đường nào xuyên qua.</li>
</ul>
${keybox('Công thức từ thông', `
<div class="fx"><b>Φ = N·B·S·cosα</b></div>
<ul>
  <li>Φ (Wb), 1 Wb = 1 T·m²; N: số vòng dây (một vòng thì N = 1); B (T); S (m²).</li>
  <li><b>α là góc giữa pháp tuyến n của mặt khung và B</b>. Mặt khung ⊥ đường sức: α = 0°, Φ lớn nhất = NBS. Mặt khung ∥ đường sức: α = 90°, Φ = 0.</li>
  <li>α > 90° thì cosα < 0 → Φ âm: đường sức xuyên qua khung theo chiều ngược với pháp tuyến đã chọn.</li>
</ul>`)}
<p><b>Bẫy hay gặp.</b> Đề cho góc β giữa <b>mặt khung</b> và đường sức thì α = 90° − β. Diện tích cho bằng cm² phải đổi: 1 cm² = 10⁻⁴ m².</p>

<h3>2. Ví dụ (Dạng 2)</h3>
<p>Khung dây một vòng diện tích <b>50 cm²</b> đặt trong từ trường đều <b>0,2 T</b>, pháp tuyến hợp với B góc <b>60°</b>:</p>
<div class="fx"><span>Φ = 0,2 · 50·10⁻⁴ · cos60° = <b>5·10⁻⁴ Wb</b>.</span></div>
<figure class="vl-fig">
  <canvas id="cu-a-fig" style="width:100%;aspect-ratio:560/300;display:block"></canvas>
  <figcaption><b>Hình 4.1a.</b> Nhìn từ trên xuống: khung dây (nâu) nhìn cạnh, pháp tuyến n (xanh lá), góc α — luôn khớp với mô hình.</figcaption>
</figure>

${predict({
  q: 'Khung đang ở vị trí "Như đề" (α = 60°). Quay khung để mặt khung song song với đường sức. Từ thông qua khung khi đó bằng',
  options: ['0', '5·10⁻⁴ Wb', '1·10⁻³ Wb', '−5·10⁻⁴ Wb'],
  answer: 'a', run: 'songsong',
  explain: 'Mặt khung song song với đường sức → pháp tuyến vuông góc với B → α = 90°, cosα = 0 → Φ = 0: không đường sức nào xuyên qua khung.',
})}

${tf({
  stem: 'Một khung dây phẳng 10 vòng, diện tích mỗi vòng 100 cm², đặt trong từ trường đều B = 0,1 T.',
  items: [
    { s: 'Khi mặt khung vuông góc với đường sức, từ thông qua khung là 0,01 Wb.', a: true, why: 'α = 0° → Φ = NBS = 10 · 0,1 · 100·10⁻⁴ = 0,01 Wb.' },
    { s: 'Khi mặt khung hợp với đường sức góc 30°, ta lấy α = 30°.', a: false, why: 'Góc 30° là giữa MẶT khung và B; α (pháp tuyến với B) = 90° − 30° = 60° → Φ = 5·10⁻³ Wb.' },
    { s: 'Tăng gấp đôi số vòng dây thì từ thông qua khung tăng gấp đôi.', a: true, why: 'Φ = N·B·S·cosα tỉ lệ với N.' },
    { s: 'Khung càng nằm trong từ trường mạnh thì luôn có từ thông càng lớn, kể cả khi mặt khung song song với đường sức.', a: false, why: 'Mặt khung ∥ đường sức → cosα = 0 → Φ = 0 dù B lớn đến đâu.' },
  ],
})}

${shortAns([
  { q: 'Khung một vòng diện tích 40 cm² trong từ trường đều 0,5 T, mặt khung hợp với đường sức góc 30°. Từ thông qua khung bằng bao nhiêu mWb?', a: 1, tol: 0.01, unit: 'mWb',
    why: 'α = 90° − 30° = 60° → Φ = 0,5 · 40·10⁻⁴ · 0,5 = 1·10⁻³ Wb = 1 mWb.' },
])}

${teacher(`<p>Lưới đường sức trên mô hình có mật độ tỉ lệ với B (số đường trên mỗi đơn vị diện tích), nên "đếm đường sức xuyên qua" là hình ảnh định tính của Φ;
con số Φ trên nhãn tính đúng bằng NBScosα. Khung dài 1 cm thật = 0,1 đơn vị cảnh (50 cm² → cạnh 7,1 cm).</p>
<p>Cho học sinh tự quay khung qua 90° để thấy Φ đổi dấu — chuẩn bị cho bẫy "quay 180° thì ΔΦ = −2NBS" ở trang 4.6.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // nam châm điện: tấm lõi thép nằm dưới, hai má cực đứng, cuộn dây quấn quanh chân má cực
  const XN = -2.1, XS = 1.4, PW = 0.36, PH = 1.5, PD = 1.4;
  const yoke = rbox(XS - XN + PW + 0.1, 0.12, 0.7, 0.04, P.yoke); yoke.position.set((XN + XS) / 2, B0, CZ - 0.45); ctx.add(yoke);
  [[XN, P.npole, 'N'], [XS, P.spole, 'S']].forEach(([x, col, t]) => {
    const pole = rbox(PW, PH, PD, 0.05, col); pole.position.set(x, B0, CZ); ctx.add(pole);
    const wind = rbox(PW + 0.16, 0.42, PD * 0.62 + 0.16, 0.07, P.copper); wind.position.set(x, B0 + 0.04, CZ - 0.25); ctx.add(wind);
    for (let k = 1; k < 6; k++) { const l = rbox(PW + 0.17, 0.008, PD * 0.62 + 0.17, 0.004, 0x8a4a22, { crease: 0, edge: false, shadow: false }); l.position.set(x, B0 + 0.04 + k * 0.07, CZ - 0.25); ctx.add(l, { pop: false }); }
    const tt = flatText(t, { h: 0.26 }); tt.position.set(x, B0 + PH + 0.003, CZ + 0.35); ctx.add(tt, { pop: false });
  });
  const xa = XN + PW / 2 + 0.01, xb = XS - PW / 2 - 0.01;

  // lưới đường sức: tối đa 7 × 7 đường, hiện số đường theo B
  const ys = (k, n) => CY + (k - (n - 1) / 2) * (1.05 / Math.max(n - 1, 1));
  const zs = (k, n) => CZ + 0.03 + (k - (n - 1) / 2) * (1.15 / Math.max(n - 1, 1));
  const lineGeo = new THREE.CylinderGeometry(0.009, 0.009, xb - xa, 8).rotateZ(Math.PI / 2);
  const headGeo = new THREE.ConeGeometry(0.03, 0.09, 12).rotateZ(-Math.PI / 2);
  const matOn = softMat(LINE), matOff = softMat(LINE, { opacity: 0.22 });
  const lines = [];
  for (let i = 0; i < 49; i++) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(lineGeo, matOff); m.raycast = () => {};
    const h = new THREE.Mesh(headGeo, matOff); h.position.x = (xb - xa) * 0.18; h.raycast = () => {};
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.028, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a })); bead.visible = false; bead.raycast = () => {};
    g.add(m, h); g.position.x = (xa + xb) / 2;
    ctx.add(g, { pop: false }); ctx.add(bead, { pop: false });
    lines.push({ g, m, h, bead });
  }
  // mâm xoay có thước góc + trụ đỡ khung
  const base = disc(0.62, 0.06, P.bakelite, { seg: 56 }); base.position.set(CX, B0, CZ); ctx.add(base);
  const [sc, sg] = canvas2d(512, 512);
  sg.fillStyle = '#eeeae0'; sg.beginPath(); sg.arc(256, 256, 250, 0, 7); sg.fill();
  sg.strokeStyle = '#2a2d33'; sg.fillStyle = '#2a2d33'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.font = '700 30px "Be Vietnam Pro"';
  for (let d = 0; d < 360; d += 10) {
    const r = (d * Math.PI) / 180, L = d % 30 ? 14 : 28;
    sg.lineWidth = d % 30 ? 2 : 4; sg.beginPath(); sg.moveTo(256 + 240 * Math.cos(r), 256 - 240 * Math.sin(r)); sg.lineTo(256 + (240 - L) * Math.cos(r), 256 - (240 - L) * Math.sin(r)); sg.stroke();
    if (d % 30 === 0 && d <= 180) sg.fillText(`${d}°`, 256 + 190 * Math.cos(r), 256 - 190 * Math.sin(r));
  }
  const scale = new THREE.Mesh(new THREE.CircleGeometry(0.6, 64), new THREE.MeshBasicMaterial({ map: canvasTex(sc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  scale.rotation.x = -Math.PI / 2; scale.position.set(CX, B0 + 0.062, CZ); scale.raycast = () => {}; ctx.add(scale, { pop: false });
  const turn = new THREE.Group(); turn.position.set(CX, 0, CZ); ctx.add(turn, { pop: false });
  const hub = disc(0.16, 0.05, P.steel, { seg: 32 }); hub.position.y = B0 + 0.06; turn.add(hub);
  const ptr = rbox(0.5, 0.012, 0.03, 0.006, P.npole, { crease: 0 }); ptr.position.set(0.3, B0 + 0.09, 0); turn.add(ptr);   // kim chỉ góc theo pháp tuyến
  const col = disc(0.025, CY - 0.3 - B0, P.steel, { seg: 14, crease: 0 }); col.position.y = B0 + 0.1; turn.add(col);
  const frame = new THREE.Group(); frame.position.y = CY; turn.add(frame);
  const nArrow = arrow(NORM, { r: 0.02, head: 0.1 }); nArrow.aim(V(0, 0, 0), V(1, 0, 0), 0.62); frame.add(nArrow);
  let loopObj = null;
  function buildLoop(Scm2, N) {
    if (loopObj) frame.remove(loopObj);
    // N vòng dây RIÊNG BIỆT quấn liền nhau như lò xo vuông (đếm được từng vòng), bước 0,045 theo pháp tuyến
    const a = Math.sqrt(Scm2) * UPC, r = 0.014, pitch = 0.045;
    const g = new THREE.Group();
    const C = [[-1, -1], [-1, 1], [1, 1], [1, -1]];
    const pts = [];
    for (let t = 0; t < N; t++) for (let c = 0; c < 4; c++) {
      const x = (t + c / 4 - (N - 1) / 2 - 0.5) * pitch;
      pts.push(V(x, C[c][0] * a / 2, C[c][1] * a / 2));
    }
    pts.push(V((N - (N - 1) / 2 - 0.5) * pitch, -a / 2, -a / 2));
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    g.add(solid(new THREE.TubeGeometry(path, pts.length * 8, r, 8, false), P.copper, { crease: 0 }));
    pts.forEach((p) => { const k = solid(new THREE.SphereGeometry(r * 1.02, 10, 6), P.copper, { crease: 0, edge: false }); k.position.copy(p); g.add(k); });
    // tấm mica mờ để thấy "mặt khung"
    const pane = solid(new THREE.PlaneGeometry(a, a).rotateY(Math.PI / 2), 0xd9a441, { opacity: 0.14, crease: 0, edge: false, shadow: false, side: THREE.DoubleSide });
    pane.material.depthWrite = false; g.add(pane);
    loopObj = g; frame.add(g);
    return a;
  }
  const tN = tagPill('n', V(CX + 0.9, 1.75, CZ + 0.8), V(CX + 0.5, CY, CZ), {}); ctx.add(tN.obj, { pop: false });
  const rPhi = readout('Φ = 0 Wb', V(1.75, 0.55, 1.55), V(CX, CY - 0.45, CZ + 0.4), { minChars: 13, h: 0.17 }); ctx.add(rPhi.obj, { pop: false });
  /* ---------- trạng thái ---------- */
  const st = { N: DE.N, B: DE.B, S: DE.S, a: DE.a };
  let side = buildLoop(st.S, st.N), busy = false;
  const fig = ctx.page.querySelector('#cu-a-fig');
  let lastFig = -1;
  function update() {
    const n = Math.round(3.5 * Math.sqrt(st.B / 0.1));
    const ar = (st.a * Math.PI) / 180, ca = Math.cos(ar);
    turn.rotation.y = ar;
    let i = 0, through = 0;
    for (let ky = 0; ky < 7; ky++) for (let kz = 0; kz < 7; kz++) {
      const L = lines[i++];
      const on = ky < n && kz < n;
      L.g.visible = on; L.bead.visible = false;
      if (!on) continue;
      const y = ys(ky, n), z = zs(kz, n);
      L.g.position.set((xa + xb) / 2, y, z);
      // giao điểm với mặt khung (quay quanh trục đứng qua tâm)
      let hit = false;
      if (Math.abs(ca) > 1e-3) {
        const u = y - CY, v = (z - CZ) / ca;
        hit = Math.abs(u) < side / 2 && Math.abs(v) < side / 2;
        if (hit) L.bead.position.set(CX + (z - CZ) * Math.tan(ar), y, z);
      }
      L.m.material = L.h.material = hit ? matOn : matOff;
      L.bead.visible = hit; if (hit) through++;
    }
    const phi = flux({ N: st.N, B: st.B, S: cm2(st.S) }, st.a);
    rPhi.set(`Φ = ${wb(phi)}`);
    if (fig && st.a !== lastFig) { lastFig = st.a; drawFig(fig, st.a); }
    ctx.status(`<div class="st-op">Φ = N·B·S·cosα = ${wb(phi)}</div>
      N = ${st.N}, B = ${fix(st.B, 2)} T, S = ${st.S} cm² = ${sciA(cm2(st.S), 1)} m², α = ${st.a}° (cosα = ${fix(ca, 3)}).
      ${st.a === 90 ? '<b>Mặt khung song song với đường sức → Φ = 0.</b>' : st.a > 90 ? 'α > 90°: đường sức xuyên qua theo chiều ngược pháp tuyến → Φ âm.' : ''}`);
  }
  // mặt phẳng khung: x − CX = (z − CZ)·tanα (pháp tuyến n = (cosα, 0, −sinα) sau khi quay quanh y)
  const soundFlux = () => sfx.pitchOf(0.5 + flux({ N: st.N, B: st.B, S: cm2(st.S) }, st.a) / 0.08, { vol: 0.5 });
  async function turnTo(a, ms = 1400) {
    const from = st.a;
    let atZero = false;
    await ctx.tween(ms, (k) => {
      st.a = Math.round(from + (a - from) * k); sA.set(st.a); update();
      if (!atZero && from !== 90 && (from < 90 ? st.a >= 90 : st.a <= 90)) {
        atZero = true;
        sfx.tick({ vol: 0.48 });
      }
    }, (k) => k * k * (3 - 2 * k));
    if (!ctx.alive) return;
    st.a = a; sA.set(a); update();
    if (a !== 90 || !atZero) soundFlux();
  }
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }

  const sA = rangeCtl({ label: 'α', min: 0, max: 180, step: 5, value: st.a, unit: '°', onInput: (v) => { st.a = v; update(); } });
  const sB = rangeCtl({ label: 'B', min: 0.1, max: 0.4, step: 0.05, value: st.B, unit: 'T', show: (v) => fix(v, 2), onInput: (v) => { st.B = v; update(); } });
  const sS = rangeCtl({ label: 'S', min: 25, max: 100, step: 25, value: st.S, unit: 'cm²', onInput: (v) => { st.S = v; side = buildLoop(st.S, st.N); update(); } });
  const sN = rangeCtl({ label: 'N', min: 1, max: 10, step: 1, value: st.N, unit: 'vòng', onInput: (v) => { st.N = v; side = buildLoop(st.S, st.N); update(); } });
  [sA, sB, sS, sN].forEach((control) => control.addEventListener('change', () => { if (!busy) soundFlux(); }));
  const focusFrame = () => shot(ctx, V(CX, CY, CZ), { zoom: 0.5, hold: 3600 });
  ctx.controls([
    { label: ic('target', 'Như đề'), primary: true, onClick: () => go(async () => {
      Object.assign(st, { N: DE.N, B: DE.B, S: DE.S }); sB.set(st.B); sS.set(st.S); sN.set(st.N); side = buildLoop(st.S, st.N);
      focusFrame(); await turnTo(DE.a);
      ctx.info('Như đề (Dạng 2)', `Một vòng, S = 50 cm², B = 0,2 T, α = 60°: Φ = 0,2 · 50·10⁻⁴ · cos60° = <b>5·10⁻⁴ Wb</b>. Đếm trên mô hình: chỉ một phần đường sức xuyên qua khung nghiêng.`);
    }) },
    { label: ic('rotate', 'Mặt khung ⊥ B'), onClick: () => go(async () => { focusFrame(); await turnTo(0); ctx.info('α = 0°', 'Mặt khung vuông góc với đường sức: khung "đón" nhiều đường sức nhất → Φ lớn nhất = NBS.'); }) },
    { label: ic('rotate', 'Mặt khung ∥ B'), onClick: () => go(async () => { focusFrame(); await turnTo(90); ctx.info('α = 90°', 'Mặt khung song song với đường sức: không đường sức nào xuyên qua → Φ = 0.'); }) },
    { label: ic('rotate', 'Quay tới 180°'), onClick: () => go(async () => { focusFrame(); await turnTo(0, 600); await turnTo(180, 2600); ctx.info('Quay nửa vòng', 'Từ α = 0° tới 180°: Φ đi từ +NBS qua 0 rồi về −NBS. Độ biến thiên ΔΦ = −2NBS, <b>không phải 0</b>.'); }) },
    sA, sB, sS, sN,
  ]);
  ctx.runs.songsong = () => go(async () => { Object.assign(st, { N: DE.N, B: DE.B, S: DE.S }); side = buildLoop(st.S, st.N); await turnTo(DE.a, 500); focusFrame(); await turnTo(90, 1800); ctx.info('Kiểm tra', 'Mặt khung ∥ đường sức: các đường sức chỉ lướt qua cạnh khung, không xuyên qua → <b>Φ = 0</b>.'); });
  wireShort(ctx.page);
  update();
}

export const page41 = {
  title: 'Từ thông',
  caption: ['Hình 4.1. Từ thông qua khung dây trên mâm xoay', 'Kéo α, B, S, N; bấm Như đề để có Φ = 5·10⁻⁴ Wb'],
  html,
  scene,
};
