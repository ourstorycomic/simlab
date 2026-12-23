// Chương 7 · trang 7.9: phóng xạ — bản chất, đặc điểm; các tia α, β⁻, β⁺, γ: lệch trong từ trường, khả năng đâm xuyên, khả năng ion hoá (Dạng 8).
// Mô hình (chùm tia chạy dọc +x, độ cao YB): hộp chì đựng nguồn (chọn α / β⁻ / β⁺ / γ / hỗn hợp) → nam châm điện có hai má cực TRÊN (N đỏ)
// và DƯỚI (S xanh) — B hướng xuống, chùm nhìn từ trên thấy lệch trong mặt phẳng ngang: α (+) lệch về phía sau, β⁻ lệch về phía trước, nhiều hơn,
// β⁺ lệch cùng phía α, γ đi thẳng → ba khung chắn hạ xuống được: tờ giấy, tấm nhôm vài mm, khối chì → ống đếm Geiger cuối đường.
// Trên đường bay các hạt để lại vệt ion (chấm nhỏ): α dày đặc, β thưa, γ rất thưa. α chỉ bay được một đoạn ngắn trong không khí.
// Giấy trước bàn: bảng đếm số hạt mỗi loại phát ra / tới được ống đếm.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot, arrow, routeWire } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { HN, leadPig, geiger, ballSet, hnSfx, flash, nucH, photon } from './hn-kit.js';

const B0 = 0.07;
const YB = B0 + 0.42, ZB = -0.05;
const MX0 = -1.35, MX1 = -0.45;                      // vùng từ trường
const SHEETS = { giay: { x: -0.05, name: 'Tờ giấy', hex: 0xf4f1e8, th: 0.008 }, nhom: { x: 0.45, name: 'Tấm nhôm', hex: P.alu, th: 0.03 }, chi: { x: 0.95, name: 'Khối chì', hex: HN.lead, th: 0.16 } };
const DET_X = 1.62;
const TYPES = {
  a: { name: 'α', hex: HN.alpha, r: 0.05, v: 1.0, R: 3.2, s: 1, range: 2.55, ion: 0.035 },
  bm: { name: 'β⁻', hex: HN.betaM, r: 0.03, v: 1.9, R: 1.0, s: -1, range: 99, ion: 0.22 },
  bp: { name: 'β⁺', hex: HN.betaP, r: 0.03, v: 1.9, R: 1.0, s: 1, range: 99, ion: 0.22 },
  g: { name: 'γ', hex: HN.gamma, r: 0, v: 2.4, R: 0, s: 0, range: 99, ion: 0.9 },
};
const SOURCES = [{ k: 'mix', name: 'hỗn hợp α, β⁻, γ', mix: ['a', 'bm', 'g'] }, { k: 'a', name: 'chỉ α', mix: ['a'] }, { k: 'bm', name: 'chỉ β⁻', mix: ['bm'] }, { k: 'bp', name: 'chỉ β⁺', mix: ['bp'] }, { k: 'g', name: 'chỉ γ', mix: ['g'] }];

const html = `
<p class="lead">Một số hạt nhân không bền tự biến đổi và phóng ra những "tia" không nhìn thấy được. Cho các tia đi qua từ trường và qua các tấm chắn, ta phân biệt được chúng.</p>

<h3>1. Phóng xạ là gì?</h3>
<p><b>Phóng xạ</b> là quá trình hạt nhân <b>không bền tự phát</b> biến đổi (phân rã), phát ra các tia phóng xạ và biến đổi thành hạt nhân khác.</p>
${keybox('Đặc điểm của phóng xạ', `
<ul>
<li><b>Tự phát</b>: không cần tác động từ bên ngoài.</li>
<li><b>Ngẫu nhiên</b>: không biết trước hạt nhân nào phân rã lúc nào.</li>
<li><b>Không chịu tác động</b> của điều kiện bên ngoài: nhiệt độ, áp suất, trạng thái hoá học.</li>
</ul>`)}

<h3>2. Các tia phóng xạ</h3>
<table class="vl-table">
<tr><th>Tia</th><th>Bản chất</th><th>Trong điện trường / từ trường</th><th>Đâm xuyên</th><th>Ion hoá</th></tr>
<tr><td><b>α</b></td><td>hạt nhân ${nucH(4, 2, 'He')}</td><td>lệch (mang điện +)</td><td><b>yếu nhất</b>: vài cm không khí, bị <b>tờ giấy</b> chặn</td><td><b>mạnh nhất</b></td></tr>
<tr><td><b>β⁻</b></td><td>electron ${nucH(0, -1, 'e')} (kèm phản neutrino)</td><td>lệch <b>ngược chiều</b> α, lệch <b>nhiều hơn</b></td><td>vài m không khí, bị <b>tấm nhôm</b> vài mm chặn</td><td>trung bình</td></tr>
<tr><td><b>β⁺</b></td><td>positron ${nucH(0, '+1', 'e')} (kèm neutrino)</td><td>lệch <b>cùng chiều</b> α</td><td>như β⁻</td><td>trung bình</td></tr>
<tr><td><b>γ</b></td><td>sóng điện từ (photon) năng lượng rất cao</td><td><b>không lệch</b></td><td><b>mạnh nhất</b>: cần lớp chì, bê tông dày</td><td>yếu nhất</td></tr>
</table>
<p><b>Vì sao α đâm xuyên kém mà ion hoá mạnh?</b> Hạt α nặng, mang điện +2e, va chạm và ion hoá rất nhiều phân tử trên đường đi nên mất năng lượng nhanh. Tia γ không mang điện nên ít tương tác, đi rất xa.</p>
<p><b>Bẫy hay gặp:</b> "tăng nhiệt độ làm chất phóng xạ phân rã nhanh hơn" — <b>sai</b>; phóng xạ không chịu tác động của điều kiện bên ngoài.</p>

${predict({
  q: 'Đặt một tờ giấy chắn trước nguồn phát đồng thời α, β⁻ và γ. Tia nào bị tờ giấy chặn lại?',
  options: ['Chỉ tia α', 'Tia α và β⁻', 'Chỉ tia γ', 'Cả ba tia'],
  answer: 'a', run: 'giay',
  explain: 'Tia α đâm xuyên yếu nhất, bị tờ giấy chặn; β⁻ đi qua giấy, bị nhôm chặn; γ đi qua cả nhôm.',
})}

${tf({
  stem: 'Một chùm gồm tia α, β⁻ và γ đi vào vùng từ trường đều có cảm ứng từ vuông góc với chùm tia.',
  items: [
    { s: 'Tia γ không bị lệch vì không mang điện.', a: true, why: 'γ là sóng điện từ (photon), không mang điện.' },
    { s: 'Tia α và tia β⁻ lệch về cùng một phía.', a: false, why: 'Hai tia mang điện trái dấu nên lệch về hai phía ngược nhau.' },
    { s: 'Tia β⁻ bị lệch nhiều hơn tia α.', a: true, why: 'Electron rất nhẹ nên bị lệch nhiều hơn hạt α.' },
    { s: 'Tia α có khả năng đâm xuyên mạnh nhất trong ba tia.', a: false, why: 'α đâm xuyên yếu nhất (bị tờ giấy chặn); γ đâm xuyên mạnh nhất.' },
  ],
})}

${teacher(`<p>Độ lệch trên mô hình là định tính: β lệch nhiều hơn α rõ ràng; quãng bay của α trong không khí đã kéo dài để thấy được trên bàn.
Khối chì vẫn để lọt một phần nhỏ tia γ: muốn chắn γ cần lớp chì / bê tông dày. Các chấm nhỏ trên đường bay là các cặp ion do tia tạo ra.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- nguồn ---------- */
  const pig = leadPig({ w: 0.5, h: 0.4, d: 0.42, slot: 0.07, label: 'NGUỒN', sub: 'phóng xạ' });
  const PY0 = YB - pig.userData.mouth.y; pig.position.set(-2.05, PY0, ZB); ctx.add(pig);
  const riser = rbox(0.56, PY0 - B0, 0.46, 0.02, 0x5e6268); riser.position.set(-2.05, B0, ZB); ctx.add(riser);
  const mouth = Vc(-1.8, YB, ZB);

  /* ---------- nam châm điện (má trên N, má dưới S) ---------- */
  const mg = new THREE.Group(); ctx.add(mg);
  const MW = MX1 - MX0, MD = 1.25, gap = 0.34;
  const lower = rbox(MW, YB - gap / 2 - B0, MD, 0.04, P.spole); lower.position.set((MX0 + MX1) / 2, B0, ZB); mg.add(lower);
  const upper = rbox(MW, 0.22, MD, 0.04, P.npole); upper.position.set((MX0 + MX1) / 2, YB + gap / 2, ZB); mg.add(upper);
  const yoke = rbox(MW, YB + gap / 2 + 0.22 - B0, 0.2, 0.04, P.yoke); yoke.position.set((MX0 + MX1) / 2, B0, ZB - MD / 2 - 0.1); mg.add(yoke);
  for (let i = 0; i < 7; i++) { const c = rbox(MW + 0.06, 0.04, 0.26, 0.015, P.copper, { crease: 0 }); c.position.set((MX0 + MX1) / 2, B0 + 0.12 + i * 0.075, ZB - MD / 2 - 0.1); mg.add(c); }
  const tN = flatText('N', { h: 0.16, color: '#ffffff' }); tN.position.set((MX0 + MX1) / 2, YB + gap / 2 + 0.222, ZB + 0.25); mg.add(tN);
  const tS = decal('S', { h: 0.14, color: '#ffffff' }); tS.position.set((MX0 + MX1) / 2, (YB - gap / 2 + B0) / 2, ZB + MD / 2 + 0.002); mg.add(tS);
  const bArrows = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = arrow(0x2f5a9a, { r: 0.012, head: 0.06 }); a.aim(Vc(MX0 + 0.18 + i * 0.27, YB + gap / 2 - 0.02, ZB - 0.4 + j * 0.4), Vc(0, -1, 0), gap - 0.06); a.visible = false; mg.add(a); bArrows.push(a); }
  const magT = flatText('NAM CHÂM ĐIỆN', { h: 0.055, color: '#e9e4da', weight: 800 }); magT.position.set((MX0 + MX1) / 2, B0 + 0.003, ZB + MD / 2 + 0.16); ctx.add(magT, { pop: false });

  /* ---------- khung chắn ---------- */
  const frames = {};
  Object.entries(SHEETS).forEach(([k, s]) => {
    const g = new THREE.Group(); g.position.set(s.x, 0, ZB); ctx.add(g);
    [-1, 1].forEach((sz) => { const post = rbox(0.05, 1.25, 0.05, 0.015, 0x8d949b); post.position.set(0, B0, sz * 0.66); g.add(post); });
    const top = rbox(0.07, 0.05, 1.42, 0.02, 0x8d949b); top.position.set(0, B0 + 1.25, 0); g.add(top);
    const sheet = rbox(s.th, 0.5, 1.22, Math.min(0.01, s.th / 2.2), s.hex, { crease: 20 }); sheet.position.set(0, YB - 0.25, 0); g.add(sheet);
    const pull = disc(0.02, 0.06, P.bakelite, { seg: 10 }); pull.position.set(0, 0.5, 0); sheet.add(pull);
    const lbl = flatText(s.name.toUpperCase(), { h: 0.05, color: '#e9e4da', weight: 800 }); lbl.position.set(s.x, B0 + 0.003, ZB + 0.86); ctx.add(lbl, { pop: false });
    frames[k] = { g, sheet, on: false };
    sheet.position.y = YB + 0.18;                       // kéo lên: không chắn chùm tia
  });

  /* ---------- ống đếm + máy đếm ---------- */
  const gm = geiger({ title: 'MÁY ĐẾM GEIGER', w: 0.86, unit: 'xung / 10 s' }); gm.obj.position.set(2.0, B0, -0.75); ctx.add(gm.obj);
  const stand = new THREE.Group(); stand.position.set(DET_X + 0.2, B0, ZB); ctx.add(stand);
  stand.add(disc(0.12, 0.03, P.bakelite, { seg: 20 }));
  const sp = disc(0.018, YB - B0 - 0.03, P.steel, { seg: 10 }); sp.position.y = 0.03; stand.add(sp);
  gm.probe.rotation.y = Math.PI; gm.probe.position.set(0, YB - B0, 0); stand.add(gm.probe);
  ctx.add(routeWire([Vc(DET_X + 0.57, YB, ZB), Vc(DET_X + 0.62, B0 + 0.02, ZB), Vc(DET_X + 0.62, B0 + 0.02, -0.45), Vc(2.0, B0 + 0.02, -0.45), Vc(2.0, B0 + 0.1, -0.5)], 0x2a2a2e, { r: 0.014 }), { pop: false });

  /* ---------- hạt + vệt ion ---------- */
  const NP = 40;
  const pa = ballSet(NP, HN.alpha, { shadow: false }), pbm = ballSet(NP, HN.betaM, { shadow: false }), pbp = ballSet(NP, HN.betaP, { shadow: false });
  [pa, pbm, pbp].forEach((b) => ctx.add(b.obj, { pop: false }));
  const gPool = Array.from({ length: 14 }, () => { const p = photon(HN.gamma, { len: 0.3, amp: 0.05, r: 0.013 }); p.visible = false; ctx.add(p, { pop: false }); return p; });
  const ions = ballSet(600, 0x9aa6b5, { shadow: false, outline: false }); ctx.add(ions.obj, { pop: false });
  const ionList = []; let ionI = 0;
  const parts = [];
  let detectorAudio = false;
  const st = { src: 0, B: false, rate: 6, acc: 0, run: true };
  const stats = { a: [0, 0], bm: [0, 0], bp: [0, 0], g: [0, 0] };
  let detCount = 0, winT = 0;
  function emit() {
    const mix = SOURCES[st.src].mix, k = mix[Math.floor(Math.random() * mix.length)], T = TYPES[k];
    const ph = k === 'g' ? gPool.find((p) => !p.visible) : null;
    if (k === 'g' && !ph) return;
    if (ph) ph.visible = true;
    parts.push({ k, T, p: mouth.clone().add(Vc(0, (Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.04)), d: Vc(1, 0, 0), dist: 0, ionAcc: 0, ph });
    stats[k][0]++;
  }
  function addIon(p) {
    const i = ionI++ % 600; ionList[i] = { p: p.clone().add(Vc((Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.03, (Math.random() - 0.5) * 0.03)), t: 1 };
  }
  function blocks(k, x0, x1) {
    for (const [sk, s] of Object.entries(SHEETS)) {
      if (!frames[sk].on || !(x0 < s.x && x1 >= s.x)) continue;
      if (k === 'a') return sk;
      if ((k === 'bm' || k === 'bp') && sk !== 'giay') return sk;
      if (k === 'g' && sk === 'chi' && Math.random() < 0.85) return sk;
    }
    return null;
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (st.run) { st.acc += dt * st.rate; while (st.acc >= 1) { st.acc -= 1; emit(); } }
    for (let i = parts.length - 1; i >= 0; i--) {
      const o = parts[i], T = o.T;
      const x0 = o.p.x;
      if (st.B && T.s && o.p.x > MX0 && o.p.x < MX1) o.d.applyAxisAngle(Vc(0, 1, 0), (T.s * T.v * dt) / T.R);
      o.p.addScaledVector(o.d, T.v * dt); o.dist += T.v * dt;
      o.ionAcc += T.v * dt; while (o.ionAcc > T.ion) { o.ionAcc -= T.ion; addIon(o.p); }
      const hit = blocks(o.k, x0, o.p.x);
      let gone = false;
      if (hit) { flash(ctx, ctx.group, o.p, { color: o.k === 'a' ? '#ff9a7a' : o.k === 'g' ? '#ffe07a' : '#9ad0ff', size: 0.18, ms: 300 }); gone = true; }
      else if (o.dist > T.range) gone = true;
      else if (o.p.x >= DET_X - 0.02 && x0 < DET_X - 0.02) {
        if (Math.abs(o.p.z - ZB) < 0.09) { stats[o.k][1]++; detCount++; gm.click(true); if (detectorAudio) sfx.geiger({ vol: 0.55 }); }
      }
      if (o.p.x > 2.6 || Math.abs(o.p.z) > 1.6) gone = true;
      if (gone) { if (o.ph) o.ph.visible = false; parts.splice(i, 1); continue; }
      if (o.ph) { o.ph.position.copy(o.p); o.ph.quaternion.setFromUnitVectors(Vc(1, 0, 0), o.d); }
    }
    const cnt = { a: 0, bm: 0, bp: 0 };
    parts.forEach((o) => { if (o.k === 'g') return; const set = o.k === 'a' ? pa : o.k === 'bm' ? pbm : pbp; set.put(cnt[o.k]++, o.p.x, o.p.y, o.p.z, o.T.r); });
    [['a', pa], ['bm', pbm], ['bp', pbp]].forEach(([k, s]) => { for (let i = cnt[k]; i < NP; i++) s.put(i, 0, 0, 0, 0); s.flush(); });
    for (let i = 0; i < 600; i++) { const o = ionList[i]; if (!o || o.t <= 0) { ions.put(i, 0, 0, 0, 0); continue; } o.t -= dt * 0.9; ions.put(i, o.p.x, o.p.y, o.p.z, 0.014 * Math.max(0, o.t)); }
    ions.flush();
    gm.update();
    winT += dt; if (winT > 10) { gm.lcd2.show(`${detCount} xung / 10 s`); detCount = 0; winT = 0; }
    gm.lcd.show(`${gm.n}`);
    paintCard();
  });

  /* ---------- bảng đếm in giấy ---------- */
  const card = paperCard(2.6, 0.75, { px: 1300, fig: { title: 'Số hạt phát ra · tới được ống đếm', paint: (b) => {
    const shields = Object.entries(frames).filter(([, f]) => f.on).map(([k]) => SHEETS[k].name.toLowerCase()).join(', ') || 'không';
    b.innerHTML = `<div class="fig-note" style="margin:0 0 6px">Từ trường: ${st.B ? 'BẬT' : 'tắt'} · chắn: ${shields}</div>`
      + barsHTML([['a', 'α', '#c8553d'], ['bm', 'β⁻', '#2f7fc1'], ['bp', 'β⁺', '#7d4fc9'], ['g', 'γ', '#b27a1e']].map(([k, n, c]) => {
        const [e, d] = stats[k];
        return { label: n, sub: `phát ${e} · tới ${d}`, value: e ? d / e : 0, color: c, text: e ? `${fix((100 * d) / e, 0)} %` : '—' };
      }), { max: 1 });
  } } });
  card.obj.position.set(0.2, 0.003, 2.45); ctx.add(card.obj, { pop: false });
  function paintCard() {
    const key = Object.values(stats).map((v) => v.join('/')).join('|') + Object.values(frames).map((f) => f.on).join('') + st.B;
    card.draw((g, W, H) => {
      g.fillStyle = '#2a2d33'; g.font = '800 30px "Be Vietnam Pro"'; g.textAlign = 'left'; g.textBaseline = 'middle';
      g.fillText('Số hạt phát ra · tới được ống đếm', 40, 36);
      g.font = '600 24px "Be Vietnam Pro"'; g.fillStyle = '#5a5f66';
      g.fillText(`Từ trường: ${st.B ? 'BẬT' : 'tắt'}  ·  chắn: ${Object.entries(frames).filter(([, f]) => f.on).map(([k]) => SHEETS[k].name.toLowerCase()).join(', ') || 'không'}`, 520, 36);
      [['a', 'α', '#c8553d'], ['bm', 'β⁻', '#2f7fc1'], ['bp', 'β⁺', '#7d4fc9'], ['g', 'γ', '#b27a1e']].forEach(([k, n, c], i) => {
        const x = 60 + i * 310, [e, d] = stats[k];
        g.fillStyle = c; g.font = '800 64px "Be Vietnam Pro"'; g.textAlign = 'left'; g.fillText(n, x, 140);
        g.fillStyle = '#2a2d33'; g.font = '700 30px "JetBrains Mono"';
        g.fillText(`phát ${e}`, x + 80, 120); g.fillText(`tới ${d}`, x + 80, 168);
        g.fillStyle = '#ddd5c2'; g.fillRect(x, 210, 240, 22); g.fillStyle = c; g.fillRect(x, 210, e ? (240 * d) / e : 0, 22);
        g.fillStyle = '#5a5f66'; g.font = '600 22px "JetBrains Mono"'; g.fillText(e ? `${fix((100 * d) / e, 0)} %` : '—', x, 256);
      });
    }, key);
  }

  /* ---------- điều khiển ---------- */
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const resetStats = () => { detectorAudio = true; Object.values(stats).forEach((v) => { v[0] = 0; v[1] = 0; }); gm.n = 0; };
  async function toggleSheet(k, on = !frames[k].on) {
    const f = frames[k]; if (f.on === on) return; f.on = on;
    const y0 = f.sheet.position.y, y1 = on ? YB - 0.25 : YB + 0.18;
    if (ctx.alive && k === 'giay') sfx.paper({ vol: 0.6 });
    resetStats();
    shot(ctx, Vc(SHEETS[k].x, YB, ZB), { zoom: 0.5, hold: 3500 });
    await ctx.tween(450, (q) => { f.sheet.position.y = y0 + (y1 - y0) * q; });
    if (ctx.alive && k !== 'giay') sfx.clunk({ vol: 0.5, ring: k === 'chi' ? 0.2 : 0.65 });
    btn[k].classList.toggle('primary', on);
    const s = SHEETS[k];
    status(on ? `Hạ ${s.name.toLowerCase()} vào chùm tia` : `Kéo ${s.name.toLowerCase()} lên`, k === 'giay' ? 'Tờ giấy chặn hết tia α; β và γ vẫn đi qua.' : k === 'nhom' ? 'Tấm nhôm vài mm chặn tia β; chỉ tia γ đi qua.' : 'Khối chì chặn phần lớn tia γ; muốn chắn hết cần lớp chì / bê tông dày hơn.');
  }
  function setB(on) {
    st.B = on; bArrows.forEach((a) => { a.visible = on; }); resetStats(); if (ctx.alive) sfx.toggle(on);
    btn.B.innerHTML = ic('magnetU', on ? 'Tắt từ trường' : 'Bật từ trường'); btn.B.classList.toggle('primary', on);
    if (on) shot(ctx, Vc((MX0 + MX1) / 2 + 0.6, YB, ZB), { zoom: 0.55, hold: 4000 });
    status(on ? 'Bật từ trường: B hướng xuống (từ cực N trên xuống cực S dưới)' : 'Tắt từ trường', on ? 'α (mang điện +) lệch về phía sau; β⁻ (mang điện −) lệch về phía trước và lệch nhiều hơn; β⁺ lệch cùng phía α; γ không mang điện nên đi thẳng.' : 'Các tia đi thẳng tới ống đếm.');
  }
  const btn = {};
  const list = ctx.controls([
    { label: ic('radiation', `Nguồn: ${SOURCES[0].name}`), primary: true, onClick: () => { st.src = (st.src + 1) % SOURCES.length; list[0].innerHTML = ic('radiation', `Nguồn: ${SOURCES[st.src].name}`); resetStats(); hnSfx.select(640); status(`Nguồn ${SOURCES[st.src].name}`, 'Đổi nguồn rồi thử bật từ trường hoặc hạ các tấm chắn.'); } },
    { label: ic('magnetU', 'Bật từ trường'), onClick: () => setB(!st.B) },
    { label: ic('layers', 'Tờ giấy'), onClick: () => toggleSheet('giay') },
    { label: ic('layers', 'Tấm nhôm'), onClick: () => toggleSheet('nhom') },
    { label: ic('shield', 'Khối chì'), onClick: () => toggleSheet('chi') },
    { label: ic('erase', 'Đếm lại'), onClick: () => { resetStats(); status('Đã đặt lại số đếm', ''); } },
  ]);
  btn.B = list[1]; btn.giay = list[2]; btn.nhom = list[3]; btn.chi = list[4];
  ctx.runs.giay = async () => {
    st.src = 0; list[0].innerHTML = ic('radiation', `Nguồn: ${SOURCES[0].name}`);
    if (st.B) setB(false); await toggleSheet('nhom', false); await toggleSheet('chi', false); await toggleSheet('giay', true);
    await ctx.sleep(4000);
    if (ctx.alive) ctx.info('Kiểm tra', 'Sau tờ giấy không còn hạt α (đỏ) nào; các hạt β⁻ (xanh) và bó sóng γ (vàng) vẫn đi qua tới ống đếm. Tờ giấy chặn <b>chỉ tia α</b>.');
  };
  wireShort(ctx.page);
  paintCard(); gm.lcd2.show('0 xung / 10 s');
  status('Nguồn phát hỗn hợp α, β⁻, γ', 'Đỏ: hạt α (đặc, chậm, chỉ bay được một đoạn); xanh: β⁻; vàng: bó sóng γ. Chấm xám là vệt ion do tia tạo ra. Bật từ trường hoặc hạ các tấm chắn để phân biệt ba tia.');
}

export const page79 = {
  title: 'Phóng xạ và các tia phóng xạ',
  caption: ['Hình 7.9. Ba tia phóng xạ qua từ trường và các tấm chắn', 'Đổi nguồn; bật từ trường; hạ giấy, nhôm, chì'],
  html,
  scene,
};
