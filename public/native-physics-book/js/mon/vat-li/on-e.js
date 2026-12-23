// Chương 8 — Ôn tập lớp 10–11 · trang 8.5: hiệu suất, nhà máy thuỷ điện (Dạng 4).
// Sa bàn trên nền cỏ (terrain): đồi đá có hồ chứa + đập bê tông (đồi cao lên/thấp xuống theo h — vẽ thu nhỏ: 100 m ↔ 0,6 đơn vị),
// ống áp lực TRONG SUỐT có nước chảy (flowWater) từ chân đập xuống nhà máy; nhà máy mặt kính thấy buồng xoắn + bánh xe tua-bin quay
// + máy phát phía trên; kênh xả có nước; trạm tăng áp, cột điện, khu nhà sáng đèn theo công suất điện.
// Dải năng lượng (thế năng nước → điện năng + hao phí) in trên giấy trước bàn. g = 10 m/s².
// Như đề: mỗi giây 1000 kg nước, h = 100 m, H = 80 % → 𝒫cơ = 10⁶ W, 𝒫điện = 0,8 MW, hao phí 0,2 MW.
import * as THREE from 'three';
import { sfx, loop } from '../../engine/sfx.js';
import { fix, hydroPower } from './on-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { P, bench, readout, shot, rbox, disc, solid, decal, glow, lcdPlate } from './mem-kit.js';
import { terrain, pylon, house, flowWater, waterSheet, signBoard, toParent } from './xc-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { V, ON, oic, so, cbox } from './on-kit.js';
import { T85 } from './on-text.js';

const B0 = 0.07, KH = 0.006;                // đơn vị cảnh trên 1 m độ cao
const HX = -1.5, HZ = -0.35, HW = 1.7, HD = 1.15;   // đồi: tâm x, z, rộng, sâu
const PX = 0.25, PZ = 0.55;                  // nhà máy
const DE = { q: 1000, h: 100, H: 0.8 };
const fmtW = (w) => (w >= 1e6 ? `${fix(w / 1e6, 2)} MW` : `${fix(w / 1e3, 0)} kW`);

/** Nhà máy: tường sau + hai bên + mái, mặt trước bằng kính; buồng xoắn, bánh xe tua-bin (quay quanh trục đứng), trục, máy phát. */
function powerHouse() {
  const obj = new THREE.Group();
  const W = 0.95, D = 0.62, H = 0.62;
  const floor = rbox(W, 0.04, D, 0.015, 0xb8b2a6, { crease: 0 }); obj.add(floor);
  const back = rbox(W, H, 0.05, 0.015, 0xe4d6b8); back.position.set(0, 0.04, -D / 2 + 0.025); obj.add(back);
  [-1, 1].forEach((s) => { const w = rbox(0.05, H, D, 0.015, 0xe4d6b8); w.position.set(s * (W / 2 - 0.025), 0.04, 0); obj.add(w); });
  const roof = rbox(W + 0.08, 0.06, D + 0.08, 0.02, 0x9a4a36); roof.position.y = H + 0.04; obj.add(roof);
  const glass = rbox(W - 0.1, H - 0.02, 0.012, 0.01, 0xcfe3ec, { opacity: 0.18, shadow: false }); glass.material.depthWrite = false; glass.position.set(0, 0.05, D / 2 - 0.01); obj.add(glass);
  [-0.2, 0.2].forEach((x) => { const m = rbox(0.025, H - 0.02, 0.025, 0.006, 0x8d949b, { crease: 0 }); m.position.set(x, 0.05, D / 2 - 0.01); obj.add(m); });
  // buồng xoắn (vành xuyến) + bánh xe
  const casing = solid(new THREE.TorusGeometry(0.2, 0.06, 12, 32), 0x5d7c99, { crease: 0 }); casing.rotation.x = Math.PI / 2; casing.position.set(0, 0.16, 0); obj.add(casing);
  const runner = new THREE.Group(); runner.position.set(0, 0.16, 0); obj.add(runner);
  const hub = disc(0.07, 0.1, 0x8d949b, { seg: 20, y0: -0.05 }); runner.add(hub);
  for (let i = 0; i < 10; i++) {
    const bl = cbox(0.12, 0.08, 0.02, 0.006, 0xd9a441, { crease: 0 }); const piv = new THREE.Group(); piv.rotation.y = (i / 10) * Math.PI * 2; bl.position.x = 0.1; bl.rotation.x = 0.5; piv.add(bl); runner.add(piv);
  }
  const shaft = disc(0.025, 0.24, 0xc8cdd2, { seg: 14 }); shaft.position.y = 0.21; obj.add(shaft);
  const gen = disc(0.17, 0.2, 0x2f5a9a, { seg: 28 }); gen.position.y = 0.36; obj.add(gen);
  const genTop = new THREE.Group(); genTop.position.y = 0.56; obj.add(genTop);
  const gt = disc(0.12, 0.02, 0x8d949b, { seg: 24 }); genTop.add(gt);
  const stripe = cbox(0.22, 0.012, 0.03, 0.004, 0xc8553d, { crease: 0, edge: false }); stripe.position.y = 0.022; genTop.add(stripe);
  const scr = lcdPlate(0.5, 0.13); scr.position.set(0, H - 0.08, D / 2 + 0.012); obj.add(scr);
  return { obj, runner, genTop, screen: scr, inlet: V(-W / 2 + 0.02, 0.16, -0.05), outlet: V(W / 2, 0.12, 0.08), top: H + 0.1 };
}

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const tr = terrain(5.0, 2.75); tr.position.set(0, B0, 0.35); ctx.add(tr);
  const G = B0 + tr.userData.top;           // mặt cỏ

  // ---- đồi + hồ + đập (dựng lại khi đổi h) ----
  const hillG = new THREE.Group(); ctx.add(hillG, { pop: false });
  let pen = null, penWater = null, dam = null, lake = null, hillMesh = null, dimG = null;
  const turbineY = G + 0.16;
  const lakeY = (h) => turbineY + h * KH;   // mặt hồ cao hơn tua-bin đúng h
  function buildHill(h) {
    while (hillG.children.length) hillG.remove(hillG.children[0]);
    const top = lakeY(h) - 0.08 - G;         // đỉnh đồi (cục bộ trên mặt cỏ)
    const sh = new THREE.Shape(); sh.moveTo(-HD / 2, 0); sh.lineTo(HD / 2, 0); sh.lineTo(HD / 2 - 0.25, top); sh.lineTo(-HD / 2 + 0.1, top); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: HW, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 });
    g.translate(0, 0, -HW / 2); g.rotateY(-Math.PI / 2);
    hillMesh = solid(g, 0x8f8068, { crease: 30 }); hillMesh.position.set(HX, G, HZ); hillG.add(hillMesh);
    const grass = rbox(HW - 0.05, 0.02, HD - 0.38, 0.015, 0x6f9a4e, { crease: 0 }); grass.position.set(HX, G + top, HZ - 0.08); hillG.add(grass);
    // hồ: lòng hồ (khối nước) + mặt nước có vân
    const pit = rbox(HW - 0.25, 0.08, HD - 0.5, 0.03, 0x3f6f9a, { crease: 0 }); pit.position.set(HX, G + top - 0.02, HZ - 0.12); hillG.add(pit);
    lake = waterSheet(HW - 0.3, HD - 0.55, { dir: [0, 1], rep: 2.2 }); lake.obj.position.set(HX, G + top + 0.065, HZ - 0.12); hillG.add(lake.obj);
    // đập bê tông ở mép trước hồ (có gờ, cửa nhận nước)
    dam = rbox(HW - 0.15, 0.16, 0.12, 0.02, 0xb8b2a6); dam.position.set(HX, G + top - 0.02, HZ + HD / 2 - 0.3); hillG.add(dam);
    for (let i = 0; i < 6; i++) { const p = rbox(0.05, 0.05, 0.14, 0.01, 0x9a948a, { crease: 0 }); p.position.set(HX - HW / 2 + 0.25 + i * 0.25, G + top + 0.14, HZ + HD / 2 - 0.3); hillG.add(p); }
    const gate = rbox(0.18, 0.2, 0.08, 0.015, 0x5a6068); gate.position.set(HX + 0.55, G + top - 0.1, HZ + HD / 2 - 0.22); hillG.add(gate);
    // ống áp lực: từ cửa nhận nước xuống nhà máy
    const a = V(HX + 0.55, G + top - 0.03, HZ + HD / 2 - 0.18);
    const inl = V(PX, G, PZ).add(ph.inlet);
    const pts = [a, V(a.x + 0.05, a.y - 0.08, a.z + 0.12), V((a.x + inl.x) / 2 + 0.05, (a.y + inl.y) / 2 - 0.05, (a.z + inl.z) / 2 + 0.25), V(inl.x - 0.2, inl.y + 0.02, inl.z), inl];
    const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.3);
    pen = solid(new THREE.TubeGeometry(curve, 80, 0.085, 16), P.acrylic, { opacity: 0.25, crease: 0, shadow: false }); pen.material.depthWrite = false; hillG.add(pen);
    [0.25, 0.5, 0.75].forEach((u) => { const p = curve.getPointAt(u); const ring = solid(new THREE.TorusGeometry(0.09, 0.012, 8, 20), 0x6c737b, { crease: 0 }); ring.position.copy(p); ring.quaternion.setFromUnitVectors(V(0, 0, 1), curve.getTangentAt(u)); hillG.add(ring); const sup = rbox(0.06, Math.max(0.02, p.y - G - 0.08), 0.06, 0.01, 0x9a948a); sup.position.set(p.x, G, p.z); hillG.add(sup); });
    penWater = flowWater(curve, 0.065, { rep: 5, opacity: 0.85 }); hillG.add(penWater.obj);
    // kích thước h: mũi tên hai đầu bên trái đồi
    const xD = HX - HW / 2 - 0.12, zD = HZ + HD / 2 - 0.3;
    dimG = new THREE.Group(); hillG.add(dimG);
    const bar = rbox(0.012, lakeY(h) - turbineY, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false }); bar.position.set(xD, turbineY, zD); dimG.add(bar);
    [turbineY, lakeY(h)].forEach((y) => { const tk = rbox(0.12, 0.01, 0.012, 0.004, 0x2a2d33, { crease: 0, edge: false }); tk.position.set(xD + 0.03, y, zD); dimG.add(tk); });
    const lvl = rbox(0.004, 0.004, 0.004, 0.002, 0x2a2d33); dimG.add(lvl);
    rH.at(V(HX - 0.35, (turbineY + lakeY(h)) / 2, zD + 0.45)); rH.move(V(xD, (turbineY + lakeY(h)) / 2, zD)); rH.set(`h = ${h} m`);
  }

  // ---- nhà máy, kênh xả, trạm, cột, nhà ----
  const ph = powerHouse(); ph.obj.position.set(PX, G, PZ); ctx.add(ph.obj);
  const chan = rbox(1.5, 0.03, 0.42, 0.02, 0x9a948a, { crease: 0 }); chan.position.set(PX + 1.15, G - 0.005, PZ + 0.35); ctx.add(chan);
  const tail = waterSheet(1.45, 0.34, { dir: [1, 0], rep: 2.5 }); tail.obj.position.set(PX + 1.15, G + 0.03, PZ + 0.35); ctx.add(tail.obj, { pop: false });
  [-1, 1].forEach((s) => { const w = rbox(1.5, 0.07, 0.04, 0.01, 0xb8b2a6, { crease: 0 }); w.position.set(PX + 1.15, G - 0.005, PZ + 0.35 + s * 0.2); ctx.add(w); });
  const xf = new THREE.Group(); xf.position.set(PX + 0.95, G, PZ - 0.35); ctx.add(xf);
  const xb = rbox(0.34, 0.3, 0.26, 0.02, 0x8d949b); xf.add(xb);
  for (let i = 0; i < 5; i++) { const fin = rbox(0.012, 0.24, 0.3, 0.004, 0x6c737b, { crease: 0 }); fin.position.set(-0.14 + i * 0.07, 0.03, 0); xf.add(fin); }
  [-0.08, 0.08].forEach((x) => { const b = disc(0.02, 0.14, 0xb9c6c9, { seg: 12 }); b.position.set(x, 0.3, 0); xf.add(b); });
  const py = pylon({ h: 1.35 }); py.obj.position.set(1.65, G, -0.7); ctx.add(py.obj);
  const homes = [];
  [[2.25, -0.75], [2.25, -0.32], [2.25, 0.11]].forEach(([x, z], i) => { const hs = house({}); hs.obj.position.set(x, G, z); hs.obj.scale.setScalar(0.8); ctx.add(hs.obj); homes.push(hs); });
  // dây điện: nhà máy → trạm → cột → nhà (võng nhẹ)
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x2a2d33 });
  const sag = (a, b, k = 0.08) => { const c = new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(V(0, -k, 0)), b); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 24, 0.006, 5), lineMat); m.raycast = () => {}; ctx.add(m, { pop: false }); };
  const hk = py.hooks.map((p) => p.clone().add(py.obj.position));
  sag(V(PX + 0.3, G + 0.72, PZ - 0.2), V(PX + 0.95 - 0.08, G + 0.44, PZ - 0.35), 0.04);
  sag(V(PX + 0.95 + 0.08, G + 0.44, PZ - 0.35), hk[0], 0.06);
  homes.forEach((hs) => sag(hk[1], V(hs.obj.position.x, G + 0.34, hs.obj.position.z), 0.06));
  const sig = signBoard('THỦY ĐIỆN', { w: 0.62, bh: 0.16, h: 0.12, color: 0x2f7fc1 }); sig.position.set(PX, G + 0.72, PZ); ctx.add(sig);

  // ---- nhãn ----
  const rH = readout('h = 100 m', V(0, 0, 0), V(0, 0, 0), { color: '#2a2d33', minChars: 9, h: 0.12 }); ctx.add(rH.obj, { pop: false });
  const rQ = readout('1000 kg/s', V(-0.35, 1.25, 0.75), V(-0.55, 0.7, 0.5), { color: '#2f7fc1', minChars: 9, h: 0.12 }); ctx.add(rQ.obj, { pop: false });

  // ---- dải năng lượng in trên giấy ----
  let figE = null;
  const card = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Dòng năng lượng mỗi giây (công suất)', paint: (b) => {
    if (!figE) return;
    const { q, h, H, r } = figE;
    b.innerHTML = barsHTML([
      { label: 'Thế năng nước', sub: `𝒫cơ = q·g·h = ${q}·10·${h}`, value: 1, color: '#2f7fc1', text: fmtW(r.Pco) },
      { label: 'Điện năng', sub: `= H·𝒫cơ (H = ${Math.round(H * 100)} %)`, value: H, color: '#e0a92a', text: fmtW(r.Pdien) },
      { label: 'Hao phí', sub: 'ma sát, nhiệt, xoáy nước', value: 1 - H, color: '#b5b0a5', text: fmtW(r.Phao) },
    ], { max: 1 });
  } } });
  card.obj.position.set(0.25, 0.003, 2.42); ctx.add(card.obj);
  function sankey({ q, h, H }) {
    const r = hydroPower(q, h, H);
    figE = { q, h, H, r };
    card.draw((g, w, hh) => {
      g.fillStyle = '#2a2d33'; g.font = '800 36px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Dòng năng lượng mỗi giây (công suất)', 30, 36);
      const x0 = 40, x1 = 520, x2 = 1230, yTop = 76, full = 230, hP = full, hE = full * H, hL = full * (1 - H);
      g.fillStyle = '#2f7fc1'; g.fillRect(x0, yTop, x1 - x0, hP);
      g.fillStyle = '#fff'; g.font = '800 34px "Be Vietnam Pro"'; g.fillText('Thế năng nước', x0 + 20, yTop + 44);
      g.font = '700 30px "JetBrains Mono"'; g.fillText(`𝒫cơ = q·g·h = ${fmtW(r.Pco)}`, x0 + 20, yTop + 92);
      g.font = '600 24px "JetBrains Mono"'; g.fillText(`${q}·10·${h}`, x0 + 20, yTop + 132);
      // nhánh điện năng
      g.fillStyle = '#e0a92a'; g.beginPath(); g.moveTo(x1, yTop); g.bezierCurveTo(x1 + 180, yTop, x1 + 180, yTop, x2, yTop); g.lineTo(x2, yTop + hE); g.bezierCurveTo(x1 + 180, yTop + hE, x1 + 180, yTop + hE, x1, yTop + hE); g.fill();
      g.fillStyle = '#2a2d33'; g.font = '800 34px "Be Vietnam Pro"'; g.fillText(`Điện năng: ${fmtW(r.Pdien)}`, x1 + 230, yTop + Math.min(hE, 120) / 2 + 4);
      g.font = '600 26px "JetBrains Mono"'; if (hE > 110) g.fillText(`= H·𝒫cơ  (H = ${Math.round(H * 100)} %)`, x1 + 230, yTop + 90);
      // nhánh hao phí
      g.fillStyle = '#b5b0a5'; g.beginPath(); g.moveTo(x1, yTop + hE); g.bezierCurveTo(x1 + 200, yTop + hE, x1 + 160, yTop + full + 45, x1 + 360, yTop + full + 45); g.lineTo(x1 + 360, yTop + full + 45 + hL); g.bezierCurveTo(x1 + 120, yTop + full + 45 + hL, x1 + 160, yTop + full, x1, yTop + full); g.fill();
      g.fillStyle = '#4a4f57'; g.font = '700 30px "Be Vietnam Pro"'; g.fillText(`Hao phí: ${fmtW(r.Phao)} (ma sát, nhiệt, xoáy nước)`, x1 + 380, yTop + full + 45 + Math.max(hL, 30) / 2);
    }, `${q}|${h}|${H}`);
  }

  /* ---------- trạng thái ---------- */
  let q = 1000, h = 100, H = 0.8, open = false, flowK = 0, busy = false, hum = null;
  const status = (a, b) => ctx.status(`<div class="st-op">${a}</div>${b}`);
  function show() {
    const r = hydroPower(q, h, H);
    
    rQ.set(`${q} kg/s`);
    sankey({ q, h, H });
  }
  function hint() {
    const r = hydroPower(q, h, H);
    status(`${q} kg/s · h = ${h} m · H = ${Math.round(H * 100)} % → 𝒫điện = ${fmtW(r.Pdien)}`, `𝒫cơ = q·g·h = ${q} · 10 · ${h} = ${fmtW(r.Pco)}; 𝒫điện = H·𝒫cơ. Bấm "Mở cửa van" để nước chảy.`);
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    const target = open ? 1 : 0; flowK += (target - flowK) * Math.min(1, dt * 1.5);
    const sp = flowK * (0.4 + q / 2500) * (0.6 + h / 250);
    penWater?.update(dt, sp * 1.6); lake?.update(dt, 0.05 * flowK); tail.update(dt, sp * 0.8);
    ph.runner.rotation.y += dt * 8 * sp; ph.genTop.rotation.y += dt * 8 * sp;
    const P = hydroPower(q, h, H).Pdien * flowK;
    homes.forEach((hs) => hs.set?.(Math.min(1, P / 6e5)));
    if (hum) { hum.set(flowK); hum.rate(q / 2000 * flowK); }
    ph.screen.show(P > 1 ? fmtW(P) : '0 kW');
  });
  async function go(fn) { if (busy) return; busy = true; [sH, sQ, sE].forEach((s) => s.disable(true)); try { await fn(); } finally { busy = false; [sH, sQ, sE].forEach((s) => s.disable(false)); } }
  const sH = rangeCtl({ label: 'h', min: 50, max: 200, step: 10, value: h, unit: 'm', onInput: (v) => { if (busy) return; h = v; buildHill(h); show(); hint(); } });
  const sQ = rangeCtl({ label: 'Lưu lượng', min: 200, max: 2000, step: 100, value: q, unit: 'kg/s', onInput: (v) => { if (busy) return; q = v; show(); hint(); } });
  const sE = rangeCtl({ label: 'H', min: 50, max: 95, step: 5, value: H * 100, unit: '%', onInput: (v) => { if (busy) return; H = v / 100; show(); hint(); } });
  async function openGate() {
    if (open) return;
    open = true; sfx.toggle(true); if (gateBtn) gateBtn.innerHTML = oic('dam', 'Đóng cửa van');
    hum = loop(ctx, 'water', { rate: 0, level: 0, vol: 0.4 });
    shot(ctx, V(-0.4, 0.6, 0.45), { zoom: 0.62, hold: 4200 });
    await ctx.sleep(2600);
    shot(ctx, V(PX + 0.1, 0.45, PZ + 0.1), { zoom: 0.45, hold: 3500 });
    await ctx.sleep(1500);
  }

  let gateBtn;
  const cbtns = ctx.controls([
    { label: oic('dam', 'Mở cửa van'), primary: true, onClick: () => go(async () => {
      if (open) { open = false; gateBtn.innerHTML = oic('dam', 'Mở cửa van'); sfx.toggle(false); hum?.stop(); hum = null; status('Đóng cửa van: nước ngừng chảy, tua-bin dừng', 'Không có dòng nước thì không có thế năng chuyển hoá.'); return; }
      await openGate(); gateBtn.innerHTML = oic('dam', 'Đóng cửa van');
      const r = hydroPower(q, h, H);
      status(`Nước chảy: tua-bin quay, máy phát đưa ${fmtW(r.Pdien)} lên lưới`, `Hao phí ${fmtW(r.Phao)} = ${Math.round((1 - H) * 100)} % của ${fmtW(r.Pco)}: ma sát, nhiệt, xoáy nước.`);
    }) },
    { label: oic('target', 'Như đề: 1000 kg/s, 100 m, 80 %'), onClick: () => go(async () => {
      q = 1000; h = 100; H = 0.8; sQ.set(1000); sH.set(100); sE.set(80); buildHill(h); show();
      await openGate();
      ctx.info('Như đề (Dạng 4)', '𝒫cơ = q·g·h = 1000 · 10 · 100 = <b>10⁶ W</b><br>𝒫điện = H·𝒫cơ = 0,8 · 10⁶ = <b>0,8 MW</b> (hao phí 0,2 MW)');
      so.done();
    }) },
    sH, sQ, sE,
  ]);
  gateBtn = cbtns[0];
  ctx.runs.gapdoih = () => go(async () => {
    q = 1000; H = 0.8; sQ.set(1000); sE.set(80);
    h = 100; sH.set(100); buildHill(h); show();
    await openGate();
    status('h = 100 m → 𝒫điện = 0,8 MW', 'Giờ nâng hồ lên gấp đôi.');
    await ctx.sleep(1800);
    shot(ctx, V(HX, 0.9, HZ), { zoom: 0.6, hold: 3000 });
    for (let v = 110; v <= 200 && ctx.alive; v += 10) { h = v; sH.set(v); buildHill(h); show(); sfx.pitchOf((h - 50) / 150, { vol: 0.5 }); await ctx.sleep(120); }
    ctx.info('Kiểm tra', '𝒫 ∝ h: h = 200 m → 𝒫cơ = 1000 · 10 · 200 = 2·10⁶ W → 𝒫điện = 0,8 · 2·10⁶ = <b>1,6 MW</b> (gấp đôi).');
  });

  buildHill(h); show(); wireShort(ctx.page); hint();
}

export const page85 = {
  title: 'Hiệu suất · nhà máy thuỷ điện',
  caption: ['Hình 8.5. Sa bàn nhà máy thuỷ điện và dải năng lượng', 'Chỉnh h, lưu lượng, H rồi Mở cửa van; Như đề: 0,8 MW'],
  html: T85,
  scene,
};
