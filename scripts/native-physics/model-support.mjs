import * as THREE from "three";

const benchKinds = new Set(["filtration", "suspension", "settling", "copper-state-quiz", "burette", "mole-cylinders", "ph-wells", "metal-comparison", "u-tube", "leaf-chamber", "limiting-light", "carbon-tracer", "diaphragm"]);
const mountedKinds = new Set(["filtration", "suspension", "burette", "mole-cylinders", "ph-wells", "u-tube", "leaf-chamber", "limiting-light", "carbon-tracer", "diaphragm"]);
export const isBenchActivity = kind => benchKinds.has(kind);
export const isMountedActivity = kind => mountedKinds.has(kind);

export function createWorkSurface(frame, add) {
  const surface = new THREE.Group();
  surface.name = "Mặt đỡ thí nghiệm";
  surface.userData.readerSupport = true;
  const geometry = new THREE.BoxGeometry(5.4, .14, 4.2);
  const deck = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xdfe5dc, roughness: .9 }));
  deck.position.y = .07;
  deck.receiveShadow = true;
  surface.add(deck);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: 0x9fae9f, transparent: true, opacity: .65 }));
  edges.position.copy(deck.position);
  surface.add(edges);
  add(surface);
  return { frame, y: .14, minX: -2.7, maxX: 2.7, minZ: -2.1, maxZ: 2.1 };
}

/** A complete vessel/rig owns its contents; picking a part still keeps its tap action. */
export function manipulationTarget(object, page) {
  let pick = null, movable = null, assembly = null;
  for (let p = object; p && p !== page; p = p.parent) {
    if (p.userData.readerSupport) return null;
    if (!pick && p.userData.onPick) pick = p;
    if (!movable && p.userData.readerManipulation) movable = p.userData.readerTarget;
    if (!movable && p.userData.readerMovable) movable = p;
    if (p.userData.readerAssembly && p.userData.readerMovable !== false) assembly = p;
  }
  const target = assembly || movable || pick;
  return target ? { object: target, pick } : null;
}

/** Bounds of physical geometry, excluding labels and invisible hit proxies. */
export function physicalBounds(object, frame) {
  object.updateWorldMatrix(true, true);
  frame.updateWorldMatrix(true, false);
  const result = new THREE.Box3(), inverse = frame.matrixWorld.clone().invert(), matrix = new THREE.Matrix4(), box = new THREE.Box3();
  object.traverse(child => {
    if (!child.isMesh || !child.geometry) return;
    for (let p = child; p && p !== object.parent; p = p.parent)
      if (!p.visible || p.userData.readerAnnotation || p.userData.noFit || p.userData.readerSupport) return;
    if (!child.geometry.boundingBox) child.geometry.computeBoundingBox();
    matrix.multiplyMatrices(inverse, child.matrixWorld);
    box.copy(child.geometry.boundingBox).applyMatrix4(matrix);
    result.union(box);
  });
  return result;
}

export function surfaceAdjustment(object, support, place = false) {
  const bounds = physicalBounds(object, support.frame), delta = new THREE.Vector3();
  if (bounds.isEmpty()) return { delta, clearance: 0 };
  const fit = (low, high, min, max) => high - low > max - min
    ? (min + max - low - high) / 2 : Math.max(min - low, Math.min(0, max - high));
  delta.x = fit(bounds.min.x, bounds.max.x, support.minX, support.maxX);
  delta.z = fit(bounds.min.z, bounds.max.z, support.minZ, support.maxZ);
  delta.y = place ? support.y - bounds.min.y : Math.max(0, support.y - bounds.min.y);
  return { delta, clearance: Math.max(0, bounds.min.y + delta.y - support.y) };
}

export function translatePoseInFrame(pose, frame, delta) {
  const parent = pose.wrapper.parent;
  const origin = parent.worldToLocal(frame.localToWorld(new THREE.Vector3()));
  const end = parent.worldToLocal(frame.localToWorld(delta.clone()));
  pose.offset.add(end.sub(origin));
}
