import * as THREE from "three";
import {RoundedBoxGeometry} from "three/addons/geometries/RoundedBoxGeometry.js";

// SimLab's authored apparatus geometry. Existing scene coordinates, scales,
// physical equations, color-coded quantities and moving joints stay intact.
export function createApparatusGeometry(geometry) {
  const p = geometry?.parameters;
  if (!p) return null;
  if (geometry.type === "BoxGeometry") {
    const size = [p.width,p.height,p.depth];
    if (Math.min(...size) < .035 || Math.max(...size) / Math.min(...size) > 35) return null;
    const result = new RoundedBoxGeometry(...size, 2, Math.min(...size) * .16);
    result.userData.simlabApparatus = "machined-housing";
    return result;
  }
  if (geometry.type === "CylinderGeometry" && !p.openEnded && Math.abs((p.thetaLength ?? Math.PI*2) - Math.PI*2) < .001) {
    const rt = p.radiusTop, rb = p.radiusBottom, h = p.height;
    if (Math.min(rt,rb) < .055 || h < .04 || h / Math.min(rt,rb) > 25) return null;
    const b = Math.min(rt,rb,h) * .12;
    // A six-section machined profile, with recessed end faces and chamfered shoulders.
    const result = new THREE.LatheGeometry([
      new THREE.Vector2(0,-h/2),new THREE.Vector2(rb-b,-h/2),
      new THREE.Vector2(rb,-h/2+b),new THREE.Vector2(rt,h/2-b),
      new THREE.Vector2(rt-b,h/2),new THREE.Vector2(0,h/2),
    ], Math.max(16, Math.min(32,p.radialSegments || 24)));
    result.userData.simlabApparatus = "turned-instrument";
    Object.assign(result.parameters, {radiusTop:rt,radiusBottom:rb,height:h});
    return result;
  }
  return null;
}

export function redesignPhysicsApparatus(root) {
  const meshes = [], geometries = new WeakMap();
  root.traverse(object => {if(object.isMesh && !object.userData.simlabDesigned) meshes.push(object);});
  let count = 0;
  for (const mesh of meshes) {
    mesh.userData.simlabDesigned = true;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    // Printed scales, charts, cutaway caps, glass, liquids and field plots are
    // teaching data, so do not remodel or recolor those surfaces.
    if (materials.some(m => !m || m.map || m.opacity < .98 || m.clippingPlanes?.length) ||
        (materials.length > 1 && mesh.geometry.type === "CylinderGeometry") || mesh.geometry.attributes?.position?.usage === THREE.DynamicDrawUsage) continue;
    let geometry = geometries.get(mesh.geometry);
    if (!geometry) {geometry = createApparatusGeometry(mesh.geometry);if (geometry) geometries.set(mesh.geometry,geometry);}
    if (!geometry) continue;
    mesh.geometry = geometry;
    for (const child of mesh.children) if (child.isLineSegments && child.geometry?.type === "EdgesGeometry") child.geometry = new THREE.EdgesGeometry(geometry,35);
    mesh.material = materials.length === 1 ? materials[0].clone() : materials.map(m=>m.clone());
    for (const material of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
      if ("roughness" in material) material.roughness = .38;
      if ("metalness" in material) {
        const hsl = {};material.color.getHSL(hsl);
        material.metalness = hsl.s < .18 ? .42 : .12;
      }
    }
    count++;
  }
  return count;
}

export function installPhysicsDesign(stage) {
  const show = stage.showPage.bind(stage);
  stage.showPage = (options,...args) => show({...options,scene(ctx) {
    const result = options.scene?.(ctx);
    ctx.group.userData.simlabApparatusCount = redesignPhysicsApparatus(ctx.group);
    let late = false;
    ctx.onFrame(() => {
      if (late || !ctx.alive || performance.now() < ctx.readyAt + 1100) return;
      late = true;
      ctx.group.userData.simlabApparatusCount += redesignPhysicsApparatus(ctx.group);
    });
    return result;
  }},...args);
}
