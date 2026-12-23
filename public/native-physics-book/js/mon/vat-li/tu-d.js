// Chương 3 — Từ trường · trang 3.3: từ trường của ống dây, quy tắc nắm tay phải cho ống dây, từ trường đều.
// Thí nghiệm kinh điển: ống dây đồng nằm ngang, tấm mica trắng cắt ngang qua TRỤC ống (dây xuyên qua mica), rắc mạt sắt lên mica.
// Từ trường trên mặt mica tính bằng mô hình mặt cắt: mỗi vòng dây cắt mica ở hai điểm (trước/sau) = hai dòng điện thẳng ngược chiều;
// cộng tất cả → trong lòng ống đều, ngoài ống giống nam châm thẳng. Độ lớn trong lòng ống chuẩn theo B = 4π·10⁻⁷·N·I/ℓ.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, bSolenoid } from './vl-core.js';
import { rangeCtl } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import {
  P, bench, rbox, disc, compass, filings, routeWire, solid, flatText, readout, post, tipOf, gripHand, knifeSwitch, dcSupply, arrow, shot,
} from './mem-kit.js';

const LINE = 0x2f5a9a, CUR = 0xd9a441;
const B0 = 0.07;                                // mặt bàn
const PT = 0.5;                                 // mặt trên tấm mica = mặt phẳng chứa trục ống dây
const XC = -0.45, ZC = 0.2;                     // tâm ống dây (cũng là tâm tấm mica)
const RS = 0.3, LS = 1.6;                       // bán kính, chiều dài ống (đơn vị cảnh; 1 đơn vị ≈ 8,3 cm)
const NV = 13;                                  // số vòng vẽ
const CW = 3.3, CD = 2.3;                       // tấm mica
const DE = { N: 200, len: 0.133, Imax: 3, I: 2 };   // ống thật: 200 vòng, dài 13,3 cm
const B_EARTH = 4e-5;

/* ---------- Từ trường trên mặt mica (toạ độ tương đối tâm ống) ---------- */
const NW = 28;                                  // số "dây cắt" mỗi phía dùng để tính
const WIRES = [];
for (let i = 0; i < NW; i++) {
  const x = -LS / 2 + (LS * (i + 0.5)) / NW;
  WIRES.push([x, RS, 1], [x, -RS, -1]);          // phía trước: dòng đi lên (+y) khi dòng vào ở đầu trái; phía sau: đi xuống
}
function raw(dx, dz) {
  let bx = 0, bz = 0;
  for (const [wx, wz, c] of WIRES) {
    const ex = dx - wx, ez = dz - wz, r2 = ex * ex + ez * ez + 4e-4;
    bx += (c * ez) / r2; bz += (c * -ex) / r2;
  }
  return [bx, bz];
}
const NORM = Math.abs(raw(0, 0)[0]);
/** Từ trường chuẩn hoá (trong lòng ống ≈ 1) khi dòng vào ở đầu trái: trong lòng hướng −x (cực N ở bên trái). */
const unit = (dx, dz) => { const [x, z] = raw(dx, dz); return [x / NORM, z / NORM]; };

/** Vẽ đường sức qua điểm gieo, đi theo chiều B (dấu s), dừng khi ra khỏi bìa hoặc khép kín. */
function trace(x0, z0, s) {
  const pts = [[x0, z0]]; let x = x0, z = z0; const h = 0.022;
  for (let k = 0; k < 900; k++) {
    let [bx, bz] = unit(x, z); let m = Math.hypot(bx, bz) || 1;
    const mx = x + (s * h * bx) / m / 2, mz = z + (s * h * bz) / m / 2;
    [bx, bz] = unit(mx, mz); m = Math.hypot(bx, bz) || 1;
    x += (s * h * bx) / m; z += (s * h * bz) / m;
    if (Math.abs(x) > CW / 2 - 0.05 || Math.abs(z) > CD / 2 - 0.05) return { pts, closed: false };
    pts.push([x, z]);
    if (k > 40 && Math.hypot(x - x0, z - z0) < h * 1.2) { pts.push([x0, z0]); return { pts, closed: true }; }
  }
  return { pts, closed: false };
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Quấn dây dẫn thành nhiều vòng sát nhau ta được <b>ống dây</b>. Cho dòng điện chạy qua, ống dây cư xử như một
<b>nam châm thẳng</b>: một đầu là cực Bắc, đầu kia là cực Nam — và đổi được cực chỉ bằng cách đổi chiều dòng điện.</p>

<h3>1. Từ phổ của ống dây</h3>
<p>Trên mô hình, tấm mica trắng cắt ngang qua <b>trục</b> ống dây: mỗi vòng dây xuyên qua mica ở hai điểm. Rắc mạt sắt rồi gõ nhẹ:</p>
<ul>
  <li><b>Trong lòng ống:</b> mạt sắt xếp thành những đường <b>song song, cách đều</b> nhau, dọc theo trục ống.</li>
  <li><b>Ngoài ống:</b> đường sức đi ra từ một đầu, vòng ra ngoài rồi đi vào đầu kia — giống hệt từ phổ của nam châm thẳng.</li>
</ul>
${keybox('Từ trường đều', `
<p>Từ trường có <b>đường sức song song, cùng chiều, cách đều nhau</b>; cảm ứng từ như nhau tại mọi điểm.</p>
<p>Ví dụ: <b>lòng ống dây dài</b>; khe hẹp giữa hai cực của nam châm chữ U.</p>`)}

<h3>2. Chiều đường sức — quy tắc nắm tay phải cho ống dây</h3>
${keybox('Nắm tay phải (ống dây, vòng dây)', `
<p>Nắm bàn tay phải sao cho <b>các ngón khum lại theo chiều dòng điện</b> chạy trong các vòng dây; khi đó <b>ngón cái choãi ra</b>
chỉ chiều đường sức <b>trong lòng ống</b>.</p>
<p>Đầu ống mà đường sức <b>đi ra</b> là <b>cực Bắc (N)</b>, đầu đường sức <b>đi vào</b> là <b>cực Nam (S)</b>.</p>`)}
<p>So với dòng điện thẳng (trang trước) vai trò hai phần của bàn tay <b>đổi cho nhau</b>: ở dây thẳng ngón cái theo dòng điện,
các ngón chỉ đường sức; ở ống dây các ngón theo dòng điện, ngón cái chỉ đường sức.</p>
<p><b>Vòng dây tròn</b> là "ống dây chỉ có một vòng": đường sức xuyên qua lòng vòng dây cũng xác định bằng đúng quy tắc trên.</p>

<h3>3. Cực của ống dây và kim la bàn</h3>
<p>Kim la bàn đặt <b>trong lòng ống</b> có cực Bắc chỉ về phía cực N của ống (theo chiều đường sức). Kim đặt <b>ngoài</b>, sát đầu N,
thì cực Bắc của kim quay ra xa ống — giống như đặt cạnh cực Bắc của một nam châm thẳng.</p>

${predict({
  q: 'Đóng khoá K cho dòng điện chạy qua ống dây. Ba kim la bàn đặt trong lòng ống sẽ:',
  options: ['Song song với trục ống và cùng chỉ một hướng', 'Xếp thành vòng tròn quanh trục ống', 'Vẫn chỉ hướng Bắc như khi chưa có dòng điện', 'Mỗi kim chỉ một hướng khác nhau'],
  answer: 'a', run: 'dong',
  explain: 'Trong lòng ống dây, từ trường gần như đều và mạnh hơn hẳn từ trường Trái Đất: mọi kim nằm dọc trục, cực Bắc của kim chỉ về cực N của ống.',
})}

${tf({
  stem: 'Một ống dây dài có dòng điện một chiều chạy qua.',
  items: [
    { s: 'Trong lòng ống dây, các đường sức từ gần như song song và cách đều nhau.', a: true, why: 'Lòng ống dây dài là từ trường đều.' },
    { s: 'Đầu ống dây có đường sức từ đi ra là cực Nam của ống dây.', a: false, why: 'Đường sức đi ra từ cực Bắc (N), đi vào cực Nam (S) — như nam châm thẳng.' },
    { s: 'Đổi chiều dòng điện thì hai cực của ống dây đổi chỗ cho nhau.', a: true, why: 'Chiều đường sức đổi theo chiều dòng điện (bấm Đổi chiều dòng điện trên mô hình).' },
    { s: 'Bên ngoài ống dây, đường sức từ có dạng giống đường sức của nam châm thẳng.', a: true, why: 'Từ phổ ngoài ống dây giống từ phổ của nam châm thẳng.' },
  ],
})}

${teacher(`<p>Mô hình: ống 200 vòng dài 13,3 cm; cảm ứng từ trong lòng ống tính theo B = 4π·10⁻⁷·N·I/ℓ (≈ 3,8 mT ở 2 A) — công thức này
thuộc phần mở rộng, ở đây chỉ dùng để chỉnh kim la bàn cho đúng tỉ lệ với từ trường Trái Đất (4·10⁻⁵ T).</p>
<p>Gợi ý hỏi: muốn ống dây hút mạnh hơn thì làm gì? (tăng I, quấn thêm vòng, lồng lõi sắt — liên hệ nam châm điện, chuông điện, rơ-le.)</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const W = (x, z) => V(XC + x, PT, ZC + z);          // toạ độ trên mặt mica
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // tấm mica trong trên bốn chân đồng thau (trong suốt → thấy trọn cả cuộn dây, kể cả nửa dưới mặt mica)
  const card = rbox(CW, 0.025, CD, 0.012, P.acrylic, { crease: 0, opacity: 0.3 }); card.position.set(XC, PT - 0.025, ZC);
  card.traverse((o) => { if (o.material) o.material.depthWrite = false; });
  ctx.add(card, { pop: false });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
    const leg = disc(0.028, PT - 0.025 - B0, P.brass, { bevel: 0.006, seg: 14, crease: 0 });
    leg.position.set(XC + sx * (CW / 2 - 0.1), B0, ZC + sz * (CD / 2 - 0.1)); ctx.add(leg);
  });

  // ống dây: dây đồng quấn xoắn, hai đầu ở mặt trước ngay mặt mica
  const helixPts = [];
  for (let i = 0; i <= NV * 32; i++) {
    const t = i / (NV * 32), f = t * NV * Math.PI * 2;
    helixPts.push(V(XC - LS / 2 + LS * t, PT + RS * Math.sin(f), ZC + RS * Math.cos(f)));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const coil = solid(new THREE.TubeGeometry(helixCurve, NV * 64, 0.022, 10), P.copper, { crease: 0 });
  coil.raycast = () => {};
  ctx.add(coil);
  // vết dây xuyên qua mica (lỗ nhỏ) để thấy rõ dây cắt mặt mica
  for (let i = 0; i < NV; i++) {
    [0, 0.5].forEach((h) => {
      const t = (i + h) / NV, p = helixCurve.getPoint(t);
      const hole = disc(0.032, 0.003, 0x9e9a90, { edge: false, crease: 0, shadow: false, bevel: 0.001 });
      hole.position.set(p.x, PT, p.z); ctx.add(hole, { pop: false });
    });
  }

  // hai cọc nối ở mép trước tấm mica + dây đồng dẫn từ hai đầu ống ra cọc (nằm trên mặt mica)
  const later = [];
  const ZP = ZC + CD / 2 - 0.16;
  const cardPosts = [-1, 1].map((s) => {
    const x = XC + (s * LS) / 2;
    const blk = rbox(0.16, 0.04, 0.12, 0.02, P.bakelite); blk.position.set(x, PT, ZP); ctx.add(blk);
    const p = post(s < 0 ? P.wireRed : P.wireBlack, 0.8); p.position.set(x, PT + 0.04, ZP); later.push(p);
    return p;
  });
  const leadL = routeWire([V(XC - LS / 2, PT + 0.012, ZC + RS + 0.0), V(XC - LS / 2, PT + 0.012, ZP - 0.08), V(XC - LS / 2, PT + 0.06, ZP - 0.02)], P.copper, { r: 0.012 });
  const leadR = routeWire([V(XC + LS / 2, PT + 0.06, ZP - 0.02), V(XC + LS / 2, PT + 0.012, ZP - 0.08), V(XC + LS / 2, PT + 0.012, ZC + RS)], P.copper, { r: 0.012 });
  ctx.add(leadL, { pop: false }); ctx.add(leadR, { pop: false });

  // nguồn một chiều (có cần đảo chiều), khoá K
  const sup = dcSupply(); sup.obj.position.set(1.85, B0, -0.7); later.push(sup.obj);
  const sw = knifeSwitch(); sw.obj.position.set(1.7, B0, 1.42); later.push(sw.obj);
  const T = (o) => tipOf(o);
  const [tL, tR] = cardPosts.map(T);
  const tP = T(sup.plus), tM = T(sup.minus), tA = T(sw.a), tB = T(sw.b);
  later.forEach((o) => ctx.add(o));

  // dây nằm trên bàn: (+) → K → cọc trái (dòng vào ống) · cọc phải → (−)
  const Y0 = B0 + 0.017, EDGE = ZC + CD / 2 + 0.1, LANE = tA.z + 0.22;
  const out = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];
  const up = (t, ox, oz) => [V(t.x + ox, Y0, t.z + oz), V(t.x + ox * 0.3, t.y + 0.012, t.z + oz * 0.3), t];
  // từ cọc trên mica: ra mép mica rồi rủ xuống bàn
  const offCard = (t) => [t, V(t.x, t.y + 0.04, t.z + 0.06), V(t.x, PT + 0.03, ZC + CD / 2 + 0.02), V(t.x, Y0, EDGE)];
  const w1 = routeWire([...out(tP), V(tP.x, Y0, LANE), ...up(tB, 0, 0.22)], P.wireRed);
  const w2 = routeWire([...up(tA, 0, 0.22).reverse(), V(tL.x, Y0, LANE), ...offCard(tL).reverse()], P.wireRed);
  const w3 = routeWire([...offCard(tR), V(1.3, Y0, EDGE), V(1.3, Y0, tM.z + 0.2), ...out(tM).reverse()], P.wireBlack);
  [w1, w2, w3].forEach((w) => ctx.add(w, { pop: false }));
  const dots = [w1, w2, leadL, w3].map((w, i) => currentDots(w.userData.curve, i === 2 ? 4 : 9, CUR));
  const coilDots = currentDots(helixCurve, 46, CUR);
  // mũi tên vàng trên đỉnh mỗi vòng thứ hai: cho thấy dòng điện chạy vòng quanh ống theo chiều nào
  const turnArrows = [];
  for (let k = 0; k < NV; k += 2) {
    const t = (k + 0.25) / NV, a = arrow(CUR, { r: 0.016, head: 0.09 });
    a.userData.p = helixCurve.getPoint(t).add(V(0, 0.045, 0)); a.userData.d = helixCurve.getTangent(t);
    a.visible = false; ctx.add(a, { pop: false }); turnArrows.push(a);
  }
  const leadRDots = currentDots(leadR.userData.curve, 4, CUR);
  [...dots, coilDots, leadRDots].forEach((d) => ctx.add(d.obj, { pop: false }));

  // la bàn: 3 trong lòng ống, 2 ở hai đầu, 4 bên ngoài
  const SPOTS = [[-0.45, 0], [0, 0], [0.45, 0], [-1.15, 0], [1.15, 0], [0, 0.75], [0, -0.75], [-1.2, 0.72], [1.2, 0.72]];
  const comps = SPOTS.map(([dx, dz], i) => {
    const c = compass(0.1); c.obj.position.copy(W(dx, dz)); c.aim(0, -1); c.snap();
    ctx.add(c.obj, { delay: 400 + i * 50 });
    return { c, dx, dz };
  });

  // mạt sắt
  const NF = 1500, F = filings(NF, { len: 0.04 });
  F.obj.position.set(XC, PT + 0.003, ZC);
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const spots = [];
  for (let guard = 0; spots.length < NF && guard < 200000; guard++) {
    const x = (rnd() - 0.5) * (CW - 0.12), z = (rnd() - 0.5) * (CD - 0.12);
    if (Math.abs(x) < LS / 2 + 0.04 && Math.abs(Math.abs(z) - RS) < 0.045) continue;     // chỗ dây xuyên bìa
    if (SPOTS.some(([sx, sz]) => Math.hypot(x - sx, z - sz) < 0.13)) continue;
    if (Math.abs(x - (-LS / 2)) < 0.12 && z > RS && z < CD / 2) continue;                  // dây dẫn ra cọc
    if (Math.abs(x - LS / 2) < 0.12 && z > RS && z < CD / 2) continue;
    const [bx, bz] = unit(x, z), b = Math.hypot(bx, bz);
    if (rnd() > Math.min(1, 0.12 + 0.88 * Math.min(1, b * 2.2) ** 0.55)) continue;
    spots.push({ x, z, b, r0: rnd() * Math.PI, d0: rnd(), want: Math.atan2(-bz, bx) });
  }
  spots.forEach((s, i) => Object.assign(F.st[i], { x: s.x, z: s.z, a: s.r0, on: 0 }));
  for (let i = spots.length; i < NF; i++) F.st[i].on = 0;
  F.all();
  ctx.add(F.obj, { pop: false });

  // đường sức (in trên mặt mica) + mũi tên chiều
  const lines = new THREE.Group(); const cones = [];
  [-0.22, -0.11, 0, 0.11, 0.22].forEach((z0) => {
    let { pts, closed } = trace(0, z0, 1);
    if (!closed) pts = [...trace(0, z0, -1).pts.reverse(), ...pts.slice(1)];
    if (pts.length < 4) return;
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => W(x, z).setY(PT + 0.008)));
    const tube = solid(new THREE.TubeGeometry(curve, Math.min(600, pts.length * 2), 0.007, 6), LINE, { crease: 0, shadow: false, edge: false });
    lines.add(tube);
    const L = curve.getLength();
    for (let d = 0.35; d < L - 0.2; d += 0.35) {
      const t = d / L, q = curve.getPointAt(t);
      if (SPOTS.some(([sx, sz]) => Math.hypot(q.x - XC - sx, q.z - ZC - sz) < 0.24)) continue;     // tránh la bàn
      if (cones.length && cones[cones.length - 1].userData.L === z0 && d - cones[cones.length - 1].userData.d < 0.95) continue;
      const cone = solid(new THREE.ConeGeometry(0.03, 0.09, 12), LINE, { crease: 0, shadow: false });
      cone.position.copy(curve.getPointAt(t)).setY(PT + 0.03);
      cone.userData.dir = curve.getTangentAt(t).setY(0).normalize(); cone.userData.L = z0; cone.userData.d = d;
      cones.push(cone); lines.add(cone);
    }
  });
  lines.visible = false;
  ctx.add(lines, { pop: false });

  // nhãn cực N/S in trên mica ở hai đầu ống, đổi theo chiều dòng điện
  const poleTx = [-1, 1].map((s) => ['N', 'S'].map((t) => {
    const m = flatText(t, { h: 0.2, color: t === 'N' ? '#cf3a2e' : '#3d68b0' });
    m.position.copy(W(s * (LS / 2 + 0.3), -0.36)).setY(PT + 0.004); m.visible = false; ctx.add(m, { pop: false }); return m;
  }));
  const rB = readout('B = 0,0 mT', W(-1.0, -0.85).setY(PT + 0.85), W(0, -RS).setY(PT + RS), { color: '#2f5a9a', minChars: 10, h: 0.14 });
  ctx.add(rB.obj, { pop: false });

  // bàn tay phải ÔM ống dây (tỉ lệ tay thật): bốn ngón cong theo chiều dòng điện trong các vòng dây, ngón cái duỗi dọc mặt ống chỉ cực N.
  // Dựng lại khi đổi chiều dòng điện; mu bàn tay đặt sao cho các ngón luôn nằm ở mặt ống người xem nhìn thấy
  // (palmA = góc hàng khớp gốc ngón. Ngón cái chỉ sang trái: khớp ở mặt trước–trên, ngón vắt qua đỉnh ra sau, lòng bàn tay + cổ tay
  //  chìa về phía người xem; ngón cái chỉ sang phải: khớp gần đỉnh, ngón vắt xuống mặt trước, cổ tay chìa ra sau – lên.)
  let hand = null, handFor = 0;
  function buildHand(nLeft) {
    if (hand) ctx.remove(hand);
    const D = Math.PI / 180;
    hand = gripHand({ R: RS + 0.024, th: V(nLeft ? -1 : 1, 0, 0), up: V(0, 1, 0), palmA: (nLeft ? 330 : 340) * D });
    hand.position.copy(W(nLeft ? -0.2 : 0.2, 0));
    ctx.add(hand, { pop: false });
    handFor = nLeft ? 1 : -1;
  }

  /* ---------- trạng thái ---------- */
  let I = DE.I, sign = 1, on = false, busy = false, sprinkled = false, showLines = false, showHand = false;
  const Bphys = () => (on ? bSolenoid(DE.N, DE.len, I) : 0);
  const fieldT = (dx, dz) => { const [x, z] = unit(dx, dz), b = Bphys() * sign; return [x * b, z * b - B_EARTH]; };
  function update() {
    comps.forEach(({ c, dx, dz }) => { const [bx, bz] = fieldT(dx, dz); c.aim(bx, bz); });
    sup.screen.show(on ? `${(I * sign).toFixed(1)} A` : '0.0 A');
    rB.set(`B = ${fix(Bphys() * 1000, 1)} mT`);
    const live = on && I > 0;
    [...dots, coilDots, leadRDots].forEach((d) => d.set(live));
    // dòng vào đầu trái (sign = +1) → trong lòng ống B hướng −x → cực N bên trái
    const nLeft = sign > 0;
    poleTx[0][0].visible = live && nLeft; poleTx[0][1].visible = live && !nLeft;
    poleTx[1][0].visible = live && !nLeft; poleTx[1][1].visible = live && nLeft;
    cones.forEach((cn) => cn.quaternion.setFromUnitVectors(V(0, 1, 0), cn.userData.dir.clone().multiplyScalar(sign)));
    // bàn tay: ngón cái theo B trong lòng ống
    if (showHand && handFor !== (nLeft ? 1 : -1)) buildHand(nLeft);
    if (hand) hand.visible = showHand;
    turnArrows.forEach((a) => { a.aim(a.userData.p, a.userData.d.clone().multiplyScalar(sign), live ? 0.2 : 0); a.visible = live; });
  }
  function statusNow() {
    if (!on) { ctx.status('<div class="st-op">Khoá K mở — ống dây chưa có từ trường</div>Mọi kim la bàn chỉ hướng Bắc (từ trường Trái Đất).'); return; }
    const nLeft = sign > 0;
    ctx.status(`<div class="st-op">I = ${fix(I, 1)} A → cực N ở đầu ${nLeft ? 'trái' : 'phải'}, B trong lòng ống ≈ ${fix(Bphys() * 1000, 1)} mT</div>
      Kim trong lòng ống nằm dọc trục, cực Bắc của kim chỉ về đầu ${nLeft ? 'trái' : 'phải'}. Từ trường trong lòng ống lớn gấp
      ≈ ${Math.round(Bphys() / B_EARTH)} lần từ trường Trái Đất.`);
  }

  async function setSwitch(v) {
    if (busy) return; busy = true;
    await sw.set(v, ctx);
    if (!ctx.alive) return;
    sfx.toggle(v, { vol: 0.55 });
    on = v; update(); statusNow();
    if (v) shot(ctx, W(0, 0).setY(PT + 0.2), { zoom: 0.5 });
    bSw.innerHTML = on ? ic('stop', 'Ngắt khoá K') : ic('switchK', 'Đóng khoá K');
    busy = false;
  }
  async function reverse() {
    if (busy) return; busy = true;
    await sup.flip(ctx);
    if (!ctx.alive) return;
    sfx.click({ vol: 0.45 });
    sign = -sign; update(); statusNow(); busy = false;
    if (on) shot(ctx, W(sign > 0 ? -0.9 : 0.9, 0), { zoom: 0.45 });
    if (sprinkled && on) ctx.info('Đổi chiều dòng điện', 'Hai cực của ống dây đổi chỗ: kim la bàn quay ngược lại. Mạt sắt vẫn nằm dọc đường sức (đường sức không đổi dạng, chỉ đổi chiều).');
  }
  async function sprinkle() {
    if (busy) return; busy = true;
    shot(ctx, W(0, 0), { zoom: 0.62, hold: 4200 });
    const N = spots.length;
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
    const live = on && I > 0;
    const from = F.st.map((s) => s.a);
    const turn = spots.map((s, i) => {
      if (!live) return 0;
      const want = s.want;
      const k = Math.min(1, (s.b * Bphys()) / (B_EARTH * 3));
      let d = (want - from[i]) % Math.PI; if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI;
      return d * k;
    });
    let tapIndex = -1;
    await ctx.tween(1300, (k) => {
      const nextTap = Math.min(2, Math.floor(k * 3));
      if (nextTap !== tapIndex) sfx.knock({ vol: 0.42 - 0.1 * nextTap });
      tapIndex = nextTap;
      const bump = Math.abs(Math.sin(k * Math.PI * 3)) * 0.015 * (1 - k);
      F.obj.position.y = PT + 0.003 + bump; card.position.y = PT - 0.025 + bump;
      const e = 1 - (1 - k) ** 3;
      for (let i = 0; i < N; i++) { F.st[i].a = from[i] + turn[i] * e; F.write(i); }
      F.flush();
    }, (k) => k);
    busy = false;
    if (!ctx.alive) return;
    ctx.info('Từ phổ của ống dây', live ? 'Trong lòng ống: mạt sắt xếp thành các đường <b>song song, cách đều</b> (từ trường đều). Ngoài ống: đường cong đi từ đầu này sang đầu kia — giống từ phổ nam châm thẳng.'
      : 'Chưa có dòng điện nên mạt sắt nằm lộn xộn. Đóng khoá K rồi bấm lại để gõ nhẹ tấm mica.');
  }

  ctx.runs.dong = async () => {
    if (busy) return;
    if (!on) await setSwitch(true);
    ctx.info('Kiểm tra', 'Ba kim trong lòng ống cùng nằm dọc trục, cực Bắc của kim chỉ về đầu N của ống — từ trường trong lòng ống là từ trường đều.');
  };

  ctx.onFrame((dt) => {
    comps.forEach(({ c }) => c.update(dt));
    const sp = 0.6 * sign;
    // dây dẫn trái (leadL, chỉ số 2) vẽ từ đầu ống ra cọc → dòng điện (cọc → ống) chạy ngược chiều vẽ; leadR vẽ từ cọc vào ống → cũng ngược
    dots.forEach((d, i) => d.update(dt, i === 2 ? -sp : sp)); coilDots.update(dt, sp * 3); leadRDots.update(dt, -sp);
  });

  const slider = rangeCtl({ label: 'I', min: 0, max: DE.Imax, step: 0.1, value: I, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => { I = v; update(); statusNow(); } });
  slider.addEventListener('change', () => { if (on) sfx.pitchOf(Bphys() / bSolenoid(DE.N, DE.len, DE.Imax), { vol: 0.5 }); });
  const [bSw] = ctx.controls([
    { label: ic('switchK', 'Đóng khoá K'), primary: true, onClick: () => setSwitch(!on) },
    { label: ic('swap', 'Đổi chiều dòng điện'), onClick: reverse },
    { label: ic('sprinkle', 'Rắc / gõ mạt sắt'), onClick: sprinkle },
    { label: ic('lines', 'Đường sức: ẩn'), onClick: (b) => { showLines = !showLines; lines.visible = showLines; b.innerHTML = ic('lines', `Đường sức: ${showLines ? 'hiện' : 'ẩn'}`); } },
    { label: ic('fist', 'Nắm tay phải: ẩn'), onClick: (b) => {
      showHand = !showHand; update();
      if (showHand) shot(ctx, W(0, 0.2).setY(PT + RS), { zoom: 0.45 });
      b.innerHTML = ic('fist', `Nắm tay phải: ${showHand ? 'hiện' : 'ẩn'}`);
      if (showHand) ctx.info('Nắm tay phải cho ống dây', 'Bàn tay phải ôm lấy ống dây: các ngón khum theo <b>chiều dòng điện</b> trong các vòng dây (chấm vàng); ngón cái chỉ chiều đường sức <b>trong lòng ống</b> → đầu đó là cực <b>N</b>.');
    } },
    slider,
  ]);
  update(); statusNow();
}

export const page33 = {
  title: 'Từ trường của ống dây',
  caption: ['Hình 3.3. Từ trường của ống dây xuyên qua tấm mica', 'Đóng K, rắc mạt sắt; đổi chiều dòng điện để hai cực đổi chỗ'],
  html,
  scene,
};
