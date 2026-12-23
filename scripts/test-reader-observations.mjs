import assert from "node:assert/strict";
import {
  installHostedObservations,
  observationContent,
} from "../public/native-physics-book/reader-observations.mjs";
class Node {
  constructor(tag = "div", value = "", children = []) {
    this.tag = tag;
    this.value = value;
    this.children = [];
    this.hidden = false;
    this.append(...children);
  }
  append(...nodes) {
    for (const node of nodes) {
      node.parent = this;
      this.children.push(node);
    }
  }
  get textContent() {
    return (
      this.value + this.children.map((child) => child.textContent).join("")
    );
  }
  matches(selector) {
    return selector
      .split(",")
      .some((value) =>
        value.startsWith(".")
          ? this.className === value.slice(1)
          : this.tag === value,
      );
  }
  querySelectorAll(selector) {
    const out = [];
    for (const child of this.children) {
      if (child.matches(selector)) out.push(child);
      out.push(...child.querySelectorAll(selector));
    }
    return out;
  }
  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
  cloneNode() {
    const copy = new Node(
      this.tag,
      this.value,
      this.children.map((child) => child.cloneNode()),
    );
    copy.className = this.className;
    return copy;
  }
  remove() {
    if (this.parent)
      this.parent.children = this.parent.children.filter(
        (child) => child !== this,
      );
  }
  replaceWith(value) {
    const node = new Node("#text", value);
    const at = this.parent.children.indexOf(this);
    this.parent.children.splice(at, 1, node);
    node.parent = this.parent;
  }
}
globalThis.document = { createTextNode: (value) => new Node("#text", value) };
const status = new Node("div", "", [
  new Node("div", "Chuẩn độ"),
  new Node("b", "pH = 7"),
  new Node("p", "V = 10 mL"),
  new Node("small", "Mô hình lý tưởng"),
]);
status.children[0].className = "st-op";
const info = new Node("div", "", [
  new Node("button", "×"),
  new Node("h4", "Van buret"),
  new Node("p", "Kéo để thêm dung dịch."),
]);
info.hidden = true;
assert.deepEqual(observationContent(info), {
  title: "Van buret",
  lines: ["Kéo để thêm dung dịch."],
});
const old = { hidden: false },
  messages = [],
  stage = {
    statusOn: true,
    ui: { info, status, cards: old },
    noticeBtn: { hidden: false },
  };
const bridge = installHostedObservations(stage, (type, payload) =>
  messages.push({ type, ...payload }),
);
bridge.report();
assert.equal(old.hidden, true);
assert.equal(stage.noticeBtn.hidden, true);
assert.equal(messages[0].reveal, false);
assert.equal(messages[0].title, "Chuẩn độ");
stage.layoutNotice();
bridge.report();
assert.equal(messages.length, 1, "repeated status does not flood the host");
info.hidden = false;
stage.layoutNotice();
bridge.report();
assert.equal(messages.at(-1).reveal, true);
assert.equal(messages.at(-1).title, "Van buret");
info.hidden = true;
stage.layoutNotice();
bridge.report();
assert.equal(messages.at(-1).reveal, false);
assert.equal(messages.at(-1).title, "Chuẩn độ");
stage.statusOn = false;
bridge.report();
assert.deepEqual(messages.at(-1).lines, []);
assert.equal(
  old.hidden,
  true,
  "numbers and info never overlay the physical book",
);
console.log(
  "PASS observation bridge: live text-only content, deduplicated updates, explicit detail selection and cleared state without a floating canvas card.",
);
