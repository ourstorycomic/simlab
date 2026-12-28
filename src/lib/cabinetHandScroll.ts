import type { HandState } from "./handTracking";
import { labSign } from "./labGestures";

/** A held V uses palm displacement from its starting position, independent of
 * where the dialog happens to be. Releasing it stops and re-centres the gesture. */
export class CabinetHandScroll {
  private anchor: number | null = null;
  private hand = "";
  private last = 0;
  reset() { this.anchor = null; this.hand = ""; this.last = 0; }
  update(state: HandState, now: number, dt: number) {
    const hand = [state.rightHand, state.leftHand, state].find(h =>
      h?.detected && labSign(h) === "victory" &&
      Number.isFinite(h.lastUpdateTime) && now - h.lastUpdateTime < 450 && now >= h.lastUpdateTime,
    );
    const y = hand?.landmarks[9]?.y ?? hand?.landmarks[0]?.y;
    if (!hand || y == null || !Number.isFinite(y)) { this.reset(); return { active: false, delta: 0 }; }
    const id = hand.handedness;
    if (this.anchor === null || this.hand !== id || now - this.last > 450) {
      this.anchor = y; this.hand = id;
    }
    this.last = now;
    const distance = y - this.anchor;
    const strength = Math.min(1, Math.max(0, Math.abs(distance) - .035) / .13);
    return { active: true, delta: Math.sign(distance) * strength * 620 * Math.max(0, Math.min(.05, dt)) };
  }
}

/** Explicit bounds let the UI distinguish movement from a list endpoint. */
export function cabinetScrollTarget(top: number, height: number, viewport: number, delta: number) {
  const max = Math.max(0, height - viewport);
  return { top: Math.max(0, Math.min(max, top + delta)), atStart: top <= 1, atEnd: top >= max - 1, hasOverflow: max > 1 };
}
