import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { SourceTextModule, createContext } from "node:vm";

class Element {
  listeners = new Map();
  children = [];
  dataset = {};
  attributes = new Map();
  style = { setProperty() {} };
  classList = { add() {}, remove() {} };
  hidden = false;
  disabled = false;
  captured = new Set();
  constructor(tagName = "div") { this.tagName = tagName; }
  append(...nodes) {
    for (const node of nodes) {
      if (node.parentElement) node.parentElement.children = node.parentElement.children.filter(child => child !== node);
      node.parentElement = this;
      this.children.push(node);
    }
  }
  after(node) { this.afterNode = node; }
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  fire(type, data = {}) {
    const event = { type, target: this, button: 0, pointerId: 1, clientX: 0, clientY: 0,
      preventDefault() { this.prevented = true; },
      stopImmediatePropagation() { this.stopped = true; },
      stopPropagation() { this.stopped = true; }, ...data };
    for (const fn of this.listeners.get(type) || []) { fn(event); if(event.stopped) break; }
    return event;
  }
  click() { this.fire("click"); }
  setAttribute(key, value) { this.attributes.set(key, value); }
  getBoundingClientRect() { return { left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 }; }
  setPointerCapture(id) { this.captured.add(id); }
  hasPointerCapture(id) { return this.captured.has(id); }
  releasePointerCapture(id) { this.captured.delete(id); }
  closest() { return ["button", "input", "summary"].includes(this.tagName) ? this : null; }
  focus() {}
}
const win = new Element(), body = new Element();
const navigation = { next: new Element("button"), previous: new Element("button") };
let pageTurns = 0;
navigation.next.click = navigation.previous.click = () => pageTurns++;
const sandbox = createContext({
  console, performance, setTimeout: () => 1, clearTimeout() {},
  window: win,
  document: { body, createElement: tag => new Element(tag), querySelector: selector =>
    selector === "#btn-next" ? navigation.next : selector === "#btn-prev" ? navigation.previous : null },
});
const base = new URL("../public/native-physics-book/", import.meta.url), modules = new Map();
async function moduleAt(url) {
  if (!modules.has(url.href)) modules.set(url.href, readFile(url, "utf8").then(code =>
    new SourceTextModule(code, { context: sandbox, identifier: url.href })));
  return modules.get(url.href);
}
const link = (specifier, ref) => moduleAt(specifier === "three"
  ? new URL("vendor/three/build/three.module.js", base) : new URL(specifier, ref.identifier));
const runtime = await moduleAt(new URL("model-manipulation.mjs", base));
await runtime.link(link); await runtime.evaluate();
const THREE = (await moduleAt(new URL("vendor/three/build/three.module.js", base))).namespace;
const { createModelPose, applyModelPose, resetModelPose, installModelManipulation } = runtime.namespace;
const supportModule = await moduleAt(new URL("model-support.mjs", base));
await supportModule.link(link); await supportModule.evaluate();
const { physicalBounds, surfaceAdjustment, translatePoseInFrame, manipulationTarget } = supportModule.namespace;
const parent = new THREE.Group(); parent.scale.setScalar(1.3); parent.position.set(2, .4, -1);
const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial());
mesh.position.set(1, 2, .5); parent.add(mesh); parent.updateMatrixWorld(true);
const initial = new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3());
const pose = createModelPose(mesh); applyModelPose(pose);
assert.ok(initial.distanceTo(new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())) < 1e-9, "grabbing keeps the initial pose");
pose.yaw = .9; pose.pitch = .3; pose.scale = 1.6; applyModelPose(pose);
assert.ok(initial.distanceTo(new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())) < 1e-7, "rotation and resizing use the object's center");
pose.offset.set(.5, .4, -.3); applyModelPose(pose);
assert.ok(initial.distanceTo(new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())) > .5);
resetModelPose(pose);
assert.ok(initial.distanceTo(new THREE.Box3().setFromObject(mesh).getCenter(new THREE.Vector3())) < 1e-9, "reset restores the original pose");
assert.deepEqual([...mesh.position], [1, 2, .5], "the animation's local coordinates stay unchanged");

const transformedFrame = new THREE.Group();
transformedFrame.position.set(3,.7,-2); transformedFrame.rotation.set(.15,.5,0); transformedFrame.scale.setScalar(1.4);
const parentRig = new THREE.Group(); parentRig.rotation.y=.4; transformedFrame.add(parentRig);
const supported = new THREE.Mesh(new THREE.BoxGeometry(.8,1,.8),new THREE.MeshBasicMaterial());
supported.position.y=.64; parentRig.add(supported);
const supportedPose=createModelPose(supported), surface={frame:transformedFrame,y:.14,minX:-2.7,maxX:2.7,minZ:-2.1,maxZ:2.1};
supportedPose.offset.set(8,-4,-6); supportedPose.scale=1.7; supportedPose.pitch=.3; applyModelPose(supportedPose);
const correction=surfaceAdjustment(supported,surface,true);
translatePoseInFrame(supportedPose,transformedFrame,correction.delta); applyModelPose(supportedPose);
const correctedBounds=physicalBounds(supported,transformedFrame);
assert.ok(Math.abs(correctedBounds.min.y-.14)<1e-7,"placement uses the support's coordinates even when the book and model are rotated/scaled");
assert.ok(correctedBounds.min.x>=-2.7-1e-7&&correctedBounds.max.x<=2.7+1e-7&&correctedBounds.min.z>=-2.1-1e-7&&correctedBounds.max.z<=2.1+1e-7,"a vessel stays on the supported working area");
const fixedDeck = new THREE.Group(); fixedDeck.userData.readerSupport=true;
const deck = supported.clone(); fixedDeck.add(deck); transformedFrame.add(fixedDeck);
assert.equal(manipulationTarget(deck,transformedFrame),null,"the supporting surface cannot be detached from its models");

for (const subject of ["physics", "chemistry", "biology"]) {
  const group = new THREE.Group(), canvas = new Element("canvas"), wrap = new Element();
  const object = new THREE.Mesh(new THREE.BoxGeometry(1,2,1),new THREE.MeshBasicMaterial());
  object.position.set(.4,1,.2); group.add(object);
  const stage = {ctx:{alive:true,group},canvas,wrap,isOpen:true,controls:{enabled:true,enablePan:true},ui:{controls:new Element()},frames:new Set()};
  const before=object.matrix.clone(); object.updateMatrix(); before.copy(object.matrix);
  const tools=installModelManipulation(stage);
  let value=0;
  canvas.addEventListener("pointermove",event=>{if(event.onHandle)value+=event.clientY;});
  for(const type of ["pointerdown","pointermove","pointerup","wheel","keydown"]) {
    const event=win.fire(type,{target:canvas,clientX:100,clientY:75,deltaY:150,key:"ArrowRight",shiftKey:true});
    assert.ok(!event.stopped,`${subject}: no generic gesture layer takes native experiment events`);
  }
  canvas.fire("pointermove",{onHandle:true,clientY:20});
  assert.equal(value,20,`${subject}: authored experiment handles remain reachable`);
  for(const frame of stage.frames)frame(1/60);
  object.updateMatrix();
  assert.deepEqual([...object.matrix.elements],[...before.elements],`${subject}: swipes, scrolls and keys cannot relocate or resize the model`);
  assert.equal(stage.controls.enablePan,false,`${subject}: camera panning cannot displace the scene`);
  const controlArrow = win.fire("keydown",{target:new Element("button"),key:"ArrowRight"});
  assert.ok(controlArrow.stopped && !controlArrow.prevented,"focused experiment controls keep native arrow behavior without turning pages");
  assert.ok(tools.footer.children.includes(stage.ui.controls),"native parameter controls remain in the dock");
  assert.equal(tools.footer.children.filter(child=>child.tagName==="button").length,0,"no free-movement or scaling buttons are exposed");
  stage.isOpen=false;for(const frame of stage.frames)frame();
  assert.equal(tools.footer.hidden,true,"the dock disappears with the closed book");
}

const pageModule = await moduleAt(new URL("page-drag.mjs",base));
await pageModule.link(link); await pageModule.evaluate();
const paperRoot=new THREE.Group(), pageGroup=new THREE.Group();
const object = new THREE.Mesh(new THREE.SphereGeometry(.4),new THREE.MeshBasicMaterial());
object.position.set(5.5,1,0); pageGroup.add(object); paperRoot.add(pageGroup);
const paperCamera=new THREE.OrthographicCamera(-8,8,6,-6,.1,50);
paperCamera.position.set(0,10,0); paperCamera.up.set(0,0,-1); paperCamera.lookAt(0,0,0); paperCamera.updateMatrixWorld(true);
paperRoot.updateMatrixWorld(true);
const paperWrap=new Element(), leaf=new Element();
let previews=0;
const paperStage={wrap:paperWrap,leaf,canvas:new Element("canvas"),bookRoot:paperRoot,camera:paperCamera,
  ctx:{alive:true,group:pageGroup}, isOpen:true, controls:{enabled:true},
  frames:new Set(),tweens:new Set(),flipSheet:{visible:false,position:{y:0}},
  flipPage(){},setFlip(){},sheetR:{snapshot(){previews++;return{dispose(){}}}},sheetL:{snapshot(){return{repeat:{},offset:{},dispose(){}}}},flipFront:{material:{}},flipBack:{material:{}}};
pageModule.namespace.installPageDrag(paperStage);
const paperPoint=new THREE.Vector3(5.5,0,0).project(paperCamera);
const edge={clientX:(paperPoint.x+1)*400,clientY:(1-paperPoint.y)*300,target:paperStage.canvas};
paperWrap.fire("pointerdown",edge);
assert.equal(previews,0,"a model overlapping the paper edge owns the gesture");
const bare={...edge,clientY:edge.clientY+100};
paperWrap.fire("pointerdown",bare);
assert.equal(previews,1,"blank outer paper can still be deliberately dragged");
win.fire("pointerup",bare);
assert.equal(pageTurns,0,"a bare paper tap cannot turn a page");
console.log("PASS fixed models: gestures cannot translate/resize objects in all three subjects; native experiment handles, controls and deliberate page turns remain available.");
