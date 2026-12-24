import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import ts from "typescript";
import { pathToFileURL } from "node:url";
import { NATIVE_BOOK_RUNTIME } from "../src/lib/books/runtime";
import {
  NATIVE_PHYSICS_CHAPTERS,
  NATIVE_PHYSICS_SPREADS,
  nativePhysicsReaderUrl,
} from "../src/lib/books/nativePhysics";

async function main() {
  const { physicsTimingOverride } = await import(
    pathToFileURL(path.resolve("scripts/native-physics/physics-overrides.mjs"))
      .href
  );
  const { readerPresentationOverride } = await import(
    pathToFileURL(path.resolve("scripts/native-physics/presentation-overrides.mjs")).href
  );
  const base = path.resolve("public/native-physics-book");
  const read = (name: string) => readFileSync(path.join(base, name), "utf8");
  const manifest = JSON.parse(read("UPSTREAM.json"));
  const hash = (file: string) =>
    createHash("sha256").update(readFileSync(file)).digest("hex");
  for (const entry of manifest.entries) {
    assert.equal(
      hash(path.join(base, entry.file)),
      entry.bundledSha256,
      `bundle integrity: ${entry.file}`,
    );
    if (existsSync("superbook3d-local"))
      assert.equal(
        hash(path.resolve("superbook3d-local", entry.file)),
        entry.sourceSha256,
        `reference preserved: ${entry.file}`,
      );
    if (
      entry.file.startsWith("js/mon/vat-li/") ||
      [
        "js/engine/stage.js",
        "js/engine/scenery.js",
        "js/engine/city-vat-li.js",
      ].includes(entry.file)
    ) {
      if (
        ["js/mon/vat-li/nhiet-c.js", "js/mon/vat-li/nhiet-d.js"].includes(
          entry.file,
        )
      ) {
        if (existsSync("superbook3d-local"))
          assert.equal(
            read(entry.file),
            physicsTimingOverride(
              entry.file,
              readFileSync(
                path.resolve("superbook3d-local", entry.file),
                "utf8",
              ),
            ),
            "only explicit realtime timing overrides apply",
          );
        assert.equal(entry.adjustment, "SimLab realtime heating (1x)");
      } else if (entry.file === "js/engine/stage.js") {
        if (existsSync("superbook3d-local"))
          assert.equal(read(entry.file), readerPresentationOverride(entry.file,
            readFileSync(path.resolve("superbook3d-local", entry.file), "utf8")),
            "engine differs only by its explicit cover imprint");
        assert.ok(entry.presentation);
      } else
        assert.equal(
          entry.sourceSha256,
          entry.bundledSha256,
          `original chapter/model/engine unchanged: ${entry.file}`,
        );
    }
  }
  assert.equal(NATIVE_PHYSICS_CHAPTERS.length, 8);
  assert.equal(NATIVE_PHYSICS_SPREADS, 95);
  assert.ok(
    !manifest.entries.some(
      (entry: { file: string }) =>
        entry.file.includes("mon/tin-hoc") || entry.file === "js/app.js",
    ),
  );
  const html = read("index.html");
  for (const id of [
    "stage-wrap",
    "stage",
    "css-layer",
    "stage-status",
    "info-card",
    "stage-controls",
    "open-hint",
    "btn-open",
    "flat-page",
    "bar",
    "bar-no",
    "bar-title",
    "btn-prev",
    "btn-next",
    "btn-shelf",
    "btn-toc",
    "btn-sound",
    "btn-view-text",
    "btn-view-model",
    "btn-view-book",
    "toc",
    "toc-list",
    "toc-close",
  ])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.match(html, /src="book-bootstrap.mjs"/);
  assert.doesNotMatch(html, /superbook/i);
  assert.ok(read("js/main.js").includes("`${P.title} · SimLab`"));
  assert.ok(read("js/tour.js").includes("Khám phá sách tương tác SimLab"));
  assert.ok(
    html.includes('body class="simlab-reader"'),
    "solid SimLab reader theme",
  );
  assert.ok(!html.includes('src="js/app.js"'));
  assert.match(read("js/engine/stage.js"), /FLIP_MS = 1000/);
  assert.match(read("js/settings.js"), /store.get\('scenery', 'desk'\)/);
  for (const prop of ["deskLamp", "pencilCup", "ruler", "bookStack"])
    assert.ok(
      read("js/engine/scenery.js").includes(prop),
      `original desk decoration: ${prop}`,
    );
  assert.ok(read("js/engine/scenery.js").includes("buildPhysicsPark"));

  // Follow the actual ES module graph including lazy imports. Dynamic chapter
  // imports are separately seeded from their original metadata.
  const queue = [
    "book-bootstrap.mjs",
    "native-reader.mjs",
    "js/main.js",
    "js/mon/vat-li/index.js",
    ...NATIVE_PHYSICS_CHAPTERS.map((c) => `js/mon/vat-li/${c.file.slice(2)}`),
  ];
  const visited = new Set<string>();
  const resolve = (from: string, specifier: string) => {
    if (specifier === "three") return "vendor/three/build/three.module.js";
    if (specifier.startsWith("three/addons/"))
      return (
        "vendor/three/examples/jsm/" + specifier.slice("three/addons/".length)
      );
    if (specifier.startsWith("/native-physics-book/"))
      return specifier.slice("/native-physics-book/".length);
    assert.ok(
      specifier.startsWith("."),
      `unexpected remote/bare module: ${from} → ${specifier}`,
    );
    return path.posix.normalize(
      path.posix.join(path.posix.dirname(from), specifier),
    );
  };
  while (queue.length) {
    const file = queue.pop()!;
    if (visited.has(file)) continue;
    visited.add(file);
    assert.ok(existsSync(path.join(base, file)), `module exists: ${file}`);
    const source = ts.createSourceFile(
      file,
      read(file),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.JS,
    );
    const walk = (node: ts.Node) => {
      let specifier: string | undefined;
      if (
        (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier)
      )
        specifier = node.moduleSpecifier.text;
      if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword &&
        node.arguments[0] &&
        ts.isStringLiteral(node.arguments[0])
      )
        specifier = node.arguments[0].text;
      if (specifier) queue.push(resolve(file, specifier));
      ts.forEachChild(node, walk);
    };
    walk(source);
  }
  for (const file of [
    "vendor/google-fonts.css",
    "fonts/sach-xua/sach-xua.css",
  ]) {
    for (const [, url] of Array.from(
      read(file).matchAll(/url\(['"]?([^)'"\s]+)['"]?\)/g),
    )) {
      if (url.startsWith("data:")) continue;
      assert.ok(
        existsSync(
          path.join(
            base,
            resolve(file, url.startsWith("/") ? url : "./" + url),
          ),
        ),
        `font: ${url}`,
      );
    }
  }
  assert.equal(
    nativePhysicsReaderUrl(),
    `${NATIVE_BOOK_RUNTIME}index.html#/vat-li/`,
  );
  assert.ok(
    nativePhysicsReaderUrl("vat-li-nhiet", "999").endsWith("/vat-li-nhiet/11"),
  );
  assert.ok(nativePhysicsReaderUrl("hat-nhan", "-1").endsWith("/hat-nhan/1"));
  assert.ok(nativePhysicsReaderUrl("bad<script>", "3").endsWith("/muc-luc/1"));
  assert.ok(
    nativePhysicsReaderUrl(undefined, "2", "con-lac").endsWith("/muc-luc/1"),
  );

  const { scopedBookStorage, archivedPhysicsAccess } = await import(
    "../public/native-physics-book/reader-storage.mjs"
  );
  const values = new Map<string, string>([["simlab:unrelated", "keep"]]);
  const storage = {
    get length() {
      return values.size;
    },
    getItem(k: string) {
      return values.get(k) ?? null;
    },
    setItem(k: string, v: string) {
      values.set(k, v);
    },
    removeItem(k: string) {
      values.delete(k);
    },
    key(i: number) {
      return Array.from(values.keys())[i] ?? null;
    },
  };
  const a = scopedBookStorage(storage, "student-a"),
    b = scopedBookStorage(storage, "student-b");
  a.setItem("tourDone", "2");
  a.setItem("lastPage:vat-li", "hat-nhan/4");
  a.setItem(
    "progress-v1:vat-li",
    JSON.stringify({ seen: { "hat-nhan": [4] }, quiz: { one: { score: 1 } } }),
  );
  assert.equal(b.getItem("tourDone"), null);
  assert.equal(b.getItem("lastPage:vat-li"), null);
  const reopened = scopedBookStorage(storage, "student-a");
  assert.equal(
    reopened.getItem("tourDone"),
    "2",
    "completed/skipped native guide persists across reentry",
  );
  assert.equal(reopened.getItem("lastPage:vat-li"), "hat-nhan/4");
  assert.equal(
    JSON.parse(reopened.getItem("progress-v1:vat-li")!).quiz.one.score,
    1,
  );
  b.setItem("tourDone", "2");
  a.clear();
  assert.equal(a.length, 0);
  assert.equal(b.length, 1);
  assert.equal(values.get("simlab:unrelated"), "keep");
  const snapshot = JSON.parse(read("public-api-snapshot.json"));
  assert.equal(
    archivedPhysicsAccess(snapshot),
    snapshot.responses["/api/access/vat-li"],
  );
  assert.throws(() =>
    archivedPhysicsAccess({
      responses: {
        "/api/access/vat-li": {
          ...snapshot.responses["/api/access/vat-li"],
          price: 100,
        },
      },
    }),
  );
  console.log(
    `PASS native Physics: ${manifest.entries.length} file hashes, ${visited.size} resolved modules, 8 chapters/95 spreads, original page-turn/model/scenery preservation, fonts, legacy routing, free snapshot and account-isolated durable progress.`,
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
