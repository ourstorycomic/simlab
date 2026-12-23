// Chương 1 — Vật lí nhiệt · trang 1.7 (sự chuyển thể, đồ thị đun nước đá) và 1.8 (bay hơi và sôi, đo nhiệt hoá hơi riêng).
import { sfx as fx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, sci, iceStages, iceAt, measureLatent, C_WATER, C_ICE, LAMBDA_ICE, L_WATER } from './vl-core.js';
import { P, bench, disc, rbox, solid, routeWire, shot, unshot } from './mem-kit.js';
import {
  NM, V3, waterColor, glassBeaker, iceCube, hotplate, clampStand, probeThermo,
  meterBox, qColumns, paperGraph, paperTable, boilBubbles, bubbles, steam,
  deskFan, molCloud, ringSolid, scaleBal, sfx, sfxK,
} from './nhiet-mem.js';
import { ic } from './icons.js';
import { rangeCtl, figure, fig2d, INK2D } from './vl-ui.js';

/* ======================================================================
 * 1.7 · SỰ CHUYỂN THỂ — ĐỒ THỊ ĐUN NƯỚC ĐÁ
 * ====================================================================== */
const DE17 = { m: 0.1, t0: -10, P: 500 };          // kg, °C, W (bỏ qua hao phí)
const S17 = iceStages(DE17);
const EX5 = iceStages({ m: 0.5, t0: -10, P: 1 });   // Dạng 5 (chỉ dùng nhiệt lượng)
const NAMES = { da: 'Đá −10 → 0 °C', tan: 'Đá tan ở 0 °C', nuoc: 'Nước 0 → 100 °C', hoi: 'Nước hoá hơi ở 100 °C' };
const FORM = {
  da: `Q₁ = m·c(đá)·Δt = ${fix(DE17.m, 1)}·${C_ICE}·${-DE17.t0}`,
  tan: `Q₂ = λm = ${sci(LAMBDA_ICE, 5)}·${fix(DE17.m, 1)}`,
  nuoc: `Q₃ = m·c(nước)·Δt = ${fix(DE17.m, 1)}·${C_WATER}·100`,
  hoi: `Q₄ = Lm = ${sci(L_WATER, 6)}·${fix(DE17.m, 1)}`,
};
const curve17 = (() => { const p = [[0, DE17.t0]]; S17.stages.forEach((s) => p.push([s.start + s.dur, s.t1])); return p; })();

function drawFig17(cv) {
  const W = 600, H = 340, g = fig2d(cv, W, H);
  const L = 60, R = 570, T = 30, B = 290, X = (s) => L + (s / 650) * (R - L), Y = (t) => B - ((t + 20) / 140) * (B - T);
  g.strokeStyle = 'rgba(42,45,51,0.12)'; g.lineWidth = 1;
  for (let s = 0; s <= 650; s += 50) { g.beginPath(); g.moveTo(X(s), Y(-20)); g.lineTo(X(s), Y(120)); g.stroke(); }
  for (let t = -20; t <= 120; t += 20) { g.beginPath(); g.moveTo(X(0), Y(t)); g.lineTo(X(650), Y(t)); g.stroke(); }
  g.strokeStyle = INK2D; g.fillStyle = INK2D; g.lineWidth = 2;
  g.beginPath(); g.moveTo(X(0), Y(125)); g.lineTo(X(0), Y(-20)); g.moveTo(X(0), Y(0)); g.lineTo(X(650) + 10, Y(0)); g.stroke();
  g.font = '600 11px "Be Vietnam Pro"'; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let t = -20; t <= 120; t += 20) g.fillText(String(t), X(0) - 6, Y(t));
  g.textAlign = 'center'; g.textBaseline = 'top';
  for (let s = 100; s <= 600; s += 100) g.fillText(String(s), X(s), Y(0) + 4);
  g.font = '700 12px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText('t (°C)', X(0) + 6, T - 20); g.textAlign = 'right'; g.fillText('thời gian (s)', R + 20, Y(0) + 18);
  g.strokeStyle = '#c8553d'; g.lineWidth = 3; g.beginPath(); curve17.forEach(([s, t], i) => (i ? g.lineTo(X(s), Y(t)) : g.moveTo(X(s), Y(t)))); g.stroke();
  const pts = 'ABCDE';
  curve17.forEach(([s, t], i) => {
    g.fillStyle = INK2D; g.beginPath(); g.arc(X(s), Y(t), 3.5, 0, 7); g.fill();
    g.font = '700 13px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'bottom';
    g.fillText(pts[i], X(s) + (i === 1 ? -10 : i === 0 ? 10 : 0), Y(t) - 6);
  });
  g.font = '600 11px "Be Vietnam Pro"'; g.fillStyle = '#6b6250'; g.textBaseline = 'top';
  S17.stages.forEach((s) => { if (s.dur > 30) { g.textAlign = 'center'; g.fillText(`${fmt(s.dur, 3)} s`, X(s.start + s.dur / 2), Y(s.t0) + (s.t0 === s.t1 ? 6 : 14)); } });
}

const html17 = `
<p class="lead">Cùng một chất có thể chuyển qua lại giữa ba thể. Với chất rắn kết tinh, ở áp suất xác định, sự nóng chảy và đông đặc xảy ra ở
<b>cùng một nhiệt độ</b>, và <b>nhiệt độ không đổi</b> trong suốt quá trình.</p>
<ul>
<li><b>Nóng chảy</b>: rắn → lỏng. <b>Đông đặc</b>: lỏng → rắn.</li>
<li><b>Hoá hơi</b>: lỏng → khí (gồm bay hơi và sôi — trang sau). <b>Ngưng tụ</b>: khí → lỏng.</li>
<li><b>Thăng hoa</b>: rắn → khí (băng phiến, đá khô). <b>Ngưng kết</b>: khí → rắn (sương muối).</li>
</ul>

${keybox('Nhiệt nóng chảy riêng, nhiệt hoá hơi riêng', `
<p><b>λ</b>: nhiệt lượng cần cho <b>1 kg</b> chất rắn kết tinh <b>nóng chảy hoàn toàn</b> ở nhiệt độ nóng chảy.<br>
<b>L</b>: nhiệt lượng cần cho <b>1 kg</b> chất lỏng <b>hoá hơi hoàn toàn</b> ở nhiệt độ xác định (thường là nhiệt độ sôi).</p>
<div class="fx"><b>Q = λm</b><b>Q = Lm</b></div>
<p>m là khối lượng phần chất chuyển thể. Đông đặc, ngưng tụ <b>toả</b> ra nhiệt lượng cùng độ lớn.</p>
<ul>
<li>Nước đá: λ = 3,34·10⁵ J/kg</li>
<li>Nước ở 100 °C: L = 2,26·10⁶ J/kg</li>
<li>c(đá) = 2100 J/(kg·K), c(nước) = 4200 J/(kg·K)</li>
</ul>`)}

<h3>Vì sao nhiệt độ đứng yên khi nước đá đang tan?</h3>
<p>Nhiệt lượng nhận vào không làm phân tử chạy nhanh hơn (động năng không tăng) mà dùng để <b>phá vỡ liên kết</b> trong mạng tinh thể
(thế năng tăng). <b>Nội năng vẫn tăng</b> nhưng nhiệt độ không đổi. Khi sôi cũng vậy.</p>

<h3>Dữ kiện</h3>
<p>Đun <b>${fix(DE17.m * 1000, 0)} g nước đá ở ${DE17.t0} °C</b> bằng bếp điện <b>${DE17.P} W</b>, bỏ qua hao phí. Đồ thị nhiệt độ – thời gian (hình 1.7):</p>
${figure('fig17', '600/340', `<b>Hình 1.7.</b> Đồ thị như trong đề. Đoạn <b>dốc</b>: thay đổi nhiệt độ (Q = mcΔT); đoạn <b>nằm ngang</b>: chuyển thể (Q = λm hoặc Lm).
Nguồn có công suất P không đổi nên Q = P·(thời gian); đoạn xiên càng dốc khi mc càng nhỏ (đoạn AB dốc hơn CD vì c(đá) &lt; c(nước)).`)}
<table>
<tr><th>Đoạn</th><th>Quá trình</th><th>Nhiệt lượng</th><th>Thời gian Q/P</th></tr>
${S17.stages.map((s, i) => `<tr><td>${'ABCD'[i]}${'BCDE'[i]}</td><td>${NAMES[s.key]}</td><td>${fmt(s.Q, 3)} J</td><td>${fmt(s.dur, 3)} s</td></tr>`).join('')}
</table>

<p><b>Ví dụ (đề cho số khác).</b> Nhiệt lượng để 0,5 kg nước đá ở −10 °C biến hoàn toàn thành hơi ở 100 °C.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Q₁ (đá −10 → 0 °C) = ${fmt(EX5.stages[0].Q, 3)} J</div>
<div>Q₂ (đá tan) = ${fmt(EX5.stages[1].Q, 3)} J</div>
<div>Q₃ (nước 0 → 100 °C) = ${fmt(EX5.stages[2].Q, 3)} J</div>
<div>Q₄ (hoá hơi) = ${fmt(EX5.stages[3].Q, 4)} J</div>
<div>Tổng Q = ${fmt(EX5.Qtotal, 5)} J ≈ <b>${sci(EX5.Qtotal, 6)} J</b> — giai đoạn hoá hơi chiếm phần lớn.</div>
</div>

${predict({
  q: 'Trên đoạn BC (nước đá đang tan ở 0 °C), bếp vẫn cấp nhiệt đều đặn mà nhiệt độ không tăng. Nhiệt lượng đó đi đâu?',
  options: ['Thất thoát hết ra không khí', 'Phá vỡ liên kết giữa các phân tử: thế năng tăng, nội năng tăng', 'Làm phân tử chuyển động nhanh hơn', 'Bếp tự ngắt nên không cấp nhiệt'],
  answer: 'b', run: 'dun',
  explain: `Đề bỏ qua hao phí nên toàn bộ ${fmt(S17.stages[1].Q, 3)} J của đoạn BC vào nước đá. Động năng phân tử không đổi (nhiệt độ không đổi) nên nhiệt lượng làm tăng thế năng tương tác — cột "Q chuyển thể" trên mô hình tăng còn cột "Q làm nóng" đứng yên.`,
})}

${tf({
  stem: `Với đồ thị hình 1.7 (${fix(DE17.m * 1000, 0)} g nước đá, bếp ${DE17.P} W, bỏ qua hao phí):`,
  items: [
    { s: 'Trong quá trình nóng chảy ở 0 °C, nội năng của nước đá không đổi vì nhiệt độ không đổi.', a: false, why: 'Động năng phân tử không đổi nhưng thế năng tương tác tăng (liên kết bị phá vỡ) → nội năng tăng.' },
    { s: `Thời gian hoá hơi hết gấp khoảng ${fmt(S17.stages[3].dur / S17.stages[1].dur, 2)} lần thời gian tan hết.`, a: true, why: `Cùng công suất nên tỉ số thời gian = L/λ = ${sci(L_WATER, 6)}/${sci(LAMBDA_ICE, 5)} ≈ ${fmt(L_WATER / LAMBDA_ICE, 2)}.` },
    { s: 'Nhiệt lượng nhận được trên đoạn BC tính bằng Q = mcΔT.', a: false, why: 'Trên đoạn nằm ngang ΔT = 0 nhưng vẫn thu nhiệt: phải dùng Q = λm. Phải tách từng giai đoạn.' },
    { s: `Nếu đun 0,1 kg nước đá ở 0 °C bằng dây đốt 200 W và đoạn nằm ngang kéo dài 167 s thì λ = 3,34·10⁵ J/kg.`, a: true, why: `λ = Pt/m = 200·167/0,1 = ${sci(measureLatent(200, 167, 0.1), 5)} J/kg.` },
  ],
})}

${teacher(`<p>Mô hình chạy theo thời gian thực: 1 giây mô phỏng ứng với 1 giây quan sát. Cột trái "Q làm nóng" = tổng mcΔT, cột phải "Q chuyển thể" = tổng λm và Lm — tương ứng với phần nội năng làm phân tử chạy nhanh hơn
và phần phá vỡ liên kết. Hơi nước bay ra khỏi cốc nên mực nước hạ dần ở đoạn DE.</p>`)}
`;

function heaterCord(ctx, from, to, floor, points) {
  // Đầu nối bọc cao su. Dây ra khỏi vỏ rồi mới hạ xuống mặt bàn.
  for (const at of [from, to]) {
    const plug = rbox(0.072, 0.065, 0.072, 0.02, P.bakelite);
    plug.position.set(at.x, at.y - 0.032, at.z);
    ctx.add(plug, { pop: false });
  }
  const path = [from, V3(points[0][0], from.y, from.z),
    ...points.map(([x, z]) => V3(x, floor + 0.017, z)),
    V3(to.x, to.y, points.at(-1)[1]), to];
  ctx.add(routeWire(path, P.wireBlack, { r: 0.017, rad: 0.07 }), { pop: false });
}

function scene17(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  /* ---------- cốc đá trên bếp, nhiệt kế kẹp vào giá ---------- */
  const CX = -1.02, CZ = 0.12, W = 1.4, D = 1.28;
  const hp = hotplate({ w: W, d: D, h: 0.21, title: `BẾP ${fix(DE17.P, 0)} W`, glowK: 0.3 });
  hp.obj.position.set(CX, B0, CZ);
  const cup = glassBeaker({ R: 0.44, H: 0.94, K: 0.115, mlStep: 50 });
  const cupY = B0 + hp.topY;
  cup.obj.position.set(CX, cupY, CZ);

  const probeX = CX + 0.03, probeZ = CZ - 0.31;
  const tipY = cupY + cup.yIn + 0.016;
  const probe = probeThermo({ L: 1.02 });
  probe.obj.position.set(probeX, tipY, probeZ);
  // Trụ nằm ngoài bếp. Kẹp giữ thân thép ngay dưới cổ nhiệt kế.
  const stand = clampStand({ h: tipY + 0.97 - B0, reach: 1.03 });
  stand.obj.position.set(probeX - stand.clampAt.x, B0, probeZ);
  const screw = disc(0.03, 0.033, P.brass, { seg: 16 });
  screw.position.copy(stand.clampAt);
  screw.position.y += 0.027;
  stand.obj.add(screw);
  const tip = disc(0.018, 0.035, P.steel, { seg: 16, edge: false });
  probe.obj.add(tip);

  const a = 0.3;
  // Ba viên làm chân, hai viên lớp giữa và một viên trên cùng.
  const stack = [
    [-0.15, 0.10, 0, 0.08], [0.16, 0.09, 0, -0.09], [0, -0.15, 0, -0.21],
    [-0.10, 0.03, 1, -0.18], [0.17, 0.12, 1, 0.2],
    [0.01, 0.06, 2, 0.32],
  ].map(([x, z, level, angle]) => {
    const obj = iceCube(a);
    obj.rotation.y = angle;
    obj.traverse((mesh) => { if (mesh.material) mesh.material.depthWrite = false; });
    cup.obj.add(obj);
    return { obj, x, z, level };
  });
  const boil = boilBubbles(34, cup.rIn, 0.72);
  const fine = bubbles(14, cup.rIn, 0.046);
  const vapour = steam(36, cup.rIn * 0.76);
  [boil, fine, vapour].forEach(({ obj }) => {
    obj.position.copy(cup.obj.position);
    ctx.add(obj, { pop: false });
  });

  /* ---------- đồng hồ, đồ thị và phiếu theo dõi ---------- */
  const jm = meterBox({ title: 'JOULE KẾ', w: 0.91, d: 0.46 });
  const sw = meterBox({ title: 'ĐỒNG HỒ', w: 0.91, d: 0.46 });
  jm.obj.position.set(-0.58, B0, 1.44);
  sw.obj.position.set(-1.68, B0, 1.44);
  const cableX = CX + W / 2;
  const cableZ = CZ + 0.35;
  heaterCord(ctx, V3(cableX, B0 + 0.11, cableZ), V3(-0.58, B0 + 0.12, 1.21), B0,
    [[cableX + 0.15, cableZ], [cableX + 0.15, 1], [-0.58, 1]]);
  [stand.obj, probe.obj, hp.obj, jm.obj, sw.obj].forEach((obj) => ctx.add(obj));
  ctx.add(cup.obj, { pop: false });

  const plot = paperGraph({
    w: 2.52, d: 1.31, px: 1100,
    x: [0, 650, 50, 'Thời gian (s)'], y: [-20, 120, 20, 't (°C)'],
    title: 'Nhiệt độ khi đun nước đá',
    xFmt: (v) => v % 100 ? '' : fix(v, 0),
    yFmt: (v) => v % 40 && v !== 100 ? '' : fix(v, 0),
  });
  plot.obj.position.set(1.33, B0 + 0.002, -0.48);
  ctx.add(plot.obj, { pop: false });
  const colors = ['#2f5a9a', '#7d4fc9', '#c8553d', '#a34b79'];
  const marks = curve17.map(([x, y], i) => ({
    x, y, text: 'ABCDE'[i], dx: [17, 14, 10, -24, -28][i],
    dy: [14, -17, 19, -17, -17][i], size: 31,
  }));
  const bars = qColumns({
    items: [{ name: 'Q làm nóng', color: NM.hot }, { name: 'Q chuyển thể', color: NM.latent }],
    max: 280, H: 0.56, colW: 0.53, gap: 0.19, unit: 'kJ', title: 'Nhiệt lượng',
  });
  bars.obj.position.set(1.43, B0, 1.34);
  ctx.add(bars.obj);
  const phases = paperTable({ w: 2.68, d: 0.85, title: 'Bốn đoạn trên đồ thị' });
  phases.obj.position.set(-1.11, 0.003, 2.42);
  ctx.add(phases.obj, { pop: false });
  const sample = paperTable({ w: 2.04, d: 0.85, title: 'Khối lượng trong thí nghiệm' });
  sample.obj.position.set(1.39, 0.003, 2.42);
  ctx.add(sample.obj, { pop: false });

  let time = 0, playing = false, busy = false, pause = 0, nextBoundary = 1;
  let state = iceAt(DE17, time), shownTime = '', playButton, boilingSound;
  const rate = 1;
  const focus = V3(CX + 0.24, 0.74, CZ);
  const tSl = rangeCtl({
    label: 'thời gian', min: 0, max: Math.ceil(S17.total), step: 1, value: 0, unit: 's',
    show: (v) => fix(Math.min(v, S17.total), 0),
    onInput: (v) => {
      if (busy) return;
      setPlaying(false);
      setTime(v, true);
      if (ctx.__shot) unshot(ctx);
    },
  });

  function setPlaying(on) {
    if (playing !== on) fx.toggle(on, { vol: 0.5 });
    if (!on) { boilingSound?.stop(); boilingSound = null; }
    playing = on;
    hp.set(on ? 1 : 0);
    if (playButton) playButton.innerHTML = ic(on ? 'stop' : 'flame', on ? 'Tạm dừng' : 'Đun');
  }

  function setTime(value, force = false) {
    time = Math.min(S17.total, Math.max(0, value));
    state = iceAt(DE17, time);
    cup.setMl(state.water * 1000);
    cup.setColor(waterColor(state.t));

    const kIce = Math.cbrt(Math.max(state.ice / DE17.m, 0));
    stack.forEach(({ obj, x, z, level }) => {
      obj.visible = kIce > 0.035;
      obj.scale.setScalar(Math.max(0.001, kIce));
      const size = a * kIce;
      const bottom = cup.yIn + (0.5 + level * 0.94) * size;
      const floating = cup.topY() - (0.38 - level * 0.26) * size;
      obj.position.set(x * kIce, Math.max(bottom, floating), z * kIce);
    });

    // Mỗi đoạn dùng hai đầu mút chính xác, kể cả khi kéo qua đoạn AB rất ngắn.
    let qs = 0, ql = 0;
    const trace = S17.stages.map((stage, i) => {
      const k = Math.min(1, Math.max(0, (time - stage.start) / stage.dur));
      if (i % 2) ql += stage.Q * k;
      else qs += stage.Q * k;
      return {
        pts: k > 0 ? [curve17[i], [stage.start + stage.dur * k, stage.t0 + (stage.t1 - stage.t0) * k]] : [],
        color: colors[i], width: 8,
      };
    });
    bars.set(0, qs / 1000);
    bars.set(1, ql / 1000);
    bars.draw({ text: [fmt(qs / 1000, 3), fmt(ql / 1000, 3)] });

    const label = `${fix(time, 0)}|${fix(state.t)}|${state.stage}|${time === S17.total}`;
    if (!force && label === shownTime) return;
    shownTime = label;
    tSl.set(Math.round(time));
    probe.show(`${fix(state.t)} °C`);
    jm.show(`${fmt(state.Q / 1000, 3)} kJ`);
    sw.show(`${fix(time, 0)} s`);
    plot.draw({
      series: [{ pts: curve17, color: '#b9b2a6', width: 4, dash: [8, 8] }, ...trace],
      marks, point: { x: time, y: state.t },
    }, force);
    phases.draw(S17.stages.map((stage, i) => [
      `${'ABCD'[i]}${'BCDE'[i]} · ${NAMES[stage.key]}`, `${fmt(stage.dur, 3)} s`, colors[i],
    ]));
    sample.draw([
      ['Nước đá còn lại', `${fix(state.ice * 1000, 0)} g`, '#2f5a9a'],
      ['Nước lỏng còn lại', `${fix(state.water * 1000, 0)} g`],
      ['Nước đã hoá hơi', `${fix(state.vapor * 1000, 0)} g`, '#a34b79'],
    ]);
    const stage = S17.stages.find(({ key }) => key === state.stage);
    ctx.status(`<div class="st-op">${NAMES[state.stage]} · ${fix(time, 0)} s · ${fix(state.t)} °C</div>
      ${FORM[state.stage]} = ${fmt(stage.Q, 3)} J → thời gian Q/P = ${fmt(stage.dur, 3)} s<br>
      Đá ${fix(state.ice * 1000, 0)} g · nước ${fix(state.water * 1000, 0)} g · đã hoá hơi ${fix(state.vapor * 1000, 0)} g<br>
      ${state.stage === 'tan' || state.stage === 'hoi' ? '<b>Đoạn nằm ngang</b>: nhiệt độ không đổi, nhiệt lượng phá vỡ liên kết (thế năng tăng), nội năng vẫn tăng.' : '<b>Đoạn dốc</b>: nhiệt lượng làm phân tử chạy nhanh hơn, nhiệt độ tăng.'}`);
  }

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    hp.update(dt);
    if (!busy && playing) {
      if (pause > 0) {
        pause -= dt;
      } else {
        const boundary = curve17[nextBoundary][0];
        setTime(Math.min(boundary, time + dt * rate));
        if (time === S17.total) {
          setPlaying(false);
          setTime(time, true);
          shot(ctx, focus, { hold: 1500 });
          ctx.info('Hết nước', `Tổng nhiệt lượng ${fmt(S17.Qtotal, 4)} J trong ${fmt(S17.total, 3)} s.<br>Đoạn DE (hoá hơi) dài ${fmt(S17.stages[3].dur, 3)} s — dài nhất vì L rất lớn.`);
        } else if (time === boundary) {
          nextBoundary++;
          pause = 0;
          if (state.t < 100) fx.pitchOf((state.t + 10) / 110, { vol: 0.45 });
        }
      }
    }
    const hasWater = cup.liq.obj.visible;
    const boiling = hasWater && state.t >= 100;
    if (playing && boiling && !boilingSound) boilingSound = loop(ctx, 'boil', { vol: 0.38 });
    const warm = hasWater && state.stage === 'nuoc';
    boil.obj.visible = fine.obj.visible = vapour.obj.visible = hasWater;
    boil.update(dt, boiling ? 1 : 0, cup.yIn, cup.topY());
    fine.update(dt, warm && state.t > 85 ? 0.15 : 0, cup.yIn, cup.topY());
    vapour.update(dt, boiling ? 1 : warm ? state.t / 300 : 0, cup.topY() + 0.025);
  });

  function play(button) {
    if (busy) return;
    playButton = button;
    if (playing) {
      setPlaying(false);
      shot(ctx, focus, { hold: 1500 });
      return;
    }
    if (time >= S17.total - 0.5) setTime(0, true);
    nextBoundary = curve17.findIndex(([t]) => t > time);
    pause = 0;
    setPlaying(true);
    shot(ctx, focus, { hold: 0 });
  }

  ctx.runs.dun = async () => {
    if (busy || playing) return;
    const melting = S17.stages[1];
    busy = true;
    tSl.disable(true);
    setTime(melting.start, true);
    setPlaying(true);
    shot(ctx, focus, { hold: 0 });
    await ctx.sleep(500);
    if (!ctx.alive) return;
    await ctx.tween((melting.dur / rate) * 1000, (k) => setTime(melting.start + melting.dur * k), (k) => k);
    if (!ctx.alive) return;
    setTime(melting.start + melting.dur, true);
    setPlaying(false);
    tSl.disable(false);
    busy = false;
    sfxK.done();
    shot(ctx, focus, { hold: 1500 });
    ctx.info('Kiểm tra đoạn BC', `Ở ${fix(melting.t0, 0)} °C, nước đá tan hết sau ${fmt(melting.dur, 3)} s. Cột Q chuyển thể tăng thêm ${fmt(melting.Q / 1000, 3)} kJ, còn cột Q làm nóng đứng yên.`);
  };
  ctx.controls([
    { label: ic('flame', 'Đun'), primary: true, onClick: play },
    { label: ic('pullOut', 'Về đầu'), onClick: () => {
      if (busy) return;
      setPlaying(false);
      setTime(0, true);
      sfx.click();
      shot(ctx, focus, { hold: 1500 });
    } },
    tSl,
  ]);
  setTime(0, true);
  const fig = ctx.page.querySelector('#fig17');
  if (fig) drawFig17(fig);
}

export const page17 = {
  title: 'Sự chuyển thể – đồ thị đun nước đá',
  caption: ['Hình 1.7. Đun 100 g nước đá −10 °C bằng bếp 500 W', 'Bấm đun hoặc kéo thanh thời gian để xem từng giai đoạn'],
  html: html17,
  scene: scene17,
};

/* ======================================================================
 * 1.8 · BAY HƠI VÀ SÔI — ĐO NHIỆT HOÁ HƠI RIÊNG
 * ====================================================================== */
const DE18 = { P: 1000, t: 226, dm: 0.1, m0: 0.5 };   // W, s, kg nước hoá hơi, kg nước ban đầu
const L18 = measureLatent(DE18.P, DE18.t, DE18.dm);

const html18 = `
<p class="lead"><b>Hoá hơi</b> (lỏng → khí) có hai cách: <b>bay hơi</b> và <b>sôi</b>.</p>
<table>
<tr><th></th><th>Bay hơi</th><th>Sôi</th></tr>
<tr><td>Nhiệt độ</td><td>Ở <b>mọi nhiệt độ</b></td><td>Ở <b>nhiệt độ sôi</b> xác định (phụ thuộc áp suất trên mặt chất lỏng); trong khi sôi nhiệt độ không đổi</td></tr>
<tr><td>Nơi xảy ra</td><td>Chỉ ở <b>mặt thoáng</b></td><td>Cả <b>trong lòng</b> chất lỏng (bọt hơi) và trên mặt thoáng</td></tr>
</table>
<p>Bay hơi nhanh hơn khi <b>nhiệt độ cao</b>, <b>diện tích mặt thoáng lớn</b>, <b>có gió</b>, <b>độ ẩm không khí thấp</b>.</p>

<h3>Bay hơi làm chất lỏng lạnh đi</h3>
<p>Các phân tử thoát ra khỏi mặt thoáng là những phân tử có <b>động năng lớn nhất</b>; phần còn lại có động năng trung bình nhỏ hơn → chất lỏng
lạnh đi. Vì vậy ra mồ hôi thấy mát, lau cồn lên da thấy lạnh (chất lỏng còn thu nhiệt từ da).</p>

<h3>Áp suất và nhiệt độ sôi</h3>
<p>Áp suất trên mặt chất lỏng càng lớn thì nhiệt độ sôi càng cao: trong nồi áp suất nước sôi ở khoảng 115–120 °C nên thức ăn chín nhanh;
lên núi cao áp suất giảm, nước sôi dưới 100 °C.</p>

<h3>Bỏng hơi nước nặng hơn bỏng nước sôi</h3>
<p>Hơi nước 100 °C ngưng tụ trên da: ngoài phần nhiệt do hạ nhiệt độ còn <b>toả thêm nhiệt hoá hơi</b> Lm rất lớn (L = 2,26·10⁶ J/kg).</p>

${keybox('Đo nhiệt hoá hơi riêng bằng điện năng', `
<div class="fx"><b>L = Pt / m</b></div>
<p>Nước đã sôi, bếp công suất P cấp nhiệt trong thời gian t làm khối lượng m nước hoá hơi (đọc bằng độ giảm số chỉ của cân).</p>`)}

<p><b>Dữ kiện</b>: cốc nước đang sôi đặt trên bếp điện <b>${DE18.P} W</b>, cả hai đặt trên cân (đã trừ bì, cân chỉ ${fix(DE18.m0 * 1000)} g nước).
Bỏ qua hao phí. Sau <b>${DE18.t} s</b>, cân giảm <b>${fix(DE18.dm * 1000)} g</b>.
L = ${DE18.P}·${DE18.t} / ${fix(DE18.dm, 1)} = <b>${sci(L18, 6)} J/kg</b>.</p>

${predict({
  q: 'Nước trong cốc đang sôi, bếp vẫn cấp nhiệt đều đặn. Nhiệt kế và cân sẽ thay đổi thế nào?',
  options: ['Nhiệt độ tăng dần, cân không đổi', 'Nhiệt độ giữ ở 100 °C, số chỉ của cân giảm dần', 'Nhiệt độ giảm, cân giảm', 'Nhiệt độ giữ 100 °C, cân không đổi'],
  answer: 'b', run: 'doL',
  explain: `Trong khi sôi nhiệt độ không đổi; nhiệt lượng cấp vào dùng để hoá hơi nước nên lượng nước trong cốc giảm. Sau ${DE18.t} s bếp cấp ${fmt(DE18.P * DE18.t, 3)} J làm ${fix(DE18.dm * 1000, 0)} g nước hoá hơi → L = ${sci(L18, 6)} J/kg.`,
})}

${tf({
  stem: 'Về sự bay hơi và sôi:',
  items: [
    { s: 'Bay hơi xảy ra ở mọi nhiệt độ và chỉ ở mặt thoáng của chất lỏng.', a: true, why: 'Khác với sôi chỉ xảy ra ở nhiệt độ sôi, cả trong lòng chất lỏng.' },
    { s: 'Có gió thổi trên mặt thoáng thì nước bay hơi chậm hơn.', a: false, why: 'Gió mang hơi nước đi, phân tử thoát ra ít bị quay lại → bay hơi nhanh hơn. Bật quạt trên mô hình.' },
    { s: 'Bị bỏng hơi nước 100 °C nặng hơn bị bỏng nước 100 °C vì hơi ngưng tụ trên da toả thêm nhiệt hoá hơi.', a: true, why: 'Mỗi kg hơi ngưng tụ toả 2,26·10⁶ J, chưa kể phần nhiệt do hạ nhiệt độ.' },
    { s: 'Trên núi cao áp suất khí quyển nhỏ nên nước sôi ở nhiệt độ cao hơn 100 °C.', a: false, why: 'Áp suất nhỏ hơn → nhiệt độ sôi thấp hơn 100 °C. Nồi áp suất thì ngược lại.' },
  ],
})}

${teacher(`<p>Các phân tử bay ra khỏi mặt thoáng và "tốc độ bay hơi" trên mô hình là <b>tượng trưng</b> (định tính). Phần đo L dùng số liệu của đề.
Trước khi sôi, lượng nước bay hơi trong mô hình không được tính vào cân để giữ số liệu đề gọn.</p>`)}
`;

function scene18(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  /* ---------- bay hơi: đĩa mẫu nông và quạt cùng trục ---------- */
  const DX = -0.74, DZ = 0.23, DY = B0 + 0.24;
  const dish = glassBeaker({ R: 0.47, H: 0.23, K: 0.1, mlStep: 50, maxMl: 50 });
  dish.obj.position.set(DX, DY, DZ);
  dish.setMl(45);
  const cradle = new THREE.Group();
  cradle.position.set(DX, B0, DZ);
  cradle.add(disc(0.49, 0.045, 0xe6dfce, { bevel: 0.015 }));
  const plate = disc(0.49, 0.04, P.alu, { bevel: 0.012, y0: 0.20 });
  const rim = ringSolid(0.478, 0.502, 0.017, P.alu, { edge: false });
  rim.position.y = 0.237;
  cradle.add(plate, rim);
  [-1, 1].forEach((side) => {
    const upright = rbox(0.11, 0.16, 0.13, 0.02, P.steel);
    upright.position.set(side * 0.3, 0.043, 0);
    cradle.add(upright);
  });
  ctx.add(cradle);
  ctx.add(dish.obj, { pop: false });

  const FX = -1.76;
  const surfaceY = DY + dish.topY();
  const hub = surfaceY - B0 + 0.09;
  const fan = deskFan({ hub, R: 0.31 });
  fan.obj.position.set(FX, B0, DZ);
  // Các vòng chắn và nan hướng tâm giúp nhìn được cấu tạo lồng quạt từ phía trước.
  [0.13, 0.205, 0.28].forEach((r) => {
    const guard = solid(new THREE.TorusGeometry(r, 0.0045, 6, 48), P.steel,
      { edge: false, crease: 0, shadow: false });
    guard.rotation.y = Math.PI / 2;
    guard.position.x = 0.207;
    fan.head.add(guard);
  });
  for (let i = 0; i < 8; i++) {
    const angle = i * Math.PI / 4;
    const spoke = new THREE.Group();
    spoke.rotation.x = angle;
    const bar = disc(0.0045, 0.27, P.steel, { y0: 0.05, seg: 8, edge: false, shadow: false });
    bar.position.x = 0.208;
    spoke.add(bar);
    fan.head.add(spoke);
  }
  ctx.add(fan.obj);

  const windGroup = new THREE.Group();
  const streaks = Array.from({ length: 8 }, (_, i) => {
    const length = 0.22 + (i % 3) * 0.045;
    const obj = solid(new THREE.CapsuleGeometry(0.009, length, 3, 8), 0x82aec4,
      { opacity: 0.58, edge: false, crease: 0, shadow: false });
    obj.material.depthWrite = false;
    obj.rotation.z = Math.PI / 2;
    windGroup.add(obj);
    const angle = i * 2.4, radius = 0.09 + (i % 3) * 0.049;
    return { obj, u: i / 8, y: B0 + hub + Math.sin(angle) * radius * 0.75, z: DZ + Math.cos(angle) * radius };
  });
  windGroup.visible = false;
  ctx.add(windGroup, { pop: false });

  const N = 70;
  const airborne = molCloud(N, 0.034, NM.mol);
  airborne.obj.position.copy(dish.obj.position);
  const particles = Array.from({ length: N }, (_, i) => {
    airborne.set(i, 0, -4, 0, 0.001);
    return { age: -1, returns: false, marked: false, pos: V3(0, 0, 0), vel: V3(0, 0, 0) };
  });
  airborne.flush();
  ctx.add(airborne.obj, { pop: false });

  const rateSheet = paperTable({ w: 2.54, d: 0.85, title: 'Bay hơi ở mặt thoáng' });
  rateSheet.obj.position.set(-1.16, 0.003, 2.42);
  ctx.add(rateSheet.obj, { pop: false });

  /* ---------- sôi và đo L: nước, bếp và mặt cân đồng tâm ---------- */
  const CX = 1.08, CZ = 0.18, W = 1.16, D = 1.15;
  const bal = scaleBal({ w: 1.64, d: 1.60 });
  bal.obj.position.set(CX, B0, CZ - bal.panZ);
  const hp = hotplate({ w: W, d: D, h: 0.18, title: `BẾP ${fix(DE18.P, 0)} W`, glowK: 0.3 });
  const heaterY = B0 + bal.topY + 0.028;
  hp.obj.position.set(CX, heaterY, CZ);
  for (const x of [-0.39, 0.39]) for (const z of [-0.36, 0.36]) {
    const foot = disc(0.068, 0.029, P.bakelite, { y0: -0.028, bevel: 0.006, seg: 20 });
    foot.position.set(x, 0, z);
    hp.obj.add(foot);
  }

  const cupY = heaterY + hp.topY;
  const cup = glassBeaker({ R: 0.46, H: 0.95, K: 0.095, mlStep: 100, maxMl: 500 });
  cup.obj.position.set(CX, cupY, CZ);
  const probe = probeThermo({ L: 1.02 });
  probe.obj.position.set(CX + 0.20, cupY + cup.yIn + 0.05, CZ - 0.25);
  // Kẹp mép cốc giữ đầu dò trong nước, đủ khe hở cho đầu dò và thành kính.
  const clip = new THREE.Group();
  const rod = cup.R - 0.025;
  clip.position.set(CX + 0.20, cupY + cup.H, CZ - Math.sqrt(rod ** 2 - 0.20 ** 2));
  const jaw = rbox(0.105, 0.045, 0.22, 0.02, P.brass);
  jaw.position.set(0, -0.015, 0.025);
  const pad = rbox(0.084, 0.07, 0.04, 0.02, P.bakelite);
  pad.position.set(0, -0.063, -0.02);
  const bolt = disc(0.026, 0.034, P.steel, { y0: 0.03, seg: 16 });
  clip.add(jaw, pad, bolt);

  const boil = boilBubbles(30, cup.rIn, 0.8);
  const fine = bubbles(16, cup.rIn, 0.05);
  const vapour = steam(36, cup.rIn * 0.8);
  [boil, fine, vapour].forEach(({ obj }) => {
    obj.position.copy(cup.obj.position);
    ctx.add(obj, { pop: false });
  });
  // Vệt sóng nhỏ lan trên mặt thoáng ngay sau khi bọt vỡ.
  const ripples = Array.from({ length: 4 }, () => {
    const obj = solid(new THREE.TorusGeometry(1, 0.035, 6, 32), 0xf6d8c6,
      { opacity: 0.68, crease: 0, edge: false, shadow: false });
    obj.rotation.x = -Math.PI / 2;
    obj.material.depthWrite = false;
    obj.renderOrder = 6;
    obj.visible = false;
    ctx.add(obj, { pop: false });
    return { obj, age: 1 };
  });

  const jm = meterBox({ title: 'JOULE KẾ', w: 0.9, d: 0.44 });
  const sw = meterBox({ title: 'ĐỒNG HỒ', w: 0.9, d: 0.44 });
  jm.obj.position.set(1.71, B0, 1.49);
  sw.obj.position.set(0.65, B0, 1.49);
  const leadZ = CZ + 0.25;
  heaterCord(ctx, V3(CX + W / 2, heaterY + 0.10, leadZ), V3(1.88, B0 + 0.12, 1.27), B0,
    [[2.04, leadZ], [2.04, 1.14], [1.88, 1.14]]);
  [bal.obj, hp.obj, probe.obj, clip, jm.obj, sw.obj].forEach((obj) => ctx.add(obj));
  ctx.add(cup.obj, { pop: false });

  const measureSheet = paperTable({ w: 2.32, d: 0.85, title: 'Đo nhiệt hoá hơi riêng' });
  measureSheet.obj.position.set(1.40, 0.003, 2.42);
  ctx.add(measureSheet.obj, { pop: false });

  const st = {
    t: 30, set: 30, dishT: 30, wind: false, m: DE18.m0, E: 0,
    time: 0, measuring: false, result: false,
  };
  let busy = false, shown = '', uiClock = 0, waveClock = 0, lastBubble = 0, fanSound, cupSound;
  let spawnCredit = 0, rateClock = 0, countOut = 0, countBack = 0, rateOut = 0, rateBack = 0;
  const focusA = V3(-1.17, surfaceY + 0.32, DZ);
  const focusB = V3(CX, cupY + 0.53, CZ);

  function drawRate() {
    rateSheet.draw([
      [st.wind ? 'Có gió · Nhiệt độ mẫu' : 'Lặng gió · Nhiệt độ mẫu', `${fix(st.dishT, 0)} °C`],
      ['Phân tử thoát ra', `${fix(rateOut, 0)} /s`, '#2f5a9a'],
      ['Phân tử rơi trở lại', `${fix(rateBack, 0)} /s`, '#936529'],
      ['Bay hơi thực (tượng trưng)', `${fix(Math.max(0, rateOut - rateBack), 0)} /s`, '#2f5a9a'],
    ]);
  }

  function render() {
    cup.setMl(st.m * 1000);
    cup.setColor(waterColor(st.t));
    const labels = [`${fix(st.t)} °C`, `${fmt(st.E / 1000, 3)} kJ`, `${fix(st.time, 0)} s`, `${fix(st.m * 1000)} g`];
    const key = labels.join('|') + st.result;
    if (key === shown) return;
    shown = key;
    probe.show(labels[0]);
    jm.show(labels[1]);
    sw.show(labels[2]);
    bal.show(labels[3]);
    measureSheet.draw([
      ['Thời gian cấp nhiệt', labels[2]],
      ['Khối lượng giảm', `${fix((DE18.m0 - st.m) * 1000)} g`],
      ['Điện năng Pt', labels[1]],
      ['Kết quả L = Pt/m', st.result ? `${sci(L18, 6)} J/kg` : '—', '#a34b79'],
    ]);
  }

  function driftMolecules(dt) {
    // Gió giữ nguyên số hạt thoát ra ở cùng nhiệt độ nhưng cuốn bớt hạt có thể rơi lại.
    const escRate = 3 + 30 * Math.exp((st.dishT - 100) / 25);
    const wind = fan.speed / 14;
    spawnCredit = Math.min(spawnCredit + dt * escRate, 6);
    const ySurface = dish.topY();
    particles.forEach((pcl, i) => {
      if (pcl.age < 0) {
        if (spawnCredit < 1) return;
        spawnCredit--;
        countOut++;
        const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * dish.rIn * 0.72;
        pcl.pos.set(r * Math.cos(a), ySurface + 0.01, r * Math.sin(a));
        pcl.vel.set((Math.random() - 0.5) * 0.25, 0.3 + Math.random() * 0.25, (Math.random() - 0.5) * 0.25);
        pcl.age = 0;
        pcl.returns = !st.wind && Math.random() < 0.45;
        if (pcl.marked) {
          airborne.color(i, NM.mol);
          pcl.marked = false;
        }
      }
      pcl.age += dt;
      if (wind > 0.25 && pcl.pos.y > dish.H + 0.005) {
        pcl.vel.x += dt * 3.2 * wind;
        pcl.returns = false;
        if (pcl.marked) {
          airborne.color(i, NM.mol);
          pcl.marked = false;
        }
      }
      if (pcl.returns && pcl.age > 0.35) {
        pcl.vel.y -= dt * 2.6;
        if (!pcl.marked && pcl.vel.y < 0) {
          airborne.color(i, 0xd59b49);
          pcl.marked = true;
        }
      }
      pcl.pos.addScaledVector(pcl.vel, dt);
      const landed = pcl.returns && pcl.pos.y <= ySurface;
      if (landed && Math.hypot(pcl.pos.x, pcl.pos.z) < dish.rIn) countBack++;
      if (landed || pcl.age > 1.4 || DX + pcl.pos.x > 0.32) {
        pcl.age = -1;
        airborne.set(i, 0, -4, 0, 0.001);
      } else {
        const size = 0.038 * Math.min(1, (1.4 - pcl.age) / 0.22);
        airborne.set(i, pcl.pos.x, pcl.pos.y, pcl.pos.z, size);
      }
    });
    airborne.flush();

    rateClock += dt;
    if (rateClock >= 0.5) {
      rateOut = rateOut * 0.6 + (countOut / rateClock) * 0.4;
      rateBack = rateBack * 0.6 + (countBack / rateClock) * 0.4;
      countOut = countBack = rateClock = 0;
      drawRate();
    }
  }

  function updateBoiling(dt) {
    const boiling = st.t >= 99.95 && !st.result;
    hp.set(st.result ? 0 : st.t < st.set || boiling ? 1 : st.set > 30 ? 0.4 : 0);
    hp.update(dt);
    const ySurface = cup.topY();
    const burst = boil.update(dt, boiling ? 1 : 0, cup.yIn, ySurface);
    fine.update(dt, !boiling && !st.result && st.t > 80 ? (st.t - 80) / 40 : 0,
      cup.yIn, cup.yIn + 0.05);
    vapour.update(dt, boiling ? 1 : !st.result && st.t > 60 ? (st.t - 60) / 120 : 0, ySurface + 0.025);
    waveClock += dt;
    if (burst && boiling && !st.measuring && waveClock - lastBubble >= 0.35) {
      lastBubble = waveClock;
      fx.bubble({ vol: 0.43 });
    }
    cup.liq.surface.position.y = ySurface + (boiling ? Math.sin(waveClock * 14) * 0.003 : 0);

    const ripple = burst && boiling && ripples.find((r) => !r.obj.visible);
    if (ripple) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * cup.rIn * 0.54;
      ripple.obj.position.set(CX + r * Math.cos(a), cupY + ySurface + 0.01, CZ + r * Math.sin(a));
      ripple.age = 0;
    }
    ripples.forEach((r) => {
      r.age += dt;
      r.obj.visible = r.age < 0.46;
      if (!r.obj.visible) return;
      r.obj.position.y = cupY + ySurface + 0.01;
      r.obj.scale.setScalar(0.026 + 0.35 * r.age);
      r.obj.material.opacity = 0.68 * (1 - r.age / 0.46);
    });
  }

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (!st.measuring && !st.result) {
      if (st.t < st.set) st.t = Math.min(st.set, st.t + dt * 14);
      else if (st.t > st.set) st.t = Math.max(st.set, st.t - dt * 6);
    }
    if (!busy) {
      const target = Math.min(st.set, 99);
      if (st.dishT < target) st.dishT = Math.min(target, st.dishT + dt * 14);
      else if (st.dishT > target) st.dishT = Math.max(target, st.dishT - dt * 6);
    }
    fan.spin(dt, st.wind);
    const wind = fan.speed / 14;
    fanSound?.rate(wind);
    windGroup.visible = wind > 0.035;
    if (windGroup.visible) streaks.forEach((line) => {
      line.u = (line.u + dt * wind * 1.35) % 1;
      line.obj.position.set(FX + 0.34 + line.u * 1.47, line.y, line.z);
      line.obj.material.opacity = 0.64 * wind * Math.sin(Math.PI * line.u);
    });
    driftMolecules(dt);
    if (cup.ml !== st.m * 1000) cup.setMl(st.m * 1000);
    updateBoiling(dt);
    uiClock += dt;
    if (uiClock >= 0.08) {
      uiClock = 0;
      dish.setColor(waterColor(st.dishT));
      render();
    }
  });

  function say() {
    const boilOn = st.set >= 100;
    const windNote = st.wind
      ? 'Gió mang hơi nước đi, làm ít phân tử rơi lại và tăng lượng bay hơi thực.'
      : 'Một phần phân tử đã thoát ra rơi trở lại đĩa nước, thể hiện bằng hạt màu vàng khi đi xuống.';
    ctx.status(`<div class="st-op">${boilOn ? 'Nước sôi ở 100 °C (1 atm)' : `Nước ${fix(st.set, 0)} °C: bay hơi ở mặt thoáng`}${st.wind ? ' · có gió' : ''}</div>
      ${boilOn ? 'Trong cốc trên bếp, bọt hơi sinh ra ở đáy, lớn dần khi nổi lên rồi vỡ ở mặt thoáng. Khi sôi, nhiệt độ giữ nguyên dù bếp vẫn cấp nhiệt.<br>'
        : 'Ở đĩa bên trái, những phân tử có động năng đủ lớn thoát khỏi mặt thoáng.<br>'}${windNote}`);
  }

  const tSl = rangeCtl({
    label: 't nước', min: 20, max: 100, step: 1, value: st.set, unit: '°C',
    show: (v) => fix(v, 0),
    onInput: (v) => {
      if (busy) return;
      st.set = v;
      st.result = false;
      say();
    },
  });
  async function measure() {
    if (busy) return;
    busy = true;
    tSl.disable(true);
    st.set = 100;
    st.m = DE18.m0;
    st.E = 0;
    st.time = 0;
    st.result = false;
    tSl.set(100);
    render();
    shot(ctx, focusB, { zoom: 0.5, hold: 0 });
    fx.toggle(true, { vol: 0.5 });
    ctx.status('<div class="st-op">Chuẩn bị đo L</div>Đun cốc đến 100 °C. Bắt đầu tính điện năng và thời gian khi nước sôi.');
    while (st.t < 99.95) {
      await ctx.sleep(100);
      if (!ctx.alive) return;
    }

    st.t = 100;
    st.measuring = true;
    cupSound = loop(ctx, 'boil', { vol: 0.43, rate: 0.68 });
    fx.beep({ f: 900, vol: 0.48 });
    ctx.status(`<div class="st-op">Đo L: bếp ${fix(DE18.P, 0)} W, nước đang sôi</div>Joule kế và đồng hồ đã đưa về 0; cân chỉ ${fix(DE18.m0 * 1000)} g nước.`);
    await ctx.tween(DE18.t * 1000, (k) => {
      st.time = DE18.t * k;
      st.E = DE18.P * st.time;
      st.m = DE18.m0 - st.E / L18;
    }, (k) => k);
    if (!ctx.alive) return;
    st.measuring = false;
    st.result = true;
    cupSound?.stop(); cupSound = null;
    hp.set(0);
    render();
    tSl.disable(false);
    busy = false;
    fx.toggle(false, { vol: 0.5 });
    shot(ctx, V3(CX, cupY * 0.7, 0.55), { zoom: 0.55, hold: 1500 });
    ctx.status(`<div class="st-op">Đã ngắt bếp sau ${fix(DE18.t, 0)} s đo</div>Nhiệt kế giữ ở 100 °C trong suốt phép đo; cân chỉ ${fix(st.m * 1000)} g nước khi kết thúc.`);
    ctx.info('Kết quả đo', `Sau ${fix(DE18.t, 0)} s: bếp cấp Pt = ${fmt(DE18.P * DE18.t, 3)} J; cân giảm ${fix(DE18.dm * 1000)} g.<br>
      L = Pt/m = ${fmt(DE18.P * DE18.t, 3)} / ${fix(DE18.dm, 1)} = <b>${sci(L18, 6)} J/kg</b>.<br>Trong suốt quá trình nhiệt kế đứng yên ở 100 °C.`);
  }

  ctx.runs.doL = measure;
  ctx.controls([
    { label: ic('flame', `Đo L: đun sôi ${fix(DE18.t, 0)} s`), primary: true, onClick: measure },
    { label: ic('wave', 'Quạt: tắt'), onClick: (b) => {
      st.wind = !st.wind;
      b.innerHTML = ic('wave', `Quạt: ${st.wind ? 'bật' : 'tắt'}`);
      fx.toggle(st.wind, { vol: 0.45 });
      if (st.wind) fanSound = loop(ctx, 'fan', { vol: 0.35, rate: fan.speed / 14 });
      else { fanSound?.stop(); fanSound = null; }
      drawRate();
      if (busy) return;
      say();
      shot(ctx, focusA, { zoom: 0.55, hold: 1500 });
    } },
    { label: ic('pullOut', 'Nước 30 °C'), onClick: () => {
      if (busy) return;
      st.set = st.t = st.dishT = 30;
      st.m = DE18.m0;
      st.E = st.time = 0;
      st.result = false;
      tSl.set(30);
      sfx.click();
      render();
      drawRate();
      say();
      shot(ctx, focusB, { zoom: 0.55, hold: 1500 });
    } },
    tSl,
  ]);
  dish.setColor(waterColor(st.dishT));
  render();
  drawRate();
  say();
}

export const page18 = {
  title: 'Bay hơi và sôi – đo nhiệt hoá hơi riêng',
  caption: ['Hình 1.8. Bay hơi và sôi: cốc nước trên bếp đặt trên cân', 'Kéo t, bật quạt để so sánh; đun sôi để đo L'],
  html: html18,
  scene: scene18,
};
