import { Euler, Vector3 } from "three";
import { HAND_REST_POINTS, HAND_FINGERS } from "./handSurface";
import { keepHandAboveTable } from "./handWorkbench";

/** An idle avatar pose, not camera data. It has no gesture/selection authority. */
export function simulatorRestHandPoints(anchor?: Vector3): Vector3[] {
  const rotation = new Euler(-1.15, 0, -.4);
  const offset = anchor || new Vector3(-.55, .055, .57);
  const points = HAND_REST_POINTS.map(point => point.clone().applyEuler(rotation).add(offset));
  keepHandAboveTable(points);
  return points;
}

/** The same connected skin as the tracked hand; no extra glove mesh inside the bottle. */
export function simulatorHoldingHandPoints(position: [number,number,number], tilt = 0, pitch = 0) {
  const points = HAND_REST_POINTS.map(point => point.clone());
  for (const ids of HAND_FINGERS.slice(1)) for (let i = 1; i < ids.length; i++) {
    const segment = HAND_REST_POINTS[ids[i]].clone().sub(HAND_REST_POINTS[ids[i - 1]]);
    segment.applyEuler(new Euler(-i * .53, 0, 0));
    points[ids[i]].copy(points[ids[i - 1]]).add(segment);
  }
  points.forEach(point => point.applyEuler(new Euler(pitch, -.45, tilt - .45)).add(new Vector3(position[0] + .055, position[1] + .11, position[2] + .07)));
  keepHandAboveTable(points);
  return points;
}
