// Chương 7 · trang 7.6: phân hạch, phản ứng dây chuyền, hệ số nhân neutron k, khối lượng tới hạn (Dạng 7).
// Mô hình: bể nhiên liệu (khung thép, nước làm chậm trong suốt) chứa lưới hạt nhân U-235 (cụm bi nhỏ, minh hoạ); giàn trên đỉnh treo các thanh
// điều khiển (chứa bo/cadimi) kéo lên – hạ xuống giữa các hàng; nguồn neutron ở thành trái phát neutron đầu tiên.
// Mỗi neutron sinh ra: bay NHANH (vệt sáng nhỏ) rồi được nước làm CHẬM; số phận: thoát ra ngoài bể (xác suất rò theo cỡ khối) / bị thanh điều
// khiển hấp thụ (theo độ cắm sâu) / gặp một hạt nhân U-235 → hạt nhân rung, vỡ đôi, loé sáng, sinh 2 hoặc 3 neutron mới.
// k = ν·(1 − rò)·(1 − hấp thụ), ν = 2,5 (vl-core kFactor). Biểu đồ cột in giấy: số phân hạch theo thế hệ. Không vẽ bom (người dùng duyệt).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, kFactor } from './vl-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { HN, nucleus, ballSet, displayBox, hnSfx, flash, nucH, trefoilDecal } from './hn-kit.js';

const B0 = 0.07;
const NU = 2.5;
const SIZES = [{ c: 4, r: 3, leak: 0.55, name: 'nhỏ' }, { c: 6, r: 4, leak: 0.35, name: 'vừa' }, { c: 8, r: 5, leak: 0.2, name: 'lớn' }];
const SP = 0.34, TC = new THREE.Vector3(-0.45, B0, -0.05), WY = 0.36;   // tâm bể, độ cao lớp hạt nhân

const html = `
<p class="lead">Một neutron chậm chui vào hạt nhân urani, hạt nhân vỡ đôi và bắn ra thêm 2 – 3 neutron. Những neutron này lại có thể làm vỡ các hạt nhân khác…</p>

<h3>1. Phân hạch</h3>
<p>Một hạt nhân <b>nặng</b> (như ${nucH(235, 92, 'U')}, ${nucH(239, 94, 'Pu')}) hấp thụ một <b>neutron chậm</b> rồi vỡ thành <b>hai hạt nhân trung bình</b>, kèm <b>2 – 3 neutron</b> và toả năng lượng khoảng <b>200 MeV</b> mỗi phân hạch.</p>
<div class="fx"><b>${nucH(1, 0, 'n')} + ${nucH(235, 92, 'U')} → X + Y + (2 hoặc 3)${nucH(1, 0, 'n')} + ≈ 200 MeV</b></div>

<h3>2. Phản ứng dây chuyền</h3>
${keybox('Hệ số nhân neutron k', `
<p>k = số neutron trung bình <b>còn lại gây phân hạch tiếp</b> sau mỗi phân hạch.</p>
<ul>
  <li><b>k &lt; 1</b>: phản ứng <b>tắt dần</b>;</li>
  <li><b>k = 1</b>: phản ứng <b>tự duy trì</b>, năng lượng toả ra ổn định (<b>lò phản ứng</b>);</li>
  <li><b>k &gt; 1</b>: phản ứng <b>tăng vọt</b>, không kiểm soát (bom nguyên tử).</li>
</ul>
<p>Điều kiện có phản ứng dây chuyền: khối lượng nhiên liệu đạt <b>khối lượng tới hạn</b>.</p>`)}
<p>Không phải neutron nào cũng gây được phân hạch mới: có neutron <b>thoát ra ngoài</b> khối nhiên liệu, có neutron bị <b>hấp thụ</b> mà không gây phân hạch. Khối nhiên liệu càng nhỏ thì tỉ lệ neutron thoát ra càng lớn, vì vậy dưới khối lượng tới hạn phản ứng tắt dần.</p>
<p>Trong lò phản ứng, <b>chất làm chậm</b> (nước, than chì) làm chậm neutron để dễ gây phân hạch; <b>thanh điều khiển</b> chứa bo hoặc cadimi <b>hấp thụ neutron</b> để giữ k = 1.</p>

<p><b>Bẫy hay gặp:</b> "thanh điều khiển làm chậm neutron" — <b>sai</b>, thanh điều khiển <b>hấp thụ</b> neutron; làm chậm là việc của chất làm chậm.</p>

${predict({
  q: 'Muốn phản ứng dây chuyền trong lò tự duy trì ổn định, người ta điều chỉnh để hệ số nhân neutron',
  options: ['k < 1', 'k = 1', 'k > 1', 'k = 0'],
  answer: 'b', run: 'k1',
  explain: 'k = 1: mỗi thế hệ có số phân hạch như nhau → công suất ổn định. Thanh điều khiển được kéo/hạ để giữ k = 1.',
})}

${tf({
  stem: 'Về phản ứng phân hạch và phản ứng dây chuyền:',
  items: [
    { s: 'Hạt nhân U-235 phân hạch khi hấp thụ một neutron chậm.', a: true, why: 'Neutron chậm dễ bị U-235 hấp thụ để gây phân hạch.' },
    { s: 'Thanh điều khiển trong lò phản ứng có tác dụng làm chậm neutron.', a: false, why: 'Thanh điều khiển hấp thụ neutron để giữ k = 1; làm chậm neutron là việc của chất làm chậm (nước, than chì).' },
    { s: 'Nếu k > 1 thì số phân hạch tăng lên rất nhanh theo từng thế hệ.', a: true, why: 'Mỗi thế hệ nhân lên k lần → tăng vọt.' },
    { s: 'Khối nhiên liệu càng nhỏ thì phản ứng dây chuyền càng dễ xảy ra.', a: false, why: 'Khối nhỏ → nhiều neutron thoát ra ngoài → k giảm; cần đạt khối lượng tới hạn.' },
  ],
})}

${teacher(`<p>Mô hình dùng ν = 2,5 neutron mỗi phân hạch; tỉ lệ rò ra ngoài theo cỡ khối (nhỏ 55 %, vừa 35 %, lớn 20 %), tỉ lệ bị hấp thụ theo độ cắm sâu thanh điều khiển (tối đa 60 %).
k = ν(1 − rò)(1 − hấp thụ). Số neutron và hạt nhân trên mô hình rất ít so với thật nên số phân hạch mỗi thế hệ dao động ngẫu nhiên quanh giá trị kì vọng.
Mỗi hạt nhân U-235 vẽ thành một cụm bi nhỏ tượng trưng.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const tankG = new THREE.Group(); tankG.position.copy(TC); ctx.add(tankG);
  const st = { size: 2, rod: 0.4, running: false, busy: false };
  let W = 0, D = 0, cells = [], rods = [], tankParts = [];

  /* ---------- bể nhiên liệu (dựng lại khi đổi cỡ) ---------- */
  const waterMat = new THREE.MeshBasicMaterial({ color: HN.water, transparent: true, opacity: 0.18, depthWrite: false });
  function buildTank() {
    tankParts.forEach((o) => tankG.remove(o)); tankParts = []; cells.forEach((c) => tankG.remove(c.nu.obj)); cells = []; rods.forEach((r) => tankG.remove(r.g)); rods = [];
    const S = SIZES[st.size]; W = S.c * SP + 0.2; D = S.r * SP + 0.2;
    const add = (o) => { tankG.add(o); tankParts.push(o); return o; };
    add(rbox(W + 0.12, 0.06, D + 0.12, 0.03, 0x5e6268));
    const water = new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, D).translate(0, 0.36, 0), waterMat); water.raycast = () => {}; add(water);
    const glassM = solid(new THREE.BoxGeometry(W + 0.02, 0.66, D + 0.02).translate(0, 0.39, 0), P.acrylic, { opacity: 0.12, crease: 20, side: THREE.DoubleSide }); add(glassM);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const p = rbox(0.05, 0.7, 0.05, 0.015, P.steel); p.position.set(sx * (W / 2 + 0.02), 0.06, sz * (D / 2 + 0.02)); add(p); });
    [-1, 1].forEach((sz) => { const b = rbox(W + 0.1, 0.04, 0.05, 0.015, P.steel); b.position.set(0, 0.72, sz * (D / 2 + 0.02)); add(b); });
    // giàn treo thanh điều khiển
    const gy = 1.4;
    [-1, 1].forEach((sx) => { const c = rbox(0.06, gy, 0.06, 0.02, 0x8d949b); c.position.set(sx * (W / 2 + 0.12), 0.0, 0); add(c); });
    const beam = rbox(W + 0.34, 0.08, 0.12, 0.03, 0x8d949b); beam.position.set(0, gy, 0); add(beam);
    const lab = decal(`KHỐI NHIÊN LIỆU · cỡ ${S.name}`, { h: 0.05, color: '#eef1f3' }); lab.position.set(0, 0.03, D / 2 + 0.061); add(lab);
    // lưới hạt nhân
    for (let i = 0; i < S.c; i++) for (let j = 0; j < S.r; j++) {
      const nu = nucleus({ Z: 11, N: 15, r: 0.02, cap: 30 });
      const p = Vc((i - (S.c - 1) / 2) * SP, WY, (j - (S.r - 1) / 2) * SP);
      nu.obj.position.copy(p); tankG.add(nu.obj);
      cells.push({ nu, p, used: false, tgt: false });
    }
    // thanh điều khiển: giữa các cột (cách 2 cột một thanh), xuyên suốt chiều sâu
    for (let i = 1; i < S.c; i += 2) {
      const x = (i - S.c / 2) * SP;
      for (let j = 0; j < S.r; j += 2) {
        const z = (j - (S.r - 1) / 2) * SP + SP / 2 * (S.r > 1 ? 1 : 0);
        const g = new THREE.Group(); g.position.set(x, 0, Math.max(-D / 2 + 0.08, Math.min(D / 2 - 0.08, z))); tankG.add(g);
        const rod = disc(0.035, 0.55, 0x3a3f46, { seg: 16 }); g.add(rod);
        const tip = disc(0.04, 0.05, 0x2a2d33, { seg: 16 }); g.add(tip);
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: 0x5a5f66 })); g.add(cable);
        const gl = glow('#9ad7ff', 0.3); g.add(gl);
        rods.push({ g, rod, tip, cable, gl, x: g.position.x, z: g.position.z, t: 0 });
      }
    }
    placeRods();
  }
  function placeRods() {
    // rod = 0: kéo lên hết (đầu dưới ở y 0,8, trên mặt nước); rod = 1: cắm sâu tới đáy bể (đầu dưới ở y 0,1)
    const yb = 0.8 - 0.7 * st.rod;
    rods.forEach((r) => { r.rod.position.y = yb; r.tip.position.y = yb - 0.02; r.cable.position.y = yb + 0.55; r.cable.scale.y = Math.max(0.01, 1.4 - (yb + 0.55)); r.gl.position.y = Math.min(WY, yb + 0.1); });
  }

  /* ---------- nguồn neutron ---------- */
  const srcG = new THREE.Group(); ctx.add(srcG);
  const srcBody = disc(0.07, 0.26, 0x8d949b, { seg: 18, y0: -0.13 }); srcBody.rotation.z = Math.PI / 2; srcG.add(srcBody);
  const srcCap = disc(0.08, 0.05, 0xd9a441, { seg: 18, y0: -0.025 }); srcCap.rotation.z = Math.PI / 2; srcCap.position.x = 0.15; srcG.add(srcCap);
  const srcLeg = rbox(0.06, WY, 0.06, 0.02, 0x5e6268); srcLeg.position.set(0, -WY + B0 * 0, 0); srcG.add(srcLeg);
  const srcT = trefoilDecal(0.045); srcT.position.set(-0.04, 0, 0.072); srcG.add(srcT);
  const placeSrc = () => { srcG.position.set(TC.x - W / 2 - 0.25, B0 + WY, TC.z); srcLeg.position.y = -WY; };

  /* ---------- màn hình + biểu đồ thế hệ ---------- */
  const box = displayBox({ title: 'BẢNG ĐIỀU KHIỂN', w: 1.2, rows: 3 }); box.obj.position.set(1.85, B0, -0.55); ctx.add(box.obj);
  const [l1, l2, l3] = box.lcds;
  const chart = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Số phân hạch theo thế hệ', paint: (b) => {
    const k = kNow(), c = k > 1.05 ? '#c8553d' : k < 0.95 ? '#4f7cac' : '#2f6a3c';
    b.innerHTML = linesHTML([{ text: `k = ${fix(k, 2)}`, big: true, color: '#c8553d' }])
      + colsSVG(Array.from({ length: 12 }, (_, i) => ({ label: String(i + 1), value: gens[i] ?? 0, text: i < gens.length ? String(gens[i]) : '', color: i < gens.length ? c : '#ddd5c2' })), { max: Math.max(4, ...gens), xName: 'thế hệ' });
  } } });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });
  const gens = [];
  const kNow = () => kFactor(NU, SIZES[st.size].leak, 0.6 * st.rod);
  function paintChart() {
    chart.draw((g, Wc, Hc) => {
      g.fillStyle = '#2a2d33'; g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Số phân hạch theo thế hệ', 40, 32);
      g.fillStyle = '#c8553d'; g.font = '800 34px "JetBrains Mono"'; g.textAlign = 'right'; g.fillText(`k = ${fix(kNow(), 2)}`, Wc - 40, 32);
      const x0 = 110, y0 = Hc - 60, w = Wc - 170, h = Hc - 130, n = 12;
      const mx = Math.max(4, ...gens);
      g.strokeStyle = '#2a2d33'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0, y0 - h); g.lineTo(x0, y0); g.lineTo(x0 + w, y0); g.stroke();
      g.fillStyle = '#4a4f57'; g.font = '600 22px "JetBrains Mono"'; g.textAlign = 'right'; g.fillText(String(mx), x0 - 8, y0 - h); g.fillText('0', x0 - 8, y0);
      for (let i = 0; i < n; i++) {
        const bw = w / n, x = x0 + i * bw + bw * 0.15, v = gens[i] ?? 0, bh = (v / mx) * h;
        g.fillStyle = i < gens.length ? (kNow() > 1.05 ? '#c8553d' : kNow() < 0.95 ? '#4f7cac' : '#2f6a3c') : '#ddd5c2';
        g.fillRect(x, y0 - bh, bw * 0.7, bh);
        g.fillStyle = '#4a4f57'; g.font = '600 20px "JetBrains Mono"'; g.textAlign = 'center'; g.fillText(String(i + 1), x + bw * 0.35, y0 + 20);
        if (i < gens.length) { g.fillStyle = '#2a2d33'; g.font = '700 20px "JetBrains Mono"'; g.fillText(String(v), x + bw * 0.35, y0 - bh - 14); }
      }
      g.fillStyle = '#4a4f57'; g.font = 'italic 600 22px "Be Vietnam Pro"'; g.textAlign = 'right'; g.fillText('thế hệ', x0 + w, y0 + 44);
    }, `${gens.join(',')}|${fix(kNow(), 2)}`);
  }

  /* ---------- neutron và các sự kiện ---------- */
  const NMAX = 140;
  const nb = ballSet(NMAX * 2, HN.n, { shadow: false }); tankG.add(nb.obj);
  const fast = ballSet(NMAX, 0xfff1c0, { shadow: false, outline: false }); tankG.add(fast.obj);
  let neus = [];
  const frags = [];
  let totalFis = 0;
  const halfW = () => W / 2 + 0.1, halfD = () => D / 2 + 0.1;
  function launch(from, gen) {
    if (neus.length >= NMAX) return;
    const S = SIZES[st.size], a = 0.6 * st.rod, r = Math.random();
    let fate, target = null, dir;
    if (r < S.leak) fate = 'leak';
    else if (Math.random() < a && rods.length) fate = 'rod';
    else {
      const free = cells.filter((c) => !c.used && !c.tgt);
      if (free.length) { fate = 'fis'; free.sort((p, q) => p.p.distanceTo(from) - q.p.distanceTo(from)); target = free[Math.floor(Math.random() * Math.min(4, free.length))]; target.tgt = true; }
      else fate = 'leak';
    }
    if (fate === 'leak') { const an = Math.random() * Math.PI * 2; dir = Vc(Math.cos(an), 0, Math.sin(an)); }
    else if (fate === 'rod') { let best = rods[0]; rods.forEach((q) => { if (Math.hypot(q.x - from.x, q.z - from.z) < Math.hypot(best.x - from.x, best.z - from.z)) best = q; }); target = best; dir = Vc(best.x - from.x, 0, best.z - from.z).normalize(); }
    else dir = target.p.clone().sub(from).setY(0).normalize();
    neus.push({ p: from.clone().setY(WY + (Math.random() - 0.5) * 0.06), dir, fate, target, gen, age: 0, hist: [] });
  }
  async function fission(c, gen) {
    c.used = true; c.tgt = false;
    for (let i = 0; i < 8; i++) { c.nu.wobble(0.5 + i * 0.1); await ctx.sleep(25); if (!ctx.alive) return; }
    c.nu.wobble(0); c.nu.obj.visible = false;
    const firstInGeneration = !gens[gen - 1];
    totalFis++; gens[gen - 1] = (gens[gen - 1] || 0) + 1;
    flash(ctx, tankG, c.p, { color: '#ffd27a', size: 0.55, ms: 500 });
    if (firstInGeneration) sfx.count(gen - 1, { vol: 0.55 });
    // hai mảnh phân hạch bay ra rồi mờ đi
    const an = Math.random() * Math.PI;
    [1, -1].forEach((s) => {
      const f = nucleus({ Z: 5, N: 6, r: 0.018, cap: 12 }); f.obj.position.copy(c.p); tankG.add(f.obj);
      frags.push({ f, d: Vc(Math.cos(an) * s, 0.15, Math.sin(an) * s), t: 0 });
    });
    const nn = Math.random() < 0.5 ? 2 : 3;
    for (let i = 0; i < nn; i++) launch(c.p, gen + 1);
    paintChart(); updLcd();
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    for (let i = neus.length - 1; i >= 0; i--) {
      const o = neus[i];
      o.age += dt;
      const sp = o.age < 0.18 ? 2.2 : 0.75;                 // neutron nhanh → nước làm chậm
      o.hist.unshift(o.p.clone()); if (o.hist.length > 6) o.hist.pop();
      if (o.fate === 'fis' && o.target) { o.dir = o.target.p.clone().sub(o.p).setY(0); const L = o.dir.length(); if (L < 0.08) { neus.splice(i, 1); if (!o.target.used) fission(o.target, o.gen); continue; } o.dir.normalize(); }
      if (o.fate === 'rod') { o.dir.set(o.target.x - o.p.x, 0, o.target.z - o.p.z); const L = o.dir.length(); if (L < 0.09) { neus.splice(i, 1); o.target.t = 1; continue; } o.dir.normalize(); }
      o.p.addScaledVector(o.dir, sp * dt);
      if (Math.abs(o.p.x) > halfW() + 0.35 || Math.abs(o.p.z) > halfD() + 0.35 || o.age > 8) neus.splice(i, 1);
    }
    for (let i = 0; i < NMAX; i++) {
      const o = neus[i];
      if (!o) { nb.put(2 * i, 0, 0, 0, 0); nb.put(2 * i + 1, 0, 0, 0, 0); fast.put(i, 0, 0, 0, 0); continue; }
      const isFast = o.age < 0.18;
      nb.put(2 * i, o.p.x, o.p.y, o.p.z, isFast ? 0 : 0.03);
      const q = o.hist[3]; nb.put(2 * i + 1, q ? q.x : 0, q ? q.y : 0, q ? q.z : 0, !isFast && q ? 0.018 : 0);
      fast.put(i, o.p.x, o.p.y, o.p.z, isFast ? 0.022 : 0);
    }
    nb.flush(); fast.flush();
    for (let i = frags.length - 1; i >= 0; i--) {
      const fr = frags[i]; fr.t += dt; fr.f.obj.position.addScaledVector(fr.d, dt * 0.5); fr.f.obj.scale.setScalar(Math.max(0.001, 1 - fr.t / 1.2));
      if (fr.t > 1.2) { tankG.remove(fr.f.obj); frags.splice(i, 1); }
    }
    rods.forEach((r) => { if (r.t > 0) { r.t = Math.max(0, r.t - dt * 2.5); r.gl.set(r.t); } });
    if (st.running && neus.length === 0 && !frags.length && ctx.alive) { st.running = false; done(); }
  });
  function updLcd() {
    l1.show(`k = ${fix(kNow(), 2)}`);
    l2.show(`thế hệ: ${gens.length}`);
    l3.show(`phân hạch: ${totalFis}`);
  }
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const verdict = () => (kNow() > 1.05 ? 'k > 1: tăng vọt, không kiểm soát' : kNow() < 0.95 ? 'k < 1: tắt dần' : 'k ≈ 1: tự duy trì ổn định');
  function reload() {
    neus = []; frags.forEach((f) => tankG.remove(f.f.obj)); frags.length = 0; gens.length = 0; totalFis = 0;
    buildTank(); placeSrc(); paintChart(); updLcd();
  }
  function done() {
    const left = cells.filter((c) => !c.used).length;
    status(`Dừng sau ${gens.length} thế hệ, ${totalFis} phân hạch`, left === 0 ? 'Nhiên liệu trong bể đã cháy hết. Bấm "Nạp lại nhiên liệu" để thử lại.' : kNow() < 0.95 ? 'Mỗi thế hệ ít neutron gây phân hạch hơn thế hệ trước → phản ứng tắt dần.' : 'Do số hạt quá ít nên phản ứng có thể tắt sớm một cách ngẫu nhiên; thử lại.');
  }
  async function start(nStart = 1) {
    if (st.running) return;
    if (cells.every((c) => c.used) || totalFis > 0) reload();
    st.running = true; gens.length = 0; totalFis = 0; paintChart(); updLcd();
    shot(ctx, TC.clone().add(Vc(0, WY, 0)), { zoom: 0.6, hold: 6000 });
    status(`Bắn neutron chậm vào khối nhiên liệu · ${verdict()}`, 'Neutron mới sinh bay nhanh (chấm sáng nhỏ) rồi được nước làm chậm (bi xám). Mỗi neutron: thoát ra ngoài, bị thanh điều khiển hấp thụ (thanh loé xanh), hoặc làm vỡ một hạt nhân U-235.');
    hnSfx.whoosh(true);
    for (let i = 0; i < nStart && ctx.alive; i++) { launch(Vc(-W / 2 - 0.1, WY, (i - (nStart - 1) / 2) * 0.12), 1); await ctx.sleep(120); }
  }
  async function setRod(v, anim = true) {
    const from = st.rod; st.rod = v; sR.set(Math.round(v * 100));
    if (anim && ctx.alive && from !== v) sfx.slide({ dur: 0.6, vol: 0.55 });
    if (anim) await ctx.tween(600, (k) => { const r = st.rod; st.rod = from + (v - from) * k; placeRods(); st.rod = r; });
    placeRods(); paintChart(); updLcd();
  }
  async function preset(size, rod, n, msg) {
    if (st.running) return;
    st.size = size; sS.set(size + 1); reload(); await setRod(rod);
    if (!ctx.alive) return;
    await start(n);
    status(msg[0], msg[1]);
  }
  const sR = rangeCtl({ label: 'Thanh điều khiển cắm', min: 0, max: 100, step: 5, value: 40, unit: '%', onInput: (v) => { st.rod = v / 100; placeRods(); paintChart(); updLcd(); status(`Thanh điều khiển cắm sâu ${v} % → ${verdict()}`, `Hấp thụ ${fix(60 * st.rod, 0)} % neutron còn lại trong bể. k = 2,5·(1 − ${fix(SIZES[st.size].leak, 2)})·(1 − ${fix(0.6 * st.rod, 2)}) = ${fix(kNow(), 2)}.`); } });
  const sS = rangeCtl({ label: 'Cỡ khối nhiên liệu', min: 1, max: 3, step: 1, value: 3, show: (v) => SIZES[v - 1].name, onInput: (v) => { if (st.running) { sS.set(st.size + 1); return; } st.size = v - 1; reload(); status(`Khối nhiên liệu cỡ ${SIZES[st.size].name}: ${fix(100 * SIZES[st.size].leak, 0)} % neutron thoát ra ngoài`, `Khối càng nhỏ, neutron càng dễ thoát ra ngoài trước khi gặp hạt nhân → k = ${fix(kNow(), 2)}. ${kNow() < 1 && st.rod < 0.05 ? 'Dù rút hết thanh điều khiển, k vẫn < 1: chưa đạt khối lượng tới hạn.' : ''}`); } });
  ctx.controls([
    { label: ic('play', 'Bắn neutron'), primary: true, onClick: () => start(2) },
    { label: 'k < 1', onClick: () => preset(1, 0.8, 3, ['k ≈ 0,85: phản ứng tắt dần', 'Khối vừa, thanh điều khiển cắm sâu: mỗi thế hệ ít phân hạch hơn thế hệ trước → tắt.']) },
    { label: 'k = 1', onClick: () => preset(2, 5 / 6, 3, ['k = 1: tự duy trì (lò phản ứng)', 'Khối lớn, thanh điều khiển hấp thụ đúng một nửa số neutron còn lại → mỗi thế hệ có số phân hạch xấp xỉ như nhau.']) },
    { label: 'k > 1', onClick: () => preset(2, 0, 2, ['k = 2: tăng vọt, không kiểm soát', 'Rút hết thanh điều khiển: số phân hạch nhân đôi mỗi thế hệ, nhiên liệu trong bể cháy hết sau vài thế hệ. Đây là điều lò phản ứng phải tránh.']) },
    { label: ic('erase', 'Nạp lại nhiên liệu'), onClick: () => { if (!st.running) { reload(); status('Đã nạp lại nhiên liệu', 'Chọn cỡ khối, chỉnh thanh điều khiển rồi bấm "Bắn neutron".'); } } },
    sR, sS,
  ]);
  ctx.runs.k1 = async () => {
    await preset(2, 5 / 6, 3, ['k = 1: tự duy trì', 'Mỗi thế hệ có số phân hạch xấp xỉ như nhau.']);
    ctx.info('Kiểm tra', 'Ở <b>k = 1</b> (khối lớn, thanh điều khiển cắm 83 %) các cột trên biểu đồ gần bằng nhau: mỗi phân hạch trung bình chỉ dẫn tới đúng một phân hạch mới → công suất ổn định như trong lò phản ứng.');
  };
  wireShort(ctx.page);
  reload();
  status('Khối nhiên liệu U-235 trong nước làm chậm', `k = ${fix(kNow(), 2)}. Bấm "Bắn neutron" để bắt đầu phản ứng dây chuyền; chỉnh thanh điều khiển và cỡ khối để đổi k, hoặc chọn nhanh k < 1, k = 1, k > 1.`);
}

export const page76 = {
  title: 'Phân hạch, phản ứng dây chuyền',
  caption: ['Hình 7.6. Khối nhiên liệu U-235, nước làm chậm và thanh điều khiển', 'Bắn neutron; chỉnh thanh điều khiển, cỡ khối'],
  html,
  scene,
};
