// Chương 4 — Cảm ứng điện từ · trang 4.9: ứng dụng — bếp từ và sạc không dây (Dạng 8: "cái gì làm từ thông biến thiên → dòng cảm ứng ở đâu
// → tác dụng gì → năng lượng chuyển từ dạng nào sang dạng nào"). Hai trạm, mỗi lần hiện một.
//  A. Bếp từ: mặt kính nhìn xuyên thấy cuộn dây dẹt xoắn ốc; dòng điện xoay chiều tần số cao → từ trường biến thiên (đường sức đảo chiều liên tục)
//     → dòng xoáy ở đáy nồi kim loại nhiễm từ → đáy nồi nóng. Nồi thép: nóng nhanh; nhôm mỏng: gần như không nóng; thuỷ tinh: không nóng.
//     Tốc độ tăng nhiệt trên mô hình là định tính (không phải số liệu đề).
//  B. Sạc không dây: cuộn phát trong đế, cuộn nhận trong điện thoại; nhấc điện thoại lên xa dần → từ thông qua cuộn nhận giảm → sạc chậm rồi ngừng.
import * as THREE from 'three';
import { sfx, loop, sfxVolume } from '../../engine/sfx.js';
import { sound } from '../../engine/sound.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { bubbles, boilBubbles, steam } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, readout, tagPill, canvas2d, canvasTex, glow, shot } from './mem-kit.js';

const B0 = 0.07, LINE = 0x2f5a9a;
const HX = -0.35, HZ = 0.1;                           // tâm bếp / đế sạc
const POTS = {
  thep: { name: 'nồi thép (nhiễm từ)', hex: 0x6c737a, rate: 2.2, eddy: 1 },
  nhom: { name: 'nồi nhôm mỏng', hex: 0xb9bec4, rate: 0.08, eddy: 0.15 },
  thuytinh: { name: 'nồi thuỷ tinh', hex: 0xdfe9ec, rate: 0, eddy: 0 },
};

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Hai đồ vật quen thuộc trong nhà chạy bằng cảm ứng điện từ: bếp từ và đế sạc không dây. Đề thi hay hỏi dạng Đúng/Sai:
"vì sao nồi này đun được, nồi kia không?", "vì sao nhấc điện thoại lên là ngừng sạc?".</p>

<h3>1. Cách giải thích một ứng dụng (Dạng 8)</h3>
${keybox('Bốn câu hỏi', `
<ol>
  <li><b>Cái gì</b> làm từ thông biến thiên?</li>
  <li>Dòng điện cảm ứng xuất hiện <b>ở đâu</b>?</li>
  <li>Nó gây <b>tác dụng</b> gì (nhiệt, lực cản, thắp đèn, sạc pin)?</li>
  <li>Năng lượng chuyển từ <b>dạng nào sang dạng nào</b>?</li>
</ol>`)}

<h3>2. Bếp từ</h3>
<ul>
  <li>Dưới mặt kính có <b>cuộn dây dẹt</b> mang <b>dòng điện xoay chiều tần số cao</b> → từ trường <b>biến thiên</b> rất nhanh.</li>
  <li>Từ trường đó xuyên qua đáy nồi kim loại → sinh <b>dòng điện xoáy</b> trong đáy nồi → đáy nồi <b>nóng lên</b> (điện năng → nhiệt năng).</li>
  <li><b>Mặt kính không nóng trực tiếp</b> (thuỷ tinh không dẫn điện); nó chỉ ấm lên do nồi nóng truyền xuống.</li>
  <li>Phải dùng nồi đáy <b>kim loại nhiễm từ</b> (thép, gang, inox nhiễm từ). <b>Nồi thuỷ tinh, nhôm mỏng</b> không dùng được.</li>
</ul>

<h3>3. Sạc không dây</h3>
<ul>
  <li><b>Cuộn dây trong đế sạc</b> có dòng điện xoay chiều → từ trường biến thiên.</li>
  <li><b>Cuộn dây trong điện thoại</b> nằm trong từ trường đó → từ thông biến thiên → <b>suất điện động cảm ứng</b> → sạc pin.</li>
  <li>Nhấc điện thoại ra xa: từ thông qua cuộn nhận nhỏ đi → suất điện động nhỏ → sạc chậm rồi ngừng.</li>
</ul>
<p><b>Ví dụ (Dạng 8).</b> <i>Đúng hay sai: "Bếp từ đun được nồi thuỷ tinh chịu nhiệt vì từ trường xuyên qua thuỷ tinh."</i> —
<b>Sai.</b> Từ trường có xuyên qua, nhưng thuỷ tinh không dẫn điện nên không có dòng điện xoáy, nồi không nóng.</p>

${predict({
  q: 'Đặt nồi thuỷ tinh chịu nhiệt đựng nước lên bếp từ đang bật. Sau vài phút:',
  options: ['Nước vẫn nguội, nồi không nóng', 'Nước sôi nhanh hơn nồi thép', 'Mặt kính bếp nóng đỏ làm nóng nồi', 'Nồi nóng như nồi thép vì từ trường xuyên qua thuỷ tinh'],
  answer: 'a', run: 'thuytinh',
  explain: 'Thuỷ tinh không dẫn điện → không có dòng điện xoáy → không sinh nhiệt. Cuộn dây bếp từ không tự nóng đỏ như bếp điện trở.',
})}

${tf({
  stem: 'Về bếp từ và sạc không dây:',
  items: [
    { s: 'Bếp từ làm nóng nồi nhờ dòng điện xoáy sinh ra trong đáy nồi kim loại.', a: true, why: 'Từ trường biến thiên → dòng xoáy trong đáy nồi → toả nhiệt.' },
    { s: 'Cuộn dây trong bếp từ dùng dòng điện một chiều không đổi để tiết kiệm điện.', a: false, why: 'Dòng một chiều không đổi tạo từ trường không đổi → không có dòng cảm ứng. Phải dùng dòng xoay chiều tần số cao.' },
    { s: 'Khi đang đun, mặt kính chỗ không đặt nồi gần như không nóng.', a: true, why: 'Thuỷ tinh không có dòng xoáy; mặt kính chỉ ấm lên do nồi nóng truyền nhiệt xuống.' },
    { s: 'Điện thoại vẫn sạc bình thường khi nhấc cao khỏi đế sạc vài xăng-ti-mét.', a: false, why: 'Ra xa thì từ thông qua cuộn nhận giảm mạnh → sạc chậm hoặc ngừng.' },
  ],
})}

${teacher(`<p>Tốc độ tăng nhiệt độ trên mô hình chỉ để so sánh định tính giữa các loại nồi (không phải số liệu đề). Đường sức đảo chiều liên tục tượng trưng
cho từ trường xoay chiều; vòng cam trên đáy nồi là dòng điện xoáy.</p>
<p>Hỏi thêm: vì sao nồi nhôm dày đáy vẫn có thể ấm lên một chút? (nhôm dẫn điện nhưng không nhiễm từ, dòng xoáy yếu — bếp thường báo lỗi "không nhận nồi").</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const GA = new THREE.Group(), GB = new THREE.Group();
  const SC = { A: 1.55, B: 1.35 };   // phóng to từng trạm (mặt bàn giữ nguyên độ cao)
  GA.scale.setScalar(SC.A); GA.position.y = B0 * (1 - SC.A); GB.scale.setScalar(SC.B); GB.position.y = B0 * (1 - SC.B); GB.visible = false;
  ctx.add(GA, { pop: false }); ctx.add(GB, { pop: false });
  const spiral = (r0, r1, turns, y, hex, r = 0.016) => {
    const pts = []; const n = turns * 40;
    for (let i = 0; i <= n; i++) { const u = i / n, a = u * turns * Math.PI * 2, rr = r0 + (r1 - r0) * u; pts.push(V(rr * Math.cos(a), y, rr * Math.sin(a))); }
    return solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 6), hex, { crease: 0, edge: false });
  };
  // đường sức: các vòng khép kín đi lên qua giữa, vòng ra ngoài rồi về — mũi tên đảo chiều theo dòng xoay chiều
  const fieldLoops = (parent, cx, cy, cz, R, H) => {
    const heads = [];
    [-1, 1].forEach((s) => [0.45, 0.8].forEach((k) => {
      const pts = []; for (let i = 0; i <= 40; i++) { const a = (i / 40) * Math.PI * 2; pts.push(V(cx + s * R * k * (1 - Math.cos(a)) * 0.5, cy + H * k * Math.sin(a) * 0.9, cz)); }
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.007, 6, true), new THREE.MeshBasicMaterial({ color: LINE, transparent: true, opacity: 0.55, depthWrite: false }));
      m.raycast = () => {}; parent.add(m);
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 10), new THREE.MeshBasicMaterial({ color: LINE })); h.position.set(cx + (s * R * k) / 2, cy + H * k * 0.9, cz); h.userData.r0 = -s * Math.PI / 2; h.rotation.z = h.userData.r0; h.raycast = () => {}; h.userData.k = k; parent.add(h); heads.push(h);
      m.userData.k = k;
    }));
    return heads;
  };

  /* ===== Trạm A: bếp từ đơn để bàn ===== */
  // thân nhựa đen + chân cao su; khoang trong (giữa thân và mặt kính) chứa giá đỡ cuộn, thanh ferit, cuộn dây, quạt, bo mạch
  const HW = 1.7, HD = 1.3, YT = B0 + 0.16;                         // YT: mặt trên của thân (đáy khoang)
  const body = rbox(HW, 0.13, HD, 0.06, 0x2e3135); body.position.set(HX, B0 + 0.03, HZ); GA.add(body);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const f = disc(0.07, 0.035, 0x18191b, { seg: 16 }); f.position.set(HX + sx * (HW / 2 - 0.17), B0, HZ + sz * (HD / 2 - 0.17)); GA.add(f); });
  // khe tản nhiệt hai bên hông
  [-1, 1].forEach((s) => { for (let i = 0; i < 7; i++) { const v = rbox(0.012, 0.05, 0.07, 0.004, 0x151618, { crease: 0, edge: false }); v.position.set(HX + s * (HW / 2 + 0.001), B0 + 0.07, HZ - 0.3 + i * 0.1); GA.add(v); } });
  // viền inox bao quanh khoang + mặt kính
  const rim = (w, d, x, z) => { const b = rbox(w, 0.075, d, 0.012, 0xa9afb5, { crease: 0 }); b.position.set(x, YT - 0.005, z); GA.add(b); };
  rim(HW + 0.03, 0.035, HX, HZ - HD / 2); rim(HW + 0.03, 0.035, HX, HZ + HD / 2); rim(0.035, HD, HX - HW / 2, HZ); rim(0.035, HD, HX + HW / 2, HZ);
  // giá đỡ cuộn dây (nhựa chịu nhiệt) + 6 thanh ferit hướng tâm + cuộn dây dẹt xoắn ốc
  const holder = disc(0.52, 0.012, 0x8d8a80, { seg: 48, crease: 0 }); holder.position.set(HX, YT, HZ); GA.add(holder);
  const ferr = [0, 1, 2, 3, 4, 5].map((i) => { const b = rbox(0.5, 0.02, 0.06, 0.01, 0x2a2a2c, { crease: 0, edge: false }); b.rotation.y = (i * Math.PI) / 6; b.position.set(HX, YT + 0.008, HZ); return b; });
  ferr.forEach((b) => GA.add(b));
  const coilA = spiral(0.08, 0.46, 9, YT + 0.04, P.copper); coilA.position.set(HX, 0, HZ); GA.add(coilA);
  // quạt làm mát (góc sau – phải) và bo mạch công suất (góc sau – trái)
  const fan = new THREE.Group(); fan.position.set(HX + 0.63, YT + 0.01, HZ - 0.38); GA.add(fan);
  const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.012, 6, 32), new THREE.MeshStandardMaterial({ color: 0x3b3e43, roughness: 0.7 })); fanRing.rotation.x = Math.PI / 2; fanRing.position.y = 0.02; fan.add(fanRing);
  const blades = new THREE.Group(); blades.position.y = 0.02; fan.add(blades);
  for (let i = 0; i < 5; i++) { const b = rbox(0.11, 0.008, 0.045, 0.004, 0x4a4e54, { crease: 0, edge: false }); b.position.x = 0.065; const h = new THREE.Group(); h.rotation.y = (i * Math.PI * 2) / 5; b.rotation.x = 0.35; h.add(b); blades.add(h); }
  const hub = disc(0.035, 0.03, 0x2a2c30, { seg: 16 }); hub.position.y = 0.008; blades.add(hub);
  const pcb = rbox(0.42, 0.012, 0.3, 0.005, 0x2f6a46, { crease: 0 }); pcb.position.set(HX - 0.58, YT, HZ - 0.42); GA.add(pcb);
  [[-0.12, -0.06, 0x1d2a3a], [-0.02, -0.07, 0x1d2a3a], [0.1, 0.05, 0x2b2b2b]].forEach(([dx, dz, c]) => { const k = disc(0.03, 0.06, c, { seg: 14 }); k.position.set(HX - 0.58 + dx, YT + 0.012, HZ - 0.42 + dz); GA.add(k); });
  const sink = rbox(0.16, 0.035, 0.08, 0.006, 0xb5bac0, { crease: 0 }); sink.position.set(HX - 0.6, YT + 0.012, HZ - 0.34); GA.add(sink);
  for (let i = 0; i < 6; i++) { const fin = rbox(0.008, 0.03, 0.08, 0.002, 0xc9ced4, { crease: 0, edge: false }); fin.position.set(HX - 0.67 + i * 0.028, YT + 0.047, HZ - 0.34); GA.add(fin); }
  // mặt kính gốm đen mờ (nhìn xuyên thấy khoang bên trong)
  const glass = solid(new THREE.BoxGeometry(HW, 0.03, HD), 0x1c1f24, { opacity: 0.5, crease: 0, edge: false, shadow: false }); glass.position.set(HX, B0 + 0.215, HZ); glass.material.depthWrite = false; glass.renderOrder = 3; GA.add(glass);
  // in trên kính: vòng nấu, 4 vạch định tâm, bảng điều khiển cảm ứng + màn hiển thị
  const [mc, mg] = canvas2d(512, 512);
  mg.strokeStyle = '#c9ced4'; mg.lineWidth = 6; mg.beginPath(); mg.arc(256, 256, 236, 0, 7); mg.stroke();
  mg.lineWidth = 3; mg.beginPath(); mg.arc(256, 256, 214, 0, 7); mg.stroke();
  for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; mg.beginPath(); mg.moveTo(256 + 200 * Math.cos(a), 256 + 200 * Math.sin(a)); mg.lineTo(256 + 236 * Math.cos(a), 256 + 236 * Math.sin(a)); mg.stroke(); }
  const mark = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ map: canvasTex(mc), transparent: true, depthWrite: false })); mark.rotation.x = -Math.PI / 2; mark.position.set(HX, B0 + 0.232, HZ); mark.raycast = () => {}; GA.add(mark);
  const [pc, pg] = canvas2d(1024, 128);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.1875), new THREE.MeshBasicMaterial({ map: canvasTex(pc), transparent: true, depthWrite: false }));
  panel.rotation.x = -Math.PI / 2; panel.position.set(HX, B0 + 0.233, HZ + HD / 2 - 0.12); panel.raycast = () => {}; GA.add(panel);
  let panelKey = '';
  function drawPanel(onNow, potOk) {
    const key = `${onNow}|${potOk}`; if (key === panelKey) return; panelKey = key;
    const g = pg; g.clearRect(0, 0, 1024, 128);
    const ink = '#c9ced4', red = '#ff5a3a';
    g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 5; g.lineCap = 'round';
    // nút nguồn
    g.beginPath(); g.arc(90, 64, 26, -Math.PI / 2 + 0.6, -Math.PI / 2 - 0.6 + Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(90, 30); g.lineTo(90, 62); g.stroke();
    if (onNow) { g.fillStyle = red; g.beginPath(); g.arc(90, 108, 6, 0, 7); g.fill(); g.fillStyle = ink; }
    // nút − và +
    g.beginPath(); g.moveTo(230, 64); g.lineTo(270, 64); g.stroke();
    g.beginPath(); g.moveTo(760, 64); g.lineTo(800, 64); g.moveTo(780, 44); g.lineTo(780, 84); g.stroke();
    // nút hẹn giờ (đồng hồ)
    g.beginPath(); g.arc(930, 64, 24, 0, 7); g.stroke(); g.beginPath(); g.moveTo(930, 64); g.lineTo(930, 48); g.moveTo(930, 64); g.lineTo(942, 70); g.stroke();
    // màn hiển thị 4 số
    g.fillStyle = '#0e0f11'; g.fillRect(360, 20, 300, 88);
    g.font = '700 64px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = onNow ? red : '#3a2420';
    g.fillText(onNow ? (potOk ? '1800' : 'E0') : '- - -', 510, 66);
    if (onNow && potOk) { g.font = '600 26px "Be Vietnam Pro"'; g.fillText('W', 640, 92); }
    panel.material.map.needsUpdate = true;
  }
  const led = glow('#ff6a3a', 0.16); led.position.set(HX - 0.618, B0 + 0.245, HZ + HD / 2 - 0.12 + 0.081); GA.add(led);
  const hobLab = decal('BẾP TỪ', { h: 0.05, color: '#c9ced4', weight: 700 }); hobLab.position.set(HX, B0 + 0.095, HZ + HD / 2 + 0.002); GA.add(hobLab);
  // dây nguồn ra phía sau
  const cord = rbox(0.05, 0.035, 0.7, 0.017, 0x18191b, { crease: 0 }); cord.position.set(HX + 0.5, B0, HZ - HD / 2 - 0.35); GA.add(cord);
  const headsA = fieldLoops(GA, HX, B0 + 0.2, HZ + 0.5, 0.9, 0.62);

  // nồi (dựng lại khi đổi loại); hiệu ứng nước (bọt, gợn mặt nước, hơi) nằm ở potFx, dùng chung cho mọi nồi
  const potG = new THREE.Group(); potG.position.set(HX, B0 + 0.23, HZ); GA.add(potG);
  const potFx = new THREE.Group(); potFx.position.copy(potG.position); GA.add(potFx);
  const WY0 = 0.036, WY1 = 0.3, WR = 0.38;                          // đáy trong, mặt nước, bán kính lòng nồi
  let eddyRings = [];
  function buildPot(kind) {
    potG.clear(); eddyRings = [];
    const P0 = POTS[kind], glassPot = kind === 'thuytinh';
    // thành nồi dày, miệng cuộn tròn; đáy trong ở y = WY0
    const prof = [[0.001, 0.012], [0.37, 0.012], [0.39, 0.018], [0.4, 0.04], [0.4, 0.39], [0.408, 0.412], [0.425, 0.425], [0.43, 0.437], [0.418, 0.445], [0.398, 0.432], [0.385, 0.41], [0.383, 0.06], [0.37, WY0], [0.001, WY0]].map(([x, y]) => new THREE.Vector2(x, y));
    const pot = solid(new THREE.LatheGeometry(prof, 56), P0.hex, glassPot ? { opacity: 0.28, crease: 0, edge: false, shadow: false, side: THREE.DoubleSide } : { crease: 45 });
    if (glassPot) { pot.material.depthWrite = false; pot.renderOrder = 4; }
    potG.add(pot);
    if (!glassPot) {
      // đáy kép (lớp thép nhiễm từ ép dưới đáy) — nồi thép: đáy từ; nồi nhôm: đáy trơn
      if (kind === 'thep') { const cap = disc(0.375, 0.016, 0x50565c, { seg: 48 }); cap.position.y = -0.004; potG.add(cap); }
      // hai quai: bản inox tán 2 đinh vào thành nồi + tay cầm nhựa
      [-1, 1].forEach((s) => {
        const plate = rbox(0.03, 0.1, 0.11, 0.012, 0xb5bac0, { crease: 0 }); plate.position.set(s * 0.412, 0.29, 0); potG.add(plate);
        [-0.03, 0.03].forEach((dz) => { const rv = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), new THREE.MeshStandardMaterial({ color: 0xd6dade, metalness: 0.6, roughness: 0.3 })); rv.position.set(s * 0.428, 0.33, dz); potG.add(rv); });
        const arm = rbox(0.08, 0.025, 0.06, 0.01, 0xb5bac0, { crease: 0 }); arm.position.set(s * 0.46, 0.32, 0); potG.add(arm);
        const grip = rbox(0.17, 0.05, 0.08, 0.024, P.bakelite); grip.position.set(s * 0.57, 0.305, 0); potG.add(grip);
      });
    } else {
      [-1, 1].forEach((s) => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 24, Math.PI), new THREE.MeshStandardMaterial({ color: 0xdfe9ec, transparent: true, opacity: 0.45, roughness: 0.1, depthWrite: false })); h.rotation.z = -s * Math.PI / 2; h.position.set(s * 0.405, 0.33, 0); potG.add(h); });
    }
    // nước: khối trong mờ (thấy bọt bên trong)
    const water = disc(WR, WY1 - WY0 - 0.004, 0x5f92bd, { seg: 40, crease: 0, edge: false, opacity: 0.5, shadow: false }); water.position.y = WY0; water.material.depthWrite = false; water.renderOrder = 5; potG.add(water);
    if (P0.eddy > 0) [0.12, 0.22, 0.32].forEach((r) => {
      const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 48), new THREE.MeshBasicMaterial({ color: 0xf2a23a, transparent: true, opacity: 0, depthWrite: false }));
      m.rotation.x = Math.PI / 2; m.position.y = WY0 + 0.008; m.raycast = () => {}; potG.add(m); eddyRings.push(m);
    });
  }
  // mặt nước gợn: lưới tròn, đỉnh dao động theo vài sóng + chỗ bọt vỡ
  const surfGeo = new THREE.RingGeometry(0.001, WR, 48, 10); surfGeo.rotateX(-Math.PI / 2);
  const surfBase = surfGeo.attributes.position.array.slice();
  const surf = new THREE.Mesh(surfGeo, new THREE.MeshPhongMaterial({ color: 0x7fb2d8, transparent: true, opacity: 0.72, shininess: 90, specular: 0xffffff, depthWrite: false }));
  surf.position.y = WY1; surf.renderOrder = 7; surf.raycast = () => {}; potFx.add(surf);
  const reo = bubbles(40, WR * 0.9, 0.035); potFx.add(reo.obj);                 // bọt nhỏ ở đáy khi nước "reo" (xẹp ngay gần đáy)
  const boil = boilBubbles(40, WR * 0.95, 0.5); potFx.add(boil.obj);              // bọt lớn dần, nổi lên, vỡ ở mặt nước khi sôi
  const vapor = steam(46, WR * 0.85); potFx.add(vapor.obj);
  // vòng sóng nhỏ loang ra ở chỗ bọt vỡ
  const pops = Array.from({ length: 10 }, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.12, 4, 24), new THREE.MeshBasicMaterial({ color: 0xf4f9fb, transparent: true, opacity: 0, depthWrite: false }));
    m.rotation.x = Math.PI / 2; m.raycast = () => {}; m.renderOrder = 9; m.visible = false; potFx.add(m); return { m, t: -1 };
  });
  const popAt = () => { const p = pops.find((q) => q.t < 0); if (!p) return; const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * WR * 0.8; p.m.position.set(r * Math.cos(a), WY1 + 0.006, r * Math.sin(a)); p.t = 0; p.m.visible = true; };
  let wob = 0;
  let lastBubble = -Infinity;
  function waterFx(dt, tSec, boiling, reoK) {
    // bọt nhỏ khi nước reo (60 → 99 °C): chỉ nổi lên 6–10 mm rồi xẹp
    reo.update(dt, reoK, WY0 + 0.004, WY0 + 0.05 + reoK * 0.08);
    const burst = boil.update(dt, boiling ? 1 : 0, WY0 + 0.004, WY1);
    if (burst && active === 'A' && !switching && !busy && tSec - lastBubble > 0.24) {
      sfx.bubble({ vol: 0.48 });
      lastBubble = tSec;
    }
    for (let i = 0; i < burst; i++) popAt();
    pops.forEach((p) => { if (p.t < 0) return; p.t += dt; const k = p.t / 0.45; if (k >= 1) { p.t = -1; p.m.visible = false; return; } p.m.scale.setScalar(0.02 + 0.07 * k); p.m.material.opacity = 0.8 * (1 - k); });
    vapor.update(dt, Math.max(0, Math.min(1, (tW - 55) / 45)) * 0.5 + (boiling ? 0.5 : 0), WY1 + 0.05, 0);
    // gợn mặt nước
    const target = boiling ? 0.011 : reoK * 0.0035;
    wob += (target - wob) * Math.min(1, dt * 3);
    const p = surfGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const x = surfBase[i], z = surfBase[i + 2];
      p[i + 1] = wob * (Math.sin(x * 31 + tSec * 9) * Math.cos(z * 27 - tSec * 7) + 0.6 * Math.sin((x + z) * 47 + tSec * 13));
    }
    surfGeo.attributes.position.needsUpdate = true; surfGeo.computeVertexNormals();
  }
  const rBot = readout('đáy nồi 25 °C', V(1.15, 0.95, 0.85), V(HX + 0.35, B0 + 0.26, HZ + 0.3), { color: '#c8553d', minChars: 13, mono: false, h: 0.13 }); GA.add(rBot.obj);
  const rGl = readout('mặt kính cạnh nồi 25 °C', V(-1.5, 0.6, 1.05), V(HX - 0.62, B0 + 0.23, HZ + 0.45), { color: '#4a4f57', minChars: 0, mono: false, h: 0.12 }); GA.add(rGl.obj);
  /* ===== Trạm B: đế sạc + điện thoại ===== */
  const pad = disc(0.5, 0.08, 0xe7e1d2, { seg: 48 }); pad.position.set(HX, B0, HZ); GB.add(pad);
  const coilB = spiral(0.06, 0.32, 8, B0 + 0.085, P.copper, 0.013); coilB.position.set(HX, 0, HZ); GB.add(coilB);
  const padTop = solid(new THREE.CylinderGeometry(0.5, 0.5, 0.01, 48), 0xe7e1d2, { opacity: 0.45, crease: 0, edge: false, shadow: false }); padTop.material.depthWrite = false; padTop.position.set(HX, B0 + 0.1, HZ); GB.add(padTop);
  const cable = rbox(0.9, 0.03, 0.04, 0.015, 0xe7e1d2, { crease: 0 }); cable.position.set(HX - 0.9, B0, HZ - 0.2); GB.add(cable);
  const phone = new THREE.Group(); GB.add(phone);
  const pBody = rbox(0.78, 0.08, 1.5, 0.08, 0x2d3036); phone.add(pBody);
  const coilP = spiral(0.05, 0.27, 7, -0.006, P.copper, 0.011); phone.add(coilP);
  const [sc2, sg2] = canvas2d(380, 740);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 1.38), new THREE.MeshBasicMaterial({ map: canvasTex(sc2), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  scr.rotation.x = -Math.PI / 2; scr.position.y = 0.082; scr.raycast = () => {}; phone.add(scr);
  const headsB = fieldLoops(GB, HX, B0 + 0.09, HZ + 0.55, 0.65, 0.5);
  function drawScreen(pct, rate) {
    const g = sg2; g.fillStyle = '#1d2228'; g.fillRect(0, 0, 380, 740);
    g.fillStyle = '#e8e2d2'; g.font = '700 56px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText(`${Math.floor(pct)} %`, 190, 300);
    g.strokeStyle = '#e8e2d2'; g.lineWidth = 8; g.strokeRect(90, 360, 200, 90); g.fillRect(290, 385, 14, 40);
    g.fillStyle = rate > 0.05 ? '#5bbf6a' : '#c9a43a'; g.fillRect(100, 370, 180 * (pct / 100), 70);
    g.fillStyle = '#c9ced4'; g.font = '600 30px "Be Vietnam Pro"'; g.fillText(rate > 0.05 ? 'Đang sạc' : 'Không sạc', 190, 520);
    scr.material.map.needsUpdate = true;
  }

  /* ---------- trạng thái ---------- */
  let on = false, kind = 'thep', tBot = 25, tW = 25, tG = 25, tSec = 0, gap = 0, pct = 37, busy = false;
  buildPot(kind);
  const placePhone = () => phone.position.set(HX, B0 + 0.125 + gap * 0.1, HZ);
  placePhone();
  const coupling = () => Math.exp(-gap / 0.7);
  function showA() {
    rBot.set(`đáy nồi ${fix(tBot, 0)} °C`); rGl.set(`mặt kính cạnh nồi ${fix(tG, 0)} °C`);
    led.set(on ? 0.9 : 0);
  }
  let fanSound;
  const stopFan = () => { fanSound?.stop(); fanSound = null; };
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); tSec += dt;
    const flip = Math.floor(tSec / 0.35) % 2 ? 1 : 0;              // từ trường xoay chiều (tượng trưng, chậm hơn thật rất nhiều)
    if (GA.visible) {
      headsA.forEach((h) => { h.rotation.z = h.userData.r0 + (flip ? Math.PI : 0); });
      GA.children.forEach((c) => { if (c.userData.k) c.visible = on; });
      const P0 = POTS[kind];
      if (on) { tBot += P0.rate * 3 * dt * (1 - tBot / 260); if (tW < 100) tW += (tBot - tW) * 0.25 * dt; }
      else { tBot += (tW - tBot) * 0.4 * dt; tW += (25 - tW) * 0.012 * dt; }
      tW = Math.min(100, tW); tG += ((tBot > 30 ? 25 + (tBot - 25) * 0.25 : 25) - tG) * 0.3 * dt;
      // chỉ nồi nhận từ (thép) mới được cấp nhiệt; sôi = có cấp nhiệt và nước đạt 100 °C
      const heating = on && P0.eddy > 0.5, boiling = heating && tW >= 99.5;
      const reoK = heating ? Math.max(0, Math.min(1, (tW - 60) / 35)) * (boiling ? 0.4 : 1) : 0;
      waterFx(dt, tSec, boiling, reoK);
      blades.rotation.y += (on ? 16 : 0) * dt;
      if (on && !switching && !busy && !sound.muted && sfxVolume() > 0) {
        if (!fanSound?.on) fanSound = loop(ctx, 'fan', { rate: 0.45, vol: 0.36 });
      } else stopFan();
      drawPanel(on, P0.eddy > 0.5);
      eddyRings.forEach((m, i) => { m.material.opacity = on ? 0.85 * P0.eddy * (0.6 + 0.4 * Math.sin(tSec * 8 + i)) : 0; });
      showA();
    }
    if (GB.visible) {
      headsB.forEach((h) => { h.rotation.z = h.userData.r0 + (flip ? Math.PI : 0); });
      const k = coupling(), rate = k * k;
      pct = Math.min(100, pct + rate * 1.2 * dt);
      if (Math.floor(tSec * 4) !== Math.floor((tSec - dt) * 4)) drawScreen(pct, rate);
    }
  });
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  let active = 'A', switching = false;
  async function pick(k) {
    if (k === active || switching) return; switching = true;
    stopFan();
    const old = k === 'A' ? GB : GA, nw = k === 'A' ? GA : GB;
    const so = old === GA ? SC.A : SC.B, sn = nw === GA ? SC.A : SC.B;
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    btns[0].classList.toggle('primary', k === 'A'); btns[1].classList.toggle('primary', k === 'B');
    showGroup(k);
    if (k === 'B') drawScreen(pct, coupling() ** 2);
    status(k === 'A' ? 'Trạm A · bếp từ' : 'Trạm B · sạc không dây', k === 'A' ? 'Bật bếp, đổi loại nồi.' : 'Kéo "khoảng cách" để nhấc điện thoại khỏi đế sạc.');
  }
  async function setPot(k) {
    if (busy) return; busy = true;
    if (active !== 'A') await pick('A');
    if (!ctx.alive) return;
    stopFan();
    await ctx.tween(300, (t) => potG.scale.setScalar(Math.max(0.001, 1 - t)));
    if (!ctx.alive) return;
    kind = k; buildPot(k); tBot = 25; tW = 25; tG = 25;
    sfx.appear({ vol: 0.42 });
    await ctx.tween(400, (t) => potG.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    shot(ctx, V(HX, B0 + 0.4, HZ + 0.3), { zoom: 0.55, hold: 3500 });
    const msg = { thep: 'Đáy thép nhiễm từ: dòng xoáy mạnh (vòng cam) → đáy nồi nóng nhanh, nước sôi.', nhom: 'Nhôm mỏng không nhiễm từ: dòng xoáy rất yếu → gần như không nóng (bếp báo không nhận nồi).', thuytinh: 'Thuỷ tinh không dẫn điện: từ trường vẫn xuyên qua nhưng không có dòng xoáy → nồi không nóng.' }[k];
    status(`${POTS[k].name}${on ? '' : ' — bếp đang tắt'}`, msg);
    busy = false;
  }
  const btns = ctx.controls([
    { label: ic('pot', 'Trạm A · bếp từ'), primary: true, onClick: () => pick('A') },
    { label: ic('battery', 'Trạm B · sạc không dây'), onClick: () => pick('B') },
    { label: ic('switchK', 'Bật / tắt bếp'), onClick: () => { if (active !== 'A') return; on = !on; sfx.toggle(on, { vol: 0.55 }); if (!on) stopFan(); shot(ctx, V(HX, B0 + 0.3, HZ + 0.3), { zoom: 0.55, hold: 3000 }); status(on ? 'Bếp bật: dòng điện xoay chiều trong cuộn dây' : 'Bếp tắt', on ? 'Đường sức đảo chiều liên tục (từ trường biến thiên). Quan sát đáy nồi, nước và mặt kính.' : 'Không còn từ trường biến thiên → hết dòng xoáy, nồi nguội dần.'); } },
    { label: ic('pot', 'Nồi thép'), onClick: () => setPot('thep') },
    { label: ic('pot', 'Nồi nhôm mỏng'), onClick: () => setPot('nhom') },
    { label: ic('pot', 'Nồi thuỷ tinh'), onClick: () => setPot('thuytinh') },
    rangeCtl({ label: 'khoảng cách điện thoại – đế', min: 0, max: 3, step: 0.25, value: 0, unit: 'cm', show: (v) => fix(v, 2), onInput: (v) => {
      const charging = coupling() ** 2 > 0.05;
      gap = v; placePhone();
      const nextCharging = coupling() ** 2 > 0.05;
      if (active === 'B' && !switching && charging !== nextCharging) {
        if (nextCharging) sfx.powerOn({ vol: 0.42 });
        else sfx.powerOff({ vol: 0.42 });
      }
    } }),
  ]);
  // chỉ hiện nút của trạm đang chọn
  const groups = { A: btns.slice(2, 6), B: btns.slice(6, 7) };
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { if (b && b.style) b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.thuytinh = async () => {
    if (!on) { on = true; sfx.toggle(true, { vol: 0.55 }); }
    await setPot('thuytinh');
    await ctx.sleep(3500);
    ctx.info('Kiểm tra', `Bếp đang bật nhưng nồi thuỷ tinh: nước vẫn ${fix(tW, 0)} °C. Không có dòng điện xoáy vì thuỷ tinh không dẫn điện.`);
  };
  wireShort(ctx.page);
  showA();
  status('Trạm A · bếp từ (mặt kính nhìn xuyên)', 'Bấm "Bật / tắt bếp", rồi đổi nồi thép / nhôm mỏng / thuỷ tinh. Trạm B: sạc không dây.');
}

export const page49 = {
  title: 'Bếp từ và sạc không dây',
  caption: ['Hình 4.9. Bếp từ và sạc không dây', 'Bật bếp, đổi nồi; trạm B kéo khoảng cách điện thoại – đế sạc'],
  html,
  scene,
};
