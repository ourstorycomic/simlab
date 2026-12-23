import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  SCIENCE_BOOKS,
  getBookLesson,
  getScienceBook,
  normalizeBookSearch,
} from "../src/lib/books/catalog";
import {
  bookProgressKey,
  completedLessonCount,
  emptyBookProgress,
  emptyLessonProgress,
  readBookProgress,
  writeBookProgress,
} from "../src/lib/books/progress";
import {
  advanceBookClock,
  getBookReading,
  neutralizationPH,
} from "../src/lib/books/simulation";
import { getChemicalById } from "../src/lib/chemicals";
import { getReaction } from "../src/lib/reactions";
import { videoForReaction } from "../src/lib/experimentVideos";
import { experiments } from "../src/lib/experiments";
import { PHYSICS_2D_LESSONS } from "../src/lib/physics2dCatalog";
import { BookCover } from "../src/components/books/BookFigure";
import * as THREE from "three";
import { bookSceneBounds, frameBookScene } from "../src/lib/books/framing";
import {
  nativeBookModelOptions,
  nativeBookReaderUrl,
} from "../src/lib/books/nativeScience";
import BookModelGallery from "../src/components/books/BookModelGallery";

for (const subject of SCIENCE_BOOKS) {
  const options = nativeBookModelOptions(subject);
  assert.equal(options.length, subject.id === "physics" ? 95 : 36);
  assert.equal(
    new Set(options.map((option) => option.id)).size,
    options.length,
  );
  for (const option of options) {
    const target = nativeBookReaderUrl(
      subject,
      option.chapter,
      String(option.page),
    );
    assert.ok(target.endsWith(`/${option.chapter}/${option.page}`));
  }
  const gallery = renderToStaticMarkup(
    <BookModelGallery
      options={options}
      activeId={options[1].id}
      disabled={false}
      onSelect={() => {}}
    />,
  );
  assert.equal(
    (gallery.match(/aria-pressed="true"/g) || []).length,
    1,
    "only the current model is selected",
  );
  for (const option of options)
    assert.ok(
      gallery.includes(option.title.replaceAll("&", "&amp;")),
      `${option.id}: discoverable model title`,
    );
}

assert.deepEqual(
  SCIENCE_BOOKS.map((book) => book.id),
  ["physics", "chemistry", "biology"],
);
let lessons = 0,
  questions = 0,
  models = 0,
  videos = 0;
for (const book of SCIENCE_BOOKS) {
  assert.equal(
    new Set(book.lessons.map((lesson) => lesson.id)).size,
    book.lessons.length,
  );
  assert.equal(getScienceBook(book.id), book);
  assert.equal(getBookLesson(book, "invalid"), book.lessons[0]);
  const cover = renderToStaticMarkup(<BookCover book={book} />);
  assert.ok(cover.includes(book.title));
  for (const lesson of book.lessons) {
    lessons++;
    assert.ok(book.chapters.includes(lesson.chapter));
    assert.ok(
      lesson.paragraphs.every((paragraph) => paragraph.length > 100),
      lesson.id,
    );
    assert.ok(
      lesson.goal &&
        lesson.formula &&
        lesson.formulaNote &&
        lesson.misconception,
    );
    assert.equal(new URL(lesson.source.url).hostname, "openstax.org");
    assert.ok(
      lesson.control.value >= lesson.control.min &&
        lesson.control.value <= lesson.control.max,
    );
    for (const value of [
      lesson.control.min,
      lesson.control.value,
      lesson.control.max,
    ]) {
      const reading = getBookReading(lesson.scene, value);
      assert.ok(
        reading.value && !/NaN|Infinity|undefined/.test(reading.value),
        lesson.id,
      );
    }
    assert.ok(
      lesson.hotspots.length >= 2 &&
        lesson.hotspots.every((item) => item.label && item.description),
    );
    for (const question of lesson.quiz) {
      questions++;
      assert.ok(
        Number.isInteger(question.correct) &&
          question.correct >= 0 &&
          question.correct < question.options.length,
      );
      assert.ok(question.explanation.length > 5);
      assert.equal(new Set(question.options).size, question.options.length);
    }
    if (lesson.model) {
      models++;
      assert.ok(existsSync(`public${lesson.model}`), lesson.model);
    }
    if (lesson.videoPair) {
      videos++;
      const [a, b] = lesson.videoPair.map(getChemicalById);
      assert.ok(a && b, `${lesson.id}: video pair uses actual chemical ids`);
      const reaction = getReaction(a, b);
      assert.ok(reaction && reaction.type !== "none", lesson.id);
      assert.ok(
        videoForReaction(...lesson.videoPair),
        `${lesson.id}: actual matching video exists`,
      );
    }
    const url = new URL(lesson.lab.href, "http://simlab.test");
    assert.ok(["/lab", "/physics", "/biology"].includes(url.pathname));
    if (url.searchParams.has("experiment"))
      assert.ok(
        experiments.some(
          (exp) => exp.id === url.searchParams.get("experiment"),
        ),
      );
    if (url.pathname === "/physics")
      assert.ok(
        PHYSICS_2D_LESSONS.some(
          (item) => item.id === url.searchParams.get("mode"),
        ),
      );
    if (url.searchParams.has("first"))
      assert.ok(
        getChemicalById(url.searchParams.get("first")!) &&
          getChemicalById(url.searchParams.get("second")!),
      );
  }
}
assert.equal(lessons, 18);
for (const book of SCIENCE_BOOKS)
  for (const lesson of book.lessons) {
    if (lesson.model) continue;
    for (const aspect of [0.65, 0.85, 1, 1.5, 2.4]) {
      const box = bookSceneBounds(lesson.scene),
        frame = frameBookScene(lesson.scene, aspect);
      const camera = new THREE.PerspectiveCamera(43, aspect, 0.1, 100);
      camera.position.copy(frame.position);
      camera.lookAt(frame.target);
      camera.updateMatrixWorld();
      for (const x of [box.min.x, box.max.x])
        for (const y of [box.min.y, box.max.y])
          for (const z of [box.min.z, box.max.z]) {
            const point = new THREE.Vector3(x, y, z).project(camera);
            assert.ok(
              Math.abs(point.x) < 1 &&
                Math.abs(point.y) < 1 &&
                point.z > -1 &&
                point.z < 1,
              `${lesson.id}: full model bounds visible at aspect ${aspect}`,
            );
          }
    }
  }
assert.equal(questions, 36);
assert.equal(models, 5);
assert.equal(videos, 4);
assert.equal(normalizeBookSearch("TẾ BÀO ĐỘNG VẬT"), "te bao dong vat");
assert.equal(normalizeBookSearch("Kết tủa"), "ket tua");
const close = (actual: number, expected: number, tolerance = 0.0001) =>
  assert.ok(Math.abs(actual - expected) < tolerance, `${actual} ≠ ${expected}`);
for (const fps of [4, 10, 15, 30, 60, 144]) {
  let elapsed = 0;
  for (let frame = 0; frame < fps * 12; frame++)
    elapsed = advanceBookClock(elapsed, 1 / fps, true);
  close(elapsed, 12);
  close(Math.cos(Math.sqrt(9.81) * elapsed), Math.cos(Math.sqrt(9.81) * 12));
  close(advanceBookClock(elapsed, 4, false), elapsed);
  close(advanceBookClock(elapsed, 2.5, true), elapsed + 2.5);
}
close(advanceBookClock(3, NaN, true), 3);
close(advanceBookClock(3, -1, true), 3);
close(neutralizationPH(0), 2);
close(neutralizationPH(10), 7);
close(neutralizationPH(20), 14 + Math.log10(0.0001 / 0.03));
for (let i = 0; i < 200; i++)
  assert.ok(neutralizationPH((i + 1) / 10) >= neutralizationPH(i / 10));
assert.equal(getBookReading("pendulum", 1).value, "2,01 s");
assert.equal(getBookReading("circuit", 6).value, "0,60 A");
assert.equal(getBookReading("gas", 2).value, "200 kPa");
assert.equal(getBookReading("waves", 2).value, "1,00 m");
assert.equal(getBookReading("osmosis", 1).value, "Cân bằng hai chiều");
assert.equal(getBookReading("osmosis", 0.5).value, "Phải → trái");
assert.equal(getBookReading("osmosis", 2).value, "Trái → phải");

const data = new Map<string, string>();
const storage = {
  getItem: (key: string) => data.get(key) ?? null,
  setItem: (key: string, value: string) => {
    data.set(key, value);
  },
};
const book = SCIENCE_BOOKS[0],
  lesson = book.lessons[0];
const progress = {
  lastLesson: lesson.id,
  lessons: {
    [lesson.id]: {
      ...emptyLessonProgress(),
      visited: true,
      completed: true,
      bookmark: true,
      note: "Dây dài hơn, chu kỳ lớn hơn.",
      answers: Object.fromEntries(
        lesson.quiz.map((item, index) => [index, item.correct]),
      ),
    },
  },
};
assert.ok(writeBookProgress(storage, "student-a", book, progress));
const restored = readBookProgress(storage, "student-a", book);
assert.deepEqual(
  restored,
  progress,
  "reopening recovers answers, bookmark, note, last lesson and completion",
);
assert.equal(completedLessonCount(restored, book), 1);
assert.deepEqual(
  readBookProgress(storage, "student-b", book),
  emptyBookProgress(),
  "accounts are isolated",
);
assert.deepEqual(
  readBookProgress(storage, "guest", book),
  emptyBookProgress(),
  "guest does not inherit account progress",
);
data.set(
  bookProgressKey("student-a", book.id),
  '{"lastLesson":"wrong","lessons":{"con-lac":{"completed":true,"answers":{"0":-1,"1":999},"note":5},"injected":{"completed":true}}}',
);
const cleaned = readBookProgress(storage, "student-a", book);
assert.equal(cleaned.lastLesson, "");
assert.equal(cleaned.lessons[lesson.id].completed, false);
assert.equal(cleaned.lessons[lesson.id].note, "");
assert.ok(!cleaned.lessons.injected);
data.set(bookProgressKey("student-a", book.id), "broken JSON");
assert.deepEqual(
  readBookProgress(storage, "student-a", book),
  emptyBookProgress(),
);
assert.equal(
  writeBookProgress(
    {
      setItem: () => {
        throw new Error("quota");
      },
    },
    "a",
    book,
    progress,
  ),
  false,
);
console.log(
  `PASS books: ${lessons} lessons, ${questions} questions, ${models} real-model lessons, ${videos} video bindings; scientific readouts, titration, lab links, account-isolated durable progress and corrupt-storage recovery`,
);
