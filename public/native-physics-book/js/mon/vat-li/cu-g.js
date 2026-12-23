// Chương 4 — Cảm ứng điện từ · trang 4.7: đọc đồ thị Φ–t → e–t (Dạng 6).
// Ống dây đứng có lõi sắt (nam châm điện) do nguồn "theo chương trình" cấp dòng → từ thông qua vòng dây phía trên biến thiên đúng
// theo đồ thị Φ–t người học đặt (tăng – giữ – giảm). Vòng dây nối cặp LED song song ngược chiều: LED đỏ / xanh cho biết chiều dòng điện,
// độ sáng theo |e|. e = −ΔΦ/Δt = −(độ dốc) từng đoạn (vl-core graphEmf). Như đề: 0 → 0,02 Wb trong 0,04 s, giữ đến 0,06 s, về 0 lúc 0,08 s.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, graphEmf, graphAt } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, readout, routeWire, tipOf, post, arrow, dcSupply, ledPair, stripChart, shot } from './mem-kit.js';

const DE = { phi: 0.02, up: 0.04, hold: 0.02, down: 0.02 };
const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a, BC = 0xd9822b;
const SX = -0.9, SZ = 0.0, SH = 0.95, RL = 0.36;           // ống dây đứng, vòng dây phía trên
const YL = B0 + SH + 0.14;
const graphOf = (s) => {
  const t1 = s.up, t2 = t1 + s.hold, t3 = t2 + s.down;
  return [[0, 0], [t1, s.phi], [t2, s.phi], [t3, 0], [t3 + Math.max(0.01, 0.15 * t3), 0]];
};

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Đề thi rất hay cho <b>đồ thị từ thông theo thời gian</b> rồi hỏi suất điện động. Chỉ cần nhớ: <b>|e| là độ dốc</b> của đồ thị Φ–t.</p>

<h3>1. Đọc đồ thị Φ–t</h3>
${keybox('Quy tắc đọc', `
<ul>
  <li>Chia đồ thị thành <b>từng đoạn thẳng</b>; mỗi đoạn: <b>|e| = |ΔΦ/Δt|</b> = độ dốc của đoạn đó.</li>
  <li>Đoạn <b>nằm ngang</b> → <b>e = 0</b> (dù Φ đang lớn).</li>
  <li>Đoạn <b>dốc hơn</b> → |e| <b>lớn hơn</b>.</li>
  <li>Đoạn <b>đi lên</b> và đoạn <b>đi xuống</b> → e <b>trái dấu</b>: dòng điện đổi chiều.</li>
</ul>
<p>Đồ thị B–t đọc giống hệt, chỉ cần nhân thêm N·S·cosα.</p>`)}

<h3>2. Ví dụ (Dạng 6)</h3>
<p>Từ thông qua một vòng dây tăng đều từ <b>0 đến 0,02 Wb trong 0,04 s</b> đầu, giữ không đổi từ <b>0,04 s đến 0,06 s</b>, rồi giảm đều
về 0 từ <b>0,06 s đến 0,08 s</b>.</p>
<ul>
  <li>Đoạn 1: |e₁| = 0,02/0,04 = <b>0,5 V</b>.</li>
  <li>Đoạn 2: Φ không đổi → <b>e₂ = 0</b>.</li>
  <li>Đoạn 3: |e₃| = 0,02/0,02 = <b>1 V</b>, <b>ngược chiều</b> đoạn 1 (đoạn dốc gấp đôi nên e gấp đôi).</li>
</ul>

${predict({
  q: 'Với đồ thị Như đề, LED nào sáng mạnh nhất và vào lúc nào?',
  options: ['LED của đoạn 3 (0,06–0,08 s), sáng gấp đôi đoạn 1', 'LED của đoạn 1, vì Φ tăng lâu nhất', 'Cả hai LED cùng sáng mạnh ở đoạn 2 vì Φ lớn nhất', 'Không LED nào sáng vì Φ đầu và cuối đều bằng 0'],
  answer: 'a', run: 'nhuDe',
  explain: 'Đoạn 3 dốc nhất: |e₃| = 1 V gấp đôi |e₁| = 0,5 V, và ngược dấu nên LED kia sáng. Đoạn 2 nằm ngang → e = 0, không LED nào sáng.',
})}

${tf({
  stem: 'Từ thông qua một vòng dây biến thiên như ví dụ (0 → 0,02 Wb trong 0,04 s; giữ đến 0,06 s; về 0 lúc 0,08 s).',
  items: [
    { s: 'Trong khoảng 0,04 s – 0,06 s, suất điện động cảm ứng bằng 0.', a: true, why: 'Đoạn nằm ngang: ΔΦ = 0.' },
    { s: 'Suất điện động cảm ứng lớn nhất trong khoảng 0,04 s – 0,06 s vì từ thông lớn nhất.', a: false, why: 'e phụ thuộc tốc độ biến thiên, không phụ thuộc độ lớn Φ. Đoạn ngang → e = 0.' },
    { s: 'Độ lớn suất điện động trong khoảng 0,06 s – 0,08 s gấp đôi trong khoảng 0 – 0,04 s.', a: true, why: '|e₃| = 1 V, |e₁| = 0,5 V.' },
    { s: 'Dòng điện cảm ứng trong hai khoảng 0 – 0,04 s và 0,06 s – 0,08 s cùng chiều.', a: false, why: 'Một đoạn đi lên, một đoạn đi xuống → e trái dấu → dòng điện ngược chiều.' },
  ],
})}

${shortAns([
  { q: 'Từ thông qua một cuộn dây 1 vòng giảm đều từ 0,03 Wb về 0 trong 0,015 s. Điện trở vòng dây 0,5 Ω. Cường độ dòng điện cảm ứng bằng bao nhiêu ampe?', a: 4, tol: 0.01, unit: 'A',
    why: '|e| = 0,03/0,015 = 2 V → i = 2/0,5 = 4 A.' },
])}

${teacher(`<p>Nguồn "theo chương trình" điều khiển dòng điện nam châm điện sao cho từ thông qua vòng dây đúng bằng đồ thị đã đặt (đường nét đứt).
Mô hình phát chậm để kịp quan sát; số e tính theo thời gian thật của đồ thị. Hai LED mắc song song ngược chiều là cách đơn giản để "nhìn thấy" chiều dòng điện.</p>
<p>Cho học sinh tự kéo "thời gian giảm" ngắn lại: đoạn 3 dốc hơn → e lớn hơn, LED sáng hơn — liên hệ đèn pin lắc (trang 4.10).</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const later = [];

  // ống dây đứng: đế, lõi sắt, hai bích, dây quấn xoắn ốc
  const base = disc(0.36, 0.06, P.bakelite, { seg: 44 }); base.position.set(SX, B0, SZ); ctx.add(base);
  const core = disc(0.12, SH - 0.02, P.iron, { seg: 28, bevel: 0.015 }); core.position.set(SX, B0 + 0.06, SZ); ctx.add(core);
  [0.1, SH - 0.06].forEach((y) => { const f = disc(0.29, 0.035, 0x6d5a45, { seg: 40 }); f.position.set(SX, B0 + y, SZ); ctx.add(f); });
  const hp = []; const turns = 18, y0 = B0 + 0.15, y1 = B0 + SH - 0.08;
  for (let i = 0; i <= turns * 28; i++) { const u = i / (turns * 28), a = u * turns * Math.PI * 2; hp.push(V(SX + 0.205 * Math.cos(a), y0 + (y1 - y0) * u, SZ + 0.205 * Math.sin(a))); }
  const hel = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hp), turns * 28, 0.018, 8), P.copper, { crease: 0 }); ctx.add(hel);
  const fill = disc(0.19, y1 - y0, 0x8a4a22, { seg: 28, crease: 0, edge: false }); fill.position.set(SX, y0, SZ); ctx.add(fill);
  const lbl = decal('NAM CHÂM ĐIỆN', { h: 0.045, color: '#e8e2d2', weight: 700 }); lbl.position.set(SX, B0 + 0.033, SZ + 0.361); ctx.add(lbl, { pop: false });

  // vòng dây 1 vòng nằm ngang phía trên, đỡ bằng hai trụ mica; đầu dây ra phía trước
  const ring = solid(new THREE.TorusGeometry(RL, 0.022, 12, 64, Math.PI * 2 - 0.16), P.copper, { crease: 0 });
  ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 2 + 0.08; ring.position.set(SX, YL, SZ); ctx.add(ring);
  [[-1, 0], [1, 0]].forEach(([s]) => { const p = solid(new THREE.CylinderGeometry(0.02, 0.02, YL - B0, 10).translate(0, (YL - B0) / 2, 0), P.acrylic, { crease: 0 }); p.position.set(SX + s * (RL + 0.04), B0, SZ - 0.05); ctx.add(p); });
  const ZL = SZ + RL;                                         // khe của vòng ở phía trước (+z)
  const leadPost = solid(new THREE.CylinderGeometry(0.022, 0.022, YL - B0, 10).translate(0, (YL - B0) / 2, 0), P.acrylic, { crease: 0 }); leadPost.position.set(SX, B0, ZL + 0.1); ctx.add(leadPost);
  // dòng điện trên vòng: góc a đo từ +z (khe ở phía trước) quay về +x — chiều quay dương quanh +y
  const ringPath = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const a = 0.1 + (i / 40) * (Math.PI * 2 - 0.2); return V(SX + (RL + 0.03) * Math.sin(a), YL + 0.03, SZ + (RL + 0.03) * Math.cos(a)); }));
  const ringDots = currentDots(ringPath, 18, CUR); ctx.add(ringDots.obj, { pop: false });

  const leds = ledPair(); leds.obj.position.set(0.2, B0, 0.62); later.push(leds.obj);
  const tb = rbox(0.34, 0.05, 0.16, 0.02, P.bakelite); tb.position.set(-0.4, B0, -0.35); ctx.add(tb);
  const pM = post(P.wireBlack, 0.8), pP = post(P.wireRed, 0.8); pM.position.set(-0.3, B0 + 0.05, -0.35); pP.position.set(-0.5, B0 + 0.05, -0.35);
  const sup = dcSupply({ title: 'NGUỒN THEO CHƯƠNG TRÌNH', flipLabel: 'CHIỀU' }); sup.obj.position.set(1.3, B0, -0.65);
  later.push(pM, pP, sup.obj);
  const T = (p) => tipOf(p);
  const tLa = T(leds.a), tLb = T(leds.b), tPM = T(pM), tPP = T(pP), tSM = T(sup.minus), tSP = T(sup.plus);
  later.forEach((o) => ctx.add(o));
  const front = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];
  const upTo = (t, z0) => [V(t.x, Y0, z0), V(t.x, Y0, t.z + 0.08), V(t.x, t.y + 0.012, t.z + 0.024), t];
  // vòng dây → hai LED: dây a (làn trong), dây b (làn ngoài)
  const YT = YL;
  const wa = routeWire([V(SX + 0.03, YT, ZL - 0.01), V(SX + 0.03, YT, ZL + 0.1), V(SX + 0.03, Y0 + 0.03, ZL + 0.1), V(SX + 0.04, Y0, ZL + 0.16), V(SX + 0.04, Y0, 0.86), V(tLa.x, Y0, 0.86), ...upTo(tLa, 0.86).slice(1)], P.wireRed, { r: 0.013 });
  const wb = routeWire([V(SX - 0.03, YT, ZL - 0.01), V(SX - 0.03, YT, ZL + 0.1), V(SX - 0.03, Y0 + 0.03, ZL + 0.1), V(SX - 0.04, Y0, ZL + 0.16), V(SX - 0.04, Y0, 0.98), V(tLb.x, Y0, 0.98), ...upTo(tLb, 0.98).slice(1)], P.wireBlack, { r: 0.013 });
  // nguồn → cọc nam châm điện
  const ws1 = routeWire([...front(tSM), V(tSM.x, Y0, -0.15), V(tPM.x, Y0, -0.15), ...upTo(tPM, -0.15).slice(1)], P.wireBlack);
  const ws2 = routeWire([...front(tSP), V(tSP.x, Y0, -0.04), V(tPP.x, Y0, -0.04), ...upTo(tPP, -0.04).slice(1)], P.wireRed);
  const coilLead = routeWire([V(SX + 0.2, B0 + 0.16, SZ - 0.05), V(SX + 0.36, B0 + 0.07, SZ - 0.2), V(tPP.x - 0.06, B0 + 0.04, tPP.z - 0.02), V(tPP.x, tPP.y, tPP.z)], P.copper, { r: 0.011 });
  const coilLead2 = routeWire([V(SX + 0.16, y1, SZ - 0.12), V(SX + 0.4, y1 - 0.1, SZ - 0.3), V(SX + 0.4, B0 + 0.05, SZ - 0.36), V(tPM.x, B0 + 0.05, tPM.z - 0.06), V(tPM.x, tPM.y, tPM.z)], P.copper, { r: 0.011 });
  [wa, wb, ws1, ws2, coilLead, coilLead2].forEach((w) => ctx.add(w, { pop: false }));
  const dA = currentDots(wa.userData.curve, 12, CUR), dB = currentDots(wb.userData.curve, 12, CUR);
  const dS = [ws1, ws2].map((w) => currentDots(w.userData.curve, 10, CUR));
  [dA, dB, ...dS].forEach((d) => ctx.add(d.obj, { pop: false }));

  const bArr = [-0.15, 0.15].map((dx) => { const a = arrow(LINE, { r: 0.013, head: 0.07 }); ctx.add(a, { pop: false }); return { a, dx }; });
  const bcArr = arrow(BC, { r: 0.016, head: 0.08 }); ctx.add(bcArr, { pop: false });
  const rE = readout('e = 0 V', V(0.35, 1.25, 0.95), V(0.2, B0 + 0.3, 0.6), { color: '#a0602a', minChars: 10, h: 0.15 }); ctx.add(rE.obj, { pop: false });
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 0.1, rows: [
    { name: 'Φ', unit: 'Wb', yMin: 0, yMax: 0.025, color: 0x2f5a9a },
    { name: 'e', unit: 'V', yMin: -1.5, yMax: 1.5, color: 0xa0602a },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });   // trên mặt giấy, ngoài nền xám

  /* ---------- trạng thái ---------- */
  const st = { ...DE };
  let phi = 0, e = 0, busy = false;
  function prepare() {
    const g = graphOf(st), segs = graphEmf(g), tot = g[g.length - 1][0];
    const eMax = Math.max(0.5, ...segs.map((s) => Math.abs(s.e)));
    chart.reset(); chart.setTMax(tot);
    chart.setRange(0, 0, Math.max(0.01, st.phi * 1.25));
    chart.setRange(1, -eMax * 1.3, eMax * 1.3);
    chart.guide(0, g);
    chart.guide(1, segs.flatMap((s) => [[s.t0, s.e], [s.t1, s.e]]));
    chart.flush(true);
    return { g, segs, tot, eMax };
  }
  function show(eMax = 1) {
    sup.screen.show(`${fix((phi / 0.04) * 5, 2)} A`);
    rE.set(`e = ${fix(e, 2)} V`);
    // e < 0 (Φ tăng): dòng ra ở a → LED "a→b" (đỏ) sáng; e > 0: LED xanh
    leds.set(-e, Math.max(eMax, 0.5));
    bArr.forEach(({ a, dx }) => a.aim(V(SX + dx, B0 + SH - 0.02, SZ + 0.05), V(0, 1, 0), phi > 1e-4 ? 0.1 + 0.25 * (phi / Math.max(st.phi, 1e-4)) : 0));
    bcArr.aim(V(SX + 0.36, e < 0 ? YL + 0.25 : YL - 0.05, SZ + 0.15), V(0, e < 0 ? -1 : 1, 0), Math.abs(e) > 1e-3 ? 0.18 : 0);
    const live = Math.abs(e) > 1e-3;
    ringDots.set(live); dA.set(live); dB.set(live); dS.forEach((d) => d.set(phi > 1e-4));
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    const s = -Math.sign(e) * (0.3 + Math.min(1, Math.abs(e)) * 0.6);
    ringDots.update(dt, -s * 1.5); dA.update(dt, s); dB.update(dt, -s);
    dS[0].update(dt, -0.35); dS[1].update(dt, 0.35);
    chart.flush();
  });
  async function play() {
    const { g, tot, eMax } = prepare();
    const slow = 4.2 / tot;
    let lastSign = 0;
    await ctx.tween(tot * slow * 1000, (k) => {
      const t = k * tot, r = graphAt(g, t);
      phi = r.phi; e = t < g[g.length - 2][0] ? r.e : 0;
      chart.push(t, [phi, e]); chart.cursor(t); show(eMax);
      const sign = Math.sign(e);
      if (sign !== lastSign) {
        if (sign) sfx.pitchOf(0.5 + sign * (0.12 + 0.1 * Math.abs(e)), { vol: 0.55 });
        lastSign = sign;
      }
    }, (k) => k);
    phi = 0; e = 0; show(eMax); chart.flush(true);
  }
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const look = () => shot(ctx, V(-0.3, 0.7, 0.45), { zoom: 0.62, hold: 4800 });
  const summary = () => {
    const segs = graphEmf(graphOf(st)).slice(0, 3);
    return segs.map((s, i) => `đoạn ${i + 1}: |e| = ${fix(Math.abs(s.e), 2)} V`).join(' · ');
  };
  const sPhi = rangeCtl({ label: 'Φ max', min: 0.01, max: 0.04, step: 0.005, value: st.phi, unit: 'Wb', show: (v) => fix(v, 3), onInput: (v) => { st.phi = v; prepare(); } });
  const sUp = rangeCtl({ label: 'tăng trong', min: 0.01, max: 0.08, step: 0.01, value: st.up, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { st.up = v; prepare(); } });
  const sHold = rangeCtl({ label: 'giữ', min: 0, max: 0.06, step: 0.01, value: st.hold, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { st.hold = v; prepare(); } });
  const sDown = rangeCtl({ label: 'giảm trong', min: 0.01, max: 0.08, step: 0.01, value: st.down, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { st.down = v; prepare(); } });
  ctx.controls([
    { label: ic('target', 'Như đề'), primary: true, onClick: () => go(async () => {
      Object.assign(st, DE); sPhi.set(st.phi); sUp.set(st.up); sHold.set(st.hold); sDown.set(st.down);
      look(); await play();
      status('Như đề: |e₁| = 0,5 V · e₂ = 0 · |e₃| = 1 V', 'Đoạn 1 tăng: LED đỏ sáng vừa; đoạn 2 ngang: không LED nào sáng; đoạn 3 giảm dốc gấp đôi: LED xanh sáng mạnh gấp đôi (ngược chiều).');
    }) },
    { label: ic('graph', 'Chạy theo đồ thị đã đặt'), onClick: () => go(async () => { look(); await play(); status('Kết quả đồ thị đã đặt', summary()); }) },
    sPhi, sUp, sHold, sDown,
  ]);
  ctx.runs.nhuDe = () => go(async () => {
    Object.assign(st, DE); sPhi.set(st.phi); sUp.set(st.up); sHold.set(st.hold); sDown.set(st.down);
    look(); await play();
    ctx.info('Kiểm tra', 'Đoạn 3 (0,06–0,08 s) dốc nhất: |e₃| = <b>1 V</b>, gấp đôi |e₁| = 0,5 V và ngược chiều → LED xanh sáng mạnh nhất. Đoạn 2 nằm ngang: không LED nào sáng.');
  });
  wireShort(ctx.page);
  prepare(); show();
  status('Từ thông qua vòng dây chạy theo đồ thị Φ–t (nét đứt)', 'Bấm "Như đề" hoặc chỉnh Φ max, thời gian tăng / giữ / giảm rồi bấm "Chạy theo đồ thị". Quan sát hai LED và đồ thị e–t.');
}

export const page47 = {
  title: 'Đồ thị Φ–t và suất điện động',
  caption: ['Hình 4.7. Từ đồ thị Φ–t đến đồ thị e–t', 'Như đề hoặc tự đặt đồ thị rồi Chạy; LED đỏ / xanh chỉ chiều dòng'],
  html,
  scene,
};
