// Chương 7 · trang 7.10: biến đổi hạt nhân trong phóng xạ (α: A − 4, Z − 2; β⁻: Z + 1; β⁺: Z − 1; γ: không đổi) và chuỗi phân rã (Dạng 8).
// Mô hình: "bàn cờ N – Z" trên giá gỗ — cột = số neutron N (122 … 148), hàng = số proton Z (80 … 93, Z tăng về phía sau). Các ô của chuỗi urani
// (U-238 → … → Pb-206, chuỗi thật: 8 lần α, 6 lần β⁻) là khối nổi in tên. Quân cờ (hạt nhân) nhảy từng bước: α = chéo 2 ô về phía trước – trái,
// β⁻ = 1 ô sang trái + 1 ô về phía sau; mỗi bước bắn ra hạt α (đỏ) hoặc electron (xanh) và để lại mũi tên cùng màu.
// Người học có thể tự bấm α / β⁻ / β⁺ từ bất kì hạt nhân nào. Bộ đếm số lần α, β⁻; bảng kí hiệu hạt nhân hiện tại; giấy ghi các phương trình đã đi.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { chainCounts, decayStep } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, decal, flatText, shot, canvas2d, canvasTex, arrow } from './mem-kit.js';
import { paperCard } from './sd-kit.js';
import { kvHTML, gridHTML, barsHTML, linesHTML, colsSVG, graphInto } from '../../engine/fig-dom.js';
import { HN, nucPlate, displayBox, hnSfx, flash, nucH, SYMS } from './hn-kit.js';

const B0 = 0.07;
const N0 = 122, N1 = 148, Z0 = 80, Z1 = 93, CS = 0.118;
const BX = -0.75, BZ = -0.05, BY = B0 + 0.08;           // tâm bàn cờ, mặt bàn cờ
const xN = (N) => BX + (N - (N0 + N1) / 2) * CS;
const zZ = (Z) => BZ - (Z - (Z0 + Z1) / 2) * CS;
const CHAIN = [['a', 92, 238], ['b-', 90, 234], ['b-', 91, 234], ['a', 92, 234], ['a', 90, 230], ['a', 88, 226], ['a', 86, 222], ['a', 84, 218], ['b-', 82, 214], ['b-', 83, 214], ['a', 84, 214], ['b-', 82, 210], ['b-', 83, 210], ['a', 84, 210]];
// mỗi mục: [loại phân rã tiếp theo, Z, A của hạt nhân trước bước đó]; kết thúc ở Pb-206
const NODES = [...CHAIN.map(([, Z, A]) => [Z, A]), [82, 206]];

const html = `
<p class="lead">Mỗi lần phóng xạ, hạt nhân mẹ biến thành một hạt nhân con khác. Biết loại tia là biết ngay hạt nhân con nhờ bảo toàn số khối và điện tích.</p>

<h3>1. Quy tắc dịch chuyển</h3>
${keybox('Biến đổi hạt nhân', `
<div class="fx"><b>α: ${nucH('A', 'Z', 'X')} → ${nucH('A−4', 'Z−2', 'Y')} + ${nucH(4, 2, 'He')}</b></div>
<div class="fx"><b>β⁻: ${nucH('A', 'Z', 'X')} → ${nucH('A', 'Z+1', 'Y')} + ${nucH(0, -1, 'e')} + ν̄</b></div>
<div class="fx"><b>β⁺: ${nucH('A', 'Z', 'X')} → ${nucH('A', 'Z−1', 'Y')} + ${nucH(0, '+1', 'e')} + ν</b></div>
<p><b>γ</b>: không đổi A, Z (thường đi kèm α, β).</p>`)}
<p>Trong phóng xạ β⁻, một neutron trong hạt nhân biến thành proton (N giảm 1, Z tăng 1); vì vậy số proton và số neutron <b>không</b> được bảo toàn riêng rẽ, chỉ tổng A và điện tích được bảo toàn.</p>

<h3>2. Chuỗi phân rã (Dạng 8)</h3>
<p>${nucH(238, 92, 'U')} phân rã thành ${nucH(206, 82, 'Pb')} qua một chuỗi α và β⁻. Tính số lần mỗi loại.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Chỉ α làm đổi A: số lần α = (238 − 206)/4 = <b>8</b></div>
<div>8 lần α làm Z giảm 16: 92 − 16 = 76</div>
<div>Cần tăng Z từ 76 lên 82: <b>6</b> lần β⁻</div>
</div>
<p><b>Mẹo làm bài:</b> luôn tính số α từ độ giảm A trước, rồi mới tính số β từ Z.</p>

${predict({
  q: `Hạt nhân ${nucH(226, 88, 'Ra')} phóng xạ α. Hạt nhân con là`,
  options: [nucH(222, 86, 'Rn'), nucH(226, 89, 'Ac'), nucH(222, 88, 'Ra'), nucH(224, 87, 'Fr')],
  answer: 'a', run: 'ra',
  explain: 'α: A − 4 = 222, Z − 2 = 86 → radon Rn-222.',
})}

${tf({
  stem: `Hạt nhân ${nucH(234, 90, 'Th')} phóng xạ β⁻ biến thành hạt nhân X.`,
  items: [
    { s: 'X có số khối 234.', a: true, why: 'Phóng xạ β không làm đổi A.' },
    { s: 'X có 90 proton.', a: false, why: 'β⁻: Z tăng 1 → 91 proton (Pa).' },
    { s: 'Số neutron của X ít hơn của Th-234 một hạt.', a: true, why: 'Th-234 có 144 neutron, X có 234 − 91 = 143 neutron.' },
    { s: 'Trong phóng xạ β⁻, số proton và số neutron đều được bảo toàn.', a: false, why: 'Một neutron biến thành proton; chỉ số nucleon A và điện tích được bảo toàn.' },
  ],
})}

${shortAns([
  { q: `${nucH(232, 90, 'Th')} phân rã thành ${nucH(208, 82, 'Pb')} qua một chuỗi α và β⁻. Có bao nhiêu lần phóng xạ β⁻?`, a: 4, tol: 0, unit: 'lần', why: 'Số α = (232 − 208)/4 = 6 → Z còn 90 − 12 = 78 → cần 82 − 78 = 4 lần β⁻.' },
])}

${teacher(`<p>Bàn cờ dùng trục ngang là số neutron N, trục sâu là số proton Z: α đi chéo 2 – 2, β⁻ đi chéo 1 ô (N − 1, Z + 1), β⁺ ngược lại.
Chuỗi trên bàn là chuỗi urani thật (một nhánh chính); đề thi chỉ hỏi số lần α, β.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- bàn cờ N – Z ---------- */
  const W = (N1 - N0 + 1) * CS, D = (Z1 - Z0 + 1) * CS;
  const board = rbox(W + 0.36, 0.08, D + 0.42, 0.03, P.wood); board.position.set(BX - 0.06, B0, BZ + 0.08); ctx.add(board);
  const [c, g] = canvas2d(2048, Math.round((2048 * D) / W)); const tx = canvasTex(c);
  {
    const Wc = c.width, Hc = c.height, cw = Wc / (N1 - N0 + 1), ch = Hc / (Z1 - Z0 + 1);
    g.fillStyle = '#f6eedb'; g.fillRect(0, 0, Wc, Hc);
    for (let i = 0; i <= N1 - N0 + 1; i++) { g.strokeStyle = '#d8c9a6'; g.lineWidth = 2; g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, Hc); g.stroke(); }
    for (let j = 0; j <= Z1 - Z0 + 1; j++) { g.beginPath(); g.moveTo(0, j * ch); g.lineTo(Wc, j * ch); g.stroke(); }
    // đường chéo "đồng khối" mờ (A không đổi: β) để thấy hướng đi
    g.fillStyle = '#b9a98a'; g.font = '600 24px "JetBrains Mono"'; g.textAlign = 'center'; g.textBaseline = 'middle';
  }
  const face = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshBasicMaterial({ map: tx, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  face.rotation.x = -Math.PI / 2; face.position.set(BX, BY + 0.001, BZ); face.raycast = () => {}; ctx.add(face, { pop: false });
  // nhãn trục
  for (let Z = Z0; Z <= Z1; Z++) { const t = flatText(`${Z} ${SYMS[Z]}`, { h: 0.055, color: '#3a2a1a', weight: 800 }); t.position.set(BX - W / 2 - 0.13, BY + 0.002, zZ(Z)); ctx.add(t, { pop: false }); }
  for (let N = N0; N <= N1; N += 2) { const t = flatText(String(N), { h: 0.05, color: '#3a2a1a', weight: 700 }); t.position.set(xN(N), BY + 0.002, BZ + D / 2 + 0.1); ctx.add(t, { pop: false }); }
  const axN = flatText('số neutron N →', { h: 0.06, color: '#e9e4da', weight: 800 }); axN.position.set(BX + W / 2 - 0.4, B0 + 0.003, BZ + D / 2 + 0.36); ctx.add(axN, { pop: false });
  const axZ = flatText('↑ số proton Z', { h: 0.06, color: '#e9e4da', weight: 800 }); axZ.position.set(BX - W / 2 - 0.15, B0 + 0.003, BZ - D / 2 - 0.3); ctx.add(axZ, { pop: false });
  // ô của chuỗi
  const tiles = new Map();
  NODES.forEach(([Z, A], i) => {
    const N = A - Z, key = `${Z}-${A}`;
    const hex = i === 0 ? 0xd9862e : i === NODES.length - 1 ? 0x6c727a : 0xe8d9b4;
    const t = rbox(CS * 0.9, 0.04, CS * 0.9, 0.012, hex, { crease: 0 }); t.position.set(xN(N), BY, zZ(Z)); ctx.add(t, { pop: false });
    const lab = flatText(`${SYMS[Z]}${A}`, { h: 0.034, color: i === NODES.length - 1 ? '#f4f1e8' : '#2a2d33', weight: 800 }); lab.position.set(xN(N), BY + 0.042, zZ(Z)); ctx.add(lab, { pop: false });
    tiles.set(key, t);
  });
  const endT = flatText('bền', { h: 0.05, color: '#e9e4da', weight: 800 }); endT.position.set(xN(124), BY + 0.003, zZ(82) + 0.1); void endT;

  /* ---------- quân cờ ---------- */
  const pawn = new THREE.Group(); ctx.add(pawn);
  pawn.add(disc(0.05, 0.02, 0x2a2d33, { seg: 24 }));
  const pBody = disc(0.03, 0.11, 0x2a2d33, { seg: 18, rTop: 0.018 }); pBody.position.y = 0.02; pawn.add(pBody);
  const pHead = ball(0.045, 0xd9862e); pHead.position.y = 0.16; pawn.add(pHead);
  const pg = new THREE.Group(); ctx.add(pg);                // mũi tên dấu vết
  const st = { Z: 92, A: 238, step: 0, a: 0, b: 0, bp: 0, log: [] };
  const placePawn = () => pawn.position.set(xN(st.A - st.Z), BY + 0.04, zZ(st.Z));

  /* ---------- bảng kí hiệu + bộ đếm ---------- */
  const plate = nucPlate({ w: 1.0, h: 0.66, stand: 0.22 }); plate.position.set(1.95, B0, -0.55); ctx.add(plate);
  const box = displayBox({ title: 'BỘ ĐẾM PHÂN RÃ', w: 1.05, rows: 2 }); box.obj.position.set(1.95, B0, 0.62); ctx.add(box.obj);
  const [l1, l2] = box.lcds;
  const log = paperCard(2.6, 0.85, { px: 1300, fig: { title: 'Các bước đã đi', paint: (b) => {
    b.innerHTML = st.log.length ? linesHTML(st.log.map((s) => ({ text: s.txt, color: s.k === 'a' ? '#c8553d' : s.k === 'b-' ? '#2f7fc1' : '#7d4fc9' }))) : '<div class="fig-note">Chưa đi bước nào.</div>';
  } } });
  log.obj.position.set(0.2, 0.003, 2.42); ctx.add(log.obj, { pop: false });
  function paintLog() {
    log.draw((gg, Wc, Hc) => {
      gg.fillStyle = '#2a2d33'; gg.font = '800 28px "Be Vietnam Pro"'; gg.textAlign = 'left'; gg.textBaseline = 'middle';
      gg.fillText('Các bước đã đi', 30, 26);
      st.log.slice(-14).forEach((s, i) => {
        const col = Math.floor(i / 7), row = i % 7;
        gg.fillStyle = s.k === 'a' ? '#c8553d' : s.k === 'b-' ? '#2f7fc1' : '#7d4fc9';
        gg.font = '700 24px "JetBrains Mono"'; gg.fillText(s.txt, 30 + col * 640, 70 + row * 44);
      });
    }, st.log.map((s) => s.txt).join('|'));
  }
  function refresh() {
    placePawn();
    const nm = SYMS[st.Z] ?? '?';
    plate.set(st.A, st.Z, nm, st.Z === 82 && st.A === 206 ? 'chì-206 (bền)' : `${nm}-${st.A}`, `Z = ${st.Z} · N = ${st.A - st.Z}`);
    l1.show(`α: ${st.a} lần · β⁻: ${st.b} lần`); l2.show(st.bp ? `β⁺: ${st.bp} lần` : `${nm}-${st.A}`);
    paintLog();
  }
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  let busy = false;
  async function decay(k) {
    const nx = decayStep(k, { A: st.A, Z: st.Z });
    if (nx.Z < Z0 || nx.Z > Z1 || nx.A - nx.Z < N0 || nx.A - nx.Z > N1) { hnSfx.buzz(); status('Ra ngoài bàn cờ', 'Hạt nhân con nằm ngoài vùng bàn cờ; bấm "Làm lại".'); return false; }
    busy = true;
    try {
      const from = pawn.position.clone(), to = Vc(xN(nx.A - nx.Z), BY + 0.04, zZ(nx.Z));
      // hạt bắn ra
      const pt = k === 'a' ? ball(0.04, HN.alpha) : ball(0.025, k === 'b-' ? HN.betaM : HN.betaP);
      pt.position.copy(from).add(Vc(0, 0.2, 0)); ctx.add(pt, { pop: false });
      const fly = Vc(Math.random() - 0.5, 1.2, -0.6).normalize();
      hnSfx.whoosh(true); flash(ctx, ctx.group, from.clone().add(Vc(0, 0.18, 0)), { color: k === 'a' ? '#ff9a7a' : '#9ad0ff', size: 0.35, ms: 400 });
      ctx.tween(700, (q) => pt.position.copy(from).add(Vc(0, 0.2, 0)).addScaledVector(fly, q * 1.1)).then(() => ctx.remove(pt));
      // quân cờ nhảy
      await ctx.tween(520, (q) => { pawn.position.lerpVectors(from, to, q); pawn.position.y += Math.sin(q * Math.PI) * 0.25; }, (q) => q * q * (3 - 2 * q));
      if (ctx.alive) sfx.knock({ vol: 0.6 });
      // mũi tên dấu vết
      const ar = arrow(k === 'a' ? 0xc8553d : k === 'b-' ? 0x2f7fc1 : 0x7d4fc9, { r: 0.012, head: 0.05 });
      const a0 = from.clone().setY(BY + 0.07), a1 = to.clone().setY(BY + 0.07), d = a1.clone().sub(a0);
      ar.aim(a0.clone().addScaledVector(d, 0.18), d.clone().normalize(), d.length() * 0.64); pg.add(ar);
      const txt = `${SYMS[st.Z]}-${st.A} → ${SYMS[nx.Z]}-${nx.A} + ${k === 'a' ? 'α' : k === 'b-' ? 'β⁻' : 'β⁺'}`;
      st.Z = nx.Z; st.A = nx.A;
      if (k === 'a') st.a++; else if (k === 'b-') st.b++; else st.bp++;
      st.log.push({ k, txt });
      refresh();
      status(txt, k === 'a' ? 'α: số khối giảm 4, số proton giảm 2 → quân cờ đi chéo 2 ô về phía trước (Z − 2) và 2 ô sang trái (N − 2).' : k === 'b-' ? 'β⁻: một neutron biến thành proton → Z + 1, N − 1, A không đổi.' : 'β⁺: một proton biến thành neutron → Z − 1, N + 1, A không đổi.');
      if (st.Z === 82 && st.A === 206) {
        const c2 = chainCounts(238, 92, 206, 82);
        if (ctx.alive) sfx.beep({ f: 1050, vol: 0.45 });
        flash(ctx, ctx.group, to, { size: 0.8 });
        ctx.info('Tới Pb-206 (bền)', `Đếm trên bàn: <b>${st.a} lần α</b>, <b>${st.b} lần β⁻</b>. Tính nhanh: α = (238 − 206)/4 = ${c2.alpha}; Z còn 92 − 16 = 76 → β⁻ = 82 − 76 = ${c2.beta}.`);
      }
      return true;
    } finally { busy = false; }
  }
  function reset() { st.Z = 92; st.A = 238; st.step = 0; st.a = st.b = st.bp = 0; st.log = []; while (pg.children.length) pg.remove(pg.children[0]); refresh(); }
  async function nextReal() {
    const i = NODES.findIndex(([Z, A]) => Z === st.Z && A === st.A);
    if (i < 0 || i >= CHAIN.length) { status(st.Z === 82 && st.A === 206 ? 'Đã tới Pb-206 — hạt nhân bền' : 'Hạt nhân này không nằm trên chuỗi urani', st.Z === 82 && st.A === 206 ? 'Bấm "Làm lại" để đi lại từ đầu.' : 'Dùng các nút α / β⁻ / β⁺ để đi tự do, hoặc "Làm lại".'); return false; }
    return decay(CHAIN[i][0]);
  }
  ctx.controls([
    { label: ic('step', 'Bước tiếp (chuỗi urani)'), primary: true, onClick: () => { if (!busy) { shot(ctx, pawn.position.clone(), { zoom: 0.55, hold: 2500 }); nextReal(); } } },
    { label: ic('play', 'Chạy cả chuỗi'), onClick: async () => {
      if (busy) return; reset(); shot(ctx, Vc(BX, BY, BZ), { zoom: 0.8, hold: 0 });
      for (let i = 0; i < CHAIN.length && ctx.alive; i++) { await nextReal(); await ctx.sleep(380); }
      shot(ctx, Vc(BX, BY, BZ), { zoom: 0.9, hold: 2500 });
    } },
    { label: 'α', onClick: () => { if (!busy) decay('a'); } },
    { label: 'β⁻', onClick: () => { if (!busy) decay('b-'); } },
    { label: 'β⁺', onClick: () => { if (!busy) decay('b+'); } },
    { label: ic('erase', 'Làm lại'), onClick: () => { if (!busy) { reset(); sfx.tap({ vol: 0.5 }); status('Bắt đầu lại từ U-238', ''); } } },
  ]);
  ctx.runs.ra = async () => {
    if (busy) return; reset();
    // nhảy nhanh tới Ra-226 rồi phân rã α
    for (let i = 0; i < 5 && ctx.alive; i++) await nextReal();
    shot(ctx, pawn.position.clone(), { zoom: 0.5, hold: 4000 });
    await ctx.sleep(500); await decay('a');
    if (ctx.alive) ctx.info('Kiểm tra', 'Ra-226 (Z = 88) phóng xạ α → quân cờ đi chéo: Z = 86, A = 222 → <b>radon Rn-222</b>.');
  };
  wireShort(ctx.page);
  reset();
  status('Chuỗi phân rã của U-238', 'Quân cờ đứng ở U-238 (ô cam). Bấm "Bước tiếp" để đi theo chuỗi thật tới Pb-206 (ô xám, bền), hoặc tự bấm α / β⁻ / β⁺.');
}

export const page710 = {
  title: 'Biến đổi hạt nhân, chuỗi phân rã',
  caption: ['Hình 7.10. Bàn cờ N – Z và chuỗi phân rã U-238 → Pb-206', 'Bước tiếp; chạy cả chuỗi; tự bấm α, β⁻, β⁺'],
  html,
  scene,
};
