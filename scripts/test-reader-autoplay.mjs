import assert from "node:assert/strict";
import {
  installReaderAutoplay,
  playbackAction,
} from "../public/native-physics-book/reader-autoplay.mjs";
for (const label of [
  "Chạy",
  "Chạy phản ứng",
  "Đun",
  "Đun cốc giữa 20 → 100 °C",
  "Thả xe",
  "Phát xung",
  "Đo L: đun sôi 452 s",
])
  assert.equal(playbackAction(label), "start");
for (const label of ["Đổi bài", "Kiểm tra", "Phát chậm ×4", "Mở tủ", "Về đầu"])
  assert.equal(playbackAction(label), null);
assert.equal(playbackAction("Dừng"), "running");
let now = 1000;
const previousPerformance = globalThis.performance;
Object.defineProperty(globalThis, "performance", {
  configurable: true,
  value: { now: () => now },
});
const pages = [],
  stage = {
    showPage(options) {
      const ctx = {
        alive: true,
        readyAt: 2000,
        group: { visible: false, userData: {} },
        frames: [],
        controls: (defs) =>
          defs.map((def) => ({
            textContent: def.label,
            disabled: false,
            hidden: false,
            dataset: {},
            click: () => def.onClick?.(),
            matches: () => false,
          })),
        onFrame(fn) {
          this.frames.push(fn);
        },
      };
      options.scene(ctx);
      pages.push(ctx);
      return ctx;
    },
  };
installReaderAutoplay(stage);
let starts = 0;
const page = stage.showPage({
  scene(ctx) {
    ctx.controls([
      { label: "Chạy", onClick: () => starts++ },
      {
        label: "Kiểm tra",
        onClick: () => {
          throw new Error("Never auto-submit a quiz");
        },
      },
    ]);
  },
});
const tick = () => {
  for (const fn of page.frames) fn(1 / 60);
};
now = 2600;
tick();
assert.equal(starts, 0, "wait for the new page to become visible");
page.group.visible = true;
tick();
assert.equal(starts, 0, "wait until after the page turn and model entrance");
now = 3000;
tick();
tick();
assert.equal(
  starts,
  1,
  "start only once; never toggle an already running experiment off",
);
const stopped = stage.showPage({
  scene(ctx) {
    ctx.controls([{ label: "Chạy", onClick: () => starts++ }]);
  },
});
stopped.group.visible = true;
stopped.alive = false;
now = 6000;
for (const fn of stopped.frames) fn();
assert.equal(starts, 1, "leaving a page cancels its scheduled start");
const handled = stage.showPage({
  scene(ctx) {
    ctx.group.userData.readerAutoplay = true;
    ctx.controls([{ label: "Chạy", onClick: () => starts++ }]);
  },
});
handled.group.visible = true;
now = 9000;
for (const fn of handled.frames) fn();
assert.equal(starts, 1, "do not toggle custom Chemistry/Biology autoplay");
Object.defineProperty(globalThis, "performance", {
  configurable: true,
  value: previousPerformance,
});
console.log(
  "PASS reader autoplay: starts after page entrance, exactly once, stops with its page, skips quiz/slow-motion controls and preserves autonomous science activities.",
);
