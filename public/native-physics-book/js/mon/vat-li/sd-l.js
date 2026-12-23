// Chương 6 · trang 6.12: ôn tập (Phần I trắc nghiệm, Phần II Đúng/Sai, Phần III trả lời ngắn) + 4 trạm kiểm chứng, mỗi lần chỉ hiện MỘT trạm.
// A (Phần II): sóng 100 MHz truyền về phía Đông, tại M E hướng lên → λ = 3 m, B = v × E = Đông × Lên = Nam.
//   Hướng trên trạm A: Đông = +x, Bắc = −z, Lên = +y; dãy vectơ: E theo +y, B theo +z (Nam) → E × B = +x (Đông) ✓.
// B (III.1): máy phát vô tuyến 120 MHz → λ = 2,5 m.   C (III.2): radar trễ 1,6·10⁻⁴ s → d = 24 km.   D (III.3): vệ tinh cao 36 000 km → t = 0,12 s.
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { mcq, tf, teacher } from '../../engine/ui.js';
import { fix, waveLambda, radarDist, waveDist, C_LIGHT, bFromEV } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, arrow, readout, flatText, lcdPlate, glow, tagPill, canvas2d, canvasTex, shot } from './mem-kit.js';
import { SD, waveTrain, dipole, counter, tapeRuler, radarDish, airplane, fTxt, sciTxt } from './sd-kit.js';
import { sfx } from './sd-sound.js';
import { currentDots } from './vl-lab.js';

const B0 = 0.07;
const DA = { f: 100e6, v: 'Đông', E: 'Lên' };
const LA = waveLambda(DA.f), BA = bFromEV(DA.E, DA.v);              // 3 m; Nam
const DB = { f: 120e6 }; const LB = waveLambda(DB.f);               // 2,5 m
const DC = { t: 1.6e-4 }; const dC = radarDist(DC.t);                // 24 000 m
const DD = { h: 3.6e7 }; const tD = DD.h / C_LIGHT;                  // 0,12 s

const html = `
<p class="lead">Ôn tập Chương 6 theo cấu trúc đề thi: Phần I trắc nghiệm nhiều lựa chọn, Phần II Đúng/Sai, Phần III trả lời ngắn. Làm xong, chọn trạm bên phải và bấm <b>Kiểm chứng</b>.</p>

<h3>Phần I. Trắc nghiệm</h3>
${mcq([
  { q: 'Sóng điện từ là', options: ['sóng dọc, truyền được trong chân không', 'sóng ngang, truyền được trong chân không', 'sóng dọc, không truyền được trong chân không', 'sóng ngang, không truyền được trong chân không'], answer: 'b', explain: 'Sóng điện từ là sóng ngang (E, B ⊥ v) và truyền được trong chân không.' },
  { q: 'Đường sức của điện trường xoáy là', options: ['đường thẳng song song cách đều', 'đường cong hở đi từ điện tích dương sang điện tích âm', 'đường cong khép kín', 'đường tròn đồng tâm quanh điện tích'], answer: 'c', explain: 'Điện trường xoáy (do từ trường biến thiên sinh ra) có đường sức khép kín.' },
  { q: 'Đèn dùng để kiểm tra tiền giả phát ra', options: ['tia hồng ngoại', 'tia tử ngoại', 'tia X', 'vi sóng'], answer: 'b', explain: 'Tia tử ngoại làm các dấu bảo an phát sáng.' },
  { q: 'Bức xạ nào sau đây có bước sóng ngắn nhất?', options: ['Tia X', 'Tia tử ngoại', 'Tia gamma', 'Ánh sáng tím'], answer: 'c', explain: 'Thứ tự bước sóng tăng dần: gamma < tia X < tử ngoại < ánh sáng nhìn thấy.' },
  { q: 'Khi sóng điện từ truyền từ không khí vào nước, đại lượng nào không đổi?', options: ['Tốc độ truyền', 'Bước sóng', 'Tần số', 'Cả tốc độ và bước sóng'], answer: 'c', explain: 'Tần số do nguồn quyết định, giữ nguyên khi đổi môi trường.' },
  { q: 'Lò vi sóng làm nóng thức ăn vì vi sóng', options: ['làm thức ăn phát tia hồng ngoại', 'làm các phân tử nước quay qua lại liên tục', 'ion hoá các nguyên tử trong thức ăn', 'phản xạ nhiều lần trên thức ăn'], answer: 'b', explain: 'Điện trường đổi chiều làm phân tử nước quay theo; ma sát giữa các phân tử sinh nhiệt.' },
])}

<h3>Phần II. Đúng/Sai</h3>
${tf({
  stem: 'Một sóng điện từ có tần số 100 MHz truyền trong chân không theo phương ngang, hướng về phía Đông. Tại điểm M, vectơ cường độ điện trường E hướng thẳng đứng lên trên.',
  items: [
    { s: 'Sóng này là sóng ngang.', a: true, why: 'Sóng điện từ luôn là sóng ngang.' },
    { s: 'Bước sóng của sóng là 3 m.', a: true, why: 'λ = c/f = 3·10⁸ / 10⁸ = 3 m.' },
    { s: 'Tại M, E và B dao động lệch pha nhau π/2.', a: false, why: 'E và B tại một điểm luôn dao động cùng pha.' },
    { s: 'Tại M, vectơ cảm ứng từ B hướng về phía Bắc.', a: false, why: 'B = v × E = Đông × Lên = Nam. (Kiểm tra: E × B = Lên × Nam = Đông ✓.)' },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns([
  { q: 'Một máy phát sóng vô tuyến phát sóng có tần số 120 MHz. Bước sóng của sóng này trong không khí (coi như chân không) là bao nhiêu mét?', a: 2.5, tol: 0.01, unit: 'm', why: 'λ = c/f = 3·10⁸ / 1,2·10⁸ = 2,5 m.' },
  { q: 'Radar nhận được tín hiệu phản xạ từ một máy bay sau 1,6·10⁻⁴ s kể từ lúc phát. Máy bay cách radar bao nhiêu km?', a: 24, tol: 0.01, unit: 'km', why: 'd = ct/2 = 3·10⁸ · 1,6·10⁻⁴ / 2 = 2,4·10⁴ m = 24 km.' },
  { q: 'Một vệ tinh địa tĩnh ở độ cao 36 000 km phát tín hiệu thẳng xuống trạm mặt đất ngay bên dưới. Tín hiệu đi mất bao nhiêu giây?', a: 0.12, tol: 0.01, unit: 's', why: 't = s/c = 3,6·10⁷ / 3·10⁸ = 0,12 s (đi một chiều, không chia 2).' },
])}

${teacher(`<p>Trạm A kiểm chứng Phần II (ba vectơ E, B, v và bước sóng trên thước), trạm B, C, D kiểm chứng ba câu Phần III. Kết quả từng trạm được giữ lại khi chuyển trạm.
Khoảng cách và thời gian trên mô hình đã thu nhỏ, làm chậm; số hiện trên màn hình là số thật lấy từ vl-core.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group(), D: new THREE.Group() };
  const tags = {};
  function tag(k, text, done = false) {
    if (tags[k]) G[k].remove(tags[k]);
    const t = flatText(text, { h: 0.16, weight: 800, color: done ? '#2f6a3c' : '#3a2f24' });
    t.position.set(0, 0.004, 2.25); G[k].add(t); tags[k] = t;
  }

  /* ----- Trạm A: Phần II ----- */
  const A = G.A;
  const AX0 = -1.9, AX1 = 2.3, AY = B0 + 0.95, AZ = 0.35, XM = -1.0;
  const antA = dipole({ yc: 0.95, half: 0.4, base: 0.4 }); antA.obj.position.set(-2.22, B0, AZ - 0.02); A.add(antA.obj);
  const wA = waveTrain({ x0: AX0, x1: AX1, y: AY, z: AZ, n: 150, ampE: 0.5, ampB: 0.5 }); A.add(wA.obj);
  const rulA = tapeRuler(AX1 - AX0, { d: 0.26 }); rulA.obj.position.set((AX0 + AX1) / 2, B0 + 0.002, 1.25); rulA.setScale(AX1 - AX0, 'm', 0.5); A.add(rulA.obj);
  // hoa gió nhỏ in trên bàn (Đông = +x, Bắc = −z)
  const [rc, rg] = canvas2d(512, 512);
  rg.fillStyle = '#ead9b5'; rg.beginPath(); rg.arc(256, 256, 250, 0, 7); rg.fill(); rg.strokeStyle = '#8a6a44'; rg.lineWidth = 6; rg.stroke();
  rg.fillStyle = '#7a5530'; [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dy]) => { rg.beginPath(); rg.moveTo(256, 256); rg.lineTo(256 + dx * 170 - dy * 30, 256 + dy * 170 + dx * 30); rg.lineTo(256 + dx * 200, 256 + dy * 200); rg.closePath(); rg.fill(); });
  rg.fillStyle = '#3a2a1a'; rg.font = '800 56px "Be Vietnam Pro"'; rg.textAlign = 'center'; rg.textBaseline = 'middle';
  rg.fillText('B', 256, 52); rg.fillText('N', 256, 462); rg.fillText('Đ', 462, 256); rg.fillText('T', 52, 256);
  const rose = new THREE.Mesh(new THREE.CircleGeometry(0.42, 48), new THREE.MeshBasicMaterial({ map: canvasTex(rc) })); rose.rotation.x = -Math.PI / 2; rose.position.set(1.95, B0 + 0.004, -0.6); A.add(rose);
  const roseT = tagPill('B Bắc · N Nam · Đ Đông · T Tây', Vc(1.95, 0.55, -0.6), Vc(1.95, B0 + 0.01, -0.35), { h: 0.1 }); A.add(roseT.obj);
  const mkA = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 32).rotateY(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xd9a441 })); mkA.position.set(XM, AY, AZ); A.add(mkA);
  const aE = arrow(SD.E, { r: 0.022, head: 0.1 }), aB = arrow(SD.B, { r: 0.022, head: 0.1 }), aV = arrow(SD.V, { r: 0.022, head: 0.1 });
  [aE, aB, aV].forEach((a) => { a.visible = false; A.add(a); });
  const rA = readout('λ = ? · B → ?', Vc(0.6, AY + 0.9, AZ), null, { minChars: 15, h: 0.13 }); A.add(rA.obj);
  const meas = new THREE.Group(); meas.visible = false; A.add(meas);
  const mBar = rbox(1, 0.012, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); meas.add(mBar);
  const mT = [0, 1].map(() => { const t = rbox(0.012, 0.16, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); meas.add(t); return t; });

  /* ----- Trạm B: đài FM 120 MHz ----- */
  const Bg = G.B;
  const genB = new THREE.Group(); genB.position.set(-1.4, B0, -0.65); Bg.add(genB);
  genB.add(rbox(0.9, 0.42, 0.5, 0.04, 0xd9d4c8)); const gL = lcdPlate(0.6, 0.13); gL.position.set(0, 0.26, 0.254); genB.add(gL); gL.show('120 MHz');
  const gLab = flatText('MÁY PHÁT VÔ TUYẾN', { h: 0.045, color: '#2a2d33', weight: 800 }); gLab.position.set(0, 0.422, 0.1); genB.add(gLab);
  const antB = dipole({ yc: 1.0, half: 0.5, base: 0.42 }); antB.obj.position.set(-2.2, B0, -0.2); Bg.add(antB.obj);
  const cabB = new THREE.CurvePath(); [[Vc(-1.85, B0 + 0.1, -0.65), Vc(-2.2, B0 + 0.03, -0.65)], [Vc(-2.2, B0 + 0.03, -0.65), Vc(-2.2, B0 + 0.06, -0.38)]].forEach(([a, b]) => cabB.add(new THREE.LineCurve3(a, b)));
  Bg.add(solid(new THREE.TubeGeometry(cabB, 30, 0.018, 8), 0x2a2a2e, { crease: 0 }));
  const cnt = counter({ title: 'MÁY ĐẾM TẦN SỐ', w: 1.1 }); cnt.obj.position.set(1.2, B0, -0.65); Bg.add(cnt.obj);
  const rulB = tapeRuler(4.4, { d: 0.26 }); rulB.obj.position.set(0.1, B0 + 0.002, 1.2); rulB.setScale(10, 'm', 1); Bg.add(rulB.obj);
  const BWY = B0 + 0.5, BWZ = 0.55, BX0 = -2.1, BX1 = 2.3;
  const waveMatB = new THREE.MeshBasicMaterial({ color: SD.E }); let waveB = null;
  const rB = readout('λ = ? m', Vc(0.1, BWY + 0.75, BWZ), null, { minChars: 10, h: 0.13 }); Bg.add(rB.obj);
  const measB = new THREE.Group(); measB.visible = false; Bg.add(measB);
  const mBarB = rbox(1, 0.012, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); measB.add(mBarB);
  const mTB = [0, 1].map(() => { const t = rbox(0.012, 0.16, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false, shadow: false }); measB.add(t); return t; });

  /* ----- Trạm C: radar 1,6·10⁻⁴ s ----- */
  const Cg = G.C;
  const rad = radarDish({ R: 0.48, depth: 0.2 }); rad.obj.position.set(-1.95, B0, 0.05); rad.turn.rotation.y = Math.PI / 2; rad.tilt.rotation.x = -0.35; Cg.add(rad.obj);
  const plane = airplane({ s: 1.0 }); plane.position.set(1.35, B0 + 1.15, 0.35); Cg.add(plane);
  const pRod = disc(0.02, 1.08, P.acrylic, { seg: 12, opacity: 0.5, crease: 0 }); pRod.material.depthWrite = false; pRod.position.set(1.35, B0, 0.35); Cg.add(pRod);
  const pFoot = disc(0.17, 0.04, P.bakelite, { seg: 24 }); pFoot.position.set(1.35, B0, 0.35); Cg.add(pFoot);
  const conC = new THREE.Group(); conC.position.set(-0.4, B0, 1.0); conC.scale.setScalar(1.3); Cg.add(conC);
  conC.add(rbox(1.3, 0.4, 0.55, 0.04, 0x8d99a6));
  const lCt = lcdPlate(1.1, 0.13), lCd = lcdPlate(1.1, 0.13); [lCt, lCd].forEach((l, i) => { l.position.set(0, 0.28 - i * 0.16, 0.279); conC.add(l); });
  const pk = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: SD.E })); pk.visible = false; Cg.add(pk);
  const pkG = glow('#ff8a6a', 0.4); pk.add(pkG); pkG.set(0.8);

  /* ----- Trạm D: vệ tinh 36 000 km ----- */
  const Dg = G.D;
  const ER = 5.5, EC = Vc(0, B0 - 5.2, 0);
  const earth = solid(new THREE.CylinderGeometry(ER, ER, 0.8, 160, 1, false, -0.5, 1.0).rotateX(-Math.PI / 2), 0x4f8a6a, { crease: 0 }); earth.position.copy(EC); Dg.add(earth);
  const stD = new THREE.Group(); stD.position.set(0, B0 + 0.3, 0.2); Dg.add(stD);
  const sDish = disc(0.16, 0.06, 0xe7e1d2, { seg: 24 }); sDish.position.y = 0.12; stD.add(sDish);
  const sPost = disc(0.03, 0.14, 0x8d949b, { seg: 10 }); stD.add(sPost);
  const sat = new THREE.Group(); sat.position.set(0, B0 + 1.62, 0.2); Dg.add(sat);
  sat.add(rbox(0.24, 0.24, 0.24, 0.04, 0xd9a441));
  [-1, 1].forEach((s) => { const p = rbox(0.6, 0.012, 0.22, 0.006, 0x2f5a9a, { crease: 0 }); p.position.set(s * 0.45, 0.11, 0); sat.add(p); for (let i = 1; i < 4; i++) { const l = rbox(0.004, 0.014, 0.22, 0.002, 0x9ab0d0, { crease: 0, edge: false }); l.position.set(s * (0.15 + i * 0.15), 0.112, 0); sat.add(l); } });
  const sAnt = disc(0.08, 0.04, 0xe7e1d2, { seg: 20 }); sAnt.rotation.x = Math.PI; sat.add(sAnt);
  const hLine = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.2, 6), new THREE.MeshBasicMaterial({ color: 0x8a7c63 })); hLine.position.set(0.55, B0 + 0.98, 0.2); Dg.add(hLine);
  const hTag = tagPill('h = 36 000 km', Vc(1.25, B0 + 1.05, 0.2), Vc(0.56, B0 + 1.0, 0.2), { h: 0.12 }); Dg.add(hTag.obj);
  const sigPath = new THREE.LineCurve3(Vc(0, B0 + 1.55, 0.2), Vc(0, B0 + 0.48, 0.2));
  const sigDots = currentDots(sigPath, 6, SD.E); Dg.add(sigDots.obj);
  const swD = new THREE.Group(); swD.position.set(1.65, B0, 0.95); Dg.add(swD);
  swD.add(rbox(0.9, 0.36, 0.45, 0.04, 0xd9d4c8)); const lD = lcdPlate(0.74, 0.15); lD.position.set(0, 0.2, 0.229); swD.add(lD);
  const swLab = flatText('ĐỒNG HỒ ĐO THỜI GIAN TRUYỀN', { h: 0.04, color: '#2a2d33', weight: 800 }); swLab.position.set(0, 0.362, 0.1); swD.add(swLab);

  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái từng trạm ---------- */
  let ph = 0, frozenA = false, phB = 0, frozenB = false;
  const lamS = (f) => waveLambda(f) * (4.4 / 10);                      // trạm B: thước 10 m dài 4,4 đơn vị
  function drawB() {
    const pts = []; const L = lamS(DB.f);
    for (let i = 0; i <= 220; i++) { const x = BX0 + ((BX1 - BX0) * i) / 220; pts.push(Vc(x, BWY + 0.25 * Math.cos(((x - BX0) / L) * Math.PI * 2 - phB), BWZ)); }
    if (waveB) { Bg.remove(waveB); waveB.geometry.dispose(); }
    waveB = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.018, 6), waveMatB); waveB.raycast = () => {}; Bg.add(waveB);
  }
  const RESET = {
    A: () => { frozenA = false; meas.visible = false; [aE, aB, aV].forEach((a) => { a.visible = false; }); rA.set('λ = ? · B → ?'); tag('A', 'Phần II · λ = ? · B hướng ?'); },
    B: () => { measB.visible = false; frozenB = false; rB.set('λ = ? m'); cnt.lcd.show(fTxt(DB.f)); tag('B', 'III.1 · λ = ? m'); },
    C: () => { pk.visible = false; lCt.show('Δt = …'); lCd.show('d = …'); tag('C', 'III.2 · d = ? km'); },
    D: () => { sigDots.set(false); lD.show('0,000 s'); tag('D', 'III.3 · t = ? s'); },
  };
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (!frozenA) ph += dt * 2;
    wA.set((x) => Math.cos(ph - ((2 * Math.PI) / LA) * (x - AX0)));   // 1 đơn vị = 1 m (thước 4,2 m)
    if (G.B.visible && !frozenB) { phB += dt * 2.2; drawB(); }
    sigDots.update(dt, 0.8);
  });
  const fieldAtM = () => Math.cos(ph - ((2 * Math.PI) / LA) * (XM - AX0));
  const RUN = {
    async A() {
      RESET.A();
      // chờ tới lúc E tại M hướng lên cực đại rồi đóng băng
      const target = ((2 * Math.PI) / LA) * (XM - AX0);
      const k = Math.ceil((ph - target) / (2 * Math.PI) + 0.01);
      const ph1 = target + 2 * Math.PI * k, ph0 = ph;
      frozenA = true;
      await ctx.tween(900, (t) => { ph = ph0 + (ph1 - ph0) * t; });
      const o = Vc(XM, AY, AZ);
      aE.aim(o, Vc(0, 1, 0), 0.62); aB.aim(o, Vc(0, 0, 1), 0.62); aV.aim(o.clone().add(Vc(0.05, 0, 0)), Vc(1, 0, 0), 0.6);
      [aE, aB, aV].forEach((a) => { a.visible = true; });
      // đo λ giữa hai đỉnh: đỉnh tại M và đỉnh kế tiếp
      const yB = AY + 0.7; mBar.scale.x = LA; mBar.position.set(XM + LA / 2, yB, AZ); mT[0].position.set(XM, yB - 0.12, AZ); mT[1].position.set(XM + LA, yB - 0.12, AZ); meas.visible = true;
      if (!ctx.alive) return;
      rA.set(`λ = ${fix(LA, 0)} m · B → ${BA}`);
      tag('A', 'Phần II · Đ – Đ – S – S ✓', true);
      if (active === 'A' && !switching) fx.pitchOf(LA / 4, { vol: 0.55 });
      ctx.info('Kiểm chứng Phần II', `a) Sóng ngang ✓. b) λ = c/f = <b>${fix(LA, 0)} m</b> (khoảng giữa hai đỉnh trên thước) ✓. c) Sai — tại M, E và B cùng đạt cực đại (cùng pha). d) Sai — B = v × E = Đông × Lên = <b>${BA}</b> (mũi tên xanh chỉ về phía N).`);
    },
    async B() {
      RESET.B();
      await ctx.sleep(600); frozenB = true;
      const L = lamS(DB.f), a0 = BX0 + ((phB / (2 * Math.PI)) % 1) * L;
      let a = a0; while (a < -1.0) a += L; const b = a + L, yB = BWY + 0.42;
      mBarB.scale.x = b - a; mBarB.position.set((a + b) / 2, yB, BWZ); mTB[0].position.set(a, yB - 0.12, BWZ); mTB[1].position.set(b, yB - 0.12, BWZ); measB.visible = true;
      rB.at(Vc((a + b) / 2, yB + 0.18, BWZ));
      if (!ctx.alive) return;
      rB.set(`λ = ${fix(LB, 1)} m`);
      tag('B', `III.1 · λ = ${fix(LB, 1)} m ✓`, true);
      if (active === 'B' && !switching) fx.pitchOf(LB / 4, { vol: 0.55 });
      ctx.info('Kiểm chứng III.1', `f = 120 MHz = 1,2·10⁸ Hz → λ = c/f = 3·10⁸ / 1,2·10⁸ = <b>${fix(LB, 1)} m</b>. Trên thước 0–10 m có đúng 4 bước sóng.`);
    },
    async C() {
      RESET.C();
      const from = Vc(-1.7, B0 + 1.1, 0.05), to = Vc(0.85, B0 + 1.15, 0.35);
      pk.visible = true;
      fx.send({ vol: 0.5 });
      await ctx.tween(1600, (k) => pk.position.copy(from).lerp(to, k), (k) => k);
      if (!ctx.alive) return;
      await ctx.tween(1600, (k) => pk.position.copy(to).lerp(from, k), (k) => k);
      pk.visible = false;
      if (!ctx.alive) return;
      lCt.show(`Δt=${sciTxt(DC.t, 1)} s`); lCd.show(`d=${fix(dC / 1000, 0)} km`);
      tag('C', `III.2 · d = ${fix(dC / 1000, 0)} km ✓`, true); if (active === 'C' && !switching) sfx.echo();
      ctx.info('Kiểm chứng III.2', `Sóng đi và về: c·Δt = 3·10⁸·1,6·10⁻⁴ = 4,8·10⁴ m → d = <b>${fix(dC / 1000, 0)} km</b>.`);
    },
    async D() {
      RESET.D(); sigDots.set(true);
      fx.send({ vol: 0.5 });
      await ctx.tween(2400, (k) => lD.show(`${fix(tD * k, 3)} s`), (k) => k);
      lD.show(`${fix(tD, 3)} s`);
      if (!ctx.alive) return;
      tag('D', `III.3 · t = ${fix(tD, 2)} s ✓`, true); if (active === 'D' && !switching) fx.receive({ vol: 0.5 });
      ctx.info('Kiểm chứng III.3', `t = s/c = 3,6·10⁷ / 3·10⁸ = <b>${fix(tD, 2)} s</b> (tín hiệu đi một chiều nên không chia 2). Quãng đường: ${sciTxt(waveDist(tD), 1)} m.`);
    },
  };
  const NAME = { A: 'Phần II · sóng 100 MHz về phía Đông', B: 'III.1 · máy phát 120 MHz', C: 'III.2 · radar', D: 'III.3 · vệ tinh địa tĩnh' };
  const busy = { A: false, B: false, C: false, D: false };
  let active = 'A', switching = false;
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
    ctx.status(`<div class="st-op">Trạm ${NAME[k]}</div>Bấm Kiểm chứng. Kết quả của từng trạm được giữ lại khi chuyển trạm.`);
  }
  const FOCUS = { A: Vc(0, AY, AZ), B: Vc(0, BWY, BWZ), C: Vc(0, B0 + 1.0, 0.3), D: Vc(0.3, B0 + 1.0, 0.3) };
  const btns = ctx.controls([
    { label: ic('play', 'Kiểm chứng trạm này'), onClick: async () => { if (switching || busy[active]) return; busy[active] = true; const k = active; shot(ctx, FOCUS[k], { zoom: 0.6, hold: 5000 }); await RUN[k](); busy[k] = false; } },
    { label: 'Phần II', onClick: () => pick('A') }, { label: 'III.1', onClick: () => pick('B') }, { label: 'III.2', onClick: () => pick('C') }, { label: 'III.3', onClick: () => pick('D') },
    { label: ic('erase', 'Làm lại trạm'), onClick: () => { if (!busy[active] && !switching) RESET[active](); } },
  ]);
  const sel = btns.slice(1, 5); sel.forEach((b, i) => { b.dataset.k = 'ABCD'[i]; b.classList.toggle('primary', i === 0); });
  Object.values(RESET).forEach((f) => f());
  void fieldAtM;
  wireShort(ctx.page);
  ctx.status('<div class="st-op">Trạm Phần II · sóng 100 MHz về phía Đông</div>Làm bài ở trang trái trước. Chọn trạm bằng các nút Phần II / III.1 / III.2 / III.3, bấm Kiểm chứng; kết quả mỗi trạm được giữ lại.');
}

export const page612 = {
  title: 'Ôn tập Chương 6',
  caption: ['Hình 6.12. Trạm kiểm chứng cho Phần II và Phần III', 'Chọn trạm rồi bấm Kiểm chứng; kết quả mỗi trạm được giữ lại'],
  html,
  scene,
};
