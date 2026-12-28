import assert from "node:assert/strict";
import * as THREE from "three";
import {installReaderFreelook} from "./native-physics/reader-freelook.mjs";
const events = new Map(), clicks = new Map();
globalThis.window = {addEventListener: (type, callback) => clicks.set(type, callback)};
const originalTween = {};
const stage = {
  isOpen:true,ctx:{},tweens:new Set([originalTween]),camTween:originalTween,
  camera:new THREE.PerspectiveCamera(),
  controls:{target:new THREE.Vector3(),addEventListener:(type,callback)=>events.set(type,callback)},
  viewName:"book",fits:0,
  moveCamera(position,target){this.camera.position.copy(position);this.controls.target.copy(target);},
  setView(name){this.viewName=name;this.moveCamera(new THREE.Vector3(0,12,8),new THREE.Vector3());},
  showPage(){this.setView("book");this.moveCamera(new THREE.Vector3(3,3,3),new THREE.Vector3());this.refitSoon();return {alive:true};},
  refitSoon(){this.fits++;},
};
const control = installReaderFreelook(stage);
stage.camera.position.set(5,8,-4);stage.controls.target.set(1,2,3);
const before = stage.camera.position.clone(), target = stage.controls.target.clone();
stage.showPage();
assert.deepEqual(stage.camera.position,before);assert.deepEqual(stage.controls.target,target);
assert.equal(stage.fits,0);assert.equal(stage.tweens.has(originalTween),false);
events.get("start")();assert.equal(control.manual,true);
stage.setView("model");stage.moveCamera(new THREE.Vector3(),new THREE.Vector3());stage.refitSoon();
assert.deepEqual(stage.camera.position,before);assert.deepEqual(stage.controls.target,target);
for(let page=0;page<95;page++)stage.showPage();
assert.deepEqual(stage.camera.position,before);assert.equal(stage.viewName,"book");
stage.requestReaderView("model");assert.equal(control.manual,false);assert.equal(stage.viewName,"model");assert.notDeepEqual(stage.camera.position,before);
stage.camTween={};stage.tweens.add(stage.camTween);events.get("start")();assert.equal(stage.camTween,null);assert.equal(stage.tweens.size,0);
clicks.get("click")({target:{closest:()=>true}});stage.setView("text");assert.equal(stage.viewName,"text");
console.log("PASS freelook: all 95 page changes preserve camera and target; gestures cancel camera tweens/refits; only explicit view commands can recenter");
