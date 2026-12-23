// Chương 4 — Cảm ứng điện từ · trang 4.3: đóng/ngắt khoá K — dòng điện cảm ứng chỉ có khi dòng điện ở cuộn bên cạnh đang thay đổi.
// Hai ống dây cùng trục lồng trên một lõi sắt rút ra được. Cuộn 1 (200 vòng): pin – khoá K – biến trở; cuộn 2 (400 vòng): điện kế số 0 ở giữa.
// i₁ tăng/giảm theo hằng số thời gian (mô hình định tính); số vạch điện kế ∝ −d(k·i₁)/dt, k = 1 khi có lõi sắt, 0,18 khi rút lõi.
// Chiều: dòng ở cuộn 1 vào cọc b ra cọc a → B₁ hướng −x; đóng K → Φ qua cuộn 2 tăng theo −x → dòng cảm ứng a→b trong cuộn 2 (B₂ hướng +x).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, disc, readout, routeWire, tipOf, galvo, coilSpool, cellPack, knifeSwitch, rheostat, stripChart, shot } from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441;
const ZA = 0.2;                                   // trục hai ống dây
const X1 = -1.5, X2 = -0.3;                       // tâm cuộn 1, cuộn 2
const IMAX = 1.0, KC = 0.45, TMAX = 6;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Không cần nam châm vĩnh cửu: một cuộn dây có dòng điện cũng là nam châm. Đặt nó cạnh một cuộn dây khác nối điện kế,
rồi đóng – ngắt khoá K. Kim điện kế chỉ nhảy <b>đúng lúc đóng và lúc ngắt</b>.</p>

<h3>1. Vì sao chỉ lúc đóng/ngắt kim mới nhảy?</h3>
<ul>
  <li><b>Lúc đóng K</b>: dòng điện trong cuộn 1 tăng từ 0 → từ trường của nó tăng → từ thông qua cuộn 2 <b>tăng</b> → có dòng cảm ứng.</li>
  <li><b>K đóng lâu</b>: dòng điện cuộn 1 ổn định → từ thông qua cuộn 2 <b>không đổi</b> → kim về 0 dù từ trường vẫn còn.</li>
  <li><b>Lúc ngắt K</b>: dòng điện cuộn 1 giảm về 0 → từ thông qua cuộn 2 <b>giảm</b> → dòng cảm ứng <b>ngược chiều</b> lúc đóng.</li>
  <li><b>Dịch con chạy biến trở</b> khi K đang đóng: dòng điện cuộn 1 đổi → kim lệch nhẹ.</li>
  <li><b>Rút lõi sắt</b>: từ trường qua cuộn 2 yếu đi nhiều → từ thông giảm → kim cũng lệch.</li>
</ul>

${keybox('Các cách làm từ thông qua mạch kín biến thiên', `
<ol>
  <li>Đưa nam châm (hoặc cuộn dây có dòng điện) <b>lại gần / ra xa</b> mạch — <b>B</b> đổi (trang 4.2).</li>
  <li><b>Thay đổi dòng điện</b> trong cuộn dây bên cạnh: đóng/ngắt khoá K, dịch biến trở — <b>B</b> đổi (trang này).</li>
  <li><b>Quay</b> khung dây trong từ trường — <b>α</b> đổi (trang 4.6).</li>
  <li><b>Kéo giãn / thu hẹp</b> diện tích mạch, ví dụ thanh trượt trên ray — <b>S</b> đổi (trang 4.11).</li>
</ol>
<p>Cả bốn cách đều quy về một điều: <b>Φ = NBScosα thay đổi</b>.</p>`)}

${predict({
  q: 'Đóng khoá K và giữ nguyên rất lâu (dòng điện trong cuộn 1 đã ổn định). Lúc này kim điện kế ở cuộn 2',
  options: ['chỉ số 0', 'lệch cố định một góc', 'lệch tăng dần', 'dao động liên tục'],
  answer: 'a', run: 'giuK',
  explain: 'Dòng điện cuộn 1 không đổi → từ trường không đổi → từ thông qua cuộn 2 không đổi → không có dòng điện cảm ứng → kim chỉ 0.',
})}

${tf({
  stem: 'Hai ống dây đặt cạnh nhau trên một lõi sắt: ống 1 nối nguồn một chiều qua khoá K và biến trở, ống 2 nối điện kế thành mạch kín.',
  items: [
    { s: 'Ngay lúc đóng K, trong ống 2 xuất hiện dòng điện cảm ứng.', a: true, why: 'Dòng điện ống 1 tăng → từ thông qua ống 2 tăng.' },
    { s: 'Khi K đã đóng lâu, trong ống 2 vẫn có dòng điện cảm ứng vì ống 1 vẫn sinh ra từ trường.', a: false, why: 'Từ trường có nhưng không đổi → từ thông không đổi → không có dòng cảm ứng.' },
    { s: 'Dòng điện cảm ứng lúc ngắt K ngược chiều với lúc đóng K.', a: true, why: 'Lúc đóng từ thông tăng, lúc ngắt từ thông giảm → dòng cảm ứng đổi chiều.' },
    { s: 'Khi K đang đóng, dịch con chạy biến trở không làm kim điện kế lệch.', a: false, why: 'Dịch biến trở làm dòng điện ống 1 thay đổi → từ thông qua ống 2 thay đổi → kim lệch.' },
  ],
})}

${teacher(`<p>i₁ trên mô hình tăng/giảm theo đường cong mũ (định tính) để thấy rõ "dòng điện đang đổi"; ngắt K thì dòng giảm nhanh hơn nên kim lệch mạnh hơn.
Đồ thị hai hàng dùng chung trục thời gian: kim chỉ lệch ở những đoạn i₁ dốc — mầm của "e = độ dốc" ở trang 4.7.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const later = [];

  const c1 = coilSpool({ R: 0.2, L: 0.72, turns: 12, label: 'CUỘN 1 · 200 vòng', wireHex: 0xb5653a });
  const c2 = coilSpool({ R: 0.2, L: 0.72, turns: 22, label: 'CUỘN 2 · 400 vòng' });
  c1.obj.position.set(X1, B0, ZA); c2.obj.position.set(X2, B0, ZA);
  const cells = cellPack(3); cells.obj.position.set(-2.0, B0, 1.28);
  const sw = knifeSwitch(); sw.obj.position.set(-0.95, B0, 1.42);
  const rh = rheostat(1.1); rh.obj.position.set(0.15, B0, 1.12);
  const gal = galvo({ max: 5 }); gal.obj.position.set(1.3, B0, -0.75);
  later.push(c1.obj, c2.obj, cells.obj, sw.obj, rh.obj, gal.obj);
  const T = (p) => tipOf(p);
  const t1a = T(c1.a), t1b = T(c1.b), t2a = T(c2.a), t2b = T(c2.b), tCP = T(cells.plus), tCM = T(cells.minus);
  const tKA = T(sw.a), tKB = T(sw.b), tRA = T(rh.a), tRC = T(rh.c), tGM = T(gal.minus), tGP = T(gal.plus);
  later.forEach((o) => ctx.add(o));

  // lõi sắt (thanh trụ) xuyên qua hai ống, rút ra được về phía +x
  const AX = B0 + c1.H;
  const core = disc(0.14, 2.0, P.iron, { seg: 28, bevel: 0.02, y0: -1.0 }); core.rotation.z = -Math.PI / 2;
  const coreG = new THREE.Group(); coreG.add(core); coreG.position.set((X1 + X2) / 2, AX, ZA); ctx.add(coreG, { pop: false });
  const coreIn = coreG.position.x, coreOut = coreIn + 2.25;

  const up = (t, oz) => [V(t.x, Y0, t.z + oz), V(t.x, t.y + 0.012, t.z + oz * 0.3), t];
  const down = (t, oz) => up(t, oz).reverse();
  const front = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];
  const W = (pts, col, sign) => { const w = routeWire(pts, col); w.userData.sign = sign; ctx.add(w, { pop: false }); return w; };
  // mạch 1: pin(+) → K → biến trở (a … con chạy c) → cuộn 1 (b → a) → pin(−)
  const m1 = [
    W([...down(tCP, 0.17), ...up(tKA, 0.2)], P.wireRed, 1),
    W([...down(tKB, 0.2), V(tRA.x, Y0, tKB.z + 0.2), ...up(tRA, 0.12)], P.wireRed, 1),
    W([tRC, V(tRC.x + 0.1, tRC.y, tRC.z), V(tRC.x + 0.16, Y0, tRC.z), V(tRC.x + 0.16, Y0, 0.78), V(t1b.x, Y0, 0.78), ...up(t1b, 0.24).slice(1)], P.wireRed, 1),
    W([...down(t1a, 0.14), V(-2.45, Y0, t1a.z + 0.14), V(-2.45, Y0, tCM.z + 0.17), ...up(tCM, 0.17)], P.wireBlack, 1),
  ];
  // mạch 2: cuộn 2 → điện kế (b → cọc −: làn trong; a → cọc +: làn ngoài)
  const m2b = W([...down(t2b, 0.1), V(0.42, Y0, t2b.z + 0.1), V(0.42, Y0, -0.15), V(tGM.x, Y0, -0.15), ...front(tGM).reverse()], P.wireBlack, -1);
  const m2a = W([...down(t2a, 0.18), V(0.56, Y0, t2a.z + 0.18), V(0.56, Y0, -0.04), V(tGP.x, Y0, -0.04), ...front(tGP).reverse()], P.wireRed, 1);
  const dots1 = m1.map((w) => { const d = currentDots(w.userData.curve, 9, CUR); ctx.add(d.obj, { pop: false }); return d; });
  const dots2 = [m2b, m2a].map((w) => { const d = currentDots(w.userData.curve, 10, CUR); ctx.add(d.obj, { pop: false }); return d; });
  const helixDots = (c, n) => {
    const pts = c.helix.getSpacedPoints(400).map((p) => p.clone().add(c.obj.position));   // ống dây không xoay/không co → toạ độ trang
    const d = currentDots(new THREE.CatmullRomCurve3(pts), n, CUR); ctx.add(d.obj, { pop: false }); return d;
  };
  const h1 = helixDots(c1, 24), h2 = helixDots(c2, 36);

  const chart = stripChart({ w: 2.6, d: 0.85, tMax: TMAX, rows: [
    { name: 'i₁ cuộn 1', unit: 'A', yMin: 0, yMax: 1.2, color: 0xb5653a },
    { name: 'kim điện kế', unit: 'vạch', yMin: -5, yMax: 5, color: 0xc0392b },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });   // trên mặt giấy, ngoài nền xám

  /* ---------- trạng thái ---------- */
  let on = false, rhT = 0.35, coreK = 1, i1 = 0, phiPrev = 0, reading = 0, tt = 0, busy = false;
  const target = () => (on ? IMAX * (1 - 0.55 * rhT) : 0);
  rh.setT(rhT);
  let peak = 0, sounded = false;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    const tau = on ? 0.16 * (0.4 + 0.6 * coreK) : 0.06;
    i1 += (target() - i1) * (1 - Math.exp(-dt / tau));
    const phi = coreK * i1;
    const r = -KC * (phi - phiPrev) / Math.max(dt, 1e-3);
    phiPrev = phi;
    reading += (Math.max(-5.2, Math.min(5.2, r)) - reading) * Math.min(1, dt * 25);
    gal.set(reading); gal.update(dt);
    if (Math.abs(reading) < 0.08) {
      peak = 0; sounded = false;
    } else if (!sounded) {
      if (Math.abs(reading) >= Math.abs(peak)) peak = reading;
      else if (Math.abs(peak) >= 0.15 && Math.abs(reading) < 0.9 * Math.abs(peak)) {
        sfx.pitchOf(0.5 + peak / 10.4, { vol: 0.5 });
        sounded = true;
      }
    }
    const live1 = i1 > 0.01, live2 = Math.abs(reading) > 0.08;
    dots1.forEach((d) => d.set(live1)); h1.set(live1);
    dots2.forEach((d) => d.set(live2)); h2.set(live2);
    const s1 = 0.2 + i1 * 0.6;
    dots1.forEach((d, k) => d.update(dt, m1[k].userData.sign * s1)); h1.update(dt, -s1 * 2.5);
    const s2 = Math.sign(reading) * (0.2 + Math.abs(reading) * 0.2);
    dots2[0].update(dt, -s2); dots2[1].update(dt, s2); h2.update(dt, -s2 * 2.5);
    tt += dt; if (tt > TMAX) { tt = 0; chart.reset(); }
    chart.push(tt, [i1, reading]); chart.cursor(tt); chart.flush();
  });

  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const look = () => shot(ctx, V(0.2, 0.5, 0.2), { zoom: 0.62, hold: 3800 });
  async function setK(v) {
    await sw.set(v, ctx);
    if (!ctx.alive) return;
    on = v; sfx.toggle(v, { vol: 0.55 });
    bK.innerHTML = on ? ic('switchK', 'Ngắt khoá K') : ic('switchK', 'Đóng khoá K');
    chart.mark(1, Math.min(tt, TMAX - 0.3), on ? -4.6 : 4.6, on ? 'đóng' : 'ngắt');
  }
  const [bK] = ctx.controls([
    { label: ic('switchK', 'Đóng khoá K'), primary: true, onClick: () => go(async () => {
      look(); await setK(!on);
      status(on ? 'Đóng K: kim nhảy rồi về 0' : 'Ngắt K: kim nhảy về phía ngược lại',
        on ? 'i₁ tăng → từ thông qua cuộn 2 tăng → có dòng cảm ứng. Khi i₁ đã ổn định, kim về 0.' : 'i₁ giảm nhanh về 0 → từ thông qua cuộn 2 giảm → dòng cảm ứng ngược chiều lúc đóng.');
    }) },
    { label: ic('swap', 'Dịch con chạy biến trở'), onClick: () => go(async () => {
      shot(ctx, V(0.4, 0.4, 0.8), { zoom: 0.55, hold: 2800 });
      const from = rhT, to = rhT < 0.5 ? 0.85 : 0.35;
      sfx.slide({ dur: 0.75, f: 1150, vol: 0.43 });
      await ctx.tween(900, (k) => { rhT = from + (to - from) * k; rh.setT(rhT); });
      status('Dịch biến trở', on ? `Điện trở ${to > from ? 'tăng → i₁ giảm' : 'giảm → i₁ tăng'} → từ thông qua cuộn 2 đổi → kim lệch nhẹ rồi về 0.` : 'K đang mở: i₁ = 0 nên dịch biến trở không có tác dụng. Đóng K trước.');
    }) },
    { label: ic('pullOut', 'Rút lõi sắt'), onClick: (b) => go(async () => {
      shot(ctx, V(0.3, 0.45, ZA), { zoom: 0.6, hold: 3400 });
      const out = coreK > 0.5, from = coreG.position.x, to = out ? coreOut : coreIn;
      const k0 = coreK, k1 = out ? 0.18 : 1;
      sfx.slide({ dur: 0.9, f: 620, vol: 0.52 });
      await ctx.tween(1300, (k) => { coreG.position.x = from + (to - from) * k; coreK = k0 + (k1 - k0) * Math.min(1, Math.max(0, (k - 0.1) / 0.75)); });
      b.innerHTML = ic(out ? 'pushIn' : 'pullOut', out ? 'Lắp lõi sắt' : 'Rút lõi sắt');
      status(out ? 'Rút lõi sắt' : 'Lắp lõi sắt', on ? `Từ trường qua cuộn 2 ${out ? 'yếu đi' : 'mạnh lên'} → từ thông ${out ? 'giảm' : 'tăng'} → kim lệch trong lúc ${out ? 'rút' : 'lắp'} lõi.` : 'K đang mở: không có từ trường nên rút/lắp lõi không làm kim lệch.');
    }) },
  ]);
  ctx.runs.giuK = () => go(async () => {
    if (!on) { look(); await setK(true); }
    await ctx.sleep(2500);
    ctx.info('Kiểm tra', 'K đóng đã lâu: i₁ không đổi (đường i₁ nằm ngang) → từ thông qua cuộn 2 không đổi → kim điện kế chỉ <b>0</b>.');
  });
  wireShort(ctx.page);
  status('Hai ống dây trên chung lõi sắt — khoá K đang mở', 'Bấm Đóng khoá K, chờ một lúc, rồi Ngắt. Thử dịch biến trở và rút lõi sắt khi K đang đóng.');
}

export const page43 = {
  title: 'Đóng – ngắt khoá K',
  caption: ['Hình 4.3. Hai cuộn dây trên chung một lõi sắt', 'Đóng / ngắt K, dịch biến trở, rút lõi — xem lúc nào kim lệch'],
  html,
  scene,
};
