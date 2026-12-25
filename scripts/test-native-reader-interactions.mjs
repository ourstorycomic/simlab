import assert from "node:assert/strict";
import {
  installReaderInteractions,
  splitRatio,
} from "../public/native-physics-book/reader-interactions.mjs";
import {
  installControlDock,
  partitionControls,
} from "../public/native-physics-book/reader-control-dock.mjs";

// Exercise pointer capture, frame batching and cancellation without a GPU.
class Element {
  listeners = new Map();
  attributes = new Map();
  children = [];
  hidden = false;
  open = false;
  isConnected = true;
  captured = new Set();
  classes = new Set();
  classList = {
    add: (x) => this.classes.add(x),
    remove: (x) => this.classes.delete(x),
    contains: (x) =>
      this.classes.has(x) || this.className?.split(" ").includes(x),
  };
  style = {
    values: new Map(),
    setProperty: (k, v) => this.style.values.set(k, v),
  };
  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(fn);
  }
  fire(type, data = {}) {
    const event = {
      target: this,
      button: 0,
      pointerId: 1,
      clientX: 0,
      clientY: 0,
      preventDefault() {},
      stopImmediatePropagation() {},
      ...data,
    };
    for (const fn of this.listeners.get(type) || []) fn(event);
  }
  dispatchEvent(event) {
    this.fire(event.type);
  }
  setAttribute(k, v) {
    this.attributes.set(k, v);
  }
  setPointerCapture(id) {
    this.captured.add(id);
  }
  hasPointerCapture(id) {
    return this.captured.has(id);
  }
  releasePointerCapture(id) {
    this.captured.delete(id);
  }
  cloneNode() {
    return new Element();
  }
  replaceWith(node) {
    this.replacement = node;
  }
  append(...nodes) {
    for (const node of nodes) {
      if (node.parentElement)
        node.parentElement.children = node.parentElement.children.filter(
          (child) => child !== node,
        );
      node.parentElement = this;
    }
    this.children.push(...nodes);
  }
  get firstElementChild() {
    return this.children[0] || null;
  }
  replaceChildren(...nodes) {
    this.children = [];
    this.append(...nodes);
  }
  matches() {
    return false;
  }
  querySelector(selector) {
    return this.children.find((child) => child.tagName === selector) || null;
  }
  after(node) {
    this.next = node;
  }
  set innerHTML(value) {
    this.html = value;
    this.lastElementChild = new Element();
  }
}
const body = new Element(),
  win = new Element(),
  old = new Element(),
  controls = new Element(),
  status = new Element(),
  info = new Element();
info.hidden = true;
info.parentElement = new Element();
const wrap = new Element();
wrap.querySelector = () => old;
globalThis.document = { body, createElement: () => new Element() };
globalThis.window = win;
globalThis.innerWidth = 375;
globalThis.innerHeight = 600;
const storage = new Map();
globalThis.localStorage = {
  getItem: (k) => storage.get(k) ?? null,
  setItem: (k, v) => storage.set(k, v),
};
let id = 0;
const frames = new Map();
globalThis.requestAnimationFrame = (fn) => {
  frames.set(++id, fn);
  return id;
};
globalThis.cancelAnimationFrame = (id) => frames.delete(id);
const paint = () => {
  const batch = [...frames.values()];
  frames.clear();
  batch.forEach((fn) => fn());
};
let cameraResets = 0;
const stage = {
  wrap,
  ui: { controls, status, info },
  splitK: {},
  controls: { enabled: true },
  flat: true,
  wide: false,
  statusOn: true,
  viewName: "model",
  setView() {
    cameraResets++;
  },
  applyLayout() {},
};
installReaderInteractions(stage);
const handle = old.replacement,
  observations = wrap.next;
assert.equal(body.style.values.get("--stage-h"), "360px");
assert.equal(
  observations.open,
  false,
  "observations start compact instead of covering the model",
);
assert.deepEqual(
  observations.lastElementChild.children,
  [status, info],
  "live native nodes, not duplicate content",
);
handle.fire("pointerdown", { clientY: 360 });
handle.fire("pointermove", { clientY: 390 });
handle.fire("pointermove", { clientY: 420 });
assert.equal(
  frames.size,
  1,
  "multiple moves produce only one layout per frame",
);
stage.setView("model", 0);
assert.equal(cameraResets, 0, "camera does not fight the captured pointer");
paint();
assert.equal(body.style.values.get("--stage-h"), "420px");
handle.fire("pointermove", { pointerId: 99, clientY: 550 });
paint();
assert.equal(
  body.style.values.get("--stage-h"),
  "420px",
  "ignore other touches",
);
handle.fire("pointermove", { clientY: 450 });
handle.fire("pointerup");
assert.equal(
  body.style.values.get("--stage-h"),
  "450px",
  "release flushes the final position",
);
assert.equal(cameraResets, 1);
assert.equal(stage.controls.enabled, true);
assert.equal(storage.get("splitH"), "0.75");
handle.fire("pointerdown", { clientY: 450 });
handle.fire("pointermove", { clientY: 1000 });
handle.fire("pointercancel");
assert.equal(stage.splitK.splitH, 0.82);
assert.equal(handle.hasPointerCapture(1), false);
assert.equal(stage.controls.enabled, true);
handle.fire("keydown", { key: "Home" });
assert.equal(stage.splitK.splitH, 0.28);
handle.fire("keydown", { key: "ArrowDown" });
assert.equal(stage.splitK.splitH, 0.33);
globalThis.innerHeight = 500;
win.fire("resize");
assert.equal(
  body.style.values.get("--stage-h"),
  "165px",
  "reapply ratio on viewport resize",
);
stage.wide = true;
globalThis.innerWidth = 800;
stage.applyLayout();
handle.fire("pointerdown", { clientX: 400 });
handle.fire("pointermove", { clientX: 320 });
handle.fire("pointerup");
assert.equal(body.style.values.get("--stage-w"), "528px");
assert.equal(handle.attributes.get("aria-orientation"), "vertical");
observations.open = false;
stage.layoutNotice(true);
assert.equal(
  observations.open,
  false,
  "live status updates respect disclosure choice",
);
info.hidden = false;
stage.layoutNotice(true);
assert.equal(status.hidden, true);
assert.equal(observations.hidden, false);
info.hidden = true;
stage.statusOn = false;
stage.layoutNotice();
assert.equal(observations.hidden, true);
const input = new Element();
input.matches = () => true;
const received = [];
input.addEventListener("input", () => received.push(input.value));
for (let n = 0; n < 20; n++) {
  input.value = String(n);
  controls.fire("input", { target: input });
}
assert.equal(received.length, 0);
paint();
assert.deepEqual(received, ["19"]);
input.value = "25";
controls.fire("input", { target: input });
controls.fire("change", { target: input });
assert.deepEqual(received, ["19", "25"]);
paint();
assert.equal(received.length, 2);
assert.equal(splitRatio(0.6, 120, 600), 0.8);
assert.equal(splitRatio(0.56, -80, 800, true), 0.66);
let arrange;
globalThis.MutationObserver = class {
  constructor(fn) {
    arrange = fn;
  }
  observe() {}
};
const action = new Element(),
  parameter = new Element(),
  reset = new Element(),
  views = new Element(),
  video = new Element();
action.matches = (selector) => ["button.primary", "button"].includes(selector);
reset.matches = (selector) => selector === "button";
parameter.querySelector = (selector) =>
  selector === "input,select" ? input : null;
const divided = partitionControls([action, reset, parameter, views, video]);
assert.deepEqual(divided.main, [action, parameter]);
assert.deepEqual(divided.extra, [reset, views, video]);
const instruction = new Element();
instruction.dataset = { activityInstruction: "true" };
const activityDock = partitionControls([instruction, action, reset, views, video]);
assert.deepEqual(activityDock.main, [instruction], "the mobile primary row keeps the task without a permanent video/action button");
assert.deepEqual(activityDock.extra, [action, reset, views, video], "videos and experiment settings remain available on demand");
controls.replaceChildren(action, reset, parameter, views, video);
stage.canvas = new Element();
installControlDock(stage);
const dock = controls.firstElementChild,
  more = dock.children[2];
assert.deepEqual(dock.children.slice(0, 2), [action, parameter]);
assert.deepEqual(
  more.children[1].children,
  [reset, views, video],
  "all secondary controls remain available, with the same live nodes",
);
let clicks = 0;
action.addEventListener("click", () => clicks++);
action.fire("click");
assert.equal(clicks, 1);
arrange();
assert.equal(
  controls.firstElementChild,
  dock,
  "observer does not rebuild its own grouped controls",
);
more.open = true;
stage.canvas.fire("pointerdown");
assert.equal(more.open, false, "touching the model dismisses extra controls");
controls.replaceChildren(action);
arrange();
assert.equal(
  controls.firstElementChild.children.length,
  1,
  "changing chapters discards the previous disclosure",
);
delete globalThis.MutationObserver;
console.log(
  "Native reader: captured divider drag, viewport changes, cancel, keyboard, compact observations, live control docking, chapter replacement and final slider value passed.",
);
