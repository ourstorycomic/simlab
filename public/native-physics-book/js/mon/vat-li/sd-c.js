// Chương 6 · trang 6.3: sóng điện từ = điện từ trường lan truyền; nguồn phát; truyền được trong chân không (âm thì không).
// Trạm A: máy phát dao động cao tần → ăng-ten phát lưỡng cực (điện tích +/− dồn lên – xuống) → các mặt sóng lan ra → ăng-ten thu có LED sáng khi sóng tới.
// Trạm B: chuông thuỷ tinh trên đĩa đế, bơm chân không có áp kế. Điện thoại trong chuông đổ chuông khi có cuộc gọi từ điện thoại ngoài chuông.
//   Hút khí: vòng sóng âm (xám) yếu dần rồi tắt, máy đo âm thanh ngoài chuông về 0; sóng điện từ (đỏ) vẫn đi xuyên qua, màn hình vẫn báo cuộc gọi.
import { sfx as fx, loop } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, C_LIGHT } from './vl-core.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, solid, decal, routeWire, tipOf, ledLamp, glow, lcdPlate, anaMeter, tagPill, shot } from './mem-kit.js';
import { SD, generator, dipole, phone, paintPhone, panelMesh, sciTxt } from './sd-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07, CUR = 0xd9a441;
const RING = new THREE.TorusGeometry(1, 0.012, 6, 96).rotateX(Math.PI / 2);   // dùng chung cho vòng sóng âm / sóng điện thoại
const ARC = 1.35;                                                              // mặt sóng ăng-ten: cung ±39° hướng về ăng-ten thu
const FRONT = new THREE.TorusGeometry(1, 0.013, 6, 64, ARC).rotateX(Math.PI / 2).rotateY(ARC / 2);

const html = `
<p class="lead">Ở trang trước, điện trường biến thiên sinh ra từ trường biến thiên, từ trường đó lại sinh ra điện trường biến thiên ở xa hơn…
Quá trình này cứ thế tiếp diễn và đi ra xa nguồn. Điện từ trường "đi" như vậy chính là <b>sóng điện từ</b>.</p>

<h3>1. Sóng điện từ là gì?</h3>
${keybox('Định nghĩa', `<p><b>Sóng điện từ</b> là điện từ trường <b>lan truyền trong không gian</b>.</p>`)}
<p><b>Nguồn phát</b> sóng điện từ: điện tích dao động, dòng điện biến thiên (ví dụ trong <b>ăng-ten</b>); nguyên tử bị kích thích; hạt nhân nguyên tử (tia gamma).
Trên mô hình, máy phát làm các electron trong ăng-ten chạy lên chạy xuống liên tục: đầu trên, đầu dưới lần lượt tích điện dương, âm. Điện từ trường biến thiên quanh ăng-ten lan ra mọi phía và tới ăng-ten thu.</p>

<h3>2. Truyền được trong chân không</h3>
<ul>
  <li>Sóng điện từ <b>không cần môi trường</b>: nó truyền được cả trong <b>chân không</b>, với tốc độ <b>c ≈ 3·10⁸ m/s</b>. Trong các môi trường khác (không khí, nước, thuỷ tinh), sóng truyền chậm hơn.</li>
  <li>Sóng âm thì <b>cần môi trường</b> (không khí, nước, chất rắn) và <b>không</b> truyền được trong chân không.</li>
  <li>Vì vậy nhà du hành trên trạm vũ trụ vẫn gọi điện thoại về Trái Đất được, dù giữa hai nơi gần như là chân không. Còn tiếng nói không thể truyền qua chân không.</li>
</ul>
<p>Trạm B làm lại thí nghiệm đó: điện thoại đặt trong chuông thuỷ tinh. Khi bơm hút hết không khí, ta không còn nghe tiếng chuông, nhưng điện thoại vẫn <b>nhận được cuộc gọi</b>.</p>
<p><b>Bẫy hay gặp:</b> nghĩ rằng sóng điện từ cũng cần không khí để truyền như sóng âm. Một lỗi khác là cho rằng sóng điện từ chỉ phát ra từ ăng-ten. Nguyên tử bị kích thích và hạt nhân cũng phát sóng điện từ, ánh sáng là một ví dụ.</p>

${predict({
  q: 'Điện thoại đặt trong chuông thuỷ tinh đã hút gần hết không khí. Gọi đến máy đó từ một điện thoại bên ngoài. Điều gì xảy ra?',
  options: ['Không nghe chuông và máy không nhận được cuộc gọi', 'Vẫn nghe chuông rõ như thường', 'Không nghe chuông nhưng màn hình vẫn báo có cuộc gọi', 'Nghe chuông nhưng máy không nhận cuộc gọi'],
  answer: 'c', run: 'chanKhong',
  explain: 'Sóng điện từ (tín hiệu điện thoại) truyền được trong chân không nên máy vẫn nhận cuộc gọi; sóng âm (tiếng chuông) cần không khí nên không truyền ra ngoài.',
})}

${tf({
  stem: 'Về sóng điện từ:',
  items: [
    { s: 'Sóng điện từ là điện từ trường lan truyền trong không gian.', a: true, why: 'Đó là định nghĩa sóng điện từ.' },
    { s: 'Giống sóng âm, sóng điện từ cần môi trường vật chất để truyền đi.', a: false, why: 'Sóng điện từ truyền được trong chân không, sóng âm thì không.' },
    { s: 'Trong chân không, sóng điện từ truyền với tốc độ khoảng 3·10⁸ m/s.', a: true, why: 'c ≈ 3·10⁸ m/s; trong các môi trường khác sóng truyền chậm hơn.' },
    { s: 'Chỉ ăng-ten mới phát ra được sóng điện từ.', a: false, why: 'Nguyên tử bị kích thích (ánh sáng), hạt nhân (tia gamma), mọi vật có nhiệt độ (hồng ngoại) đều phát sóng điện từ.' },
  ],
})}

${teacher(`<p>Ở trạm A, tốc độ lan của mặt sóng đã được làm chậm đi rất nhiều lần để quan sát (sóng thật đi 3·10⁸ m/s). Trạm B mô phỏng thí nghiệm "chuông trong bình chân không"
quen thuộc, thay chuông điện bằng điện thoại để thấy cùng lúc sóng âm và sóng điện từ. Áp suất trên áp kế là minh hoạ; máy bơm phòng thí nghiệm không hút được chân không tuyệt đối.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group() };
  const SC = { A: 1.1, B: 1.12 };
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];

  /* ----- Trạm A: ăng-ten phát → ăng-ten thu ----- */
  const A = G.A;
  const gen = generator({ title: 'MÁY PHÁT DAO ĐỘNG CAO TẦN', sub: 'cấp dòng điện biến thiên cho ăng-ten' }); gen.obj.position.set(-1.95, B0, -0.62);
  const tx = dipole({ yc: 1.05, half: 0.6, base: 0.5 }); tx.obj.position.set(-0.95, B0, 0.3);
  const rx = dipole({ yc: 1.05, half: 0.42, base: 0.44 }); rx.obj.position.set(1.85, B0, -0.2);
  // điện kế số 0 ở giữa nối với ăng-ten thu: kim lắc qua lại khi sóng tới
  const gm = anaMeter({ min: -1, max: 1, major: 0.5, minor: 0.1, sym: 'mA', note: 'DÒNG ĐIỆN TRONG ĂNG-TEN THU', w: 0.7, h: 0.56, d: 0.4 });
  gm.obj.position.set(1.85, B0, 0.72);
  const [tRa, tRb, tMm, tMp] = [rx.a, rx.b, gm.minus, gm.plus].map(tipOf);
  A.add(routeWire([...up(tRa).reverse(), Vc(1.4, Y0, tRa.z + 0.12), Vc(1.4, Y0, 1.3), Vc(tMm.x, Y0, 1.3), ...front(tMm).reverse()], P.wireBlack));
  A.add(routeWire([...up(tRb).reverse(), Vc(2.32, Y0, tRb.z + 0.12), Vc(2.32, Y0, 1.3), Vc(tMp.x, Y0, 1.3), ...front(tMp).reverse()], P.wireRed));
  A.add(gm.obj);
  const [tGa, tGb, tTa, tTb] = [gen.a, gen.b, tx.a, tx.b].map(tipOf);
  const WA = [
    routeWire([...front(tGa), Vc(tGa.x, Y0, 0.98), Vc(tTb.x, Y0, 0.98), ...up(tTb)], P.wireRed),
    routeWire([...front(tGb), Vc(tGb.x, Y0, 0.78), Vc(tTa.x, Y0, 0.78), ...up(tTa)], P.wireBlack),
  ];
  WA.forEach((w) => A.add(w));
  const dotsA = WA.map((w) => { const d = currentDots(w.userData.curve, Math.round(w.userData.curve.getLength() * 5), CUR); A.add(d.obj); return d; });
  A.add(gen.obj, tx.obj, rx.obj);
  // điện tích dồn ở hai đầu ăng-ten phát (quầng đỏ = dương, xanh = âm)
  const TX = Vc(-0.95, B0 + 1.05, 0.3);
  const qTop = [glow('#ff7a5a', 0.55), glow('#6aa0ff', 0.55)], qBot = [glow('#ff7a5a', 0.55), glow('#6aa0ff', 0.55)];
  qTop.forEach((g) => { g.position.set(TX.x, TX.y + 0.6, TX.z + 0.02); A.add(g); });
  qBot.forEach((g) => { g.position.set(TX.x, TX.y - 0.6, TX.z + 0.02); A.add(g); });
  // LED trên hộp ăng-ten thu
  const RX = Vc(1.85, B0 + 1.05, -0.2);
  const led = ledLamp(0xd8463a, '#ff6a4a'); led.position.set(RX.x, RX.y + 0.0, RX.z + 0.12); led.scale.setScalar(0.9); led.rotation.x = Math.PI / 2; A.add(led);
  const sigA = decal('ĂNG-TEN THU', { h: 0.06, color: '#3a2f24', weight: 800 }); sigA.position.set(RX.x, B0 + 0.065, RX.z + 0.221); sigA.rotation.x = -Math.PI / 2; A.add(sigA);
  const sigT = decal('ĂNG-TEN PHÁT', { h: 0.06, color: '#3a2f24', weight: 800 }); sigT.position.set(TX.x, B0 + 0.065, TX.z + 0.24); sigT.rotation.x = -Math.PI / 2; A.add(sigT);
  // mặt sóng: vòng tròn nằm ngang lan ra từ ăng-ten phát
  const waves = [];
  function spawnWave() {
    const m = new THREE.Mesh(FRONT, new THREE.MeshBasicMaterial({ color: SD.E, transparent: true, opacity: 0.85, depthWrite: false }));
    m.raycast = () => {}; m.position.copy(TX); m.scale.setScalar(0.05); A.add(m);
    const m2 = m.clone(); m2.material = m.material; m2.position.y = TX.y + 0.36; A.add(m2);
    const m3 = m.clone(); m3.material = m.material; m3.position.y = TX.y - 0.36; A.add(m3);
    waves.push({ ms: [m, m2, m3], r: 0.05 });
  }

  /* ----- Trạm B: chuông chân không ----- */
  const Bg = G.B;
  const JX = -0.55, JZ = 0.15, JR = 0.62, JH = 1.25;
  const plate = disc(JR + 0.14, 0.08, P.steel, { seg: 48 }); plate.position.set(JX, B0, JZ); Bg.add(plate);
  const gasket = disc(JR + 0.02, 0.02, 0x2d2d30, { seg: 48, crease: 0 }); gasket.position.set(JX, B0 + 0.08, JZ); Bg.add(gasket);
  [-1, 1].forEach((s) => { const f = rbox(0.2, 0.05, 0.12, 0.02, P.bakelite); f.position.set(JX + s * 0.55, B0 - 0.0, JZ + 0.55); Bg.add(f); });
  // chuông thuỷ tinh: thân trụ + chỏm cầu, núm cầm trên đỉnh
  const prof = [];
  for (let i = 0; i <= 8; i++) prof.push(new THREE.Vector2(JR, (JH - JR * 0.6) * (i / 8)));
  for (let i = 1; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; prof.push(new THREE.Vector2(Math.max(0.001, JR * Math.cos(a)), JH - JR * 0.6 + JR * 0.6 * Math.sin(a))); }
  const jar = solid(new THREE.LatheGeometry(prof, 56), 0xc9dde4, { opacity: 0.26, crease: 0, side: THREE.DoubleSide, shadow: false });
  jar.material.depthWrite = false; jar.renderOrder = 6; jar.position.set(JX, B0 + 0.1, JZ); Bg.add(jar);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(JR, 0.014, 8, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fb3bb })); rim.position.set(JX, B0 + 0.1, JZ); Bg.add(rim);
  // vệt sáng phản chiếu trên thuỷ tinh + vành vai chuông → nhận ra ngay là chuông thuỷ tinh
  [[-0.62, 0.5, 0.05], [-0.42, 0.75, 0.035]].forEach(([a, h, w]) => {
    const st = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, depthWrite: false }));
    st.position.set(JX + (JR + 0.004) * Math.sin(a), B0 + 0.1 + 0.2 + h / 2, JZ + (JR + 0.004) * Math.cos(a)); st.rotation.y = a; st.raycast = () => {}; Bg.add(st);
  });
  const sh = new THREE.Mesh(new THREE.TorusGeometry(JR * 0.995, 0.01, 6, 64).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x9fb3bb })); sh.position.set(JX, B0 + 0.1 + JH - JR * 0.6, JZ); Bg.add(sh);
  const knobJ = disc(0.07, 0.12, P.bakelite, { seg: 20 }); knobJ.position.set(JX, B0 + 0.1 + JH, JZ); Bg.add(knobJ);
  // điện thoại trong chuông
  const phIn = phone({ w: 0.32, h: 0.62 }); phIn.obj.scale.setScalar(1.35); phIn.obj.position.set(JX, B0 + 0.1, JZ - 0.05); Bg.add(phIn.obj);
  const SPK = Vc(JX, B0 + 0.1 + 0.6, JZ + 0.1);
  // ống hút khí → bơm chân không (phía sau – phải) + áp kế
  const pumpX = 1.05, pumpZ = -0.45;
  const pump = new THREE.Group(); pump.position.set(pumpX, B0, pumpZ); Bg.add(pump);
  pump.add(rbox(1.0, 0.08, 0.6, 0.03, P.bakelite));
  const motor = disc(0.17, 0.48, 0x3d68b0, { seg: 28, y0: -0.24 }); motor.rotation.z = Math.PI / 2; motor.position.set(-0.18, 0.27, 0); pump.add(motor);
  for (let i = 0; i < 6; i++) { const fin = disc(0.18, 0.012, 0x335a99, { seg: 28, crease: 0, y0: -0.006 }); fin.rotation.z = Math.PI / 2; fin.position.set(-0.36 + i * 0.07, 0.27, 0); pump.add(fin); }
  const body = rbox(0.34, 0.36, 0.36, 0.05, 0x6f767e); body.position.set(0.25, 0.08, 0); pump.add(body);
  const fly = disc(0.16, 0.05, 0x2d2d30, { seg: 28, y0: -0.025 }); fly.rotation.z = Math.PI / 2; fly.position.set(0.45, 0.27, 0); pump.add(fly);
  const spokes = new THREE.Group(); spokes.position.set(0.48, 0.27, 0); pump.add(spokes);
  for (let i = 0; i < 3; i++) { const s = rbox(0.012, 0.26, 0.03, 0.005, 0xb9bec4, { crease: 0, edge: false }); s.rotation.x = (i * Math.PI) / 3; s.position.y = -0.13 * 0; spokes.add(s); }
  const pumpLab = panelMesh(0.32, 0.1, 320, (g, w, h) => { g.fillStyle = '#e8e3d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3e44'; g.font = `800 34px "Be Vietnam Pro"`; g.textAlign = 'center'; g.fillText('BƠM CHÂN KHÔNG', w / 2, h * 0.68); });
  pumpLab.position.set(0.25, 0.32, 0.182); pump.add(pumpLab);
  const gauge = anaMeter({ min: 0, max: 1, major: 0.2, minor: 0.05, sym: 'atm', note: 'ÁP SUẤT TRONG CHUÔNG', w: 0.7, h: 0.56, d: 0.36 });
  gauge.obj.position.set(1.95, B0, 0.35); Bg.add(gauge.obj);
  // ống chân không: từ cổng bên đĩa đế → sát bàn → bơm; nhánh tới áp kế
  const port = rbox(0.14, 0.06, 0.1, 0.02, P.steel); port.position.set(JX + JR + 0.19, B0 + 0.01, JZ); Bg.add(port);
  Bg.add(routeWire([Vc(JX + JR + 0.26, B0 + 0.04, JZ), Vc(0.55, B0 + 0.04, JZ), Vc(0.55, B0 + 0.04, pumpZ), Vc(pumpX + 0.08, B0 + 0.04, pumpZ), Vc(pumpX + 0.08, B0 + 0.12, pumpZ + 0.0)], 0x6b6f75, { r: 0.03, rad: 0.12 }));
  Bg.add(routeWire([Vc(0.55, B0 + 0.04, JZ), Vc(1.95, B0 + 0.04, JZ), Vc(1.95, B0 + 0.04, 0.2)], 0x6b6f75, { r: 0.024, rad: 0.12 }));
  // điện thoại gọi đến (ngoài chuông, phía trước – trái) + máy đo âm thanh (phía trước – phải chuông)
  const phOut = phone({ w: 0.26, h: 0.52, hex: 0xb9bec4 }); phOut.obj.position.set(-2.05, B0, 0.85); phOut.obj.rotation.y = 0.35; Bg.add(phOut.obj);
  const meter = new THREE.Group(); meter.position.set(0.55, B0, 0.95); Bg.add(meter);
  meter.add(rbox(0.3, 0.06, 0.5, 0.03, 0x3a3e44));
  const mBody = rbox(0.24, 0.42, 0.1, 0.04, 0xd9a441); mBody.position.set(0, 0.06, 0); mBody.rotation.x = -0.25; meter.add(mBody);
  const micS = disc(0.025, 0.2, 0x2d2d30, { seg: 12 }); micS.position.set(0, 0.42, -0.1); meter.add(micS);
  const mic = ball(0.06, 0x5d636b); mic.position.set(0, 0.64, -0.1); meter.add(mic);
  const mLcd = lcdPlate(0.2, 0.09); mLcd.position.set(0, 0.32, 0.105); mLcd.rotation.x = -0.25; meter.add(mLcd);
  const mLab = decal('MÁY ĐO ÂM', { h: 0.035, color: '#2a2d33', weight: 800 }); mLab.position.set(0, 0.17, 0.065); mLab.rotation.x = -0.25; meter.add(mLab);
  // vòng sóng âm (xám) quanh loa điện thoại trong chuông; sóng điện từ (đỏ) từ máy gọi tới
  const sounds = [], ems = [];
  const mkRing = (hex) => { const m = new THREE.Mesh(RING, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.8, depthWrite: false })); m.raycast = () => {}; return m; };
  const tagJ = tagPill('Sóng âm cần không khí', Vc(JX - 0.1, 1.85, JZ), Vc(JX + 0.3, B0 + 0.9, JZ + 0.3), { h: 0.12 }); Bg.add(tagJ.obj);

  Object.entries(G).forEach(([k, g], i) => { g.visible = i === 0; g.scale.setScalar(SC[k]); g.position.set(0, B0 * (1 - SC[k]), 0.1); ctx.add(g, { pop: false }); });
  const W2 = (k, v) => Vc(v.x * SC[k], v.y * SC[k] + B0 * (1 - SC[k]), v.z * SC[k] + 0.1);

  /* ---------- trạng thái ---------- */
  let active = 'A', switching = false;
  let txOn = true, ph = 0, waveT = 0, markWave = false;
  let ringing = false, pAir = 1, ringT = 0, emT = 0, ph2 = 0, pumping = false, bellT = 99, pumpHum = null, ringUntil = 0;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    // trạm A
    ph += dt * 2 * Math.PI * 1.2;
    const q = txOn ? Math.sin(ph) : 0;
    qTop[0].set(Math.max(0, q) * 0.9); qTop[1].set(Math.max(0, -q) * 0.9); qBot[0].set(Math.max(0, -q) * 0.9); qBot[1].set(Math.max(0, q) * 0.9);
    dotsA.forEach((d) => { d.set(txOn); d.update(dt, 0.8 * Math.cos(ph)); });
    gen.screen.show(txOn ? '100 MHz' : 'TẮT');
    if (txOn) { waveT += dt; if (waveT > 0.42) { waveT = 0; spawnWave(); waves[waves.length - 1].audible = markWave; markWave = false; } }
    let lit = 0;
    const dRx = RX.x - TX.x;
    for (let i = waves.length - 1; i >= 0; i--) {
      const w = waves[i]; w.r += dt * 0.75;
      if (w.audible && w.r >= dRx) {
        w.audible = false;
        if (active === 'A' && !switching) fx.receive({ vol: 0.5 });
      }
      w.ms.forEach((m) => { m.scale.setScalar(w.r); }); w.ms[0].material.opacity = Math.max(0, 0.9 * (1 - w.r / 3.4));
      lit += Math.exp(-(((w.r - dRx) / 0.14) ** 2));
      if (w.r > 3.4) { w.ms.forEach((m) => A.remove(m)); w.ms[0].material.dispose(); waves.splice(i, 1); }
    }
    led.userData.set(Math.min(1, lit)); gm.set(Math.min(1, lit) * Math.sin(ph * 2.5)); gm.update(dt);
    // trạm B
    ph2 += dt;
    // hồi chuông 0,9 s, nghỉ 1,4 s; nghe to nhỏ theo không khí còn lại (chân không → im lặng)
    if (ringing && ph2 > ringUntil) { ringing = false; paintPhone(phIn.scr, 'off'); paintPhone(phOut.scr, 'off'); }
    if (ringing && active === 'B') { bellT += dt; if (bellT > 2.3) { bellT = 0; sfx.ring(Math.max(0, (pAir - 0.03) / 0.97) ** 0.8); } }
    if (ringing) {
      ringT += dt; emT += dt;
      if (ringT > 0.45 && pAir > 0.03) { ringT = 0; const m = mkRing(0x8a8f96); m.position.copy(SPK); m.scale.setScalar(0.05); Bg.add(m); sounds.push({ m, r: 0.05 }); }
      if (emT > 0.5) { emT = 0; const m = new THREE.Mesh(FRONT, new THREE.MeshBasicMaterial({ color: SD.E, transparent: true, opacity: 0.8, depthWrite: false })); m.raycast = () => {}; m.rotation.y = Math.atan2(0.85 - JZ, JX + 2.05); m.position.set(-2.05, B0 + 0.45, 0.85); m.scale.setScalar(0.05); Bg.add(m); ems.push({ m, r: 0.05 }); }
      paintPhone(phIn.scr, 'call', 'Bạn Minh', ph2); paintPhone(phOut.scr, 'calling', 'Máy trong chuông', ph2);
    }
    for (let i = sounds.length - 1; i >= 0; i--) {
      const s = sounds[i]; s.r += dt * 0.55; s.m.scale.setScalar(s.r);
      // ra ngoài chuông (r > JR) chỉ còn rất yếu khi đã hút khí; trong chuông cũng yếu theo áp suất
      s.m.material.opacity = Math.max(0, 0.8 * pAir * (1 - s.r / 1.55));
      if (s.r > 1.55) { Bg.remove(s.m); s.m.material.dispose(); sounds.splice(i, 1); }
    }
    for (let i = ems.length - 1; i >= 0; i--) {
      const s = ems[i]; s.r += dt * 0.9; s.m.scale.setScalar(s.r); s.m.material.opacity = Math.max(0, 0.8 * (1 - s.r / 1.75));
      if (s.r > 1.75) { Bg.remove(s.m); s.m.material.dispose(); ems.splice(i, 1); }
    }
    gauge.set(pAir); gauge.update(dt);
    const dB = ringing ? Math.max(0, 68 + 20 * Math.log10(Math.max(pAir, 1e-4))) : 0;
    mLcd.show(ringing && dB > 1 ? `${fix(dB, 0)} dB` : '-- dB');
    spokes.rotation.x += pumping ? dt * 12 : 0;
  });

  /* ---------- điều khiển ---------- */
  const groups = { A: [], B: [] };
  async function pick(k) {
    if (k === active || switching) return;
    switching = true;
    pumpHum?.stop();
    markWave = false;
    waves.forEach((w) => { w.audible = false; });
    const old = G[active], nw = G[k], so = SC[active], sn = SC[k];
    await ctx.tween(350, (t) => old.scale.setScalar(Math.max(0.001, so * (1 - t))));
    old.visible = false; old.scale.setScalar(so);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    await ctx.tween(450, (t) => nw.scale.setScalar(Math.max(0.001, sn * t)), (t) => 1 - (1 - t) ** 3);
    switching = false;
    sel.forEach((b) => b.classList.toggle('primary', b.dataset.k === active));
    showGroup(k);
    if (k === 'A') status('Trạm A · ăng-ten phát và ăng-ten thu', 'Điện tích dồn lên – xuống ở hai đầu ăng-ten phát; mặt sóng lan ra, tới ăng-ten thu thì LED loé sáng.');
    else status('Trạm B · điện thoại trong chuông thuỷ tinh', 'Bấm "Gọi điện", rồi "Bơm hút khí" và theo dõi máy đo âm thanh.');
  }
  async function call() {
    if (active !== 'B') await pick('B');
    if (!ctx.alive) return;
    ringing = true; bellT = 99; ringUntil = ph2 + 30;   // cuộc gọi tự kết thúc sau 30 s cho đỡ ồn
    shot(ctx, W2('B', Vc(JX, 0.8, JZ)), { zoom: 0.55, hold: 3500 });
    status('Có cuộc gọi đến máy trong chuông', `Sóng điện từ (vòng đỏ) đi tới máy; máy đổ chuông, sóng âm (vòng xám) lan qua không khí ra ngoài — máy đo âm thanh chỉ khoảng 68 dB.`);
  }
  async function pumpOut() {
    if (active !== 'B') await pick('B');
    if (!ringing) await call();
    if (!ctx.alive) return;
    if (!pumping && active === 'B' && !switching) pumpHum = loop(ctx, 'motor', { rpm: 240, vol: 0.4 });
    pumping = true;
    shot(ctx, W2('B', Vc(0.6, 0.6, 0.0)), { zoom: 0.5, hold: 6500 });
    status('Bơm đang hút không khí trong chuông', 'Áp suất giảm dần → tiếng chuông nhỏ dần.');
    await ctx.tween(5500, (k) => { pAir = 1 - 0.99 * k; }, (k) => k);
    pumping = false; pumpHum?.stop(); pumpHum = null;
    if (!ctx.alive) return;
    status('Gần như chân không: không nghe tiếng chuông', `Vòng sóng âm đã tắt, máy đo âm thanh về "--". Nhưng sóng điện từ vẫn truyền qua chân không: màn hình vẫn báo cuộc gọi đến.`);
  }
  async function airIn() { if (active !== 'B') return; if (!pumping && pAir < 0.99) fx.hiss({ dur: 0.55, f: 1900, vol: 0.55 }); await ctx.tween(1500, (k) => { pAir = 0.01 + 0.99 * k; }); status('Cho không khí vào lại', 'Tiếng chuông nghe rõ trở lại.'); }
  const btns = ctx.controls([
    { label: 'Trạm A · ăng-ten', onClick: () => pick('A') },
    { label: 'Trạm B · chân không', onClick: () => pick('B') },
    { label: ic('stop', 'Tắt máy phát'), onClick: () => { txOn = !txOn; markWave = txOn; if (!txOn) waves.forEach((w) => { w.audible = false; }); fx.toggle(txOn, { vol: 0.45 }); btns[2].innerHTML = txOn ? ic('stop', 'Tắt máy phát') : ic('play', 'Bật máy phát'); if (txOn) { shot(ctx, W2('A', Vc(0.3, 1.0, 0.3)), { zoom: 0.5, hold: 3500 }); status('Máy phát chạy', `Mặt sóng lan ra (đã làm chậm; sóng thật đi ${sciTxt(C_LIGHT, 0)} m/s). Tới ăng-ten thu, LED sáng.`); } else status('Tắt máy phát', 'Không còn dòng điện biến thiên trong ăng-ten → không phát sóng nữa; các mặt sóng đã phát vẫn tiếp tục đi ra xa.'); } },
    { label: ic('play', 'Gọi điện'), onClick: call },
    { label: ic('drop', 'Bơm hút khí'), onClick: pumpOut },
    { label: ic('erase', 'Cho khí vào lại'), onClick: airIn },
  ]);
  const sel = btns.slice(0, 2); sel.forEach((b, i) => { b.dataset.k = 'AB'[i]; b.classList.toggle('primary', i === 0); });
  groups.A = [btns[2]]; groups.B = [btns[3], btns[4], btns[5]];
  function showGroup(k) { Object.entries(groups).forEach(([g, bs]) => bs.forEach((b) => { b.style.display = g === k ? '' : 'none'; })); }
  showGroup('A');
  ctx.runs.chanKhong = async () => {
    await pick('B'); if (!ctx.alive) return; pAir = 1; await call(); await ctx.sleep(1500); if (!ctx.alive) return; await pumpOut();
    if (!ctx.alive) return;
    ctx.info('Kiểm tra', 'Không còn tiếng chuông (sóng âm không truyền trong chân không), nhưng màn hình <b>vẫn báo cuộc gọi</b>: sóng điện từ truyền được trong chân không.');
  };
  paintPhone(phIn.scr, 'off'); paintPhone(phOut.scr, 'off');
  status('Trạm A · ăng-ten phát và ăng-ten thu', 'Điện tích dồn lên – xuống ở hai đầu ăng-ten phát (quầng đỏ +, xanh −); điện từ trường lan ra thành sóng, tới ăng-ten thu thì LED loé sáng.');
}

export const page63 = {
  title: 'Sóng điện từ lan truyền',
  caption: ['Hình 6.3. Ăng-ten phát – thu và điện thoại trong chuông chân không', 'Chọn trạm; bật máy phát; gọi điện rồi bơm hút khí'],
  html,
  scene,
};
