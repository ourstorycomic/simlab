import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createContext, SourceTextModule } from "node:vm";
import { createHash } from "node:crypto";
const base = new URL("../public/native-physics-book/", import.meta.url);
const publicBase = new URL("../public/", import.meta.url);
const catalog = JSON.parse(
  await readFile(new URL("science-catalog.json", base), "utf8"),
);
class Element {
  listeners = {};
  children = [];
  dataset = {};
  hidden = false;
  disabled = false;
  textContent = "";
  value = "";
  style = {};
  drawnText = [];
  drawnImages = [];
  constructor(tag = "div") {
    this.tagName = tag;
  }
  set innerHTML(html) {
    this.html = html;
    this.input = new Element("input");
    this.bold = new Element("b");
    this.input.value = html.match(/value="([^"]+)"/)?.[1] || "";
  }
  get innerHTML() {
    return this.html || "";
  }
  getContext() {
    return new Proxy(
      {
        measureText: (text) => ({ width: text.length * 30 }),
        fillText: (text) => this.drawnText.push(text),
        drawImage: (source) => this.drawnImages.push(source),
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} }),
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      },
      { get: (target, key) => target[key] || (() => {}) },
    );
  }
  querySelector(selector) {
    if (this.lookup?.has(selector)) return this.lookup.get(selector);
    return selector === "input"
      ? this.input
      : selector === "b"
        ? this.bold
        : null;
  }
  querySelectorAll(selector) {
    return this.all?.get(selector) || [];
  }
  addEventListener(name, fn, options = {}) {
    (this.listeners[name] ||= []).push(fn);
    options.signal?.addEventListener("abort", () => {
      this.listeners[name] = this.listeners[name].filter((item) => item !== fn);
    });
  }
  click() {
    for (const fn of this.listeners.click || []) fn({ target: this });
  }
  setAttribute(name, value) {
    this[name] = value;
  }
  append(...children) {
    this.children.push(...children);
  }
  setPointerCapture(id) {
    this.captured = id;
  }
  hasPointerCapture(id) {
    return this.captured === id;
  }
  releasePointerCapture() {
    this.captured = null;
  }
  fire(name, props = {}) {
    const event = {
      button: 0,
      pointerId: 1,
      clientX: 200,
      clientY: 200,
      preventDefault() {},
      stopImmediatePropagation() {},
      ...props,
    };
    for (const fn of this.listeners[name] || []) fn(event);
  }
  getBoundingClientRect() {
    return { left: 0, top: 0, width: 400, height: 400 };
  }
}
const memory = new Map();
const browser = {
  addEventListener() {},
  innerWidth: 1280,
  innerHeight: 800,
  devicePixelRatio: 1,
};
const location = {
  hash: "",
  href: "http://simlab.test/native-physics-book/index.html",
  reload() {},
};
const context = createContext({
  console,
  URL,
  performance,
  AbortController,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  Blob,
  Headers,
  TextDecoder,
  TextEncoder,
  Request: class extends Request {
    constructor(url, opts) {
      super(new URL(url, "http://simlab.test"), opts);
    }
  },
  Response,
  ProgressEvent: class {
    constructor(type, props) {
      this.type = type;
      Object.assign(this, props);
    }
  },
  ArrayBuffer,
  DataView,
  Uint8Array,
  Uint16Array,
  Uint32Array,
  Int8Array,
  Int16Array,
  Int32Array,
  Float32Array,
  Float64Array,
  Uint8ClampedArray,
  atob,
  btoa,
  WebAssembly,
  window: browser,
  self: browser,
  navigator: { userAgent: "Chrome/130" },
  location,
  HTMLElement: Element,
  document: {
    createElement: (tag) => new Element(tag),
    createElementNS: (_ns, tag) => new Element(tag),
  },
  localStorage: {
    getItem: (key) => memory.get(key) || null,
    setItem: (key, value) => memory.set(key, value),
    removeItem: (key) => memory.delete(key),
  },
  // Legacy image fixtures remain available; active book specimens must not fetch GLB.
  createImageBitmap: async () => ({ width: 1, height: 1, close() {} }),
  Image: class {
    height = 1;
    width = 1;
    set src(_value) {
      queueMicrotask(() => this.onload?.());
    }
  },
  fetch: async (input) => {
    const raw = typeof input === "string" ? input : input.url || String(input);
    if (raw.startsWith("blob:")) return fetch(raw);
    const url = new URL(raw, "http://simlab.test/native-physics-book/");
    assert.ok(!/\.glb$/i.test(url.pathname),"authored book specimens do not load external model geometry");
    const file = url.pathname.startsWith("/native-physics-book/")
      ? new URL(url.pathname.slice("/native-physics-book/".length), base)
      : new URL(url.pathname.slice(1), publicBase);
    try {
      const data = await readFile(file);
      return new Response(data, {
        headers: { "Content-Length": String(data.length) },
      });
    } catch {
      return new Response("Missing", { status: 404 });
    }
  },
});
browser.URL = URL;
const modules = new Map();
function moduleAt(url) {
  if (!modules.has(url.href))
    modules.set(
      url.href,
      readFile(url, "utf8").then(
        (code) =>
          new SourceTextModule(code, {
            context,
            identifier: url.href,
            initializeImportMeta: (meta) => {
              meta.url = url.href;
            },
          }),
      ),
    );
  return modules.get(url.href);
}
const link = (specifier, reference) =>
  moduleAt(
    specifier === "three"
      ? new URL("vendor/three/build/three.module.js", base)
      : new URL(specifier, reference.identifier),
  );
const entry = await moduleAt(new URL("science-book.mjs", base));
await entry.link(link);
await entry.evaluate();
const modelsModule = await moduleAt(new URL("science-models.mjs", base));
const { loadScienceSubject, sciencePageHtml } = entry.namespace;
assert.ok(Math.abs(modelsModule.namespace.sciencePH(10) - 7) < 1e-8);
assert.ok(
  modelsModule.namespace.sciencePH(0) < 3 &&
    modelsModule.namespace.sciencePH(20) > 11,
);
const THREE = (
  await moduleAt(new URL("vendor/three/build/three.module.js", base))
).namespace;
for (const filename of [
  "book-cover.mjs",
  "book-interactions.mjs",
  "desk-decor.mjs",
  "reader-view.mjs",
]) {
  const module = await moduleAt(new URL(filename, base));
  await module.link(link);
  await module.evaluate();
}
const { installReaderView, cleanReaderView } = (
  await moduleAt(new URL("reader-view.mjs", base))
).namespace;
const readerGroup = new THREE.Group(),
  bookRoot = new THREE.Group();
bookRoot.add(readerGroup);
readerGroup.userData.activityKind = "burette";
const tall = new THREE.Mesh(
  new THREE.BoxGeometry(1, 4, 1),
  new THREE.MeshStandardMaterial(),
);
tall.position.y = 2;
readerGroup.add(tall);
bookRoot.updateMatrixWorld(true);
const cameraCalls = [],
  viewStage = {
    ctx: { alive: true, group: readerGroup },
    bookRoot,
    frames: new Set(),
    isOpen: true,
    viewName: "model",
    wrap: { getBoundingClientRect: () => ({ bottom: 600 }) },
    ui: {
      controls: {
        hidden: false,
        getBoundingClientRect: () => ({ top: 510, height: 80 }),
      },
    },
    viewPose: () => ({
      pos: new THREE.Vector3(3, 5, 10),
      target: new THREE.Vector3(1, 1, 0),
    }),
    setView: (...args) => cameraCalls.push(args),
    contentBox: () =>
      new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 3, 1)),
  };
installReaderView(viewStage);
viewStage.applyReaderView({ zoom: 1.25, modelScale: 1.3, fontSize: 20 });
const pose = viewStage.viewPose("model"),
  originalDistance = new THREE.Vector3(3, 5, 10).distanceTo(
    new THREE.Vector3(1, 1, 0),
  );
assert.ok(
  Math.abs(pose.pos.distanceTo(pose.target) - originalDistance / 1.25) < 1e-8,
  "zoom keeps the viewing direction and moves closer without putting camera at its target",
);
assert.ok(
  Math.abs(
    viewStage.viewPose("closed").pos.distanceTo(new THREE.Vector3(3, 5, 10)),
  ) < 1e-8,
  "cover framing remains valid",
);
assert.ok(Math.abs(readerGroup.scale.x - 1.3) < 1e-8);
assert.ok(
  viewStage.contentBox().max.y >= 5.2,
  "framing includes the enlarged physical apparatus above 3.2 units",
);
const supportingDeck = new THREE.Mesh(new THREE.BoxGeometry(5.4,.14,4.2), new THREE.MeshBasicMaterial());
supportingDeck.userData.readerSupport = true;
readerGroup.add(supportingDeck);
assert.ok(viewStage.contentBox().getSize(new THREE.Vector3()).x < 1.31,
  "close-up framing excludes the worktop so a small vessel can actually fill the viewport");
let closeups = 0;
viewStage.fitContent = (pos, target) => { closeups++; return {pos,target}; };
viewStage.viewPose("model");
viewStage.viewPose("book");
assert.equal(closeups, 1, "only the explicit close-up action fits the actual teaching geometry");
assert.deepEqual({ ...viewStage.uiReserve() }, { top: 12, bottom: 98 });
viewStage.readerResizing = true;
const callsBefore = cameraCalls.length;
viewStage.setView("model", 0);
assert.equal(
  cameraCalls.length,
  callsBefore,
  "sidebar drag does not fight camera controls",
);
viewStage.finishReaderResize();
assert.equal(cameraCalls.length, callsBefore + 1);
assert.equal(
  cleanReaderView({ zoom: NaN, modelScale: Infinity, fontSize: 99 }).fontSize,
  22,
);
const { createDeskDecor } = (await moduleAt(new URL("desk-decor.mjs", base)))
  .namespace;
const motionModule = await moduleAt(new URL("model-motion.mjs", base));
await motionModule.link(link); await motionModule.evaluate();
const { installModelMotion } = motionModule.namespace;
const supportTools = (await moduleAt(new URL("model-support.mjs", base))).namespace;
const manipulationModule = await moduleAt(new URL("model-manipulation.mjs", base));
await manipulationModule.link(link); await manipulationModule.evaluate();
const { createModelPose, applyModelPose, resetModelPose } = manipulationModule.namespace;
let animatedPages = 0;
for (const subject of ["physics", "chemistry", "biology"]) {
  const decor = createDeskDecor(subject);
  decor.root.updateMatrixWorld(true);
  let vertices = 0,
    meshes = 0;
  const bookSpace = new THREE.Box3(
    new THREE.Vector3(-5.98, -0.1, -4),
    new THREE.Vector3(5.98, 5, 4),
  );
  for (const prop of decor.root.children) {
    const bounds = new THREE.Box3().setFromObject(prop);
    assert.ok(
      !bounds.intersectsBox(bookSpace),
      `${prop.name}: decoration stays outside the book and teaching model`,
    );
  }
  decor.root.traverse((object) => {
    if (object.isMesh) {
      meshes++;
      vertices += object.geometry.attributes.position.count;
    }
  });
  assert.ok(meshes > 20 && meshes < 180);
  assert.ok(
    vertices < 85000,
    `${subject}: modest geometry budget (${vertices})`,
  );
  for (let frame = 0; frame < 60; frame++) decor.animate(1 / 60, frame / 60);
  decor.root.updateMatrixWorld(true);
  decor.root.traverse((object) =>
    assert.ok(object.matrixWorld.elements.every(Number.isFinite)),
  );
  assert.ok(
    decor.root.getObjectByName(
      subject === "physics"
        ? "physics-pendulum"
        : subject === "chemistry"
          ? "chemistry-flask"
          : "biology-microscope",
    ),
  );
}
const { applySimlabCover, COVER_TITLES } = (
  await moduleAt(new URL("book-cover.mjs", base))
).namespace;
for (const subject of ["physics", "chemistry", "biology"]) {
  const original = new THREE.Texture(),
    foil = new THREE.Texture();
  let disposed = 0;
  original.addEventListener("dispose", () => disposed++);
  foil.addEventListener("dispose", () => disposed++);
  const front = new THREE.Group(),
    art = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({
        map: original,
        metalnessMap: foil,
        bumpMap: foil,
      }),
    );
  front.add(art);
  const texture = applySimlabCover({ coverMesh: front }, subject);
  assert.equal(art.material.map, texture);
  assert.equal(
    disposed,
    2,
    "replacing cover releases the old maps exactly once",
  );
  const text = texture.image.drawnImages[0].drawnText;
  assert.ok(text.includes("simlab.") && text.includes(COVER_TITLES[subject]));
  assert.ok(
    !text.some((value) => /superbook/i.test(value)),
    "front artwork uses the SimLab imprint; attribution stays in credits",
  );
}
const { interactionBlend, installBookInteractions } = (
  await moduleAt(new URL("book-interactions.mjs", base))
).namespace;
const integrate = (hz) => {
  let weight = 0;
  for (let frame = 0; frame < hz; frame++)
    weight = interactionBlend(weight, 1, 1 / hz);
  return weight;
};
assert.ok(
  Math.abs(integrate(30) - integrate(120)) < 1e-10,
  "hover transition follows elapsed time, not monitor refresh rate",
);
assert.equal(
  interactionBlend(0.2, 1, 1 / 60, true),
  1,
  "reduced motion applies the final state immediately",
);
const media = { matches: false },
  windowEvents = new Map();
browser.matchMedia = () => media;
browser.addEventListener = (name, fn) => windowEvents.set(name, fn);
context.document.querySelector = () => null;
const canvas = new Element("canvas"),
  wrap = new Element(),
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.z = 5;
camera.updateMatrixWorld();
const coverMesh = new THREE.Group(),
  material = new THREE.MeshStandardMaterial({ color: 0x668866 });
coverMesh.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material));
coverMesh.userData.onPick = () => {};
coverMesh.userData.hoverLabel = "Mở sách";
coverMesh.updateMatrixWorld(true);
const cameraMoves = [],
  pickerMessages = [],
  stage = {
    canvas,
    wrap,
    camera,
    coverMesh,
    ctx: null,
    frames: new Set(),
    moveCamera: (_p, _t, ms) => cameraMoves.push(ms),
  };
installBookInteractions(stage, (type) => pickerMessages.push(type));
let intercepted = 0;
for (const fn of canvas.listeners.pointermove)
  fn({
    clientX: 200,
    clientY: 200,
    pointerType: "mouse",
    buttons: 0,
    stopImmediatePropagation: () => intercepted++,
  });
assert.equal(
  material.emissive.getHex(),
  0,
  "pointer events defer hover work to the next animation frame",
);
for (const fn of stage.frames) fn(1 / 60);
assert.equal(intercepted, 1);
assert.ok(material.emissive.getHex() > 0);
assert.equal(wrap.children[0].textContent, "Mở sách");
for (const fn of canvas.listeners.pointerleave) fn();
for (let frame = 0; frame < 90; frame++)
  for (const fn of stage.frames) fn(1 / 60);
assert.equal(
  material.emissive.getHex(),
  0,
  "hover ends without leaving the model highlighted",
);
const movable = new THREE.Group(), movableMaterial = new THREE.MeshStandardMaterial({ color: 0x668866 });
movable.userData.readerMovable = true;
movable.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), movableMaterial));
movable.updateMatrixWorld(true); coverMesh.visible = false;
stage.ctx = { alive: true, group: movable };
for (const fn of canvas.listeners.pointermove) fn({ clientX: 200, clientY: 200, buttons: 0, stopImmediatePropagation() {} });
for (const fn of stage.frames) fn(1/60);
assert.ok(movableMaterial.emissive.getHex() > 0, "a movable model without an onPick callback also has hover feedback");
stage.modelGesture = true;
for (let frame = 0; frame < 90; frame++) for (const fn of stage.frames) fn(1/60);
assert.equal(wrap.children[0].hidden, true, "hover hints clear while an object is held");
assert.equal(movableMaterial.emissive.getHex(), 0);
stage.modelGesture = false;
stage.moveCamera(null, null, 1000);
media.matches = true;
stage.moveCamera(null, null, 1000);
assert.deepEqual(cameraMoves, [680, 0]);
windowEvents.get("keydown")({
  key: "m",
  target: { closest: () => null },
  preventDefault() {},
});
windowEvents.get("keydown")({
  key: "m",
  target: { closest: () => true },
  preventDefault() {},
});
assert.deepEqual(
  pickerMessages,
  ["model-picker"],
  "M opens model selection but typing into a field does not",
);
const activityKinds = new Set();
let customCount = 0;
const dragKinds = new Set();
const math = (await moduleAt(new URL("activity-kit.mjs", base))).namespace;
assert.ok(Math.abs(math.titrationPH(0) - 2) < 1e-8);
assert.ok(Math.abs(math.titrationPH(10) - 7) < 1e-8);
assert.ok(Math.abs(math.titrationPH(20) - 11.5228787453) < 1e-7);
assert.ok(Math.abs(math.titrationPH(15, 0.015, 0.01, 10) - 7) < 1e-8);
assert.equal(math.reactionUnits(4, 7, 2), 3);
let pageCount = 0,
  modelVertices = 0;
const modelGeometryFingerprints=new Map();
for (const book of catalog.books) {
  const messages = [];
  const mon = await loadScienceSubject(book.id, (type, data) =>
    messages.push({ type, ...data }),
  );
  assert.equal(mon.id, book.id);
  const chapters = (await mon.load()).LESSONS;
  assert.equal(chapters.length, 7);
  const bookGeometry = new Set();
  for (const [i, lesson] of book.lessons.entries()) {
    const chapter = chapters[i + 1];
    assert.equal(chapter.pages.length, 6);
    assert.equal(
      new Set(lesson.activities.map((item) => item.kind)).size,
      6,
      `${lesson.id}: six distinct model/activity definitions`,
    );
    const fingerprints = new Set();
    const all = chapter.pages.map((page) => page.html).join("");
    for (const text of [
      ...lesson.paragraphs,
      lesson.formula,
      lesson.misconception,
      ...lesson.quiz.map((q) => q.question),
    ])
      assert.ok(
        all.includes(
          text
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;"),
        ),
        `${lesson.id}: content preserved`,
      );
    for (const [leaf, page] of chapter.pages.entries()) {
      mon.applyStudy({ lessons: {} });
      const quizPage = new Element();
      const inputs = lesson.quiz.flatMap((question, i) =>
        question.options.map((_option, answer) => {
          const input = new Element("input");
          input.dataset.scienceAnswer = String(i);
          input.value = String(answer);
          return input;
        }),
      );
      const complete = new Element("button");
      quizPage.all = new Map([["[data-science-answer]", inputs]]);
      quizPage.lookup = new Map([
        ["[data-science-complete]", complete],
        ...lesson.quiz.map((_question, i) => [
          `[data-science-feedback="${i}"]`,
          new Element(),
        ]),
      ]);
      const ctx = {
        alive: true,
        readyAt: 0,
        group: new THREE.Group(),
        page: quizPage,
        frames: [],
        buttons: [],
        statusText: "",
        stage: { refitSoon() {} },
        add(object, { parent } = {}) {
          (parent || this.group).add(object);
          return object;
        },
        pick(object, fn) {
          object.userData.onPick = fn;
        },
        info() {},
        status(html) {
          this.statusText = html;
        },
        onFrame(fn) {
          this.frames.push(fn);
        },
        controls(defs) {
          this.buttons = defs.map((def) => {
            if (def instanceof Element) return def;
            const button = new Element("button");
            button.innerHTML = def.label;
            button.addEventListener("click", () => def.onClick(button));
            return button;
          });
          return this.buttons;
        },
      };
      const motionStage = { showPage(options) { return options.scene(ctx); } };
      installModelMotion(motionStage);
      const controller = motionStage.showPage(page);
      ctx.group.updateMatrixWorld(true);
      const shape=[];
      ctx.group.traverse(o=>{
        if(!o.isMesh)return;
        for(let p=o;p;p=p.parent)if(!p.visible)return;
        shape.push([o.geometry.type,o.geometry.parameters,o.matrixWorld.elements.map(n=>Math.round(n*1000)/1000)]);
      });
      const fingerprint=createHash("sha256").update(JSON.stringify(shape)).digest("hex");
      const pageId=`${book.id}/${lesson.id}/${leaf+1}`;
      assert.ok(!modelGeometryFingerprints.has(fingerprint),`Repeated visible apparatus: ${pageId} = ${modelGeometryFingerprints.get(fingerprint)} (ignoring names, text, colour)`);
      modelGeometryFingerprints.set(fingerprint,pageId);
      const presentation = ctx.group.userData.presentation;
      const motionRig = ctx.group.userData.readerSceneRig;
      const tickPresentation = ctx.frames.at(-1);
      assert.ok(motionRig?.userData.readerMovable, `${page.title}: every page exposes a movable assembly`);
      ctx.readyAt = -10000;
      for (let frame = 0; frame < 120; frame++) tickPresentation(1/60);
      assert.ok(presentation.time > 1.9, `${page.title}: automatic presentation lifecycle advances`);
      if (presentation.profile === "anchored") {
        assert.equal(motionRig.parent.position.length(), 0, `${page.title}: apparatus stays on its support`);
        assert.equal(motionRig.parent.rotation.y, 0);
      } else assert.ok(Math.abs(motionRig.parent.rotation.y) > .01, `${page.title}: microscopic inspection rotates`);
      const heldTime = presentation.time;
      ctx.group.userData.pausePresentation(); tickPresentation(1/60);
      assert.equal(presentation.time, heldTime, "manual takeover freezes presentation without changing the experiment");
      motionRig.parent.position.set(0, 0, 0); motionRig.parent.rotation.set(0, 0, 0);
      presentation.time = 0; ctx.readyAt = 0;
      animatedPages++;
      const activity = lesson.activities[leaf];
      const vessels = [];
      ctx.group.traverse(object => { if(object.name === "glass-vessel") vessels.push(object); });
      for (const vessel of vessels) {
        assert.ok(vessel.getObjectByName("vessel-relative-graduations"), `${activity.id}: beakers show relative graduations`);
        assert.ok(vessel.getObjectByName("liquid-meniscus"), `${activity.id}: the liquid has an identifiable surface`);
      }
      if (["chloroplast", "mitochondrion"].includes(activity.kind)) {
        assert.ok(ctx.group.getObjectByName("organelle-inner-membrane"), `${activity.id}: inner and outer membranes are distinct`);
        assert.ok(ctx.group.getObjectByName(activity.kind === "chloroplast" ? "granum-thylakoid-stack" : "mitochondrial-cristae"),
          `${activity.id}: detailed internal structure is actually modeled`);
      }
      if (activity.kind === "cardiac-phases") for(let chamber=0;chamber<4;chamber++)
        assert.ok(ctx.group.getObjectByName(`cardiac-chamber-${chamber}`)?.userData.onPick, "all four chambers have structural explanations");
      if (book.id === "biology" && !controller.legacy) {
        assert.equal(controller.root.userData.readerAssembly, true, `${activity.id}: linked biological structures move together`);
        assert.equal(ctx.group.userData.readerPreferredMode, activity.control ? "experiment" : "move",
          `${activity.id}: parameter pages accept direct handle gestures by default`);
        const part = controller.root.getObjectByProperty("isMesh", true);
        assert.equal(supportTools.manipulationTarget(part, ctx.group).object, controller.root,
          `${activity.id}: grabbing a membrane or organelle cannot detach it from the teaching diagram`);
      }
      if (supportTools.isBenchActivity(activity.kind)) {
        assert.ok(ctx.group.userData.readerSurface, `${activity.id}: apparatus has a fixed supporting surface`);
        assert.ok(ctx.group.getObjectByName("Mặt đỡ thí nghiệm"));
        assert.equal(presentation.profile, "anchored");
      }
      if (["settling", "suspension"].includes(activity.kind)) {
        const cup = ctx.group.getObjectByName("glass-vessel");
        const solids = cup.children.filter(object => object.name === "contained-solid-particle");
        assert.equal(solids.length, 16, `${activity.kind}: all grains belong to the vessel, not the page root`);
        const target = supportTools.manipulationTarget(solids[0], ctx.group);
        assert.equal(target.object, activity.kind === "suspension" ? controller.root : cup);
        const pose = createModelPose(target.object), before = solids[0].getWorldPosition(new THREE.Vector3());
        pose.offset.set(.55, .8, .2); pose.yaw = .35; pose.pitch = .2; pose.scale = 1.1; applyModelPose(pose);
        assert.ok(solids[0].getWorldPosition(new THREE.Vector3()).distanceTo(before) > .5, "grabbing the apparatus carries its contents with it");
        resetModelPose(pose);
        for (const value of [activity.control.min, activity.control.max]) {
          controller.setValue(value);
          for (const solid of solids) {
            assert.ok(Math.hypot(solid.position.x, solid.position.z) + .05 < .465);
            assert.ok(solid.position.y - .05 >= .05 - 1e-8 && solid.position.y + .05 <= .75 + 1e-8,
              `${activity.kind}: particles stay inside the actual liquid volume at both animation endpoints`);
          }
        }
        controller.reset();
      }
      activityKinds.add(activity.kind);
      for (const [questionIndex, question] of lesson.quiz.entries()) {
        const input = inputs.find(
          (item) =>
            item.dataset.scienceAnswer === String(questionIndex) &&
            Number(item.value) === question.correct,
        );
        for (const fn of input.listeners.change || []) fn();
      }
      assert.equal(
        complete.disabled,
        false,
        `${lesson.id}: answering the two questions enables completion`,
      );
      complete.click();
      assert.equal(messages[messages.length - 1].patch.completed, true);
      assert.equal(complete.disabled, true);
      assert.ok(ctx.buttons.length >= 3, `${lesson.id}: real controls`);
      if (!controller.legacy) {
        assert.equal(
          controller.state.running,
          true,
          `${activity.id}: opening the page starts its animation without clicking Play`,
        );
        assert.ok(
          !ctx.buttons.some(
            (button) =>
              button.tagName === "button" &&
              /^(Chạy|Tạm dừng)(\s|$)/.test(
                button.textContent || button.innerHTML,
              ),
          ),
          `${activity.id}: no playback button`,
        );
        const directChoices = new Set();
        ctx.group.traverse((object) => {
          if (object.userData.activityChoice != null)
            directChoices.add(object.userData.activityChoice);
        });
        for (const option of activity.choices || [])
          assert.ok(
            directChoices.has(option.id),
            `${activity.id}/${option.id}: choice is reachable on the actual 3D page`,
          );
        const startingValue = controller.state.value;
        ctx.group.visible = false;
        for (const fn of ctx.frames) fn(0.1);
        assert.equal(
          controller.state.time,
          0,
          "never animate an invisible page during a turn",
        );
        ctx.group.visible = true;
        for (let frame = 0; frame < 180; frame++)
          for (const fn of ctx.frames) fn(1 / 60);
        assert.ok(
          controller.state.time > 1,
          `${activity.id}: animation time advances automatically`,
        );
        if (activity.control)
          assert.notEqual(
            controller.state.value,
            startingValue,
            `${activity.id}: automatic demonstration changes the apparatus parameter`,
          );
        if (activity.kind === "mole-cylinders") {
          for (let frame = 0; frame < 150; frame++)
            for (const fn of ctx.frames) fn(1 / 60);
          assert.equal(
            controller.state.choice,
            "1",
            "concentration comparison automatically advances to the next case",
          );
          controller.choose("2");
          for (let frame = 0; frame < 300; frame++)
            for (const fn of ctx.frames) fn(1 / 60);
          assert.equal(
            controller.state.choice,
            "2",
            "learner selection takes over from the demonstration",
          );
        }
        controller.reset();
        assert.equal(ctx.group.userData.activityId, `${lesson.id}/${leaf + 1}`);
        assert.equal(page.title, activity.title);
        const visible = [];
        let vertices = 0;
        const inspect = () => {
          ctx.group.updateMatrixWorld(true);
          ctx.group.traverse((object) => {
            assert.ok(
              object.matrixWorld.elements.every(Number.isFinite),
              `${activity.id}: finite transforms`,
            );
            if (object.isMesh && object.geometry) {
              vertices += object.geometry.attributes.position.count;
              let visibleInTree = true;
              for (let parent = object; parent; parent = parent.parent)
                if (!parent.visible) visibleInTree = false;
              if (visibleInTree && object.material.opacity > 0.05) {
                const bounds = new THREE.Box3().setFromObject(object);
                assert.ok(
                  bounds.min.y >= -0.01,
                  `${activity.id}: geometry above paper (${bounds.min.y})`,
                );
                visible.push([
                  object.geometry.type,
                  object.geometry.attributes.position.count,
                  object.matrixWorld.elements.map(
                    (value) => Math.round(value * 1e6) / 1e6,
                  ),
                  object.material.color?.getHex(),
                ]);
              }
            }
          });
        };
        inspect();
        assert.ok(
          vertices > 30 && vertices < 100000,
          `${activity.id}: detailed geometry within a modest budget (${vertices})`,
        );
        const signature = JSON.stringify(visible);
        assert.ok(
          !bookGeometry.has(signature),
          `${activity.id}: a different physical model from all other custom pages in this subject`,
        );
        bookGeometry.add(signature);
        assert.ok(
          !fingerprints.has(signature),
          `${activity.id}: physical structure differs from the other pages`,
        );
        fingerprints.add(signature);
        if (activity.control) {
          for (const value of [
            activity.control.min,
            activity.control.max,
            activity.control.value,
          ]) {
            controller.setValue(value);
            inspect();
            assert.ok(!/NaN|Infinity/.test(ctx.statusText));
          }
          if (activity.target != null) {
            controller.setValue(activity.target);
            assert.equal(
              controller.state.correct,
              true,
              `${activity.id}: objective accepts the correct scientific value`,
            );
          }
        }
        if (activity.correct) {
          const wrong = activity.choices.find(
            (option) => !activity.correct.includes(option.id),
          );
          controller.reset();
          if (wrong) {
            controller.choose(wrong.id);
            assert.equal(controller.state.correct, false);
          }
          controller.reset();
          for (const id of activity.correct) controller.choose(id);
          assert.equal(
            controller.state.correct,
            true,
            `${activity.id}: correct selections succeed`,
          );
        }
        if (activity.sequence) {
          controller.reset();
          controller.choose(activity.sequence.at(-1));
          assert.equal(
            controller.state.step,
            0,
            "out-of-order choices do not advance a scientific pathway",
          );
          for (const id of activity.sequence) controller.choose(id);
          assert.equal(
            controller.state.correct,
            true,
            `${activity.id}: ordered pathway completes`,
          );
        }
        for (const choice of activity.choices || []) {
          controller.choose(choice.id);
          inspect();
        }
        controller.reset();
        const animated =
          ctx.group.getObjectByName("activity-flow-particle") ||
          ctx.group.getObjectByName("hydrated-motion-ion");
        const startingPosition = animated?.position.clone();
        ctx.buttons[1].click();
        for (let frame = 0; frame < 120; frame++)
          for (const fn of ctx.frames) fn(1 / 60);
        inspect();
        if (animated) {
          assert.ok(
            animated.position.distanceTo(startingPosition) > 0.05,
            `${activity.id}: page-open animation moves actual teaching particles along their route`,
          );
          assert.ok(animated.visible);
        }
        if (["water-angle", "diaphragm"].includes(activity.kind)) {
          if (activity.kind === "diaphragm") {
            const diaphragm = controller.root.getObjectByName("breathing-diaphragm");
            const lung = controller.root.getObjectByName("breathing-lung-0");
            controller.setValue(0);
            const height = diaphragm.position.y, size = lung.scale.x;
            controller.setValue(1);
            assert.ok(diaphragm.position.y < height && lung.scale.x > size,
              "pulling the diaphragm down expands both lungs without detaching the bell-jar model");
          }
          controller.reset();
          const canvas = new Element("canvas"),
            camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
          camera.position.set(0, 1.5, 5);
          camera.lookAt(0, 1.5, 0);
          camera.updateMatrixWorld();
          ctx.stage.canvas = canvas;
          ctx.stage.camera = camera;
          ctx.stage.controls = { enabled: true };
          const replacement = page.scene(ctx),
            handle = replacement.handles[0].object;
          ctx.group.updateMatrixWorld(true);
          const screen = handle
              .getWorldPosition(new THREE.Vector3())
              .project(camera),
            x = (screen.x + 1) * 200,
            y = (1 - screen.y) * 200;
          canvas.fire("pointerdown", { clientX: x, clientY: y });
          assert.equal(
            ctx.stage.controls.enabled,
            false,
            "grabbing a physical handle pauses camera rotation",
          );
          const start = replacement.state.value;
          const dx = activity.kind === "water-angle" ? 30 : 0,
            dy = activity.kind === "diaphragm" ? 40 : 0;
          canvas.fire("pointermove", { clientX: x + dx, clientY: y + dy });
          assert.ok(
            replacement.state.value > start,
            `${activity.kind}: physical drag changes its value in the direction described to the learner`,
          );
          canvas.fire("pointerup", { clientX: x + dx, clientY: y + dy });
          assert.equal(ctx.stage.controls.enabled, true);
          ctx.stop();
          assert.equal(
            canvas.listeners.pointermove.length,
            0,
            "leaving the page removes its drag handlers",
          );
          dragKinds.add(activity.kind);
        }
        ctx.alive = false;
        customCount++;
        pageCount++;
        continue;
      }
      if (lesson.model) {
        const deadline = performance.now() + 10000;
        while (performance.now() < deadline) {
          let count = 0;
          ctx.group.traverse((o) => {
            if (o.isMesh) count += o.geometry.attributes.position.count;
          });
          if (count > 1000) break;
          await new Promise((resolve) => setTimeout(resolve, 20));
        }
        let vertices = 0;
        ctx.group.traverse((o) => {
          if (o.isMesh) vertices += o.geometry.attributes.position.count;
        });
        assert.ok(
          vertices > 1000,
          `${lesson.id}: original procedural specimen contains detailed geometry (${vertices})`,
        );
        modelVertices += vertices;
        assert.equal(ctx.group.userData.readerFixedSupport.parent, ctx.group,
          "the specimen pedestal is fixed outside the movable rig");
      }
      const views = ctx.buttons[3].children;
      const options = modelsModule.namespace.scienceViewOptions(lesson.scene);
      assert.equal(views.length, options.length);
      for (const [index, button] of views.entries()) {
        button.click();
        assert.equal(
          views.filter((item) => item["aria-pressed"] === "true").length,
          1,
        );
        const id = options[index].id;
        if (lesson.scene === "atom") {
          assert.equal(
            ctx.group.getObjectByName("atom-nucleus").visible,
            id !== "shells",
          );
          assert.equal(
            ctx.group.getObjectByName("atom-electron-shells").visible,
            id !== "nucleus",
          );
        }
        if (lesson.scene === "water")
          assert.equal(
            ctx.group.getObjectByName("water-molecule-2").visible,
            id !== "single",
          );
        if (lesson.model)
          ctx.group.traverse((object) => {
            if (object.name === "science-annotation")
              assert.equal(object.visible, id === "labels");
          });
        if (options[index].ratio != null)
          assert.ok(
            Math.abs(
              Number(ctx.buttons[2].querySelector("input").value) -
                (lesson.control.min +
                  options[index].ratio *
                    (lesson.control.max - lesson.control.min)),
            ) < 1e-8,
          );
      }
      ctx.buttons[1].click();
      ctx.buttons[0].click();
      for (let frame = 0; frame < 120; frame++)
        for (const fn of ctx.frames) fn(1 / 60, frame / 60);
      const parameter = ctx.buttons[2].querySelector("input");
      assert.ok(parameter);
      for (const value of [
        lesson.control.min,
        lesson.control.value,
        lesson.control.max,
      ]) {
        parameter.value = String(value);
        for (const fn of parameter.listeners.input || []) fn();
        ctx.group.updateMatrixWorld(true);
        ctx.group.traverse((o) => {
          assert.ok(
            o.matrixWorld.elements.every(Number.isFinite),
            `${lesson.id}: finite model transform at ${value}`,
          );
        });
        if (lesson.model) {
          let lowest = Infinity;
          ctx.group.traverse((object) => {
            if (object.isMesh)
              lowest = Math.min(
                lowest,
                new THREE.Box3().setFromObject(object).min.y,
              );
          });
          assert.ok(
            lowest >= -0.001,
            `${lesson.id}: zoom at ${value} keeps the model above the page, got ${lowest}`,
          );
        }
      }
      assert.ok(ctx.statusText.length > 40);
      if (lesson.model) {
        const specimen = ctx.group.getObjectByName("biological-specimen");
        assert.ok(specimen.userData.readerGrounded && specimen.userData.readerAssembly);
        for (let frame = 0; frame < 24; frame++) {
          for (const fn of ctx.frames) fn(1 / 30);
          assert.ok(Math.abs(supportTools.physicalBounds(specimen, ctx.group).min.y - .08) < 1e-5,
            `${lesson.id}: the animated specimen remains in contact with its pedestal`);
        }
      }
      const controlsBefore = ctx.buttons;
      ctx.alive = false;
      for (const fn of ctx.frames) fn(1 / 60, 3);
      assert.equal(ctx.buttons, controlsBefore);
      pageCount++;
    }
  }
  mon.applyStudy({
    lastLesson: book.lessons[1].id,
    lessons: { [book.lessons[1].id]: { spread: 4 } },
  });
  assert.equal(
    memory.get(`lastPage:${book.id}`),
    `${book.lessons[1].id}/5`,
    "existing SimLab progress resumes the same native page",
  );
}
assert.equal(pageCount, 72);
assert.equal(animatedPages, 72, "all Chemistry/Biology model pages receive automatic motion and whole-model manipulation");
assert.equal(activityKinds.size, 72);
assert.equal(customCount, 61);
assert.equal(dragKinds.size, 2);
assert.equal(
  sciencePageHtml(
    { ...catalog.books[0].lessons[0], question: '<script>"&' },
    0,
  ).includes("<script>"),
  false,
);
console.log(
  `PASS shared native Chemistry/Biology: ${pageCount} distinct page activities (${customCount} new apparatus/microstructure scenes), model-dependent controls, objectives, choice/sequence feedback, real 3D handle drag with camera isolation and cleanup; procedural biological specimens generated (${modelVertices} vertices). Geometry budgets, finite transforms and exact-page resume passed. GPU appearance still needs browser validation.`,
);
