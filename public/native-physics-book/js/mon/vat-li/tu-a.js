// Chương 3 — Từ trường · trang 3.1: từ trường, đường sức từ, từ phổ.
// Phong cách "minh hoạ mềm" (mem-kit.js): bàn thí nghiệm xám than, tấm bìa trắng, nam châm đỏ/xanh bo góc,
// la bàn vỏ đồng thau, mạt sắt rắc rồi gõ nhẹ cho xếp hàng theo đường sức.
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { ic } from './icons.js';
import { P, bench, rbox, barMagnet, uMagnet, compass, filings, softTube, solid, flatText, tagPill, shot } from './mem-kit.js';

const LINE = 0x2f5a9a;          // màu đường sức (xanh mực)
const CARD = { w: 3.5, d: 2.4 };
const CX = 0, CZ = 0.5, SC = 1.3; // tâm tấm bìa trên trang phải, tỉ lệ phóng cả bộ thí nghiệm

/* ---------- Mô hình từ trường (2D trên mặt bìa): mỗi cực = vài "điểm từ tích" trải trên mặt cực ---------- */
const MODES = {
  bar: {
    name: 'Nam châm thẳng',
    poles: [...[-0.09, -0.03, 0.03, 0.09].map((z) => ({ x: 0.56, z, q: 0.25 })), ...[-0.09, -0.03, 0.03, 0.09].map((z) => ({ x: -0.56, z, q: -0.25 }))],
    inside: (x, z, m = 0) => Math.abs(x) < 0.6 + m && Math.abs(z) < 0.13 + m,
    // mỗi hạt giống: [x, z, cách lần] — 'both' lần hai chiều từ điểm trên trung trực (ra từ N, vào S); 'fwd'/'back' cho đường trục chạy ra mép bìa
    seeds: [[0, 0.24, 'both'], [0, -0.24, 'both'], [0, 0.42, 'both'], [0, -0.42, 'both'], [0, 0.62, 'both'], [0, -0.62, 'both'], [0, 0.85, 'both'], [0, -0.85, 'both'], [0.63, 0, 'fwd'], [-0.63, 0, 'back']],
    probeLine: 2,
    compasses: Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + 0.31; return [1.12 * Math.cos(a), 0.68 * Math.sin(a)]; }),
  },
  u: {
    name: 'Nam châm chữ U',
    poles: [
      ...[0.29, 0.35, 0.41, 0.47].map((z) => ({ x: 0.42, z, q: 0.25 })),
      ...[-0.29, -0.35, -0.41, -0.47].map((z) => ({ x: 0.42, z, q: -0.25 })),
    ],
    inside: (x, z, m = 0) => (Math.abs(x) < 0.47 + m && Math.abs(Math.abs(z) - 0.37) < 0.13 + m) || (x > -0.72 - m && x < -0.42 + m && Math.abs(z) < 0.62 + m),
    seeds: [[0.05, 0, 'both'], [0.22, 0, 'both'], [0.38, 0, 'both'], [0.56, 0, 'both'], [0.72, 0, 'both'], [0.92, 0, 'both'], [1.15, 0, 'both'], [1.42, 0, 'both']],
    probeLine: 2,
    compasses: [[-0.2, 0], [0.12, 0], [0.42, 0.0], [1.0, 0.2], [1.0, -0.25], [0.6, 0.85], [0.6, -0.85], [-0.4, 0.9], [-0.4, -0.9], [-1.1, 0]],
  },
};
function field(mode, x, z) {
  let bx = 0, bz = 0;
  for (const p of MODES[mode].poles) {
    const dx = x - p.x, dz = z - p.z, r2 = dx * dx + dz * dz + 0.0009, k = p.q / (r2 * Math.sqrt(r2));
    bx += k * dx; bz += k * dz;
  }
  return [bx, bz];
}
const onCard = (x, z, m = 0.04) => Math.abs(x) < CARD.w / 2 - m && Math.abs(z) < CARD.d / 2 - m;
/** Đường sức đi ra từ điểm (x, z) theo chiều B cho tới khi vào lại nam châm / ra khỏi bìa. */
function trace(mode, x, z, sg = 1) {
  const pts = [[x, z]], h = 0.018;
  for (let i = 0; i < 700; i++) {
    const [ax, az] = field(mode, x, z).map((v) => v * sg), la = Math.hypot(ax, az) || 1;
    const mx = x + (ax / la) * h * 0.5, mz = z + (az / la) * h * 0.5;
    const [bx, bz] = field(mode, mx, mz).map((v) => v * sg), lb = Math.hypot(bx, bz) || 1;
    x += (bx / lb) * h; z += (bz / lb) * h;
    if (!onCard(x, z, 0.06)) break;
    pts.push([x, z]);
    if (i > 3 && MODES[mode].inside(x, z, 0.005)) break;
  }
  return pts;
}
/** Đường sức trọn: lần ngược về cực N rồi xuôi tới cực S; trả { pts (theo chiều B), mid (chỉ số điểm hạt giống) }. */
function fullLine(mode, x, z, how) {
  if (how === 'fwd') return { pts: trace(mode, x, z), mid: 6 };
  if (how === 'back') { const b = trace(mode, x, z, -1).reverse(); return { pts: b, mid: b.length - 7 }; }
  const back = trace(mode, x, z, -1).reverse(), fwd = trace(mode, x, z);
  return { pts: back.concat(fwd.slice(1)), mid: back.length - 1 };
}

/* ---------- Trang chữ ---------- */
const html = `
<p class="lead">Rắc mạt sắt lên tấm bìa đặt trên nam châm rồi gõ nhẹ: các mẩu sắt tự xếp thành những đường cong nối hai cực.
Hình ảnh đó gọi là <b>từ phổ</b>, và nó cho ta "nhìn thấy" từ trường.</p>

<h3>1. Từ trường</h3>
<p><b>Từ trường</b> là trường lực tồn tại xung quanh <b>nam châm</b> và <b>dòng điện</b> (điện tích chuyển động).
Biểu hiện: tác dụng <b>lực từ</b> lên nam châm hoặc dòng điện khác đặt trong nó.</p>
${keybox('Quy ước hướng của từ trường', `
<p>Đặt một <b>nam châm thử</b> (kim la bàn) tại điểm cần xét. Khi kim nằm cân bằng, hướng của từ trường tại điểm đó là hướng
<b>Nam → Bắc</b> của kim (từ đầu xanh S sang đầu đỏ N trong mô hình).</p>`)}
<p>Trái Đất cũng có từ trường: cực Bắc địa lí nằm gần cực <b>Nam</b> từ của Trái Đất, vì vậy cực Bắc của kim la bàn chỉ về phía Bắc.</p>

<h3>2. Đường sức từ</h3>
<p>Là những đường vẽ sao cho <b>tiếp tuyến</b> tại mỗi điểm trùng với phương của từ trường, chiều là chiều của từ trường tại điểm đó.
Bấm vào tấm bìa để đặt la bàn thử: kim luôn nằm dọc theo đường sức đi qua chỗ đặt.</p>
${keybox('Bốn tính chất của đường sức từ', `
<ul>
  <li>Qua mỗi điểm chỉ vẽ được <b>một</b> đường sức — các đường sức <b>không cắt nhau</b>.</li>
  <li>Đường sức từ là những <b>đường cong khép kín</b> (hoặc vô hạn hai đầu).</li>
  <li>Bên ngoài nam châm, đường sức đi <b>ra từ cực Bắc (N), vào cực Nam (S)</b>; bên trong nam châm thì đi từ S sang N cho khép kín.</li>
  <li>Chỗ từ trường mạnh vẽ đường sức <b>mau</b>, chỗ yếu vẽ <b>thưa</b> (mạt sắt dày đặc ở hai đầu cực).</li>
</ul>`)}
<p><b>Từ trường đều</b> có đường sức song song, cùng chiều, cách đều nhau; cảm ứng từ như nhau tại mọi điểm.
Ví dụ: <b>khe giữa hai nhánh nam châm chữ U</b> — chọn nam châm chữ U và xem ba la bàn trong khe chỉ cùng một hướng.</p>

${predict({
  q: 'Đặt la bàn thử trên trục của nam châm thẳng, ngay phía ngoài đầu cực N. Cực Bắc (đầu đỏ) của kim chỉ về đâu?',
  options: ['Hướng vào cực N của nam châm', 'Hướng ra xa nam châm, dọc theo trục', 'Vuông góc với trục nam châm', 'Không xác định, kim quay tròn'],
  answer: 'b', run: 'dat',
  explain: 'Bên ngoài nam châm, đường sức đi ra từ cực N. Kim la bàn nằm dọc đường sức, cực Bắc của kim chỉ theo chiều đường sức → hướng ra xa nam châm. (Hai cực khác tên hút nhau: cực S xanh của kim quay về phía cực N của nam châm.)',
})}

${tf({
  stem: 'Về từ trường và đường sức từ của một nam châm thẳng:',
  items: [
    { s: 'Bên ngoài nam châm, đường sức từ đi ra từ cực Bắc và đi vào cực Nam.', a: true, why: 'Đúng quy ước; nhìn chiều mũi tên trên các đường sức của mô hình.' },
    { s: 'Bên trong nam châm, đường sức từ cũng đi từ cực N sang cực S.', a: false, why: 'Đường sức khép kín nên bên trong nam châm chúng đi từ S sang N.' },
    { s: 'Hai đường sức từ có thể cắt nhau tại điểm có từ trường rất mạnh.', a: false, why: 'Nếu cắt nhau thì tại giao điểm từ trường có hai hướng — vô lí. Qua mỗi điểm chỉ có một đường sức.' },
    { s: 'Ở gần hai đầu cực, đường sức vẽ mau hơn vì từ trường ở đó mạnh hơn.', a: true, why: 'Mạt sắt dày đặc ở hai đầu cực; ở giữa thân nam châm và ở xa thì thưa.' },
  ],
})}

${teacher(`<p>Từ phổ trong mô hình được tính từ các "điểm từ tích" đặt trên mặt cực (mỗi cực 4 điểm), đủ đúng về dạng để học sinh so với ảnh từ phổ thật trong sách giáo khoa; độ lớn chỉ mang tính tương đối.</p>
<p>Cho học sinh dự đoán hướng kim tại vài điểm rồi bấm vào tấm bìa để kiểm tra. Lưu ý mạt sắt chỉ cho <b>phương</b>, không cho <b>chiều</b> — chiều phải nhờ la bàn.</p>`)}
`;

/* ---------- Mô hình 3D ---------- */
function scene(ctx) {
  const B0 = 0.07;
  // cả bộ thí nghiệm nằm trong một khung phóng SC lần; toạ độ bên trong = toạ độ tính từ trường
  const rig = new THREE.Group(); rig.position.set(CX, 0, CZ); rig.scale.setScalar(SC);
  ctx.add(rig, { pop: false });
  const base = bench(4.05, 2.95, B0);
  ctx.add(base, { parent: rig });
  const card = rbox(CARD.w, 0.012, CARD.d, 0.006, P.card, { crease: 0, edge: false });
  card.position.set(0, B0, 0);
  ctx.add(card, { pop: false, parent: rig });
  const Y = B0 + 0.012;            // mặt bìa
  const toL = (x, z, y = Y) => new THREE.Vector3(x, y, z);
  const toW = (x, z, y = Y) => new THREE.Vector3(CX + x * SC, y * SC, CZ + z * SC);
  const hint = flatText('Bấm vào tấm bìa để đặt la bàn thử', { h: 0.085, color: '#9a978f', weight: 600 });
  hint.position.set(0, Y + 0.001, CARD.d / 2 - 0.1);
  ctx.add(hint, { pop: false, parent: rig });

  // la bàn thử (to hơn, đi theo chỗ bấm)
  const probe = compass(0.17);
  const probeAt = { x: 1.35, z: 0.78 };
  probe.obj.position.copy(toL(probeAt.x, probeAt.z));
  ctx.add(probe.obj, { delay: 900, parent: rig });
  const probeTag = tagPill('La bàn thử', toW(probeAt.x, probeAt.z, Y + 0.5), toW(probeAt.x, probeAt.z, Y + 0.08));
  ctx.add(probeTag.obj, { pop: false });

  let mode = 'bar', set = null, F = null, lines = null, comps = [], showLines = false, busy = false, sprinkled = false;
  const aimAt = (c, x, z) => { const [bx, bz] = field(mode, x, z); c.aim(bx, bz); };

  function build(m) {
    mode = m;
    const M = MODES[m];
    set = new THREE.Group(); set.position.set(0, Y, 0);
    const mag = m === 'bar' ? barMagnet(1.2, 0.26, 0.16) : uMagnet({ arm: 0.94, w: 0.24, h: 0.17, gap: 0.5 });
    if (m === 'u') mag.position.x = 0;
    set.add(mag);
    // mạt sắt (ẩn tới khi rắc)
    F = filings(1300, { len: 0.05 });
    F.obj.position.y = 0.004;
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const want = [];
    while (want.length < 1300) {
      const x = (rnd() - 0.5) * (CARD.w - 0.12), z = (rnd() - 0.5) * (CARD.d - 0.12);
      if (M.inside(x, z, 0.035)) continue;
      const [bx, bz] = field(m, x, z), b = Math.hypot(bx, bz);
      if (rnd() > 0.05 + 0.95 * Math.min(1, (b / 2.2) ** 0.9)) continue;
      want.push({ x, z, a: Math.atan2(-bz, bx), r0: rnd() * Math.PI, d0: rnd() });
    }
    F.target = want;
    want.forEach((w, i) => { Object.assign(F.st[i], { x: w.x, y: 0, z: w.z, a: w.r0, on: 0 }); });
    F.all();
    set.add(F.obj);
    // đường sức
    lines = new THREE.Group();
    M.seeds.forEach(([x, z, how], k) => {
      const { pts, mid } = fullLine(m, x, z, how);
      if (pts.length < 4) return;
      const v = pts.map(([px, pz]) => new THREE.Vector3(px, 0.018, pz));
      const tube = softTube(v, 0.0085, LINE, { tension: 0.2 });
      lines.add(tube);
      const at = Math.max(1, Math.min(pts.length - 2, mid));
      const a = pts[Math.max(0, at - 1)], b = pts[Math.min(pts.length - 1, at + 1)];
      const cone = solid(new THREE.ConeGeometry(0.038, 0.1, 14), LINE, { crease: 0, shadow: false });
      cone.position.set(pts[at][0], 0.03, pts[at][1]);
      cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(b[0] - a[0], 0, b[1] - a[1]).normalize());
      lines.add(cone);
      lines.userData[k] = pts;
    });
    lines.visible = showLines;
    set.add(lines);
    // la bàn cố định quanh nam châm
    comps = M.compasses.map(([x, z]) => {
      const c = compass(0.115);
      c.obj.position.set(x, 0, z);
      aimAt(c, x, z); c.snap();
      set.add(c.obj);
      return { c, x, z };
    });
    ctx.add(set, { parent: rig });
    aimAt(probe, probeAt.x, probeAt.z);
    sprinkled = false;
  }

  async function swap(m) {
    if (busy || m === mode) return;
    busy = true;
    shot(ctx, toW(0, 0), { zoom: 0.62, hold: 2600 });
    const old = set;
    sfx.vanish({ vol: 0.45 });
    await ctx.tween(380, (k) => old.scale.setScalar(Math.max(0.001, 1 - k)));
    if (!ctx.alive) return;
    ctx.remove(old);
    build(m);
    sfx.appear({ vol: 0.45 });
    await ctx.sleep(700);
    busy = false;
    ctx.status(`<div class="st-op">${MODES[m].name}</div>${m === 'u'
      ? 'Ba la bàn trong khe giữa hai nhánh chỉ <b>cùng một hướng</b> (từ nhánh N sang nhánh S): từ trường trong khe gần như <b>đều</b>.'
      : 'Kim la bàn quanh nam châm nằm dọc theo các đường sức; cực Bắc (đỏ) chỉ theo chiều từ N sang S bên ngoài nam châm.'}`);
  }

  /* rắc mạt sắt: rơi xuống theo hướng lộn xộn → gõ nhẹ tấm bìa → xoay theo đường sức */
  async function sprinkle() {
    if (busy) return; busy = true;
    shot(ctx, toW(0, 0), { zoom: 0.55, hold: 5200 });
    const T = F.target, N = T.length;
    T.forEach((w, i) => { Object.assign(F.st[i], { x: w.x, z: w.z, a: w.r0, on: 1, y: 0.9 + w.d0 * 0.6 }); });
    let landed = false;
    await ctx.tween(1300, (k) => {
      for (let i = 0; i < N; i++) {
        const w = T[i], t = Math.min(1, Math.max(0, (k * 1.3 - w.d0 * 0.3) / 1));
        F.st[i].y = (0.9 + w.d0 * 0.6) * (1 - t * t);
        F.st[i].a = w.r0 + (1 - t) * 3;
        F.write(i);
      }
      if (!landed && k >= 0.82) {
        landed = true;
        sfx.scribble({ dur: 0.22, vol: 0.4 });
      }
      F.flush();
    }, (k) => k);
    if (!ctx.alive) return;
    ctx.status('<div class="st-op">Gõ nhẹ vào tấm bìa…</div>Mạt sắt bị nhiễm từ thành những kim nam châm nhỏ; gõ nhẹ giúp chúng xoay theo từ trường.');
    // gõ: tấm bìa nảy nhẹ 3 lần, mạt sắt xoay dần về hướng đường sức (mẩu sắt đối xứng → chỉ cần đúng phương)
    const turn = T.map((w) => { let d = (w.a - w.r0) % Math.PI; if (d > Math.PI / 2) d -= Math.PI; if (d < -Math.PI / 2) d += Math.PI; return d; });
    let tapIndex = -1;
    await ctx.tween(1500, (k) => {
      const nextTap = Math.min(2, Math.floor(k * 3));
      if (nextTap !== tapIndex) sfx.knock({ vol: 0.42 - 0.1 * nextTap });
      tapIndex = nextTap;
      const bump = Math.abs(Math.sin(k * Math.PI * 3)) * 0.02 * (1 - k);
      set.position.y = Y + bump; card.position.y = B0 + bump;
      const e = 1 - (1 - k) ** 3;
      for (let i = 0; i < N; i++) { F.st[i].a = T[i].r0 + turn[i] * e; F.write(i); }
      F.flush();
    }, (k) => k);
    set.position.y = Y; card.position.y = B0;
    sprinkled = true; busy = false;
    if (!ctx.alive) return;
    ctx.info('Từ phổ', `Mạt sắt xếp thành các đường cong đi từ cực này sang cực kia — đó là <b>dạng của đường sức từ</b>.
      Mạt sắt <b>dày đặc ở hai đầu cực</b> (từ trường mạnh), thưa ở xa. Mạt sắt cho biết <b>phương</b>; muốn biết <b>chiều</b> phải dùng la bàn.`);
  }

  /* đặt la bàn thử tại (x, z) trên bìa: nhấc lên – đưa tới – đặt xuống */
  async function moveProbe(x, z, ms = 650) {
    const from = { ...probeAt };
    await ctx.tween(ms, (k) => {
      const px = from.x + (x - from.x) * k, pz = from.z + (z - from.z) * k, lift = Math.sin(k * Math.PI) * 0.35;
      probe.obj.position.copy(toL(px, pz, Y + lift));
      probeTag.at(toW(px, pz, Y + 0.5 + lift)); probeTag.move(toW(px, pz, Y + 0.08 + lift));
      if (k > 0.6) aimAt(probe, px, pz);
    });
    if (!ctx.alive) return;
    probeAt.x = x; probeAt.z = z;
    aimAt(probe, x, z);
    sfx.knock({ vol: 0.3, pitch: 1.35 });
  }
  ctx.pick(card, async (_, hit) => {
    if (busy || !hit) return;
    const x = (hit.point.x - CX) / SC, z = (hit.point.z - CZ) / SC;
    if (MODES[mode].inside(x, z, 0.12) || !onCard(x, z, 0.18)) return;
    busy = true;
    await moveProbe(x, z);
    busy = false;
    const [bx, bz] = field(mode, x, z), b = Math.hypot(bx, bz);
    if (ctx.alive) sfx.pitchOf(b / (b + 6), { vol: 0.45 });
    ctx.status(`<div class="st-op">Kim la bàn chỉ hướng của từ trường tại đó</div>Cực Bắc (đỏ) chỉ theo chiều đường sức đi qua điểm vừa đặt.
      Từ trường ở đây ${b > 6 ? '<b>mạnh</b> (gần cực)' : b > 1.2 ? 'vừa' : '<b>yếu</b> (xa nam châm)'}.`);
  });

  /* dắt la bàn dọc một đường sức, từ cực N sang cực S */
  async function walk() {
    if (busy) return;
    busy = true;
    shot(ctx, toW(0, 0), { zoom: 0.5, hold: 6500 });
    const pts = lines.userData[MODES[mode].probeLine];
    const start = pts[2];
    await moveProbe(start[0] + (mode === 'bar' ? 0.12 : 0.12), start[1], 500);
    if (!ctx.alive) return;
    if (!showLines) toggleLines(true);
    ctx.status('<div class="st-op">Dắt la bàn dọc theo một đường sức</div>Kim luôn nằm <b>tiếp tuyến</b> với đường sức, cực Bắc chỉ theo chiều mũi tên.');
    const path = pts.slice(Math.min(6, pts.length - 1), Math.max(7, pts.length - 4));
    const off = (i) => { const p = path[i]; return [p[0], p[1]]; };
    await ctx.tween(Math.min(5200, path.length * 22), (k) => {
      const f = k * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), t = f - i;
      const [x0, z0] = off(i), [x1, z1] = off(i + 1);
      const x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      probe.obj.position.copy(toL(x, z, Y + 0.02));
      probeTag.at(toW(x, z, Y + 0.52)); probeTag.move(toW(x, z, Y + 0.1));
      probeAt.x = x; probeAt.z = z;
      aimAt(probe, x, z);
    }, (k) => k);
    busy = false;
    if (!ctx.alive) return;
    ctx.info('Kết quả', 'Ngoài nam châm, kim đi từ cực <b>N</b> vòng sang cực <b>S</b>; cực Bắc của kim luôn chỉ <b>ra xa cực N</b> và <b>hướng vào cực S</b> — đúng chiều đường sức.');
  }
  ctx.runs.dat = async () => {
    if (mode !== 'bar') { await swap('bar'); }
    if (!ctx.alive || busy) return;
    busy = true;
    await moveProbe(0.95, 0.0, 700);
    busy = false;
    ctx.info('Kiểm tra', 'Ngay ngoài đầu cực N, trên trục: cực Bắc (đỏ) của kim chỉ <b>ra xa nam châm</b>, dọc theo trục — đúng chiều đường sức đi ra từ cực N.');
  };

  function toggleLines(v) { showLines = v; lines.visible = v; bLines.innerHTML = ic('lines', `Đường sức: ${v ? 'hiện' : 'ẩn'}`); }

  ctx.onFrame((dt) => { probe.update(dt); comps.forEach(({ c }) => c.update(dt)); });

  const [, , bLines] = ctx.controls([
    { label: ic('sprinkle', 'Rắc mạt sắt'), primary: true, onClick: () => { if (!sprinkled) sprinkle(); else ctx.info('Đã rắc', 'Mạt sắt đã xếp thành từ phổ. Đổi loại nam châm để rắc lại.'); } },
    { label: ic('compass', 'Dắt la bàn theo đường sức'), onClick: walk },
    { label: ic('lines', 'Đường sức: ẩn'), onClick: () => toggleLines(!showLines) },
    { label: ic('bar', 'Nam châm thẳng'), onClick: () => swap('bar') },
    { label: ic('magnetU', 'Nam châm chữ U'), onClick: () => swap('u') },
  ]);

  build('bar');
  probe.snap();
  ctx.status('<div class="st-op">Nam châm thẳng trên tấm bìa</div>Bấm <b>Rắc mạt sắt</b> để xem từ phổ; bấm vào tấm bìa để đặt la bàn thử.');
}

export const page31 = {
  title: 'Từ trường – đường sức từ',
  caption: ['Hình 3.1. Từ phổ nam châm thẳng, nam châm chữ U và la bàn thử', 'Rắc mạt sắt, chạm tấm bìa để đặt la bàn, đổi loại nam châm'],
  html,
  scene,
};
