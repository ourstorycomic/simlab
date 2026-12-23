// Chương 3 — Từ trường · trang 3.8: loa điện động (ứng dụng lực từ — mục "Giải thích bản chất" của tài liệu).
// Loa đặt nằm ngang (trục loa theo +x), CẮT BỎ NỬA TRƯỚC (mặt cắt quay về người xem): đế thép + lõi cực, nam châm vành khuyên,
// mâm cực trên, cuộn dây quấn trên ống giấy nằm trong khe từ, màng loa, nắp chắn bụi, màng nhện, viền treo, khung loa.
// Dòng điện tín hiệu xoay chiều i(t) → lực từ F = B·i·ℓ đổi chiều theo i → cuộn dây + màng loa dao động cùng tần số → sóng âm.
// Dòng một chiều (nối pin): màng chỉ bị đẩy lệch rồi đứng yên — không phát âm liên tục.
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
  P, bench, rbox, routeWire, solid, decal, tagPill, post, tipOf, dcSupply, arrow, canvas2d, canvasTex,
  shot,
} from './mem-kit.js';

const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, LINE = 0x2f5a9a;
const SPX = -1.15, SPY = 1.12, SPZ = 0.2;        // tâm loa (trục loa theo +x)
const V2 = (r, y) => new THREE.Vector2(r, y);

/** Nửa sau của một vật tiện xoay quanh trục y (profile kín [r, y]) + hai mặt cắt phẳng tại z = 0 quay về người xem. */
function halfLathe(prof, hex, o = {}) {
  const g = new THREE.Group();
  const lathe = new THREE.LatheGeometry(prof.map(([r, y]) => V2(Math.max(r, 0.0001), y)), 40, Math.PI / 2, Math.PI);
  g.add(solid(lathe, hex, { crease: 50, ...o }));
  [1, -1].forEach((s) => {
    const sh = new THREE.Shape(prof.map(([r, y]) => V2(s * r, y)));
    const cap = solid(new THREE.ShapeGeometry(sh), hex, { crease: 0, edge: false, ...o });
    cap.position.z = 0.0005; g.add(cap);
  });
  return g;
}
const ring = (r0, r1, y0, y1) => [[r0, y0], [r1, y0], [r1, y1], [r0, y1]];

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Loa trong điện thoại, tai nghe, loa thùng… đều là một cuộn dây nhỏ đặt trong từ trường của nam châm. Dòng điện
tín hiệu chạy qua cuộn dây làm nó bị lực từ đẩy tới đẩy lui — kéo theo màng loa rung và phát ra âm thanh.</p>

<h3>1. Cấu tạo (xem mặt cắt trên mô hình)</h3>
<ul>
  <li><b>Nam châm vĩnh cửu</b> hình vành khuyên cùng lõi cực và mâm cực bằng thép: tạo ra từ trường rất mạnh trong một <b>khe hẹp</b> hình
  vành khuyên; trong khe, đường sức hướng theo bán kính.</li>
  <li><b>Cuộn dây</b> (cuộn dây âm) quấn trên ống giấy, nằm gọn trong khe từ, gắn chặt với <b>màng loa</b>.</li>
  <li><b>Màng nhện</b> và <b>viền treo</b> giữ màng loa đúng tâm, cho phép nó chuyển động tới lui dọc trục.</li>
</ul>

<h3>2. Hoạt động</h3>
${keybox('Từ dòng điện thành âm thanh', `
<p>Mỗi vòng dây vuông góc với đường sức (hướng theo bán kính) → lực từ lên cuộn dây hướng <b>dọc trục loa</b>, độ lớn tỉ lệ với cường độ dòng điện.</p>
<p>Dòng điện tín hiệu <b>biến đổi, đổi chiều liên tục</b> → lực từ đổi chiều theo → cuộn dây và màng loa <b>dao động cùng tần số</b> với
dòng điện → đẩy nén không khí phía trước tạo thành <b>sóng âm</b>. Dòng điện mạnh hơn → màng rung mạnh hơn → âm to hơn.</p>`)}
<p>Trên mô hình: ⊙ và ⊗ trên mặt cắt cuộn dây cho biết chiều dòng điện lúc đó; mũi tên đỏ là lực từ lên cuộn dây.
Đổi tần số để thấy các gợn sóng âm sít lại (âm cao) hoặc thưa ra (âm trầm).</p>

${predict({
  q: 'Nối thẳng loa vào một pin (dòng điện một chiều, không đổi). Khi đó loa:',
  options: ['Màng loa bị đẩy lệch một chút rồi đứng yên, không phát ra âm liên tục', 'Phát ra âm đều đều không dứt', 'Màng loa rung mạnh hơn so với khi nối máy phát', 'Nam châm bị khử từ ngay lập tức'],
  answer: 'a', run: 'pin',
  explain: 'Dòng một chiều cho lực từ không đổi → cuộn dây chỉ dịch tới vị trí mới rồi cân bằng với lực đàn hồi của màng nhện, không dao động nên không tạo ra sóng âm liên tục.',
})}

${tf({
  stem: 'Loa điện động gồm nam châm, cuộn dây gắn với màng loa và nguồn tín hiệu.',
  items: [
    { s: 'Loa hoạt động dựa trên lực từ tác dụng lên cuộn dây mang dòng điện đặt trong từ trường của nam châm.', a: true, why: 'Đúng — đó là lực từ F = BIℓ lên các vòng dây trong khe từ.' },
    { s: 'Khi dòng điện tín hiệu đổi chiều, lực từ lên cuộn dây đổi chiều nên màng loa dao động.', a: true, why: 'Lực từ đổi chiều theo dòng điện.' },
    { s: 'Màng loa dao động với tần số bằng tần số của dòng điện tín hiệu.', a: true, why: 'Mỗi lần dòng điện đổi chiều, lực đổi chiều → cùng tần số.' },
    { s: 'Cuộn dây được giữ cố định, chỉ có nam châm dao động để phát ra âm.', a: false, why: 'Nam châm (nặng) được giữ cố định; cuộn dây nhẹ gắn với màng loa mới dao động.' },
  ],
})}

${teacher(`<p>Chuyển động trên mô hình đã làm chậm khoảng 100 lần (200 Hz thật hiện thành 2 lần/giây) và phóng đại biên độ.</p>
<p>Liên hệ: micrô điện động là "loa chạy ngược" (âm làm màng rung → cuộn dây chuyển động trong từ trường → sinh dòng điện — chương sau).
<b>Cực quang:</b> hạt mang điện từ gió Mặt Trời bị từ trường Trái Đất làm lệch, xoắn theo đường sức về vùng cực, va chạm với khí quyển phát sáng.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // giá đỡ loa
  const standBase = rbox(1.35, 0.06, 1.1, 0.03, P.wood); standBase.position.set(SPX + 0.05, B0, SPZ + 0.05); ctx.add(standBase);
  const BT = B0 + 0.06;
  [-0.45, -0.12].forEach((dx) => { const c = rbox(0.14, SPY - 0.56 - BT, 0.5, 0.03, P.wood); c.position.set(SPX + dx, BT, SPZ - 0.25); ctx.add(c); });

  // loa (dựng theo trục y rồi xoay cho trục loa theo +x; mặt cắt z = 0 quay về người xem)
  const spk = new THREE.Group(); spk.position.set(SPX, SPY, SPZ); spk.rotation.z = -Math.PI / 2;
  spk.add(halfLathe([[0, -0.55], [0.55, -0.55], [0.55, -0.45], [0.12, -0.45], [0.12, 0.0], [0, 0.0]], P.steel));     // đế + lõi cực
  spk.add(halfLathe(ring(0.26, 0.55, -0.45, -0.2), 0x5e5650));                                                     // nam châm vành khuyên
  spk.add(halfLathe(ring(0.2, 0.55, -0.2, -0.1), P.steel));                                                         // mâm cực trên
  spk.add(halfLathe([[0.55, -0.12], [0.58, -0.12], [1.0, 0.54], [0.97, 0.54]], 0x8f949a));                           // khung loa
  spk.add(halfLathe(ring(0.93, 1.0, 0.54, 0.6), 0x8f949a));                                                         // vành khung
  // màng nhện (gấp nếp) — đứng yên
  const spider = [];
  for (let i = 0; i <= 8; i++) spider.push([0.17 + (0.4 * i) / 8, 0.0 + (i % 2 ? 0.025 : 0)]);
  for (let i = 8; i >= 0; i--) spider.push([0.17 + (0.4 * i) / 8, 0.012 + (i % 2 ? 0.025 : 0)]);
  spk.add(halfLathe(spider, 0xd8c39a, { crease: 0 }));
  // phần chuyển động: ống giấy + cuộn dây + màng loa + nắp chắn bụi + viền treo trong
  const mov = new THREE.Group(); spk.add(mov);
  mov.add(halfLathe(ring(0.15, 0.158, -0.22, 0.06), 0xc9a46a));
  mov.add(halfLathe(ring(0.158, 0.178, -0.2, -0.1), P.copper));
  mov.add(halfLathe([[0.16, 0.035], [0.9, 0.55], [0.9, 0.572], [0.16, 0.058]], 0x6f6a63));
  const dome = [];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); dome.push([0.175 * Math.cos(a), 0.05 + 0.085 * Math.sin(a)]); }
  for (let i = 10; i >= 0; i--) { const a = (i / 10) * (Math.PI / 2); dome.push([0.16 * Math.cos(a), 0.05 + 0.07 * Math.sin(a)]); }
  mov.add(halfLathe(dome, 0x55524d, { crease: 0 }));
  const sur = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (1 - i / 12); sur.push([0.935 + 0.04 * Math.cos(a), 0.57 + 0.04 * Math.sin(a)]); }
  for (let i = 12; i >= 0; i--) { const a = Math.PI * (1 - i / 12); sur.push([0.935 + 0.028 * Math.cos(a), 0.57 + 0.028 * Math.sin(a)]); }
  spk.add(halfLathe(sur, 0x3a3a3c, { crease: 0 }));
  // dấu ⊙ / ⊗ trên mặt cắt cuộn dây (chiều dòng điện lúc đó)
  const marks = [1, -1].map((s) => ['⊙', '⊗'].map((t) => {
    const m = decal(t, { h: 0.075, color: '#2a2d33', weight: 700 }); m.position.set(s * 0.168, -0.15, 0.004); m.rotation.z = Math.PI / 2; m.visible = false; mov.add(m); return m;
  }));
  ctx.add(spk);

  // lực từ lên cuộn dây (dọc trục loa), nhãn B trong khe
  const fArrow = arrow(FORCE, { r: 0.022, head: 0.1 }); ctx.add(fArrow, { pop: false });
  // (mặt cắt: phía trên trục loa là r âm cục bộ → toạ độ thế giới y = SPY + r)
  const tagB = tagPill('Khe từ: B hướng theo bán kính', V(SPX - 1.0, SPY + 1.0, SPZ + 0.4), V(SPX - 0.15, SPY + 0.19, SPZ));
  ctx.add(tagB.obj, { pop: false });
  const labels = [
    tagPill('Nam châm', V(SPX - 1.25, SPY + 0.35, SPZ + 0.5), V(SPX - 0.33, SPY + 0.4, SPZ)),
    tagPill('Cuộn dây', V(SPX - 1.1, SPY - 0.3, SPZ + 0.6), V(SPX - 0.15, SPY + 0.17, SPZ)),
    tagPill('Màng loa', V(SPX + 0.6, SPY + 1.15, SPZ + 0.4), V(SPX + 0.3, SPY + 0.55, SPZ)),
    tagPill('Màng nhện', V(SPX + 0.75, SPY - 0.25, SPZ + 0.7), V(SPX + 0.02, SPY + 0.35, SPZ)),
  ];
  labels.forEach((l) => { l.obj.visible = false; ctx.add(l.obj, { pop: false }); });

  // máy phát âm tần (góc trái trước, mặt quay sang phải) + hai cọc của loa trên đế giá
  const later = [];
  const gen = dcSupply({ title: 'MÁY PHÁT ÂM TẦN', flipLabel: 'CHẾ ĐỘ' }); gen.obj.position.set(-1.8, B0, 1.42); gen.obj.rotation.y = Math.PI / 2; later.push(gen.obj);
  const sp = [[-1.0, P.wireRed], [-0.85, P.wireBlack]].map(([x, c]) => { const p = post(c, 0.8); p.position.set(x, BT, SPZ + 0.5); later.push(p); return p; });
  const T = (o) => tipOf(o);
  const tP = T(gen.plus), tM = T(gen.minus), [tA, tB] = sp.map(T);
  later.forEach((o) => ctx.add(o));
  const Y0 = B0 + 0.017, BY = BT + 0.017, EDGE = SPZ + 0.05 + 0.55;
  const outX = (t) => [t, V(t.x + 0.09, t.y, t.z), V(t.x + 0.2, Y0, t.z)];
  const ramp = (t) => [V(t.x, Y0, EDGE + 0.08), V(t.x, BY, EDGE - 0.02), V(t.x, t.y + 0.012, t.z + 0.04), t];
  const wA = routeWire([...outX(tP), V(tA.x, Y0, tP.z), ...ramp(tA)], P.wireRed);
  const wB = routeWire([...outX(tM), V(tB.x, Y0, tM.z), ...ramp(tB)], P.wireBlack);
  ctx.add(wA, { pop: false }); ctx.add(wB, { pop: false });
  // dây mềm từ hai cọc lên khung loa (nhánh dẫn vào cuộn dây)
  const leads = [tA, tB].map((t, i) => routeWire([t, V(t.x, t.y + 0.1, t.z - 0.05), V(t.x, SPY - 0.92, SPZ + 0.02 - i * 0.04), V(SPX - 0.12 + i * 0.1, SPY - 0.6, SPZ - 0.02 - i * 0.04)], i ? P.wireBlack : P.wireRed, { r: 0.01, rad: 0.06 }));
  leads.forEach((w) => ctx.add(w, { pop: false }));
  const dots = [wA, wB, ...leads].map((w) => { const d = currentDots(w.userData.curve, 8, CUR); ctx.add(d.obj, { pop: false }); return d; });

  // sóng âm: các vòng nén lan ra phía trước loa
  const waves = [];
  const wGeo = new THREE.TorusGeometry(0.82, 0.012, 6, 64);
  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(wGeo, new THREE.MeshBasicMaterial({ color: LINE, transparent: true, opacity: 0 }));
    m.rotation.y = Math.PI / 2; m.visible = false; m.raycast = () => {};
    ctx.add(m, { pop: false }); waves.push({ m, x: 0, live: false });
  }

  // đồ thị i(t) in trên giấy (góc sau bên phải)
  const [pc, pg] = canvas2d(1000, 420);
  const plot = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.63), new THREE.MeshBasicMaterial({ map: canvasTex(pc), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  plot.rotation.x = -Math.PI / 2; plot.position.set(1.6, B0 + 0.006, -0.6); plot.raycast = () => {};
  const paper = rbox(1.6, 0.005, 0.73, 0.01, P.card, { crease: 0 }); paper.position.set(1.6, B0, -0.6);
  ctx.add(paper); ctx.add(plot, { pop: false });
  const figV = dock(plot, graphView({ title: 'Dòng điện qua cuộn dây loa i(t)', x: [0, 3, 1, 't'], y: [-1, 1, 0.5, 'i'], xFmt: () => '', yFmt: () => '' }), paper);
  function drawPlot(tNow) {
    pg.fillStyle = '#eeeae0'; pg.fillRect(0, 0, 1000, 420);
    const x0 = 70, y0 = 230, w = 880, h = 140;
    pg.strokeStyle = '#2a2d33'; pg.lineWidth = 4; pg.beginPath(); pg.moveTo(x0, y0 - h - 30); pg.lineTo(x0, y0 + h + 20); pg.moveTo(x0, y0); pg.lineTo(x0 + w + 20, y0); pg.stroke();
    pg.fillStyle = '#2a2d33'; pg.font = 'italic 700 32px "Be Vietnam Pro"'; pg.fillText('i', x0 + 12, y0 - h - 6); pg.fillText('t', x0 + w + 4, y0 - 14);
    pg.strokeStyle = '#d9a441'; pg.lineWidth = 6; pg.beginPath();
    const span = 3;                          // số chu kì hiển thị (theo thời gian mô hình)
    for (let k = 0; k <= 200; k++) {
      const tt = tNow - span / fVis() + (k / 200) * (span / fVis());
      const y = y0 - h * sig(tt);
      k ? pg.lineTo(x0 + (w * k) / 200, y) : pg.moveTo(x0, y);
    }
    pg.stroke();
    pg.fillStyle = '#c8553d'; pg.beginPath(); pg.arc(x0 + w, y0 - h * sig(tNow), 12, 0, 7); pg.fill();
    pg.fillStyle = '#2a2d33'; pg.font = '700 28px "Be Vietnam Pro"'; pg.textAlign = 'right';
    pg.fillText(mode === 'dc' ? 'Dòng một chiều: i không đổi' : `Dòng tín hiệu xoay chiều, f = ${f} Hz`, x0 + w, 40); pg.textAlign = 'left';
    plot.material.map.needsUpdate = true;
    const pts = []; for (let k = 0; k <= 120; k++) pts.push([(3 * k) / 120, sig(tNow - span / fVis() + (k / 120) * (span / fVis()))]);
    figV.set({ series: [{ pts, color: '#d9a441' }], marks: [{ x: 3, y: sig(tNow), text: '', color: '#c8553d' }],
      hlines: [{ y: 0, color: 'rgba(42,45,51,0.45)', text: mode === 'dc' ? 'Dòng một chiều: i không đổi' : `Dòng tín hiệu xoay chiều, f = ${f} Hz` }] });
  }

  /* ---------- trạng thái ---------- */
  let on = false, f = 200, amp = 0.7, mode = 'ac', t = 0, lastWave = 0, frame = 0;
  const fVis = () => f / 100;                                   // làm chậm 100 lần
  const sig = (tt) => (!on ? 0 : mode === 'dc' ? amp : amp * Math.sin(2 * Math.PI * fVis() * tt));
  let disp = 0, vel = 0;
  let speaker;
  function syncSpeaker() {
    if (on && mode === 'ac' && !sound.muted && sfxVolume() > 0) {
      if (!speaker?.on) speaker = loop(ctx, 'buzz', { rate: f, vol: 0.35, level: amp });
      speaker.rate(f); speaker.set(amp);
    } else if (speaker) { speaker.stop(); speaker = null; }
  }
  function update() {
    gen.screen.show(mode === 'dc' ? 'DC' : `${f} Hz`);
  }
  function statusNow() {
    if (!on) { ctx.status('<div class="st-op">Máy phát tắt — màng loa đứng yên</div>Bấm Phát để cho dòng điện tín hiệu chạy qua cuộn dây.'); return; }
    if (mode === 'dc') { ctx.status('<div class="st-op">Dòng một chiều: lực từ không đổi → màng bị đẩy lệch rồi đứng yên</div>Không có dao động nên không phát ra sóng âm liên tục.'); return; }
    ctx.status(`<div class="st-op">f = ${f} Hz → màng loa dao động ${f} lần/giây, phát âm cùng tần số</div>
      Lực từ lên cuộn dây đổi chiều theo dòng điện; bước sóng âm trong không khí λ = v/f ≈ ${fix(340 / f, 2)} m.`);
  }

  ctx.onFrame((dt) => {
    if (on && mode === 'ac' && !speaker?.on && !sound.muted && sfxVolume() > 0) syncSpeaker();
    dt = Math.min(dt, 0.05); t += dt; frame++;
    const i = sig(t);
    // cuộn dây + màng: dao động cưỡng bức có lò xo (màng nhện) — đủ cứng để bám theo lực
    const k = 260, c = 22, target = 0.07 * i;
    vel += (k * (target - disp) - c * vel) * dt; disp += vel * dt;
    mov.position.y = disp;
    // lực từ dọc trục loa (+x thế giới khi i > 0)
    const live = on && Math.abs(i) > 0.02;
    fArrow.aim(V(SPX - 0.15 + disp, SPY + 0.26, SPZ + 0.03), V(Math.sign(i) || 1, 0, 0), live ? 0.12 + Math.abs(i) * 0.3 : 0);
    // ⊙/⊗: dòng điện theo chiều i
    marks[0][0].visible = live && i > 0; marks[0][1].visible = live && i < 0;
    marks[1][0].visible = live && i < 0; marks[1][1].visible = live && i > 0;
    dots.forEach((d, j) => { d.set(live); d.update(dt, (j % 2 ? -1 : 1) * Math.sign(i) * 0.5); });
    // sóng âm: phát một vòng mỗi chu kì khi đang phát xoay chiều
    if (on && mode === 'ac' && t - lastWave > 1 / fVis()) {
      lastWave = t;
      const w = waves.find((q) => !q.live) || waves[0];
      w.live = true; w.x = SPX + 0.62; w.m.visible = true;
    }
    const vWave = 0.95;
    waves.forEach((w) => {
      if (!w.live) return;
      w.x += vWave * dt;
      const d = w.x - (SPX + 0.62), L = 3.1;
      w.m.position.set(w.x, SPY, SPZ);
      w.m.scale.setScalar(1 + d * 0.08);
      w.m.material.opacity = Math.max(0, 0.75 * amp * (1 - d / L));
      if (d > L) { w.live = false; w.m.visible = false; }
    });
    if (frame % 3 === 0) drawPlot(t);
  });

  ctx.runs.pin = async () => {
    mode = 'dc'; on = true; bMode.innerHTML = ic('swap', 'Nguồn: pin (một chiều)'); bRun.innerHTML = ic('stop', 'Dừng');
    syncSpeaker();
    update(); statusNow();
    ctx.info('Kiểm tra', 'Dòng một chiều: cuộn dây và màng loa bị đẩy ra một đoạn rồi đứng yên — không có gợn sóng âm nào lan ra.');
  };

  const sF = rangeCtl({ label: 'f', min: 50, max: 400, step: 10, value: f, unit: 'Hz', show: (v) => String(Math.round(v)), onInput: (v) => { f = Math.round(v); update(); statusNow(); syncSpeaker(); } });
  const sA = rangeCtl({ label: 'Âm lượng', min: 0.2, max: 1, step: 0.05, value: amp, show: (v) => `${Math.round(v * 100)}%`, onInput: (v) => { amp = v; syncSpeaker(); } });
  const [bRun, bMode] = ctx.controls([
    { label: ic('play', 'Phát'), primary: true, onClick: (b) => { on = !on; sfx.toggle(on, { vol: 0.55 }); syncSpeaker(); b.innerHTML = on ? ic('stop', 'Dừng') : ic('play', 'Phát'); update(); statusNow(); if (on) shot(ctx, V(SPX + 0.2, SPY, SPZ), { zoom: 0.5, hold: 4500 }); } },
    { label: ic('swap', 'Nguồn: máy phát (xoay chiều)'), onClick: (b) => { mode = mode === 'ac' ? 'dc' : 'ac'; sfx.click({ vol: 0.45 }); syncSpeaker(); b.innerHTML = ic('swap', mode === 'ac' ? 'Nguồn: máy phát (xoay chiều)' : 'Nguồn: pin (một chiều)'); update(); statusNow(); shot(ctx, V(SPX - 0.1, SPY, SPZ), { zoom: 0.42 }); } },
    { label: ic('eye', 'Tên bộ phận'), onClick: () => labels.forEach((l) => { l.obj.visible = !l.obj.visible; }) },
    sF, sA,
  ]);
  update(); statusNow(); drawPlot(0);
}

export const page38 = {
  title: 'Loa điện động',
  caption: ['Hình 3.8. Loa điện động (mặt cắt) nối máy phát âm tần', 'Phát, đổi tần số và âm lượng; thử chuyển sang nguồn pin'],
  html,
  scene,
};
