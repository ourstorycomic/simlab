// Chương 1 — Vật lí nhiệt · trang 1.5 (định luật I nhiệt động lực học) và 1.6 (nhiệt dung riêng — đo c).
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, sci, toC, pistonHeat, pistonIso, firstLaw, cRig, heatQ, C_WATER } from './vl-core.js';
import { P, arrow, bench, decal, disc, glow, post, rbox, readout, routeWire, shot, tipOf } from './mem-kit.js';
import { NM, V3, calorimeter, cutLathe, gasCyl, hcoil, meterBox, paperGraph, paperTable, probeThermo, puffs, qColumns, ringSolid, scaleBal, sfx, waterColor } from './nhiet-mem.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { rangeCtl, figure, fig2d, INK2D, tag2d, arrow2d, hatch2d } from './vl-ui.js';

/* ======================================================================
 * 1.5 · ĐỊNH LUẬT I NHIỆT ĐỘNG LỰC HỌC
 * ====================================================================== */
// Khí đơn nguyên tử trong xi lanh thẳng đứng, pit-tông nhẹ không ma sát, bên ngoài là khí quyển 1,00·10⁵ Pa.
const DE15 = { S: 40, h0: 10, p: 1e5, T0: 300, Qin: 50, Qout: -25, hIso: 5 };
const s15 = pistonHeat(DE15, DE15.Qin), s15c = pistonHeat(DE15, DE15.Qout), s15i = pistonIso(DE15, DE15.hIso);
const T15 = { tube: 17, pist: 1.2, rod: 2.5 };

function drawFig15(cv, s, mode) {
  const W = 600, H = 520, g = fig2d(cv, W, H);
  const k = 18, ax = 220, yb = 470;
  const rin = Math.sqrt(DE15.S / Math.PI) * k, rout = rin + 0.25 * k;
  const yTop = yb - T15.tube * k, yP = yb - s.h * k, yPt = yP - T15.pist * k;
  // khí: chấm theo màu nhiệt độ
  g.fillStyle = s.T > DE15.T0 + 1 ? 'rgba(200,85,61,0.18)' : s.T < DE15.T0 - 1 ? 'rgba(79,124,172,0.2)' : 'rgba(207,226,233,0.55)';
  g.fillRect(ax - rin, yP, 2 * rin, yb - yP);
  g.fillStyle = '#3f6f9e';
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(ax - rin + 4 + rnd() * (2 * rin - 8), yP + 4 + rnd() * (yb - yP - 8), 1.8, 0, 7); g.fill(); }
  hatch2d(g, ax - 5 * k, yb, 10 * k, 0.7 * k, 'metal');
  hatch2d(g, ax - rout, yTop, rout - rin, yb - yTop, 'glass');
  hatch2d(g, ax + rin, yTop, rout - rin, yb - yTop, 'glass');
  hatch2d(g, ax - rin, yPt, 2 * rin, T15.pist * k, 'metal');
  g.fillStyle = '#e9e4d8'; g.strokeStyle = INK2D; g.lineWidth = 1.5;
  g.fillRect(ax - 0.3 * k, yPt - T15.rod * k, 0.6 * k, T15.rod * k); g.strokeRect(ax - 0.3 * k, yPt - T15.rod * k, 0.6 * k, T15.rod * k);
  // dây nung
  g.strokeStyle = mode === 'nhan' ? '#c8553d' : '#6b5a4c'; g.lineWidth = 2;
  g.beginPath(); for (let i = 0; i <= 60; i++) { const x = ax - 2 * k + (i / 60) * 4 * k, y = yb - 0.6 * k + Math.sin(i * 1.3) * 0.35 * k; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.strokeStyle = INK2D; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ax - 2 * k, yb - 0.6 * k); g.lineTo(ax - 2 * k, yb + 40); g.lineTo(470, yb + 40); g.moveTo(ax + 2 * k, yb - 0.6 * k); g.lineTo(ax + 2 * k, yb + 28); g.lineTo(470, yb + 28); g.stroke();
  g.fillStyle = '#3d4a3f'; g.fillRect(470, yb + 10, 100, 44); g.fillStyle = '#c4cfb0'; g.fillRect(476, yb + 16, 88, 22);
  g.fillStyle = '#1e2a1a'; g.font = '600 12px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(`${fmt(Math.max(s.Q, 0), 3)} J`, 520, yb + 32);
  // mũi tên Q, A
  if (Math.abs(s.Q) > 0.3) {
    const len = 14 + Math.abs(s.Q) * 1.1, y = yb - Math.min(s.h, 8) * k * 0.5;
    if (s.Q > 0) arrow2d(g, ax - rout - len - 8, y, ax - rout - 4, y, '#c8553d', 4);
    else arrow2d(g, ax - rout - 4, y, ax - rout - len - 8, y, '#4f7cac', 4);
    g.fillStyle = s.Q > 0 ? '#c8553d' : '#4f7cac'; g.font = '700 14px "Be Vietnam Pro"'; g.textAlign = 'right';
    g.fillText(`Q = ${s.Q > 0 ? '+' : '−'}${fmt(Math.abs(s.Q), 3)} J`, ax - rout - 12, y - 12);
  }
  if (Math.abs(s.A) > 0.3) {
    const len = 14 + Math.abs(s.A) * 1.6, x = ax + rin * 0.55, y0 = yPt - 4;
    if (s.A < 0) arrow2d(g, x, y0, x, y0 - len, '#b5652a', 4); else arrow2d(g, x, y0 - len, x, y0, '#b5652a', 4);
    g.fillStyle = '#b5652a'; g.font = '700 14px "Be Vietnam Pro"'; g.textAlign = 'left';
    g.fillText(`A = ${s.A > 0 ? '+' : '−'}${fmt(Math.abs(s.A), 3)} J`, x + 10, y0 - len + 10);
  }
  // kích thước h
  const xd = ax + rout + 28;
  g.strokeStyle = INK2D; g.lineWidth = 1.2; g.beginPath(); g.moveTo(ax + rin, yP); g.lineTo(xd + 8, yP); g.moveTo(ax + rin, yb); g.lineTo(xd + 8, yb); g.moveTo(xd, yP); g.lineTo(xd, yb); g.stroke();
  g.fillStyle = INK2D; g.save(); g.translate(xd + 14, (yP + yb) / 2); g.rotate(-Math.PI / 2); g.font = '600 14px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(`h = ${fix(s.h)} cm`, 0, 0); g.restore();
  // bảng nhỏ
  g.font = '600 14px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillStyle = INK2D;
  const dU = firstLaw(s.A, s.Q);
  [`t = ${fix(toC(s.T), 0)} °C`, `p = ${sci(s.p, 5)} Pa`, `ΔU = A + Q = ${dU >= 0 ? '+' : '−'}${fmt(Math.abs(dU), 3)} J`].forEach((tx, i) => g.fillText(tx, 400, 70 + i * 24));
  tag2d(g, 1, ax - rout - 40, yTop + 40, ax - rout, yTop + 50);
  tag2d(g, 2, ax + rout + 70, yPt - 30, ax + rin - 4, yPt + 6);
  tag2d(g, 3, ax - 3 * k, yb - 40, ax - 1.5 * k, yb - 0.7 * k);
  tag2d(g, 4, 540, yb - 20, 530, yb + 10);
}

const html15 = `
<p class="lead">Nội năng của khí thay đổi khi nó <b>nhận (hay sinh) công</b> và <b>nhận (hay toả) nhiệt</b>. Định luật I nhiệt động lực học là
định luật bảo toàn năng lượng áp dụng cho hai cách đó.</p>

${keybox('Định luật I nhiệt động lực học', `
<div class="fx"><b>ΔU = A + Q</b></div>
<ul>
<li><b>ΔU</b> (J): độ biến thiên nội năng của vật.</li>
<li><b>A</b> (J): công vật <b>nhận</b> được. A &gt; 0: vật nhận công (bị nén); A &lt; 0: vật thực hiện công (giãn nở, đẩy pit-tông).</li>
<li><b>Q</b> (J): nhiệt lượng vật <b>nhận</b> được. Q &gt; 0: vật nhận nhiệt; Q &lt; 0: vật toả nhiệt.</li>
</ul>
<p>Quy tắc: <b>nhận thì dương, cho thì âm</b> — luôn xét theo vật đang xét (ở đây là khối khí).</p>`)}

<h3>Dữ kiện</h3>
<p>Xi lanh thẳng đứng, tiết diện trong <b>S = ${DE15.S} cm²</b>, pit-tông nhẹ trượt không ma sát; bên ngoài là khí quyển <b>1,00·10⁵ Pa</b>.
Khí cao <b>h₀ = ${fix(DE15.h0)} cm</b>, ở <b>${toC(DE15.T0)} °C</b>. Dây nung (3) trong khí được nối với joule kế (4) (hình 1.5).</p>
<ul>
<li>Cấp cho khí nhiệt lượng <b>${DE15.Qin} J</b>: khí giãn nở, đẩy pit-tông lên <b>${fix(s15.h - DE15.h0)} cm</b> ở áp suất không đổi.</li>
<li>Cho khí toả ra <b>${-DE15.Qout} J</b>: khí co lại, pit-tông hạ xuống.</li>
<li>Ấn pit-tông thật chậm từ ${fix(DE15.h0)} cm xuống ${fix(DE15.hIso)} cm, nhiệt độ khí không đổi.</li>
</ul>

${figure('fig15', '600/520', `<b>Hình 1.5.</b> Hình vẽ như trong đề, luôn khớp với mô hình 3D. (1) Xi lanh thuỷ tinh · (2) Pit-tông · (3) Dây nung · (4) Joule kế.`)}

${predict({
  q: `Cấp cho khí ${DE15.Qin} J. Khí đẩy pit-tông lên ${fix(s15.h - DE15.h0)} cm, chống lại áp suất khí quyển 1,00·10⁵ Pa. Nội năng của khí thay đổi bao nhiêu?`,
  options: [`Tăng ${fmt(s15.dU, 2)} J`, `Tăng ${fmt(DE15.Qin - s15.A, 2)} J`, `Giảm ${fmt(s15.dU, 2)} J`, `Tăng ${DE15.Qin} J`],
  answer: 'a', run: 'cap',
  explain: `Công khí sinh ra: |A| = pΔV = 1,00·10⁵ · ${DE15.S}·10⁻⁴ · ${fix((s15.h - DE15.h0) / 100, 2)} = ${fmt(-s15.A, 2)} J. Khí thực hiện công nên A = −${fmt(-s15.A, 2)} J; khí nhận nhiệt nên Q = +${DE15.Qin} J. ΔU = A + Q = −${fmt(-s15.A, 2)} + ${DE15.Qin} = +${fmt(s15.dU, 2)} J. Đáp án ${fmt(DE15.Qin - s15.A, 2)} J là lỗi lấy A dương.`,
})}

${tf({
  stem: 'Một lượng khí trong xi lanh nhận nhiệt lượng 500 J và đẩy pit-tông, thực hiện công 200 J.',
  items: [
    { s: 'Trong định luật I, công A của khối khí là +200 J.', a: false, why: 'Khí thực hiện công (đẩy pit-tông) nên A = −200 J. Bẫy hay gặp: sai dấu.' },
    { s: 'Nội năng của khí tăng 300 J.', a: true, why: `ΔU = A + Q = −200 + 500 = ${firstLaw(-200, 500)} J > 0.` },
    { s: 'Khi ấn pit-tông thật chậm để nhiệt độ khí không đổi, khí nhận công nhưng nội năng không đổi vì khí toả ra nhiệt lượng bằng công nhận được.', a: true, why: `Bấm "Ấn chậm" trên mô hình: A = +${fmt(s15i.A, 3)} J, Q = −${fmt(-s15i.Q, 3)} J, ΔU = 0.` },
    { s: 'Khí toả nhiệt thì nội năng của khí luôn giảm.', a: false, why: 'ΔU còn phụ thuộc A. Ví dụ khi ấn chậm ở trên, khí toả nhiệt nhưng ΔU = 0; nếu công nhận được lớn hơn nhiệt toả ra thì nội năng còn tăng.' },
  ],
})}

${teacher(`<p>Số liệu được chọn cho khí <b>đơn nguyên tử</b> (U = 3/2·nRT) để ba con số A, Q, ΔU và nhiệt độ trên nhiệt kế đều khớp nhau:
cấp ${DE15.Qin} J ở áp suất không đổi thì A = −${fmt(-s15.A, 2)} J, ΔU = +${fmt(s15.dU, 2)} J, khí nóng lên ${fix(toC(s15.T), 0)} °C. Học sinh chương 1 chỉ cần dùng ΔU = A + Q với đúng dấu.</p>
<p>Mũi tên đỏ/xanh ở thành xi lanh là dòng nhiệt (vào/ra), mũi tên cam trên pit-tông là công; chiều dài tỉ lệ độ lớn.</p>`)}
`;

// Nguồn → máy đo → dây nung → nguồn. Hai dây cấp và hồi đi ở hai làn riêng trên bàn.
function thermalCircuit(ctx, baseY, { title, unit, toLoad, fromLoad }) {
  const meter = meterBox({ title, unit, w: 1.05, h: 0.42, d: 0.53, posts: true });
  meter.obj.position.set(0.64, baseY, -0.84);
  const supply = meterBox({ title: 'NGUỒN', w: 1.04, h: 0.56, d: 0.61, posts: true });
  supply.obj.position.set(2.02, baseY, -0.81);
  supply.plus.position.x *= -1;
  supply.minus.position.x *= -1;

  const control = disc(0.064, 0.048, P.bakelite, { bevel: 0.012, seg: 20 });
  control.position.set(0.32, supply.h, 0.04); supply.obj.add(control);
  const mark = rbox(0.017, 0.006, 0.056, 0.003, P.alu, { edge: false });
  mark.position.set(0, 0.048, 0); control.add(mark);
  const lamp = glow('#ffc36a', 0.14);
  lamp.position.set(-0.33, supply.h + 0.02, 0.12); supply.obj.add(lamp);
  const lampBase = disc(0.027, 0.015, P.brass, { seg: 16 });
  lampBase.position.set(-0.33, supply.h, 0.12); supply.obj.add(lampBase);
  for (const x of [-0.22, -0.12, -0.02, 0.08]) {
    const vent = rbox(0.035, 0.004, 0.18, 0.002, 0x958e80, { edge: false });
    vent.position.set(x, supply.h + 0.001, -0.11); supply.obj.add(vent);
  }

  const y = baseY + 0.017;
  // Mỗi đầu dây ra ngang khỏi mặt máy rồi mới gập xuống sát bàn.
  const fanOut = (terminal, z) => {
    const tip = tipOf(terminal);
    return [tip, V3(tip.x, tip.y, z), V3(tip.x, y, z)];
  };
  const plus = fanOut(supply.plus, -0.23);
  const input = fanOut(meter.plus, -0.23);
  const output = fanOut(meter.minus, -0.21);
  const minus = fanOut(supply.minus, -0.19);
  const returnX = minus[2].x;
  const routes = [
    [[...plus, ...input.reverse()], P.wireRed],
    [[...output, ...toLoad], P.wireRed],
    [[...fromLoad, V3(returnX, y, 1.44), ...minus.reverse()], P.wireBlack],
  ];
  const dots = routes.map(([points, color]) => {
    const wire = routeWire(points, color, { r: 0.015, rad: 0.075 });
    ctx.add(wire, { pop: false });
    const flow = currentDots(wire.userData.curve, Math.ceil(wire.userData.curve.getLength() / 0.24));
    ctx.add(flow.obj, { pop: false });
    return flow;
  });
  ctx.add(meter.obj);
  ctx.add(supply.obj);
  let oldPower;
  return {
    meter,
    power(on) {
      if (oldPower === on) return;
      oldPower = on;
      supply.show(on ? 'BẬT' : 'TẮT');
      lamp.set(on ? 0.85 : 0);
      control.rotation.y = on ? -0.56 : 0.36;
    },
    update(dt, on) {
      for (const flow of dots) { flow.set(on); flow.update(dt, 0.56); }
    },
  };
}

function scene15(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  const CX = -0.98, CZ = 0.23, baseH = 0.19;
  const cyl = gasCyl({
    S: DE15.S, tubeCm: T15.tube, h0: DE15.h0, K: 0.104,
    rodCm: T15.rod, baseH, molR: 0.029, gauge: null,
  });
  cyl.obj.position.set(CX, B0, CZ);
  const glass = cyl.obj.children.find((part) => part.renderOrder === 3);
  const gasTint = cyl.obj.children.find((part) => part.renderOrder === 2);
  const { Rin, Rout, Y0, L, PT } = cyl;
  const cutGlass = cutLathe(
    [[Rin, Y0], [Rout, Y0], [Rout, Y0 + L], [Rin, Y0 + L], [Rin, Y0]],
    P.acrylic, { opacity: 0.21, shadow: false },
  );
  cutGlass.traverse((part) => {
    if (part.material) { part.material.depthWrite = false; part.renderOrder = 3; }
  });
  cyl.obj.add(cutGlass);
  // Gờ đỡ chân kính, vành miệng và pit-tông vẫn ở đúng cao độ khi đổi mặt cắt.
  const flanges = cyl.obj.children.filter((part) =>
    part !== glass && part.geometry?.type === 'LatheGeometry' &&
    (part.position.y === baseH || part.position.y === Y0 + L - 0.05));
  const cutFlanges = [[baseH, Rout + 0.05], [Y0 + L - 0.05, Rout + 0.035]].map(([y, r]) =>
    cutLathe([[Rin, y], [r, y], [r, y + 0.05], [Rin, y + 0.05], [Rin, y]], P.alu));
  cyl.obj.add(...cutFlanges);
  const fullPiston = cyl.piston.children.slice(0, 3);
  const pistonCut = new THREE.Group();
  const pistonR = Rin - 0.004;
  pistonCut.add(cutLathe(
    [[0, 0], [pistonR - 0.012, 0], [pistonR, 0.012], [pistonR, PT - 0.012], [pistonR - 0.012, PT], [0, PT]],
    P.steel, { capHex: 0xaab2b8 },
  ));
  for (const y of [PT * 0.3, PT * 0.7]) {
    pistonCut.add(cutLathe(
      [[pistonR - 0.009, y - 0.01], [pistonR + 0.006, y - 0.008],
        [pistonR + 0.006, y + 0.008], [pistonR - 0.009, y + 0.01], [pistonR - 0.009, y - 0.01]],
      P.bakelite,
    ));
  }
  cyl.piston.add(pistonCut);

  const coil = hcoil({ r: 0.16, h: 0.105, turns: 4, wire: 0.01, glowSize: 0.58 });
  coil.obj.position.set(0.012, Y0 + 0.028, 0.04);
  cyl.obj.add(coil.obj);
  // Hai sứ xuyên đáy đỡ điện trở và cách điện với mặt bích kim loại.
  for (const [i, z] of [-0.105, 0.19].entries()) {
    const x = 0.23;
    const insulator = disc(0.038, 0.05, P.ceramic, { seg: 18 });
    insulator.position.set(x, Y0, z);
    const end = coil.ends[i].clone().add(coil.obj.position);
    const y = Y0 + 0.055;
    const lead = routeWire([V3(x, y - 0.015, z), V3(x, y, z), V3(x, y, end.z), end], P.copper,
      { r: 0.009, rad: 0.019 });
    cyl.obj.add(insulator, lead);
  }
  const plate = decal('XI LANH · S = ' + fix(DE15.S, 0) + ' cm²', { h: 0.055, color: '#f4ecda' });
  plate.position.set(0, 0.095, cyl.baseR + 0.002); cyl.obj.add(plate);

  const red = post(P.wireRed, 0.74), black = post(P.wireBlack, 0.74);
  red.position.set(0.43, baseH, -0.24);
  black.position.set(0.47, baseH, 0.22);
  cyl.obj.add(red, black);
  const redTip = tipOf(red), blackTip = tipOf(black);
  const laneY = B0 + 0.017;
  const electric = thermalCircuit(ctx, B0, {
    title: 'JOULE KẾ', unit: 'J',
    toLoad: [
      V3(-0.26, laneY, -0.21), V3(-0.26, laneY, -0.65),
      V3(redTip.x, laneY, -0.65), V3(redTip.x, laneY, -0.15),
      V3(redTip.x, redTip.y + 0.085, -0.15),
      V3(redTip.x, redTip.y + 0.085, redTip.z), redTip,
    ],
    fromLoad: [
      blackTip, V3(blackTip.x, blackTip.y + 0.085, blackTip.z),
      V3(-0.30, blackTip.y + 0.085, blackTip.z), V3(-0.30, laneY, blackTip.z),
      V3(-0.30, laneY, 1.44),
    ],
  });
  ctx.add(cyl.obj, { pop: false });

  const tm = meterBox({ title: 'NHIỆT ĐỘ KHÍ', unit: '°C', w: 1.16, h: 0.38, d: 0.49 });
  tm.obj.position.set(-1.18, B0, 1.21); ctx.add(tm.obj);
  // Đầu dò xuyên chân buồng khí, dây tín hiệu tách khỏi mạch nung.
  const sensor = disc(0.026, 0.135, P.steel, { seg: 18 });
  sensor.position.set(-0.22, Y0, 0.15); cyl.obj.add(sensor);
  const pickup = V3(CX - 0.31, B0 + 0.085, CZ + 0.40);
  const cable = routeWire([
    pickup, V3(pickup.x, laneY, pickup.z + 0.14),
    V3(pickup.x, laneY, 0.91), V3(tm.obj.position.x, laneY, 0.91),
    V3(tm.obj.position.x, B0 + 0.11, tm.obj.position.z - tm.d / 2),
  ], 0x606976, { r: 0.012, rad: 0.045 });
  ctx.add(cable, { pop: false });

  const qIn = arrow(NM.hot, { r: 0.025, head: 0.095 });
  const qOut = arrow(NM.cold, { r: 0.025, head: 0.095 });
  const work = arrow(NM.work, { r: 0.025, head: 0.095 });
  const qInTag = readout('Q', V3(0, 0, 0), null, { color: '#a73525', h: 0.135, minChars: 1 });
  const qOutTag = readout('Q', V3(0, 0, 0), null, { color: '#2f6595', h: 0.135, minChars: 1 });
  const workTag = readout('A', V3(0, 0, 0), null, { color: '#915319', h: 0.135, minChars: 1 });
  for (const a of [qIn, qOut, work, qInTag.obj, qOutTag.obj, workTag.obj]) ctx.add(a, { pop: false });
  const columns = qColumns({
    items: [{ name: 'Q', color: NM.hot }, { name: 'A', color: NM.work }, { name: 'ΔU', color: 0x44796e }],
    max: DE15.Qin, H: 0.57, colW: 0.37, gap: 0.24, unit: 'J', title: 'Độ lớn',
  });
  columns.obj.position.set(1.44, B0, 1.22); ctx.add(columns.obj, { pop: false });
  const table = paperTable({ w: 2.66, d: 0.85, title: 'Định luật I · ΔU = A + Q' });
  table.obj.position.set(-0.99, 0.003, 2.42); ctx.add(table.obj, { pop: false });
  const stateTable = paperTable({ w: 2.18, d: 0.85, title: 'Trạng thái khối khí' });
  stateTable.obj.position.set(1.49, 0.003, 2.42); ctx.add(stateTable.obj, { pop: false });

  const fig = ctx.page.querySelector('#fig15');
  const initial = () => pistonHeat(DE15, 0);
  const sg = (v) => Math.abs(v) < 0.005 ? '0 J' : `${v > 0 ? '+' : '−'}${fmt(Math.abs(v), 3)} J`;
  const focus = V3(CX + 0.16, 1.04, CZ);
  const neutral = new THREE.Color(0xa7c6d7), warm = new THREE.Color(0xe48b6c), cool = new THREE.Color(0x629ccc);
  const up = V3(0, 1, 0), down = V3(0, -1, 0);
  const heatIn = V3(-0.44, 0.54, -0.72).normalize();
  const heatOut = V3(0.64, 0.17, 0.74).normalize();
  let s = initial(), mode = 'dau', joule = 0, powered = false, busy = false, cut = true;
  let lastFig = '', lastColumns = '';

  function setCut(on) {
    cut = on;
    for (const part of [glass, ...flanges, ...fullPiston]) part.visible = !on;
    for (const part of [cutGlass, ...cutFlanges, pistonCut]) part.visible = on;
  }

  function render() {
    cyl.setH(s.h);
    const dT = s.T - DE15.T0;
    gasTint.material.color.copy(neutral).lerp(dT >= 0 ? warm : cool, Math.min(1, Math.abs(dT) / 125));
    const dU = firstLaw(s.A, s.Q);

    // Nhiệt cấp đi lên từ phía đế. Nhiệt toả đi ra qua thành, khí vẫn ở trong xi lanh.
    qIn.visible = s.Q > 0.3;
    qOut.visible = s.Q < -0.3;
    qInTag.obj.visible = qIn.visible;
    qOutTag.obj.visible = qOut.visible;
    if (qIn.visible) {
      const length = 0.105 + Math.abs(s.Q) * 0.011;
      const tip = V3(CX + 0.21, B0 + Y0 + 0.29, CZ + 0.28);
      qIn.aim(tip.clone().addScaledVector(heatIn, -length), heatIn, length);
      qInTag.at(tip.clone().addScaledVector(heatIn, -length * 0.65).add(V3(0.17, 0.09, 0.05)));
    }
    if (qOut.visible) {
      const length = 0.105 + Math.abs(s.Q) * 0.011;
      const from = V3(CX + 0.17, B0 + Y0 + Math.min(s.h, 8) * cyl.K * 0.52, CZ + 0.30);
      qOut.aim(from, heatOut, length);
      qOutTag.at(from.clone().addScaledVector(heatOut, length).add(V3(0.10, 0.10, 0.01)));
    }
    work.visible = Math.abs(s.A) > 0.3;
    workTag.obj.visible = work.visible;
    if (work.visible) {
      const length = 0.105 + Math.abs(s.A) * 0.013;
      const grip = V3(CX + 0.13, B0 + cyl.handleY() + 0.01, CZ + 0.024);
      if (s.A > 0) work.aim(grip.clone().addScaledVector(up, length), down, length);
      else work.aim(V3(CX + 0.18, B0 + cyl.yOf(s.h) + PT + 0.01, CZ + 0.13), up, length);
      workTag.at(work.position.clone().add(V3(0.20, s.A > 0 ? -0.5 * length : 0.7 * length, 0.04)));
    }

    tm.show(fix(toC(s.T)));
    electric.meter.show(fmt(joule, 3));
    electric.power(powered);
    const values = [s.Q, s.A, dU];
    values.forEach((v, i) => columns.set(i, Math.abs(v)));
    const signed = values.map(sg);
    const signature = signed.join('|');
    if (signature !== lastColumns) {
      columns.draw({ text: signed });
      lastColumns = signature;
    }
    table.draw([
      ['Q · nhiệt lượng khí nhận', signed[0], s.Q < 0 ? '#2f6595' : '#a73525'],
      ['A · công khí nhận', signed[1], '#915319'],
      ['ΔU · biến thiên nội năng', signed[2], '#30675c'],
    ]);
    stateTable.draw([
      ['Chiều cao cột khí', `${fix(s.h)} cm`],
      ['Nhiệt độ khí', `${fix(toC(s.T), 0)} °C`],
      ['Áp suất', `${sci(s.p, 5)} Pa`],
    ]);
    const figKey = [mode, fix(s.h, 2), fix(toC(s.T), 0), sci(s.p, 5), signature].join('|');
    if (fig && figKey !== lastFig) {
      drawFig15(fig, s, mode);
      lastFig = figKey;
    }
  }

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    cyl.update(dt, 0.75 * Math.sqrt(s.T / DE15.T0));
    coil.update(dt);
    electric.update(dt, powered);
  });

  async function reset(ms = 650) {
    const a = s, oldJoule = joule;
    const end = initial();
    mode = 'dau';
    powered = false; coil.set(0);
    await ctx.tween(ms, (k) => {
      s = {
        h: a.h + (end.h - a.h) * k, T: a.T + (end.T - a.T) * k,
        p: a.p + (end.p - a.p) * k, A: a.A * (1 - k), Q: a.Q * (1 - k),
      };
      joule = oldJoule * (1 - k);
      render();
    });
  }

  async function run(kind, Q = 0, ms = 4400) {
    if (busy) return;
    busy = true; qSl.disable(true);
    shot(ctx, focus, { zoom: 0.52, hold: 0 });
    sfx.click();
    try {
      if (s.h !== DE15.h0 || s.Q) {
        ctx.status('<div class="st-op">Đưa khí về trạng thái đầu</div>So sánh các quá trình từ cùng chiều cao, nhiệt độ và áp suất ban đầu.');
        await reset(600);
        if (!ctx.alive) return;
      }
      mode = kind;
      qSl.set(0);
      powered = kind === 'nhan';
      coil.set(powered ? 1 : 0);
      render();
      ctx.status(kind === 'nhan'
        ? '<div class="st-op">Dây nung cấp nhiệt cho khí</div>Dòng điện làm dây nung nóng lên. Khí nhận nhiệt rồi giãn nở, đẩy pit-tông lên.'
        : kind === 'toa'
          ? '<div class="st-op">Khí truyền nhiệt ra môi trường</div>Khí lạnh đi. Áp suất khí quyển đẩy pit-tông xuống trong khi khí co lại.'
          : '<div class="st-op">Ấn pit-tông thật chậm</div>Khí nhận công và đồng thời toả nhiệt. Theo dõi nhiệt kế và hai cột A, Q.');
      if (powered) fx.toggle(true, { vol: 0.5 });
      await ctx.sleep(550);
      if (!ctx.alive) return;
      fx.slide({ dur: ms / 1000, f: kind === 'nhan' ? 750 : 570, vol: 0.55 });
      await ctx.tween(ms, (k) => {
        s = kind === 'nen'
          ? pistonIso(DE15, DE15.h0 + (DE15.hIso - DE15.h0) * k)
          : pistonHeat(DE15, Q * k);
        joule = powered ? Q * k : 0;
        if (kind !== 'nen') qSl.set(Math.round(s.Q));
        render();
      }, (k) => k);
      if (!ctx.alive) return;
      if (powered) fx.toggle(false, { vol: 0.5 });
      powered = false; coil.set(0); render();
      if (kind === 'nen') {
        qSl.set(0);
        ctx.status(`<div class="st-op">Ấn chậm, nhiệt độ không đổi · A = ${sg(s15i.A)}, Q = ${sg(s15i.Q)}</div>
          Khí nhận công nhưng toả ra môi trường đúng bằng chừng ấy nhiệt lượng nên <b>ΔU = 0</b>. Nhiệt kế giữ ${fix(toC(DE15.T0), 0)} °C.<br>
          Áp suất tăng lên ${sci(s15i.p, 5)} Pa nên phải ấn thêm lực F = (p − pₐ)S = ${fmt((s15i.p - DE15.p) * DE15.S * 1e-4, 3)} N.`);
      } else {
        const r = pistonHeat(DE15, Q);
        ctx.status(`<div class="st-op">${Q > 0 ? 'Nhận' : 'Toả'} nhiệt · Q = ${sg(r.Q)} → ΔU = ${sg(r.dU)}</div>
          Áp suất khí giữ bằng áp suất khí quyển. Pit-tông ${Q > 0 ? 'lên' : 'xuống'} ${fix(Math.abs(r.h - DE15.h0))} cm.<br>
          ${Q > 0 ? 'Khí đẩy pit-tông và thực hiện công' : 'Khí quyển đẩy pit-tông xuống và khí nhận công'} · A = ${sg(r.A)}.<br>
          ΔU = A + Q = <b>${sg(r.dU)}</b>. Nhiệt độ cuối là ${fix(toC(r.T), 0)} °C.`);
      }
      fx.pitchOf((s.T - s15c.T) / (s15.T - s15c.T), { vol: 0.45 });
      shot(ctx, focus, { zoom: 0.52, hold: 1500 });
    } finally {
      busy = false;
      if (ctx.alive) qSl.disable(false);
    }
  }

  const initialStatus = () => ctx.status(`<div class="st-op">Khí ${fix(DE15.h0)} cm, ${fix(toC(DE15.T0), 0)} °C, áp suất ${sci(DE15.p, 5)} Pa</div>
    Chọn cấp nhiệt, toả nhiệt hoặc ấn chậm. Đọc cả dấu và độ lớn của Q, A, ΔU trên các cột.`);
  const qSl = rangeCtl({ label: 'Q', min: DE15.Qout, max: DE15.Qin, step: 1, value: 0, unit: 'J', show: (v) => fix(v, 0), onInput: (v) => {
    if (busy) return;
    mode = v > 0 ? 'nhan' : v < 0 ? 'toa' : 'dau';
    s = pistonHeat(DE15, v); joule = Math.max(0, v);
    render();
    ctx.status(`<div class="st-op">Q = ${sg(v)} → A = ${sg(s.A)}, ΔU = ${sg(s.dU)}</div>
      Áp suất không đổi (pit-tông nhẹ, khí quyển 1,00·10⁵ Pa). A = −(2/5)Q, ΔU = (3/5)Q với khí đơn nguyên tử.`);
  } });
  ctx.runs.cap = () => run('nhan', DE15.Qin);
  ctx.controls([
    { label: ic('flame', `Cấp Q = +${fix(DE15.Qin, 0)} J`), primary: true, onClick: ctx.runs.cap },
    { label: ic('wave', `Toả ${fix(-DE15.Qout, 0)} J`), onClick: () => run('toa', DE15.Qout, 3600) },
    { label: ic('pushIn', `Ấn chậm ${fix(DE15.h0, 0)} → ${fix(DE15.hIso, 0)} cm`), onClick: () => run('nen') },
    { label: ic('rotate', 'Trạng thái đầu'), onClick: async () => {
      if (busy) return;
      busy = true; qSl.disable(true);
      sfx.click(); shot(ctx, focus, { zoom: 0.52, hold: 0 });
      try {
        qSl.set(0);
        await reset();
        if (!ctx.alive) return;
        initialStatus();
        shot(ctx, focus, { zoom: 0.52, hold: 1500 });
      } finally {
        busy = false;
        if (ctx.alive) qSl.disable(false);
      }
    } },
    qSl,
  ]);
  setCut(false);   // xi lanh thuỷ tinh trong suốt: không cần mặt cắt
  render();
  initialStatus();
}

export const page15 = {
  title: 'Định luật I nhiệt động lực học',
  caption: ['Hình 1.5. Xi lanh có dây nung: nhiệt lượng Q và công A', 'Cấp nhiệt, toả nhiệt hoặc ấn chậm; kéo Q để thử giá trị khác'],
  html: html15,
  scene: scene15,
};

/* ======================================================================
 * 1.6 · NHIỆT DUNG RIÊNG — THÍ NGHIỆM ĐO c
 * ====================================================================== */
const DE16 = { P: 40, m: 0.2, c: 4000, t: 300, t0: 25 };   // W, kg, J/(kg·K) (giá trị thật của chất lỏng), s, °C
const r16 = cRig({ ...DE16, loss: 0 }, DE16.t), r16L = cRig({ ...DE16, loss: 0.2 }, DE16.t);

function drawFig16(cv, st) {
  const W = 600, H = 400, g = fig2d(cv, W, H);
  g.strokeStyle = INK2D; g.fillStyle = INK2D; g.lineWidth = 2;
  // nhiệt lượng kế (mặt cắt)
  const cx = 170, yb = 360, rO = 95, rI = 70, h = 190, hI = 160;
  hatch2d(g, cx - rO, yb - h, 8, h, 'metal'); hatch2d(g, cx + rO - 8, yb - h, 8, h, 'metal'); hatch2d(g, cx - rO, yb - 8, 2 * rO, 8, 'metal');
  hatch2d(g, cx - rI, yb - 20 - hI, 6, hI, 'metal'); hatch2d(g, cx + rI - 6, yb - 20 - hI, 6, hI, 'metal'); hatch2d(g, cx - rI, yb - 26, 2 * rI, 6, 'metal');
  hatch2d(g, cx - 50, yb - 20, 100, 12, 'rubber');
  const lh = Math.min(hI - 10, 60 + st.m * 300);
  g.fillStyle = 'rgba(143,182,204,0.55)'; g.fillRect(cx - rI + 6, yb - 26 - lh, 2 * rI - 12, lh);
  hatch2d(g, cx - rO - 4, yb - h - 14, 2 * rO + 8, 14, 'rubber');
  // dây đốt
  g.strokeStyle = '#c8553d'; g.lineWidth = 2; g.beginPath();
  for (let i = 0; i <= 50; i++) { const x = cx - 40 + (i / 50) * 80, y = yb - 50 + Math.sin(i * 1.4) * 9; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.strokeStyle = INK2D; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(cx - 40, yb - 50); g.lineTo(cx - 40, yb - h - 40); g.lineTo(330, yb - h - 40); g.moveTo(cx + 40, yb - 50); g.lineTo(cx + 40, yb - h - 25); g.lineTo(330, yb - h - 25); g.stroke();
  // nhiệt kế
  g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 20, yb - 40); g.lineTo(cx + 20, yb - h - 60); g.stroke();
  g.fillStyle = '#3d4650'; g.fillRect(cx + 0, yb - h - 100, 80, 40); g.fillStyle = '#c4cfb0'; g.fillRect(cx + 6, yb - h - 94, 68, 26);
  g.fillStyle = '#1e2a1a'; g.font = '600 13px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(`${fix(st.temp)}°C`, cx + 40, yb - h - 76);
  // oát kế + nguồn
  const box = (x, y, w, t, v) => { g.fillStyle = '#3d4650'; g.fillRect(x, y, w, 56); g.fillStyle = '#c4cfb0'; g.fillRect(x + 8, y + 22, w - 16, 26); g.fillStyle = '#efe6d2'; g.font = '700 11px "Be Vietnam Pro"'; g.fillText(t, x + w / 2, y + 15); g.fillStyle = '#1e2a1a'; g.font = '600 13px "JetBrains Mono"'; g.fillText(v, x + w / 2, y + 40); };
  box(330, yb - h - 66, 110, 'OÁT KẾ', `${fix(st.P)} W`);
  box(470, yb - h - 66, 110, 'NGUỒN', 'ON');
  g.strokeStyle = INK2D; g.lineWidth = 1.5; g.beginPath(); g.moveTo(440, yb - h - 40); g.lineTo(470, yb - h - 40); g.moveTo(440, yb - h - 25); g.lineTo(470, yb - h - 25); g.stroke();
  box(400, yb - 100, 120, 'ĐỒNG HỒ', `${fix(st.time, 0)} s`);
  box(400, yb - 30 - 10, 120, 'CÂN (đã trừ bì)', `${fix(st.m * 1000)} g`);
  g.textBaseline = 'alphabetic';
  tag2d(g, 1, cx - rO - 25, yb - h + 30, cx - rO + 4, yb - h + 40);
  tag2d(g, 2, cx - 75, yb - 80, cx - 30, yb - 52);
  tag2d(g, 3, cx + 110, yb - h - 120, cx + 70, yb - h - 98);
  tag2d(g, 4, 385, yb - h - 90, 360, yb - h - 66);
  tag2d(g, 5, 545, yb - 120, 520, yb - 100);
  tag2d(g, 6, 545, yb - 52, 520, yb - 40);
}

const html16 = `
<p class="lead"><b>Nhiệt dung riêng c</b> của một chất là nhiệt lượng cần truyền cho <b>1 kg</b> chất đó để nhiệt độ <b>tăng thêm 1 K (1 °C)</b>.
Đơn vị: J/(kg·K). Nước có c rất lớn (4200 J/(kg·K)) nên hấp thụ hay toả nhiều nhiệt mà nhiệt độ thay đổi ít — vì thế nước được dùng
làm chất làm mát động cơ, túi chườm; khí hậu ven biển ôn hoà hơn trong lục địa.</p>

${keybox('Nhiệt lượng làm thay đổi nhiệt độ', `
<div class="fx"><b>Q = mcΔT = mc(t₂ − t₁)</b></div>
<p>m (kg), c (J/(kg·K)), ΔT (K hoặc °C). Q &gt; 0: vật thu nhiệt; Q &lt; 0: vật toả nhiệt.</p>
<p>Đo bằng điện năng: dụng cụ có công suất P chạy trong thời gian t cấp <b>Q = Pt</b>, nên <b>c = Pt / (mΔT)</b>.</p>`)}

<p><b>Ví dụ.</b> Đun 2 kg nước từ 25 °C đến 100 °C, c = 4200 J/(kg·K).</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Q = mcΔT = 2 · 4200 · (100 − 25) = <b>${fmt(heatQ(2, C_WATER, 75) / 1000, 3)} kJ</b></div>
</div>
<p><b>Nhớ đổi đơn vị:</b> g → kg · lít nước → kg (1 L ≈ 1 kg) · phút → giây · kJ → J.</p>

<h3>Thí nghiệm đo c</h3>
<p>Dụng cụ (hình 1.6): (1) nhiệt lượng kế có vỏ cách nhiệt, nắp và que khuấy; (2) dây đốt; (3) nhiệt kế điện tử; (4) oát kế nối với nguồn;
(5) đồng hồ bấm giây; (6) cân điện tử (đã trừ khối lượng bình).</p>
<p><b>Dữ kiện</b>: oát kế chỉ <b>${fix(DE16.P)} W</b>, chất lỏng nặng <b>${fix(DE16.m * 1000, 0)} g</b>, đun trong <b>${DE16.t} s</b>, vừa đun vừa khuấy.
Nhiệt độ tăng từ ${DE16.t0} °C lên ${fix(DE16.t0 + r16.dT)} °C. Bỏ qua nhiệt lượng do nhiệt lượng kế hấp thụ.</p>

${figure('fig16', '600/400', '<b>Hình 1.6.</b> Sơ đồ thí nghiệm như trong đề, số trên các dụng cụ khớp với mô hình 3D.')}

<div class="sol"><div class="sol-h">Kết quả</div>
<div>c = Pt/(mΔT) = (${fix(DE16.P)} · ${DE16.t}) / (${fix(DE16.m, 1)} · ${fix(r16.dT)}) = <b>${fmt(r16.cMeas, 2)} J/(kg·K)</b></div>
</div>
<p><b>Sai số</b>: một phần nhiệt thất thoát ra môi trường nên nhiệt độ tăng ít hơn; khi tính theo điện năng cấp vào, giá trị c đo được
thường <b>lớn hơn</b> giá trị thật.</p>

${predict({
  q: 'Bật hao phí 20 % (một phần năm điện năng thất thoát ra ngoài). Giá trị c tính bằng Pt/(mΔT) so với 4000 J/(kg·K) sẽ thế nào?',
  options: ['Lớn hơn', 'Nhỏ hơn', 'Bằng, vì P và t không đổi', 'Không tính được'],
  answer: 'a', run: 'haophi',
  explain: `Chỉ 80 % điện năng làm nóng chất lỏng nên ΔT chỉ còn ${fix(r16L.dT)} °C. Thay vào công thức (vẫn dùng toàn bộ Pt): c = ${fix(DE16.P)}·${DE16.t}/(${fix(DE16.m, 1)}·${fix(r16L.dT)}) = ${fmt(r16L.cMeas, 2)} J/(kg·K) — lớn hơn giá trị thật.`,
})}

${tf({
  stem: `Với thí nghiệm trên (bỏ qua hao phí): oát kế ${fix(DE16.P)} W, ${fix(DE16.m * 1000, 0)} g chất lỏng, đun ${DE16.t} s.`,
  items: [
    { s: `Sau ${DE16.t} s nhiệt độ chất lỏng tăng thêm ${fix(r16.dT + 273, 0)} K.`, a: false, why: `ΔT = Δt = ${fix(r16.dT)} K. Không cộng 273 cho độ tăng nhiệt độ.` },
    { s: `Nhiệt dung riêng của chất lỏng đo được là ${fmt(r16.cMeas, 2)} J/(kg·K).`, a: true, why: `c = Pt/(mΔT) = ${fix(DE16.P * DE16.t, 0)} / (${fix(DE16.m, 1)}·${fix(r16.dT)}) = ${fmt(r16.cMeas, 2)}.` },
    { s: 'Nếu dùng khối lượng chất lỏng gấp đôi (cùng P và t) thì giá trị c đo được giảm một nửa.', a: false, why: 'm gấp đôi thì ΔT giảm một nửa; tích mΔT không đổi nên c đo được không đổi. c là đặc trưng của chất.' },
    { s: 'Nhiệt thất thoát ra môi trường làm giá trị c tính theo điện năng lớn hơn giá trị thật.', a: true, why: 'ΔT nhỏ hơn mức đáng lẽ đạt được, mà Pt vẫn tính đủ → c = Pt/(mΔT) lớn hơn.' },
  ],
})}

${teacher(`<p>Chất lỏng trong đề có c thật = ${DE16.c} J/(kg·K) (số do đề cho, không phải bảng tra). Kéo các thanh P, m, hao phí rồi bấm ▶ để thấy:
P, m thay đổi thì ΔT đổi nhưng c đo được không đổi; chỉ hao phí làm c đo được lệch lên.</p>`)}
`;

function scene16(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  const st = { P: DE16.P, m: DE16.m, loss: 0, time: 0, temp: DE16.t0 };
  const CX = -1.02, CZ = 0.29;
  const bal = scaleBal({ w: 1.51, d: 1.54 });
  bal.obj.position.set(CX, B0, CZ);
  ctx.add(bal.obj);

  const vessel = new THREE.Group();
  vessel.position.set(CX, B0 + bal.topY, CZ + bal.panZ);
  const dims = { R: 0.62, H: 1.03, Ri: 0.49, Hi: 0.84, K: 0.105 };
  const cutCal = calorimeter({ ...dims, cut: true });
  const closedCal = calorimeter({ ...dims, cut: false });
  vessel.add(cutCal.obj, closedCal.obj);
  const { H, yIn, holeA } = cutCal;
  const coil = hcoil({ r: 0.164, h: 0.103, turns: 4, wire: 0.01, glowSize: 0.61 });
  coil.obj.position.set(0.065, yIn + 0.026, 0.062);
  vessel.add(coil.obj);

  // Bạc dẫn hướng ôm que khuấy và đầu dò. Hai chân sứ luồn cọc điện qua nắp.
  function bushing(x, z, r, hex) {
    const collar = ringSolid(r * 0.48, r, 0.037, hex);
    collar.position.set(x, H + 0.074, z);
    vessel.add(collar);
  }
  bushing(holeA.x, holeA.z, 0.031, P.steel);
  bushing(cutCal.stirrer.position.x, cutCal.stirrer.position.z, 0.034, P.steel);
  const red = post(P.wireRed, 0.72), black = post(P.wireBlack, 0.72);
  const terminals = [[red, -0.045, -0.42, 0], [black, 0.396, -0.20, 1]];
  for (const [terminal, x, z, end] of terminals) {
    bushing(x, z, 0.046, P.ceramic);
    terminal.position.set(x, H + 0.111, z);
    vessel.add(terminal);
    const e = coil.ends[end].clone().add(coil.obj.position);
    const floor = yIn + 0.022 + end * 0.012;
    vessel.add(routeWire([
      V3(x, H + 0.11, z), V3(x, floor, z),
      V3(e.x + (end ? 0.038 : -0.055), floor, z),
      V3(e.x + (end ? 0.038 : -0.055), floor, e.z), e,
    ], P.copper, { r: 0.009, rad: 0.025 }));
  }
  const pen = probeThermo({ L: H + 0.085 - (yIn + 0.092) });
  pen.obj.position.set(holeA.x, yIn + 0.092, holeA.z);
  vessel.add(pen.obj);

  const redTip = tipOf(red), blackTip = tipOf(black);
  const laneY = B0 + 0.017;
  const redBack = -0.70, blackSide = -0.16;
  const shellBack = vessel.position.z - 0.632, shellSide = CX + 0.615;
  const belowClips = vessel.position.y + 0.12;
  // Kẹp giữ dây ở sau vỏ và bên phải cân. Mỗi dây đi xuống tới bàn rồi mới đổi làn.
  for (const [x, z, rotation] of [[-0.045, -0.614, 0], [0.584, -0.20, Math.PI / 2]]) {
    for (const y of [0.20, 0.76]) {
      const clip = rbox(0.085, 0.037, 0.076, 0.014, P.bakelite);
      clip.rotation.y = rotation; clip.position.set(x, y, z);
      vessel.add(clip);
    }
  }
  const electric = thermalCircuit(ctx, B0, {
    title: 'OÁT KẾ', unit: 'W',
    toLoad: [
      V3(-0.14, laneY, -0.21), V3(-0.14, laneY, redBack),
      V3(redTip.x, laneY, redBack), V3(redTip.x, belowClips, redBack),
      V3(redTip.x, belowClips, shellBack), V3(redTip.x, redTip.y + 0.085, shellBack),
      V3(redTip.x, redTip.y + 0.085, redTip.z), redTip,
    ],
    fromLoad: [
      blackTip, V3(blackTip.x, blackTip.y + 0.085, blackTip.z),
      V3(shellSide, blackTip.y + 0.085, blackTip.z), V3(shellSide, belowClips, blackTip.z),
      V3(blackSide, belowClips, blackTip.z), V3(blackSide, laneY, blackTip.z), V3(blackSide, laneY, 1.44),
    ],
  });
  ctx.add(vessel, { pop: false });

  const clock = meterBox({ title: 'ĐỒNG HỒ', unit: 's', w: 1.13, h: 0.38, d: 0.58 });
  for (const [x, color] of [[-0.30, P.wireRed], [0.30, P.bakelite]]) {
    const button = rbox(0.19, 0.032, 0.13, 0.014, color);
    button.position.set(x, clock.h, 0.10); clock.obj.add(button);
  }
  clock.obj.position.set(1.47, B0, 0.70); ctx.add(clock.obj);

  const losses = [-0.92, -0.56, 1.00].map((angle, i) => {
    const x = Math.sin(angle), z = Math.cos(angle);
    const plume = puffs(9, { color: '#e38957', size: 0.20, rise: 0.26 });
    plume.obj.position.set(CX + x * 0.69, B0 + bal.topY + 0.36 + i * 0.10, vessel.position.z + z * 0.69);
    ctx.add(plume.obj, { pop: false });
    return { plume, wind: x * 0.26 };
  });

  const plot = paperGraph({
    w: 2.59, d: 0.88, x: [0, DE16.t, 60, 'τ (s)'], y: [0, 45, 15, 'Δt (°C)'],
    title: 'Độ tăng nhiệt độ', xFmt: (v) => fix(v, 0), yFmt: (v) => fix(v, 0),
  });
  plot.obj.position.set(-1.00, 0.003, 2.42); ctx.add(plot.obj, { pop: false });
  const table = paperTable({ w: 2.26, d: 0.88, title: 'Tính c từ số đọc' });
  table.obj.position.set(1.48, 0.003, 2.42); ctx.add(table.obj, { pop: false });
  const fig = ctx.page.querySelector('#fig16');
  const focus = V3(CX + 0.17, 0.98, CZ);
  let cut = true, heating = false, busy = false;
  let figKey = '', plotKey = '', lastTick = 0;
  closedCal.obj.visible = false;

  function render() {
    const cfg = { P: st.P, m: st.m, c: DE16.c, loss: st.loss };
    const r = cRig(cfg, st.time);
    st.temp = DE16.t0 + r.dT;
    pen.show(`${fix(st.temp)} °C`);
    electric.meter.show(fix(st.P));
    electric.power(heating);
    clock.show(fix(st.time, 0));
    bal.show(`${fix(st.m * 1000)} g`);
    const color = waterColor(st.temp);
    for (const cal of [cutCal, closedCal]) {
      if (cal.ml !== st.m * 1000) cal.setMl(st.m * 1000);
      cal.setColor(color);
    }

    const time = fix(st.time, 0);
    const power = `${fix(st.P)} W`, mass = `${fix(st.m, 3)} kg`, rise = `${fix(r.dT)} °C`;
    const key = [time, power, mass, rise, st.loss].join('|');
    if (key !== plotKey) {
      const predicted = cRig(cfg, DE16.t);
      // Với P và tỉ lệ hao phí cố định, cRig cho đoạn thẳng qua gốc.
      plot.draw({
        series: [
          { pts: [[0, 0], [DE16.t, predicted.dT]], color: '#877b6a', width: 3, dash: [11, 9] },
          { pts: [[0, 0], [st.time, r.dT]], color: '#bc4632', width: 7 },
        ],
        point: st.time > 0 ? { x: st.time, y: r.dT } : null,
        note: st.time > 0 ? `Δt = ${rise}` : '',
      }, !heating || st.time === 0);
      plotKey = key;
    }
    table.draw([
      ['P · oát kế', power],
      ['τ · đồng hồ', `${time} s`],
      ['E = P·τ', `${fmt(r.E, 3)} J`, '#80531c'],
      ['m · cân đã trừ bì', mass],
      ['Δt · nhiệt kế', rise, '#a73525'],
      ['c = E/(m·Δt)', st.time > 0 ? `${fmt(r.cMeas, 3)} J/(kg·K)` : '—', '#24466e'],
    ]);
    const nextFig = [time, power, mass, fix(st.temp)].join('|');
    if (fig && nextFig !== figKey) {
      drawFig16(fig, st);
      figKey = nextFig;
    }
    return r;
  }

  ctx.onFrame((dt, t) => {
    dt = Math.min(0.05, dt);
    coil.update(dt);
    electric.update(dt, heating);
    const stroke = heating ? 0.34 * (1 - Math.cos(t * 5.6)) : 0;
    cutCal.stir(stroke); closedCal.stir(stroke);
    for (const { plume, wind } of losses) {
      plume.update(dt, heating ? (st.loss / 0.3) * (st.P / 60) * coil.level * 0.95 : 0, wind);
    }
  });

  const initialStatus = () => ctx.status(`<div class="st-op">Chất lỏng ${fix(st.m * 1000, 0)} g ở ${fix(DE16.t0, 0)} °C, oát kế ${fix(st.P)} W</div>
    Bấm Đun để đo trong ${fix(DE16.t, 0)} s theo thời gian thực. Đọc oát kế, đồng hồ, cân và nhiệt kế rồi tính c từ bảng số.`);
  function updateSetup() {
    st.time = 0;
    render();
    ctx.status(`<div class="st-op">Chuẩn bị đo · ${fix(st.m * 1000, 0)} g, ${fix(st.P, 0)} W, hao phí ${fix(st.loss * 100, 0)} %</div>
      Nét đứt trên giấy cho biết độ tăng nhiệt độ dự kiến. Nét đỏ xuất hiện khi bắt đầu đo.`);
  }

  async function run() {
    if (busy) return;
    busy = true;
    for (const slider of sliders) slider.disable(true);
    st.time = 0; lastTick = 0;
    heating = true;
    coil.set(0.45 + 0.55 * st.P / 60);
    shot(ctx, focus, { zoom: 0.53, hold: 0 });
    fx.toggle(true, { vol: 0.55 });
    render();
    ctx.status(`<div class="st-op">Đang đun · điện năng làm nóng chất lỏng</div>
      Theo dõi chấm vàng dọc mạch, dây nung đỏ lên, que khuấy chuyển động và số chỉ nhiệt kế.
      ${st.loss > 0.001 ? 'Quầng cam ngoài thành biểu diễn nhiệt thoát ra môi trường.' : ''}`);
    try {
      await ctx.sleep(640);
      if (!ctx.alive) return;
      await ctx.tween(DE16.t * 1000, (k) => {
        st.time = DE16.t * k;
        const tick = Math.floor(st.time / 60);
        if (tick > lastTick && tick < DE16.t / 60) fx.tick({ vol: 0.45 });
        lastTick = tick;
        render();
      }, (k) => k);
      if (!ctx.alive) return;
      heating = false; coil.set(0);
      const r = render();
      plot.flush();
      fx.toggle(false, { vol: 0.55 });
      shot(ctx, focus, { zoom: 0.53, hold: 1500 });
      ctx.status(`<div class="st-op">Đã đo ${fix(DE16.t, 0)} s · Δt = ${fix(r.dT)} °C</div>
        Dùng điện năng P·τ, khối lượng m và độ tăng nhiệt độ trên giấy để tính c.`);
      ctx.info('Kết quả đo', `Điện năng cấp E = Pτ = ${fix(st.P)} · ${fix(DE16.t, 0)} = ${fmt(r.E, 3)} J. Δt = <b>${fix(r.dT)} °C</b>.<br>
        c = E/(mΔt) = ${fmt(r.E, 3)} / (${fix(st.m, 2)} · ${fix(r.dT)}) = <b>${fmt(r.cMeas, 3)} J/(kg·K)</b>.<br>
        ${st.loss > 0.001
          ? `Lớn hơn giá trị thật ${fmt(DE16.c, 3)} J/(kg·K) khoảng ${fix(r.err * 100, 0)} % vì ${fix(st.loss * 100, 0)} % nhiệt thất thoát.`
          : `Đúng bằng giá trị thật ${fmt(DE16.c, 3)} J/(kg·K) khi bỏ qua hao phí.`}`);
    } finally {
      busy = false;
      if (ctx.alive) for (const slider of sliders) slider.disable(false);
    }
  }

  const pSl = rangeCtl({ label: 'P', min: 20, max: 60, step: 1, value: DE16.P, unit: 'W', show: (v) => fix(v, 0), onInput: (v) => {
    if (busy) return;
    st.P = v; updateSetup();
  } });
  const mSl = rangeCtl({ label: 'm', min: 100, max: 300, step: 10, value: DE16.m * 1000, unit: 'g', show: (v) => fix(v, 0), onInput: (v) => {
    if (busy) return;
    st.m = v / 1000; updateSetup();
  } });
  const lSl = rangeCtl({ label: 'hao phí', min: 0, max: 30, step: 1, value: 0, unit: '%', show: (v) => fix(v, 0), onInput: (v) => {
    if (busy) return;
    st.loss = v / 100; updateSetup();
  } });
  const sliders = [pSl, mSl, lSl];
  function restore(loss) {
    Object.assign(st, { P: DE16.P, m: DE16.m, loss, time: 0 });
    pSl.set(DE16.P); mSl.set(DE16.m * 1000); lSl.set(loss * 100);
    render();
  }
  ctx.runs.haophi = () => {
    if (busy) return;
    restore(0.2);
    return run();
  };
  ctx.controls([
    { label: ic('flame', `Đun ${fix(DE16.t, 0)} s`), primary: true, onClick: run },
    { label: ic('rotate', 'Đúng dữ kiện đề'), onClick: () => {
      if (busy) return;
      restore(0); fx.click({ vol: 0.45 }); initialStatus();
      shot(ctx, focus, { zoom: 0.53, hold: 1500 });
    } },
    { label: ic('layers', 'Mặt cắt: bật'), onClick: (b) => {
      if (busy) return;
      cut = !cut;
      cutCal.obj.visible = cut; closedCal.obj.visible = !cut;
      b.innerHTML = ic('layers', `Mặt cắt: ${cut ? 'bật' : 'tắt'}`);
      sfx.click();
      shot(ctx, focus, { zoom: 0.53, hold: 1500 });
    } },
    ...sliders,
  ]);
  render();
  initialStatus();
}

export const page16 = {
  title: 'Nhiệt dung riêng – đo c',
  caption: ['Hình 1.6. Đo nhiệt dung riêng bằng nhiệt lượng kế và oát kế', 'Bấm đun; đổi P, m, hao phí rồi đun lại'],
  html: html16,
  scene: scene16,
};
