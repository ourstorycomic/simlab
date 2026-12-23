// Chương 4 — Cảm ứng điện từ · trang 4.2: hiện tượng cảm ứng điện từ (thí nghiệm Faraday với nam châm và ống dây).
// Ống dây 400 vòng (đổi được 200 vòng) nối điện kế số 0 ở giữa; nam châm thẳng gắn đầu thanh gỗ, thanh kẹp trên xe trượt chạy dọc ray
// → đẩy nam châm vào / rút ra theo trục ống dây với tốc độ nhanh hoặc chậm. Kim lệch theo e = −N·dΦ/dt (mô hình magnetEmf của vl-core).
// Chiều: dòng chạy trong ống từ cọc a sang b ↔ B cảm ứng trong lòng ống hướng +x (sang phải, về phía nam châm).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, magnetEmf } from './vl-core.js';
import { wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, barMagnet, readout, tagPill, routeWire, tipOf, galvo, coilSpool, stripChart, shot, knifeSwitch, flatText } from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441;
const XC = -1.25, ZC = 0.15, S = 1.3;        // tâm ống dây (toạ độ rig), hệ số phóng to
const ML = 0.7, ROD = 0.9;                   // nam châm dài 0,7; thanh gỗ 1,0
const XIN = XC, XOUT = 0.55;                 // tâm nam châm: trong lòng ống … ngoài xa
const LB = -0.62, LA = -0.46;                // làn dây đi về phía sau (giữa bích phải ống dây và đầu ray)
const GX = 0.55, GZ = -0.78;                  // điện kế
const SWX = -0.2, SWZ = -0.75;                // khoá K trên dây b, đặt phía sau – bên trái điện kế (xa ray nam châm)
const K = 1.35;                               // hệ số đổi suất điện động (mô hình) → vạch điện kế

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Năm 1831, Faraday nối một cuộn dây với điện kế rồi đưa nam châm lại gần: kim điện kế <b>nhảy</b>. Để yên nam châm — kim
<b>về số 0</b>. Từ trường không tự sinh ra dòng điện; chỉ khi từ trường qua cuộn dây <b>đang thay đổi</b> thì mới có.</p>

<h3>1. Hiện tượng cảm ứng điện từ</h3>
${keybox('Điều kiện có dòng điện cảm ứng', `
<p>Khi <b>từ thông qua một mạch kín biến thiên</b>, trong mạch xuất hiện <b>dòng điện cảm ứng</b>. Hiện tượng này gọi là <b>cảm ứng điện từ</b>.</p>
<ul>
  <li>Dòng điện cảm ứng chỉ tồn tại <b>trong thời gian từ thông biến thiên</b>.</li>
  <li>Từ thông lớn nhưng <b>không đổi</b> (nam châm nằm yên trong ống) → <b>không</b> có dòng cảm ứng.</li>
  <li>Mạch <b>hở</b>: không có dòng điện, nhưng vẫn có <b>suất điện động cảm ứng</b> giữa hai đầu mạch.</li>
</ul>`)}

<h3>2. Đọc thí nghiệm trên mô hình</h3>
<ul>
  <li><b>Đưa nam châm vào</b>: từ thông qua ống tăng → kim lệch về một phía.</li>
  <li><b>Rút nam châm ra</b>: từ thông giảm → kim lệch về <b>phía ngược lại</b>.</li>
  <li><b>Nhanh hơn</b> → kim lệch <b>nhiều hơn</b> (từ thông biến thiên nhanh hơn). <b>Nhiều vòng hơn</b> → kim lệch nhiều hơn.</li>
  <li><b>Đảo cực</b> nam châm → mọi chiều lệch đều đảo lại.</li>
</ul>
<p>Năng lượng điện ở đâu ra? Từ <b>công của tay đẩy nam châm</b>: cuộn dây có dòng cảm ứng trở thành một nam châm điện luôn
<b>cản</b> chuyển động đó (trang 4.4).</p>

<h3>3. Ví dụ (Dạng 1)</h3>
<p><i>Đúng hay sai: "Một khung dây kín đứng yên trong từ trường đều rất mạnh thì trong khung có dòng điện cảm ứng lớn."</i></p>
<p><b>Sai.</b> B, S, α không đổi → từ thông không đổi → không có dòng điện cảm ứng, dù từ trường mạnh đến đâu.</p>

${predict({
  q: 'Đẩy nam châm vào hẳn trong lòng ống dây rồi GIỮ YÊN ở đó. Trong lúc giữ yên, kim điện kế',
  options: ['chỉ số 0', 'lệch nhiều nhất vì từ thông lớn nhất', 'lệch ngược lại', 'dao động qua lại'],
  answer: 'a', run: 'giuyen',
  explain: 'Nam châm đứng yên → từ thông qua ống tuy lớn nhưng không đổi → không có dòng điện cảm ứng → kim về 0. Kim chỉ lệch trong lúc nam châm đang chuyển động.',
})}

${tf({
  stem: 'Nối ống dây với điện kế thành mạch kín, rồi làm các thao tác với một nam châm thẳng.',
  items: [
    { s: 'Đưa cực Bắc lại gần ống dây thì kim điện kế lệch.', a: true, why: 'Từ thông qua ống tăng → có dòng điện cảm ứng.' },
    { s: 'Đưa nam châm vào rồi rút ra cùng tốc độ thì kim lệch cùng một phía.', a: false, why: 'Đưa vào: từ thông tăng; rút ra: từ thông giảm → dòng cảm ứng đổi chiều → kim lệch về hai phía ngược nhau.' },
    { s: 'Rút nam châm ra càng nhanh thì kim lệch càng nhiều.', a: true, why: 'Từ thông biến thiên càng nhanh → suất điện động cảm ứng càng lớn.' },
    { s: 'Mở khoá K (mạch hở) thì trong ống dây không còn suất điện động cảm ứng.', a: false, why: 'Mạch hở thì không có dòng điện, nhưng suất điện động cảm ứng vẫn xuất hiện khi từ thông biến thiên.' },
  ],
})}

${teacher(`<p>Kim điện kế trên mô hình lệch theo e = −N·dΦ/dt với Φ(x) của nam châm trên trục ống dây (mô hình định tính, số vạch không phải số đo thật).
Hai điều cần học sinh tự thấy: (1) kim chỉ lệch khi nam châm chuyển động; (2) chiều lệch phụ thuộc vào "tăng hay giảm" và "cực nào".</p>
<p>Nút "Mở khoá K": điện kế chỉ 0 nhưng nhãn e vẫn hiện — tách hai khái niệm dòng điện cảm ứng và suất điện động cảm ứng.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  // cả bộ thí nghiệm dựng trong rig (toạ độ cục bộ) rồi phóng to S lần cho dễ nhìn
  const rig = new THREE.Group();
  const RW = (x, y, z) => V(x * S, B0 * (1 - S) + y * S, 0.12 + z * S);   // toạ độ rig → toạ độ trang
  const T = (p) => { rig.updateWorldMatrix(true, true); return rig.worldToLocal(tipOf(p)); };

  // ray nhôm + hai chặn đầu
  const rail = rbox(2.16, 0.05, 0.12, 0.02, P.alu); rail.position.set(0.9, B0, ZC); rig.add(rail);
  [-0.17, 1.97].forEach((x) => { const s = rbox(0.06, 0.09, 0.16, 0.02, P.bakelite); s.position.set(x, B0, ZC); rig.add(s); });

  // ống dây (dựng lại khi đổi số vòng)
  let coil = null, coilDots = null, wires = [], wireDots = [], N = 400;
  const gal = galvo({ max: 5 });
  gal.obj.position.set(GX, B0, GZ); rig.add(gal.obj);
  const rE = readout('e ≠ 0, i = 0', V(XC + 0.2, 1.05, -0.45), V(XC, 0.5, ZC), { color: '#7a5a1a', mono: false, minChars: 0, h: 0.1 }); rE.obj.visible = false; rig.add(rE.obj);
  const poleTag = tagPill('mặt ống: N', V(XC + 0.95, 0.95, 0.75), V(XC + 0.45, 0.42, ZC + 0.1), { h: 0.1 }); poleTag.obj.visible = false; rig.add(poleTag.obj);
  let open = false;
  // khoá K mắc nối tiếp trên dây a → điện kế (+)
  const sw = knifeSwitch(); sw.obj.scale.setScalar(1.3); sw.obj.position.set(SWX, B0, SWZ); rig.add(sw.obj); sw.set(true);
  const kT = flatText('K', { h: 0.075, color: '#e8e2d2' }); kT.position.set(0.01, 0.053, -0.075); sw.obj.add(kT);

  function buildCoil() {
    if (coil) { rig.remove(coil.obj); rig.remove(coilDots.obj); }
    wires.forEach((w) => rig.remove(w)); wireDots.forEach((d) => rig.remove(d.obj));
    coil = coilSpool({ R: 0.2, L: 0.8, turns: N === 400 ? 22 : 11, label: `ỐNG DÂY · ${N} vòng` });
    coil.obj.position.set(XC, B0, ZC);
    rig.add(coil.obj);
    const ta = T(coil.a), tb = T(coil.b), tM = T(gal.minus), tP = T(gal.plus);
    const front = (t) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + 0.2)];
    const up = (t, oz) => [V(t.x, Y0, t.z + oz), V(t.x, t.y + 0.012, t.z + oz * 0.3), t];
    // b (gần) → cọc (−) điện kế: làn trong; a (xa) → cọc (+): làn ngoài; cả hai lách vào giữa bích phải và đầu ray, không bắt chéo
    const tS1 = T(sw.a), tS2 = T(sw.b), zb2 = tM.z + 0.2;
    // b → khoá K (cọc trái) ; khoá K (cọc phải) → men bên trái điện kế → cọc (−)
    const wB = routeWire([...up(tb, 0.16).reverse(), V(LB, Y0, tb.z + 0.16), V(LB, Y0, tS1.z), V(tS1.x - 0.12, Y0, tS1.z), V(tS1.x, tS1.y - 0.05, tS1.z), tS1], P.wireBlack);
    const wB2 = routeWire([tS2, V(tS2.x, tS2.y - 0.05, tS2.z), V(tS2.x + 0.06, Y0, tS2.z), V(tS2.x + 0.06, Y0, zb2), V(tM.x, Y0, zb2), ...front(tM).reverse().slice(1)], P.wireBlack);
    const wA = routeWire([...up(ta, 0.28).reverse(), V(LA, Y0, ta.z + 0.28), V(LA, Y0, -0.04), V(tP.x, Y0, -0.04), ...front(tP).reverse()], P.wireRed);
    wires = [wA, wB, wB2];
    // chấm dòng điện trong ống: một đường liền a → dây quấn → b (chiều dương = a→b)
    coil.obj.updateMatrix();
    const loop = new THREE.CurvePath();
    const toRig = (c) => new THREE.CatmullRomCurve3(c.getSpacedPoints(60).map((p) => p.clone().applyMatrix4(coil.obj.matrix)));
    loop.add(toRig(new THREE.CatmullRomCurve3(coil.leadA.getSpacedPoints(30).reverse())));
    loop.add(toRig(coil.helix));
    loop.add(toRig(coil.leadB));
    coilDots = currentDots(loop, 40, CUR);
    // reading < 0 ↔ dòng a→b trong ống → ra ở b, qua điện kế (−→+), về a: dây b vẽ b→điện kế (chạy xuôi), dây a vẽ a→điện kế (chạy ngược)
    wireDots = [wB, wA, wB2].map((w, i) => { const d = currentDots(w.userData.curve, i === 2 ? 6 : 10, CUR); d.sign = i === 1 ? 1 : -1; return d; });
    wires.forEach((w) => rig.add(w));
    rig.add(coilDots.obj); wireDots.forEach((d) => rig.add(d.obj));
  }
  buildCoil();

  // nam châm + thanh gỗ + xe trượt (một nhóm, dời theo x)
  const mover = new THREE.Group(); rig.add(mover);
  const AX = B0 + coil.H;                          // độ cao trục ống
  const magHold = new THREE.Group(); magHold.position.set(0, AX, ZC); mover.add(magHold);
  const mag = barMagnet(ML, 0.2, 0.14); mag.position.y = -0.07; mag.rotation.y = Math.PI;   // cực N quay về phía ống (−x)
  const flip = new THREE.Group(); flip.add(mag); magHold.add(flip);
  const rod = disc(0.022, ROD, P.wood, { seg: 14, crease: 0, y0: 0 }); rod.rotation.z = -Math.PI / 2; rod.position.set(ML / 2, 0, 0); magHold.add(rod);
  const XCAR = ML / 2 + ROD;
  const car = rbox(0.22, 0.1, 0.22, 0.03, P.bakelite); car.position.set(XCAR, B0 + 0.04, ZC); mover.add(car);
  const pillar = disc(0.03, AX - B0 - 0.14, P.steel, { seg: 12, crease: 0 }); pillar.position.set(XCAR, B0 + 0.14, ZC); mover.add(pillar);
  const clamp = rbox(0.1, 0.09, 0.09, 0.02, P.yoke); clamp.position.set(XCAR, AX - 0.045, ZC); mover.add(clamp);
  const knob = disc(0.035, 0.06, P.npole, { seg: 14 }); knob.rotation.x = Math.PI / 2; knob.position.set(XCAR, AX, ZC + 0.045); mover.add(knob);

  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), 0.12);
  ctx.add(rig);

  // đồ thị số vạch theo thời gian (ngoài rig, trước – phải)
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 4, rows: [{ name: 'kim điện kế', unit: 'vạch', yMin: -5, yMax: 5, color: 0xc0392b }] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });   // trên mặt giấy, ngoài nền xám

  /* ---------- trạng thái ---------- */
  let xm = XOUT, pole = 1;                           // pole = +1: cực N quay về ống; −1: cực S
  let reading = 0, emfNow = 0, tRec = 0, rec = false, busy = false;
  const place = () => { mover.position.set(xm, 0, 0); };
  place();
  function setRead(v) {
    reading = Math.max(-5.2, Math.min(5.2, v));
    gal.set(open ? 0 : reading);
    const live = !open && Math.abs(reading) > 0.05;
    coilDots.set(live); wireDots.forEach((d) => d.set(live));
    rE.obj.visible = open && Math.abs(emfNow) > 0.05;
    // cực từ cảm ứng ở mặt ống phía nam châm: dòng a→b (emf > 0) → B cảm ứng +x → mặt phải là N
    const show = !open && Math.abs(reading) > 0.25;
    poleTag.obj.visible = show;
    if (show) poleTag.set(`mặt ống phía nam châm: ${emfNow > 0 ? 'N' : 'S'}`);
  }
  setRead(0);
  // chuyển động có gia tốc mềm; tính v = dx/dt mỗi khung hình
  async function moveTo(x1, ms, tag) {
    const x0 = xm; let last = performance.now(), lastX = xm;
    let peak = 0;
    if (ctx.alive && x0 !== x1) sfx.roll({ dur: Math.min(0.75, ms / 1000), vol: 0.42 });
    await ctx.tween(ms, (k) => {
      xm = x0 + (x1 - x0) * k; place();
      const now = performance.now(), dt = Math.max(1e-3, (now - last) / 1000);
      const v = (xm - lastX) / dt; last = now; lastX = xm;
      const e = -pole * magnetEmf(xm - XC, v, { N: N / 400 });   // cực N quay về ống: B ngoài tại ống hướng −x → Φx = −Φ1
      emfNow = e; setRead(-K * e);
      if (Math.abs(reading) > Math.abs(peak)) peak = reading;
    }, (k) => (1 - Math.cos(Math.PI * k)) / 2);
    if (!ctx.alive) return;
    xm = x1; place(); emfNow = 0; setRead(0);
    if (tag && !open && Math.abs(peak) > 0.05) sfx.pitchOf(0.5 + peak / 10.4, { vol: 0.52 });
    if (tag) chart.mark(0, Math.min(tRec, 3.9), 0, tag);
  }
  ctx.onFrame((dt) => {
    gal.update(dt);
    const sp = Math.sign(reading) * (0.25 + Math.abs(reading) * 0.25);
    coilDots.update(dt, -sp * 2.5); wireDots.forEach((d) => d.update(dt, sp * d.sign));
    if (rec) { tRec += Math.min(dt, 0.05); if (tRec <= 4) { chart.push(tRec, [open ? 0 : reading]); chart.cursor(tRec); } else rec = false; }
    chart.flush();
  });
  function startRec() { chart.reset(); tRec = 0; rec = true; }
  const zoomCoil = () => shot(ctx, RW(XC + 0.6, 0.45, ZC), { zoom: 0.5, hold: 4200 });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);

  const push = (ms, name) => go(async () => {
    if (xm < XOUT - 0.05) await moveTo(XOUT, 900);
    startRec(); zoomCoil();
    await moveTo(XIN, ms, name);
    status(`Đẩy ${name}: kim lệch ${reading === 0 ? 'rồi về 0' : ''}`, `Trong lúc nam châm đi vào, từ thông qua ống <b>tăng</b> → có dòng điện cảm ứng; ${name === 'nhanh' ? 'đẩy nhanh → từ thông tăng nhanh → kim lệch nhiều' : 'đẩy chậm → kim lệch ít nhưng lâu hơn'}. Nam châm dừng → kim về 0.`);
  });
  const pull = (ms, name) => go(async () => {
    if (xm > XIN + 0.05) await moveTo(XIN, 900);
    startRec(); zoomCoil();
    await moveTo(XOUT, ms, name);
    status('Rút ra: kim lệch về phía ngược lại', 'Rút nam châm ra, từ thông qua ống <b>giảm</b> → dòng điện cảm ứng <b>đổi chiều</b> so với lúc đưa vào.');
  });
  async function hold() {
    if (xm > XIN + 0.05) await moveTo(XIN, 1200, 'vào');
    tRec = Math.max(tRec, 1.4);
    await ctx.sleep(1800);
    chart.mark(0, Math.min(tRec, 3.8), 0, 'đứng yên');
  }
  ctx.runs.giuyen = () => go(async () => {
    startRec(); zoomCoil(); await hold();
    ctx.info('Kiểm tra', 'Nam châm nằm yên trong lòng ống: từ thông lớn nhưng <b>không đổi</b> → kim điện kế chỉ <b>0</b>. Đoạn nằm ngang trên đồ thị là lúc giữ yên.');
  });

  const sN = { label: ic('table', 'Ống 200 vòng'), onClick: (b) => go(async () => {
    if (xm < XOUT - 0.05) await moveTo(XOUT, 900);
    if (!ctx.alive) return;
    N = N === 400 ? 200 : 400; buildCoil(); setRead(0);
    sfx.appear({ vol: 0.45 });
    b.innerHTML = ic('table', N === 400 ? 'Ống 200 vòng' : 'Ống 400 vòng');
    status(`Ống dây ${N} vòng`, `Đẩy cùng tốc độ để so sánh: số vòng ${N === 200 ? 'giảm một nửa → kim lệch chỉ bằng một nửa' : 'gấp đôi → kim lệch gấp đôi'} (e tỉ lệ với N).`);
  }) };
  ctx.controls([
    { label: ic('pushIn', 'Đẩy vào nhanh'), primary: true, onClick: () => push(1000, 'nhanh') },
    { label: ic('pushIn', 'Đẩy vào chậm'), onClick: () => push(3200, 'chậm') },
    { label: ic('pullOut', 'Rút ra nhanh'), onClick: () => pull(1000, 'rút ra') },
    { label: ic('stop', 'Giữ yên trong ống'), onClick: () => go(async () => { startRec(); zoomCoil(); await hold(); status('Giữ yên: kim chỉ 0', 'Từ thông qua ống lớn nhưng không đổi → không có dòng điện cảm ứng.'); }) },
    { label: ic('swap', 'Đảo cực nam châm'), onClick: () => go(async () => {
      if (xm < XOUT - 0.05) await moveTo(XOUT, 900);
      shot(ctx, RW(XOUT, 0.5, ZC), { zoom: 0.5, hold: 2200 });
      const r0 = flip.rotation.y; await ctx.tween(900, (k) => { flip.rotation.y = r0 + Math.PI * k; });
      if (!ctx.alive) return;
      pole = -pole;
      sfx.swap({ vol: 0.4 });
      status(`Cực ${pole > 0 ? 'Bắc (N)' : 'Nam (S)'} quay về ống dây`, 'Đẩy vào / rút ra lại: mọi chiều lệch của kim đều đảo so với trước.');
    }) },
    sN,
    { label: ic('switchK', 'Mở khoá K'), onClick: (b) => go(async () => {
      open = !open; setRead(0);
      shot(ctx, RW(SWX, 0.2, SWZ), { zoom: 0.45, hold: 2400 });
      await sw.set(!open, ctx);
      if (!ctx.alive) return;
      sfx.toggle(!open, { vol: 0.55 });
      b.innerHTML = ic('switchK', open ? 'Đóng khoá K' : 'Mở khoá K');
      status(open ? 'Mở khoá K: mạch hở, điện kế luôn chỉ 0' : 'Đóng khoá K: mạch kín', open ? 'Đẩy nam châm thử: không có dòng điện, nhưng giữa hai đầu ống dây vẫn có <b>suất điện động cảm ứng</b> (nhãn "e ≠ 0, i = 0").' : 'Khoá K đóng: dòng điện cảm ứng lại chạy qua điện kế.');
    }) },
  ]);
  wireShort(ctx.page);
  status('Ống dây 400 vòng nối điện kế — nam châm ở ngoài', 'Bấm Đẩy vào nhanh / chậm, Rút ra, Giữ yên. Quan sát kim điện kế, chấm dòng điện và đồ thị.');
}

export const page42 = {
  title: 'Hiện tượng cảm ứng điện từ',
  caption: ['Hình 4.2. Thí nghiệm Faraday: nam châm và ống dây', 'Đẩy vào nhanh / chậm, rút ra, đảo cực, đổi số vòng'],
  html,
  scene,
};
