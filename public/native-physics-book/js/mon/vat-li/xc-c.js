// Chương 5 · trang 5.3: máy phát điện trong nhà máy — rôto (phần cảm, nam châm điện quay) và stato (phần ứng, cuộn dây đứng yên);
// tua-bin nước quay rôto. MỞ RỘNG [CẦN KIỂM TRA, người dùng cho giữ 2026-11-30]: f = np với p cặp cực, n vòng/giây (Dạng 3).
// Mô hình: máy phát trục đứng kiểu thuỷ điện — stato cắt bỏ nửa trước (thấy rôto), buồng tua-bin cắt nửa trước (thấy bánh xe công tác),
// ống dẫn nước có dòng nước chảy (chấm xanh), tần số kế ở bàn phải. Như đề: p = 4, n = 750 vòng/phút → f = 50 Hz.
import { sfx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, genFreq } from './vl-core.js';
import { rangeCtl, shortAns, wireShort, fig2d, INK2D } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, decal, flatText, routeWire, lcdPlate, ledPair, stripChart, halfLathe, ringProf, shot } from './mem-kit.js';
import { XC, flowWater, waterSheet } from './xc-kit.js';

const DE = { p: 4, rpm: 750 };
const B0 = 0.07, SLOW = 40, WATER = 0x3f86c4;
const GX = -0.55, GZ = -0.05, YT = 0.42, YS = 0.78;     // tâm máy, đỉnh buồng tua-bin, đáy stato

/* ---------- Hình 5.3a: rôto nhìn từ trên xuống ---------- */
function drawFig(cv, p, th) {
  const W = 560, H = 240, g = fig2d(cv, W, H), cx = 130, cy = 120;
  g.strokeStyle = '#565c63'; g.lineWidth = 16; g.beginPath(); g.arc(cx, cy, 100, 0, 7); g.stroke();
  for (let k = 0; k < 2 * p; k++) {
    const a = th + (k * Math.PI) / p;
    g.save(); g.translate(cx, cy); g.rotate(-a);
    g.fillStyle = k % 2 ? '#3d68b0' : '#cf3a2e'; g.fillRect(28, -16, 46, 32);
    g.fillStyle = '#fff'; g.font = '800 15px "Be Vietnam Pro"'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k % 2 ? 'S' : 'N', 52, 1);
    g.restore();
  }
  g.fillStyle = '#7d858d'; g.beginPath(); g.arc(cx, cy, 26, 0, 7); g.fill();
  g.fillStyle = INK2D; g.font = '700 14px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillText(`Rôto ${p} cặp cực (${2 * p} cực N, S xen kẽ)`, 260, 60);
  g.font = '500 14px "Be Vietnam Pro"';
  g.fillText('Mỗi vòng quay của rôto, một cuộn dây stato', 260, 95);
  g.fillText(`gặp lần lượt ${p} cực N và ${p} cực S`, 260, 115);
  g.fillText(`→ suất điện động đổi chiều qua lại ${p} chu kì.`, 260, 135);
  g.font = '800 17px "Be Vietnam Pro"'; g.fillStyle = '#c8553d'; g.fillText('f = n · p   (n: vòng/giây)', 260, 180);
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Máy phát trong nhà máy thuỷ điện cao như toà nhà và cho dòng điện hàng nghìn ampe. Không thể cho dòng lớn như vậy đi qua vành khuyên
và chổi quét, nên người ta làm ngược lại: <b>cuộn dây đứng yên, nam châm quay</b>.</p>

<h3>1. Phần cảm – phần ứng, stato – rôto</h3>
<ul>
  <li><b>Phần cảm</b> tạo ra từ trường: nam châm vĩnh cửu hoặc <b>nam châm điện</b>. <b>Phần ứng</b>: các cuộn dây xuất hiện suất điện động.</li>
  <li>Bộ phận <b>đứng yên</b> gọi là <b>stato</b>, bộ phận <b>quay</b> gọi là <b>rôto</b>.</li>
  <li>Máy nhỏ (trang 5.2): khung dây quay → phần ứng là rôto, cần vành khuyên + chổi quét.</li>
  <li>Máy công suất lớn: <b>nam châm (phần cảm) là rôto</b>, cuộn dây (phần ứng) là <b>stato</b> đứng yên → dòng điện lớn đi thẳng ra ngoài,
  <b>không cần vành khuyên</b> chịu dòng lớn.</li>
</ul>
<p>Nguyên tắc vẫn là <b>cảm ứng điện từ</b>: khi các cực N, S của rôto lần lượt quét qua, từ thông qua mỗi cuộn dây stato biến thiên điều hoà.</p>
<p><b>Nguồn quay rôto:</b> tua-bin nước (thuỷ điện), tua-bin hơi (nhiệt điện, điện hạt nhân), tua-bin gió.</p>

<h3>2. Mở rộng: tần số máy phát nhiều cặp cực (Dạng 3)</h3>
<p style="color:#8a5a2a"><i>Phần mở rộng — đối chiếu mức yêu cầu của sách giáo khoa đang học.</i></p>
${keybox('Rôto có p cặp cực, quay n vòng/giây', `
<div class="fx"><b>f = n·p</b></div>
<p>Đề cho n theo <b>vòng/phút</b> thì phải đổi: n (vòng/s) = n (vòng/phút) / 60.</p>`)}
<p><b>Ví dụ.</b> Máy phát có rôto 4 cặp cực, quay 750 vòng/phút. Tính tần số dòng điện.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>n = 750/60 = 12,5 vòng/s</div>
<div>f = 12,5 · 4 = <b>50 Hz</b>.</div>
</div>
<p>Vì vậy máy thuỷ điện (tua-bin quay chậm) có rất nhiều cặp cực, còn máy nhiệt điện (tua-bin hơi quay nhanh 3000 vòng/phút) chỉ cần 1 cặp cực.</p>
<figure class="vl-fig">
  <canvas id="xc-c-fig" style="width:100%;aspect-ratio:560/240;display:block"></canvas>
  <figcaption><b>Hình 5.3a.</b> Rôto nhìn từ trên xuống — số cực theo thanh trượt p, quay cùng mô hình.</figcaption>
</figure>

${predict({
  q: 'Một máy phát có rôto 2 cặp cực. Muốn dòng điện có tần số 50 Hz thì rôto phải quay',
  options: ['3000 vòng/phút', '1500 vòng/phút', '750 vòng/phút', '25 vòng/phút'],
  answer: 'b', run: 'haicap',
  explain: 'n = f/p = 50/2 = 25 vòng/s = 25 · 60 = 1500 vòng/phút. Bẫy: quên đổi 25 vòng/s sang vòng/phút.',
})}

${tf({
  stem: 'Một máy phát điện xoay chiều trong nhà máy thuỷ điện.',
  items: [
    { s: 'Máy hoạt động dựa trên hiện tượng cảm ứng điện từ.', a: true, why: 'Từ thông qua cuộn dây stato biến thiên khi rôto quay → suất điện động cảm ứng.' },
    { s: 'Phần ứng của máy là nam châm điện gắn trên rôto.', a: false, why: 'Nam châm tạo từ trường là phần CẢM; phần ứng là các cuộn dây (ở stato).' },
    { s: 'Ở máy công suất lớn, cuộn dây thường đặt ở stato để không phải dẫn dòng lớn qua vành khuyên.', a: true, why: 'Cuộn dây đứng yên → nối thẳng ra ngoài.' },
    { s: '(Mở rộng) Rôto 4 cặp cực quay 750 vòng/phút cho dòng điện tần số 3000 Hz.', a: false, why: 'Phải đổi n = 750/60 = 12,5 vòng/s → f = 12,5·4 = 50 Hz.' },
  ],
})}

${shortAns([
  { q: '(Mở rộng) Rôto của một máy phát thuỷ điện có 24 cặp cực. Để tạo ra dòng điện 50 Hz, rôto phải quay bao nhiêu vòng/phút?', a: 125, tol: 0.001, unit: 'vòng/phút',
    why: 'n = f/p = 50/24 vòng/s → n = 50·60/24 = 125 vòng/phút.' },
])}

${teacher(`<p>Mô hình vẽ một máy một pha trục đứng (kiểu thuỷ điện); stato cắt bỏ nửa trước để thấy rôto, buồng tua-bin cắt nửa trước để thấy bánh xe công tác.
Rôto phát chậm ×${SLOW}; tần số kế và đồ thị e–t là số thật (0,1 s).</p>
<p>Công thức f = np được tài liệu đánh dấu cần đối chiếu mức yêu cầu → trang ghi rõ "Mở rộng".</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const S = 1.3, OZ = 0.18, rig = new THREE.Group();
  const W2 = (x, y, z) => Vc(x * S, y * S + B0 * (1 - S), z * S + OZ);
  const add = (o) => { rig.add(o); return o; };

  /* bệ bê tông + buồng tua-bin (cắt nửa trước) */
  const pad = add(rbox(1.5, 0.05, 1.3, 0.03, XC.conc)); pad.position.set(GX, B0, GZ);
  const casing = add(new THREE.Group()); casing.position.set(GX, B0 + 0.05, GZ);
  casing.add(halfLathe(ringProf(0.5, 0.6, 0, YT - B0 - 0.05), 0x6f7a80));
  const floor = disc(0.6, 0.04, 0x6f7a80, { seg: 40 }); casing.add(floor);
  const lid = halfLathe(ringProf(0.07, 0.6, YT - B0 - 0.09, YT - B0 - 0.05), 0x6f7a80); casing.add(lid);
  // HỒ CHỨA + ĐẬP (sau – trái): bể bê tông có nước, mặt nước gợn trôi về phía cửa nhận nước
  const RX0 = -1.62, RZ0 = -0.62, RW = 0.7, RD = 0.62, RH = 0.92;
  const wallR = (w, h, d, x, z) => { const o = add(rbox(w, h, d, 0.02, XC.conc)); o.position.set(x, B0, z); return o; };
  wallR(RW + 0.08, RH, 0.06, RX0, RZ0 - RD / 2);
  wallR(0.06, RH, RD, RX0 - RW / 2, RZ0);
  wallR(0.06, RH, RD, RX0 + RW / 2, RZ0);
  wallR(RW + 0.14, RH + 0.04, 0.12, RX0, RZ0 + RD / 2);      // thân đập phía trước
  const dLab = add(decal('HỒ CHỨA · ĐẬP', { h: 0.055, color: '#3a3f46', weight: 800 })); dLab.position.set(RX0, B0 + RH - 0.14, RZ0 + RD / 2 + 0.061);
  const lakeBody = add(rbox(RW - 0.04, RH - 0.12, RD - 0.04, 0.01, 0x3f86c4, { opacity: 0.45, crease: 0, edge: false, shadow: false })); lakeBody.position.set(RX0, B0 + 0.01, RZ0); lakeBody.material.depthWrite = false;
  const lake = waterSheet(RW - 0.06, RD - 0.06, { rep: 2.2, dir: [0, 1] }); lake.obj.position.set(RX0, B0 + RH - 0.1, RZ0); add(lake.obj);
  // ống áp lực TRONG SUỐT từ chân đập xuống buồng tua-bin — thấy nước chảy bên trong
  // ống ra khỏi mặt trước đập, đi ra phía trước rồi mới rẽ phải vào buồng tua-bin (không xuyên tường hồ)
  const pipeCurve = new THREE.CatmullRomCurve3([Vc(RX0 + 0.1, B0 + 0.3, RZ0 + RD / 2 + 0.06), Vc(RX0 + 0.12, 0.33, GZ + 0.02), Vc(GX - 0.62, 0.29, GZ + 0.0), Vc(GX - 0.45, 0.26, GZ - 0.22), Vc(GX - 0.25, 0.25, GZ - 0.4)]);
  const pipe = add(solid(new THREE.TubeGeometry(pipeCurve, 64, 0.1, 18), P.acrylic, { opacity: 0.25, crease: 0, edge: false, shadow: false, side: THREE.DoubleSide })); pipe.material.depthWrite = false; pipe.renderOrder = 4;
  // van chặn trên ống: thân van + vô lăng đỏ (quay khi đóng/mở)
  const vp = pipeCurve.getPointAt(0.42);   // van ở đoạn ống trống trước đập (bản đầu đè lên tường hồ)
  const vBody = add(disc(0.13, 0.12, 0x6b7378, { seg: 20, y0: -0.06 })); vBody.position.copy(vp);
  const wheel = new THREE.Group(); wheel.position.copy(vp).add(Vc(0, 0.24, 0)); add(wheel);
  const stem = disc(0.015, 0.18, P.steel, { seg: 8, crease: 0 }); stem.position.y = -0.2; wheel.add(stem);
  wheel.add(solid(new THREE.TorusGeometry(0.09, 0.014, 8, 24).rotateX(Math.PI / 2), 0xc8553d, { crease: 0 }));
  [0, 1].forEach((i) => { const sp = rbox(0.17, 0.012, 0.012, 0.004, 0xc8553d, { crease: 0, edge: false }); sp.rotation.y = (i * Math.PI) / 2; sp.position.y = -0.006; wheel.add(sp); });
  const wPipe = flowWater(pipeCurve, 0.075, { rep: 5 }); add(wPipe.obj);
  // nước xoáy trong buồng tua-bin (xoắn nhỏ dần về tâm)
  const swirl = []; for (let i = 0; i <= 40; i++) { const a = -Math.PI * 0.62 - (i / 40) * Math.PI * 2.4, r = 0.45 - i * 0.008; swirl.push(Vc(GX + r * Math.cos(a), 0.24 - i * 0.002, GZ + r * Math.sin(a))); }
  const wSwirl = flowWater(new THREE.CatmullRomCurve3([pipeCurve.getPointAt(1), ...swirl]), 0.05, { rep: 6, opacity: 0.8 }); add(wSwirl.obj);
  // ống hút + kênh xả hở phía trước: nước ra khỏi tua-bin chảy về hạ lưu
  const outCurve = new THREE.CatmullRomCurve3([Vc(GX + 0.05, 0.13, GZ + 0.05), Vc(GX + 0.25, 0.12, GZ + 0.35), Vc(GX + 0.45, 0.11, GZ + 0.62)]);
  add(solid(new THREE.TubeGeometry(outCurve, 32, 0.085, 14), 0x7d858d, { crease: 0 }));
  const CHX = GX + 0.62, CHZ0 = GZ + 0.62, CHZ1 = 1.33, CHW = 0.34;
  const chFloor = add(rbox(CHW + 0.1, 0.03, CHZ1 - CHZ0, 0.01, XC.conc, { crease: 0 })); chFloor.position.set(CHX, B0, (CHZ0 + CHZ1) / 2);
  [-1, 1].forEach((s) => { const w = add(rbox(0.05, 0.1, CHZ1 - CHZ0, 0.01, XC.conc)); w.position.set(CHX + s * (CHW / 2 + 0.025), B0, (CHZ0 + CHZ1) / 2); });
  const wOut = flowWater(new THREE.CatmullRomCurve3([outCurve.getPointAt(0), outCurve.getPointAt(0.5), outCurve.getPointAt(1), Vc(CHX, 0.12, CHZ0 + 0.05)]), 0.06, { rep: 6, opacity: 0.75 }); add(wOut.obj);
  const chan = waterSheet(CHW, CHZ1 - CHZ0 - 0.04, { rep: 3, dir: [0, -1] }); chan.obj.position.set(CHX, B0 + 0.075, (CHZ0 + CHZ1) / 2); add(chan.obj);
  // bọt trắng ở đầu kênh (chỗ nước ra) — nổi lên, trôi theo dòng rồi tan
  const foam = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); m.userData.k = i / 7; add(m); return m; });
  let flowOn = true;
  const water = {
    set(v) { flowOn = v; },
    update(dt, sp) {
      const s = flowOn ? sp : 0;
      lake.update(dt, s * 0.15); wPipe.update(dt, s * 1.2); wSwirl.update(dt, s * 1.6); wOut.update(dt, s); chan.update(dt, s * 0.5);
      wheel.rotation.y += ((flowOn ? 0 : Math.PI * 3) - wheel.rotation.y) * Math.min(1, dt * 2);
      foam.forEach((m) => { m.userData.k = (m.userData.k + dt * 0.8) % 1; const k = m.userData.k; m.position.set(CHX + Math.sin(m.id * 3.1) * CHW * 0.35, B0 + 0.08 + k * 0.03, CHZ0 + 0.08 + k * 0.3); m.scale.setScalar(0.6 + k); m.material.opacity = flowOn ? 0.75 * (1 - k) : 0; });
    },
  };

  /* trục + bánh xe công tác + rôto */
  const rot = new THREE.Group(); rot.position.set(GX, 0, GZ); add(rot);
  const shaft = disc(0.04, 1.32, P.steel, { seg: 16, crease: 0 }); shaft.position.y = B0 + 0.1; rot.add(shaft);
  const hub = disc(0.12, 0.14, 0x9aa1a8, { seg: 24 }); hub.position.y = 0.16; rot.add(hub);
  for (let k = 0; k < 9; k++) {
    const bl = rbox(0.3, 0.12, 0.03, 0.012, 0xb08d3e, { crease: 0 }); const a = (k / 9) * Math.PI * 2;
    bl.position.set(0.25 * Math.cos(a), 0.17, 0.25 * Math.sin(a)); bl.rotation.y = -a + 0.5; rot.add(bl);
  }
  /* sàn máy phát: ba cột phía sau + vành sàn (cắt nửa trước) */
  [[-0.62, -0.25], [0.62, -0.25], [0, -0.68]].forEach(([dx, dz]) => { const c = add(rbox(0.14, YS - B0 - 0.05, 0.14, 0.03, XC.conc)); c.position.set(GX + dx, B0 + 0.05, GZ + dz); });
  const deck = add(halfLathe(ringProf(0.15, 0.78, YS - 0.05, YS), XC.conc)); deck.position.set(GX, 0, GZ);
  // stato: vỏ thép cắt nửa trước + cuộn dây ở nửa sau
  const stator = add(halfLathe(ringProf(0.52, 0.66, YS, YS + 0.46), P.yoke)); stator.position.set(GX, 0, GZ);
  const coils = [];
  for (let k = 0; k < 8; k++) {
    const a = Math.PI + ((k + 0.5) / 8) * Math.PI;        // nửa sau (z < 0)
    const c = rbox(0.13, 0.4, 0.07, 0.02, P.copper); c.position.set(GX + 0.47 * Math.cos(a), YS + 0.03, GZ + 0.47 * Math.sin(a)); c.rotation.y = -a + Math.PI / 2; add(c); coils.push(c);
  }
  const sl = add(flatText('STATO', { h: 0.07, color: '#e3e6ea', weight: 800 })); sl.position.set(GX, YS + 0.462, GZ - 0.59);
  const rotorG = new THREE.Group(); rotorG.position.y = YS + 0.04; rot.add(rotorG);
  function buildRotor(p) {
    rotorG.clear();
    rotorG.add(disc(0.22, 0.38, 0x7d858d, { seg: 32 }));
    for (let k = 0; k < 2 * p; k++) {
      const a = (k * Math.PI) / p, n = k % 2 === 0;
      const g = new THREE.Group(); g.rotation.y = -a;
      const pole = rbox(0.17, 0.36, Math.min(0.2, 1.1 / p), 0.03, n ? P.npole : P.spole); pole.position.set(0.3, 0.01, 0); g.add(pole);
      const wnd = rbox(0.07, 0.3, Math.min(0.2, 1.1 / p) + 0.04, 0.02, P.copper); wnd.position.set(0.23, 0.04, 0); g.add(wnd);
      const t = flatText(n ? 'N' : 'S', { h: 0.09, color: '#ffffff' }); t.position.set(0.31, 0.375, 0); t.rotation.z = a; g.add(t);
      rotorG.add(g);
    }
  }
  /* cáp ra từ stato → tần số kế */
  add(routeWire([Vc(GX + 0.45, YS + 0.3, GZ - 0.45), Vc(GX + 0.75, YS + 0.3, GZ - 0.45), Vc(GX + 0.75, Y0, GZ - 0.45), Vc(0.95, Y0, GZ - 0.45), Vc(0.95, Y0, -0.35)], 0x2a2a2e, { r: 0.028 }));
  const meter = add(rbox(1.0, 0.5, 0.5, 0.05, XC.cream)); meter.position.set(1.4, B0, -0.55);
  const lF = lcdPlate(0.62, 0.16), lN = lcdPlate(0.62, 0.12); lF.position.set(1.4, B0 + 0.36, -0.299); lN.position.set(1.4, B0 + 0.19, -0.299); add(lF); add(lN);
  const ml = add(decal('TẦN SỐ KẾ · TỐC ĐỘ RÔTO', { h: 0.035, color: '#5a5e64', weight: 800 })); ml.position.set(1.4, B0 + 0.07, -0.299);
  const leds = ledPair(); leds.obj.position.set(1.4, B0, 0.15); add(leds.obj);
  add(routeWire([Vc(1.2, B0 + 0.05, -0.3), Vc(1.2, Y0, -0.2), Vc(1.2, Y0, 0.0)], 0x2a2a2e, { r: 0.012 }));
  add(routeWire([Vc(1.6, B0 + 0.05, -0.3), Vc(1.6, Y0, -0.2), Vc(1.6, Y0, 0.0)], 0x2a2a2e, { r: 0.012 }));

  rig.scale.setScalar(S); rig.position.set(0, B0 * (1 - S), OZ);
  ctx.add(rig);
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 0.1, tFmt: (v) => fix(v, 2), title: 'Suất điện động một cuộn dây stato (thời gian thật)', rows: [{ name: 'e', unit: 'tương đối', yMin: -1.2, yMax: 1.2, color: 0xa0602a }] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let p = DE.p, rpm = DE.rpm, run = true, th = 0, tau = 0, busy = false, lastFig = -1;
  const fig = ctx.page.querySelector('#xc-c-fig');
  const redraw = () => { if (fig) drawFig(fig, p, th); };
  function readouts() { lF.show(`f = ${fix(genFreq(rpm, p), 1)} Hz`); lN.show(`${rpm} vòng/phút · p = ${p}`); }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (run) {
      const nS = rpm / 60;
      th += (2 * Math.PI * nS * dt) / SLOW; tau += dt / SLOW;
      if (tau > 0.1) { tau = 0; chart.reset(); }
      chart.push(tau, [Math.sin(2 * Math.PI * genFreq(rpm, p) * tau)]); chart.cursor(tau);
    }
    water.update(dt, 0.35 + rpm / 2500);
    rot.rotation.y = th;
    const e = run ? Math.sin(p * th) : 0;
    leds.set(e, 1);
    const fd = Math.round(th * 20); if (fd !== lastFig) { lastFig = fd; redraw(); }
    chart.flush();
  });
  water.set(true);
  const status = (h, t) => ctx.status(`<div class="st-op">${h}</div>${t}`);
  function info() { readouts(); status(`f = n·p = ${fix(rpm / 60, 2)} · ${p} = ${fix(genFreq(rpm, p), 1)} Hz`, `Rôto ${p} cặp cực quay ${rpm} vòng/phút = ${fix(rpm / 60, 2)} vòng/s. Mỗi vòng quay, cuộn dây stato gặp ${p} cực N và ${p} cực S → ${p} chu kì. Rôto phát chậm ×${SLOW}.`); }
  let waterAudio;
  const flowRate = () => Math.min(1, 0.35 + rpm / 2500);
  const meterTone = () => sfx.pitchOf(genFreq(rpm, p) / 200, { vol: 0.5 });
  const sp = rangeCtl({ label: 'p', min: 1, max: 4, step: 1, value: p, unit: 'cặp cực', onInput: (v) => { p = v; buildRotor(p); tau = 0; chart.reset(); info(); redraw(); if (run) meterTone(); } });
  const sr = rangeCtl({ label: 'n', min: 300, max: 3000, step: 50, value: rpm, unit: 'vòng/phút', onInput: (v) => { rpm = v; waterAudio?.rate(flowRate()); tau = 0; chart.reset(); info(); if (run) meterTone(); } });
  const look = (hold = 4000) => shot(ctx, W2(GX, YS + 0.2, GZ + 0.1), { zoom: 0.55, hold });
  async function go(fn) { if (busy) return; busy = true; try { await fn(); } finally { busy = false; } }
  let runBtn;
  const btns = ctx.controls([
    { label: ic('stop', 'Đóng van nước'), onClick: () => { run = !run; sfx.latch({ vol: 0.45 }); if (run) waterAudio = loop(ctx, 'water', { rate: flowRate(), vol: 0.35 }); else waterAudio?.stop(); water.set(run); runBtn.innerHTML = run ? ic('stop', 'Đóng van nước') : ic('play', 'Mở van nước'); if (run) { look(); info(); } else status('Đã đóng van: tua-bin và rôto dừng', 'Rôto đứng yên → từ thông qua cuộn dây stato không đổi → không có suất điện động.'); } },
    { label: ic('target', 'Như đề: 4 cặp cực, 750 vòng/phút'), primary: true, onClick: () => go(async () => {
      p = DE.p; rpm = DE.rpm; sp.set(p); sr.set(rpm); buildRotor(p); run = true; water.set(true); runBtn.innerHTML = ic('stop', 'Đóng van nước');
      waterAudio?.stop();
      waterAudio = loop(ctx, 'water', { rate: flowRate(), vol: 0.35 });
      tau = 0; chart.reset(); look(5000); info(); meterTone();
      ctx.info('Như đề (Dạng 3 — mở rộng)', 'n = 750/60 = 12,5 vòng/s; f = n·p = 12,5 · 4 = <b>50 Hz</b>. Tần số kế chỉ 50,0 Hz; đồ thị 0,1 s có đúng 5 chu kì.');
      await ctx.sleep(500);
    }) },
    sp, sr,
  ]);
  runBtn = btns[0];
  ctx.runs.haicap = () => go(async () => {
    p = 2; sp.set(2); buildRotor(2); run = true; water.set(true); runBtn.innerHTML = ic('stop', 'Đóng van nước'); look(8000);
    waterAudio?.stop();
    waterAudio = loop(ctx, 'water', { rate: flowRate(), vol: 0.35 });
    for (const v of [750, 1000, 1250, 1500]) { rpm = v; waterAudio?.rate(flowRate()); if (run) meterTone(); sr.set(v); tau = 0; chart.reset(); info(); await ctx.sleep(1200); if (!ctx.alive) return; }
    ctx.info('Kiểm tra', 'p = 2: tăng dần n, tần số kế chỉ <b>50,0 Hz</b> khi n = <b>1500 vòng/phút</b> (= 25 vòng/s · 2 = 50 Hz).');
  });
  buildRotor(p); info(); redraw();
  wireShort(ctx.page);
  status('Máy phát thuỷ điện: nước quay tua-bin, tua-bin quay rôto', 'Rôto (nam châm điện, phần cảm) quay bên trong stato (cuộn dây, phần ứng) — stato cắt nửa trước để nhìn vào trong. Kéo p và n, đọc tần số kế.');
}

export const page53 = {
  title: 'Máy phát trong nhà máy điện',
  caption: ['Hình 5.3. Máy phát thuỷ điện nhiều cặp cực (mở rộng)', 'Như đề: 4 cặp cực, 750 vòng/phút → 50 Hz; kéo p, n'],
  html,
  scene,
};
