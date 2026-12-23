// Chương 7 · trang 7.11: định luật phóng xạ — chu kì bán rã T, N = N₀·2^(−t/T), hằng số phóng xạ λ = ln2/T; còn lại / đã phân rã (Dạng 9, 10).
// Mô hình: khay 1000 hạt nhân (40 × 25) đặt trên bếp điện; mỗi hạt nhân có "thời điểm phân rã" ngẫu nhiên (phân bố mũ với chu kì T) —
// khi tới lúc thì loé sáng nhỏ, đổi từ cam (hạt nhân mẹ) sang xám xanh (hạt nhân con). Không biết trước hạt nào phân rã, nhưng cứ mỗi T còn một nửa.
// Đồ thị N – t in giấy phía trước (đường kì vọng nét đứt, mốc T, 2T, 3T). Bếp đun nóng KHÔNG làm đổi tốc độ phân rã (bẫy hay gặp).
// Chế độ đồng xu: 1000 đồng xu, mỗi lượt tung (= 1 chu kì) loại các đồng ngửa (xác suất 1/2) — giống rút thăm ngẫu nhiên.
import * as THREE from 'three';
import { sfx as fx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, remainFrac, decayedFrac, halfLifeFrom } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, glow, decal, flatText, shot, stripChart, lcdPlate } from './mem-kit.js';
import { HN, ballSet, displayBox, hnSfx } from './hn-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const NX = 40, NZ = 25, N0 = NX * NZ, SP = 0.056;
const TC = new THREE.Vector3(-0.7, B0, -0.15), TY = 0.2;        // tâm khay, độ cao mặt khay
const TDISP = 3.2;                                               // giây hiển thị cho một chu kì bán rã (tốc độ ×1)

const html = `
<p class="lead">Không ai biết một hạt nhân cụ thể khi nào phân rã. Nhưng với rất nhiều hạt nhân thì quy luật hiện ra rất rõ: cứ sau một khoảng thời gian như nhau, số hạt nhân còn lại giảm một nửa.</p>

<h3>1. Chu kì bán rã</h3>
<p><b>Chu kì bán rã T</b>: thời gian để <b>một nửa</b> số hạt nhân của một lượng chất phóng xạ bị phân rã. Mỗi chất có T riêng: I-131 khoảng 8 ngày; Co-60 khoảng 5,27 năm; C-14 khoảng 5730 năm; U-238 khoảng 4,5 tỉ năm.</p>
<p><b>Hằng số phóng xạ λ</b> đặc trưng cho tốc độ phân rã: <b>λ = ln2/T</b>.</p>

${keybox('Định luật phóng xạ', `
<div class="fx"><b>N = N₀·2<sup>−t/T</sup> = N₀·e<sup>−λt</sup></b></div>
<div class="fx"><b>m = m₀·2<sup>−t/T</sup></b><b>λ = ln2/T</b></div>
<p>Số hạt đã phân rã: <b>ΔN = N₀(1 − 2<sup>−t/T</sup>)</b>. t và T phải <b>cùng đơn vị</b>.</p>
<p>Sau 1, 2, 3, … n chu kì: còn lại 1/2, 1/4, 1/8, … 1/2ⁿ.</p>`)}

<h3>2. Ví dụ</h3>
<div class="sol"><div class="sol-h">Dạng 9: I-131 (T = 8 ngày). Sau 24 ngày đã phân rã bao nhiêu phần trăm?</div>
<div>t/T = 24/8 = 3</div>
<div>Còn lại 2⁻³ = 1/8 = 12,5 %</div>
<div>Đã phân rã: 100 % − 12,5 % = <b>87,5 %</b></div>
</div>
<div class="sol"><div class="sol-h">Dạng 10: sau 6 giờ, độ phóng xạ còn 25 %. Tìm T.</div>
<div>25 % = 1/4 = 2⁻² → t = 2T</div>
<div>T = 6/2 = <b>3 giờ</b></div>
</div>
<p><b>Bẫy hay gặp:</b> nhầm "còn lại" với "đã phân rã"; nghĩ sau 2 chu kì là hết sạch (thật ra còn 1/4); nghĩ đun nóng làm phân rã nhanh hơn (<b>sai</b>, phóng xạ không phụ thuộc nhiệt độ).</p>

${predict({
  q: 'Một mẫu chất phóng xạ có chu kì bán rã T. Sau thời gian 2T, số hạt nhân đã phân rã chiếm',
  options: ['25 %', '50 %', '75 %', '100 %'],
  answer: 'c', run: 'haiT',
  explain: 'Sau 2T còn lại 1/4 = 25 % → đã phân rã 75 %.',
})}

${tf({
  stem: 'Một mẫu I-131 (chu kì bán rã 8 ngày) ban đầu có khối lượng 80 mg.',
  items: [
    { s: 'Sau 8 ngày, khối lượng I-131 còn lại là 40 mg.', a: true, why: 'Sau 1 chu kì còn một nửa.' },
    { s: 'Sau 16 ngày, toàn bộ I-131 đã phân rã hết.', a: false, why: 'Sau 2 chu kì còn 1/4 = 20 mg.' },
    { s: 'Sau 24 ngày, khối lượng I-131 đã phân rã là 70 mg.', a: true, why: 'Còn 80/8 = 10 mg → đã phân rã 70 mg.' },
    { s: 'Nếu bảo quản mẫu ở nhiệt độ thấp thì chu kì bán rã tăng lên.', a: false, why: 'Phóng xạ không chịu tác động của nhiệt độ; T không đổi.' },
  ],
})}

${shortAns([
  { q: 'Co-60 có chu kì bán rã 5,27 năm. Sau 15,81 năm, lượng Co-60 còn lại bằng bao nhiêu phần trăm lượng ban đầu?', a: 12.5, tol: 0.01, unit: '%', why: 't/T = 15,81/5,27 = 3 → còn 1/8 = 12,5 %.' },
  { q: 'Sau 12 ngày, số hạt nhân của một chất phóng xạ còn lại 1/16 so với ban đầu. Chu kì bán rã của chất đó là bao nhiêu ngày?', a: 3, tol: 0.01, unit: 'ngày', why: '1/16 = 2⁻⁴ → t = 4T → T = 3 ngày.' },
])}

${teacher(`<p>Mỗi hạt nhân trên khay được gán ngẫu nhiên một "thời điểm phân rã" theo phân bố mũ với chu kì T; với 1000 hạt, đường thật bám sát đường kì vọng N₀·2<sup>−t/T</sup> nhưng vẫn lệch ngẫu nhiên một chút — đúng tinh thần "ngẫu nhiên từng hạt, quy luật cho số đông".
Chế độ đồng xu: mỗi lượt tung là một chu kì, đồng nào ngửa thì loại.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- bếp điện + khay ---------- */
  const W = NX * SP + 0.16, D = NZ * SP + 0.16;
  const stove = new THREE.Group(); stove.position.copy(TC); ctx.add(stove);
  stove.add(rbox(W + 0.24, 0.1, D + 0.24, 0.04, 0xe6e0d2));
  const plateHot = rbox(W + 0.04, 0.02, D + 0.04, 0.02, 0x3a3a3e, { crease: 0 }); plateHot.position.y = 0.1; stove.add(plateHot);
  const coils = [];
  for (let i = 0; i < 4; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25 + i * 0.18, 0.012, 6, 64), new THREE.MeshBasicMaterial({ color: 0x5a4a44 })); ring.rotation.x = Math.PI / 2; ring.scale.set(1.5, 0.95, 1); ring.position.y = 0.121; ring.raycast = () => {}; stove.add(ring); coils.push(ring); }
  const knobS = disc(0.05, 0.04, P.bakelite, { seg: 18 }); knobS.rotation.x = Math.PI / 2; knobS.position.set(W / 2 - 0.05, 0.05, D / 2 + 0.12); stove.add(knobS);
  const stT = decal('BẾP ĐIỆN', { h: 0.04, color: '#3a3f46' }); stT.position.set(-W / 2 + 0.3, 0.05, D / 2 + 0.122); stove.add(stT);
  const heatG = glow('#ff7a3a', 2.4); heatG.position.set(0, 0.16, 0); stove.add(heatG);
  // màn nhiệt độ của bếp (mặt trước): bếp dùng để KIỂM CHỨNG rằng nhiệt độ không làm đổi tốc độ phân rã
  const tLcd = lcdPlate(0.42, 0.075); tLcd.position.set(W / 2 - 0.36, 0.05, D / 2 + 0.122); stove.add(tLcd); tLcd.show('25 °C');
  const tray = rbox(W, 0.05, D, 0.02, 0xa8b0b8); tray.position.y = 0.12; stove.add(tray);
  const rim = rbox(W, 0.035, 0.02, 0.008, 0x8d949b); rim.position.set(0, 0.17, D / 2 - 0.01); stove.add(rim);
  const trayT = flatText('MẪU PHÓNG XẠ · 1000 hạt nhân', { h: 0.055, color: '#e9e4da', weight: 800 }); trayT.position.set(TC.x, B0 + 0.003, TC.z + D / 2 + 0.32); ctx.add(trayT, { pop: false });
  const y0 = 0.17 + 0.022;
  const coinGeo = new THREE.CylinderGeometry(1, 1, 0.28, 20);
  const mom = ballSet(N0, 0xd9862e), kid = ballSet(N0, 0x7d8fa3, { shadow: false });
  const cMom = ballSet(N0, 0xd9a441, { geo: coinGeo }), cKid = ballSet(N0, 0x8a8f96, { geo: coinGeo, shadow: false });
  [mom, kid, cMom, cKid].forEach((b) => stove.add(b.obj));
  const pos = []; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) pos.push(Vc((i - (NX - 1) / 2) * SP, y0, (j - (NZ - 1) / 2) * SP));
  const flashes = Array.from({ length: 40 }, () => { const g = glow('#ffe7a0', 0.12); g.userData.t = 0; stove.add(g); return g; });
  let fi = 0;

  /* ---------- màn hình + đồ thị ---------- */
  const box = displayBox({ title: 'ĐỒNG HỒ · BỘ ĐẾM', w: 1.2, rows: 3 }); box.obj.position.set(1.85, B0, -0.55); ctx.add(box.obj);
  const [l1, l2, l3] = box.lcds;
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 32, tName: 't', tUnit: 'ngày', title: 'Số hạt nhân còn lại N theo thời gian', rows: [{ name: 'N · mẫu nguội 25 °C', unit: '', yMin: 0, yMax: N0, color: 0xd9862e, fmt: (v) => String(Math.round(v)) }, { name: 'N · mẫu đun nóng 300 °C', unit: '', yMin: 0, yMax: N0, color: 0xc8553d, fmt: (v) => String(Math.round(v)) }] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });
  // đồng hồ cát nhỏ (trang trí có ý nghĩa: thời gian trôi) cạnh màn hình
  const hg = new THREE.Group(); hg.position.set(1.85, B0, 0.45); ctx.add(hg);
  hg.add(disc(0.2, 0.04, P.wood, { seg: 24 }));
  const hgTop = disc(0.2, 0.04, P.wood, { seg: 24 }); hgTop.position.y = 0.6; hg.add(hgTop);
  [0, 2.1, 4.2].forEach((a) => { const r = disc(0.012, 0.56, P.wood, { seg: 8, crease: 0 }); r.position.set(Math.cos(a) * 0.17, 0.04, Math.sin(a) * 0.17); hg.add(r); });
  const glassG = new THREE.LatheGeometry([0.0001, 0.12, 0.13, 0.08, 0.025, 0.08, 0.13, 0.12, 0.0001].map((r, i) => new THREE.Vector2(r, 0.05 + i * 0.065)), 28);
  const glassM = new THREE.Mesh(glassG, new THREE.MeshBasicMaterial({ color: 0xdfe9ec, transparent: true, opacity: 0.35, depthWrite: false })); glassM.raycast = () => {}; hg.add(glassM);
  const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.12, 24), new THREE.MeshBasicMaterial({ color: 0xd9b46a })); sandTop.rotation.x = Math.PI; sandTop.position.y = 0.42; hg.add(sandTop);
  const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.1, 24), new THREE.MeshBasicMaterial({ color: 0xd9b46a })); sandBot.position.y = 0.11; hg.add(sandBot);

  /* ---------- mô phỏng ---------- */
  const st = { T: 8, unit: 'ngày', t: 0, run: false, speed: 1, heat: false, coin: false, stopAt: null, tau: [], alive: N0, lastPush: -1, round: 0 };
  function sample() {
    st.tau = Array.from({ length: N0 }, () => (-st.T / Math.LN2) * Math.log(Math.random() + 1e-12));
  }
  function render() {
    let n = 0;
    for (let i = 0; i < N0; i++) {
      const p = pos[i], live = st.tau[i] > st.t;
      if (live) n++;
      if (st.coin) { cMom.put(i, p.x, p.y - 0.01, p.z, live ? 0.024 : 0); cKid.put(i, p.x, p.y - 0.015, p.z, live ? 0 : 0.018); mom.put(i, 0, 0, 0, 0); kid.put(i, 0, 0, 0, 0); }
      else { mom.put(i, p.x, p.y, p.z, live ? 0.023 : 0); kid.put(i, p.x, p.y - 0.004, p.z, live ? 0 : 0.017); cMom.put(i, 0, 0, 0, 0); cKid.put(i, 0, 0, 0, 0); }
    }
    [mom, kid, cMom, cKid].forEach((b) => b.flush());
    st.alive = n;
    return n;
  }
  function lcd() {
    const n = st.alive;
    l1.show(`t = ${fix(st.t, 1)} ${st.unit}`); l2.show(`N còn = ${n}`); l3.show(`đã rã ${fix((100 * (N0 - n)) / N0, 1)} %`);
    sandTop.scale.setScalar(Math.max(0.05, n / N0)); sandBot.scale.setScalar(Math.max(0.05, 1 - n / N0));
  }
  function guide(keep = false) {
    const pts = []; for (let k = 0; k <= 60; k++) { const t = (chart.__tMax * k) / 60; pts.push([t, N0 * remainFrac(t, st.T)]); }
    chart.guide(0, pts); chart.guide(1, pts);
    if (!keep) { chart.reset(); [0, 1].forEach((r) => [1, 2, 3].forEach((m) => chart.mark(r, m * st.T, N0 / 2 ** m + 60, `${m === 1 ? '' : m}T`))); }
    chart.flush(true);
  }
  const rowOf = (n) => (st.heat ? [null, n] : [n, null]);
  function resetSim(T = st.T, unit = st.unit, keep = false) {
    st.T = T; st.unit = unit; st.t = 0; st.run = false; st.stopAt = null; st.round = 0; st.lastPush = -1;
    chart.__tMax = 4 * T; chart.setTMax(4 * T);
    sample(); render(); guide(keep); lcd(); btnRun().innerHTML = ic('play', 'Chạy');
    chart.push(0, rowOf(N0)); chart.flush(true);
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    flashes.forEach((f) => { if (f.userData.t > 0) { f.userData.t -= dt * 3; f.set(Math.max(0, f.userData.t)); } });
    const hk = st.heat ? 1 : 0; coils.forEach((c, i) => c.material.color.setRGB(0.35 + 0.6 * hk * (0.85 + 0.15 * Math.sin(performance.now() / 300 + i)), 0.29 + 0.15 * hk, 0.27)); heatG.set(hk * 0.35);
    if (!st.run || st.coin) return;
    const t0 = st.t;
    st.t += (dt * st.speed * st.T) / TDISP;
    if (st.stopAt != null && st.t >= st.stopAt) { st.t = st.stopAt; st.run = false; btnRun().innerHTML = ic('play', 'Chạy'); }
    let k = 0;
    for (let i = 0; i < N0; i++) if (st.tau[i] > t0 && st.tau[i] <= st.t) { if (k++ < 6) { const f = flashes[fi++ % flashes.length]; f.position.copy(pos[i]).add(Vc(0, 0.03, 0)); f.userData.t = 1; f.set(1); } }
    if (k) fx.geiger({ vol: Math.min(1, 0.35 + 0.1 * k) });
    render(); lcd();
    if (st.t - st.lastPush > st.T / 40) { st.lastPush = st.t; chart.push(st.t, rowOf(st.alive)); chart.cursor(st.t); chart.flush(); }
    if (st.t >= 4 * st.T) { st.run = false; btnRun().innerHTML = ic('play', 'Chạy'); }
  });

  /* ---------- điều khiển ---------- */
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  async function runTo(tStop) {
    if (st.t >= tStop) resetSim();
    st.stopAt = tStop; st.run = true; btnRun().innerHTML = ic('stop', 'Tạm dừng');
    shot(ctx, TC.clone().add(Vc(0, TY, 0)), { zoom: 0.6, hold: 3000 });
    while (ctx.alive && st.run) await ctx.sleep(100);
  }
  async function toss() {
    if (!st.coin) return;
    st.round++;
    hnSfx.whoosh(true);
    const tNew = st.round * st.T;
    // nảy lên rồi rơi
    await ctx.tween(500, (q) => { const h = Math.sin(q * Math.PI) * 0.18; cMom.obj.position.y = h; });
    cMom.obj.position.y = 0;
    for (let i = 0; i < N0; i++) if (st.tau[i] > st.t) st.tau[i] = Math.random() < 0.5 ? tNew - 1e-6 : Infinity;
    st.t = tNew - 1e-6; render(); st.t = tNew; render(); lcd(); if (ctx.alive && st.coin) fx.coin({ vol: 0.65 });
    chart.push(st.t, rowOf(st.alive)); chart.cursor(st.t); chart.flush(true);
    status(`Lượt tung thứ ${st.round}: còn ${st.alive} đồng (sấp)`, `Mỗi lượt loại các đồng ngửa (khoảng một nửa). Kì vọng: ${N0} · (1/2)^${st.round} ≈ ${fix(N0 / 2 ** st.round, 0)} đồng.`);
  }
  const sT = rangeCtl({ label: 'Chu kì bán rã T', min: 2, max: 16, step: 1, value: 8, unit: 'ngày', onInput: (v) => { resetSim(v, 'ngày'); status(`T = ${v} ngày`, 'Đã đặt lại mẫu. Bấm Chạy: cứ sau mỗi T, số hạt nhân còn lại giảm một nửa.'); } });
  const list = ctx.controls([
    { label: ic('play', 'Chạy'), primary: true, onClick: () => {
      if (st.coin) { toss(); return; }
      if (st.run) { st.run = false; list[0].innerHTML = ic('play', 'Chạy'); return; }
      if (st.t >= 4 * st.T - 1e-6) resetSim();
      st.stopAt = null; st.run = true; list[0].innerHTML = ic('stop', 'Tạm dừng');
      shot(ctx, TC.clone().add(Vc(0, TY, 0)), { zoom: 0.65, hold: 3000 });
      status('Các hạt nhân phân rã ngẫu nhiên…', 'Không đoán được hạt nào loé tiếp theo, nhưng số hạt nhân còn lại bám theo đường N₀·2^(−t/T) trên đồ thị.');
    } },
    { label: ic('target', 'Như đề: I-131 sau 24 ngày'), onClick: async () => {
      if (st.coin) setCoin(false); sT.set(8); resetSim(8, 'ngày');
      status('I-131, T = 8 ngày: chạy tới t = 24 ngày…', 'Quan sát các mốc T = 8, 2T = 16, 3T = 24 ngày trên đồ thị.');
      await runTo(24); if (!ctx.alive) return;
      ctx.info('Như đề (Dạng 9)', `t/T = 3 → còn lại 1/8 = 12,5 % (trên khay còn ${st.alive} hạt) → đã phân rã <b>${fix(100 * decayedFrac(24, 8), 1)} %</b>.`);
    } },
    { label: ic('clock', 'Dạng 10: 6 giờ còn 25 %'), onClick: async () => {
      if (st.coin) setCoin(false); resetSim(3, 'giờ'); chart.setTMax(12);
      status('Mẫu chưa biết T: chạy 6 giờ…', 'Đọc trên đồ thị: lúc nào N còn một nửa?');
      await runTo(6); if (!ctx.alive) return;
      ctx.info('Dạng 10', `Sau 6 giờ còn ${fix((100 * st.alive) / N0, 0)} % ≈ 25 % = 2⁻² → 6 giờ = 2T → <b>T = ${fix(halfLifeFrom(6, 0.25), 0)} giờ</b>. Trên đồ thị, N = 500 ở t = 3 giờ.`);
    } },
    { label: ic('flame', 'So sánh: nguội – đun nóng'), onClick: () => compareHeat() },
    { label: ic('coin', 'Mô hình đồng xu'), onClick: () => setCoin(!st.coin) },
    sT,
  ]);
  const btnRun = () => list[0];
  /** Thí nghiệm kiểm chứng: cùng một chất (T = 8 ngày) đo hai lần — mẫu nguội 25 °C rồi mẫu mới đun nóng 300 °C — hai đường N–t trùng nhau. */
  async function compareHeat() {
    if (st.run) return;
    if (st.coin) setCoin(false);
    st.heat = false; tLcd.show('25 °C'); sT.set(8); resetSim(8, 'ngày');
    status('Lần 1: mẫu NGUỘI (25 °C) — chạy tới 3T = 24 ngày', 'Đồ thị hàng trên ghi số hạt nhân còn lại của mẫu nguội.');
    await runTo(24); if (!ctx.alive) return;
    const n1 = st.alive;
    await ctx.sleep(800);
    // lần 2: nạp mẫu mới, bật bếp, nhiệt độ tăng dần lên 300 °C
    st.heat = true; resetSim(8, 'ngày', true); if (ctx.alive) fx.toggle(true);
    shot(ctx, TC.clone().add(Vc(0.6, 0.1, 0.5)), { zoom: 0.6, hold: 2600 });
    status('Lần 2: mẫu mới, bật bếp đun nóng lên 300 °C…', 'Bếp đỏ rực, mẫu rất nóng. Liệu hạt nhân có phân rã nhanh hơn?');
    await ctx.tween(2000, (k) => tLcd.show(`${Math.round(25 + 275 * k)} °C`)); tLcd.show('300 °C');
    status('Lần 2: mẫu NÓNG (300 °C) — chạy tới 3T = 24 ngày', 'Đồ thị hàng dưới ghi số hạt nhân còn lại của mẫu nóng.');
    await runTo(24); if (!ctx.alive) return;
    const n2 = st.alive;
    ctx.info('Kết quả: nhiệt độ không ảnh hưởng', `Sau 24 ngày: mẫu nguội còn <b>${n1}</b> hạt, mẫu nóng còn <b>${n2}</b> hạt — đều xấp xỉ một phần tám của 1000 (lệch vài chục hạt chỉ do ngẫu nhiên). Hai đường trên đồ thị trùng nhau và cùng bám đường nét đứt N₀·2<sup>−t/T</sup>: chu kì bán rã <b>không đổi</b> khi đun nóng. Phóng xạ không chịu tác động của nhiệt độ.`);
    st.heat = false; tLcd.show('25 °C'); fx.toggle(false);
  }
  function setCoin(on) {
    if (ctx.alive) fx.appear({ vol: 0.5 });
    st.coin = on; resetSim(on ? 1 : sT.querySelector('input') ? +sT.querySelector('input').value : 8, on ? 'lượt' : 'ngày');
    list[4].innerHTML = ic('coin', on ? 'Trở lại hạt nhân' : 'Mô hình đồng xu');
    list[0].innerHTML = on ? ic('dice', 'Tung một lượt') : ic('play', 'Chạy');
    if (on) { chart.setTMax(6); chart.__tMax = 6; guide(); chart.push(0, rowOf(N0)); chart.flush(true); }
    shot(ctx, TC.clone().add(Vc(0, TY, 0)), { zoom: 0.6, hold: 2500 });
    status(on ? '1000 đồng xu: mỗi lượt tung, loại các đồng ngửa' : 'Trở lại khay hạt nhân', on ? 'Bấm "Tung một lượt" nhiều lần: mỗi lượt còn lại khoảng một nửa, giống mỗi chu kì bán rã.' : '');
  }
  ctx.runs.haiT = async () => {
    if (st.coin) setCoin(false); resetSim(st.T, 'ngày');
    await runTo(2 * st.T); if (!ctx.alive) return;
    ctx.info('Kiểm tra', `Sau 2T trên khay còn ${st.alive} hạt nhân (≈ 25 %) → đã phân rã khoảng <b>${fix((100 * (N0 - st.alive)) / N0, 0)} %</b> ≈ 75 %.`);
  };
  wireShort(ctx.page);
  resetSim(8, 'ngày');
  status('Mẫu 1000 hạt nhân I-131 (T = 8 ngày)', 'Bấm Chạy: hạt nhân mẹ (cam) loé sáng và hoá thành hạt nhân con (xám) một cách ngẫu nhiên; đồ thị phía trước ghi số hạt còn lại.');
}

export const page711 = {
  title: 'Định luật phóng xạ',
  caption: ['Hình 7.11. Khay 1000 hạt nhân và đồ thị N – t', 'Chạy; Như đề I-131; đun nóng; mô hình đồng xu'],
  html,
  scene,
};
