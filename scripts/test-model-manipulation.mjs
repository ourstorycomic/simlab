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

const group = new THREE.Group(), canvas = new Element("canvas"), wrap = new Element();
const camera = new THREE.PerspectiveCamera(45, 800/600, .1, 100);
camera.position.set(0, 3, 7); camera.lookAt(0, .5, 0); camera.updateMatrixWorld(true);
let picked = 0, paused = 0;
const a = new THREE.Group(), b = new THREE.Group();
for (const [g,x] of [[a,-1],[b,1]]) {
  g.position.set(x,.6,0); g.userData.readerMovable = true;
  g.userData.onPick = () => picked++;
  g.userData.pauseForManipulation = () => paused++;
  g.add(new THREE.Mesh(new THREE.SphereGeometry(.4,16,12), new THREE.MeshBasicMaterial()));
  group.add(g);
}
const ctx = { alive: true, readyAt: -10000, group };
const stage = { ctx, canvas, wrap, camera, isOpen:true, controls:{enabled:true}, ui:{controls:new Element()}, frames:new Set() };
const tools = installModelManipulation(stage);
for (const fn of stage.frames) fn();
function position(object) {
  group.updateMatrixWorld(true);
  const p = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3()).project(camera);
  return {clientX:(p.x+1)*400, clientY:(1-p.y)*300};
}
function fire(type, at, props={}) { return win.fire(type,{target:canvas,...at,...props}); }
let start = position(a);
const bStart = b.getWorldPosition(new THREE.Vector3());
fire("pointerdown",start);
assert.equal(stage.modelGesture,true); assert.equal(stage.controls.enabled,false);
assert.ok(canvas.hasPointerCapture(1));
fire("pointermove",{clientX:start.clientX+85,clientY:start.clientY-30});
fire("pointerup",{clientX:start.clientX+85,clientY:start.clientY-30});
assert.equal(picked,0,"dragging never selects a quiz answer");
assert.ok(paused>0,"a manual drag takes over from autoplay");
assert.equal(stage.controls.enabled,true); assert.equal(stage.modelGesture,false);
assert.ok(tools.poses.get(a).offset.length()>.2,"captured pointer moves the actual object");
assert.ok(bStart.distanceTo(b.getWorldPosition(new THREE.Vector3()))<1e-9,"other objects stay where they were");
assert.deepEqual([...a.position],[-1,.6,0],"simulation coordinates are not overwritten");
start = position(b); fire("pointerdown",start); fire("pointerup",start);
assert.equal(picked,1,"a deliberate tap still selects an answer");
fire("pointerdown",start,{shiftKey:true});
fire("pointermove",{clientX:start.clientX+65,clientY:start.clientY+18});
fire("pointerup",{clientX:start.clientX+65,clientY:start.clientY+18});
assert.ok(Math.abs(tools.poses.get(b).yaw)>.5,"Shift drag rotates the selected object");
assert.equal(picked,1);
start = position(b);
const scroll = fire("wheel",start,{deltaY:-90});
assert.ok(scroll.prevented&&scroll.stopped,"object resizing doesn't zoom the entire book");
assert.ok(tools.poses.get(b).scale>1);
const before = tools.poses.get(b).offset.x;
const key = win.fire("keydown",{key:"ArrowRight",target:canvas});
if(!key.stopped) pageTurns++;
assert.equal(pageTurns,0,"moving the selected model with arrows never flips a page");
assert.ok(tools.poses.get(b).offset.x>before);
const fieldKey = win.fire("keydown",{key:"ArrowLeft",target:new Element("input")});
assert.ok(fieldKey.stopped&&!fieldKey.prevented,"sliders keep their arrows without triggering native page navigation");
start = position(b); fire("pointerdown",start); win.fire("blur");
assert.equal(stage.controls.enabled,true); assert.equal(canvas.hasPointerCapture(1),false);
assert.equal(stage.modelGesture,false,"blur releases a captured model");

// Handles are movable in the default mode; experiment mode explicitly hands
// their native parameter gestures back to the lesson rather than swallowing it.
b.userData.activityParameterHandle = true;
start = position(b);
fire("pointerdown",start); fire("pointermove",{clientX:start.clientX+25,clientY:start.clientY-15});
fire("pointerup",{clientX:start.clientX+25,clientY:start.clientY-15});
assert.ok(tools.poses.get(b).offset.length() > .01, "a parameter handle can also be picked up as an object");
const toolbar = tools.footer.children[0];
const descendants = node => [node, ...node.children.flatMap(descendants)];
const button = text => descendants(toolbar).find(node => node.tagName === "button" && node.textContent === text);
assert.ok(!toolbar.children.includes(button("Cả mô hình")), "advanced selection and scale controls do not squeeze the mobile primary row");
button("Thử nghiệm").click();
const passed = fire("pointerdown",position(b));
assert.ok(!passed.stopped && !stage.modelGesture, "experiment mode leaves native lesson drag handlers reachable");
button("Cầm vật").click();
const alt = fire("pointerdown",position(b),{altKey:true});
assert.ok(!alt.stopped, "Alt also exposes parameter gestures without a mode change");
const rig = new THREE.Group(); group.add(rig);
rig.attach(a.parent.userData.readerManipulation ? a.parent : a);
rig.attach(b.parent.userData.readerManipulation ? b.parent : b);
group.userData.readerSceneRig = rig;
button("Cả mô hình").click();
start = position(b); fire("pointerdown",start);
fire("pointermove",{clientX:start.clientX+40,clientY:start.clientY-10});
fire("pointerup",{clientX:start.clientX+40,clientY:start.clientY-10});
assert.ok(tools.poses.get(rig).offset.length() > .01, "whole-model selection moves the assembly even when grabbing a nested child");
assert.equal(picked,1,"whole-model movement never triggers a nested quiz option");
button("Cầm vật").click();
const sprite = new THREE.Sprite(new THREE.SpriteMaterial()); sprite.scale.setScalar(.4);
const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.3,0,0),new THREE.Vector3(.3,0,0)]),new THREE.LineBasicMaterial());
const points = new THREE.Points(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3()]),new THREE.PointsMaterial({size:.15}));
for (const [index,object] of [sprite,line,points].entries()) {
  object.position.set((index-1)*2.5,3.2,0); object.userData.readerMovable = true; group.add(object);
  start = position(object); fire("pointerdown",start);
  fire("pointermove",{clientX:start.clientX+20,clientY:start.clientY-10});
  fire("pointerup",{clientX:start.clientX+20,clientY:start.clientY-10});
  assert.ok(tools.poses.get(object)?.offset.length() > .01, `${object.type}: non-mesh teaching objects can be dragged too`);
}

// A physical vessel is one assembly, including its contents. It may be held
// above its support while dragging, but releasing it must put it down upright.
const vessel = new THREE.Group();
Object.assign(vessel.userData, { readerMovable: true, readerAssembly: true, readerGrounded: true });
vessel.position.set(0, .14, 2);
const glass = new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,.8,16),new THREE.MeshBasicMaterial());
glass.position.y = .4;
const grain = new THREE.Mesh(new THREE.SphereGeometry(.04),new THREE.MeshBasicMaterial()); grain.position.set(.1,.2,0);
vessel.add(glass,grain); group.add(vessel);
group.userData.readerSurface = { frame: group, y: .14, minX:-3,maxX:3,minZ:-3,maxZ:3 };
start = position(glass); fire("pointerdown",start);
fire("pointermove",{clientX:start.clientX+20,clientY:start.clientY-100});
const held = tools.poses.get(vessel);
assert.ok(held?.offset.y > .2, "a supported vessel can still be lifted while held");
assert.deepEqual([...grain.position],[.1,.2,0], "the grain retains its vessel-local position");
fire("pointerup",{clientX:start.clientX+20,clientY:start.clientY-100});
for(let i=0;i<120;i++)for(const frame of stage.frames)frame(1/60);
assert.ok(Math.abs(physicalBounds(vessel,group).min.y-.14)<1e-7,"release lands the vessel on its actual support instead of leaving it suspended");
assert.equal(held.pitch,0);
const landed = physicalBounds(vessel,group).min.y;
start=position(glass); fire("pointerdown",start,{shiftKey:true});
fire("pointermove",{clientX:start.clientX+60,clientY:start.clientY+35});
fire("pointerup",{clientX:start.clientX+60,clientY:start.clientY+35});
for(let i=0;i<120;i++)for(const frame of stage.frames)frame(1/60);
assert.equal(held.pitch,0,"a released vessel settles upright after inspection");
assert.ok(Math.abs(physicalBounds(vessel,group).min.y-landed)<1e-7);

group.userData.readerPreferredMode = "experiment";
stage.ctx = { ...ctx };
for (const fn of stage.frames) fn(1/60);
assert.ok(!fire("pointerdown", position(glass)).stopped, "Biology opens in direct experiment mode, leaving its native handles reachable");
button("Cầm vật").click();
assert.ok(fire("pointerdown", position(glass)).stopped, "learners can still explicitly pick up the complete model");
fire("pointerup", position(glass));

stage.ctx = null; for(const fn of stage.frames)fn();
assert.equal(tools.poses.size,0,"page changes discard old selections");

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
console.log("PASS model manipulation: centered poses, atomic vessels/contents, pointer lift/release onto support, upright landing, transformed-frame bounds, fixed work surfaces, tap/drag and page navigation isolation.");
