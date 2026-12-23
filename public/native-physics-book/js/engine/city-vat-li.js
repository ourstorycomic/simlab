// Phong cảnh "Thành phố" của môn Vật lí = THÀNH PHỐ NĂNG LƯỢNG LÚC HOÀNG HÔN (người dùng chọn phương án 1, 2026-12-10;
// đã thử "công viên giải trí" nhưng bị chê trẻ con — cần hiện đại, công nghệ).
// Trời tím than lúc chạng vạng, nhà kính – thép sẫm màu lên đèn, viền neon; đường dây điện cao thế có xung sáng chạy;
// tàu đệm từ trắng có đèn xanh dưới gầm chạy vòng quanh sách. Mỗi chương một khu công nghệ chạy đúng hiện tượng:
//  1 Nhiệt: lò nung trong nhà kính, ống dẫn nhiệt đổi màu xanh → cam theo nhiệt độ, tháp nhiệt kế LED, ống khói nhả hơi
//  2 Khí: khinh khí cầu phát sáng bay lên khi đầu đốt bùng (khí nóng nở ra), bồn khí cầu, đồng hồ áp suất
//  3 Từ trường: cổng nam châm chữ U, đường sức neon chảy từ N sang S, tàu đệm từ trên ray nâng, la bàn ảnh nổi
//  4 Cảm ứng điện từ: tua-bin gió quay theo cơn gió → xung điện chạy theo cáp → toà nhà sáng đèn theo tốc độ quay
//  5 Xoay chiều: trạm biến áp, cột điện thép, xung sáng dao động qua lại trên dây, màn hình dao động kí sin
//  6 Sóng điện từ: tháp viễn thông, chảo radar quay, vòng sóng lan theo màu phổ, vệ tinh bay quỹ đạo
//  7 Hạt nhân: hai tháp làm mát phả hơi, vòm lò phản ứng có vành sáng, mô hình nguyên tử ảnh nổi phía trên
//  8 Ôn tập 10–11 (cơ học): vòng quay quan sát có viền LED, con lắc Foucault trong nhà kính tròn
// Toạ độ khu: tấm 4,4 × 3,2, mặt trước (+z) quay về phía sách; vật cao đặt phía sau (z ≤ 0), biển tên ở z 1,42.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex } from './toys.js';
import { mesh, at, box, cyl, ball, softDot, sign, cloud, loopRail, runCars, chapterPin } from './scene-kit.js';

/* ---------- Bảng màu: thép sẫm + kính + neon ---------- */
const C = {
  ink: 0x232a40, graph: 0x3a4259, steel: 0x8d99ad, white: 0xe6ebf2, glass: 0x7fb8d8,
  cyan: 0x3fe0ff, blue: 0x3b7bff, magenta: 0xff4fb3, amber: 0xffb340, lime: 0x8dff6a, violet: 0x9b7bff,
  red: 0xff4b45, orange: 0xff8a2a, copper: 0xc9793f,
};
const NAMES = ['', 'Vật lí nhiệt', 'Khí lí tưởng', 'Từ trường', 'Cảm ứng điện từ', 'Xoay chiều', 'Sóng điện từ', 'Hạt nhân', 'Ôn tập 10–11'];
const SPECTRUM = [0xff4b4b, 0xff9a2e, 0xffe14a, 0x52e06a, 0x3f8ff0, 0x9a5cf0];
const NEON = [C.cyan, C.magenta, C.amber, C.lime, C.violet, C.cyan, C.magenta, C.amber];

/* ---------- Dụng cụ nhỏ ---------- */
const TAU = Math.PI * 2;
/** bước thời gian an toàn (khung đầu tiên dt có thể NaN / âm) */
const step = (dt) => (Number.isFinite(dt) ? Math.max(0, Math.min(dt, 0.05)) : 0.016);
/** vật liệu tự phát sáng (đèn, lửa) — keep: không bị chỉnh độ nhám/phản chiếu */
function glowMat(color, k = 1) {
  const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.4 });
  m.userData.keep = true;
  return m;
}
const glowBall = (r, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), mat); m.castShadow = false; return m; };
/** neon: không nhận ánh sáng (MeshBasic), add = cộng màu */
const neonMat = (color, opacity = 1, add = false) => new THREE.MeshBasicMaterial({
  color, transparent: opacity < 1 || add, opacity, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
});
const curve = (pts, closed = false) => new THREE.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : new THREE.Vector3(...p))), closed);
/** thanh thẳng nối hai điểm */
function rod(a, b, r, color, mat) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = mat ? new THREE.Mesh(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 8), mat) : cyl(r, r, A.distanceTo(B), color, 8);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
/** kính trong (không ghi độ sâu để thấy vật bên trong) */
const glassMat = (opacity = 0.28, color = C.glass) => new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.08, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });

/** cửa sổ sáng đèn (ảnh phát sáng) — tông ấm hoặc lạnh */
function winTex(cols, rows, lit = 0.55, warm = true) {
  return canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    const cw = W / cols, ch = H / rows;
    const on = warm ? ['#ffd27a', '#ffc46a', '#ffe6b0'] : ['#8fe9ff', '#bff3ff', '#6fd0ff'];
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      g.fillStyle = Math.random() < lit ? on[(i + j) % 3] : '#1b2133';
      g.fillRect(i * cw + cw * 0.14, j * ch + ch * 0.18, cw * 0.72, ch * 0.6);
    }
  });
}
/** toà nhà kính – thép: thân sẫm, bốn mặt cửa sổ sáng, viền neon trên mái → Group (đáy y = 0), userData.win = vật liệu cửa sổ */
function tower(w, h, d, { cols = 3, rows = 8, warm = true, neon = C.cyan, color = C.graph, lit = 0.55 } = {}) {
  const g = new THREE.Group();
  g.add(at(box(w, h, d, color, 0.04), 0, h / 2, 0));
  const win = new THREE.MeshStandardMaterial({ color: 0x1b2133, emissive: 0xffffff, emissiveMap: winTex(cols, rows, lit, warm), emissiveIntensity: 0.55, roughness: 0.25, metalness: 0.2 });
  win.userData.win = true; win.userData.keep = true;
  [[0, d / 2 + 0.004, 0, w], [Math.PI, -d / 2 - 0.004, 0, w], [Math.PI / 2, 0, w / 2 + 0.004, d], [-Math.PI / 2, 0, -w / 2 - 0.004, d]].forEach(([ry, z, x, ww]) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(ww * 0.86, h * 0.88), win);
    p.position.set(x, h / 2, z); p.rotation.y = ry; g.add(p);
  });
  const nm = neonMat(neon);
  [d / 2, -d / 2].forEach((z) => g.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, 0.025, 0.025), nm), 0, h + 0.005, z)));
  [w / 2, -w / 2].forEach((x) => g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, d), nm), x, h + 0.005, 0)));
  g.userData.win = win;
  return g;
}
/** cột hơi / khói (sprite) → Group có tick(t, mạnh 0…1) */
function steam({ n = 8, every = 0.4, life = 2.4, rise = 1.4, size = [0.3, 1.0], color = 'rgba(232,236,246,1)', drift = [0, 0], opacity = 0.9 } = {}) {
  const g = new THREE.Group();
  const tex = softDot(color);
  const list = Array.from({ length: n }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, opacity: 0, fog: false }));
    s.raycast = () => {};
    g.add(s); return s;
  });
  let last = -9, idx = 0;
  g.userData.tick = (t, power = 1) => {
    if (power > 0.05 && t - last > every / Math.max(power, 0.25)) {
      last = t;
      const s = list[idx++ % n];
      s.userData.born = t; s.userData.p = power; s.userData.j = (Math.random() - 0.5) * 0.14;
    }
    list.forEach((s) => {
      if (s.userData.born === undefined) return;
      const k = (t - s.userData.born) / life;
      if (k > 1) { s.material.opacity = 0; return; }
      s.position.set(drift[0] * k + s.userData.j, k * rise, drift[1] * k + s.userData.j * 0.5);
      s.scale.setScalar(size[0] + k * (size[1] - size[0]));
      s.material.opacity = Math.min(1, k * 6) * (1 - k) * opacity * s.userData.p;
    });
  };
  return g;
}
/** quầng sáng cộng màu (đèn, lửa) */
function halo(color, s = 1) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: softDot(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 }));
  sp.scale.setScalar(s); sp.raycast = () => {};
  return sp;
}
/** chấm sáng chạy dọc một đường cong: tick(dt, tốc độ (vòng/giây), hiện/ẩn) */
function pulses(cv, n, color, r = 0.04) {
  const g = new THREE.Group();
  const m = neonMat(color);
  const dots = Array.from({ length: n }, (_, i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), m); d.userData.ph = i / n; g.add(d); return d; });
  let u0 = 0;
  g.userData.tick = (dt, speed = 0.2, on = true) => {
    u0 = (u0 + speed * step(dt) + 1) % 1;
    dots.forEach((d) => { d.visible = on; d.position.copy(cv.getPointAt((d.userData.ph + u0) % 1)); });
  };
  return g;
}
/** cột điện cao thế khung giàn thép cao h, xà rộng w → Group, userData.tips = điểm treo dây (cục bộ) */
function pylon(h = 2.4, w = 1.0, color = C.steel) {
  const g = new THREE.Group();
  const b = 0.32, t = 0.08;
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => g.add(rod([sx * b, 0, sz * b], [sx * t, h, sz * t], 0.018, color)));
  for (let k = 0; k < 4; k++) {
    const y0 = (k / 4) * h, y1 = ((k + 1) / 4) * h, r0 = b + (t - b) * (k / 4), r1 = b + (t - b) * ((k + 1) / 4);
    [-1, 1].forEach((sx) => { g.add(rod([sx * r0, y0, r0], [-sx * r1, y1, r1], 0.01, color), rod([sx * r0, y0, -r0], [-sx * r1, y1, -r1], 0.01, color)); });
  }
  [h * 0.78, h * 0.95].forEach((y, i) => g.add(rod([-w / 2 + i * 0.15, y, 0], [w / 2 - i * 0.15, y, 0], 0.02, color)));
  const tips = [];
  [[-w / 2 + 0.05, h * 0.78], [w / 2 - 0.05, h * 0.78], [-w / 2 + 0.2, h * 0.95], [w / 2 - 0.2, h * 0.95]].forEach(([x, y]) => {
    for (let i = 0; i < 3; i++) g.add(at(cyl(0.03, 0.03, 0.03, 0xdfe6ee, 10), x, y - 0.03 - i * 0.04, 0));
    tips.push(new THREE.Vector3(x, y - 0.14, 0));
  });
  g.add(at(glowBall(0.035, glowMat(C.red, 1.2)), 0, h + 0.04, 0));
  g.userData.tips = tips;
  return g;
}
/** dây võng giữa hai điểm */
function sagCurve(A, B, sag = 0.3) {
  return curve(Array.from({ length: 13 }, (_, i) => { const k = i / 12; return A.clone().lerp(B, k).add(new THREE.Vector3(0, -Math.sin(k * Math.PI) * sag, 0)); }));
}

/** sân khu: kính sẫm có lưới mảnh, viền màu nhấn */
function plazaTex(accent) {
  return canvasTex(512, 384, (g, W, H) => {
    g.fillStyle = '#2b3350'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(140,180,230,.16)'; g.lineWidth = 2;
    for (let x = 0; x <= W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    for (let y = 0; y <= H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    g.strokeStyle = accent; g.globalAlpha = 0.35; g.lineWidth = 6; g.strokeRect(14, 14, W - 28, H - 28); g.globalAlpha = 1;
  });
}
/** mặt đất thành phố: khối phố sẫm, đường vạch vàng, chấm đèn */
function cityGround() {
  const t = canvasTex(1024, 1024, (g, W, H) => {
    g.fillStyle = '#2a3049'; g.fillRect(0, 0, W, H);
    const B = 256;
    for (let y = 0; y < H; y += B) for (let x = 0; x < W; x += B) {
      g.fillStyle = (x + y) % (B * 2) ? '#323a58' : '#2e3552'; g.fillRect(x + 30, y + 30, B - 60, B - 60);
      g.strokeStyle = 'rgba(120,170,230,.12)'; g.lineWidth = 2;
      for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x + 30, y + 30 + k * (B - 60) / 4); g.lineTo(x + B - 30, y + 30 + k * (B - 60) / 4); g.stroke(); }
    }
    g.strokeStyle = 'rgba(255,190,90,.55)'; g.lineWidth = 3; g.setLineDash([18, 16]);
    for (let k = 0; k <= W; k += B) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, H); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(W, k); g.stroke(); }
    g.setLineDash([]);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = ['rgba(255,210,122,.7)', 'rgba(127,232,255,.6)', 'rgba(255,120,200,.45)'][i % 3];
      g.beginPath(); g.arc(Math.random() * W, Math.random() * H, 2 + Math.random() * 2.5, 0, TAU); g.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
}

/* ====================================================================== */
/*  8 KHU — mỗi hàm trả Group (đáy y = 0, mặt trước +z),                    */
/*  userData.tick(t, dt), userData.pinY độ cao cột ghim                     */
/* ====================================================================== */
const DISTRICTS = [
  // 1 · Vật lí nhiệt — lò nung trong nhà kính; ống dẫn nhiệt và tháp nhiệt kế đổi theo nhiệt độ; ống khói nhả hơi
  () => {
    const g = new THREE.Group();
    const hall = new THREE.Group(); hall.position.set(-0.55, 0, -0.45); g.add(hall);
    hall.add(at(box(1.9, 0.1, 1.2, C.ink, 0.03), 0, 0.05, 0));
    hall.add(at(new THREE.Mesh(new RoundedBoxGeometry(1.8, 1.0, 1.1, 2, 0.05), glassMat(0.22)), 0, 0.6, 0));
    [[-0.9, -0.55], [0.9, -0.55], [0.9, 0.55], [-0.9, 0.55]].forEach(([x, z]) => hall.add(at(box(0.06, 1.0, 0.06, C.graph, 0.01), x, 0.6, z)));
    hall.add(at(box(1.9, 0.08, 1.2, C.graph, 0.02), 0, 1.13, 0));
    [-0.55, 0.55].forEach((z) => hall.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.02, 0.02), neonMat(C.amber)), 0, 1.18, z)));
    // lò nung: vỏ thép, miệng lò đỏ cam sáng theo nhiệt độ
    const furnM = glowMat(C.orange, 0.6);
    hall.add(at(cyl(0.34, 0.38, 0.7, C.steel, 24), -0.2, 0.45, 0));
    const mouth = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 24), furnM); mouth.position.set(-0.2, 0.81, 0); hall.add(mouth);
    const core = at(glowBall(0.24, furnM), -0.2, 0.62, 0.18); core.scale.set(1, 0.6, 0.35); hall.add(core);
    const hl = at(halo('rgba(255,150,60,1)', 1.6), -0.2, 0.9, 0); hall.add(hl);
    // bàn điều khiển + màn hình
    hall.add(at(box(0.4, 0.4, 0.3, C.graph, 0.04), 0.5, 0.3, 0.2), at(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.16), neonMat(0x2a6f8f)), 0.5, 0.45, 0.36));
    // ống khói thép sọc đỏ + đèn báo + hơi nước
    const stack = new THREE.Group(); stack.position.set(-1.35, 0, -0.95); g.add(stack);
    stack.add(at(cyl(0.12, 0.18, 2.5, C.white, 20), 0, 1.25, 0));
    [1.9, 2.3].forEach((y) => stack.add(at(cyl(0.13, 0.13, 0.12, C.red, 20), 0, y, 0)));
    const beacon = glowMat(C.red, 1.2); stack.add(at(glowBall(0.04, beacon), 0, 2.55, 0));
    const plume = at(steam({ n: 10, every: 0.3, life: 3, rise: 1.6, size: [0.25, 1.1], drift: [0.4, -0.2] }), 0, 2.5, 0); stack.add(plume);
    // ống dẫn nhiệt từ lò ra bộ trao đổi nhiệt (xanh lạnh → cam nóng)
    const pipeM = glowMat(C.blue, 0.5);
    const pipeCv = curve([[-0.55, 0.5, -0.1], [-0.1, 0.5, 0.25], [0.5, 0.25, 0.35], [0.95, 0.25, 0.35]]);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(pipeCv, 40, 0.045, 8), pipeM));
    const hx = new THREE.Group(); hx.position.set(1.1, 0, 0.35); g.add(hx);
    hx.add(at(box(0.3, 0.5, 0.5, C.graph, 0.04), 0, 0.25, 0));
    for (let i = 0; i < 7; i++) hx.add(at(box(0.32, 0.4, 0.015, C.steel, 0.005), 0, 0.28, -0.2 + i * 0.066));
    const flow = pulses(pipeCv, 6, C.amber, 0.03); g.add(flow);
    // tháp nhiệt kế LED
    const th = new THREE.Group(); th.position.set(1.25, 0, -0.75); g.add(th);
    th.add(at(box(0.36, 0.14, 0.36, C.ink, 0.03), 0, 0.07, 0));
    th.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 2.1, 16, 1, true), glassMat(0.3, 0xdff3ff)), 0, 1.2, 0));
    const colM = glowMat(C.red, 1);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), colM); th.add(col);
    th.add(at(glowBall(0.11, colM), 0, 0.22, 0));
    for (let i = 0; i < 10; i++) th.add(at(new THREE.Mesh(new THREE.BoxGeometry(i % 5 ? 0.06 : 0.11, 0.008, 0.008), neonMat(0xdfe6ee)), 0.13, 0.4 + i * 0.19, 0));
    const cold = new THREE.Color(C.blue), hot = new THREE.Color(C.orange);
    g.userData.tick = (t, dt) => {
      const T = 0.5 + 0.5 * Math.sin(t * 0.4);
      const c = cold.clone().lerp(hot, T);
      pipeM.color.copy(c); pipeM.emissive.copy(c); pipeM.emissiveIntensity = 0.4 + T * 0.8;
      furnM.emissiveIntensity = 0.4 + T * 1.6; hl.material.opacity = 0.2 + T * 0.7;
      const L = 0.2 + T * 1.75; col.scale.y = L; col.position.y = 0.3 + L / 2;
      colM.color.copy(c); colM.emissive.copy(c);
      flow.userData.tick(dt, 0.1 + T * 0.4, T > 0.15);
      plume.userData.tick(t, 0.3 + T * 0.7);
      beacon.emissiveIntensity = Math.sin(t * 3) > 0.6 ? 1.6 : 0.15;
    };
    g.userData.pinY = 3.3;
    return g;
  },

  // 2 · Khí lí tưởng — khinh khí cầu phát sáng: đầu đốt bùng → khí nóng nở ra → bay lên; hai quả lệch pha; bồn khí cầu
  () => {
    const g = new THREE.Group();
    const balloon = (x, z, c1, c2, ph) => {
      const root = new THREE.Group(); g.add(root);
      const b = new THREE.Group(); root.add(b);
      const tex = canvasTex(512, 256, (cx, W, H) => {
        for (let i = 0; i < 16; i++) { cx.fillStyle = i % 2 ? c1 : c2; cx.fillRect(i * W / 16, 0, W / 16 + 1, H); }
        cx.fillStyle = 'rgba(255,255,255,.18)'; cx.fillRect(0, H * 0.42, W, 10);
      });
      const envM = new THREE.MeshStandardMaterial({ map: tex, emissive: 0xff9a40, emissiveIntensity: 0.1, emissiveMap: tex, roughness: 0.5 });
      envM.userData.keep = true;
      const env = new THREE.Mesh(new THREE.LatheGeometry([[0.1, 0], [0.2, 0.12], [0.42, 0.45], [0.56, 0.82], [0.6, 1.08], [0.52, 1.36], [0.32, 1.58], [0, 1.66]].map(([r, y]) => new THREE.Vector2(r, y)), 32), envM);
      env.position.y = 0.48; env.castShadow = true; b.add(env);
      b.add(at(box(0.26, 0.18, 0.26, C.graph, 0.03), 0, 0.09, 0));
      b.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.015, 0.27), neonMat(C.cyan)), 0, 0.18, 0));
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => b.add(rod([sx * 0.12, 0.18, sz * 0.12], [sx * 0.09, 0.48, sz * 0.09], 0.007, C.steel)));
      const fM = glowMat(C.orange, 1.4);
      const flame = at(new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24, 12), fM), 0, 0.4, 0); flame.castShadow = false; b.add(flame);
      const inner = at(halo('rgba(255,170,80,1)', 1.2), 0, 0.95, 0); b.add(inner);
      const tether = rod([0, 0, 0], [0, 1, 0], 0.006, 0, neonMat(0xcfd8e6)); g.add(tether);
      const anchor = at(cyl(0.08, 0.1, 0.08, C.graph, 12), x + 0.3, 0.04, z + 0.2); g.add(anchor);
      const base = new THREE.Vector3(x, 0, z);
      return (t) => {
        const heat = 0.5 + 0.5 * Math.sin(t * 0.45 + ph);
        flame.scale.set(1, 0.4 + heat * 1.4 + Math.sin(t * 21 + ph) * 0.1, 1);
        envM.emissiveIntensity = 0.05 + heat * 0.55; inner.material.opacity = heat * 0.6;
        env.scale.setScalar(0.92 + heat * 0.1); // khí nóng nở ra
        const y = 0.35 + heat * 1.05;
        root.position.set(base.x, y, base.z); b.rotation.y = t * 0.15 + ph;
        const top = new THREE.Vector3(base.x, y + 0.02, base.z), a = anchor.position.clone().setY(0.08);
        tether.position.copy(a).add(top).multiplyScalar(0.5);
        tether.scale.y = a.distanceTo(top);
        tether.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().sub(a).normalize());
      };
    };
    const b1 = balloon(-1.05, -0.45, '#ff6a3d', '#2c2f4a', 0);
    const b2 = balloon(0.05, -0.85, '#3fc6ff', '#2c2f4a', Math.PI);
    // bồn khí cầu trên chân thép, vành sáng + đồng hồ áp suất
    const needles = [[1.25, -0.6, 0.48], [1.45, 0.35, 0.36]].map(([x, z, r], i) => {
      const k = new THREE.Group(); k.position.set(x, 0, z); g.add(k);
      [0, 1, 2, 3].forEach((j) => { const a = j / 4 * TAU + 0.4; k.add(rod([Math.cos(a) * r * 0.75, 0, Math.sin(a) * r * 0.75], [Math.cos(a) * r * 0.62, r * 1.2, Math.sin(a) * r * 0.62], 0.025, C.steel)); });
      k.add(at(ball(r, C.white, 28), 0, r * 1.45, 0));
      const ring = at(new THREE.Mesh(new THREE.TorusGeometry(r * 1.005, 0.012, 6, 48), neonMat(i ? C.lime : C.cyan)), 0, r * 1.45, 0); ring.rotation.x = Math.PI / 2; k.add(ring);
      const dial = new THREE.Group(); dial.position.set(0, r * 1.45, r + 0.01); k.add(dial);
      dial.add(new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), new THREE.MeshBasicMaterial({ color: 0x14203a })));
      dial.add(at(new THREE.Mesh(new THREE.RingGeometry(0.085, 0.1, 24, 1, -Math.PI * 0.25, Math.PI * 1.5), neonMat(C.cyan)), 0, 0, 0.002));
      const ndl = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.08, 0.004), neonMat(C.amber)); ndl.geometry.translate(0, 0.035, 0); ndl.position.z = 0.004;
      dial.add(ndl);
      return ndl;
    });
    g.add(rod([1.25, 0.12, -0.12], [1.45, 0.12, 0.0], 0.025, C.steel));
    g.userData.tick = (t) => {
      b1(t); b2(t);
      needles.forEach((n, i) => { n.rotation.z = -Math.sin(t * 0.45 + i * Math.PI) * 0.8; });
    };
    g.userData.pinY = 3.6;
    return g;
  },

  // 3 · Từ trường — cổng nam châm chữ U, đường sức neon N → S, tàu đệm từ trên ray nâng, la bàn ảnh nổi
  () => {
    const g = new THREE.Group();
    const mag = new THREE.Group(); mag.position.set(0, 0, -0.4); g.add(mag);
    const R = 0.8, r = 0.2, H = 1.25;
    [[-1, 0xd8453f, C.red], [1, 0x3a6fd8, C.blue]].forEach(([sx, c, nc]) => {
      mag.add(at(box(r * 2, H, r * 2, c, 0.05), sx * R, 0.3 + H / 2, 0));
      mag.add(at(box(r * 2.02, 0.3, r * 2.02, C.steel, 0.04), sx * R, 0.15, 0));
      const arc = at(mesh(new THREE.TorusGeometry(R, r, 4, 24, Math.PI / 2), c), 0, 0.3 + H, 0);
      arc.rotation.z = sx < 0 ? Math.PI / 2 : 0; mag.add(arc);
      mag.add(at(new THREE.Mesh(new THREE.BoxGeometry(r * 2.06, 0.03, r * 2.06), neonMat(nc)), sx * R, 0.31, 0));
      const lab = sign(sx < 0 ? 'N' : 'S', { w: 0.26, h: 0.26, bg: '#141a2e', fg: sx < 0 ? '#ff7a72' : '#7fb4ff', fs: 700 });
      lab.position.set(sx * R, 1.05, r + 0.012); mag.add(lab);
    });
    // đường sức neon trên mặt đất, chấm sáng chạy từ N sang S
    const arcs = [0.3, 0.6, 0.9].map((k) => curve(Array.from({ length: 41 }, (_, i) => { const a = Math.PI - (i / 40) * Math.PI; return [Math.cos(a) * R, 0.03, -0.4 + Math.sin(a) * k]; })));
    const lineM = neonMat(C.cyan, 0.55, true);
    arcs.forEach((cv) => g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.012, 5), lineM)));
    const fl = arcs.map((cv) => { const p = pulses(cv, 4, 0xbff7ff, 0.035); g.add(p); return p; });
    // ray nâng (elip trên cột) + tàu đệm từ
    const cz = -0.35, rx = 1.8, rz = 1.0, TY = 0.62;
    const loop = curve(Array.from({ length: 64 }, (_, i) => { const a = i / 64 * TAU; return [Math.cos(a) * rx, TY, cz + Math.sin(a) * rz]; }), true);
    g.add(mesh(new THREE.TubeGeometry(loop, 128, 0.055, 8, true), C.white));
    const strip = curve(loop.getPoints(128).map((p) => p.clone().setY(TY + 0.05)), true);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(strip, 128, 0.018, 5, true), neonMat(C.cyan)));
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.add(at(cyl(0.035, 0.05, TY, C.graph, 8), Math.cos(a) * rx, TY / 2, cz + Math.sin(a) * rz)); }
    const car = new THREE.Group(); g.add(car);
    const body = mesh(new THREE.CapsuleGeometry(0.11, 0.5, 6, 14), C.white); body.rotation.z = Math.PI / 2; body.position.y = 0.17; car.add(body);
    car.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.225), new THREE.MeshStandardMaterial({ color: 0x14203a, roughness: 0.1, metalness: 0.4 })), 0, 0.2, 0));
    car.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.18), neonMat(C.cyan, 0.85, true)), 0, 0.06, 0));
    // la bàn ảnh nổi trên bệ
    const comp = new THREE.Group(); comp.position.set(1.65, 0, 0.75); g.add(comp);
    comp.add(at(cyl(0.3, 0.34, 0.12, C.graph, 28), 0, 0.06, 0));
    const ringC = at(new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.01, 6, 48), neonMat(C.cyan)), 0, 0.14, 0); ringC.rotation.x = Math.PI / 2; comp.add(ringC);
    const needle = new THREE.Group(); needle.position.y = 0.2; comp.add(needle);
    const nN = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 4), neonMat(C.red)); nN.rotation.z = -Math.PI / 2; nN.position.x = 0.11; nN.scale.z = 0.35;
    const nS = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 4), neonMat(0xdfe6ee)); nS.rotation.z = Math.PI / 2; nS.position.x = -0.11; nS.scale.z = 0.35;
    needle.add(nN, nS);
    g.userData.tick = (t, dt) => {
      fl.forEach((p) => p.userData.tick(dt, 0.22));
      const u = (t * 0.1) % 1, p = loop.getPointAt(u), tg = loop.getTangentAt(u);
      car.position.set(p.x, TY + 0.05 + Math.sin(t * 5) * 0.012, p.z);
      car.rotation.y = Math.atan2(-tg.z, tg.x);
      needle.rotation.y = Math.PI + Math.sin(t * 1.1) * 0.25;
      lineM.opacity = 0.4 + Math.sin(t * 2) * 0.12;
    };
    g.userData.pinY = 2.9;
    return g;
  },

  // 4 · Cảm ứng điện từ — tua-bin gió quay theo cơn gió → chấm điện chạy theo cáp → toà nhà sáng theo tốc độ quay
  () => {
    const g = new THREE.Group();
    const turbine = (x, z, h, L) => {
      const tg = new THREE.Group(); tg.position.set(x, 0, z); g.add(tg);
      tg.add(at(cyl(0.2, 0.24, 0.1, C.graph, 16), 0, 0.05, 0), at(cyl(0.035, 0.07, h, C.white, 16), 0, h / 2, 0));
      tg.add(at(box(0.12, 0.12, 0.3, C.white, 0.04), 0, h + 0.03, -0.02));
      const hub = new THREE.Group(); hub.position.set(0, h + 0.03, 0.15); tg.add(hub);
      hub.add(at(mesh(new THREE.SphereGeometry(0.06, 14, 10), C.white), 0, 0, 0.02));
      for (let i = 0; i < 3; i++) {
        const bl = new THREE.Group(); bl.rotation.z = i / 3 * TAU; hub.add(bl);
        const s = new THREE.Shape(); s.moveTo(-0.035, 0); s.lineTo(0.04, 0); s.quadraticCurveTo(0.05, L * 0.4, 0.008, L); s.lineTo(-0.01, L); s.closePath();
        const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.4 }));
        m.castShadow = true; bl.add(m);
        bl.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.014), neonMat(C.red)), 0.005, L - 0.06, 0.006));
      }
      const light = glowMat(C.red, 1.2); tg.add(at(glowBall(0.025, light), 0, h + 0.11, -0.05));
      return { hub, light };
    };
    const T1 = turbine(-1.2, -0.65, 2.5, 0.85), T2 = turbine(0.35, -0.95, 2.1, 0.72);
    // trạm điện: hộp có cuộn dây đồng phát sáng
    const st = new THREE.Group(); st.position.set(-0.35, 0, 0.2); g.add(st);
    st.add(at(box(0.6, 0.4, 0.4, C.graph, 0.04), 0, 0.2, 0));
    const coilM = glowMat(C.copper, 0.2);
    for (let i = 0; i < 5; i++) st.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 6, 20), coilM), -0.16 + i * 0.08, 0.48, 0).rotateY(Math.PI / 2));
    // cáp: hai tua-bin → trạm → toà nhà
    const c1 = curve([[-1.2, 0.03, -0.45], [-1.0, 0.03, 0.2], [-0.65, 0.03, 0.2]]);
    const c2 = curve([[0.35, 0.03, -0.75], [0.1, 0.03, -0.1], [-0.1, 0.03, 0.15]]);
    const c3 = curve([[-0.05, 0.03, 0.2], [0.6, 0.03, 0.2], [0.95, 0.03, -0.1], [1.15, 0.03, -0.3]]);
    const cableM = new THREE.MeshStandardMaterial({ color: 0x1b2133, roughness: 0.5 });
    [c1, c2, c3].forEach((cv) => g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 30, 0.022, 6), cableM)));
    const P = [c1, c2, c3].map((cv) => { const p = pulses(cv, 5, C.lime, 0.035); g.add(p); return p; });
    const office = tower(0.75, 1.8, 0.75, { cols: 4, rows: 9, warm: false, neon: C.lime });
    office.position.set(1.4, 0, -0.55); g.add(office);
    const win = office.userData.win;
    let a1 = 0, a2 = 0;
    g.userData.tick = (t, dt) => {
      const w = Math.max(0.15, 1.6 + 1.6 * Math.sin(t * 0.3) + 0.4 * Math.sin(t * 1.7)); // cơn gió (rad/s)
      a1 += w * step(dt); a2 += w * 1.15 * step(dt);
      T1.hub.rotation.z = -a1; T2.hub.rotation.z = -a2;
      const k = Math.min(1, w / 3.4);
      P.forEach((p) => p.userData.tick(dt, 0.05 + k * 0.5, k > 0.12));
      coilM.emissiveIntensity = 0.1 + k * 1.2;
      win.emissiveIntensity = 0.12 + k * 1.1;
      const bl = Math.sin(t * 2.5) > 0.7 ? 1.6 : 0.15; T1.light.emissiveIntensity = T2.light.emissiveIntensity = bl;
    };
    g.userData.pinY = 3.6;
    return g;
  },

  // 5 · Dòng điện xoay chiều — trạm biến áp, cột thép, chấm sáng dao động qua lại trên dây, màn hình sin
  () => {
    const g = new THREE.Group();
    const xf = new THREE.Group(); xf.position.set(-0.9, 0, -0.25); g.add(xf);
    xf.add(at(box(0.9, 0.1, 0.7, C.ink, 0.02), 0, 0.05, 0), at(box(0.7, 0.62, 0.5, 0x6f7a8f, 0.04), 0, 0.41, 0));
    for (let i = 0; i < 6; i++) { xf.add(at(box(0.012, 0.5, 0.16, C.steel, 0.004), -0.3 + i * 0.12, 0.4, 0.33)); xf.add(at(box(0.012, 0.5, 0.16, C.steel, 0.004), -0.3 + i * 0.12, 0.4, -0.33)); }
    const coreM = glowMat(C.violet, 0.4);
    xf.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.02), coreM), 0, 0.55, 0.26));
    const bush = [-0.22, 0, 0.22].map((x) => {
      for (let i = 0; i < 4; i++) xf.add(at(cyl(0.045, 0.045, 0.04, 0xdfe6ee, 12), x, 0.76 + i * 0.06, 0));
      return new THREE.Vector3(x, 1.0, 0);
    });
    const py = pylon(2.3, 1.0); py.position.set(1.0, 0, -0.75); g.add(py);
    const lines = [0, 1, 2].map((i) => {
      const A = bush[i].clone().add(xf.position);
      const B = py.userData.tips[i].clone().add(py.position);
      const cv = sagCurve(A, B, 0.15);
      g.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.008, 4), new THREE.MeshStandardMaterial({ color: 0x1b2133 })));
      return cv;
    });
    const acM = neonMat(C.violet);
    const acDots = lines.flatMap((cv, i) => [0.2, 0.5, 0.8].map((u) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), acM); d.userData = { cv, u, i }; g.add(d); return d; }));
    // màn hình dao động kí lớn: đường sin chạy
    const scr = new THREE.Group(); scr.position.set(0.2, 0, 0.35); scr.rotation.y = -0.15; g.add(scr);
    scr.add(at(box(1.3, 0.75, 0.06, C.ink, 0.03), 0, 0.85, 0));
    [-0.5, 0.5].forEach((x) => scr.add(at(cyl(0.025, 0.03, 0.5, C.steel, 8), x, 0.25, -0.02)));
    let lastDraw = -1;
    const scope = canvasTex(512, 280, (c, W, H, t = 0) => {
      c.fillStyle = '#071422'; c.fillRect(0, 0, W, H);
      c.strokeStyle = 'rgba(80,160,220,.25)'; c.lineWidth = 2;
      for (let x = 0; x <= W; x += W / 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
      for (let y = 0; y <= H; y += H / 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      const tr = (col, ph, amp) => { c.strokeStyle = col; c.lineWidth = 5; c.shadowColor = col; c.shadowBlur = 12; c.beginPath(); for (let x = 0; x <= W; x += 4) { const y = H / 2 - Math.sin(x / W * TAU * 2 - t * 3 + ph) * H * amp; if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.shadowBlur = 0; };
      tr('#b48cff', 0, 0.36); tr('#ffc46a', Math.PI / 2, 0.22);
      c.fillStyle = '#bfe9ff'; c.font = "600 22px 'Be Vietnam Pro', sans-serif"; c.fillText('u ~ 220 V · 50 Hz', 16, 30);
    });
    scr.add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.64), new THREE.MeshBasicMaterial({ map: scope })), 0, 0.85, 0.032));
    g.userData.tick = (t) => {
      const s = Math.sin(t * 2.4);
      acDots.forEach((d) => { const u = d.userData.u + s * 0.12; d.position.copy(d.userData.cv.getPointAt(Math.min(0.98, Math.max(0.02, u)))); });
      acM.color.setHex(s > 0 ? C.violet : C.amber);
      coreM.emissiveIntensity = 0.3 + Math.abs(s) * 1.2;
      if (t - lastDraw > 0.08) { lastDraw = t; scope.userData.redraw(t); }
    };
    g.userData.pinY = 3.2;
    return g;
  },

  // 6 · Sóng điện từ — tháp viễn thông, chảo radar quay, vòng sóng lan theo màu phổ, vệ tinh bay quỹ đạo
  () => {
    const g = new THREE.Group();
    const tw = new THREE.Group(); tw.position.set(-0.8, 0, -0.5); g.add(tw);
    tw.add(at(cyl(0.35, 0.42, 0.14, C.graph, 24), 0, 0.07, 0), at(cyl(0.05, 0.16, 2.4, C.white, 16), 0, 1.3, 0));
    tw.add(at(cyl(0.26, 0.2, 0.22, C.graph, 24), 0, 1.75, 0));
    tw.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.012, 6, 40), neonMat(C.cyan)), 0, 1.86, 0).rotateX(Math.PI / 2));
    [[1.55, 0.6], [1.45, -0.9], [1.3, 2.2]].forEach(([y, a]) => {
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 8, 0, TAU, 0, 0.9), new THREE.MeshStandardMaterial({ color: C.white, side: THREE.DoubleSide }));
      d.position.set(Math.cos(a) * 0.17, y, Math.sin(a) * 0.17); d.lookAt(Math.cos(a) * 2, y, Math.sin(a) * 2); d.rotateX(Math.PI / 2); tw.add(d);
    });
    tw.add(at(cyl(0.012, 0.012, 0.6, C.steel, 6), 0, 2.8, 0));
    const tip = glowMat(C.red, 1.2); tw.add(at(glowBall(0.04, tip), 0, 3.12, 0));
    const rings = [0, 1, 2, 3].map(() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 64), neonMat(0xffffff, 0.5, true));
      m.material.side = THREE.DoubleSide; m.rotation.x = -Math.PI / 2; m.position.set(-0.8, 0.04, -0.5); g.add(m); return m;
    });
    // toà nhà có chảo radar quay trên mái, chùm quét mờ
    const bld = tower(0.9, 0.9, 0.8, { cols: 4, rows: 4, warm: false, neon: C.magenta });
    bld.position.set(1.1, 0, -0.45); g.add(bld);
    const dish = new THREE.Group(); dish.position.set(1.1, 0.9, -0.45); g.add(dish);
    dish.add(at(cyl(0.05, 0.08, 0.25, C.steel, 12), 0, 0.12, 0));
    const head = new THREE.Group(); head.position.y = 0.32; dish.add(head);
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(Array.from({ length: 10 }, (_, i) => new THREE.Vector2(i * 0.045, (i * 0.045) ** 2 * 1.3)), 28), new THREE.MeshStandardMaterial({ color: C.white, side: THREE.DoubleSide, roughness: 0.4 }));
    bowl.rotation.x = Math.PI / 2 - 0.45; bowl.castShadow = true; head.add(bowl);
    head.add(rod([0, 0, 0], [0, 0.12, 0.22], 0.01, C.steel), at(glowBall(0.03, glowMat(C.magenta, 1.2)), 0, 0.12, 0.22));
    const beam = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.6, 24, 1, true), neonMat(C.magenta, 0.12, true));
    beam.material.side = THREE.DoubleSide; beam.rotation.x = -Math.PI / 2 - 0.45; beam.position.set(0, 0.5, 0.75); head.add(beam);
    // vệ tinh bay trên cao
    const sat = new THREE.Group(); g.add(sat);
    sat.add(box(0.16, 0.12, 0.12, 0xd9b45a, 0.02));
    [-1, 1].forEach((sx) => sat.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.01, 0.14), new THREE.MeshStandardMaterial({ color: 0x24407a, metalness: 0.3, roughness: 0.3 })), sx * 0.26, 0, 0)));
    // bảng phổ LED: sáng lần lượt đỏ → tím
    const sp = new THREE.Group(); sp.position.set(0.15, 0, 0.45); g.add(sp);
    sp.add(at(box(1.0, 0.2, 0.08, C.ink, 0.02), 0, 0.35, 0), at(cyl(0.02, 0.02, 0.25, C.steel, 6), 0, 0.12, 0));
    const bars = SPECTRUM.map((c, i) => { const m = glowMat(c, 0.6); sp.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.01), m), -0.375 + i * 0.15, 0.35, 0.045)); return m; });
    g.userData.tick = (t) => {
      head.rotation.y = t * 0.9;
      rings.forEach((r, i) => {
        const q = (t * 0.35 + i / 4) % 1, n = Math.floor(t * 0.35 + i / 4);
        r.scale.setScalar(0.25 + q * 1.7); r.material.opacity = (1 - q) * 0.8;
        r.material.color.setHex(SPECTRUM[(n * 4 + i) % 6]);
      });
      const a = t * 0.5; sat.position.set(-0.8 + Math.cos(a) * 1.4, 3.1 + Math.sin(a * 2) * 0.1, -0.5 + Math.sin(a) * 0.6); sat.rotation.y = -a;
      tip.emissiveIntensity = Math.sin(t * 3.2) > 0.5 ? 1.6 : 0.15;
      const k = Math.floor(t * 2) % 6; bars.forEach((m, i) => { m.emissiveIntensity = i === k ? 2.0 : 0.45; });
    };
    g.userData.pinY = 3.6;
    return g;
  },

  // 7 · Vật lí hạt nhân — hai tháp làm mát phả hơi, vòm lò phản ứng có vành sáng, nguyên tử ảnh nổi phía trên
  () => {
    const g = new THREE.Group();
    const prof = []; for (let i = 0; i <= 14; i++) { const y = i / 14 * 1.5; prof.push(new THREE.Vector2(0.36 + 0.6 * ((y - 1.05) / 1.5) ** 2, y)); }
    const ctTex = canvasTex(64, 256, (c, W, H) => { c.fillStyle = '#c3c6ce'; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 2); });
    const plumes = [[-1.4, -0.55, 0.9], [-0.3, -0.95, 0.75]].map(([x, z, s]) => {
      const ct = new THREE.Group(); ct.position.set(x, 0, z); ct.scale.setScalar(s); g.add(ct);
      const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 36), new THREE.MeshStandardMaterial({ map: ctTex, side: THREE.DoubleSide, roughness: 0.85 }));
      m.castShadow = true; ct.add(m);
      const rg = at(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 6, 48), neonMat(C.amber)), 0, 1.35, 0); rg.rotation.x = Math.PI / 2; ct.add(rg);
      const st = at(steam({ n: 12, every: 0.28, life: 3.4, rise: 1.8, size: [0.45, 1.4], drift: [0.35, -0.15] }), 0, 1.5, 0); ct.add(st);
      return st;
    });
    // vòm lò phản ứng
    const re = new THREE.Group(); re.position.set(0.8, 0, -0.45); g.add(re);
    re.add(at(cyl(0.55, 0.55, 0.5, C.white, 36), 0, 0.25, 0));
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.55, 36, 16, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: C.white, roughness: 0.5 }));
    dome.position.y = 0.5; dome.castShadow = true; re.add(dome);
    const bandM = neonMat(C.cyan);
    re.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.555, 0.015, 6, 64), bandM), 0, 0.5, 0).rotateX(Math.PI / 2));
    re.add(at(box(0.22, 0.3, 0.04, C.ink, 0.02), 0, 0.15, 0.55));
    // nguyên tử ảnh nổi: hạt nhân p (đỏ) / n (xanh) + ba quỹ đạo neon có electron
    const atom = new THREE.Group(); atom.position.set(0.8, 1.75, -0.45); g.add(atom);
    const nuc = new THREE.Group(); atom.add(nuc);
    for (let i = 0; i < 14; i++) { const ph = Math.acos(1 - 2 * (i + 0.5) / 14), th = i * 2.4; nuc.add(at(glowBall(0.08, glowMat(i % 2 ? 0xff5a5a : 0x5a8cff, 0.5)), Math.sin(ph) * Math.cos(th) * 0.11, Math.cos(ph) * 0.11, Math.sin(ph) * Math.sin(th) * 0.11)); }
    atom.add(halo('rgba(120,220,255,1)', 1.0));
    const orbs = [[0.3, 0], [-0.6, 1.0], [1.15, 2.1]].map(([tilt, yaw], i) => {
      const o = new THREE.Group(); o.rotation.set(tilt, yaw, 0.2 * i); atom.add(o);
      o.add(new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.008, 6, 80), neonMat(C.cyan, 0.8, true)).rotateX(Math.PI / 2));
      const e = glowBall(0.035, glowMat(0xbff7ff, 1.5)); o.add(e);
      return { e, sp: [1.6, -2.0, 1.2][i] };
    });
    g.userData.tick = (t) => {
      plumes.forEach((p) => p.userData.tick(t, 1));
      atom.rotation.y = t * 0.3; atom.position.y = 1.75 + Math.sin(t * 1.2) * 0.05;
      orbs.forEach(({ e, sp }, i) => { const a = t * sp + i * 2; e.position.set(Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55); });
      bandM.color.setHSL(0.52 + Math.sin(t) * 0.03, 1, 0.6);
    };
    g.userData.pinY = 3.0;
    return g;
  },

  // 8 · Ôn tập 10–11 (cơ học) — vòng quay quan sát (ca-bin kính luôn thẳng đứng) + con lắc Foucault trong nhà kính tròn
  () => {
    const g = new THREE.Group();
    const fw = new THREE.Group(); fw.position.set(-0.7, 0, -0.55); g.add(fw);
    const HY = 1.5, RR = 1.15;
    [-0.2, 0.2].forEach((z) => { fw.add(rod([-0.65, 0, z], [0, HY, z], 0.04, C.white), rod([0.65, 0, z], [0, HY, z], 0.04, C.white)); });
    fw.add(at(box(1.6, 0.1, 0.6, C.ink, 0.03), 0, 0.05, 0));
    const wheel = new THREE.Group(); wheel.position.y = HY; fw.add(wheel);
    [-0.1, 0.1].forEach((z) => wheel.add(at(mesh(new THREE.TorusGeometry(RR, 0.025, 8, 72), C.white), 0, 0, z)));
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; wheel.add(rod([0, 0, i % 2 ? 0.1 : -0.1], [Math.cos(a) * RR, Math.sin(a) * RR, i % 2 ? -0.1 : 0.1], 0.006, C.steel)); }
    wheel.add(at(cyl(0.1, 0.1, 0.3, C.graph, 16), 0, 0, 0).rotateX(Math.PI / 2));
    const leds = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * TAU; const m = neonMat(NEON[i % 8]); wheel.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), m), Math.cos(a) * RR, Math.sin(a) * RR, 0.13)); return m; });
    const cabins = Array.from({ length: 8 }, (_, i) => {
      const c = new THREE.Group();
      c.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), glassMat(0.4, 0x9fd6ff)), 0, -0.17, 0));
      c.add(at(cyl(0.13, 0.13, 0.03, C.graph, 16), 0, -0.25, 0), at(cyl(0.01, 0.01, 0.06, C.steel, 6), 0, -0.03, 0));
      c.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.006, 6, 24), neonMat(NEON[i])), 0, -0.17, 0).rotateX(Math.PI / 2));
      fw.add(c); c.userData.a = i / 8 * TAU; return c;
    });
    // con lắc Foucault trong nhà kính tròn
    const fo = new THREE.Group(); fo.position.set(1.15, 0, -0.3); g.add(fo);
    fo.add(at(cyl(0.62, 0.66, 0.12, C.graph, 36), 0, 0.06, 0));
    fo.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.5, 36, 1, true), glassMat(0.2)), 0, 0.87, 0));
    fo.add(at(cyl(0.64, 0.6, 0.08, C.graph, 36), 0, 1.66, 0));
    fo.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.012, 6, 64), neonMat(C.amber)), 0, 1.71, 0).rotateX(Math.PI / 2));
    const dial = new THREE.Mesh(new THREE.RingGeometry(0.3, 0.46, 48), new THREE.MeshBasicMaterial({ color: 0x14203a })); dial.position.y = 0.125; dial.rotation.x = -Math.PI / 2; fo.add(dial);
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; fo.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.02), neonMat(i % 6 ? 0x8fb4d8 : C.amber)), Math.cos(a) * 0.4, 0.15, Math.sin(a) * 0.4)); }
    const plane = new THREE.Group(); plane.position.y = 1.6; fo.add(plane);
    const arm = new THREE.Group(); plane.add(arm);
    arm.add(at(cyl(0.004, 0.004, 1.3, C.steel, 4), 0, -0.65, 0), at(mesh(new THREE.SphereGeometry(0.08, 18, 14), 0xd9b45a), 0, -1.32, 0));
    const trail = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.02), neonMat(C.amber, 0.6, true)); trail.position.y = -1.465; trail.rotation.x = -Math.PI / 2; plane.add(trail);
    g.userData.tick = (t) => {
      const A = t * 0.3;
      wheel.rotation.z = A;
      cabins.forEach((c) => { const a = c.userData.a + A; c.position.set(Math.cos(a) * RR, HY + Math.sin(a) * RR, 0); });
      const ci = Math.floor(t * 8);
      leds.forEach((m, i) => { m.color.setHex(NEON[(i + ci) % 8]); });
      arm.rotation.z = Math.sin(t * 1.9) * 0.32;
      plane.rotation.y = t * 0.05; // mặt phẳng dao động quay chậm (do Trái Đất tự quay)
    };
    g.userData.pinY = 3.3;
    return g;
  },
];

/* ---------- Tàu đệm từ chạy vòng quanh sách ---------- */
function maglev() {
  const g = new THREE.Group();
  const car = (nose) => {
    const k = new THREE.Group();
    const body = mesh(new THREE.CapsuleGeometry(0.2, 0.48, 8, 16), C.white); body.rotation.z = Math.PI / 2; body.scale.set(1, 1, 0.95); body.position.y = 0.3;
    k.add(body);
    if (nose) { const n = mesh(new THREE.ConeGeometry(0.19, 0.3, 18), C.white); n.rotation.z = -Math.PI / 2; n.position.set(0.48, 0.27, 0); n.scale.set(1, 1, 0.9); k.add(n); }
    k.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.08, 0.392), new THREE.MeshStandardMaterial({ color: 0x14203a, roughness: 0.1, metalness: 0.4 })), 0, 0.36, 0));
    k.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.018, 0.395), neonMat(C.cyan)), 0, 0.24, 0));
    k.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.02, 0.3), neonMat(C.cyan, 0.7, true)), 0, 0.09, 0));
    if (nose) k.add(at(glowBall(0.04, glowMat(0xffffff, 1.5)), 0.6, 0.25, 0.08), at(glowBall(0.04, glowMat(0xffffff, 1.5)), 0.6, 0.25, -0.08));
    return k;
  };
  const cars = [car(true), car(false), car(false)];
  g.add(...cars);
  g.userData.cars = cars;
  return g;
}

/** xe hơi nhỏ: đèn pha trắng, đèn hậu đỏ */
function car3(color) {
  const g = new THREE.Group();
  g.add(at(box(0.6, 0.14, 0.3, color, 0.06), 0, 0.12, 0), at(box(0.34, 0.12, 0.27, 0x14203a, 0.05), -0.03, 0.24, 0));
  [-0.19, 0.19].forEach((x) => [-0.14, 0.14].forEach((z) => { const w = at(cyl(0.06, 0.06, 0.04, 0x111522, 10), x, 0.06, z); w.rotation.x = Math.PI / 2; g.add(w); }));
  [-0.09, 0.09].forEach((z) => g.add(at(glowBall(0.03, glowMat(0xffffff, 1.4)), 0.3, 0.13, z), at(glowBall(0.025, glowMat(C.red, 1.4)), -0.3, 0.13, z)));
  return g;
}

/* ====================================================================== */
export function buildPhysicsPark() {
  const root = new THREE.Group();
  const frames = [];

  // ray dẫn tàu đệm từ: thanh ray sáng, tà vẹt thép sẫm, dải neon giữa ray
  const rail = loopRail({ rail: 0xdfe6ee, tie: 0x2f3650 });
  root.add(rail.group);
  const glowPts = rail.path.getSpacedPoints(400).map((p) => p.clone().setY(0.1));
  root.add(new THREE.Mesh(new THREE.TubeGeometry(curve(glowPts, true), 400, 0.025, 5, true), neonMat(C.cyan, 0.65, true)));
  const tr = maglev();
  root.add(tr);
  frames.push((dt, t) => runCars(tr.userData.cars, rail, t, { speed: 1.6, gap: 0.98, y: 0.12 + Math.sin(t * 4) * 0.01 }));

  // 8 khu (cùng vị trí thành phố Tin học, bỏ ô giữa hàng sau)
  const spots = [[-10.4, 3.4, 1.2], [-10.4, -1.4, 1.35], [-10.2, -7.0, 0.5], [-3.4, -7.0, 0.08],
    [3.4, -7.0, -0.08], [10.2, -7.0, -0.5], [10.4, -1.4, -1.35], [10.4, 3.4, -1.2]];
  const districts = spots.map(([x, z, ry], i) => {
    const no = i + 1;
    const d = new THREE.Group();
    const accent = `#${NEON[i].toString(16).padStart(6, '0')}`;
    const plate = new THREE.Mesh(new RoundedBoxGeometry(4.4, 0.1, 3.2, 3, 0.04), new THREE.MeshStandardMaterial({ map: plazaTex(accent), roughness: 0.6 }));
    plate.position.y = 0.05; plate.receiveShadow = true;
    d.add(plate);
    // viền neon quanh sân
    const em = neonMat(NEON[i], 0.45, true);
    [[0, 1.6, 4.4, 0.03], [0, -1.6, 4.4, 0.03], [2.2, 0, 0.03, 3.2], [-2.2, 0, 0.03, 3.2]].forEach(([ex, ez, w, dd]) => d.add(at(new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, dd), em), ex, 0.11, ez)));
    const content = DISTRICTS[i]();
    content.position.y = 0.1;
    d.add(content);
    // biển tên: tấm kính sẫm, chữ neon, hai thanh sáng
    const sg = new THREE.Group();
    sg.add(box(2.3, 0.62, 0.06, 0x141a2e, 0.03));
    const face = sign(`${no} · ${NAMES[no]}`, { w: 2.1, h: 0.46, bg: '#141a2e', fg: accent, fs: 150 });
    face.position.z = 0.035;
    face.material.emissive = new THREE.Color(0xffffff); face.material.emissiveMap = face.material.map; face.material.emissiveIntensity = 0.35;
    sg.add(face);
    [-0.325, 0.325].forEach((y) => sg.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.025, 0.02), neonMat(NEON[i])), 0, y, 0.035)));
    sg.position.set(0, 0.7, 1.42);
    sg.rotation.x = -0.32;
    d.add(sg);
    [-1.08, 1.08].forEach((px) => d.add(at(box(0.05, 0.5, 0.05, C.graph, 0.01), px, 0.35, 1.38)));
    // đèn đường LED hai góc trước
    [-1.95, 1.95].forEach((lx) => {
      const hx = lx + (lx < 0 ? 0.12 : -0.12);
      d.add(at(cyl(0.02, 0.03, 1.1, C.graph, 8), lx, 0.65, 1.25), at(box(0.28, 0.03, 0.06, C.graph, 0.01), hx, 1.2, 1.25));
      d.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.04), neonMat(0xfff1d0)), hx, 1.18, 1.25));
    });
    d.position.set(x, 0, z);
    d.rotation.y = ry;
    d.userData = { no, content, plate, em };
    root.add(d);
    frames.push((dt2, t) => content.userData.tick?.(t, dt2));
    return d;
  });

  // đại lộ phía sau: xe đèn pha / đèn hậu chạy hai chiều
  const roadZ = -9.6;
  const roadTex = canvasTex(1024, 64, (c, W, H) => {
    c.fillStyle = '#1f2438'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#7fe8ff'; c.globalAlpha = 0.5; c.fillRect(0, 0, W, 3); c.fillRect(0, H - 3, W, 3); c.globalAlpha = 1;
    c.fillStyle = '#ffc46a'; for (let x = 0; x < W; x += 64) c.fillRect(x, H / 2 - 2, 34, 4);
  });
  roadTex.wrapS = THREE.RepeatWrapping; roadTex.repeat.set(4, 1);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(34, 1.8), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.7 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.015, roadZ); road.receiveShadow = true;
  root.add(road);
  const cars = [0xe6ebf2, 0x3a4259, 0xd8453f, 0x3a6fd8, 0x8d99ad, 0xe6ebf2, 0x23283b].map((c, i) => {
    const car = car3(c); const dir = i % 2 ? -1 : 1;
    car.userData = { dir, ph: i / 7, sp: 0.05 + (i % 3) * 0.008 }; car.rotation.y = dir > 0 ? 0 : Math.PI; root.add(car); return car;
  });
  frames.push((dt, t) => cars.forEach((c) => {
    const k = (t * c.userData.sp + c.userData.ph) % 1;
    c.position.set(c.userData.dir > 0 ? -17 + k * 34 : 17 - k * 34, 0.02, roadZ + (c.userData.dir > 0 ? 0.42 : -0.42));
  }));

  // đường dây cao thế dọc đại lộ: cột thép đứng ở khe giữa các khu (không chắn sau khu), dây võng, xung điện chạy
  const pyX = [-17, -13.6, -6.8, 0, 6.8, 13.6, 17];
  const pys = pyX.map((x) => { const p = pylon(2.6, 1.1); p.position.set(x, 0, roadZ + 1.15); root.add(p); return p; });
  const wireM = new THREE.MeshStandardMaterial({ color: 0x1b2133 });
  const hv = [];
  for (let k = 0; k < 2; k++) for (let i = 1; i < pys.length; i++) {
    const A = pys[i - 1].userData.tips[k].clone().add(pys[i - 1].position), B = pys[i].userData.tips[k].clone().add(pys[i].position);
    const cv = sagCurve(A, B, 0.5);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(cv, 24, 0.01, 4), wireM));
    hv.push(cv);
  }
  const hvP = hv.map((cv, i) => { const p = pulses(cv, 1, i % 2 ? C.cyan : C.amber, 0.05); root.add(p); return p; });
  frames.push((dt) => hvP.forEach((p) => p.userData.tick(dt, 0.45)));

  // đường chân trời: toà cao tầng sáng đèn phía xa
  for (let i = 0; i < 16; i++) {
    const x = -22 + i * 2.95 + Math.sin(i * 7.3) * 0.6, h = 2.6 + ((i * 37) % 11) * 0.45, w = 1.1 + (i % 3) * 0.35;
    const t = tower(w, h, w, { cols: 3 + (i % 3), rows: Math.round(h * 3), warm: i % 3 !== 0, neon: NEON[i % 8], lit: 0.5 });
    t.position.set(x, 0, -13.2 - (i % 2) * 1.4); root.add(t);
    if (i % 4 === 1) t.add(at(cyl(0.015, 0.015, 0.8, C.steel, 6), 0, h + 0.4, 0), at(glowBall(0.05, glowMat(C.red, 1.4)), 0, h + 0.82, 0));
  }

  // máy bay không người lái tuần tra phía xa (đèn nhấp nháy)
  const drones = [0, 1, 2].map((i) => {
    const dr = new THREE.Group();
    dr.add(box(0.22, 0.05, 0.22, C.graph, 0.02));
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => dr.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.005, 14), neonMat(0xbfe9ff, 0.35, true)), sx * 0.14, 0.04, sz * 0.14)));
    const l = glowMat(i % 2 ? C.cyan : C.magenta, 1.2); dr.add(at(glowBall(0.03, l), 0, -0.04, 0));
    dr.userData = { l, ph: i * 2.1 }; root.add(dr); return dr;
  });
  frames.push((dt, t) => drones.forEach((dr, i) => {
    const a = t * 0.18 + dr.userData.ph;
    dr.position.set(Math.cos(a) * 12, 5.2 + i * 0.7 + Math.sin(t * 1.3 + i) * 0.15, -10.5 + Math.sin(a) * 2.5);
    dr.userData.l.emissiveIntensity = Math.sin(t * 6 + i) > 0.3 ? 1.8 : 0.2;
  }));

  // mây chạng vạng tông tím hồng (không đổ bóng lên sách)
  const clouds = [[-9, 7.2, -15, 1.4], [-2, 8, -16, 1.8], [6, 7, -14.5, 1.2], [13, 8.5, -15, 1.6]].map(([x, y, z, s]) => {
    const c = cloud(); c.position.set(x, y, z); c.scale.multiplyScalar(s); c.userData.x0 = x;
    c.traverse((o) => { if (o.material) { o.material = o.material.clone(); o.material.color.setHex(0xe8c2d4); o.material.emissive = new THREE.Color(0x5a3a6a); o.material.emissiveIntensity = 0.4; o.material.userData.keep = true; o.castShadow = false; } });
    root.add(c); return c;
  });
  frames.push((dt, t) => clouds.forEach((c, i) => { c.position.x = ((c.userData.x0 + t * 0.2 * (0.6 + i * 0.15) + 22) % 44) - 22; }));

  // cây trụ xanh thẫm có đèn hắt chân
  [[-6.8, -5.55], [0, -5.4], [6.8, -5.55], [-8.4, 1.0], [8.4, 1.0], [-8.6, 6.2], [8.6, 6.2], [-13.5, -4.5], [13.5, -4.5]].forEach(([x, z], i) => {
    const tg = new THREE.Group(); tg.position.set(x, 0, z); root.add(tg);
    const crown = mesh(new THREE.SphereGeometry(0.42, 16, 12), 0x2f6a5a); crown.position.y = 1.05; crown.scale.set(0.75, 1.5, 0.75);
    tg.add(at(cyl(0.05, 0.06, 0.5, 0x4a3a2e, 8), 0, 0.25, 0), crown);
    const lit = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), neonMat(i % 2 ? C.cyan : C.amber, 0.18, true)); lit.position.y = 0.02; lit.rotation.x = -Math.PI / 2; tg.add(lit);
  });

  // cột ghim chương đang đọc (viền sân khu đó nhấp nháy)
  const marker = chapterPin(C.magenta);
  root.add(marker.group);
  let cur = 0;
  frames.push((dt, t) => {
    if (!cur) return;
    const d = districts[cur - 1];
    marker.tick(t, d, d.userData.content.userData.pinY || 3.3);
    d.userData.em.opacity = 0.6 + Math.sin(t * 3) * 0.35;
  });
  const setChapter = (no) => {
    cur = no >= 1 && no <= districts.length ? no : 0;
    marker.group.visible = !!cur;
    districts.forEach((d) => {
      const on = d.userData.no === cur;
      d.userData.em.opacity = on ? 0.9 : 0.45;
      d.userData.plate.material.emissive.setHex(on ? 0x1a2440 : 0x000000);
    });
  };

  // kim loại / sơn không loá dưới ánh sáng bàn (giữ nguyên vật liệu phát sáng)
  const seen = new Set();
  root.traverse((o) => {
    const m = o.material;
    if (!m || seen.has(m) || !m.isMeshStandardMaterial || m.userData.keep) return;
    seen.add(m);
    m.envMapIntensity = 0.35;
    if (!m.transparent) m.roughness = Math.max(m.roughness, 0.45);
  });

  return { root, frames, setChapter, bg: 0x4a4a74, desk: { map: cityGround(), color: 0xffffff } };
}
