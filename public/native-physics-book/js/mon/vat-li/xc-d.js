// Chương 5 · trang 5.4: giá trị hiệu dụng = giá trị của dòng một chiều có cùng tác dụng nhiệt.
// Hai bình giống nhau (200 g nước, dây nung R = 10 Ω). Bình 1: nguồn MỘT CHIỀU I (ampe kế một chiều). Bình 2: nguồn XOAY CHIỀU biên độ I₀
// (ampe kế xoay chiều chỉ hiệu dụng). Đun cùng thời gian: ΔT = ⟨i²⟩·R·t/(mc); ⟨i²⟩ = I² (một chiều), I₀²/2 (xoay chiều) → bằng nhau khi I₀ = I√2.
// Dây: bình 1 — S+ → cọc a (làn trong z 0,35), S− → ampe kế (−) … (+) → cọc b; bình 2 — nguồn a → cọc b (làn trong), nguồn b → ampe kế → cọc a.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, rms, peak, C_WATER } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, routeWire, tipOf, post, anaMeter, dcSupply, readout, stripChart, shot } from './mem-kit.js';
import { funcGen, acMeter, heaterJar, penProbe, stopwatch, waterColor } from './xc-kit.js';

const B0 = 0.07, CUR = 0xd9a441, R = 10, M = 0.2, T0 = 20, TIME = 300;
const dT = (i2) => (i2 * R * TIME) / (M * C_WATER);

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Dòng điện xoay chiều lúc lớn lúc nhỏ, lúc bằng 0. Vậy "dòng điện 2 A" của nó nghĩa là gì? Người ta so sánh bằng <b>tác dụng nhiệt</b>:
cho nó đun nước rồi xem nó tương đương dòng một chiều bao nhiêu ampe.</p>

<h3>1. Định nghĩa</h3>
<p><b>Cường độ hiệu dụng</b> của dòng điện xoay chiều bằng cường độ của <b>dòng điện không đổi</b> mà khi cùng đi qua một điện trở trong cùng thời gian
thì <b>toả ra nhiệt lượng bằng nhau</b>.</p>
${keybox('Giá trị hiệu dụng', `
<div class="fx"><b>I = I₀/√2</b><b>U = U₀/√2</b><b>E = E₀/√2</b></div>
<p>Ampe kế, vôn kế xoay chiều đo <b>giá trị hiệu dụng</b>. Số ghi trên thiết bị (220 V, 1000 W) là giá trị hiệu dụng.</p>`)}

<h3>2. Vì sao lại chia √2?</h3>
<p>Nhiệt toả ra tỉ lệ với <b>i²</b>. Với i = I₀cos(ωt), đồ thị i² dao động từ 0 đến I₀², <b>trung bình bằng I₀²/2</b> (đồ thị dưới của mô hình).
Muốn dòng một chiều I toả nhiệt như vậy thì</p>
<div class="fx"><span>I² = I₀²/2</span><b>→ &nbsp;I = I₀/√2</b></div>
<p><b>Ý nghĩa của "220 V":</b> điện áp lưới dao động giữa −311 V và +311 V; 220 V là giá trị hiệu dụng — tác dụng nhiệt tương đương nguồn một chiều 220 V.</p>

<h3>3. Lỗi thường gặp</h3>
<p>Công thức P = UI, Q = I²Rt và số chỉ đồng hồ đều dùng <b>hiệu dụng</b>. Biểu thức u = U₀cos(…) cho <b>cực đại</b> → phải chia √2 trước khi tính.</p>

${predict({
  q: 'Bình 1 đun bằng dòng một chiều 2 A, bình 2 đun bằng dòng xoay chiều có cường độ CỰC ĐẠI 2 A (cùng điện trở, cùng thời gian). Bình nào nóng hơn?',
  options: ['Bình 1 (một chiều)', 'Bình 2 (xoay chiều)', 'Nóng như nhau', 'Không so sánh được'],
  answer: 'a', run: 'cucdai2',
  explain: 'Dòng xoay chiều I₀ = 2 A chỉ có hiệu dụng I = 2/√2 ≈ 1,41 A → nhiệt chỉ bằng một nửa bình 1. Muốn bằng nhau cần I₀ = 2√2 ≈ 2,83 A.',
})}

${tf({
  stem: 'Một dòng điện xoay chiều i = 2√2·cos(100πt) A chạy qua điện trở 10 Ω.',
  items: [
    { s: 'Ampe kế xoay chiều mắc nối tiếp chỉ 2√2 A.', a: false, why: 'Ampe kế chỉ hiệu dụng: I = 2√2/√2 = 2 A.' },
    { s: 'Công suất toả nhiệt trên điện trở là 40 W.', a: true, why: 'P = I²R = 2²·10 = 40 W (dùng hiệu dụng).' },
    { s: 'Nhiệt lượng toả ra trong 1 phút bằng nhiệt lượng do dòng một chiều 2 A toả ra trên cùng điện trở trong 1 phút.', a: true, why: 'Đúng định nghĩa giá trị hiệu dụng.' },
    { s: 'Có những thời điểm cường độ dòng điện tức thời bằng 0.', a: true, why: 'i = 0 khi cos(100πt) = 0, hai lần mỗi chu kì.' },
  ],
})}

${shortAns([
  { q: 'Điện áp u = 100√2·cos(100πt) V đặt vào hai đầu điện trở 50 Ω. Nhiệt lượng toả ra trong 2 phút bằng bao nhiêu kJ?', a: 24, tol: 0.01, unit: 'kJ',
    why: 'U = 100 V → P = U²/R = 10000/50 = 200 W; Q = 200·120 = 24 000 J = 24 kJ.' },
])}

${teacher(`<p>Hai bình 200 g nước, dây nung 10 Ω, đun 5 phút (phát nhanh ×60). Bỏ qua hao phí nhiệt ra môi trường: ΔT = I²Rt/(mc).
Với I = 2 A: ΔT = 4·10·300/(0,2·4200) ≈ 14,3 °C.</p>
<p>Học sinh hay nghĩ "xoay chiều 2 A" là I₀ = 2 A. Hãy cho chạy phiếu dự đoán để thấy bình xoay chiều chỉ nóng bằng một nửa.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const S = 1.12, OZ = 0.18, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * S, y * S + B0 * (1 - S), z * S + OZ);
  const add = (o) => { rig.add(o); return o; };

  const dc = dcSupply({ title: 'NGUỒN MỘT CHIỀU', flipLabel: '' }); dc.obj.position.set(-1.75, B0, -0.6); add(dc.obj);
  const ac = funcGen({ title: 'NGUỒN XOAY CHIỀU', sub: '50 Hz · chỉnh được I₀' }); ac.obj.position.set(1.55, B0, -0.6); add(ac.obj);
  // hai bình trên đế gỗ có hai cọc; dây nung nối từ cọc trên nắp xuống cọc trên đế (chạy dọc thành bình)
  const jars = [-0.55, 0.55].map((x, i) => {
    const base = add(rbox(0.72, 0.06, 0.72, 0.025, P.wood)); base.position.set(x, B0, -0.15);
    const j = heaterJar({ r: 0.27, h: 0.66, level: 0.62, label: i ? 'BÌNH 2' : 'BÌNH 1' }); j.obj.position.set(x, B0 + 0.06, -0.2); add(j.obj);
    const a = post(P.wireRed, 0.8), b = post(P.wireBlack, 0.8); a.position.set(x - 0.15, B0 + 0.06, 0.13); b.position.set(x + 0.15, B0 + 0.06, 0.13); add(a); add(b);
    const ta = tipOf(j.a), tb = tipOf(j.b);
    [[ta, -1, a], [tb, 1, b]].forEach(([t, s, p]) => {
      const pf = tipOf(p);
      add(routeWire([t, Vc(t.x, t.y + 0.05, t.z), Vc(x + s * 0.3, t.y + 0.05, t.z), Vc(x + s * 0.3, B0 + 0.07, t.z), Vc(x + s * 0.3, B0 + 0.07, pf.z), Vc(pf.x, pf.y + 0.04, pf.z), pf], P.copper, { r: 0.008, rad: 0.04 }));
    });
    const th = penProbe({ stem: 0.9 }); th.obj.position.set(x + 0.08, B0 + 0.12, -0.32); add(th.obj);
    return { j, a, b, th };
  });
  const amDC = anaMeter({ min: 0, max: 3, major: 1, minor: 0.1, sym: 'A' }); amDC.obj.position.set(-1.25, B0, 0.72); add(amDC.obj);
  const amAC = acMeter({ sym: 'A', max: 3, major: 1, minor: 0.1 }); amAC.obj.position.set(1.45, B0, 0.72); add(amAC.obj);
  const sw = stopwatch({ r: 0.24 }); sw.obj.position.set(0.1, B0, 0.95); sw.obj.rotation.x = -0.45; add(sw.obj);

  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];
  const tSP = tipOf(dc.plus), tSM = tipOf(dc.minus), t1a = tipOf(jars[0].a), t1b = tipOf(jars[0].b), tAP = tipOf(amDC.plus), tAM = tipOf(amDC.minus);
  const tGA = tipOf(ac.a), tGB = tipOf(ac.b), t2a = tipOf(jars[1].a), t2b = tipOf(jars[1].b), tCP = tipOf(amAC.plus), tCM = tipOf(amAC.minus);
  const INN = 0.42, L1 = 1.3, L2 = 1.45;
  // bình 1 (một chiều): S+ → a; b → A(+) ; A(−) → S−   (vẽ theo chiều dòng điện)
  const w1 = [
    routeWire([...front(tSP), Vc(tSP.x, Y0, INN), Vc(t1a.x, Y0, INN), ...up(t1a)], P.wireRed),
    routeWire([...up(t1b).reverse(), Vc(t1b.x, Y0, L1), Vc(tAP.x, Y0, L1), ...front(tAP).reverse()], P.wireRed),
    routeWire([...front(tAM), Vc(tAM.x, Y0, L2), Vc(tSM.x, Y0, L2), ...front(tSM).reverse()], P.wireBlack),
  ];
  // bình 2 (xoay chiều): nguồn a → b ; a → A~ ; A~ → nguồn b
  const w2 = [
    routeWire([...front(tGA), Vc(tGA.x, Y0, INN), Vc(t2b.x, Y0, INN), ...up(t2b)], P.wireRed),
    routeWire([...up(t2a).reverse(), Vc(t2a.x, Y0, L1), Vc(tCM.x, Y0, L1), ...front(tCM).reverse()], P.wireBlack),
    routeWire([...front(tCP), Vc(tCP.x, Y0, L2), Vc(tGB.x, Y0, L2), ...front(tGB).reverse()], P.wireBlack),
  ];
  [...w1, ...w2].forEach(add);
  const d1 = w1.map((w) => { const d = currentDots(w.userData.curve, 9, CUR); add(d.obj); return d; });
  const d2 = w2.map((w) => { const d = currentDots(w.userData.curve, 9, CUR); add(d.obj); return d; });
  const rQ1 = readout('Q₁ = 0 J', Vc(-0.55, 1.62, -0.2), Vc(-0.55, 1.25, -0.25), { minChars: 11, h: 0.12 }); add(rQ1.obj);
  const rQ2 = readout('Q₂ = 0 J', Vc(0.55, 1.62, -0.2), Vc(0.55, 1.25, -0.25), { minChars: 11, h: 0.12 }); add(rQ2.obj);
  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), OZ);
  ctx.add(rig);

  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 0.04, tFmt: (v) => fix(v, 2), rows: [
    { name: 'i', unit: 'A', yMin: -4.5, yMax: 4.5, color: 0xa0602a },
    { name: 'i²', unit: 'A²', yMin: 0, yMax: 20, color: 0xc8553d },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let I = 2, I0 = 2, t = 0, heating = false, busy = false, ph = 0;
  function drawChart() {
    chart.reset();
    const N = 160;
    for (let k = 0; k <= N; k++) { const tt = (0.04 * k) / N, i = I0 * Math.cos(2 * Math.PI * 50 * tt); chart.push(tt, [i, i * i]); }
    chart.guide(0, [[0, I], [0.04, I]]);
    chart.guide(1, [[0, I * I], [0.04, I * I]]);
    chart.mark(1, 0.033, I0 * I0 / 2, `TB = ${fix(I0 * I0 / 2, 1)}`);
    chart.mark(1, 0.007, I * I, `một chiều: I² = ${fix(I * I, 1)}`);
    chart.flush(true);
  }
  function show() {
    const s = t / TIME;
    const q1 = I * I * R * t, q2 = (I0 * I0 / 2) * R * t;
    const T1 = T0 + dT(I * I) * s, T2 = T0 + dT(I0 * I0 / 2) * s;
    jars[0].th.show(`${fix(T1, 1)} °C`); jars[1].th.show(`${fix(T2, 1)} °C`);
    jars[0].j.tint(waterColor(T1)); jars[1].j.tint(waterColor(T2));
    jars[0].j.heat(heating ? Math.min(1, 0.25 + (I * I) / 8) : 0); jars[1].j.heat(heating ? Math.min(1, 0.25 + (I0 * I0) / 16) : 0);
    rQ1.set(`Q₁ = ${fix(q1 / 1000, 1)} kJ`); rQ2.set(`Q₂ = ${fix(q2 / 1000, 1)} kJ`);
    dc.screen.show(`${fix(I, 2)} A`);
    ac.screen.show(`I₀ = ${fix(I0, 2)} A`);
    amDC.set(heating ? I : 0); amAC.set(heating ? rms(I0) : 0);
    sw.set(t);
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    amDC.update(dt); amAC.update(dt);
    ph += dt * 2 * Math.PI * 0.5;
    d1.forEach((d) => d.update(dt, 0.5));
    d2.forEach((d) => d.update(dt, 0.6 * Math.cos(ph)));
  });
  const setFlow = (v) => { d1.forEach((d) => d.set(v)); d2.forEach((d) => d.set(v)); };
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  async function heat() {
    sfx.stopwatch({ vol: 0.5 });
    t = 0; heating = true; setFlow(true); show();
    shot(ctx, W2(0, 0.7, 0.1), { zoom: 0.6, hold: 6000 });
    await ctx.tween(5000, (k) => { t = TIME * k; show(); }, (k) => k);
    t = TIME; heating = false; setFlow(false); show();
    const q1 = I * I * R * TIME, q2 = (I0 * I0 / 2) * R * TIME;
    if (ctx.alive) {
      sfx.stopwatch({ vol: 0.5 });
      sfx.pitchOf(dT(I * I) / dT(9), { vol: 0.6 });
      const temperature = dT(I0 * I0 / 2) / dT(9);
      ctx.sleep(300).then(() => { if (ctx.alive && !heating) sfx.pitchOf(temperature, { vol: 0.6 }); });
    }
    status(`Sau 5 phút: Q₁ = ${fix(q1 / 1000, 1)} kJ, Q₂ = ${fix(q2 / 1000, 1)} kJ`, `Một chiều I = ${fix(I, 2)} A → I² = ${fix(I * I, 2)}. Xoay chiều I₀ = ${fix(I0, 2)} A → trung bình i² = I₀²/2 = ${fix(I0 * I0 / 2, 2)}. Ampe kế xoay chiều chỉ I₀/√2 = ${fix(rms(I0), 2)} A.`);
    return [q1, q2];
  }
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const sI = rangeCtl({ label: 'I (một chiều)', min: 1, max: 3, step: 0.1, value: I, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; I = v; t = 0; drawChart(); show(); } });
  const sI0 = rangeCtl({ label: 'I₀ (xoay chiều)', min: 0.5, max: 4.25, step: 0.05, value: I0, unit: 'A', show: (v) => fix(v, 2), onInput: (v) => { if (busy) return; I0 = v; t = 0; drawChart(); show(); } });
  ctx.controls([
    { label: ic('flame', 'Đun 5 phút'), primary: true, onClick: () => go(heat) },
    { label: ic('target', 'Tìm I₀ để hai bình nóng như nhau'), onClick: () => go(async () => {
      const from = I0, to = peak(I);
      t = 0; show(); shot(ctx, W2(0.6, 0.6, 0.6), { zoom: 0.6, hold: 3000 });
      await ctx.tween(1600, (k) => { I0 = from + (to - from) * k; sI0.set(+I0.toFixed(2)); drawChart(); show(); });
      I0 = to; drawChart();
      if (!ctx.alive) return;
      await heat();
      ctx.info('Hai bình nóng như nhau', `I₀ = I√2 = ${fix(I, 1)} · 1,414 ≈ <b>${fix(to, 2)} A</b>: trung bình i² = I₀²/2 = ${fix(I * I, 2)} = I². Ampe kế xoay chiều chỉ <b>${fix(rms(to), 2)} A</b> — đúng bằng dòng một chiều: đó là <b>giá trị hiệu dụng</b>.`);
    }) },
    sI, sI0,
  ]);
  ctx.runs.cucdai2 = () => go(async () => {
    I = 2; I0 = 2; sI.set(2); sI0.set(2); drawChart();
    const [q1, q2] = await heat();
    ctx.info('Kiểm tra', `Bình 1: ΔT ≈ ${fix(dT(4), 1)} °C (Q₁ = ${fix(q1 / 1000, 1)} kJ). Bình 2: ΔT ≈ ${fix(dT(2), 1)} °C (Q₂ = ${fix(q2 / 1000, 1)} kJ) — chỉ bằng <b>một nửa</b>, vì hiệu dụng của bình 2 là 2/√2 ≈ 1,41 A.`);
  });
  drawChart(); show();
  wireShort(ctx.page);
  status('Hai bình giống nhau: 200 g nước, dây nung 10 Ω', 'Bình 1 đun bằng dòng một chiều I, bình 2 bằng dòng xoay chiều biên độ I₀. Bấm "Đun 5 phút" rồi so nhiệt độ; đồ thị dưới: i² và giá trị trung bình.');
}

export const page54 = {
  title: 'Giá trị hiệu dụng',
  caption: ['Hình 5.4. Đun hai bình nước bằng dòng một chiều và xoay chiều', 'Kéo I, I₀ rồi đun; bấm "Tìm I₀" để thấy I₀ = I√2'],
  html,
  scene,
};
