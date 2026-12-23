// Chương 1 — Vật lí nhiệt · trang 1.1 (cấu tạo chất: rắn – lỏng – khí) và 1.2 (khuếch tán, chuyển động Brown).
// Phân tử chỉ là TƯỢNG TRƯNG (kích thước, tốc độ không theo tỉ lệ); dụng cụ (cốc, bếp, nhiệt kế) vẽ đúng tỉ lệ CM.
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, waterPhase, pairForce } from './vl-core.js';
import { CM, COL, mat, inkEdges, inkLine, shadowed, paperText, callout, canvas, texOf } from './vl-kit.js';
import { HOT, COLD, FORCE, meter, beaker, hotplate, paperPlot, tempColor, penThermo } from './vl-lab.js';
import { rangeCtl } from './vl-ui.js';
import { P, bench, ball, disc, arrow, shot } from './mem-kit.js';
import { ic } from './icons.js';
import { barsHTML, kvHTML, linesHTML, colsSVG } from '../../engine/fig-dom.js';
import { NM, V3, molCloud, thermoPlate, glassBox, paperGraph, paperTable, paperCard, ink, sfxK, sfx } from './nhiet-mem.js';

/* ======================================================================
 * 1.1 · CẤU TẠO CHẤT — HỘP PHÂN TỬ BA THỂ
 * ====================================================================== */
const P11 = { t0: -20, tMin: -40, tMax: 140, r0: 1.4 };   // °C; r/r₀ ban đầu của cặp phân tử

const PHASE = {
  ran: { name: 'Rắn', ex: 'nước đá', move: 'dao động quanh vị trí cân bằng cố định', dist: 'rất gần nhau', bond: 'rất mạnh', shape: 'có hình dạng và thể tích riêng' },
  long: { name: 'Lỏng', ex: 'nước', move: 'dao động quanh vị trí cân bằng, vị trí này di chuyển được — các phân tử trượt qua nhau', dist: 'gần nhau (xa hơn thể rắn một chút)', bond: 'mạnh vừa', shape: 'có thể tích riêng, hình dạng theo bình chứa' },
  khi: { name: 'Khí', ex: 'hơi nước', move: 'chuyển động hỗn loạn tự do về mọi phía', dist: 'rất xa nhau so với kích thước phân tử', bond: 'rất yếu', shape: 'không có hình dạng và thể tích riêng, chiếm toàn bộ bình' },
};

const html11 = `
<p class="lead">Mọi vật được cấu tạo từ những hạt rất nhỏ là <b>phân tử</b> (hoặc nguyên tử). Ba ý của
<b>mô hình động học phân tử</b> giải thích được vì sao cùng một chất (nước) lại có thể là nước đá, nước lỏng hay hơi nước.</p>

${keybox('Mô hình động học phân tử', `
<ol>
<li>Vật chất được cấu tạo từ các <b>phân tử</b> (hoặc nguyên tử) rất nhỏ.</li>
<li>Các phân tử <b>chuyển động hỗn loạn không ngừng</b>; nhiệt độ càng cao, phân tử chuyển động càng nhanh.</li>
<li>Giữa các phân tử có <b>lực hút và lực đẩy</b>. Khoảng cách nhỏ → lực đẩy trội; xa hơn một chút → lực hút trội;
rất xa → lực tương tác gần như bằng 0.</li>
</ol>`)}

<h3>So sánh ba thể</h3>
<table class="vl-table">
<tr><th></th><th>Rắn</th><th>Lỏng</th><th>Khí</th></tr>
<tr><td>Khoảng cách phân tử</td><td>Rất gần nhau</td><td>Gần nhau (xa hơn rắn một chút)</td><td>Rất xa nhau (≫ kích thước phân tử)</td></tr>
<tr><td>Lực liên kết</td><td>Rất mạnh</td><td>Mạnh vừa</td><td>Rất yếu</td></tr>
<tr><td>Chuyển động</td><td>Dao động quanh vị trí cân bằng cố định</td><td>Dao động quanh vị trí cân bằng, vị trí này di chuyển được</td><td>Hỗn loạn tự do về mọi phía</td></tr>
<tr><td>Hình dạng, thể tích</td><td>Có hình dạng và thể tích riêng</td><td>Có thể tích riêng, hình dạng theo bình chứa</td><td>Không có hình dạng, thể tích riêng; chiếm toàn bộ bình</td></tr>
</table>

<h3>Chất rắn kết tinh và chất rắn vô định hình</h3>
<p><b>Chất rắn kết tinh</b> (muối, kim loại, nước đá) có cấu trúc tinh thể — các hạt xếp thành mạng có trật tự — và có
<b>nhiệt độ nóng chảy xác định</b>. <b>Chất rắn vô định hình</b> (thuỷ tinh, nhựa đường, sáp) không có cấu trúc tinh thể,
<b>không</b> có nhiệt độ nóng chảy xác định: khi đun, nó mềm dần rồi chảy. Bấm nút <i>Sắp xếp</i> để so sánh hai cách sắp xếp.</p>

${predict({
  q: 'Đun nóng dần nước đá từ −20 °C. Khi nước đá vừa tan thành nước lỏng, các phân tử thay đổi thế nào?',
  options: ['Bay tự do ra khắp hộp', 'Vẫn ở gần nhau nhưng trượt qua nhau được', 'Đứng yên hoàn toàn', 'Mỗi phân tử phình to ra'],
  answer: 'b', run: 'dun',
  explain: 'Ở thể lỏng các phân tử vẫn gần nhau (lực liên kết mạnh vừa) nên chất lỏng có thể tích riêng; nhưng vị trí cân bằng của chúng di chuyển được nên chất lỏng chảy và lấy hình dạng bình chứa. Chỉ khi thành hơi (trên 100 °C ở áp suất 1 atm) phân tử mới bay tự do khắp hộp. Phân tử không hề to ra.',
})}

${tf({
  stem: 'Về cấu tạo chất theo mô hình động học phân tử:',
  items: [
    { s: 'Khoảng cách giữa các phân tử khí rất lớn so với kích thước của chúng.', a: true, why: 'Vì thế chất khí dễ nén và lực liên kết giữa các phân tử khí rất yếu.' },
    { s: 'Chất lỏng có hình dạng riêng và thể tích riêng.', a: false, why: 'Chất lỏng có thể tích riêng nhưng hình dạng theo bình chứa.' },
    { s: 'Khi các phân tử bị ép lại rất gần nhau thì lực đẩy giữa chúng trội hơn lực hút.', a: true, why: 'Kéo thanh r xuống dưới r₀ trên mô hình: lực đẩy trội, hai mũi tên hướng ra xa nhau.' },
    { s: 'Thuỷ tinh là chất rắn nên có nhiệt độ nóng chảy xác định.', a: false, why: 'Thuỷ tinh là chất rắn vô định hình: không có cấu trúc tinh thể, không có nhiệt độ nóng chảy xác định — mềm dần rồi chảy.' },
  ],
})}

${teacher(`<p>Hộp phân tử là <b>tượng trưng</b>: kích thước, số lượng và tốc độ hạt không theo tỉ lệ thật. Ngưỡng 0 °C và 100 °C là của nước ở áp suất 1 atm.
Đồ thị F(r) chỉ là <b>đồ thị định tính</b> (đúng dáng, không có số liệu lực) để minh hoạ ý thứ ba của mô hình.</p>
<p>Gợi ý: cho học sinh dừng thanh nhiệt độ ở −20 °C, 50 °C, 120 °C và mô tả bằng lời 4 dòng của bảng so sánh trước khi đọc bảng.</p>`)}
`;

function scene11(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  /* ---------- hộp kính trên tấm nung / làm lạnh (trước – trái) ---------- */
  const BX = -1.0, BZ = 0.05, IW = 1.5, ID = 1.0, IH = 1.25;
  const plate = thermoPlate({ w: IW + 0.4, d: ID + 0.36, h: 0.13 });
  plate.obj.position.set(BX, B0, BZ); ctx.add(plate.obj);
  const box = glassBox({ W: IW, H: IH, D: ID });
  const yBox = B0 + plate.topY;
  box.obj.position.set(BX, yBox, BZ); ctx.add(box.obj);
  const FLOOR = box.BY;

  /* ---------- phân tử: mạng 6 × 3 × 5 (tượng trưng) ---------- */
  const NX = 6, NY = 3, NZ = 5, A = 0.2, RAD = 0.072, N = NX * NY * NZ;
  const crystal = [], amorph = [];
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) for (let k = 0; k < NZ; k++) {
    const p = V3((i - (NX - 1) / 2) * A, FLOOR + RAD + 0.01 + j * A * 0.92, (k - (NZ - 1) / 2) * A);
    crystal.push(p);
    amorph.push(p.clone().add(V3((rnd() - 0.5) * 0.13, (rnd() - 0.5) * 0.06 * (j ? 1 : 0.3), (rnd() - 0.5) * 0.13)));
  }
  const mols = molCloud(N, RAD, NM.mol);
  mols.obj.position.copy(box.obj.position); ctx.add(mols.obj, { pop: false });
  // "liên kết" giữa các hạt ở thể rắn: nét mảnh nối hạt cạnh nhau, mờ dần khi nóng chảy
  const bondPairs = [];
  for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) if (crystal[a].distanceTo(crystal[b]) < A * 1.05) bondPairs.push([a, b]);
  const bondGeo = new THREE.BufferGeometry(); bondGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bondPairs.length * 6), 3));
  const bondMat = new THREE.LineBasicMaterial({ color: 0x2a4f78, transparent: true, opacity: 0.55, depthWrite: false });
  const bonds = new THREE.LineSegments(bondGeo, bondMat); bonds.raycast = () => {}; bonds.frustumCulled = false;
  bonds.position.copy(box.obj.position); ctx.add(bonds, { pop: false });

  const pos = crystal.map((p) => p.clone()), vel = crystal.map(() => V3(0, 0, 0));
  const pers = crystal.map(() => 0.65 + rnd() * 0.7), phs = crystal.map(() => [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28]);
  let t = P11.t0, amorphous = false, cap = FLOOR + 0.62, clock = 0, prev = waterPhase(t), bondK = 1;
  const XL = IW / 2 - RAD - 0.01, ZL = ID / 2 - RAD - 0.01;
  const rain = sfxK.rain({ k: 0.05, vol: 0.05, f: 2600 });

  function step(dt) {
    dt = Math.min(dt, 0.05);
    clock += dt;
    const ph = waterPhase(t), TK = t + 273;
    if (ph !== 'ran' && prev === 'ran') pos.forEach((_, i) => vel[i].randomDirection().multiplyScalar(0.3));
    prev = ph;
    const capT = ph === 'khi' ? FLOOR + IH : FLOOR + 0.62;
    cap += (capT - cap) * Math.min(1, dt * (ph === 'khi' ? 0.9 : 2.5));
    bondK += ((ph === 'ran' ? 1 : 0) - bondK) * Math.min(1, dt * 3);
    let hits = 0;
    if (ph === 'ran') {
      const amp = 0.022 * Math.sqrt(TK / 273), sites = amorphous ? amorph : crystal;
      for (let i = 0; i < N; i++) {
        const [a, b, c] = phs[i], w = 9 * pers[i];
        const tgt = sites[i].clone().add(V3(Math.sin(clock * w + a) * amp, Math.sin(clock * w * 1.13 + b) * amp, Math.sin(clock * w * 0.91 + c) * amp));
        pos[i].lerp(tgt, Math.min(1, dt * 5));
      }
    } else {
      const vT = (ph === 'long' ? 0.32 : 1.05) * Math.sqrt(TK / 373);
      for (let i = 0; i < N; i++) {
        const v = vel[i], p = pos[i];
        const want = vT * pers[i], L = v.length() || 1e-3;
        v.multiplyScalar(1 + ((want - L) / L) * Math.min(1, dt * 2));
        p.addScaledVector(v, dt);
        if (Math.abs(p.x) > XL) { p.x = Math.sign(p.x) * XL; v.x = -v.x; hits++; }
        if (Math.abs(p.z) > ZL) { p.z = Math.sign(p.z) * ZL; v.z = -v.z; hits++; }
        if (p.y < FLOOR + RAD) { p.y = FLOOR + RAD; v.y = Math.abs(v.y); }
        if (p.y > cap - RAD) { p.y = cap - RAD; v.y = -Math.abs(v.y); if (ph === 'khi') hits++; }
      }
      const dMin = 2 * RAD * 0.98, d = V3(0, 0, 0), rv = V3(0, 0, 0);
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        d.subVectors(pos[j], pos[i]); const L = d.length();
        if (L < dMin && L > 1e-6) {
          d.divideScalar(L);
          const push = (dMin - L) / 2;
          pos[i].addScaledVector(d, -push); pos[j].addScaledVector(d, push);
          const rel = rv.subVectors(vel[j], vel[i]).dot(d);
          if (rel < 0) { vel[i].addScaledVector(d, rel); vel[j].addScaledVector(d, -rel); }
        }
      }
    }
    if (ph === 'khi') rain.feed(hits, dt, Math.sqrt(TK / 373));
    for (let i = 0; i < N; i++) mols.set(i, pos[i].x, pos[i].y, pos[i].z);
    mols.flush();
    bonds.visible = bondK > 0.03; bondMat.opacity = 0.55 * bondK;
    if (bonds.visible) {
      const arr = bondGeo.attributes.position.array;
      bondPairs.forEach(([a, b], k) => { arr.set([pos[a].x, pos[a].y, pos[a].z, pos[b].x, pos[b].y, pos[b].z], k * 6); });
      bondGeo.attributes.position.needsUpdate = true;
    }
  }

  /* ---------- cặp phân tử + thước r (trước – phải) ---------- */
  const PAX = 0.45, PZ = 0.98, SC = 0.6, PY = B0 + 0.2;   // 1 r₀ = 0,6 đơn vị cảnh
  const ruler = paperCard(2.05, 0.34, { px: 1200 });
  ruler.obj.position.set(PAX + 1.0, B0 + 0.002, PZ + 0.02); ctx.add(ruler.obj, { pop: false });
  ruler.draw((g, W, H) => {
    const X = (r) => ((r * SC + 0.03) / 2.05) * W;
    g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(X(0), H * 0.42); g.lineTo(X(3.3), H * 0.42); g.stroke();
    for (let r = 0; r <= 3.25; r += 0.25) { const big = Math.abs(r - Math.round(r)) < 1e-6; g.lineWidth = big ? 5 : 3; g.beginPath(); g.moveTo(X(r), H * 0.42); g.lineTo(X(r), H * (big ? 0.12 : 0.24)); g.stroke(); }
    g.font = `800 54px ${'"Be Vietnam Pro", sans-serif'}`; g.textAlign = 'center'; g.textBaseline = 'top';
    [[1, 'r₀'], [2, '2r₀'], [3, '3r₀']].forEach(([r, s]) => g.fillText(s, X(r), H * 0.5));
    g.fillStyle = '#c8553d'; g.fillRect(X(1) - 3, H * 0.05, 6, H * 0.4);
  }, 'ruler');
  // hai phân tử lớn đặt trên hai giá trượt nhỏ
  const mA = new THREE.Group(), mB = new THREE.Group();
  [mA, mB].forEach((m) => {
    const ballM = ball(0.14, NM.mol); ballM.position.y = PY - B0; m.add(ballM);
    const peg = disc(0.012, PY - B0 - 0.13, P.steel, { seg: 10, crease: 0, edge: false }); m.add(peg);
    const foot = disc(0.07, 0.025, P.bakelite, { seg: 20 }); m.add(foot);
  });
  mA.position.set(PAX, B0, PZ); mB.position.set(PAX + P11.r0 * SC, B0, PZ);
  ctx.add(mA); ctx.add(mB);
  const fA = arrow(0xd2452e, { r: 0.022, head: 0.1, len: 0.3 }), fB = arrow(0xd2452e, { r: 0.022, head: 0.1, len: 0.3 });
  ctx.add(fA, { pop: false }); ctx.add(fB, { pop: false });
  // tên loại lực in trên thẻ giấy sau thước
  const kindCard = paperCard(1.5, 0.22, { px: 900 });
  kindCard.obj.position.set(PAX + 1.0, B0 + 0.002, PZ + 0.45); ctx.add(kindCard.obj, { pop: false });

  /* ---------- đồ thị F(r) in trên giấy (sau – phải) ---------- */
  const plot = paperGraph({ w: 2.45, d: 1.38, px: 820, x: [0.8, 3, 0.5, 'r / r₀'], y: [-1.5, 3, 1, 'F'], title: 'Lực tương tác (định tính)', xFmt: (v) => fix(v, 1), yFmt: (v) => (v === 0 ? '0' : '') });
  plot.obj.position.set(1.35, B0 + 0.002, -0.47); ctx.add(plot.obj, { pop: false });
  const curve = [];
  for (let x = 0.88; x <= 3; x += 0.01) curve.push([x, Math.min(pairForce(x), 3)]);

  /* ---------- bảng thể + ghi chú in trên giấy (trước bàn) ---------- */
  const tab = paperTable({ w: 2.7, d: 0.84, title: 'Hộp phân tử' });
  tab.obj.position.set(-1.0, 0.003, 2.42); ctx.add(tab.obj, { pop: false });
  const note = ink('Phân tử: tượng trưng, không theo tỉ lệ', 0.07, '#6b6250', 600);
  note.position.set(1.45, 0.004, 2.3); ctx.add(note, { pop: false });

  let rNow = P11.r0;
  function setR(r, quiet = false) {
    rNow = r;
    const F = pairForce(r);
    mB.position.x = PAX + r * SC;
    const len = Math.min(0.5, 0.25 * Math.abs(F) + (Math.abs(F) > 0.01 ? 0.12 : 0));
    // đẩy (F > 0): mỗi phân tử bị đẩy ra xa phân tử kia; hút (F < 0): kéo lại gần
    const s = F > 0 ? -1 : 1, yA = PY + 0.24;
    fA.aim(V3(PAX - s * 0.02, yA, PZ), V3(s, 0, 0), len);
    fB.aim(V3(PAX + r * SC + s * 0.02, yA, PZ), V3(-s, 0, 0), len);
    fA.visible = fB.visible = Math.abs(F) > 0.04;
    plot.draw({
      series: [{ pts: curve, color: 'rgba(42,45,51,0.85)', width: 6 }],
      marks: [{ x: 2.0, y: 2.2, text: 'F > 0: lực đẩy trội', color: '#9a3b2c' },
        { x: 2.0, y: -1.0, text: 'F < 0: lực hút trội', color: '#2f5a9a' },
        { x: 1, y: 0, text: 'r₀', dx: 12, dy: -22 }],
      point: { x: r, y: Math.min(F, 3) },
    }, true);
    const kind = Math.abs(F) < 0.04 ? (r > 2.5 ? 'Lực gần như bằng 0' : 'Lực hút cân bằng lực đẩy') : F > 0 ? 'Lực đẩy trội' : 'Lực hút trội';
    kindCard.draw((g, W, H) => {
      g.font = `800 64px "Be Vietnam Pro", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = Math.abs(F) < 0.04 ? '#2a2d33' : F > 0 ? '#9a3b2c' : '#2f5a9a';
      g.fillText(`r = ${fix(r, 2)} r₀ · ${kind}`, W / 2, H / 2 + 4);
    }, `${fix(r, 2)}`);
    rSl.set(r);
    if (quiet) return;
    ctx.status(`<div class="st-op">r = ${fix(r, 2)} r₀ → ${kind.toLowerCase()}</div>
      Hai phân tử ở gần nhau hơn r₀ thì đẩy nhau; xa hơn r₀ một chút thì hút nhau; rất xa thì lực gần như bằng 0.<br><i>Đồ thị định tính — không có số liệu lực.</i>`);
  }

  /* ---------- nhiệt độ ---------- */
  let saidPhase = '';
  function drawTab() {
    const ph = PHASE[waterPhase(t)];
    tab.draw([
      ['Nhiệt độ t', `${fix(t, 0)} °C`, t > 100 ? '#9a3b2c' : t < 0 ? '#2f5a9a' : '#2a2d33'],
      ['Thể của nước', `${ph.name} (${ph.ex})`],
      ['Khoảng cách phân tử', ph.dist.split(' (')[0]],
      ['Lực liên kết', ph.bond],
    ]);
  }
  function setT(v, say = true) {
    t = v;
    tSl.set(Math.round(v));
    plate.set(v < 20 ? v * 2.2 - 30 : 30 + (v - 20) * 2.2);
    drawTab();
    if (!say && waterPhase(v) === saidPhase) return;
    const ph = waterPhase(v);
    if (ph !== saidPhase && saidPhase) fx.pitchOf(ph === 'khi' ? 0.8 : ph === 'long' ? 0.4 : 0.1, { vol: 0.55 });
    saidPhase = ph;
    const P = PHASE[saidPhase];
    ctx.status(`<div class="st-op">${fix(v, 0)} °C → thể ${P.name.toLowerCase()} (${P.ex})</div>
      Phân tử ${P.move}.<br>Khoảng cách: ${P.dist} · lực liên kết: ${P.bond}.<br>${P.shape[0].toUpperCase() + P.shape.slice(1)}.`);
  }
  ctx.onFrame((dt) => step(dt));

  /* ---------- điều khiển ---------- */
  let busy = false;
  const tSl = rangeCtl({ label: 't', min: P11.tMin, max: P11.tMax, step: 1, value: P11.t0, unit: '°C', onInput: (v) => { if (!busy) setT(v); } });
  const rSl = rangeCtl({ label: 'r', min: 0.9, max: 3, step: 0.01, value: P11.r0, unit: 'r₀', show: (v) => fix(v, 2), onInput: (v) => setR(v) });
  async function heatUp() {
    if (busy) return; busy = true;
    shot(ctx, V3(BX, 0.75, BZ), { zoom: 0.55, hold: 0 });
    fx.toggle(true, { vol: 0.5 });
    const a = t, b = 120;
    await ctx.tween((b - a) * 70, (k) => setT(a + (b - a) * k, false), (k) => k);
    if (!ctx.alive) return;
    busy = false; setT(b);
    shot(ctx, V3(BX, 0.75, BZ), { zoom: 0.55, hold: 1200 });
    if (ctx.alive) ctx.info('Đun nóng từ rắn sang khí', `Dưới 0 °C: phân tử <b>dao động tại chỗ</b> trong mạng tinh thể.<br>
      Từ 0 °C đến 100 °C: phân tử vẫn <b>sát nhau</b> nhưng <b>trượt qua nhau</b> — chất lỏng chảy, có thể tích riêng.<br>
      Trên 100 °C: phân tử <b>bay tự do</b>, chiếm toàn bộ hộp. Nhiệt độ càng cao, phân tử chạy càng nhanh.`);
  }
  async function pushTogether() {
    if (busy) return; busy = true;
    shot(ctx, V3(PAX + 0.8, PY, PZ), { zoom: 0.5, hold: 0 });
    const from = rNow;
    const path = [[from, 2.6, 900], [2.6, 1.0, 1400], [1.0, 0.92, 700], [0.92, 1.0, 500]];
    for (const [a, b, ms] of path) {
      if (!ctx.alive) return;
      await ctx.tween(ms, (k) => setR(a + (b - a) * k, true), (k) => 0.5 - 0.5 * Math.cos(Math.PI * k));
      if (!ctx.alive) return;
      fx.pitchOf((b - 0.9) / 2.1, { vol: 0.5 });
      await ctx.sleep(350);
    }
    busy = false; setR(1.0);
    shot(ctx, V3(PAX + 0.8, PY, PZ), { zoom: 0.5, hold: 1500 });
    if (ctx.alive) ctx.info('Đưa hai phân tử lại gần', `Ở xa (r ≈ 2,6 r₀): lực <b>gần như bằng 0</b>.<br>
      Lại gần hơn: lực <b>hút</b> trội — hai phân tử kéo nhau lại.<br>
      Gần hơn r₀: lực <b>đẩy</b> trội và tăng rất nhanh — hai phân tử không chồng lên nhau được.<br>
      Tại r = r₀ lực hút cân bằng lực đẩy.`);
  }
  ctx.runs.dun = heatUp;
  ctx.runs.laigan = pushTogether;
  ctx.controls([
    { label: ic('flame', 'Đun −20 → 120 °C'), primary: true, onClick: heatUp },
    { label: ic('pullOut', 'Về −20 °C'), onClick: () => { if (!busy) { setT(P11.t0); sfx.click(); } } },
    { label: ic('pushIn', 'Đưa hai phân tử lại gần'), onClick: pushTogether },
    { label: ic('layers', 'Sắp xếp: kết tinh'), onClick: (b) => {
      if (busy) return;
      amorphous = !amorphous; b.innerHTML = ic('layers', `Sắp xếp: ${amorphous ? 'vô định hình' : 'kết tinh'}`);
      sfx.select(amorphous ? 520 : 760);
      if (waterPhase(t) !== 'ran') setT(P11.t0, false);
      shot(ctx, V3(BX, 0.6, BZ), { zoom: 0.55, hold: 2600 });
      ctx.status(`<div class="st-op">${amorphous ? 'Chất rắn vô định hình (ví dụ thuỷ tinh, sáp)' : 'Chất rắn kết tinh (ví dụ nước đá, muối, kim loại)'}</div>
        ${amorphous ? 'Các hạt xếp <b>không có trật tự</b>: không có cấu trúc tinh thể, không có nhiệt độ nóng chảy xác định — mềm dần rồi chảy.' : 'Các hạt xếp thành <b>mạng tinh thể</b> có trật tự: có nhiệt độ nóng chảy xác định.'}`);
    } },
    tSl, rSl,
  ]);
  setT(P11.t0, false);
  setR(P11.r0, true);
  setT(P11.t0);
}

export const page11 = {
  title: 'Cấu tạo chất: rắn – lỏng – khí',
  caption: ['Hình 1.1. Hộp phân tử ba thể và lực tương tác giữa hai phân tử', 'Kéo t để đổi nhiệt độ, kéo r để đổi khoảng cách hai phân tử'],
  html: html11,
  scene: scene11,
};

/* ======================================================================
 * 1.2 · CHUYỂN ĐỘNG NHIỆT — KHUẾCH TÁN VÀ CHUYỂN ĐỘNG BROWN
 * ====================================================================== */
const P12 = { tL: 20, tR: 70 };   // °C hai cốc

const html12 = `
<p class="lead">Phân tử quá nhỏ để nhìn thấy, nhưng có hai hiện tượng là <b>bằng chứng</b> cho thấy chúng chuyển động
<b>hỗn loạn, không ngừng</b>: sự khuếch tán và chuyển động Brown.</p>

<h3>Sự khuếch tán</h3>
<p>Nhỏ một giọt mực vào cốc nước đứng yên, không khuấy: sau một lúc mực tự loang ra khắp cốc. Đó là vì các phân tử nước
và phân tử mực luôn chuyển động hỗn loạn, va chạm và <b>xen vào khoảng trống giữa nhau</b>.</p>
<p>Ở <b>nhiệt độ cao</b>, phân tử chuyển động <b>nhanh hơn</b> nên xen vào nhau nhanh hơn: mực trong nước nóng loang nhanh hơn trong nước lạnh.</p>

<h3>Chuyển động Brown</h3>
<p>Quan sát hạt phấn hoa lơ lửng trong nước qua kính hiển vi: hạt chuyển động <b>không ngừng, theo đường gấp khúc hỗn loạn</b>.
Hạt phấn hoa không tự chuyển động; nó bị vô số phân tử nước (không nhìn thấy được) va đập từ mọi phía, và các cú va đập
ở mỗi lúc không cân bằng nhau nên hạt bị đẩy hết hướng này đến hướng khác.</p>

${keybox('Ghi nhớ', `<p>Phân tử chuyển động hỗn loạn không ngừng; <b>nhiệt độ càng cao, chuyển động càng nhanh</b>.
Khuếch tán và chuyển động Brown là hai bằng chứng của chuyển động này.</p>`)}

${predict({
  q: 'Nhỏ cùng lúc một giọt mực vào cốc nước 20 °C và cốc nước 70 °C (không khuấy). Cốc nào mực loang đều khắp cốc trước?',
  options: ['Cốc 20 °C', 'Cốc 70 °C', 'Hai cốc như nhau vì lượng mực như nhau', 'Mực không loang nếu không khuấy'],
  answer: 'b', run: 'nho',
  explain: 'Ở 70 °C phân tử nước chuyển động nhanh hơn, va chạm với phân tử mực mạnh và thường xuyên hơn nên mực khuếch tán nhanh hơn. Không khuấy mực vẫn loang — đó chính là sự khuếch tán.',
})}

${tf({
  stem: 'Về chuyển động của phân tử:',
  items: [
    { s: 'Mực loang trong nước nóng nhanh hơn trong nước lạnh vì phân tử nước nóng chuyển động nhanh hơn.', a: true, why: 'Nhiệt độ càng cao, phân tử chuyển động càng nhanh, khuếch tán càng nhanh.' },
    { s: 'Hạt phấn hoa chuyển động hỗn loạn trong nước vì nó là vật sống, tự bơi được.', a: false, why: 'Hạt phấn hoa bị các phân tử nước va đập không cân bằng từ mọi phía; hạt bụi, hạt mực cũng chuyển động như vậy.' },
    { s: 'Chuyển động Brown là một bằng chứng cho thấy phân tử chuyển động hỗn loạn không ngừng.', a: true, why: 'Ta không thấy phân tử, nhưng thấy được tác dụng của chúng lên hạt lớn hơn.' },
    { s: 'Ở 0 °C các phân tử nước ngừng chuyển động nên mực không khuếch tán trong nước 0 °C.', a: false, why: 'Bẫy hay gặp: ở 0 °C phân tử vẫn chuyển động, chỉ chậm hơn. Chỉ ở 0 K động năng chuyển động nhiệt mới nhỏ nhất, và 0 K không đạt được.' },
  ],
})}

${teacher(`<p>Tốc độ loang của mực và chuyển động của phân tử trong trường nhìn kính hiển vi là <b>tượng trưng</b> (định tính):
mô hình chỉ cho thấy cốc nóng loang nhanh hơn, không cho thời gian thật. Nhiệt độ hai cốc đọc trên nhiệt kế điện tử là số liệu của đề.</p>`)}
`;

function scene12(ctx) {
  // Nạp các dụng cụ chỉ dùng ở trang này, trong phạm vi của cảnh.
  const ready = prepare().catch((error) => {
    console.error(error);
    if (ctx.alive) ctx.status('<div class="st-op">Không dựng được mô hình trang 1.2</div>Hãy lật sang trang khác rồi mở lại.');
  });
  ctx.runs.nho = () => ready.then((run) => run?.());

  async function prepare() {
    const [
      { canvas2d, canvasTex, glow, rbox, solid },
      { clampStand, glassBeaker, probeThermo, ringSolid, waterColor },
    ] = await Promise.all([import('./mem-kit.js'), import('./nhiet-mem.js')]);
    if (!ctx.alive) return;

    const B0 = 0.07;
    const bn = bench(5.3, 3.1, B0);
    bn.position.set(0, 0, 0.35);
    ctx.add(bn);
    const XS = [-1.35, -0.25], TS = [P12.tL, P12.tR], BZ = 0.04;
    const INK = new THREE.Color(0x5b3c8f), INK_HEX = 0x5b3c8f;
    const ml = 400, tipX = 1.7 * CM, tipZ = 0.8 * CM, tipY = 1.24;
    const quiet = { shadow: false, edge: false };
    const FONT = '"Be Vietnam Pro", sans-serif';
    const grade = ['#2f5a86', '#a64930'];
    const sample = (t) => `${fix(t, 0)} °C`;

    function place(parent, obj, x, y, z) {
      obj.position.set(x, y, z);
      parent.add(obj);
      return obj;
    }

    function pipette() {
      const obj = new THREE.Group();
      // Tiết diện thành ống rỗng, thuôn về đầu mao dẫn.
      const glassProfile = [
        [0.006, 0], [0.016, 0.08], [0.032, 0.14], [0.032, 0.45],
        [0.024, 0.45], [0.024, 0.15], [0.011, 0.08], [0.003, 0], [0.006, 0],
      ].map(([r, y]) => new THREE.Vector2(r, y));
      const glass = solid(new THREE.LatheGeometry(glassProfile, 28), P.acrylic,
        { opacity: 0.29, side: THREE.DoubleSide, shadow: false, edge: false });
      glass.material.depthWrite = false;
      glass.renderOrder = 3;
      obj.add(glass);
      const inkStem = disc(0.004, 0.085, INK_HEX, { rTop: 0.012, ...quiet });
      const reservoir = disc(0.012, 0.23, INK_HEX, { rTop: 0.022, ...quiet });
      place(obj, inkStem, 0, 0.006, 0);
      place(obj, reservoir, 0, 0.09, 0);
      const glint = rbox(0.009, 0.22, 0.006, 0.003, 0xf5f6ec, quiet);
      place(obj, glint, 0.016, 0.16, 0.026);

      const cap = new THREE.Group();
      place(obj, cap, 0, 0.43, 0);
      place(cap, disc(0.052, 0.08, 0x85433a, { rTop: 0.058 }), 0, -0.035, 0);
      for (const y of [-0.024, -0.004, 0.016]) {
        place(cap, disc(0.056, 0.009, 0xa45146, quiet), 0, y, 0);
      }
      const bulb = ball(0.081, 0xac5146);
      bulb.scale.set(1, 1.45, 0.97);
      place(cap, bulb, 0, 0.12, 0);
      return { obj, cap };
    }

    const rigs = XS.map((x, i) => {
      const t = TS[i];
      const plate = thermoPlate({ w: 1.02, d: 1, h: 0.18, title: i ? 'TẤM GIỮ NÓNG' : 'TẤM GIỮ MÁT' });
      plate.set(t);
      const accent = i ? 0xda7751 : 0x8db9d2;
      const panel = rbox(0.64, 0.030, 0.009, 0.004, accent, quiet);
      place(plate.obj, panel, -0.15, 0.019, 0.504);
      const lamp = disc(0.014, 0.009, accent, quiet);
      lamp.rotation.x = Math.PI / 2;
      place(plate.obj, lamp, 0.21, 0.11, 0.513);
      const trivet = ringSolid(0.382, 0.445, 0.018, accent, { edge: false });
      place(plate.obj, trivet, 0, plate.topY + 0.003, 0);
      plate.obj.position.set(x, B0, BZ);
      ctx.add(plate.obj);

      const cup = glassBeaker({ R: 0.42, H: 0.95, mlStep: 100, maxMl: ml });
      const baseColor = waterColor(t);
      cup.setMl(ml);
      cup.setColor(baseColor);
      cup.obj.position.set(x, B0 + plate.topY + 0.021, BZ);
      ctx.add(cup.obj, { pop: false });

      // Đặt giá sau tấm điều nhiệt. Tay ngang chạy từ sau ra trước tới đầu kẹp.
      const back = -0.75;
      const stand = clampStand({ h: 1.57, reach: BZ + tipZ - back + 0.1 });
      const standBase = rbox(0.36, 0.035, 0.28, 0.022, P.yoke);
      place(stand.obj, standBase, 0, -0.005, 0);
      for (const z of [-0.09, 0.09]) {
        place(stand.obj, disc(0.032, 0.013, P.steel), 0.07, 0.051, z);
      }
      const screw = disc(0.034, 0.035, P.bakelite);
      screw.rotation.x = Math.PI / 2;
      place(stand.obj, screw, stand.clampAt.x - 0.015, 1.55, 0.041);
      stand.obj.rotation.y = -Math.PI / 2;
      stand.obj.position.set(x + tipX, B0 + 0.005, back);
      ctx.add(stand.obj);

      const dropper = pipette();
      dropper.obj.position.set(x + tipX, B0 + tipY, BZ + tipZ);
      ctx.add(dropper.obj, { pop: false });

      const probe = probeThermo({ L: 0.87 });
      probe.obj.position.set(x - 0.23, cup.obj.position.y + 0.26, BZ - 0.21);
      probe.obj.rotation.z = 0.09;
      probe.show(sample(t));
      ctx.add(probe.obj);

      const drop = ball(0.051, INK_HEX, { shadow: false });
      drop.position.copy(dropper.obj.position);
      drop.visible = false;
      ctx.add(drop, { pop: false });

      // Vệt tím ngắn trên mặt thoáng ngay khi giọt chạm nước.
      const ripple = ringSolid(0.91, 1, 0.01, INK_HEX,
        { opacity: 0.48, crease: 0, edge: false, shadow: false });
      ripple.material = ripple.material.clone();
      ripple.material.userData.shared = false;
      ripple.scale.set(0.033, 0.46, 0.033);
      ripple.position.set(x + tipX, cup.obj.position.y + cup.topY() + 0.006, BZ + tipZ);
      ripple.renderOrder = 3;
      ripple.visible = false;
      ctx.add(ripple, { pop: false });
      return { cup, t, baseColor, dropper, drop, ripple };
    });

    /* Kính hiển vi quang học. Trục x cục bộ hướng về đầu hở của đế. */
    function microscope() {
      const obj = new THREE.Group(), enamel = 0xe2ded0, dark = 0x404b52;
      const U = new THREE.Shape();
      U.moveTo(0.53, -0.23);
      U.lineTo(0.53, -0.43);
      U.quadraticCurveTo(0.52, -0.49, 0.44, -0.49);
      U.lineTo(-0.45, -0.49);
      U.quadraticCurveTo(-0.59, -0.49, -0.59, -0.32);
      U.lineTo(-0.59, 0.32);
      U.quadraticCurveTo(-0.59, 0.49, -0.45, 0.49);
      U.lineTo(0.44, 0.49);
      U.quadraticCurveTo(0.52, 0.49, 0.53, 0.43);
      U.lineTo(0.53, 0.23);
      U.lineTo(-0.20, 0.23);
      U.quadraticCurveTo(-0.31, 0.23, -0.31, 0.11);
      U.lineTo(-0.31, -0.11);
      U.quadraticCurveTo(-0.31, -0.23, -0.20, -0.23);
      U.closePath();
      const sole = new THREE.ExtrudeGeometry(U, { depth: 0.09, bevelSize: 0.027, bevelThickness: 0.022, bevelSegments: 3 });
      sole.rotateX(-Math.PI / 2);
      place(obj, solid(sole, dark), 0, 0.024, 0);
      for (const z of [-0.36, 0.36]) {
        place(obj, rbox(0.84, 0.033, 0.18, 0.016, enamel), 0.026, 0.12, z);
      }

      const arm = new THREE.Shape();
      arm.moveTo(-0.56, 0.12);
      arm.bezierCurveTo(-0.68, 0.48, -0.68, 1.09, -0.45, 1.43);
      arm.bezierCurveTo(-0.31, 1.65, -0.13, 1.69, 0.13, 1.64);
      arm.lineTo(0.17, 1.44);
      arm.bezierCurveTo(-0.07, 1.49, -0.19, 1.43, -0.28, 1.26);
      arm.bezierCurveTo(-0.46, 0.98, -0.44, 0.48, -0.31, 0.12);
      arm.closePath();
      const casting = new THREE.ExtrudeGeometry(arm, { depth: 0.22, bevelSize: 0.039, bevelThickness: 0.035, bevelSegments: 4 });
      casting.translate(0, 0, -0.11);
      obj.add(solid(casting, enamel));
      place(obj, rbox(0.37, 0.10, 0.34, 0.034, dark), -0.43, 0.12, 0);

      // Đèn chiếu, tụ quang và mâm kính có lỗ cho ánh sáng đi qua tiêu bản.
      place(obj, disc(0.19, 0.115, dark), 0.13, 0, 0);
      place(obj, disc(0.13, 0.065, enamel), 0.13, 0.115, 0);
      place(obj, disc(0.089, 0.025, 0xebce82), 0.13, 0.18, 0);
      const light = glow('#ffe09c', 0.32);
      place(obj, light, 0.13, 0.26, 0);
      light.set(0.31);
      place(obj, rbox(0.18, 0.37, 0.31, 0.026, dark), -0.30, 0.35, 0);
      place(obj, disc(0.12, 0.092, P.steel), 0.13, 0.51, 0);
      place(obj, ringSolid(0.068, 0.111, 0.08, dark), 0.13, 0.56, 0);
      const stageShape = new THREE.Shape();
      stageShape.moveTo(-0.32, -0.29);
      stageShape.lineTo(0.48, -0.29);
      stageShape.quadraticCurveTo(0.54, -0.29, 0.54, -0.23);
      stageShape.lineTo(0.54, 0.23);
      stageShape.quadraticCurveTo(0.54, 0.29, 0.48, 0.29);
      stageShape.lineTo(-0.32, 0.29);
      stageShape.closePath();
      const aperture = new THREE.Path();
      aperture.absarc(0.13, 0, 0.075, 0, Math.PI * 2, true);
      stageShape.holes.push(aperture);
      const stageGeo = new THREE.ExtrudeGeometry(stageShape, { depth: 0.067, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 3 });
      stageGeo.rotateX(-Math.PI / 2);
      place(obj, solid(stageGeo, dark), 0, 0.66, 0);
      const slide = new THREE.Group();
      place(obj, slide, 0.13, 0.743, 0);
      const slideGlass = rbox(0.43, 0.019, 0.21, 0.008, 0xb9dedf, { opacity: 0.65, shadow: false });
      slideGlass.material.depthWrite = false;
      place(slide, slideGlass, 0, 0, 0);
      for (const [x, hex] of [[0, 0x85b5d2], [0.16, 0xd39178]]) {
        place(slide, disc(0.040, 0.014, hex, quiet), x, 0.018, 0);
      }
      for (const z of [-0.175, 0.175]) {
        place(obj, disc(0.036, 0.018, P.steel), -0.10, 0.75, z);
        const clip = rbox(0.28, 0.024, 0.032, 0.012, P.steel);
        clip.rotation.y = z > 0 ? 0.37 : -0.37;
        place(obj, clip, 0.028, 0.765, z * 0.72);
      }

      // Hai núm lấy nét đồng trục, có rãnh để cầm.
      const knobs = [];
      for (const sign of [-1, 1]) {
        const axle = new THREE.Group();
        axle.rotation.x = sign * Math.PI / 2;
        place(obj, axle, -0.48, 0.88, sign * 0.12);
        place(axle, disc(0.14, 0.087, dark), 0, 0, 0);
        place(axle, disc(0.083, 0.052, P.yoke), 0, 0.081, 0);
        place(axle, disc(0.051, 0.008, P.alu, quiet), 0, 0.132, 0);
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8;
          const notch = rbox(0.015, 0.052, 0.017, 0.007, 0x6d777b, quiet);
          notch.rotation.y = -a;
          place(axle, notch, 0.134 * Math.cos(a), 0.018, 0.134 * Math.sin(a));
        }
        knobs.push(axle);
      }

      // Mâm xoay và ba vật kính. Vật kính đang dùng thẳng hàng với lỗ mâm.
      const head = new THREE.Group();
      place(obj, head, 0.13, 0, 0);
      place(head, disc(0.205, 0.105, enamel, { rTop: 0.155 }), 0, 1.35, 0);
      place(head, disc(0.207, 0.070, dark), 0, 1.28, 0);
      const lenses = [[0, 0, 0.25, 0x458b97], [-0.13, 0.12, 0.17, 0xd09b46], [-0.13, -0.12, 0.13, 0xc26752]];
      for (const [x, z, length, band] of lenses) {
        const tube = new THREE.Group();
        tube.rotation.z = x ? -0.28 : 0;
        tube.rotation.x = z * 1.8;
        place(head, tube, x, 1.31, z);
        place(tube, disc(0.045, length, P.steel, { rTop: 0.055 }), 0, -length, 0);
        place(tube, disc(0.047, 0.029, band), 0, -length + 0.04, 0);
        place(tube, disc(0.030, 0.012, 0x527781, quiet), 0, -length - 0.008, 0);
      }

      // Ống quan sát nghiêng: cổ kim loại, vòng cao su và thấu kính lõm.
      const eyepiece = new THREE.Group();
      eyepiece.rotation.z = -0.34;
      place(head, eyepiece, 0, 1.45, 0);
      place(eyepiece, disc(0.113, 0.32, enamel, { rTop: 0.095 }), 0, 0, 0);
      place(eyepiece, disc(0.103, 0.14, dark), 0, 0.29, 0);
      place(eyepiece, ringSolid(0.063, 0.111, 0.037, P.bakelite), 0, 0.41, 0);
      place(eyepiece, disc(0.063, 0.012, 0x385f70, quiet), 0, 0.424, 0);
      return { obj, slide, knobs };
    }

    const scope = microscope();
    scope.obj.rotation.y = -0.79;
    scope.obj.position.set(1.48, B0, -0.25);
    ctx.add(scope.obj);

    const meters = paperCard(2.7, 0.85, { px: 1200, fig: { title: 'Thể tích nước đã loang mực', paint: (b) => {
      b.innerHTML = `<div class="fig-note" style="margin:0 0 6px">${fix(ml, 0)} mL mỗi cốc</div>` + barsHTML(clouds.map((c, i) => ({
        label: sample(c.t), sub: c.on ? `${fix(c.age, 0)} s` : 'Chưa nhỏ mực', value: c.mix, color: '#684990', text: `${fix(c.mix * 100, 0)} %`,
      })), { max: 1 });
    } } });
    meters.obj.position.set(-1, 0.003, 2.42);
    ctx.add(meters.obj, { pop: false });

    const field = paperCard(1.88, 1.19, { px: 900, fig: { title: 'Trường nhìn qua kính hiển vi', mirror: true } });
    field.obj.position.set(1.45, B0 + 0.002, 1.20);
    ctx.add(field.obj, { pop: false });

    /* Hạt mực mờ. Tích phân trong hệ toạ độ cốc gốc để giữ tốc độ loang
       và phép đếm ô cũ, sau đó ánh xạ sang lòng cốc thuỷ tinh mới. */
    const NI = 520;
    const [sprite, sg] = canvas2d(32, 32);
    const gradient = sg.createRadialGradient(16, 16, 1, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255,255,255,0.92)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.45)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    sg.fillStyle = gradient;
    sg.fillRect(0, 0, 32, 32);
    const inkTex = canvasTex(sprite);
    const NC = 4;
    const oldR = 3.3 * CM - 0.012, oldFloor = 0.3 * CM + 0.012, oldSurface = 7.3 * CM - 0.008;
    const clouds = rigs.map(({ cup, t, baseColor }) => {
      const p = new Float32Array(NI * 3), v = new Float32Array(NI * 3);
      const cells = new Uint16Array(NC ** 3);
      const display = new THREE.BufferAttribute(new Float32Array(NI * 3), 3).setUsage(THREE.DynamicDrawUsage);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', display);
      const pts = new THREE.Points(geo, new THREE.PointsMaterial({
        color: INK, size: 0.082, map: inkTex, transparent: true, depthWrite: false, opacity: 0.68,
      }));
      pts.frustumCulled = false;
      pts.visible = false;
      pts.renderOrder = 2.5;
      cup.obj.add(pts);
      const radiusScale = (cup.rIn - 0.012) / oldR;
      const heightScale = (cup.topY() - 0.008 - cup.yIn - 0.012) / (oldSurface - oldFloor);
      return { cup, t, baseColor, pts, display, p, v, cells, radiusScale, heightScale, on: false, age: 0, mix: 0 };
    });

    // Hệ số minh hoạ ở 70 °C lớn khoảng 16 lần ở 20 °C.
    const kD = (t) => 0.12 * Math.exp((t - 20) / 18);
    function updateInkPositions(c) {
      for (let i = 0; i < NI; i++) {
        const k = i * 3;
        c.display.setXYZ(i, tipX + (c.p[k] - tipX) * c.radiusScale,
          c.cup.yIn + 0.012 + (c.p[k + 1] - oldFloor) * c.heightScale,
          tipZ + (c.p[k + 2] - tipZ) * c.radiusScale);
      }
      c.display.needsUpdate = true;
    }

    function startInk(c) {
      for (let i = 0; i < NI; i++) {
        const k = i * 3;
        c.p[k] = tipX + (Math.random() - 0.5) * 0.02;
        c.p[k + 1] = oldSurface - 0.002 - Math.random() * 0.02;
        c.p[k + 2] = tipZ + (Math.random() - 0.5) * 0.02;
        c.v[k] = (Math.random() - 0.5) * 0.03;
        c.v[k + 1] = -0.03 - Math.random() * 0.12;
        c.v[k + 2] = (Math.random() - 0.5) * 0.03;
      }
      updateInkPositions(c);
      c.on = c.pts.visible = true;
    }

    function stepInk(c, dt) {
      if (!c.on) return;
      c.age += dt;
      const { p, v, cells } = c;
      const R = oldR, y0 = oldFloor, y1 = oldSurface;
      const s = Math.sqrt(2 * 0.0018 * kD(c.t) * dt);
      const drag = Math.exp(-dt * 1.6);
      cells.fill(0);
      for (let i = 0; i < NI; i++) {
        const k = i * 3;
        for (let j = k; j < k + 3; j++) {
          v[j] *= drag;
          p[j] += v[j] * dt + (Math.random() * 2 - 1) * s * 1.7;
        }
        const d = Math.hypot(p[k], p[k + 2]);
        if (d > R) {
          p[k] *= R / d;
          p[k + 2] *= R / d;
        }
        p[k + 1] = Math.min(Math.max(p[k + 1], y0), y1);
        const ix = Math.min(NC - 1, Math.floor(((p[k] / R) + 1) / 2 * NC));
        const iz = Math.min(NC - 1, Math.floor(((p[k + 2] / R) + 1) / 2 * NC));
        const iy = Math.min(NC - 1, Math.floor((p[k + 1] - y0) / (y1 - y0) * NC));
        cells[(ix * NC + iy) * NC + iz]++;
      }
      updateInkPositions(c);
      // Ô nằm trong hình trụ và có từ hai hạt trở lên được tính là đã loang.
      let filled = 0, total = 0;
      for (let ix = 0; ix < NC; ix++) {
        for (let iz = 0; iz < NC; iz++) {
          const cx = (ix + 0.5) / NC * 2 - 1, cz = (iz + 0.5) / NC * 2 - 1;
          if (cx * cx + cz * cz > 1) continue;
          for (let iy = 0; iy < NC; iy++) {
            total++;
            if (cells[(ix * NC + iy) * NC + iz] >= 2) filled++;
          }
        }
      }
      c.mix = filled / total;
      c.cup.setColor(color.copy(c.baseColor).lerp(INK, c.mix * 0.7));
    }

    const color = new THREE.Color();
    function drawMeters() {
      const rows = clouds.map((c) => ({
        name: sample(c.t), fraction: fix(c.mix * 100, 0),
        time: c.on ? `${fix(c.age, 0)} s` : 'Chưa nhỏ mực',
      }));
      meters.draw((g, W, H) => {
        g.textBaseline = 'middle';
        g.fillStyle = '#33343a';
        g.font = `800 45px ${FONT}`;
        g.fillText('Thể tích nước đã loang mực', 46, 57);
        g.textAlign = 'right';
        g.font = `600 34px ${FONT}`;
        g.fillStyle = '#645a50';
        g.fillText(`${fix(ml, 0)} mL mỗi cốc`, W - 46, 57);
        g.fillStyle = '#cfc8b9';
        g.fillRect(46, 108, W - 92, 3);
        g.fillRect(W / 2 - 1, 133, 2, H - 165);
        rows.forEach((row, i) => {
          const x = i * W / 2 + 46, width = W / 2 - 92;
          g.textAlign = 'left';
          g.font = `800 50px ${FONT}`;
          g.fillStyle = grade[i];
          g.fillText(row.name, x, 169);
          g.textAlign = 'right';
          g.fillStyle = '#4f3674';
          g.fillText(`${row.fraction} %`, x + width, 169);
          g.fillStyle = '#d9d1df';
          g.beginPath();
          g.roundRect(x, 211, width, 30, 15);
          g.fill();
          if (clouds[i].mix > 0) {
            g.fillStyle = '#684990';
            g.beginPath();
            g.roundRect(x, 211, width * clouds[i].mix, 30, 15);
            g.fill();
          }
          g.textAlign = 'left';
          g.fillStyle = '#655b66';
          g.font = `600 36px ${FONT}`;
          g.fillText(row.time, x, 295);
        });
      }, rows.map(({ fraction, time }) => `${fraction}/${time}`).join('|'));
    }

    /* Trường nhìn phóng đại: phân tử nước, hạt phấn và vệt đường đi. */
    const mols = [], grain = { x: 0, y: 0, vx: 0, vy: 0, r: 0.13 }, trail = [];
    for (let i = 0; i < 110; i++) {
      let x, y;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
      } while (x * x + y * y > 0.92 || Math.hypot(x, y) < 0.2);
      mols.push({ x, y, a: Math.random() * 6.283, s: 0.6 + Math.random() * 0.8 });
    }
    let micT = P12.tL, fAcc = 0, changingSample = false;
    function stepField(dt) {
      const v0 = 0.55 * Math.sqrt((micT + 273) / 293) * Math.exp((micT - 20) / 90);
      const MR = 0.06; // Tỉ lệ khối lượng phóng đại để thấy được tác dụng của va chạm.
      for (const m of mols) {
        const sp = v0 * m.s;
        m.x += Math.cos(m.a) * sp * dt;
        m.y += Math.sin(m.a) * sp * dt;
        if (m.x * m.x + m.y * m.y > 0.94) {
          const n = Math.atan2(m.y, m.x);
          m.a = 2 * (n + Math.PI / 2) - m.a;
          m.x *= 0.985;
          m.y *= 0.985;
        }
        const dx = m.x - grain.x, dy = m.y - grain.y, d = Math.hypot(dx, dy);
        if (d > 1e-8 && d < grain.r + 0.012) {
          const nx = dx / d, ny = dy / d;
          const vmx = Math.cos(m.a) * sp, vmy = Math.sin(m.a) * sp;
          const rel = (vmx - grain.vx) * nx + (vmy - grain.vy) * ny;
          if (rel < 0) {
            grain.vx += 2 * MR * rel * nx;
            grain.vy += 2 * MR * rel * ny;
            m.a = Math.atan2(vmy - 2 * rel * ny, vmx - 2 * rel * nx);
          }
          m.x = grain.x + nx * (grain.r + 0.013);
          m.y = grain.y + ny * (grain.r + 0.013);
        }
        // Các va chạm giữa phân tử chỉ làm đổi hướng của chấm.
        if (Math.random() < dt * 0.6) m.a += (Math.random() - 0.5) * 2;
      }
      grain.vx *= Math.exp(-dt * 0.8);
      grain.vy *= Math.exp(-dt * 0.8);
      grain.x += grain.vx * dt;
      grain.y += grain.vy * dt;
      const gd = Math.hypot(grain.x, grain.y);
      if (gd > 0.62) {
        grain.x *= 0.62 / gd;
        grain.y *= 0.62 / gd;
        grain.vx *= -0.5;
        grain.vy *= -0.5;
      }
      trail.push([grain.x, grain.y]);
      if (trail.length > 600) trail.shift();
    }

    function drawField() {
      field.draw((g, W, H) => {
        const hot = micT === P12.tR, cx = H * 0.50, cy = H * 0.51, R = H * 0.442;
        const X = (x) => cx + x * R, Y = (y) => cy - y * R;
        const dot = (x, y, r, fill) => {
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fillStyle = fill;
          g.fill();
        };
        dot(cx, cy, R + 12, '#c7beac');
        dot(cx, cy, R + 7, '#434d54');
        const bg = g.createRadialGradient(cx - R * 0.23, cy - R * 0.22, R * 0.08, cx, cy, R);
        bg.addColorStop(0, hot ? '#faeddf' : '#eef7f8');
        bg.addColorStop(0.88, hot ? '#ecd0b9' : '#cddfe7');
        bg.addColorStop(1, hot ? '#bd947d' : '#8fa9b8');
        dot(cx, cy, R, bg);

        g.save();
        g.clip();
        g.strokeStyle = '#ad5039';
        g.lineJoin = g.lineCap = 'round';
        g.lineWidth = 4;
        g.beginPath();
        trail.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))));
        g.stroke();
        for (const m of mols) dot(X(m.x), Y(m.y), R * 0.022, '#2f6fb0');
        const gx = X(grain.x), gy = Y(grain.y), r = grain.r * R;
        const gold = g.createRadialGradient(gx - r * 0.31, gy - r * 0.32, 2, gx, gy, r);
        gold.addColorStop(0, '#f3da95');
        gold.addColorStop(1, '#b38b3c');
        dot(gx, gy, r, gold);
        g.strokeStyle = '#79582a';
        g.lineWidth = 2.6;
        g.stroke();
        for (let i = 0; i < 14; i++) {
          const a = i / 14 * Math.PI * 2;
          dot(gx + Math.cos(a) * r * 0.61, gy + Math.sin(a) * r * 0.61, 2, '#8a682a');
        }
        g.restore();

        const x = H + 15;
        g.textBaseline = 'middle';
        g.fillStyle = '#363a41';
        g.font = `800 38px ${FONT}`;
        g.fillText('Chuyển động Brown', x, 89, W - x - 25);
        g.font = `800 48px ${FONT}`;
        g.fillStyle = grade[hot ? 1 : 0];
        g.fillText(sample(micT), x, 170);
        g.fillStyle = '#cfc8b9';
        g.fillRect(x, 221, W - x - 32, 3);
        g.font = `600 28px ${FONT}`;
        const legend = (text, y) => {
          g.fillStyle = '#49474a';
          g.fillText(text, x + 34, y, W - x - 50);
        };
        dot(x + 10, 273, 8, '#2f6fb0');
        legend('Phân tử nước', 273);
        dot(x + 10, 327, 11, '#c59a42');
        legend('Hạt phấn hoa', 327);
        g.fillStyle = '#ad5039';
        g.fillRect(x, 378, 21, 5);
        legend('Vệt đường đi', 382);
        g.font = `500 27px ${FONT}`;
        g.fillStyle = '#665e53';
        g.fillText('Phóng đại minh hoạ', x, H - 73, W - x - 22);
      });
    }

    let meterAcc = 0, busy = false;
    ctx.onFrame((dt) => {
      dt = Math.min(dt, 0.05);
      clouds.forEach((c) => stepInk(c, dt));
      stepField(dt);
      fAcc += dt;
      if (fAcc >= 1 / 30) {
        fAcc %= 1 / 30;
        drawField();
      }
      meterAcc += dt;
      if (meterAcc >= 0.18) {
        meterAcc = 0;
        drawMeters();
      }
    });

    const comparison = V3((XS[0] + XS[1]) / 2, B0 + 0.92, BZ + 0.13);
    function clearInk() {
      clouds.forEach((c) => {
        c.on = c.pts.visible = false;
        c.age = c.mix = 0;
        c.cup.setColor(c.baseColor);
      });
      drawMeters();
    }

    async function drop() {
      if (busy || changingSample || !ctx.alive) return;
      busy = true;
      clearInk();
      shot(ctx, comparison, { zoom: 0.58, hold: 0 });
      ctx.status('<div class="st-op">Nhỏ cùng lúc một giọt mực vào mỗi cốc</div>Quan sát nơi giọt mực chạm mặt nước. Hai cốc đều đứng yên.');
      await ctx.tween(330, (k) => rigs.forEach(({ dropper }) => {
        dropper.cap.scale.set(1 + 0.09 * k, 1 - 0.24 * k, 1 + 0.09 * k);
      }));
      if (!ctx.alive) return;
      for (const r of rigs) {
        r.drop.position.y = r.dropper.obj.position.y - 0.03;
        r.drop.scale.set(0.74, 1.14, 0.74);
        r.drop.visible = true;
      }
      await ctx.tween(430, (k) => rigs.forEach(({ drop, cup, dropper }) => {
        const from = dropper.obj.position.y - 0.03, to = cup.obj.position.y + cup.topY() + 0.027;
        drop.position.y = from + (to - from) * k * k;
        drop.scale.set(0.74 + 0.23 * k, 1.14 - 0.22 * k, 0.74 + 0.23 * k);
        dropper.cap.scale.set(1 + 0.09 * (1 - k), 1 - 0.24 * (1 - k), 1 + 0.09 * (1 - k));
      }), (k) => k);
      if (!ctx.alive) return;
      rigs.forEach(({ drop, ripple }) => {
        drop.visible = false;
        ripple.scale.set(0.033, 0.46, 0.033);
        ripple.material.uniforms.uOpacity.value = 0.48;
        ripple.visible = true;
      });
      fx.drip({ vol: 0.8 });
      clouds.forEach(startInk);
      drawMeters();
      ctx.status(`<div class="st-op">Mực bắt đầu khuếch tán ở cả hai cốc</div>Không khuấy. Cốc ${sample(P12.tR)}: phân tử chuyển động nhanh hơn nên mực xen vào nước nhanh hơn.`);
      await ctx.tween(560, (k) => rigs.forEach(({ ripple }) => {
        const scale = 0.033 + 0.114 * k;
        ripple.scale.set(scale, 0.46, scale);
        ripple.material.uniforms.uOpacity.value = 0.48 * (1 - k);
      }), (k) => k);
      if (!ctx.alive) return;
      rigs.forEach(({ ripple }) => { ripple.visible = false; });
      await ctx.sleep(2440);
      if (!ctx.alive) return;
      ctx.status('<div class="st-op">So sánh mức loang sau cùng một thời gian</div>Xem vùng nhuốm tím trong hai cốc và hai thanh phần trăm trên giấy.');
      await ctx.sleep(9000);
      if (!ctx.alive) return;
      busy = false;
      drawMeters();
      shot(ctx, comparison, { zoom: 0.58, hold: 1500 });
      const [mc, mh] = clouds.map((c) => fix(c.mix * 100, 0));
      ctx.info('Kết quả', `Sau cùng ${fix(clouds[0].age, 0)} s: mực trong cốc <b>${sample(P12.tR)}</b> đã loang tới <b>${mh} %</b> thể tích, cốc <b>${sample(P12.tL)}</b> mới <b>${mc} %</b> (vẫn còn đọng thành vệt gần chỗ nhỏ).<br>
        Nhiệt độ cao hơn → phân tử chuyển động nhanh hơn → khuếch tán nhanh hơn. <i>(Tốc độ loang trong mô hình là tượng trưng.)</i>`);
    }

    function sayReady() {
      ctx.status(`<div class="st-op">Hai cốc nước: ${sample(P12.tL)} và ${sample(P12.tR)}</div>Bấm “Nhỏ mực vào hai cốc” để thả cùng lúc một giọt vào mỗi cốc. Vòng tròn bên phải là trường nhìn kính hiển vi.`);
    }

    async function changeSample(button) {
      if (busy || changingSample || !ctx.alive) return;
      changingSample = true;
      const target = micT === P12.tL ? P12.tR : P12.tL;
      const from = scope.slide.position.x, to = target === P12.tR ? -0.03 : 0.13;
      const knobAngles = scope.knobs.map((knob) => knob.rotation.y);
      const view = V3(1.48, B0 + 0.80, 0.32);
      shot(ctx, view, { zoom: 0.60, hold: 0 });
      sfxK.slide(0.55, 0.025, 730);
      await ctx.tween(660, (k) => {
        scope.slide.position.x = from + (to - from) * k;
        scope.knobs.forEach((knob, i) => { knob.rotation.y = knobAngles[i] + (to - from) * 4 * k; });
      });
      if (!ctx.alive) return;
      micT = target;
      grain.x = grain.y = grain.vx = grain.vy = 0;
      trail.length = 0;
      drawField();
      button.innerHTML = ic('zoom', `Kính hiển vi: nước ${sample(micT)}`);
      fx.pitchOf((micT - P12.tL) / (P12.tR - P12.tL), { vol: 0.48 });
      ctx.status(`<div class="st-op">Hạt phấn hoa trong nước ${sample(micT)}</div>Hạt bị các phân tử nước (chấm xanh, phóng to) va đập không cân bằng từ mọi phía nên đi theo đường gấp khúc. ${micT === P12.tR ? 'Trong nước nóng, va đập mạnh và dày hơn, hạt chuyển động mạnh hơn.' : ''}`);
      shot(ctx, V3(1.42, B0 + 0.16, 1.07), { zoom: 0.56, hold: 1500 });
      changingSample = false;
    }

    ctx.controls([
      { label: ic('drop', 'Nhỏ mực vào hai cốc'), primary: true, onClick: drop },
      { label: ic('erase', 'Thay nước'), onClick: () => {
        if (busy || changingSample || !ctx.alive) return;
        sfx.click();
        clearInk();
        shot(ctx, comparison, { zoom: 0.58, hold: 1500 });
        sayReady();
      } },
      { label: ic('zoom', `Kính hiển vi: nước ${sample(micT)}`), onClick: changeSample },
    ]);
    drawMeters();
    drawField();
    sayReady();
    return drop;
  }
}

export const page12 = {
  title: 'Chuyển động nhiệt: khuếch tán, chuyển động Brown',
  caption: ['Hình 1.2. Khuếch tán mực ở 20 °C và 70 °C; chuyển động Brown', 'Nhỏ mực vào hai cốc; đổi mẫu nước trong kính hiển vi'],
  html: html12,
  scene: scene12,
};
