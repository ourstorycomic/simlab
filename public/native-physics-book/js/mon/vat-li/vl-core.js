// LÕI TÍNH TOÁN VẬT LÍ — mọi con số hiện trên mô hình đều đi qua đây (không gõ tay trong cảnh).
// Hàm thuần, không phụ thuộc three.js → kiểm thử được bằng Node: node tests/vl-core.test.mjs
// Hằng số lấy theo docs/vat-ly-ly-thuyet.md (bảng "Hằng số và số liệu dùng chung").

export const R = 8.31;          // J/(mol·K)
export const NA = 6.02e23;      // mol⁻¹
export const KB = 1.38e-23;     // J/K
export const ATM = 1.013e5;     // Pa

export const toK = (tC) => tC + 273;
export const toC = (TK) => TK - 273;

/* ---------- Khí lí tưởng ---------- */
/** Định luật Boyle (T không đổi): p2 = p1·V1/V2. */
export const boyle = (p1, V1, V2) => (p1 * V1) / V2;
/** Định luật Charles (p không đổi): V2 = V1·T2/T1 (T theo K). */
export const charles = (V1, T1, T2) => (V1 * T2) / T1;
/** Đẳng tích: p2 = p1·T2/T1. */
export const isochoric = (p1, T1, T2) => (p1 * T2) / T1;
/** Số mol từ phương trình Clapeyron (đơn vị SI). */
export const moles = (p, V, T) => (p * V) / (R * T);
/** Động năng tịnh tiến trung bình của một phân tử. */
export const meanKE = (T) => 1.5 * KB * T;
/** Tốc độ căn quân phương (M theo kg/mol). */
export const vrms = (T, M) => Math.sqrt((3 * R * T) / M);

/**
 * Xi lanh thẳng đứng, pit-tông nhẹ không ma sát, bên ngoài là khí quyển pa.
 * cfg = { S: cm², h0: cm, p0: Pa, T: K, pa: Pa }. Trả trạng thái khi cột khí cao h (cm), nén/giãn đẳng nhiệt.
 */
export function pistonState(cfg, h) {
  const S = cfg.S * 1e-4;             // m²
  const V = S * h * 1e-2;              // m³
  const V0 = S * cfg.h0 * 1e-2;
  const p = boyle(cfg.p0, V0, V);
  return {
    h,                                 // cm
    V,                                 // m³
    Vcm3: cfg.S * h,                   // cm³
    p,                                 // Pa
    T: cfg.T,                          // K
    n: moles(cfg.p0, V0, cfg.T),       // mol (không đổi)
    F: (p - cfg.pa) * S,               // N: lực phải đặt thêm lên pit-tông (dương = ấn xuống, âm = kéo lên)
  };
}

/* ---------- Định dạng số kiểu Việt Nam (dấu phẩy thập phân) ---------- */
/** Làm tròn theo số chữ số có nghĩa, dấu phẩy thập phân. */
export function fmt(x, sig = 3) {
  if (!isFinite(x)) return '—';
  if (x === 0) return '0';
  const s = Number(x.toPrecision(sig));
  const digits = Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(s))));
  const [ip, dp] = s.toFixed(Math.min(digits, 10)).split('.');
  // nhóm nghìn bằng dấu cách không ngắt dòng khi phần nguyên có từ 5 chữ số (12 000; 1 517 500)
  const neg = ip.startsWith('-'), d = neg ? ip.slice(1) : ip;
  const g = d.length >= 5 ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : d;
  return (neg ? '−' : '') + g + (dp ? ',' + dp : '');
}
/** Cố định số chữ số sau dấu phẩy. */
export const fix = (x, d = 1) => {
  // làm tròn nửa lên kể cả khi số thập phân lưu nhị phân hơi hụt (1,505 → 1,51 chứ không ra 1,50)
  const k = 10 ** d, r = Math.sign(x) * Math.round(Math.abs(x) * k * (1 + 1e-12)) / k;
  return r.toFixed(d).replace('.', ',').replace(/^-(?=.*[1-9])/, '−').replace(/^-/, '');
};
/** Dạng a,bc·10ⁿ (n cho trước để cùng bậc với thang đo, ví dụ 5 cho ×10⁵ Pa). */
export function sci(x, n, d = 2) {
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  return `${fix(x / 10 ** n, d)}·10${String(n).split('').map((c) => SUP[c]).join('')}`;
}

/* ======================================================================
 * CHƯƠNG 1 — VẬT LÍ NHIỆT
 * Số liệu theo bảng "Hằng số và số liệu dùng chung" của docs/vat-ly-ly-thuyet.md.
 * ====================================================================== */
export const C_WATER = 4200;     // J/(kg·K)
export const C_ICE = 2100;       // J/(kg·K)
export const LAMBDA_ICE = 3.34e5; // J/kg
export const L_WATER = 2.26e6;   // J/kg (ở 100 °C)

/** Định luật I: ΔU = A + Q (A, Q dương khi vật NHẬN). */
export const firstLaw = (A, Q) => A + Q;
/** Nhiệt lượng làm thay đổi nhiệt độ. */
export const heatQ = (m, c, dT) => m * c * dT;
/** Nhiệt lượng chuyển thể (λm hoặc Lm). */
export const latentQ = (m, L) => m * L;
/** Thời gian đun bằng dụng cụ điện có hiệu suất H: t = Q / (H·P). */
export const heatTime = (Q, P, H = 1) => Q / (H * P);
/** Đo nhiệt dung riêng / nhiệt chuyển thể bằng điện năng: c = Pt/(mΔT), λ hay L = Pt/m. */
export const measureC = (P, t, m, dT) => (P * t) / (m * dT);
export const measureLatent = (P, t, m) => (P * t) / m;

/** Thể của nước ở áp suất 1 atm theo nhiệt độ (°C) — dùng cho hộp phân tử. */
export const waterPhase = (t) => (t < 0 ? 'ran' : t < 100 ? 'long' : 'khi');

/**
 * Đun nước đá bằng nguồn công suất P (W) không đổi, hiệu suất H, bắt đầu ở t0 (°C, ≤ 0) — các giai đoạn:
 * đá t0 → 0 °C, tan ở 0 °C, nước 0 → 100 °C, hoá hơi ở 100 °C.
 * Trả { stages:[{key, Q, dur, t0, t1}], total }.
 */
export function iceStages({ m, t0 = 0, P, H = 1 }) {
  const raw = [
    ['da', heatQ(m, C_ICE, 0 - t0), t0, 0],
    ['tan', latentQ(m, LAMBDA_ICE), 0, 0],
    ['nuoc', heatQ(m, C_WATER, 100), 0, 100],
    ['hoi', latentQ(m, L_WATER), 100, 100],
  ];
  let T = 0, Qs = 0;
  const stages = raw.map(([key, Q, a, b]) => {
    const dur = heatTime(Q, P, H);
    const s = { key, Q, dur, t0: a, t1: b, start: T, Qstart: Qs };
    T += dur; Qs += Q;
    return s;
  });
  return { stages, total: T, Qtotal: Qs };
}
/**
 * Trạng thái khối nước đá sau thời gian `time` (s) đun theo iceStages.
 * Trả { t (°C), Q (J), stage, ice, water, vapor (kg) }.
 */
export function iceAt(cfg, time) {
  const { stages } = iceStages(cfg);
  const m = cfg.m;
  for (const s of stages) {
    if (time <= s.start + s.dur || s.key === 'hoi') {
      const k = s.dur > 0 ? Math.min(Math.max((time - s.start) / s.dur, 0), 1) : 1;
      const Q = s.Qstart + s.Q * k;
      const t = s.t0 + (s.t1 - s.t0) * k;
      const r = { t, Q, stage: s.key, k, ice: 0, water: 0, vapor: 0 };
      if (s.key === 'da') r.ice = m;
      else if (s.key === 'tan') { r.ice = m * (1 - k); r.water = m * k; }
      else if (s.key === 'nuoc') r.water = m;
      else { r.water = m * (1 - k); r.vapor = m * k; }
      return r;
    }
  }
  return null;
}

/** Trộn hai phần cùng chất, không chuyển thể, bỏ qua bình: t = (m1t1 + m2t2)/(m1 + m2) (c như nhau). */
export const mixT = (m1, t1, m2, t2, c1 = C_WATER, c2 = C_WATER) => (m1 * c1 * t1 + m2 * c2 * t2) / (m1 * c1 + m2 * c2);

/**
 * Thả đá (mIce kg, ở tIce ≤ 0 °C) vào nước (mW kg, tW ≥ 0 °C) trong bình cách nhiệt, bỏ qua bình.
 * Bước "kiểm tra trước": so nhiệt lượng nước toả tối đa khi hạ về 0 °C (QwMax) với nhiệt lượng cần để đá
 * lên 0 °C rồi tan hết (Qneed).
 * Trả { t, allMelt, melted, iceLeft, QwMax, Qneed, Qhot, Qcold }.
 */
export function mixIce({ mIce, tIce = 0, mW, tW }) {
  const Qwarm = heatQ(mIce, C_ICE, 0 - tIce);
  const Qmelt = latentQ(mIce, LAMBDA_ICE);
  const Qneed = Qwarm + Qmelt;
  const QwMax = heatQ(mW, C_WATER, tW);
  if (QwMax >= Qneed) {
    // đá tan hết: mW·c(tW − t) = Qneed + mIce·c·t
    const t = (QwMax - Qneed) / ((mW + mIce) * C_WATER);
    const Qhot = heatQ(mW, C_WATER, tW - t);
    return { t, allMelt: true, melted: mIce, iceLeft: 0, QwMax, Qneed, Qhot, Qcold: Qhot };
  }
  if (QwMax >= Qwarm) {
    // đá chỉ tan một phần, hệ dừng ở 0 °C
    const melted = (QwMax - Qwarm) / LAMBDA_ICE;
    return { t: 0, allMelt: false, melted, iceLeft: mIce - melted, QwMax, Qneed, Qhot: QwMax, Qcold: QwMax };
  }
  return { t: null, allMelt: false, melted: 0, iceLeft: mIce, QwMax, Qneed, Qhot: QwMax, Qcold: QwMax, freeze: true };
}

/**
 * Xi lanh – pit-tông (trang 1.5): khí đơn nguyên tử (U = 3/2·nRT), pit-tông nhẹ, áp suất ngoài p không đổi.
 * cfg = { S: cm², h0: cm, p: Pa, T0: K }.
 * isobaric(cfg, Q): cấp (Q > 0) hoặc lấy bớt (Q < 0) nhiệt lượng, khí giãn/co đẳng áp.
 *   A = −pΔV = −(2/5)Q, ΔU = (3/5)Q.
 * isothermal(cfg, h): ấn/kéo thật chậm, nhiệt độ không đổi → ΔU = 0, A = −nRT·ln(V2/V1), Q = −A.
 */
export function pistonHeat(cfg, Q) {
  const S = cfg.S * 1e-4, p = cfg.p;
  const A = -0.4 * Q, dU = firstLaw(A, Q);
  const dV = -A / p;                       // m³
  const h = cfg.h0 + (dV / S) * 100;       // cm
  const V0 = S * cfg.h0 * 1e-2;
  const T = cfg.T0 * (S * h * 1e-2) / V0;  // đẳng áp: V/T không đổi
  return { Q, A, dU, h, T, p, dV };
}
export function pistonIso(cfg, h) {
  const S = cfg.S * 1e-4;
  const V0 = S * cfg.h0 * 1e-2, V = S * h * 1e-2;
  const nRT = cfg.p * V0;
  const A = -nRT * Math.log(V / V0);
  return { h, A, Q: -A, dU: 0, T: cfg.T0, p: nRT / V };
}

/**
 * Bơm xe đạp bịt đầu (trang 1.4), không khí coi là khí lưỡng nguyên tử (U = 5/2·nRT, γ = 1,4).
 * cfg = { S: cm², L0: cm, p0: Pa, T0: K }.
 * pumpWork(cfg, L): nén nhanh (không kịp trao đổi nhiệt) tới cột khí dài L → T = T0·(L0/L)^0,4, ΔU = A.
 * pumpHeat(cfg, Q): giữ cố định cán bơm, truyền nhiệt Q → ΔT = Q/(5/2·nR), A = 0.
 */
export function pumpWork(cfg, L) {
  const V0 = cfg.S * 1e-4 * cfg.L0 * 1e-2;
  const nR = (cfg.p0 * V0) / cfg.T0;
  const T = cfg.T0 * (cfg.L0 / L) ** 0.4;
  const dU = 2.5 * nR * (T - cfg.T0);
  return { L, T, A: dU, Q: 0, dU, p: cfg.p0 * (cfg.L0 / L) ** 1.4, n: nR / R };
}
export function pumpHeat(cfg, Q) {
  const V0 = cfg.S * 1e-4 * cfg.L0 * 1e-2;
  const nR = (cfg.p0 * V0) / cfg.T0;
  const T = cfg.T0 + Q / (2.5 * nR);
  return { L: cfg.L0, T, A: 0, Q, dU: Q, p: (cfg.p0 * T) / cfg.T0 };
}

/**
 * Bộ đo nhiệt dung riêng (trang 1.6): dây đốt công suất P (W), chất lỏng m (kg), nhiệt dung riêng thật c,
 * tỉ lệ hao phí ra môi trường `loss` (0…1), bỏ qua nhiệt lượng kế.
 * Sau thời gian t (s): ΔT thật = (1 − loss)·Pt/(mc); c đo (tính theo điện năng) = Pt/(mΔT) = c/(1 − loss).
 */
export function cRig({ P, m, c, loss = 0 }, t) {
  const E = P * t;
  const dT = ((1 - loss) * E) / (m * c);
  const cMeas = dT > 0 ? measureC(P, t, m, dT) : NaN;
  return { E, dT, cMeas, err: (cMeas - c) / c, Qloss: loss * E };
}

/** Ấm điện (trang 1.10): thể tích nước V (L, 1 L ≈ 1 kg), P (W), hiệu suất H, từ t1 đến t2 (°C). */
export function kettle({ V, P, H, t1, t2 = 100 }) {
  const m = V;
  const Q = heatQ(m, C_WATER, t2 - t1);
  const time = heatTime(Q, P, H);
  return { m, Q, time, E: P * time, Qloss: P * time - Q };
}
/** Nhiệt độ nước trong ấm sau thời gian s (s), chưa sôi thì tăng đều, chạm 100 °C thì dừng. */
export const kettleTempAt = (cfg, s) => Math.min(cfg.t2 ?? 100, cfg.t1 + (cfg.H * cfg.P * s) / (cfg.V * C_WATER));

/**
 * Lực tương tác giữa hai phân tử theo khoảng cách — ĐỒ THỊ ĐỊNH TÍNH (dạng Lennard-Jones), dùng cho hình minh hoạ.
 * x = r/r₀ (r₀: khoảng cách lực hút cân bằng lực đẩy). Trả F đã chuẩn hoá: > 0 lực đẩy, < 0 lực hút, lực hút lớn nhất = −1.
 */
export function pairForce(x) {
  const s = 2 ** (-1 / 6);                 // σ để F(1) = 0
  const f = (r) => (2 * (s / r) ** 12 - (s / r) ** 6) / r;
  const fmin = f(1.10868);                 // cực tiểu (lực hút mạnh nhất) tại r ≈ 1,109 r₀
  return f(x) / -fmin;
}

/* ======================================================================
 * CHƯƠNG 2 — KHÍ LÍ TƯỞNG
 * Đơn vị SI trừ khi ghi khác. Các hàm đều thuần → kiểm thử bằng ví dụ đã giải trong docs/vat-ly-ly-thuyet.md.
 * ====================================================================== */
/** Khối lượng mol (kg/mol) các khí dùng trong sách. */
export const MOLAR = { H2: 0.002, He: 0.004, N2: 0.028, O2: 0.032, air: 0.029, CO2: 0.044 };
/** n = m/M (m, M cùng đơn vị). */
export const molesOfMass = (m, M) => m / M;
/** N = n·N_A. */
export const molecules = (n) => n * NA;
/** Phương trình Clapeyron: p = nRT/V. */
export const pressureOf = (n, T, V) => (n * R * T) / V;
/** Khối lượng riêng ρ = pM/(RT). */
export const gasDensity = (p, M, T) => (p * M) / (R * T);
/** Phương trình trạng thái (lượng khí không đổi): p2 = p1V1T2/(T1V2). Đơn vị p, V bất kì miễn hai vế như nhau; T theo K. */
export const stateP = (p1, V1, T1, V2, T2) => (p1 * V1 * T2) / (T1 * V2);
export const stateV = (p1, V1, T1, p2, T2) => (p1 * V1 * T2) / (T1 * p2);
export const stateT = (p1, V1, T1, p2, V2) => (T1 * p2 * V2) / (p1 * V1);

/**
 * Bơm khí nhiều lần (đẳng nhiệt): bình thể tích V (không đổi) ban đầu áp suất p0; mỗi lần bơm đưa vào dV khí ở áp suất pa.
 * Gộp toàn bộ khí: p0V + k·pa·dV = p·V. Trả p sau k lần (cùng đơn vị với p0).
 */
export const pumpAfter = ({ V, p0, dV, pa = p0 }, k) => (p0 * V + k * pa * dV) / V;
/** Số lần bơm để đạt áp suất p. */
export const pumpsFor = ({ V, p0, dV, pa = p0 }, p) => ((p - p0) * V) / (pa * dV);

/**
 * Ống tiết diện đều, một đầu kín, cột khí bị nhốt bởi cột thuỷ ngân dài h (cm); p0 tính bằng cmHg.
 * Góc a (độ) giữa trục ống (hướng từ đáy kín tới miệng) và phương thẳng đứng hướng lên:
 *   a = 0 miệng ở trên (p = p0 + h), a = 90 nằm ngang (p = p0), a = 180 miệng ở dưới (p = p0 − h).
 * cfg = { l0 (cm), h (cm), p0 (cmHg), a0 (độ, tư thế ban đầu) }. Trả { p, l, p1 }.
 */
export function mercuryTube({ l0, h, p0, a0 = 0 }, a) {
  const pAt = (deg) => p0 + h * Math.cos((deg * Math.PI) / 180);
  const p1 = pAt(a0), p = pAt(a);
  return { p, l: (p1 * l0) / p, p1 };
}

/** Định luật Dalton: list = [{ n }] trong bình V (m³), nhiệt độ T → { parts:[Pa], total }. */
export function dalton(list, T, V) {
  const parts = list.map((g) => pressureOf(g.n, T, V));
  return { parts, total: parts.reduce((a, b) => a + b, 0) };
}

/** Áp suất theo mô hình động học: p = (2/3)·μ·Ē (μ = N/V, m⁻³). Hệ quả p = μkT. */
export const pressureKinetic = (mu, E) => (2 / 3) * mu * E;

/**
 * Chu trình ba quá trình của trang 2.9 (Dạng 12): 1 → 2 đẳng tích (T gấp đôi), 2 → 3 đẳng nhiệt giãn (V gấp đôi),
 * 3 → 1 đẳng áp nén. Trả mảng đỉnh [{ p, V, T }] (p atm, V cm³, T K) và hàm at(seg, k) cho điểm trung gian.
 */
export function cycle3({ p1, V1, T1 }) {
  const S = [{ p: p1, V: V1, T: T1 }, { p: 2 * p1, V: V1, T: 2 * T1 }, { p: p1, V: 2 * V1, T: 2 * T1 }];
  const at = (seg, k) => {
    if (seg === 0) { const T = T1 * (1 + k); return { p: (p1 * T) / T1, V: V1, T }; }
    if (seg === 1) { const V = V1 * (1 + k); return { p: (2 * p1 * V1) / V, V, T: 2 * T1 }; }
    const V = 2 * V1 - V1 * k; return { p: p1, V, T: (T1 * V) / V1 };
  };
  return { S, at };
}
/** Dạng khoa học tự chọn bậc: a,bc·10ⁿ với 1 ≤ a < 10 (số phân tử, động năng…). */
export function sciA(x, d = 2) {
  let n = Math.floor(Math.log10(Math.abs(x)));
  if (Math.abs(x) / 10 ** n >= 10 - 0.5 * 10 ** -d) n++;   // 9,996 làm tròn thành 10,00 → lên bậc
  return sci(x, n, d);
}

/* ---------- Chương 3 — Từ trường ---------- */
export const MU = 4 * Math.PI * 1e-7;   // (dùng dưới dạng 2·10⁻⁷, 2π·10⁻⁷, 4π·10⁻⁷ như sách)
export const G = 9.8;
export const E_CHARGE = 1.6e-19;        // C
export const M_E = 9.1e-31;             // kg
export const M_P = 1.67e-27;            // kg
const rad = (deg) => (deg * Math.PI) / 180;
/** Lực từ lên đoạn dây: F = B·I·L·sinθ (θ độ, góc giữa chiều dòng điện và B). */
export const magForce = (B, I, L, thetaDeg = 90) => B * Math.abs(I) * L * Math.abs(Math.sin(rad(thetaDeg)));
/** Cảm ứng từ từ lực đo được (dây ⊥ B). */
export const bFromForce = (F, I, L) => F / (I * L);
/** Thanh treo nằm ngang, B thẳng đứng: góc lệch dây treo (độ). */
export const hangAngle = ({ B, I, L, m, g = G }) => (Math.atan(magForce(B, I, L) / (m * g)) * 180) / Math.PI;
/** Cân dòng điện: số chỉ (g) khi lực từ hướng xuống (dir = +1) hoặc lên (dir = −1). */
export const balanceReading = ({ m0, B, L, g = G }, I, dir = 1) => m0 + (dir * magForce(B, I, L) * 1000) / g;
/** Cảm ứng từ suy ra từ độ thay đổi số chỉ cân Δm (g). */
export const bFromBalance = ({ dm, I, L, g = G }) => (dm * 1e-3 * g) / (I * L);
/** Hệ số góc đường thẳng qua gốc toạ độ y = kx (bình phương tối thiểu). */
export const slopeOrigin = (xs, ys) => xs.reduce((s, x, i) => s + x * ys[i], 0) / xs.reduce((s, x) => s + x * x, 0);
/** Cảm ứng từ của dòng điện thẳng dài, tâm vòng tròn, lòng ống dây (trong không khí). */
export const bWire = (I, r) => (2e-7 * Math.abs(I)) / r;
export const bLoop = (N, I, R) => (2 * Math.PI * 1e-7 * N * Math.abs(I)) / R;
export const bSolenoid = (N, len, I) => (4 * Math.PI * 1e-7 * N * Math.abs(I)) / len;
/** Lực giữa hai dây song song (độ lớn) trên chiều dài l; cùng dấu (cùng chiều) → hút. */
export const parallelForce = (I1, I2, r, l = 1) => (2e-7 * Math.abs(I1 * I2) * l) / r;
export const parallelAttract = (I1, I2) => I1 * I2 > 0;
/** Lực Lorentz và bán kính quỹ đạo tròn (v ⊥ B). */
export const lorentz = (q, v, B, alphaDeg = 90) => Math.abs(q) * v * B * Math.abs(Math.sin(rad(alphaDeg)));
export const orbitR = (m, v, q, B) => (m * v) / (Math.abs(q) * B);
/** Chu kì quay của hạt trong từ trường đều. */
export const orbitT = (m, q, B) => (2 * Math.PI * m) / (Math.abs(q) * B);
/** Momen ngẫu lực lên khung dây chữ nhật N vòng (cạnh a ⊥ B, cạnh b) khi pháp tuyến khung hợp với B góc φ (độ). */
export const coilTorque = ({ N = 1, B, I, a, b }, phiDeg) => N * B * Math.abs(I) * a * b * Math.abs(Math.sin(rad(phiDeg)));

/* ---------- Chương 4 — Cảm ứng điện từ ---------- */
/** Từ thông Φ = N·B·S·cosα (Wb). S tính bằng m², α (độ) = góc giữa PHÁP TUYẾN và B. */
export const flux = ({ N = 1, B, S }, alphaDeg = 0) => N * B * S * Math.cos(rad(alphaDeg));
/** Đổi cm² → m². */
export const cm2 = (s) => s * 1e-4;
/** Góc α (giữa pháp tuyến và B) từ góc β giữa MẶT khung và đường sức. */
export const alphaFromPlane = (betaDeg) => 90 - betaDeg;
/** Suất điện động cảm ứng (có dấu, định luật Lenz): e = −ΔΦ/Δt (ΔΦ đã gồm N). */
export const emf = (dPhi, dt) => -dPhi / dt;
/** Độ lớn suất điện động cảm ứng khi B biến thiên: |e| = N·S·|ΔB|·cosα / Δt. */
export const emfB = ({ N = 1, S, dB, dt, alpha = 0 }) => Math.abs((N * S * dB * Math.cos(rad(alpha))) / dt);
/** Khung quay từ góc a1 tới a2 (độ): ΔΦ = Φ2 − Φ1. */
export const fluxTurn = (cfg, a1, a2) => flux(cfg, a2) - flux(cfg, a1);
/** Dòng điện cảm ứng i = |e|/R. */
export const inducedI = (e, R) => Math.abs(e) / R;
/** Điện lượng qua mạch (mở rộng): q = |ΔΦ|/R. */
export const chargeQ = (dPhi, R) => Math.abs(dPhi) / R;
/** Đồ thị Φ–t gấp khúc [[t, Φ], …] → từng đoạn { t0, t1, phi0, phi1, e } với e = −ΔΦ/Δt (độ dốc). */
export function graphEmf(pts) {
  const out = [];
  for (let i = 1; i < pts.length; i++) {
    const [t0, p0] = pts[i - 1], [t1, p1] = pts[i];
    out.push({ t0, t1, phi0: p0, phi1: p1, e: emf(p1 - p0, t1 - t0) + 0 });
  }
  return out;
}
/** Giá trị Φ và e tại thời điểm t trên đồ thị gấp khúc. */
export function graphAt(pts, t) {
  const seg = graphEmf(pts);
  const s = seg.find((q) => t <= q.t1) ?? seg[seg.length - 1];
  const k = Math.min(1, Math.max(0, (t - s.t0) / (s.t1 - s.t0)));
  return { phi: s.phi0 + (s.phi1 - s.phi0) * k, e: s.e, seg: seg.indexOf(s) };
}
/** Thanh dẫn trượt trên ray (mở rộng): e = Bℓv·sinθ, I = e/R, lực cản F = BIℓ, công suất nhiệt I²R = công suất kéo Fv. */
export function railRod({ B, l, v, R, theta = 90 }) {
  const e = B * l * v * Math.sin(rad(theta)), I = e / R, F = B * I * l;
  return { e, I, F, P: I * I * R, Pk: F * v };
}
/**
 * Nam châm thẳng trên trục ống dây (mô hình định tính dùng cho kim điện kế): từ thông qua MỘT vòng
 * Φ1(x) = Φmax / (1 + (x/a)²)^1,5, x = khoảng cách từ tâm nam châm tới tâm cuộn dây (đơn vị cảnh).
 * Suất điện động e = −N·dΦ1/dx·v (v = dx/dt).
 */
export const magnetFlux1 = (x, { phiMax = 1, a = 0.45 } = {}) => phiMax / (1 + (x / a) ** 2) ** 1.5;
export const magnetEmf = (x, v, { N = 1, phiMax = 1, a = 0.45 } = {}) => {
  const dphi = (-3 * phiMax * x) / (a * a * (1 + (x / a) ** 2) ** 2.5);
  return -N * dphi * v;
};
/** Thời gian rơi qua ống dài h (m): ống nhựa = rơi tự do; ống đồng = gần như rơi đều với tốc độ giới hạn vT (số minh hoạ). */
export const fallFree = (h, g = G) => Math.sqrt((2 * h) / g);
export const fallTube = (h, vT) => h / vT;

/* ---------- Chương 5 — Dòng điện xoay chiều, máy biến áp, truyền tải ---------- */
/** ω = 2πf (rad/s); T = 1/f (s). */
export const omegaOf = (f) => 2 * Math.PI * f;
export const periodOf = (f) => 1 / f;
/** Giá trị tức thời x = X0·cos(ωt + φ) (φ rad). */
export const acAt = (X0, w, t, phi = 0) => X0 * Math.cos(w * t + phi);
/** Hiệu dụng ↔ cực đại. */
export const rms = (X0) => X0 / Math.SQRT2;
export const peak = (X) => X * Math.SQRT2;
/** Máy phát khung dây quay: ω = 2πn (n vòng/s), E0 = NBSω; Φ = NBS·cos(ωt), e = E0·sin(ωt). */
export const genE0 = ({ N, B, S, n }) => N * B * S * 2 * Math.PI * n;
export const genAt = ({ N, B, S, n }, t) => {
  const w = 2 * Math.PI * n, P0 = N * B * S;
  return { phi: P0 * Math.cos(w * t), e: P0 * w * Math.sin(w * t) };
};
/** (Mở rộng) Tần số máy phát p cặp cực, rôto quay nRpm vòng/phút: f = np (n đổi sang vòng/giây). */
export const genFreq = (nRpm, p) => (nRpm / 60) * p;
/** Điện trở thuần dùng đúng định mức: R = U²/P, I = P/U, Q = Pt. */
export const ratedR = (U, P) => (U * U) / P;
export const ratedI = (U, P) => P / U;
export const joule = (I, R, t) => I * I * R * t;
/** Máy biến áp lí tưởng: U2 = U1·N2/N1, I1 = I2·N2/N1. */
export const xfU2 = (U1, N1, N2) => (U1 * N2) / N1;
export const xfI1 = (I2, N1, N2) => (I2 * N2) / N1;
/** Máy biến áp có hiệu suất H: P1 = P2/H, I1 = P1/U1. */
export const xfP1 = (P2, H) => P2 / H;
/** Điện trở đường dây hai sợi: R = ρ·(2·khoảng cách)/S (S m²). */
export const lineR = (rho, dist, S, wires = 2) => (rho * wires * dist) / S;
/** Truyền tải (cosφ mặc định 1): I = P/(U cosφ), ΔP = I²R, H = 1 − ΔP/P, ΔU = IR, U' = U − ΔU. */
export function transmit({ P, U, R, cos = 1 }) {
  const I = P / (U * cos), dP = I * I * R, dU = I * R;
  return { I, dP, H: 1 - dP / P, dU, U2: U - dU, Pt: P - dP };
}
/** So sánh hai phương án (cùng P, R, cosφ): U2/U1 = √((1 − H1)/(1 − H2)). */
export const ratioUFor = (H1, H2) => Math.sqrt((1 - H1) / (1 - H2));
/** Hiệu suất mới khi tăng điện áp k lần: 1 − H2 = (1 − H1)/k². */
export const effAfter = (H1, k) => 1 - (1 - H1) / (k * k);

/* ---------- Chương 6 — Điện từ trường · Sóng điện từ ---------- */
export const C_LIGHT = 3e8;               // m/s (tốc độ ánh sáng trong chân không, dùng 3·10⁸ như sách)
export const V_GLASS = 2e8;               // m/s — SỐ MINH HOẠ cho thuỷ tinh (người dùng duyệt 2026-11-30)
/** Bước sóng λ = v/f (mặc định chân không). */
export const waveLambda = (f, v = C_LIGHT) => v / f;
/** Tần số f = v/λ. */
export const waveFreq = (lambda, v = C_LIGHT) => v / lambda;
/** Quãng đường sóng đi trong thời gian t: s = v·t. */
export const waveDist = (t, v = C_LIGHT) => v * t;
/** Radar: sóng đi và về → d = c·t/2. */
export const radarDist = (t, v = C_LIGHT) => (v * t) / 2;
/** Thời gian trễ của tín hiệu radar phản xạ từ vật cách d. */
export const radarTime = (d, v = C_LIGHT) => (2 * d) / v;

/**
 * Thang sóng điện từ (khoảng bước sóng trong chân không, gần đúng — theo bảng của tài liệu; ranh giới các sách ghi khác nhau một chút).
 * Thứ tự từ bước sóng DÀI nhất (vô tuyến) tới NGẮN nhất (gamma).
 */
export const EM_BANDS = [
  { id: 'radio', name: 'Sóng vô tuyến', min: 1, max: 1e4, src: 'Ăng-ten, mạch dao động', use: 'Phát thanh, truyền hình' },
  { id: 'micro', name: 'Vi sóng', min: 1e-3, max: 1, src: 'Ăng-ten, magnetron', use: 'Điện thoại, Wi-Fi, radar, lò vi sóng, vệ tinh' },
  { id: 'ir', name: 'Tia hồng ngoại', min: 760e-9, max: 1e-3, src: 'Mọi vật có nhiệt độ (vật nóng phát mạnh)', use: 'Sưởi, sấy, điều khiển từ xa, camera nhiệt' },
  { id: 'vis', name: 'Ánh sáng nhìn thấy', min: 380e-9, max: 760e-9, src: 'Mặt Trời, đèn', use: 'Chiếu sáng, quang hợp' },
  { id: 'uv', name: 'Tia tử ngoại', min: 10e-9, max: 380e-9, src: 'Mặt Trời, đèn hơi thuỷ ngân, hồ quang', use: 'Diệt khuẩn, kiểm tra tiền giả, tạo vitamin D' },
  { id: 'xray', name: 'Tia X', min: 1e-11, max: 1e-8, src: 'Ống tia X', use: 'Chụp X-quang, soi hành lí, kiểm tra vật đúc' },
  { id: 'gamma', name: 'Tia gamma', min: 1e-14, max: 1e-11, src: 'Hạt nhân phóng xạ, phản ứng hạt nhân', use: 'Xạ trị ung thư, khử trùng dụng cụ' },
];
/** Vùng sóng chứa bước sóng λ (m). Ở chỗ hai vùng chồng nhau (tử ngoại / tia X) chọn vùng bước sóng dài hơn. */
export function bandOf(lambda) {
  for (const b of EM_BANDS) if (lambda >= b.min && lambda <= b.max) return b;
  return lambda > 1e4 ? EM_BANDS[0] : EM_BANDS[EM_BANDS.length - 1];
}
/** Sắp xếp tên vùng theo bước sóng tăng dần (dùng chỉ số trong EM_BANDS: gamma ngắn nhất). */
export const sortByLambda = (ids) => ids.slice().sort((a, b) => EM_BANDS.findIndex((x) => x.id === b) - EM_BANDS.findIndex((x) => x.id === a));

/** Tích có hướng của hai vectơ [x, y, z]. */
export const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** Hướng địa lí → vectơ: Đông +x, Bắc +y, Lên +z (hệ thuận: Đông × Bắc = Lên). */
export const GEO = { 'Đông': [1, 0, 0], 'Tây': [-1, 0, 0], 'Bắc': [0, 1, 0], 'Nam': [0, -1, 0], 'Lên': [0, 0, 1], 'Xuống': [0, 0, -1] };
const geoName = (v) => Object.keys(GEO).find((k) => GEO[k].every((c, i) => Math.abs(c - v[i]) < 1e-9)) || '?';
/** Sóng điện từ: E, B, v tạo tam diện thuận (E × B cùng hướng v) → B = v × E. Nhận và trả tên hướng địa lí. */
export const bFromEV = (E, v) => geoName(cross3(GEO[v], GEO[E]));
/** v = E × B. */
export const vFromEB = (E, B) => geoName(cross3(GEO[E], GEO[B]));
/** E = B × v. */
export const eFromBV = (B, v) => geoName(cross3(GEO[B], GEO[v]));

/* ======================================================================
 * CHƯƠNG 7 — VẬT LÍ HẠT NHÂN VÀ PHÓNG XẠ
 * ====================================================================== */
export const U_MEV = 931.5;            // 1 u·c² (MeV)
export const MEV_J = 1.6e-13;          // 1 MeV (J)
export const U_KG = 1.66054e-27;       // 1 u (kg)
export const MU_P = 1.00728, MU_N = 1.00866, MU_E = 0.00055;   // khối lượng proton, neutron, electron (u)
export const CI_BQ = 3.7e10;           // 1 Ci (Bq)
export const YEAR_S = 3.156e7, DAY_S = 86400, HOUR_S = 3600;

/**
 * Khối lượng HẠT NHÂN (u) — số liệu tham khảo (khối lượng nguyên tử chuẩn trừ khối lượng electron), người dùng duyệt 2026-11-30.
 * D, T, He-4 lấy đúng số của tài liệu. ε tính bằng mp = 1,00728 u, mn = 1,00866 u, 1 u·c² = 931,5 MeV như đề.
 */
export const NUCLIDES = {
  'H-1': { Z: 1, A: 1, m: 1.00728, sym: 'H', name: 'hydrogen' },
  'H-2': { Z: 1, A: 2, m: 2.0136, sym: 'H', name: 'deuterium' },
  'H-3': { Z: 1, A: 3, m: 3.0155, sym: 'H', name: 'tritium' },
  'He-3': { Z: 2, A: 3, m: 3.01493, sym: 'He', name: 'helium' },
  'He-4': { Z: 2, A: 4, m: 4.0015, sym: 'He', name: 'helium' },
  'Li-6': { Z: 3, A: 6, m: 6.01348, sym: 'Li', name: 'lithium' },
  'Li-7': { Z: 3, A: 7, m: 7.01436, sym: 'Li', name: 'lithium' },
  'C-12': { Z: 6, A: 12, m: 11.99671, sym: 'C', name: 'carbon' },
  'N-14': { Z: 7, A: 14, m: 13.99923, sym: 'N', name: 'nitrogen' },
  'O-16': { Z: 8, A: 16, m: 15.99053, sym: 'O', name: 'oxygen' },
  'O-17': { Z: 8, A: 17, m: 16.99474, sym: 'O', name: 'oxygen' },
  'Fe-56': { Z: 26, A: 56, m: 55.92067, sym: 'Fe', name: 'sắt' },
  'Kr-92': { Z: 36, A: 92, m: 91.90640, sym: 'Kr', name: 'krypton' },
  'Ba-141': { Z: 56, A: 141, m: 140.88367, sym: 'Ba', name: 'bari' },
  'Pb-206': { Z: 82, A: 206, m: 205.92945, sym: 'Pb', name: 'chì' },
  'U-235': { Z: 92, A: 235, m: 234.99342, sym: 'U', name: 'urani' },
  'U-238': { Z: 92, A: 238, m: 238.00028, sym: 'U', name: 'urani' },
};
/** Kí hiệu nguyên tố theo Z (đủ cho các trang Chương 7). */
export const ELEMENTS = {
  0: ['n', 'neutron'], 1: ['H', 'hydrogen'], 2: ['He', 'helium'], 3: ['Li', 'lithium'], 4: ['Be', 'beryllium'], 5: ['B', 'boron'], 6: ['C', 'carbon'],
  7: ['N', 'nitrogen'], 8: ['O', 'oxygen'], 9: ['F', 'fluorine'], 10: ['Ne', 'neon'], 11: ['Na', 'sodium'], 12: ['Mg', 'magnesium'],
  13: ['Al', 'aluminium'], 14: ['Si', 'silicon'], 15: ['P', 'phosphorus'], 16: ['S', 'sulfur'], 17: ['Cl', 'chlorine'], 18: ['Ar', 'argon'],
  19: ['K', 'potassium'], 20: ['Ca', 'calcium'], 26: ['Fe', 'sắt'], 27: ['Co', 'cobalt'], 36: ['Kr', 'krypton'], 53: ['I', 'iod'],
  55: ['Cs', 'caesium'], 56: ['Ba', 'bari'], 79: ['Au', 'vàng'], 80: ['Hg', 'thuỷ ngân'], 81: ['Tl', 'thallium'], 82: ['Pb', 'chì'],
  83: ['Bi', 'bismuth'], 84: ['Po', 'polonium'], 85: ['At', 'astatine'], 86: ['Rn', 'radon'], 87: ['Fr', 'francium'], 88: ['Ra', 'radium'],
  89: ['Ac', 'actinium'], 90: ['Th', 'thori'], 91: ['Pa', 'protactinium'], 92: ['U', 'urani'], 94: ['Pu', 'plutoni'],
};
export const symOf = (Z) => (ELEMENTS[Z] ? ELEMENTS[Z][0] : '?');
/** Số neutron N = A − Z. */
export const neutronsOf = (A, Z) => A - Z;
/** Độ hụt khối Δm = Z·mp + (A − Z)·mn − mX (u). */
export const massDefect = (Z, A, mX, mp = MU_P, mn = MU_N) => Z * mp + (A - Z) * mn - mX;
/** Năng lượng liên kết W = Δm·931,5 (MeV). */
export const bindingE = (Z, A, mX, mp, mn) => massDefect(Z, A, mX, mp, mn) * U_MEV;
/** Năng lượng liên kết riêng ε = W/A (MeV/nucleon). */
export const bindingPerA = (Z, A, mX, mp, mn) => bindingE(Z, A, mX, mp, mn) / A;
export const epsOf = (id) => { const n = NUCLIDES[id]; return bindingPerA(n.Z, n.A, n.m); };
export const wOf = (id) => { const n = NUCLIDES[id]; return bindingE(n.Z, n.A, n.m); };
/** Năng lượng phản ứng Q = (Σm trước − Σm sau)·931,5 (MeV); Q > 0 toả, Q < 0 thu. */
export const reactionQ = (before, after) => (before.reduce((s, m) => s + m, 0) - after.reduce((s, m) => s + m, 0)) * U_MEV;
/** Hạt còn thiếu ở vế sau: [{A, Z}] trước, [{A, Z}] sau (đã biết) → {A, Z}. */
export function missingParticle(before, after) {
  const sA = (l) => l.reduce((s, p) => s + p.A, 0), sZ = (l) => l.reduce((s, p) => s + p.Z, 0);
  return { A: sA(before) - sA(after), Z: sZ(before) - sZ(after) };
}
/** Tên hạt nhẹ theo (A, Z). */
export function particleName(A, Z) {
  if (A === 1 && Z === 0) return 'neutron';
  if (A === 1 && Z === 1) return 'proton';
  if (A === 4 && Z === 2) return 'hạt α';
  if (A === 0 && Z === -1) return 'electron (β⁻)';
  if (A === 0 && Z === 1) return 'positron (β⁺)';
  if (A === 0 && Z === 0) return 'photon γ';
  if (A === 2 && Z === 1) return 'deuterium';
  return `${symOf(Z)}-${A}`;
}
/** Số hạt nhân trong m gam chất có khối lượng mol M (g/mol): N = m/M·NA. */
export const nucleiCount = (m, M) => (m / M) * NA;
/** Năng lượng (J) khi m gam nhiên liệu phản ứng hết, mỗi phản ứng toả Q MeV. */
export const fuelEnergyJ = (m, M, Q) => nucleiCount(m, M) * Q * MEV_J;
/** Khối lượng nhiên liệu (kg) nhà máy dùng trong thời gian t (s): P điện (W), hiệu suất H, Q MeV mỗi phân hạch, M g/mol. */
export const fuelMass = (P, H, t, Q = 200, M = 235) => ((P / H) * t) / fuelEnergyJ(1, M, Q) / 1000;
/** Phân rã: biến đổi (A, Z) theo loại tia ('a', 'b-', 'b+', 'g'). */
export function decayStep(kind, { A, Z }) {
  if (kind === 'a') return { A: A - 4, Z: Z - 2 };
  if (kind === 'b-') return { A, Z: Z + 1 };
  if (kind === 'b+') return { A, Z: Z - 1 };
  return { A, Z };
}
/** Chuỗi phân rã α, β⁻ từ (A0, Z0) tới (A1, Z1): số lần α = ΔA/4, số lần β⁻ = Z1 − (Z0 − 2·α). */
export function chainCounts(A0, Z0, A1, Z1) {
  const alpha = (A0 - A1) / 4;
  return { alpha, beta: Z1 - (Z0 - 2 * alpha) };
}
/** Phần còn lại sau thời gian t: 2^(−t/T). */
export const remainFrac = (t, T) => 2 ** (-t / T);
/** Phần đã phân rã: 1 − 2^(−t/T). */
export const decayedFrac = (t, T) => 1 - remainFrac(t, T);
/** Hằng số phóng xạ λ = ln2/T (đơn vị nghịch đảo của T). */
export const decayConst = (T) => Math.LN2 / T;
/** Độ phóng xạ H = λN (Bq) — T tính bằng giây. */
export const activity = (N, Ts) => decayConst(Ts) * N;
/** Độ phóng xạ của m gam chất (M g/mol, T giây). */
export const activityOfMass = (m, M, Ts) => activity(nucleiCount(m, M), Ts);
/** Thời gian để lượng còn lại bằng tỉ lệ r: t = T·log₂(1/r). */
export const ageFrom = (r, T) => T * Math.log2(1 / r);
/** Chu kì bán rã từ thời gian t và tỉ lệ còn lại r. */
export const halfLifeFrom = (t, r) => t / Math.log2(1 / r);
/** Hệ số nhân neutron k = ν·(1 − tỉ lệ rò ra ngoài)·(1 − tỉ lệ bị thanh điều khiển hấp thụ). */
export const kFactor = (nu, leak, absorb) => nu * (1 - leak) * (1 - absorb);
