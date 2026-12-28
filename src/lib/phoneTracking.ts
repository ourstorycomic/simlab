import { Vector3, type Quaternion } from "three";
import type { Position3 } from "./phoneControl";

export const PHONE_MARKER_ID = 37;
export interface MarkerSample {
  x: number;
  y: number;
  roll: number;
  area: number;
  at: number;
}
export function markerSample(
  corners: { x: number; y: number }[],
  width: number,
  height: number,
  at: number,
): MarkerSample | null {
  if (
    corners.length !== 4 ||
    width <= 0 ||
    height <= 0 ||
    corners.some((p) => !Number.isFinite(p.x) || !Number.isFinite(p.y))
  )
    return null;
  const area =
    Math.abs(
      corners.reduce((sum, p, i) => {
        const q = corners[(i + 1) % 4];
        return sum + p.x * q.y - q.x * p.y;
      }, 0),
    ) /
    2 /
    width /
    height;
  if (area < 0.003 || area > 0.8) return null;
  const center = corners.reduce(
    (s, p) => ({ x: s.x + p.x / 4, y: s.y + p.y / 4 }),
    { x: 0, y: 0 },
  );
  return {
    x: 1 - center.x / width,
    y: center.y / height,
    roll:
      (-Math.atan2(corners[1].y - corners[0].y, corners[1].x - corners[0].x) *
        180) /
      Math.PI,
    area,
    at,
  };
}
const clamp = (v: number, min: number, max: number) =>
  Math.max(min, Math.min(max, v));
/** A visible phone marker controls translation and roll; lost markers freeze the held pose. */
export class PhoneMarkerTracker {
  private sample: MarkerSample | null = null;
  private baseline: MarkerSample | null = null;
  private epoch = "";
  private anchor: Position3 = [0,0,0];
  private interrupted=false;
  private lift=.16;
  observe(sample: MarkerSample) {
    if(Object.values(sample).some(v=>!Number.isFinite(v)) || (this.sample&&sample.at<this.sample.at))return;
    this.sample = sample;
  }
  reset() { this.baseline=null;this.interrupted=false;this.lift=.16; }
  clear() { this.reset();this.sample=null;this.epoch=""; }
  fresh(now = performance.now()) {
    return !!this.sample && now >= this.sample.at && now - this.sample.at < 450;
  }
  pose(rest: Position3, epoch: string, now = performance.now()) {
    if (!this.fresh(now)){if(this.baseline)this.interrupted=true;return null;}
    if(epoch!==this.epoch){this.epoch=epoch;this.baseline=null;this.interrupted=false;this.lift=.16;}
    if(this.interrupted){this.baseline=null;this.interrupted=false;this.lift=0;}
    const sample=this.sample!;
    if(!this.baseline){this.baseline={...sample};this.anchor=[...rest];}
    const base=this.baseline;
    const roll=((((sample.roll-base.roll+180)%360)+360)%360)-180;
    return {
      position: [
        clamp(this.anchor[0]+(sample.x-base.x)*1.8,-.78,.78),
        clamp(this.anchor[1]+this.lift+(base.y-sample.y)*1.45,-.03,.75),
        this.anchor[2], // apparent marker size changes when tilted; it must not push the bottle away from the cup
      ] as Position3,
      tilt: -clamp(roll,-75,75)*Math.PI/180,
      pitch: 0,
    };
  }
}
export const phoneMarkerTracker = new PhoneMarkerTracker();

type CameraHand = { landmarks: { x: number; y: number; z: number }[]; handedness: string; detected: boolean };
interface PalmSample { x: number; y: number; at: number; side: string; size: number }

/** Camera-relative palm translation. Phone orientation, not finger gestures, controls tilt.
 * Lock a hand until reset: another hand must never take over a held chemical bottle.
 * Each press establishes a new anchor, so releasing/regripping works like a clutch.
 */
export class PhoneHandTracker {
  private sample: PalmSample | null = null;
  private baseline: PalmSample | null = null;
  private anchor: Position3 = [0, 0, 0];
  private side = "";
  private epoch = "";
  private interrupted = false;
  private lift = .16;
  observe(hands: CameraHand[], at: number) {
    const candidates = hands.flatMap(hand => {
      const p = hand.landmarks;
      if (!hand.detected || p.length !== 21 || p.some(v => !Number.isFinite(v.x) || !Number.isFinite(v.y))) return [];
      // Wrist and knuckles remain more stable than fingertips around a phone.
      const center = [0, 5, 9, 13, 17].reduce((s, i) => ({ x: s.x + p[i].x / 5, y: s.y + p[i].y / 5 }), { x: 0, y: 0 });
      const size = Math.hypot(p[0].x - p[9].x, p[0].y - p[9].y);
      return size < .025 || size > .7 ? [] : [{ x: 1 - center.x, y: center.y, at, side: hand.handedness, size }];
    });
    const next = this.side ? candidates.find(p => p.side === this.side) : candidates.sort((a,b) => b.size - a.size)[0];
    if (!next) return;
    const previous = this.sample;
    if (previous && this.fresh(at)) {
      const dt = (at - previous.at) / 1000;
      if (dt <= 0 || Math.hypot(next.x - previous.x, next.y - previous.y) > .10 + dt * 2) return;
      const blend = 1 - Math.exp(-dt / .045);
      next.x = previous.x + (next.x - previous.x) * blend;
      next.y = previous.y + (next.y - previous.y) * blend;
    }
    this.side = next.side;
    this.sample = next;
  }
  fresh(now = performance.now()) {
    return !!this.sample && now >= this.sample.at && now - this.sample.at < 450;
  }
  currentHand() { return this.side; }
  reset() { this.baseline = null; this.side = ""; this.interrupted = false; this.lift=.16; }
  clear() { this.reset(); this.sample = null; this.epoch = ""; }
  pose(rest: Position3, epoch: string, now = performance.now()) {
    if (!this.fresh(now)) { if (this.baseline) this.interrupted = true; return null; }
    // Freeze when occluded. On return, re-anchor at the current vessel rather
    // than locking forever or applying the accumulated hidden hand movement.
    if (this.interrupted) { this.baseline=null;this.lift=0;this.interrupted=false; }
    if (this.epoch !== epoch) { this.epoch = epoch; this.baseline = null; }
    if (!this.baseline) { this.baseline = { ...this.sample! }; this.anchor = [...rest]; }
    return {
      position: [
        clamp(this.anchor[0] + (this.sample!.x - this.baseline.x) * 2, -.78, .78),
        clamp(this.anchor[1] + this.lift + (this.baseline.y - this.sample!.y) * 1.65, -.03, .78),
        this.anchor[2], // monocular hand size does not reliably measure depth
      ] as Position3,
      tilt: 0, pitch: 0,
    };
  }
}
export const phoneHandTracker = new PhoneHandTracker();

/** Short relative IMU estimate with stationary velocity reset. It is not absolute position tracking. */
export class ShortMotionEstimate {
  private velocity = new Vector3();
  private position = new Vector3();
  private still = 0;
  reset() {
    this.velocity.set(0, 0, 0);
    this.position.set(0, 0, 0);
    this.still = 0;
  }
  update(
    acceleration: { x: number; y: number; z: number },
    orientation: Quaternion,
    baseline: Quaternion,
    dt: number,
  ) {
    if (
      !Object.values(acceleration).every(Number.isFinite) ||
      dt <= 0 ||
      dt > 0.1
    ) {
      this.velocity.set(0, 0, 0);
      return this.value();
    }
    const world = new Vector3(
      acceleration.x,
      acceleration.y,
      acceleration.z,
    ).applyQuaternion(orientation);
    const right = new Vector3(1, 0, 0).applyQuaternion(baseline);
    right.z = 0;
    right.normalize();
    const input = new Vector3(world.dot(right), world.z, 0);
    if (input.length() < 0.22) {
      this.still += dt;
      if (this.still > 0.12) this.velocity.set(0, 0, 0);
    } else {
      this.still = 0;
      this.velocity.addScaledVector(input, dt);
    }
    this.velocity.clampLength(0, 0.7);
    this.position.addScaledVector(this.velocity, dt);
    this.position.x = clamp(this.position.x, -0.4, 0.4);
    this.position.y = clamp(this.position.y, -0.2, 0.55);
    return this.value();
  }
  value() {
    return { x: this.position.x, y: this.position.y, z: 0 };
  }
}
