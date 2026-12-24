import assert from "node:assert/strict";
import { installPaperContent, paintLeafOnCanvas } from "../public/native-physics-book/paper-content.mjs";
import { createPaperPreview } from "../public/native-physics-book/page-preview.mjs";

const leaf = text => ({ text, scrollTop: 0, style: {},
  set innerHTML(value) { this.text = value; }, get innerHTML() { return this.text; },
  cloneNode() { return leaf(this.text); } });
const printed = [];
const print = (canvas, content) => { printed.push({ canvas: canvas.id, text: content.text, scrollTop: content.scrollTop }); return true; };
let settle;
const stage = {
  isOpen: true, flat: false, leaf: leaf("Old text"), tweens: new Set(),
  lastLeft: { title: "Old" }, lastRight: {},
  sheetL: { c: { id: "stationary" }, tex: {}, draw(value) { this.drawn = value; } },
  flipBack: { material: {} },
  setView() { throw new Error("a page turn must not reset the camera"); },
  flipPage() {
    this.finishFlip?.(); this.flipToken = Symbol();
    this.flipBack.material.map = { image: { id: "turning" } };
    this.finishFlip = () => { this.flipToken = null; this.finishFlip = null; this.leaf.style.transition = "opacity .35s"; this.leaf.style.opacity = "1"; };
    const promise = new Promise(resolve => { settle = resolve; });
    this.tweens.add({ start: 0, ms: 1000, fn() {}, resolve: settle });
    return promise.then(() => this.finishFlip?.());
  },
  showPage(page, direction) {
    this.setView(); this.leaf.text = page.html; this.leaf.scrollTop = 0;
    const result = this.flipPage(direction, page.left, {});
    this.lastLeft = page.left;
    const readyAt = performance.now() + 1000;
    const ctx = { alive: true, readyAt, tweens: new Set([{ start: readyAt + 150, ms: 750 }]), result };
    this.tweens.add({ start: readyAt, ms: 1 });
    return ctx;
  },
};
installPaperContent(stage, print);
stage.leaf.scrollTop = 42;
let ctx = stage.showPage({ html: "Next text", left: { title: "Next" } }, 1);
assert.deepEqual(printed.slice(-2), [
  { canvas: "turning", text: "Next text", scrollTop: 0 },
  { canvas: "stationary", text: "Old text", scrollTop: 42 },
], "next-page ink is baked onto the curved sheet while old ink stays on the stationary page");
assert.equal(stage.leaf.style.opacity, "0", "live new text stays hidden during the turn");
settle(); await ctx.result;
assert.equal(stage.leaf.style.opacity, "1"); assert.equal(stage.leaf.style.transition, "none", "landed ink has no delayed fade");
assert.equal(stage.sheetL.drawn.title, "Next", "temporary stationary ink is cleared before live DOM returns");
ctx = stage.showPage({ html: "Previous text", left: { title: "Previous" } }, -1);
assert.equal(printed.at(-2).text, "Next text", "backward turn carries the old left-page text");
assert.equal(printed.at(-1).text, "Previous text", "previous text is already on the exposed page underneath");
settle(); await ctx.result;
const preview = { image: { id: "dragged" } };
stage.printPaperPreview(null, preview);
assert.equal(printed.at(-1).text, "Previous text"); assert.equal(preview.needsUpdate, true);

// Page drag shortens the native tween after creating it. Pop/visibility times
// must follow the remaining duration rather than wait a second after landing.
const flip = stage.flipPage.bind(stage);
stage.flipPage = (...args) => {
  const before = new Set(stage.tweens), result = flip(...args);
  const tween = [...stage.tweens].find(item => !before.has(item) && item.ms === 1000);
  tween.ms = 250; return result;
};
const start = performance.now();
ctx = stage.showPage({ html: "Drag committed", left: { title: "Drag" } }, 1);
assert.ok(ctx.readyAt - start >= 245 && ctx.readyAt - start < 300, "manual turn pops the model when the shortened sheet animation finishes");
assert.ok([...ctx.tweens][0].start - ctx.readyAt === 150, "model pop staggering is retained");
assert.ok([...stage.tweens].some(t => t.ms === 1 && t.start === ctx.readyAt));
settle(); await ctx.result;

let path = "one/1", loaded = 0, scenes = 0;
const chapters = [
  { id: "one", no: 1, title: "One", pages: [{ title: "First", html: "First ink", scene() { scenes++; } }] },
  { id: "two", no: 2, title: "Two", pages: [{ title: "Stub", html: "" }], async load() {
    loaded++; this.pages = [{ title: "Second", html: "Second ink", caption: ["New model", "Try"], scene() { scenes++; } }]; delete this.load;
  } },
];
const adjacent = createPaperPreview(chapters, { title: "Test", head: "Header" }, () => path);
const next = await adjacent(1);
assert.match(next.html, /Second ink/); assert.equal(next.left.pageNo, "3");
assert.equal(next.right.caption, "New model"); assert.equal(loaded, 1); assert.equal(scenes, 0, "reading adjacent ink never mounts a model or records progress");
assert.equal(await adjacent(-1), null);
path = "two/1"; assert.match((await adjacent(-1)).html, /First ink/);
assert.equal(await adjacent(1), null);
stage.sheetR = { draw(info) { this.drawn = info; }, snapshot(info) { this.snapshotInfo = info; return { image: {}, dispose() {} }; } };
stage.sheetL.snapshot = () => ({ image: {}, dispose() {} });
stage.getPaperPreview = async () => next;
const inkBack = { image: { id: "ink-drag", getContext: () => ({ drawImage() {} }) } };
const cleanPreview = stage.printPaperPreview(null, inkBack, 1);
await Promise.resolve(); await Promise.resolve();
assert.match(printed.at(-1).text, /Second ink/, "holding a page prints the real next page before release");
assert.equal(stage.sheetR.drawn.caption, "New model", "underlying right page also shows the next caption");
cleanPreview(); assert.equal(stage.sheetL.drawn.title, "Drag");
const inkFront = { image: { getContext: () => ({ drawImage() {} }) } };
const cleanPreviousPreview = stage.printPaperPreview(inkFront, inkBack, -1);
await Promise.resolve(); await Promise.resolve();
assert.equal(stage.sheetR.snapshotInfo.caption, "New model", "backward preview carries the destination right-page caption on its front");
assert.equal(inkFront.needsUpdate, true); cleanPreviousPreview();
let resolvePreview;
stage.getPaperPreview = () => new Promise(resolve => { resolvePreview = resolve; });
const cancelPreview = stage.printPaperPreview(null, inkBack, 1), count = printed.length;
cancelPreview(); resolvePreview(next); await Promise.resolve(); await Promise.resolve();
assert.equal(printed.length, count, "late chapter loading cannot repaint a disposed drag texture");

// Exercise typography rasterization using real DOM-shaped line boxes. Input
// names are removed before attachment so copying a radio cannot alter answers.
const operations = [], input = { removeAttribute: name => operations.push(`remove-${name}`) };
const clone = { scrollTop: 0, style: {}, setAttribute() {},
  querySelectorAll: selector => selector === "input[name],select[name],textarea[name]" ? [input] : [],
  getBoundingClientRect: () => ({ left: -12000, top: 0, width: 620, height: 786 }),
  remove() { operations.push("remove-clone"); } };
const textNode = { textContent: "Chữ bám trang", parentElement: clone };
globalThis.document = {
  body: { append() { operations.push("attach"); } },
  createTreeWalker() { let read = false; return { nextNode() { if (read) return null; read = true; return textNode; } }; },
  createRange: () => ({ setStart() {}, setEnd() {}, getClientRects: () => [{ left: -11960, top: 26, width: 50, height: 20, bottom: 46 }], detach() {} }),
};
globalThis.getComputedStyle = () => ({ display: "block", visibility: "visible", backgroundColor: "transparent", color: "#123", fontSize: "18px", fontFamily: "sans-serif" });
const words = [], graphics = new Proxy({ measureText: () => ({ fontBoundingBoxAscent: 14, fontBoundingBoxDescent: 4 }), fillText: word => words.push(word) }, { get: (object, key) => object[key] || (() => {}) });
assert.equal(paintLeafOnCanvas({ width: 1000, height: 1300, getContext: () => graphics }, { style: {}, scrollTop: 12, cloneNode: () => clone }), true);
assert.deepEqual(words, ["Chữ", "bám", "trang"]);
assert.ok(operations.indexOf("remove-name") < operations.indexOf("attach"));
assert.equal(clone.scrollTop, 12); assert.equal(operations.at(-1), "remove-clone");
delete globalThis.document; delete globalThis.getComputedStyle;
console.log("PASS printed page turns: forward/backward ink attachment, drag preview, scroll position, instant landed DOM handoff, shortened pop timing and safe text/form rasterization.");
