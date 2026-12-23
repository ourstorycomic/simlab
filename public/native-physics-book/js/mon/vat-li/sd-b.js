// Chương 6 · trang 6.2: điện trường biến thiên sinh ra TỪ TRƯỜNG (Maxwell); điện từ trường thống nhất; chuỗi vòng E – B nối nhau lan ra.
// Mô hình: máy phát tần số thấp (phát chậm) nối hai bản tụ điện phẳng tròn đặt đứng. Giữa hai bản: điện trường E (đỏ gạch) đổi chiều theo u.
// Quanh vùng giữa hai bản: các vòng từ trường B (xanh mực) khép kín quanh trục x, độ mạnh theo TỐC ĐỘ biến thiên của E (mạnh nhất khi E qua 0),
// chiều: quay dương quanh +x khi E (theo +x) đang tăng. Bên phải: chuỗi vòng E, B lồng nhau lan dần ra xa (minh hoạ điện từ trường lan truyền).
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix } from './vl-core.js';
import { rangeCtl } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, arrow, flatText, routeWire, tipOf, stripChart, tagPill, shot } from './mem-kit.js';
import { SD, capPlates, generator, fieldLoop } from './sd-kit.js';

const B0 = 0.07, CUR = 0xd9a441;

const html = `
<p class="lead">Trang trước: từ trường biến thiên sinh ra điện trường. Maxwell đặt câu hỏi ngược lại: <b>điện trường biến thiên có sinh ra từ trường không?</b>
Câu trả lời là <b>có</b>, và chính điều đó làm nên sóng điện từ.</p>

<h3>1. Điện trường biến thiên sinh ra từ trường</h3>
<p>Nối hai bản tụ điện với nguồn xoay chiều. Giữa hai bản <b>không có dây dẫn</b>, không có electron nào chạy qua, chỉ có <b>điện trường đổi chiều liên tục</b>.
Thế mà quanh vùng giữa hai bản vẫn xuất hiện <b>từ trường</b> với đường sức khép kín bao quanh vùng đó.</p>
<ul>
  <li>Điện trường biến thiên theo thời gian sinh ra từ trường.</li>
  <li>Điện trường <b>không đổi</b> (tụ đã tích điện xong, nguồn một chiều) thì không sinh ra từ trường.</li>
  <li>Trên mô hình, các vòng từ trường mạnh nhất khi điện trường giữa hai bản <b>đang đổi nhanh nhất</b> (lúc E qua giá trị 0), chứ không phải lúc E lớn nhất.</li>
</ul>

<h3>2. Điện từ trường</h3>
${keybox('Điện từ trường', `
<p><b>Từ trường biến thiên</b> → sinh ra <b>điện trường xoáy</b>.</p>
<p><b>Điện trường biến thiên</b> → sinh ra <b>từ trường</b>.</p>
<p>Hai trường này liên quan mật thiết, chuyển hoá lẫn nhau. Chúng là hai thành phần của <b>một trường thống nhất</b> gọi là <b>điện từ trường</b>.</p>`)}
<p>Vì cái này sinh ra cái kia, một chỗ có điện trường biến thiên sẽ sinh ra từ trường biến thiên quanh nó. Từ trường đó lại sinh ra điện trường biến thiên ở xa hơn, và cứ thế tiếp tục.
Các vòng E và B "níu" nhau đi ra xa, giống chuỗi vòng xích bên phải mô hình. Đó là <b>sóng điện từ</b> (trang sau).</p>
<p><b>Bẫy hay gặp:</b> nghĩ rằng từ trường chỉ sinh ra bởi dòng điện chạy trong dây hay nam châm. Điện trường biến thiên trong khoảng trống cũng sinh ra từ trường.
Một lỗi khác là coi điện trường và từ trường của điện từ trường là hai trường riêng rẽ, không liên quan.</p>

${predict({
  q: 'Giữa hai bản tụ điện nối với nguồn xoay chiều không có dây dẫn nào. Quanh vùng không gian giữa hai bản có từ trường không?',
  options: ['Không, vì không có dòng điện chạy qua khoảng trống', 'Có, vì điện trường giữa hai bản biến thiên', 'Chỉ có khi tụ đã tích điện xong', 'Chỉ có khi đặt nam châm gần tụ'],
  answer: 'b', run: 'tuTruong',
  explain: 'Điện trường giữa hai bản biến thiên theo thời gian nên sinh ra từ trường có đường sức khép kín bao quanh vùng đó.',
})}

${tf({
  stem: 'Về điện từ trường:',
  items: [
    { s: 'Điện trường biến thiên theo thời gian sinh ra từ trường.', a: true, why: 'Đây là nhận định của Maxwell, thấy trên mô hình tụ điện nối nguồn xoay chiều.' },
    { s: 'Một điện trường không đổi theo thời gian cũng sinh ra từ trường xung quanh nó.', a: false, why: 'Chỉ điện trường BIẾN THIÊN mới sinh ra từ trường.' },
    { s: 'Điện trường biến thiên và từ trường biến thiên là hai thành phần của một trường thống nhất gọi là điện từ trường.', a: true, why: 'Hai trường chuyển hoá lẫn nhau, là hai mặt của điện từ trường.' },
    { s: 'Từ trường chỉ có thể sinh ra bởi nam châm hoặc dòng điện chạy trong dây dẫn.', a: false, why: 'Điện trường biến thiên (kể cả trong chân không, giữa hai bản tụ) cũng sinh ra từ trường.' },
  ],
})}

${teacher(`<p>Máy phát chạy ở tần số rất thấp để mắt kịp theo dõi. Các vòng B được vẽ với độ đậm tỉ lệ tốc độ biến thiên của E, nên có độ lệch pha một phần tư chu kì
giữa hai hàng đồ thị. Không yêu cầu học sinh tính toán phần này. Chuỗi vòng bên phải là hình ảnh minh hoạ cho "điện từ trường lan truyền", không phải hình dạng thật của sóng.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Y0 = B0 + 0.017;
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const SR = 1.12, OZ = 0.05, rig = new THREE.Group();
  const W2 = (v) => new THREE.Vector3(v.x * SR, v.y * SR + B0 * (1 - SR), v.z * SR + OZ);

  const CX = 0.0, CZ = 0.2, GAP = 0.5, Y1 = 0.55, YC = B0 + Y1 + GAP / 2, R = 0.58;
  const gen = generator({ title: 'MÁY PHÁT TẦN SỐ THẤP', sub: 'nguồn xoay chiều · chạy chậm để quan sát' }); gen.obj.position.set(-1.85, B0, -0.58);
  const cap = capPlates({ R, gap: GAP, y1: Y1 }); cap.obj.position.set(CX, B0, CZ);
  const tGa = tipOf(gen.a), tGb = tipOf(gen.b), tCa = tipOf(cap.a), tCb = tipOf(cap.b);
  const front = (t) => [t, Vc(t.x, t.y, t.z + 0.09), Vc(t.x, Y0, t.z + 0.2)];
  const up = (t) => [Vc(t.x, Y0, t.z + 0.12), Vc(t.x, t.y + 0.06, t.z + 0.12), t];
  // cọc tụ ở mép trái đế: dây tới từ bên trái (đi sát bàn rồi leo lên cọc), không bắt chéo
  const left = (t) => [Vc(t.x - 0.13, Y0, t.z), Vc(t.x - 0.13, t.y + 0.06, t.z), t];
  const W = [
    routeWire([...front(tGa), Vc(tGa.x, Y0, tCb.z), ...left(tCb)], P.wireRed),
    routeWire([...front(tGb), Vc(tGb.x, Y0, tCa.z), ...left(tCa)], P.wireBlack),
  ];
  W.forEach((w) => rig.add(w));
  const dots = W.map((w) => { const d = currentDots(w.userData.curve, Math.round(w.userData.curve.getLength() * 5), CUR); rig.add(d.obj); return d; });
  rig.add(gen.obj, cap.obj);

  // dấu điện tích ở mép trước hai bản (đổi theo chiều E)
  const signs = [0, 1].map((k) => {
    // dấu điện tích in trên mặt mỗi bản, dọc mép trước (bản dưới: mép trước lộ ra dưới bản trên)
    const p = new THREE.Group(), m = new THREE.Group();
    [-0.3, 0, 0.3].forEach((dx) => {
      const a = flatText('+', { h: 0.13, color: '#c8553d', weight: 900 }), b = flatText('−', { h: 0.13, color: '#2f5a9a', weight: 900 });
      [a, b].forEach((d) => d.position.set(CX + dx, B0 + Y1 + k * GAP + 0.02, CZ + R - 0.1 - Math.abs(dx) * 0.35)); p.add(a); m.add(b);
    });
    rig.add(p, m);
    return { p, m };
  });
  // điện trường giữa hai bản: lưới 3 × 3 mũi tên dọc x
  const eArr = [];
  for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) { const a = arrow(SD.E, { r: 0.014, head: 0.07 }); a.userData.o = Vc(CX + j * 0.24, YC, CZ + k * 0.24); rig.add(a); eArr.push(a); }
  // vòng từ trường nằm ngang quanh vùng giữa hai bản (trục +y)
  const bLoops = [R + 0.17, R + 0.42, R + 0.67].map((r) => { const L = fieldLoop(r, SD.B, { tube: 0.012, heads: 5 }); L.obj.position.set(CX, YC, CZ); L.setK(0); rig.add(L.obj); return L; });

  // chuỗi vòng E – B lồng nhau lan ra bên phải
  const CH = { x0: 1.2, x1: 2.25, step: 0.3, r: 0.22 };
  const chain = [];
  function spawn(x, i) {
    const isE = i % 2 === 0;
    const L = fieldLoop(CH.r, isE ? SD.E : SD.B, { tube: 0.012, heads: 3, axis: isE ? Vc(0, 0, 1) : Vc(0, 1, 0) });
    L.obj.position.set(x, YC, CZ + 0.55); L.setK(1); L.obj.scale.setScalar(0.001); rig.add(L.obj);
    chain.push({ L, x, isE, age: 0 });
  }
  const tagB = tagPill('Từ trường quanh vùng E biến thiên', Vc(CX - 0.4, 1.75, CZ), Vc(CX + 0.55, YC, CZ + R + 0.4), { h: 0.12 }); rig.add(tagB.obj);
  const tagC = tagPill('Điện từ trường lan ra xa', Vc(1.75, 1.65, CZ + 0.55), Vc(1.75, YC + 0.26, CZ + 0.55), { h: 0.12 }); rig.add(tagC.obj);
  rig.scale.setScalar(SR); rig.position.set(0, B0 * (1 - SR), OZ);
  ctx.add(rig);

  const chart = stripChart({ w: 2.6, d: 0.85, tMax: 6, title: 'Điện trường giữa hai bản và từ trường quanh vùng đó', rows: [
    { name: 'E', unit: 'tương đối', yMin: -1, yMax: 1, color: SD.E },
    { name: 'B', unit: 'tương đối', yMin: -1, yMax: 1, color: SD.B },
  ] });
  chart.obj.position.set(0.2, 0.003, 2.42); ctx.add(chart.obj, { pop: false });

  /* ---------- trạng thái ---------- */
  let heardCycles = 0, on = true, f = 0.35, ph = 0, t = 0, chainOn = true, chainT = 0, idx = 0, frozenE = null;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function apply(dt) {
    const e = frozenE ?? (on ? Math.sin(ph) : 0);            // E chuẩn hoá −1…1 (theo +x)
    const de = on && frozenE == null ? Math.cos(ph) : 0;     // tốc độ biến thiên chuẩn hoá
    eArr.forEach((a) => { const o = a.userData.o; const L = Math.abs(e) * (GAP - 0.08); if (L < 0.03) { a.visible = false; return; } a.visible = true; a.aim(Vc(o.x, o.y - Math.sign(e) * (GAP / 2 - 0.04), o.z), Vc(0, Math.sign(e), 0), L); });
    signs[0].p.visible = e > 0.08; signs[0].m.visible = e < -0.08; signs[1].p.visible = e < -0.08; signs[1].m.visible = e > 0.08;
    bLoops.forEach((L, i) => { L.setDir(de); L.setK(Math.abs(de) < 0.05 ? 0 : 0.25 + 0.75 * Math.abs(de)); L.spin(dt, Math.sign(de) * (0.4 + 1.6 * Math.abs(de)) * (1 - i * 0.15)); });
    tagB.obj.visible = Math.abs(de) > 0.05;
    dots.forEach((d) => { d.set(on && frozenE == null && Math.abs(de) > 0.05); d.update(dt, 0.6 * de); });
    gen.screen.show(on ? `${fix(f, 2)} Hz` : 'TẮT');
    if (on && frozenE == null) { chart.push(t, [e, de]); chart.cursor(t % 6); chart.flush(); }
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05);
    if (on && frozenE == null) {
      const turn = Math.floor(ph / (2 * Math.PI));
      ph += dt * 2 * Math.PI * f; t += dt;
      if (heardCycles > 0 && Math.floor(ph / (2 * Math.PI)) > turn) {
        sfx.tick({ hi: true, vol: 0.55 });
        heardCycles--;
      }
      if (t > 6) { t = 0; chart.reset(); }
    }
    // chuỗi vòng: sinh vòng mới ở đầu chuỗi, cả chuỗi trôi sang phải, ra khỏi bàn thì thu nhỏ biến mất
    if (chainOn) {
      chainT += dt;
      if (chainT > 0.55) { chainT = 0; spawn(CH.x0, idx++); }
      for (let i = chain.length - 1; i >= 0; i--) {
        const c = chain[i]; c.age += dt; c.x += dt * 0.5;
        const k = Math.min(1, c.age / 0.4) * Math.max(0, Math.min(1, (CH.x1 - c.x) / 0.25));
        c.L.obj.position.x = c.x; c.L.obj.scale.setScalar(Math.max(0.001, k)); c.L.spin(dt, 1.2);
        if (c.x > CH.x1) { rig.remove(c.L.obj); chain.splice(i, 1); }
      }
    }
    tagC.obj.visible = chainOn;
    apply(dt);
  });
  const sF = rangeCtl({ label: 'f', min: 0.15, max: 0.8, step: 0.05, value: f, unit: 'Hz', show: (v) => fix(v, 2), onInput: (v) => { f = v; heardCycles = 2; status(`Tần số máy phát ${fix(v, 2)} Hz (chạy chậm)`, 'Điện trường giữa hai bản đổi chiều nhanh hơn → từ trường quanh vùng đó cũng đổi nhanh hơn.'); } });
  let onBtn;
  const btns = ctx.controls([
    { label: ic('stop', 'Tắt máy phát'), onClick: () => {
      on = !on; frozenE = null; heardCycles = on ? 2 : 0; sfx.toggle(on, { vol: 0.45 }); onBtn.innerHTML = on ? ic('stop', 'Tắt máy phát') : ic('play', 'Bật máy phát');
      if (on) status('Máy phát chạy: E giữa hai bản biến thiên', 'Quanh vùng giữa hai bản xuất hiện các vòng từ trường khép kín.');
      else status('Tắt máy phát: E = 0, không biến thiên', 'Không có điện trường biến thiên → không có từ trường quanh vùng giữa hai bản.');
    } },
    { label: ic('target', 'Giữ E không đổi'), onClick: async () => {
      if (!on) return;
      sfx.click({ vol: 0.45 });
      frozenE = Math.sin(ph) || 0.8; if (Math.abs(frozenE) < 0.6) frozenE = Math.sign(frozenE || 1) * 0.8;
      shot(ctx, W2(Vc(CX, YC, CZ)), { zoom: 0.55, hold: 3500 });
      status('Tụ tích điện xong, E giữa hai bản KHÔNG ĐỔI', 'Điện trường vẫn còn (mũi tên đỏ) nhưng không biến thiên → các vòng từ trường biến mất.');
      await ctx.sleep(3500); if (ctx.alive) { frozenE = null; status('Máy phát chạy lại', 'E biến thiên → từ trường xuất hiện trở lại.'); }
    } },
    { label: ic('lines', 'Chuỗi lan truyền'), onClick: () => { chainOn = !chainOn; if (chainOn) { shot(ctx, W2(Vc(1.95, YC, CZ + 0.55)), { zoom: 0.55, hold: 3500 }); status('Điện từ trường lan truyền', 'Vòng điện trường (đỏ) sinh ra vòng từ trường (xanh), vòng từ trường lại sinh vòng điện trường kế tiếp… cứ thế lan ra xa.'); } } },
    sF,
  ]);
  onBtn = btns[0];
  ctx.runs.tuTruong = async () => {
    if (!on) sfx.toggle(true, { vol: 0.45 });
    on = true; frozenE = null; heardCycles = 2; onBtn.innerHTML = ic('stop', 'Tắt máy phát');
    shot(ctx, W2(Vc(CX, YC, CZ)), { zoom: 0.55, hold: 5000 });
    await ctx.sleep(3500);
    if (!ctx.alive) return;
    ctx.info('Kiểm tra', 'Giữa hai bản không có dòng điện chạy qua, nhưng điện trường <b>biến thiên</b> nên quanh vùng đó có <b>từ trường</b> (các vòng xanh khép kín).');
  };
  for (let i = 0; i < 5; i++) spawn(CH.x0 + i * CH.step, idx++);
  chain.forEach((c, i) => { c.x = CH.x0 + (4 - i) * CH.step; c.age = 1; });
  status('Máy phát tần số thấp nối hai bản tụ điện', 'Điện trường giữa hai bản (mũi tên đỏ) đổi chiều liên tục; quanh vùng đó có các vòng từ trường (xanh). Thử "Giữ E không đổi".');
}

export const page62 = {
  title: 'Điện từ trường',
  caption: ['Hình 6.2. Tụ điện nối nguồn xoay chiều và chuỗi vòng điện – từ', 'Bật / tắt máy phát; giữ E không đổi; xem chuỗi lan truyền'],
  html,
  scene,
};
