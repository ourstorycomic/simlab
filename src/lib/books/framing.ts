import * as THREE from "three";
import { frameApparatus } from "../cameraFraming";
import type { BookSceneKind } from "./catalog";

/** Bounds include full motion and the largest permitted parameter value. */
export function bookSceneBounds(kind: BookSceneKind): THREE.Box3 {
  const extents: Partial<Record<BookSceneKind, [[number, number, number], [number, number, number]]>> = {
    pendulum: [[-1.85, -1.5, -.7], [1.85, 1.75, .7]],
    spring: [[-2.3, -.7, -.8], [2.3, .6, .8]],
    circuit: [[-1.9, -1.5, -.4], [1.9, 1.5, .4]],
    refraction: [[-2.2, -1.8, -.5], [2.2, 1.8, .5]],
    waves: [[-2.85, -.85, -.25], [2.85, .85, .25]],
    gas: [[-1.85, -1.1, -.8], [1.85, 1.1, .8]],
    atom: [[-1.7, -1.7, -.4], [1.7, 1.7, .4]],
    water: [[-2.6, -.75, -.9], [2.6, 1.2, .9]],
    osmosis: [[-2.1, -1.6, -.6], [2.1, 1.6, .6]],
  };
  const [min, max] = extents[kind] || [[-2.1, -1.2, -1.1], [2.1, 1.4, 1.1]];
  return new THREE.Box3(new THREE.Vector3(...min), new THREE.Vector3(...max));
}
export function frameBookScene(kind: BookSceneKind, aspect: number, modelBounds?: THREE.Box3) {
  const elevation = ["plant", "animal", "photosynthesis", "gas"].includes(kind) ? .8 : .22;
  return frameApparatus(modelBounds || bookSceneBounds(kind), aspect, 43, new THREE.Vector3(.05, elevation, 1));
}
