// Chương 6 · trang 6.11: tia X (Rơn-ghen) và tia gamma — nguồn phát, ứng dụng, nguy hiểm (Dạng 6).
// Trạm A: máy chụp X-quang — ống tia X cắt nửa trước (catốt có sợi đốt, chùm electron xanh, anốt đĩa vonfram), chùm tia X (vàng) chiếu qua bàn tay xuống tấm phim;
//         ảnh trên phim hiện dần: xương sáng (hấp thụ nhiều tia X), mô mềm mờ. Bộ cao áp, tấm chắn chì có biển cảnh báo.
// Trạm B: máy soi hành lí — băng chuyền, đường hầm có rèm chì, màn hình hiện ảnh tia X của vali (vật kim loại sẫm, quần áo mờ).
// Trạm C: xạ trị bằng tia gamma — giàn quay quanh bệnh nhân, chùm gamma từ nhiều hướng hội tụ vào khối u; khối u nhỏ dần, liều tăng.
import { sfx as fx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, solid, rodX, decal, lcdPlate, glow, tagPill, flatHand, halfLathe, ringProf, shot } from './mem-kit.js';
import { SD, person, screenMesh, panelMesh } from './sd-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;

/** Biển cảnh báo bức xạ (hình ba cánh) vẽ canvas. */
function trefoil(g, cx, cy, R) {
  g.fillStyle = '#e8b830'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = '#1a1a1a';
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R * 0.82, a - Math.PI / 6, a + Math.PI / 6); g.closePath(); g.fill(); }
  g.fillStyle = '#e8b830'; g.beginPath(); g.arc(cx, cy, R * 0.26, 0, 7); g.fill();
  g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(cx, cy, R * 0.16, 0, 7); g.fill();
}

const html = `
<p class="lead">Ở đầu ngắn nhất của thang sóng điện từ là <b>tia X</b> và <b>tia gamma</b>. Bước sóng cực ngắn, năng lượng lớn nên chúng <b>đâm xuyên rất mạnh</b>: đi xuyên qua cơ thể, qua vali, nhưng cũng rất nguy hiểm.</p>

<h3>1. Tia X (Rơn-ghen), khoảng 10⁻¹¹ – 10⁻⁸ m</h3>
<ul>
  <li><b>Nguồn phát:</b> ống tia X — <b>electron tốc độ cao đập vào bia kim loại</b> (anốt) thì phát ra tia X.</li>
  <li><b>Ứng dụng:</b> <b>chụp X-quang</b>, chiếu chụp hành lí ở sân bay, kiểm tra khuyết tật bên trong vật đúc.</li>
  <li><b>Tính chất:</b> đâm xuyên mạnh, làm ion hoá chất khí, <b>nguy hiểm</b> cho cơ thể nếu tiếp xúc nhiều.</li>
</ul>
<p><b>Chụp X-quang:</b> tia X đi qua <b>mô mềm</b> dễ dàng nhưng bị <b>xương</b> (chứa canxi) hấp thụ nhiều hơn → chỗ có xương ít tia X tới phim hơn nên <b>bóng xương hiện lên trên phim</b> (trạm A).</p>

<h3>2. Tia gamma, dưới khoảng 10⁻¹¹ m</h3>
<ul>
  <li><b>Nguồn phát:</b> hạt nhân phóng xạ, phản ứng hạt nhân.</li>
  <li><b>Ứng dụng:</b> <b>xạ trị ung thư</b>, khử trùng dụng cụ y tế, chiếu xạ thực phẩm.</li>
  <li><b>Tính chất:</b> đâm xuyên <b>mạnh nhất</b> trong thang sóng điện từ, <b>rất nguy hiểm</b>.</li>
</ul>
<p>Trong xạ trị, chùm tia gamma được chiếu từ nhiều hướng nhưng đều hội tụ vào khối u. Nhờ vậy khối u nhận liều lớn nhất, còn mô lành mỗi chỗ chỉ nhận một phần nhỏ (trạm C).</p>
${keybox('Ghi nhớ', `
<p><b>Tia X</b>: ống tia X; chụp X-quang, soi hành lí, kiểm tra vật đúc; đâm xuyên mạnh, ion hoá, nguy hiểm.</p>
<p><b>Tia gamma</b>: hạt nhân phóng xạ; xạ trị, khử trùng, chiếu xạ thực phẩm; đâm xuyên mạnh nhất.</p>`)}
<p><b>Bẫy hay gặp:</b> cho rằng chụp X-quang dùng tia tử ngoại hay tia gamma; cho rằng tia X bị xương "phản xạ" lên phim. Thật ra tia X bị xương <b>hấp thụ</b> nhiều hơn mô mềm.</p>

${predict({
  q: 'Trên phim X-quang, vì sao vùng xương hiện rõ khác hẳn vùng thịt?',
  options: ['Xương phát ra tia X', 'Xương hấp thụ tia X nhiều hơn mô mềm', 'Xương phản xạ tia X lên phim', 'Mô mềm hấp thụ tia X nhiều hơn xương'],
  answer: 'b', run: 'chup',
  explain: 'Tia X đi qua mô mềm dễ dàng nhưng bị xương (chứa canxi) hấp thụ nhiều hơn, nên phía sau xương phim nhận ít tia X — bóng xương hiện lên.',
})}

${tf({
  stem: 'Về tia X và tia gamma:',
  items: [
    { s: 'Tia X được tạo ra khi electron tốc độ cao đập vào bia kim loại.', a: true, why: 'Đó là cách ống tia X hoạt động.' },
    { s: 'Tia gamma có bước sóng dài hơn tia X.', a: false, why: 'Tia gamma có bước sóng ngắn nhất (dưới khoảng 10⁻¹¹ m).' },
    { s: 'Máy soi hành lí ở sân bay dùng tia X.', a: true, why: 'Tia X đâm xuyên qua vali; vật kim loại hấp thụ nhiều hiện rõ trên màn hình.' },
    { s: 'Vì đâm xuyên mạnh nên tia X và tia gamma hoàn toàn vô hại với cơ thể.', a: false, why: 'Chúng làm ion hoá, rất nguy hiểm; phải dùng che chắn (tấm chì) và hạn chế tiếp xúc.' },
  ],
})}

${teacher(`<p>Ảnh trên phim, trên màn hình máy soi là hình vẽ minh hoạ (không phải ảnh y khoa thật). Tia X, tia gamma không nhìn thấy được; mô hình tô màu vàng – xanh để thấy đường đi.
Liều xạ trị và tốc độ thu nhỏ khối u là minh hoạ định tính.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group() };

  /* ===== Trạm A: chụp X-quang ===== */
  const A = G.A;
  const TX = -0.35, TZ = 0.35, TY = B0 + 0.55;          // mặt bàn chụp
  const table = new THREE.Group(); table.position.set(TX, B0, TZ); A.add(table);
  const ttop = rbox(1.5, 0.08, 0.95, 0.03, 0xd9d4c8); ttop.position.y = 0.47; table.add(ttop);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = rbox(0.07, 0.47, 0.07, 0.02, 0x8d949b); l.position.set(sx * 0.65, 0, sz * 0.38); table.add(l); });
  // tấm phim (cassette) + ảnh hiện dần
  const cas = rbox(0.95, 0.04, 0.62, 0.02, 0x2e3237); cas.position.set(0, 0.55, 0); table.add(cas);
  const film = screenMesh(0.88, 0.56, 560); film.rotation.x = -Math.PI / 2; film.position.set(0, 0.592, 0); table.add(film);
  // bàn tay đặt úp trên phim (ngón hướng +x)
  const hand = flatHand(false); hand.rotation.x = Math.PI; hand.scale.setScalar(1.25); hand.position.set(-0.18, 0.66, 0.0); table.add(hand);
  const sleeve = disc(0.2, 0.5, 0x4f7cac, { seg: 22 }); sleeve.rotation.z = Math.PI / 2; sleeve.position.set(-0.45, 0.66, 0.0); table.add(sleeve);
  // trụ + cần + đầu ống tia X phía trên tay
  const col = disc(0.05, 1.95, 0x8d949b, { seg: 16 }); col.position.set(TX - 0.4, B0, TZ - 0.75); A.add(col);
  const colBase = rbox(0.5, 0.08, 0.5, 0.03, 0x5d636b); colBase.position.set(TX - 0.4, B0, TZ - 0.75); A.add(colBase);
  const armA = rbox(0.12, 0.1, 0.78, 0.03, 0x8d949b); armA.position.set(TX - 0.4, B0 + 1.78, TZ - 0.35); A.add(armA);
  const HY = B0 + 1.55, HX = TX - 0.05, HZ = TZ;
  const head = new THREE.Group(); head.position.set(HX, HY, HZ); A.add(head);
  const housing = halfLathe(ringProf(0.19, 0.21, -0.5, 0.5), 0xe7e1d2); housing.rotation.z = -Math.PI / 2; head.add(housing);
  [-0.5, 0.5].forEach((x) => { const cap = disc(0.21, 0.04, 0xd9d4c8, { seg: 32, y0: -0.02 }); cap.rotation.z = Math.PI / 2; cap.position.x = x; head.add(cap); });
  const env = solid(new THREE.CapsuleGeometry(0.12, 0.6, 8, 24).rotateZ(Math.PI / 2), 0xc9dde4, { opacity: 0.3, crease: 0, shadow: false }); env.material.depthWrite = false; env.renderOrder = 6; head.add(env);
  // catốt: chụp hội tụ + sợi đốt xoắn (trái); anốt: đĩa vonfram nghiêng trên trục (phải)
  const cup = disc(0.05, 0.06, 0x8d949b, { seg: 18, y0: -0.03 }); cup.rotation.z = -Math.PI / 2; cup.position.x = -0.27; head.add(cup);
  const filPts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; filPts.push(Vc(-0.235, 0.012 * Math.cos(u * Math.PI * 8), -0.03 + 0.06 * u)); }
  const filMat = new THREE.MeshBasicMaterial({ color: 0x5a4a3a });
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(filPts), 60, 0.004, 6), filMat); head.add(fil);
  const filGlow = glow('#ffb46a', 0.2); filGlow.position.set(-0.23, 0, 0); head.add(filGlow);
  const cLead = rodX(0.25, 0.012, 0x8d949b); cLead.position.x = -0.4; head.add(cLead);
  const anode = disc(0.1, 0.03, 0x6f767e, { seg: 32, y0: -0.015 }); anode.rotation.z = Math.PI / 2 - 0.35; anode.position.x = 0.2; head.add(anode);
  const aShaft = rodX(0.28, 0.02, 0xc06a35); aShaft.position.x = 0.36; head.add(aShaft);
  const target = glow('#fff2b0', 0.25); target.position.set(0.18, -0.06, 0); head.add(target);
  // chùm electron: catốt → anốt
  const eLine = new THREE.LineCurve3(Vc(-0.21, 0, 0), Vc(0.17, -0.04, 0));
  const eDots = currentDots(eLine, 8, SD.electron); head.add(eDots.obj);
  // cửa sổ + bộ khu trú phía dưới
  const coll = rbox(0.22, 0.14, 0.22, 0.02, 0x5d636b); coll.position.set(0.15, -0.36, 0); head.add(coll);
  // chùm tia X (nón vàng mờ) từ anốt xuống phim
  const beamH = HY - 0.22 - (B0 + 0.6);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.42, beamH, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xf2d36a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.set(HX + 0.15, HY - 0.22 - beamH / 2, HZ); beam.renderOrder = 7; A.add(beam);
  // bộ cao áp phía sau – trái + cáp
  const hv = new THREE.Group(); hv.position.set(-1.95, B0, -0.55); A.add(hv);
  hv.add(rbox(0.8, 0.6, 0.55, 0.04, 0xd9d4c8));
  const hvPan = panelMesh(0.74, 0.5, 600, (g, w, h) => { g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3e44'; g.font = '800 44px "Be Vietnam Pro"'; g.fillText('BỘ CAO ÁP', 26, 60); trefoil(g, w - 70, 60, 40); });
  hvPan.position.set(0, 0.3, 0.278); hv.add(hvPan);
  const hvL = lcdPlate(0.5, 0.13); hvL.position.set(-0.08, 0.27, 0.283); hv.add(hvL); hvL.show('0 kV');
  const cable = new THREE.CurvePath(); const cw = [Vc(-1.55, B0 + 0.2, -0.55), Vc(TX - 0.4, B0 + 0.05, -0.55), Vc(TX - 0.4, B0 + 0.05, TZ - 0.6), Vc(TX - 0.37, B0 + 1.7, TZ - 0.6), Vc(HX - 0.5, HY, HZ - 0.1)];
  for (let i = 0; i < cw.length - 1; i++) cable.add(new THREE.LineCurve3(cw[i], cw[i + 1]));
  A.add(solid(new THREE.TubeGeometry(cable, 90, 0.022, 8), 0x2a2a2e, { crease: 0 }));
  // tấm chắn chì có biển cảnh báo (bên phải)
  const scr = new THREE.Group(); scr.position.set(1.75, B0, 0.1); scr.rotation.y = -0.35; A.add(scr);
  [-0.35, 0.35].forEach((x) => { const f = rbox(0.1, 0.05, 0.5, 0.02, 0x5d636b); f.position.set(x, 0, 0); scr.add(f); });
  scr.add(Object.assign(rbox(0.9, 1.45, 0.08, 0.03, 0x6f7378), {}));
  scr.children[2].position.y = 0.05;
  const sign = panelMesh(0.7, 0.62, 400, (g, w, h) => { g.fillStyle = '#f2d36a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1a1a1a'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); trefoil(g, w / 2, h * 0.42, 110); g.fillStyle = '#1a1a1a'; g.font = '800 40px "Be Vietnam Pro"'; g.textAlign = 'center'; g.fillText('BỨC XẠ TIA X', w / 2, h - 34); });
  sign.position.set(0, 1.05, 0.045); scr.add(sign);
  const tagA = tagPill('Tấm chì chắn tia X', Vc(1.75, 1.9, 0.3), Vc(1.7, B0 + 1.45, 0.15), { h: 0.11 }); A.add(tagA.obj);
  function paintFilm(k) {
    film.paint((g, W, H) => {
      g.fillStyle = '#121418'; g.fillRect(0, 0, W, H);
      if (k <= 0) return;
      g.save(); g.globalAlpha = Math.min(1, k);
      // bàn tay nằm ngang, ngón hướng phải: mô mềm mờ, xương sáng
      const cx = W * 0.4, cy = H * 0.5;
      g.fillStyle = 'rgba(120,135,150,0.55)';
      g.beginPath(); g.roundRect(cx - 150, cy - 95, 170, 190, 50); g.fill();
      [[-66, 175, 34], [-22, 205, 34], [22, 195, 34], [62, 160, 30]].forEach(([dy, L, w]) => { g.beginPath(); g.roundRect(cx + 10, cy + dy - w / 2, L, w, w / 2); g.fill(); });
      g.beginPath(); g.ellipse(cx - 40, cy + 120, 95, 30, -0.5, 0, 7); g.fill();
      g.beginPath(); g.roundRect(cx - 330, cy - 70, 190, 140, 40); g.fill();
      g.fillStyle = '#e9eef2'; g.strokeStyle = '#e9eef2'; g.lineCap = 'round';
      // xương cẳng tay, xương cổ tay, xương bàn, đốt ngón
      g.lineWidth = 26; [[-30], [30]].forEach(([d]) => { g.beginPath(); g.moveTo(cx - 330, cy + d); g.lineTo(cx - 175, cy + d * 0.8); g.stroke(); });
      for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(cx - 150 + (i % 4) * 22, cy - 40 + Math.floor(i / 4) * 40 + (i % 2) * 8, 12, 0, 7); g.fill(); }
      [[-66, 3, 0.8], [-22, 3, 1], [22, 3, 0.95], [62, 3, 0.8]].forEach(([dy, n, s]) => {
        g.lineWidth = 16; g.beginPath(); g.moveTo(cx - 95, cy + dy * 0.7); g.lineTo(cx + 5, cy + dy); g.stroke();
        let x = cx + 14; [62, 46, 34].slice(0, n).forEach((L) => { L *= s; g.lineWidth = 13; g.beginPath(); g.moveTo(x, cy + dy); g.lineTo(x + L, cy + dy); g.stroke(); x += L + 9; });
      });
      g.lineWidth = 16; g.beginPath(); g.moveTo(cx - 105, cy + 55); g.lineTo(cx - 55, cy + 110); g.stroke(); g.lineWidth = 13; g.beginPath(); g.moveTo(cx - 45, cy + 120); g.lineTo(cx + 5, cy + 150); g.stroke();
      g.restore();
      g.fillStyle = 'rgba(233,238,242,0.8)'; g.font = '600 20px "JetBrains Mono"'; g.fillText('PHIM X-QUANG', 14, 26);
    }, `${Math.round(k * 20)}`);
  }

  /* ===== Trạm B: máy soi hành lí ===== */
  const Bg = G.B;
  const BX0 = -2.4, BX1 = 1.5, BY = B0 + 0.45, BZ = 0.15;
  // băng chuyền: khung, mặt băng, con lăn hai đầu, chân
  const belt = rbox(BX1 - BX0, 0.06, 0.7, 0.03, 0x2e3237); belt.position.set((BX0 + BX1) / 2, BY - 0.06, BZ); Bg.add(belt);
  [BX0 + 0.05, BX1 - 0.05].forEach((x) => { const r = rodX(0.06, 0.06, 0x8d949b); r.rotation.y = Math.PI / 2; r.position.set(x, BY - 0.03, BZ); Bg.add(r); });
  for (let x = BX0 + 0.3; x < BX1; x += 0.6) [-0.3, 0.3].forEach((dz) => { const l = rbox(0.06, BY - 0.06 - B0, 0.06, 0.02, 0x8d949b); l.position.set(x, B0, BZ + dz); Bg.add(l); });
  const stripes = []; for (let i = 0; i < 14; i++) { const s = rbox(0.02, 0.004, 0.66, 0.002, 0x4a4f57, { crease: 0, edge: false, shadow: false }); s.position.set(BX0 + i * 0.28, BY, BZ); Bg.add(s); stripes.push(s); }
  // đường hầm máy soi
  const tun = new THREE.Group(); tun.position.set(-0.4, B0, BZ); Bg.add(tun);
  const TW = 1.3;
  [[TW, 0.42, 0.9, 0, 1.08 - 0.42 + BY - B0 - 0.6], [TW, 0.12, 0.08, 0, BY - B0 + 0.62]].length;
  const roofT = rbox(TW, 0.4, 0.95, 0.05, 0xd9d4c8); roofT.position.y = BY - B0 + 0.62; tun.add(roofT);
  [-1, 1].forEach((s) => { const w = rbox(TW, BY - B0 + 0.62, 0.12, 0.03, 0xd9d4c8); w.position.set(0, 0, s * 0.42); tun.add(w); });
  const baseT = rbox(TW, BY - B0 - 0.1, 0.95, 0.03, 0xc9c4b8); tun.add(baseT);
  // rèm chì hai đầu
  [-1, 1].forEach((s) => { for (let i = 0; i < 8; i++) { const c = rbox(0.015, 0.5, 0.085, 0.006, 0x5d636b, { crease: 0 }); c.position.set(s * (TW / 2 + 0.01), BY - B0 + 0.1, -0.31 + i * 0.088); tun.add(c); } });
  const tLab = panelMesh(1.1, 0.3, 700, (g, w, h) => { g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3e44'; g.font = '800 52px "Be Vietnam Pro"'; g.fillText('MÁY SOI HÀNH LÍ', 30, 80); trefoil(g, w - 70, h / 2, 55); g.font = '600 38px "Be Vietnam Pro"'; g.fillText('tia X', 30, 140); });
  tLab.position.set(0, BY - B0 + 0.82, 0.478); tun.add(tLab);
  const fan = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.6), new THREE.MeshBasicMaterial({ color: 0xf2d36a, transparent: true, opacity: 0, depthWrite: false })); fan.position.set(-0.4, BY + 0.3, BZ + 0.47); Bg.add(fan);
  // vali
  const suit = new THREE.Group(); Bg.add(suit);
  suit.add(rbox(0.7, 0.42, 0.5, 0.06, 0x8a4a3a));
  const hdl = rbox(0.24, 0.05, 0.05, 0.02, 0x2a2d33); hdl.position.set(0, 0.42, 0); suit.add(hdl);
  [-0.22, 0, 0.22].forEach((x) => { const r = rbox(0.02, 0.43, 0.51, 0.01, 0x6b3a2e, { crease: 0 }); r.position.x = x; suit.add(r); });
  // màn hình máy soi trên chân đứng (phải)
  const mon = new THREE.Group(); mon.position.set(1.95, B0, -0.35); mon.rotation.y = -0.35; Bg.add(mon);
  mon.add(rbox(0.4, 0.05, 0.35, 0.02, 0x2e3237));
  const mPole = disc(0.03, 0.95, 0x5d636b, { seg: 12 }); mon.add(mPole);
  const mBody = rbox(1.0, 0.68, 0.06, 0.03, 0x2a2d33); mBody.position.y = 0.95; mon.add(mBody);
  const mScr = screenMesh(0.92, 0.6, 600); mScr.position.set(0, 1.29, 0.032); mon.add(mScr);
  function paintScan(k, inside) {
    mScr.paint((g, W, H) => {
      g.fillStyle = '#d8dee6'; g.fillRect(0, 0, W, H);
      if (inside) {
        const x0 = W * (0.05 + 0.6 * (1 - k)), w = W * 0.62, y0 = H * 0.2, h = H * 0.62;
        g.save(); g.beginPath(); g.rect(0, 0, W * Math.min(1, 0.1 + k), H); g.clip();
        g.fillStyle = 'rgba(214,160,90,0.55)'; g.strokeStyle = '#6b4a2e'; g.lineWidth = 6; g.beginPath(); g.roundRect(x0, y0, w, h, 20); g.fill(); g.stroke();
        g.fillStyle = 'rgba(240,190,120,0.6)'; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x0 + 70 + i * 80, y0 + 90 + (i % 2) * 70, 60, 34, 0.3 * i, 0, 7); g.fill(); }
        g.fillStyle = '#24476e'; g.fillRect(x0 + w * 0.5, y0 + 26, w * 0.4, h * 0.42);           // máy tính xách tay
        g.fillStyle = '#1e3a5c'; g.beginPath(); g.arc(x0 + 80, y0 + h - 60, 18, 0, 7); g.fill(); g.fillRect(x0 + 92, y0 + h - 66, 60, 12);   // chìa khoá
        g.strokeStyle = '#2a2d33'; g.lineWidth = 8; g.beginPath(); g.moveTo(x0 + w * 0.3, y0 + h * 0.75); g.lineTo(x0 + w * 0.45, y0 + h * 0.55); g.moveTo(x0 + w * 0.3, y0 + h * 0.55); g.lineTo(x0 + w * 0.45, y0 + h * 0.75); g.stroke();   // kéo
        g.restore();
      }
      g.fillStyle = '#2a2d33'; g.font = '700 26px "JetBrains Mono"'; g.fillText('ẢNH TIA X', 14, 34);
    }, `${Math.round(k * 30)}|${inside}`);
  }

  /* ===== Trạm C: xạ trị tia gamma ===== */
  const Cg = G.C;
  const IZ = 0.25, IY = B0 + 1.0;                         // tâm quay (khối u)
  const couch = new THREE.Group(); couch.position.set(0, B0, 0.3); Cg.add(couch);
  couch.add(Object.assign(rbox(0.5, 0.7, 0.8, 0.04, 0xd9d4c8), {})); couch.children[0].position.z = 0.55;
  const board = rbox(0.62, 0.06, 2.1, 0.03, 0xe8e3d6); board.position.set(0, 0.7, -0.15); couch.add(board);
  const mat2 = rbox(0.56, 0.05, 1.9, 0.03, 0x6b93c0); mat2.position.set(0, 0.76, -0.15); couch.add(mat2);
  const pat = person({ shirt: 0xb9c8d8, pants: 0xb9c8d8 }); pat.rotation.x = -Math.PI / 2; pat.position.set(0, 0.86, 0.85); couch.add(pat);
  const tumor = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), new THREE.MeshBasicMaterial({ color: 0xc8553d, depthTest: false, transparent: true, opacity: 0.95 })); tumor.renderOrder = 12; tumor.position.set(0, IY, IZ); Cg.add(tumor);
  const tGlow = glow('#ff7a5a', 0.4); tGlow.material.depthTest = false; tGlow.position.set(0, IY, IZ); Cg.add(tGlow);
  // giàn quay: chân đế, vòng, đầu phát gamma có ống chuẩn trực
  // giàn: vòng quay đứng quanh người bệnh (bệnh nhân nằm xuyên qua vòng), đặt trên hai gối đỡ
  [-1, 1].forEach((sg) => { const sad = rbox(0.5, 0.2, 0.42, 0.04, 0xd9d4c8); sad.position.set(sg * 0.72, B0, IZ); Cg.add(sad); });
  const ring = solid(new THREE.TorusGeometry(0.95, 0.07, 14, 96), 0xc9ced3, { crease: 0 }); ring.position.set(0, IY, IZ); Cg.add(ring);
  const rot = new THREE.Group(); rot.position.set(0, IY, IZ); Cg.add(rot);
  const ghead = new THREE.Group(); ghead.position.set(0, 0.95, 0); rot.add(ghead);
  const gBody = rbox(0.42, 0.34, 0.5, 0.06, 0xe8e3d6); gBody.position.y = 0.05; ghead.add(gBody);
  const gcoll = disc(0.11, 0.14, 0x5d636b, { seg: 20 }); gcoll.rotation.x = Math.PI; gcoll.position.set(0, 0.06, 0.0); ghead.add(gcoll);
  const gLab = panelMesh(0.36, 0.1, 360, (g, w, h) => { g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h); trefoil(g, 26, h / 2, 22); g.fillStyle = '#3a3e44'; g.font = '800 36px "Be Vietnam Pro"'; g.fillText('NGUỒN γ', 60, h * 0.7); });
  gLab.position.set(0, 0.22, 0.252); ghead.add(gLab);
  const gBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 0.9, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0x9ad86a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  gBeam.position.set(0, 0.45, 0); gBeam.renderOrder = 11; rot.add(gBeam);
  const traces = [];
  const doseL = lcdPlate(0.62, 0.14); const doseBox = new THREE.Group(); doseBox.position.set(1.85, B0, 0.95); Cg.add(doseBox);
  doseBox.add(rbox(0.8, 0.45, 0.4, 0.04, 0xd9d4c8)); doseL.position.set(0, 0.28, 0.204); doseBox.add(doseL); doseL.show('0,0 Gy');
  const dLab = decal('LIỀU Ở KHỐI U', { h: 0.045, color: '#2a2d33', weight: 800 }); dLab.position.set(0, 0.12, 0.203); doseBox.add(dLab);
  const tagC = tagPill('Khối u', Vc(0.85, IY + 0.75, IZ + 0.4), Vc(0.05, IY, IZ), { h: 0.11 }); Cg.add(tagC.obj);

  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  let scanCue = false, active = 'A', switching = false, busy = false, xOn = false, filmK = 0, beltOn = false, sx = BX0 + 0.4, gamma = false, ang = 0, dose = 0;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    eDots.set(xOn); eDots.update(dt, 0.9); target.set(xOn ? 0.9 : 0); filGlow.set(xOn ? 0.8 : 0.15);
    filMat.color.set(xOn ? 0xffc27a : 0x5a4a3a);
    beam.material.opacity = xOn ? 0.28 : 0;
    if (xOn) { filmK = Math.min(1, filmK + dt * 0.35); paintFilm(filmK); }
    // máy soi
    if (beltOn) { sx += dt * 0.35; stripes.forEach((s) => { s.position.x += dt * 0.35; if (s.position.x > BX1 - 0.05) s.position.x -= 14 * 0.28; }); }
    suit.position.set(sx, BY, BZ);
    const inside = sx > -0.4 - TW / 2 - 0.3 && sx < -0.4 + TW / 2 + 0.3;
    fan.material.opacity = beltOn && inside ? 0.5 : 0;
    if (beltOn && inside && !scanCue) {
      scanCue = true;
      if (active === 'B' && !switching) fx.beep({ f: 920, vol: 0.5 });
    }
    paintScan(Math.max(0, Math.min(1, (sx - (-0.4 - TW / 2 - 0.35)) / (TW + 0.7))), sx > -0.4 - TW / 2 - 0.35);
    // xạ trị
    if (gamma) { ang += dt * 0.9; dose = Math.min(2, dose + dt * 0.12); }
    rot.rotation.z = ang; gBeam.material.opacity = gamma ? 0.45 : 0;
    const k = 1 - 0.65 * (dose / 2); tumor.scale.setScalar(k); tGlow.set(gamma ? 0.8 : 0.4);
    doseL.show(`${fix(dose, 1)} Gy`);
  });
  async function xray() {
    if (!ctx.alive || busy) return; busy = true;
    try {
      filmK = 0; paintFilm(0); hand.position.set(-0.18, 0.66, 0); sleeve.position.x = -0.45;
      shot(ctx, Vc(HX, HY, HZ + 0.1), { zoom: 0.5, hold: 2600 });
      status('Bật cao áp: sợi đốt nóng, electron bứt ra', 'Điện áp cao tăng tốc electron (chấm xanh) bay từ catốt sang anốt.');
      if (active === 'A' && !switching) fx.relay({ vol: 0.5 });
      for (let v = 0; v <= 80 && ctx.alive; v += 4) { hvL.show(`${v} kV`); await ctx.sleep(40); }
      if (!ctx.alive) return;
      xOn = true; const xHum = sfx.hum(ctx, { f: 150, type: 'square', vol: 0.016, noise: 0.05, lp: 1400 });
      await ctx.sleep(2200);
      if (!ctx.alive) { xHum.stop(); return; }
      shot(ctx, Vc(TX, TY + 0.1, TZ), { zoom: 0.5, hold: 3800 });
      status('Electron đập vào bia anốt → phát tia X', 'Chùm tia X (vàng) đi xuyên qua mô mềm của bàn tay, bị xương hấp thụ nhiều hơn → bóng xương hiện dần trên phim.');
      await ctx.sleep(3200);
      xOn = false; xHum.stop();
      if (!ctx.alive) return;
      hvL.show('0 kV'); filmK = 1; paintFilm(1);
      // rút tay ra khỏi tấm phim để thấy ảnh
      await ctx.tween(900, (k) => { hand.position.set(-0.18 - 0.75 * k, 0.66 + 0.12 * Math.sin(k * Math.PI), 0); sleeve.position.x = -0.45 - 0.75 * k; });
      shot(ctx, Vc(TX, TY + 0.1, TZ + 0.1), { zoom: 0.45, hold: 3500 });
      if (ctx.alive) status('Ảnh X-quang đã chụp xong', 'Xương (chứa canxi) hấp thụ tia X nhiều → phía sau xương phim nhận ít tia X → bóng xương sáng rõ; mô mềm chỉ mờ mờ.');
    } finally { busy = false; }
  }
  async function scan() {
    if (busy) return; busy = true;
    try {
      sx = BX0 + 0.4; beltOn = true; scanCue = false;
      const belt = loop(ctx, 'motor', { rpm: 240, vol: 0.35 });
      shot(ctx, Vc(0.6, B0 + 0.9, 0.0), { zoom: 0.55, hold: 9000 });
      status('Vali chạy qua đường hầm máy soi', 'Tia X đi xuyên qua vali; vật kim loại (chìa khoá, kéo) và máy tính hấp thụ nhiều nên hiện sẫm trên màn hình, quần áo chỉ mờ nhạt.');
      while (ctx.alive && sx < BX1 - 0.45) await ctx.sleep(100);
      beltOn = false; belt.stop();
    } finally { busy = false; }
  }
  async function treat() {
    if (busy) return; busy = true;
    try {
      gamma = true; const gHum = loop(ctx, 'motor', { rpm: 120, vol: 0.3 });
      shot(ctx, Vc(0, IY, IZ), { zoom: 0.55, hold: 6000 });
      status('Giàn quay: chùm gamma chiếu từ nhiều hướng', 'Mọi chùm đều đi qua khối u nên khối u nhận liều lớn nhất; mô lành mỗi chỗ chỉ bị chiếu một lúc ngắn.');
      await ctx.sleep(9000);
      gamma = false; gHum.stop();
      if (ctx.alive && active === 'C' && !switching) fx.pitchOf(dose / 2, { vol: 0.55 });
      if (ctx.alive) status(`Liều ở khối u: ${fix(dose, 1)} Gy`, 'Khối u nhỏ lại sau đợt chiếu (minh hoạ). Tia gamma đâm xuyên mạnh nhất, rất nguy hiểm: phòng xạ trị có tường dày che chắn.');
    } finally { busy = false; }
  }
  const groups = { A: [], B: [], C: [] };
  async function pick(k) {
    if (k === active || switching || busy) return;
    switching = true;
    const old = G[active], nw = G[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, 1 - t)));
    old.visible = false; old.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    showGroup(k);
    const msg = { A: ['Trạm A · chụp X-quang', 'Bấm "Chụp X-quang".'], B: ['Trạm B · máy soi hành lí (tia X)', 'Bấm "Cho vali qua máy".'], C: ['Trạm C · xạ trị bằng tia gamma', 'Bấm "Chiếu xạ".'] }[k];
    status(...msg);
  }
  const btns = ctx.controls([
    { label: 'A · X-quang', onClick: () => pick('A') },
    { label: 'B · soi hành lí', onClick: () => pick('B') },
    { label: 'C · xạ trị gamma', onClick: () => pick('C') },
    { label: ic('bolt', 'Chụp X-quang'), onClick: xray },
    { label: ic('play', 'Cho vali qua máy'), onClick: scan },
    { label: ic('rotate', 'Chiếu xạ'), onClick: treat },
    { label: ic('erase', 'Làm lại'), onClick: () => { if (busy) return; filmK = 0; paintFilm(0); hand.position.set(-0.18, 0.66, 0); sleeve.position.x = -0.45; sx = BX0 + 0.4; dose = 0; ang = 0; } },
  ]);
  const sel = btns.slice(0, 3); sel.forEach((b, i) => { b.dataset.k = 'ABC'[i]; b.classList.toggle('primary', i === 0); });
  groups.A = [btns[3]]; groups.B = [btns[4]]; groups.C = [btns[5]];
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.chup = async () => { await pick('A'); await xray(); if (ctx.alive) ctx.info('Kiểm tra', 'Tia X đi qua mô mềm dễ dàng nhưng bị <b>xương hấp thụ nhiều hơn</b> → bóng xương hiện rõ trên phim.'); };
  void ball; void traces;
  paintFilm(0); paintScan(0, false);
  status('Trạm A · chụp X-quang', 'Ống tia X cắt nửa trước: catốt (trái) có sợi đốt, anốt đĩa vonfram (phải). Bàn tay đặt úp trên tấm phim. Bấm "Chụp X-quang".');
}

export const page611 = {
  title: 'Tia X và tia gamma',
  caption: ['Hình 6.11. Chụp X-quang, máy soi hành lí, xạ trị gamma', 'Chọn trạm A, B, C rồi bấm nút của trạm'],
  html,
  scene,
};
