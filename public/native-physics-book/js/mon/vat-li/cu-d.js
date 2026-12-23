// Chương 4 — Cảm ứng điện từ · trang 4.4: định luật Lenz.
// Thí nghiệm vòng nhôm Lenz: đòn nhôm nằm ngang quay trên mũi kim, đầu phải gắn vòng nhôm KÍN, đầu trái vòng nhôm có KHE (hở).
// Trục mỗi vòng theo phương trước–sau (z). Nam châm thẳng trên xe trượt chạy dọc ray phía trước, tiến lại gần / lùi xa vòng.
// Từ thông qua vòng: Φz = −cực·Φ1(d) (cực N quay về vòng → B ngoài tại vòng hướng −z). e (quay dương quanh +z) = −dΦz/dt.
// Lực lên vòng kín kiểu "kéo theo": F = C·(dΦ1/dd)²·(v_nc − v_vòng) → lại gần thì đẩy, ra xa thì hút (vòng hở: không dòng, không lực).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { magnetFlux1 } from './vl-core.js';
import { wireShort, fig2d, arrow2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, barMagnet, arrow, decal, canvas2d, canvasTex, shot } from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441, LINE = 0x2f5a9a, BC = 0xd9822b;
const YB = 0.95, ARM = 1.05, RR = 0.27;                 // độ cao đòn, nửa đòn, bán kính vòng
const ZF = 1.12, ZN = 0.58, ML = 0.74;                    // tâm nam châm: xa … gần (vòng ở z = 0)
const A = 0.5;                                         // bề rộng hàm Φ1(d)
const dPhi1 = (d) => (-3 * d) / (A * A * (1 + (d / A) ** 2) ** 2.5);

/* ---------- Hình 2D: nhìn từ phía nam châm vào vòng ---------- */
function drawView(g, W, H, st) {
  g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2 + 6, r = H * 0.3;
  g.strokeStyle = '#8f969c'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke();
  g.fillStyle = INK2D; g.font = '700 15px "Be Vietnam Pro"'; g.textAlign = 'center';
  g.fillText('Nhìn từ phía nam châm vào vòng kín', cx, 22);
  // B ngoài: cực N quay về vòng → đường sức đi vào trong trang (⊗); cực S → đi ra (⊙)
  const into = st.pole > 0;
  const sym = (x, y, inward, col) => {
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, 9, 0, 7); g.stroke();
    if (inward) { g.beginPath(); g.moveTo(x - 6, y - 6); g.lineTo(x + 6, y + 6); g.moveTo(x + 6, y - 6); g.lineTo(x - 6, y + 6); g.stroke(); }
    else { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  };
  [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]].forEach(([a, b]) => sym(cx + a * r, cy + b * r, into, '#2f5a9a'));
  if (st.e !== 0 && st.closed) {
    // e > 0: dòng quay dương quanh +z (trục hướng về người nhìn) → ngược chiều kim đồng hồ khi nhìn từ nam châm
    const ccw = st.e > 0;
    const R2 = r + 22, a0 = -0.4, ae = ccw ? a0 - 4.4 : a0 + 4.4;
    g.strokeStyle = '#c08a1e'; g.lineWidth = 4;
    g.beginPath(); g.arc(cx, cy, R2, a0, ae, ccw); g.stroke();
    const ex = cx + R2 * Math.cos(ae), ey = cy + R2 * Math.sin(ae);
    const tx = ccw ? Math.sin(ae) : -Math.sin(ae), ty = ccw ? -Math.cos(ae) : Math.cos(ae);
    arrow2d(g, ex - tx * 14, ey - ty * 14, ex + tx * 6, ey + ty * 6, '#c08a1e', 4);
    sym(cx, cy, !(st.e > 0), '#d9822b');
    g.fillStyle = '#d9822b'; g.font = '700 15px "Be Vietnam Pro"'; g.fillText(`mặt này: cực ${st.e > 0 ? 'N' : 'S'}`, cx, H - 12);
  }
  g.fillStyle = '#2f5a9a'; g.font = '600 13px "Be Vietnam Pro"'; g.textAlign = 'left';
  g.fillText('B ngoài', 10, 44);
  if (st.e !== 0 && st.closed) { g.fillStyle = '#d9822b'; g.fillText('B cảm ứng', 10, 62); }
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Dòng điện cảm ứng chạy theo chiều nào? Lenz trả lời bằng một câu: nó luôn <b>chống lại nguyên nhân sinh ra nó</b>.
Thí nghiệm bên phải cho thấy điều đó bằng mắt: vòng nhôm tự <b>chạy trốn</b> khi nam châm lại gần.</p>

<h3>1. Định luật Lenz</h3>
${keybox('Định luật Lenz', `
<p>Dòng điện cảm ứng có chiều sao cho <b>từ trường do nó sinh ra chống lại sự biến thiên của từ thông</b> đã sinh ra nó.</p>
<ul>
  <li>Từ thông <b>tăng</b> → <b>B</b> cảm ứng <b>ngược chiều</b> B ngoài.</li>
  <li>Từ thông <b>giảm</b> → <b>B</b> cảm ứng <b>cùng chiều</b> B ngoài.</li>
</ul>
<p>Nói theo chuyển động: nam châm <b>lại gần</b> → mặt vòng dây đối diện thành cực <b>cùng tên</b> để <b>đẩy</b> ra;
nam châm <b>ra xa</b> → thành cực <b>khác tên</b> để <b>hút</b> lại.</p>`)}
<p><b>Chú ý:</b> Lenz chống lại <b>sự biến thiên</b>, không phải chống lại từ trường. Từ thông giảm thì B cảm ứng lại <b>cùng chiều</b> B ngoài.</p>

<h3>2. Bốn bước xác định chiều dòng điện cảm ứng (Dạng 3)</h3>
<ol>
  <li>Xác định chiều <b>B</b> ngoài qua vòng dây.</li>
  <li>Từ thông qua vòng <b>tăng hay giảm</b>?</li>
  <li>Suy ra chiều <b>B</b> cảm ứng (ngược nếu tăng, cùng nếu giảm).</li>
  <li><b>Nắm tay phải</b>: ngón cái theo B cảm ứng, bốn ngón khum chỉ chiều dòng điện.</li>
</ol>
<p><b>Cực từ của vòng dây:</b> nhìn vào mặt <b>Bắc</b> thấy dòng điện chạy <b>ngược</b> chiều kim đồng hồ; nhìn vào mặt <b>Nam</b> thấy <b>cùng</b> chiều kim đồng hồ.</p>
<p><b>Ví dụ.</b> Đưa cực Bắc của nam châm lại gần một vòng dây kín. Từ thông tăng → vòng tạo mặt <b>Bắc</b> hướng về nam châm (để đẩy) →
nhìn từ phía nam châm thấy dòng điện <b>ngược chiều kim đồng hồ</b>.</p>
<figure class="vl-fig">
  <canvas id="cu-d-fig" style="width:100%;aspect-ratio:420/300;display:block"></canvas>
  <figcaption><b>Hình 4.4a.</b> Nhìn từ phía nam châm vào vòng kín — vẽ lại theo đúng trạng thái của mô hình.</figcaption>
</figure>

<h3>3. Lenz và bảo toàn năng lượng</h3>
<p>Vì dòng cảm ứng luôn <b>cản</b> chuyển động, muốn có điện năng phải <b>tốn công</b> thắng lực cản đó. Nếu dòng cảm ứng lại <b>giúp</b>
nam châm chạy nhanh hơn, ta sẽ có năng lượng "tự nhiên sinh ra" — trái với định luật bảo toàn năng lượng.</p>

${predict({
  q: 'Đưa nam châm lại gần vòng nhôm có KHE hở (vòng bên trái). Vòng đó sẽ',
  options: ['đứng yên', 'bị đẩy ra xa như vòng kín', 'bị hút lại gần', 'quay tròn liên tục'],
  answer: 'a', run: 'vonghe',
  explain: 'Vòng có khe là mạch hở: có suất điện động cảm ứng nhưng không có dòng điện → không có từ trường cảm ứng → không có lực, vòng đứng yên (nhôm không bị nam châm hút).',
})}

${tf({
  stem: 'Một vòng dây dẫn kín đặt cố định, trục vòng trùng trục một nam châm thẳng.',
  items: [
    { s: 'Đưa cực Nam lại gần vòng thì mặt vòng đối diện nam châm trở thành cực Nam.', a: true, why: 'Lại gần → cực cùng tên để đẩy: mặt đối diện cực S là cực S.' },
    { s: 'Kéo cực Bắc ra xa vòng thì từ trường cảm ứng ngược chiều từ trường của nam châm.', a: false, why: 'Kéo ra xa → từ thông giảm → B cảm ứng CÙNG chiều B ngoài (để bù lại phần giảm).' },
    { s: 'Đưa cực Bắc lại gần, nhìn từ phía nam châm thấy dòng cảm ứng ngược chiều kim đồng hồ.', a: true, why: 'Mặt đối diện thành cực Bắc → nhìn vào mặt Bắc thấy dòng ngược chiều kim đồng hồ.' },
    { s: 'Dòng điện cảm ứng luôn sinh ra từ trường ngược chiều với từ trường ngoài.', a: false, why: 'Chỉ ngược chiều khi từ thông tăng; khi từ thông giảm thì cùng chiều. Lenz chống lại SỰ BIẾN THIÊN.' },
  ],
})}

${teacher(`<p>Lực lên vòng kín trên mô hình là lực "kéo theo" ∝ (vận tốc nam châm − vận tốc vòng): lại gần thì vòng lùi ra, nam châm dừng thì vòng dừng
(cản ma sát), kéo nam châm ra thì vòng đi theo. Mũi tên xanh = B ngoài qua vòng, mũi tên cam = B cảm ứng; dấu chấm vàng = chiều dòng điện; mặt vòng tô đỏ/xanh = cực N/S mà vòng trở thành; mũi tên lục = lực đẩy/hút.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // ===== giá Lenz: đế gang tròn trên 3 chân vít chỉnh, trụ đồng thau, mũi kim; đòn nhôm quay quanh trục đứng =====
  const base = disc(0.36, 0.06, 0x2f3236, { seg: 48 }); base.position.set(0, B0 + 0.03, 0); ctx.add(base);
  [0, 1, 2].forEach((i) => {
    const a = (i * Math.PI * 2) / 3 + Math.PI / 2;
    const foot = disc(0.05, 0.03, 0x1f2124, { seg: 16 }); foot.position.set(0.28 * Math.cos(a), B0, 0.28 * Math.sin(a)); ctx.add(foot);
    const knobF = disc(0.035, 0.03, P.brass, { seg: 16 }); knobF.position.set(0.28 * Math.cos(a), B0 + 0.09, 0.28 * Math.sin(a)); ctx.add(knobF);
  });
  const col = disc(0.03, YB - B0 - 0.2, P.brass, { seg: 18, crease: 0 }); col.position.set(0, B0 + 0.09, 0); ctx.add(col);
  [0.2, YB - B0 - 0.2].forEach((h) => { const c = disc(0.045, 0.03, P.steel, { seg: 18 }); c.position.set(0, B0 + 0.09 + h - 0.015, 0); ctx.add(c); });
  const tip = disc(0.03, 0.08, P.steel, { seg: 16, rTop: 0.003, crease: 0 }); tip.position.set(0, YB - 0.11, 0); ctx.add(tip);
  // đòn: thanh nhôm, mũ đồng thau có cốc đá úp lên mũi kim; mỗi đầu kẹp một vòng nhôm dẹt (vòng nằm ngoài đầu đòn)
  const beam = new THREE.Group(); beam.position.set(0, YB, 0); ctx.add(beam, { pop: false });
  const cap = solid(new THREE.SphereGeometry(0.06, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), P.brass, { crease: 0 }); cap.position.y = -0.03; beam.add(cap);
  const jewel = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), new THREE.MeshStandardMaterial({ color: 0xb2262c, roughness: 0.2 })); jewel.position.y = 0.035; beam.add(jewel);
  const BL = ARM - RR - 0.03;                                     // nửa chiều dài thanh (tới mép trong vòng)
  const bar = rbox(2 * BL, 0.03, 0.05, 0.012, P.alu, { crease: 0 }); bar.position.y = -0.015; beam.add(bar);
  // vòng nhôm dẹt: bản rộng 0,07 theo trục z, dày 0,03; vòng hở có khe 0,3 rad ở phía NGOÀI (nhìn rõ hai mép cắt)
  const band = (gap) => {
    const prof = [[RR - 0.018, -0.035], [RR + 0.018, -0.035], [RR + 0.018, 0.035], [RR - 0.018, 0.035], [RR - 0.018, -0.035]].map(([x, y]) => new THREE.Vector2(x, y));
    const geo = new THREE.LatheGeometry(prof, 64, gap / 2, Math.PI * 2 - gap); geo.rotateX(Math.PI / 2);   // trục lathe y → z
    const g = new THREE.Group(); g.add(solid(geo, P.alu, { crease: 50 }));
    if (gap > 0) [gap / 2, -gap / 2].forEach((a) => {
      const e = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.07).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x8d939a, roughness: 0.5, side: THREE.DoubleSide }));
      e.rotation.z = a - Math.PI / 2; e.position.set(RR * Math.sin(a), -RR * Math.cos(a), 0); g.add(e);
    });
    return g;
  };
  const ringC = band(0); ringC.position.set(ARM, 0, 0); beam.add(ringC);
  const ringO = band(0.32); ringO.position.set(-ARM, 0, 0); ringO.rotation.z = -Math.PI / 2; beam.add(ringO);   // khe quay ra phía ngoài (−x)
  // kẹp vòng vào đầu đòn
  [ARM, -ARM].forEach((x) => { const s = Math.sign(x); const m = rbox(0.08, 0.06, 0.08, 0.015, P.steel, { crease: 0 }); m.position.set(x - s * (RR + 0.02), -0.03, 0); beam.add(m); const sc = disc(0.012, 0.03, P.brass, { seg: 10 }); sc.position.set(x - s * (RR + 0.02), 0.03, 0); beam.add(sc); });
  // "mặt từ" của vòng kín: đĩa trong mờ đỏ (N) / xanh (S) ở hai mặt vòng + chữ N/S, chỉ hiện khi có dòng cảm ứng
  const faceMat = () => new THREE.MeshBasicMaterial({ color: P.npole, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const faceF = new THREE.Mesh(new THREE.CircleGeometry(RR - 0.02, 40), faceMat()); faceF.position.set(ARM, 0, 0.04); faceF.raycast = () => {}; faceF.renderOrder = 6; beam.add(faceF);
  const faceB = new THREE.Mesh(new THREE.CircleGeometry(RR - 0.02, 40), faceMat()); faceB.position.set(ARM, 0, -0.04); faceB.raycast = () => {}; faceB.renderOrder = 6; beam.add(faceB);
  const letN = decal('N', { h: 0.16 }), letS = decal('S', { h: 0.16 });
  [letN, letS].forEach((t) => { t.position.set(ARM, 0.13, 0.045); t.visible = false; t.renderOrder = 7; beam.add(t); });
  // dòng điện cảm ứng trên vòng kín: đường tròn (toạ độ đòn), chiều vẽ = quay dương quanh +z
  const ringPath = new THREE.CatmullRomCurve3(Array.from({ length: 49 }, (_, i) => { const a = (i / 48) * Math.PI * 2; return V(ARM + (RR + 0.03) * Math.cos(a), (RR + 0.03) * Math.sin(a), 0.045); }), true);
  const rDots = currentDots(ringPath, 14, CUR); beam.add(rDots.obj);
  const bOut = arrow(LINE, { r: 0.018, head: 0.09 }); beam.add(bOut);
  const bInd = arrow(BC, { r: 0.018, head: 0.09 }); beam.add(bInd);
  const fArr = arrow(0x3f8f4f, { r: 0.022, head: 0.1 }); beam.add(fArr);      // lực từ lên vòng (đẩy / hút)

  // ===== ray có thước chia cm + xe trượt bánh xe mang nam châm =====
  const [rc, rg] = canvas2d(128, 1024);
  rg.fillStyle = '#e9e4d6'; rg.fillRect(0, 0, 128, 1024); rg.strokeStyle = '#3a3a3a'; rg.fillStyle = '#3a3a3a'; rg.font = '700 30px "Be Vietnam Pro"'; rg.textAlign = 'right';
  for (let i = 0; i <= 50; i++) { const y = 12 + i * 20; rg.lineWidth = i % 5 ? 2 : 4; rg.beginPath(); rg.moveTo(0, y); rg.lineTo(i % 10 === 0 ? 70 : i % 5 === 0 ? 50 : 32, y); rg.stroke(); if (i % 10 === 0) rg.fillText(String(i / 10 * 5), 124, y + 10); }
  [ARM, -ARM].forEach((x) => {
    const r = rbox(0.16, 0.05, 1.4, 0.02, P.alu); r.position.set(x, B0, 1.15); ctx.add(r);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 1.34), new THREE.MeshBasicMaterial({ map: canvasTex(rc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sc.rotation.x = -Math.PI / 2; sc.position.set(x + 0.02, B0 + 0.051, 1.15); sc.raycast = () => {}; ctx.add(sc, { pop: false });
    const s = rbox(0.2, 0.1, 0.06, 0.02, P.bakelite); s.position.set(x, B0, 0.44); ctx.add(s);
    const e = rbox(0.2, 0.1, 0.06, 0.02, P.bakelite); e.position.set(x, B0, 1.86); ctx.add(e);
  });
  const mover = new THREE.Group(); ctx.add(mover, { pop: false });
  const magHold = new THREE.Group(); magHold.position.y = YB; mover.add(magHold);
  const flip = new THREE.Group(); magHold.add(flip);
  const mag = barMagnet(ML, 0.2, 0.15); mag.position.y = -0.075; mag.rotation.y = Math.PI / 2; flip.add(mag);   // cực N (+x của nam châm) quay về −z (về vòng)
  // đường sức của nam châm (mặt cắt qua trục): r = R0·sin²θ, đi ra từ cực hướng về vòng, vòng lại cực kia; đi theo nam châm
  [0.42, 0.66].forEach((R0) => [0, Math.PI / 2, Math.PI, Math.PI * 1.5].forEach((ph) => {
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const th = 0.32 + ((Math.PI - 0.64) * i) / 40, r = R0 * Math.sin(th) ** 2;
      const ax = r * Math.cos(th), rho = r * Math.sin(th);
      pts.push(V(rho * Math.cos(ph), rho * Math.sin(ph), -ax));     // +ax = về phía cực N (−z)
    }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 50, 0.006, 5), new THREE.MeshBasicMaterial({ color: LINE, transparent: true, opacity: 0.35, depthWrite: false }));
    m.raycast = () => {}; flip.add(m);
  }));
  const rod = disc(0.02, 0.18, P.wood, { seg: 12, crease: 0 }); rod.rotation.x = Math.PI / 2; rod.position.z = ML / 2; magHold.add(rod);
  const ZP = ML / 2 + 0.16;
  const car = rbox(0.24, 0.08, 0.26, 0.03, P.bakelite); car.position.set(0, B0 + 0.07, ZP); mover.add(car);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const w = disc(0.035, 0.03, 0x1f2124, { seg: 16 }); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.135, B0 + 0.085, ZP + sz * 0.08); mover.add(w); });
  const pil = disc(0.028, YB - B0 - 0.21, P.steel, { seg: 12, crease: 0 }); pil.position.set(0, B0 + 0.15, ZP); mover.add(pil);
  const clamp = rbox(0.09, 0.09, 0.09, 0.02, P.yoke); clamp.position.set(0, YB - 0.05, ZP); mover.add(clamp);
  const handle = disc(0.03, 0.12, P.wood, { seg: 12 }); handle.rotation.x = Math.PI / 2; handle.position.set(0, B0 + 0.11, ZP + 0.13); mover.add(handle);
  const knobH = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshStandardMaterial({ color: P.npole, roughness: 0.5 })); knobH.position.set(0, B0 + 0.11, ZP + 0.27); mover.add(knobH);

  // hình phóng to "nhìn từ phía nam châm" (sprite) + hình ở trang trái
  const [ic2, ig] = canvas2d(420, 300);
  const inset = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(ic2), depthTest: false, depthWrite: false }));
  inset.renderOrder = 21; inset.scale.set(0.98, 0.7, 1); inset.position.set(-1.6, 1.35, -0.6); inset.visible = false; ctx.add(inset, { pop: false });
  const fig = ctx.page.querySelector('#cu-d-fig');

  /* ---------- trạng thái ---------- */
  let zm = ZF, xm = ARM, pole = 1, th = 0, om = 0, e = 0, eShow = 0, busy = false, lastKey = '';
  // quiet: dời nam châm "chuẩn bị" (không tính cảm ứng, không vẽ mũi tên); settling: đòn đang được đưa về giữa (tắt vật lí)
  let quiet = false, settling = false;
  const closed = () => xm > 0;
  const place = () => { mover.position.set(xm, 0, zm); };
  place();
  let vMag = 0;
  function physics(dt) {
    // khoảng cách tâm nam châm – tâm vòng (vòng kín ở (ARM cosθ, ·, −ARM sinθ))
    if (settling) { e = eShow = 0; return; }
    const zr = -ARM * Math.sin(th), d = Math.max(0.02, zm - zr);
    const uR = -ARM * Math.cos(th) * om;                      // vận tốc vòng theo z
    const g1 = dPhi1(d);
    // e quanh +z = −dΦz/dt = cực·dΦ1/dt = cực·Φ1'(d)·(vMag − uR)
    e = closed() && !quiet ? pole * g1 * (vMag - uR) : 0;
    // chỉ HIỆN dòng/B cảm ứng khi nam châm đang chuyển động và chiều do nam châm quyết định
    // (dao động dư của đòn sau khi nam châm dừng sinh dòng ngược rất nhỏ → không vẽ, tránh mũi tên cam đảo chiều gây khó hiểu)
    eShow = closed() && !quiet && Math.abs(vMag) > 0.05 ? pole * g1 * vMag : 0;
    const F = closed() && !quiet ? 24 * g1 * g1 * (vMag - uR) : 0;    // lực lên vòng theo z
    const tq = -F * ARM * Math.cos(th);                        // mômen quanh y (u = −ARM cosθ·ω)
    om += (tq / 0.9 - 1.8 * om) * dt; th += om * dt;
    th = Math.max(-0.9, Math.min(0.9, th));
    beam.rotation.y = th;
  }
  function draw() {
    const live = closed() && Math.abs(eShow) > 0.06;
    rDots.set(live);
    // B ngoài tại vòng kín: −z nếu cực N quay về vòng
    const bl = closed() ? 0.2 + 0.5 * magnetFlux1(Math.max(0.02, zm + ARM * Math.sin(th)), { a: A }) : 0;
    bOut.aim(V(ARM, 0.07, pole > 0 ? 0.28 : -0.28), V(0, 0, pole > 0 ? -1 : 1), bl);
    bInd.aim(V(ARM, -0.07, eShow > 0 ? -0.28 : 0.28), V(0, 0, eShow > 0 ? 1 : -1), live ? 0.2 + Math.min(0.4, Math.abs(eShow) * 0.25) : 0);
    // mặt vòng phía nam châm thành cực N (eShow > 0) hay S; mặt kia ngược lại; lực: cùng tên với cực nam châm → đẩy (−z), khác tên → hút (+z)
    const fN = eShow > 0;
    faceF.material.color.setHex(fN ? P.npole : P.spole); faceB.material.color.setHex(fN ? P.spole : P.npole);
    faceF.material.opacity = live ? 0.42 : 0; faceB.material.opacity = live ? 0.25 : 0;
    letN.visible = live && fN; letS.visible = live && !fN;
    const repel = fN === (pole > 0);
    fArr.aim(V(ARM, RR + 0.08, repel ? -0.05 : 0.05), V(0, 0, repel ? -1 : 1), live ? 0.3 + Math.min(0.25, Math.abs(eShow) * 0.15) : 0);
    const key = `${live ? Math.sign(eShow) : 0}|${pole}|${closed()}`;
    if (key !== lastKey) {
      lastKey = key;
      const st = { pole, e: live ? eShow : 0, closed: closed() };
      drawView(ig, 420, 300, st); inset.material.map.needsUpdate = true;
      if (fig) drawView(fig2d(fig, 420, 300), 420, 300, st);
    }
  }
  let heardInduction = false;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    physics(dt); draw();
    if (!heardInduction && Math.abs(eShow) > 0.06) {
      sfx.beep({ f: vMag < 0 ? 520 : 780, vol: 0.42 });
      heardInduction = true;
    }
    rDots.update(dt, Math.sign(eShow) * (0.25 + Math.min(1, Math.abs(eShow)) * 0.5));
  });
  async function moveTo(z1, ms) {
    const z0 = zm; let last = performance.now(), lz = zm;
    if (!ctx.alive) return;
    heardInduction = false;
    if (z0 !== z1) sfx.roll({ dur: Math.min(0.7, ms / 1000), vol: 0.38 });
    await ctx.tween(ms, (k) => {
      zm = z0 + (z1 - z0) * k; place();
      const now = performance.now(), dt = Math.max(1e-3, (now - last) / 1000); vMag = (zm - lz) / dt; last = now; lz = zm;
    }, (k) => (1 - Math.cos(Math.PI * k)) / 2);
    zm = z1; vMag = 0; place();
  }
  async function settle() {
    if (Math.abs(th) < 1e-3 && Math.abs(om) < 1e-3) return;
    settling = true; const t0 = th; om = 0;
    try { await ctx.tween(700, (k) => { th = t0 * (1 - k); beam.rotation.y = th; }); } finally { th = 0; om = 0; beam.rotation.y = 0; settling = false; }
  }
  // dời nam châm để chuẩn bị (không gây cảm ứng): dùng trước mỗi thí nghiệm
  async function prep(z1, ms = 800) { quiet = true; try { await moveTo(z1, ms); } finally { quiet = false; } await settle(); }
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  const look = () => shot(ctx, V(xm * 0.9, YB, 0.45), { zoom: 0.5, hold: 4200 });
  const showInset = (v) => { inset.visible = v; inset.position.x = xm > 0 ? -1.6 : 1.6; };

  async function approach(ms = 2000) {
    if (zm < ZF - 0.05) await prep(ZF); else await settle();
    look();
    await moveTo(ZN, ms);
  }
  async function retreat(ms = 2000) { look(); await moveTo(ZF, ms); }
  ctx.controls([
    { label: ic('target', 'Như đề: cực N lại gần'), primary: true, onClick: () => go(async () => {
      if (pole < 0) await doFlip(); if (xm < 0) await switchRing();
      showInset(true); await approach();
      status('Cực N lại gần → vòng kín bị đẩy ra', 'Từ thông qua vòng tăng → B cảm ứng (cam) ngược B ngoài (xanh) → mặt vòng phía nam châm là cực N → đẩy. Nhìn từ phía nam châm: dòng điện ngược chiều kim đồng hồ.');
    }) },
    { label: ic('pushIn', 'Đưa lại gần'), onClick: () => go(async () => { await approach(); status(closed() ? 'Lại gần: vòng kín lùi ra xa' : 'Lại gần: vòng hở đứng yên', closed() ? 'Từ thông tăng → cực cùng tên → đẩy.' : 'Mạch hở → không có dòng cảm ứng → không có lực.'); }) },
    { label: ic('pullOut', 'Kéo ra xa'), onClick: () => go(async () => { if (zm > ZF - 0.05) { await prep(ZN, 900); await ctx.sleep(300); } else await settle(); await retreat(); status(closed() ? 'Ra xa: vòng kín bị hút theo' : 'Ra xa: vòng hở đứng yên', closed() ? 'Từ thông giảm → B cảm ứng CÙNG chiều B ngoài → mặt vòng phía nam châm là cực khác tên → hút.' : 'Không có dòng cảm ứng.'); }) },
    { label: ic('swap', 'Đảo cực nam châm'), onClick: () => go(doFlip) },
    { label: ic('swap', 'Sang vòng có khe'), onClick: (b) => go(async () => { await switchRing(); b.innerHTML = ic('swap', xm > 0 ? 'Sang vòng có khe' : 'Sang vòng kín'); }) },
    { label: ic('zoom', 'Nhìn từ phía nam châm'), onClick: () => showInset(!inset.visible) },
  ]);
  async function doFlip() {
    if (zm < ZF - 0.05) await prep(ZF);
    shot(ctx, V(xm, YB, ZF), { zoom: 0.5, hold: 2200 });
    const r0 = flip.rotation.y; await ctx.tween(900, (k) => { flip.rotation.y = r0 + Math.PI * k; });
    if (!ctx.alive) return;
    sfx.swap({ vol: 0.4 });
    pole = -pole;
    status(`Cực ${pole > 0 ? 'Bắc (N)' : 'Nam (S)'} quay về vòng`, 'Đảo cực thì B ngoài đổi chiều → dòng cảm ứng đổi chiều, nhưng vòng kín VẪN bị đẩy khi lại gần, bị hút khi ra xa.');
  }
  async function switchRing() {
    if (zm < ZF - 0.05) await prep(ZF); else await settle();
    const x0 = xm, x1 = -xm;
    if (!ctx.alive) return;
    sfx.slide({ dur: 0.7, f: 700, vol: 0.45 });
    await ctx.tween(1100, (k) => { xm = x0 + (x1 - x0) * k; place(); }, (k) => k * k * (3 - 2 * k));
    xm = x1; place(); if (inset.visible) showInset(true);
    status(xm > 0 ? 'Nam châm trước vòng kín' : 'Nam châm trước vòng có khe (mạch hở)', xm > 0 ? 'Thử lại Đưa lại gần / Kéo ra xa.' : 'Đưa lại gần thử: vòng có khe đứng yên.');
  }
  ctx.runs.vonghe = () => go(async () => {
    if (xm > 0) await switchRing();
    await approach();
    ctx.info('Kiểm tra', 'Vòng có khe là <b>mạch hở</b>: không có dòng cảm ứng nên không có từ trường cảm ứng, không có lực → vòng <b>đứng yên</b>. Nhôm cũng không bị nam châm hút.');
  });
  wireShort(ctx.page);
  draw();
  status('Thí nghiệm vòng nhôm Lenz', 'Bấm "Như đề: cực N lại gần". Mũi tên xanh = B ngoài qua vòng, cam = B cảm ứng, chấm vàng = dòng điện cảm ứng; mặt vòng tô đỏ = cực N, xanh = cực S; mũi tên lục = lực từ lên vòng.');
}

export const page44 = {
  title: 'Định luật Lenz',
  caption: ['Hình 4.4. Định luật Lenz: vòng nhôm kín và vòng có khe', 'Đưa nam châm lại gần / ra xa, đảo cực, thử vòng có khe'],
  html,
  scene,
};
