import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { SCIENCE_BOOKS } from "../src/lib/books/catalog";
import {
  NATIVE_PHYSICS_CHAPTERS,
  nativePhysicsReaderUrl,
} from "../src/lib/books/nativePhysics";
const origin = process.env.SIMLAB_TEST_URL || "http://127.0.0.1:3001";
async function main() {
  for (const book of SCIENCE_BOOKS.filter((b) => b.id !== "physics")) {
    for (const lesson of book.lessons) {
      const response = await fetch(
        `${origin}/books/${book.id}?lesson=${lesson.id}`,
      );
      assert.equal(response.status, 200, lesson.id);
      const html = await response.text();
      assert.match(html, /class="popup-reader /);
      assert.ok(
        html.includes(lesson.title) && html.includes(lesson.formula),
        lesson.id,
      );
      assert.equal(html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1], lesson.title);
      assert.ok(html.includes('aria-current="page"'));
      assert.ok(
        html.includes('href="' + lesson.lab.href.replace(/&/g, "&amp;") + '"'),
        `lab bridge: ${lesson.id}`,
      );
      if (lesson.model)
        assert.equal(
          (await fetch(`${origin}${lesson.model}`, { method: "HEAD" })).status,
          200,
        );
    }
  }
  const native = await fetch(`${origin}/books/physics`);
  assert.equal(native.status, 200);
  const html = await native.text();
  assert.match(html, /class="native-physics-book workspace /);
  assert.ok(
    html.includes('class="app-header"') &&
      html.includes('aria-label="Thông tin sách"'),
    "shared SimLab navigation and open reading sidebar",
  );
  assert.ok(
    html.includes("physics-mobile-dialog") &&
      html.includes("physics-mobile-panels"),
    "mobile contents/read panel controls",
  );
  assert.ok(html.includes(`src="${nativePhysicsReaderUrl()}"`));
  assert.ok(
    !html.includes('class="popup-reader '),
    "default Physics uses the original engine",
  );
  for (const chapter of NATIVE_PHYSICS_CHAPTERS) {
    for (let i = 1; i <= chapter.pages.length; i++) {
      const result = await fetch(
        `${origin}/books/physics?chapter=${chapter.id}&page=${i}`,
      );
      assert.equal(result.status, 200);
      assert.ok(
        (await result.text()).includes(
          `src="${nativePhysicsReaderUrl(chapter.id, String(i))}"`,
        ),
      );
    }
  }
  const manifest = JSON.parse(
    readFileSync("public/native-physics-book/UPSTREAM.json", "utf8"),
  );
  const resources: string[] = [
    "index.html",
    "native-reader.mjs",
    "reader-storage.mjs",
    "native-embed.css",
    "simlab-scene.mjs",
    "page-drag.mjs",
    "physics-cover.svg",
    ...manifest.entries.map((e: { file: string }) => e.file),
  ];
  let cursor = 0;
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (cursor < resources.length) {
        const file = resources[cursor++];
        const response = await fetch(`${origin}/native-physics-book/${file}`, {
          method: "HEAD",
        });
        assert.equal(response.status, 200, file);
        if (/\.(m?js)$/.test(file))
          assert.match(
            response.headers.get("content-type") || "",
            /javascript/,
            file,
          );
      }
    }),
  );
  const shell = await (
    await fetch(`${origin}/native-physics-book/index.html`)
  ).text();
  assert.match(shell, /src="native-reader.mjs"/);
  assert.match(shell, /SuperBook3D/);
  const legacy = await (
    await fetch(`${origin}/books/physics?lesson=con-lac&page=2`)
  ).text();
  assert.ok(legacy.includes(nativePhysicsReaderUrl(undefined, "2", "con-lac")));
  const fallback = await (
    await fetch(`${origin}/books/physics?chapter=missing`)
  ).text();
  assert.ok(fallback.includes(nativePhysicsReaderUrl("missing")));
  const flat = await fetch(`${origin}/books/physics?lesson=con-lac&view=flat`);
  assert.equal(flat.status, 200);
  assert.ok((await flat.text()).includes('class="book-reader subject-physics'));
  const shelf = await fetch(`${origin}/books`);
  assert.equal(shelf.status, 200);
  const library = await shelf.text();
  for (const book of SCIENCE_BOOKS)
    assert.ok(library.includes(`/books/${book.id}`));
  assert.ok(
    library.includes("physics-cover.svg") && library.includes("SuperBook3D"),
  );
  assert.equal((await fetch(`${origin}/books/missing`)).status, 404);
  console.log(
    `PASS books HTTP: full-viewport original Physics, all 95 spread deep links, ${resources.length} static resources with module MIME types, 12 Chemistry/Biology lessons, flat reader, attribution and invalid-link recovery.`,
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
