import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { SCIENCE_BOOKS } from "../src/lib/books/catalog";
import {
  emptyLessonProgress,
  readBookProgress,
  writeBookProgress,
} from "../src/lib/books/progress";
import {
  BOOK_PAGE_WIDTH,
  BOOK_SPREAD_TITLES,
  BOOK_TURN_MS,
  bookSpreads,
  bookSpreadIndex,
  bookTurnProgress,
  turningPaperPoint,
  bookPopupScale,
  popupCameraFrame,
} from "../src/lib/books/popupBook";
import BookPaper from "../src/components/books/BookPaper";
import BookContents from "../src/components/books/BookContents";
import { emptyBookProgress } from "../src/lib/books/progress";

for (const book of SCIENCE_BOOKS) {
  const spreads = bookSpreads(book);
  assert.equal(spreads.length, book.lessons.length * BOOK_SPREAD_TITLES.length);
  assert.equal(
    new Set(spreads.map((item) => `${item.lesson.id}/${item.leaf}`)).size,
    spreads.length,
  );
  const paperHtml = spreads.map((spread) =>
    renderToStaticMarkup(
      <BookPaper
        spread={spread}
        state={emptyLessonProgress()}
        onUpdate={() => {}}
        onTurn={() => {}}
      />,
    ),
  );
  for (const [index, lesson] of Array.from(book.lessons.entries())) {
    assert.equal(
      bookSpreadIndex(book, lesson.id),
      index * BOOK_SPREAD_TITLES.length,
    );
    const html = paperHtml
      .slice(
        index * BOOK_SPREAD_TITLES.length,
        (index + 1) * BOOK_SPREAD_TITLES.length,
      )
      .join("");
    assert.ok(
      lesson.paragraphs.every((paragraph) => html.includes(paragraph)),
      `${lesson.id}: both original paragraphs appear across the real pages`,
    );
    assert.ok(
      html.includes(lesson.formula) &&
        html.includes(lesson.formulaNote) &&
        html.includes(lesson.misconception),
    );
    assert.ok(
      html.includes(lesson.source.url) &&
        html.includes(lesson.lab.href.replace(/&/g, "&amp;")),
    );
    for (const question of lesson.quiz)
      assert.ok(html.includes(question.question));
    const done = {
      ...emptyLessonProgress(),
      completed: true,
      spread: 5,
      answers: Object.fromEntries(lesson.quiz.map((q, n) => [n, q.correct])),
    };
    const checked = renderToStaticMarkup(
      <BookPaper
        spread={spreads[index * 6 + 5]}
        state={done}
        onUpdate={() => {}}
        onTurn={() => {}}
      />,
    );
    assert.ok(checked.includes("Đã hoàn thành bài"));
  }
  assert.equal(bookSpreadIndex(book, "missing", -3), 0);
  assert.equal(bookSpreadIndex(book, book.lessons[0].id, 50), 5);
  assert.equal(bookSpreadIndex(book, undefined, NaN), 0);
  const quizCopies = renderToStaticMarkup(
    <>
      <BookPaper
        spread={spreads[5]}
        state={emptyLessonProgress()}
        onUpdate={() => {}}
        onTurn={() => {}}
      />
      <BookPaper
        spread={spreads[5]}
        state={emptyLessonProgress()}
        onUpdate={() => {}}
        onTurn={() => {}}
      />
    </>,
  );
  assert.equal(
    new Set(
      Array.from(quizCopies.matchAll(/name="([^"]+)"/g), (match) => match[1]),
    ).size,
    4,
    "paper, sidebar and dialog must not share browser radio groups",
  );
  const contents = renderToStaticMarkup(
    <BookContents
      book={book}
      progress={emptyBookProgress()}
      lessonId={book.lessons[0].id}
      leaf={3}
      query=""
      onQuery={() => {}}
      onSelect={() => {}}
    />,
  );
  assert.equal((contents.match(/aria-current="step"/g) || []).length, 1);
  assert.ok(
    BOOK_SPREAD_TITLES.every((title) =>
      contents.includes(title.replace(/&/g, "&amp;")),
    ),
    "open contents exposes every spread of the selected lesson",
  );
  const bookData = new Map<string, string>();
  const storage = {
    getItem: (key: string) => bookData.get(key) || null,
    setItem: (key: string, value: string) => {
      bookData.set(key, value);
    },
  };
  const lesson = book.lessons[2],
    saved = {
      lastLesson: lesson.id,
      lessons: {
        [lesson.id]: { ...emptyLessonProgress(), visited: true, spread: 5 },
      },
    };
  assert.ok(writeBookProgress(storage, "student", book, saved));
  assert.equal(
    readBookProgress(storage, "student", book).lessons[lesson.id].spread,
    5,
    "resume the exact paper spread after reopening",
  );
}
for (const direction of [-1, 1] as const) {
  for (let step = 0; step <= 100; step++) {
    const progress = step / 100;
    for (const u of [0, 0.2, 1, 2.4, BOOK_PAGE_WIDTH])
      for (const z of [-3.2, 0, 3.2]) {
        const point = turningPaperPoint(u, z, progress, direction);
        assert.ok(point.every(Number.isFinite));
        assert.ok(
          point[1] >= 0.18 - 1e-9,
          "turning paper never penetrates the page block",
        );
        assert.ok(Math.abs(point[0]) <= BOOK_PAGE_WIDTH + 1e-9);
        if (u === 0)
          assert.ok(Math.abs(point[0]) < 1e-12, "the hinge stays on the spine");
      }
  }
  const start = turningPaperPoint(BOOK_PAGE_WIDTH, 0, 0, direction),
    end = turningPaperPoint(BOOK_PAGE_WIDTH, 0, 1, direction);
  assert.ok(
    start[0] * end[0] < 0,
    "the physical page crosses from one side of the spine to the other",
  );
}
assert.equal(bookPopupScale(0.5), 0);
assert.equal(bookPopupScale(0), 1);
assert.equal(bookPopupScale(1), 1);
assert.equal(bookTurnProgress(0, 0), 0);
assert.equal(bookTurnProgress(BOOK_TURN_MS, 0), 1);
assert.equal(bookTurnProgress(3, 0, true), 1);
for (const fps of [4, 15, 30, 60, 144]) {
  let previous = 0,
    commits = 0,
    crossed = false;
  for (let i = 0; i <= fps * 2; i++) {
    const p = bookTurnProgress((i * 1000) / fps, 0);
    assert.ok(p >= previous);
    if (p >= 0.5 && !crossed) {
      crossed = true;
      commits++;
    }
    previous = p;
  }
  assert.equal(commits, 1);
  assert.equal(previous, 1);
}
for (const aspect of [0.5, 0.7, 1, 1.6, 2.4, 3])
  for (const view of ["cover", "whole", "text", "model"] as const) {
    const frame = popupCameraFrame(aspect, view),
      camera = new THREE.PerspectiveCamera(39, aspect, 0.1, 120);
    camera.position.copy(frame.position);
    camera.lookAt(frame.target);
    camera.updateMatrixWorld();
    for (const x of [frame.bounds.min.x, frame.bounds.max.x])
      for (const y of [frame.bounds.min.y, frame.bounds.max.y])
        for (const z of [frame.bounds.min.z, frame.bounds.max.z]) {
          const point = new THREE.Vector3(x, y, z).project(camera);
          assert.ok(
            Math.abs(point.x) < 1 &&
              Math.abs(point.y) < 1 &&
              Math.abs(point.z) < 1,
            `full ${view} bounds at aspect ${aspect}`,
          );
        }
  }
console.log(
  "PASS popup books: 108 real spreads preserve all authored lesson text and quiz content; bidirectional curved paper, fixed spine, non-penetration, collapsed models at midpoint, frame-independent turns, exact-page resume and 24 responsive camera frames",
);
