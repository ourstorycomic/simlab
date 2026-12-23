// Chương 5 · trang 5.5: công suất, nhiệt lượng trên điện trở thuần (Dạng 4) — bàn là 220 V – 1000 W.
// Ổ cắm qua ổn áp (chỉnh được U hiệu dụng) có oát kế; bàn là vỏ trong suốt thấy dây nung; đồng hồ bấm giây; đồ thị u, i (cùng pha) và p = ui.
// Như đề: dùng đúng định mức 10 phút → R = U²/P = 48,4 Ω; I = P/U ≈ 4,55 A; I₀ = I√2 ≈ 6,43 A; Q = Pt = 6·10⁵ J.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, ratedR, ratedI, peak } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, routeWire, readout, stripChart, glow, shot } from './mem-kit.js';
import { socketMeter, flatIron, stopwatch, variac, XC } from './xc-kit.js';

const DE = { U: 220, P: 1000, t: 600 };
const RI = ratedR(DE.U, DE.P);                      // 48,4 Ω
const B0 = 0.07, CUR = 0xd9a441;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Trên bàn là ghi <b>220 V – 1000 W</b>. Đó là các giá trị <b>hiệu dụng</b>: dùng đúng 220 V thì bàn là toả nhiệt với công suất 1000 W.
Từ hai con số này tính được điện trở, dòng điện và nhiệt lượng.</p>

<h3>1. Công suất và nhiệt lượng trên điện trở thuần</h3>
${keybox('Dùng giá trị hiệu dụng U, I', `
<div class="fx"><b>P = UI = I²R = U²/R</b><b>Q = I²Rt = Pt</b></div>
<p>Với điện trở thuần, u và i <b>cùng pha</b>: cùng lúc đạt cực đại, cùng lúc bằng 0.</p>`)}
<p>Công suất tức thời p = u·i luôn ≥ 0 và dao động từ 0 đến 2P với tần số gấp đôi; giá trị trung bình của nó chính là <b>P = UI</b> (đồ thị dưới cùng của mô hình).</p>

<h3>2. Ví dụ (Dạng 4)</h3>
<p>Bàn là ghi 220 V – 1000 W dùng đúng định mức trong 10 phút. Tính điện trở, cường độ hiệu dụng, cường độ cực đại và nhiệt lượng toả ra.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>R = U²/P = 220²/1000 = <b>48,4 Ω</b></div>
<div>I = P/U = 1000/220 ≈ <b>4,55 A</b></div>
<div>I₀ = I√2 ≈ <b>6,43 A</b></div>
<div>Q = Pt = 1000 · 600 = <b>6·10⁵ J</b>.</div>
</div>
<p><b>Chú ý:</b> R của bàn là coi như không đổi. Dùng ở điện áp khác định mức thì tính lại bằng <b>P' = U'²/R</b>, không giữ nguyên 1000 W.</p>

${predict({
  q: 'Cắm bàn là 220 V – 1000 W vào nguồn xoay chiều 110 V (coi điện trở không đổi). Công suất của bàn là khi đó là',
  options: ['1000 W', '500 W', '250 W', '2000 W'],
  answer: 'c', run: 'mot10',
  explain: 'R = 48,4 Ω không đổi; P\' = U\'²/R = 110²/48,4 = 250 W — điện áp giảm 2 lần thì công suất giảm 4 lần.',
})}

${tf({
  stem: 'Một bàn là ghi 220 V – 1000 W được dùng đúng định mức.',
  items: [
    { s: 'Điện trở của bàn là là 48,4 Ω.', a: true, why: 'R = U²/P = 48 400/1000 = 48,4 Ω.' },
    { s: 'Cường độ dòng điện cực đại qua bàn là khoảng 4,55 A.', a: false, why: '4,55 A là hiệu dụng; cực đại I₀ = 4,55·√2 ≈ 6,43 A.' },
    { s: 'Trong 10 phút bàn là toả ra nhiệt lượng 6·10⁵ J.', a: true, why: 'Q = Pt = 1000·600 = 6·10⁵ J.' },
    { s: 'Điện năng bàn là tiêu thụ trong 2 giờ là 2 kWh.', a: true, why: 'A = Pt = 1 kW · 2 h = 2 kWh.' },
  ],
})}

${shortAns([
  { q: 'Ấm điện ghi 220 V – 1100 W dùng đúng định mức. Cường độ dòng điện cực đại qua ấm bằng bao nhiêu ampe? (làm tròn đến hai chữ số thập phân)', a: 7.07, tol: 0.005, unit: 'A',
    why: 'I = 1100/220 = 5 A → I₀ = 5√2 ≈ 7,07 A.' },
  { q: 'Bàn là 220 V – 1000 W cắm vào điện áp hiệu dụng 200 V (điện trở không đổi). Công suất bàn là bằng bao nhiêu oát? (làm tròn đến hàng đơn vị)', a: 826, tol: 0.003, unit: 'W',
    why: 'R = 48,4 Ω → P = 200²/48,4 ≈ 826 W.' },
])}

${teacher(`<p>Ổ cắm lấy điện qua ổn áp nên chỉnh được U hiệu dụng để thấy P = U²/R. Đồng hồ bấm giây chạy nhanh ×100; oát kế, nhiệt lượng là số thật.</p>
<p>Đồ thị u, i, p dùng thang 2 chu kì của 50 Hz (0,04 s). Đường nét đứt ở hàng i là giá trị hiệu dụng, ở hàng p là công suất trung bình.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const S = 1.3, OZ = 0.32, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * S, y * S + B0 * (1 - S), z * S + OZ);
  const add = (o) => { rig.add(o); return o; };

  // ổn áp (biến áp tự ngẫu) + ổ cắm có oát kế
  const vr = variac(); vr.obj.position.set(-1.65, B0, -0.75); add(vr.obj);
  const sm = socketMeter(); sm.obj.position.set(-0.8, B0, -0.85); add(sm.obj);
  add(routeWire([Vc(-1.26, B0 + 0.2, -0.75), Vc(-1.2, B0 + 0.2, -0.75), Vc(-1.2, Y0, -0.75), Vc(-1.12, Y0, -0.86)], 0x34302d, { r: 0.02 }));
  // phích cắm: thân + hai chân thép; cắm (z = PZ_IN) / rút ra nằm trên bàn (z = PZ_OUT) có hoạt cảnh
  const PZ_IN = -0.85 + 0.235, PZ_OUT = -0.32, PY_IN = B0 + 0.12, PY_OUT = B0 + 0.045;
  const plug = new THREE.Group(); add(plug);
  plug.add(rbox(0.1, 0.09, 0.09, 0.02, 0x34302d)); plug.children[0].position.set(0, -0.045, 0.0);
  [-0.025, 0.025].forEach((x) => { const pin = disc(0.008, 0.07, P.steel, { seg: 8, crease: 0, edge: false, y0: -0.035 }); pin.rotation.x = Math.PI / 2; pin.position.set(x, 0, -0.08); plug.add(pin); });
  const relief = disc(0.03, 0.05, 0x34302d, { seg: 12, crease: 0, y0: -0.025 }); relief.rotation.x = Math.PI / 2; relief.position.set(0, 0, 0.065); plug.add(relief);
  const spark = glow('#cfe6ff', 0.35); spark.position.set(-0.8, B0 + 0.12, -0.62); add(spark);
  let plugZ = PZ_OUT, plugY = PY_OUT, lead = null;
  const placePlug = () => {
    plug.position.set(-0.8, plugY, plugZ);
    if (lead) rig.remove(lead);
    lead = routeWire([Vc(-0.8, Y0 + 0.004, -0.12), Vc(-0.8, Y0 + 0.004, plugZ + 0.16), Vc(-0.8, plugY, plugZ + 0.12), Vc(-0.8, plugY, plugZ + 0.08)], 0x34302d, { r: 0.022, rad: 0.05 });
    rig.add(lead);
  };
  placePlug();
  // đế gốm + bàn là (phóng to)
  const trivet = add(rbox(1.9, 0.05, 0.95, 0.03, XC.conc)); trivet.position.set(0.2, B0, 0.35);
  const IS = 1.85, IP = Vc(0.3, B0 + 0.05, 0.35);
  const iron = flatIron(); iron.obj.scale.setScalar(IS); iron.obj.position.copy(IP); add(iron.obj);
  const tail = iron.cordAt.clone().multiplyScalar(IS).add(IP);
  const cord = routeWire([tail, Vc(tail.x - 0.2, tail.y, tail.z), Vc(tail.x - 0.2, Y0 + 0.004, tail.z), Vc(tail.x - 0.2, Y0 + 0.004, -0.12), Vc(-0.8, Y0 + 0.004, -0.12)], 0x34302d, { r: 0.022 });
  add(cord);
  const dots = currentDots(cord.userData.curve, 16, CUR); add(dots.obj);
  // hơi nước bốc lên từ đế bàn là
  const steam = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.userData.k = i / 8; add(m); return m; });
  const sw = stopwatch({ r: 0.3 }); sw.obj.position.set(1.6, B0, -0.6); sw.obj.rotation.x = -0.3; add(sw.obj);
  const rQ = readout('Q = 0 J', Vc(1.55, 1.3, 0.25), Vc(0.55, B0 + 0.6, 0.35), { minChars: 12, h: 0.13 }); add(rQ.obj);
  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), OZ);
  ctx.add(rig);

  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 0.04, tFmt: (v) => fix(v, 2), rows: [
    { name: 'u', unit: 'V', yMin: -340, yMax: 340, color: 0x2f5a9a },
    { name: 'i', unit: 'A', yMin: -7.5, yMax: 7.5, color: 0xa0602a },
    { name: 'p', unit: 'W', yMin: 0, yMax: 2400, color: 0xc8553d },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let U = DE.U, on = false, t = 0, busy = false, ph = 0, heatK = 0;
  const Pw = () => (U * U) / RI, Ie = () => U / RI;
  function drawChart() {
    chart.reset();
    const U0 = peak(U), I0 = peak(Ie());
    for (let k = 0; k <= 160; k++) { const tt = (0.04 * k) / 160, c = Math.cos(2 * Math.PI * 50 * tt); chart.push(tt, [U0 * c, I0 * c, U0 * I0 * c * c]); }
    chart.guide(1, [[0, Ie()], [0.04, Ie()]]);
    chart.guide(2, [[0, Pw()], [0.04, Pw()]]);
    chart.mark(1, 0.035, Ie(), `I = ${fix(Ie(), 2)}`);
    chart.mark(2, 0.035, Pw(), `P = ${fix(Pw(), 0)}`);
    chart.mark(1, 0.0, I0, `I₀ = ${fix(I0, 2)}`);
    chart.flush(true);
  }
  function show() {
    sm.show(on ? `${fix(Pw(), 0)} W · ${fix(Ie(), 2)} A` : '0 W');
    vr.set(U);
    rQ.set(`Q = ${t > 0 ? sciA(Pw() * t, 2) : '0'} J`);
    sw.set(t);
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    ph += dt * Math.PI;
    dots.update(dt, on ? 0.7 * Math.cos(ph) : 0);
    heatK += ((on ? Math.min(1, Pw() / 1000) : 0) - heatK) * Math.min(1, dt * 0.8);
    iron.heat(heatK);
    steam.forEach((m) => {
      m.userData.k = (m.userData.k + dt * 0.35) % 1; const k = m.userData.k;
      m.position.set(0.3 + 0.75 + Math.sin(k * 9 + m.id) * 0.06, B0 + 0.12 + k * 0.8, 0.35 + Math.cos(k * 7 + m.id) * 0.12);
      m.scale.setScalar(0.6 + k * 1.6); m.material.opacity = heatK > 0.3 ? 0.35 * (1 - k) * heatK : 0;
    });
  });
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  // hoạt cảnh cắm / rút phích: phích nhấc lên, trượt vào ổ, tia lửa nhỏ loé ở ổ cắm; rút ra thì trượt ra và hạ xuống bàn
  async function setPlug(v) {
    if (v === on) return;
    shot(ctx, W2(-0.8, 0.3, -0.45), { zoom: 0.5, hold: 2600 });
    const z0 = plugZ, y0 = plugY, z1 = v ? PZ_IN : PZ_OUT, y1 = v ? PY_IN : PY_OUT;
    await ctx.tween(900, (k) => {
      const lift = Math.sin(k * Math.PI) * 0.06;
      plugZ = z0 + (z1 - z0) * k; plugY = y0 + (y1 - y0) * Math.min(1, k * 1.6) + lift; placePlug();
    });
    if (!ctx.alive) return;
    plugZ = z1; plugY = y1; placePlug();
    sfx.latch({ vol: 0.55 });
    sfx.spark({ vol: 0.35 });
    on = v; dots.set(on); if (on) t = 0;
    await ctx.tween(260, (k) => spark.set((1 - k) * 0.9));
    spark.set(0);
    show();
    if (plugBtn) plugBtn.innerHTML = on ? ic('plug', 'Rút phích điện') : ic('plug', 'Cắm phích điện');
  }
  async function runFor(sec, ms) {
    await setPlug(true);
    if (!ctx.alive) return;
    t = 0; show();
    sfx.stopwatch({ vol: 0.45 });
    await ctx.tween(ms, (k) => { t = sec * k; show(); }, (k) => k);
    t = sec; show();
    if (ctx.alive) sfx.stopwatch({ vol: 0.55 });
  }
  const sU = rangeCtl({ label: 'U (ổn áp)', min: 100, max: 240, step: 5, value: U, unit: 'V', onInput: (v) => { if (busy) return; U = v; drawChart(); show(); hint(); if (on) sfx.pitchOf(Pw() / ((240 * 240) / RI), { vol: 0.5 }); } });
  function hint() { status(`U = ${U} V → P = U²/R = ${fix(Pw(), 0)} W`, `R = 48,4 Ω không đổi; I = U/R = ${fix(Ie(), 2)} A, I₀ = ${fix(peak(Ie()), 2)} A. Đồ thị: u và i cùng pha; p dao động 0 → ${fix(2 * Pw(), 0)} W, trung bình ${fix(Pw(), 0)} W.`); }
  let plugBtn = null;
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: 220 V, 10 phút'), primary: true, onClick: () => go(async () => {
      U = DE.U; sU.set(U); drawChart();
      shot(ctx, W2(0.1, 0.5, 0.1), { zoom: 0.7, hold: 6500 });
      await runFor(DE.t, 6000);
      status(`10 phút: Q = Pt = ${sciA(Pw() * DE.t, 0)} J`, `Oát kế: 1000 W, 4,55 A. R = 220²/1000 = 48,4 Ω; I₀ = 4,55·√2 ≈ 6,43 A (đỉnh hàng i của đồ thị).`);
      ctx.info('Như đề (Dạng 4)', `R = U²/P = <b>${fix(RI, 1)} Ω</b>; I = P/U ≈ <b>${fix(ratedI(220, 1000), 2)} A</b>; I₀ = I√2 ≈ <b>${fix(peak(ratedI(220, 1000)), 2)} A</b>; Q = Pt = 1000·600 = <b>6·10⁵ J</b>.`);
    }) },
    { label: ic('plug', 'Cắm phích điện'), onClick: () => go(async () => { await setPlug(!on); if (on) hint(); else status('Đã rút phích điện', 'Không có dòng điện → oát kế về 0, đèn báo tắt, bàn là nguội dần.'); }) },
    sU,
  ]);
  plugBtn = btns[1];
  ctx.runs.mot10 = () => go(async () => {
    U = 110; sU.set(110); drawChart(); hint();
    shot(ctx, W2(-0.8, 0.45, -0.6), { zoom: 0.5, hold: 5000 });
    await runFor(60, 3000);
    ctx.info('Kiểm tra', `U = 110 V: oát kế chỉ <b>${fix(Pw(), 0)} W</b> = 110²/48,4. Điện áp giảm 2 lần → công suất giảm <b>4 lần</b>.`);
  });
  void plugBtn;
  drawChart(); show(); hint();
  wireShort(ctx.page);
  status('Bàn là 220 V – 1000 W cắm qua ổn áp có oát kế', 'Bấm "Như đề" để dùng đúng định mức 10 phút; kéo U để thấy P = U²/R; đồ thị dưới: u, i cùng pha và p = ui.');
}

export const page55 = {
  title: 'Công suất và nhiệt lượng',
  caption: ['Hình 5.5. Bàn là 220 V – 1000 W qua ổn áp và oát kế', 'Như đề: 10 phút → Q = 6·10⁵ J; kéo U để thấy P = U²/R'],
  html,
  scene,
};
