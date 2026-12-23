// Chương 6 · trang 6.7: radar, truyền tín hiệu, thời gian truyền (Dạng 3): s = ct; radar d = ct/2 (sóng đi và về).
// Mô hình: trạm radar (chảo parabol trên mâm quay) + bàn điều khiển có màn hình radar tròn (quét, chấm mục tiêu) và hai màn hình số Δt, d.
// Máy bay trên giá mica ở bên phải, khoảng cách d chỉnh bằng thanh trượt (5–60 km, thu nhỏ theo tỉ lệ). Xung sóng đi tới máy bay rồi phản xạ về.
// Thời gian hiển thị đã làm chậm (30 km ↔ 2,2 s mỗi chiều); mọi số in ra là số thật: Δt = 2d/c.
import { sfx as fx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, radarDist, radarTime } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, lcdPlate, stripChart, readout, glow, shot } from './mem-kit.js';
import { SD, radarDish, airplane, screenMesh, sciTxt, panelMesh } from './sd-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const DE = { t: 2e-4 };                            // trễ 2·10⁻⁴ s → d = 30 km
const SLOW = 1.6 / radarTime(3e4);                 // giây hiển thị cho mỗi giây thật (30 km: 1,6 s mỗi chiều)
const PY = B0 + 1.5, PZ = 0.1;                     // độ cao, độ sâu đường bay
const xOf = (dKm) => -0.45 + ((dKm - 5) / 55) * 2.75;

const html = `
<p class="lead">Radar phát một xung sóng điện từ (thường là vi sóng) rồi "nghe" tiếng vọng của nó. Đo thời gian từ lúc phát đến lúc nhận lại là biết vật ở xa bao nhiêu.</p>

<h3>1. Quãng đường – thời gian truyền</h3>
${keybox('Công thức', `
<div class="fx"><b>s = ct</b><span>c ≈ 3·10⁸ m/s</span></div>
<p>Radar: sóng đi tới vật rồi phản xạ <b>quay về</b>, tức đi quãng đường <b>2d</b> trong thời gian t:</p>
<div class="fx"><b>2d = ct  →  d = ct/2</b></div>`)}
<p>Tín hiệu từ vệ tinh, từ tàu vũ trụ về Trái Đất chỉ đi <b>một chiều</b> nên dùng s = ct, không chia 2.</p>

<h3>2. Ví dụ (Dạng 3)</h3>
<p>Radar phát xung và nhận tín hiệu phản xạ từ máy bay sau 2·10⁻⁴ s. Tính khoảng cách đến máy bay.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Sóng đi và về: quãng đường 2d = ct = 3·10⁸ · 2·10⁻⁴ = 6·10⁴ m</div>
<div>d = ct/2 = 3·10⁴ m = <b>30 km</b></div>
</div>
<p><b>Bẫy hay gặp:</b> <b>quên chia 2</b> (ra 60 km là sai). Đổi µs: 1 µs = 10⁻⁶ s, nên 2·10⁻⁴ s = 200 µs.</p>

${predict({
  q: 'Radar nhận được tín hiệu phản xạ từ một máy bay sau 4·10⁻⁴ s. Máy bay cách radar',
  options: ['120 km', '60 km', '30 km', '1,2 km'],
  answer: 'b', run: 'radar60',
  explain: 'd = ct/2 = 3·10⁸ · 4·10⁻⁴ / 2 = 6·10⁴ m = 60 km. 120 km là quên chia 2.',
})}

${tf({
  stem: 'Một radar đặt trên mặt đất phát xung vi sóng tới một máy bay cách 45 km rồi nhận tín hiệu phản xạ.',
  items: [
    { s: 'Quãng đường xung sóng đã đi từ lúc phát đến lúc nhận lại là 90 km.', a: true, why: 'Sóng đi tới máy bay (45 km) rồi quay về (45 km).' },
    { s: 'Thời gian từ lúc phát đến lúc nhận là 1,5·10⁻⁴ s.', a: false, why: 't = 2d/c = 9·10⁴ / 3·10⁸ = 3·10⁻⁴ s. 1,5·10⁻⁴ s là quên nhân 2.' },
    { s: 'Nếu máy bay bay ra xa gấp đôi thì thời gian trễ cũng tăng gấp đôi.', a: true, why: 't = 2d/c tỉ lệ thuận với d.' },
    { s: 'Radar dùng sóng âm vì sóng âm đi nhanh hơn sóng điện từ.', a: false, why: 'Radar dùng sóng điện từ (vi sóng); sóng điện từ nhanh hơn sóng âm rất nhiều.' },
  ],
})}

${shortAns([
  { q: 'Xung radar phát từ Trái Đất tới Mặt Trăng, phản xạ và quay về sau 2,56 s. Khoảng cách Trái Đất – Mặt Trăng là bao nhiêu nghìn km?', a: 384, tol: 0.01, unit: 'nghìn km', why: 'd = ct/2 = 3·10⁸ · 2,56 / 2 = 3,84·10⁸ m = 384 nghìn km.' },
  { q: 'Radar phát xung và nhận lại sau 120 µs. Vật cách radar bao nhiêu km?', a: 18, tol: 0.01, unit: 'km', why: 't = 120·10⁻⁶ s → d = 3·10⁸ · 1,2·10⁻⁴ / 2 = 1,8·10⁴ m = 18 km.' },
])}

${teacher(`<p>Mô hình thu nhỏ khoảng cách (vài chục km trên một bàn thí nghiệm) và làm chậm xung sóng hàng chục nghìn lần; số trên màn hình là số thật (Δt = 2d/c).
Đồ thị phía trước ghi xung phát ở t = 0 và xung về ở t = Δt (đơn vị µs), giống cách radar thật hiển thị tiếng vọng.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  // trạm radar bên trái
  const RX = -1.95, RZ = 0.0;
  const rad = radarDish({ R: 0.5, depth: 0.2 }); rad.obj.scale.setScalar(1.05); rad.obj.position.set(RX, B0, RZ); ctx.add(rad.obj);
  rad.turn.rotation.y = Math.PI / 2;            // chảo quay về phía +x (về máy bay)
  const FY = B0 + (0.67 + 0.36) * 1.05;          // độ cao trục nghiêng của chảo
  // bàn điều khiển phía trước – trái: màn hình radar tròn + hai màn hình số
  const con = new THREE.Group(); con.position.set(-1.25, B0, 1.2); ctx.add(con);
  con.add(rbox(1.3, 0.42, 0.62, 0.04, 0x8d99a6));
  const slope = new THREE.Group(); slope.position.set(0, 0.42, 0.0); slope.rotation.x = -0.55; con.add(slope);
  slope.add(rbox(1.3, 0.05, 0.55, 0.03, 0x6f7b88));
  const bez = disc(0.24, 0.04, 0x2e3237, { seg: 40 }); bez.position.set(-0.32, 0.05, 0); slope.add(bez);
  const ppi = new THREE.Mesh(new THREE.CircleGeometry(0.2, 48), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const ppiScr = screenMesh(0.4, 0.4, 400); ppi.material.map = ppiScr.material.map; ppi.rotation.x = -Math.PI / 2; ppi.position.set(-0.32, 0.092, 0); ppi.raycast = () => {}; slope.add(ppi);
  const lT = lcdPlate(0.62, 0.13), lD = lcdPlate(0.62, 0.13);
  [lT, lD].forEach((l, i) => { l.rotation.x = -Math.PI / 2; l.position.set(0.28, 0.056, -0.1 + i * 0.2); slope.add(l); });
  const pan = panelMesh(1.2, 0.3, 600, (g, w, h) => { g.fillStyle = '#7d8995'; g.fillRect(0, 0, w, h); g.fillStyle = '#eef1f3'; g.font = '800 40px "Be Vietnam Pro"'; g.fillText('BÀN ĐIỀU KHIỂN RADAR', 24, 52); g.font = '600 28px "Be Vietnam Pro"'; g.fillText('Δt: thời gian trễ   ·   d = c·Δt/2', 24, 100); });
  pan.position.set(0, 0.21, 0.312); con.add(pan);
  // cáp từ trạm radar tới bàn điều khiển (sát bàn)
  const cab = new THREE.CurvePath(); const cw = [Vc(RX + 0.3, B0 + 0.04, RZ + 0.2), Vc(RX + 0.3, B0 + 0.03, 0.75), Vc(-1.25, B0 + 0.03, 0.75), Vc(-1.25, B0 + 0.05, 0.9)];
  for (let i = 0; i < cw.length - 1; i++) cab.add(new THREE.LineCurve3(cw[i], cw[i + 1]));
  ctx.add(solid(new THREE.TubeGeometry(cab, 60, 0.02, 8), 0x2a2a2e, { crease: 0 }), { pop: false });
  // máy bay trên giá mica
  const planeG = new THREE.Group(); ctx.add(planeG);
  const pl = airplane({ s: 0.9 }); pl.position.set(0, PY, PZ); planeG.add(pl);
  const pRod = disc(0.022, PY - B0 - 0.07, P.acrylic, { seg: 12, opacity: 0.5, crease: 0 }); pRod.material.depthWrite = false; pRod.position.set(0, B0, PZ); planeG.add(pRod);
  planeG.add(Object.assign(disc(0.18, 0.04, P.bakelite, { seg: 24 }), {}));
  planeG.children[2].position.set(0, B0, PZ);
  const echoGlow = glow('#ffd27a', 0.7); echoGlow.position.set(0, PY, PZ + 0.05); planeG.add(echoGlow);
  // thước khoảng cách in trên giấy... (dải bàn: vạch km) — vẽ dưới đường bay
  const scaleBar = new THREE.Group(); ctx.add(scaleBar, { pop: false });
  for (let k = 10; k <= 60; k += 10) { const t = rbox(0.01, 0.004, 0.12, 0.002, 0xd9d4c8, { crease: 0, edge: false, shadow: false }); t.position.set(xOf(k), B0 + 0.001, PZ + 0.62); scaleBar.add(t); }
  const sb = rbox(xOf(60) - xOf(5), 0.004, 0.012, 0.002, 0xd9d4c8, { crease: 0, edge: false, shadow: false }); sb.position.set((xOf(60) + xOf(5)) / 2, B0 + 0.001, PZ + 0.62); scaleBar.add(sb);
  const rD = readout('d = 30 km', Vc(0, PY + 0.45, PZ), Vc(0, PY + 0.12, PZ), { minChars: 9, h: 0.13 }); planeG.add(rD.obj);
  // xung sóng: đoạn sin ngắn chạy dọc đường thẳng chảo → máy bay
  const pk = new THREE.Group(); ctx.add(pk, { pop: false });
  const pkPts = []; for (let i = 0; i <= 60; i++) { const u = i / 60; pkPts.push(Vc(-0.2 + 0.4 * u, 0.07 * Math.sin(u * Math.PI * 6) * Math.sin(u * Math.PI), 0)); }
  const pkMatO = new THREE.MeshBasicMaterial({ color: SD.E }), pkMatR = new THREE.MeshBasicMaterial({ color: 0xd9a441 });
  const pkMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pkPts), 80, 0.016, 6), pkMatO); pkMesh.raycast = () => {}; pk.add(pkMesh);
  const pkGlow = glow('#ff8a6a', 0.45); pk.add(pkGlow); pkGlow.set(0.6);
  pk.visible = false;
  // đồ thị tiếng vọng in trên giấy trước bàn
  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 400, tName: 't', tUnit: 'µs', title: 'Xung phát và xung phản xạ (tiếng vọng)', rows: [
    { name: 'phát', unit: '', yMin: 0, yMax: 1, color: SD.E },
    { name: 'thu', unit: '', yMin: 0, yMax: 1, color: 0xd9a441 },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let dKm = 30, busy = false, sweep = 0, blip = null, lastT = null;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function aim() {
    const tgt = Vc(xOf(dKm), PY, PZ);
    const dir = tgt.clone().sub(Vc(RX, FY, RZ));
    rad.tilt.rotation.x = -Math.atan2(dir.y, Math.hypot(dir.x, dir.z)) * 0.9;
  }
  function placePlane() { planeG.position.x = xOf(dKm); rD.set(`d = ${fix(dKm, 0)} km`); aim(); }
  function paintPPI() {
    ppiScr.paint((g, W) => {
      g.fillStyle = '#0f2418'; g.fillRect(0, 0, W, W);
      g.strokeStyle = 'rgba(120,230,150,0.35)'; g.lineWidth = 2;
      for (let r = 1; r <= 4; r++) { g.beginPath(); g.arc(W / 2, W / 2, (r * W) / 9, 0, 7); g.stroke(); }
      g.beginPath(); g.moveTo(W / 2, 10); g.lineTo(W / 2, W - 10); g.moveTo(10, W / 2); g.lineTo(W - 10, W / 2); g.stroke();
      const grd = g.createConicGradient ? g.createConicGradient(sweep - 0.6, W / 2, W / 2) : null;
      if (grd) { grd.addColorStop(0, 'rgba(120,255,160,0)'); grd.addColorStop(0.09, 'rgba(120,255,160,0.45)'); grd.addColorStop(0.1, 'rgba(120,255,160,0)'); g.fillStyle = grd; g.beginPath(); g.arc(W / 2, W / 2, (4 * W) / 9, 0, 7); g.fill(); }
      g.strokeStyle = '#9dffb8'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, W / 2); g.lineTo(W / 2 + Math.cos(sweep) * (4 * W) / 9, W / 2 + Math.sin(sweep) * (4 * W) / 9); g.stroke();
      if (blip) { const r = (blip / 60) * (4 * W) / 9; g.fillStyle = '#ffe07a'; g.shadowColor = '#ffe07a'; g.shadowBlur = 14; g.beginPath(); g.arc(W / 2 + r, W / 2, 9, 0, 7); g.fill(); g.shadowBlur = 0; }
      g.fillStyle = 'rgba(160,240,180,0.8)'; g.font = '600 22px "JetBrains Mono"'; g.fillText('60 km', W / 2 + (4 * W) / 9 - 70, W / 2 - 8);
    }, `${Math.round(sweep * 20)}|${blip}`);
  }
  ctx.onFrame((dt) => { dt = Math.min(dt, 0.05); sweep += dt * 1.6; paintPPI(); chart.flush(); });
  async function fire(slowK = 1) {
    if (busy) return; busy = true;
    try {
      const dt = radarTime(dKm * 1000);
      chart.reset(); chart.setTMax(Math.max(400, Math.ceil((dt * 1e6 * 1.25) / 100) * 100)); blip = null; lastT = dt;
      lT.show('Δt = …'); lD.show('d = …');
      const from = Vc(RX + 0.3, FY + 0.05, RZ), to = Vc(xOf(dKm) - 0.38, PY, PZ);
      const dirv = to.clone().sub(from).normalize();
      pk.quaternion.setFromUnitVectors(Vc(1, 0, 0), dirv); pk.visible = true; pkMesh.material = pkMatO; pkGlow.material.color?.set?.('#ff8a6a');
      chart.push(0, [0, 0]); chart.push(2, [1, 0]); chart.push(6, [0, 0]); chart.flush(true);
      sfx.ping();
      const tv = Math.max(0.8, dt * SLOW) * slowK;
      shot(ctx, from.clone().lerp(to, 0.5).add(Vc(0, 0.1, 0)), { zoom: 0.5, hold: tv * 2000 + 2500 });
      status('Xung vi sóng đi tới máy bay…', `Sóng đi với tốc độ c = 3·10⁸ m/s (mô hình đã làm chậm).`);
      await ctx.tween(tv * 1000, (k) => { pk.position.copy(from).lerp(to, k); chart.cursor(k * dt * 1e6 / 2); chart.flush(); }, (k) => k);
      if (!ctx.alive) return;
      fx.tick({ vol: 0.4 });
      echoGlow.set(1); setTimeout(() => echoGlow.set(0), 400);
      pk.quaternion.setFromUnitVectors(Vc(1, 0, 0), dirv.clone().negate()); pkMesh.material = pkMatR;
      status('…phản xạ trên thân máy bay và quay về radar', 'Xung đi thêm đúng quãng đường d nữa.');
      await ctx.tween(tv * 1000, (k) => { pk.position.copy(to).lerp(from, k); chart.cursor(dt * 1e6 * (0.5 + k / 2)); chart.flush(); }, (k) => k);
      if (!ctx.alive) return;
      pk.visible = false;
      const us = dt * 1e6;
      chart.push(us - 2, [0, 0]); chart.push(us, [0, 0.75]); chart.push(us + 4, [0, 0]); chart.mark(1, us, 0.75, `${fix(us, 0)} µs`); chart.flush(true);
      blip = dKm; sfx.echo();
      lT.show(`Δt=${sciTxt(dt, 2)} s`); lD.show(`d=${fix(radarDist(dt) / 1000, 1)} km`);
      status(`Δt = ${sciTxt(dt, 2)} s → d = c·Δt/2 = ${fix(radarDist(dt) / 1000, 1)} km`, `Quãng đường sóng đi: c·Δt = ${fix((3e8 * dt) / 1000, 1)} km (đi và về) → chia 2 được khoảng cách.`);
    } finally { busy = false; }
  }
  const sD = rangeCtl({ label: 'd', min: 5, max: 60, step: 1, value: dKm, unit: 'km', onInput: (v) => { if (busy) { sD.set(dKm); return; } dKm = v; blip = null; placePlane(); status(`Máy bay cách radar ${v} km`, `Dự đoán thời gian trễ: Δt = 2d/c = ${sciTxt(radarTime(v * 1000), 2)} s. Bấm "Phát xung" để kiểm tra.`); } });
  ctx.controls([
    { label: ic('target', 'Như đề: trễ 2·10⁻⁴ s'), primary: true, onClick: async () => {
      if (busy) return; dKm = radarDist(DE.t) / 1000; sD.set(dKm); placePlane(); await fire();
      if (ctx.alive) ctx.info('Như đề (Dạng 3)', 'Δt = 2·10⁻⁴ s: sóng đi và về được c·Δt = 3·10⁸·2·10⁻⁴ = 6·10⁴ m = 60 km → máy bay cách radar <b>d = 60/2 = 30 km</b>.');
    } },
    { label: ic('play', 'Phát xung'), onClick: () => fire() },
    sD,
  ]);
  ctx.runs.radar60 = async () => {
    dKm = 60; sD.set(60); placePlane(); await fire();
    if (ctx.alive) ctx.info('Kiểm tra', 'Màn hình đo Δt = 4·10⁻⁴ s, máy bay ở vạch <b>60 km</b>: d = 3·10⁸·4·10⁻⁴/2 = 6·10⁴ m.');
  };
  wireShort(ctx.page);
  placePlane(); lT.show('Δt = …'); lD.show('d = …');
  status('Trạm radar và máy bay cách 30 km', 'Bấm "Phát xung": xung vi sóng (đỏ) đi tới máy bay, phản xạ (vàng) quay về; bàn điều khiển đo Δt và tính d. Kéo d để đổi khoảng cách.');
}

export const page67 = {
  title: 'Radar và thời gian truyền',
  caption: ['Hình 6.7. Trạm radar, bàn điều khiển và máy bay', 'Phát xung; Như đề Δt = 2·10⁻⁴ s; kéo d'],
  html,
  scene,
};
