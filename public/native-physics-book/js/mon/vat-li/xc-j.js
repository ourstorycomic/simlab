// Chương 5 · trang 5.10: so sánh hai phương án truyền tải (Dạng 9) + lưới điện nhiều cấp điện áp.
// Trạm A: hai đường dây song song, CÙNG P phát, CÙNG R, cosφ = 1; đường 1 điện áp U₁, đường 2 điện áp U₂ = k·U₁.
//   (1 − H₂)/(1 − H₁) = U₁²/U₂² = 1/k². Mỗi đường cuối có dãy 10 bóng đèn: số đèn sáng = H·10 (làm tròn).
//   Như đề: H₁ = 80 %, muốn H₂ = 95 % → k = √(0,2/0,05) = 2.
// Trạm B: lưới điện Việt Nam: nhà máy → tăng áp 500 kV → 220 kV → 110 kV → trung thế 22 kV → hạ áp 0,4 kV (220/380 V) → nhà.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, ratioUFor, effAfter } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { bench, rbox, disc, decal, readout, lcdPlate, glow, ball, shot } from './mem-kit.js';
import { pylon, house, xfStation, powerPlant, XC, toParent, terrain, signBoard } from './xc-kit.js';

const DE = { H1: 0.8, H2: 0.95 };
const B0 = 0.07, CUR = 0xd9a441, G0 = B0 + 0.07;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Cùng một nhà máy, cùng một đường dây. Đổi điện áp truyền tải thì hiệu suất thay đổi thế nào? Bài toán so sánh hai phương án
không cần tính từng đại lượng — chỉ cần một tỉ lệ.</p>

<h3>1. So sánh hai phương án (Dạng 9)</h3>
<p>Cùng P (phát), R, cosφ: ΔP = P²R/(U²cos²φ) tỉ lệ nghịch với U². Mà 1 − H = ΔP/P nên:</p>
${keybox('Cùng P, R, cosφ', `
<div class="fx"><b>(1 − H₂)/(1 − H₁) = U₁²/U₂²</b><span>hay <b>ΔP₂/ΔP₁ = U₁²/U₂²</b></span></div>
<p>Tăng U lên k lần → hao phí giảm <b>k²</b> lần.</p>`)}
<p><b>Ví dụ.</b> Truyền tải với hiệu suất 80 %. Muốn hiệu suất 95 % (công suất phát không đổi) thì phải tăng điện áp nơi phát lên bao nhiêu lần?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>U₂/U₁ = √((1 − 0,80)/(1 − 0,95)) = √(0,20/0,05) = √4 = <b>2 lần</b>.</div>
</div>
<p><b>Bẫy:</b> nghĩ hiệu suất từ 80 % lên 95 % chỉ "tăng 15 %" nên tăng U một chút; thật ra phần hao phí phải giảm 4 lần.</p>

<h3>2. Lưới điện nhiều cấp điện áp</h3>
<p>Ở nhà máy, máy tăng áp nâng điện áp lên rất cao để truyền đi xa; gần nơi tiêu thụ, các trạm hạ áp hạ dần điện áp xuống mức an toàn.
Lưới điện Việt Nam có các cấp: <b>500 kV</b> (đường dây Bắc – Nam), <b>220 kV</b>, <b>110 kV</b>, trung thế <b>22–35 kV</b>, hạ áp <b>220/380 V</b> (trạm B).</p>

${predict({
  q: 'Muốn công suất hao phí trên đường dây giảm 100 lần (cùng công suất phát, cùng đường dây) thì điện áp nơi phát phải',
  options: ['tăng 100 lần', 'tăng 10 lần', 'tăng 50 lần', 'giảm 10 lần'],
  answer: 'b', run: 'tram',
  explain: 'ΔP tỉ lệ nghịch với U²: ΔP giảm 100 lần ↔ U² tăng 100 lần ↔ U tăng 10 lần.',
})}

${tf({
  stem: 'Một nhà máy truyền tải điện với hiệu suất 80 %. Giữ nguyên công suất phát, đường dây và cosφ.',
  items: [
    { s: 'Tăng điện áp nơi phát lên 2 lần thì hiệu suất là 95 %.', a: true, why: '1 − H₂ = 0,2/2² = 0,05 → H₂ = 95 %.' },
    { s: 'Tăng điện áp nơi phát lên 2 lần thì công suất hao phí giảm 2 lần.', a: false, why: 'Hao phí giảm 2² = 4 lần.' },
    { s: 'Để hiệu suất đạt 99 % cần tăng điện áp nơi phát lên khoảng 4,47 lần.', a: true, why: 'k = √(0,2/0,01) = √20 ≈ 4,47.' },
    { s: 'Ở gần nơi tiêu thụ, điện áp được hạ xuống bằng máy hạ áp.', a: true, why: 'Các trạm hạ áp đưa điện áp về 22 kV, rồi 220/380 V.' },
  ],
})}

${shortAns([
  { q: 'Truyền tải với hiệu suất 90 %. Nếu tăng điện áp nơi phát lên 3 lần (công suất phát và đường dây không đổi) thì hiệu suất bằng bao nhiêu phần trăm? (làm tròn đến một chữ số thập phân)', a: 98.9, tol: 0.001, unit: '%',
    why: '1 − H₂ = 0,1/9 ≈ 0,0111 → H₂ ≈ 98,9 %.' },
])}

${teacher(`<p>Trạm A: hai đường dây vẽ giống hệt nhau, chỉ khác điện áp (màn hình ở trạm tăng áp). Mỗi dãy 10 bóng đèn biểu diễn phần trăm công suất tới nơi tiêu thụ.</p>
<p>Trạm B là sơ đồ tượng trưng các cấp điện áp; cột và trạm thấp dần theo cấp điện áp.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  // nền xanh lá đậm: dây, chấm dòng điện, cột, đèn nổi rõ (người dùng 2026-11-30)
  const ter = terrain(5.0, 2.75, { grass: 0x2f7a45, path: 0x8f7a58 }); ter.position.set(0, B0, 0.35); ctx.add(ter, { pop: false });
  const G = { A: new THREE.Group(), B: new THREE.Group() };

  /* ===== Trạm A: hai đường dây ===== */
  const A = G.A, addA = (o) => { A.add(o); return o; };
  const lines = [[-0.45, 'PHƯƠNG ÁN 1'], [0.95, 'PHƯƠNG ÁN 2']].map(([z, name]) => {
    const st = xfStation({ label: 'TĂNG ÁP', s: 1.2 }); st.obj.position.set(-1.85, G0, z); addA(st.obj);
    const l = lcdPlate(0.44, 0.13); l.position.set(-1.85, G0 + 0.3, z + 0.16); addA(l);
    const sign = signBoard(name, { w: 1.2, bh: 0.32, h: 0.34, color: z < 0 ? 0x2f5a9a : 0xb5652a }); sign.position.set(-1.85, G0 + 0.04 + 0.32 * 1.2, z - 0.05); addA(sign);   // biển tên 3D trên nóc trạm
    const pls = [-1.0, -0.2, 0.6].map((x) => { const p = pylon({ h: 1.0, w: 0.26, arm: 0.3 }); p.obj.rotation.y = Math.PI / 2; p.obj.position.set(x, G0, z); addA(p.obj); return p; });
    const hooks = pls.map((p) => [toParent(p.obj, p.hooks[2].clone()), toParent(p.obj, p.hooks[3].clone())]);
    const b0 = [0, 2].map((i) => toParent(st.obj, st.bush[i].clone()));
    const ends = [Vc(1.3, G0 + 0.45, z - 0.12), Vc(1.3, G0 + 0.45, z + 0.12)];
    const mats = [0, 1].map(() => new THREE.MeshBasicMaterial({ color: 0x5f656b }));
    const curves = [0, 1].map((k) => {
      const nodes = [b0[k], hooks[0][k], hooks[1][k], hooks[2][k], ends[k]];
      const pts = []; nodes.forEach((n, i) => { if (i) { const a = nodes[i - 1]; for (let s = 1; s <= 10; s++) { const t = s / 10; pts.push(a.clone().lerp(n, t).add(Vc(0, -0.09 * 4 * t * (1 - t), 0))); } } else pts.push(n.clone()); });
      const c = new THREE.CatmullRomCurve3(pts); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 160, 0.017, 6), mats[k]); m.raycast = () => {}; addA(m);
      return c;
    });
    // khu tiêu thụ: giá đỡ + 10 bóng đèn
    const rack = rbox(1.0, 0.06, 0.32, 0.02, 0x6d5a45); rack.position.set(1.85, G0, z); addA(rack);
    const post2 = rbox(0.05, 0.42, 0.05, 0.01, 0x6d5a45); post2.position.set(1.32, G0, z); addA(post2);
    const bulbs = Array.from({ length: 10 }, (_, i) => {
      const x = 1.42 + (i % 5) * 0.2, zz = z - 0.07 + Math.floor(i / 5) * 0.14;
      const s = disc(0.03, 0.05, 0xc9a04a, { seg: 12 }); s.position.set(x, G0 + 0.06, zz); addA(s);
      const gl = ball(0.045, 0xf2ead2, { shadow: false }); gl.position.set(x, G0 + 0.15, zz); addA(gl);
      const g = glow('#ffd27a', 0.3); g.position.set(x, G0 + 0.15, zz); addA(g);
      return { g, gl };
    });
    const rH = readout('H = 80 %', Vc(1.85, G0 + 0.62, z + 0.05), Vc(1.85, G0 + 0.2, z), { minChars: 10, h: 0.13 }); addA(rH.obj);
    const dots = curves.map((c) => { const d = currentDots(c, 16, CUR); addA(d.obj); d.set(true); return d; });
    return { l, mats, bulbs, rH, dots };
  });

  /* ===== Trạm B: lưới nhiều cấp ===== */
  const Bg = G.B, addB = (o) => { Bg.add(o); return o; };
  const plant = powerPlant(); plant.obj.position.set(-2.1, G0, -0.5); plant.obj.scale.setScalar(0.85); addB(plant.obj);
  const LV = [
    { x: -1.4, kv: '500 kV', h: 1.5, s: 1.3, name: 'TĂNG ÁP' },
    { x: -0.55, kv: '220 kV', h: 1.2, s: 1.1, name: 'HẠ ÁP' },
    { x: 0.25, kv: '110 kV', h: 0.95, s: 0.95, name: 'HẠ ÁP' },
    { x: 1.0, kv: '22 kV', h: 0.7, s: 0.8, name: 'TRUNG THẾ' },
    { x: 1.7, kv: '0,4 kV', h: 0.45, s: 0.65, name: 'HẠ THẾ' },
  ];
  const nodes = [];
  LV.forEach((L, i) => {
    const st = xfStation({ label: L.name, s: L.s }); st.obj.position.set(L.x, G0, -0.35); addB(st.obj);
    const l = lcdPlate(0.36, 0.11); l.position.set(L.x, G0 + 0.24 * L.s, -0.35 + 0.13 * L.s + 0.01); l.show(L.kv); addB(l);
    const p = pylon({ h: L.h, w: 0.24, arm: 0.26 }); p.obj.position.set(L.x + 0.42, G0, 0.25); addB(p.obj);
    nodes.push(Vc(L.x, G0 + 0.5 * L.s + 0.05, -0.35), Vc(L.x + 0.42, G0 + L.h * 0.86 - 0.13, 0.25));
    void i;
  });
  const hs = [];
  for (let i = 0; i < 4; i++) { const h = house({}); h.obj.scale.setScalar(0.8); h.obj.position.set(1.3 + (i % 2) * 0.55, G0, 0.95 + Math.floor(i / 2) * 0.45); addB(h.obj); hs.push(h); }
  nodes.unshift(Vc(-2.1, G0 + 0.4, -0.3)); nodes.push(Vc(1.45, G0 + 0.3, 0.9));
  const gridCurve = new THREE.CatmullRomCurve3(nodes, false, 'catmullrom', 0.1);
  const gm = new THREE.Mesh(new THREE.TubeGeometry(gridCurve, 300, 0.012, 6), new THREE.MeshBasicMaterial({ color: 0x4a4f57 })); gm.raycast = () => {}; addB(gm);
  const pulse = glow('#ffe07a', 0.55); addB(pulse);
  const gridDots = currentDots(gridCurve, 30, CUR); addB(gridDots.obj); gridDots.set(true);

  Object.entries(G).forEach(([k, g], i) => { g.visible = i === 0; if (k === 'B') g.position.z = 0.3; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  let H1 = DE.H1, k = 1, active = 'A', switching = false, busy = false, ph = 0;
  const H2 = () => effAfter(H1, k);
  function showA() {
    [H1, H2()].forEach((H, i) => {
      const L = lines[i];
      L.l.show(i ? `U₂ = ${fix(k, 1)}·U₁` : 'U₁');
      L.rH.set(`H${i ? '₂' : '₁'} = ${fix(H * 100, 1)} %`);
      const lit = Math.round(H * 10);
      L.bulbs.forEach((b, j) => b.g.set(j < lit ? 0.9 : 0));
      const hot = Math.min(1, (1 - H) / 0.3);
      L.mats.forEach((m) => m.color.setRGB(0.82 + 0.18 * hot, 0.84 - 0.45 * hot, 0.86 - 0.62 * hot));   // dây sáng màu trên nền đậm, đỏ dần theo hao phí
    });
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt;
    if (active === 'A') lines.forEach((L, i) => L.dots.forEach((d, j) => d.update(dt, (j ? -1 : 1) * (i ? 0.6 / k : 0.6))));
    else gridDots.update(dt, 0.5);
  });
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  function hintA() { status(`U₂ = ${fix(k, 1)}·U₁ → 1 − H₂ = (1 − H₁)/k² = ${fix((1 - H1) * 100, 1)} % / ${fix(k * k, 2)} = ${fix((1 - H2()) * 100, 2)} %`, `Hiệu suất phương án 2: H₂ = ${fix(H2() * 100, 1)} %. Hao phí giảm ${fix(k * k, 2)} lần; dây phương án 2 nguội hơn, nhiều đèn sáng hơn.`); }
  const sH = rangeCtl({ label: 'H₁', min: 60, max: 95, step: 1, value: H1 * 100, unit: '%', onInput: (v) => { if (busy) return; H1 = v / 100; showA(); hintA(); } });
  const sK = rangeCtl({ label: 'U₂/U₁', min: 1, max: 4, step: 0.1, value: k, show: (v) => fix(v, 1), onInput: (v) => { if (busy) return; k = v; showA(); hintA(); } });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  async function rampK(to, ms) { const from = k; await ctx.tween(ms, (t) => { k = from + (to - from) * t; sK.set(+k.toFixed(1)); showA(); }); k = to; showA(); hintA(); if (ctx.alive) sfx.pitchOf(H2(), { vol: 0.5 }); }
  const groups = { A: [], B: [] };
  async function pick(key) {
    if (key === active || switching) return;
    switching = true;
    sfx.vanish({ vol: 0.4 });
    const old = G[active], nw = G[key];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, 1 - t)));
    old.visible = false; old.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = key;
    if (ctx.alive) sfx.appear({ vol: 0.4 });
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    selBtns.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === key ? '' : 'none'; }));
    if (key === 'A') hintA(); else status('Trạm B · lưới điện nhiều cấp điện áp', 'Bấm "Theo dòng điện": điện được nâng lên 500 kV rồi hạ dần 220 kV → 110 kV → 22 kV → 0,4 kV (220/380 V) trước khi vào nhà.');
  }
  const btns = ctx.controls([
    { label: 'Trạm A · Hai phương án', onClick: () => pick('A') },
    { label: 'Trạm B · Lưới điện', onClick: () => pick('B') },
    { label: ic('target', 'Như đề: 80 % → 95 %'), onClick: () => go(async () => {
      H1 = DE.H1; sH.set(80); await rampK(1, 300);
      shot(ctx, Vc(0.3, 0.5, 0.25), { zoom: 0.85, hold: 5000 });
      await rampK(ratioUFor(DE.H1, DE.H2), 2400);
      ctx.info('Như đề (Dạng 9)', `U₂/U₁ = √(0,20/0,05) = <b>${fix(ratioUFor(DE.H1, DE.H2), 0)}</b>: hao phí giảm 4 lần, từ 20 % xuống 5 % → H₂ = <b>95 %</b>.`);
    }) },
    sH, sK,
    { label: ic('tower', 'Theo dòng điện'), onClick: () => go(async () => {
      shot(ctx, Vc(-0.2, 0.6, 0.0), { zoom: 0.85, hold: 9000 });
      pulse.set(1);
      const labels = ['Nhà máy phát điện (khoảng 10–22 kV)', 'Tăng áp lên 500 kV — đường dây Bắc – Nam', 'Hạ xuống 220 kV', 'Hạ xuống 110 kV', 'Trung thế 22 kV', 'Hạ thế 0,4 kV: 220/380 V vào nhà'];
      let prev = -1, lit = false;
      const kv = [15, 500, 220, 110, 22, 0.4];
      const samplesPerSegment = 20;
      const lengths = gridCurve.getLengths((nodes.length - 1) * samplesPerSegment);
      const stations = kv.map((_, i) => lengths[i ? (2 * i - 1) * samplesPerSegment : 0] / lengths.at(-1));
      await ctx.tween(8000, (t) => {
        pulse.position.copy(gridCurve.getPointAt(t));
        const i = Math.min(5, Math.floor(t * 6));
        const reached = stations.findLastIndex((at) => t >= at);
        if (ctx.alive && active === 'B' && !switching && reached > prev) {
          sfx.pitchOf(Math.log(kv[reached] / 0.4) / Math.log(500 / 0.4), { vol: 0.5 });
        }
        prev = reached;
        if (ctx.alive && active === 'B' && !switching && !lit && t > 0.95) sfx.relay({ vol: 0.45 });
        lit = t > 0.95;
        status(labels[i], 'Điện áp càng cao thì dòng điện trên dây càng nhỏ, hao phí càng ít; gần nhà thì hạ xuống mức an toàn.');
        hs.forEach((h) => h.set(t > 0.95 ? 1 : 0));
      }, (t) => t);
      pulse.set(0); hs.forEach((h) => h.set(1));
    }) },
  ]);
  const selBtns = btns.slice(0, 2); selBtns.forEach((b, i) => { b.dataset.k = 'AB'[i]; b.classList.toggle('primary', i === 0); });
  groups.A = [btns[2], sH, sK]; groups.B = [btns[5]];
  groups.B.forEach((b) => { b.style.display = 'none'; });
  ctx.runs.tram = () => go(async () => {
    if (active !== 'A') await pick('A');
    H1 = 0.8; sH.set(80); await rampK(1, 300);
    shot(ctx, Vc(0.3, 0.5, 0.25), { zoom: 0.85, hold: 6000 });
    await rampK(4, 3500);
    ctx.info('Kiểm tra', `Tăng U lên 4 lần: hao phí giảm 16 lần (1 − H: 20 % → ${fix((1 - effAfter(0.8, 4)) * 100, 2)} %). Theo cùng quy luật, U tăng <b>10 lần</b> thì hao phí giảm <b>100 lần</b>.`);
  });
  hs.forEach((h) => h.set(1));
  showA(); hintA();
  wireShort(ctx.page);
}

export const page510 = {
  title: 'So sánh phương án truyền tải, lưới điện',
  caption: ['Hình 5.10. Tăng điện áp truyền tải và lưới điện nhiều cấp', 'Trạm A: Như đề, kéo H₁ và U₂/U₁ · Trạm B: theo dòng điện'],
  html,
  scene,
};
