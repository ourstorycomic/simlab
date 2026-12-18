import { stepPendulum } from "./physics";

export interface PendulumMotion { angle: number; velocity: number }
export interface PendulumParameters { length: number; mass: number; gravity: number; friction: number }

export function advancePendulum(motion: PendulumMotion, parameters: PendulumParameters, elapsed: number) {
  let next = motion, left = Math.min(1, Math.max(0, elapsed));
  while (left > 1e-9) {
    const dt = Math.min(.05, left);
    next = stepPendulum(next.angle, next.velocity, parameters.length, parameters.gravity, parameters.friction, dt);
    left -= dt;
  }
  return next;
}

/** Fit the illustration in CSS pixels; force labels and the bob keep readable sizes. */
export function pendulumLayout(width: number, height: number) {
  const w = Math.max(240, width), h = Math.max(180, height);
  return { width: w, height: h, cx: w / 2, cy: 34, rope: Math.max(35, Math.min(h - 112, w / 2 - 65)) };
}
export function pendulumFrame(motion: PendulumMotion, parameters: PendulumParameters, layout: ReturnType<typeof pendulumLayout>) {
  const { length, mass, gravity } = parameters;
  const tension = Math.max(0, mass * (gravity * Math.cos(motion.angle) + length * motion.velocity ** 2));
  const x = layout.cx + layout.rope * Math.sin(motion.angle), y = layout.cy + layout.rope * Math.cos(motion.angle);
  const forceLength = Math.min(65, tension * 2);
  return { x, y, radius: 13 + Math.sqrt(mass) * 4, tension,
    tensionX: x - Math.sin(motion.angle) * forceLength, tensionY: y - Math.cos(motion.angle) * forceLength,
    labelX: Math.max(20, Math.min(layout.width - 112, x + 13)) };
}
export function pendulumDragAngle(x: number, y: number, layout: ReturnType<typeof pendulumLayout>) {
  return Math.min(90, Math.max(-90, Math.atan2(x - layout.cx, y - layout.cy) * 180 / Math.PI));
}

/** Readout updates must not consume the animation's frame budget. */
export class PhysicsReadoutClock {
  private last = -Infinity;
  due(now: number) {
    if (now < this.last || now - this.last >= 100 - 1e-6) { this.last = now; return true; }
    return false;
  }
}
