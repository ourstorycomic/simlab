import assert from "node:assert/strict";
import * as THREE from "three";
import {createApparatusGeometry,redesignPhysicsApparatus} from "./native-physics/physics-design.mjs";
for(const original of [new THREE.BoxGeometry(2,.5,1),new THREE.CylinderGeometry(.4,.5,1,24)]) {
  const result=createApparatusGeometry(original);assert.ok(result);
  original.computeBoundingBox();result.computeBoundingBox();
  const a=original.boundingBox.getSize(new THREE.Vector3()),b=result.boundingBox.getSize(new THREE.Vector3());
  assert.ok(a.distanceTo(b)<1e-5,"apparatus dimensions and measurement scale are preserved");
  assert.notEqual(original.type,result.type,"authored silhouette must change geometry, not only material color");
  for(const n of result.attributes.position.array)assert.ok(Number.isFinite(n));
  assert.ok(result.attributes.position.count<2000);
}
assert.equal(createApparatusGeometry(new THREE.BoxGeometry(2,.001,2)),null,"printed sheet stays flat");
assert.equal(createApparatusGeometry(new THREE.CylinderGeometry(.4,.4,1,24,1,true)),null,"glass cutaway/open vessels stay open");
const root=new THREE.Group(),joint=new THREE.Group();root.add(joint);
const body=new THREE.Mesh(new THREE.BoxGeometry(1,.3,.5),new THREE.MeshStandardMaterial({color:0xc9342d}));
body.position.set(1,2,3);body.rotation.z=.2;joint.add(body);const originalMaterial=body.material;
const glass=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1),new THREE.MeshStandardMaterial({transparent:true,opacity:.2}));joint.add(glass);const glassGeometry=glass.geometry;
const chart=new THREE.Mesh(new THREE.BoxGeometry(1,.3,.5),new THREE.MeshStandardMaterial({map:new THREE.Texture()}));joint.add(chart);const chartGeometry=chart.geometry;
const before=body.position.clone(),rotation=body.quaternion.clone();
assert.equal(redesignPhysicsApparatus(root),1);assert.deepEqual(body.position,before);assert.ok(body.quaternion.equals(rotation));assert.equal(body.parent,joint);
assert.equal(body.material.color.getHex(),originalMaterial.color.getHex(),"polarity/temperature colors stay meaningful");
assert.equal(glass.geometry,glassGeometry);assert.equal(chart.geometry,chartGeometry);assert.equal(redesignPhysicsApparatus(root),0);
joint.rotation.y=1;assert.equal(body.parent,joint,"native animated joints still move the redesigned housing");
console.log("PASS SimLab apparatus geometry: new chamfered housings/turned bodies, same dimensions, scientific colors, printed scales, cutaways, animation hierarchy and bounded vertex counts");
