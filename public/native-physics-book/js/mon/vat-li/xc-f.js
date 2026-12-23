// Chương 5 · trang 5.6: máy biến áp — cấu tạo, nguyên tắc, công thức máy biến áp lí tưởng (Dạng 5).
// Lõi thép lá mỏng hình khung, cuộn sơ cấp N₁ (trụ trái) nối nguồn, cuộn thứ cấp N₂ (trụ phải) nối bảng tải (đèn + màn hình U, I).
// Số vòng vẽ theo tỉ lệ: MỖI VÒNG VẼ = 50 VÒNG THẬT (1000 vòng → 20 vòng vẽ, 50 vòng → 1 vòng vẽ), in trên nhãn đế.
// Nguồn chọn được xoay chiều (~) hoặc một chiều (=): một chiều → từ thông không đổi → U₂ = 0 (chỉ nháy lúc đóng mạch).
// Tải R = 5,5 Ω (đèn 11 V – 22 W). Như đề: N₁ = 1000, N₂ = 50, U₁ = 220 V → U₂ = 11 V, I₂ = 2 A, I₁ = 0,1 A.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, xfU2, xfI1 } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, decal, routeWire, tipOf, post, shot } from './mem-kit.js';
import { xfCore, acdcSource, loadPanel } from './xc-kit.js';

const DE = { N1: 1000, N2: 50, U1: 220, I2: 2 };
const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a, RL = 5.5, PER = 50;
const BY = B0 + 0.1;            // mặt đế gỗ

/* ---------- Hình 5.6a: sơ đồ máy biến áp ---------- */
function drawFig(cv, s) {
  const W = 560, H = 220, g = fig2d(cv, W, H);
  g.strokeStyle = '#4a5a53'; g.lineWidth = 14; g.strokeRect(200, 40, 160, 140);
  const coil = (x, n, col) => { g.strokeStyle = col; g.lineWidth = 3; for (let i = 0; i < n; i++) { const y = 62 + (i * 96) / Math.max(1, n - 1); g.beginPath(); g.ellipse(x, y, 20, 5, 0, 0, Math.PI * 2); g.stroke(); } };
  coil(200, Math.min(14, Math.max(1, Math.round(s.N1 / PER))), '#c06a35'); coil(360, Math.min(14, Math.max(1, Math.round(s.N2 / PER))), '#c06a35');
  g.strokeStyle = INK2D; g.lineWidth = 2;
  [[180, 70, 70, 70], [180, 160, 70, 160], [380, 70, 470, 70], [380, 160, 470, 160]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  g.fillStyle = INK2D; g.font = '700 15px "Be Vietnam Pro"'; g.textAlign = 'center';
  g.fillText(s.ac ? '~' : '=', 55, 120); g.beginPath(); g.arc(55, 115, 18, 0, 7); g.stroke();
  g.fillText(`N₁ = ${s.N1}`, 200, 205); g.fillText(`N₂ = ${s.N2}`, 360, 205);
  g.fillText(`U₁ = ${fix(s.U1, 0)} V`, 110, 120);
  g.fillStyle = '#c8553d'; g.fillText(`U₂ = ${fix(s.U2, s.U2 < 100 ? 1 : 0)} V`, 450, 120);
  g.fillStyle = INK2D; g.font = '600 13px "Be Vietnam Pro"';
  g.fillText(s.N2 > s.N1 ? 'MÁY TĂNG ÁP' : s.N2 < s.N1 ? 'MÁY HẠ ÁP' : 'N₂ = N₁', 280, 25);
  g.fillText('lõi thép', 280, 118);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Cục sạc điện thoại biến 220 V thành vài vôn; trạm biến áp đầu nhà máy lại nâng điện áp lên hàng trăm kilôvôn. Cả hai đều là
<b>máy biến áp</b>: thiết bị biến đổi <b>điện áp xoay chiều</b> mà <b>không làm thay đổi tần số</b>.</p>

<h3>1. Cấu tạo</h3>
<ul>
  <li><b>Lõi thép</b>: nhiều lá thép kĩ thuật điện mỏng ghép cách điện với nhau (để giảm dòng Foucault — trang 5.7).</li>
  <li>Hai cuộn dây quấn trên lõi: <b>cuộn sơ cấp N₁</b> nối với nguồn, <b>cuộn thứ cấp N₂</b> nối với tải.</li>
</ul>
<h3>2. Nguyên tắc hoạt động</h3>
<p>Dòng điện xoay chiều trong cuộn sơ cấp → <b>từ thông biến thiên</b> chạy vòng trong lõi → xuyên qua cuộn thứ cấp → trong cuộn thứ cấp xuất hiện
suất điện động cảm ứng (<b>cảm ứng điện từ</b>). Vì vậy máy biến áp <b>không hoạt động với dòng điện một chiều</b> không đổi: từ thông không đổi thì không có cảm ứng.</p>
<p>Mỗi vòng dây ở cả hai cuộn có cùng một từ thông biến thiên đi qua → suất điện động trên <b>mỗi vòng</b> như nhau. Cuộn nào nhiều vòng hơn thì điện áp lớn hơn.
Công suất gần như giữ nguyên nên điện áp tăng bao nhiêu lần thì dòng điện giảm bấy nhiêu lần.</p>
${keybox('Máy biến áp lí tưởng (bỏ qua mọi hao phí)', `
<div class="fx"><b>U₂/U₁ = N₂/N₁ = I₁/I₂</b></div>
<ul><li>N₂ > N₁: <b>máy tăng áp</b> (U₂ > U₁, I₂ < I₁); N₂ < N₁: <b>máy hạ áp</b>.</li>
<li>Chú ý tỉ số dòng điện <b>ngược</b>: I₁/I₂ (không phải I₂/I₁).</li></ul>`)}
<p><b>Ứng dụng:</b> truyền tải điện (tăng áp ở nhà máy, hạ áp ở nơi tiêu thụ), sạc điện thoại/laptop (hạ áp), lò nung cảm ứng, máy hàn (hạ áp, dòng lớn).</p>

<h3>3. Ví dụ (Dạng 5)</h3>
<p>Máy biến áp lí tưởng có N₁ = 1000 vòng, N₂ = 50 vòng, nối vào điện áp 220 V. Cuộn thứ cấp cấp dòng 2 A cho tải. Tính U₂ và I₁.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>U₂ = 220 · 50/1000 = <b>11 V</b> (hạ áp)</div>
<div>I₁ = 2 · 50/1000 = <b>0,1 A</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="xc-f-fig" style="width:100%;aspect-ratio:560/220;display:block"></canvas>
  <figcaption><b>Hình 5.6a.</b> Sơ đồ như trong đề — số vòng, nguồn và U₂ theo đúng mô hình.</figcaption>
</figure>

${predict({
  q: 'Thay nguồn xoay chiều 220 V bằng nguồn MỘT CHIỀU 12 V (giữ N₁ = 1000, N₂ = 50). Sau khi đóng mạch, đèn ở cuộn thứ cấp',
  options: ['sáng với U₂ = 0,6 V', 'sáng với U₂ = 240 V', 'không sáng (U₂ = 0), chỉ có thể nháy lúc vừa đóng mạch', 'sáng mạnh hơn vì dòng một chiều không đổi chiều'],
  answer: 'c', run: 'motchieu',
  explain: 'Dòng một chiều không đổi → từ thông trong lõi không đổi → không có suất điện động cảm ứng ở cuộn thứ cấp. Chỉ lúc vừa đóng mạch từ thông tăng từ 0 nên có xung rất ngắn.',
})}

${tf({
  stem: 'Một máy biến áp lí tưởng có cuộn sơ cấp 500 vòng nối vào điện áp xoay chiều 220 V – 50 Hz, cuộn thứ cấp 2500 vòng.',
  items: [
    { s: 'Đây là máy tăng áp, điện áp hiệu dụng ở cuộn thứ cấp là 1100 V.', a: true, why: 'U₂ = 220·2500/500 = 1100 V > U₁.' },
    { s: 'Dòng điện ở cuộn thứ cấp có tần số 250 Hz.', a: false, why: 'Máy biến áp không làm thay đổi tần số: vẫn 50 Hz.' },
    { s: 'Nếu dòng qua cuộn thứ cấp là 0,4 A thì dòng qua cuộn sơ cấp là 0,08 A.', a: false, why: 'I₁ = I₂·N₂/N₁ = 0,4·5 = 2 A. Viết ngược tỉ số sẽ ra 0,08 A.' },
    { s: 'Lõi máy biến áp làm bằng khối thép đặc để dẫn từ tốt hơn.', a: false, why: 'Lõi gồm nhiều lá thép mỏng ghép cách điện để giảm dòng Foucault.' },
  ],
})}

${shortAns([
  { q: 'Máy biến áp lí tưởng có N₁ = 2200 vòng nối vào điện áp 220 V. Muốn điện áp ra 6 V thì cuộn thứ cấp phải có bao nhiêu vòng?', a: 60, tol: 0.001, unit: 'vòng',
    why: 'N₂ = N₁·U₂/U₁ = 2200·6/220 = 60 vòng.' },
])}

${teacher(`<p>Số vòng vẽ theo quy ước <b>mỗi vòng vẽ = 50 vòng thật</b> (in trên nhãn). Tải là đèn 5,5 Ω nên ở "Như đề" I₂ = 11/5,5 = 2 A.</p>
<p>Chấm xanh chạy vòng trong lõi là từ thông: đổi chiều theo dòng xoay chiều (phát chậm); với nguồn một chiều chấm đứng yên — từ thông có nhưng không biến thiên.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const S = 1.25, OZ = 0.6, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * S, y * S + B0 * (1 - S), z * S + OZ);
  const add = (o) => { rig.add(o); return o; };
  const CZ = -0.25;

  const base = add(rbox(2.3, 0.1, 0.9, 0.03, P.wood)); base.position.set(0, B0, CZ);
  const xf = xfCore({ W: 1.7, H: 1.32, t: 0.26, dz: 0.36 }); xf.obj.position.set(0, BY, CZ); add(xf.obj);
  const fluxDots = currentDots(xf.flux, 22, LINE); xf.obj.add(fluxDots.obj);
  fluxDots.obj.children.forEach((d) => d.scale.setScalar(1.5));
  // cọc nối của hai cuộn trên đế, phía trước mỗi cuộn
  const ZP = CZ + 0.36;
  const mkPosts = (x) => [-0.14, 0.14].map((dx, i) => { const p = post(i ? P.wireBlack : P.wireRed, 0.85); p.position.set(x + dx, BY, ZP); add(p); return p; });
  const p1 = mkPosts(xf.xL), p2 = mkPosts(xf.xR);
  const t1 = p1.map(tipOf), t2 = p2.map(tipOf);
  const lab1 = add(decal('', { h: 0.05 })), lab2 = add(decal('', { h: 0.05 }));
  let c1 = null, c2 = null, leads = [];
  function label(old, text, x) { rig.remove(old); const d = decal(text, { h: 0.042, color: '#3a2a1a', weight: 800 }); d.position.set(x, B0 + 0.05, CZ + 0.452); rig.add(d); return d; }
  let L1 = lab1, L2 = lab2;
  function buildCoils(N1, N2) {
    if (c1) xf.obj.remove(c1); if (c2) xf.obj.remove(c2); leads.forEach((l) => rig.remove(l)); leads = [];
    c1 = xf.coil(-1, Math.max(1, Math.round(N1 / PER))); c2 = xf.coil(1, Math.max(1, Math.round(N2 / PER)));
    xf.obj.add(c1, c2);
    // dây ra của cuộn → cọc (đồng mảnh)
    [[c1, t1], [c2, t2]].forEach(([c, tt]) => {
      const { ends } = c.userData;
      const A = ends.a.clone().add(xf.obj.position), Bn = ends.b.clone().add(xf.obj.position);
      [[A, tt[0]], [Bn, tt[1]]].forEach(([e, t]) => {
        const w = routeWire([e, Vc(e.x, e.y, e.z + 0.05), Vc(t.x, Math.max(e.y - 0.02, t.y + 0.12), t.z - 0.04), Vc(t.x, t.y + 0.04, t.z), t], 0x9b5a2e, { r: 0.008, rad: 0.04 });
        rig.add(w); leads.push(w);
      });
    });
    L1 = label(L1, `SƠ CẤP · N₁ = ${N1} vòng (${Math.max(1, Math.round(N1 / PER))} vòng vẽ)`, xf.xL);
    L2 = label(L2, `THỨ CẤP · N₂ = ${N2} vòng (${Math.max(1, Math.round(N2 / PER))} vòng vẽ)`, xf.xR);
  }
  const tip = add(decal('mỗi vòng vẽ = 50 vòng', { h: 0.035, color: '#6b5a45', weight: 700 })); tip.position.set(0, B0 + 0.05, CZ + 0.452);

  const src = acdcSource({ title: 'NGUỒN ĐIỆN', sub: 'xoay chiều ~ 50 Hz / một chiều =' }); src.obj.position.set(-1.52, B0, -0.85); add(src.obj);
  const load = loadPanel({ title: 'BẢNG TẢI · đèn 5,5 Ω' }); load.obj.position.set(1.62, B0, -0.5); add(load.obj);
  const tSA = tipOf(src.a), tSB = tipOf(src.b), tLA = tipOf(load.a), tLB = tipOf(load.b);
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.14), Vc(t.x, t.y + 0.06, t.z + 0.14), t];
  const IN = 0.42, OUT = 0.58;
  // sơ cấp: nguồn b → cọc trái (làn trong), nguồn a → cọc phải (làn ngoài) — xoay chiều nên đổi đầu không ảnh hưởng
  const wP = [
    routeWire([...front(tSA), Vc(tSA.x, Y0, OUT), Vc(t1[1].x, Y0, OUT), ...up(t1[1])], P.wireRed),
    routeWire([...up(t1[0]).reverse(), Vc(t1[0].x, Y0, IN), Vc(tSB.x, Y0, IN), ...front(tSB).reverse()], P.wireBlack),
  ];
  // thứ cấp: cọc phải → tải a (làn trong), cọc trái → tải b (làn ngoài)
  const wS = [
    routeWire([...up(t2[1]).reverse(), Vc(t2[1].x, Y0, IN), Vc(tLA.x, Y0, IN), ...up(tLA)], P.wireRed),
    routeWire([...up(tLB).reverse(), Vc(tLB.x, Y0, OUT), Vc(t2[0].x, Y0, OUT), ...up(t2[0])], P.wireBlack),
  ];
  [...wP, ...wS].forEach(add);
  const dP = wP.map((w) => { const d = currentDots(w.userData.curve, 10, CUR); add(d.obj); return d; });
  const dS = wS.map((w) => { const d = currentDots(w.userData.curve, 10, CUR); add(d.obj); return d; });
  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), OZ);
  ctx.add(rig);

  /* ---------- trạng thái ---------- */
  let N1 = DE.N1, N2 = DE.N2, U1 = DE.U1, ac = true, on = false, busy = false, ph = 0, pulse = 0;
  const fig = ctx.page.querySelector('#xc-f-fig');
  const U2 = () => (on && ac ? xfU2(U1, N1, N2) : 0);
  const redraw = () => { if (fig) drawFig(fig, { N1, N2, U1: ac ? U1 : 12, U2: U2(), ac }); };
  function show() {
    const u2 = U2() + pulse * 3, i2 = u2 / RL, i1 = ac ? xfI1(i2, N1, N2) : (on ? 12 / 4 : 0);
    src.showU(on ? (ac ? `${fix(U1, 0)} V~` : '12,0 V=') : '0 V');
    src.showI(on ? (ac ? `${fix(i1, i1 < 1 ? 3 : 2)} A~` : `${fix(i1, 2)} A=`) : '0 A');
    load.showU(`${fix(u2, u2 < 100 ? 1 : 0)}`); load.showI(`${fix(i2, i2 < 10 ? 2 : 1)}`);
    load.set(Math.min(1, (u2 / 11) * 0.9));
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt * Math.PI * 1.0;
    pulse = Math.max(0, pulse - dt * 2.2);
    const s = on && ac ? Math.sin(ph) : 0;
    fluxDots.set(on); fluxDots.update(dt, on && ac ? 0.55 * Math.sin(ph) : pulse * 0.8);
    dP.forEach((d) => { d.set(on); d.update(dt, ac ? 0.6 * Math.cos(ph) : 0.5); });
    dS.forEach((d) => { d.set(on && (ac || pulse > 0.05)); d.update(dt, ac ? 0.6 * Math.cos(ph) * (U2() > 0 ? 1 : 0) : pulse); });
    void s;
    show();
  });
  const status = (h, tx) => ctx.status(`<div class="st-op">${h}</div>${tx}`);
  function hint() {
    if (!on) { status('Nguồn đang tắt', 'Bấm "Bật nguồn". Kéo N₁, N₂, U₁; đổi nguồn xoay chiều / một chiều.'); return; }
    if (!ac) { status('Nguồn MỘT CHIỀU: U₂ = 0', 'Dòng không đổi → từ thông trong lõi không đổi (chấm xanh đứng yên) → cuộn thứ cấp không có suất điện động. Đèn tắt.'); return; }
    const u2 = xfU2(U1, N1, N2), i2 = u2 / RL;
    status(`U₂ = U₁·N₂/N₁ = ${fix(u2, u2 < 100 ? 1 : 0)} V · ${N2 > N1 ? 'tăng áp' : N2 < N1 ? 'hạ áp' : 'giữ nguyên'}`, `I₂ = U₂/R = ${fix(i2, 2)} A → I₁ = I₂·N₂/N₁ = ${fix(xfI1(i2, N1, N2), 3)} A. Từ thông (chấm xanh) chạy vòng trong lõi, đổi chiều theo dòng điện (phát chậm).`);
  }
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const sN1 = rangeCtl({ label: 'N₁', min: 100, max: 2000, step: 50, value: N1, unit: 'vòng', onInput: (v) => { N1 = v; buildCoils(N1, N2); redraw(); hint(); } });
  const sN2 = rangeCtl({ label: 'N₂', min: 50, max: 2000, step: 50, value: N2, unit: 'vòng', onInput: (v) => { N2 = v; buildCoils(N1, N2); redraw(); hint(); } });
  const sU = rangeCtl({ label: 'U₁', min: 20, max: 240, step: 10, value: U1, unit: 'V', onInput: (v) => { U1 = v; redraw(); hint(); } });
  let onBtn, modeBtn;
  const buzzAC = () => sfx.buzz({ f: 100, dur: 0.75, vol: 0.45 });
  const setOn = (v) => {
    if (!ctx.alive) return;
    if (on !== v) sfx.toggle(v, { vol: 0.45 });
    on = v;
    if (on && ac) buzzAC();
    if (on && !ac) pulse = 1;
    onBtn.innerHTML = on ? ic('stop', 'Tắt nguồn') : ic('bolt', 'Bật nguồn');
    redraw(); hint();
  };
  const setAC = async (v) => {
    ac = v;
    await src.setMode(ac, ctx);
    if (!ctx.alive) return;
    sfx.toggle(ac, { vol: 0.45 });
    if (on && ac) buzzAC();
    modeBtn.innerHTML = ac ? ic('battery', 'Đổi sang một chiều') : ic('sine', 'Đổi sang xoay chiều');
    if (on && !ac) pulse = 1;
    redraw(); hint();
  };
  const btns = ctx.controls([
    { label: ic('bolt', 'Bật nguồn'), onClick: () => { setOn(!on); if (on) shot(ctx, W2(0, 0.8, CZ + 0.3), { zoom: 0.6, hold: 3500 }); } },
    { label: ic('battery', 'Đổi sang một chiều'), onClick: () => go(async () => { await setAC(!ac); shot(ctx, W2(0.4, 0.7, CZ + 0.2), { zoom: 0.55, hold: 3500 }); }) },
    { label: ic('target', 'Như đề: 1000/50 vòng, 220 V'), primary: true, onClick: () => go(async () => {
      N1 = DE.N1; N2 = DE.N2; U1 = DE.U1; sN1.set(N1); sN2.set(N2); sU.set(U1); buildCoils(N1, N2);
      if (!ac) await setAC(true);
      setOn(true);
      shot(ctx, W2(1.2, 0.6, -0.3), { zoom: 0.55, hold: 5000 });
      ctx.info('Như đề (Dạng 5)', `U₂ = 220 · 50/1000 = <b>11 V</b> (hạ áp); tải cần I₂ = <b>2 A</b> → I₁ = 2 · 50/1000 = <b>0,1 A</b> (màn hình dòng của nguồn).`);
    }) },
    sN1, sN2, sU,
  ]);
  onBtn = btns[0]; modeBtn = btns[1];
  ctx.runs.motchieu = () => go(async () => {
    N1 = DE.N1; N2 = DE.N2; sN1.set(N1); sN2.set(N2); buildCoils(N1, N2);
    if (on) setOn(false);
    if (ac) await setAC(false);
    shot(ctx, W2(0.6, 0.7, CZ + 0.1), { zoom: 0.55, hold: 6000 });
    await ctx.sleep(600); setOn(true);
    await ctx.sleep(2500);
    ctx.info('Kiểm tra', 'Lúc vừa bật, từ thông tăng từ 0 → đèn chỉ nháy rất ngắn. Sau đó dòng sơ cấp không đổi, từ thông <b>không biến thiên</b> (chấm xanh đứng yên) → <b>U₂ = 0</b>, đèn tắt.');
  });
  buildCoils(N1, N2); redraw(); hint(); show();
  wireShort(ctx.page);
  status('Máy biến áp: N₁ = 1000 vòng, N₂ = 50 vòng', 'Bấm "Bật nguồn" hoặc "Như đề". Mỗi vòng vẽ trên cuộn dây ứng với 50 vòng thật.');
}

export const page56 = {
  title: 'Máy biến áp',
  caption: ['Hình 5.6. Máy biến áp lõi lá thép nối bảng tải', 'Như đề: 220 V → 11 V; kéo N₁, N₂, U₁; thử nguồn một chiều'],
  html,
  scene,
};
