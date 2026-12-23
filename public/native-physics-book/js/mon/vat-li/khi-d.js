// Chương 2 — Khí lí tưởng · trang 2.6 (định luật Charles — đẳng áp) và 2.7 (quá trình đẳng tích, van an toàn).
// Nhiệt độ chỉnh bằng thanh trượt nên không đặt nhiệt kế trên mô hình (góp ý người dùng 2026-11-28): số đo in ở bảng trên giấy.
import { sfx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fmt, toK, toC, charles, isochoric, stateT, moles, ATM } from './vl-core.js';
import { P, bench, rbox, disc, rodX, solid, arrow, glow, routeWire, shot } from './mem-kit.js';
import { rangeCtl } from './vl-ui.js';
import { ic } from './icons.js';
import { KM, gasCyl, hotplate, bottle, safetyValve, dialGauge, paperTable, paperGraph, puffs, V3 } from './khi-mem.js';

/* ======================================================================
 * 2.6 · ĐỊNH LUẬT CHARLES (ĐẲNG ÁP)
 * ====================================================================== */
const DE26 = { S: 80, h1: 7.5, t1: 27, t2: 127, p: 1 };      // cm², cm, °C, °C, atm (pit-tông nhẹ, khí quyển 1 atm)
const V1_26 = DE26.S * DE26.h1;                           // 600 cm³
const V26 = (t) => charles(V1_26, toK(DE26.t1), toK(t));   // cm³

const html26 = `
<p class="lead">Quả bóng bay đem ra chỗ lạnh bị xẹp bớt, đem lại chỗ ấm thì căng lên. Áp suất bên trong gần như không đổi
(bằng áp suất bên ngoài), chỉ có thể tích thay đổi theo nhiệt độ.</p>

${keybox('Định luật Charles (đẳng áp)', `
<p>Với một lượng khí xác định, ở <b>áp suất không đổi</b>, thể tích <b>tỉ lệ thuận</b> với nhiệt độ tuyệt đối:</p>
<div class="fx"><b>V/T = hằng số ⇒ V₁/T₁ = V₂/T₂</b></div><span class="fx-note">T theo kelvin</span>
<p>Đồ thị V–T: đường thẳng <b>kéo dài đi qua gốc O</b>.</p>`)}

<h3>Vì sao phải dùng nhiệt độ kelvin?</h3>
<p>V tỉ lệ thuận với <b>T</b>, không phải với t (°C). Nếu dùng °C sẽ gặp vô lí: ở 0 °C thể tích bằng 0? Trên mô hình, bấm
<i>Trục: K / °C</i> để thấy cùng một đường thẳng: trên trục K nó đi qua gốc; trên trục °C nó cắt trục nhiệt độ tại <b>−273 °C</b>.</p>

<h3>Ví dụ (Dạng 6) — dữ kiện của mô hình</h3>
<p>Xi lanh thẳng đứng tiết diện <b>${DE26.S} cm²</b>, pit-tông nhẹ trượt không ma sát, bên trên là khí quyển. Cột khí cao <b>${fix(DE26.h1)} cm</b>
(V₁ = ${fmt(V1_26, 3)} cm³) ở <b>${DE26.t1} °C</b>. Đun nóng đẳng áp đến <b>${DE26.t2} °C</b>. Tính thể tích khí và độ cao cột khí.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>T₁ = 300 K, T₂ = 400 K</div>
<div>V₂ = 600·400/300 = <b>${fmt(V26(DE26.t2), 3)} cm³</b> → h₂ = 800/80 = <b>${fix(V26(DE26.t2) / DE26.S)} cm</b>.</div>
</div>
<p>Cùng tỉ lệ với ví dụ trong đề: 3 L khí ở 27 °C nung đẳng áp đến 127 °C thành 4 L.</p>

<h3>Khí cầu</h3>
<p>Không khí nóng trong khí cầu nở ra, bớt đặc → nhẹ hơn không khí lạnh bên ngoài → khí cầu bay lên.</p>

${predict({
  q: `Đun khí trong xi lanh từ ${DE26.t1} °C lên ${DE26.t2} °C, áp suất không đổi. Thể tích khí là bao nhiêu?`,
  options: [`${fmt(V1_26 * DE26.t2 / DE26.t1, 4)} cm³`, '800 cm³', '600 cm³ vì áp suất không đổi', '1200 cm³'],
  answer: 'b', run: 'dun',
  explain: `V₂ = V₁T₂/T₁ = 600·400/300 = 800 cm³. Đáp án ${fmt(V1_26 * DE26.t2 / DE26.t1, 4)} cm³ là lỗi dùng °C (600·127/27).`,
})}

${tf({
  stem: `Khí trong xi lanh (pit-tông nhẹ, áp suất không đổi) có V₁ = ${V1_26} cm³ ở ${DE26.t1} °C.`,
  items: [
    { s: `Ở ${DE26.t2} °C thể tích khí là 800 cm³.`, a: true, why: 'V₂ = 600·400/300 = 800 cm³.' },
    { s: 'Đun khí từ 27 °C lên 54 °C (nhiệt độ °C gấp đôi) thì thể tích gấp đôi.', a: false, why: `Phải dùng K: 300 K → 327 K, thể tích chỉ tăng ${fmt(327 / 300, 3)} lần (≈ ${fmt(V26(54), 3)} cm³).` },
    { s: `Khi đun lên ${DE26.t2} °C, pit-tông đi lên ${fix((V26(DE26.t2) - V1_26) / DE26.S)} cm.`, a: true, why: `Δh = ΔV/S = 200/80 = ${fix((V26(DE26.t2) - V1_26) / DE26.S)} cm.` },
    { s: 'Đồ thị thể tích theo nhiệt độ °C là đường thẳng đi qua gốc toạ độ.', a: false, why: 'Theo °C là đường thẳng cắt trục t tại −273 °C; chỉ theo T (K) mới kéo dài đi qua gốc.' },
  ],
})}

${teacher(`<p>Xi lanh tiết diện ${DE26.S} cm², ống thuỷ tinh 12 cm, vẽ đúng tỉ lệ (đọc h trên vạch chia của ống). Pit-tông nhẹ, không có cần: khí luôn ở áp suất
khí quyển 1 atm (áp kế đứng yên) — đó chính là điều kiện "đẳng áp". Đường nét đứt trên đồ thị là phần <b>ngoại suy</b>: khí thật hoá lỏng trước khi tới 0 K.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): xi lanh thuỷ tinh S = 80 cm², pit-tông nhôm nhẹ không cần (khí quyển ép lên: mũi tên xanh) trên bếp điện;
// áp kế đứng yên 1 atm (đẳng áp). Không đặt nhiệt kế (nhiệt độ chỉnh bằng thanh trượt) — số in ở bảng giấy; đồ thị V–T / V–t trước bàn.
const B0 = 0.07, K26 = 0.11;
function heatHum(ctx) { return loop(ctx, 'hum', { rate: 50, vol: 0.35 }); }
/** Khí cầu mô hình buộc dây vào cọc: vỏ 8 múi đỏ – kem, giỏ mây, đầu đốt có lửa; setLift(k) bay lên (0…1), burn(k) lửa. Gốc ở cọc. */
function balloon() {
  const obj = new THREE.Group();
  const peg = disc(0.05, 0.05, P.bakelite, { seg: 16 }); obj.add(peg);
  const fly = new THREE.Group(); obj.add(fly);
  const prof = [[0.07, 0], [0.1, 0.06], [0.22, 0.2], [0.34, 0.38], [0.4, 0.56], [0.41, 0.7], [0.37, 0.84], [0.27, 0.96], [0.13, 1.03], [0.0001, 1.05]];
  const V2 = prof.map(([r, y]) => new THREE.Vector2(r, y));
  for (let i = 0; i < 8; i++) {
    const g = solid(new THREE.LatheGeometry(V2, 6, (i * Math.PI) / 4, Math.PI / 4), i % 2 ? 0xe9dfc6 : 0xd2452e, { crease: 0, side: THREE.DoubleSide });
    g.position.y = 0.34; fly.add(g);
  }
  const ringT = solid(new THREE.TorusGeometry(0.075, 0.01, 6, 20), 0x5a4a3a, { crease: 0 }); ringT.rotation.x = Math.PI / 2; ringT.position.y = 0.34; fly.add(ringT);
  const basket = rbox(0.17, 0.13, 0.17, 0.03, 0xa8743f); basket.position.y = 0.06; fly.add(basket);
  const rimB = rbox(0.19, 0.025, 0.19, 0.01, 0x6d4a2a, { crease: 0 }); rimB.position.y = 0.18; fly.add(rimB);
  const ropes = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([x, z]) => [V3(x * 0.08, 0.19, z * 0.08), V3(x * 0.05, 0.34, z * 0.05)])), new THREE.LineBasicMaterial({ color: 0x5a4a3a }));
  ropes.raycast = () => {}; fly.add(ropes);
  const burner = disc(0.03, 0.04, P.steel, { seg: 12 }); burner.position.y = 0.24; fly.add(burner);
  const flame = glow('#ffb04a', 0.35); flame.position.y = 0.32; fly.add(flame);
  const tether = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0.05, 0), V3(0, 0.05, 0)]), new THREE.LineBasicMaterial({ color: 0x3a3430 }));
  tether.raycast = () => {}; obj.add(tether);
  const out = puffs(14, { size: 0.12, color: '#fff1dc', rise: 0.2 }); out.obj.position.y = 0.3; fly.add(out.obj);
  let lift = 0, burn = 0;
  return {
    obj,
    setLift(k) { lift = k; fly.position.set(-0.08 * k, 0.05 + 0.75 * k, 0); tether.geometry.setFromPoints([V3(0, 0.05, 0), V3(fly.position.x, fly.position.y + 0.02, 0)]); },
    burn(k) { burn = k; flame.set(k); },
    update(dt) { out.update(dt, burn * 0.6, 0); },
  };
}

/**
 * Lốp xe của Dạng 7 ("để ngoài nắng"): lốp đứng trên hai chặn gỗ, mâm nhôm; van lốp nối ống cao su tới ÁP KẾ LỐP đứng riêng bên phải
 * (không chồng lên lốp); đèn sưởi bên trái đóng vai Mặt Trời: bật → bóng đèn đỏ cam, chùm sáng ấm chiếu xuống lốp, lốp ấm lên (quầng cam),
 * áp kế lốp tăng 2,0 → 2,2 atm (thể tích lốp coi không đổi, không có van an toàn). Gốc ở đáy giữa lốp. set(k) độ nóng 0…1.
 */
function tireRig() {
  const obj = new THREE.Group();
  const RT = 0.3, TT = 0.12, cy = TT + RT + 0.03;
  const tire = solid(new THREE.TorusGeometry(RT, TT, 18, 48), KM.rubber, { crease: 0 }); tire.position.y = cy; obj.add(tire);
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; const b = rbox(0.045, 0.03, 0.18, 0.01, 0x3b3b3f, { crease: 0, edge: false }); b.position.set((RT + TT - 0.01) * Math.cos(a), cy + (RT + TT - 0.01) * Math.sin(a) - 0.015, 0); b.rotation.z = a - Math.PI / 2; obj.add(b); }
  const rim = disc(RT - 0.04, 0.15, P.alu, { bevel: 0.03, seg: 40 }); rim.rotation.x = Math.PI / 2; rim.position.set(0, cy, -0.075); obj.add(rim);
  const hub = disc(0.08, 0.05, 0x8d949b, { seg: 6 }); hub.rotation.x = Math.PI / 2; hub.position.set(0, cy, 0.075); obj.add(hub);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; const n = disc(0.016, 0.03, P.steel, { seg: 6 }); n.rotation.x = Math.PI / 2; n.position.set(0.13 * Math.cos(a), cy + 0.13 * Math.sin(a), 0.075); obj.add(n); }
  [-1, 1].forEach((s) => { const c = rbox(0.2, 0.09, 0.32, 0.02, 0xa8743f); c.position.set(s * 0.27, 0, 0); obj.add(c); });
  // quầng ấm trên lốp khi bị nung
  const warm = glow('#ff9a5a', 1.1); warm.position.set(0, cy, 0.2); obj.add(warm);
  // van lốp (ở mâm, phía trước – phải) → ống cao su sát mặt bàn → áp kế lốp trên giá riêng
  const valveP = V3(0.2, cy - 0.16, 0.09);
  const stem = disc(0.014, 0.07, KM.rubber, { seg: 10 }); stem.rotation.x = Math.PI / 2; stem.position.copy(valveP); obj.add(stem);
  const GX = 0.78, GR = 0.2, GY = 0.62;
  const g = dialGauge({ max: 4, major: 1, minor: 0.2, unit: 'atm', label: 'ÁP SUẤT LỐP', r: GR, stem: 0.06 });
  g.obj.position.set(GX, GY, 0.05); obj.add(g.obj);
  const foot = g.obj.position.clone().add(g.obj.userData.foot);
  const post = disc(0.025, foot.y - 0.05, P.steel, { seg: 12, crease: 0 }); post.position.set(GX, 0.05, 0.05); obj.add(post);
  const pb = disc(0.12, 0.05, P.bakelite, { seg: 20 }); pb.position.set(GX, 0, 0.05); obj.add(pb);
  const Y0 = 0.017;
  const hose = routeWire([V3(valveP.x, valveP.y, valveP.z + 0.035), V3(valveP.x, valveP.y, 0.26), V3(valveP.x, Y0, 0.26), V3(GX - 0.16, Y0, 0.26), V3(GX - 0.16, Y0, 0.05), V3(GX - 0.08, 0.025, 0.05)], KM.rubber, { r: 0.012, rad: 0.05 });
  obj.add(hose);
  // đèn sưởi (Mặt Trời) phía sau – trái, chụp đèn hướng xuống lốp
  const lamp = new THREE.Group(); lamp.position.set(-0.72, 0, -0.35);
  lamp.add(disc(0.16, 0.05, P.bakelite, { seg: 20 }));
  const pole = disc(0.022, 1.2, P.steel, { seg: 12, crease: 0 }); pole.position.y = 0.05; lamp.add(pole);
  const arm = rodX(0.32, 0.018, P.steel); arm.position.set(0.16, 1.25, 0); lamp.add(arm);
  const hd = new THREE.Group(); hd.position.set(0.32, 1.22, 0); hd.rotation.z = 0.55; hd.rotation.x = -0.35; lamp.add(hd);
  const refl = solid(new THREE.LatheGeometry([[0.035, 0.06], [0.07, 0.02], [0.15, -0.06], [0.2, -0.16], [0.215, -0.19]].map(([r, y]) => new THREE.Vector2(r, y)), 32), 0xc9a04a, { crease: 0, side: THREE.DoubleSide }); hd.add(refl);
  const cap = disc(0.04, 0.06, P.bakelite, { seg: 14 }); cap.position.y = 0.05; hd.add(cap);
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0x7a3a2a });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 18, 12), bulbMat); bulb.position.y = -0.1; bulb.raycast = () => {}; hd.add(bulb);
  const gl = glow('#ff8a4a', 0.9); gl.position.y = -0.18; hd.add(gl);
  // chùm sáng ấm: nón trong mờ từ chụp đèn xuống lốp
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xffb070, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.55, 1.05, 28, 1, true), beamMat); beam.position.y = -0.7; beam.raycast = () => {}; hd.add(beam);
  obj.add(lamp);
  const dim = new THREE.Color(0x7a3a2a), hot = new THREE.Color(0xffb07a);
  let kc = 0, kt = 0;
  return {
    obj, gauge: g, gaugeAt: V3(GX, GY, 0.05), center: V3(0, cy, 0),
    sun(k) { kt = k; },
    update(dt) {
      kc += (kt - kc) * Math.min(1, dt * 2.2);
      gl.set(kc * 0.95); bulbMat.color.copy(dim).lerp(hot, kc); beamMat.opacity = kc * 0.16;
    },
    /** độ ấm của lốp theo nhiệt độ khí (°C) */
    heat(tc) { warm.set(Math.max(0, Math.min(1, (tc - 30) / 100)) * 0.7); },
  };
}
function scene26(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const X = -1.15, Z = 0.3;
  const hp = hotplate({ w: 1.62, d: 1.45, h: 0.17 });
  hp.obj.position.set(X, B0, Z); ctx.add(hp.obj);
  const cyl = gasCyl({ S: DE26.S, tubeCm: 12, h0: DE26.h1, K: K26, rod: false, N: 110, molR: 0.03, gauge: { max: 2, major: 0.5, minor: 0.1, unit: 'atm', r: 0.3 }, gaugeY: 0.95, gaugeDX: 0.38, legDown: hp.topY });
  cyl.obj.position.set(X, B0 + hp.topY, Z); ctx.add(cyl.obj);
  const bal = balloon(); bal.obj.position.set(1.5, B0, 0.1); ctx.add(bal.obj);
  // khí quyển ép lên pit-tông: ba mũi tên xanh phía trên
  const atm = [-0.3, 0, 0.3].map((dx) => { const a = arrow(0x2f7fc1, { r: 0.018, head: 0.08 }); ctx.add(a, { pop: false }); return { a, dx }; });
  const tab = paperTable({ w: 1.62, d: 0.86, title: 'Đẳng áp · p = 1 atm' });
  tab.obj.position.set(-1.78, 0.003, 2.42); ctx.add(tab.obj, { pop: false });
  const lab = (st) => (v) => (Math.abs(v % st) > 1e-6 ? '' : String(v));
  const plotK = paperGraph({ w: 3.25, d: 0.86, x: [0, 450, 50, 'T (K)'], y: [0, 1000, 200, 'V (cm³)'], title: 'Đồ thị V – T', xFmt: lab(100), yFmt: lab(400), px: 1300 });
  const plotC = paperGraph({ w: 3.25, d: 0.86, x: [-300, 150, 50, 't (°C)'], y: [0, 1000, 200, 'V (cm³)'], title: 'Đồ thị V – t', xFmt: lab(100), yFmt: lab(400), px: 1300 });
  [plotK, plotC].forEach((p) => { p.obj.position.set(0.95, 0.003, 2.42); ctx.add(p.obj, { pop: false }); });
  plotC.obj.visible = false;

  let t = DE26.t1, busy = false, kelvin = true, hum = null;
  function render() {
    const T = toK(t), V = V26(t), h = V / DE26.S;
    cyl.setH(h);
    bal.setLift(Math.max(0, Math.min(1, (t - 27) / 100)));
    const yP = B0 + hp.topY + cyl.yOf(h) + cyl.PT + 0.06;
    atm.forEach(({ a, dx }) => a.aim(V3(X + dx, yP + 0.24, Z), V3(0, -1, 0), 0.22));
    tab.draw([['t', `${fix(t, 0)} °C`], ['T = t + 273', `${fmt(T, 3)} K`], ['V = S·h', `${fmt(V, 3)} cm³`, '#9a3b2c'], ['V/T', `${fix(V / T, 3)} cm³/K`]]);
    if (kelvin) {
      plotK.draw({ series: [{ pts: [[0, 0], [450, V26(toC(450))]], color: 'rgba(47,90,154,0.4)', width: 4, dash: [12, 10] }, { pts: [[toK(-50), V26(-50)], [toK(150), V26(150)]], color: '#2f5a9a', width: 7 }],
        marks: [{ x: 300, y: V1_26, text: '1', dx: -26 }, { x: 400, y: V26(127), text: '2', dx: -26 }], point: { x: T, y: V }, note: `${fmt(V, 3)} cm³` });
    } else {
      plotC.draw({ series: [{ pts: [[-273, 0], [150, V26(150)]], color: 'rgba(47,90,154,0.4)', width: 4, dash: [12, 10] }, { pts: [[-50, V26(-50)], [150, V26(150)]], color: '#2f5a9a', width: 7 }],
        marks: [{ x: -273, y: 0, text: '−273 °C', color: '#9a3b2c', dx: 10, dy: -26 }, { x: 0, y: V26(0), text: '0 °C', dx: -70, dy: -24 }], point: { x: t, y: V }, note: `${fmt(V, 3)} cm³` });
    }
    ctx.status(`<div class="st-op">${fix(t, 0)} °C → V = ${fmt(V, 3)} cm³, h = ${fix(h)} cm</div>
      Áp suất giữ 1 atm (pit-tông nhẹ, bên trên là khí quyển). V/T = ${fix(V / T, 3)} cm³/K không đổi.<br>
      Nóng lên → phân tử chạy nhanh, đập mạnh hơn → pit-tông bị đẩy lên tới khi áp suất lại bằng 1 atm.<br>Khí cầu bên phải: không khí nóng trong vỏ nở ra, tràn bớt ra ngoài, khí cầu nhẹ đi và bay lên.`);
  }
  const setT = (v) => { t = v; tSl.set(Math.round(v)); render(); };
  ctx.onFrame((dt) => { cyl.update(dt, 1.05 * Math.sqrt(toK(t) / 300)); hp.update(dt); bal.update(dt); plotK.flush(); plotC.flush(); });
  async function heat(to = DE26.t2) {
    if (busy) return; busy = true;
    const a = t;
    if (to > a) {
      hp.set(0.9); bal.burn(1);
      sfx.ignite({ vol: 0.48 });
      hum = heatHum(ctx);
    } else {
      hp.cool(1);
      if (to < a) sfx.slide({ dur: (a - to) * 45 / 1000 + 0.4, f: 670, vol: 0.5 });
    }
    shot(ctx, V3(X, 1.2, Z), { zoom: 0.55, hold: 0 });
    await ctx.tween(Math.abs(to - a) * 45 + 400, (k) => setT(a + (to - a) * k), (k) => k);
    hp.set(0); hp.cool(0); bal.burn(0); hum?.stop(); hum = null;
    if (ctx.alive && to !== a) sfx.pitchOf((V26(t) - V26(-50)) / (V26(150) - V26(-50)), { vol: 0.5 });
    shot(ctx, V3(X, 1.2, Z), { zoom: 0.55, hold: 1800 });
    busy = false;
    if (!ctx.alive || to !== DE26.t2) return;
    ctx.info('Đun đẳng áp 27 → 127 °C', `Vạch chia trên ống: cột khí từ ${fix(DE26.h1)} cm lên <b>${fix(V26(DE26.t2) / DE26.S)} cm</b> → V₂ = <b>${fmt(V26(DE26.t2), 3)} cm³</b>.<br>
      V₂/V₁ = 800/600 = 400/300 = T₂/T₁ — tỉ số nhiệt độ <b>kelvin</b>, không phải 127/27. Áp kế đứng yên ở 1 atm.`);
  }
  ctx.runs.dun = () => heat(DE26.t2);
  const tSl = rangeCtl({ label: 't', min: -50, max: 150, step: 1, value: t, unit: '°C', onInput: (v) => { if (!busy) { hp.set(v > 30 ? (v - 30) / 150 : 0); hp.cool(v < 15 ? 0.8 : 0); setT(v); } } });
  ctx.controls([
    { label: ic('flame', `Đun ${DE26.t1} → ${DE26.t2} °C`), primary: true, onClick: () => heat(DE26.t2) },
    { label: ic('pullOut', 'Về 27 °C'), onClick: () => heat(DE26.t1) },
    { label: ic('graph', 'Trục nhiệt độ: K'), onClick: (b) => { kelvin = !kelvin; plotK.obj.visible = kelvin; plotC.obj.visible = !kelvin; b.innerHTML = ic('graph', `Trục nhiệt độ: ${kelvin ? 'K' : '°C'}`); render(); } },
    tSl,
  ]);
  cyl.gauge.set(DE26.p, true);
  render();
}
export const page26 = {
  title: 'Định luật Charles (đẳng áp)',
  caption: ['Hình 2.6. Đun khí đẳng áp trong xi lanh pit-tông nhẹ', 'Kéo t hoặc đun; đổi trục K / °C để thấy điểm −273 °C'],
  html: html26,
  scene: scene26,
};

/* ======================================================================
 * 2.7 · QUÁ TRÌNH ĐẲNG TÍCH — BÌNH KÍN CÓ VAN AN TOÀN
 * ====================================================================== */
const DE27 = { V: 1, p1: 2, t1: 27, t2: 57, pValve: 2.6 };     // L, atm, °C, °C, atm
const tValve = toC(stateT(DE27.p1, 1, toK(DE27.t1), DE27.pValve, 1));   // 117 °C
const n27 = moles(DE27.p1 * ATM, DE27.V * 1e-3, toK(DE27.t1));

const html27 = `
<p class="lead">Lốp xe, bình xịt, nồi áp suất: thể tích gần như không đổi, nhiệt độ thay đổi. Đun nóng bình kín thì
phân tử chạy nhanh hơn, đập vào thành <b>mạnh hơn và nhiều hơn</b> → áp suất tăng.</p>

${keybox('Quá trình đẳng tích', `
<p>Với một lượng khí xác định, ở <b>thể tích không đổi</b>, áp suất <b>tỉ lệ thuận</b> với nhiệt độ tuyệt đối:</p>
<div class="fx"><b>p/T = hằng số ⇒ p₁/T₁ = p₂/T₂</b></div><span class="fx-note">T theo kelvin</span>
<p>Đồ thị p–T: đường thẳng <b>kéo dài đi qua gốc O</b>.</p>`)}

<h3>Ví dụ (Dạng 7)</h3>
<p>Lốp xe có áp suất <b>${DE27.p1} atm</b> ở <b>${DE27.t1} °C</b>. Để ngoài nắng, khí trong lốp nóng lên <b>${DE27.t2} °C</b> (thể tích coi không đổi). Tính áp suất.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>p₂ = 2·330/300 = <b>${fmt(isochoric(DE27.p1, toK(DE27.t1), toK(DE27.t2)), 2)} atm</b>.</div>
</div>
<p><b>Khi nào van bật?</b> Cho p₂ bằng áp suất tới hạn rồi tìm T₂. Bình trên mô hình (1,00 L, cùng số liệu) có van an toàn mở ở
<b>${fix(DE27.pValve, 1)} atm</b>: T₂ = 300·2,6/2 = 390 K, tức <b>${fix(tValve, 0)} °C</b>. Vì vậy không nên để bình xịt, lốp xe ngoài nắng gắt;
nồi áp suất có van để xả bớt hơi khi áp suất quá lớn.</p>

${predict({
  q: `Bình kín chứa khí ${DE27.p1} atm ở ${DE27.t1} °C được hâm nóng đến ${DE27.t2} °C. Áp kế chỉ bao nhiêu?`,
  options: [`${fmt(DE27.p1 * DE27.t2 / DE27.t1, 3)} atm`, '2,2 atm', '2,0 atm vì thể tích không đổi', '1,8 atm'],
  answer: 'b', run: 'nang',
  explain: `p₂ = p₁T₂/T₁ = 2·330/300 = 2,2 atm. Đáp án ${fmt(DE27.p1 * DE27.t2 / DE27.t1, 3)} atm là lỗi dùng °C (2·57/27).`,
})}

${tf({
  stem: `Bình kín thể tích không đổi chứa khí ở ${DE27.p1} atm, ${DE27.t1} °C; van an toàn mở ở ${fix(DE27.pValve, 1)} atm.`,
  items: [
    { s: `Ở ${DE27.t2} °C áp suất trong bình là 2,2 atm.`, a: true, why: 'p₂ = 2·330/300 = 2,2 atm.' },
    { s: 'Áp suất tăng vì phân tử chuyển động nhanh hơn, va chạm lên thành mạnh hơn và nhiều hơn.', a: true, why: 'Mật độ phân tử không đổi (V không đổi) nhưng tốc độ tăng.' },
    { s: `Van mở khi nhiệt độ đạt ${fmt(DE27.t1 * DE27.pValve / DE27.p1, 3)} °C.`, a: false, why: `Lỗi dùng °C (27·1,3). Đúng: T = 300·1,3 = 390 K = ${fix(tValve, 0)} °C.` },
    { s: 'Trên hệ trục p–T, quá trình này là đoạn thẳng song song với trục T.', a: false, why: 'Song song trục T là đẳng áp. Đẳng tích trên hệ p–T là đường thẳng kéo dài đi qua gốc O.' },
  ],
})}

${teacher(`<p>Bình thép 1,00 L (cắt một phần tư để thấy phân tử); lượng khí ${fmt(n27, 3)} mol. Khi vượt ${fix(DE27.pValve, 1)} atm, van xả bớt khí nên áp suất giữ ${fix(DE27.pValve, 1)} atm —
lượng khí giảm (đồ thị rời khỏi đường thẳng qua O, số phân tử trong bình giảm). Bấm "Nạp lại, 27 °C" để nạp lại đúng lượng khí ban đầu. Lốp xe bên phải dùng số liệu Dạng 7 (không có van) để so sánh.</p>`)}
`;

// Mô hình (vẽ lại 2026-11-30): bình thép kín 1,00 L cắt 1/4 phía trước – phải (phân tử chạy nhanh dần khi nóng) trên bếp điện,
// cổ bình có khớp chữ T: van an toàn lò xo (mở ở 2,6 atm, hơi xì ra) + áp kế có vạch đỏ. Không đặt nhiệt kế (nhiệt độ chỉnh bằng thanh trượt).
function scene27(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const X = -1.05, Z = 0.3;
  const hp = hotplate({ w: 1.15, d: 1.0, h: 0.17 });
  hp.obj.position.set(X, B0, Z); ctx.add(hp.obj);
  const ves = bottle({ R: 0.4, H: 0.62, dome: 0.2, neckR: 0.075, neckH: 0.08, wall: 0.035, hex: KM.steelTank, band: { text: 'KHÍ NÉN 1,00 L', hex: 0xe9dfc6 }, N: 100, molColor: KM.air, molR: 0.028 });
  ves.obj.position.set(X, B0 + hp.topY, Z); ctx.add(ves.obj);
  const tr = tireRig(); tr.obj.position.set(1.05, B0, 0.45); ctx.add(tr.obj);
  const yN = B0 + hp.topY + ves.yTop;
  const tee = rbox(0.16, 0.15, 0.16, 0.035, P.brass); tee.position.set(X, yN, Z); ctx.add(tee);
  const sv = safetyValve({ s: 1.15 }); sv.obj.position.set(X, yN + 0.15, Z); ctx.add(sv.obj);
  const arm = rodX(0.5, 0.026, P.brass); arm.position.set(X + 0.32, yN + 0.075, Z); ctx.add(arm);
  const gauge = dialGauge({ max: 4, major: 1, minor: 0.1, unit: 'atm', r: 0.32, red: [DE27.pValve, 4], stem: 0.1 });
  const GX = X + 0.62;
  gauge.obj.position.set(GX, yN + 0.075 + 0.32 + 0.07 + 0.1 - 0.01, Z); ctx.add(gauge.obj);
  const elbow = disc(0.035, 0.07, P.brass, { seg: 12 }); elbow.position.set(GX, yN + 0.05, Z); ctx.add(elbow);
  const stm = puffs(28, { size: 0.18 }); stm.obj.position.set(X, yN + 0.15 + sv.top - 0.08, Z); ctx.add(stm.obj, { pop: false });
  const tab = paperTable({ w: 1.62, d: 0.86, title: 'Đẳng tích · V = 1,00 L' });
  tab.obj.position.set(-1.78, 0.003, 2.42); ctx.add(tab.obj, { pop: false });
  const plot = paperGraph({ w: 3.25, d: 0.86, x: [0, 450, 50, 'T (K)'], y: [0, 3, 0.5, 'p (atm)'], title: 'Đồ thị p – T', xFmt: (v) => (v % 100 ? '' : String(v)), yFmt: (v) => (v % 1 ? '' : String(v)), px: 1300 });
  plot.obj.position.set(0.95, 0.003, 2.42); ctx.add(plot.obj, { pop: false });

  let t = DE27.t1, nRel = 1, open = false, busy = false, hum = null, wasOpen = false;
  const trail = [];
  const pOf = (tc) => isochoric(DE27.p1 * nRel, toK(DE27.t1), toK(tc));
  function render(log = false) {
    let p = pOf(t);
    open = false;
    if (p > DE27.pValve) { nRel = (DE27.pValve * toK(DE27.t1)) / (DE27.p1 * toK(t)); p = DE27.pValve; open = true; }
    if (open && !wasOpen) sfx.hiss({ dur: 1.1, f: 2600, vol: 0.65 });
    wasOpen = open;
    const T = toK(t);
    ves.setN(Math.round(100 * nRel));
    gauge.set(p);
    tr.gauge.set(isochoric(DE27.p1, toK(DE27.t1), T)); tr.heat(t);
    sv.setOpen(open ? 1 : 0);
    if (log) trail.push([T, p]);
    tab.draw([['t', `${fix(t, 0)} °C`], ['T = t + 273', `${fmt(T, 3)} K`], ['p', `${fmt(p, 3)} atm`, '#9a3b2c'], ['p/T', `${fix((p / T) * 1000, 2)}·10⁻³ atm/K`]]);
    plot.draw({
      series: [{ pts: [[0, 0], [450, isochoric(DE27.p1, toK(DE27.t1), 450)]], color: 'rgba(47,90,154,0.4)', width: 4, dash: [12, 10] }, { pts: trail, color: '#2f5a9a', width: 7 }],
      hlines: [{ y: DE27.pValve, text: `van mở ${fix(DE27.pValve, 1)} atm` }],
      marks: [{ x: 300, y: 2, text: '1', dx: -26 }],
      point: { x: T, y: p }, note: `${fmt(p, 3)} atm`,
    });
    ctx.status(`<div class="st-op">${fix(t, 0)} °C → p = ${fmt(p, 3)} atm${open ? ' · VAN MỞ' : ''}</div>
      ${open ? `Van xả bớt khí: áp suất giữ ${fix(DE27.pValve, 1)} atm, lượng khí còn ${fmt(nRel * 100, 3)} %.` : `Thể tích không đổi: p/T = ${fix((p / T) * 1000, 2)}·10⁻³ atm/K không đổi.`}<br>
      Nóng hơn → phân tử chạy nhanh hơn, đập vào thành mạnh hơn và nhiều hơn.<br>Lốp xe bên phải (Dạng 7: 2 atm ở 27 °C, coi thể tích không đổi, không có van) — áp kế lốp chỉ <b>${fmt(isochoric(DE27.p1, toK(DE27.t1), T), 3)} atm</b>.`);
  }
  const setT = (v, log) => { t = v; tSl.set(Math.round(v)); render(log); };
  ctx.onFrame((dt) => { ves.update(dt, 1.05 * Math.sqrt(toK(t) / 300)); gauge.update(dt); tr.gauge.update(dt); tr.update(dt); hp.update(dt); stm.update(dt, open ? 1 : 0, 0.05); plot.flush(); });
  async function heat(to, ms) {
    if (busy) return; busy = true;
    const a = t;
    if (to > a) { hp.set(0.9); tr.sun(1); sfx.toggle(true, { vol: 0.5 }); hum = heatHum(ctx); } else { hp.cool(1); }
    shot(ctx, V3(X + 0.3, 1.2, Z), { zoom: 0.55, hold: 0 });
    await ctx.tween(ms ?? Math.abs(to - a) * 45 + 400, (k) => setT(a + (to - a) * k, true), (k) => k);
    hp.set(0); hp.cool(0); tr.sun(0); hum?.stop(); hum = null;
    if (!ctx.alive) return;
    if (to > a) sfx.toggle(false, { vol: 0.5 });
    shot(ctx, V3(X + 0.3, 1.2, Z), { zoom: 0.55, hold: 1800 });
    busy = false; render();
  }
  async function sun() {
    await heat(DE27.t2);
    if (!ctx.alive) return;
    shot(ctx, V3(1.05 + 0.78, 0.75, 0.5), { zoom: 0.4, hold: 3200 });
    sfx.pitchOf((pOf(t) - DE27.p1) / (DE27.pValve - DE27.p1), { vol: 0.46 });
    ctx.info('Hâm nóng 27 → 57 °C (Dạng 7: lốp xe ngoài nắng)', `Đèn sưởi đóng vai Mặt Trời. Áp kế lốp và áp kế bình cùng chỉ <b>${fmt(pOf(DE27.t2), 2)} atm</b> = 2·330/300 — thể tích không đổi nên áp suất tỉ lệ T.<br>Van an toàn của bình chưa mở (${fix(DE27.pValve, 1)} atm).`);
  }
  async function toValve() {
    await heat(130, 5500);
    if (!ctx.alive) return;
    ctx.info('Van an toàn mở', `Áp suất chạm ${fix(DE27.pValve, 1)} atm ở <b>${fix(tValve, 0)} °C</b> (T = 300·2,6/2 = 390 K). Đun tiếp thì van xả bớt khí, áp suất không tăng nữa.`);
  }
  ctx.runs.nang = sun;
  const tSl = rangeCtl({ label: 't', min: 0, max: 150, step: 1, value: t, unit: '°C', onInput: (v) => { if (!busy) { hp.set(v > 30 ? (v - 30) / 150 : 0); setT(v, true); } } });
  ctx.controls([
    { label: ic('flame', `Hâm nóng ${DE27.t1} → ${DE27.t2} °C`), primary: true, onClick: sun },
    { label: ic('flame', 'Đun tới khi van mở'), onClick: toValve },
    { label: ic('erase', 'Nạp lại, 27 °C'), onClick: () => { if (busy) return; nRel = 1; trail.length = 0; hp.set(0); setT(DE27.t1); } },
    tSl,
  ]);
  gauge.set(DE27.p1, true); tr.gauge.set(DE27.p1, true);
  render();
}
export const page27 = {
  title: 'Quá trình đẳng tích',
  caption: ['Hình 2.7. Bình thép kín 1,00 L có van an toàn trên bếp điện', 'Kéo t hoặc hâm nóng; đun tiếp để thấy van an toàn mở'],
  html: html27,
  scene: scene27,
};
