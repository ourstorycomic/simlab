// BỘ CÔNG CỤ "MINH HOẠ MỀM" CHO CHƯƠNG 2 — KHÍ LÍ TƯỞNG (vẽ lại 2026-11-30 theo docs/PHONG-CACH-VE-VAT-LY.md).
// Dựng trên mem-kit.js (solid, rbox, disc… vật liệu 4 dải sáng, viền cùng tông) — tệp này CHỈ dùng cho chương 2 để không
// đụng các bộ công cụ chung đang được chương khác sửa. Gồm:
//  · phân tử khí: molMat (bóng tròn tô dải sáng + viền tối, InstancedMesh), gasSim (hộp / trụ, đếm va chạm, loé sáng trên thành,
//    vệt chuyển động, khí thực hút nhau), puffs (hơi / khí thoát ra);
//  · dụng cụ: dialGauge (áp kế Bourdon), hotplate (bếp điện có cuộn nung đỏ dần), scaleBal (cân điện tử), lcdMeter (hộp số),
//    gasCyl (xi lanh thuỷ tinh – pit-tông – cần – chốt, vạch chia cm, khí + phân tử), bottle (bình thép cắt 1/4 phía trước – phải),
//    valveWheel (van tay quay), safetyValve (van an toàn lò xo), ringSolid / cutLathe;
//  · giấy in: paperCard, paperGraph (đồ thị x–y có đường mốc, vết, điểm), paperTable;
//  · âm thanh: sfxK.hiss (xì khí), pump (bơm), pop (van bật) + sfx của sd-sound (click, hum…).
import * as THREE from 'three';
import { P, solid, rbox, disc, rodX, routeWire, decal, flatText, lcdPlate, canvas2d, canvasTex, glow, css, LIGHT } from './mem-kit.js';
import { sound } from '../../engine/sound.js';
import { dock, graphView, tableView, paperFig } from '../../engine/fig-dom.js';
export { sfx } from './sd-sound.js';

const SANS = '"Be Vietnam Pro", system-ui, sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, monospace';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

/** Màu riêng của chương 2 (tươi, đậm — góp ý 2026-11-30). */
export const KM = {
  cream: 0xd9d4c8, gasTint: 0x8fc0dc, air: 0x2f7fc1, O2: 0x2f7fc1, N2: 0x3f9a5c, H2: 0xd2452e,
  hg: 0x8f979f, hot: 0xd2452e, cold: 0x2f7fc1, ink: '#2a2d33', read: '#c0392b', steelTank: 0x5d6b78, rubber: 0x2d2d30,
};

/* ======================================================================
 * PHÂN TỬ KHÍ
 * ====================================================================== */
const MOL_VS = /* glsl */`
varying vec3 vN; varying vec3 vC;
void main() {
  vec3 n = normal; vec4 p = vec4(position, 1.0);
  #ifdef USE_INSTANCING
  p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  vC = vec3(1.0);
  #ifdef USE_INSTANCING_COLOR
  vC = instanceColor;
  #endif
  vN = normalize(normalMatrix * n);
  gl_Position = projectionMatrix * modelViewMatrix * p;
}`;
const MOL_FS = /* glsl */`
uniform vec3 uL; varying vec3 vN; varying vec3 vC;
void main() {
  vec3 n = normalize(vN);
  float d = dot(n, uL);
  vec3 c = vC * (d > 0.42 ? 1.0 : (d > -0.15 ? 0.84 : 0.7));
  c = mix(c, vec3(1.0), smoothstep(0.8, 0.86, d) * 0.4);
  c = mix(c, vC * 0.42, smoothstep(0.34, 0.2, n.z));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;
let MOL = null;
/** Vật liệu phân tử: bóng tròn 3 dải sáng + viền tối cùng tông (như minh hoạ vẽ tay). */
export function molMat() {
  if (!MOL) { MOL = new THREE.ShaderMaterial({ vertexShader: MOL_VS, fragmentShader: MOL_FS, uniforms: { uL: LIGHT } }); MOL.userData.shared = true; }
  return MOL;
}

/** Tia loé nhỏ (sprite cộng màu) — dùng cho chỗ phân tử đập vào thành. */
function flashTex() {
  const [c, g] = canvas2d(64, 64);
  const grd = g.createRadialGradient(32, 32, 1, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,250,235,1)'); grd.addColorStop(0.3, 'rgba(255,196,120,0.85)'); grd.addColorStop(1, 'rgba(255,150,80,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  return canvasTex(c);
}
let FLASH_T = null;

/**
 * Mô phỏng khí tượng trưng. shape 'box' (W × H × D, đáy y0) hoặc 'cyl' (bán kính R, đáy y0, nắp top).
 * update(dt, speed) → số va chạm lên thành trong khung hình này (hitsTop: va chạm lên nắp/pit-tông).
 * setTop(y) dời nắp (pit-tông) — phân tử bị dồn xuống. setN(n) số phân tử hiện. inject(i, p, dir) cho phân tử bay vào.
 * setReal(true): khí thực — phân tử to hơn, hút nhau khi ở gần, va chạm nhau.
 */
export function gasSim({ N = 80, r = 0.03, shape = 'box', W = 1, H = 1, D = 1, R = 0.3, y0 = 0, color = KM.air, colors, flashes = false, streaks = false, streakLen = 0.22 } = {}) {
  const obj = new THREE.Group();
  const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 12), molMat(), N);
  mesh.frustumCulled = false; mesh.raycast = () => {};
  obj.add(mesh);
  const pos = new Float32Array(N * 3), vel = new Float32Array(N * 3), on = new Uint8Array(N).fill(1), col = [];
  let rad = r, top = y0 + H, real = false, seed = 12345;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(2 * Math.PI * rnd());
  const tmpC = new THREE.Color();
  for (let i = 0; i < N; i++) {
    // vận tốc: 3 thành phần Gauss (phân bố Maxwell), chuẩn hoá để v_rms = 1
    vel[i * 3] = gauss() / 1.0; vel[i * 3 + 1] = gauss() / 1.0; vel[i * 3 + 2] = gauss() / 1.0;
    placeRandom(i);
    const hex = colors ? colors(i) : color; col.push(hex);
    mesh.setColorAt(i, tmpC.setHex(hex));
  }
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  function placeRandom(i) {
    if (shape === 'box') { pos[i * 3] = (rnd() - 0.5) * (W - 2 * rad); pos[i * 3 + 2] = (rnd() - 0.5) * (D - 2 * rad); }
    else { const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * (R - rad); pos[i * 3] = rr * Math.cos(a); pos[i * 3 + 2] = rr * Math.sin(a); }
    pos[i * 3 + 1] = y0 + rad + rnd() * Math.max(0.001, top - y0 - 2 * rad);
  }
  // loé sáng trên thành
  const FL = [];
  if (flashes) {
    FLASH_T ??= flashTex();
    for (let k = 0; k < 40; k++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: FLASH_T, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
      m.raycast = () => {}; m.visible = false; m.renderOrder = 6; obj.add(m); FL.push({ m, t: 9 });
    }
  }
  let fi = 0;
  const NZ = V3(0, 0, 1);
  function flash(x, y, z, nx, ny, nz) {
    if (!FL.length) return;
    const f = FL[fi = (fi + 1) % FL.length];
    f.t = 0; f.m.visible = true; f.m.position.set(x, y, z);
    f.m.quaternion.setFromUnitVectors(NZ, V3(nx, ny, nz));
  }
  // vệt chuyển động
  let sLine = null, sPos = null;
  if (streaks) {
    const g = new THREE.BufferGeometry();
    sPos = new Float32Array(N * 6);
    const sCol = new Float32Array(N * 6);
    for (let i = 0; i < N; i++) { tmpC.setHex(col[i]); for (let k = 0; k < 2; k++) { sCol[i * 6 + k * 3] = tmpC.r; sCol[i * 6 + k * 3 + 1] = tmpC.g; sCol[i * 6 + k * 3 + 2] = tmpC.b; } }
    g.setAttribute('position', new THREE.BufferAttribute(sPos, 3)); g.setAttribute('color', new THREE.BufferAttribute(sCol, 3));
    sLine = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false }));
    sLine.frustumCulled = false; sLine.raycast = () => {}; obj.add(sLine);
  }
  let sLen = streakLen, lastSpeed = 1;
  const M = new THREE.Matrix4();
  function write() {
    for (let i = 0; i < N; i++) {
      const s = on[i] ? rad : 0.00001;
      M.makeScale(s, s, s).setPosition(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
      mesh.setMatrixAt(i, M);
      if (sPos) {
        let k = on[i] ? sLen * lastSpeed : 0;
        if (k > 0) {
          // cắt vệt để đuôi không thò ra ngoài thành bình
          const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2], vx = vel[i * 3] * k, vy = vel[i * 3 + 1] * k, vz = vel[i * 3 + 2] * k;
          let f = 1;
          const lim = (p, v, lo, hi) => { const t = p - v; if (t < lo && v > 1e-9) f = Math.min(f, (p - lo) / v); if (t > hi && v < -1e-9) f = Math.min(f, (p - hi) / v); };
          lim(py, vy, y0, top);
          if (shape === 'box') { lim(px, vx, -W / 2, W / 2); lim(pz, vz, -D / 2, D / 2); }
          else { const tr = Math.hypot(px - vx, pz - vz); if (tr > R) f = Math.min(f, 0.5); }
          k *= Math.max(0, f);
        }
        sPos[i * 6] = pos[i * 3]; sPos[i * 6 + 1] = pos[i * 3 + 1]; sPos[i * 6 + 2] = pos[i * 3 + 2];
        sPos[i * 6 + 3] = pos[i * 3] - vel[i * 3] * k; sPos[i * 6 + 4] = pos[i * 3 + 1] - vel[i * 3 + 1] * k; sPos[i * 6 + 5] = pos[i * 3 + 2] - vel[i * 3 + 2] * k;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (sPos) sLine.geometry.attributes.position.needsUpdate = true;
  }
  write();
  const api = {
    obj, mesh, N, pos, vel,
    hitsTop: 0,
    get top() { return top; },
    setTop(y) { top = y; },
    setN(n) { for (let i = 0; i < N; i++) { const was = on[i]; on[i] = i < n ? 1 : 0; if (!was && on[i]) placeRandom(i); } write(); },
    activeCount() { let c = 0; for (let i = 0; i < N; i++) c += on[i]; return c; },
    setOn(i, v) { if (v && !on[i]) placeRandom(i); on[i] = v ? 1 : 0; },
    setColor(i, hex) { col[i] = hex; mesh.setColorAt(i, tmpC.setHex(hex)); mesh.instanceColor.needsUpdate = true; if (sLine) { const a = sLine.geometry.attributes.color; for (let k = 0; k < 2; k++) a.setXYZ(i * 2 + k, tmpC.r, tmpC.g, tmpC.b); a.needsUpdate = true; } },
    setRadius(v) { rad = v; },
    setReal(v) { real = v; },
    setStreaks(v, len = sLen) { sLen = len; if (sLine) sLine.visible = v; },
    /** cho phân tử i bay vào từ điểm p theo hướng dir (Vector3) */
    inject(i, p, dir = V3(1, 0, 0)) {
      on[i] = 1; pos[i * 3] = p.x; pos[i * 3 + 1] = p.y; pos[i * 3 + 2] = p.z;
      const sp = Math.hypot(vel[i * 3], vel[i * 3 + 1], vel[i * 3 + 2]) || 1, d = dir.clone().normalize();
      vel[i * 3] = d.x * sp + (rnd() - 0.5) * 0.4; vel[i * 3 + 1] = d.y * sp + (rnd() - 0.5) * 0.4; vel[i * 3 + 2] = d.z * sp + (rnd() - 0.5) * 0.4;
    },
    update(dt, speed = 1) {
      dt = Math.min(dt, 0.05); lastSpeed = speed;
      let hits = 0; api.hitsTop = 0;
      const lo = y0 + rad, hi = Math.max(lo + 0.001, top - rad), X = W / 2 - rad, Z = D / 2 - rad, RR = R - rad;
      if (real) {
        // khí thực: hút nhau khi ở gần (tầm 6r), đẩy mạnh khi chạm (va chạm đàn hồi)
        for (let i = 0; i < N; i++) {
          if (!on[i]) continue;
          for (let j = i + 1; j < N; j++) {
            if (!on[j]) continue;
            const dx = pos[j * 3] - pos[i * 3], dy = pos[j * 3 + 1] - pos[i * 3 + 1], dz = pos[j * 3 + 2] - pos[i * 3 + 2];
            const d2 = dx * dx + dy * dy + dz * dz, R6 = 6 * rad;
            if (d2 > R6 * R6 || d2 < 1e-10) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, nz = dz / d;
            if (d < 2 * rad) {
              const vi = vel[i * 3] * nx + vel[i * 3 + 1] * ny + vel[i * 3 + 2] * nz, vj = vel[j * 3] * nx + vel[j * 3 + 1] * ny + vel[j * 3 + 2] * nz;
              if (vi - vj > 0) { const dv = vi - vj; vel[i * 3] -= dv * nx; vel[i * 3 + 1] -= dv * ny; vel[i * 3 + 2] -= dv * nz; vel[j * 3] += dv * nx; vel[j * 3 + 1] += dv * ny; vel[j * 3 + 2] += dv * nz; }
            } else {
              const a = 6 * dt / Math.max(speed, 0.3);
              vel[i * 3] += a * nx; vel[i * 3 + 1] += a * ny; vel[i * 3 + 2] += a * nz;
              vel[j * 3] -= a * nx; vel[j * 3 + 1] -= a * ny; vel[j * 3 + 2] -= a * nz;
            }
          }
        }
      }
      for (let i = 0; i < N; i++) {
        if (!on[i]) continue;
        const k = i * 3;
        let x = pos[k] + vel[k] * dt * speed, y = pos[k + 1] + vel[k + 1] * dt * speed, z = pos[k + 2] + vel[k + 2] * dt * speed;
        if (y < lo) { y = lo + (lo - y); vel[k + 1] = Math.abs(vel[k + 1]); hits++; if (flashes && rnd() < 0.5) flash(x, y0 + 0.004, z, 0, 1, 0); }
        if (y > hi) { y = Math.max(lo, hi - (y - hi)); vel[k + 1] = -Math.abs(vel[k + 1]); hits++; api.hitsTop++; if (flashes && rnd() < 0.5) flash(x, top - 0.004, z, 0, -1, 0); }
        if (shape === 'box') {
          if (x < -X) { x = -X + (-X - x); vel[k] = Math.abs(vel[k]); hits++; if (flashes) flash(-W / 2 + 0.004, y, z, 1, 0, 0); }
          if (x > X) { x = X - (x - X); vel[k] = -Math.abs(vel[k]); hits++; if (flashes) flash(W / 2 - 0.004, y, z, -1, 0, 0); }
          if (z < -Z) { z = -Z + (-Z - z); vel[k + 2] = Math.abs(vel[k + 2]); hits++; if (flashes) flash(x, y, -D / 2 + 0.004, 0, 0, 1); }
          if (z > Z) { z = Z - (z - Z); vel[k + 2] = -Math.abs(vel[k + 2]); hits++; if (flashes) flash(x, y, D / 2 - 0.004, 0, 0, -1); }
        } else {
          const rr = Math.hypot(x, z);
          if (rr > RR) {
            const nx = x / rr, nz = z / rr, vn = vel[k] * nx + vel[k + 2] * nz;
            if (vn > 0) { vel[k] -= 2 * vn * nx; vel[k + 2] -= 2 * vn * nz; }
            { const r2 = Math.max(0, Math.min(RR, 2 * RR - rr)); x = nx * r2; z = nz * r2; } hits++;
            if (flashes) flash(nx * (R - 0.004), y, nz * (R - 0.004), -nx, 0, -nz);
          }
        }
        if (shape === 'box') { x = Math.max(-X, Math.min(X, x)); z = Math.max(-Z, Math.min(Z, z)); }
        pos[k] = x; pos[k + 1] = Math.min(Math.max(y, lo), hi); pos[k + 2] = z;
      }
      for (const f of FL) {
        if (f.t > 0.35) { if (f.m.visible) f.m.visible = false; continue; }
        f.t += dt; const q = f.t / 0.35;
        f.m.material.opacity = (1 - q) * 0.95; f.m.scale.setScalar(0.05 + 0.1 * q);
      }
      write();
      return hits;
    },
  };
  return api;
}

/** Hơi / khí thoát ra: N đốm mềm bay lên rồi tan. update(dt, rate 0…1, gió x). */
export function puffs(N = 26, { color = '#f4f1ea', size = 0.16, rise = 0.55 } = {}) {
  const [c, g] = canvas2d(64, 64);
  const grd = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  grd.addColorStop(0, color); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
  const t = canvasTex(c);
  const obj = new THREE.Group();
  const P0 = Array.from({ length: N }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, opacity: 0 }));
    s.visible = false; s.raycast = () => {}; s.renderOrder = 7; obj.add(s);
    return { s, life: 9, vx: 0, vz: 0 };
  });
  let acc = 0, k = 0;
  return {
    obj,
    update(dt, rate = 0, wind = 0) {
      dt = Math.min(dt, 0.05);
      acc += dt * rate * 22;
      while (acc > 1) { acc -= 1; const p = P0[k = (k + 1) % N]; p.life = 0; p.vx = (Math.random() - 0.5) * 0.12 + wind; p.vz = (Math.random() - 0.5) * 0.12; p.s.position.set(0, 0, 0); p.s.visible = true; }
      for (const p of P0) {
        if (p.life > 1.6) { if (p.s.visible) p.s.visible = false; continue; }
        p.life += dt;
        const q = p.life / 1.6;
        p.s.position.x += p.vx * dt; p.s.position.z += p.vz * dt; p.s.position.y += rise * dt * (1 - q * 0.4);
        p.s.scale.setScalar(size * (0.5 + 1.6 * q));
        p.s.material.opacity = Math.min(1, q * 6) * (1 - q) * 0.85;
      }
    },
  };
}

/* ======================================================================
 * KHỐI DỰNG HÌNH
 * ====================================================================== */
/** Vành khăn tiện xoay (ống): bán kính trong r0, ngoài r1, cao h, đáy y = 0. */
export function ringSolid(r0, r1, h, hex, o = {}) {
  const pts = [[r0, 0], [r1, 0], [r1, h], [r0, h], [r0, 0]].map(([x, y]) => new THREE.Vector2(x, y));
  return solid(new THREE.LatheGeometry(pts, 48), hex, { crease: 50, side: THREE.DoubleSide, ...o });
}

/**
 * Khối tiện xoay CẮT BỎ MỘT PHẦN TƯ [cut0, cut0 + π/2] (góc φ: x = r·sinφ, z = r·cosφ; φ = 0 hướng về người xem) + hai mặt cắt phẳng.
 * Mặc định cut0 = 0 → bỏ phần tư trước – phải (quy ước: mặt cắt luôn ở phía trước – bên phải).
 */
export function cutLathe(prof, hex, { cut0 = 0, capHex, ...o } = {}) {
  const g = new THREE.Group();
  const V2 = (x, y) => new THREE.Vector2(Math.max(x, 0.0001), y);
  g.add(solid(new THREE.LatheGeometry(prof.map(([r, y]) => V2(r, y)), 48, cut0 + Math.PI / 2, Math.PI * 1.5), hex, { crease: 50, side: THREE.DoubleSide, ...o }));
  [cut0, cut0 + Math.PI / 2].forEach((phi) => {
    const cap = solid(new THREE.ShapeGeometry(new THREE.Shape(prof.map(([r, y]) => new THREE.Vector2(r, y)))), capHex ?? hex, { crease: 0, edge: false, side: THREE.DoubleSide, ...o });
    cap.rotation.y = phi - Math.PI / 2;
    g.add(cap);
  });
  return g;
}

/** Biên dạng bình thép: thân trụ R × H, chỏm trên elip cao dome, cổ neckR × neckH, thành dày wall, đáy phẳng có vát. */
export function bottleProf({ R, H, dome = R * 0.55, neckR = 0.07, neckH = 0.1, wall = 0.03 }) {
  const out = [[0, 0], [R - 0.02, 0], [R, 0.02], [R, H]];
  for (let i = 1; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); const r = R * Math.cos(a), y = H + dome * Math.sin(a); if (r > neckR) out.push([r, y]); }
  const yN = H + dome * Math.sqrt(Math.max(0, 1 - (neckR / R) ** 2));
  out.push([neckR, yN], [neckR, yN + neckH], [neckR - wall * 0.8, yN + neckH]);
  const Ri = R - wall, Di = dome - wall, inner = [];
  for (let i = 10; i >= 0; i--) { const a = (i / 10) * (Math.PI / 2); const r = Ri * Math.cos(a), y = H + Di * Math.sin(a); if (r > neckR - wall * 0.8) inner.push([r, y]); }
  return { prof: [...out, [neckR - wall * 0.8, yN + 0.002], ...inner, [Ri, wall], [0, wall]], yTop: yN + neckH, Ri };
}

/* ======================================================================
 * DỤNG CỤ
 * ====================================================================== */
function spring1(k = 40) { const d = 2 * Math.sqrt(k); const s = { x: 0, v: 0, t: 0, step(dt) { dt = Math.min(dt, 0.05); s.v += (k * (s.t - s.x) - d * s.v) * dt; s.x += s.v * dt; return s.x; } }; return s; }

/**
 * Áp kế Bourdon: vỏ nhôm, vành đồng thau, mặt số trắng ngà có thang cung 270°, kim đen mũi đỏ, nút trục, cuống ren ở đáy.
 * Gốc = TÂM mặt số, mặt hướng +z. stem = chiều dài cuống ở dưới (đầu cuống ở y = −r − stem). set(v, now), update(dt).
 * red = [từ, tới] vùng đỏ trên thang (ví dụ ngưỡng van an toàn).
 */
export function dialGauge({ max = 4, min = 0, major = 1, minor, unit = 'atm', r = 0.26, red = null, label = 'ÁP KẾ', stem = 0.12, fmtN = (v) => String(+v.toFixed(2)).replace('.', ',') } = {}) {
  const obj = new THREE.Group();
  minor ??= major / 5;
  const cas = disc(r + 0.035, 0.09, P.alu, { bevel: 0.02, seg: 40 }); cas.rotation.x = Math.PI / 2; cas.position.z = -0.075; obj.add(cas);
  const ring = solid(new THREE.TorusGeometry(r + 0.012, 0.02, 10, 48), P.brass, { crease: 0 }); ring.position.z = 0.018; obj.add(ring);
  const [c, g] = canvas2d(512, 512);
  g.fillStyle = '#f6f2e6'; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill();
  const A0 = -0.75 * Math.PI, A1 = 0.75 * Math.PI, ang = (v) => A0 + ((A1 - A0) * (v - min)) / (max - min);
  const at = (a, rr) => [256 + rr * Math.sin(a), 256 - rr * Math.cos(a)];
  if (red) { g.strokeStyle = 'rgba(210,69,46,0.85)'; g.lineWidth = 22; g.beginPath(); g.arc(256, 256, 196, -Math.PI / 2 + ang(red[0]), -Math.PI / 2 + ang(red[1])); g.stroke(); }
  g.strokeStyle = '#2b2b2e'; g.lineCap = 'round';
  const nT = Math.round((max - min) / minor);
  for (let i = 0; i <= nT; i++) {
    const v = min + i * minor, a = ang(v), mj = Math.abs(v / major - Math.round(v / major)) < 1e-6;
    const [x0, y0] = at(a, mj ? 172 : 186), [x1, y1] = at(a, 208);
    g.lineWidth = mj ? 7 : 3; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    if (mj) { const [tx, ty] = at(a, 134); g.fillStyle = '#2b2b2e'; g.font = `800 50px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(fmtN(v), tx, ty); }
  }
  g.fillStyle = '#2f5a9a'; g.font = `800 38px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(unit, 256, 322);
  g.fillStyle = '#6b6f75'; g.font = `700 24px ${SANS}`; g.fillText(label, 256, 452);
  const face = new THREE.Mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshBasicMaterial({ map: canvasTex(c) }));
  face.position.z = 0.016; face.raycast = () => {}; obj.add(face);
  const pivot = new THREE.Group(); pivot.position.z = 0.03; obj.add(pivot);
  const nL = r * 0.8;
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.012, nL, 0.005), new THREE.MeshBasicMaterial({ color: 0x1e1e20 })); needle.position.y = nL / 2 - 0.03;
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.014, nL * 0.28, 0.006), new THREE.MeshBasicMaterial({ color: 0xc8553d })); tip.position.y = nL * 0.84;
  pivot.add(needle, tip);
  const hub = disc(0.026, 0.02, P.bakelite, { seg: 16, edge: false, crease: 0, shadow: false }); hub.rotation.x = Math.PI / 2; hub.position.z = 0.028; obj.add(hub);
  // nắp kính: ánh sáng chéo mờ
  const [hc, hg] = canvas2d(128, 128);
  const lg = hg.createLinearGradient(0, 0, 128, 128); lg.addColorStop(0.2, 'rgba(255,255,255,0)'); lg.addColorStop(0.42, 'rgba(255,255,255,0.32)'); lg.addColorStop(0.55, 'rgba(255,255,255,0)');
  hg.fillStyle = lg; hg.beginPath(); hg.arc(64, 64, 63, 0, 7); hg.fill();
  const glass = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ map: canvasTex(hc), transparent: true, depthWrite: false }));
  glass.position.z = 0.045; glass.raycast = () => {}; obj.add(glass);
  // cuống + đai ốc lục giác
  if (stem > 0) {
    const nut = disc(0.05, 0.06, P.brass, { seg: 6, bevel: 0.008 }); nut.position.y = -r - 0.07; obj.add(nut);
    const st = disc(0.022, stem, P.brass, { seg: 14, crease: 0 }); st.position.y = -r - 0.07 - stem + 0.01; obj.add(st);
    obj.userData.foot = V3(0, -r - 0.07 - stem + 0.01, 0);
  }
  const sp = spring1(36);
  const place = () => { pivot.rotation.z = -ang(Math.max(min - 0.02 * (max - min), Math.min(sp.x, max + 0.03 * (max - min)))); };
  place();
  return { obj, set(v, now = false) { sp.t = v; if (now) { sp.x = v; sp.v = 0; place(); } }, update(dt) { sp.step(dt); place(); }, get value() { return sp.x; } };
}

/**
 * Bếp điện để bàn: vỏ kem bo góc, mặt gang đen tròn có cuộn nung xoắn (đỏ cam dần theo công suất + quầng sáng), núm xoay, đèn báo, tên in.
 * Gốc ở đáy giữa; topY = mặt đặt dụng cụ. set(k) nung (0…1); cool(k) tấm làm lạnh (xanh, sương) khi cần hạ nhiệt.
 */
export function hotplate({ w = 0.95, d = 0.85, h = 0.17, title = 'BẾP ĐIỆN', glowK = 1 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(w, h, d, 0.05, KM.cream));
  const Rp = Math.min(w, d) * 0.4;
  const plate = disc(Rp, 0.035, 0x3a3634, { bevel: 0.01, seg: 48 }); plate.position.y = h; obj.add(plate);
  const rim = ringSolid(Rp, Rp + 0.025, 0.03, P.alu); rim.position.y = h; obj.add(rim);
  // cuộn nung xoắn ốc trên mặt bếp
  const pts = [];
  for (let i = 0; i <= 600; i++) { const u = i / 600, a = u * Math.PI * 2 * 4.5, rr = Rp * (0.18 + 0.72 * u); pts.push(V3(rr * Math.cos(a), h + 0.036, rr * Math.sin(a))); }
  const coilMat = new THREE.MeshBasicMaterial({ color: 0x4d403a });
  const coil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.011, 6), coilMat); coil.raycast = () => {}; obj.add(coil);
  const gl = glow('#ff8a4a', Rp * 3.2); gl.position.y = h + 0.12; obj.add(gl);
  const frost = glow('#9cd2ff', Rp * 3); frost.position.y = h + 0.1; obj.add(frost);
  // núm + đèn báo + tên ở mặt trước
  const knob = new THREE.Group(); knob.position.set(w * 0.3, h * 0.52, d / 2);
  const kb = disc(0.06, 0.05, P.bakelite, { seg: 22 }); kb.rotation.x = Math.PI / 2; knob.add(kb);
  const km = rbox(0.01, 0.05, 0.006, 0.002, 0xf0ece2, { crease: 0, edge: false, shadow: false }); km.position.set(0, 0.018, 0.052); knob.add(km);
  obj.add(knob);
  const led = disc(0.018, 0.012, 0x5a2a22, { seg: 14, edge: false, crease: 0 }); led.rotation.x = Math.PI / 2; led.position.set(w * 0.3 - 0.14, h * 0.52, d / 2); obj.add(led);
  const ledG = glow('#ff6a4a', 0.12); ledG.position.set(w * 0.3 - 0.14, h * 0.52, d / 2 + 0.02); obj.add(ledG);
  const t = decal(title, { h: 0.055, color: '#5a5e64', weight: 800 }); t.position.set(-w * 0.18, h * 0.52, d / 2 + 0.002); obj.add(t);
  const dim = new THREE.Color(0x4d403a), hot = new THREE.Color(0xff7a3a), white = new THREE.Color(0xffd9a0);
  let cur = 0, tgt = 0, cTgt = 0, cCur = 0;
  return {
    obj, topY: h + 0.035,
    set(k) { tgt = Math.max(0, Math.min(1, k)); },
    cool(k) { cTgt = Math.max(0, Math.min(1, k)); },
    get level() { return cur; },
    update(dt) {
      dt = Math.min(dt, 0.05);
      cur += (tgt - cur) * Math.min(1, dt * 1.6); cCur += (cTgt - cCur) * Math.min(1, dt * 2);
      coilMat.color.copy(dim).lerp(hot, Math.min(1, cur * 1.4)); if (cur > 0.7) coilMat.color.lerp(white, (cur - 0.7) * 0.9);
      gl.set(cur * 0.85 * glowK); frost.set(cCur * 0.7 * glowK);
      ledG.set(tgt > 0.01 ? 0.9 : 0); knob.rotation.z = -tgt * 2.4;
    },
  };
}

/** Cân điện tử: đế kem, mặt cân thép tròn, màn hình số trên mặt trước nghiêng, nút TARE. Gốc ở đáy; topY = mặt đĩa cân. */
export function scaleBal({ w = 0.82, d = 0.78 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(w, 0.13, d, 0.045, KM.cream));
  const col = disc(0.06, 0.05, P.steel, { seg: 20 }); col.position.set(0, 0.13, -0.04); obj.add(col);
  const pan = disc(Math.min(w, d) * 0.42, 0.03, P.steel, { bevel: 0.01, seg: 48 }); pan.position.set(0, 0.18, -0.04); obj.add(pan);
  const lcd = lcdPlate(0.46, 0.1); lcd.position.set(-0.07, 0.07, d / 2 + 0.003); obj.add(lcd);
  const tare = disc(0.03, 0.015, 0x6d737a, { seg: 16 }); tare.rotation.x = Math.PI / 2; tare.position.set(w * 0.33, 0.075, d / 2); obj.add(tare);
  const tl = decal('TARE', { h: 0.028, color: '#5a5e64', weight: 800 }); tl.position.set(w * 0.33, 0.035, d / 2 + 0.002); obj.add(tl);
  
  return { obj, topY: 0.21, panZ: -0.04, show: (s) => lcd.show(s) };
}

/** Hộp hiển thị số (đếm va chạm, tốc độ…): vỏ kem, mặt nghiêng có LCD lớn + tên in. Gốc ở đáy, mặt hướng +z. */
export function lcdMeter({ title = '', w = 0.78, h = 0.34, d = 0.44, unit = '', titleH = 0.045 } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(w, h, d, 0.045, KM.cream));
  const lcd = lcdPlate(w * 0.82, h * 0.42); lcd.position.set(0, h * 0.6, d / 2 + 0.003); obj.add(lcd);
  const t = decal(title, { h: titleH, color: '#4a4f57', weight: 800 }); t.position.set(-w * 0.06, h * 0.22, d / 2 + 0.002); obj.add(t);
  if (unit) { const u = decal(unit, { h: 0.045, color: '#2f5a9a', weight: 800 }); u.position.set(w * 0.36, h * 0.22, d / 2 + 0.002); obj.add(u); }
  [-1, 1].forEach((s) => { const f = rbox(0.1, 0.02, 0.06, 0.008, P.bakelite, { crease: 0 }); f.position.set(s * (w / 2 - 0.1), -0.02, d / 2 - 0.08); obj.add(f); });
  return { obj, show: (s) => lcd.show(s) };
}

/** Van tay quay đồng thau, tay quay đỏ 3 nan. Gốc ở đáy thân (đặt lên cổ bình). outlet = điểm ra (+x). turn(a) quay tay. */
export function valveWheel({ s = 1, wheel = 0xc8553d } = {}) {
  const obj = new THREE.Group();
  const body = disc(0.055 * s, 0.13 * s, P.brass, { seg: 20 }); obj.add(body);
  const nut = disc(0.07 * s, 0.035 * s, P.brass, { seg: 6, bevel: 0.006 }); obj.add(nut);
  const side = rodX(0.14 * s, 0.026 * s, P.brass); side.position.set(0.08 * s, 0.075 * s, 0); obj.add(side);
  const tipN = disc(0.035 * s, 0.03 * s, P.brass, { seg: 6 }); tipN.rotation.z = -Math.PI / 2; tipN.position.set(0.14 * s, 0.075 * s, 0); obj.add(tipN);
  const stemV = disc(0.016 * s, 0.1 * s, P.steel, { seg: 10, crease: 0 }); stemV.position.y = 0.13 * s; obj.add(stemV);
  const wh = new THREE.Group(); wh.position.y = 0.22 * s;
  const tor = solid(new THREE.TorusGeometry(0.08 * s, 0.014 * s, 8, 32), wheel, { crease: 0 }); tor.rotation.x = Math.PI / 2; wh.add(tor);
  for (let i = 0; i < 3; i++) { const sp = rbox(0.16 * s, 0.016 * s, 0.018 * s, 0.006, wheel, { crease: 0 }); sp.rotation.y = (i * Math.PI) / 3; sp.position.y = -0.008 * s; wh.add(sp); }
  const cap = disc(0.022 * s, 0.03 * s, wheel, { seg: 12 }); cap.position.y = -0.01 * s; wh.add(cap);
  obj.add(wh);
  return { obj, outlet: V3(0.17 * s, 0.075 * s, 0), top: 0.25 * s, turn(a) { wh.rotation.y = a; } };
}

/** Van an toàn lò xo: đế đồng thau, lò xo thép xoắn, nắp đỏ; setOpen(k) nắp nhấc lên, lò xo giãn. Gốc ở đáy. */
export function safetyValve({ s = 1 } = {}) {
  const obj = new THREE.Group();
  const seat = disc(0.05 * s, 0.09 * s, P.brass, { seg: 18 }); obj.add(seat);
  const cage = [];
  [-1, 1].forEach((k) => { const b = rbox(0.016 * s, 0.17 * s, 0.016 * s, 0.004, P.brass, { crease: 0 }); b.position.set(k * 0.05 * s, 0.09 * s, 0); obj.add(b); cage.push(b); });
  const topBar = rbox(0.13 * s, 0.022 * s, 0.03 * s, 0.006, P.brass, { crease: 0 }); topBar.position.y = 0.26 * s; obj.add(topBar);
  const pts = []; for (let i = 0; i <= 160; i++) { const a = (i / 160) * Math.PI * 14; pts.push(V3(0.03 * s * Math.cos(a), (i / 160) * 0.12 * s, 0.03 * s * Math.sin(a))); }
  const spr = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.0055 * s, 6), P.steel, { crease: 0, edge: false });
  spr.position.y = 0.125 * s; obj.add(spr);
  const plug = disc(0.045 * s, 0.035 * s, 0xc8553d, { seg: 16 }); plug.position.y = 0.09 * s; obj.add(plug);
  return {
    obj, top: 0.28 * s,
    setOpen(k) { plug.position.y = (0.09 + 0.03 * k) * s; spr.position.y = (0.125 + 0.03 * k) * s; spr.scale.y = 1 - 0.25 * k; },
  };
}

/**
 * Bình thép tròn có chỏm, cổ, CẮT MỘT PHẦN TƯ phía trước – phải để thấy khí bên trong; đai màu in tên khí.
 * Gốc ở đáy, trục đứng. Trả { obj, gas, yTop, Ri, update(dt, speed), setN(n) }.
 */
export function bottle({ R = 0.32, H = 0.9, dome, neckR = 0.07, neckH = 0.1, wall = 0.035, hex = KM.steelTank, cut0 = 0, band = null, N = 80, molColor = KM.air, molR = 0.024, cut = true } = {}) {
  const obj = new THREE.Group();
  const bp = bottleProf({ R, H, dome, neckR, neckH, wall });
  obj.add(cut ? cutLathe(bp.prof, hex, { cut0, capHex: 0x9aa3ab }) : solid(new THREE.LatheGeometry(bp.prof.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y)), 48), hex, { crease: 50 }));
  // mặt trong sẫm (thấy qua chỗ cắt): lớp lót mỏng
  if (band) {
    const y0 = H * 0.55, bh = H * 0.28;
    const ringP = [[R + 0.003, y0], [R + 0.006, y0], [R + 0.006, y0 + bh], [R + 0.003, y0 + bh]];
    obj.add(cut ? cutLathe(ringP, band.hex ?? 0xe9dfc6, { cut0, edge: false }) : solid(new THREE.LatheGeometry(ringP.map(([r, y]) => new THREE.Vector2(r, y)), 48), band.hex ?? 0xe9dfc6, { crease: 0 }));
    // chữ trên đai, phía trước – trái (không nằm trong phần bị cắt)
    const [c, g] = canvas2d(512, 160);
    g.font = `900 104px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = band.fg ?? '#2a2d33'; g.fillText(band.text, 256, 88);
    const th0 = cut0 - 1.25, thL = 1.15;
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.009, R + 0.009, bh, 24, 1, true, th0, thL), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthWrite: false }));
    lab.position.y = y0 + bh / 2; lab.raycast = () => {}; obj.add(lab);
  }
  const gas = gasSim({ shape: 'cyl', N, R: bp.Ri - 0.004, y0: wall, H: H + (dome ?? R * 0.55) * 0.55 - wall, r: molR, color: molColor });
  obj.add(gas.obj);
  return { obj, gas, yTop: bp.yTop, Ri: bp.Ri, R, update(dt, speed = 1) { gas.update(dt, speed); }, setN(n) { gas.setN(n); } };
}

/** Thước gỗ đứng: mặt trước in vạch cm từ 0 tới Lcm (0 ở y = 0 cục bộ), K = đơn vị cảnh / cm. Gốc ở vạch 0, mặt hướng +z. */
export function rulerV(Lcm, K, { w = 0.13, extra = 0.06, title = 'cm' } = {}) {
  const obj = new THREE.Group();
  const H = Lcm * K + extra * 2;
  const body = rbox(w, H, 0.03, 0.01, 0xd8b77a, { crease: 0 }); body.position.y = -extra; obj.add(body);
  const px = 96, ppu = 1024 / H;
  const [c, g] = canvas2d(Math.round(ppu * w), 1024);
  g.fillStyle = '#e7cf9c'; g.fillRect(0, 0, c.width, 1024);
  g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let mm = 0; mm <= Lcm * 10; mm += Lcm > 20 ? 5 : 1) {
    const y = 1024 - (extra + (mm / 10) * K) * ppu, big = mm % 10 === 0, half = mm % 5 === 0;
    g.lineWidth = big ? 4 : 2; g.beginPath(); g.moveTo(c.width, y); g.lineTo(c.width - (big ? c.width * 0.45 : half ? c.width * 0.3 : c.width * 0.18), y); g.stroke();
    if (big && (Lcm <= 14 || mm % 50 === 0)) { g.font = `800 ${Math.min(px * 0.5, c.width * 0.42)}px ${SANS}`; g.fillText(String(mm / 10), c.width * 0.52, y); }
  }
  g.font = `700 ${c.width * 0.3}px ${SANS}`; g.textAlign = 'center'; g.fillText(title, c.width * 0.4, 1024 - extra * ppu * 0.5 - 4);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, H), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  face.position.set(0, H / 2 - extra, 0.016); face.raycast = () => {}; obj.add(face);
  // con trỏ đỏ trượt dọc mép phải
  const mark = new THREE.Group();
  const tri = solid(new THREE.ConeGeometry(0.035, 0.08, 3), 0xc8553d, { crease: 0 }); tri.rotation.z = Math.PI / 2; tri.position.x = w / 2 + 0.04; mark.add(tri);
  obj.add(mark);
  return { obj, setMark(hCm) { mark.position.y = hCm * K; }, mark };
}

/**
 * Xi lanh thẳng đứng: đế thép tròn có vít, ống thuỷ tinh (vạch chia cm in trên mặt ống phía trước – trái, 0 ngang đáy cột khí),
 * khí màu nhạt + phân tử, pit-tông thép có hai gioăng cao su; tuỳ chọn: cần + tay cầm chữ T (rod), pit-tông nhẹ (rod: false),
 * hai chốt khoá xuyên thành ống (pins), ống đồng dẫn tới áp kế (gauge).
 * Toạ độ cục bộ: gốc ở đáy đế. K = đơn vị cảnh / cm. setH(h cm), update(dt, speed).
 */
export function gasCyl({ S = 40, tubeCm = 12, h0 = 10, K = 0.1, rod = true, rodCm = 9, pins = false, N = 90, molR = 0.026, gauge = { max: 4, major: 1, unit: 'atm' }, gaugeSide = 1, gaugeY = 0.95, gaugeDX = 0.36, legDown = 0, baseH = 0.12, molColor = KM.air } = {}) {
  const obj = new THREE.Group();
  const Rin = Math.sqrt(S / Math.PI) * K, wall = 0.022, Rout = Rin + wall;
  const baseR = Rout + 0.15, Y0 = baseH + 0.02, L = tubeCm * K;
  const base = disc(baseR, baseH, P.yoke, { bevel: 0.03, seg: 48 }); obj.add(base);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.3; const s = disc(0.022, 0.012, 0x8a9098, { seg: 10, edge: false, crease: 0 }); s.position.set((baseR - 0.06) * Math.sin(a), baseH, (baseR - 0.06) * Math.cos(a)); obj.add(s); }
  const flange = ringSolid(Rin, Rout + 0.05, 0.05, P.alu); flange.position.y = baseH; obj.add(flange);
  const floor = disc(Rin, 0.02, 0x7b848c, { bevel: 0.004, edge: false, crease: 0 }); floor.position.y = baseH; obj.add(floor);
  const glass = ringSolid(Rin, Rout, L, P.acrylic, { opacity: 0.2, shadow: false }); glass.position.y = Y0; glass.renderOrder = 3; obj.add(glass);
  const collar = ringSolid(Rin, Rout + 0.035, 0.05, P.alu); collar.position.y = Y0 + L - 0.05; obj.add(collar);
  // vệt sáng trên thuỷ tinh (minh hoạ): hai dải trắng mảnh phía trước – trái
  [[-0.55, 0.06], [-0.32, 0.025]].forEach(([th, wd]) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(Rout + 0.002, Rout + 0.002, L * 0.86, 8, 1, true, th, wd), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
    m.position.y = Y0 + L * 0.5; m.raycast = () => {}; obj.add(m);
  });
  // vạch chia cm in trên ống (phía trước – trái), số = chiều cao cột khí
  {
    const [c, g] = canvas2d(256, 1024);
    g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let mm = 0; mm <= tubeCm * 10; mm += 5) {
      const y = 1024 - (mm / (tubeCm * 10)) * 1024, big = mm % 10 === 0;
      g.lineWidth = big ? 6 : 3; g.beginPath(); g.moveTo(250, y); g.lineTo(big ? 160 : 200, y); g.stroke();
      if (big && mm > 0 && mm < tubeCm * 10) { g.font = `800 56px ${SANS}`; g.fillText(String(mm / 10), 148, y); }
    }
    g.font = `800 44px ${SANS}`; g.fillText('cm', 148, 1024 - ((tubeCm - 0.5) / tubeCm) * 1024);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(Rout + 0.003, Rout + 0.003, L, 24, 1, true, -1.1, 0.75), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, depthWrite: false }));
    band.position.y = Y0 + L / 2; band.raycast = () => {}; band.renderOrder = 4; obj.add(band);
  }
  // khí: lớp màu nhạt + phân tử
  const gasVol = new THREE.Mesh(new THREE.CylinderGeometry(Rin - 0.003, Rin - 0.003, 1, 40), new THREE.MeshBasicMaterial({ color: KM.gasTint, transparent: true, opacity: 0.2, depthWrite: false }));
  gasVol.raycast = () => {}; gasVol.renderOrder = 2; obj.add(gasVol);
  const gas = gasSim({ shape: 'cyl', N, R: Rin - 0.004, y0: Y0, H: h0 * K, r: molR, color: molColor });
  obj.add(gas.obj);
  // pit-tông
  const PT = rod ? 0.13 : 0.08;
  const piston = new THREE.Group(); obj.add(piston);
  piston.add(disc(Rin - 0.004, PT, rod ? P.steel : P.alu, { bevel: 0.012, seg: 48 }));
  [0.3, 0.7].forEach((k) => { if (!rod && k > 0.5) return; const o = solid(new THREE.TorusGeometry(Rin - 0.006, 0.013, 8, 40), KM.rubber, { crease: 0 }); o.rotation.x = Math.PI / 2; o.position.y = PT * k; piston.add(o); });
  let handleTop = PT;
  if (rod) {
    const RL = rodCm * K;
    const r1 = disc(0.032, RL, P.steel, { bevel: 0.01, seg: 16, crease: 0 }); r1.position.y = PT; piston.add(r1);
    const boss = disc(0.06, 0.05, P.steel, { seg: 20 }); boss.position.y = PT; piston.add(boss);
    const hb = rbox(0.46, 0.075, 0.1, 0.035, P.bakelite); hb.position.y = PT + RL; piston.add(hb);
    [-1, 1].forEach((s) => { const gr = disc(0.045, 0.12, 0x5a4a3a, { seg: 14 }); gr.rotation.z = Math.PI / 2; gr.position.set(s * 0.17, PT + RL + 0.0375, 0); piston.add(gr); });
    handleTop = PT + RL + 0.075;
  } else {
    const kn = disc(0.035, 0.06, P.bakelite, { seg: 16 }); kn.position.y = PT; piston.add(kn);
  }
  // chốt khoá (tuỳ chọn)
  const pinsG = [];
  if (pins) {
    [-1, 1].forEach((s) => {
      const g = new THREE.Group();
      const rr = rodX(0.3, 0.022, P.brass); g.add(rr);
      const kb = disc(0.04, 0.04, 0xc8553d, { seg: 14 }); kb.rotation.z = Math.PI / 2; kb.position.x = s * 0.15; g.add(kb);
      const guide = rbox(0.08, 0.08, 0.08, 0.015, P.alu); guide.position.set(-s * 0.02, -0.04, 0); g.add(guide);
      g.userData.s = s; obj.add(g); pinsG.push(g);
    });
  }
  // ống đồng dẫn từ đế ra áp kế (đặt bên phải nếu gaugeSide = 1)
  let G = null;
  if (gauge) {
    G = dialGauge({ ...gauge, r: gauge.r ?? 0.25, stem: 0.06 });
    const gx = gaugeSide * (baseR + gaugeDX);
    G.obj.position.set(gx, gaugeY, 0); obj.add(G.obj);
    const foot = G.obj.position.clone().add(G.obj.userData.foot);
    const pipe = routeWire([V3(gaugeSide * (baseR - 0.02), baseH * 0.5, 0), V3(gx, baseH * 0.5, 0), foot], P.copper, { r: 0.02, rad: 0.08 });
    obj.add(pipe);
    const port = rbox(0.09, 0.07, 0.09, 0.02, P.brass); port.position.set(gaugeSide * (baseR - 0.01), baseH * 0.5 - 0.035, 0); obj.add(port);
    const leg = disc(0.03, baseH * 0.5 - 0.02 + legDown, P.brass, { seg: 10 }); leg.position.set(gx, -legDown, 0); obj.add(leg);
    if (legDown > 0) { const ft = disc(0.08, 0.03, P.bakelite, { seg: 16 }); ft.position.set(gx, -legDown, 0); obj.add(ft); }
  }
  let h = h0;
  const yOf = (hh) => Y0 + hh * K;
  function setH(hh) {
    h = hh;
    const y = yOf(hh);
    piston.position.y = y;
    gas.setTop(y);
    gasVol.scale.y = Math.max(0.001, y - Y0 - 0.002); gasVol.position.y = (Y0 + y) / 2;
  }
  function setPins(k, hAt = h) {
    // chốt nằm ngay trên mặt pit-tông; k = 1 cắm vào, 0 rút ra
    pinsG.forEach((g) => { const s = g.userData.s; g.position.set(s * (Rout + 0.16 - 0.15 * k), yOf(hAt) + PT + 0.03, 0); });
  }
  setH(h0); setPins(0);
  return {
    obj, gas, gauge: G, piston, Rin, Rout, baseR, Y0, K, L, PT, yOf, setH, setPins,
    get h() { return h; }, handleY: () => yOf(h) + handleTop,
    update(dt, speed = 1) { gas.update(dt, speed); G?.update(dt); },
  };
}

/* ======================================================================
 * GIẤY IN: ĐỒ THỊ, BẢNG
 * ====================================================================== */
/** Tấm giấy w × d nằm ngang có canvas. draw(fn(g, W, H), key) — key giống lần trước thì bỏ qua. Gốc ở tâm, đáy y = 0. */
// fig: bản HTML hiện dưới khung mô hình ở điện thoại (engine/fig-dom.js paperFig)
export function paperCard(w, d, { px = 1100, fig } = {}) {
  const H = Math.round((px * d) / w);
  const [c, g] = canvas2d(px, H);
  const t = canvasTex(c);
  const obj = new THREE.Group();
  obj.add(rbox(w + 0.06, 0.006, d + 0.06, 0.012, P.card, { crease: 0, shadow: false }));
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.008; m.raycast = () => {}; obj.add(m);
  let last = null;
  const toFig = paperFig(obj, c, fig);
  return { obj, W: px, H, draw(fn, key) { if (key != null && key === last) return; last = key; g.clearRect(0, 0, px, H); g.fillStyle = '#eeeae0'; g.fillRect(0, 0, px, H); fn(g, px, H); t.needsUpdate = true; toFig(); } };
}

const nfmt = (v) => String(+(+v).toFixed(3)).replace('.', ',').replace('-', '−');
/**
 * Đồ thị x–y in trên giấy. x = [x0, x1, bước vạch, tên trục], y = [y0, y1, bước, tên]. xFmt/yFmt nhãn số (trả '' để bỏ).
 * draw({ series: [{ pts, color, width, dash }], marks: [{ x, y, text, color, dx, dy }], point: { x, y }, note, vlines, hlines }).
 */
export function paperGraph({ w = 1.7, d = 0.85, x, y, title = '', xFmt = nfmt, yFmt = nfmt, px = 1000 } = {}) {
  const card = paperCard(w, d, { px });
  const view = dock(card.obj, graphView({ x, y, title, xFmt, yFmt })); // bản HTML ở điện thoại
  const W = card.W, H = card.H;
  const L = 118, Rm = 40, T = title ? 66 : 30, B = 76;
  const X = (v) => L + ((W - L - Rm) * (v - x[0])) / (x[1] - x[0]);
  const Y = (v) => H - B - ((H - T - B) * (v - y[0])) / (y[1] - y[0]);
  const clipX = (v) => Math.max(L, Math.min(W - Rm, v)), clipY = (v) => Math.max(T, Math.min(H - B, v));
  let pending = null, last = 0, dirty = false;
  function paint(g, o) {
    // lưới
    g.strokeStyle = '#d6cfbe'; g.lineWidth = 2;
    for (let v = x[0]; v <= x[1] + 1e-9; v += x[2]) { g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), H - B); g.stroke(); }
    for (let v = y[0]; v <= y[1] + 1e-9; v += y[2]) { g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rm, Y(v)); g.stroke(); }
    // trục
    g.strokeStyle = '#2a2d33'; g.lineWidth = 4;
    const x0 = x[0] <= 0 && x[1] >= 0 ? X(0) : L, y0 = y[0] <= 0 && y[1] >= 0 ? Y(0) : H - B;
    g.beginPath(); g.moveTo(x0, T - 12); g.lineTo(x0, H - B); g.stroke();
    g.beginPath(); g.moveTo(L, y0); g.lineTo(W - Rm + 14, y0); g.stroke();
    g.fillStyle = '#2a2d33';
    g.beginPath(); g.moveTo(x0, T - 22); g.lineTo(x0 - 9, T - 4); g.lineTo(x0 + 9, T - 4); g.fill();
    g.beginPath(); g.moveTo(W - Rm + 24, y0); g.lineTo(W - Rm + 6, y0 - 9); g.lineTo(W - Rm + 6, y0 + 9); g.fill();
    g.font = `600 28px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'top';
    for (let v = x[0]; v <= x[1] + 1e-9; v += x[2]) { const s = xFmt(+v.toFixed(6)); if (s) g.fillText(s, X(v), H - B + 8); }
    g.textAlign = 'right'; g.textBaseline = 'middle';
    for (let v = y[0]; v <= y[1] + 1e-9; v += y[2]) { const s = yFmt(+v.toFixed(6)); if (s) g.fillText(s, L - 10, Y(v)); }
    g.font = `italic 800 32px ${SANS}`; g.textAlign = 'right'; g.textBaseline = 'bottom'; g.fillText(x[3], W - Rm + 8, H - 6);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(y[3], x0 + 16, T - 10);
    if (title) { g.font = `800 34px ${SANS}`; g.textAlign = 'right'; g.textBaseline = 'middle'; g.fillText(title, W - Rm, 30); }
    // đường
    g.save(); g.beginPath(); g.rect(L - 2, T - 2, W - L - Rm + 4, H - T - B + 4); g.clip();
    (o.hlines || []).forEach(({ y: v, color = 'rgba(200,85,61,0.75)', dash = [10, 8], text }) => { g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = 3; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(W - Rm, Y(v)); g.stroke(); g.setLineDash([]); if (text) { g.fillStyle = color; g.font = `700 26px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'bottom'; g.fillText(text, L + 10, Y(v) - 4); } });
    (o.vlines || []).forEach(({ x: v, color = 'rgba(42,45,51,0.5)', dash = [8, 8], text }) => { g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = 3; g.beginPath(); g.moveTo(X(v), T); g.lineTo(X(v), H - B); g.stroke(); g.setLineDash([]); if (text) { g.fillStyle = color; g.font = `700 26px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(text, X(v) + 6, T + 4); } });
    (o.series || []).forEach(({ pts, color = '#2f5a9a', width = 6, dash }) => {
      if (!pts || pts.length < 2) return;
      g.setLineDash(dash || []); g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.lineCap = 'round';
      g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b)))); g.stroke(); g.setLineDash([]);
    });
    g.restore();
    (o.marks || []).forEach(({ x: a, y: b, text, color = '#2a2d33', dx = 14, dy = -16, size = 30 }) => {
      g.fillStyle = color; g.beginPath(); g.arc(clipX(X(a)), clipY(Y(b)), 7, 0, 7); g.fill();
      g.font = `800 ${size}px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(text, clipX(X(a)) + dx, clipY(Y(b)) + dy);
    });
    if (o.point) {
      const px2 = clipX(X(o.point.x)), py = clipY(Y(o.point.y));
      g.strokeStyle = 'rgba(200,85,61,0.55)'; g.lineWidth = 2; g.setLineDash([6, 6]);
      g.beginPath(); g.moveTo(px2, py); g.lineTo(px2, H - B); g.moveTo(px2, py); g.lineTo(L, py); g.stroke(); g.setLineDash([]);
      g.fillStyle = '#c8553d'; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(px2, py, 12, 0, 7); g.fill(); g.stroke();
      if (o.note) { g.font = `800 30px ${MONO}`; g.fillStyle = '#9a3b2c'; const right = px2 > W * 0.62; g.textAlign = right ? 'right' : 'left'; g.textBaseline = 'bottom'; g.fillText(o.note, px2 + (right ? -16 : 16), Math.max(T + 34, py - 12)); }
    }
  }
  return {
    obj: card.obj,
    draw(o, force = false) {
      pending = o; dirty = true; view.set(o);
      const now = performance.now();
      if (force || now - last > 70) { last = now; dirty = false; card.draw((g) => paint(g, o)); }
    },
    flush() { if (dirty && pending) { last = performance.now(); dirty = false; card.draw((g) => paint(g, pending)); } },
  };
}

/** Bảng in trên giấy: draw([[tên, giá trị, màu?], …]) — chỉ vẽ lại khi nội dung đổi. */
export function paperTable({ w = 1.6, d = 0.8, title = '', px = 900 } = {}) {
  const card = paperCard(w, d, { px });
  const view = dock(card.obj, tableView({ title })); // bản HTML ở điện thoại
  return {
    obj: card.obj,
    draw(rows) {
      const key = JSON.stringify(rows);
      view.set(rows);
      card.draw((g, W, H) => {
        const top = title ? 70 : 22, rh = (H - top - 16) / Math.max(1, rows.length);
        if (title) { g.fillStyle = '#2a2d33'; g.font = `800 40px ${SANS}`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText(title, 26, 38); }
        rows.forEach(([a, b, color], i) => {
          const y = top + rh * (i + 0.5);
          g.strokeStyle = '#d6cfbe'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, top + rh * i); g.lineTo(W - 20, top + rh * i); g.stroke();
          let fs = Math.min(40, rh * 0.62);
          g.font = `600 ${fs}px ${SANS}`; g.fillStyle = '#4a4f57'; g.textAlign = 'left'; g.textBaseline = 'middle';
          while (g.measureText(a).width > W * 0.52 && fs > 18) { fs -= 2; g.font = `600 ${fs}px ${SANS}`; }
          g.fillText(a, 26, y);
          fs = Math.min(42, rh * 0.64); g.font = `800 ${fs}px ${MONO}`;
          while (g.measureText(b).width > W * 0.44 && fs > 18) { fs -= 2; g.font = `800 ${fs}px ${MONO}`; }
          g.fillStyle = color || '#2a2d33'; g.textAlign = 'right'; g.fillText(b, W - 26, y);
        });
      }, key);
    },
  };
}

/** Chữ in trên giấy (mực đậm), nằm ngang. */
export const ink = (text, h = 0.11, color = KM.ink, weight = 800) => flatText(text, { h, color, weight });

/* ======================================================================
 * ÂM THANH (tổng hợp WebAudio, tôn trọng nút tắt tiếng: sound.ctx() = null khi tắt)
 * ====================================================================== */
function noise(a, dur) { const n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
let TICKBUF = null;
function tickOnce(a, at, vol, f) {
  TICKBUF ??= noise(a, 0.03);
  const src = a.createBufferSource(); src.buffer = TICKBUF;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 4;
  const g = a.createGain(); const t = a.currentTime + at;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
  src.connect(bp).connect(g).connect(a.destination); src.start(t); src.stop(t + 0.03);
}
export const sfxK = {
  /**
   * Tiếng phân tử đập vào thành (như mưa đá trên mái tôn): feed(số va chạm trong khung, dt) — mỗi va chạm thành một tiếng 'tách'
   * với xác suất k, rải ngẫu nhiên trong khung hình; tối đa max tiếng/giây. Nhiều va chạm hơn → nghe dày hơn; nóng hơn → cao và to hơn (hard).
   */
  rain({ k = 0.15, vol = 0.07, f = 3200, max = 70 } = {}) {
    let acc = 0;
    return {
      on: true, k, f, vol,
      feed(h, dt, hard = 1) {
        if (!this.on) return; const a = sound.ctx(); if (!a) { acc = 0; return; }
        acc += h * this.k; let n = Math.floor(acc); acc -= n;
        n = Math.min(n, Math.ceil(max * Math.max(dt, 0.016)));
        const span = Math.min(Math.max(dt, 0.016), 0.12);
        for (let i = 0; i < n; i++) tickOnce(a, Math.random() * span, this.vol * Math.min(1.6, hard) * (0.6 + 0.4 * Math.random()), this.f * Math.min(1.5, Math.sqrt(hard)) * (0.85 + 0.3 * Math.random()));
      },
    };
  },
  /** tiếng ma sát trượt (pit-tông trượt trong ống, bảng gỗ xoay) */
  slide(dur = 0.8, vol = 0.03, f = 700) {
    const a = sound.ctx(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = noise(a, dur);
    const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 1.2;
    const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.08); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp).connect(g).connect(a.destination); s.start(); s.stop(t + dur + 0.05);
  },
  /** tiếng lửa đầu đốt khí cầu / đèn sưởi bật: 'phừng' */
  whoosh(dur = 0.9, vol = 0.05) {
    const a = sound.ctx(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = noise(a, dur);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, a.currentTime); lp.frequency.linearRampToValueAtTime(1400, a.currentTime + dur * 0.3);
    const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(lp).connect(g).connect(a.destination); s.start(); s.stop(t + dur + 0.05);
  },
  /** tiếng 'tít' của cân / đồng hồ số khi số ổn định */
  beep(f = 1900) {
    const a = sound.ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(a.destination); o.start(); o.stop(t + 0.1);
  },
  /** chuông nhỏ báo kiểm chứng xong (hai nốt đi lên) */
  done() {
    const a = sound.ctx(); if (!a) return;
    [[880, 0], [1318, 0.12]].forEach(([f, at]) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.55); });
  },
  /** tiếng xì khí (mở van, khí thoát); vol nhỏ */
  hiss(dur = 0.7, vol = 0.045, f = 4200) {
    const a = sound.ctx(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = noise(a, dur);
    const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = 0.8;
    const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.06); g.gain.setValueAtTime(vol, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(bp).connect(g).connect(a.destination); s.start(); s.stop(t + dur + 0.05);
  },
  /** một nhát bơm: tiếng "phụt" trầm */
  pump(vol = 0.05) {
    const a = sound.ctx(); if (!a) return;
    const s = a.createBufferSource(); s.buffer = noise(a, 0.35);
    const lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const g = a.createGain(), t = a.currentTime;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.33);
    s.connect(lp).connect(g).connect(a.destination); s.start(); s.stop(t + 0.4);
  },
  /** tiếng "tạch" của van an toàn bật */
  pop() {
    const a = sound.ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(180, t + 0.08);
    g.gain.setValueAtTime(0.06, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
    o.connect(g).connect(a.destination); o.start(); o.stop(t + 0.12);
  },
  /** tiếng lách tách nhỏ của phân tử đập thành (k = độ dày) — dùng thưa */
  tick(vol = 0.012) {
    const a = sound.ctx(); if (!a) return;
    const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
    o.type = 'square'; o.frequency.value = 2400 + Math.random() * 1600;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.015);
    o.connect(g).connect(a.destination); o.start(); o.stop(t + 0.02);
  },
};

export { css, V3 };

/**
 * Hộp kính trong (mica) khung nhôm: đế nhôm, 4 cột góc, viền trên/dưới, nắp kính. Gốc ở đáy đế giữa.
 * Trong lòng hộp W × H × D, đáy trong ở y = BY. Trả { obj, BY, W, H, D, topY }.
 */
export function glassBox({ W = 1.8, H = 1.0, D = 1.1, frame = P.alu } = {}) {
  const obj = new THREE.Group();
  const bh = 0.06, f = 0.035;
  const base = rbox(W + 0.12, bh, D + 0.12, 0.025, frame); obj.add(base);
  const BY = bh;
  const glass = rbox(W, H, D, 0.012, P.acrylic, { opacity: 0.14, shadow: false, side: THREE.DoubleSide });
  glass.position.y = BY; glass.renderOrder = 3; obj.add(glass);
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => { const c = rbox(f, H, f, 0.008, frame, { crease: 0 }); c.position.set(sx * (W / 2), BY, sz * (D / 2)); obj.add(c); });
  [BY + H - f / 2].forEach((y) => {
    [-1, 1].forEach((sz) => { const b = rbox(W + f, f, f, 0.008, frame, { crease: 0 }); b.position.set(0, y - f / 2, sz * (D / 2)); obj.add(b); });
    [-1, 1].forEach((sx) => { const b = rbox(f, f, D + f, 0.008, frame, { crease: 0 }); b.position.set(sx * (W / 2), y - f / 2, 0); obj.add(b); });
  });
  // vệt sáng trên mặt kính trước
  [[-0.3, 0.05], [-0.18, 0.02]].forEach(([x, w]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * W, H * 0.8), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35, depthWrite: false }));
    m.position.set(x * W, BY + H * 0.5, D / 2 + 0.003); m.rotation.z = -0.35; m.raycast = () => {}; obj.add(m);
  });
  return { obj, BY, W, H, D, topY: BY + H };
}

/**
 * Tấm nhiệt (đặt dưới hộp khí): vỏ kem, mặt nhôm; set(t) với t là nhiệt độ °C → mặt đỏ cam dần khi nóng (> 30 °C), xanh sương khi lạnh (< 15 °C).
 * Không có màn hình nhiệt độ (nhiệt độ chỉnh bằng thanh trượt — góp ý 2026-11-28). Gốc ở đáy; topY.
 */
export function thermoPlate({ w = 2.1, d = 1.3, h = 0.12, title = 'TẤM NUNG / LÀM LẠNH' } = {}) {
  const obj = new THREE.Group();
  obj.add(rbox(w, h, d, 0.04, KM.cream));
  const topMat = new THREE.MeshBasicMaterial({ color: 0x9aa1a8 });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.12, d - 0.12), topMat); top.rotation.x = -Math.PI / 2; top.position.y = h + 0.002; top.raycast = () => {}; obj.add(top);
  // rãnh tản nhiệt in trên mặt
  for (let i = 1; i < 9; i++) { const l = rbox(0.012, 0.004, d - 0.2, 0.002, 0x7d858d, { crease: 0, edge: false, shadow: false }); l.position.set(-w / 2 + 0.06 + ((w - 0.12) * i) / 9, h, 0); obj.add(l); }
  const t = decal(title, { h: 0.045, color: '#5a5e64', weight: 800 }); t.position.set(-w * 0.15, h * 0.5, d / 2 + 0.002); obj.add(t);
  const kn = disc(0.045, 0.04, P.bakelite, { seg: 18 }); kn.rotation.x = Math.PI / 2; kn.position.set(w * 0.36, h * 0.5, d / 2); obj.add(kn);
  const hotG = glow('#ff8a4a', Math.max(w, d) * 1.4); hotG.position.y = h + 0.15; obj.add(hotG);
  const coldG = glow('#8fd0ff', Math.max(w, d) * 1.2); coldG.position.y = h + 0.12; obj.add(coldG);
  const base = new THREE.Color(0x9aa1a8), hot = new THREE.Color(0xe0683a), cold = new THREE.Color(0x8fc4e8);
  return {
    obj, topY: h,
    set(tc) {
      const kh = Math.max(0, Math.min(1, (tc - 30) / 280)), kc = Math.max(0, Math.min(1, (15 - tc) / 90));
      topMat.color.copy(base).lerp(hot, kh).lerp(cold, kc);
      hotG.set(kh * 0.8); coldG.set(kc * 0.7); kn.rotation.z = (tc - 27) / 150;
    },
  };
}

/**
 * Bảng số liệu dựng đứng trên giá gỗ (như bảng con trong phòng thí nghiệm): khung gỗ, mặt kem, hai chân chữ A, hơi ngả ra sau.
 * Gốc ở đáy giữa, mặt hướng +z. draw(rows, title) — [[tên, giá trị, màu?], …]; chỉ vẽ lại khi đổi.
 */
export function easelBoard({ w = 1.25, h = 0.9, legH = 0.5, title = '' } = {}) {
  // bảng đứng thẳng trên hai cột thép phía SAU bảng (cột không xuyên qua mặt bảng), chân đế chữ T, khay phấn dưới bảng
  const obj = new THREE.Group();
  const tilt = new THREE.Group(); tilt.position.y = legH; obj.add(tilt);
  tilt.add(rbox(w + 0.08, h + 0.08, 0.05, 0.02, P.wood));
  const px = 900, H = Math.round((px * h) / w);
  const [c, g] = canvas2d(px, H);
  const t = canvasTex(c);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
  face.position.set(0, (h + 0.08) / 2, 0.027); face.raycast = () => {}; tilt.add(face);
  [-1, 1].forEach((s) => {
    const post = rbox(0.045, legH + h * 0.85, 0.045, 0.015, P.steel, { crease: 0 }); post.position.set(s * (w / 2 - 0.12), 0, -0.05); obj.add(post);
    const ft = rbox(0.09, 0.035, 0.46, 0.012, P.bakelite, { crease: 0 }); ft.position.set(s * (w / 2 - 0.12), 0, -0.02); obj.add(ft);
    const clamp = rbox(0.08, 0.06, 0.04, 0.012, P.yoke, { crease: 0 }); clamp.position.set(s * (w / 2 - 0.12), legH + h * 0.7, -0.045); obj.add(clamp);
  });
  const bar = rbox(w - 0.2, 0.04, 0.035, 0.01, P.steel, { crease: 0 }); bar.position.set(0, legH * 0.45, -0.05); obj.add(bar);
  const tray = rbox(w * 0.7, 0.03, 0.08, 0.01, P.wood, { crease: 0 }); tray.position.set(0, legH - 0.03, 0.06); obj.add(tray);
  let last = '';
  return {
    obj,
    draw(rows, ttl = title) {
      const key = JSON.stringify([rows, ttl]); if (key === last) return; last = key;
      g.fillStyle = '#f3efe4'; g.fillRect(0, 0, px, H);
      const top = ttl ? 92 : 24, rh = (H - top - 20) / Math.max(1, rows.length);
      if (ttl) { g.fillStyle = '#2a2d33'; g.font = `800 46px ${SANS}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ttl, px / 2, 50); g.strokeStyle = '#c9c1ad'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 88); g.lineTo(px - 30, 88); g.stroke(); }
      rows.forEach(([a, b, color], i) => {
        const y = top + rh * (i + 0.5);
        if (i) { g.strokeStyle = '#ddd5c2'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, top + rh * i); g.lineTo(px - 30, top + rh * i); g.stroke(); }
        let fs = Math.min(48, rh * 0.6);
        g.font = `700 ${fs}px ${SANS}`; g.fillStyle = '#4a4f57'; g.textAlign = 'left'; g.textBaseline = 'middle';
        while (g.measureText(a).width > px * 0.48 && fs > 20) { fs -= 2; g.font = `700 ${fs}px ${SANS}`; }
        g.fillText(a, 36, y);
        fs = Math.min(50, rh * 0.62); g.font = `800 ${fs}px ${MONO}`;
        while (g.measureText(b).width > px * 0.5 && fs > 20) { fs -= 2; g.font = `800 ${fs}px ${MONO}`; }
        g.fillStyle = color || '#2a2d33'; g.textAlign = 'right'; g.fillText(b, px - 36, y);
      });
      t.needsUpdate = true;
    },
  };
}

/**
 * Ống thuỷ tinh một đầu kín có cột thuỷ ngân, gắn trên bảng gỗ có thước cm, bảng quay quanh trục ngang (giá + thước đo góc phía sau).
 * KT = đơn vị cảnh / cm (tỉ lệ thu nhỏ), Lcm chiều dài ống. Gốc = chân giá trên mặt bàn; trục quay ở độ cao pivotY.
 * set(ℓ cm, h cm, α độ) — α đo từ phương thẳng đứng (0 = miệng ở trên, 90 = nằm ngang miệng sang phải, 180 = miệng ở dưới).
 */
export function hgBoard({ Lcm = 38, KT = 0.05, rIn = 0.05, rOut = 0.07 } = {}) {
  const obj = new THREE.Group();
  const L = Lcm * KT, PY = 0.24 + L / 2 + 0.06;
  const base = rbox(0.62, 0.08, 0.5, 0.03, P.bakelite); base.position.set(0, 0, -0.12); obj.add(base);
  const post = disc(0.04, PY - 0.08, P.steel, { seg: 16, crease: 0 }); post.position.set(0, 0.08, -0.2); obj.add(post);
  const head = rbox(0.12, 0.14, 0.16, 0.03, P.yoke); head.position.set(0, PY - 0.07, -0.2); obj.add(head);
  const [c, g] = canvas2d(512, 512);
  g.fillStyle = '#f2ecdd'; g.beginPath(); g.arc(256, 256, 254, 0, 7); g.fill();
  g.strokeStyle = '#2a2d33'; g.fillStyle = '#2a2d33'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let a = 0; a <= 180; a += 5) {
    const r = (a * Math.PI) / 180, big = a % 30 === 0, x = Math.sin(r), y = -Math.cos(r);
    g.lineWidth = big ? 5 : 2; g.beginPath(); g.moveTo(256 + x * 250, 256 + y * 250); g.lineTo(256 + x * (big ? 214 : 232), 256 + y * (big ? 214 : 232)); g.stroke();
    if (big) { g.font = `800 34px ${SANS}`; g.fillText(`${a}°`, 256 + x * 180, 256 + y * 180); }
  }
  const pro = new THREE.Mesh(new THREE.CircleGeometry(0.5, 48), new THREE.MeshBasicMaterial({ map: canvasTex(c), transparent: true, opacity: 0.95 }));
  pro.position.set(0, PY, -0.16); pro.raycast = () => {}; obj.add(pro);
  const rim = solid(new THREE.TorusGeometry(0.5, 0.012, 8, 64), P.brass, { crease: 0 }); rim.position.set(0, PY, -0.16); obj.add(rim);
  const rot = new THREE.Group(); rot.position.set(0, PY, 0); obj.add(rot);
  const board = rbox(0.32, L + 0.16, 0.05, 0.025, P.wood); board.position.set(0, -L / 2 - 0.08, -0.1); rot.add(board);
  {
    const [c2, g2] = canvas2d(160, 1200);
    g2.fillStyle = '#e2c189'; g2.fillRect(0, 0, 160, 1200);
    const ppu = 1200 / (L + 0.16);
    g2.strokeStyle = '#2a2d33'; g2.fillStyle = '#2a2d33'; g2.textAlign = 'right'; g2.textBaseline = 'middle';
    for (let cm = 0; cm <= Lcm; cm++) {
      const y = 1200 - (0.08 + cm * KT) * ppu, big = cm % 5 === 0;
      g2.lineWidth = big ? 4 : 2; g2.beginPath(); g2.moveTo(160, y); g2.lineTo(big ? 104 : 128, y); g2.stroke();
      if (big) { g2.font = `800 34px ${SANS}`; g2.fillText(String(cm), 98, y); }
    }
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.11, L + 0.16), new THREE.MeshBasicMaterial({ map: canvasTex(c2), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    f.position.set(-0.1, 0, -0.073); f.raycast = () => {}; rot.add(f);
  }
  const y0 = -L / 2;
  const glass = ringSolid(rIn, rOut, L, P.acrylic, { opacity: 0.25, shadow: false }); glass.position.y = y0; glass.renderOrder = 3; rot.add(glass);
  const endCap = solid(new THREE.SphereGeometry(rOut, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), P.acrylic, { opacity: 0.3, crease: 0, shadow: false }); endCap.position.y = y0; rot.add(endCap);
  [y0 + 0.25, y0 + L - 0.25].forEach((y) => { const cl = rbox(0.17, 0.05, 0.05, 0.015, P.brass, { crease: 0 }); cl.position.set(0, y, -0.07); rot.add(cl); });
  const gasCol = new THREE.Mesh(new THREE.CylinderGeometry(rIn - 0.004, rIn - 0.004, 1, 20), new THREE.MeshBasicMaterial({ color: KM.gasTint, transparent: true, opacity: 0.45, depthWrite: false }));
  gasCol.raycast = () => {}; gasCol.renderOrder = 2; rot.add(gasCol);
  const gas = gasSim({ shape: 'cyl', N: 30, R: rIn - 0.006, y0, H: 0.5, r: 0.013, color: KM.air }); rot.add(gas.obj);
  const hg = disc(rIn - 0.003, 1, KM.hg, { seg: 20, bevel: 0, crease: 0 }); rot.add(hg);
  const men = solid(new THREE.SphereGeometry(rIn - 0.003, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), KM.hg, { crease: 0 }); men.scale.y = 0.5; rot.add(men);
  const ptr = rbox(0.016, 0.42, 0.012, 0.004, 0xc8553d, { crease: 0 }); ptr.position.set(0, 0.06, -0.035); rot.add(ptr);
  const hub = disc(0.05, 0.05, P.brass, { seg: 18 }); hub.rotation.x = Math.PI / 2; hub.position.z = -0.02; rot.add(hub);
  return {
    obj, rot, PY, L, y0,
    set(l, h, a) {
      rot.rotation.z = -(a * Math.PI) / 180;
      const yl = y0 + l * KT, yh = yl + h * KT;
      gasCol.scale.y = l * KT; gasCol.position.y = y0 + (l * KT) / 2;
      gas.setTop(yl); hg.scale.y = yh - yl; hg.position.y = yl; men.position.y = yh;
    },
    update(dt) { gas.update(dt, 0.3); },
  };
}
