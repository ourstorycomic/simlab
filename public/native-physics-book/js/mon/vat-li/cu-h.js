// Chương 4 — Cảm ứng điện từ · trang 4.8: dòng điện Foucault (dòng điện xoáy).
// Hai trạm, mỗi lần hiện một:
//  A. Ống đồng (cắt nửa trước để nhìn vào trong) và ống nhựa trong, cùng dài 30 cm; thả hai viên nam châm cùng lúc.
//     Ống nhựa: rơi tự do t = √(2h/g) ≈ 0,25 s. Ống đồng: dòng xoáy cản → gần như rơi đều, vT = 0,1 m/s (SỐ MINH HOẠ, người dùng duyệt) → 3 s.
//     Vòng dòng xoáy phía dưới / phía trên nam châm chạy ngược chiều nhau (B cảm ứng: dưới đẩy, trên hút → đều cản).
//  B. Con lắc tấm nhôm dao động qua khe nam châm điện: tấm liền tắt rất nhanh, tấm khía rãnh tắt chậm, tắt nam châm thì gần như không tắt.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, fallFree, fallTube } from './vl-core.js';
import { wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, lcdPlate, glow, canvas2d, canvasTex, shot, routeWire, post, tipOf, dcSupply } from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441;
const H_REAL = 0.3, VT = 0.1, SLOW = 2;             // ống 30 cm; tốc độ giới hạn trong ống đồng (minh hoạ); phát chậm ×2
const TP = fallFree(H_REAL), TC = fallTube(H_REAL, VT);
const TH = 1.8, YT = B0 + 0.12 + TH;                // chiều cao ống trên mô hình, miệng ống
const XCU = -0.75, XPL = 0.55, ZT = 0.1, RT = 0.12;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Thả một viên nam châm vào ống đồng: nó rơi chậm như đang lọt qua mật ong. Đồng không bị nam châm hút — vậy cái gì giữ nó lại?</p>

<h3>1. Dòng điện Foucault</h3>
${keybox('Dòng điện Foucault (dòng điện xoáy)', `
<p>Là dòng điện cảm ứng sinh ra trong <b>khối vật dẫn</b> khi khối đó <b>chuyển động trong từ trường</b> hoặc nằm trong <b>từ trường biến thiên</b>.
Dòng điện chạy thành những vòng khép kín ngay trong lòng khối kim loại.</p>
<p>Theo định luật Lenz, từ trường của dòng xoáy luôn <b>cản</b> chuyển động sinh ra nó, và dòng xoáy làm khối kim loại <b>nóng lên</b>.</p>`)}

<h3>2. Nam châm rơi trong ống đồng</h3>
<p>Khi nam châm rơi, từ thông qua từng "vòng" ống đồng biến thiên: phía <b>dưới</b> nam châm từ thông tăng, phía <b>trên</b> từ thông giảm →
hai vòng dòng xoáy chạy <b>ngược chiều nhau</b>. Vòng dưới đẩy nam châm lên, vòng trên hút nam châm lại — cả hai đều <b>cản</b> sự rơi.</p>
<p>Ví dụ trên mô hình: ống dài 30 cm. Trong ống nhựa (không dẫn điện) nam châm rơi tự do: t = √(2h/g) ≈ <b>${fix(TP, 2)} s</b>.
Trong ống đồng nó gần như rơi đều với tốc độ khoảng 0,1 m/s → t ≈ <b>${fix(TC, 0)} s</b> <i>(số minh hoạ, phụ thuộc nam châm và độ dày ống)</i>.</p>

<h3>3. Có lợi và có hại</h3>
<ul>
  <li><b>Có lợi:</b> phanh điện từ (tàu điện, xe tải nặng), bếp từ (đáy nồi nóng lên — trang 4.9), công tơ điện cơ, giảm chấn cho kim dụng cụ đo.</li>
  <li><b>Có hại:</b> làm nóng lõi máy biến áp, động cơ → hao phí năng lượng.</li>
</ul>
<p><b>Mở rộng — lõi lá thép.</b> Lõi máy biến áp, động cơ được ghép từ nhiều <b>lá thép mỏng cách điện</b> với nhau: các vòng dòng xoáy bị chặn
ở mỗi lá nên rất nhỏ, đỡ nóng. Con lắc tấm nhôm <b>khía rãnh</b> ở trạm B cho thấy cùng ý đó: rãnh cắt đứt đường đi của dòng xoáy.</p>

${predict({
  q: 'Thả cùng lúc hai viên nam châm giống nhau vào ống đồng và ống nhựa cùng dài 30 cm. Kết quả:',
  options: ['Nam châm trong ống nhựa ra trước rất lâu; trong ống đồng rơi chậm hẳn', 'Hai viên ra cùng lúc', 'Nam châm trong ống đồng bị hút dính lại, không rơi ra', 'Nam châm trong ống đồng rơi nhanh hơn'],
  answer: 'a', run: 'tha',
  explain: 'Ống nhựa không dẫn điện → không có dòng xoáy → rơi tự do (~0,25 s). Ống đồng dẫn điện tốt → dòng xoáy cản → rơi chậm (vài giây). Đồng không bị nam châm hút nên nam châm không dính lại.',
})}

${tf({
  stem: 'Về dòng điện Foucault:',
  items: [
    { s: 'Nam châm rơi chậm trong ống đồng vì đồng bị nam châm hút.', a: false, why: 'Đồng không có tính sắt từ. Lực cản do từ trường của dòng điện xoáy (định luật Lenz).' },
    { s: 'Dòng điện xoáy chỉ xuất hiện trong khối vật dẫn.', a: true, why: 'Phải dẫn điện mới có dòng điện; nhựa, thuỷ tinh không có dòng xoáy.' },
    { s: 'Lõi máy biến áp ghép từ nhiều lá thép mỏng cách điện để giảm hao phí do dòng xoáy.', a: true, why: 'Lá mỏng cách điện chặn đường đi của dòng xoáy → dòng xoáy nhỏ, ít toả nhiệt.' },
    { s: 'Khi nam châm rơi trong ống đồng, dòng xoáy ở phía trên và phía dưới nam châm chạy cùng chiều.', a: false, why: 'Phía dưới từ thông tăng, phía trên từ thông giảm → hai vòng dòng xoáy ngược chiều nhau.' },
  ],
})}

${teacher(`<p>Thời gian rơi trong ống đồng phụ thuộc mạnh vào nam châm (neodymi) và độ dày thành ống; con số 0,1 m/s là <b>số minh hoạ</b> để so sánh, không dùng làm số liệu đề.
Ống đồng được cắt nửa trước để thấy nam châm và hai vòng dòng xoáy (vàng) chạy ngược chiều.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const GA = new THREE.Group(), GB = new THREE.Group();
  const SC = { A: 1.2, B: 1.3 };   // phóng to từng trạm (mặt bàn giữ nguyên độ cao)
  GA.scale.setScalar(SC.A); GA.position.y = B0 * (1 - SC.A); GB.scale.setScalar(SC.B); GB.position.y = B0 * (1 - SC.B);
  GB.visible = false; ctx.add(GA, { pop: false }); ctx.add(GB, { pop: false });

  /* ===== Trạm A: ống đồng (cắt nửa trước) + ống nhựa ===== */
  const tube = (r0, r1, h, hex, half, o = {}) => {
    const pts = [[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]].map(([x, y]) => new THREE.Vector2(x, y));
    return solid(new THREE.LatheGeometry(pts, 48, half ? Math.PI / 2 : 0, half ? Math.PI : Math.PI * 2), hex, { crease: 50, side: THREE.DoubleSide, ...o });
  };
  [[XCU, 'ỐNG ĐỒNG'], [XPL, 'ỐNG NHỰA']].forEach(([x, name]) => {
    const b = rbox(0.6, 0.06, 0.5, 0.025, P.bakelite); b.position.set(x, B0, ZT); GA.add(b);
    const cl = rbox(0.34, 0.06, 0.34, 0.02, P.yoke); cl.position.set(x, B0 + 0.06, ZT); GA.add(cl);
    const t = decal(name, { h: 0.06, color: '#e8e2d2', weight: 800 }); t.position.set(x, B0 + 0.035, ZT + 0.252); GA.add(t);
    const ring = disc(RT + 0.05, 0.05, P.steel, { seg: 32 }); ring.position.set(x, YT - 0.05, ZT); GA.add(ring);
  });
  const cu = tube(RT - 0.025, RT, TH, P.copper, true); cu.position.set(XCU, B0 + 0.12, ZT); GA.add(cu);
  const cuGhost = tube(RT - 0.025, RT, TH, P.copper, false, { opacity: 0.12, edge: false, shadow: false }); cuGhost.material.depthWrite = false; cuGhost.position.set(XCU, B0 + 0.12, ZT); GA.add(cuGhost);
  const pl = tube(RT - 0.02, RT, TH, P.acrylic, false, { opacity: 0.25, edge: false, shadow: false }); pl.material.depthWrite = false; pl.renderOrder = 4; pl.position.set(XPL, B0 + 0.12, ZT); GA.add(pl);
  // giá đỡ trên cao (kẹp ống)
  [XCU, XPL].forEach((x) => { const arm = rbox(0.1, 0.06, 0.28, 0.02, P.yoke); arm.position.set(x, YT - 0.4, ZT - 0.29); GA.add(arm); });
  const col = disc(0.026, YT - 0.34 - B0, P.steel, { seg: 12, crease: 0 }); col.position.set((XCU + XPL) / 2, B0, ZT - 0.42); GA.add(col);
  const bar = rbox(XPL - XCU + 0.1, 0.05, 0.06, 0.02, P.steel); bar.position.set((XCU + XPL) / 2, YT - 0.38, ZT - 0.42); GA.add(bar);
  // nam châm hình trụ (nửa N đỏ dưới, S xanh trên)
  const magnet = () => { const g = new THREE.Group(); const n = disc(0.075, 0.07, P.npole, { seg: 24 }); const s = disc(0.075, 0.07, P.spole, { seg: 24 }); s.position.y = 0.07; g.add(n, s); return g; };
  const mCu = magnet(), mPl = magnet(); GA.add(mCu, mPl);
  // hai vòng dòng xoáy trong thành ống đồng (vàng, phát sáng nhẹ)
  const eddy = [-1, 1].map((s) => {
    const g = new THREE.Group();
    const ringM = new THREE.Mesh(new THREE.TorusGeometry(RT - 0.012, 0.012, 8, 48), new THREE.MeshBasicMaterial({ color: 0xf2c25a, transparent: true, opacity: 0.85, depthWrite: false }));
    ringM.rotation.x = Math.PI / 2; g.add(ringM);
    const gl = glow('#ffc04a', 0.5); g.add(gl); gl.set(0.6);
    const path = new THREE.CatmullRomCurve3(Array.from({ length: 33 }, (_, i) => { const a = (i / 32) * Math.PI * 2; return V((RT - 0.012) * Math.sin(a), 0, (RT - 0.012) * Math.cos(a)); }), true);
    const d = currentDots(path, 10, 0xb5651d); g.add(d.obj); d.set(true);
    g.visible = false; g.userData = { s, d }; GA.add(g); return g;
  });
  const lcdCu = lcdPlate(0.42, 0.13), lcdPl = lcdPlate(0.42, 0.13);
  [[lcdCu, XCU], [lcdPl, XPL]].forEach(([l, x]) => { const box = rbox(0.5, 0.2, 0.12, 0.03, 0xd9d4c8); box.position.set(x, B0, ZT + 0.55); box.rotation.x = -0.35; GA.add(box); l.position.set(x, B0 + 0.12, ZT + 0.62); l.rotation.x = -0.35; GA.add(l); });
  // --- chi tiết trạm A: giá thí nghiệm, thước, cổng quang, kẹp thả nam châm ---
  const stBase = rbox(0.7, 0.04, 0.34, 0.02, 0x3a3d42); stBase.position.set((XCU + XPL) / 2, B0, ZT - 0.42); GA.add(stBase);
  const midY = B0 + 0.12 + TH * 0.5;
  const bar2 = rbox(XPL - XCU + 0.1, 0.045, 0.05, 0.02, P.steel); bar2.position.set((XCU + XPL) / 2, midY, ZT - 0.42); GA.add(bar2);
  const metal = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, metalness: 0.3 });
  [XCU, XPL].forEach((x) => {
    const boss = rbox(0.1, 0.1, 0.1, 0.02, P.yoke); boss.position.set(x, midY - 0.03, ZT - 0.42); GA.add(boss);
    const arm2 = rbox(0.06, 0.05, 0.2, 0.015, P.yoke); arm2.position.set(x, midY - 0.005, ZT - 0.3); GA.add(arm2);
    const hug = new THREE.Mesh(new THREE.TorusGeometry(RT + 0.022, 0.016, 8, 32, Math.PI).rotateX(-Math.PI / 2), metal(0x565c63)); hug.position.set(x, midY + 0.02, ZT); GA.add(hug);
    const knob = disc(0.03, 0.06, P.bakelite, { seg: 14 }); knob.rotation.z = Math.PI / 2; knob.position.set(x + 0.05, midY + 0.02, ZT - 0.42); GA.add(knob);
  });
  // thước chia cm (0 ở miệng ống) dựng sát bên phải mỗi ống
  const [rc, rg] = canvas2d(96, 1024);
  rg.fillStyle = '#efe9da'; rg.fillRect(0, 0, 96, 1024); rg.strokeStyle = '#2f2f2f'; rg.fillStyle = '#2f2f2f'; rg.font = '700 26px "Be Vietnam Pro"';
  for (let i = 0; i <= 30; i++) { const y = 14 + (i * 996) / 30; rg.lineWidth = i % 5 ? 2 : 4; rg.beginPath(); rg.moveTo(0, y); rg.lineTo(i % 5 ? 26 : 46, y); rg.stroke(); if (i % 10 === 0) rg.fillText(String(i), 52, y + 9); }
  const gates = [];
  [XCU, XPL].forEach((x) => {
    const board = rbox(0.1, TH, 0.02, 0.008, 0xd9d2c0, { crease: 0 }); board.position.set(x + RT + 0.1, B0 + 0.12, ZT - 0.03); GA.add(board);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.085, TH - 0.02), new THREE.MeshBasicMaterial({ map: canvasTex(rc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sc.position.set(x + RT + 0.1, B0 + 0.12 + TH / 2, ZT - 0.019); sc.raycast = () => {}; GA.add(sc);
    // hai cổng quang (đầu và cuối đoạn đo): khung chữ U ôm ống, đèn đỏ nháy khi nam châm đi qua
    [YT - 0.22, B0 + 0.34].forEach((yG, k) => {
      const gg = new THREE.Group(); gg.position.set(x, yG, ZT); GA.add(gg);
      const back = rbox(2 * RT + 0.16, 0.07, 0.05, 0.015, 0x2f3236); back.position.set(0, -0.035, -RT - 0.06); gg.add(back);
      [-1, 1].forEach((s) => { const pr = rbox(0.05, 0.07, RT + 0.1, 0.015, 0x2f3236); pr.position.set(s * (RT + 0.055), -0.035, -0.02); gg.add(pr); });
      const led = glow('#ff4a3a', 0.16); led.position.set(RT + 0.055, 0.05, 0.03); gg.add(led);
      gates.push({ x, yG, led, k });
    });
    // cáp từ hai cổng quang chạy dọc sau ống xuống bàn rồi ra đồng hồ đo
    [YT - 0.22, B0 + 0.34].forEach((yG, k) => {
      const cx = x - RT - 0.03 - k * 0.03, cz = ZT - RT - 0.09;
      GA.add(routeWire([V(cx, yG - 0.03, cz), V(cx, B0 + 0.02, cz), V(cx, B0 + 0.02, ZT + 0.42), V(x - 0.12 + k * 0.05, B0 + 0.02, ZT + 0.42)], 0x2b2d31, { r: 0.012 }));
    });
  });
  // kẹp thả nam châm trên miệng ống: giá đứng sau ống + hai má kẹp (mở ra khi thả)
  const jaws = [];
  [XCU, XPL].forEach((x) => {
    const post2 = rbox(0.04, 0.32, 0.04, 0.012, P.steel, { crease: 0 }); post2.position.set(x, YT - 0.06, ZT - RT - 0.05); GA.add(post2);
    const beamJ = rbox(0.34, 0.035, 0.04, 0.012, P.steel, { crease: 0 }); beamJ.position.set(x, YT + 0.24, ZT - RT - 0.05); GA.add(beamJ);
    [-1, 1].forEach((s) => {
      const j = new THREE.Group(); j.position.set(x, YT + 0.09, ZT); GA.add(j);
      const finger = rbox(0.03, 0.17, 0.06, 0.01, 0x8a4a2a, { crease: 0 }); finger.position.set(s * 0.09, 0, 0); j.add(finger);
      const link = rbox(0.03, 0.03, RT + 0.05, 0.01, P.steel, { crease: 0 }); link.position.set(s * 0.09, 0.14, -RT / 2 - 0.02); j.add(link);
      jaws.push({ j, s, x0: x });
    });
  });
  /* ===== Trạm B: con lắc tấm nhôm qua khe nam châm điện ===== */
  const PX = -0.2, PY = 1.95, PZ = 0.05, L = 1.3;
  const fr = rbox(1.9, 0.06, 0.5, 0.025, P.bakelite); fr.position.set(PX, B0, PZ - 0.35); GB.add(fr);
  [-0.8, 0.8].forEach((dx) => { const c = disc(0.03, PY - B0 + 0.02, P.steel, { seg: 12, crease: 0 }); c.position.set(PX + dx, B0, PZ - 0.35); GB.add(c); });
  const top = rbox(1.7, 0.05, 0.05, 0.02, P.steel); top.position.set(PX, PY, PZ - 0.35); GB.add(top);
  const axle = disc(0.02, 0.36, P.steel, { seg: 12, crease: 0 }); axle.rotation.x = Math.PI / 2; axle.position.set(PX, PY + 0.02, PZ - 0.35); GB.add(axle);
  // nam châm điện: hai má cực tròn trước / sau khe, lõi chữ U phía dưới
  const yoke = rbox(0.34, 0.12, 0.62, 0.03, P.yoke); yoke.position.set(PX, B0 + 0.06, PZ); GB.add(yoke);
  [-1, 1].forEach((s) => {
    const leg = rbox(0.26, 0.42, 0.14, 0.03, P.yoke); leg.position.set(PX, B0 + 0.06, PZ + s * 0.24); GB.add(leg);
    const w = disc(0.15, 0.22, P.copper, { seg: 28 }); w.position.set(PX, B0 + 0.14, PZ + s * 0.24); GB.add(w);
    for (let k = 1; k < 6; k++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.151, 0.005, 6, 32), new THREE.MeshStandardMaterial({ color: 0x8a4a22, roughness: 0.6 })); r.rotation.x = Math.PI / 2; r.position.set(PX, B0 + 0.14 + k * 0.037, PZ + s * 0.24); GB.add(r); }
    const pole = disc(0.13, 0.08, s > 0 ? P.npole : P.spole, { seg: 28 }); pole.rotation.x = -s * Math.PI / 2; pole.position.set(PX, B0 + 0.56, PZ + s * 0.16); GB.add(pole);
  });
  const pend = new THREE.Group(); pend.position.set(PX, PY, PZ); GB.add(pend);
  const rod = rbox(0.03, L - 0.2, 0.03, 0.01, P.alu, { crease: 0 }); rod.position.y = -(L - 0.2); pend.add(rod);
  const hub = disc(0.05, 0.06, P.alu, { seg: 16 }); hub.rotation.x = Math.PI / 2; hub.position.z = -0.03; pend.add(hub);
  const PW = 0.62, PH = 0.42;
  const plateSolid = rbox(PW, PH, 0.02, 0.02, P.alu); plateSolid.position.set(0, -L - PH / 2 + 0.06, -0.01);
  const slotted = new THREE.Group();
  for (let i = 0; i < 6; i++) { const f = rbox(PW / 6 - 0.03, PH - 0.08, 0.02, 0.008, P.alu); f.position.set(-PW / 2 + (i + 0.5) * (PW / 6), -L - PH / 2 + 0.1, -0.01); slotted.add(f); }
  const spine = rbox(PW, 0.1, 0.02, 0.015, P.alu); spine.position.set(0, -L + 0.06 - 0.1, -0.01); slotted.add(spine);
  slotted.visible = false;
  pend.add(plateSolid, slotted);
  // --- chi tiết trạm B: ổ bi, cung chia độ, khối cọc nối, nguồn cấp cho nam châm điện ---
  const bear = disc(0.075, 0.07, P.steel, { seg: 24 }); bear.rotation.x = Math.PI / 2; bear.position.set(PX, PY, PZ - 0.31); GB.add(bear);
  [0, 1, 2, 3].forEach((i) => { const a = (i * Math.PI) / 2 + Math.PI / 4; const b = disc(0.012, 0.02, P.brass, { seg: 8 }); b.rotation.x = Math.PI / 2; b.position.set(PX + 0.05 * Math.cos(a), PY + 0.05 * Math.sin(a), PZ - 0.245); GB.add(b); });
  [-0.8, 0.8].forEach((dx) => { const brace = rbox(0.06, 0.05, 0.42, 0.015, P.steel); brace.position.set(PX + dx, B0 + 0.06, PZ - 0.35); GB.add(brace); });
  // cung chia độ sau con lắc: tâm ở trục quay, −50° … 50°
  const [ac, ag] = canvas2d(1024, 600);
  { const cx = 512, R = 470; ag.clearRect(0, 0, 1024, 600);
    ag.fillStyle = 'rgba(239,233,218,0.92)'; ag.beginPath(); ag.moveTo(cx, 0); ag.arc(cx, 0, R + 50, Math.PI / 2 - 0.95, Math.PI / 2 + 0.95); ag.closePath(); ag.fill();
    ag.fillStyle = 'rgba(0,0,0,0)'; ag.globalCompositeOperation = 'destination-out'; ag.beginPath(); ag.moveTo(cx, 0); ag.arc(cx, 0, R - 70, Math.PI / 2 - 1, Math.PI / 2 + 1); ag.closePath(); ag.fill(); ag.globalCompositeOperation = 'source-over';
    ag.strokeStyle = '#2f2f2f'; ag.fillStyle = '#2f2f2f'; ag.font = '700 34px "Be Vietnam Pro"'; ag.textAlign = 'center';
    for (let d = -50; d <= 50; d += 5) { const a = Math.PI / 2 + (d * Math.PI) / 180, l = d % 10 ? 22 : 40; ag.lineWidth = d % 10 ? 3 : 5; ag.beginPath(); ag.moveTo(cx + R * Math.cos(a), R * Math.sin(a)); ag.lineTo(cx + (R - l) * Math.cos(a), (R - l) * Math.sin(a)); ag.stroke(); if (d % 10 === 0) ag.fillText(`${Math.abs(d)}°`, cx + (R + 28) * Math.cos(a), (R + 28) * Math.sin(a) + 12); }
  }
  const arcW = 1.4, arcH = (arcW * 600) / 1024;
  const arcM = new THREE.Mesh(new THREE.PlaneGeometry(arcW, arcH), new THREE.MeshBasicMaterial({ map: canvasTex(ac), transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  arcM.position.set(PX, PY - arcH / 2, PZ - 0.06); arcM.raycast = () => {}; GB.add(arcM);
  // khối cọc nối trước nam châm điện + nguồn (tipOf lấy khi vật chưa gắn vào nhóm đang có trong cảnh)
  const tbB = rbox(0.32, 0.05, 0.12, 0.02, P.bakelite); tbB.position.set(PX, B0, PZ + 0.42); GB.add(tbB);
  const pR = post(P.wireRed, 0.8), pK = post(P.wireBlack, 0.8);
  pR.position.set(PX - 0.08, B0 + 0.05, PZ + 0.42); pK.position.set(PX + 0.08, B0 + 0.05, PZ + 0.42);
  const supB = dcSupply({ title: 'NGUỒN NAM CHÂM ĐIỆN', flipLabel: 'CHIỀU' }); supB.obj.scale.setScalar(0.8); supB.obj.position.set(PX + 1.45, B0, PZ - 0.45);
  const tR = tipOf(pR), tK = tipOf(pK), sP = tipOf(supB.plus), sM = tipOf(supB.minus);
  GB.add(pR, pK, supB.obj);
  const YW = B0 + 0.017;
  const upTo = (t) => [V(t.x, YW, t.z + 0.08), V(t.x, t.y + 0.012, t.z + 0.024), t];
  const outOf = (t) => [t, V(t.x, t.y, t.z + 0.07), V(t.x, YW, t.z + 0.16)];
  GB.add(routeWire([...outOf(sM), V(sM.x, YW, PZ + 0.56), V(tK.x, YW, PZ + 0.56), ...upTo(tK)], P.wireBlack));
  GB.add(routeWire([...outOf(sP), V(sP.x, YW, PZ + 0.66), V(tR.x, YW, PZ + 0.66), ...upTo(tR)], P.wireRed));
  const showSup = () => supB.screen.show(magOn ? '2,00 A' : '0,00 A');
  // vệt dòng xoáy vẽ trên mặt tấm (chỉ hiện khi tấm liền đi qua từ trường)
  const [sc, sg] = canvas2d(256, 180);
  sg.strokeStyle = '#e0a03a'; sg.lineWidth = 9; sg.lineCap = 'round';
  [[80, 90, -1], [176, 90, 1]].forEach(([x, y, d]) => { sg.beginPath(); sg.ellipse(x, y, 52, 46, 0, 0.4, Math.PI * 2 - 0.4); sg.stroke(); sg.beginPath(); const a = d > 0 ? 0.4 : Math.PI * 2 - 0.4, ex = x + 52 * Math.cos(a), ey = y + 46 * Math.sin(a); sg.moveTo(ex, ey); sg.lineTo(ex + d * 14, ey - 12); sg.moveTo(ex, ey); sg.lineTo(ex + 16, ey + d * 6); sg.stroke(); });
  const swirl = new THREE.Mesh(new THREE.PlaneGeometry(PW * 0.9, PH * 0.8), new THREE.MeshBasicMaterial({ map: canvasTex(sc), transparent: true, depthWrite: false, opacity: 0 }));
  swirl.position.set(0, -L - PH / 2 + 0.06, 0.012); swirl.raycast = () => {}; pend.add(swirl);
  /* ---------- trạng thái trạm A ---------- */
  const yTop = YT + 0.02, yBot = B0 + 0.13, toModel = TH / H_REAL;   // 1 m thật → toModel đơn vị
  let tA = 0, runA = false, doneCu = false, donePl = false;
  function placeA() {
    const yP = Math.max(yBot, yTop - Math.min(0.5 * 9.8 * tA * tA, H_REAL) * toModel);
    const sC = tA < 0.03 ? 0.5 * 9.8 * tA * tA : 0.5 * 9.8 * 0.03 ** 2 + VT * (tA - 0.03) * 0.98;
    const yC = Math.max(yBot, yTop - Math.min(sC, H_REAL) * toModel);
    mPl.position.set(XPL, yP, ZT); mCu.position.set(XCU, yC, ZT);
    if (!donePl) lcdPl.show(`${fix(Math.min(tA, TP), 2)} s`);
    if (!doneCu) lcdCu.show(`${fix(Math.min(tA, TC), 2)} s`);
    if (yP <= yBot + 1e-4) {
      if (!donePl && active === 'A' && !switching) sfx.knock({ vol: 0.55 });
      donePl = true;
    }
    if (yC <= yBot + 1e-4) {
      if (!doneCu && active === 'A' && !switching) sfx.clunk({ vol: 0.4, ring: 0.45 });
      doneCu = true;
    }
    gates.forEach((g) => { const my = (g.x === XCU ? yC : yP) + 0.07; g.led.set(runA && Math.abs(my - g.yG) < 0.1 ? 1 : 0.15); });
    jaws.forEach(({ j, s: sd, x0 }) => { j.position.x = x0 + sd * (tA > 0 ? 0.07 : 0); });
    const inside = runA && !doneCu && yC < yTop - 0.05;
    eddy.forEach((g) => { g.visible = inside; g.position.set(XCU, yC + 0.07 + g.userData.s * 0.16, ZT); });
    }
  function resetA() { tA = 0; runA = false; doneCu = donePl = false; placeA(); lcdCu.show('0,00 s'); lcdPl.show('0,00 s'); }
  /* ---------- trạng thái trạm B ---------- */
  let th = 0, om = 0, magOn = true, solidP = true, maxAmp = 0, tAmp = 0;
  showSup();
  const damp = () => (magOn ? (solidP ? 2.6 : 0.35) : 0.05);
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (runA) {
      if (!tA && active === 'A' && !switching) sfx.latch({ vol: 0.43 });
      tA += dt / SLOW; placeA();
      if (doneCu && donePl) runA = false;
    }
    eddy.forEach((g) => g.userData.d.update(dt, -g.userData.s * 0.6));     // dưới / trên ngược chiều nhau
    if (GB.visible) {
      const prevAngle = th;
      const inField = Math.abs(Math.sin(th)) < 0.22 ? 1 : 0.25;
      om += (-(9.8 / 1.3) * Math.sin(th) - damp() * inField * om) * dt; th += om * dt;
      pend.rotation.z = th;
      const crossed = (prevAngle < 0 && th >= 0) || (prevAngle > 0 && th <= 0);
      if (active === 'B' && !switching && magOn && crossed && Math.abs(om) > 0.16) {
        const strength = Math.min(1, Math.abs(om) / 2.5) * (solidP ? 1 : 0.28);
        sfx.beep({ f: 430 + 450 * strength, vol: 0.32 + 0.22 * strength });
      }
      swirl.material.opacity = magOn && solidP ? Math.min(0.9, Math.abs(om) * 0.5) * inField : 0;
      tAmp += dt; maxAmp = Math.max(maxAmp * Math.exp(-dt * 0.0), Math.abs(th));
      if (tAmp > 1.2) { maxAmp = Math.abs(th); tAmp = 0; }
    }
  });
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return; switching = true;
    const old = k === 'A' ? GB : GA, nw = k === 'A' ? GA : GB;
    const so = old === GA ? SC.A : SC.B, sn = nw === GA ? SC.A : SC.B;
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    btns[0].classList.toggle('primary', k === 'A'); btns[1].classList.toggle('primary', k === 'B');
    showGroup(k);
    status(k === 'A' ? 'Trạm A · ống đồng và ống nhựa' : 'Trạm B · con lắc tấm nhôm', k === 'A' ? 'Bấm "Thả cùng lúc".' : 'Bấm "Thả con lắc"; đổi tấm liền / khía rãnh, bật / tắt nam châm điện.');
  }
  async function dropA() {
    if (active !== 'A') await pick('A');
    if (!ctx.alive) return;
    resetA(); runA = true;
    shot(ctx, V((XCU + XPL) / 2, 1.0, ZT), { zoom: 0.6, hold: 0 });
    while (ctx.alive && runA) await ctx.sleep(100);
    if (!ctx.alive) return;
    ctx.unfocus();
    status(`Ống nhựa ${fix(TP, 2)} s · ống đồng ≈ ${fix(TC, 1)} s`, 'Ống nhựa: rơi tự do. Ống đồng: hai vòng dòng xoáy (vàng) phía trên và dưới nam châm chạy ngược chiều, cùng cản sự rơi → gần như rơi đều.');
  }
  const btns = ctx.controls([
    { label: ic('drop', 'Trạm A · ống đồng'), primary: true, onClick: () => pick('A') },
    { label: ic('rotate', 'Trạm B · con lắc'), onClick: () => pick('B') },
    { label: ic('drop', 'Thả cùng lúc'), onClick: () => { if (!runA) dropA(); } },
    { label: ic('play', 'Thả con lắc'), onClick: async () => {
      if (active !== 'B') await pick('B');
      th = 0.75; om = 0; maxAmp = 0.75; shot(ctx, V(PX, 0.8, PZ), { zoom: 0.62, hold: 5000 });
      status('Con lắc được thả từ 43°', magOn ? (solidP ? 'Tấm nhôm liền: dòng xoáy lớn → lực cản mạnh, con lắc dừng sau một hai lần qua khe.' : 'Tấm khía rãnh: dòng xoáy bị rãnh chặn → cản yếu, con lắc dao động lâu hơn.') : 'Nam châm tắt: không có từ trường → không có dòng xoáy, con lắc dao động rất lâu.');
    } },
    { label: ic('swap', 'Tấm liền / khía rãnh'), onClick: () => { solidP = !solidP; plateSolid.visible = solidP; slotted.visible = !solidP; status(solidP ? 'Tấm nhôm liền' : 'Tấm nhôm khía rãnh', 'Bấm "Thả con lắc" để so sánh.'); } },
    { label: ic('switchK', 'Bật / tắt nam châm'), onClick: () => { magOn = !magOn; sfx.toggle(magOn, { vol: 0.55 }); showSup(); status(`Nam châm điện: ${magOn ? 'BẬT' : 'TẮT'}`, 'Bấm "Thả con lắc" để so sánh.'); } },
  ]);
  // chỉ hiện nút thao tác của trạm đang chọn: A = Thả cùng lúc; B = Thả con lắc, đổi tấm, bật/tắt nam châm
  const groups = { A: btns.slice(2, 3), B: btns.slice(3, 6) };
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.tha = () => dropA();
  wireShort(ctx.page);
  resetA();
  status('Trạm A · ống đồng (cắt nửa trước) và ống nhựa', 'Bấm "Thả cùng lúc" để thả hai viên nam châm giống nhau. Trạm B: con lắc tấm nhôm qua khe nam châm điện.');
}

export const page48 = {
  title: 'Dòng điện Foucault',
  caption: ['Hình 4.8. Dòng Foucault: ống đồng và con lắc tấm nhôm', 'Chọn trạm; thả nam châm / con lắc; đổi tấm liền – khía rãnh'],
  html,
  scene,
};
