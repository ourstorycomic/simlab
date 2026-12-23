import assert from "node:assert/strict";
import { SCIENCE_BOOKS } from "../src/lib/books/catalog";
const origin = process.env.SIMLAB_TEST_URL || "http://127.0.0.1:3001";
async function main() {
  for (const book of SCIENCE_BOOKS) {
    for (const lesson of book.lessons) {
      const response = await fetch(
        `${origin}/books/${book.id}?lesson=${lesson.id}`,
      );
      assert.equal(response.status, 200, lesson.id);
      const html = await response.text();
      assert.match(
        html,
        /class="popup-reader /,
        "the default experience is the physical popup book",
      );
      assert.ok(
        html.includes(lesson.title) && html.includes(lesson.formula),
        lesson.id,
      );
      assert.equal(
        html.match(/<h1[^>]*>(.*?)<\/h1>/)?.[1],
        lesson.title,
        `visible reader title: ${lesson.id}`,
      );
      assert.ok(html.includes('aria-current="page"'), "visible active lesson");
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
  for (let page = 1; page <= 6; page++) {
    const response = await fetch(
      `${origin}/books/physics?lesson=con-lac&page=${page}`,
    );
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(
      html.includes(`popup-paper-body leaf-${page - 1}`),
      `specific paper spread ${page} renders`,
    );
  }
  const flat = await fetch(`${origin}/books/physics?lesson=con-lac&view=flat`);
  assert.equal(flat.status, 200);
  assert.ok(
    (await flat.text()).includes('class="book-reader subject-physics'),
    "the accessible flat reader remains available",
  );
  const shelf = await fetch(`${origin}/books`);
  assert.equal(shelf.status, 200);
  const html = await shelf.text();
  for (const book of SCIENCE_BOOKS)
    assert.ok(html.includes(`/books/${book.id}`));
  assert.equal((await fetch(`${origin}/books/missing`)).status, 404);
  const fallback = await (
    await fetch(`${origin}/books/physics?lesson=missing`)
  ).text();
  assert.ok(fallback.includes("Bài trong liên kết không tồn tại"));
  console.log(
    "PASS books HTTP: library, all 18 lesson pages, model files, lab bridges, invalid subject 404 and invalid lesson recovery",
  );
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
