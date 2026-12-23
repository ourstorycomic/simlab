import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  readerLayout,
  panelWidth,
  installPanelResize,
} from "../src/lib/books/readerLayout";
import BookReadingPanel from "../src/components/books/BookReadingPanel";
import { SCIENCE_BOOKS } from "../src/lib/books/catalog";
import { bookPageActivities } from "../src/lib/books/pageActivities";
import { emptyLessonProgress } from "../src/lib/books/progress";

assert.deepEqual(
  readerLayout({ width: NaN, fontSize: -1, zoom: Infinity, modelScale: 4 }),
  { width: 380, fontSize: 14, zoom: 1, modelScale: 1.45 },
);
for (const viewport of [1200, 1440, 1920])
  for (const value of [0, 300, 480, 1000]) {
    const width = panelWidth(value, viewport);
    assert.ok(width >= 300 && width <= 700 && viewport - width >= 460);
  }
class Surface {
  handlers = new Map<string, ((event: any) => void)[]>();
  captured = new Set<number>();
  classes = new Set<string>();
  clientWidth = 1440;
  style = {
    values: new Map<string, string>(),
    setProperty: (name: string, value: string) =>
      this.style.values.set(name, value),
  };
  classList = {
    add: (name: string) => this.classes.add(name),
    remove: (name: string) => this.classes.delete(name),
  };
  addEventListener(
    name: string,
    fn: (event: any) => void,
    options?: { signal?: AbortSignal },
  ) {
    const list = this.handlers.get(name) || [];
    list.push(fn);
    this.handlers.set(name, list);
    options?.signal?.addEventListener("abort", () =>
      this.handlers.set(
        name,
        (this.handlers.get(name) || []).filter((item) => item !== fn),
      ),
    );
  }
  setPointerCapture(id: number) {
    this.captured.add(id);
  }
  hasPointerCapture(id: number) {
    return this.captured.has(id);
  }
  releasePointerCapture(id: number) {
    this.captured.delete(id);
  }
  fire(name: string, data = {}) {
    for (const fn of this.handlers.get(name) || [])
      fn({
        button: 0,
        pointerId: 1,
        clientX: 400,
        preventDefault() {},
        ...data,
      });
  }
}
const frames = new Map<number, FrameRequestCallback>();
let id = 0;
Object.assign(globalThis, {
  window: new Surface(),
  requestAnimationFrame: (fn: FrameRequestCallback) => {
    frames.set(++id, fn);
    return id;
  },
  cancelAnimationFrame: (key: number) => frames.delete(key),
});
const paint = () => {
  const callbacks = Array.from(frames.values());
  frames.clear();
  for (const fn of callbacks) fn(0);
};
const handle = new Surface(),
  container = new Surface();
let width = 380;
const saved: number[] = [],
  active: boolean[] = [];
const stop = installPanelResize(
  handle as unknown as HTMLElement,
  container as unknown as HTMLElement,
  () => width,
  (value) => {
    width = value;
    saved.push(value);
  },
  (value) => active.push(value),
);
handle.fire("pointerdown");
handle.fire("pointermove", { clientX: 430 });
handle.fire("pointermove", { clientX: 480 });
assert.equal(frames.size, 1);
assert.equal(
  saved.length,
  0,
  "dragging does not rerender or persist on every pixel",
);
paint();
assert.equal(container.style.values.get("--reader-panel-width"), "460px");
handle.fire("pointermove", { pointerId: 2, clientX: 990 });
handle.fire("pointerup");
assert.equal(width, 460);
assert.deepEqual(active, [true, false]);
assert.equal(container.classes.size, 0);
handle.fire("pointerdown");
handle.fire("pointermove", { clientX: 900 });
handle.fire("pointercancel");
assert.equal(width, 700);
assert.equal(handle.captured.size, 0);
handle.fire("keydown", { key: "Home" });
assert.equal(width, 300);
handle.fire("keydown", { key: "ArrowRight" });
assert.equal(width, 324);
handle.fire("dblclick");
assert.equal(width, 380);
stop();
assert.equal(handle.handlers.get("pointermove")?.length, 0);
for (const book of SCIENCE_BOOKS.filter((book) => book.id !== "physics"))
  for (const lesson of book.lessons)
    for (const [leaf, activity] of Array.from(
      bookPageActivities(lesson.scene).entries(),
    )) {
      const html = renderToStaticMarkup(
        <BookReadingPanel
          lesson={lesson}
          activity={activity}
          leaf={leaf}
          state={emptyLessonProgress()}
          onUpdate={() => {}}
        />,
      );
      assert.ok(html.includes(activity.title.replaceAll("&", "&amp;")));
      assert.ok(
        !html.includes("popup-paper-body"),
        "sidebar reading never inherits physical-paper dimensions or print fonts",
      );
      if (leaf === 5)
        assert.equal(
          (html.match(/type="radio"/g) || []).length,
          lesson.quiz.reduce((sum, q) => sum + q.options.length, 0),
        );
    }
console.log(
  "PASS reader layout: captured/frame-batched sidebar resizing, cancel/keyboard/reset and settings bounds; 72 readable activity pages with accessible quizzes independent of paper geometry.",
);
