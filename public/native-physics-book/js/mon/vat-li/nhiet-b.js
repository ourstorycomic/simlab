// Chương 1 — Vật lí nhiệt · trang 1.3 (nhiệt độ, thang Celsius – Kelvin) và 1.4 (nội năng, hai cách làm thay đổi nội năng).
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, toK, toC, pumpWork, pumpHeat } from './vl-core.js';
import { P, bench, solid, rbox, disc, decal, glow, routeWire, post, tipOf, shot } from './mem-kit.js';
import { V3, NM, glassBeaker, glassThermo, waterColor, iceCube, hotplate, boilBubbles, steam,
  paperCard, paperTable, bikePump, cutLathe, ringSolid, probeThermo, meterBox, hcoil, molCloud,
  qColumns, sfx, sfxK } from './nhiet-mem.js';
import { ic } from './icons.js';
import { barsHTML, kvHTML, linesHTML, colsSVG } from '../../engine/fig-dom.js';
import { rangeCtl } from './vl-ui.js';

/* ======================================================================
 * 1.3 · NHIỆT ĐỘ — THANG CELSIUS VÀ KELVIN
 * ====================================================================== */
const DE13 = { t1: 27, t2: 87 };              // Dạng 3: nước nóng từ 27 °C lên 87 °C
const r13 = { T1: toK(DE13.t1), dT: toK(DE13.t2) - toK(DE13.t1) };

const html13 = `
<p class="lead"><b>Nhiệt độ</b> đặc trưng cho mức độ chuyển động nhiệt của phân tử (độ "nóng – lạnh" của vật).
Nhiệt tự truyền từ vật nhiệt độ <b>cao</b> sang vật nhiệt độ <b>thấp</b> cho đến khi hai vật có cùng nhiệt độ: <b>cân bằng nhiệt</b>.
Nhờ vậy bầu nhiệt kế nhúng vào cốc sẽ nhận đúng nhiệt độ của nước.</p>

<h3>Hai thang nhiệt độ</h3>
<ul>
<li><b>Thang Celsius (°C)</b>: 0 °C là nhiệt độ nóng chảy của nước đá tinh khiết; 100 °C là nhiệt độ sôi của nước ở áp suất 1 atm.</li>
<li><b>Thang Kelvin (K)</b> — thang nhiệt độ tuyệt đối, đơn vị SI. 0 K là <b>nhiệt độ không tuyệt đối</b>: động năng chuyển động nhiệt của
phân tử nhỏ nhất; không có nhiệt độ thấp hơn 0 K và không đạt được 0 K trong thực tế. <b>Độ chia 1 K bằng độ chia 1 °C.</b></li>
</ul>

${keybox('Đổi nhiệt độ', `
<div class="fx"><b>T = t + 273</b></div><span class="fx-note">T: K; t: °C</span>
<p>Độ biến thiên nhiệt độ như nhau trên hai thang: <b>ΔT = Δt</b>. Chỉ cộng 273 khi cần <b>giá trị</b> nhiệt độ tuyệt đối,
không cộng cho <b>độ tăng</b> nhiệt độ.</p>`)}

<h3>Nhiệt kế</h3>
<p>Nhiệt kế hoạt động dựa trên một đại lượng thay đổi theo nhiệt độ: sự nở vì nhiệt của chất lỏng (nhiệt kế thuỷ ngân, rượu — như ba nhiệt kế
trong hình), điện trở hoặc suất điện động nhiệt điện (nhiệt kế điện tử, cặp nhiệt điện), bức xạ hồng ngoại (nhiệt kế đo trán).
Trong mô hình, bầu (1) chứa chất lỏng màu; chất lỏng nở ra, dâng lên trong mao quản (2); bảng chia (3) ghi cả hai thang °C và K.</p>

<h3>Dữ kiện</h3>
<p>Cốc giữa chứa nước ở <b>${DE13.t1} °C</b>, được đun nóng lên <b>${DE13.t2} °C</b>. Cốc trái: nước đá đang tan. Cốc phải: nước đang sôi (1 atm).</p>

${predict({
  q: `Đun cốc giữa từ ${DE13.t1} °C lên ${DE13.t2} °C. Đọc trên thang Kelvin, nhiệt độ ban đầu và độ tăng nhiệt độ là bao nhiêu?`,
  options: ['300 K và 60 K', '300 K và 333 K', '27 K và 60 K', '300 K và 360 K'],
  answer: 'a', run: 'dun',
  explain: `T₁ = ${DE13.t1} + 273 = ${r13.T1} K. Độ tăng: ΔT = Δt = ${DE13.t2} − ${DE13.t1} = ${r13.dT} K — cột chất lỏng dâng thêm cùng một số độ chia trên cả hai thang. Đáp án 333 K là lỗi cộng 273 cho độ biến thiên.`,
})}

${tf({
  stem: `Nước trong cốc được đun nóng từ ${DE13.t1} °C lên ${DE13.t2} °C.`,
  items: [
    { s: `Nhiệt độ ban đầu của nước theo thang Kelvin là ${r13.T1} K.`, a: true, why: `T₁ = t₁ + 273 = ${DE13.t1} + 273 = ${r13.T1} K.` },
    { s: `Độ tăng nhiệt độ của nước theo thang Kelvin là ${r13.dT + 273} K.`, a: false, why: `ΔT = Δt = ${r13.dT} K. Không cộng 273 cho độ biến thiên — bẫy hay gặp.` },
    { s: '0 K là nhiệt độ thấp nhất có thể có và không đạt được trong thực tế.', a: true, why: 'Không có nhiệt độ thấp hơn 0 K; 0 K không đạt được.' },
    { s: 'Ở 0 °C các phân tử nước ngừng chuyển động nhiệt.', a: false, why: 'Ở 0 °C = 273 K phân tử vẫn chuyển động. Động năng chuyển động nhiệt chỉ nhỏ nhất ở 0 K.' },
  ],
})}

${teacher(`<p>Ba nhiệt kế giống nhau, bảng chia ghi song song °C (trái) và K (phải). Cho học sinh đọc cả hai số ở cốc nước đá và cốc nước sôi trước,
rồi tự đổi cho cốc giữa. Trục nhiệt độ tuyệt đối in phía trước cho thấy 0 K = −273 °C nằm rất xa bên trái các mốc quen thuộc.</p>`)}
`;

function scene13(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  const temps = [0, DE13.t1, 100];
  const titles = ['NƯỚC ĐÁ ĐANG TAN', 'ĐUN CỐC GIỮA', 'NƯỚC SÔI · 1 atm'];
  const z = 0.12;
  const K = 0.145;
  const volume = Math.PI * 2.8 ** 2 * 4.5;
  const stations = [-1.43, 0, 1.43].map((x, i) => {
    const plate = i ? hotplate({ w: 1.14, d: 1.02, h: 0.17, title: titles[i], glowK: 0.3 }) : null;
    if (plate) {
      plate.obj.position.set(x, B0, z); ctx.add(plate.obj);
      plate.set(i === 2 ? 0.92 : 0);
    } else {
      const tray = new THREE.Group();
      tray.add(rbox(1.1, 0.07, 1, 0.05, P.wood));
      const pad = rbox(0.92, 0.07, 0.91, 0.035, 0x879ba1);
      pad.position.y = 0.07; tray.add(pad);
      const seat = disc(0.454, 0.019, P.alu, { y0: 0.14, bevel: 0.007 });
      tray.add(seat);
      const label = decal(titles[i], { h: 0.052, color: '#fff4dc', weight: 800 });
      label.position.set(0, 0.035, 0.502); tray.add(label);
      tray.position.set(x, B0, z); ctx.add(tray);
    }

    const cup = glassBeaker({ R: 2.8 * K + 0.018, H: 6 * K, K, maxMl: 100 });
    const foot = B0 + (plate ? plate.topY + 0.006 : 0.159);
    cup.obj.position.set(x, foot, z);
    cup.setMl(volume);
    cup.setColor(waterColor(temps[i]));
    ctx.add(cup.obj, { pop: false });

    const thermometer = glassThermo({ L: 1.42, y0b: 0.26, w: 0.57 });
    const bulbY = foot + 0.23;
    const thermometerZ = z - 0.09;
    thermometer.obj.position.set(x, bulbY, thermometerZ);
    thermometer.set(temps[i], true);
    ctx.add(thermometer.obj, { pop: false });

    // Giá kẹp đặt sau cốc, tay kẹp vòng ra sau bảng để chừa mặt vạch chia.
    const stand = new THREE.Group();
    stand.position.set(x + 0.36, B0, z - 0.68);
    stand.add(rbox(0.54, 0.06, 0.30, 0.035, P.bakelite));
    const gripY = bulbY - B0 + 0.93;
    const upright = disc(0.028, gripY + 0.13, P.steel, { seg: 20, y0: 0.06 });
    upright.position.x = 0.09; stand.add(upright);
    const boss = rbox(0.115, 0.11, 0.12, 0.024, P.yoke);
    boss.position.set(0.09, gripY - 0.055, 0); stand.add(boss);
    const arm = routeWire([V3(0.09, gripY, 0), V3(-0.36, gripY, 0),
      V3(-0.36, gripY, 0.54)], P.steel, { r: 0.018, rad: 0.08 });
    stand.add(arm);
    const jaw = rbox(0.15, 0.08, 0.09, 0.022, P.brass);
    jaw.position.set(-0.36, gripY - 0.04, 0.515); stand.add(jaw);
    const screw = disc(0.04, 0.033, P.bakelite, { seg: 16 });
    screw.rotation.x = -Math.PI / 2;
    screw.position.set(0.09, gripY, -0.057); stand.add(screw);
    ctx.add(stand);
    return { cup, plate, thermometer };
  });

  const ice = [[-0.19, 0.09, 0.32], [0.14, 0.16, 1.17], [0.12, -0.22, 2.2], [-0.17, -0.16, 0.86]]
    .map(([x, z, turn], i) => {
      const cube = iceCube(1.5 * K);
      cube.position.set(x, stations[0].cup.topY() - 0.2 * K, z);
      cube.rotation.set(0.17, turn, 0.13);
      cube.traverse((part) => { if (part.material) part.material.depthWrite = false; });
      stations[0].cup.obj.add(cube);
      return { cube, phase: i * 1.7 };
    });
  const middle = stations[1];
  const boiling = stations[2];
  const boil = boilBubbles(40, boiling.cup.rIn, 0.43);
  const vapor = steam(36, boiling.cup.rIn * 0.76);
  boiling.cup.obj.add(boil.obj, vapor.obj);

  // bản HTML (điện thoại): hai thang K / °C chung một trục, mũi tên đỏ = cốc giữa
  const axisSVG = (t) => {
    const T = toK(t), W = 330, Hh = 150, y = 70, x = (k) => 30 + ((W - 56) * k) / 400, s = [];
    s.push(`<path d="M${x(0)} ${y}H${x(400) + 14}" stroke="#2a2d33" stroke-width="2"/><path d="M${x(400) + 20} ${y}l-8 -4v8z" fill="#2a2d33"/>`);
    s.push(`<text x="8" y="${y - 18}" class="ax" fill="#2f5a9a">K</text><text x="6" y="${y + 26}" class="ax">°C</text>`);
    for (let k = 0; k <= 400; k += 10) {
      const major = k % 50 === 0, lab = k % 100 === 0;
      s.push(`<line x1="${x(k)}" y1="${y - (major ? 6 : 3)}" x2="${x(k)}" y2="${y + (major ? 6 : 3)}" stroke="#2a2d33" stroke-width="${major ? 1.4 : 0.8}"/>`);
      if (lab) s.push(`<text x="${x(k)}" y="${y - 12}" text-anchor="middle" class="tk" fill="#2f5a9a">${k}</text><text x="${x(k)}" y="${y + 22}" text-anchor="middle" class="tk">${fix(toC(k), 0)}</text>`);
    }
    [[toK(0), 'Đá tan', '#2f5a9a'], [toK(100), 'Sôi', '#995030']].forEach(([k, n, c]) => s.push(`<line x1="${x(k)}" y1="${y + 26}" x2="${x(k)}" y2="${y + 40}" stroke="${c}" stroke-width="1.4"/><text x="${x(k)}" y="${y + 52}" text-anchor="middle" class="mk" fill="${c}">${fix(k, 0)} K · ${n}</text>`));
    s.push(`<path d="M${x(T)} ${y - 2}l-5 -9h10z" fill="#b8402e"/><line x1="${x(T)}" y1="${y - 11}" x2="${x(T)}" y2="${y - 34}" stroke="#b8402e" stroke-width="1.6"/>
      <text x="${Math.min(W - 40, Math.max(40, x(T)))}" y="${y - 40}" text-anchor="middle" class="mk" fill="#b8402e">Cốc giữa · ${fix(T, 0)} K</text>`);
    return `<svg viewBox="0 0 ${W} ${Hh}">${s.join('')}</svg><div class="fig-note">0 K = ${fix(toC(0), 0)} °C · không độ tuyệt đối</div>`;
  };
  const axis = paperCard(2.65, 0.86, { px: 1320, fig: { title: 'Thang nhiệt độ tuyệt đối', paint: (b) => { b.innerHTML = axisSVG(last ?? 0); } } });
  axis.obj.position.set(-1.0, 0.003, 2.42); ctx.add(axis.obj, { pop: false });
  const table = paperTable({ w: 1.95, d: 0.86, title: 'ĐỌC HAI THANG NHIỆT ĐỘ' });
  table.obj.position.set(1.42, 0.003, 2.42); ctx.add(table.obj, { pop: false });
  let last = null;
  function showTemperature() {
    const t = Math.round(middle.thermometer.value);
    if (last === t) return;
    last = t;
    const T = toK(t), delta = t - DE13.t1;
    const c = (v) => fix(v, 0);
    axis.draw((g, W, H) => {
      const x = (v) => 132 + (W - 232) * v / 400;
      const y = H * 0.48;
      const ink = '#2a2d33', blue = '#2f5a9a', warm = '#b8402e';
      const text = (s, px, py, color, size, align = 'center') => {
        g.font = `800 ${size}px "Be Vietnam Pro", sans-serif`;
        g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
        g.fillText(s, px, py);
      };
      const line = (x1, y1, x2, y2, color, width = 3) => {
        g.strokeStyle = color; g.lineWidth = width;
        g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
      };
      text('THANG NHIỆT ĐỘ TUYỆT ĐỐI', 34, H * 0.12, ink, 46, 'left');
      text('K', 57, y - 37, blue, 35);
      text('°C', 57, y + 39, ink, 35);
      line(x(0), y, x(400) + 37, y, ink, 5);
      g.fillStyle = ink;
      g.beginPath(); g.moveTo(x(400) + 45, y); g.lineTo(x(400) + 25, y - 9);
      g.lineTo(x(400) + 25, y + 9); g.closePath(); g.fill();
      for (let k = 0; k <= 400; k += 10) {
        const major = k % 50 === 0;
        line(x(k), y - (major ? 15 : 7), x(k), y + (major ? 15 : 7), ink, major ? 4 : 2);
        if (major) {
          text(c(k), x(k), y - 37, blue, 30);
          text(c(toC(k)), x(k), y + 39, ink, 29);
        }
      }
      for (const [k, label, color, offset] of [
        [toK(0), `${c(toK(0))} K · Đá tan`, blue, -15],
        [toK(100), `${c(toK(100))} K · Sôi`, '#995030', 16],
      ]) {
        line(x(k), y + 8, x(k), y + 68, color, 4);
        line(x(k), y + 68, x(k) + offset, y + 80, color, 4);
        text(label, x(k) + offset, y + 105, color, 29);
      }
      g.fillStyle = warm;
      g.beginPath(); g.moveTo(x(T), y - 2); g.lineTo(x(T) - 10, y - 20);
      g.lineTo(x(T) + 10, y - 20); g.closePath(); g.fill();
      line(x(T), y - 20, x(T), y - 78, warm, 4);
      text(`Cốc giữa · ${c(T)} K`, x(T), y - 96, warm, 34);
      text(`0 K = ${c(toC(0))} °C · Không tuyệt đối`, 34, H * 0.89, ink, 34, 'left');
    }, t);
    table.draw([
      ['Nước đá đang tan', `${c(0)} °C | ${c(toK(0))} K`, '#2f5a9a'],
      ['Cốc giữa', `${c(t)} °C | ${c(T)} K`, '#b8402e'],
      ['Nước sôi (1 atm)', `${c(100)} °C | ${c(toK(100))} K`],
      ['Độ tăng cốc giữa', `${c(delta)} °C = ${c(delta)} K`],
    ]);
    ctx.status(`<div class="st-op">Cốc giữa: t = ${c(t)} °C → T = ${c(t)} + 273 = ${c(T)} K</div>
      Cốc trái (nước đá đang tan): 0 °C = 273 K · cốc phải (nước sôi, 1 atm): 100 °C = 373 K.<br>
      Độ tăng so với ban đầu: Δt = ${c(delta)} °C = <b>ΔT = ${c(delta)} K</b>.`);
  }

  let busy = false, water = DE13.t1, target = water, clock = 0;
  function setWater(t) {
    if (t !== water) {
      water = t;
      middle.cup.setColor(waterColor(t));
      middle.thermometer.set(t, true);
    }
    showTemperature();
  }
  ctx.onFrame((rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    clock += dt;
    for (const { cube, phase } of ice) {
      cube.position.y = stations[0].cup.topY() - 0.2 * K + 0.009 * Math.sin(1.6 * clock + phase);
      cube.rotation.x = 0.17 + 0.045 * Math.sin(1.2 * clock + phase);
    }
    if (!busy && water !== target) {
      middle.plate.set(water < target ? 0.9 : 0);
      setWater(water < target ? Math.min(target, water + 9 * dt) : Math.max(target, water - 12 * dt));
    }
    middle.plate.update(dt);
    boiling.plate.update(dt);
    boil.update(dt, 1, boiling.cup.yIn + 0.018, boiling.cup.topY());
    vapor.update(dt, 0.9, boiling.cup.topY() + 0.025);
  });

  const focus = V3(0, 0.94, z);
  const sl = rangeCtl({
    label: 't cốc giữa', min: 20, max: 95, step: 1, value: DE13.t1, unit: '°C',
    show: (v) => fix(v, 0), onInput: (v) => { if (!busy) target = v; },
  });
  async function heat() {
    if (busy || !ctx.alive) return;
    busy = true;
    sl.disable(true);
    shot(ctx, focus, { zoom: 0.54, hold: 0 });
    target = DE13.t1;
    middle.plate.set(0);
    sl.set(target);
    setWater(target);
    await ctx.sleep(450);
    if (!ctx.alive) return;
    fx.toggle(true, { vol: 0.5 });
    middle.plate.set(1);
    const duration = (DE13.t2 - DE13.t1) / 9 * 1000;
    let lastMark = Math.floor(DE13.t1 / 10);
    fx.pitchOf((DE13.t1 - 20) / 75, { vol: 0.48 });
    await ctx.tween(duration, (k) => {
      const t = DE13.t1 + (DE13.t2 - DE13.t1) * k;
      sl.set(Math.round(t)); setWater(t);
      const mark = Math.floor(t / 10);
      if (mark > lastMark) {
        lastMark = mark;
        fx.pitchOf((mark * 10 - 20) / 75, { vol: 0.48 });
      }
    }, (k) => k);
    if (!ctx.alive) return;
    target = DE13.t2;
    setWater(target);
    middle.plate.set(0);
    sl.set(target); sl.disable(false); busy = false;
    fx.toggle(false, { vol: 0.5 });
    shot(ctx, focus, { zoom: 0.54, hold: 1500 });
    ctx.info('Kiểm chứng', `Nhiệt kế giữa: trước <b>${DE13.t1} °C | ${r13.T1} K</b>, sau <b>${DE13.t2} °C | ${toK(DE13.t2)} K</b>.<br>
      Cột chất lỏng dâng thêm <b>${r13.dT} độ chia</b> trên cả hai thang: Δt = ΔT = ${r13.dT} K (không phải ${r13.dT + 273} K).`);
  }
  ctx.runs.dun = heat;
  ctx.controls([
    { label: ic('flame', `Đun cốc giữa ${DE13.t1} → ${DE13.t2} °C`), primary: true, onClick: heat },
    { label: ic('pullOut', `Về ${DE13.t1} °C`), onClick: () => {
      if (busy) return;
      target = DE13.t1; sl.set(target);
      middle.plate.set(0);
      sfx.click();
      shot(ctx, focus, { zoom: 0.5, hold: 1500 });
    } },
    sl,
  ]);
  showTemperature();
}

export const page13 = {
  title: 'Nhiệt độ: thang Celsius và Kelvin',
  caption: ['Hình 1.3. Ba nhiệt kế thang °C | K: nước đá, nước 27 °C, nước sôi', 'Đun cốc giữa hoặc kéo t; đọc cả hai thang chia'],
  html: html13,
  scene: scene13,
};

/* ======================================================================
 * 1.4 · NỘI NĂNG — HAI CÁCH LÀM THAY ĐỔI NỘI NĂNG
 * ====================================================================== */
// Hai bơm xe đạp giống hệt nhau, đầu bơm bịt kín. Không khí coi là khí lưỡng nguyên tử (chỉ để tính số đọc nhiệt kế).
const DE14 = { S: 4, L0: 16, L1: 8, p0: 1e5, T0: 300 };     // cm², cm, cm, Pa, K
const w14 = pumpWork(DE14, DE14.L1);                       // nén nhanh: ΔU = A
const h14 = pumpHeat(DE14, w14.dU);                         // truyền nhiệt cùng lượng: ΔU = Q

const html14 = `
<p class="lead"><b>Nội năng U</b> của một vật là tổng <b>động năng</b> chuyển động nhiệt và <b>thế năng</b> tương tác của các phân tử cấu tạo nên vật.</p>
<ul>
<li>Động năng phân tử phụ thuộc <b>nhiệt độ</b>.</li>
<li>Thế năng tương tác phụ thuộc <b>khoảng cách</b> giữa các phân tử, tức phụ thuộc <b>thể tích</b>.</li>
</ul>
<p>Vậy nội năng của một vật phụ thuộc nhiệt độ và thể tích: <b>U = U(T, V)</b>.</p>

${keybox('Hai cách làm thay đổi nội năng', `
<p><b>1. Thực hiện công</b> — cọ xát, nén khí, uốn đi uốn lại sợi dây thép.</p>
<p><b>2. Truyền nhiệt</b> — đun, phơi nắng, nhúng vào nước nóng. Phần nội năng vật nhận thêm hay mất bớt khi truyền nhiệt gọi là <b>nhiệt lượng Q</b>.</p>`)}

<h3>Dữ kiện</h3>
<p>Hai bơm xe đạp giống hệt nhau, đầu bơm bịt kín, tiết diện trong <b>${DE14.S} cm²</b>, mỗi bơm chứa cột không khí dài <b>${DE14.L0} cm</b>
ở <b>${toC(DE14.T0)} °C</b>, áp suất <b>1,00·10⁵ Pa</b>.</p>
<ul>
<li><b>Bơm 1</b>: ấn cán thật nhanh, cột khí còn <b>${DE14.L1} cm</b>. Khí nhận công <b>A = ${fmt(w14.A, 3)} J</b>; quá nhanh nên nhiệt chưa kịp thoát ra (Q ≈ 0).</li>
<li><b>Bơm 2</b>: giữ chặt cán, cho dây nung quấn quanh thân bơm cung cấp nhiệt lượng <b>Q = ${fmt(h14.Q, 3)} J</b> (A = 0).</li>
</ul>

${predict({
  q: 'Sau khi làm như trên, nhiệt kế ở đầu bơm nào chỉ nhiệt độ cao hơn?',
  options: ['Bơm 1, vì bị nén nên khí nóng hơn', 'Bơm 2, vì được đốt nóng trực tiếp', 'Bằng nhau', 'Không bơm nào nóng lên'],
  answer: 'c', run: 'caHai',
  explain: `Nội năng của mỗi lượng khí đều tăng ${fmt(w14.dU, 3)} J — một bằng thực hiện công, một bằng truyền nhiệt — nên phân tử khí ở hai bơm chạy nhanh như nhau và nhiệt kế chỉ cùng một số: ${fix(toC(w14.T))} °C. Nhìn kết quả không phân biệt được nội năng đã tăng bằng cách nào.`,
})}

<h3>Giải thích một số hiện tượng</h3>
<ul>
<li><b>Bơm xe đạp nóng lên khi bơm nhanh</b>: khí bị nén (nhận công) → nội năng tăng → nóng; nhiệt chưa kịp thoát ra ngoài.</li>
<li><b>Xoa hai tay vào nhau thấy ấm</b>: thực hiện công làm tăng nội năng — không có truyền nhiệt.</li>
</ul>

${tf({
  stem: 'Về nội năng và cách làm thay đổi nội năng:',
  items: [
    { s: 'Xoa hai bàn tay vào nhau thấy ấm lên là do truyền nhiệt.', a: false, why: 'Đó là thực hiện công (ma sát) làm tăng nội năng.' },
    { s: 'Nội năng của một vật là tổng động năng và thế năng của các phân tử cấu tạo nên vật.', a: true, why: 'Đúng định nghĩa.' },
    { s: 'Nội năng của một vật phụ thuộc vào nhiệt độ và thể tích của vật.', a: true, why: 'Động năng phân tử phụ thuộc T, thế năng tương tác phụ thuộc khoảng cách phân tử, tức V.' },
    { s: 'Nhiệt lượng là phần nội năng vật nhận thêm hay mất bớt khi vật thực hiện công.', a: false, why: 'Nhiệt lượng là phần nội năng nhận thêm hay mất bớt trong quá trình truyền nhiệt.' },
  ],
})}

${teacher(`<p>Số đọc nhiệt kế (${fix(toC(w14.T))} °C) tính với không khí là khí lưỡng nguyên tử và nén đủ nhanh để bỏ qua trao đổi nhiệt; học sinh
không cần biết cách tính này ở chương 1 — chỉ cần thấy: cùng ΔU thì cùng nhiệt độ cuối. Phân tử khí trong bơm là tượng trưng.</p>
<p>Khí nhận công và nhận nhiệt nên A > 0, Q > 0 theo quy ước "nhận dương" — chuẩn bị cho định luật I ở trang sau.</p>`)}
`;

function buildPump({ x, z, y, locked = false }) {
  const K = 0.12, Lcm = 17, N = 60;
  const pump = bikePump({ Rcm: Math.sqrt(DE14.S / Math.PI), Lcm, K, L0: DE14.L0, rodCm: 12, N, y: 0.43 });
  pump.obj.position.set(x, y, z);
  const axis = pump.piston.parent;
  const length = Lcm * K;

  // Thân bơm là ỐNG TRONG SUỐT (thấy thẳng khí + pit-tông, không cần mặt cắt); hai đai nhôm ở hai đầu ống.
  const outR = pump.Ro + 0.003;
  for (const end of [0.022, length - 0.063]) {
    const collar = ringSolid(pump.Ro - 0.008, outR + 0.012, 0.047, P.alu);
    collar.position.y = end; axis.add(collar);
  }

  // Gân cao su trên hai đầu của tay chữ T, di chuyển cùng cần bơm.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const rib = disc(0.048, 0.012, 0x5f584e, { seg: 18, crease: 0, bevel: 0.003 });
      rib.rotation.x = Math.PI / 2;
      rib.position.set(0, 0.08 + 12 * K, side * (0.12 + 0.03 * i));
      pump.piston.add(rib);
    }
  }

  // Bệ chống trượt và ngàm nghiêng tựa vào nửa dưới thân bơm.
  const base = rbox(length + 0.32, 0.056, 0.62, 0.045, locked ? 0x9e7c56 : 0x8f795b);
  base.position.x = -length / 2; pump.obj.add(base);
  for (const dx of [-0.08, -length + 0.0]) {
    const foot = rbox(0.25, 0.055, 0.52, 0.025, P.bakelite);
    foot.position.set(dx, 0, 0); pump.obj.add(foot);
    for (const s of [-1, 1]) {
      const jaw = rbox(0.15, 0.12, 0.12, 0.025, P.wood);
      jaw.rotation.x = s * 0.46;
      jaw.position.set(dx, pump.y - outR * 0.85 - 0.034, s * 0.108);
      pump.obj.add(jaw);
      const screw = disc(0.023, 0.011, P.steel, { seg: 6, y0: 0.057 });
      screw.position.set(dx, 0, s * 0.233); pump.obj.add(screw);
    }
  }
  const scale = paperCard(length + 0.04, 0.19, { px: 1150 });
  scale.obj.position.set(-length / 2, 0.056, 0.205);
  scale.draw((g, W, H) => {
    const X = (cm) => W * (0.99 - cm / Lcm * 0.96);
    g.strokeStyle = '#59483c'; g.fillStyle = '#443d33'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(X(0), H * 0.16); g.lineTo(X(Lcm), H * 0.16); g.stroke();
    g.font = '800 25px "Be Vietnam Pro", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let cm = 0; cm <= Lcm; cm++) {
      const xp = X(cm);
      g.beginPath(); g.moveTo(xp, H * 0.16); g.lineTo(xp, H * (cm % 2 ? 0.37 : 0.52)); g.stroke();
      if (cm % 2 === 0) g.fillText(fix(cm, 0), xp, H * 0.74);
    }
    g.fillText('cm', X(1.3), H * 0.74);
  });
  pump.obj.add(scale.obj);
  const name = decal(locked ? 'BƠM 2 · TRUYỀN NHIỆT' : 'BƠM 1 · THỰC HIỆN CÔNG',
    { h: 0.05, color: '#fff2d7', weight: 800 });
  name.position.set(-length / 2, 0.03, 0.312); pump.obj.add(name);

  // Đầu dò xuyên qua đầu bịt, mũi nằm về phía khoang khí.
  const sensor = probeThermo({ L: 0.22, title: locked ? 'KHÍ · BƠM 2' : 'KHÍ · BƠM 1' });
  sensor.obj.position.set(-0.035, pump.y - 0.026, -0.016);
  pump.obj.add(sensor.obj);
  const socket = disc(0.042, 0.042, P.brass, { seg: 8, y0: pump.y + outR * 0.79 });
  socket.position.set(-0.035, 0, -0.016); pump.obj.add(socket);

  let coil = null, hotParts = null;
  const heatingPaths = [];
  if (locked) {
    // Hai má chữ U kẹp cổ cần; chốt ngang xuyên qua bạc khoá ngay ngoài ống.
    const lockX = -length - 0.19;
    const clampBase = rbox(0.25, 0.07, 0.42, 0.025, 0xad8b62);
    clampBase.position.set(lockX, 0.056, 0); pump.obj.add(clampBase);
    for (const s of [-1, 1]) {
      const cheek = rbox(0.18, pump.y + 0.036 - 0.116, 0.074, 0.024, P.brass);
      cheek.position.set(lockX, 0.116, s * 0.107); pump.obj.add(cheek);
    }
    const bush = ringSolid(0.019, 0.048, 0.15, P.steel);
    bush.rotation.z = Math.PI / 2;
    bush.position.set(lockX + 0.075, pump.y, 0); pump.obj.add(bush);
    const pin = disc(0.024, 0.32, P.steel, { seg: 16, bevel: 0.005 });
    pin.rotation.x = Math.PI / 2;
    pin.position.set(lockX, pump.y, -0.15); pump.obj.add(pin);
    const cap = disc(0.049, 0.026, NM.hot, { seg: 20 });
    cap.rotation.x = Math.PI / 2;
    cap.position.set(lockX, pump.y, 0.17); pump.obj.add(cap);
    const pullRing = ringSolid(0.025, 0.041, 0.012, P.steel, { seg: 20 });
    pullRing.rotation.x = Math.PI / 2;
    pullRing.position.set(lockX - 0.032, pump.y + 0.045, 0.184); pump.obj.add(pullRing);

    // Dây điện trở đặt trong máng sứ, ép sát phía dưới ống nhưng lộ các vòng ở phía người xem.
    const span = 1.42, left = -1.70, coilY = 0.185, coilZ = 0.105;
    const radius = 0.070, turns = 13;
    coil = hcoil({ r: radius, h: span, turns, wire: 0.013, glowSize: 0.34 });
    coil.obj.rotation.z = -Math.PI / 2;
    coil.obj.position.set(left, coilY, coilZ); pump.obj.add(coil.obj);
    const tray = rbox(span + 0.17, 0.031, 0.24, 0.023, NM.cream);
    tray.position.set(left + span / 2, 0.058, coilZ); pump.obj.add(tray);
    for (const dx of [left + 0.13, left + span - 0.13]) {
      const holder = rbox(0.095, 0.069, 0.17, 0.025, 0xd7c2a0);
      holder.position.set(dx, 0.086, coilZ); pump.obj.add(holder);
    }
    const heatShine = glow('#ff8252', 0.51);
    heatShine.position.set(left + span / 2, 0.23, 0.17); pump.obj.add(heatShine);
    const ends = [left, left + span].map((dx, i) => {
      const terminal = post(i ? P.wireBlack : P.wireRed, 0.75);
      terminal.rotation.x = Math.PI / 2;
      terminal.position.set(dx, 0.128, 0.294); pump.obj.add(terminal);
      const block = rbox(0.13, 0.123, 0.16, 0.022, NM.cream);
      block.position.set(dx, 0.056, 0.218); pump.obj.add(block);
      const p = V3(dx, 0.128, 0.294 + 0.05 * 0.75);
      const internal = routeWire([p, V3(dx, 0.128, coilZ), V3(dx, coilY - radius, coilZ)], P.copper,
        { r: 0.011, rad: 0.025 });
      pump.obj.add(internal);
      heatingPaths.push(internal.userData.curve);
      return terminal;
    });
    const points = Array.from({ length: turns * 24 + 1 }, (_, i) => {
      const k = i / (turns * 24), angle = k * turns * 2 * Math.PI;
      return V3(left + span * k, coilY - radius * Math.cos(angle), coilZ + radius * Math.sin(angle));
    });
    heatingPaths.splice(1, 0, new THREE.CatmullRomCurve3(points));
    hotParts = { ends, heatShine };
  }

  const warm = new THREE.Color(NM.hot), cold = new THREE.Color(NM.mol), tint = new THREE.Color();
  let previous = null;
  function setTemperature(T) {
    const reading = fix(toC(T));
    if (previous === reading) return;
    previous = reading;
    sensor.show(`${reading} °C`);
    const k = THREE.MathUtils.clamp((T - DE14.T0) / (w14.T - DE14.T0), 0, 1);
    const hex = tint.copy(cold).lerp(warm, k).getHex();
    for (let i = 0; i < N; i++) pump.gas.setColor(i, hex);
  }
  setTemperature(DE14.T0);
  return { ...pump, coil, hotParts, heatingPaths, setTemperature };
}

function scene14(ctx) {
  const B0 = 0.07;
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const pA = buildPump({ x: 1.15, y: B0, z: -0.56 });
  const pB = buildPump({ x: 1.15, y: B0, z: 0.62, locked: true });
  const joule = meterBox({ title: 'BỘ NUNG · JOULE KẾ', w: 1.08, h: 0.43, d: 0.54, posts: true });
  joule.obj.position.set(2.02, B0, 0.54);
  const power = glow('#ff9657', 0.14);
  power.position.set(-0.37, 0.35, 0.277); joule.obj.add(power);

  // Làn ngoài đi từ cọc đỏ tới đầu trái, làn trong từ đầu phải về cọc đen.
  const wireY = B0 + 0.017;
  const cables = [
    [pB.hotParts.ends[0], joule.plus, 1.105, P.wireRed],
    [pB.hotParts.ends[1], joule.minus, 1.05, P.wireBlack],
  ].map(([from, to, lane, hex]) => {
    const a = tipOf(from), b = tipOf(to);
    const az = a.z + 0.05, bz = b.z + 0.065;
    return routeWire([a, V3(a.x, a.y, az), V3(a.x, wireY, az), V3(a.x, wireY, lane),
      V3(b.x, wireY, lane), V3(b.x, wireY, bz), V3(b.x, b.y, bz), b], hex, { r: 0.015, rad: 0.045 });
  });
  [pA.obj, pB.obj, joule.obj, ...cables].forEach((obj) => ctx.add(obj, { pop: false }));

  const runPaths = [
    [cables[0].userData.curve, true, null],
    [pB.heatingPaths[0], false, pB.obj.position],
    [pB.heatingPaths[1], false, pB.obj.position],
    [pB.heatingPaths[2], true, pB.obj.position],
    [cables[1].userData.curve, false, null],
  ].map(([curve, reverse, offset]) => ({ curve, reverse, offset, length: curve.getLength() }));
  const circuitLength = runPaths.reduce((sum, path) => sum + path.length, 0);
  const dots = molCloud(19, 0.021, 0xf5ba48);
  dots.obj.visible = false; ctx.add(dots.obj, { pop: false });

  // Biểu đồ ΔU in phẳng trên giấy (2D) ở góc trước – phải mặt bàn: không che hai bơm.
  let figAB = [0, 0];
  const chart = paperCard(2.7, 0.66, { px: 1400, fig: { title: 'Độ tăng nội năng ΔU (J)', paint: (b) => {
    b.innerHTML = barsHTML([{ label: 'Bơm 1 · thực hiện công', value: figAB[0], color: '#d98a2a', text: `${fix(figAB[0], 2)} J` },
      { label: 'Bơm 2 · truyền nhiệt', value: figAB[1], color: '#d2452e', text: `${fix(figAB[1], 2)} J` }], { max: 6 });
  } } });
  chart.obj.position.set(0.9, B0 + 0.002, 1.53);
  ctx.add(chart.obj, { pop: false });
  function drawChart(a, b) {
    figAB = [a, b];
    const key = `${fix(a, 2)}|${fix(b, 2)}`;
    chart.draw((g, W, H) => {
      const L = 470, R = W - 170, X = (v) => L + (R - L) * Math.min(v, 6) / 6;
      g.fillStyle = '#2a2d33'; g.font = '800 40px "Be Vietnam Pro", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Độ tăng nội năng ΔU (J)', 24, 40);
      // lưới + thang 0 … 6 J
      g.strokeStyle = '#d6cfbe'; g.lineWidth = 2; g.fillStyle = '#5a5e64'; g.font = '600 26px "JetBrains Mono", monospace'; g.textAlign = 'center';
      for (let v = 0; v <= 6; v++) { g.beginPath(); g.moveTo(X(v), 80); g.lineTo(X(v), H - 46); g.stroke(); g.fillText(String(v), X(v), H - 24); }
      const rows = [['Bơm 1 · thực hiện công', a, '#d98a2a'], ['Bơm 2 · truyền nhiệt', b, '#d2452e']];
      rows.forEach(([name, v, col], i) => {
        const y = 128 + i * 120;
        g.fillStyle = '#2a2d33'; g.font = '700 32px "Be Vietnam Pro", sans-serif'; g.textAlign = 'right'; g.fillText(name, L - 18, y);
        g.fillStyle = col; g.fillRect(L, y - 34, Math.max(0, X(v) - L), 68);
        g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 2; g.strokeRect(L, y - 34, Math.max(0, X(v) - L), 68);
        g.fillStyle = '#2a2d33'; g.font = '800 32px "JetBrains Mono", monospace'; g.textAlign = 'left';
        g.fillText(`${fix(v, 2)} J`, Math.max(X(v), L) + 12, y);
      });
      g.strokeStyle = '#2a2d33'; g.lineWidth = 4; g.beginPath(); g.moveTo(L, 80); g.lineTo(L, H - 46); g.stroke();
    }, key);
  }
  const table = paperTable({ w: 2.7, d: 0.86, title: 'NĂNG LƯỢNG KHÍ NHẬN', px: 1170 });
  table.obj.position.set(-1.0, 0.003, 2.42); ctx.add(table.obj, { pop: false });
  const details = paperTable({ w: 1.9, d: 0.86, title: 'CHIỀU DÀI CỘT KHÍ', px: 920 });
  details.obj.position.set(1.42, 0.003, 2.42); ctx.add(details.obj, { pop: false });

  const st = { A: pumpWork(DE14, DE14.L0), B: pumpHeat(DE14, 0) };
  const sign = (v) => (Math.abs(v) < 0.005 ? '0' : `${v > 0 ? '+' : '−'}${fmt(Math.abs(v), 3)} J`);
  let shownEnergy = '';
  function render() {
    const { A, B } = st, a = sign(A.A), b = sign(B.Q);
    pA.setL(A.L);
    pA.setTemperature(A.T); pB.setTemperature(B.T);
    drawChart(A.dU, B.dU);
    const energy = `${fmt(B.Q, 3)} J`;
    if (energy !== shownEnergy) { joule.show(energy); shownEnergy = energy; }
    table.draw([
      ['Bơm 1 · A (Q = 0)', a, '#97561e'],
      ['Bơm 1 · ΔU', sign(A.dU)],
      ['Bơm 2 · Q (A = 0)', b, '#b2413a'],
      ['Bơm 2 · ΔU', sign(B.dU)],
    ]);
    details.draw([
      ['Bơm 1 · Nén nhanh', `${fix(A.L, 1)} cm`, '#97561e'],
      ['Bơm 2 · Khoá cần', `${fix(B.L, 1)} cm`, '#b2413a'],
    ]);
  }

  let busy = false, heating = false, charge = 0;
  const dotPos = V3(0, 0, 0);
  ctx.onFrame((rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    pA.update(dt, 0.7 * Math.sqrt(st.A.T / DE14.T0));
    pB.update(dt, 0.7 * Math.sqrt(st.B.T / DE14.T0));
    pB.coil.update(dt);
    pB.hotParts.heatShine.set(pB.coil.level * 0.5);
    if (!heating) return;
    charge = (charge + dt * 0.92) % circuitLength;
    for (let i = 0; i < 19; i++) {
      let d = (charge + i * circuitLength / 19) % circuitLength;
      for (const { curve, reverse, offset, length } of runPaths) {
        if (d > length) { d -= length; continue; }
        curve.getPointAt(reverse ? 1 - d / length : d / length, dotPos);
        if (offset) dotPos.add(offset);
        dots.set(i, dotPos.x, dotPos.y, dotPos.z);
        break;
      }
    }
    dots.flush();
  });

  const focusA = V3(-0.65, 0.60, -0.56);
  const focusB = V3(0.18, 0.53, 0.62);
  const focusBoth = V3(0.08, 0.45, 0.18);
  function initialStatus() {
    ctx.status(`<div class="st-op">Hai bơm giống hệt nhau, khí ${fix(toC(DE14.T0), 0)} °C, cột khí ${fix(DE14.L0, 0)} cm</div>
      Bơm 1 sẽ được nén nhanh; bơm 2 bị chốt cán và được dây nung cấp nhiệt. Bấm Làm cả hai để so sánh.`);
  }
  async function prepareA() {
    if (st.A.L === DE14.L0) return;
    const from = st.A;
    sfxK.slide(0.6, 0.025);
    await ctx.tween(650, (k) => {
      st.A = {
        L: THREE.MathUtils.lerp(from.L, DE14.L0, k),
        T: THREE.MathUtils.lerp(from.T, DE14.T0, k),
        A: THREE.MathUtils.lerp(from.A, 0, k),
        dU: THREE.MathUtils.lerp(from.dU, 0, k),
      };
      render();
    });
  }
  async function compress() {
    fx.slide({ dur: 0.62, f: 620, vol: 0.65 });
    await ctx.tween(620, (k) => {
      st.A = pumpWork(DE14, THREE.MathUtils.lerp(DE14.L0, DE14.L1, k));
      render();
    }, (k) => k * k);
  }
  async function heatB() {
    st.B = pumpHeat(DE14, 0); render();
    heating = true; dots.obj.visible = true;
    pB.coil.set(1); power.set(0.9);
    fx.toggle(true, { vol: 0.5 });
    await ctx.tween(4200, (k) => {
      st.B = pumpHeat(DE14, h14.Q * k); render();
    }, (k) => k);
    if (!ctx.alive) return;
    heating = false; dots.obj.visible = false;
    pB.coil.set(0); power.set(0);
    fx.toggle(false, { vol: 0.5 });
  }
  async function run(mode) {
    if (busy || !ctx.alive) return;
    busy = true;
    const focus = mode === 'both' ? focusBoth : mode === 'press' ? focusA : focusB;
    const zoom = mode === 'both' ? 0.6 : 0.54;
    shot(ctx, focus, { zoom, hold: 0 });
    if (mode !== 'heat') {
      await prepareA();
      if (!ctx.alive) return;
    }
    ctx.status(mode === 'both'
      ? 'Bơm 1 nén nhanh. Bơm 2 giữ nguyên chiều dài cột khí và nhận nhiệt từ dây nung.'
      : mode === 'press' ? 'Cần bơm đẩy pit-tông vào, làm cột khí ngắn lại.'
        : 'Chốt giữ cần bơm đứng yên. Dây nung truyền nhiệt qua thân ống.');
    await ctx.sleep(430);
    if (!ctx.alive) return;
    if (mode === 'both') await Promise.all([compress(), heatB()]);
    else if (mode === 'press') await compress();
    else await heatB();
    if (!ctx.alive) return;
    busy = false;
    fx.pitchOf((mode === 'heat' ? st.B.dU : st.A.dU) / 6, { vol: 0.5 });
    shot(ctx, focus, { zoom, hold: 1500 });
    if (mode === 'press') {
      ctx.status(`<div class="st-op">Bơm 1: nhận công A = +${fmt(w14.A, 3)} J → ΔU = +${fmt(w14.dU, 3)} J</div>
        Nén quá nhanh, nhiệt chưa kịp thoát ra (Q ≈ 0) nên toàn bộ công nhận được làm tăng nội năng: khí nóng lên ${fix(toC(w14.T))} °C,
        phân tử chạy nhanh hơn.`);
    }
    if (mode === 'heat') {
      ctx.status(`<div class="st-op">Bơm 2: nhận nhiệt Q = +${fmt(h14.Q, 3)} J → ΔU = +${fmt(h14.dU, 3)} J</div>
        Cán bơm bị chốt nên khí không nhận công (A = 0). Nhiệt lượng từ dây nung truyền qua thân bơm làm khí nóng lên ${fix(toC(h14.T))} °C.`);
    }
    if (mode === 'both') {
      ctx.status(`<div class="st-op">Cả hai bơm: ΔU = +${fmt(w14.dU, 3)} J · Nhiệt độ cuối ${fix(toC(w14.T))} °C</div>
        Bơm 1 nhận công khi bị nén nhanh (Q ≈ 0). Bơm 2 nhận nhiệt qua thân ống khi cán bị chốt (A = 0).`);
      ctx.info('Hai cách, cùng một kết quả', `Bơm 1 nhận <b>công</b> ${fmt(w14.A, 3)} J, bơm 2 nhận <b>nhiệt lượng</b> ${fmt(h14.Q, 3)} J.<br>
        Nội năng hai lượng khí cùng tăng ${fmt(w14.dU, 3)} J → hai nhiệt kế cùng chỉ <b>${fix(toC(w14.T))} °C</b>.<br>
        Thực hiện công và truyền nhiệt đều là cách làm thay đổi nội năng.`);
    }
  }
  async function reset() {
    if (busy || !ctx.alive) return;
    busy = true;
    sfx.click();
    shot(ctx, focusBoth, { zoom: 0.6, hold: 0 });
    const from = st.B.Q;
    await Promise.all([prepareA(), ctx.tween(650, (k) => {
      st.B = pumpHeat(DE14, from * (1 - k)); render();
    })]);
    if (!ctx.alive) return;
    busy = false;
    initialStatus();
    shot(ctx, focusBoth, { zoom: 0.6, hold: 1500 });
  }
  ctx.runs.dun = () => run('heat');
  ctx.runs.caHai = () => run('both');
  ctx.controls([
    { label: ic('play', 'Làm cả hai'), primary: true, onClick: ctx.runs.caHai },
    { label: ic('pushIn', 'Nén nhanh bơm 1'), onClick: () => run('press') },
    { label: ic('flame', 'Đốt nóng bơm 2'), onClick: ctx.runs.dun },
    { label: ic('pullOut', 'Trạng thái đầu'), onClick: reset },
  ]);
  render();
  initialStatus();
}

export const page14 = {
  title: 'Nội năng và hai cách làm thay đổi nội năng',
  caption: ['Hình 1.4. Hai bơm xe đạp ống trong: nén nhanh và đốt nóng', 'Nén bơm 1, đốt nóng bơm 2 rồi so sánh ΔU trên biểu đồ'],
  html: html14,
  scene: scene14,
};
