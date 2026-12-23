import { fix, fmt } from './vl-core.js';

export { fix, fmt };

export const G10 = 10;

export function accel(F, m) { return F / m; }
export function netForce(m, a) { return m * a; }
export function weight(m, g = G10) { return m * g; }

export function work(F, s, alphaDeg) {
  const A = F * s * Math.cos(alphaDeg * Math.PI / 180);
  return Math.abs(A) < 1e-9 ? 0 : A;
}

export function power(A, t) { return A / t; }
export function powerFv(F, v) { return F * v; }
export function kinetic(m, v) { return m * v ** 2 / 2; }
export function potential(m, h, g = G10) { return m * g * h; }
export function speedFromHeight(h, g = G10) { return Math.sqrt(2 * g * h); }

export function fallState(m, h0, y, g = G10) {
  const v = speedFromHeight(h0 - y, g);
  const Wd = kinetic(m, v);
  const Wt = potential(m, y, g);
  return { v, Wd, Wt, W: Wd + Wt, t: v / g };
}

export function hydroPower(mdot, h, H = 1, g = G10) {
  const Pco = mdot * g * h;
  return { Pco, Pdien: H * Pco, Phao: (1 - H) * Pco };
}

export function efficiency(useful, total) { return useful / total; }
export function omegaFromF(f) { return 2 * Math.PI * f; }
export function omegaFromT(T) { return 2 * Math.PI / T; }
export function omegaFromRpm(n) { return omegaFromF(n / 60); }
export function periodFromOmega(w) { return omegaFromT(w); }

export function circular(r, w) {
  return { v: w * r, a: w ** 2 * r };
}

export function centripetalForce(m, r, w) { return m * circular(r, w).a; }

export function shm(A, w, phi, t) {
  const phase = w * t + phi;
  const x = A * Math.cos(phase);
  const v = -A * w * Math.sin(phase);
  return { x, v: v === 0 ? 0 : v, a: -(w ** 2) * x, phase };
}

export function vmax(A, w) { return A * w; }
export function amax(A, w) { return w ** 2 * A; }
export function ampFromXV(x, v, w) { return Math.hypot(x, v / w); }

export function phaseFromX0(x0, A, rising) {
  const phi = Math.acos(x0 / A);
  return rising && phi !== 0 ? -phi : phi;
}

export function dtFromAngle(dphi, w) { return dphi / w; }
export function dtFromAngleT(dphi, T) { return dphi / (2 * Math.PI) * T; }

export function angleBetween(x1, x2, A) {
  return Math.abs(Math.acos(x2 / A) - Math.acos(x1 / A));
}

export function lampOnFraction(U0, Uth) {
  if (Uth <= 0) return 1;
  if (Uth >= U0) return 0;
  return 2 * Math.acos(Uth / U0) / Math.PI;
}

export function lampOnTime(U0, Uth, T) { return lampOnFraction(U0, Uth) * T; }

export function piTxt(phi) {
  const step = phi / (Math.PI / 12);
  const multiple = Math.round(step);
  if (!Number.isSafeInteger(multiple) || Math.abs(step - multiple) > 1e-9) {
    return fix(phi, 2) + ' rad';
  }
  if (multiple === 0) return '0';
  let numerator = Math.abs(multiple);
  let denominator = 12;
  for (const factor of [3, 2, 2]) {
    if (numerator % factor === 0) {
      numerator /= factor;
      denominator /= factor;
    }
  }
  const sign = multiple < 0 ? '−' : '';
  const coefficient = numerator === 1 ? '' : numerator;
  const fraction = denominator === 1 ? '' : '/' + denominator;
  return sign + coefficient + 'π' + fraction;
}
