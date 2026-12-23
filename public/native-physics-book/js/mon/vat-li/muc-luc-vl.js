// Mục lục sách Vật lí: thẻ chương ở trang trái; trang phải = mỗi chương một dụng cụ đặc trưng, chạm vào để học tiếp chương đó.
// Tệp công khai: KHÔNG import tệp chương (chỉ nhận danh sách chương đã nạp).
import * as THREE from 'three';
import { sfx } from '../../engine/sfx.js';
import { teacher } from '../../engine/ui.js';
import { progress } from '../../progress.js';
import { CM, mat, inkEdges, shadowed, paperText } from './vl-kit.js';
import { beaker, hotplate, thermometer, tempColor } from './vl-lab.js';
import { barMagnet, compass, coilSpool } from './mem-kit.js';
import { xfCore } from './xc-kit.js';
import { dipole, waveTrain } from './sd-kit.js';
import { nucleus } from './hn-kit.js';
import { disc as mdisc, rbox as mrbox, P as MP } from './mem-kit.js';

const firstUnread = (l) => { for (let p = 1; p <= l.pages.length; p++) if (!progress.seen(l.id, p)) return p; return 1; };

/** Dụng cụ đặc trưng của từng chương (cao ≤ 1,6 để góc nhìn mô hình thấy trọn). */
function chapterTool(id) {
  const g = new THREE.Group();
  if (id === 'vat-li-nhiet') {
    const hp = hotplate({ wCm: 12, dCm: 12, hCm: 3 }); hp.setHeat(0.8);
    const b = beaker({ rCm: 3, hCm: 6, levelCm: 4, liquid: tempColor(80), mlStep: 50 });
    b.obj.position.y = hp.topY;
    const th = thermometer({ tMin: -20, tMax: 120, step: 20, minor: 5, stemCm: 5.3, boardCm: 6.5, wCm: 4 });
    th.set(80, true); th.obj.position.set(0, hp.topY + b.yIn + 0.4 * CM, -0.6 * CM);
    g.add(hp.obj, b.obj, th.obj);
  } else if (id === 'khi-li-tuong') {
    const R = 2.2 * CM, H = 11 * CM;
    const base = inkEdges(new THREE.Mesh(new THREE.CylinderGeometry(4 * CM, 4 * CM, 0.7 * CM, 40), mat('dark')));
    base.position.y = 0.35 * CM;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 40, 1, true), mat('glass'));
    tube.position.y = 0.7 * CM + H / 2;
    const gas = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.005, R - 0.005, 6 * CM, 32), new THREE.MeshStandardMaterial({ color: 0x9fc2d6, transparent: true, opacity: 0.3, depthWrite: false }));
    gas.position.y = 0.7 * CM + 3 * CM;
    const piston = inkEdges(new THREE.Mesh(new THREE.CylinderGeometry(R - 0.004, R - 0.004, 1 * CM, 40), mat('steel')));
    piston.position.y = 0.7 * CM + 6.5 * CM;
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * CM, 0.25 * CM, 5 * CM, 16), mat('steel'));
    rod.position.y = 0.7 * CM + 9.5 * CM;
    g.add(base, tube, gas, piston, rod);
  } else if (id === 'tu-truong') {
    // nam châm thẳng + la bàn (phong cách minh hoạ mềm của Chương 3)
    const m = barMagnet(0.9, 0.22, 0.14); m.position.z = 0.2; g.add(m);
    [[-0.5, -0.3], [0, -0.35], [0.5, -0.3]].forEach(([x, z]) => { const c = compass(0.12); c.obj.position.set(x, 0, z); c.aim(-x || -1, x ? 0.4 * Math.sign(x) : 0); c.snap(); g.add(c.obj); });
    return g;
  } else if (id === 'cam-ung-dien-tu') {
    // ống dây + nam châm thẳng đưa vào lòng ống (thí nghiệm Faraday)
    const c = coilSpool({ R: 0.15, L: 0.55, turns: 14 }); c.obj.position.set(-0.3, 0, 0); g.add(c.obj);
    const m = barMagnet(0.6, 0.16, 0.11); m.rotation.y = Math.PI; m.position.set(0.35, c.H - 0.055, 0); g.add(m);
    return g;
  } else if (id === 'xoay-chieu') {
    // máy biến áp nhỏ: lõi lá thép + hai cuộn dây
    const xf = xfCore({ W: 0.9, H: 0.75, t: 0.16, dz: 0.24 });
    xf.obj.add(xf.coil(-1, 10, { h: 0.75 - 0.32 - 0.06 }), xf.coil(1, 4, { h: 0.75 - 0.32 - 0.06 }));
    g.add(xf.obj);
    return g;
  } else if (id === 'song-dien-tu') {
    // ăng-ten lưỡng cực + đoạn sóng điện từ (E đứng, B nằm) lan ra bên phải
    // gọn trong bề rộng một cột (≥ 6 chương: các cột cách nhau ~0,8)
    const d = dipole({ yc: 0.7, half: 0.36, base: 0.32 }); d.obj.position.set(-0.28, 0, 0); g.add(d.obj);
    const w = waveTrain({ x0: -0.16, x1: 0.42, y: 0.7, n: 28, ampE: 0.24, ampB: 0.24 });
    w.set((x) => Math.cos(((x + 0.16) / 0.29) * Math.PI * 2)); g.add(w.obj);
    return g;
  } else if (id === 'hat-nhan') {
    // hạt nhân carbon (6 proton đỏ, 6 neutron xám) trên giá đồng thau
    const foot = mdisc(0.22, 0.04, MP.wood, { seg: 28 }); g.add(foot);
    const post = mdisc(0.025, 0.42, MP.brass, { seg: 12 }); post.position.y = 0.04; g.add(post);
    const nu = nucleus({ Z: 6, N: 6, r: 0.075, cap: 12 }); nu.obj.position.y = 0.46 + nu.R * 0.9; g.add(nu.obj);
    return g;
  } else if (id === 'on-tap-10-11') {
    // Chương 8: đĩa quay đứng có chốt (chuyển động tròn đều ↔ dao động điều hoà) trên giá gỗ
    const foot = mdisc(0.22, 0.04, MP.wood, { seg: 28 }); g.add(foot);
    const post = mdisc(0.025, 0.36, MP.steel, { seg: 12 }); post.position.set(0, 0.04, -0.05); g.add(post);
    const wheel = mdisc(0.24, 0.04, 0xe7dfcc, { seg: 40, y0: -0.02 }); wheel.rotation.x = Math.PI / 2; wheel.position.y = 0.42; g.add(wheel);
    const spoke = mdisc(0.012, 0.22, 0xc8553d, { seg: 8 }); spoke.rotation.z = -Math.PI / 2.6; spoke.position.set(0, 0.42, 0.025); g.add(spoke);
    const pin = mdisc(0.03, 0.08, 0xd9a441, { seg: 14 }); pin.rotation.x = Math.PI / 2; pin.position.set(0.17, 0.5, 0.02); g.add(pin);
    return g;
  } else {
    const box = inkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.4), mat('plastic')));
    box.position.y = 0.2; g.add(box);
  }
  return shadowed(g);
}

export function makeToc(CONTENT) {
  const cards = CONTENT.slice().sort((a, b) => a.no - b.no).map((l) => `
  <button class="lesson-card" data-go="${l.id}/1">
    <div class="no">Chương ${l.no} · ${l.grade}</div>
    <div class="t">${l.title}</div>
    <div class="m">${l.summary} · ${l.pages.length} trang</div>
    <div data-prog="${l.id}"></div>
  </button>`).join('');
  return {
    id: 'muc-luc',
    no: 0,
    title: 'Mục lục',
    pages: [{
      title: 'Mục lục',
      caption: ['Hình 0. Các chương đã có của cuốn sách', 'Chạm vào dụng cụ để học tiếp chương đó'],
      html: `
<p class="lead">Mỗi trải trang có hai nửa: bên trái là kiến thức, bên phải là dụng cụ thí nghiệm 3D dựng đúng kích thước và số liệu của đề.</p>
<div class="prog-total" data-prog-total></div>
<div class="toc-lessons">
${cards}
</div>
<h3>Cách dùng sách</h3>
<ul>
  <li><b>Kéo</b> để xoay mô hình, <b>cuộn</b> để phóng to; nút <b>Mặt cắt</b> bật/tắt phần cắt một phần tư để nhìn vào bên trong.</li>
  <li>Gặp phiếu <b>"Dự đoán trước khi xem"</b>, hãy chọn đáp án trước rồi mới chạy mô hình để kiểm tra.</li>
  <li>Đọc số trên dụng cụ (đồng hồ, nhiệt kế, cân) rồi so với lời giải ở trang trái.</li>
  <li>Phím <b>←</b> <b>→</b> để lật trang. Nút <b>mũ tốt nghiệp</b> ở thanh dưới bật ghi chú cho giáo viên.</li>
</ul>
${teacher('<p>Chế độ giáo viên hiện các ghi chú: phần nào của mô hình là tượng trưng, số liệu đề được chọn thế nào, hiểu nhầm thường gặp.</p>')}`,
      scene(ctx) {
        // Lưới tối đa 4 cột: mỗi chương một bục (dụng cụ tự co cho vừa ô), tên + tiến độ in trên giấy ngay trước bục.
        // (Bản cũ xếp mọi chương trên một hàng → từ 7–8 chương dụng cụ chồng lên nhau.)
        const list = CONTENT.slice().sort((a, b) => a.no - b.no);
        const n = list.length, cols = Math.min(4, Math.max(1, n)), rows = Math.ceil(n / cols);
        const GX = 1.3, rowZ = rows > 1 ? [-1.4, 1.0] : [-0.4];
        const CELL = { w: 0.95, d: 0.62, h: 0.72 };
        list.forEach((l, i) => {
          const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
          const x = (col - (inRow - 1) / 2) * GX, z = rowZ[Math.min(row, rowZ.length - 1)];
          // bục gỗ phủ giấy kem
          const plinth = mrbox(1.12, 0.06, 0.82, 0.03, 0xb98a52); plinth.position.set(x, 0, z); ctx.add(plinth, { delay: 100 + i * 80 });
          const top = mrbox(1.04, 0.012, 0.74, 0.02, 0xefe6d2, { crease: 0, shadow: false }); top.position.set(x, 0.06, z); ctx.add(top, { pop: false });
          // dụng cụ: đo khung bao rồi co cho vừa ô, đặt giữa bục
          const tool = chapterTool(l.id);
          const bb = new THREE.Box3().setFromObject(tool), sz = bb.getSize(new THREE.Vector3()), c = bb.getCenter(new THREE.Vector3());
          const k = Math.min(1, CELL.w / Math.max(sz.x, 1e-3), CELL.d / Math.max(sz.z, 1e-3), CELL.h / Math.max(sz.y, 1e-3));
          const holder = new THREE.Group(); holder.add(tool); tool.position.set(-c.x, -bb.min.y, -c.z);
          holder.scale.setScalar(k); holder.position.set(x, 0.072, z);
          ctx.add(holder, { delay: 200 + i * 120 });
          ctx.pick(holder, () => { sfx.tap({ vol: 0.5 }); location.hash = `#/vat-li/${l.id}/${firstUnread(l)}`; });
          ctx.pick(plinth, () => { sfx.knock({ vol: 0.55 }); location.hash = `#/vat-li/${l.id}/${firstUnread(l)}`; });
          // chữ in trên giấy trước bục: "Chương n", tên, thanh tiến độ + số trang đã đọc
          const s2 = progress.chapter(l), zt = z + 0.55;
          const no = paperText(`Chương ${l.no}`, { h: 0.1, weight: 700, color: '#6b6250' }); no.position.set(x, 0.004, zt); ctx.add(no, { pop: false });
          const name = paperText(l.title, { h: 0.118, weight: 800, color: '#24466e' }); name.position.set(x, 0.004, zt + 0.17); ctx.add(name, { pop: false });
          const BW = 0.62, frac = s2.pages ? s2.read / s2.pages : 0;
          const bar = mrbox(BW, 0.006, 0.05, 0.02, 0xd8ccb2, { crease: 0, edge: false, shadow: false }); bar.position.set(x - 0.2, 0.002, zt + 0.33); ctx.add(bar, { pop: false });
          if (frac > 0) { const fill = mrbox(Math.max(0.03, BW * frac), 0.008, 0.05, 0.02, s2.done ? 0x3f7a4c : 0xc8553d, { crease: 0, edge: false, shadow: false }); fill.position.set(x - 0.2 - BW / 2 + (BW * frac) / 2, 0.003, zt + 0.33); ctx.add(fill, { pop: false }); }
          const pr = paperText(`${s2.read}/${s2.pages}`, { h: 0.095, weight: 700, color: s2.done ? '#3f7a4c' : '#6b6250' }); pr.position.set(x + 0.33, 0.004, zt + 0.33); ctx.add(pr, { pop: false });
        });
        ctx.status('<div class="st-op">Mục lục sách Vật lí</div>Chạm vào dụng cụ của một chương để học tiếp từ trang chưa đọc.');
      },
    }],
  };
}
