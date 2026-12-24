import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createContext, SourceTextModule } from "node:vm";

const base = new URL("../public/native-physics-book/", import.meta.url);
const scope = createContext({ console, performance: { now: () => 20000 } });
const modules = new Map();
async function moduleAt(url) {
  if (!modules.has(url.href)) modules.set(url.href, readFile(url, "utf8").then(code => new SourceTextModule(code, { context: scope, identifier: url.href })));
  return modules.get(url.href);
}
const link = (name, ref) => moduleAt(name === "three" ? new URL("vendor/three/build/three.module.js", base) : new URL(name, ref.identifier));
const motion = await moduleAt(new URL("model-motion.mjs", base));
await motion.link(link); await motion.evaluate();
const THREE = (await moduleAt(new URL("vendor/three/build/three.module.js", base))).namespace;
const { motionProfile, presentationPose, installModelMotion } = motion.namespace;
const profiles = new Set(Array.from({ length: 40 }, (_, i) => motionProfile(`page-${i}`)));
profiles.add(motionProfile("atom"));
assert.equal(profiles.size, 5, "five distinct presentation motions are assigned consistently");
for (const profile of profiles) for (const time of [0, .5, 1, 10, 300]) {
  const pose = presentationPose(profile, time);
  assert.ok(Object.values(pose).every(Number.isFinite));
  assert.ok(pose.y >= 0, "presentation never sinks through the paper");
}

let ctx, captionGroup;
const stage = {
  keepCaptionClear(group) { captionGroup = group; },
  showPage(page) {
    ctx = { group: new THREE.Group(), alive: true, readyAt: 0, frames: [],
      add(object, { parent } = {}) { (parent || this.group).add(object); return object; },
      onFrame(fn) { this.frames.push(fn); } };
    page.scene(ctx); this.keepCaptionClear(ctx.group); return ctx;
  },
};
installModelMotion(stage);
const original = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), new THREE.MeshBasicMaterial());
original.position.set(2, 1, 0);
const raw = original.clone(); raw.position.x = -2;
const localPosition = original.position.clone();
stage.showPage({ caption: "atom", scene(page) { page.add(original); page.group.add(raw); } });
const rig = ctx.group.userData.readerSceneRig;
assert.equal(captionGroup, rig, "native caption spacing sees the actual objects after wrapping");
assert.equal(original.parent, rig); assert.equal(raw.parent, rig, "legacy raw group.add also joins the movable presentation");
assert.ok(original.userData.readerMovable && raw.userData.readerMovable, "individual legacy apparatus stays directly grabbable too");
assert.equal(rig.userData.readerMovable, true);
const state = ctx.group.userData.presentation, tick = () => ctx.frames.forEach(fn => fn(1/60));
const initial = original.getWorldPosition(new THREE.Vector3());
for (let i = 0; i < 120; i++) tick();
assert.ok(original.getWorldPosition(new THREE.Vector3()).distanceTo(initial) > .1, "real model geometry moves without a Play action");
assert.deepEqual([...original.position], [...localPosition], "scientific local coordinates remain intact");
const time = state.time, position = rig.parent.position.clone();
ctx.group.userData.pausePresentation();
for (let i = 0; i < 60; i++) tick();
assert.equal(state.time, time); assert.ok(rig.parent.position.equals(position), "grabbing freezes the current pose without a snap");
ctx.group.userData.resumePresentation(); tick(); assert.ok(state.time > time);
const previousTime = state.time;
ctx.group.visible = false; tick(); assert.equal(state.time, previousTime);
ctx.group.visible = true; stage.flipToken = Symbol(); tick(); assert.equal(state.time, previousTime);
stage.flipToken = null;
const grabbed = new THREE.Group(); rig.add(grabbed); grabbed.add(raw);
ctx.group.remove(raw); assert.equal(raw.parent, null, "legacy rebuilds release an original child even after it gains a manipulation pivot");
const late = original.clone(); late.position.x = 5; ctx.add(late); tick();
assert.equal(late.parent, rig, "late-loading models participate too");
assert.ok(rig.parent.matrix.elements.every(Number.isFinite));
ctx.alive = false; const stopped = state.time; tick(); assert.equal(state.time, stopped);
console.log("PASS automatic model presentation: five motions, actual geometry movement, unchanged simulation coordinates, raw/async scene additions, caption layout, drag takeover/resume and page lifecycle.");
