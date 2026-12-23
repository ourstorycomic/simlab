// Chương 6 · trang 6.9: ứng dụng sóng vô tuyến và vi sóng; lò vi sóng (Dạng 6). Ô "Mở rộng": sóng ngắn phản xạ ở tầng điện li, vi sóng xuyên qua tới vệ tinh.
// Trạm A — lò vi sóng: nắp trên trong suốt để thấy magnetron + ống dẫn sóng; cửa có tấm lưới kim loại (nhìn xuyên được, mở/đóng được).
//   Vi sóng (chấm đỏ) đi từ ống dẫn sóng, phản xạ ở vỏ kim loại và ở tấm lưới cửa, dồn vào bát súp trên đĩa xoay.
//   Bên phải: hình phóng to 9 phân tử nước trong súp — mỗi phân tử quay theo điện trường E đổi chiều liên tục → nóng lên.
// Trạm B (Mở rộng, người dùng duyệt 2026-11-30): mặt cắt Trái Đất + tầng điện li; sóng ngắn phản xạ qua lại tới nơi xa, vi sóng xuyên qua tới vệ tinh.
import { sfx as fx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, solid, arrow, readout, lcdPlate, glow, tagPill, decal, shot } from './mem-kit.js';
import { SD, screenMesh, panelMesh, knob, dipole } from './sd-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;

const html = `
<p class="lead">Sóng vô tuyến và vi sóng là hai vùng có bước sóng dài nhất của thang sóng điện từ. Chúng mang tiếng nói, hình ảnh, dữ liệu đi khắp nơi và còn dùng để hâm nóng thức ăn.</p>

<h3>1. Sóng vô tuyến và vi sóng</h3>
<ul>
  <li><b>Sóng vô tuyến</b> (từ cỡ 1 m đến hàng km): phát ra từ ăng-ten, mạch dao động; dùng trong <b>phát thanh, truyền hình</b>.</li>
  <li><b>Vi sóng</b> (khoảng 1 mm – 1 m): phát ra từ ăng-ten, magnetron; dùng cho <b>điện thoại di động, Wi-Fi, radar, lò vi sóng, liên lạc vệ tinh</b>. Vi sóng <b>làm nóng vật chứa nước</b>.</li>
</ul>

<h3>2. Lò vi sóng hoạt động thế nào?</h3>
<p>Bộ phận <b>magnetron</b> phát ra vi sóng tần số khoảng <b>2,45 GHz</b>. Vi sóng đi theo ống dẫn sóng vào khoang lò.
Điện trường của vi sóng đổi chiều liên tục làm các <b>phân tử nước</b> trong thức ăn <b>quay qua quay lại</b> liên tục. Ma sát giữa các phân tử làm thức ăn nóng lên.</p>
<p><b>Vỏ kim loại</b> và <b>tấm lưới ở cửa</b> phản xạ vi sóng, giữ nó ở trong lò. Lỗ của tấm lưới nhỏ hơn bước sóng (khoảng 12 cm) rất nhiều nên vi sóng không lọt ra, còn ánh sáng (bước sóng rất ngắn) đi qua được để ta nhìn vào trong.</p>
${keybox('Ghi nhớ', `<p>Lò vi sóng: <b>vi sóng</b> (≈ 2,45 GHz, λ ≈ 12 cm) → phân tử nước quay theo điện trường đổi chiều → ma sát → <b>nóng</b>. Vỏ kim loại và lưới cửa <b>phản xạ</b> vi sóng.</p>`)}

<div class="keybox"><div class="keybox-title">Mở rộng — tầng điện li</div>
<p><b>Sóng ngắn</b> (thuộc sóng vô tuyến) đi được rất xa vì <b>phản xạ qua lại giữa tầng điện li và mặt đất</b>. <b>Sóng cực ngắn, vi sóng</b> xuyên qua tầng điện li nên được dùng để <b>liên lạc vệ tinh</b>. (Trạm B của mô hình.)</p></div>

<p><b>Bẫy hay gặp:</b> cho rằng lò vi sóng làm nóng bằng tia hồng ngoại hay tia tử ngoại; hoặc cho rằng vi sóng làm thức ăn "nhiễm phóng xạ". Vi sóng chỉ làm các phân tử nước dao động mạnh hơn, tức là làm nóng.</p>

${predict({
  q: 'Đặt một bát súp và một bát bằng sứ khô, rỗng vào lò vi sóng rồi bật lò. Sau ít phút, vật nào nóng lên nhiều nhất?',
  options: ['Bát sứ rỗng', 'Súp trong bát', 'Cả hai nóng như nhau', 'Không vật nào nóng'],
  answer: 'b', run: 'hamSup',
  explain: 'Vi sóng làm nóng vật chứa nước: các phân tử nước trong súp quay qua lại theo điện trường, ma sát sinh nhiệt. Bát sứ khô ít nước nên ít nóng (chỉ ấm lên do súp truyền nhiệt).',
})}

${tf({
  stem: 'Về lò vi sóng và các ứng dụng của vi sóng:',
  items: [
    { s: 'Lò vi sóng dùng sóng điện từ có tần số khoảng 2,45 GHz.', a: true, why: 'Đó là vi sóng, bước sóng khoảng 12 cm.' },
    { s: 'Thức ăn nóng lên vì vi sóng làm các phân tử nước quay qua lại liên tục.', a: true, why: 'Điện trường đổi chiều làm phân tử nước quay theo, ma sát giữa chúng sinh nhiệt.' },
    { s: 'Tấm lưới kim loại ở cửa lò cho vi sóng lọt ra ngoài để ta nhìn thấy bên trong.', a: false, why: 'Tấm lưới phản xạ vi sóng, giữ vi sóng trong lò; ta nhìn thấy bên trong nhờ ánh sáng đi qua lỗ lưới.' },
    { s: 'Điện thoại di động, Wi-Fi và radar đều dùng vi sóng.', a: true, why: 'Theo bảng thang sóng: vi sóng dùng cho điện thoại, Wi-Fi, radar, vệ tinh.' },
  ],
})}

${teacher(`<p>Khoang lò được vẽ với nắp trên trong suốt để thấy magnetron và ống dẫn sóng. Đường đi của vi sóng là hình minh hoạ cho sự phản xạ, không phải đường đi thật.
Hình phóng to phân tử nước (bên phải) phóng đại hàng trăm triệu lần; nhiệt độ súp tăng nhanh hơn thật để quan sát. Trạm B là phần Mở rộng.</p>`)}
`;

/** Phân tử nước: O đỏ, hai H trắng góc 104,5°; mômen lưỡng cực hướng từ O về phía giữa hai H (trục +x cục bộ). */
function waterMol() {
  const g = new THREE.Group();
  g.add(ball(0.075, 0xc8553d));
  const a = (104.5 / 2) * (Math.PI / 180);
  [-1, 1].forEach((s) => { const h = ball(0.05, 0xece8df); h.position.set(0.085 * Math.cos(a), 0.085 * Math.sin(a) * s, 0); g.add(h); });
  return g;
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group() };

  /* ===== Trạm A: lò vi sóng ===== */
  const A = G.A;
  const OX0 = -1.78, OX1 = 0.77, CX1 = 0.27, OY0 = B0, OY1 = B0 + 1.2, OZ0 = -0.62, OZ1 = 0.6, T = 0.05;
  const shell = 0xd9d4c8, inner = 0xbfc4c8;
  const box = (w, h, d, x, y, z, hex, o) => { const m = rbox(w, h, d, 0.02, hex, o); m.position.set(x, y, z); A.add(m); return m; };
  box(OX1 - OX0, T, OZ1 - OZ0, (OX0 + OX1) / 2, OY0, (OZ0 + OZ1) / 2, shell);                    // đáy
  box(OX1 - OX0, OY1 - OY0, T, (OX0 + OX1) / 2, OY0, OZ0 + T / 2, shell);                        // lưng
  box(T, OY1 - OY0, OZ1 - OZ0, OX0 + T / 2, OY0, (OZ0 + OZ1) / 2, shell);                        // vách trái
  box(T, OY1 - OY0, OZ1 - OZ0, OX1 - T / 2, OY0, (OZ0 + OZ1) / 2, shell);                        // vách phải
  box(T, OY1 - OY0 - 0.1, OZ1 - OZ0 - 0.06, CX1, OY0 + 0.05, (OZ0 + OZ1) / 2 - 0.03, inner);     // vách ngăn khoang / buồng máy
  // lòng khoang màu kim loại sáng
  box(CX1 - OX0 - 2 * T, 0.01, OZ1 - OZ0 - 0.1, (OX0 + CX1) / 2, OY0 + T, (OZ0 + OZ1) / 2, inner, { crease: 0, shadow: false });
  // nắp trên trong suốt (cắt để nhìn)
  const lid = rbox(OX1 - OX0, T, OZ1 - OZ0, 0.02, 0xc9dde4, { opacity: 0.22, crease: 30, shadow: false }); lid.material.depthWrite = false; lid.renderOrder = 6; lid.position.set((OX0 + OX1) / 2, OY1 - T, (OZ0 + OZ1) / 2); A.add(lid);
  // chân lò
  [[OX0 + 0.15, OZ0 + 0.12], [OX1 - 0.15, OZ0 + 0.12], [OX0 + 0.15, OZ1 - 0.12], [OX1 - 0.15, OZ1 - 0.12]].forEach(([x, z]) => { const f = disc(0.05, 0.02, P.bakelite, { seg: 12 }); f.position.set(x, OY0 - 0.015, z); A.add(f); });
  // buồng máy: magnetron (thân có cánh tản nhiệt) + ống dẫn sóng chạy dọc trần vào khoang
  const MX = (CX1 + OX1) / 2, MY = OY1 - 0.38;
  const mag = new THREE.Group(); mag.position.set(MX, MY, -0.05); A.add(mag);
  mag.add(rbox(0.32, 0.3, 0.32, 0.03, 0x8d949b));
  for (let i = 0; i < 6; i++) { const fin = rbox(0.36, 0.008, 0.36, 0.004, 0xb9bec4, { crease: 0 }); fin.position.y = 0.03 + i * 0.045; mag.add(fin); }
  const magTop = disc(0.07, 0.08, 0x6f767e, { seg: 18 }); magTop.position.y = 0.3; mag.add(magTop);
  const magGlow = glow('#ffb07a', 0.6); magGlow.position.y = 0.34; mag.add(magGlow);
  const magLab = decal('MAGNETRON', { h: 0.04, color: '#2a2d33', weight: 800 }); magLab.position.set(0, 0.12, 0.162); mag.add(magLab);
  const wg = rbox(MX - (OX0 + 0.75) + 0.12, 0.12, 0.26, 0.015, 0x9aa1a8); wg.position.set((MX + OX0 + 0.75) / 2, OY1 - 0.2, -0.05); A.add(wg);
  const wgLab = decal('ỐNG DẪN SÓNG', { h: 0.035, color: '#2a2d33', weight: 800 }); wgLab.position.set((MX + OX0 + 0.75) / 2 + 0.25, OY1 - 0.14, 0.081); A.add(wgLab);
  const mica = rbox(0.28, 0.012, 0.3, 0.005, 0xe8dcc0, { crease: 0 }); mica.position.set(OX0 + 0.75, OY1 - 0.215, -0.05); A.add(mica);
  // bảng điều khiển phía trước buồng máy (nửa dưới) — nửa trên để hở thấy magnetron
  const pan = panelMesh(OX1 - CX1 - 0.06, 0.6, 300, (g, w, h) => { g.fillStyle = '#c9c4b8'; g.fillRect(0, 0, w, h); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { g.fillStyle = '#e8e3d6'; g.fillRect(28 + c * 86, 210 + r * 120, 70, 90); g.fillStyle = '#5a5e64'; g.font = '700 40px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(String(r * 3 + c + 1), 63 + c * 86, 270 + r * 120); } });
  pan.position.set(MX, OY0 + 0.36, OZ1 + 0.003); A.add(pan);
  const panBox = rbox(OX1 - CX1 - 0.04, 0.66, 0.04, 0.02, shell); panBox.position.set(MX, OY0 + 0.03, OZ1 - 0.02); A.add(panBox);
  const lcd = lcdPlate(0.38, 0.11); lcd.position.set(MX, OY0 + 0.58, OZ1 + 0.006); A.add(lcd);
  const kb = knob(0.06); kb.position.set(MX, OY0 + 0.16, OZ1 + 0.03); A.add(kb);
  // đĩa xoay thuỷ tinh + bát súp
  const TX = (OX0 + CX1) / 2, TZ = 0.0;
  const tt = new THREE.Group(); tt.position.set(TX, OY0 + T + 0.03, TZ); A.add(tt);
  const roller = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 6, 40).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6f767e })); roller.position.set(TX, OY0 + T + 0.015, TZ); A.add(roller);
  const plate = disc(0.48, 0.025, 0xb8d4dc, { seg: 48, opacity: 0.45, crease: 0 }); plate.material.depthWrite = false; tt.add(plate);
  const bowlProf = [[0.001, 0], [0.16, 0], [0.18, 0.02], [0.26, 0.2], [0.27, 0.22], [0.25, 0.22], [0.17, 0.04], [0.001, 0.04]].map(([r, y]) => new THREE.Vector2(r, y));
  const bowl = solid(new THREE.LatheGeometry(bowlProf, 40), 0xe7e1d2, { crease: 50, side: THREE.DoubleSide }); bowl.position.y = 0.025; tt.add(bowl);
  const soupMat = new THREE.MeshBasicMaterial({ color: 0xc98a3a });
  const soup = new THREE.Mesh(new THREE.CircleGeometry(0.235, 40).rotateX(-Math.PI / 2), soupMat); soup.position.y = 0.025 + 0.17; tt.add(soup);
  const steamG = new THREE.Group(); tt.add(steamG);
  const puffs = Array.from({ length: 8 }, (_, i) => { const p = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf2efe8, transparent: true, opacity: 0, depthWrite: false })); p.userData.ph = i / 8; steamG.add(p); return p; });
  // cửa lò: khung + tấm lưới (nhìn xuyên được), bản lề ở mép trái
  const door = new THREE.Group(); door.position.set(OX0, OY0, OZ1 + 0.02); A.add(door);
  const DW = CX1 - OX0 + 0.02;
  const frame = new THREE.Group(); door.add(frame);
  [[DW, 0.1, DW / 2, 0], [DW, 0.1, DW / 2, OY1 - OY0 - 0.1], [0.12, OY1 - OY0, 0.06, 0], [0.12, OY1 - OY0, DW - 0.06, 0]].forEach(([w, h, x, y]) => { const m = rbox(w, h, 0.04, 0.015, 0x3a3e44); m.position.set(x, y, 0); frame.add(m); });
  const [mc, mg] = [document.createElement('canvas'), null]; mc.width = 512; mc.height = 512;
  const g2 = mc.getContext('2d'); g2.fillStyle = 'rgba(40,46,52,0.32)'; g2.fillRect(0, 0, 512, 512); g2.fillStyle = 'rgba(25,28,32,0.75)';
  for (let y = 0; y < 512; y += 10) for (let x = 0; x < 512; x += 10) { g2.beginPath(); g2.arc(x + 5, y + 5, 2.2, 0, 7); g2.fill(); }
  void mg;
  const meshTex = new THREE.CanvasTexture(mc); meshTex.colorSpace = THREE.SRGBColorSpace; meshTex.wrapS = meshTex.wrapT = THREE.RepeatWrapping; meshTex.repeat.set(3, 2);
  const meshWin = new THREE.Mesh(new THREE.PlaneGeometry(DW - 0.24, OY1 - OY0 - 0.2), new THREE.MeshBasicMaterial({ map: meshTex, transparent: true, depthWrite: false }));
  meshWin.position.set(DW / 2, (OY1 - OY0) / 2, 0.01); meshWin.raycast = () => {}; meshWin.renderOrder = 7; door.add(meshWin);
  const handle = rbox(0.05, 0.6, 0.06, 0.02, 0x8d949b); handle.position.set(DW - 0.1, 0.3, 0.05); door.add(handle);
  // tia vi sóng (đường đi phản xạ) + chấm đỏ chạy dọc
  const OUT = Vc(OX0 + 0.75, OY1 - 0.23, -0.05);
  const paths = [
    [OUT, Vc(OX0 + 0.7, OY0 + 0.15, -0.3), Vc(OX0 + 0.08, OY0 + 0.6, -0.1), Vc(TX - 0.1, OY0 + 0.3, TZ + 0.1)],
    [OUT, Vc(OX0 + 0.9, OY0 + 0.6, OZ1 - 0.02), Vc(TX + 0.2, OY0 + 0.35, -0.2), Vc(TX + 0.05, OY0 + 0.27, TZ)],
    [OUT, Vc(CX1 - 0.03, OY0 + 0.55, 0.15), Vc(OX0 + 0.35, OY0 + 0.75, OZ0 + 0.06), Vc(TX - 0.05, OY0 + 0.28, TZ - 0.05)],
  ];
  const rayMat = new THREE.MeshBasicMaterial({ color: SD.E, transparent: true, opacity: 0.35, depthWrite: false });
  const rays = paths.map((pts) => {
    const path = new THREE.CurvePath(); for (let i = 0; i < pts.length - 1; i++) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    const m = new THREE.Mesh(new THREE.TubeGeometry(path, 80, 0.007, 6), rayMat); m.raycast = () => {}; A.add(m);
    const d = currentDots(path, 10, SD.E); A.add(d.obj); return { m, d };
  });
  const tagDoor = tagPill('Lưới kim loại phản xạ vi sóng', Vc(OX0 + 0.55, OY1 + 0.32, OZ1 + 0.1), Vc(OX0 + 0.9, OY0 + 0.6, OZ1 + 0.03), { h: 0.11 }); A.add(tagDoor.obj);
  const rT = readout('t = 25 °C', Vc(TX + 0.15, OY1 + 0.55, 0.2), Vc(TX, OY0 + 0.32, TZ), { minChars: 9, h: 0.13 }); A.add(rT.obj);
  // hình phóng to phân tử nước (bên phải lò)
  const ZX = 1.88, ZY = B0 + 0.78, ZZ = 0.15;
  const zoomG = new THREE.Group(); zoomG.position.set(ZX, ZY, ZZ); A.add(zoomG);
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.035, 10, 64), new THREE.MeshBasicMaterial({ color: 0x5a5e64 })); zoomG.add(lensRing);
  const lensBack = new THREE.Mesh(new THREE.CircleGeometry(0.7, 64), new THREE.MeshBasicMaterial({ color: 0xe9d3a8, transparent: true, opacity: 0.85 })); lensBack.position.z = -0.05; zoomG.add(lensBack);
  const stem = disc(0.03, ZY - B0 - 0.72, 0x5a5e64, { seg: 12, crease: 0 }); stem.position.set(ZX, B0, ZZ - 0.05); A.add(stem);
  const foot = disc(0.2, 0.04, P.bakelite, { seg: 24 }); foot.position.set(ZX, B0, ZZ - 0.05); A.add(foot);
  const mols = [];
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const m = waterMol(); m.position.set(i * 0.36, j * 0.36, 0.02); m.userData.a = Math.random() * 6.28; m.userData.lag = 0.6 + Math.random() * 0.8; zoomG.add(m); mols.push(m); }
  const eArrows = [-0.55, 0.55].map((x) => { const a = arrow(SD.E, { r: 0.02, head: 0.09 }); zoomG.add(a); a.userData.x = x; return a; });
  const zLab = tagPill('Phân tử nước trong súp (phóng to)', Vc(ZX, ZY + 0.95, ZZ), Vc(ZX, ZY + 0.74, ZZ), { h: 0.11 }); A.add(zLab.obj);

  /* ===== Trạm B (Mở rộng): tầng điện li ===== */
  const Bg = G.B;
  const ER = 6.0, EC = Vc(0, B0 - 5.6, -0.1);
  const earth = solid(new THREE.CylinderGeometry(ER, ER, 0.7, 160, 1, false, -0.45, 0.9).rotateX(-Math.PI / 2), 0x5b8f5a, { crease: 0 });
  earth.rotation.z = 0; earth.position.copy(EC); Bg.add(earth);
  // biển phía phải (màu nước) và lớp đất dưới
  const earthEdge = new THREE.Mesh(new THREE.TorusGeometry(ER, 0.02, 6, 200, 0.9).rotateZ(Math.PI / 2 - 0.45), new THREE.MeshBasicMaterial({ color: 0x3e6b3d })); earthEdge.position.copy(EC).add(Vc(0, 0, 0.36)); Bg.add(earthEdge);
  const ION = ER + 1.05;
  const ionG = new THREE.Mesh(new THREE.CylinderGeometry(ION + 0.1, ION + 0.1, 0.7, 160, 1, true, -0.33, 0.66).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x8467b5, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
  ionG.position.copy(EC); Bg.add(ionG);
  const ionL = new THREE.Mesh(new THREE.TorusGeometry(ION, 0.012, 6, 200, 0.66).rotateZ(Math.PI / 2 - 0.33), new THREE.MeshBasicMaterial({ color: 0x8467b5 })); ionL.position.copy(EC).add(Vc(0, 0, 0.36)); Bg.add(ionL);
  const onEarth = (x, h = 0) => { const y = Math.sqrt((ER + h) ** 2 - x * x); return Vc(x, EC.y + y, 0.25); };
  const onIon = (x) => { const y = Math.sqrt(ION ** 2 - x * x); return Vc(x, EC.y + y, 0.25); };
  // trạm phát sóng ngắn (cột ăng-ten) bên trái, máy thu ở xa bên phải
  const txA = dipole({ yc: 0.42, half: 0.22, base: 0.28 }); const pT = onEarth(-2.0); txA.obj.position.set(pT.x, pT.y - 0.02, 0.25); txA.obj.rotation.z = Math.asin(2.0 / ER); Bg.add(txA.obj);
  const rxA = dipole({ yc: 0.42, half: 0.22, base: 0.28 }); const pR = onEarth(2.05); rxA.obj.position.set(pR.x, pR.y - 0.02, 0.25); rxA.obj.rotation.z = -Math.asin(2.05 / ER); Bg.add(rxA.obj);
  const rxLed = glow('#ffd27a', 0.5); rxLed.position.copy(pR).add(Vc(0, 0.45, 0.05)); Bg.add(rxLed);
  // vệ tinh trên cao + chảo mặt đất
  const sat = new THREE.Group(); sat.position.set(0.7, B0 + 1.72, 0.2); Bg.add(sat);
  sat.add(rbox(0.18, 0.18, 0.18, 0.03, 0xd9a441));
  [-1, 1].forEach((s) => { const p = rbox(0.42, 0.01, 0.16, 0.005, 0x2f5a9a, { crease: 0 }); p.position.set(s * 0.32, 0.085, 0); sat.add(p); });
  const satDish = disc(0.07, 0.03, 0xe7e1d2, { seg: 20 }); satDish.rotation.x = Math.PI; satDish.position.y = 0.0; sat.add(satDish);
  const pD = onEarth(0.2);
  const gDish = disc(0.1, 0.05, 0xe7e1d2, { seg: 20 }); gDish.position.copy(pD); gDish.rotation.z = -0.25; Bg.add(gDish);
  const gPost = disc(0.02, 0.1, 0x8d949b, { seg: 8 }); gPost.position.copy(pD).add(Vc(0, -0.06, 0)); Bg.add(gPost);
  // tia sóng ngắn: phản xạ qua lại giữa tầng điện li và mặt đất; tia vi sóng: thẳng lên xuyên qua tới vệ tinh
  const swPts = [pT.clone().add(Vc(0, 0.42, 0)), onIon(-1.0), onEarth(0.0, 0.02), onIon(1.0), pR.clone().add(Vc(0, 0.42, 0))];
  const swPath = new THREE.CurvePath(); for (let i = 0; i < swPts.length - 1; i++) swPath.add(new THREE.LineCurve3(swPts[i], swPts[i + 1]));
  const swLine = new THREE.Mesh(new THREE.TubeGeometry(swPath, 120, 0.009, 6), new THREE.MeshBasicMaterial({ color: 0x6b8f71, transparent: true, opacity: 0.6, depthWrite: false })); swLine.raycast = () => {}; Bg.add(swLine);
  const swDots = currentDots(swPath, 12, 0x3f7a4c); Bg.add(swDots.obj);
  const mwPath = new THREE.LineCurve3(pD.clone().add(Vc(0, 0.04, 0)), sat.position.clone().add(Vc(0, -0.06, 0)));
  const mwLine = new THREE.Mesh(new THREE.TubeGeometry(mwPath, 40, 0.009, 6), new THREE.MeshBasicMaterial({ color: 0x4f7cac, transparent: true, opacity: 0.6, depthWrite: false })); mwLine.raycast = () => {}; Bg.add(mwLine);
  const mwDots = currentDots(mwPath, 6, 0x2f5a9a); Bg.add(mwDots.obj);
  const tIon = tagPill('Tầng điện li', Vc(-1.0, B0 + 1.75, 0.25), onIon(-1.4), { h: 0.12 }); Bg.add(tIon.obj);
  const tSw = tagPill('Sóng ngắn: phản xạ', Vc(-1.95, B0 + 1.35, 0.6), onIon(-1.0).add(Vc(0, -0.25, 0)), { h: 0.11 }); Bg.add(tSw.obj);
  const tMw = tagPill('Vi sóng: xuyên qua', Vc(1.75, B0 + 1.7, 0.4), Vc(0.62, B0 + 1.3, 0.22), { h: 0.11 }); Bg.add(tMw.obj);
  const tMR = tagPill('MỞ RỘNG', Vc(-2.0, B0 + 1.85, 0.3), null, { h: 0.12, color: '#8467b5' }); Bg.add(tMR.obj);

  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  let active = 'A', switching = false, running = false, doorOpen = false, temp = 25, ph = 0, ePh = 0, sec = 60, swOn = true, mwOn = true;
  let ovenHum;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); ph += dt;
    // lò
    tt.rotation.y += running ? dt * 0.8 : 0;
    magGlow.set(running ? 0.6 + 0.3 * Math.sin(ph * 20) : 0);
    rays.forEach((r) => { r.m.visible = running; r.d.set(running); r.d.update(dt, 1.2); });
    if (running) { ePh += dt * 2.6; temp = Math.min(85, temp + dt * 3.2); sec = Math.max(0, sec - dt * 3); }
    const eS = Math.sin(ePh);
    eArrows.forEach((a) => { const L = Math.abs(eS) * 0.9; a.visible = running && L > 0.05; a.aim(Vc(a.userData.x, -Math.sign(eS) * 0.45, 0.05), Vc(0, Math.sign(eS) || 1, 0), L); });
    mols.forEach((m) => {
      const target = running ? (eS >= 0 ? Math.PI / 2 : -Math.PI / 2) : m.userData.a;
      let e = target - m.rotation.z; e = Math.atan2(Math.sin(e), Math.cos(e));
      m.rotation.z += e * Math.min(1, dt * 6 / m.userData.lag) + (Math.random() - 0.5) * dt * (0.5 + (temp - 25) * 0.08);
    });
    soupMat.color.set(0xc98a3a).lerp(new THREE.Color(0xd9662f), Math.min(1, (temp - 25) / 60));
    puffs.forEach((p) => { const u = (ph * 0.4 + p.userData.ph) % 1; p.position.set(0.12 * Math.sin(p.userData.ph * 20), 0.22 + u * 0.55, 0.12 * Math.cos(p.userData.ph * 17)); p.material.opacity = Math.max(0, (temp - 45) / 40) * 0.5 * Math.sin(u * Math.PI); p.scale.setScalar(0.6 + u); });
    rT.set(`t = ${fix(temp, 0)} °C`);
    lcd.show(running ? `0:${String(Math.ceil(sec)).padStart(2, '0')}` : '0:00');
    // tầng điện li
    swDots.set(swOn); swDots.update(dt, 0.9); mwDots.set(mwOn); mwDots.update(dt, 0.6);
    swLine.visible = swOn; mwLine.visible = mwOn; rxLed.set(swOn ? 0.5 + 0.5 * Math.sin(ph * 6) : 0);
  });
  async function setDoor(open) {
    doorOpen = open;
    if (open) fx.latch({ vol: 0.5 });
    const from = door.rotation.y, to = open ? -1.7 : 0;
    await ctx.tween(700, (k) => { door.rotation.y = from + (to - from) * k; });
    if (ctx.alive && active === 'A' && !switching && !open && !doorOpen) fx.latch({ vol: 0.55 });
  }
  async function cook() {
    if (active !== 'A') await pick('A');
    if (doorOpen) await setDoor(false);
    if (!ctx.alive || running) return;
    running = true; sec = 60;
    if (active === 'A' && !switching) sfx.beep(1800);
    const audio = active === 'A' && !switching ? loop(ctx, 'hum', { rate: 50, vol: 0.45 }) : null;
    ovenHum = audio;
    shot(ctx, Vc(-0.6, OY0 + 0.6, 0.3), { zoom: 0.55, hold: 4000 });
    status('Lò đang chạy: magnetron phát vi sóng 2,45 GHz', 'Vi sóng (chấm đỏ) theo ống dẫn sóng vào khoang, phản xạ ở vỏ kim loại và lưới cửa rồi dồn vào súp. Bên phải: phân tử nước quay qua lại theo điện trường đổi chiều.');
    await ctx.sleep(4200);
    if (!ctx.alive) { audio?.stop(); return; }
    shot(ctx, Vc(ZX, ZY, ZZ), { zoom: 0.5, hold: 4000 });
    await ctx.sleep(10000);
    running = false; audio?.stop(); ovenHum?.stop();
    if (ctx.alive && active === 'A' && !switching) sfx.ding();
    if (ctx.alive) status(`Hết giờ: súp đã nóng tới ${fix(temp, 0)} °C`, 'Phân tử nước dao động mạnh hơn → nhiệt độ cao hơn. (Nhiệt độ tăng nhanh hơn thật để quan sát.)');
  }
  const groups = { A: [], B: [] };
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    ovenHum?.stop();
    const old = G[active], nw = G[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, 1 - t)));
    old.visible = false; old.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    showGroup(k);
    if (k === 'A') status('Trạm A · lò vi sóng', 'Bấm "Bật lò". Nút "Mở cửa" để nhìn rõ khoang lò.');
    else status('Trạm B · Mở rộng: tầng điện li', 'Sóng ngắn (xanh rêu) phản xạ qua lại giữa tầng điện li và mặt đất nên đi rất xa; vi sóng (xanh) xuyên qua tầng điện li tới vệ tinh.');
  }
  let doorBtn;
  const btns = ctx.controls([
    { label: 'Trạm A · lò vi sóng', onClick: () => pick('A') },
    { label: 'Trạm B · tầng điện li', onClick: () => pick('B') },
    { label: ic('flame', 'Bật lò'), onClick: cook },
    { label: ic('eye', 'Mở cửa'), onClick: async () => { if (running) { status('Lò đang chạy', 'Đợi hết giờ rồi mới mở cửa.'); return; } await setDoor(!doorOpen); doorBtn.innerHTML = ic('eye', doorOpen ? 'Đóng cửa' : 'Mở cửa'); if (doorOpen) shot(ctx, Vc(-1.0, OY0 + 0.5, 0.2), { zoom: 0.55, hold: 3000 }); } },
    { label: ic('erase', 'Súp nguội lại'), onClick: () => { if (!running) { temp = 25; status('Súp ở 25 °C', 'Bấm "Bật lò".'); } } },
    { label: ic('wave', 'Sóng ngắn'), onClick: () => { swOn = !swOn; fx.toggle(swOn, { vol: 0.45 }); if (swOn) shot(ctx, Vc(0, B0 + 1.2, 0.25), { zoom: 0.6, hold: 3000 }); } },
    { label: ic('tower', 'Vi sóng – vệ tinh'), onClick: () => { mwOn = !mwOn; fx.toggle(mwOn, { vol: 0.45 }); if (mwOn) shot(ctx, Vc(0.5, B0 + 1.6, 0.2), { zoom: 0.55, hold: 3000 }); } },
  ]);
  const sel = btns.slice(0, 2); sel.forEach((b, i) => { b.dataset.k = 'AB'[i]; b.classList.toggle('primary', i === 0); });
  doorBtn = btns[3];
  groups.A = btns.slice(2, 5); groups.B = btns.slice(5, 7);
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.hamSup = async () => {
    await pick('A'); temp = 25; await cook();
    if (!ctx.alive) return;
    ctx.info('Kiểm tra', `Súp nóng lên tới <b>${fix(temp, 0)} °C</b>: vi sóng làm phân tử nước quay qua lại, ma sát sinh nhiệt. Bát sứ khô (không có nước) hầu như không hấp thụ vi sóng.`);
  };
  void P; void screenMesh;
  status('Trạm A · lò vi sóng (nắp trên trong suốt)', 'Thấy magnetron và ống dẫn sóng ở trên; khoang lò có đĩa xoay và bát súp; cửa có tấm lưới kim loại. Bấm "Bật lò".');
}

export const page69 = {
  title: 'Vô tuyến và vi sóng',
  caption: ['Hình 6.9. Lò vi sóng và (mở rộng) tầng điện li', 'Bật lò, mở cửa; trạm B: sóng ngắn và vi sóng vệ tinh'],
  html,
  scene,
};
