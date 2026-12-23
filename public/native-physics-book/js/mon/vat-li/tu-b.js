// Chương 3 — Từ trường · trang 3.2: thí nghiệm Oersted, từ trường của dòng điện thẳng, quy tắc nắm tay phải.
// Phong cách "minh hoạ mềm" (mem-kit.js). Kim la bàn quay theo từ trường TỔNG HỢP của dòng điện và của Trái Đất
// (B dây = 2·10⁻⁷·I/r, B Trái Đất thành phần nằm ngang ≈ 4·10⁻⁵ T hướng Bắc) → gần dây / dòng lớn thì kim lệch nhiều.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import {
  P, bench, rbox, disc, compass, filings, routeWire, solid, flatText, decal, readout, post, tipOf, fist,
  arrow, knifeSwitch, dcSupply,
  shot,
} from './mem-kit.js';

const LINE = 0x2f5a9a, CUR = 0xd9a441;
const B_EARTH = 4e-5;                         // T, thành phần nằm ngang (tượng trưng cho Việt Nam)
const UNIT_M = 0.12 * 100;                    // 1 đơn vị cảnh = 1/0,12 cm → r(m) = r / 12
const B0 = 0.07;                              // mặt bàn thí nghiệm
const WX = -0.55, WZ = 0.55;                  // trục dây dẫn thẳng đứng
const PY = 0.66, PT = PY + 0.025;             // tấm nhựa trắng: đáy, mặt trên
const TOP = 1.78;                             // đỉnh dây
const XR = 1.0;                               // nhánh về của khung dây (xa la bàn)
const RINGS = [{ r: 0.42, n: 8 }, { r: 0.82, n: 8 }];

/** Từ trường tại điểm cách trục dây (dx, dz), dòng điện I (A, dấu + = đi lên). Trả [Bx, Bz] (T). */
function field(I, dx, dz) {
  const r = Math.hypot(dx, dz), rm = r / UNIT_M;
  const b = (2e-7 * I) / Math.max(rm, 0.004);
  return [b * (dz / r), -B_EARTH + b * (-dx / r)];
}
const wireB = (I, r) => (2e-7 * Math.abs(I)) / (r / UNIT_M);

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Năm 1820, Oersted đặt một kim la bàn dưới dây dẫn: vừa đóng mạch, kim lệch đi. Dòng điện đã sinh ra từ trường —
bằng chứng đầu tiên cho thấy <b>điện và từ liên quan với nhau</b>.</p>

<h3>Thí nghiệm trên mô hình</h3>
<p>Một dây đồng thẳng đứng xuyên qua tấm nhựa trắng, quanh dây đặt hai vòng la bàn. Khi <b>chưa có dòng điện</b>, mọi kim đều chỉ
hướng <b>Bắc</b> (từ trường Trái Đất). Đóng khoá K: các kim quay theo <b>từ trường tổng hợp</b> của dòng điện và của Trái Đất.
Dòng điện càng lớn, la bàn càng gần dây thì kim càng nằm sát tiếp tuyến với vòng tròn quanh dây.</p>

<h3>Đường sức từ của dòng điện thẳng dài</h3>
${keybox('Dòng điện thẳng dài', `
<ul>
  <li>Đường sức là những <b>đường tròn đồng tâm</b> nằm trong mặt phẳng <b>vuông góc</b> với dây, tâm nằm trên dây.</li>
  <li>Càng gần dây, từ trường càng mạnh (đường sức mau); càng xa càng yếu.</li>
  <li>Vectơ cảm ứng từ tại một điểm <b>vuông góc với bán kính</b> nối từ dây tới điểm đó — <b>không</b> hướng ra xa dây.</li>
</ul>`)}
${keybox('Quy tắc nắm tay phải', `
<p>Nắm bàn tay phải quanh dây sao cho <b>ngón cái</b> chỉ <b>chiều dòng điện</b>; khi đó <b>các ngón khum lại</b> chỉ <b>chiều đường sức từ</b>.</p>
<p>Ống dây: nắm tay phải sao cho các ngón khum theo chiều dòng điện trong các vòng dây, ngón cái chỉ chiều đường sức <b>trong lòng ống</b>
(đầu đường sức đi ra là cực N). Trong lòng ống dây dài, từ trường gần như <b>đều</b>.</p>`)}
<p>Bấm nút <b>Nắm tay phải</b> trên mô hình: bàn tay ôm dây, ngón cái theo chiều dòng điện, bốn ngón cùng chiều với mũi tên trên các đường sức.</p>

<h3>Kí hiệu trên hình vẽ phẳng</h3>
<p><b>⊙</b> = dòng điện (hay vectơ) hướng <b>ra khỏi</b> mặt giấy — thấy mũi tên bay về phía mắt.
<b>⊗</b> = hướng <b>vào trong</b> mặt giấy — thấy đuôi mũi tên. Nhìn từ trên xuống, dây trong mô hình mang dòng đi lên là một dấu ⊙:
đường sức quanh nó ngược chiều kim đồng hồ.</p>

${predict({
  q: 'Dòng điện chạy trong dây theo chiều từ dưới lên. Nhìn từ trên xuống, cực Bắc (đầu đỏ) của các kim la bàn ở vòng trong sẽ xếp theo:',
  options: ['Cùng chiều kim đồng hồ quanh dây', 'Ngược chiều kim đồng hồ quanh dây', 'Hướng thẳng ra xa dây', 'Vẫn chỉ hướng Bắc như cũ'],
  answer: 'b', run: 'dong',
  explain: 'Nắm tay phải, ngón cái hướng lên: bốn ngón khum ngược chiều kim đồng hồ (nhìn từ trên xuống). Kim nằm gần tiếp tuyến với đường tròn quanh dây, không hướng ra xa dây. Vì còn từ trường Trái Đất nên kim chưa nằm đúng tiếp tuyến — tăng dòng điện để thấy kim càng sát tiếp tuyến.',
})}

${tf({
  stem: 'Một dây dẫn thẳng dài đặt thẳng đứng, dòng điện chạy từ dưới lên.',
  items: [
    { s: 'Các đường sức từ của dòng điện là những đường thẳng song song với dây.', a: false, why: 'Là các đường tròn đồng tâm nằm trong mặt phẳng vuông góc với dây (Dạng 1).' },
    { s: 'Nhìn từ trên xuống, đường sức có chiều ngược chiều kim đồng hồ.', a: true, why: 'Nắm tay phải: ngón cái hướng lên → các ngón khum ngược chiều kim đồng hồ khi nhìn từ trên.' },
    { s: 'Tại một điểm, vectơ cảm ứng từ hướng ra xa dây dẫn.', a: false, why: 'Vectơ cảm ứng từ vuông góc với bán kính nối từ dây tới điểm (tiếp tuyến với đường tròn).' },
    { s: 'Đổi chiều dòng điện thì mọi kim la bàn quanh dây đều quay ngược lại.', a: true, why: 'Chiều đường sức đổi theo chiều dòng điện; bấm nút Đổi chiều dòng điện để thấy.' },
  ],
})}

${teacher(`<p>Mô hình tính cả từ trường Trái Đất (thành phần nằm ngang lấy ≈ 4·10⁻⁵ T) nên kim lệch một góc chứ không nằm đúng tiếp tuyến — giống thí nghiệm thật.
Muốn thấy rõ phải dùng dòng điện lớn (hàng chục ampe, chỉ đóng mạch trong thời gian ngắn).
Độ lớn cảm ứng từ của dòng thẳng B = 2·10⁻⁷·I/r thuộc phần mở rộng; trang này chỉ dùng nó để tính hướng kim.</p>
<p>Mạt sắt chỉ xếp tròn rõ ở gần dây, càng xa càng lộn xộn vì từ trường của dòng điện yếu dần.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.2, 3.1, B0); bn.position.set(-0.05, 0, 0.4);
  ctx.add(bn);
  const north = flatText('↑ Bắc', { h: 0.16, color: '#c9ccd1', weight: 700 });
  north.position.set(-2.25, B0 + 0.002, -0.8);
  ctx.add(north, { pop: false });

  // vật có cọc nối: chờ lấy xong toạ độ cọc rồi mới đưa vào cảnh (hiệu ứng bật lên làm lệch toạ độ)
  const later = [];
  // đế cách điện + dây đồng thẳng đứng + cọc nối
  const base = rbox(0.46, 0.12, 0.46, 0.04, P.bakelite); base.position.set(WX, B0, WZ);
  ctx.add(base);
  // khung dây đồng cứng như dụng cụ thật: đi lên xuyên tấm nhựa, vắt ngang trên đỉnh, xuống nhánh về ở xa rồi cắm vào đế thứ hai.
  // Dây mềm chỉ còn nằm trên mặt bàn, không vồng qua không trung.
  const frame = routeWire([V(WX, B0 + 0.12, WZ), V(WX, TOP, WZ), V(XR, TOP, WZ), V(XR, B0 + 0.12, WZ)], P.copper, { r: 0.03, rad: 0.14 });
  ctx.add(frame);
  const base2 = rbox(0.36, 0.12, 0.24, 0.04, P.bakelite); base2.position.set(XR + 0.06, B0, WZ); ctx.add(base2);
  const basePost = post(P.wireRed, 0.85); basePost.position.set(WX + 0.15, B0 + 0.12, WZ + 0.15); later.push(basePost);
  const retPost = post(P.wireBlack, 0.85); retPost.position.set(XR + 0.16, B0 + 0.12, WZ); later.push(retPost);

  // tấm nhựa trắng trên bốn chân đồng thau, lỗ cho dây đi qua
  const plate = rbox(2.0, 0.025, 2.0, 0.012, P.card, { crease: 0 }); plate.position.set(WX, PY, WZ);
  ctx.add(plate);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const leg = disc(0.028, PY - B0, P.brass, { bevel: 0.006, seg: 14, crease: 0 });
    leg.position.set(WX + sx * 0.88, B0, WZ + sz * 0.88); ctx.add(leg);
  });
  const hole = disc(0.06, 0.004, 0x9e9a90, { edge: false, crease: 0, shadow: false, bevel: 0.001 });
  hole.position.set(WX, PT, WZ); ctx.add(hole, { pop: false });

  // la bàn: hai vòng quanh dây
  const comps = [];
  RINGS.forEach(({ r, n }, k) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + (k ? Math.PI / n : 0);
      const dx = r * Math.cos(a), dz = r * Math.sin(a);
      const c = compass(0.115);
      c.obj.position.set(WX + dx, PT, WZ + dz);
      c.aim(0, -1); c.snap();
      ctx.add(c.obj, { delay: 500 + (k * n + i) * 40 });
      comps.push({ c, dx, dz, r });
    }
  });

  // đường sức (vòng tròn trên tấm nhựa) + mũi tên chiều
  const rings = new THREE.Group();
  const cones = [];
  [0.26, 0.6, 0.95].forEach((r, k) => {
    const ring = solid(new THREE.TorusGeometry(r, 0.008, 6, 96), LINE, { crease: 0, shadow: false, edge: false });
    ring.rotation.x = -Math.PI / 2; ring.position.set(WX, PT + 0.012, WZ); rings.add(ring);
    [0.25, 1.25].forEach((t) => {
      const a = Math.PI * t + k * 0.5;
      const cone = solid(new THREE.ConeGeometry(0.034, 0.1, 14), LINE, { crease: 0, shadow: false });
      cone.position.set(WX + r * Math.cos(a), PT + 0.03, WZ + r * Math.sin(a));
      cone.userData.a = a; cones.push(cone); rings.add(cone);
    });
  });
  rings.visible = false;
  ctx.add(rings, { pop: false });

  // mạt sắt trên tấm nhựa
  const F = filings(900, { len: 0.045 });
  F.obj.position.set(WX, PT + 0.003, WZ);
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const spots = [];
  while (spots.length < 900) {
    const x = (rnd() - 0.5) * 1.88, z = (rnd() - 0.5) * 1.88, r = Math.hypot(x, z);
    if (r < 0.07 || rnd() > Math.min(1, 0.2 + 0.09 / r)) continue;
    spots.push({ x, z, r, r0: rnd() * Math.PI, d0: rnd() });
  }
  spots.forEach((s, i) => Object.assign(F.st[i], { x: s.x, z: s.z, a: s.r0, on: 0 }));
  F.all();
  ctx.add(F.obj, { pop: false });

  // nắm tay phải trên dây
  const hand = fist(0.03);
  hand.position.set(WX, 1.22, WZ);
  hand.visible = false;
  ctx.add(hand, { pop: false });
  const curArrow = arrow(CUR, { r: 0.022, head: 0.11, len: 0.42 });
  curArrow.visible = false;
  ctx.add(curArrow, { pop: false });

  // nguồn điện một chiều có cần gạt đảo chiều
  const SX = 1.62, SZ = -0.5;
  const sup = dcSupply(); sup.obj.position.set(SX, B0, SZ); later.push(sup.obj);
  const { plus: pPlus, minus: pMinus, screen } = sup;

  // khoá K
  const sw = knifeSwitch();
  sw.obj.position.set(1.3, B0, 1.45);
  later.push(sw.obj);

  // dây nối (cập nhật sau khi mọi vật đã đặt)
  const tP = tipOf(pPlus), tM = tipOf(pMinus), tA = tipOf(sw.a), tB = tipOf(sw.b), tBase = tipOf(basePost), tRet = tipOf(retPost);
  later.forEach((o) => ctx.add(o));
  // dây nằm trên mặt bàn, rẽ góc vuông bo tròn: (+) → khoá K → chân khung · nhánh về → (−)
  const Y0 = B0 + 0.017;
  const out = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];            // cọc nằm ngang mặt trước nguồn
  const up = (t, ox, oz) => [V(t.x + ox, Y0, t.z + oz), V(t.x + ox * 0.3, t.y + 0.012, t.z + oz * 0.3), t];
  const ZF = tA.z + 0.24;
  const w1 = routeWire([...out(tP), V(tP.x, Y0, ZF), ...up(tB, 0, 0.24)], P.wireRed);
  const w2 = routeWire([...up(tA, 0, 0.24).reverse(), V(tBase.x, Y0, ZF), ...up(tBase, 0, 0.22)], P.wireRed);
  const w3 = routeWire([...up(tRet, 0.2, 0).reverse(), V(tM.x, Y0, tRet.z), ...out(tM).reverse()], P.wireBlack);
  [w1, w2, w3].forEach((w) => ctx.add(w, { pop: false }));
  const rodCurve = frame.userData.curve;
  // chiều dòng điện "thuận": + → K → chân dây → lên đỉnh → − nguồn
  const dots = [w1.userData.curve, w2.userData.curve, rodCurve, w3.userData.curve].map((c, i) => {
    const d = currentDots(c, i === 2 ? 16 : 9, CUR);
    ctx.add(d.obj, { pop: false });
    return d;
  });
  // nhãn số đo
  const rI = readout('I = 0,0 A', V(WX - 0.75, TOP - 0.1, WZ + 0.2), V(WX - 0.04, TOP - 0.35, WZ));
  ctx.add(rI.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let I = 20, sign = 1, on = false, busy = false, sprinkled = false;
  const Ieff = () => (on ? I * sign : 0);
  function update() {
    const i = Ieff();
    comps.forEach(({ c, dx, dz }) => { const [bx, bz] = field(i, dx, dz); c.aim(bx, bz); });
    screen.show(on ? `${fix(I * sign, 1).replace(',', '.')} A` : '0.0 A');
    rI.set(`I = ${fix(on ? I : 0, 1)} A ${on ? (sign > 0 ? '↑' : '↓') : ''}`.trim());
    dots.forEach((d) => d.set(on && I > 0));
    hand.rotation.z = sign > 0 ? 0 : Math.PI;   // lật quanh trục z (phép quay, vẫn là tay phải): ngón cái vẫn ở phía trước dây
    hand.position.y = sign > 0 ? 1.28 : 1.26;
    cones.forEach((cn) => {
      // chiều đường sức tại điểm góc a: B ∝ (sin a, −cos a)·dấu dòng điện → nhìn từ trên ngược kim đồng hồ khi dòng đi lên
      const a = cn.userData.a;
      cn.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(a) * sign, 0, -Math.cos(a) * sign));
    });
    curArrow.aim(V(WX + (sign > 0 ? 0.13 : -0.15), sign > 0 ? 0.8 : 1.62, WZ + 0.12), V(0, sign, 0), 0.4);
  }
  function statusNow() {
    const i = Ieff();
    if (!on) { ctx.status('<div class="st-op">Khoá K đang mở — không có dòng điện</div>Mọi kim la bàn chỉ hướng <b>Bắc</b> (từ trường Trái Đất).'); return; }
    const b1 = wireB(i, RINGS[0].r), b2 = wireB(i, RINGS[1].r);
    ctx.status(`<div class="st-op">I = ${fix(I, 1)} A, chạy ${sign > 0 ? 'từ dưới lên' : 'từ trên xuống'}</div>
      Nhìn từ trên xuống, đường sức ${sign > 0 ? '<b>ngược</b>' : '<b>cùng</b>'} chiều kim đồng hồ.
      Vòng trong (r = ${fix(RINGS[0].r / 0.12, 1)} cm): B dây ≈ ${fix(b1 * 1e5, 1)}·10⁻⁵ T; vòng ngoài: ≈ ${fix(b2 * 1e5, 1)}·10⁻⁵ T
      (Trái Đất ≈ 4,0·10⁻⁵ T) → vòng trong lệch nhiều hơn.`);
  }

  async function setSwitch(v) {
    if (busy) return; busy = true;
    await sw.set(v, ctx);
    if (!ctx.alive) return;
    sfx.toggle(v, { vol: 0.55 });
    on = v; update(); statusNow();
    shot(ctx, V(WX, PT, WZ), { zoom: 0.5 });
    bSw.innerHTML = on ? ic('stop', 'Ngắt khoá K') : ic('switchK', 'Đóng khoá K');
    busy = false;
  }
  async function reverse() {
    if (busy) return; busy = true;
    await sup.flip(ctx);
    if (!ctx.alive) return;
    sfx.click({ vol: 0.45 });
    sign = -sign; update(); statusNow(); busy = false;
    shot(ctx, V(WX, PT, WZ), { zoom: 0.5 });
  }
  async function sprinkle() {
    if (busy) return; busy = true;
    shot(ctx, V(WX, PT, WZ), { zoom: 0.55, hold: 4200 });
    const N = spots.length, i0 = Ieff();
    if (!sprinkled) {
      let landed = false;
      await ctx.tween(1200, (k) => {
        for (let i = 0; i < N; i++) {
          const s = spots[i], t = Math.min(1, Math.max(0, k * 1.3 - s.d0 * 0.3));
          Object.assign(F.st[i], { on: 1, y: (0.8 + s.d0 * 0.5) * (1 - t * t), a: s.r0 + (1 - t) * 3 }); F.write(i);
        }
        if (!landed && k >= 0.82) {
          landed = true;
          sfx.scribble({ dur: 0.22, vol: 0.4 });
        }
        F.flush();
      }, (k) => k);
      sprinkled = true;
    }
    if (!ctx.alive) return;
    // gõ nhẹ: mạt sắt xoay theo từ trường tổng hợp; từ trường yếu (xa dây) thì xoay ít — vẫn lộn xộn
    const from = F.st.map((s) => s.a), turn = spots.map((s, i) => {
      const [bx, bz] = field(i0, s.x, s.z), want = Math.atan2(-bz, bx);
      const k = Math.min(1, wireB(i0, s.r) / (B_EARTH * 1.2));
      let d = (want - from[i]) % Math.PI; if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI;
      return d * k;
    });
    let tapIndex = -1;
    await ctx.tween(1300, (k) => {
      const nextTap = Math.min(2, Math.floor(k * 3));
      if (nextTap !== tapIndex) sfx.knock({ vol: 0.42 - 0.1 * nextTap });
      tapIndex = nextTap;
      const bump = Math.abs(Math.sin(k * Math.PI * 3)) * 0.015 * (1 - k);
      F.obj.position.y = PT + 0.003 + bump; plate.position.y = PY + bump;
      const e = 1 - (1 - k) ** 3;
      for (let i = 0; i < N; i++) { F.st[i].a = from[i] + turn[i] * e; F.write(i); }
      F.flush();
    }, (k) => k);
    busy = false;
    if (!ctx.alive) return;
    ctx.info('Từ phổ của dòng điện thẳng', i0 ? 'Gần dây, mạt sắt xếp thành các <b>vòng tròn đồng tâm</b> quanh dây. Xa dây từ trường của dòng điện yếu dần nên mạt sắt còn lộn xộn.'
      : 'Chưa có dòng điện nên mạt sắt nằm lộn xộn. Đóng khoá K rồi bấm lại để gõ nhẹ tấm nhựa.');
  }

  ctx.runs.dong = async () => {
    if (busy) return;
    if (sign < 0) await reverse();
    I = 20; slider.set(20);
    if (!on) await setSwitch(true); else { update(); statusNow(); }
    ctx.info('Kiểm tra', 'Dòng điện đi lên: nhìn từ trên, đầu đỏ của các kim vòng trong xếp <b>ngược chiều kim đồng hồ</b> quanh dây — cùng chiều bốn ngón tay khi nắm tay phải, ngón cái hướng lên.');
  };

  ctx.onFrame((dt) => { comps.forEach(({ c }) => c.update(dt)); dots.forEach((d) => d.update(dt, 0.55 * sign)); });

  const slider = rangeCtl({ label: 'I', min: 0, max: 30, step: 0.5, value: I, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => { I = v; update(); statusNow(); } });
  let showRings = false, showHand = false;
  slider.addEventListener('change', () => { if (on) sfx.pitchOf(wireB(I, RINGS[0].r) / wireB(30, RINGS[0].r), { vol: 0.5 }); });
  const [bSw] = ctx.controls([
    { label: ic('switchK', 'Đóng khoá K'), primary: true, onClick: () => setSwitch(!on) },
    { label: ic('swap', 'Đổi chiều dòng điện'), onClick: reverse },
    { label: ic('sprinkle', 'Rắc / gõ mạt sắt'), onClick: sprinkle },
    { label: ic('lines', 'Đường sức: ẩn'), onClick: (b) => { showRings = !showRings; rings.visible = showRings; b.innerHTML = ic('lines', `Đường sức: ${showRings ? 'hiện' : 'ẩn'}`); } },
    { label: ic('fist', 'Nắm tay phải: ẩn'), onClick: (b) => {
      showHand = !showHand; hand.visible = curArrow.visible = showHand; if (showHand) shot(ctx, V(WX, 1.3, WZ), { zoom: 0.45 }); b.innerHTML = ic('fist', `Nắm tay phải: ${showHand ? 'hiện' : 'ẩn'}`);
      if (showHand) ctx.info('Quy tắc nắm tay phải', 'Ngón cái (mũi tên vàng) chỉ <b>chiều dòng điện</b>; bốn ngón khum lại chỉ <b>chiều đường sức từ</b> quanh dây.');
    } },
    slider,
  ]);
  update(); statusNow();
  comps.forEach(({ c }) => c.snap());
}

export const page32 = {
  title: 'Từ trường của dòng điện – thí nghiệm Oersted',
  caption: ['Hình 3.2. Từ trường quanh dây dẫn thẳng và hai vòng la bàn', 'Đóng K, kéo I, đổi chiều dòng điện; bật nắm tay phải'],
  html,
  scene,
};
