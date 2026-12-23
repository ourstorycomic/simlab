// Chương 3 — Từ trường · trang 3.7: động cơ điện một chiều (ứng dụng lực từ — mục "Giải thích bản chất" của tài liệu).
// Trục quay nằm ngang hướng về người xem (trục z) → khung dây quay như bánh xe nhìn thẳng mặt. Hai má cực trái (N) / phải (S),
// B hướng +x. Hai cạnh khung song song trục mang dòng điện ngược chiều → hai lực từ thẳng đứng ngược chiều = ngẫu lực.
// Bộ góp hai nửa vành + hai chổi than (trái/phải) đổi chiều dòng điện mỗi nửa vòng → ngẫu lực luôn quay một chiều.
// Mô phỏng: momen τ = k·I·|cosφ| (có bộ góp) hoặc τ = −k·I·cosφ (bỏ bộ góp → khung chỉ lắc rồi dừng ở vị trí cân bằng).
import * as THREE from 'three';
import { sfx, loop, sfxVolume } from '../../engine/sfx.js';
import { sound } from '../../engine/sound.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import {
  P, bench, rbox, disc, routeWire, solid, flatText, tagPill, post, tipOf, dcSupply, arrow, canvas2d, canvasTex, shot,
} from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, LINE = 0x2f5a9a;
const MX = -0.45, AH = 0.78;                 // trục động cơ: x, độ cao
const RC = 0.4, ZB = -0.38, ZF = 0.38;       // khung: bán kính (nửa cạnh ngắn), hai đầu theo trục
const CZ = 0.6;                              // bộ góp trên trục
const KT = 4.4, DAMP = 1.5;

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Động cơ điện trong quạt, máy bơm, xe điện… đều dựa trên lực từ: một <b>khung dây mang dòng điện đặt trong từ trường</b>
bị hai lực từ ngược chiều làm quay.</p>

<h3>1. Cấu tạo</h3>
<ul>
  <li><b>Nam châm</b> (stato): tạo từ trường giữa hai má cực.</li>
  <li><b>Khung dây</b> (rôto): quay quanh trục, hai cạnh song song với trục nằm trong từ trường.</li>
  <li><b>Bộ góp</b>: hai nửa vành khuyên gắn với hai đầu khung, quay cùng khung.</li>
  <li><b>Chổi than</b>: tì sát bộ góp, đưa dòng điện từ nguồn vào khung.</li>
</ul>
<p>Bấm <b>Tách lớp</b> trên mô hình để hai má cực lùi ra và hiện tên từng bộ phận.</p>

<h3>2. Vì sao khung quay?</h3>
${keybox('Ngẫu lực từ', `
<p>Hai cạnh của khung song song với trục mang dòng điện <b>ngược chiều nhau</b> → theo quy tắc bàn tay trái, hai lực từ lên chúng
<b>ngược chiều nhau</b> (một lên, một xuống) và không cùng giá → tạo thành <b>ngẫu lực</b> làm khung quay quanh trục.</p>
<p>Ngẫu lực lớn nhất khi mặt khung <b>song song</b> với đường sức, bằng 0 khi mặt khung <b>vuông góc</b> với đường sức.</p>`)}
${keybox('Vai trò của bộ góp', `
<p>Cứ mỗi nửa vòng, đúng lúc mặt khung vuông góc với đường sức, chổi than chuyển sang tì vào nửa vành kia → <b>dòng điện trong khung
đổi chiều</b> → ngẫu lực tiếp tục quay khung <b>cùng một chiều</b>. Không có bộ góp, khung chỉ lắc qua lắc lại rồi dừng.</p>`)}
<p>Muốn động cơ quay <b>ngược lại</b>: đổi chiều dòng điện <b>hoặc</b> đổi chiều từ trường (đổi chỗ hai cực). Muốn quay <b>mạnh hơn</b>:
tăng dòng điện, tăng số vòng dây, dùng nam châm mạnh hơn.</p>

${predict({
  q: 'Tháo bộ góp, nối thẳng hai đầu khung với nguồn (dòng điện trong khung không đổi chiều nữa). Khi đóng mạch, khung dây sẽ:',
  options: ['Lắc qua lắc lại rồi dừng ở vị trí mặt khung vuông góc với đường sức', 'Quay đều mãi theo một chiều', 'Quay nhanh hơn vì không bị chổi than cọ xát', 'Đứng yên, không nhúc nhích'],
  answer: 'a', run: 'bo',
  explain: 'Qua vị trí mặt khung vuông góc với đường sức, ngẫu lực đổi chiều và kéo khung quay ngược lại → khung dao động quanh vị trí đó rồi dừng.',
})}

${tf({
  stem: 'Động cơ điện một chiều gồm nam châm, khung dây, bộ góp và chổi than.',
  items: [
    { s: 'Hai lực từ tác dụng lên hai cạnh của khung song song với trục là hai lực ngược chiều, tạo thành ngẫu lực.', a: true, why: 'Dòng điện trong hai cạnh ngược chiều → hai lực từ ngược chiều, khác giá.' },
    { s: 'Bộ góp làm tăng cường độ dòng điện chạy qua khung.', a: false, why: 'Bộ góp chỉ đổi chiều dòng điện trong khung mỗi nửa vòng, không làm tăng I.' },
    { s: 'Đổi chiều dòng điện vào động cơ thì động cơ quay theo chiều ngược lại.', a: true, why: 'Lực từ đổi chiều → ngẫu lực đổi chiều.' },
    { s: 'Ngẫu lực lên khung lớn nhất khi mặt khung vuông góc với đường sức từ.', a: false, why: 'Khi đó hai lực cùng giá với trục quay … momen bằng 0; lớn nhất khi mặt khung song song với đường sức.' },
  ],
})}

${teacher(`<p>Tốc độ quay trên mô hình là tượng trưng (đã giảm cho dễ quan sát). Đồ thị in trên giấy: momen theo góc quay — có bộ góp
thì luôn dương (|cos|), bỏ bộ góp thì đổi dấu (cos) nên khung chỉ dao động.</p>
<p>Liên hệ: động cơ thực có nhiều khung lệch nhau và bộ góp nhiều phiến để chạy êm; động cơ xe điện, quạt trần là loại khác (xoay chiều / không chổi than) nhưng vẫn dựa trên lực từ.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const base = rbox(2.2, 0.06, 1.75, 0.03, P.wood); base.position.set(MX, B0, 0.15); ctx.add(base);
  const BT = B0 + 0.06;

  // nam châm: lưng thép dưới + hai má cực (có thể lùi ra khi tách lớp)
  const yoke = rbox(1.9, 0.14, 0.9, 0.04, P.yoke); yoke.position.set(MX, BT, -0.02); ctx.add(yoke);
  const poles = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(MX + s * 0.78, BT + 0.14, -0.02);
    const blk = rbox(0.32, 1.1, 0.9, 0.05, s < 0 ? P.npole : P.spole); g.add(blk);
    const t = flatText(s < 0 ? 'N' : 'S', { h: 0.22 }); t.position.set(0, 1.104, 0.18); g.add(t);
    ctx.add(g); return g;
  });
  // đường sức B giữa hai má cực (phía sau khung)
  const bArrows = [-0.3, 0, 0.3].map((dy) => { const a = arrow(LINE, { r: 0.012, head: 0.07 }); a.aim(V(MX - 0.6, AH + dy, ZB - 0.12), V(1, 0, 0), 1.2); ctx.add(a, { pop: false }); return a; });
  void bArrows;

  // ổ trục + trục
  [ZB - 0.2, ZF + 0.06].forEach((z) => {   // ổ trục sau + ổ trục giữa khung và bộ góp (không che bộ góp)
    const g = rbox(0.12, AH - BT + 0.06, 0.07, 0.025, P.brass); g.position.set(MX, BT, z); ctx.add(g);
  });
  const axle = disc(0.022, CZ + 0.12 - (ZB - 0.25), P.steel, { bevel: 0.006, seg: 14, crease: 0, y0: 0 });
  axle.rotation.x = Math.PI / 2; axle.position.set(MX, AH, ZB - 0.25); ctx.add(axle);

  // rôto: khung dây + giá cách điện + bộ góp (quay quanh trục z)
  const rotor = new THREE.Group(); rotor.position.set(MX, AH, 0);
  const coilPts = [V(RC, 0, ZF), V(RC, 0, ZB), V(-RC, 0, ZB), V(-RC, 0, ZF)];
  const coil = routeWire(coilPts, P.copper, { r: 0.034, rad: 0.06 });
  rotor.add(coil);
  [-0.012, 0.012].forEach((o) => {   // thêm hai vòng sát nhau để thấy là cuộn nhiều vòng
    const c2 = routeWire(coilPts.map((p) => V(p.x * (1 + o * 4), o * 3, p.z * (1 + o))), P.copper, { r: 0.018, rad: 0.06 });
    rotor.add(c2);
  });
  const spoke = rbox(2 * RC - 0.08, 0.05, 0.06, 0.02, P.bakelite); spoke.position.set(0, -0.025, 0); rotor.add(spoke);
  const hubs = [ZB + 0.1, ZF - 0.1].map((z) => { const h = rbox(0.14, 0.14, 0.08, 0.03, P.bakelite); h.position.set(0, -0.07, z); rotor.add(h); return h; });
  void hubs;
  // bộ góp: hai nửa vành đồng thau (khe 20°), nửa A gắn với đầu cạnh 1 (bên +x của rôto)
  const half = (start) => {
    const geo = new THREE.CylinderGeometry(0.1, 0.1, 0.13, 24, 1, false, start, (160 * Math.PI) / 180).rotateX(Math.PI / 2);
    const m = solid(geo, P.brass, { crease: 0 }); m.position.z = CZ; return m;
  };
  const hA = half((10 * Math.PI) / 180), hB = half((190 * Math.PI) / 180);
  const core = disc(0.08, 0.15, P.bakelite, { seg: 20, crease: 0 }); core.rotation.x = Math.PI / 2; core.position.z = CZ - 0.075;
  rotor.add(hA, hB, core);
  // khi BỎ bộ góp: thay bằng hai vành khuyên LIỀN (vành trượt), mỗi vành nối cố định một đầu khung, mỗi chổi than tì một vành
  // → dòng điện vào khung không bao giờ đổi chiều. Hai vành tách nhau bằng một vòng cách điện sẫm màu.
  const slip = [CZ - 0.045, CZ + 0.05].map((z) => {
    const m = solid(new THREE.CylinderGeometry(0.108, 0.108, 0.055, 32).rotateX(Math.PI / 2), P.copper, { crease: 0 }); m.position.z = z; m.visible = false; rotor.add(m); return m;
  });
  const spacer = disc(0.092, 0.03, 0x2a2725, { seg: 28, crease: 0 }); spacer.rotation.x = Math.PI / 2; spacer.position.z = CZ - 0.01; spacer.visible = false; rotor.add(spacer);
  // dây nối đầu khung → nửa vành
  // (đi vào sát trục ở đầu khung rồi chạy dọc trục, xuyên qua ổ trục, tới hai nửa vành)
  [1, -1].forEach((k) => rotor.add(routeWire([V(k * RC, 0, ZF), V(k * 0.036, 0, ZF), V(k * 0.036, 0, CZ - 0.09), V(k * 0.09, 0, CZ - 0.05)], P.copper, { r: 0.011, rad: 0.03 })));
  const coilDots = currentDots(coil.userData.curve, 16, CUR); rotor.add(coilDots.obj);
  ctx.add(rotor);

  // chổi than trái / phải: giá bakelit đứng, lò xo, thỏi than tì vào bộ góp; cọc nối dưới chân
  const later = [];
  const carbons = [];
  const brushes = [-1, 1].map((s) => {
    const g = new THREE.Group();
    const stand = rbox(0.07, AH - BT + 0.04, 0.08, 0.02, P.bakelite); stand.position.set(MX + s * 0.36, BT, CZ); g.add(stand);
    const armB = rbox(0.14, 0.04, 0.06, 0.015, P.bakelite); armB.position.set(MX + s * 0.29, AH - 0.02, CZ); g.add(armB);
    const carbon = rbox(0.1, 0.07, 0.08, 0.015, 0x3a3a3c); carbon.position.set(MX + s * 0.16, AH - 0.035, CZ); g.add(carbon); carbons.push(carbon);
    ctx.add(g);
    const p = post(s < 0 ? P.wireRed : P.wireBlack, 0.8); p.position.set(MX + s * 0.36, BT, CZ + 0.24); later.push(p);
    return p;
  });

  // nguồn một chiều đặt ở góc phải trước, mặt quay về phía động cơ
  const sup = dcSupply(); sup.obj.position.set(1.65, B0, 1.22); sup.obj.rotation.y = -Math.PI / 2; later.push(sup.obj);
  const T = (o) => tipOf(o);
  const [tL, tR] = brushes.map(T), tP = T(sup.plus), tM = T(sup.minus);
  later.forEach((o) => ctx.add(o));
  const Y0 = B0 + 0.017, BY = BT + 0.017;
  const outX = (t) => [t, V(t.x - 0.09, t.y, t.z), V(t.x - 0.2, Y0, t.z)];
  const ramp = (t, z) => [V(t.x, BY, z), V(t.x, t.y + 0.012, t.z + 0.045), t];
  const EDGE = 0.15 + 1.75 / 2;   // mép trước đế gỗ
  // (+) → chổi trái (đường ngoài), (−) → chổi phải (đường trong): không bắt chéo
  const wP = routeWire([...outX(tP), V(tL.x, Y0, tP.z), V(tL.x, Y0, EDGE + 0.06), V(tL.x, BY, EDGE - 0.06), ...ramp(tL, tL.z + 0.1)], P.wireRed);
  const wM = routeWire([...outX(tM), V(tR.x, Y0, tM.z), V(tR.x, Y0, EDGE + 0.06), V(tR.x, BY, EDGE - 0.06), ...ramp(tR, tR.z + 0.1)], P.wireBlack);
  ctx.add(wP, { pop: false }); ctx.add(wM, { pop: false });
  const wDots = [wP, wM].map((w) => { const d = currentDots(w.userData.curve, 10, CUR); ctx.add(d.obj, { pop: false }); return d; });

  // hai lực từ lên hai cạnh khung
  const fArrows = [0, 1].map(() => { const a = arrow(FORCE, { r: 0.024, head: 0.12 }); ctx.add(a, { pop: false }); return a; });

  // nhãn bộ phận (khi tách lớp)
  const labels = [
    tagPill('Nam châm (stato)', V(MX - 0.75, 1.95, 0.55), V(MX - 1.2, 1.25, 0.2)),
    tagPill('Khung dây (rôto)', V(MX + 0.2, 1.65, 0.9), V(MX + 0.25, AH + 0.3, 0.1)),
    tagPill('Bộ góp', V(MX + 0.75, 1.35, 1.2), V(MX + 0.05, AH + 0.1, CZ)),
    tagPill('Chổi than', V(MX - 0.95, 1.2, 1.35), V(MX - 0.18, AH, CZ)),
  ];
  labels.forEach((l) => { l.obj.visible = false; ctx.add(l.obj, { pop: false }); });

  // đồ thị momen theo góc quay (in trên giấy, góc sau bên phải)
  const [pc, pg] = canvas2d(1100, 520);
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.76), new THREE.MeshBasicMaterial({ map: canvasTex(pc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  plot.rotation.x = -Math.PI / 2; plot.position.set(1.65, B0 + 0.006, -0.55); plot.raycast = () => {};
  const paper = rbox(1.7, 0.005, 0.86, 0.01, P.card, { crease: 0 }); paper.position.set(1.65, B0, -0.55);
  ctx.add(paper); ctx.add(plot, { pop: false });
  const figV = dock(plot, graphView({ title: 'Momen lực theo góc quay', x: [0, 360, 90, 'góc quay'], y: [-1.2, 1.2, 0.5, 'τ'], xFmt: (d) => (d ? `${d}°` : '0'), yFmt: () => '' }), paper);
  let lastPlot = -1;
  function drawPlot(phi, withC, sign) {
    const x0 = 90, y0 = 270, w = 960, h = 190, X = (d) => x0 + (w * d) / 360, Y = (t) => y0 - h * t;
    pg.fillStyle = '#eeeae0'; pg.fillRect(0, 0, 1100, 520);
    pg.strokeStyle = '#c9c3b4'; pg.lineWidth = 2;
    for (let d = 0; d <= 360; d += 90) { pg.beginPath(); pg.moveTo(X(d), y0 - h - 10); pg.lineTo(X(d), y0 + h + 10); pg.stroke(); }
    pg.strokeStyle = '#2a2d33'; pg.lineWidth = 4; pg.beginPath(); pg.moveTo(x0, y0 - h - 20); pg.lineTo(x0, y0 + h + 20); pg.moveTo(x0, y0); pg.lineTo(x0 + w + 20, y0); pg.stroke();
    pg.fillStyle = '#2a2d33'; pg.font = '600 28px "Be Vietnam Pro"'; pg.textAlign = 'center';
    for (let d = 90; d <= 360; d += 90) pg.fillText(`${d}°`, X(d), y0 + 40);
    pg.font = 'italic 700 32px "Be Vietnam Pro"'; pg.textAlign = 'left'; pg.fillText('τ', x0 + 14, y0 - h - 18); pg.fillText('góc quay', x0 + w - 120, y0 - 18);
    pg.strokeStyle = '#c8553d'; pg.lineWidth = 6; pg.beginPath();
    for (let d = 0; d <= 360; d += 3) { const c = Math.cos((d * Math.PI) / 180), t = (withC ? Math.abs(c) : -c) * sign; d ? pg.lineTo(X(d), Y(t)) : pg.moveTo(X(d), Y(t)); }
    pg.stroke();
    const dd = ((deg(phi) % 360) + 360) % 360, c = Math.cos(phi), t = (withC ? Math.abs(c) : -c) * sign;
    pg.fillStyle = '#2f5a9a'; pg.beginPath(); pg.arc(X(dd), Y(t), 13, 0, 7); pg.fill();
    pg.fillStyle = '#2a2d33'; pg.font = '700 28px "Be Vietnam Pro"'; pg.textAlign = 'right';
    pg.fillText(withC ? 'Có bộ góp: τ luôn cùng dấu → quay một chiều' : 'Bỏ bộ góp: τ đổi dấu → khung chỉ lắc', x0 + w, 40);
    plot.material.map.needsUpdate = true;
    const curve = []; for (let d = 0; d <= 360; d += 4) { const cc = Math.cos((d * Math.PI) / 180); curve.push([d, (withC ? Math.abs(cc) : -cc) * sign]); }
    figV.set({ series: [{ pts: curve, color: '#c8553d' }], marks: [{ x: dd, y: t, text: '', color: '#2f5a9a' }], hlines: [{ y: 0, color: 'rgba(42,45,51,0.5)', text: withC ? 'Có bộ góp: τ luôn cùng dấu → quay một chiều' : 'Bỏ bộ góp: τ đổi dấu → khung chỉ lắc' }] });
  }
  const deg = (r) => (r * 180) / Math.PI;

  /* ---------- trạng thái ---------- */
  let on = false, I = 2, sign = 1, withC = true, exploded = false, phi = 0.35, omega = 0, busy = false;
  function update() {
    sup.screen.show(on ? `${(I * sign).toFixed(1)} A` : '0.0 A');
    const live = on && I > 0;
    [...wDots, coilDots].forEach((d) => d.set(live));
  }
  function statusNow() {
    if (!on) { ctx.status('<div class="st-op">Nguồn tắt — khung dây đứng yên</div>Bấm Chạy để cho dòng điện vào khung qua chổi than và bộ góp.'); return; }
    ctx.status(`<div class="st-op">I = ${fix(I, 1)} A — động cơ ${withC ? `quay ${sign > 0 ? 'ngược' : 'cùng'} chiều kim đồng hồ (nhìn từ phía trước)` : 'BỎ bộ góp: khung chỉ lắc rồi dừng'}</div>
      Hai lực từ lên hai cạnh khung ngược chiều nhau (mũi tên đỏ) tạo ngẫu lực. ${withC ? 'Bộ góp đổi chiều dòng điện mỗi nửa vòng nên ngẫu lực luôn cùng chiều quay.' : 'Không có bộ góp, qua vị trí mặt khung vuông góc với đường sức ngẫu lực đổi chiều và kéo khung quay ngược lại.'}`);
  }

  let motor;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    const c = Math.cos(phi);
    const drive = on ? KT * I * sign * (withC ? Math.abs(c) : -c) : 0;
    omega += (drive - DAMP * omega - (on ? 0 : 1.2 * omega)) * dt;
    phi += omega * dt;
    rotor.rotation.z = phi;
    if (on && withC && I > 0 && Math.abs(omega) > 0.12 && !sound.muted && sfxVolume() > 0) {
      const rate = Math.abs(omega) * 60 / (2 * Math.PI);
      if (!motor?.on) motor = loop(ctx, 'motor', { rate, vol: 0.4 });
      motor.rate(rate);
    } else if (motor) { motor.stop(); motor = null; }
    // dòng điện trong khung: chiều theo nửa vành đang chạm chổi (+) bên trái (có bộ góp) hoặc cố định (bỏ bộ góp)
    const s = withC ? (c < 0 ? 1 : -1) : 1;
    coilDots.update(dt, 0.6 * sign * s);
    wDots[0].update(dt, 0.6 * sign); wDots[1].update(dt, -0.6 * sign);
    // lực từ: cạnh 1 tại góc φ (mang dòng −z khi nhận dòng vào) → F = I(∓z) × B(+x)
    const live = on && I > 0;
    const i1 = sign * s;                               // +1: cạnh 1 mang dòng −z
    [[RC, i1], [-RC, -i1]].forEach(([r, k], j) => {
      const p = V(MX + r * Math.cos(phi), AH + r * Math.sin(phi), 0.0);
      const dir = V(0, -k, 0);
      fArrows[j].aim(p.add(V(0, 0.05 * -k, 0.0)), dir, live ? 0.2 + I * 0.07 : 0);
    });
    const key = Math.round(deg(phi) / 3);
    if (key !== lastPlot) { lastPlot = key; drawPlot(phi, withC, sign); }
  });

  async function explode(v) {
    if (busy) return; busy = true;
    exploded = v;
    sfx.slide({ dur: 0.62, f: 620, vol: 0.45 });
    const from = poles.map((p) => p.position.x), to = [-1, 1].map((s) => MX + s * (v ? 1.25 : 0.78));
    await ctx.tween(700, (k) => poles.forEach((p, i) => { p.position.x = from[i] + (to[i] - from[i]) * k; }));
    labels.forEach((l) => { l.obj.visible = v; });
    busy = false;
  }
  // hình phóng to nổi cạnh động cơ (bộ góp nằm dọc hướng nhìn nên trên mô hình hai vành chồng lên nhau, khó phân biệt)
  const [ic2, ig] = canvas2d(640, 470);
  const inset = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(ic2), depthTest: false, depthWrite: false }));
  inset.renderOrder = 21; inset.scale.set(0.95, 0.7, 1); inset.position.set(MX + 0.78, AH + 0.3, CZ + 0.35); ctx.add(inset, { pop: false });
  function drawInset(v) {
    const g = ig; g.clearRect(0, 0, 640, 470);
    g.fillStyle = '#fffdf8'; g.strokeStyle = '#4a4f57'; g.lineWidth = 6; g.beginPath(); g.roundRect(4, 4, 632, 462, 28); g.fill(); g.stroke();
    g.fillStyle = '#2a2d33'; g.font = '800 34px "Be Vietnam Pro"'; g.textAlign = 'center';
    g.fillText(v ? 'Có bộ góp: 2 nửa vành' : 'Bỏ bộ góp: 2 vành liền', 320, 54);
    const brush = (x, y, w, h, plus) => { g.fillStyle = plus ? '#b8352b' : '#3a3a3c'; g.fillRect(x, y, w, h); g.fillStyle = '#fffdf8'; g.font = '800 34px "Be Vietnam Pro"'; g.fillText(plus ? '+' : '−', x + w / 2, y + h / 2 + 12); };
    if (v) {
      // nhìn dọc trục: hai nửa vành, khe trên/dưới, chổi than trái (+) / phải (−)
      const cx = 320, cy = 245, R = 105, gap = 0.2;
      [[-Math.PI / 2 + gap, Math.PI / 2 - gap, '#c9a04a'], [Math.PI / 2 + gap, 1.5 * Math.PI - gap, '#a8823a']].forEach(([a0, a1, col]) => {
        g.strokeStyle = col; g.lineWidth = 38; g.beginPath(); g.arc(cx, cy, R, a0, a1); g.stroke();
      });
      g.fillStyle = '#2a2725'; g.beginPath(); g.arc(cx, cy, R - 22, 0, 7); g.fill();
      brush(cx - R - 78, cy - 26, 56, 52, true); brush(cx + R + 22, cy - 26, 56, 52, false);
      g.fillStyle = '#c8553d'; g.font = '600 25px "Be Vietnam Pro"';
      g.fillText('Mỗi nửa vòng, chổi than đổi sang nửa vành kia', 320, 410);
      g.fillText('→ dòng điện trong khung ĐỔI CHIỀU', 320, 442);
    } else {
      // nhìn ngang trục: hai vành liền tách nhau bởi vòng cách điện, mỗi chổi tì một vành
      const y0 = 150, h = 190;
      g.fillStyle = '#8f949a'; g.fillRect(70, y0 + h / 2 - 12, 500, 24);
      g.fillStyle = '#c06a35'; g.fillRect(210, y0, 80, h); g.fillRect(350, y0, 80, h);
      g.fillStyle = '#2a2725'; g.fillRect(290, y0 + 14, 60, h - 28);
      brush(222, y0 + h + 6, 56, 46, true); brush(362, y0 + h + 6, 56, 46, false);
      g.fillStyle = '#c8553d'; g.font = '600 25px "Be Vietnam Pro"';
      g.fillText('Mỗi chổi luôn tì đúng một vành', 320, 104);
      g.fillText('→ dòng điện trong khung KHÔNG đổi chiều', 320, 442);
    }
    inset.material.map.needsUpdate = true;
  }
  drawInset(true); inset.visible = false;          // chỉ hiện khi bấm nút Bộ góp (để không che má cực S)
  function setComm(v) {
    drawInset(v); inset.visible = true;
    if (v) ctx.sleep(6000).then(() => { if (withC && ctx.alive) inset.visible = false; });
    sfx.snap({ vol: 0.4 });
    if (!v && motor) { motor.stop(); motor = null; }
    withC = v; lastPlot = -1;
    hA.visible = hB.visible = v; slip.forEach((m) => { m.visible = !v; }); spacer.visible = !v;
    carbons[0].position.z = v ? CZ : CZ - 0.045; carbons[1].position.z = v ? CZ : CZ + 0.05;   // mỗi chổi tì đúng một vành
    bC.innerHTML = ic('swap', `Bộ góp: ${v ? 'có' : 'bỏ'}`);
    statusNow();
    shot(ctx, V(MX, AH, CZ + 0.15), { zoom: 0.2, hold: 5000 });
    ctx.info(v ? 'Có bộ góp' : 'Bỏ bộ góp', v
      ? 'Hai <b>nửa vành</b> quay cùng khung; cứ nửa vòng, mỗi chổi than chuyển sang tì vào nửa vành kia → dòng điện trong khung <b>đổi chiều</b> → ngẫu lực luôn quay khung một chiều.'
      : 'Thay bằng hai <b>vành liền</b>: mỗi chổi than luôn tì vào một vành, nối cố định với một đầu khung → dòng điện trong khung <b>không đổi chiều</b>. Quá vị trí mặt khung vuông góc với đường sức, ngẫu lực kéo khung quay ngược lại → khung chỉ lắc rồi dừng.');
  }
  ctx.runs.bo = async () => {
    if (!ctx.alive) return;
    if (!on) sfx.toggle(true, { vol: 0.55 });
    setComm(false); on = true; bRun.innerHTML = ic('stop', 'Dừng');
    phi = 0.2; omega = 0; update(); statusNow();
  };

  const slider = rangeCtl({ label: 'I', min: 0, max: 3, step: 0.1, value: I, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => { I = v; update(); statusNow(); } });
  const [bRun, , bC] = ctx.controls([
    { label: ic('play', 'Chạy'), primary: true, onClick: (b) => { on = !on; sfx.toggle(on, { vol: 0.55 }); if (!on && motor) { motor.stop(); motor = null; } b.innerHTML = on ? ic('stop', 'Dừng') : ic('play', 'Chạy'); update(); statusNow(); if (on) shot(ctx, V(MX, AH, 0), { zoom: 0.5 }); } },
    { label: ic('swap', 'Đổi chiều dòng điện'), onClick: async () => { if (busy) return; busy = true; await sup.flip(ctx); if (!ctx.alive) return; sfx.click({ vol: 0.45 }); sign = -sign; busy = false; update(); statusNow(); shot(ctx, V(MX, AH, 0), { zoom: 0.5 }); } },
    { label: ic('swap', 'Bộ góp: có'), onClick: () => setComm(!withC) },
    { label: ic('eye', 'Tách lớp'), onClick: (b) => { explode(!exploded); if (!exploded) shot(ctx, V(MX, AH, 0.2), { zoom: 0.72 }); b.innerHTML = ic('eye', exploded ? 'Tách lớp' : 'Lắp lại'); } },
    slider,
  ]);
  update(); statusNow();
}

export const page37 = {
  title: 'Động cơ điện một chiều',
  caption: ['Hình 3.7. Động cơ điện một chiều có bộ góp và chổi than', 'Chạy, đổi chiều dòng điện; bỏ bộ góp; tách lớp xem bộ phận'],
  html,
  scene,
};
