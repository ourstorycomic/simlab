// Chương 3 — Từ trường · trang 3.6: đo cảm ứng từ bằng "cân dòng điện" (Dạng 4).
// Khung dây đồng treo dưới một cân treo điện tử (lực kế số, hiện gam) gắn trên giá; cạnh dưới nằm ngang trong khe nam châm
// (cực N phía trước, S phía sau → B nằm ngang hướng ra sau). Dòng điện trong cạnh dưới chạy từ phải sang trái → F = I × B hướng XUỐNG
// → số chỉ của cân tăng đúng Δm = BIL/g. Đổi chiều dòng điện → số chỉ giảm. (Người dùng bỏ phần ghi bảng số liệu 2026-11-28.)
// Số liệu như ví dụ Dạng 4: m0 = 100,00 g, L = 5,0 cm, ở I = 2,0 A cân chỉ 100,48 g → B ≈ 0,047 T.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, balanceReading, bFromBalance, G } from './vl-core.js';
import { rangeCtl, shortAns, wireShort } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import {
  P, bench, rbox, disc, routeWire, flatText, readout, post, tipOf, dcSupply, standZ, arrow, lcdPlate, shot,
} from './mem-kit.js';

const DE = { m0: 100, L: 0.05, Imax: 2.5 };
DE.B = bFromBalance({ dm: 0.48, I: 2, L: DE.L });   // 0,04704 T — đúng số liệu ví dụ
const B0 = 0.07, CUR = 0xd9a441, FORCE = 0xc8553d, LINE = 0x2f5a9a;
const MX = -0.55, MZ = 0.1;                        // tâm khe nam châm
const FW = 0.6, YB = 0.31, YT = 1.38;              // khung: bề rộng (= L, 1 đơn vị ≈ 8,3 cm), cạnh dưới, cạnh trên
const ZCOL = MZ - 0.72;                            // trụ giá (gần khung: vật cao đặt sâu phía sau bị cắt đỉnh)
const ARMY = 1.85;                                 // thanh ngang của giá

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Muốn <b>đo</b> cảm ứng từ, ta đo chính lực từ lên một đoạn dây đã biết chiều dài và dòng điện: B = F/(IL).
Dụng cụ làm việc đó gọi là <b>cân dòng điện</b>.</p>

<h3>1. Nguyên tắc</h3>
<p>Treo một khung dây vào cân (hoặc lực kế) sao cho <b>cạnh dưới nằm ngang trong từ trường đều</b>, vuông góc với đường sức; các cạnh
còn lại ở ngoài vùng từ trường hoặc cho lực triệt tiêu nhau. Khi có dòng điện, lực từ lên cạnh dưới hướng thẳng đứng (lên hoặc xuống)
nên <b>số chỉ của cân thay đổi</b> đúng bằng lực đó.</p>
${keybox('Đo B bằng cân dòng điện', `
<p>Độ thay đổi số chỉ Δm (kg) ↔ lực từ: <b>F = Δm · g</b>.</p>
<div class="fx"><b>B = F / (I·L) = Δm·g / (I·L)</b></div>
<p>Đo nhiều lần với các I khác nhau → đồ thị <b>F theo I là đường thẳng qua gốc</b>, <b>độ dốc = B·L</b> → B = độ dốc / L.</p>
<p>Đổi chiều dòng điện → lực từ đổi chiều → số chỉ thay đổi <b>theo chiều ngược lại</b> (cùng độ lớn).</p>`)}

<h3>2. Ví dụ (Dạng 4)</h3>
<p>Khi chưa có dòng điện, cân chỉ <b>100,00 g</b>; cho dòng <b>2,0 A</b> chạy qua cạnh dưới (dài <b>5,0 cm</b>) của khung, cân chỉ
<b>100,48 g</b>. Lấy g = 9,8 m/s².</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>F = Δm·g = 0,48·10⁻³ · 9,8 ≈ 4,70·10⁻³ N</div>
<div>B = F/(IL) = 4,70·10⁻³ / (2,0 · 0,050) ≈ <b>0,047 T</b></div>
</div>
<p>Trên mô hình: bấm <b>Như đề</b> (I = 2,0 A) và theo dõi lực từ ở cạnh dưới khung rồi số chỉ trên màn hình cân; kéo thanh I để thấy Δm tỉ lệ với I.</p>

${predict({
  q: 'Đang ở I = 2,0 A, cân chỉ 100,48 g. Đổi chiều dòng điện (giữ nguyên độ lớn). Cân chỉ:',
  options: ['99,52 g', '100,48 g (không đổi)', '100,96 g', '100,00 g'],
  answer: 'a', run: 'doi',
  explain: 'Lực từ đổi chiều thành hướng lên, cùng độ lớn 4,70·10⁻³ N ↔ 0,48 g → cân chỉ 100,00 − 0,48 = 99,52 g.',
})}

${tf({
  stem: 'Cân dòng điện: cạnh dưới khung dài 5,0 cm nằm vuông góc với đường sức của từ trường đều; g = 9,8 m/s².',
  items: [
    { s: 'Số chỉ của cân tăng 0,48 g khi I = 2,0 A thì lực từ có độ lớn ≈ 4,7·10⁻³ N.', a: true, why: 'F = Δm·g = 0,48·10⁻³ · 9,8 ≈ 4,70·10⁻³ N.' },
    { s: 'Cảm ứng từ đo được ≈ 0,047 T.', a: true, why: 'B = F/(IL) = 4,70·10⁻³/(2,0·0,050) ≈ 0,047 T.' },
    { s: 'Tăng dòng điện lên 4,0 A thì số chỉ của cân là 100,96 g.', a: true, why: 'Δm tỉ lệ với I: 0,48 · 2 = 0,96 g → 100,96 g.' },
    { s: 'Đồ thị F theo I là đường thẳng có độ dốc bằng B.', a: false, why: 'Độ dốc bằng B·L; phải chia cho L mới ra B.' },
  ],
})}

${shortAns([
  { q: 'Một nhóm đo được: I = 1,0 A thì Δm = 0,30 g; I = 3,0 A thì Δm = 0,90 g; cạnh dưới dài 4,0 cm. Tính B (đơn vị mT, làm tròn đến hàng đơn vị).', a: 74, tol: 0.01, unit: 'mT',
    why: 'F/I = 0,30·10⁻³·9,8 / 1,0 = 2,94·10⁻³ N/A = B·L → B = 2,94·10⁻³ / 0,040 ≈ 0,0735 T ≈ 74 mT.' },
])}

${teacher(`<p>Trên mô hình cân treo điện tử (lực kế số) đo theo gam như cân thường. Cạnh dưới khung = 5,0 cm vừa bằng bề rộng má cực,
hai cạnh đứng có dòng điện ngược chiều nên lực từ (nằm ngang) lên chúng triệt tiêu nhau và không ảnh hưởng số chỉ.</p>
<p>Lỗi hay gặp: quên đổi gam → kilôgam, lấy Δm là số chỉ chứ không phải độ thay đổi, quên chia độ dốc cho L.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);

  // cả bộ thí nghiệm dựng trong nhóm `rig` (toạ độ cục bộ), xong mới phóng to S lần và đặt vào giữa bàn
  // (người dùng góp ý 2026-11-28: mô hình to hơn nhưng vẫn vừa khung hình). Cọc nối lấy toạ độ khi rig còn là phép đồng nhất.
  const S = 1.25, rig = new THREE.Group();
  const add = (o) => { rig.add(o); return o; };
  const toPage = (p) => p.clone().multiplyScalar(S).add(rig.position);

  // nam châm: đế thép + hai má cực trước (N) / sau (S)
  const base = add(rbox(0.78, 0.12, 0.98, 0.04, P.yoke)); base.position.set(MX, B0, MZ);
  const PH = 0.24;
  const pN = add(rbox(0.68, PH, 0.2, 0.04, P.npole)); pN.position.set(MX, B0 + 0.12, MZ + 0.36);
  const pS = add(rbox(0.68, PH, 0.2, 0.04, P.spole)); pS.position.set(MX, B0 + 0.12, MZ - 0.36);
  const tN = add(flatText('N', { h: 0.17 })); tN.position.set(MX, B0 + 0.12 + PH + 0.003, MZ + 0.36);
  const tS = add(flatText('S', { h: 0.17 })); tS.position.set(MX, B0 + 0.12 + PH + 0.003, MZ - 0.36);
  [-0.2, 0.2].forEach((dx) => { const a = add(arrow(LINE, { r: 0.012, head: 0.07 })); a.aim(V(MX + dx, B0 + 0.12 + PH * 0.25, MZ + 0.25), V(0, 0, -1), 0.5); });

  // giá + cân treo điện tử
  const st = add(standZ({ h: ARMY + 0.055 - B0, reach: MZ - ZCOL + 0.18 })); st.position.set(MX, B0, ZCOL);
  const hookRod = add(disc(0.012, ARMY - 1.84, P.steel, { seg: 10, crease: 0 })); hookRod.position.set(MX, 1.84, MZ);
  const scaleBox = add(rbox(0.4, 0.36, 0.22, 0.05, 0xd9d4c8)); scaleBox.position.set(MX, 1.48, MZ);
  const lcd = add(lcdPlate(0.32, 0.12)); lcd.position.set(MX, 1.72, MZ + 0.112);
  const lab = add(flatText('CÂN TREO · g', { h: 0.045, color: '#5a5e64', weight: 700 })); lab.rotation.x = 0; lab.position.set(MX, 1.57, MZ + 0.112);
  const hook = add(disc(0.012, 0.06, P.steel, { seg: 10, crease: 0 })); hook.position.set(MX, YT + 0.06, MZ);

  // khung dây: thanh ngang cách điện ở trên, khung đồng (2 cạnh đứng + cạnh dưới), hai đầu dây ra ở hai góc trên
  const bar = add(rbox(FW + 0.16, 0.06, 0.07, 0.02, P.bakelite)); bar.position.set(MX, YT, MZ);
  const frame = add(routeWire([V(MX + FW / 2, YT + 0.03, MZ), V(MX + FW / 2, YB, MZ), V(MX - FW / 2, YB, MZ), V(MX - FW / 2, YT + 0.03, MZ)], P.copper, { r: 0.016, rad: 0.04 }));
  const fDots = currentDots(frame.userData.curve, 14, CUR); add(fDots.obj);

  // khối hai cọc cạnh chân giá + nguồn
  const TBX = MX + 0.5;
  const tb = add(rbox(0.16, 0.05, 0.42, 0.02, P.bakelite)); tb.position.set(TBX, B0, ZCOL);
  const pFront = add(post(P.wireRed, 0.8)); pFront.position.set(TBX, B0 + 0.05, ZCOL + 0.1);
  const pBack = add(post(P.wireBlack, 0.8)); pBack.position.set(TBX, B0 + 0.05, ZCOL - 0.1);
  const sup = dcSupply(); add(sup.obj); sup.obj.position.set(0.8, B0, -0.66);
  const T = (o) => tipOf(o);
  rig.updateMatrixWorld(true);
  const tPF = T(pFront), tPB = T(pBack), tP = T(sup.plus), tM = T(sup.minus);
  const Y0 = B0 + 0.017, AY = ARMY, BASEY = B0 + 0.06 + 0.015;
  // dây đỏ: góc phải khung → dọc bên phải thanh ngang → xuống trụ phía trước → cọc trước
  const leadR = add(routeWire([
    V(MX + FW / 2, YT + 0.03, MZ), V(MX + FW / 2, YT + 0.18, MZ), V(MX + 0.07, AY - 0.04, MZ - 0.16), V(MX + 0.07, AY - 0.04, ZCOL + 0.05),
    V(MX + 0.055, BASEY, ZCOL + 0.05), V(MX + 0.27, BASEY, ZCOL + 0.05), V(MX + 0.33, Y0, ZCOL + 0.05), V(TBX - 0.15, Y0, ZCOL + 0.1),
    V(TBX - 0.045, tPF.y + 0.012, tPF.z), tPF], P.wireRed, { r: 0.013, rad: 0.07 }));
  // dây đen: góc trái khung → bên trái thanh ngang → vòng ra sau trụ → xuống trụ phía sau → cọc sau
  const leadL = add(routeWire([
    V(MX - FW / 2, YT + 0.03, MZ), V(MX - FW / 2, YT + 0.18, MZ), V(MX - 0.07, AY - 0.04, MZ - 0.16), V(MX - 0.07, AY - 0.04, ZCOL - 0.05),
    V(MX + 0.055, AY - 0.12, ZCOL - 0.05), V(MX + 0.055, BASEY, ZCOL - 0.05), V(MX + 0.27, BASEY, ZCOL - 0.05), V(MX + 0.33, Y0, ZCOL - 0.05),
    V(TBX - 0.15, Y0, ZCOL - 0.1), V(TBX - 0.045, tPB.y + 0.012, tPB.z), tPB], P.wireBlack, { r: 0.013, rad: 0.07 }));
  // nguồn → hai cọc: (+) đường trong → cọc trước, (−) đường ngoài → cọc sau (không bắt chéo)
  const out = (t, dz) => [t, V(t.x, t.y, t.z + 0.09), V(t.x, Y0, t.z + dz)];
  const wP = add(routeWire([...out(tP, 0.2), V(TBX + 0.2, Y0, tP.z + 0.2), V(TBX + 0.2, Y0, tPF.z), V(TBX + 0.045, tPF.y + 0.012, tPF.z), tPF], P.wireRed));
  const wM = add(routeWire([...out(tM, 0.12), V(TBX + 0.3, Y0, tM.z + 0.12), V(TBX + 0.3, Y0, tPB.z - 0.07), V(TBX, Y0, tPB.z - 0.07), V(TBX, tPB.y + 0.012, tPB.z - 0.03), tPB], P.wireBlack));
  const dots = [wP, leadR, leadL, wM].map((w) => { const d = currentDots(w.userData.curve, 9, CUR); add(d.obj); return d; });

  // lực từ lên cạnh dưới, chiều dòng điện, nhãn số
  const fArrow = add(arrow(FORCE, { r: 0.022, head: 0.11 }));
  const iArrow = add(arrow(CUR, { r: 0.015, head: 0.08 }));
  const rF = readout('F = 0,00 mN', V(MX + 0.95, 0.75, MZ + 0.75), V(MX + 0.1, YB, MZ + 0.1), { color: '#c8553d', minChars: 11, h: 0.12 });
  add(rF.obj);

  rig.scale.setScalar(S);
  rig.position.set(-0.2, B0 * (1 - S), 0.55);
  ctx.add(rig);

  /* ---------- trạng thái ---------- */
  let I = 0, sign = 1, busy = false;
  const reading = () => balanceReading({ m0: DE.m0, B: DE.B, L: DE.L }, I, sign);
  function update() {
    const m = reading(), F = (Math.abs(m - DE.m0) * 1e-3 * G);
    lcd.show(`${m.toFixed(2)} g`);
    sup.screen.show(`${(I * sign).toFixed(1)} A`);
    rF.set(`F = ${fix(F * 1000, 2)} mN`);
    const live = I > 0.001;
    dots.forEach((d) => d.set(live)); fDots.set(live);
    // cạnh dưới: dòng chạy phải → trái khi sign = +1 → F = I × B hướng xuống
    const down = sign > 0, fLen = live ? 0.12 + F * 30 : 0;
    // (vẽ phía TRÊN cạnh dưới: hướng xuống thì mũi nhọn chạm cạnh — nếu vẽ xuống dưới thì má cực N phía trước che mất)
    fArrow.aim(V(MX - 0.22, down ? YB + 0.05 + fLen : YB + 0.05, MZ), V(0, down ? -1 : 1, 0), fLen);
    iArrow.aim(V(MX + 0.15 * sign, YB + 0.06, MZ), V(-sign, 0, 0), live ? 0.3 : 0);
  }
  function statusNow() {
    const m = reading(), dm = m - DE.m0;
    if (I < 0.001) { ctx.status('<div class="st-op">I = 0 — cân chỉ 100,00 g (trọng lượng khung)</div>Bấm "Như đề" hoặc kéo thanh I để cho dòng điện chạy qua khung.'); return; }
    ctx.status(`<div class="st-op">I = ${fix(I, 1)} A → cân chỉ ${fix(m, 2)} g (Δm = ${dm > 0 ? '+' : '−'}${fix(Math.abs(dm), 2)} g)</div>
      F = |Δm|·g = ${fix(Math.abs(dm), 2)}·10⁻³ · 9,8 = ${fix(Math.abs(dm) * 9.8, 2)}·10⁻³ N, lực từ hướng ${sign > 0 ? '<b>xuống</b>' : '<b>lên</b>'}.
      B = F/(IL) = ${fix(bFromBalance({ dm: Math.abs(dm), I, L: DE.L }), 3)} T.`);
  }
  const soundReading = () => sfx.pitchOf(0.5 + (reading() - DE.m0) / (2 * (balanceReading(DE, DE.Imax, 1) - DE.m0)), { vol: 0.5 });
  function setI(v) { I = Math.round(v * 10) / 10; update(); statusNow(); }
  // cảnh quay: nhìn cạnh dưới trong khe (lực từ) rồi lia lên màn hình cân (số chỉ)
  async function film() {
    shot(ctx, toPage(V(MX, YB + 0.1, MZ)), { zoom: 0.42, hold: 0 });
    await ctx.sleep(1500);
    shot(ctx, toPage(V(MX, 1.6, MZ)), { zoom: 0.42, hold: 2600 });
  }
  async function reverse() {
    if (busy) return; busy = true;
    await sup.flip(ctx);
    if (!ctx.alive) return;
    sfx.click({ vol: 0.45 });
    sign = -sign; update(); statusNow(); busy = false;
    if (I > 0) { soundReading(); film(); }
  }
  async function goI(t) {
    if (busy) return; busy = true;
    film();
    const from = I;
    await ctx.tween(1200, (k) => { I = Math.round((from + (t - from) * k) * 10) / 10; update(); });
    setI(t); slider.set(t); busy = false;
    if (ctx.alive) soundReading();
  }
  ctx.runs.doi = async () => {
    if (sign < 0) await reverse();
    await goI(2);
    await ctx.sleep(1800);
    if (!ctx.alive) return;
    await reverse();
    ctx.info('Kiểm tra', 'Dòng điện đổi chiều → lực từ hướng lên → cân chỉ 99,52 g (giảm đúng 0,48 g).');
  };

  ctx.onFrame((dt) => {
    const sp = 0.5 * sign;
    dots[0].update(dt, sp); dots[1].update(dt, -sp); dots[2].update(dt, sp); dots[3].update(dt, -sp); fDots.update(dt, sp);
  });

  const slider = rangeCtl({ label: 'I', min: 0, max: DE.Imax, step: 0.1, value: 0, unit: 'A', show: (v) => fix(v, 1), onInput: (v) => setI(v) });
  slider.addEventListener('change', () => { soundReading(); });
  ctx.controls([
    { label: ic('play', 'Như đề: I = 2,0 A'), primary: true, onClick: () => goI(2) },
    { label: ic('swap', 'Đổi chiều dòng điện'), onClick: reverse },
    slider,
  ]);
  wireShort(ctx.page);
  update(); statusNow();
}

export const page36 = {
  title: 'Đo cảm ứng từ – cân dòng điện',
  caption: ['Hình 3.6. Cân dòng điện: khung dây treo dưới cân điện tử', 'Bấm Như đề hoặc kéo I; đổi chiều dòng điện để số chỉ giảm'],
  html,
  scene,
};
