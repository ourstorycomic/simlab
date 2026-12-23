// Chương 3 — Từ trường · trang 3.9 (MỞ RỘNG): cảm ứng từ của dòng điện thẳng, nguyên lí chồng chất, lực giữa hai dây song song.
// (Dạng 6, 7, 8 — người dùng duyệt đưa phần mở rộng vào sách 2026-11-28.)
// Mô hình: hai lá nhôm mỏng căng thẳng đứng giữa thanh trên / thanh dưới của khung cách điện, mỗi lá một nguồn riêng có đảo chiều.
// Cùng chiều → hai lá cong VÀO nhau; ngược chiều → cong RA xa nhau (độ cong phóng đại, tỉ lệ với F).
// Coi mỗi lá dài ℓ = 1,0 m (mô hình thu nhỏ); khoảng cách r = 20 cm × (khoảng cách trong cảnh / 1 đơn vị).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, bWire, parallelForce } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import {
  P, bench, rbox, routeWire, solid, readout, post, tipOf, dcSupply, arrow, flatText,
  shot,
} from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, LINE = 0x2f5a9a;
const ZW = 0.15, YB = 0.32, YT = 1.9, HL = YT - YB;       // mặt phẳng hai lá, đầu dưới / trên
const UNIT_CM = 20;                                       // 1 đơn vị cảnh = 20 cm khoảng cách giữa hai lá
const FX = 1.25;                                          // trụ khung ở x = ±FX

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead"><b>Phần mở rộng.</b> Mỗi dây dẫn mang dòng điện vừa <b>sinh ra</b> từ trường, vừa <b>chịu lực</b> trong từ trường của
dây kia. Kết quả: hai dòng điện song song hút hoặc đẩy nhau.</p>

<h3>1. Cảm ứng từ của dòng điện có hình dạng đặc biệt (trong không khí)</h3>
${keybox('Công thức', `
<p>Dòng điện thẳng dài, tại điểm cách dây r: &nbsp;<b>B = 2·10⁻⁷ · I / r</b></p>
<p>Tâm vòng dây tròn bán kính R, N vòng: &nbsp;<b>B = 2π·10⁻⁷ · N·I / R</b></p>
<p>Lòng ống dây dài ℓ, N vòng: &nbsp;<b>B = 4π·10⁻⁷ · (N/ℓ) · I</b></p>
<p>r, R, ℓ tính bằng mét. Chiều của B: quy tắc nắm tay phải (trang 3.2, 3.3).</p>`)}
<p><b>Ví dụ (Dạng 6).</b></p>
<div class="sol">
<div>Dòng thẳng 10 A, điểm cách dây 5 cm:<br>B = (2·10⁻⁷·10)/0,05 = <b>4·10⁻⁵ T</b></div>
<div>Ống dây dài 0,5 m, 1000 vòng, dòng 2 A:<br>B = 4π·10⁻⁷ · (1000/0,5) · 2 ≈ <b>5,03·10⁻³ T</b></div>
</div>

<h3>2. Nguyên lí chồng chất</h3>
<p>Tại một điểm có nhiều từ trường: <b>B = B₁ + B₂ + …</b> (cộng vectơ). Cùng chiều thì cộng độ lớn, ngược chiều thì trừ, vuông góc dùng Pythagore.</p>
<p><b>Ví dụ (Dạng 7).</b> Hai dây song song cách nhau 10 cm, mỗi dây 5 A, <b>ngược chiều</b>. Tại trung điểm, mỗi dây gây ra
B = 2·10⁻⁷·5/0,05 = 2·10⁻⁵ T và hai vectơ <b>cùng chiều</b> → B = <b>4·10⁻⁵ T</b>. (Nếu hai dòng cùng chiều thì tại trung điểm B = 0.)
Bật <b>B tại trung điểm</b> trên mô hình để thấy hai vectơ.</p>

<h3>3. Lực giữa hai dây dẫn song song</h3>
${keybox('Hút hay đẩy?', `
<p>Hai dòng điện <b>cùng chiều thì hút</b> nhau, <b>ngược chiều thì đẩy</b> nhau.</p>
<p>Độ lớn lực lên mỗi đoạn dài ℓ: &nbsp;<b>F = 2·10⁻⁷ · I₁·I₂·ℓ / r</b></p>`)}
<p>Giải thích: dây 2 nằm trong từ trường B₁ của dây 1 (nắm tay phải cho chiều B₁), rồi bàn tay trái cho lực lên dây 2 → hướng về dây 1
nếu hai dòng cùng chiều.</p>
<p><b>Ví dụ (Dạng 8).</b> Hai dây cách nhau 10 cm, mỗi dây 10 A cùng chiều: F = 2·10⁻⁷·10·10·1/0,1 = <b>2·10⁻⁴ N</b> trên mỗi mét, lực hút.</p>

${predict({
  q: 'Hai lá nhôm đang mang dòng điện cùng chiều và cong vào nhau. Đổi chiều dòng điện trong CẢ HAI lá thì:',
  options: ['Hai lá vẫn cong vào nhau (vẫn hút)', 'Hai lá cong ra xa nhau (đẩy)', 'Hai lá trở về thẳng', 'Chỉ lá thứ nhất cong'],
  answer: 'a', run: 'ca',
  explain: 'Hai dòng điện vẫn cùng chiều với nhau → vẫn hút. Lực chỉ đổi thành đẩy khi hai dòng ngược chiều nhau.',
})}

${tf({
  stem: 'Hai dây dẫn thẳng dài song song, cách nhau 10 cm, mỗi dây có dòng 10 A.',
  items: [
    { s: 'Nếu hai dòng cùng chiều, hai dây hút nhau.', a: true, why: 'Cùng chiều thì hút.' },
    { s: 'Lực từ tác dụng lên mỗi mét dây có độ lớn 2·10⁻⁴ N.', a: true, why: 'F = 2·10⁻⁷·10·10/0,1 = 2·10⁻⁴ N.' },
    { s: 'Cảm ứng từ do một dây gây ra tại vị trí dây kia hướng ra xa dây gây ra nó.', a: false, why: 'B vuông góc với bán kính nối từ dây tới điểm, không hướng ra xa dây.' },
    { s: 'Tăng khoảng cách giữa hai dây lên gấp đôi thì lực giữa chúng giảm còn một nửa.', a: true, why: 'F tỉ lệ nghịch với r.' },
  ],
})}

${shortAns([
  { q: 'Hai dây song song cách nhau 5 cm, I₁ = 4 A, I₂ = 6 A. Lực từ lên mỗi mét dây bằng bao nhiêu (đơn vị 10⁻⁵ N)?', a: 9.6, tol: 0.01, unit: '·10⁻⁵ N',
    why: 'F = 2·10⁻⁷·4·6·1/0,05 = 9,6·10⁻⁵ N.' },
])}

${teacher(`<p>Công thức B của dòng điện và lực giữa hai dây là phần mở rộng (tài liệu đánh dấu cần đối chiếu chương trình). Độ cong của hai lá
trên mô hình được phóng đại rất nhiều — lực thật chỉ cỡ 10⁻⁴ N/m.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // khung cách điện: đế, hai trụ, thanh trên, thanh dưới
  const fb = rbox(2 * FX + 0.4, 0.06, 0.5, 0.03, P.wood); fb.position.set(0, B0, ZW); ctx.add(fb);
  const BT = B0 + 0.06;
  [-1, 1].forEach((s) => { const c = rbox(0.12, YT + 0.1 - BT, 0.12, 0.03, P.bakelite); c.position.set(s * FX, BT, ZW); ctx.add(c); });
  const top = rbox(2 * FX + 0.12, 0.08, 0.14, 0.03, P.bakelite); top.position.set(0, YT + 0.02, ZW); ctx.add(top);
  const bot = rbox(2 * FX, 0.08, 0.14, 0.03, P.bakelite); bot.position.set(0, YB - 0.1, ZW); ctx.add(bot);
  const t1 = flatText('1', { h: 0.14, color: '#2a2d33' }); t1.rotation.x = 0; ctx.add(t1, { pop: false });
  const t2 = flatText('2', { h: 0.14, color: '#2a2d33' }); t2.rotation.x = 0; ctx.add(t2, { pop: false });

  // hai lá nhôm (dựng lại hình khi cong)
  const ribbons = [null, null];
  const ALU = 0xb9bec4;
  function ribbonGeo(x0, bow) {
    const pts = [];
    for (let i = 0; i <= 24; i++) { const s = i / 24; pts.push(V(x0 + bow * Math.sin(Math.PI * s), YB + HL * s, ZW)); }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.018, 8);
  }
  function setRibbon(i, x0, bow) {
    if (ribbons[i]) { ctx.remove(ribbons[i]); ribbons[i].geometry.dispose(); }
    const m = solid(ribbonGeo(x0, bow), ALU, { crease: 0 }); m.raycast = () => {};
    ctx.add(m, { pop: false }); ribbons[i] = m;
  }

  // hai nguồn, cọc trên/dưới (di chuyển theo khoảng cách), dây nối dựng lại khi đổi khoảng cách
  const later = [];
  const sups = [-1, 1].map((s) => { const u = dcSupply(); u.obj.position.set(s * 1.75, B0, -0.85); later.push(u.obj); return u; });
  const T = (o) => tipOf(o);
  // nguồn trái: cọc (+) ở phía trong → nuôi đầu dưới lá 1; nguồn phải: cọc phía trong là (−) → nuôi đầu dưới lá 2, cần gạt để sẵn
  // ở vị trí đảo cực nên dòng trong lá 2 vẫn đi lên (hai dòng cùng chiều lúc đầu) — dây không phải bắt chéo nhau
  const tips = [{ p: T(sups[0].plus), m: T(sups[0].minus) }, { p: T(sups[1].minus), m: T(sups[1].plus) }];
  sups[1].flip({ tween: async (ms, fn) => fn(1) });
  later.forEach((o) => ctx.add(o));
  const termB = [0, 1].map((i) => { const p = post(i ? P.wireBlack : P.wireRed, 0.7); ctx.add(p, { pop: false }); return p; });
  const termT = [0, 1].map(() => { const p = post(P.wireBlack, 0.7); ctx.add(p, { pop: false }); return p; });
  let wires = [], wDots = [];
  const Y0 = B0 + 0.017, BY = BT + 0.017;
  function buildWires(d) {
    wires.forEach((w) => ctx.remove(w)); wDots.forEach((dd) => ctx.remove(dd.obj));
    wires = []; wDots = [];
    [-1, 1].forEach((s, i) => {
      const x = (s * d) / 2;
      termB[i].position.set(x, YB - 0.06, ZW + 0.075); termB[i].rotation.x = Math.PI / 2;
      termT[i].position.set(x, YT + 0.1, ZW); termT[i].rotation.x = 0;
      termB[i].updateWorldMatrix(true, false); termT[i].updateWorldMatrix(true, false);
      // cọc đã nằm trong ctx.group → tipOf ra toạ độ thế giới, đổi về toạ độ của nhóm (nếu không dây lệch ra ngoài trang)
      const TL = (o) => ctx.group.worldToLocal(tipOf(o));
      const tb = TL(termB[i]), tt = TL(termT[i]), tp = tips[i].p, tm = tips[i].m;
      // (+) → cọc dưới của lá: ra phía trước nguồn, đi về phía khung, lên đế, cắm vào cọc ở mặt trước thanh dưới
      const out = (t, dz) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + dz)];
      const wb = routeWire([...out(tp, 0.2), V(x, Y0, tp.z + 0.2), V(x, Y0, ZW - 0.34), V(x, BY, ZW - 0.22), V(x, BY, ZW + 0.2), V(x, tb.y, tb.z + 0.12), V(x, tb.y, tb.z + 0.06), tb], i ? P.wireBlack : P.wireRed);
      // cọc trên → dọc thanh trên ra trụ khung → xuống trụ (phía sau) → về cực (−)
      const wt = routeWire([tt, V(tt.x, YT + 0.135, ZW - 0.045), V(s * (FX + 0.1), YT + 0.135, ZW - 0.045),
        V(s * (FX + 0.1), BT + 0.02, ZW - 0.1), V(s * (FX + 0.1), Y0, ZW - 0.3), V(tm.x, Y0, ZW - 0.3), V(tm.x, Y0, tm.z + 0.12), V(tm.x, tm.y, tm.z + 0.09), tm], i ? P.wireRed : P.wireBlack);
      [wb, wt].forEach((w) => ctx.add(w, { pop: false }));
      wires.push(wb, wt);
      const d1 = currentDots(wb.userData.curve, 9, CUR), d2 = currentDots(wt.userData.curve, 12, CUR);
      [d1, d2].forEach((dd) => ctx.add(dd.obj, { pop: false }));
      wDots.push(d1, d2);
    });
  }
  const ribDots = [0, 1].map(() => ({ d: null }));

  // vectơ: B₁ tại dây 2, lực lên mỗi dây, B tại trung điểm
  const fArrows = [0, 1].map(() => { const a = arrow(FORCE, { r: 0.022, head: 0.11 }); ctx.add(a, { pop: false }); return a; });
  const b1At2 = arrow(LINE, { r: 0.016, head: 0.09 }); ctx.add(b1At2, { pop: false });
  const bMid = [0, 1, 2].map((k) => { const a = arrow(k === 2 ? 0x1f3f75 : LINE, { r: k === 2 ? 0.02 : 0.013, head: k === 2 ? 0.1 : 0.07 }); a.visible = false; ctx.add(a, { pop: false }); return a; });
  const rF = readout('F = 0', V(0.6, 2.25, 0.9), V(0, YB + HL / 2, ZW), { color: '#c8553d', minChars: 16, h: 0.13 });
  const rB = readout('B₁ = 0', V(-1.6, 1.35, 1.0), V(0, YB + HL / 2, ZW), { color: '#2f5a9a', minChars: 16, h: 0.12 });
  ctx.add(rF.obj, { pop: false }); ctx.add(rB.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let I = 10, d = 0.5, s1 = 1, s2 = 1, on = false, showMid = false, busy = false;
  let bow = 0, bowV = 0;
  const rM = () => (d * UNIT_CM) / 100;                          // r (m)
  function rebuildAll() {
    buildWires(d);
    setRibbon(0, -d / 2, -bow); setRibbon(1, d / 2, bow);
    t1.position.set(-d / 2 - 0.1, YT - 0.25, ZW + 0.03); t2.position.set(d / 2 + 0.1, YT - 0.25, ZW + 0.03);
    ribDots.forEach((r, i) => {
      if (r.d) ctx.remove(r.d.obj);
      const x = (i ? 1 : -1) * d / 2;
      r.d = currentDots(new THREE.LineCurve3(V(x, YB + 0.05, ZW + 0.03), V(x, YT - 0.05, ZW + 0.03)), 8, CUR);
      ctx.add(r.d.obj, { pop: false });
    });
    update();
  }
  function update() {
    const live = on && I > 0;
    const F = live ? parallelForce(I, I, rM()) : 0, B1 = live ? bWire(I, rM()) : 0;
    const attract = s1 * s2 > 0;
    sups.forEach((u) => u.screen.show(on ? `${I.toFixed(1)} A` : '0.0 A'));
    wDots.forEach((dd) => dd.set(live)); ribDots.forEach((r) => r.d && r.d.set(live));
    const mid = YB + HL / 2;
    // lực: hướng vào nhau (hút) hoặc ra xa (đẩy)
    [-1, 1].forEach((s, i) => {
      const x = (s * d) / 2 + (i ? bow : -bow);
      const dir = V(attract ? -s : s, 0, 0);
      fArrows[i].aim(V(x + dir.x * 0.05, mid, ZW + 0.04), dir, live ? 0.16 + F * 1500 : 0);
    });
    // B₁ tại dây 2: dây 1 ở bên trái, dòng 1 hướng lên (s1 = +1) → tại điểm bên phải B₁ hướng −z (ra sau)
    b1At2.aim(V(d / 2 + bow, mid + 0.22, ZW), V(0, 0, -s1), live ? 0.42 : 0);
    rF.set(live ? `F = ${sciA(F, 1)} N/m (${attract ? 'hút' : 'đẩy'})` : 'F = 0');
    rB.set(live ? `B₁ tại dây 2 = ${sciA(B1, 1)} T` : 'B₁ = 0');
    // B tại trung điểm: B₁ (dây 1 bên trái) hướng −z·s1; B₂ (dây 2 bên phải, điểm ở bên trái nó) hướng +z·s2
    const Bm1 = bWire(I, rM() / 2) * (live ? 1 : 0);
    const z1 = -s1, z2 = s2, sum = z1 + z2;
    bMid[0].aim(V(-0.06, mid - 0.25, ZW), V(0, 0, z1), live && showMid ? 0.4 : 0);
    bMid[1].aim(V(0.06, mid - 0.25, ZW), V(0, 0, z2), live && showMid ? 0.4 : 0);
    bMid[2].aim(V(0, mid - 0.45, ZW), V(0, 0, Math.sign(sum) || 1), live && showMid && sum !== 0 ? 0.75 : 0);
    bMid.forEach((a) => { a.visible = a.visible && showMid; });
    statusNow(F, B1, attract, Bm1 * Math.abs(sum));
  }
  function statusNow(F, B1, attract, Bm) {
    if (!on || I === 0) { ctx.status('<div class="st-op">Chưa có dòng điện — hai lá nhôm thẳng</div>Bấm Đóng mạch để cho dòng điện chạy qua hai lá.'); return; }
    ctx.status(`<div class="st-op">${attract ? 'Cùng chiều → hai lá HÚT nhau' : 'Ngược chiều → hai lá ĐẨY nhau'}: F = ${sciA(F, 1)} N trên mỗi mét</div>
      r = ${fix(rM() * 100, 0)} cm, I₁ = I₂ = ${fix(I, 1)} A. B₁ tại dây 2 = 2·10⁻⁷·I/r = ${sciA(B1, 1)} T; F = B₁·I₂·ℓ = 2·10⁻⁷·I₁I₂ℓ/r.
      ${showMid ? `Tại trung điểm: B = ${Bm ? sciA(Bm, 1) : '0'} T (${attract ? 'hai vectơ ngược chiều, triệt tiêu' : 'hai vectơ cùng chiều, cộng lại'}).` : ''}`);
  }

  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    const live = on && I > 0;
    const F = live ? parallelForce(I, I, rM()) : 0;
    const attract = s1 * s2 > 0;
    const target = Math.min(0.16, F * 600) * (attract ? 1 : -1) * (d / 2 > 0.2 ? 1 : 0.6);   // bow > 0: lá 2 cong về phía lá 1? (âm = về trái)
    const want = -target;                                                               // lá 2 (bên phải) cong sang trái khi hút
    bowV += (30 * (want - bow) - 7 * bowV) * dt; const nb = bow + bowV * dt;
    if (Math.abs(nb - bow) > 0.0015) { bow = nb; setRibbon(0, -d / 2, -bow); setRibbon(1, d / 2, bow); update(); }
    else bow = nb;
    const sp = 0.5;
    wDots.forEach((dd, k) => { const i = k >> 1, s = i ? s2 : s1; dd.update(dt, (k % 2 ? 1 : 1) * sp * s); });
    ribDots.forEach((r, i) => r.d && r.d.update(dt, sp * (i ? s2 : s1)));
  });

  async function flip(i) {
    if (busy) return; busy = true;
    await sups[i].flip(ctx);
    if (!ctx.alive) return;
    sfx.click({ vol: 0.45 });
    if (i) s2 = -s2; else s1 = -s1;
    busy = false; update();
  }
  ctx.runs.ca = async () => {
    if (!on) { on = true; sfx.toggle(true, { vol: 0.55 }); bOn.innerHTML = ic('stop', 'Ngắt mạch'); }
    if (s1 * s2 < 0) await flip(1);
    update(); await ctx.sleep(1500);
    if (!ctx.alive) return;
    await flip(0); if (ctx.alive) await flip(1);
    ctx.info('Kiểm tra', 'Đổi chiều cả hai dòng điện: hai dòng vẫn cùng chiều với nhau nên hai lá vẫn hút nhau.');
  };

  const sI = rangeCtl({ label: 'I', min: 0, max: 15, step: 0.5, value: I, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => { I = v; update(); } });
  const sR = rangeCtl({ label: 'r', min: 6, max: 20, step: 1, value: d * UNIT_CM, unit: 'cm', show: (v) => String(Math.round(v)), onInput: (v) => { d = v / UNIT_CM; rebuildAll(); } });
  const soundForce = () => {
    if (on) sfx.pitchOf(parallelForce(I, I, rM()) / parallelForce(15, 15, 0.06), { vol: 0.5 });
  };
  sI.addEventListener('change', () => { soundForce(); });
  sR.addEventListener('change', () => { soundForce(); });
  const [bOn] = ctx.controls([
    { label: ic('switchK', 'Đóng mạch'), primary: true, onClick: (b) => { on = !on; sfx.toggle(on, { vol: 0.55 }); b.innerHTML = on ? ic('stop', 'Ngắt mạch') : ic('switchK', 'Đóng mạch'); update(); if (on) shot(ctx, V(0, YB + HL / 2, ZW), { zoom: 0.5 }); } },
    { label: ic('swap', 'Đổi chiều dòng 2'), onClick: () => { flip(1); shot(ctx, V(0, YB + HL / 2, ZW), { zoom: 0.5 }); } },
    { label: ic('lines', 'B tại trung điểm: ẩn'), onClick: (b) => { showMid = !showMid; b.innerHTML = ic('lines', `B tại trung điểm: ${showMid ? 'hiện' : 'ẩn'}`); update(); if (showMid) shot(ctx, V(0, YB + HL / 2 - 0.3, ZW), { zoom: 0.4 }); } },
    sI, sR,
  ]);
  wireShort(ctx.page);
  rebuildAll();
}

export const page39 = {
  title: 'Mở rộng: hai dòng điện song song',
  caption: ['Hình 3.9. Hai dòng điện song song hút hoặc đẩy nhau', 'Đóng mạch, đổi chiều dòng 2, chỉnh I và r; bật B tại trung điểm'],
  html,
  scene,
};
