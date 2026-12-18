import { Euler, Vector3 } from "three";
import { HAND_REST_POINTS } from "./handSurface";
import { keepHandAboveTable } from "./handWorkbench";

/** An idle avatar pose, not camera data. It has no gesture/selection authority. */
export function simulatorRestHandPoints(anchor?: Vector3): Vector3[] {
  const rotation = new Euler(-1.15, 0, -.4);
  const offset = anchor || new Vector3(-.55, .055, .57);
  const points = HAND_REST_POINTS.map(point => point.clone().applyEuler(rotation).add(offset));
  keepHandAboveTable(points);
  return points;
}
