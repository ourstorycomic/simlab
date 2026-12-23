// Chương 7 · trang 7.3: khối lượng – năng lượng hạt nhân: 1 u, E = mc², độ hụt khối Δm, năng lượng liên kết W, năng lượng liên kết riêng ε (Dạng 3).
// Mô hình: cân đĩa lớn ở giữa — đĩa TRÁI: các nucleon riêng rẽ (Z proton + N neutron để rời nhau), đĩa PHẢI: hạt nhân đã ghép.
// Cân lệch về bên trái (tổng khối lượng nucleon lớn hơn khối lượng hạt nhân — độ lệch đã phóng đại để nhìn thấy).
// Ống năng lượng bên phải chứa đúng W_lk: "Tách hạt nhân" → năng lượng chảy (chấm vàng) từ ống vào hạt nhân, hạt nhân rời ra → cân thăng bằng;
// "Ghép lại" → nucleon hút vào nhau, loé sáng, năng lượng chảy ngược về ống, cân lệch trở lại. Hộp màn hình đọc Δm, W, ε (số từ vl-core).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, NUCLIDES, massDefect, bindingE, bindingPerA, MU_P, MU_N } from './vl-core.js';
import { shortAns, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { bench, readout, shot } from './mem-kit.js';
import { currentDots } from './vl-lab.js';
import { HN, nucleus, beamBalance, energyTube, displayBox, hnSfx, flash, nucH, nucBadge, photon } from './hn-kit.js';

const B0 = 0.07;
const BAL = new THREE.Vector3(-0.55, B0, 0.1);
const LIST = ['He-4', 'H-2', 'C-12', 'O-16', 'Fe-56', 'U-235'];
const GAIN = 18;                                        // phóng đại độ nghiêng của cân

const html = `
<p class="lead">Đặt các proton, neutron rời nhau lên một đĩa cân, đặt hạt nhân ghép từ đúng chừng ấy hạt lên đĩa kia: cân <b>không</b> thăng bằng! Hạt nhân nhẹ hơn tổng các nucleon tạo nên nó.</p>

<h3>1. Đơn vị khối lượng nguyên tử và hệ thức Einstein</h3>
<ul>
  <li>1 u = 1/12 khối lượng nguyên tử ${nucH(12, 6, 'C')} ≈ 1,66054·10⁻²⁷ kg.</li>
  <li>Vật có khối lượng m thì có năng lượng <b>E = mc²</b>. Đổi nhanh: <b>1 u·c² ≈ 931,5 MeV</b>; 1 MeV = 1,6·10⁻¹³ J.</li>
  <li>m<sub>p</sub> ≈ 1,00728 u; m<sub>n</sub> ≈ 1,00866 u.</li>
</ul>

<h3>2. Độ hụt khối và năng lượng liên kết</h3>
${keybox('Công thức', `
<div class="fx"><b>Δm = Z·m<sub>p</sub> + (A − Z)·m<sub>n</sub> − m<sub>X</sub></b></div>
<div class="fx"><b>W<sub>lk</sub> = Δm·c²</b><b>ε = W<sub>lk</sub>/A</b></div>
<span class="fx-note">Δm theo u → nhân 931,5 ra MeV; ε tính bằng MeV/nucleon</span>`)}
<ul>
  <li><b>Độ hụt khối Δm</b>: hạt nhân <b>nhẹ hơn</b> tổng khối lượng các nucleon riêng rẽ.</li>
  <li><b>Năng lượng liên kết W<sub>lk</sub></b>: năng lượng tối thiểu cần để <b>tách</b> hạt nhân thành các nucleon riêng rẽ; cũng là năng lượng <b>toả ra</b> khi các nucleon kết hợp thành hạt nhân.</li>
  <li><b>Năng lượng liên kết riêng ε</b> = W<sub>lk</sub>/A: đặc trưng cho <b>độ bền</b> hạt nhân. ε càng lớn, hạt nhân càng bền.</li>
</ul>
<p><b>Vì sao hạt nhân nhẹ hơn?</b> Khi các nucleon kết hợp, một phần năng lượng (ứng với khối lượng Δm) toả ra ngoài. Muốn tách chúng ra phải trả lại đúng năng lượng đó.</p>

<h3>3. Ví dụ (Dạng 3)</h3>
<p>Hạt nhân ${nucH(4, 2, 'He')} có khối lượng 4,0015 u. Tính năng lượng liên kết và năng lượng liên kết riêng.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Δm = 2·1,00728 + 2·1,00866 − 4,0015 = 0,03038 u</div>
<div>W<sub>lk</sub> = 0,03038·931,5 ≈ <b>28,3 MeV</b></div>
<div>ε = 28,3/4 ≈ <b>7,07 MeV/nucleon</b></div>
</div>
<p><b>Bẫy hay gặp:</b> "hạt nhân có năng lượng liên kết lớn hơn thì bền hơn" — chưa chắc; phải so <b>năng lượng liên kết riêng</b> ε (trang sau).</p>

${predict({
  q: `Tách hạt nhân ${nucH(4, 2, 'He')} thành 2 proton và 2 neutron riêng rẽ. So với khối lượng hạt nhân, tổng khối lượng 4 hạt sau khi tách`,
  options: ['lớn hơn', 'nhỏ hơn', 'bằng nhau', 'không so sánh được'],
  answer: 'a', run: 'tach',
  explain: 'Phải cấp năng lượng W = 28,3 MeV để tách; năng lượng đó trở thành khối lượng Δm = 0,03038 u. Các nucleon rời nặng hơn hạt nhân.',
})}

${tf({
  stem: `Cho m<sub>p</sub> = 1,00728 u, m<sub>n</sub> = 1,00866 u, 1 u·c² = 931,5 MeV. Hạt nhân ${nucH(2, 1, 'H')} (deuterium) có khối lượng 2,0136 u.`,
  items: [
    { s: 'Hạt nhân deuterium gồm 1 proton và 1 neutron.', a: true, why: 'Z = 1, A = 2 → N = 1.' },
    { s: 'Độ hụt khối của hạt nhân deuterium là 0,00234 u.', a: true, why: 'Δm = 1,00728 + 1,00866 − 2,0136 = 0,00234 u.' },
    { s: 'Năng lượng liên kết của deuterium xấp xỉ 2,18 MeV/nucleon.', a: false, why: 'W = 0,00234·931,5 ≈ 2,18 MeV là năng lượng liên kết (của cả hạt nhân); năng lượng liên kết riêng là 2,18/2 ≈ 1,09 MeV/nucleon.' },
    { s: 'Khối lượng của hạt nhân deuterium lớn hơn tổng khối lượng một proton và một neutron.', a: false, why: 'Hạt nhân luôn nhẹ hơn tổng khối lượng các nucleon riêng rẽ (độ hụt khối dương).' },
  ],
})}

${shortAns([
  { q: `Tính năng lượng liên kết (MeV) của hạt nhân ${nucH(2, 1, 'H')} có khối lượng 2,0136 u (m<sub>p</sub> = 1,00728 u, m<sub>n</sub> = 1,00866 u, 1 u·c² = 931,5 MeV). Làm tròn đến hai chữ số thập phân.`, a: 2.18, tol: 0.005, unit: 'MeV', why: 'Δm = 0,00234 u → W = 0,00234·931,5 ≈ 2,18 MeV.' },
  { q: `Hạt nhân ${nucH(16, 8, 'O')} có khối lượng 15,9905 u. Tính năng lượng liên kết riêng (MeV/nucleon), làm tròn đến hai chữ số thập phân.`, a: 7.98, tol: 0.003, unit: 'MeV/nucleon', why: 'Δm = 8·1,00728 + 8·1,00866 − 15,9905 = 0,13702 u → W ≈ 127,6 MeV → ε = 127,6/16 ≈ 7,98 MeV/nucleon.' },
])}

${teacher(`<p>Độ nghiêng của cân đã phóng đại khoảng 18 lần (thật ra Δm chỉ cỡ 1 % khối lượng). Số trên màn hình lấy từ bảng khối lượng hạt nhân tham khảo (He-4, D theo đúng số của đề).
Hoạt cảnh nhấn mạnh hai chiều của cùng một năng lượng: cần cấp W để tách, và W toả ra khi ghép.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);

  /* ---------- cân đĩa ---------- */
  const bal = beamBalance({ arm: 1.1, H: 1.25, panR: 0.46, hang: 0.55, base: 1.15 }); bal.obj.position.copy(BAL); ctx.add(bal.obj);
  const left = nucleus({ Z: 2, N: 2, r: 0.05 }), right = nucleus({ Z: 2, N: 2, r: 0.05 });
  bal.panL.add(left.obj); bal.panR.add(right.obj);

  /* ---------- ống năng lượng + đường chảy ---------- */
  const tubeE = energyTube({ h: 1.0, r: 0.09, title: 'W' }); tubeE.position.set(1.55, B0, -0.45); ctx.add(tubeE);
  const tubeLab = nucBadge({ h: 0.16 }); void tubeLab;
  let flowCurve = null, dots = null;
  function buildFlow() {
    if (dots) { ctx.remove(dots.obj); dots = null; }
    const pr = bal.panR.getWorldPosition(new THREE.Vector3()); ctx.group.worldToLocal(pr);
    const top = Vc(1.55, B0 + 1.12, -0.45), aim = pr.clone().add(Vc(0, right.R + 0.25, 0));
    flowCurve = new THREE.CatmullRomCurve3([top, Vc(1.2, B0 + 1.45, -0.25), aim.clone().add(Vc(0.25, 0.3, 0)), aim]);
    dots = currentDots(flowCurve, 10, HN.energy); ctx.add(dots.obj, { pop: false });
  }

  /* ---------- hộp màn hình ---------- */
  const box = displayBox({ title: 'ĐỘ HỤT KHỐI · NĂNG LƯỢNG LIÊN KẾT', w: 1.25, rows: 3 }); box.obj.position.set(1.75, B0, 0.95); ctx.add(box.obj);
  const [l1, l2, l3] = box.lcds;
  // nhãn tổng khối lượng trên hai đĩa
  const rL = readout('4,03188 u', Vc(0, 0, 0), null, { minChars: 9, h: 0.13 }); ctx.add(rL.obj, { pop: false });
  const rR = readout('4,00150 u', Vc(0, 0, 0), null, { minChars: 9, h: 0.13, color: '#2f5a9a' }); ctx.add(rR.obj, { pop: false });
  const badge = nucBadge({ h: 0.3 }); badge.position.set(BAL.x, B0 + 1.72, BAL.z); ctx.add(badge, { pop: false });

  /* ---------- trạng thái ---------- */
  let id = 'He-4', apart = false, busy = false;
  const nd = () => NUCLIDES[id];
  const rOf = (A) => Math.min(0.072, 0.34 / (1 + 1.82 * Math.cbrt(A * 0.74)));
  const sumM = () => nd().Z * MU_P + (nd().A - nd().Z) * MU_N;
  const tiltFor = (sep) => (sep ? 0 : Math.min(0.2, (GAIN * massDefect(nd().Z, nd().A, nd().m)) / sumM()));
  const spreadFor = () => (nd().A > 100 ? 1.5 : 1.75);
  function setup() {
    const n = nd(), r = rOf(n.A);
    [left, right].forEach((x) => { x.setR(r); x.set(n.Z, n.A - n.Z); });
    left.setSpread(spreadFor()); right.setSpread(apart ? spreadFor() : 1);
    placeOnPans();
    bal.setTilt(tiltFor(apart));
    const W = bindingE(n.Z, n.A, n.m), e = bindingPerA(n.Z, n.A, n.m), dm = massDefect(n.Z, n.A, n.m);
    l1.show(`Δm = ${fix(dm, 5)} u`); l2.show(`W = ${fix(W, W > 100 ? 0 : 1)} MeV`); l3.show(`ε = ${fix(e, 2)} MeV/nu`);
    badge.set(n.A, n.Z, n.sym, n.A === 2 ? 'deuterium' : n.name);
    rL.set(`${fix(sumM(), 5)} u`); rR.set(`${fix(apart ? sumM() : n.m, 5)} u`);
    tubeE.set(apart ? 0 : 0.92);
  }
  function placeOnPans() {
    left.obj.position.y = left.R * 0.9; right.obj.position.y = right.R * 0.9;
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    bal.update(dt);
    const pl = bal.panL.position.clone().add(bal.obj.position), pr = bal.panR.position.clone().add(bal.obj.position);
    rL.at(pl.clone().add(Vc(-0.1, 0.95, 0.35))); rR.at(pr.clone().add(Vc(0.1, 0.95, 0.35)));
    if (dots) dots.update(dt, dots.__dir || 0.9);
    left.obj.rotation.y += dt * 0.2; right.obj.rotation.y += dt * 0.2;
  });
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function describe() {
    const n = nd(), W = bindingE(n.Z, n.A, n.m);
    status(apart ? `Đã tách: hai đĩa bằng nhau (${fix(sumM(), 5)} u)` : `${n.sym}-${n.A}: các nucleon rời nặng hơn hạt nhân ${fix(massDefect(n.Z, n.A, n.m), 5)} u`,
      apart ? `Năng lượng ${fix(W, 1)} MeV đã cấp vào trở thành khối lượng Δm. Bấm "Ghép lại" để xem năng lượng toả ra.` : `Độ hụt khối Δm ứng với năng lượng liên kết W = Δm·931,5 = ${fix(W, 1)} MeV. Bấm "Tách hạt nhân" để cấp đúng chừng ấy năng lượng.`);
  }

  async function split() {
    const n = nd(); busy = true;
    try {
      buildFlow(); dots.__dir = 0.9; dots.set(true);
      shot(ctx, BAL.clone().add(Vc(0.9, 0.9, 0)), { zoom: 0.5, hold: 5200 });
      status(`Cấp năng lượng W = ${fix(bindingE(n.Z, n.A, n.m), 1)} MeV vào hạt nhân…`, 'Năng lượng (chấm vàng) chảy từ ống vào hạt nhân trên đĩa phải.');
      await ctx.tween(1800, (k) => tubeE.set(0.92 * (1 - k)));
      if (ctx.alive) sfx.pitchOf(bindingE(n.Z, n.A, n.m) / 1800, { vol: 0.6 });
      dots.set(false);
      for (let i = 0; i < 24; i++) { right.wobble(0.2 + i * 0.03); await ctx.sleep(30); if (!ctx.alive) return; }
      right.wobble(0);
      hnSfx.pop(0.6);
      await ctx.tween(700, (k) => right.setSpread(1 + (spreadFor() - 1) * k), (k) => 1 - (1 - k) ** 3);
      apart = true; placeOnPans();
      bal.setTilt(0); hnSfx.clunk();
      rR.set(`${fix(sumM(), 5)} u`);
      describe(); btn.innerHTML = ic('merge', 'Ghép lại');
    } finally { busy = false; }
  }
  async function join() {
    const n = nd(); busy = true;
    try {
      shot(ctx, BAL.clone().add(Vc(0.9, 0.9, 0)), { zoom: 0.5, hold: 5200 });
      await ctx.tween(650, (k) => right.setSpread(spreadFor() - (spreadFor() - 1) * k), (k) => k * k);
      apart = false; placeOnPans();
      const pr = bal.panR.getWorldPosition(new THREE.Vector3()); ctx.group.worldToLocal(pr);
      flash(ctx, ctx.group, pr.clone().add(Vc(0, right.R, 0)), { color: '#ffd27a', size: 1.2, ms: 900 });
      hnSfx.fuse();
      // vài bó sóng γ bay ra = năng lượng toả ra
      for (let i = 0; i < 3; i++) {
        const ph = photon(HN.gamma, { len: 0.3 }); const a = 0.6 + i * 0.9; ph.position.copy(pr).add(Vc(0, right.R, 0)); ph.rotation.y = a; ctx.add(ph, { pop: false });
        const dir = Vc(Math.cos(a), 0.35, -Math.sin(a)).normalize();
        ctx.tween(900, (k) => { ph.position.copy(pr).add(Vc(0, right.R, 0)).addScaledVector(dir, k * 1.4); }).then(() => ctx.remove(ph));
      }
      buildFlow(); dots.__dir = -0.9; dots.set(true);
      bal.setTilt(tiltFor(false)); hnSfx.clunk();
      rR.set(`${fix(n.m, 5)} u`);
      await ctx.tween(1600, (k) => tubeE.set(0.92 * k));
      if (ctx.alive) sfx.pitchOf(bindingE(n.Z, n.A, n.m) / 1800, { vol: 0.6 });
      dots.set(false);
      status(`Ghép lại: toả ra ${fix(bindingE(n.Z, n.A, n.m), 1)} MeV, khối lượng giảm ${fix(massDefect(n.Z, n.A, n.m), 5)} u`, 'Năng lượng toả ra khi các nucleon kết hợp đúng bằng năng lượng liên kết; cân lại lệch về phía các nucleon rời.');
      btn.innerHTML = ic('split', 'Tách hạt nhân');
    } finally { busy = false; }
  }
  async function pick(newId) {
    if (busy) return; busy = true;
    try {
      await ctx.tween(250, (k) => { left.obj.scale.setScalar(Math.max(0.001, 1 - k)); right.obj.scale.setScalar(Math.max(0.001, 1 - k)); });
      id = newId; apart = false; setup();
      await ctx.tween(380, (k) => { left.obj.scale.setScalar(Math.max(0.001, k)); right.obj.scale.setScalar(Math.max(0.001, k)); }, (k) => 1 - (1 - k) ** 3);
      if (ctx.alive) sfx.appear({ vol: 0.55 }); btn.innerHTML = ic('split', 'Tách hạt nhân'); describe();
    } finally { busy = false; }
  }
  let btn;
  const btns = ctx.controls([
    { label: ic('target', 'Như đề: He-4'), primary: true, onClick: async () => {
      if (busy) return; await pick('He-4');
      shot(ctx, BAL.clone().add(Vc(0.9, 0.6, 0.3)), { zoom: 0.5, hold: 4500 });
      ctx.info('Như đề (Dạng 3)', 'Đĩa trái: 2 p + 2 n rời = 2·1,00728 + 2·1,00866 = 4,03188 u; đĩa phải: hạt nhân He 4,0015 u.<br>Δm = <b>0,03038 u</b> → W = 0,03038·931,5 ≈ <b>28,3 MeV</b> → ε = 28,3/4 ≈ <b>7,07 MeV/nucleon</b>.');
    } },
    { label: ic('split', 'Tách hạt nhân'), onClick: () => { if (busy) return; apart ? join() : split(); } },
    { label: ic('swap', 'Hạt nhân khác'), onClick: () => pick(LIST[(LIST.indexOf(id) + 1) % LIST.length]) },
  ]);
  btn = btns[1];
  ctx.runs.tach = async () => {
    if (busy) return;
    if (id !== 'He-4') await pick('He-4');
    if (apart) await join();
    await split();
    if (ctx.alive) ctx.info('Kiểm tra', 'Sau khi tách, đĩa phải nặng lên đúng bằng đĩa trái: <b>4,03188 u > 4,0015 u</b>. Năng lượng 28,3 MeV cấp vào đã chuyển thành khối lượng Δm = 0,03038 u.');
  };
  wireShort(ctx.page);
  setup(); bal.setTilt(tiltFor(false), true);
  describe();
}

export const page73 = {
  title: 'Độ hụt khối, năng lượng liên kết',
  caption: ['Hình 7.3. Cân các nucleon rời và hạt nhân đã ghép', 'Tách / ghép hạt nhân; Như đề He-4; đổi hạt nhân'],
  html,
  scene,
};
