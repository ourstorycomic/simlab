// Chương 7 · trang 7.13: ứng dụng của phóng xạ (công nghiệp, y học, khảo cổ, nông nghiệp) và an toàn phóng xạ (thời gian – khoảng cách – che chắn).
// Ba trạm, mỗi lần một trạm (chỉ hiện nút của trạm đang chọn):
// A · máy cán tôn đo độ dày: tấm tôn chạy giữa hai trục cán; nguồn β trong hộp chì ở dưới tấm, ống đếm ở trên; tấm càng dày càng ít tia lọt qua →
//     số đếm giảm; đèn báo ĐẠT / QUÁ DÀY / QUÁ MỎNG so với độ dày chuẩn 1,0 mm.
// B · y học hạt nhân: bệnh nhân ngồi, uống I-131; đầu dò gamma trên cần khớp đặt trước cổ; màn hình hiện ảnh tuyến giáp (hai thuỳ) hiện dần;
//     thanh trượt "ngày sau khi uống" → lượng I-131 còn lại (chỉ tính phân rã: 2^(−t/8)).
// C · an toàn: nguồn γ trong hộp chì có rào chắn + biển tam diệp; người làm việc đeo liều kế; thanh trượt thời gian, khoảng cách, tấm chắn → liều nhận
//     (SỐ MINH HOẠ, người dùng duyệt 2026-11-30: tỉ lệ với thời gian, giảm theo bình phương khoảng cách, giảm mạnh khi có chắn).
import * as THREE from 'three';
import { sfx as fx } from '../../engine/sfx.js';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { fix, remainFrac } from './vl-core.js';
import { rangeCtl, wireShort } from './vl-ui.js';
import { ic } from './icons.js';
import { dock, htmlView, graphView, kvHTML, linesHTML, barsHTML, colsSVG, graphInto, mirrorView } from '../../engine/fig-dom.js';
import { P, bench, rbox, disc, solid, glow, decal, flatText, shot, canvas2d, canvasTex, routeWire, lcdPlate } from './mem-kit.js';
import { person } from './sd-kit.js';
import { HN, leadPig, geiger, displayBox, hnSfx, trefoilSign, trefoilDecal, photon } from './hn-kit.js';
import { sfx } from './sd-sound.js';

const B0 = 0.07;
const MU = 1.6;                    // hệ số hấp thụ minh hoạ (mm⁻¹) cho tia β trong thép
const SHIELD = [{ n: 'không chắn', k: 1 }, { n: 'tường bê tông', k: 0.25 }, { n: 'tấm chì', k: 0.05 }];

const html = `
<p class="lead">Tia phóng xạ nguy hiểm nhưng cũng rất có ích: nó giúp chữa bệnh, kiểm tra sản phẩm, định tuổi cổ vật, tạo giống cây trồng. Điều quan trọng là dùng đúng cách và giữ an toàn.</p>

<h3>1. Ứng dụng</h3>
<ul>
  <li><b>Y học:</b> xạ trị ung thư (Co-60); chẩn đoán và điều trị bệnh tuyến giáp (I-131); chụp PET.</li>
  <li><b>Khảo cổ:</b> định tuổi cổ vật bằng C-14 (trang trước).</li>
  <li><b>Công nghiệp:</b> đo độ dày vật liệu, dò khuyết tật vật liệu.</li>
  <li><b>Nông nghiệp:</b> chiếu xạ tạo giống, bảo quản thực phẩm, khử trùng dụng cụ.</li>
</ul>
<p><b>Đo độ dày (trạm A):</b> nguồn đặt một phía tấm vật liệu, máy đếm đặt phía kia. Tấm càng dày, càng ít tia lọt qua, số đếm càng nhỏ; máy tự chỉnh khe trục cán theo số đếm.</p>
<p><b>Tuyến giáp (trạm B):</b> tuyến giáp hấp thụ iod, nên I-131 uống vào tập trung ở đó; đầu dò đo tia γ phát ra để "chụp" hình tuyến giáp. I-131 có chu kì bán rã khoảng 8 ngày nên lượng còn lại giảm nhanh.</p>

<h3>2. An toàn phóng xạ</h3>
${keybox('Ba nguyên tắc', `
<ul>
<li><b>Thời gian</b>: giảm thời gian tiếp xúc.</li>
<li><b>Khoảng cách</b>: tăng khoảng cách tới nguồn.</li>
<li><b>Che chắn</b>: dùng vật chắn phù hợp (giấy cho α, nhôm cho β, chì / bê tông dày cho γ).</li>
</ul>
<p>Tuân thủ <b>biển cảnh báo phóng xạ</b> (hình tam diệp đen trên nền vàng).</p>`)}
<p>Nguồn phát tia α tuy bị tờ giấy chặn nhưng <b>nguy hiểm nhất khi lọt vào trong cơ thể</b> (ăn, hít): khi đó tia α ion hoá mạnh ngay trong mô sống.</p>

${predict({
  q: 'Một nhân viên làm việc gần nguồn phóng xạ γ. Cách nào sau đây KHÔNG làm giảm liều chiếu mà người đó nhận?',
  options: ['Đứng xa nguồn hơn', 'Làm việc nhanh hơn, rút ngắn thời gian', 'Đặt tấm chì giữa người và nguồn', 'Đeo găng tay vải mỏng'],
  answer: 'd', run: 'antoan',
  explain: 'Găng vải mỏng không chắn được tia γ. Ba cách đúng: thời gian – khoảng cách – che chắn bằng chì/bê tông.',
})}

${tf({
  stem: 'Về ứng dụng và an toàn phóng xạ:',
  items: [
    { s: 'Đồng vị C-14 được dùng để định tuổi cổ vật có nguồn gốc sinh vật.', a: true, why: 'Sinh vật chết thì C-14 không được bổ sung, chỉ còn phân rã.' },
    { s: 'Trong đo độ dày tấm kim loại, tấm càng dày thì máy đếm ghi được càng nhiều xung.', a: false, why: 'Tấm dày hấp thụ nhiều tia hơn → ít tia lọt qua → số đếm giảm.' },
    { s: 'Nguồn phát tia α vô hại vì tia α bị một tờ giấy chặn lại.', a: false, why: 'Nếu lọt vào cơ thể (ăn, hít), nguồn α rất nguy hiểm vì α ion hoá mạnh.' },
    { s: 'Tăng khoảng cách tới nguồn là một cách giảm liều chiếu.', a: true, why: 'Liều nhận giảm nhanh khi đứng xa nguồn.' },
  ],
})}

${teacher(`<p>Trạm C dùng <b>số minh hoạ</b>: liều tỉ lệ với thời gian, giảm theo bình phương khoảng cách, tấm bê tông giữ lại 75 %, tấm chì giữ lại 95 % (không phải số liệu đo).
Trạm A: số đếm giảm theo hàm mũ của độ dày (hệ số minh hoạ). Trạm B: chỉ tính phân rã vật lí của I-131 (T = 8 ngày), không tính phần cơ thể đào thải.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const G = { A: new THREE.Group(), B: new THREE.Group(), C: new THREE.Group() };

  /* ================= TRẠM A: máy cán tôn ================= */
  const A = G.A;
  // Tấm tôn HẸP (sâu 0,5) và đặt CAO (y ≈ 1,07) để nhìn chéo từ phía trước vẫn thấy nguồn β nằm DƯỚI tấm (góp ý 2026-12-01:
  // bản đầu tấm rộng, thấp → nguồn bị che hoàn toàn ở góc nhìn sách).
  const SY = B0 + 1.0, SD = 0.5, RR = 0.14;
  const frame = new THREE.Group(); frame.position.set(-1.05, 0, 0); A.add(frame);
  [-1, 1].forEach((s) => [-1, 1].forEach((t) => { const col = rbox(0.12, 1.42, 0.12, 0.03, 0x4f7cac); col.position.set(t * 0.2, B0, s * 0.38); frame.add(col); }));
  [-1, 1].forEach((s) => { const bear = rbox(0.5, 0.1, 0.1, 0.03, 0x3d628a); bear.position.set(0, SY - 0.05, s * 0.38); frame.add(bear); });
  const topB = rbox(0.56, 0.1, 0.88, 0.03, 0x4f7cac); topB.position.set(0, B0 + 1.42, 0); frame.add(topB);
  const footF = rbox(0.6, 0.06, 0.95, 0.02, 0x3d628a); frame.add(footF); footF.position.y = B0;
  const rollT = disc(RR, 0.64, P.steel, { seg: 32, y0: -0.32 }); rollT.rotation.x = Math.PI / 2; frame.add(rollT);
  const rollB = disc(RR, 0.64, P.steel, { seg: 32, y0: -0.32 }); rollB.rotation.x = Math.PI / 2; frame.add(rollB);
  const screwT = disc(0.035, 0.22, P.brass, { seg: 12 }); screwT.position.set(0, B0 + 1.52, 0); frame.add(screwT);
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 8, 28), new THREE.MeshBasicMaterial({ color: 0xc8553d })); wheel.rotation.x = Math.PI / 2; wheel.position.set(0, B0 + 1.72, 0); wheel.raycast = () => {}; frame.add(wheel);
  const frT = decal('MÁY CÁN', { h: 0.055, color: '#f3efe4' }); frT.position.set(0, B0 + 1.47, 0.442); frame.add(frT);
  // tấm tôn (vân trôi)
  const [sc, sg] = canvas2d(512, 128);
  sg.fillStyle = '#b9bec4'; sg.fillRect(0, 0, 512, 128); for (let i = 0; i < 512; i += 32) { sg.fillStyle = 'rgba(255,255,255,0.25)'; sg.fillRect(i, 0, 6, 128); sg.fillStyle = 'rgba(0,0,0,0.08)'; sg.fillRect(i + 14, 0, 3, 128); }
  const stex = canvasTex(sc); stex.wrapS = THREE.RepeatWrapping; stex.repeat.set(6, 1);
  const sheet = new THREE.Mesh(new THREE.BoxGeometry(3.7, 1, SD), [new THREE.MeshBasicMaterial({ color: 0x9aa1a8 }), new THREE.MeshBasicMaterial({ color: 0x9aa1a8 }), new THREE.MeshBasicMaterial({ map: stex }), new THREE.MeshBasicMaterial({ color: 0x8d949b }), new THREE.MeshBasicMaterial({ color: 0xa8aeb4 }), new THREE.MeshBasicMaterial({ color: 0xa8aeb4 })]);
  sheet.position.set(0.1, SY, 0); sheet.raycast = () => {}; A.add(sheet);
  // cuộn phôi (trái) và cuộn thành phẩm (phải) trên giá; con lăn đỡ tấm
  const mkCoil = (x, R) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0); A.add(g);
    const cy = SY - R;
    const body = disc(R, SD + 0.02, 0xa8aeb4, { seg: 40, y0: -(SD + 0.02) / 2 }); body.rotation.x = Math.PI / 2; body.position.y = cy; g.add(body);
    const hole = disc(0.07, SD + 0.06, 0x5e6268, { seg: 20, y0: -(SD + 0.06) / 2 }); hole.rotation.x = Math.PI / 2; hole.position.y = cy; g.add(hole);
    [-1, 1].forEach((sd) => { const leg = rbox(0.08, cy - B0, 0.06, 0.02, 0x5e6268); leg.position.set(0, B0, sd * (SD / 2 + 0.08)); g.add(leg); });
    const base = rbox(0.5, 0.05, SD + 0.35, 0.02, 0x5e6268); base.position.y = B0; g.add(base);
    return body;
  };
  const coilIn = mkCoil(-2.15, 0.36), cbody = mkCoil(2.2, 0.3);
  [-0.1, 1.35].forEach((x) => {
    const r = disc(0.05, SD + 0.06, P.steel, { seg: 16, y0: -(SD + 0.06) / 2 }); r.rotation.x = Math.PI / 2; r.position.set(x, SY - 0.055, 0); A.add(r);
    [-1, 1].forEach((sd) => { const p = rbox(0.05, SY - 0.06 - B0, 0.05, 0.015, 0x5e6268); p.position.set(x, B0, sd * (SD / 2 + 0.05)); A.add(p); });
  });
  // bộ đo độ dày: khung chữ C (vàng) — nguồn β ở càng DƯỚI tấm, ống đếm ở càng TRÊN tấm
  const DX = 0.55;
  const CF = 0xe0a92a;
  const cPost = rbox(0.09, SY + 0.86 - B0, 0.09, 0.02, CF); cPost.position.set(DX, B0, -0.48); A.add(cPost);
  const cFoot = rbox(0.4, 0.05, 0.35, 0.02, CF); cFoot.position.set(DX, B0, -0.48); A.add(cFoot);
  const armLo = rbox(0.09, 0.07, 0.62, 0.02, CF); armLo.position.set(DX, SY - 0.56, -0.17); A.add(armLo);
  const armHi = rbox(0.09, 0.07, 0.62, 0.02, CF); armHi.position.set(DX, SY + 0.8, -0.17); A.add(armHi);
  const src = disc(0.08, 0.17, HN.lead, { seg: 24 }); src.position.set(DX, SY - 0.49, 0.12); A.add(src);
  const srcWin = disc(0.05, 0.012, 0x8a6a3a, { seg: 20, crease: 0 }); srcWin.position.set(DX, SY - 0.32, 0.12); A.add(srcWin);
  const srcG = glow('#9ad0ff', 0.18); srcG.position.set(DX, SY - 0.3, 0.12); srcG.set(0.6); A.add(srcG);
  const srcT = trefoilDecal(0.04); srcT.position.set(DX, SY - 0.41, 0.201); A.add(srcT);
  const srcL = flatText('nguồn β', { h: 0.05, color: '#e9e4da', weight: 800 }); srcL.position.set(DX, B0 + 0.003, 0.34); A.add(srcL);
  const gmA = geiger({ title: 'BỘ ĐO ĐỘ DÀY', w: 0.95, unit: 'xung / s' }); gmA.obj.position.set(DX + 0.25, B0, 1.05); A.add(gmA.obj);
  gmA.probe.rotation.z = -Math.PI / 2; gmA.probe.position.set(DX, SY + 0.42, 0.12); A.add(gmA.probe);
  A.add(routeWire([Vc(DX, SY + 0.79, 0.12), Vc(DX, SY + 0.92, 0.12), Vc(DX, SY + 0.92, -0.58), Vc(DX, B0 + 0.02, -0.58), Vc(DX + 0.85, B0 + 0.02, -0.58), Vc(DX + 0.85, B0 + 0.02, 0.7), Vc(DX + 0.7, B0 + 0.1, 0.82)], 0x2a2a2e, { r: 0.014 }));
  const lamp = disc(0.06, 0.05, 0x2f6a3c, { seg: 18 }); lamp.position.set(DX + 0.25 + 0.38, B0 + 0.36, 1.05); A.add(lamp);
  const lampG = glow('#7dff8f', 0.3); lampG.position.set(DX + 0.63, B0 + 0.42, 1.05); A.add(lampG);
  const betaDots = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: HN.betaM })); m.userData.t = Math.random(); m.userData.pass = true; A.add(m); return m; });
  const thT = flatText('độ dày chuẩn: 1,0 mm', { h: 0.06, color: '#e9e4da', weight: 800 }); thT.position.set(-1.05, B0 + 0.003, 0.62); A.add(thT);

  /* ================= TRẠM B: tuyến giáp ================= */
  const Bg = G.B;
  const chair = new THREE.Group(); chair.position.set(-1.3, B0, -0.1); Bg.add(chair);
  chair.add(Object.assign(rbox(0.56, 0.42, 0.5, 0.05, 0x5e7f9c), {}));
  const back = rbox(0.56, 0.6, 0.1, 0.05, 0x5e7f9c); back.position.set(0, 0.42, -0.22); chair.add(back);
  const pat = person({ seated: true, shirt: 0x8fb3cc }); pat.position.set(-1.3, B0 + 0.5, -0.02); Bg.add(pat);
  const neckY = B0 + 0.5 + 0.56;
  // đầu dò gamma trên cần khớp
  const post = disc(0.035, 1.1, 0x8d949b, { seg: 12 }); post.position.set(-0.45, B0, -0.35); Bg.add(post);
  const pfoot = disc(0.22, 0.04, P.bakelite, { seg: 24 }); pfoot.position.set(-0.45, B0, -0.35); Bg.add(pfoot);
  const boom = rbox(0.6, 0.05, 0.05, 0.015, 0x8d949b); boom.position.set(-0.72, B0 + 1.1, -0.2); boom.rotation.y = -0.5; Bg.add(boom);
  const det = new THREE.Group(); det.position.set(-1.08, neckY - 0.03, 0.4); det.rotation.y = 0.45; Bg.add(det);
  const dBody = disc(0.11, 0.3, 0xd9d4c8, { seg: 24, y0: -0.15 }); dBody.rotation.x = Math.PI / 2; det.add(dBody);
  const dColl = disc(0.08, 0.08, HN.lead, { seg: 20, y0: -0.04 }); dColl.rotation.x = Math.PI / 2; dColl.position.z = -0.18; det.add(dColl);
  Bg.add(routeWire([Vc(-1.08, neckY + 0.08, 0.4), Vc(-1.08, B0 + 1.1, 0.4), Vc(-1.02, B0 + 1.1, 0.0), Vc(-0.5, B0 + 1.1, -0.3)], 0x8d949b, { r: 0.02 }));
  // màn hình ảnh tuyến giáp
  const mon = new THREE.Group(); mon.position.set(0.85, B0, -0.45); Bg.add(mon);
  mon.add(rbox(0.3, 0.06, 0.3, 0.02, 0x3a3f46));
  const mcol = disc(0.03, 0.5, 0x3a3f46, { seg: 10 }); mcol.position.y = 0.06; mon.add(mcol);
  const mscr = rbox(1.2, 0.8, 0.08, 0.04, 0x2a2d33); mscr.position.y = 0.5; mon.add(mscr);
  const [mc, mg] = canvas2d(600, 400); const mtx = canvasTex(mc);
  const mplane = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.72), new THREE.MeshBasicMaterial({ map: mtx })); mplane.position.set(0, 0.9, 0.042); mplane.raycast = () => {}; mon.add(mplane);
  const dots = []; for (let i = 0; i < 900; i++) { const lobe = i % 2 ? 1 : -1, a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()); dots.push([300 + lobe * 70 + Math.cos(a) * r * 48, 200 + Math.sin(a) * r * 95 + (lobe > 0 ? 6 : 0)]); }
  // bàn: lọ I-131 + cốc nước
  const tbl = rbox(0.7, 0.4, 0.5, 0.03, P.wood); tbl.position.set(-0.3, B0, 0.95); Bg.add(tbl);
  const vial = disc(0.06, 0.18, 0xc8553d, { seg: 18 }); vial.position.set(-0.45, B0 + 0.4, 0.95); Bg.add(vial);
  const vt = trefoilDecal(0.04); vt.position.set(-0.45, B0 + 0.5, 1.012); Bg.add(vt);
  const cup = disc(0.07, 0.16, P.acrylic, { seg: 20, opacity: 0.4, crease: 0 }); cup.material.depthWrite = false; cup.position.set(-0.15, B0 + 0.4, 0.95); Bg.add(cup);
  const vl = decal('I-131', { h: 0.04, color: '#ffffff' }); vl.position.set(-0.45, B0 + 0.48, 1.012); Bg.add(vl);
  const boxB = displayBox({ title: 'I-131 TRONG CƠ THỂ', w: 1.15, rows: 2 }); boxB.obj.position.set(1.8, B0, 0.75); Bg.add(boxB.obj);
  const [b1, b2] = boxB.lcds;
  const gammaB = Array.from({ length: 6 }, () => { const p = photon(HN.gamma, { len: 0.18, amp: 0.025, r: 0.007 }); p.visible = false; p.userData.t = Math.random(); Bg.add(p); return p; });

  /* ================= TRẠM C: an toàn ================= */
  const Cg = G.C;
  const SRC = Vc(-1.7, B0, 0.05);
  const pigC = leadPig({ w: 0.42, h: 0.34, d: 0.36, slot: 0.06, label: 'NGUỒN γ' }); pigC.position.copy(SRC); Cg.add(pigC);
  const sgn1 = trefoilSign({ size: 0.36, poleH: 0.55 }); sgn1.position.set(-2.2, B0, 0.75); Cg.add(sgn1);
  // rào dây quanh nguồn
  const fence = [[-2.3, -0.6], [-1.1, -0.6], [-1.1, 0.7], [-2.3, 0.7]];
  fence.forEach(([x, z]) => { const p = disc(0.025, 0.5, 0xd9a441, { seg: 10 }); p.position.set(x, B0, z); Cg.add(p); const f = disc(0.07, 0.03, 0x2a2d33, { seg: 14 }); f.position.set(x, B0, z); Cg.add(f); });
  for (let i = 0; i < 4; i++) { const a = fence[i], b = fence[(i + 1) % 4]; if (i === 1) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, L, 6), new THREE.MeshBasicMaterial({ color: 0xc8553d })); r.position.set((a[0] + b[0]) / 2, B0 + 0.45, (a[1] + b[1]) / 2); r.rotation.z = Math.PI / 2; r.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); r.raycast = () => {}; Cg.add(r); }
  const worker = person({ shirt: 0xe0a92a }); worker.scale.setScalar(1.3); Cg.add(worker);
  const badge = rbox(0.06, 0.08, 0.02, 0.01, 0x2f7fc1); badge.position.set(0.08, 0.56 + 0.32, 0.105); worker.add(badge);
  const helmet = solid(new THREE.SphereGeometry(0.15, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xf2c230, { crease: 0 }); helmet.position.set(0, 0.56 + 0.76, 0); worker.add(helmet);
  const shield = new THREE.Group(); Cg.add(shield);
  const shieldW = rbox(0.12, 0.9, 1.0, 0.03, 0xb9b3a6); shield.add(shieldW);
  const scaleM = new THREE.Group(); scaleM.position.set(0, B0 + 0.003, 0.75); Cg.add(scaleM);
  for (let m = 1; m <= 4; m++) { const tk = rbox(0.012, 0.004, 0.14, 0.003, 0xe9e4da, { crease: 0, edge: false, shadow: false }); tk.position.set(-1.7 + m * 0.8 + 0.2, 0, -0.12); scaleM.add(tk); }
  for (let m = 1; m <= 4; m++) { const t = flatText(`${m} m`, { h: 0.07, color: '#e9e4da', weight: 800 }); t.position.set(-1.7 + m * 0.8 + 0.2, 0, 0); scaleM.add(t); }
  const boxC = displayBox({ title: 'LIỀU KẾ (số minh hoạ)', w: 1.15, rows: 3 }); boxC.obj.position.set(1.95, B0, -0.6); Cg.add(boxC.obj);
  const [c1, c2, c3] = boxC.lcds;
  const gamC = Array.from({ length: 10 }, () => { const p = photon(HN.gamma, { len: 0.2, amp: 0.03, r: 0.008 }); p.visible = false; p.userData.t = Math.random(); p.userData.z = (Math.random() - 0.5) * 0.4; Cg.add(p); return p; });
  const gauge = new THREE.Group(); gauge.position.set(1.95, B0, 0.6); Cg.add(gauge);
  gauge.add(rbox(0.9, 0.06, 0.5, 0.02, 0xd9d4c8));
  const [gc, gg] = canvas2d(512, 256); const gtx = canvasTex(gc);
  const gplane = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.42), new THREE.MeshBasicMaterial({ map: gtx })); gplane.rotation.x = -Math.PI / 2; gplane.position.y = 0.062; gplane.raycast = () => {}; gauge.add(gplane);

  A.position.z = 0.28;
  Object.values(G).forEach((g, i) => { g.visible = i === 0; ctx.add(g, { pop: false }); });

  /* ---------- trạng thái ---------- */
  const st = { th: 1.0, roll: 0, day: 0, drunk: false, img: 0, tMin: 10, dist: 2, sh: 0, t: 0, accA: 0 };
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  const rateA = () => 400 * Math.exp(-MU * st.th);
  function updA() {
    const gapY = st.th * 0.04;
    rollT.position.y = SY + RR + 0.005 + gapY / 2; rollB.position.y = SY - RR - 0.005 - gapY / 2;
    sheet.scale.y = 0.006 + gapY;
    const ok = Math.abs(st.th - 1) < 0.15;
    const col = ok ? 0x2f6a3c : st.th > 1 ? 0xc8553d : 0xd9a441;
    lampG.material.color?.set?.(ok ? '#7dff8f' : st.th > 1 ? '#ff6a4a' : '#ffd24a'); lampG.set(0.8);
    void col;
    gmA.lcd.show(`${fix(rateA(), 0)} xung/s`); gmA.lcd2.show(ok ? 'ĐẠT' : st.th > 1 ? 'QUÁ DÀY' : 'QUÁ MỎNG');
  }
  function paintMon() {
    mg.fillStyle = '#0d1a14'; mg.fillRect(0, 0, 600, 400);
    mg.strokeStyle = 'rgba(120,200,150,0.25)'; mg.lineWidth = 1; for (let i = 0; i < 600; i += 50) { mg.beginPath(); mg.moveTo(i, 0); mg.lineTo(i, 400); mg.stroke(); } for (let j = 0; j < 400; j += 50) { mg.beginPath(); mg.moveTo(0, j); mg.lineTo(600, j); mg.stroke(); }
    const n = Math.floor(dots.length * st.img * (st.drunk ? remainFrac(st.day, 8) : 0));
    for (let i = 0; i < n; i++) { const [x, y] = dots[i]; mg.fillStyle = i % 5 ? '#f2c230' : '#ff7a3a'; mg.fillRect(x, y, 3, 3); }
    mg.fillStyle = '#9dffb8'; mg.font = '600 22px "JetBrains Mono"'; mg.fillText(`ẢNH TUYẾN GIÁP · ngày ${st.day}`, 16, 30);
    if (!st.drunk) { mg.fillStyle = '#c9c3b5'; mg.font = '600 26px "Be Vietnam Pro"'; mg.textAlign = 'center'; mg.fillText('chưa có I-131 trong cơ thể', 300, 210); mg.textAlign = 'left'; }
    mtx.needsUpdate = true;
  }
  function updB() {
    const f = st.drunk ? remainFrac(st.day, 8) : 0;
    b1.show(`ngày thứ ${st.day}`); b2.show(st.drunk ? `còn ${fix(100 * f, 1)} %` : 'chưa uống');
    paintMon();
  }
  const dose = () => (10 * st.tMin * SHIELD[st.sh].k) / (st.dist * st.dist);
  function updC() {
    const x = -1.7 + st.dist * 0.8 + 0.2;
    worker.position.set(x, B0, 0.05);
    shield.visible = st.sh > 0; shield.position.set(-1.7 + 0.45, B0, 0.05);
    const w = rbox(st.sh === 2 ? 0.08 : 0.16, 0.9, 1.0, 0.03, st.sh === 2 ? HN.lead : 0xb9b3a6); shield.children.forEach((ch) => shield.remove(ch)); shield.add(w);
    const D = dose();
    c1.show(`${st.tMin} phút · ${fix(st.dist, 1)} m`); c2.show(SHIELD[st.sh].n); c3.show(`liều ≈ ${fix(D, 1)} µSv`);
    gg.fillStyle = '#f6f2e6'; gg.fillRect(0, 0, 512, 256);
    gg.fillStyle = '#2a2d33'; gg.font = '800 30px "Be Vietnam Pro"'; gg.fillText('LIỀU NHẬN (minh hoạ)', 20, 40);
    const k = Math.min(1, D / 100);
    const grd = gg.createLinearGradient(20, 0, 492, 0); grd.addColorStop(0, '#3f9a5c'); grd.addColorStop(0.5, '#e0a92a'); grd.addColorStop(1, '#d2452e');
    gg.fillStyle = '#ddd5c2'; gg.fillRect(20, 90, 472, 60); gg.fillStyle = grd; gg.fillRect(20, 90, 472 * k, 60);
    gg.fillStyle = '#2a2d33'; gg.font = '700 34px "JetBrains Mono"'; gg.fillText(`${fix(D, 1)} µSv`, 20, 210);
    gtx.needsUpdate = true;
  }
  let listenAUntil = 0;
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); st.t += dt;
    if (G.A.visible) {
      st.roll += dt; stex.offset.x -= dt * 0.25; rollT.rotation.y = st.roll * 2; rollB.rotation.y = -st.roll * 2; cbody.rotation.y = st.roll * 0.6; coilIn.rotation.y = st.roll * 0.5;
      const pass = Math.exp(-MU * st.th);
      betaDots.forEach((m) => { m.userData.t += dt * 1.6; if (m.userData.t > 1) { m.userData.t = 0; m.userData.pass = Math.random() < pass; } const t = m.userData.t; const y = SY - 0.3 + t * 0.52; m.visible = m.userData.pass || y < SY; m.position.set(DX + Math.sin(m.userData.t * 9 + m.id) * 0.035, y, 0.12 + Math.cos(m.id) * 0.04); });
      st.accA += dt * rateA() * 0.03; if (Math.random() < st.accA) { st.accA = 0; gmA.click(true); if (st.t < listenAUntil) fx.geiger({ vol: 0.5 }); } gmA.update();
    }
    if (G.B.visible) {
      if (st.drunk) gammaB.forEach((p) => { p.userData.t += dt * 0.9; if (p.userData.t > 1) p.userData.t = 0; const t = p.userData.t; p.visible = Math.random() < remainFrac(st.day, 8) + 0.2; p.position.set(-1.3 + t * 0.28, neckY + 0.02, 0.08 + t * 0.3); p.rotation.y = -0.8; });
      else gammaB.forEach((p) => { p.visible = false; });
    }
    if (G.C.visible) {
      const xw = -1.7 + st.dist * 0.8 + 0.2;
      gamC.forEach((p) => { p.userData.t += dt * 0.8; if (p.userData.t > 1) { p.userData.t = 0; p.userData.z = (Math.random() - 0.5) * 0.5; p.userData.block = st.sh > 0 && Math.random() > SHIELD[st.sh].k; } const x = -1.45 + p.userData.t * (xw + 1.45); p.visible = !(p.userData.block && x > -1.25); p.position.set(x, B0 + 0.25 + p.userData.z * 0.3, 0.05 + p.userData.z); });
    }
  });

  /* ---------- trạm + nút ---------- */
  let active = 'A', switching = false;
  const NAME = { A: 'Trạm A · đo độ dày tôn bằng tia β', B: 'Trạm B · I-131 và tuyến giáp', C: 'Trạm C · an toàn phóng xạ' };
  const HINT = { A: 'Kéo độ dày tấm: tấm dày hơn chặn nhiều tia β hơn → số đếm giảm; đèn báo so với độ dày chuẩn 1,0 mm.', B: 'Bấm "Uống I-131" rồi "Chụp tuyến giáp"; kéo số ngày để thấy I-131 giảm một nửa sau mỗi 8 ngày.', C: 'Kéo thời gian, khoảng cách và chọn tấm chắn: liều kế (số minh hoạ) giảm khi làm nhanh hơn, đứng xa hơn, có chì che chắn.' };
  async function pick(k) {
    if (k === active || switching) return; switching = true;
    listenAUntil = 0;
    const o = G[active], nw = G[k];
    await ctx.tween(320, (t) => o.scale.setScalar(Math.max(0.001, 1 - t))); o.visible = false; o.scale.setScalar(1);
    nw.scale.setScalar(0.001); nw.visible = true; active = k;
    if (ctx.alive) fx.appear({ vol: 0.5 });
    await ctx.tween(420, (t) => nw.scale.setScalar(Math.max(0.001, t)), (t) => 1 - (1 - t) ** 3);
    switching = false; showCtl(); status(NAME[k], HINT[k]);
  }
  const sTh = rangeCtl({ label: 'Độ dày tấm', min: 0.4, max: 1.8, step: 0.1, value: 1, unit: 'mm', show: (v) => fix(v, 1), onInput: (v) => { st.th = v; listenAUntil = st.t + 6; updA(); status(`Tấm dày ${fix(v, 1)} mm: ${fix(rateA(), 0)} xung/s`, v > 1.1 ? 'Dày hơn chuẩn → ít tia β lọt qua → số đếm giảm → máy báo QUÁ DÀY, chỉnh khe trục cán nhỏ lại.' : v < 0.9 ? 'Mỏng hơn chuẩn → nhiều tia β lọt qua → số đếm tăng → máy báo QUÁ MỎNG.' : 'Đúng chuẩn.'); } });
  const sDay = rangeCtl({ label: 'Ngày sau khi uống', min: 0, max: 32, step: 1, value: 0, unit: 'ngày', onInput: (v) => { st.day = v; updB(); status(`Ngày thứ ${v}: còn ${fix(100 * remainFrac(v, 8), 1)} % I-131`, `Cứ 8 ngày (một chu kì bán rã) lượng I-131 giảm một nửa: 8 ngày → 50 %, 16 ngày → 25 %, 24 ngày → 12,5 %.`); } });
  const sTm = rangeCtl({ label: 'Thời gian', min: 1, max: 60, step: 1, value: 10, unit: 'phút', onInput: (v) => { st.tMin = v; updC(); } });
  const sDs = rangeCtl({ label: 'Khoảng cách', min: 1, max: 4, step: 0.5, value: 2, unit: 'm', show: (v) => fix(v, 1), onInput: (v) => { st.dist = v; updC(); status(`Đứng cách nguồn ${fix(v, 1)} m`, `Xa gấp đôi → liều giảm 4 lần (số minh hoạ). Liều hiện tại ≈ ${fix(dose(), 1)} µSv.`); } });
  const ctl = ctx.controls([
    { label: 'A · Đo độ dày', onClick: () => pick('A') },
    { label: 'B · Tuyến giáp', onClick: () => pick('B') },
    { label: 'C · An toàn', onClick: () => pick('C') },
    sTh,
    { label: ic('drop', 'Uống I-131'), onClick: async () => {
      if (st.drunk) return;
      shot(ctx, Vc(-0.9, neckY, 0.4), { zoom: 0.55, hold: 3000 });
      const from = cup.position.clone(); await ctx.tween(700, (q) => cup.position.lerpVectors(from, Vc(-1.15, neckY + 0.1, 0.2), q));
      if (ctx.alive && G.B.visible) fx.splash({ size: 0.2, vol: 0.35 });
      cup.position.copy(from);
      st.drunk = true; st.day = 0; sDay.set(0); st.img = 0; updB();
      status('Bệnh nhân đã uống I-131', 'Iod theo máu tới tuyến giáp và tập trung ở đó. Bấm "Chụp tuyến giáp".');
    } },
    { label: ic('target', 'Chụp tuyến giáp'), onClick: async () => {
      if (!st.drunk) { hnSfx.buzz(); status('Chưa có I-131', 'Bấm "Uống I-131" trước.'); return; }
      shot(ctx, Vc(0.85, B0 + 0.9, -0.45), { zoom: 0.55, hold: 4000 });
      await ctx.tween(2500, (q) => { st.img = q; paintMon(); });
      if (ctx.alive && G.B.visible) fx.beep({ f: 850, vol: 0.5 });
      status('Ảnh tuyến giáp: hai thuỳ hình cánh bướm', 'Đầu dò đếm tia γ phát ra từ I-131 tập trung trong tuyến giáp; chỗ sáng là chỗ hấp thụ nhiều iod.');
    } },
    sDay,
    sTm, sDs,
    { label: ic('shield', 'Tấm chắn: không'), onClick: () => { st.sh = (st.sh + 1) % 3; ctl[9].innerHTML = ic('shield', `Tấm chắn: ${SHIELD[st.sh].n}`); updC(); if (st.sh) fx.thud({ mass: st.sh, vol: 0.5 }); else fx.slide({ dur: 0.18, vol: 0.5 }); shot(ctx, Vc(-1.25, B0 + 0.4, 0.05), { zoom: 0.55, hold: 3000 }); status(`Che chắn: ${SHIELD[st.sh].n}`, st.sh === 2 ? 'Chì chặn phần lớn tia γ (số minh hoạ: còn 5 %).' : st.sh === 1 ? 'Bê tông chặn bớt tia γ (số minh hoạ: còn 25 %).' : 'Không có gì chắn giữa người và nguồn.'); } },
  ]);
  function showCtl() {
    ['A', 'B', 'C'].forEach((k, i) => ctl[i].classList.toggle('primary', active === k));
    ctl[3].style.display = active === 'A' ? '' : 'none';
    [4, 5, 6].forEach((i) => { ctl[i].style.display = active === 'B' ? '' : 'none'; });
    [7, 8, 9].forEach((i) => { ctl[i].style.display = active === 'C' ? '' : 'none'; });
  }
  ctx.runs.antoan = async () => {
    if (active !== 'C') await pick('C');
    st.tMin = 30; sTm.set(30); st.dist = 1; sDs.set(1); st.sh = 0; updC(); const d0 = dose();
    await ctx.sleep(900);
    st.dist = 3; sDs.set(3); st.tMin = 10; sTm.set(10); st.sh = 2; ctl[9].innerHTML = ic('shield', `Tấm chắn: ${SHIELD[2].n}`); updC();
    shot(ctx, Vc(-0.5, B0 + 0.5, 0.05), { zoom: 0.65, hold: 4000 });
    if (ctx.alive) ctx.info('Kiểm tra', `Đứng sát (1 m), 30 phút, không chắn: ≈ ${fix(d0, 0)} µSv. Làm nhanh (10 phút), đứng xa (3 m), có tấm chì: ≈ ${fix(dose(), 2)} µSv. Găng tay vải mỏng <b>không</b> chắn được tia γ.`);
  };
  wireShort(ctx.page);
  updA(); updB(); updC(); showCtl();
  status(NAME.A, HINT.A);
}

export const page713 = {
  title: 'Ứng dụng và an toàn phóng xạ',
  caption: ['Hình 7.13. Đo độ dày, chẩn đoán tuyến giáp, an toàn phóng xạ', 'Chọn trạm A, B, C; kéo thanh trượt của trạm'],
  html,
  scene,
};
