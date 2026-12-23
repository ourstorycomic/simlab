// Chương 4 — Cảm ứng điện từ · trang 4.5: định luật Faraday khi B biến thiên (Dạng 4).
// Nam châm điện lõi chữ C (cuộn dây quấn trên sống lõi, nguồn điều chỉnh để bàn) tạo từ trường đều thẳng đứng trong khe (cực N trên).
// Cuộn dò dẹt N vòng, S = 20 cm² nằm ngang giữa khe (pháp tuyến ∥ B, α = 0), nối ampe kế số 0 ở giữa thành mạch kín R = 2 Ω.
// Teslamet cắm đầu dò vào khe. B tăng/giảm đều từ B₁ tới B₂ trong Δt; phát chậm (×k) để kịp quan sát; e = N·S·ΔB/Δt, i = e/R.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, emfB, cm2 } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, flatText, decal, readout, routeWire, tipOf, post, anaMeter, dcSupply, lcdPlate, arrow, stripChart, shot } from './mem-kit.js';

const DE = { N: 100, S: 20, B1: 0, B2: 0.5, dt: 0.1, R: 2 };
const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a, BC = 0xd9822b;
const XC = -0.75, YG = B0 + 0.43, ZG = 0.12;          // tâm khe nam châm (cuộn dò nằm ở đây)
const SIDE = Math.sqrt(DE.S) * 0.1;                     // 20 cm² → cạnh 4,47 cm → 0,447 đơn vị

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Trang 4.2 cho thấy: nam châm chạy càng nhanh, kim lệch càng mạnh. Faraday đo chính xác điều đó: suất điện động cảm ứng
tỉ lệ với <b>tốc độ biến thiên</b> của từ thông — không phụ thuộc từ thông lớn hay nhỏ.</p>

<h3>1. Định luật Faraday</h3>
${keybox('Suất điện động cảm ứng', `
<div class="fx"><span><b>e<sub>c</sub> = −ΔΦ/Δt</b> → <b>|e<sub>c</sub>| = |ΔΦ/Δt| = N·|Δ(B·S·cosα)|/Δt</b></span></div>
<ul>
  <li>e<sub>c</sub> (V); ΔΦ (Wb) là độ biến thiên từ thông <b>đã tính cả N</b>; Δt (s).</li>
  <li>Dấu "−" thể hiện định luật Lenz (suất điện động sinh ra dòng điện chống lại sự biến thiên).</li>
  <li>Khi chỉ B thay đổi (S, α giữ nguyên): <b>|e| = N·S·|ΔB|·cosα / Δt</b>.</li>
</ul>`)}
${keybox('Dòng điện cảm ứng', `<div class="fx"><b>i<sub>c</sub> = |e<sub>c</sub>| / R</b></div><span class="fx-note">R: điện trở toàn mạch, Ω</span>`)}
<p><b>Đọc kĩ:</b> e tỉ lệ với <b>ΔΦ/Δt</b>, không tỉ lệ với Φ. Từ thông rất lớn nhưng không đổi → e = 0.</p>

<h3>2. Ví dụ (Dạng 4)</h3>
<p>Cuộn dây <b>100 vòng</b>, mỗi vòng diện tích <b>20 cm²</b>, đặt vuông góc với từ trường; B tăng đều từ <b>0 đến 0,5 T trong 0,1 s</b>.
Điện trở cuộn dây <b>2 Ω</b> (mạch kín).</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>|e| = (100 · 0,5 · 20·10⁻⁴) / 0,1 = <b>1 V</b></div>
<div>i = 1/2 = <b>0,5 A</b></div>
</div>
<p>"Vuông góc với từ trường" ở đây là <b>mặt cuộn dây</b> vuông góc với B → pháp tuyến song song với B → α = 0, cosα = 1.</p>

${predict({
  q: 'Giữ nguyên B tăng từ 0 đến 0,5 T nhưng làm nhanh gấp đôi (Δt = 0,05 s). Suất điện động cảm ứng bằng',
  options: ['2 V', '1 V', '0,5 V', '4 V'],
  answer: 'a', run: 'nhanhgap',
  explain: '|e| = NSΔB/Δt: ΔB giữ nguyên, Δt giảm một nửa → |e| tăng gấp đôi: 100 · 20·10⁻⁴ · 0,5 / 0,05 = 2 V.',
})}

${tf({
  stem: 'Cuộn dây 100 vòng, mỗi vòng 20 cm², mặt cuộn dây vuông góc với từ trường đều; điện trở toàn mạch 2 Ω.',
  items: [
    { s: 'B tăng đều từ 0 đến 0,5 T trong 0,1 s thì dòng điện cảm ứng là 0,5 A.', a: true, why: 'e = 100·20·10⁻⁴·0,5/0,1 = 1 V → i = 0,5 A.' },
    { s: 'Khi B đạt 0,5 T rồi giữ không đổi, dòng điện cảm ứng vẫn là 0,5 A vì từ thông lớn nhất.', a: false, why: 'B không đổi → ΔΦ = 0 → e = 0 → i = 0.' },
    { s: 'B giảm đều từ 0,5 T về 0 trong 0,1 s thì dòng cảm ứng có cùng độ lớn nhưng ngược chiều lúc tăng.', a: true, why: '|ΔB| và Δt như nhau → |e| như nhau; từ thông giảm → chiều ngược lại.' },
    { s: 'Quên đổi 20 cm² sang m² thì tính được e = 10⁴ V.', a: true, why: '100·20·0,5/0,1 = 10 000 V — sai do không đổi 1 cm² = 10⁻⁴ m². Đây là lỗi hay gặp.' },
  ],
})}

${shortAns([
  { q: 'Cuộn dây 200 vòng, mỗi vòng 10 cm², mặt cuộn dây vuông góc với từ trường. B tăng đều từ 0,2 T đến 0,6 T trong 0,05 s. Độ lớn suất điện động cảm ứng bằng bao nhiêu vôn?', a: 1.6, tol: 0.01, unit: 'V',
    why: '|e| = N·S·ΔB/Δt = 200 · 10·10⁻⁴ · 0,4 / 0,05 = 1,6 V. Thử trên mô hình: N = 200, B từ 0,2 → 0,6 T… (mô hình cố định S = 20 cm² nên e gấp đôi: 3,2 V).' },
])}

${teacher(`<p>Mô hình phát chậm để kịp nhìn (hệ số ghi trên thanh thông báo); số trên ampe kế, nhãn e và đồ thị tính theo thời gian thật Δt.
B trong khe được giữ đều nhờ lõi sắt chữ C (khe hẹp) — tương ứng "từ trường đều" của đề. Teslamet cho thấy B tăng tuyến tính.</p>
<p>Đồ thị B–t và e–t đặt cạnh nhau: e là hằng số khi B tăng đều (đồ thị B là đường thẳng), e = 0 khi B đứng yên.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const later = [];

  // lõi sắt chữ C: sống phía sau, hai nhánh chìa ra trước, má cực N (trên) / S (dưới)
  const spine = rbox(0.6, 0.86, 0.26, 0.04, P.yoke); spine.position.set(XC, B0, -0.55); ctx.add(spine);
  const armB = rbox(0.6, 0.22, 1.05, 0.04, P.yoke); armB.position.set(XC, B0, -0.1); ctx.add(armB);
  const armT = rbox(0.6, 0.22, 1.05, 0.04, P.yoke); armT.position.set(XC, B0 + 0.64, -0.1); ctx.add(armT);
  const pS = rbox(0.62, 0.08, 0.6, 0.025, P.spole); pS.position.set(XC, B0 + 0.22, ZG); ctx.add(pS);
  const pN = rbox(0.62, 0.08, 0.6, 0.025, P.npole); pN.position.set(XC, B0 + 0.56, ZG); ctx.add(pN);
  const tN = decal('N', { h: 0.07 }); tN.position.set(XC - 0.24, B0 + 0.6, ZG + 0.302); ctx.add(tN, { pop: false });
  const tS = decal('S', { h: 0.07 }); tS.position.set(XC - 0.24, B0 + 0.26, ZG + 0.302); ctx.add(tS, { pop: false });
  const wind = rbox(0.74, 0.5, 0.4, 0.07, P.copper); wind.position.set(XC, B0 + 0.18, -0.55); ctx.add(wind);
  for (let k = 1; k < 7; k++) { const l = rbox(0.75, 0.007, 0.41, 0.004, 0x8a4a22, { crease: 0, edge: false, shadow: false }); l.position.set(XC, B0 + 0.18 + k * 0.07, -0.55); ctx.add(l, { pop: false }); }
  const lab = decal('NAM CHÂM ĐIỆN', { h: 0.045, color: '#3a2a1a', weight: 700 }); lab.position.set(XC, B0 + 0.42, -0.349); ctx.add(lab, { pop: false });
  // khối cọc của cuộn nam châm điện (bên phải sống lõi)
  const tb = rbox(0.34, 0.05, 0.16, 0.02, P.bakelite); tb.position.set(XC + 0.6, B0, -0.4); ctx.add(tb);
  const pA = post(P.wireRed, 0.8); pA.position.set(XC + 0.5, B0 + 0.05, -0.4);
  const pB = post(P.wireBlack, 0.8); pB.position.set(XC + 0.7, B0 + 0.05, -0.4);
  later.push(pA, pB);

  // đường sức trong khe (phía trước khe, hướng xuống từ N tới S)
  const bArr = [-0.2, 0, 0.2].map((dx) => { const a = arrow(LINE, { r: 0.012, head: 0.06 }); ctx.add(a, { pop: false }); return { a, dx }; });
  const bcArr = arrow(BC, { r: 0.014, head: 0.07 }); ctx.add(bcArr, { pop: false });

  // cuộn dò dẹt (khung vuông nhiều vòng) + que đỡ trong suốt + trụ đỡ
  const coil = new THREE.Group(); coil.position.set(XC, YG, ZG); ctx.add(coil, { pop: false });
  const sq = (h, r) => {
    const p = new THREE.CurvePath(), a = SIDE / 2, c = 0.04;
    const pts = [[-a + c, -a], [a - c, -a], [a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c], [-a + c, -a]];
    for (let i = 0; i < pts.length - 1; i++) p.add(new THREE.LineCurve3(V(pts[i][0], h, pts[i][1]), V(pts[i + 1][0], h, pts[i + 1][1])));
    return solid(new THREE.TubeGeometry(p, 80, r, 8, true), P.copper, { crease: 0 });
  };
  // số vòng nhìn thấy theo N (mỗi vòng vẽ ≈ 25 vòng thật): N = 50 → 2 lớp … 200 → 8 lớp, cuộn dày lên rõ rệt
  const turnsG = new THREE.Group(); coil.add(turnsG);
  function buildTurns(N) {
    turnsG.clear();
    const n = Math.max(2, Math.round(N / 25)), step = 0.019;
    for (let i = 0; i < n; i++) turnsG.add(sq((i - (n - 1) / 2) * step, 0.0105));
  }
  buildTurns(DE.N);
  const tabC = rbox(0.06, 0.05, 0.08, 0.015, P.bakelite); tabC.position.set(SIDE / 2 + 0.02, -0.025, 0); coil.add(tabC);
  const stickL = 0.95 - SIDE / 2;
  const stick = solid(new THREE.CylinderGeometry(0.018, 0.018, stickL, 10).rotateZ(Math.PI / 2), P.acrylic, { crease: 0 });
  stick.position.set(SIDE / 2 + 0.05 + stickL / 2, 0, 0); coil.add(stick);
  const XS = XC + 0.95 + 0.05;
  const stand = disc(0.026, YG - B0, P.steel, { seg: 12, crease: 0 }); stand.position.set(XS, B0, ZG); ctx.add(stand);
  const sb = rbox(0.24, 0.04, 0.2, 0.02, P.bakelite); sb.position.set(XS, B0, ZG); ctx.add(sb);
  const loopPath = new THREE.CatmullRomCurve3(Array.from({ length: 41 }, (_, i) => { const t = i / 40, a = SIDE / 2 + 0.02; const s = t * 4, k = Math.floor(s) % 4, f = s - Math.floor(s); const P4 = [[-a, -a], [a, -a], [a, a], [-a, a], [-a, -a]]; return V(XC + P4[k][0] + (P4[k + 1][0] - P4[k][0]) * f, YG + 0.03, ZG + P4[k][1] + (P4[k + 1][1] - P4[k][1]) * f); }), true, 'catmullrom', 0);
  const loopDots = currentDots(loopPath, 16, CUR); ctx.add(loopDots.obj, { pop: false });

  // teslamet cầm tay trên giá nhỏ, đầu dò vào khe bên trái cuộn dò
  const tm = new THREE.Group(); tm.position.set(-1.85, B0, 0.3); ctx.add(tm);
  tm.add(rbox(0.3, 0.04, 0.22, 0.015, P.bakelite));
  const tmBody = rbox(0.36, 0.5, 0.14, 0.04, 0xd9d4c8); tmBody.position.y = 0.04; tm.add(tmBody);
  const tmLcd = lcdPlate(0.28, 0.1); tmLcd.position.set(0, 0.42, 0.072); tm.add(tmLcd);
  const tmLab = decal('TESLAMET', { h: 0.04, color: '#5a5e64', weight: 700 }); tmLab.position.set(0, 0.3, 0.071); tm.add(tmLab);
  const probe = solid(new THREE.CylinderGeometry(0.014, 0.014, 0.66, 10).rotateZ(Math.PI / 2), 0x5a5e64, { crease: 0 });
  probe.position.set(0.18 + 0.33, YG - B0 - 0.0, 0); tm.add(probe);

  // nguồn điều chỉnh cấp cho nam châm điện; ampe kế số 0 ở giữa cho cuộn dò
  const sup = dcSupply({ title: 'NGUỒN NAM CHÂM ĐIỆN', flipLabel: 'CHIỀU' }); sup.obj.position.set(1.45, B0, -0.65); later.push(sup.obj);
  const am = anaMeter({ min: -1.5, max: 1.5, major: 0.5, minor: 0.05, sym: 'A', note: 'AMPE KẾ · số 0 ở giữa' }); am.obj.position.set(0.95, B0, 0.5); later.push(am.obj);
  const T = (p) => tipOf(p);
  const tSP = T(sup.plus), tSM = T(sup.minus), tA = T(pA), tB = T(pB), tMP = T(am.plus), tMM = T(am.minus);
  later.forEach((o) => ctx.add(o));
  const up = (t, oz) => [V(t.x, Y0, t.z + oz), V(t.x, t.y + 0.012, t.z + oz * 0.3), t];
  const front = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];
  const Ws = [
    routeWire([...front(tSM), V(tB.x, Y0, tSM.z + 0.2), V(tB.x, Y0, tB.z + 0.08), V(tB.x, tB.y + 0.012, tB.z + 0.024), tB], P.wireBlack),
    routeWire([...front(tSP), V(tSP.x, Y0, 0.03), V(tA.x, Y0, 0.03), V(tA.x, Y0, tA.z + 0.08), V(tA.x, tA.y + 0.012, tA.z + 0.024), tA], P.wireRed),
  ];
  // dây cuộn dò: dọc que đỡ → xuống trụ → hai làn tới ampe kế (làn trong → cọc −, làn ngoài → cọc +)
  const YS = YG + 0.03;
  const Wc = [
    routeWire([V(XC + SIDE / 2 + 0.05, YS, ZG + 0.02), V(XS - 0.04, YS, ZG + 0.02), V(XS - 0.04, Y0 + 0.04, ZG + 0.02), V(XS + 0.04, Y0, ZG + 0.06), V(XS + 0.04, Y0, 0.95), V(tMM.x, Y0, 0.95), ...front(tMM).reverse()], P.wireBlack, { r: 0.012 }),
    routeWire([V(XC + SIDE / 2 + 0.05, YS, ZG - 0.02), V(XS - 0.04, YS, ZG - 0.02), V(XS - 0.04, Y0 + 0.04, ZG - 0.02), V(XS - 0.06, Y0, ZG + 0.06), V(XS - 0.06, Y0, 1.08), V(tMP.x, Y0, 1.08), ...front(tMP).reverse()], P.wireRed, { r: 0.012 }),
  ];
  [...Ws, ...Wc].forEach((w) => ctx.add(w, { pop: false }));
  const dotsS = Ws.map((w) => { const d = currentDots(w.userData.curve, 10, CUR); ctx.add(d.obj, { pop: false }); return d; });
  const dotsC = Wc.map((w) => { const d = currentDots(w.userData.curve, 10, CUR); ctx.add(d.obj, { pop: false }); return d; });

  const rE = readout('e = 0,00 V', V(XC - 0.1, 1.35, 0.95), V(XC + 0.1, YG + 0.04, ZG + 0.2), { color: '#a0602a', minChars: 10, h: 0.15 }); ctx.add(rE.obj, { pop: false });
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 0.2, rows: [
    { name: 'B', unit: 'T', yMin: 0, yMax: 0.6, color: 0x2f5a9a },
    { name: 'e', unit: 'V', yMin: -5, yMax: 5, color: 0xa0602a },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });   // trên mặt giấy, ngoài nền xám

  /* ---------- trạng thái ---------- */
  const st = { N: DE.N, B1: DE.B1, B2: DE.B2, dt: DE.dt };
  let B = 0, e = 0, busy = false;
  function show() {
    tmLcd.show(`${fix(B, 3)} T`);
    sup.screen.show(`${fix((B / 0.6) * 5, 2)} A`);
    const i = e / DE.R;
    am.set(i);                                               // B tăng: dòng cảm ứng ra theo dây đỏ, vào cọc (+) → kim lệch phải
    if (busy) rE.set(`e = ${fix(Math.abs(e), 2)} V`); bArr.forEach(({ a, dx }) => a.aim(V(XC + dx, B0 + 0.545, ZG + 0.31), V(0, -1, 0), B > 0.01 ? 0.08 + 0.17 * (B / 0.6) : 0));
    // Lenz: B tăng (hướng xuống) → B cảm ứng hướng lên; B giảm → hướng xuống
    bcArr.aim(V(XC, e > 0 ? YG + 0.04 : YG - 0.04, ZG), V(0, e > 0 ? 1 : -1, 0), Math.abs(e) > 0.01 ? 0.1 : 0);
    const live = Math.abs(e) > 0.01, liveS = B > 0.005;
    loopDots.set(live); dotsC.forEach((d) => d.set(live)); dotsS.forEach((d) => d.set(liveS));
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    am.update(dt);
    const sc = Math.sign(e) * (0.25 + Math.min(1, Math.abs(e) / 2) * 0.6);
    loopDots.update(dt, -sc * 1.2); dotsC[0].update(dt, -sc); dotsC[1].update(dt, sc);
    dotsS[0].update(dt, -0.4); dotsS[1].update(dt, 0.4);
    chart.flush();
  });
  // B đổi đều từ b1 tới b2 trong Δt (thời gian thật), phát chậm cho đủ khoảng 2,2 s; trước/sau giữ yên một đoạn để thấy e = 0
  async function ramp(b1, b2, dT) {
    const slow = 2.2 / dT; ctx.status(`<div class="st-op">Phát chậm ×${fmt(slow, 2)}</div>Δt thật = ${fix(dT, 2)} s`); const pre = 0.25 * dT, tot = pre * 2 + dT;
    chart.reset(); chart.setTMax(tot);
    chart.guide(0, [[0, b1], [pre, b1], [pre + dT, b2], [tot, b2]]);
    const eVal = (b2 - b1) >= 0 ? emfB({ N: st.N, S: cm2(DE.S), dB: b2 - b1, dt: dT }) : -emfB({ N: st.N, S: cm2(DE.S), dB: b2 - b1, dt: dT });
    chart.guide(1, [[0, 0], [pre, 0], [pre, eVal], [pre + dT, eVal], [pre + dT, 0], [tot, 0]]);
    let lastE = 0;
    await ctx.tween(tot * slow * 1000, (k) => {
      const t = k * tot;
      B = t < pre ? b1 : t < pre + dT ? b1 + ((b2 - b1) * (t - pre)) / dT : b2;
      e = t >= pre && t < pre + dT ? eVal : 0;
      show(); chart.push(t, [B, e]); chart.cursor(t);
      if (e !== lastE) {
        sfx.pitchOf(0.5 + e / 10, { vol: 0.52 });
        lastE = e;
      }
    }, (k) => k);
    B = b2; e = 0; show(); chart.flush(true);
    return eVal;
  }
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const look = () => shot(ctx, V(XC + 0.6, YG, ZG + 0.3), { zoom: 0.55, hold: 0 });
  async function run(b1, b2, dT, title) {
    look();
    if (Math.abs(B - b1) > 1e-6) { await ctx.tween(500, (k) => { B = B + (b1 - B) * k; show(); }); B = b1; show(); }
    if (!ctx.alive) return 0;
    const eVal = await ramp(b1, b2, dT);
    ctx.unfocus();
    const i = Math.abs(eVal) / DE.R;
    status(`${title}: |e| = ${fix(Math.abs(eVal), 2)} V, i = ${fix(i, 2)} A`,
      `|e| = N·S·|ΔB|/Δt = ${st.N} · 20·10⁻⁴ · ${fix(Math.abs(b2 - b1), 2)} / ${fmt(dT, 2)} = ${fix(Math.abs(eVal), 2)} V; i = e/R = ${fix(i, 2)} A.
       ${b2 > b1 ? 'B tăng → B cảm ứng (cam) hướng lên, ngược B ngoài.' : 'B giảm → B cảm ứng hướng xuống, cùng B ngoài; dòng điện đổi chiều.'} Ngoài khoảng Δt thì e = 0.`);
    return eVal;
  }
  // xem trước khi kéo thanh trượt: B trong khe = B cuối (teslamet, nguồn, mũi tên đường sức), cuộn dò đổi số vòng,
  // đồ thị vẽ sẵn đường B–t và e–t dự kiến, nhãn e hiện giá trị sẽ đạt được
  function preview() {
    if (busy) return;
    const dT = st.dt, pre = 0.25 * dT, tot = pre * 2 + dT;
    const eVal = emfB({ N: st.N, S: cm2(DE.S), dB: st.B2, dt: dT });
    B = st.B2; e = 0; show();
    chart.reset(); chart.setTMax(tot);
    chart.guide(0, [[0, 0], [pre, 0], [pre + dT, st.B2], [tot, st.B2]]);
    chart.guide(1, [[0, 0], [pre, 0], [pre, eVal], [pre + dT, eVal], [pre + dT, 0], [tot, 0]]);
    chart.flush(true);
    rE.set(`e = ${fix(eVal, 2)} V`);
    status(`Dự kiến: |e| = ${fix(eVal, 2)} V, i = ${fix(eVal / DE.R, 2)} A`,
      `N = ${st.N} vòng, B: 0 → ${fix(st.B2, 2)} T trong Δt = ${fix(dT, 2)} s. Đồ thị đã vẽ sẵn đường dự kiến (nét mờ); bấm "Tăng B đều" để chạy.`);
  }
  const sB = rangeCtl({ label: 'B cuối', min: 0.1, max: 0.6, step: 0.05, value: st.B2, unit: 'T', show: (v) => fix(v, 2), onInput: (v) => { st.B2 = v; preview(); } });
  const sT = rangeCtl({ label: 'Δt', min: 0.05, max: 0.5, step: 0.05, value: st.dt, unit: 's', show: (v) => fix(v, 2), onInput: (v) => { st.dt = v; preview(); } });
  const sN = rangeCtl({ label: 'N', min: 50, max: 200, step: 50, value: st.N, unit: 'vòng', onInput: (v) => { st.N = v; buildTurns(v); preview(); } });
  ctx.controls([
    { label: ic('target', 'Như đề: 0 → 0,5 T trong 0,1 s'), primary: true, onClick: () => go(async () => {
      Object.assign(st, { N: DE.N, B2: DE.B2, dt: DE.dt }); sB.set(st.B2); sT.set(st.dt); sN.set(st.N); buildTurns(st.N);
      await run(0, DE.B2, DE.dt, 'Như đề');
      ctx.info('Như đề (Dạng 4)', '|e| = 100 · 0,5 · 20·10⁻⁴ / 0,1 = <b>1 V</b>; i = 1/2 = <b>0,5 A</b>. Khi B đã đạt 0,5 T và đứng yên, kim ampe kế về 0.');
    }) },
    { label: ic('play', 'Tăng B đều'), onClick: () => go(() => run(0, st.B2, st.dt, 'B tăng')) },
    { label: ic('pullOut', 'Giảm B về 0'), onClick: () => go(() => run(st.B2, 0, st.dt, 'B giảm')) },
    sB, sT, sN,
  ]);
  ctx.runs.nhanhgap = () => go(async () => {
    Object.assign(st, { N: DE.N, B2: DE.B2, dt: 0.05 }); sB.set(st.B2); sT.set(st.dt); sN.set(st.N); buildTurns(st.N);
    const eVal = await run(0, DE.B2, 0.05, 'Δt = 0,05 s');
    ctx.info('Kiểm tra', `Cùng ΔB = 0,5 T nhưng Δt = 0,05 s: |e| = <b>${fix(Math.abs(eVal), 2)} V</b> — gấp đôi so với Δt = 0,1 s.`);
  });
  wireShort(ctx.page);
  show();
  status('Cuộn dò 100 vòng, 20 cm² trong khe nam châm điện', 'Bấm "Như đề": nguồn tăng dòng điện cho nam châm điện → B trong khe tăng đều. Đọc teslamet, nhãn e, ampe kế và đồ thị.');
}

export const page45 = {
  title: 'Định luật Faraday',
  caption: ['Hình 4.5. Cuộn dò 100 vòng trong từ trường biến thiên', 'Bấm Như đề, hoặc chỉnh B, Δt, N rồi tăng / giảm B'],
  html,
  scene,
};
