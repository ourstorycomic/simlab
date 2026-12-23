// Chương 3 — Từ trường · trang 3.10 (MỞ RỘNG): lực Lorentz, chuyển động tròn của hạt mang điện trong từ trường đều (Dạng 9).
// Mô hình "ống đo e/m": bóng thuỷ tinh chứa khí loãng, súng electron ở đáy bắn chùm electron nằm ngang; hai cuộn Helmholtz (trục
// hướng về người xem) tạo từ trường đều B dọc trục → chùm electron cong thành vòng tròn phát sáng bán kính r = m·v/(|q|·B).
// Chuyển sang "hạt dương (tượng trưng)": cùng khối lượng, điện tích trái dấu → lệch về phía ngược lại.
// Tỉ lệ: 1 đơn vị cảnh = 10 cm. Số liệu đề Dạng 9 (B = 0,01 T) cho r = 5,7 mm — quá nhỏ trong bóng nên mô hình dùng B cỡ mT.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, sciA, lorentz, orbitR, E_CHARGE, M_E } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import {
  P, bench, rbox, disc, routeWire, solid, readout, tagPill, post, tipOf, dcSupply, arrow, canvas2d, canvasTex, shot,
} from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, LINE = 0x2f5a9a, VEL = 0x2f6fb0;
const C = new THREE.Vector3(-0.2, 1.25, 0.2);   // tâm bóng
const RB = 0.8, RC = 1.08, ZC = 0.6;           // bán kính bóng, bán kính cuộn Helmholtz, nửa khoảng cách hai cuộn
const UNIT_M = 0.1;                             // 1 đơn vị = 10 cm

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead"><b>Phần mở rộng.</b> Lực từ lên dây dẫn thực chất là tổng các lực tác dụng lên từng hạt mang điện chuyển động trong dây.
Lực từ tác dụng lên <b>một hạt mang điện chuyển động</b> trong từ trường gọi là <b>lực Lorentz</b>.</p>

<h3>1. Lực Lorentz</h3>
${keybox('Công thức', `
<div class="fx"><b>f = |q|·v·B·sinα</b></div>
<p>q (C): điện tích hạt · v (m/s): tốc độ · B (T) · α: góc giữa <b>v</b> và <b>B</b>.</p>
<p><b>Chiều:</b> quy tắc bàn tay trái, chiều từ cổ tay đến ngón giữa là chiều của <b>v</b> khi <b>q &gt; 0</b>; với hạt mang điện âm
(electron) lực có chiều <b>ngược lại</b>.</p>`)}
<p>Lực Lorentz luôn <b>vuông góc với vận tốc</b> nên <b>không sinh công</b>: nó không làm thay đổi tốc độ (động năng) của hạt, chỉ làm
<b>đổi hướng</b> chuyển động.</p>

<h3>2. Hạt bay vuông góc vào từ trường đều</h3>
${keybox('Chuyển động tròn đều', `
<p>Lực Lorentz đóng vai trò lực hướng tâm: |q|vB = mv²/r →</p>
<div class="fx"><b>r = m·v / (|q|·B)</b></div>
<p>B tăng gấp đôi → r giảm một nửa; v tăng gấp đôi → r tăng gấp đôi.</p>`)}
<p><b>Ví dụ (Dạng 9).</b> Electron (m = 9,1·10⁻³¹ kg, |q| = 1,6·10⁻¹⁹ C) bay vuông góc vào từ trường đều 0,01 T với tốc độ 10⁷ m/s.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>f = |q|vB = 1,6·10⁻¹⁹·10⁷·0,01 = <b>1,6·10⁻¹⁴ N</b></div>
<div>r = (9,1·10⁻³¹·10⁷) / (1,6·10⁻¹⁹·0,01) ≈ <b>5,7·10⁻³ m = 5,7 mm</b></div>
</div>
<p>Trên mô hình (ống đo e/m), từ trường chỉ vài mT nên vòng electron to cỡ vài cm, nhìn thấy được nhờ khí loãng trong bóng phát sáng.</p>

${predict({
  q: 'Đang có vòng electron bán kính r. Tăng cảm ứng từ B lên gấp đôi (giữ nguyên tốc độ electron). Vòng electron:',
  options: ['Nhỏ lại còn bán kính r/2', 'To ra bán kính 2r', 'Giữ nguyên bán kính nhưng electron quay nhanh hơn hai lần trên cùng quỹ đạo', 'Biến mất vì electron bị dừng lại'],
  answer: 'a', run: 'gapdoi',
  explain: 'r = mv/(|q|B) tỉ lệ nghịch với B → B gấp đôi thì r giảm một nửa.',
})}

${tf({
  stem: 'Một electron bay vuông góc với các đường sức vào một từ trường đều.',
  items: [
    { s: 'Lực Lorentz tác dụng lên electron luôn vuông góc với vận tốc của nó.', a: true, why: 'Lực Lorentz ⊥ v (và ⊥ B).' },
    { s: 'Lực Lorentz làm tốc độ của electron tăng dần.', a: false, why: 'Lực ⊥ v nên không sinh công — tốc độ không đổi, chỉ hướng chuyển động thay đổi.' },
    { s: 'Electron chuyển động tròn đều với bán kính r = mv/(|q|B).', a: true, why: 'Lực Lorentz là lực hướng tâm.' },
    { s: 'Một proton bay vào cùng chỗ với cùng vận tốc sẽ lệch về cùng phía với electron.', a: false, why: 'Điện tích trái dấu → lực Lorentz ngược chiều → lệch về phía ngược lại.' },
  ],
})}

${shortAns([
  { q: 'Electron bay vuông góc vào từ trường đều B = 2,0 mT với tốc độ 1,6·10⁷ m/s. Bán kính quỹ đạo bằng bao nhiêu cm (làm tròn đến hàng phần mười)?', a: 4.6, tol: 0.012, unit: 'cm',
    why: 'r = 9,1·10⁻³¹·1,6·10⁷ / (1,6·10⁻¹⁹·2,0·10⁻³) = 4,55·10⁻² m ≈ 4,6 cm.' },
])}

${teacher(`<p>Ống đo e/m thật: bóng chứa khí hêli áp suất thấp, electron va chạm làm khí phát sáng xanh dọc đường đi. Cuộn Helmholtz là hai
cuộn dây tròn giống nhau đặt song song, cách nhau bằng bán kính → từ trường giữa hai cuộn gần như đều. Liên hệ: cực quang, máy gia tốc
vòng, khối phổ kế (tách đồng vị theo bán kính quỹ đạo).</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // hai cuộn Helmholtz trên giá gỗ
  const later = [];
  const coilPosts = [];
  [-1, 1].forEach((s) => {
    const z = C.z + s * ZC;
    const ringM = solid(new THREE.TorusGeometry(RC, 0.045, 14, 80), P.copper, { crease: 0 });
    ringM.position.set(C.x, C.y, z); ctx.add(ringM);
    const band = solid(new THREE.TorusGeometry(RC, 0.049, 4, 72, 0.25), 0x8f949a, { crease: 0 });   // đai kẹp
    band.position.set(C.x, C.y, z); band.rotation.z = -Math.PI / 2 - 0.125; ctx.add(band);
    const cradle = rbox(0.5, C.y - RC - 0.04 - B0, 0.2, 0.04, P.wood); cradle.position.set(C.x, B0, z); ctx.add(cradle);
    const p = post(s < 0 ? P.wireBlack : P.wireRed, 0.8); p.position.set(C.x + 0.45, B0, z); later.push(p); coilPosts.push(p);
    const dLeg = routeWire([V(C.x + 0.24, C.y - RC + 0.12, z), V(C.x + 0.4, C.y - RC + 0.02, z), V(C.x + 0.45, B0 + 0.09, z)], P.copper, { r: 0.012, rad: 0.05 });
    ctx.add(dLeg, { pop: false });
  });
  // dây nối tiếp hai cuộn (vắt qua phía trên bên phải)
  const a45 = Math.PI / 4;
  const link = routeWire([V(C.x + RC * Math.cos(a45), C.y + RC * Math.sin(a45), C.z - ZC), V(C.x + RC * Math.cos(a45) + 0.06, C.y + RC * Math.sin(a45) + 0.06, C.z),
    V(C.x + RC * Math.cos(a45), C.y + RC * Math.sin(a45), C.z + ZC)], P.copper, { r: 0.013, rad: 0.2 });
  ctx.add(link, { pop: false });

  // bảng nền phía sau: kí hiệu ⊙ / ⊗ cho chiều B như hình vẽ trong sách — nhìn vào là biết B hướng ra hay vào
  const [bc, bg] = canvas2d(900, 760);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 1.9), new THREE.MeshBasicMaterial({ map: canvasTex(bc) }));
  board.position.set(C.x, C.y + 0.05, C.z - ZC - 0.16); board.raycast = () => {};
  const boardBack = rbox(2.33, C.y + 1.0 - B0 + 0.04, 0.04, 0.03, 0x4a4f57); boardBack.position.set(C.x, B0, C.z - ZC - 0.19);
  ctx.add(boardBack); ctx.add(board, { pop: false });
  function drawBoard(sB) {
    bg.fillStyle = '#e9e4d6'; bg.fillRect(0, 0, 900, 760);
    bg.strokeStyle = '#2f5a9a'; bg.fillStyle = '#2f5a9a'; bg.lineWidth = 4;
    for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) {
      const x = 70 + i * 95, y = 150 + j * 88;
      bg.beginPath(); bg.arc(x, y, 17, 0, 7); bg.stroke();
      if (sB > 0) { bg.beginPath(); bg.arc(x, y, 5, 0, 7); bg.fill(); }
      else { bg.beginPath(); bg.moveTo(x - 10, y - 10); bg.lineTo(x + 10, y + 10); bg.moveTo(x + 10, y - 10); bg.lineTo(x - 10, y + 10); bg.stroke(); }
    }
    bg.fillStyle = '#e9e4d6'; bg.fillRect(0, 0, 900, 100);
    bg.fillStyle = '#2a2d33'; bg.font = '700 38px "Be Vietnam Pro"'; bg.textAlign = 'center';
    bg.fillText(sB > 0 ? 'B hướng RA phía người xem (⊙)' : 'B hướng VÀO trong (⊗)', 450, 66);
    board.material.map.needsUpdate = true;
  }

  // bóng thuỷ tinh + đế + súng electron (đặt lệch trái giữa bóng, bắn ngang sang phải → vòng hạt âm ở trên, hạt dương ở dưới)
  const sock = disc(0.2, C.y - RB - B0 + 0.04, P.bakelite, { seg: 32 }); sock.position.set(C.x, B0, C.z); ctx.add(sock);
  const glass = solid(new THREE.SphereGeometry(RB, 48, 32), 0xdfe9ec, { opacity: 0.12, crease: 0, edge: false, shadow: false });
  glass.position.copy(C); glass.renderOrder = 5; glass.material.depthWrite = false; ctx.add(glass, { pop: false });
  const rim = solid(new THREE.TorusGeometry(RB, 0.006, 6, 96), 0x9fb3bb, { crease: 0, edge: false, shadow: false }); rim.position.copy(C); ctx.add(rim, { pop: false });
  const G = V(C.x - 0.32, C.y, C.z);                        // miệng súng electron
  const gunStem = disc(0.022, RB - 0.02, P.steel, { seg: 12, crease: 0 }); gunStem.position.set(C.x - 0.45, C.y - RB + 0.02, C.z); ctx.add(gunStem);
  const gun = disc(0.045, 0.2, P.steel, { seg: 18, crease: 0, y0: -0.2 }); gun.rotation.z = Math.PI / 2; gun.position.set(G.x, G.y, G.z); ctx.add(gun);
  const anode = disc(0.065, 0.02, 0x8f949a, { seg: 20, crease: 0 }); anode.rotation.z = Math.PI / 2; anode.position.set(G.x - 0.012, G.y, G.z); ctx.add(anode);
  // khối cọc của súng electron bên trái đế bóng (dây trong đế dẫn lên súng)
  const gb = rbox(0.16, 0.05, 0.36, 0.02, P.bakelite); gb.position.set(C.x - 0.42, B0, C.z); ctx.add(gb);
  const sockPosts = [-0.1, 0.1].map((dz, i) => { const p = post(i ? P.wireBlack : P.wireRed, 0.75); p.position.set(C.x - 0.42, B0 + 0.05, C.z + dz); later.push(p); return p; });
  ctx.add(routeWire([V(C.x - 0.35, B0 + 0.06, C.z), V(C.x - 0.19, B0 + 0.06, C.z)], P.copper, { r: 0.012 }), { pop: false });

  // hai nguồn: cuộn Helmholtz (sau phải), cao áp cho súng electron (sau trái)
  const supC = dcSupply({ title: 'NGUỒN CUỘN DÂY', flipLabel: 'ĐẢO CHIỀU B' }); supC.obj.position.set(1.65, B0, -0.85); later.push(supC.obj);
  const supG = dcSupply({ title: 'NGUỒN CAO ÁP', flipLabel: 'BẬT SÚNG' }); supG.obj.position.set(-1.75, B0, -0.85); later.push(supG.obj);
  const T = (o) => tipOf(o);
  const [tCB, tCF] = coilPosts.map(T), [tS1, tS2] = sockPosts.map(T);
  const cP = T(supC.plus), cM = T(supC.minus), gP = T(supG.plus), gM = T(supG.minus);
  later.forEach((o) => ctx.add(o));
  const Y0 = B0 + 0.017;
  const out = (t, dz) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + dz)];
  const upX = (t, ox) => [V(t.x + ox, Y0, t.z), V(t.x + ox * 0.3, t.y + 0.012, t.z), t];
  const upZ = (t, oz) => [V(t.x, Y0, t.z + oz), V(t.x, t.y + 0.012, t.z + oz * 0.3), t];
  const ws = [
    routeWire([...out(cM, 0.3), V(tCB.x, Y0, cM.z + 0.3), ...upZ(tCB, 0.1)], P.wireBlack),
    routeWire([...out(cP, 0.42), V(tCF.x + 0.22, Y0, cP.z + 0.42), V(tCF.x + 0.22, Y0, tCF.z), ...upX(tCF, 0.12)], P.wireRed),
    routeWire([...out(gP, 0.2).slice(0, 2), V(gP.x, Y0, gP.z + 0.2), V(gP.x, Y0, tS1.z), ...upX(tS1, -0.14)], P.wireRed),
    routeWire([...out(gM, 0.2).slice(0, 2), V(gM.x, Y0, gM.z + 0.2), V(gM.x, Y0, tS2.z), ...upX(tS2, -0.14)], P.wireBlack),
  ];
  ws.forEach((w) => ctx.add(w, { pop: false }));
  const cDots = [ws[0], ws[1]].map((w) => { const d = currentDots(w.userData.curve, 9, CUR); ctx.add(d.obj, { pop: false }); return d; });

  // chùm hạt: mỗi loại hạt một quỹ đạo phát sáng (vẽ dần theo hạt), hạt chạy trên quỹ đạo, vectơ v và f có nhãn
  const KIND = {
    e: { q: -1, beam: 0x7fb8ff, glow: 0x5f9fff, dot: 0xe2f0ff, name: 'Electron (−)' },
    p: { q: 1, beam: 0xffb27a, glow: 0xff8a4a, dot: 0xfff0e2, name: 'Hạt dương (+)' },
  };
  const tracks = {};
  Object.entries(KIND).forEach(([k, K]) => {
    const beamMat = new THREE.MeshBasicMaterial({ color: K.beam, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
    const glowMat = new THREE.MeshBasicMaterial({ color: K.glow, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false });
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 10), new THREE.MeshBasicMaterial({ color: K.dot }));
    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), glowMat); dot.add(halo);
    dot.visible = false; dot.renderOrder = 7; ctx.add(dot, { pop: false });
    const vA = arrow(VEL, { r: 0.016, head: 0.09 }), fA = arrow(FORCE, { r: 0.018, head: 0.1 });
    vA.visible = fA.visible = false; ctx.add(vA, { pop: false }); ctx.add(fA, { pop: false });
    const vT = tagPill('v', V(0, 0, 0), null, { color: '#2f6fb0', h: 0.11 }), fT = tagPill('F', V(0, 0, 0), null, { color: '#c8553d', h: 0.11 });
    vT.obj.visible = fT.obj.visible = false; ctx.add(vT.obj, { pop: false }); ctx.add(fT.obj, { pop: false });
    tracks[k] = { K, beamMat, glowMat, beam: null, glow: null, hit: null, dot, vA, fA, vT, fT, O: C.clone(), R: 0, n0: V(0, 1, 0), phiMax: 0, prog: 0, idx: 0 };
  });
  const rR = readout('r = 0 cm', V(C.x + 1.3, 2.2, 0.9), V(C.x, C.y + 0.3, C.z), { color: '#2f5a9a', minChars: 12, h: 0.13 });
  const rF = readout('f = 0', V(C.x - 1.4, 2.15, 0.9), V(G.x, G.y + 0.05, G.z), { color: '#c8553d', minChars: 16, h: 0.12 });
  ctx.add(rR.obj, { pop: false }); ctx.add(rF.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let Bm = 2.0, v7 = 1.0, sB = 1, mode = 'e', on = false, t = 0, busy = false, lastBoard = 0;
  const Bt = () => Bm * 1e-3, vel = () => v7 * 1e7;
  const at = (tr, phi) => tr.O.clone().add(V(Math.sin(phi) * tr.R, 0, 0)).addScaledVector(tr.n0, -Math.cos(phi) * tr.R);
  const active = () => (mode === 'both' ? ['e', 'p'] : [mode]);
  function build(k) {
    const tr = tracks[k];
    [tr.beam, tr.glow, tr.hit].forEach((m) => { if (m) { ctx.remove(m); m.geometry.dispose(); } });
    tr.beam = tr.glow = tr.hit = null;
    if (!on || !active().includes(k)) { tr.dot.visible = tr.vA.visible = tr.fA.visible = tr.vT.obj.visible = tr.fT.obj.visible = false; return; }
    const r = orbitR(M_E, vel(), E_CHARGE, Bt());
    tr.R = r / UNIT_M;
    // lúc bắn ra: v = +x, B = sB·z → v × B = −sB·y; lực = q(v × B) → hạt âm lệch +sB·y, hạt dương lệch −sB·y
    tr.n0 = V(0, -tr.K.q * sB, 0);
    tr.O = G.clone().addScaledVector(tr.n0, tr.R);
    tr.phiMax = 2 * Math.PI;
    for (let i = 1; i <= 720; i++) { const ph = (i / 720) * 2 * Math.PI; if (at(tr, ph).distanceTo(C) > RB - 0.03) { tr.phiMax = ph; break; } }
    const pts = []; const N = Math.max(12, Math.round(tr.phiMax * 48));
    for (let i = 0; i <= N; i++) pts.push(at(tr, (i / N) * tr.phiMax));
    const curve = new THREE.CatmullRomCurve3(pts, false);
    tr.beam = new THREE.Mesh(new THREE.TubeGeometry(curve, N * 2, 0.012, 8, false), tr.beamMat);
    tr.glow = new THREE.Mesh(new THREE.TubeGeometry(curve, N * 2, 0.042, 8, false), tr.glowMat);
    [tr.beam, tr.glow].forEach((m) => { m.raycast = () => {}; m.renderOrder = 6; m.geometry.setDrawRange(0, 0); ctx.add(m, { pop: false }); });
    if (tr.phiMax < 2 * Math.PI - 1e-6) { tr.hit = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), tr.glowMat); tr.hit.position.copy(at(tr, tr.phiMax)); tr.hit.visible = false; tr.hit.renderOrder = 6; ctx.add(tr.hit, { pop: false }); }
    tr.prog = 0;                                             // quỹ đạo hiện dần theo hạt đầu tiên bay ra
  }
  function rebuild() {
    supC.screen.show(`${fix(Bm, 1).replace(',', '.')} mT`);
    supG.screen.show(on ? `${fix(v7, 1).replace(',', '.')}e7` : 'OFF');
    if (sB !== lastBoard) { lastBoard = sB; drawBoard(sB); }
    const r = orbitR(M_E, vel(), E_CHARGE, Bt());
    rR.set(`r = ${fix(r * 100, 1)} cm`);
    rF.set(`f = ${sciA(lorentz(E_CHARGE, vel(), Bt()), 1)} N`);
    build('e'); build('p');
    statusNow();
  }
  function statusNow() {
    if (!on) { ctx.status('<div class="st-op">Súng electron đang tắt</div>Bấm Bắn hạt để thấy chùm hạt trong từ trường đều của hai cuộn Helmholtz.'); return; }
    const r = orbitR(M_E, vel(), E_CHARGE, Bt());
    const who = mode === 'both' ? 'Hạt âm lệch LÊN, hạt dương lệch XUỐNG' : `${KIND[mode].name}: lệch ${(-KIND[mode].q * sB) > 0 ? 'lên' : 'xuống'}`;
    ctx.status(`<div class="st-op">${who} — quỹ đạo tròn r = ${fix(r * 100, 1)} cm</div>
      Lực Lorentz (đỏ) luôn vuông góc với vận tốc (xanh) và hướng vào tâm vòng tròn; nó chỉ bẻ cong đường đi, không làm hạt nhanh lên hay chậm lại.
      v = ${fix(v7, 1)}·10⁷ m/s, B = ${fix(Bm, 1)} mT → f = |q|vB = ${sciA(lorentz(E_CHARGE, vel(), Bt()), 1)} N.`);
  }

  const PER = 2.6;                                             // chu kì hiển thị (làm chậm)
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); t += dt;
    cDots.forEach((d, i) => { d.set(true); d.update(dt, 0.4 * sB * (i ? 1 : -1)); });
    active().forEach((k) => {
      const tr = tracks[k];
      if (!on || !tr.beam) return;
      const frac = tr.phiMax / (2 * Math.PI);
      // hạt đầu tiên: vẽ dần quỹ đạo; sau đó hạt chạy vòng (hoặc chạy tới thành bóng rồi bắn lại)
      const tracing = tr.prog < 1;
      tr.prog = Math.min(1, tr.prog + dt / (PER * frac));
      const n = tr.beam.geometry.index.count;
      tr.beam.geometry.setDrawRange(0, Math.floor(n * tr.prog)); tr.glow.geometry.setDrawRange(0, Math.floor(n * tr.prog));
      if (tr.hit) tr.hit.visible = tr.prog >= 1;
      if (tracing && tr.prog === 1 && k === active()[0]) {
        const radius = orbitR(M_E, vel(), E_CHARGE, Bt());
        sfx.pitchOf((radius - 0.005) / 0.11, { vol: 0.5 });
      }
      const u = tr.prog < 1 ? tr.prog * frac : ((t / PER) % frac) / frac * frac;
      const ph = u * 2 * Math.PI, p = at(tr, ph);
      const tang = V(Math.cos(ph), 0, 0).addScaledVector(tr.n0, Math.sin(ph)).normalize();
      const toC = tr.O.clone().sub(p).normalize();
      tr.dot.visible = tr.vA.visible = tr.fA.visible = tr.vT.obj.visible = tr.fT.obj.visible = true;
      tr.dot.position.copy(p);
      tr.vA.aim(p, tang, 0.36); tr.fA.aim(p, toC, 0.28);
      tr.vT.at(p.clone().addScaledVector(tang, 0.47)); tr.fT.at(p.clone().addScaledVector(toC, 0.4));
    });
  });

  async function setB(v, ms = 700) {
    if (busy) return; busy = true;
    const from = Bm;
    await ctx.tween(ms, (k) => { Bm = from + (v - from) * k; supC.screen.show(`${fix(Bm, 1).replace(',', '.')} mT`); });
    Bm = v; sliderB.set(v); rebuild(); busy = false;
  }
  const look = () => shot(ctx, V(C.x, C.y, C.z), { zoom: 0.5, hold: 4500 });
  ctx.runs.gapdoi = async () => {
    if (!on) { on = true; sfx.toggle(true, { vol: 0.55 }); bOn.innerHTML = ic('stop', 'Tắt súng'); }
    look();
    Bm = 1.5; sliderB.set(1.5); rebuild(); await ctx.sleep(3200); if (ctx.alive) await setB(3.0, 900);
    ctx.info('Kiểm tra', 'B từ 1,5 mT lên 3,0 mT: bán kính vòng electron giảm từ 3,8 cm xuống 1,9 cm — đúng một nửa.');
  };

  const sliderB = rangeCtl({ label: 'B', min: 0.8, max: 4, step: 0.1, value: Bm, unit: 'mT', show: (v) => fix(v, 1), onInput: (v) => { Bm = v; rebuild(); } });
  const sliderV = rangeCtl({ label: 'v', min: 0.4, max: 1.6, step: 0.05, value: v7, unit: '·10⁷ m/s', show: (v) => fix(v, 2), onInput: (v) => { v7 = v; rebuild(); } });
  const MODES = ['e', 'p', 'both'], MNAME = { e: 'Hạt: electron (−)', p: 'Hạt: dương (+)', both: 'Hạt: so sánh cả hai' };
  const [bOn] = ctx.controls([
    { label: ic('play', 'Bắn hạt'), primary: true, onClick: (b) => { on = !on; sfx.toggle(on, { vol: 0.55 }); b.innerHTML = on ? ic('stop', 'Tắt súng') : ic('play', 'Bắn hạt'); rebuild(); if (on) look(); } },
    { label: ic('swap', MNAME.e), onClick: (b) => {
      mode = MODES[(MODES.indexOf(mode) + 1) % 3]; b.innerHTML = ic('swap', MNAME[mode]); rebuild(); if (on) look();
      if (mode === 'p') ctx.info('Hạt mang điện dương (tượng trưng)', 'Cùng khối lượng và độ lớn điện tích như electron nhưng dấu dương → lực Lorentz ngược chiều → cong về phía ngược lại.');
      if (mode === 'both') ctx.info('So sánh', 'Cùng bay ra một chỗ, cùng vận tốc: hạt âm (xanh) cong lên, hạt dương (cam) cong xuống — lực Lorentz đổi chiều theo dấu điện tích.');
    } },
    { label: ic('magnetU', 'Đổi chiều B'), onClick: async () => { if (busy) return; busy = true; await supC.flip(ctx); if (!ctx.alive) return; sfx.click({ vol: 0.45 }); sB = -sB; busy = false; rebuild(); if (on) look(); } },
    sliderB, sliderV,
  ]);
  wireShort(ctx.page);
  rebuild();
}

export const page310 = {
  title: 'Mở rộng: lực Lorentz',
  caption: ['Hình 3.10. Ống đo e/m: chùm electron chuyển động tròn', 'Bắn hạt, chỉnh B và v; đổi sang hạt dương hoặc so sánh cả hai'],
  html,
  scene,
};
