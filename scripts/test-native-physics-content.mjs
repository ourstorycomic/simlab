import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { SourceTextModule, createContext } from "node:vm";
import { fileURLToPath } from "node:url";

// Evaluate the real archived ESM graph with its bundled Three 0.160. This is
// a content/import regression check, not a browser or GPU rendering test.
const base = new URL("../public/native-physics-book/", import.meta.url);
const heating = await readFile(
  new URL("js/mon/vat-li/nhiet-d.js", base),
  "utf8",
);
assert.match(
  heating,
  /const rate = 1;/,
  "one simulation second per active second",
);
assert.ok(!heating.includes("tua nhanh"));
assert.ok(
  !heating.includes("pause = 0.75;"),
  "no hidden pause at phase boundaries",
);
assert.match(heating, /ctx\.tween\(DE18\.t \* 1000,/);
const calorimetry = await readFile(
  new URL("js/mon/vat-li/nhiet-c.js", base),
  "utf8",
);
assert.match(calorimetry, /ctx\.tween\(DE16\.t \* 1000,/);
assert.ok(!calorimetry.includes("s (tua nhanh)"));
const localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const context = createContext({
  console,
  URL,
  performance,
  setTimeout,
  clearTimeout,
  setInterval,
  clearInterval,
  localStorage,
  window: { addEventListener() {} },
  addEventListener() {},
  fetch: async (url) => new Response(await readFile(fileURLToPath(url))),
});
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
            initializeImportMeta(meta) {
              meta.url = url.href;
            },
            async importModuleDynamically(specifier, referencing) {
              const module = await moduleAt(
                resolve(specifier, referencing.identifier),
              );
              if (module.status === "unlinked") await module.link(link);
              if (module.status === "linked") await module.evaluate();
              return module;
            },
          }),
      ),
    );
  return modules.get(url.href);
}
function resolve(specifier, from) {
  if (specifier === "three")
    return new URL("vendor/three/build/three.module.js", base);
  if (specifier.startsWith("three/addons/"))
    return new URL(
      "vendor/three/examples/jsm/" + specifier.slice("three/addons/".length),
      base,
    );
  return new URL(specifier, from);
}
const link = (specifier, referencing) =>
  moduleAt(resolve(specifier, referencing.identifier));
const entry = await moduleAt(new URL("js/mon/vat-li/index.js", base));
await entry.link(link);
await entry.evaluate();
const snapshot = JSON.parse(
  await readFile(new URL("public-api-snapshot.json", base), "utf8"),
);
const metadata = JSON.parse(
  await readFile(new URL("js/mon/vat-li/chapters.json", base), "utf8"),
).chapters;
const chapters = await entry.namespace.loadLessons(
  snapshot.responses["/api/access/vat-li"],
);
assert.equal(chapters.length, 9, "contents plus eight original chapters");
let spreads = 0;
for (let i = 0; i < metadata.length; i++) {
  const chapter = chapters[i + 1];
  await chapter.load();
  assert.equal(chapter.locked, false, `lazy chapter loaded: ${chapter.id}`);
  assert.equal(chapter.pages.length, metadata[i].pages.length, chapter.id);
  for (const page of chapter.pages) {
    assert.equal(
      typeof page.scene,
      "function",
      `${chapter.id}: real scene export`,
    );
    assert.ok(
      page.title && typeof page.html === "string" && page.html.length > 80,
      `${chapter.id}: readable content`,
    );
    assert.ok(
      page.scene.mathWrapped,
      "original formula transformation applied",
    );
    spreads++;
  }
}
assert.equal(spreads, 95);
const dragModule = await moduleAt(new URL("page-drag.mjs", base));
await dragModule.link(link);
await dragModule.evaluate();
const { dragProgress, shouldCommitDrag } = dragModule.namespace;
assert.equal(dragProgress(1, 900, 900, 1000), 0);
assert.equal(dragProgress(1, 900, 1200, 1000), 0);
assert.equal(dragProgress(1, 900, -900, 1000), 1);
assert.equal(dragProgress(-1, 100, 750, 1000), 1);
assert.equal(
  shouldCommitDrag(0.15, 90, 900),
  false,
  "short slow drag returns to the same page",
);
assert.equal(shouldCommitDrag(0.4, 260, 900), true, "deliberate drag commits");
assert.equal(
  shouldCommitDrag(0.12, 90, 80),
  true,
  "short decisive flick commits",
);
assert.equal(shouldCommitDrag(0.01, 5, 16), false, "jitter never commits");
const stageModule = await moduleAt(new URL("js/engine/stage.js", base));
await stageModule.link(link);
await stageModule.evaluate();
const three = (
  await moduleAt(new URL("vendor/three/build/three.module.js", base))
).namespace;
const paper = {
  flipSeg: 48,
  flipGeo: new three.PlaneGeometry(5.8, 7.6, 48, 1),
};
for (const direction of [-1, 1])
  for (let i = 0; i <= 16; i++) {
    stageModule.namespace.Stage.prototype.setFlip.call(
      paper,
      (i * Math.PI) / 16,
      direction,
    );
    const positions = paper.flipGeo.attributes.position,
      uv = paper.flipGeo.attributes.uv;
    for (let v = 0; v < positions.count; v++) {
      for (const value of [
        positions.getX(v),
        positions.getY(v),
        positions.getZ(v),
      ])
        assert.ok(Number.isFinite(value));
      assert.ok(
        positions.getY(v) >= -0.001,
        "dragged paper stays above its spine plane",
      );
      if (uv.getX(v) === 0)
        assert.equal(positions.getX(v), 0, "paper hinge stays fixed");
    }
  }
paper.flipGeo.dispose();
console.log(
  "PASS original Physics runtime modules: all 8 lazy chapters evaluated, 95 readable spreads with actual model functions, formula formatting and bundled Three dependency resolution. No browser/GPU behavior asserted.",
);
