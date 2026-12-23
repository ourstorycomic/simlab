// Chương 6 · trang 6.8: thang sóng điện từ (Dạng 5) — bảy vùng theo bước sóng, NGUỒN PHÁT điển hình, ứng dụng; sắp xếp theo λ.
// Vẽ lại theo góp ý 2026-11-30: mỗi vùng một bục màu tươi đặt NGUỒN PHÁT điển hình của vùng đó (tháp phát sóng, magnetron + loa ống,
// lò sưởi điện, bóng đèn, đèn hơi thuỷ ngân, ống tia X, bình chì chứa chất phóng xạ); trước mỗi nguồn là đoạn sóng nó phát ra (bước sóng ngắn dần
// từ trái sang phải). Phía trước: thước thang LOG có "phễu" màu nối mỗi bục với đúng khoảng của nó trên thước; con trỏ kéo bằng thanh trượt.
// Bỏ hàng thẻ xáo trộn; "Như đề" đánh số các bục theo bước sóng tăng dần. Khoảng bước sóng lấy từ EM_BANDS (vl-core), ranh giới GẦN ĐÚNG.
import { sfx } from '../../engine/sfx.js';
import * as THREE from 'three';
import { predict, tf, keybox, teacher } from '../../engine/ui.js';
import { EM_BANDS, bandOf, waveFreq, sortByLambda } from './vl-core.js';
import { rangeCtl } from './vl-ui.js';
import { currentDots } from './vl-lab.js';
import { ic } from './icons.js';
import { P, bench, rbox, disc, ball, solid, rodX, readout, tagPill, glow, canvas2d, canvasTex, shot } from './mem-kit.js';
import { paperCard, panelMesh, lamTxt, fTxt, pow10 } from './sd-kit.js';
import { kvHTML, linesHTML } from '../../engine/fig-dom.js';

const B0 = 0.07;
const L_TOP = 4, L_BOT = -14;                    // log10 λ ở hai đầu thước
const XL = -2.4, XR = 2.4, RZ = 1.0;             // thước nằm dọc x
const PZ = -0.5;                                 // hàng bục nguồn phát
const xOfLog = (lg) => XL + ((L_TOP - lg) / (L_TOP - L_BOT)) * (XR - XL);
// màu tươi, đậm (người dùng chê bản trước nhợt nhạt)
const COL = { radio: 0x3f9a5c, micro: 0x2f7fc1, ir: 0xd2452e, vis: 0xe0a92a, uv: 0x7d4fc9, xray: 0x26969c, gamma: 0x3b3f6e };
const CSS = Object.fromEntries(Object.entries(COL).map(([k, v]) => [k, '#' + v.toString(16).padStart(6, '0')]));
const SHORT = { radio: 'Vô tuyến', micro: 'Vi sóng', ir: 'Hồng ngoại', vis: 'Ánh sáng', uv: 'Tử ngoại', xray: 'Tia X', gamma: 'Gamma' };
const SRC = { radio: 'tháp ăng-ten phát', micro: 'magnetron', ir: 'lò sưởi (vật nóng)', vis: 'bóng đèn', uv: 'đèn hơi thuỷ ngân', xray: 'ống tia X', gamma: 'chất phóng xạ' };
const RANGE = { radio: '1 m – vài km', micro: '1 mm – 1 m', ir: '760 nm – 1 mm', vis: '380 – 760 nm', uv: '10 – 380 nm', xray: '10⁻¹¹ – 10⁻⁸ m', gamma: '< 10⁻¹¹ m' };
const IDS = EM_BANDS.map((b) => b.id);                       // radio … gamma (bước sóng giảm dần)
const colX = (i) => -2.22 + i * 0.74;
const LAM_VIS = [0.34, 0.24, 0.17, 0.12, 0.085, 0.06, 0.042]; // bước sóng VẼ của đoạn sóng trước mỗi bục (chỉ để thấy "ngắn dần")

/* ---------- các nguồn phát (gốc ở mặt bục, cao ≤ ~1,1, rộng ≤ 0,6) ---------- */
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function bar(a, b, r, hex, o = {}) { const d = b.clone().sub(a); const m = disc(r, d.length(), hex, { seg: 8, crease: 0, ...o }); m.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); m.position.copy(a); return m; }
function trefoil(c, cx, cy, R) {
  c.fillStyle = '#e8b830'; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill(); c.fillStyle = '#1a1a1a';
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 3; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * 0.82, a - Math.PI / 6, a + Math.PI / 6); c.closePath(); c.fill(); }
  c.fillStyle = '#e8b830'; c.beginPath(); c.arc(cx, cy, R * 0.26, 0, 7); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(cx, cy, R * 0.16, 0, 7); c.fill();
}
/** Tháp ăng-ten phát sóng: bốn chân giàn thép sơn đỏ – trắng, giằng chéo, cột đỉnh có thanh ăng-ten, đèn đỏ nhấp nháy. */
function srcRadio() {
  const g = new THREE.Group(); const H = 1.0;
  g.add(rbox(0.46, 0.04, 0.46, 0.015, 0x8d949b));
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => [V(sx * 0.19, 0.04, sz * 0.19), V(sx * 0.035, H, sz * 0.035)]);
  legs.forEach(([a, b], i) => g.add(bar(a, b, 0.013, i % 2 ? 0xc8553d : 0xe9e5da)));
  for (let k = 0; k < 6; k++) {
    const t0 = k / 6, t1 = (k + 1) / 6;
    for (let i = 0; i < 4; i++) { const A = legs[i], Bq = legs[(i + 1) % 4]; g.add(bar(A[0].clone().lerp(A[1], t0), Bq[0].clone().lerp(Bq[1], t1), 0.0055, 0x9aa1a8, { edge: false })); }
  }
  for (let k = 0; k < 4; k++) { const m = disc(0.016, 0.06, k % 2 ? 0xc8553d : 0xe9e5da, { seg: 10, crease: 0 }); m.position.y = H + k * 0.06; g.add(m); }
  [0.08, 0.17].forEach((y, k) => { const arm = rodX(0.26 - k * 0.08, 0.008, 0xc06a35); arm.position.y = H + y; g.add(arm); });
  const lamp = ball(0.026, 0xc8553d); lamp.position.y = H + 0.26; g.add(lamp);
  const gl = glow('#ff5a3a', 0.28); gl.position.y = H + 0.26; g.add(gl);
  g.userData.tick = (t) => gl.set(Math.sin(t * 4) > 0.3 ? 1 : 0.12);
  return g;
}
/** Magnetron: thân đồng có cánh tản nhiệt, hai vành nam châm đỏ / xanh, ống dẫn sóng + loa hình chóp cụt hướng ra trước. */
function srcMicro() {
  const g = new THREE.Group();
  g.add(rbox(0.52, 0.05, 0.46, 0.02, 0x5d636b));
  const body = disc(0.12, 0.32, P.copper, { seg: 28 }); body.position.set(-0.1, 0.05, -0.06); g.add(body);
  for (let i = 0; i < 7; i++) { const f = rbox(0.32, 0.006, 0.32, 0.003, 0xc9ced3, { crease: 0 }); f.position.set(-0.1, 0.1 + i * 0.032, -0.06); g.add(f); }
  [[0.05, 0xc8553d], [0.35, 0x2f5a9a]].forEach(([y, c]) => { const m = disc(0.145, 0.045, c, { seg: 28 }); m.position.set(-0.1, y, -0.06); g.add(m); });
  const ant = disc(0.028, 0.08, 0xb9bec4, { seg: 14 }); ant.position.set(-0.1, 0.395, -0.06); g.add(ant);
  const cap = ball(0.034, 0xb9bec4); cap.position.set(-0.1, 0.48, -0.06); g.add(cap);
  const wg = rbox(0.12, 0.1, 0.24, 0.012, 0x9aa1a8); wg.position.set(-0.1, 0.43, 0.08); g.add(wg);
  const hornG = new THREE.CylinderGeometry(0.06, 0.19, 0.26, 4, 1, true).rotateY(Math.PI / 4).rotateX(Math.PI / 2);
  const horn = solid(hornG, 0xb9bec4, { side: THREE.DoubleSide, crease: 30 }); horn.position.set(-0.1, 0.48, 0.32); g.add(horn);
  const box = rbox(0.17, 0.3, 0.3, 0.02, 0x3a3e44); box.position.set(0.16, 0.05, 0.02); g.add(box);
  const lab = panelMesh(0.15, 0.07, 200, (c, w, h) => { c.fillStyle = '#3a3e44'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8e3d6'; c.font = '800 40px "Be Vietnam Pro"'; c.textAlign = 'center'; c.fillText('2,45 GHz', w / 2, h * 0.7); });
  lab.position.set(0.16, 0.24, 0.172); g.add(lab);
  const led = glow('#7dff8f', 0.12); led.position.set(0.16, 0.12, 0.18); g.add(led); led.set(1);
  return g;
}
/** Lò sưởi điện: tấm phản xạ cong, ba ống nung đỏ rực, lưới bảo vệ — "vật nóng phát hồng ngoại mạnh". */
function srcIR() {
  const g = new THREE.Group();
  g.add(rbox(0.56, 0.06, 0.32, 0.025, 0x3a3e44));
  const ref = solid(new THREE.CylinderGeometry(0.26, 0.26, 0.52, 24, 1, true, Math.PI / 2 + 0.5, Math.PI - 1).rotateZ(Math.PI / 2), 0xd9dde2, { side: THREE.DoubleSide, crease: 0 });
  ref.position.set(0, 0.42, 0.02); g.add(ref);
  [-1, 1].forEach((s) => { const p = rbox(0.04, 0.62, 0.28, 0.015, 0x3a3e44); p.position.set(s * 0.28, 0.05, 0.0); g.add(p); });
  const hotMat = new THREE.MeshBasicMaterial({ color: 0xff7a2a });
  [0.3, 0.42, 0.54].forEach((y) => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.5, 16).rotateZ(Math.PI / 2), hotMat); t.position.set(0, y, 0.08); g.add(t); });
  const glows = [0.3, 0.42, 0.54].flatMap((y) => [-0.14, 0.1].map((x) => { const gl = glow('#ff7a3a', 0.42); gl.position.set(x, y, 0.12); g.add(gl); return gl; }));
  for (let i = 0; i < 6; i++) { const w = rodX(0.52, 0.004, 0x9aa1a8, { edge: false }); w.position.set(0, 0.26 + i * 0.07, 0.17); g.add(w); }
  g.userData.tick = (t) => glows.forEach((gl, i) => gl.set(0.75 + 0.2 * Math.sin(t * 3 + i)));
  return g;
}
/** Bóng đèn sợi đốt trên đế, phát sáng vàng ấm, có tia sáng quanh bóng. */
function srcVis() {
  const g = new THREE.Group();
  g.add(disc(0.2, 0.05, 0x3a3e44, { seg: 28 }));
  const stem = disc(0.025, 0.4, P.brass, { seg: 12 }); stem.position.y = 0.05; g.add(stem);
  const sock = disc(0.07, 0.1, P.brass, { seg: 20 }); sock.position.y = 0.44; g.add(sock);
  const bulb = solid(new THREE.SphereGeometry(0.17, 28, 20), 0xfff3cf, { opacity: 0.45, crease: 0, edge: false, shadow: false }); bulb.material.depthWrite = false; bulb.position.y = 0.67; g.add(bulb);
  const fil = []; for (let i = 0; i <= 30; i++) { const u = i / 30; fil.push(V(-0.06 + 0.12 * u, 0.67 + 0.015 * Math.sin(u * 30), 0.015 * Math.cos(u * 30))); }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fil), 60, 0.005, 6), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })));
  const gl = glow('#ffe7a0', 0.95); gl.position.y = 0.67; g.add(gl); gl.set(1);
  const rays = [];
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const r = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.09, 6), new THREE.MeshBasicMaterial({ color: 0xffc94a })); r.position.set(0.27 * Math.cos(a), 0.67 + 0.27 * Math.sin(a), 0.05); r.rotation.z = a - Math.PI / 2; g.add(r); rays.push(r); }
  g.userData.tick = (t) => rays.forEach((r, k) => r.scale.setScalar(0.8 + 0.25 * Math.sin(t * 3 + k)));
  return g;
}
/** Đèn hơi thuỷ ngân: máng phản xạ trên hai trụ, ống thạch anh chữ U sáng tím. */
function srcUV() {
  const g = new THREE.Group();
  g.add(rbox(0.5, 0.05, 0.3, 0.02, 0x3a3e44));
  [-1, 1].forEach((s) => { const p = disc(0.02, 0.62, 0x8d949b, { seg: 10 }); p.position.set(s * 0.2, 0.05, -0.06); g.add(p); });
  const hood = solid(new THREE.CylinderGeometry(0.14, 0.14, 0.52, 20, 1, true, Math.PI / 2 + 0.3, Math.PI - 0.6).rotateZ(Math.PI / 2).rotateX(-0.9), 0x5d636b, { side: THREE.DoubleSide, crease: 0 });
  hood.position.set(0, 0.66, -0.02); g.add(hood);
  const path = new THREE.CurvePath(); const P0 = V(-0.2, 0.62, 0.05), P1 = V(0.17, 0.62, 0.05), P2 = V(0.17, 0.54, 0.05), P3 = V(-0.2, 0.54, 0.05);
  path.add(new THREE.LineCurve3(P0, P1)); path.add(new THREE.QuadraticBezierCurve3(P1, V(0.23, 0.58, 0.05), P2)); path.add(new THREE.LineCurve3(P2, P3));
  g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 80, 0.018, 10), new THREE.MeshBasicMaterial({ color: 0xd2b8ff })));
  [0.62, 0.54].forEach((y) => { const e = disc(0.025, 0.05, 0x8d949b, { seg: 10, y0: -0.025 }); e.rotation.z = Math.PI / 2; e.position.set(-0.22, y, 0.05); g.add(e); });
  const gls = [-0.1, 0.08].map((x) => { const gl = glow('#a77dff', 0.65); gl.position.set(x, 0.58, 0.09); g.add(gl); return gl; });
  g.userData.tick = (t) => gls.forEach((gl, i) => gl.set(0.8 + 0.15 * Math.sin(t * 25 + i)));
  return g;
}
/** Ống tia X: vỏ thuỷ tinh, catốt (trái), anốt nghiêng (phải), chùm electron xanh, điểm nóng và nón tia X vàng. */
function srcX() {
  const g = new THREE.Group();
  g.add(rbox(0.56, 0.05, 0.3, 0.02, 0x3a3e44));
  [-0.18, 0.18].forEach((x) => { const s = rbox(0.06, 0.26, 0.08, 0.015, 0x8d949b); s.position.set(x, 0.05, 0); g.add(s); });
  const env = solid(new THREE.CapsuleGeometry(0.11, 0.34, 8, 24).rotateZ(Math.PI / 2), 0xc9dde4, { opacity: 0.35, crease: 0, shadow: false }); env.material.depthWrite = false; env.position.y = 0.42; g.add(env);
  const cup = disc(0.045, 0.05, 0x8d949b, { seg: 16, y0: -0.025 }); cup.rotation.z = -Math.PI / 2; cup.position.set(-0.13, 0.42, 0); g.add(cup);
  const an = disc(0.075, 0.03, 0x6f767e, { seg: 28, y0: -0.015 }); an.rotation.z = Math.PI / 2 - 0.4; an.position.set(0.12, 0.42, 0); g.add(an);
  const sh = rodX(0.2, 0.016, P.copper); sh.position.set(0.28, 0.42, 0); g.add(sh);
  const cl = rodX(0.14, 0.012, 0x8d949b); cl.position.set(-0.28, 0.42, 0); g.add(cl);
  const e = currentDots(new THREE.LineCurve3(V(-0.1, 0.42, 0), V(0.1, 0.4, 0)), 5, 0x2f6fb0); e.set(true); g.add(e.obj);
  const hot = glow('#fff2a0', 0.35); hot.position.set(0.1, 0.38, 0.03); g.add(hot); hot.set(0.9);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.14, 0.3, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xf2d36a, transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })); beam.position.set(0.1, 0.24, 0.0); g.add(beam);
  g.userData.tick = (t, dt) => e.update(dt, 0.6);
  return g;
}
/** Bình chì chứa chất phóng xạ: nắp mở nghiêng, mẫu phát sáng, biển cảnh báo; hạt nhân (proton đỏ, nơtron xanh) lơ lửng phía trên. */
function srcGamma() {
  const g = new THREE.Group();
  const prof = [[0.001, 0], [0.19, 0], [0.2, 0.02], [0.2, 0.36], [0.12, 0.36], [0.12, 0.08], [0.001, 0.08]].map(([r, y]) => new THREE.Vector2(r, y));
  g.add(solid(new THREE.LatheGeometry(prof, 36), 0x5d636b, { crease: 50, side: THREE.DoubleSide }));
  const sign = panelMesh(0.16, 0.16, 160, (c, w, h) => trefoil(c, w / 2, h / 2, w * 0.45));
  sign.position.set(0, 0.18, 0.202); g.add(sign);
  const lid = disc(0.21, 0.07, 0x4a4f57, { seg: 32 }); lid.position.set(0.17, 0.36, -0.12); lid.rotation.set(-0.2, 0, -1.0); g.add(lid);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.07, 18, 12), new THREE.MeshBasicMaterial({ color: 0x7dff8f })); core.position.y = 0.33; g.add(core);
  const gl = glow('#7dff8f', 0.7); gl.position.y = 0.36; g.add(gl);
  const nuc = new THREE.Group(); nuc.position.y = 0.72; g.add(nuc);
  [[0, 0, 0], [0.06, 0, 0], [-0.03, 0.05, 0], [-0.03, -0.05, 0], [0.03, 0.03, 0.05], [0.03, 0.03, -0.05], [-0.04, 0.0, 0.05], [0, 0.06, 0.03], [0.01, -0.05, -0.04]].forEach(([x, y, z], i) => { const b = ball(0.035, i % 2 ? 0x4f7cac : 0xc8553d); b.position.set(x, y, z); nuc.add(b); });
  const nGl = glow('#9dff9a', 0.5); nGl.position.y = 0.72; g.add(nGl);
  g.userData.tick = (t) => { gl.set(0.7 + 0.25 * Math.sin(t * 7)); nGl.set(0.4 + 0.4 * Math.max(0, Math.sin(t * 2.3))); nuc.rotation.y = t * 0.6; };
  return g;
}
const SOURCES = { radio: srcRadio, micro: srcMicro, ir: srcIR, vis: srcVis, uv: srcUV, xray: srcX, gamma: srcGamma };

const html = `
<p class="lead">Sóng vô tuyến, vi sóng, ánh sáng, tia X… đều là <b>sóng điện từ</b>, chỉ khác nhau ở bước sóng (và tần số). Xếp chúng theo bước sóng ta được <b>thang sóng điện từ</b>.</p>

<h3>1. Thang sóng điện từ</h3>
<table class="vl-table">
<tr><th>Vùng</th><th>Bước sóng (gần đúng)</th><th>Nguồn phát điển hình</th><th>Ứng dụng</th></tr>
<tr><td>Sóng vô tuyến</td><td>từ cỡ 1 m đến hàng km</td><td>ăng-ten, mạch dao động</td><td>phát thanh, truyền hình</td></tr>
<tr><td>Vi sóng</td><td>khoảng 1 mm – 1 m</td><td>ăng-ten, magnetron</td><td>điện thoại, Wi-Fi, radar, lò vi sóng, vệ tinh</td></tr>
<tr><td>Tia hồng ngoại</td><td>760 nm – 1 mm</td><td>mọi vật có nhiệt độ</td><td>sưởi, sấy, điều khiển từ xa, camera nhiệt</td></tr>
<tr><td>Ánh sáng nhìn thấy</td><td>380 nm – 760 nm</td><td>Mặt Trời, đèn</td><td>chiếu sáng, quang hợp</td></tr>
<tr><td>Tia tử ngoại</td><td>khoảng 10 nm – 380 nm</td><td>Mặt Trời, đèn hơi thuỷ ngân, hồ quang</td><td>diệt khuẩn, kiểm tra tiền giả, tạo vitamin D</td></tr>
<tr><td>Tia X</td><td>khoảng 10⁻¹¹ – 10⁻⁸ m</td><td>ống tia X</td><td>chụp X-quang, soi hành lí, kiểm tra vật đúc</td></tr>
<tr><td>Tia gamma</td><td>dưới khoảng 10⁻¹¹ m</td><td>hạt nhân phóng xạ</td><td>xạ trị ung thư, khử trùng dụng cụ</td></tr>
</table>
<p>Ranh giới giữa các vùng <b>không sắc nét</b>; các sách có thể ghi khác nhau một chút. Trong ánh sáng nhìn thấy, <b>đỏ</b> có bước sóng dài nhất, <b>tím</b> ngắn nhất.</p>
${keybox('Quy luật của thang sóng', `
<p>Đi từ <b>sóng vô tuyến → tia gamma</b>: bước sóng <b>giảm</b>, tần số <b>tăng</b>, năng lượng và khả năng đâm xuyên <b>tăng</b>.</p>`)}
<p>Trên mô hình, mỗi vùng có một bục màu, trên bục là <b>nguồn phát điển hình</b> của vùng đó; đoạn sóng trước mỗi bục ngắn dần từ trái sang phải.
Thước phía trước dùng <b>thang log</b> (mỗi khoảng giữa hai vạch là bước sóng giảm 10 lần); "phễu" màu nối mỗi bục với khoảng của nó trên thước — vì vậy vùng ánh sáng nhìn thấy chỉ là một dải rất hẹp.</p>

<h3>2. Ví dụ (Dạng 5)</h3>
<p>Sắp xếp theo thứ tự bước sóng tăng dần: tia hồng ngoại, tia X, vi sóng, tia tử ngoại, tia gamma, ánh sáng nhìn thấy.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>gamma &lt; tia X &lt; tử ngoại &lt; ánh sáng nhìn thấy &lt; hồng ngoại &lt; vi sóng.</div>
</div>
<p><b>Bẫy hay gặp:</b> đảo chiều khi đề hỏi "tần số tăng dần" (ngược với bước sóng tăng dần); nhớ nhầm tia tử ngoại có bước sóng dài hơn ánh sáng tím.</p>

${predict({
  q: 'Trong các bức xạ sau, bức xạ nào có tần số lớn nhất?',
  options: ['Tia hồng ngoại', 'Ánh sáng đỏ', 'Tia tử ngoại', 'Vi sóng'],
  answer: 'c', run: 'tanSo',
  explain: 'Tia tử ngoại có bước sóng ngắn nhất trong bốn bức xạ nên tần số lớn nhất (f = c/λ).',
})}

${tf({
  stem: 'Về thang sóng điện từ:',
  items: [
    { s: 'Tia X có bước sóng dài hơn tia tử ngoại.', a: false, why: 'Tia X (10⁻¹¹ – 10⁻⁸ m) ngắn hơn tử ngoại (khoảng 10 nm – 380 nm).' },
    { s: 'Đi từ sóng vô tuyến đến tia gamma, tần số của sóng tăng dần.', a: true, why: 'Bước sóng giảm thì tần số f = c/λ tăng.' },
    { s: 'Ánh sáng nhìn thấy có bước sóng từ khoảng 380 nm đến 760 nm.', a: true, why: 'Tím khoảng 380 nm, đỏ khoảng 760 nm.' },
    { s: 'Tất cả các vùng của thang sóng điện từ đều truyền trong chân không với cùng tốc độ c.', a: true, why: 'Chúng đều là sóng điện từ; chỉ khác bước sóng và tần số.' },
  ],
})}

${teacher(`<p>Ranh giới các vùng trên thước lấy theo bảng của tài liệu và là gần đúng (tử ngoại và tia X chồng nhau một đoạn, mô hình xếp đoạn chồng vào tử ngoại).
Đoạn sóng trước mỗi bục chỉ minh hoạ "bước sóng ngắn dần", không theo tỉ lệ (bước sóng thật chênh nhau tới 10¹⁸ lần). Hạt nhân phía trên bình chì là hình tượng trưng.</p>`)}
`;

function scene(ctx) {
  const bn = bench(5.3, 3.1, B0); bn.position.set(0, 0, 0.35); ctx.add(bn);
  const Vc = (x, y, z) => new THREE.Vector3(x, y, z);
  const Y1 = B0 + 0.16;                                          // mặt bục
  /* ----- bảy bục + nguồn phát + biển tên ----- */
  const cols = IDS.map((id, i) => {
    const x = colX(i);
    const g = new THREE.Group(); g.position.set(x, 0, PZ); ctx.add(g, { delay: 120 + i * 90 });
    const pl = rbox(0.66, 0.16, 0.64, 0.035, COL[id]); pl.position.y = B0; g.add(pl);
    const trim = rbox(0.7, 0.03, 0.68, 0.015, 0x2e3237); trim.position.y = B0; g.add(trim);
    const sign = panelMesh(0.62, 0.13, 620, (c, w, h) => {
      c.fillStyle = CSS[id]; c.fillRect(0, 0, w, h);
      c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '800 50px "Be Vietnam Pro"'; c.fillText(SHORT[id], w / 2, h * 0.36);
      c.font = '600 34px "Be Vietnam Pro"'; c.fillText(RANGE[id], w / 2, h * 0.78);
    });
    sign.position.set(0, B0 + 0.085, 0.323); g.add(sign);
    const src = SOURCES[id](); src.position.y = Y1; g.add(src);
    const halo = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.47, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0, depthWrite: false })); halo.position.y = B0 + 0.004; g.add(halo);
    ctx.pick(pl, () => { setLog(bandMid(id), true); });
    return { id, g, src, halo, x, waveMesh: null, mat: new THREE.MeshBasicMaterial({ color: id === 'vis' ? 0xe08a2a : COL[id] }) };
  });
  const bandMid = (id) => { const b = EM_BANDS.find((bb) => bb.id === id); return (Math.max(Math.log10(b.min), L_BOT) + Math.min(Math.log10(b.max), L_TOP)) / 2; };
  /* ----- thước thang log (khối màu từng vùng) ----- */
  const segs = {};
  EM_BANDS.forEach((b) => {
    const lo = Math.max(Math.log10(b.min), L_BOT), hi = Math.min(Math.log10(b.max), L_TOP);
    let x0 = xOfLog(hi); const x1 = xOfLog(lo);
    if (b.id === 'xray') x0 = Math.max(x0, xOfLog(Math.log10(EM_BANDS[4].min)));
    const w = Math.max(0.035, x1 - x0);
    const m = rbox(w, 0.13, 0.3, 0.02, COL[b.id], { crease: 0 }); m.position.set((x0 + x1) / 2, B0, RZ); ctx.add(m, { pop: false });
    if (b.id === 'vis') {
      const [c, g2] = canvas2d(64, 8); const grd = g2.createLinearGradient(0, 0, 64, 0);
      ['#e0402e', '#f08a2a', '#f2d23a', '#4fb04a', '#2f7fd8', '#7a3fd0'].forEach((col, i) => grd.addColorStop(i / 5, col));
      g2.fillStyle = grd; g2.fillRect(0, 0, 64, 8);
      const top = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(c), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      top.rotation.x = -Math.PI / 2; top.position.set((x0 + x1) / 2, B0 + 0.132, RZ); ctx.add(top, { pop: false });
    }
    segs[b.id] = { x0, x1 };
    ctx.pick(m, () => setLog(bandMid(b.id), true));
  });
  /* ----- "phễu" màu in trên giấy nối mỗi bục với khoảng của nó trên thước ----- */
  const FZ0 = PZ + 0.36, FZ1 = RZ - 0.16;
  const fun = paperCard(XR - XL + 0.2, FZ1 - FZ0, { px: 2000 }); fun.obj.position.set(0, B0 + 0.001, (FZ0 + FZ1) / 2); ctx.add(fun.obj, { pop: false });
  fun.draw((c, W, H) => {
    const X = (x) => ((x - (XL - 0.1)) / (XR - XL + 0.2)) * W;
    c.fillStyle = '#efe9da'; c.fillRect(0, 0, W, H);
    IDS.forEach((id, i) => {
      const s = segs[id], cx = colX(i);
      c.globalAlpha = 0.5; c.fillStyle = CSS[id];
      c.beginPath(); c.moveTo(X(cx - 0.28), 0); c.lineTo(X(cx + 0.28), 0); c.lineTo(X(s.x1), H); c.lineTo(X(s.x0), H); c.closePath(); c.fill();
      c.globalAlpha = 1; c.strokeStyle = CSS[id]; c.lineWidth = 4; c.stroke();
    });
  });
  /* ----- giấy in dưới thước: vạch bậc 10, sóng vẽ ngắn dần, mũi tên quy luật ----- */
  const strip = paperCard(XR - XL, 0.5, { px: 2200 }); strip.obj.position.set(0, B0 + 0.002, RZ + 0.42); ctx.add(strip.obj, { pop: false });
  strip.draw((c, W) => {
    const X = (lg) => ((L_TOP - lg) / (L_TOP - L_BOT)) * W;
    c.strokeStyle = '#2a2d33'; c.fillStyle = '#2a2d33'; c.textAlign = 'center';
    for (let lg = L_TOP; lg >= L_BOT; lg--) { c.lineWidth = 3; c.beginPath(); c.moveTo(X(lg), 0); c.lineTo(X(lg), lg % 2 === 0 ? 34 : 20); c.stroke(); if (lg % 2 === 0) { c.font = '700 30px "JetBrains Mono"'; c.fillText(lg === 0 ? '1 m' : `${pow10(lg)}`, X(lg), 66); } }
    c.strokeStyle = '#c8553d'; c.lineWidth = 3; c.beginPath();
    let ph = 0; for (let x = 0; x <= W; x += 2) { const k = 0.012 * Math.exp((x / W) * 3.2); ph += k * 2; const y = 122 + 16 * Math.sin(ph); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = '#2a2d33'; c.font = '700 30px "Be Vietnam Pro"'; c.textAlign = 'left'; c.fillText('λ (m) — thang log: mỗi vạch giảm 10 lần', 14, 190);
    c.textAlign = 'right'; c.fillText('λ giảm · f tăng · năng lượng, khả năng đâm xuyên tăng  →', W - 14, 190);
  });
  /* ----- con trỏ trên thước ----- */
  const ptr = new THREE.Group(); ctx.add(ptr);
  const cone = solid(new THREE.ConeGeometry(0.07, 0.16, 16).rotateX(Math.PI), P.brass, { crease: 0 }); cone.position.y = 0.08; ptr.add(cone);
  const stem = disc(0.016, 0.3, P.brass, { seg: 12, crease: 0 }); stem.position.y = 0.16; ptr.add(stem);
  const flag = rbox(0.06, 0.06, 0.06, 0.02, 0xc8553d); flag.position.y = 0.46; ptr.add(flag);
  const rP = readout('λ = 3 m', Vc(0, B0 + 0.9, RZ), Vc(0, B0 + 0.66, RZ), { minChars: 14, h: 0.13 }); ctx.add(rP.obj, { pop: false });
  /* ----- bảng nguồn – ứng dụng in giấy trước bàn ----- */
  let figB = null;
  const card = paperCard(2.6, 0.62, { px: 1100, fig: { title: 'Vùng sóng đang chọn', paint: (bd) => {
    if (!figB) return;
    const { b, l, f } = figB;
    bd.innerHTML = linesHTML([{ text: b.name, big: true, color: b.id === 'vis' ? '#a8700a' : CSS[b.id] }, `λ = ${lamTxt(l)} · f ≈ ${fTxt(f)}`])
      + kvHTML([['Nguồn phát', b.src], ['Ứng dụng', b.use]]);
  } } });
  card.obj.position.set(0.2, 0.003, 2.42); ctx.add(card.obj, { pop: false });
  const nums = [];

  /* ---------- trạng thái ---------- */
  let lg = Math.log10(3), sel = null, t = 0;
  const status = (h, s) => ctx.status(`<div class="st-op">${h}</div>${s}`);
  function drawWaves() {
    cols.forEach((cl, i) => {
      const L = LAM_VIS[i], on = sel === cl.id, amp = on ? 0.06 : 0.045, z0 = PZ + 0.44, z1 = PZ + 0.88, y = B0 + 0.09;   // nằm thấp trên giấy phễu, không che biển tên bục
      const pts = []; const n = 90;
      for (let k = 0; k <= n; k++) { const z = z0 + ((z1 - z0) * k) / n; pts.push(Vc(cl.x, y + amp * Math.sin(((z - z0) / L) * Math.PI * 2 - t * 5), z)); }
      if (cl.waveMesh) { ctx.group.remove(cl.waveMesh); cl.waveMesh.geometry.dispose(); }
      cl.waveMesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, on ? 0.017 : 0.011, 6), cl.mat); cl.waveMesh.raycast = () => {};
      ctx.group.add(cl.waveMesh);
    });
  }
  ctx.onFrame((dt) => {
    dt = Math.min(dt, 0.05); t += dt;
    cols.forEach((cl) => { cl.src.userData.tick?.(t, dt); const on = sel === cl.id; cl.halo.material.opacity += ((on ? 0.95 : 0) - cl.halo.material.opacity) * Math.min(1, dt * 8); cl.g.position.y += ((on ? 0.05 : 0) - cl.g.position.y) * Math.min(1, dt * 8); });
    drawWaves();
  });
  function setLog(v, announce = false, audible = true) {
    lg = Math.max(L_BOT, Math.min(L_TOP, v));
    const l = 10 ** lg, b = bandOf(l), f = waveFreq(l);
    figB = { b, l, f };
    if (sel !== b.id) { if (sel && audible) sfx.pitchOf(IDS.indexOf(b.id) / (IDS.length - 1), { vol: 0.55 }); sel = b.id; }
    ptr.position.set(xOfLog(lg), B0 + 0.13, RZ);
    rP.at(Vc(Math.max(-1.9, Math.min(1.9, xOfLog(lg))), B0 + 0.9, RZ)); rP.move(Vc(xOfLog(lg), B0 + 0.6, RZ)); rP.set(`λ = ${lamTxt(l)}`);
    sL.set(L_TOP - lg);
    card.draw((c, W, H) => {
      c.textBaseline = 'middle'; c.textAlign = 'left';
      c.fillStyle = b.id === 'vis' ? '#a8700a' : CSS[b.id]; c.font = '800 46px "Be Vietnam Pro"'; c.fillText(b.name, 30, H * 0.2);
      c.fillStyle = '#2a2d33'; c.font = '600 32px "Be Vietnam Pro"'; c.textAlign = 'right'; c.fillText(`λ = ${lamTxt(l)}   ·   f ≈ ${fTxt(f)}`, W - 30, H * 0.2);
      c.textAlign = 'left'; c.font = '600 30px "Be Vietnam Pro"';
      c.fillText(`Nguồn phát: ${b.src}`, 30, H * 0.52); c.fillText(`Ứng dụng: ${b.use}`, 30, H * 0.8);
    }, `${b.id}|${lg.toFixed(2)}`);
    if (announce) { status(`${b.name} — nguồn: ${SRC[b.id]}`, `λ ≈ ${lamTxt(l)}, f ≈ ${fTxt(f)}. Nguồn phát: ${b.src}. Ứng dụng: ${b.use}.`); const cl = cols.find((c) => c.id === b.id); shot(ctx, Vc(cl.x, B0 + 0.6, PZ + 0.3), { zoom: 0.5, hold: 3200 }); }
  }
  function clearNums() { nums.forEach((n) => ctx.group.remove(n.obj)); nums.length = 0; }
  const sL = rangeCtl({ label: 'λ', min: 0, max: L_TOP - L_BOT, step: 0.05, value: L_TOP - lg, show: (v) => lamTxt(10 ** (L_TOP - v)), onInput: (v) => { setLog(L_TOP - v); clearNums(); const b = bandOf(10 ** lg); status(`${b.name} — nguồn: ${SRC[b.id]}`, `λ ≈ ${lamTxt(10 ** lg)}, f ≈ ${fTxt(waveFreq(10 ** lg))}. Ứng dụng: ${b.use}.`); } });
  let busy = false;
  async function sortRun() {
    if (busy) return; busy = true;
    try {
      clearNums();
      const order = sortByLambda(['ir', 'xray', 'micro', 'uv', 'gamma', 'vis']);
      shot(ctx, Vc(0.4, B0 + 0.7, PZ + 0.2), { zoom: 0.62, hold: 6500 });
      for (let k = 0; k < order.length && ctx.alive; k++) {
        const id = order[k], cl = cols.find((c) => c.id === id);
        setLog(bandMid(id), false, false);
        const n = tagPill(String(k + 1), Vc(cl.x, B0 + 1.4, PZ + 0.1), Vc(cl.x, B0 + 1.2, PZ), { h: 0.16, color: '#c8553d', minChars: 1 }); ctx.group.add(n.obj); nums.push(n);
        sfx.count(k, { vol: 0.55 });
        await ctx.sleep(700); if (!ctx.alive) return;
      }
      status('Bước sóng tăng dần: 1 → 6', 'gamma < tia X < tử ngoại < ánh sáng nhìn thấy < hồng ngoại < vi sóng (các số đọc từ phải sang trái trên hàng bục). Tần số thì giảm theo cùng thứ tự.');
    } finally { busy = false; }
  }
  ctx.controls([
    { label: ic('table', 'Như đề: sắp xếp theo λ tăng dần'), primary: true, onClick: async () => { await sortRun(); if (ctx.alive) ctx.info('Như đề (Dạng 5)', 'Bước sóng tăng dần: <b>gamma &lt; tia X &lt; tử ngoại &lt; ánh sáng nhìn thấy &lt; hồng ngoại &lt; vi sóng</b>.'); } },
    sL,
  ]);
  ctx.runs.tanSo = async () => {
    clearNums();
    for (const id of ['micro', 'ir', 'vis', 'uv']) { setLog(bandMid(id), true); await ctx.sleep(1300); if (!ctx.alive) return; }
    ctx.info('Kiểm tra', 'Trong bốn bức xạ, tử ngoại nằm xa nhất về phía bước sóng ngắn → tần số <b>lớn nhất</b> (f = c/λ).');
  };
  setLog(lg);
  status('Thang sóng điện từ: bảy vùng, bảy nguồn phát', 'Mỗi bục màu là một vùng, trên bục là nguồn phát điển hình; phễu màu nối bục với khoảng bước sóng trên thước log. Chạm vào bục / vùng trên thước, hoặc kéo thanh λ.');
}

export const page68 = {
  title: 'Thang sóng điện từ',
  caption: ['Hình 6.8. Bảy vùng sóng điện từ và nguồn phát điển hình', 'Chạm vào bục hoặc kéo λ; Như đề: sắp xếp theo λ'],
  html,
  scene,
};
