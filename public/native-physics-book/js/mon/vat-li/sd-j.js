// Chương 6 · trang 6.10: tia hồng ngoại, ánh sáng nhìn thấy, tia tử ngoại — nguồn phát, ứng dụng, tác hại (Dạng 6).
// Trạm A: căn phòng có người ngồi, cốc trà nóng, cửa sổ lạnh; camera nhiệt trên chân máy hiện ảnh nhiệt. Tắt đèn: phòng tối, ảnh nhiệt vẫn thấy người.
// Trạm B: điều khiển từ xa phát xung hồng ngoại (mắt không thấy, vẽ nét đứt đỏ sẫm) tới mắt thu của ti vi → đổi kênh.
// Trạm C: đèn tử ngoại soi tờ tiền MẪU (không phải tiền thật) → dấu huỳnh quang hiện lên; hai cảm biến tia UV, một cái che bằng tròng kính râm.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, solid, decal, flatText, lcdPlate, glow, tagPill, shot } from './mem-kit.js';
import { SD, person, screenMesh } from './sd-kit.js';

const B0 = 0.07;

const html = `
<p class="lead">Ba vùng nằm giữa thang sóng điện từ gắn với đời sống hằng ngày: <b>hồng ngoại</b> (hơi ấm), <b>ánh sáng nhìn thấy</b>, <b>tử ngoại</b> (nắng gắt làm cháy da).</p>

<h3>1. Tia hồng ngoại (760 nm – 1 mm)</h3>
<ul>
  <li><b>Nguồn phát:</b> mọi vật có nhiệt độ đều phát tia hồng ngoại; vật càng nóng phát càng mạnh.</li>
  <li><b>Tác dụng nổi bật:</b> tác dụng nhiệt.</li>
  <li><b>Ứng dụng:</b> sưởi, sấy; <b>điều khiển từ xa</b> (ti vi, điều hoà); <b>camera nhiệt</b>, nhìn ban đêm.</li>
</ul>
<p><b>Camera nhiệt nhìn thấy người trong bóng tối</b> vì cơ thể ở khoảng 37 °C phát hồng ngoại mạnh hơn đồ vật xung quanh. Camera "thấy" hồng ngoại chứ không cần ánh sáng (trạm A).</p>

<h3>2. Ánh sáng nhìn thấy (380 nm – 760 nm)</h3>
<p>Nguồn phát: Mặt Trời, đèn. Dùng để chiếu sáng, cho cây quang hợp, trong các dụng cụ quang học. Đỏ có bước sóng dài nhất, tím ngắn nhất.</p>

<h3>3. Tia tử ngoại (khoảng 10 nm – 380 nm)</h3>
<ul>
  <li><b>Nguồn phát:</b> Mặt Trời, đèn hơi thuỷ ngân, hồ quang điện.</li>
  <li><b>Ứng dụng:</b> <b>diệt khuẩn</b>; <b>kiểm tra tiền giả</b> (làm các dấu bảo an phát sáng); chữa còi xương (giúp cơ thể tạo vitamin D).</li>
  <li><b>Tác hại:</b> gây <b>cháy nắng</b>, hại mắt và da.</li>
  <li><b>Kem chống nắng, kính râm</b> cản tia tử ngoại; <b>tầng ozon</b> hấp thụ phần lớn tia tử ngoại của Mặt Trời.</li>
</ul>
${keybox('Phân biệt nhanh', `
<p><b>Hồng ngoại</b>: tác dụng nhiệt — sưởi, sấy, điều khiển từ xa, camera nhiệt.</p>
<p><b>Tử ngoại</b>: diệt khuẩn, soi tiền giả, vitamin D — gây cháy nắng, bị ozon hấp thụ.</p>`)}

<h3>4. Ví dụ (Dạng 6)</h3>
<p>Đúng hay sai: "Điều khiển từ xa của ti vi dùng tia tử ngoại."</p>
<div class="sol"><div class="sol-h">Giải</div><div><b>Sai.</b> Điều khiển từ xa dùng tia <b>hồng ngoại</b>.</div></div>
<p><b>Bẫy hay gặp:</b> nhầm hồng ngoại với tử ngoại (cùng không nhìn thấy). Gắn mỗi thiết bị với tác dụng chính của nó: nhiệt → hồng ngoại; diệt khuẩn, soi tiền → tử ngoại.</p>

${predict({
  q: 'Bấm nút trên điều khiển ti vi, ta không thấy tia sáng nào phát ra nhưng ti vi vẫn đổi kênh. Điều khiển đã phát ra',
  options: ['tia tử ngoại', 'tia hồng ngoại', 'tia X', 'sóng âm'],
  answer: 'b', run: 'remote',
  explain: 'Điều khiển từ xa dùng tia hồng ngoại — mắt người không nhìn thấy nhưng mắt thu của ti vi nhận được.',
})}

${tf({
  stem: 'Về tia hồng ngoại và tia tử ngoại:',
  items: [
    { s: 'Camera nhiệt nhìn thấy người trong phòng tối vì cơ thể người phát tia hồng ngoại mạnh hơn môi trường xung quanh.', a: true, why: 'Cơ thể khoảng 37 °C, nóng hơn đồ vật xung quanh nên phát hồng ngoại mạnh hơn.' },
    { s: 'Chỉ những vật rất nóng (trên 500 °C) mới phát ra tia hồng ngoại.', a: false, why: 'Mọi vật có nhiệt độ đều phát tia hồng ngoại; vật nóng phát mạnh hơn.' },
    { s: 'Đèn soi tiền giả dùng tia tử ngoại.', a: true, why: 'Tia tử ngoại làm các dấu bảo an trên tờ tiền phát sáng.' },
    { s: 'Kính râm và kem chống nắng giúp cản tia tử ngoại.', a: true, why: 'Theo tài liệu: kính râm, kem chống nắng cản tia tử ngoại; tầng ozon hấp thụ phần lớn tia tử ngoại của Mặt Trời.' },
  ],
})}

${teacher(`<p>Ảnh trên camera nhiệt là ảnh màu giả (vàng – đỏ = nóng, xanh tím = lạnh) vẽ minh hoạ theo nhiệt độ từng vật. Xung hồng ngoại của điều khiển được vẽ nét đứt đỏ sẫm chỉ để học sinh thấy đường đi, thực tế mắt không nhìn thấy.
Tờ tiền ở trạm C là tờ tiền MẪU tự vẽ, không mô phỏng tiền thật. Số chỉ của cảm biến UV là minh hoạ.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group() };

  /* ===== Trạm A: phòng + camera nhiệt ===== */
  const A = G.A;
  const RX = -0.75, RZ = -0.15, RW = 2.4, RD = 1.5, RH = 1.2;
  const room = new THREE.Group(); room.position.set(RX, B0, RZ); A.add(room);
  room.add(rbox(RW, 0.05, RD, 0.02, 0xa8743f));                                                     // sàn gỗ
  for (let i = 1; i < 8; i++) { const l = rbox(0.008, 0.002, RD - 0.02, 0.001, 0x8a5e32, { crease: 0, edge: false, shadow: false }); l.position.set(-RW / 2 + (i * RW) / 8, 0.05, 0); room.add(l); }
  const back = rbox(RW, RH, 0.06, 0.02, 0xe4d6b8); back.position.set(0, 0.05, -RD / 2 + 0.03); room.add(back);
  const left = rbox(0.06, RH, RD, 0.02, 0xd9c9a6); left.position.set(-RW / 2 + 0.03, 0.05, 0); room.add(left);
  // cửa sổ lạnh trên tường sau
  const win = rbox(0.6, 0.45, 0.03, 0.01, 0x8fb6cc, { crease: 0 }); win.position.set(0.55, 0.55, -RD / 2 + 0.07); room.add(win);
  [[0.66, 0.04, 0.55, 0.78], [0.66, 0.04, 0.55, 0.53], [0.04, 0.5, 0.55, 0.55]].forEach(([w, h, x, y]) => { const f = rbox(w, h, 0.04, 0.01, 0xf0ece2, { crease: 0 }); f.position.set(x, y, -RD / 2 + 0.085); room.add(f); });
  // bàn + cốc trà nóng
  const tbl = new THREE.Group(); tbl.position.set(0.35, 0.05, 0.05); room.add(tbl);
  const top = rbox(0.6, 0.04, 0.45, 0.015, 0x8a5e32); top.position.y = 0.45; tbl.add(top);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = rbox(0.04, 0.45, 0.04, 0.01, 0x6b4a2e); l.position.set(sx * 0.25, 0, sz * 0.18); tbl.add(l); });
  const cup = disc(0.07, 0.13, 0xe7e1d2, { seg: 24, rTop: 0.08 }); cup.position.set(0.12, 0.49, 0.05); tbl.add(cup);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8a4a22 })); tea.position.set(0.12, 0.61, 0.05); tbl.add(tea);
  const steamA = Array.from({ length: 5 }, (_, i) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshBasicMaterial({ color: 0xf2efe8, transparent: true, opacity: 0.4, depthWrite: false })); p.userData.ph = i / 5; tbl.add(p); return p; });
  // ghế + người ngồi quay mặt ra ngoài
  const chair = new THREE.Group(); chair.position.set(-0.45, 0.05, 0.0); room.add(chair);
  const seat = rbox(0.48, 0.05, 0.45, 0.02, 0x6b4a2e); seat.position.y = 0.42; chair.add(seat);
  const cb = rbox(0.48, 0.5, 0.05, 0.02, 0x6b4a2e); cb.position.set(0, 0.47, -0.2); chair.add(cb);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const l = rbox(0.04, 0.42, 0.04, 0.01, 0x5a3d24); l.position.set(sx * 0.2, 0, sz * 0.19); chair.add(l); });
  const man = person({ seated: true, shirt: 0x4f7cac }); man.position.set(0, 0.47, 0.0); chair.add(man);
  // đèn cây góc phòng
  const lampP = new THREE.Group(); lampP.position.set(-0.95, 0.05, -0.45); room.add(lampP);
  lampP.add(disc(0.12, 0.03, P.bakelite, { seg: 20 }));
  const lpole = disc(0.015, 0.85, 0x8d949b, { seg: 10, crease: 0 }); lampP.add(lpole);
  const shade = disc(0.16, 0.18, 0xe9d9a8, { seg: 24, rTop: 0.1, side: THREE.DoubleSide }); shade.position.y = 0.82; lampP.add(shade);
  const lglow = glow('#ffd88a', 1.4); lglow.position.y = 0.85; lampP.add(lglow);
  // tấm tối khi tắt đèn
  const dark = new THREE.Mesh(new THREE.BoxGeometry(RW + 0.02, RH + 0.1, RD + 0.02), new THREE.MeshBasicMaterial({ color: 0x0d1018, transparent: true, opacity: 0, depthWrite: false }));
  dark.position.set(0, RH / 2 + 0.05, 0); dark.renderOrder = 9; dark.visible = false; room.add(dark);
  // camera nhiệt trên chân máy (phía trước – phải), ống kính nhìn vào phòng, màn hình quay ra người xem
  const cam = new THREE.Group(); cam.position.set(1.6, B0, 0.85); cam.scale.setScalar(1.45); A.add(cam);
  [0, 2.1, 4.2].forEach((a) => { const leg = disc(0.014, 0.82, 0x3a3e44, { seg: 8, crease: 0 }); leg.position.set(0.2 * Math.sin(a), 0, 0.2 * Math.cos(a)); leg.rotation.set(-0.24 * Math.cos(a), 0, 0.24 * Math.sin(a)); cam.add(leg); });
  const head = new THREE.Group(); head.position.y = 0.82; cam.add(head);
  head.rotation.y = Math.atan2(1.65 - RX, 0.95 - RZ) * 0.55;      // ống kính (−z cục bộ) chếch về phía phòng, màn hình (+z) vẫn quay gần về người xem
  const cbody = rbox(0.5, 0.36, 0.3, 0.05, 0xd9a441); head.add(cbody);
  const lens = disc(0.09, 0.12, 0x2e3237, { seg: 24 }); lens.rotation.x = -Math.PI / 2; lens.position.set(0, 0.18, -0.15); head.add(lens);
  const lensG = disc(0.065, 0.01, 0x5a4a6a, { seg: 24, crease: 0 }); lensG.rotation.x = -Math.PI / 2; lensG.position.set(0, 0.18, -0.27); head.add(lensG);
  const grip = rbox(0.12, 0.28, 0.12, 0.04, 0x2e3237); grip.position.set(0, -0.24, 0.0); head.add(grip);
  const thermo = screenMesh(0.42, 0.3, 420); thermo.position.set(0, 0.18, 0.152); thermo.rotation.y = 0; head.add(thermo);
  const camLab = decal('CAMERA NHIỆT', { h: 0.035, color: '#2a2d33', weight: 800 }); camLab.position.set(0, 0.025, 0.152); head.add(camLab);
  const tagCam = tagPill('Ảnh nhiệt: vàng = nóng, xanh = lạnh', Vc(1.6, 2.05, 0.85), Vc(1.6, B0 + 1.72, 0.9), { h: 0.11 }); A.add(tagCam.obj);

  function paintThermal(t) {
    thermo.paint((g, W, H) => {
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, '#1b1446'); grd.addColorStop(1, '#2a1a5a'); g.fillStyle = grd; g.fillRect(0, 0, W, H);
      // cửa sổ lạnh (xanh đậm), bàn, cốc trà rất nóng, người ấm, đèn
      g.fillStyle = '#0d0a35'; g.fillRect(W * 0.62, H * 0.12, W * 0.2, H * 0.26);
      g.fillStyle = '#3a2a7a'; g.fillRect(W * 0.5, H * 0.55, W * 0.32, H * 0.05);
      const hot = (x, y, r, c1, c2) => { const gg = g.createRadialGradient(x, y, 1, x, y, r); gg.addColorStop(0, c1); gg.addColorStop(1, c2); g.fillStyle = gg; };
      hot(W * 0.7, H * 0.5, 22, '#fff6c8', 'rgba(255,120,40,0)'); g.beginPath(); g.arc(W * 0.7, H * 0.5, 22, 0, 7); g.fill();
      // người: đầu + thân + tay chân
      const px = W * 0.3, py = H * 0.4;
      hot(px, py - 50, 34, '#fff1a8', '#e8742a'); g.beginPath(); g.ellipse(px, py - 50, 24, 28, 0, 0, 7); g.fill();
      hot(px, py + 20, 70, '#ffd06a', '#c8402a'); g.beginPath(); g.roundRect(px - 38, py - 22, 76, 92, 18); g.fill();
      g.fillStyle = '#d8582a'; g.beginPath(); g.roundRect(px - 30, py + 66, 26, 70, 10); g.roundRect(px + 4, py + 66, 26, 70, 10); g.fill();
      g.fillStyle = '#e0703a'; g.beginPath(); g.roundRect(px - 56, py - 10, 18, 70, 8); g.roundRect(px + 38, py - 10, 18, 70, 8); g.fill();
      if (t.lamp) { hot(W * 0.09, H * 0.24, 26, '#fff8d8', 'rgba(255,170,60,0)'); g.beginPath(); g.arc(W * 0.09, H * 0.24, 26, 0, 7); g.fill(); }
      // thang màu
      const sc = g.createLinearGradient(0, H - 22, W, H - 22); ['#1b1446', '#5a2a8a', '#c8402a', '#ffd06a', '#fff6c8'].forEach((c, i) => sc.addColorStop(i / 4, c));
      g.fillStyle = sc; g.fillRect(16, H - 24, W - 32, 10);
      g.fillStyle = '#e8e3d6'; g.font = '600 15px "JetBrains Mono"'; g.fillText('15 °C', 16, H - 30); g.textAlign = 'right'; g.fillText('60 °C', W - 16, H - 30); g.textAlign = 'center'; g.fillText('37 °C', px, py - 88);
    }, `${t.lamp}`);
  }

  /* ===== Trạm B: điều khiển từ xa → ti vi ===== */
  const Bg = G.B;
  const cab = new THREE.Group(); cab.position.set(0.55, B0, -0.55); Bg.add(cab);
  cab.add(rbox(2.0, 0.42, 0.6, 0.03, 0x8a5e32));
  [-0.5, 0.5].forEach((x) => { const d = rbox(0.9, 0.3, 0.02, 0.01, 0x6b4a2e, { crease: 0 }); d.position.set(x, 0.06, 0.305); cab.add(d); const k = ball(0.02, P.brass); k.position.set(x + (x < 0 ? 0.38 : -0.38), 0.21, 0.33); cab.add(k); });
  const tv = new THREE.Group(); tv.position.set(0, 0.42, 0.0); cab.add(tv);
  const stand = rbox(0.5, 0.03, 0.25, 0.012, 0x2e3237); tv.add(stand);
  const neck = rbox(0.08, 0.16, 0.05, 0.01, 0x2e3237); neck.position.set(0, 0.03, -0.03); tv.add(neck);
  const tvBody = rbox(1.7, 1.0, 0.07, 0.03, 0x2a2d33); tvBody.position.set(0, 0.17, 0); tv.add(tvBody);
  const tvScr = screenMesh(1.6, 0.9, 800); tvScr.position.set(0, 0.67, 0.037); tv.add(tvScr);
  const sensor = disc(0.022, 0.012, 0x6a1a1a, { seg: 12, crease: 0 }); sensor.rotation.x = Math.PI / 2; sensor.position.set(0.7, 0.2, 0.037); tv.add(sensor);
  const senGlow = glow('#ff4a3a', 0.25); senGlow.position.set(0.7, 0.2, 0.05); tv.add(senGlow);
  // điều khiển từ xa nằm nghiêng trên đế, đầu phát hướng về mắt thu
  const RMT = new THREE.Group(); RMT.position.set(-1.15, B0 + 0.1, 0.95); RMT.scale.setScalar(2.1); Bg.add(RMT);
  const SEN = Vc(0.55 + 0.7, B0 + 0.42 + 0.2, -0.55 + 0.04);
  RMT.lookAt(SEN.clone().setY(B0 + 0.05));
  const rb = new THREE.Group(); RMT.add(rb); rb.rotation.x = -0.12;
  rb.add(rbox(0.2, 0.06, 0.62, 0.04, 0x3a3e44));
  const keys = [[0, 0.2, 0xc8553d], [-0.05, 0.08, 0x8d949b], [0.05, 0.08, 0x8d949b], [-0.05, -0.02, 0x8d949b], [0.05, -0.02, 0x8d949b], [0, -0.14, 0x4f7cac]];
  keys.forEach(([x, z, c]) => { const k = disc(0.025, 0.015, c, { seg: 12, crease: 0 }); k.position.set(x, 0.06, -z); rb.add(k); });
  const irLed = disc(0.02, 0.03, 0x4a1a1a, { seg: 12 }); irLed.rotation.x = Math.PI / 2; irLed.position.set(0, 0.03, 0.31); rb.add(irLed);
  const stand2 = rbox(0.3, 0.04, 0.4, 0.015, 0x8d949b); stand2.position.set(0, -0.05, 0); RMT.add(stand2);
  // đồ phòng khách: thảm, loa hai bên ti vi, chậu cây, ghế bành
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9a6a4a })); rug.scale.set(1.0, 1, 0.55); rug.position.set(-0.75, B0 + 0.003, 0.95); Bg.add(rug);
  const rug2 = new THREE.Mesh(new THREE.RingGeometry(0.86, 0.92, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9c4a0 })); rug2.scale.set(1.0, 1, 0.55); rug2.position.set(-0.75, B0 + 0.004, 0.95); Bg.add(rug2);
  [-1, 1].forEach((s2) => { const sp = new THREE.Group(); sp.position.set(0.55 + s2 * 1.18, B0, -0.55); Bg.add(sp); sp.add(rbox(0.32, 0.95, 0.32, 0.03, 0x3a2a22)); [0.25, 0.62].forEach((y, i) => { const c = disc(i ? 0.07 : 0.11, 0.02, 0x2a2d33, { seg: 20 }); c.rotation.x = Math.PI / 2; c.position.set(0, y, 0.165); sp.add(c); const d = disc(i ? 0.03 : 0.045, 0.02, 0x5d636b, { seg: 16, crease: 0 }); d.rotation.x = Math.PI / 2; d.position.set(0, y, 0.175); sp.add(d); }); });
  const pot = new THREE.Group(); pot.position.set(2.2, B0, 0.6); Bg.add(pot);
  pot.add(disc(0.18, 0.3, 0xc8553d, { seg: 24, rTop: 0.22 }));
  for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const leaf = solid(new THREE.SphereGeometry(0.16, 12, 8), 0x5b9a48, { crease: 0 }); leaf.scale.set(0.45, 1.3, 0.2); leaf.position.set(0.1 * Math.cos(a), 0.55, 0.1 * Math.sin(a)); leaf.rotation.set(0.5 * Math.sin(a), a, 0.5 * Math.cos(a)); pot.add(leaf); }
  const arm = new THREE.Group(); arm.position.set(-1.95, B0, 0.1); arm.rotation.y = 0.5; Bg.add(arm);
  arm.add(rbox(0.75, 0.32, 0.7, 0.08, 0x4f7cac)); const back2 = rbox(0.75, 0.5, 0.18, 0.08, 0x4f7cac); back2.position.set(0, 0.3, -0.27); arm.add(back2);
  [-1, 1].forEach((s2) => { const a2 = rbox(0.14, 0.42, 0.7, 0.06, 0x456f9c); a2.position.set(s2 * 0.38, 0.1, 0); arm.add(a2); });
  const cush = rbox(0.5, 0.1, 0.5, 0.05, 0x6b93c0); cush.position.set(0, 0.32, 0.05); arm.add(cush);
  // xung hồng ngoại: các vạch đứt chạy từ đầu điều khiển tới mắt thu
  const irDashes = []; for (let i = 0; i < 10; i++) { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.08, 4, 8), new THREE.MeshBasicMaterial({ color: 0x8a1f1a, transparent: true, opacity: 0.85 })); d.visible = false; Bg.add(d); irDashes.push(d); }
  const tagIR = tagPill('Hồng ngoại — mắt không thấy', Vc(-0.35, 1.25, 0.5), Vc(-0.3, B0 + 0.3, 0.45), { h: 0.11 }); tagIR.obj.visible = false; Bg.add(tagIR.obj);
  function paintTV(ch) {
    tvScr.paint((g, W, H) => {
      const cols = [['#3a6ea8', '#a8cbe8'], ['#5b9a68', '#d9e8b0'], ['#c8553d', '#f0c8a0'], ['#8467b5', '#d8c8f0']][ch % 4];
      const grd = g.createLinearGradient(0, 0, 0, H); grd.addColorStop(0, cols[1]); grd.addColorStop(1, cols[0]); g.fillStyle = grd; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(255,255,255,0.25)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(W * (0.15 + i * 0.18), H * (0.62 + 0.08 * Math.sin(i + ch)), 60 + i * 8, 0, 7); g.fill(); }
      g.fillStyle = '#ffffff'; g.font = '800 70px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText(`Kênh ${ch + 1}`, W - 30, 90);
    }, `${ch}`);
  }

  /* ===== Trạm C: đèn tử ngoại ===== */
  const Cg = G.C;
  // giá đèn: chân, trụ, cần ngang, máng đèn có ống đèn tím
  const lampC = new THREE.Group(); lampC.position.set(-0.5, B0, -0.4); Cg.add(lampC);
  lampC.add(rbox(0.5, 0.06, 0.4, 0.02, P.bakelite));
  const col = disc(0.025, 1.45, P.steel, { seg: 12, crease: 0 }); col.position.y = 0.06; lampC.add(col);
  const armC = disc(0.02, 0.6, P.steel, { seg: 12, crease: 0 }); armC.rotation.x = Math.PI / 2; armC.position.set(0, 1.45, 0); lampC.add(armC);
  const hood = rbox(1.6, 0.1, 0.26, 0.03, 0x5d636b); hood.position.set(0, 1.38, 0.6); lampC.add(hood);
  const tube = disc(0.035, 1.4, 0xb9a6e0, { seg: 16, crease: 0, y0: -0.7 }); tube.rotation.z = Math.PI / 2; tube.position.set(0, 1.35, 0.6); lampC.add(tube);
  const uvGlows = [-0.5, 0, 0.5].map((x) => { const g = glow('#a77dff', 0.9); g.position.set(x, 1.3, 0.6); lampC.add(g); return g; });
  const uvCone = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.9, 1.25, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x8a5ad8, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  uvCone.scale.set(1.2, 1, 0.5); uvCone.position.set(-0.5, B0 + 0.68, 0.2); Cg.add(uvCone);
  // tờ tiền mẫu (tự vẽ) dưới đèn
  const note = screenMesh(1.0, 0.5, 600); note.rotation.x = -Math.PI / 2; note.position.set(-0.75, B0 + 0.006, 0.25); Cg.add(note);
  const noteBase = rbox(1.04, 0.004, 0.54, 0.004, 0xd8c9a0, { crease: 0, shadow: false }); noteBase.position.set(-0.75, B0, 0.25); Cg.add(noteBase);
  function paintNote(uv) {
    note.paint((g, W, H) => {
      g.fillStyle = uv ? '#3a2a5a' : '#cfd9b8'; g.fillRect(0, 0, W, H);
      g.strokeStyle = uv ? '#5a4a7a' : '#6b8a5a'; g.lineWidth = 6; g.strokeRect(10, 10, W - 20, H - 20);
      g.fillStyle = uv ? '#6a5a8a' : '#4f6b45'; g.font = '800 54px "Be Vietnam Pro"'; g.fillText('TỜ TIỀN MẪU', 40, 90);
      g.font = '700 34px "Be Vietnam Pro"'; g.fillText('dùng trong phòng thí nghiệm', 40, 140);
      g.font = '900 110px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText('100', W - 40, H - 40);
      if (uv) {
        g.shadowColor = '#b8ffea'; g.shadowBlur = 18; g.fillStyle = '#b8ffea'; g.textAlign = 'center';
        g.beginPath(); g.arc(W * 0.28, H * 0.65, 52, 0, 7); g.lineWidth = 8; g.strokeStyle = '#b8ffea'; g.stroke();
        g.font = '800 38px "Be Vietnam Pro"'; g.fillText('SB', W * 0.28, H * 0.65 + 13);
        g.fillStyle = '#ffe08a'; g.shadowColor = '#ffe08a'; for (let i = 0; i < 18; i++) { g.fillRect(W * 0.45 + i * 14, H * 0.42 + 10 * Math.sin(i), 8, 3); }
        g.fillStyle = '#ff9ad8'; g.shadowColor = '#ff9ad8'; g.font = '700 30px "JetBrains Mono"'; g.fillText('SB-2026-0001', W * 0.62, H * 0.82);
        g.shadowBlur = 0;
      }
    }, `${uv}`);
  }
  // hai cảm biến tia UV: một trần, một che bằng tròng kính râm
  const sensors = [0.55, 1.35].map((x, i) => {
    const s = new THREE.Group(); s.position.set(x, B0, 0.3); Cg.add(s);
    s.add(rbox(0.5, 0.12, 0.34, 0.03, 0xd9d4c8));
    const eye = disc(0.05, 0.02, 0xe8e8f0, { seg: 16, crease: 0 }); eye.position.set(0, 0.12, -0.05); s.add(eye);
    const lcd = lcdPlate(0.34, 0.09); lcd.rotation.x = -Math.PI / 2 + 0.5; lcd.position.set(0, 0.125, 0.09); s.add(lcd);
    const lab = flatText(i ? 'SAU KÍNH RÂM' : 'KHÔNG CHE', { h: 0.04, color: '#2a2d33', weight: 800 }); lab.position.set(0, 0.002, 0.27); s.add(lab);
    return { s, lcd };
  });
  // kính râm đặt trên cảm biến thứ hai (gọng, hai tròng tối)
  const glasses = new THREE.Group(); glasses.position.set(1.35, B0 + 0.25, 0.25); Cg.add(glasses);
  [-0.1, 0.1].forEach((x) => { const l = disc(0.085, 0.02, 0x2a2d33, { seg: 28, opacity: 0.85, crease: 0 }); l.position.set(x, 0, 0); glasses.add(l); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.01, 6, 28).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x1a1a1a })); rim.position.set(x, 0.01, 0); glasses.add(rim); });
  const bridge = rbox(0.04, 0.012, 0.012, 0.004, 0x1a1a1a, { crease: 0, edge: false }); bridge.position.set(0, 0.01, 0); glasses.add(bridge);
  [-1, 1].forEach((s) => { const arm = rbox(0.01, 0.012, 0.3, 0.004, 0x1a1a1a, { crease: 0, edge: false }); arm.position.set(s * 0.19, 0.01, -0.15); glasses.add(arm); });
  [-1, 1].forEach((s) => { const p = disc(0.012, 0.13, 0x8d949b, { seg: 8, crease: 0 }); p.position.set(1.35 + s * 0.2, B0 + 0.12, 0.25); Cg.add(p); });

  // trạm C nhỏ → dựng trong nhóm con rồi phóng to 1,35 lần cho đầy bàn
  { const inner = new THREE.Group(); while (Cg.children.length) inner.add(Cg.children[0]); inner.scale.setScalar(1.35); inner.position.set(0.15, B0 * (1 - 1.35), 0.05); Cg.add(inner); }
  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  let active = 'A', switching = false, lampOn = true, ch = 0, uvOn = false, ph = 0, busy = false;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt;
    steamA.forEach((p) => { const u = (ph * 0.35 + p.userData.ph) % 1; p.position.set(0.12 + 0.03 * Math.sin(u * 9 + p.userData.ph * 6), 0.62 + u * 0.35, 0.05); p.material.opacity = 0.4 * Math.sin(u * Math.PI); p.scale.setScalar(0.6 + u * 1.2); });
    uvGlows.forEach((g) => g.set(uvOn ? 0.75 + 0.1 * Math.sin(ph * 30) : 0));
    uvCone.material.opacity = uvOn ? 0.1 : 0;
    sensors[0].lcd.show(uvOn ? 'UV 9,0' : 'UV 0,0'); sensors[1].lcd.show(uvOn ? 'UV 0,3' : 'UV 0,0');
  });
  async function lights(on) {
    sfx.toggle(on, { vol: 0.5 }); lampOn = on; lglow.set(on ? 1 : 0); dark.visible = true;
    const from = dark.material.opacity, to = on ? 0 : 0.78;
    await ctx.tween(700, (k) => { dark.material.opacity = from + (to - from) * k; });
    dark.visible = !on; paintThermal({ lamp: on });
  }
  async function press() {
    if (busy) return; busy = true;
    try {
      shot(ctx, Vc(-0.2, 0.6, 0.3), { zoom: 0.6, hold: 3500 });
      const from = RMT.position.clone().add(Vc(0, 0.05, 0)).add(SEN.clone().sub(RMT.position).setY(0).normalize().multiplyScalar(0.68)), to = SEN.clone();
      const dir = to.clone().sub(from).normalize();
      tagIR.obj.visible = true; if (active === 'B' && !switching) sfx.click({ vol: 0.5 });
      await ctx.tween(1600, (k) => irDashes.forEach((d, i) => { const u = k * 1.6 - i * 0.06; d.visible = u > 0 && u < 1; d.position.copy(from).lerp(to, Math.min(1, Math.max(0, u))); d.quaternion.setFromUnitVectors(Vc(0, 1, 0), dir); }), (k) => k);
      irDashes.forEach((d) => { d.visible = false; });
      senGlow.set(1); setTimeout(() => senGlow.set(0.25), 300);
      if (ctx.alive && active === 'B' && !switching) sfx.receive({ vol: 0.5 });
      ch = (ch + 1) % 4; paintTV(ch);
      status(`Ti vi chuyển sang kênh ${ch + 1}`, 'Đèn LED ở đầu điều khiển phát xung tia hồng ngoại (vẽ nét đứt đỏ sẫm — thật ra mắt không thấy); mắt thu trên ti vi nhận xung và đổi kênh.');
    } finally { busy = false; }
  }
  async function uv(on) {
    sfx.toggle(on, { vol: 0.5 }); uvOn = on; paintNote(on);
    if (on) sfx.buzz({ f: 100, dur: 0.65, vol: 0.35 });
    if (on) { shot(ctx, Vc(0.2, 0.4, 0.3), { zoom: 0.55, hold: 4000 }); status('Đèn tử ngoại bật', 'Các dấu bảo an trên tờ tiền mẫu phát sáng (huỳnh quang). Cảm biến trần đo tia UV mạnh; cảm biến sau tròng kính râm gần như không đo được: kính râm cản tia tử ngoại.'); }
    else status('Đèn tử ngoại tắt', 'Dưới ánh sáng thường không thấy các dấu bảo an.');
  }
  const groups = { A: [], B: [], C: [] };
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    const old = G[active], nw = G[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, 1 - t)));
    old.visible = false; old.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    showGroup(k);
    const msg = { A: ['Trạm A · camera nhiệt (hồng ngoại)', 'Bấm "Tắt đèn": phòng tối hẳn nhưng ảnh nhiệt vẫn thấy rõ người và cốc trà nóng.'], B: ['Trạm B · điều khiển ti vi (hồng ngoại)', 'Bấm "Bấm nút điều khiển".'], C: ['Trạm C · đèn tử ngoại', 'Bấm "Bật đèn UV".'] }[k];
    status(...msg);
  }
  let lampBtn, uvBtn;
  const btns = ctx.controls([
    { label: 'A · camera nhiệt', onClick: () => pick('A') },
    { label: 'B · điều khiển ti vi', onClick: () => pick('B') },
    { label: 'C · đèn tử ngoại', onClick: () => pick('C') },
    { label: ic('eye', 'Tắt đèn'), onClick: async () => { await lights(!lampOn); lampBtn.innerHTML = ic('eye', lampOn ? 'Tắt đèn' : 'Bật đèn'); if (!lampOn) { shot(ctx, Vc(0.6, 0.9, 0.6), { zoom: 0.55, hold: 3500 }); status('Phòng tối: mắt không thấy gì', 'Camera nhiệt vẫn hiện rõ người (≈ 37 °C) và cốc trà nóng vì chúng phát tia hồng ngoại mạnh hơn đồ vật xung quanh.'); } else status('Bật đèn', 'Ảnh nhiệt gần như không đổi: camera nhiệt "nhìn" bằng hồng ngoại, không cần ánh sáng.'); } },
    { label: ic('play', 'Bấm nút điều khiển'), onClick: press },
    { label: ic('bolt', 'Bật đèn UV'), onClick: async () => { await uv(!uvOn); uvBtn.innerHTML = ic('bolt', uvOn ? 'Tắt đèn UV' : 'Bật đèn UV'); } },
  ]);
  const sel = btns.slice(0, 3); sel.forEach((b, i) => { b.dataset.k = 'ABC'[i]; b.classList.toggle('primary', i === 0); });
  lampBtn = btns[3]; uvBtn = btns[5];
  groups.A = [btns[3]]; groups.B = [btns[4]]; groups.C = [btns[5]];
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.remote = async () => { await pick('B'); await ctx.sleep(400); if (!ctx.alive) return; await press(); if (ctx.alive) ctx.info('Kiểm tra', 'Điều khiển phát xung <b>tia hồng ngoại</b>: mắt người không thấy, mắt thu của ti vi nhận được.'); };
  void fix; void solid; void SD;
  paintThermal({ lamp: true }); paintTV(0); paintNote(false); lglow.set(1);
  status('Trạm A · camera nhiệt (hồng ngoại)', 'Phòng có người ngồi, cốc trà nóng, cửa sổ lạnh. Màn hình camera nhiệt: vàng – đỏ là nóng, xanh tím là lạnh. Bấm "Tắt đèn".');
}

export const page610 = {
  title: 'Hồng ngoại, ánh sáng, tử ngoại',
  caption: ['Hình 6.10. Camera nhiệt, điều khiển ti vi và đèn tử ngoại', 'Chọn trạm A, B, C rồi bấm nút của trạm'],
  html,
  scene,
};
