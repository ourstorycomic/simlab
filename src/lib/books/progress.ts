import type { ScienceBook } from "./catalog";

export const BOOK_PROGRESS_PREFIX = "simlab:books:v1:";
export interface LessonProgress {
  visited: boolean;
  completed: boolean;
  answers: Record<string, number>;
  bookmark: boolean;
  note: string;
  spread: number;
}
export interface BookProgress {
  lastLesson: string;
  lessons: Record<string, LessonProgress>;
}
export const emptyLessonProgress = (): LessonProgress => ({
  visited: false,
  completed: false,
  answers: {},
  bookmark: false,
  note: "",
  spread: 0,
});
export const emptyBookProgress = (): BookProgress => ({
  lastLesson: "",
  lessons: {},
});
export function bookProgressKey(owner: string, bookId: string) {
  return `${BOOK_PROGRESS_PREFIX}${encodeURIComponent(owner || "guest")}:${bookId}`;
}
export function readBookProgress(
  storage: Pick<Storage, "getItem">,
  owner: string,
  book: ScienceBook,
): BookProgress {
  try {
    const raw = JSON.parse(
      storage.getItem(bookProgressKey(owner, book.id)) || "null",
    );
    if (!raw || typeof raw !== "object") return emptyBookProgress();
    const result = emptyBookProgress();
    for (const lesson of book.lessons) {
      const saved = raw.lessons?.[lesson.id];
      if (!saved || typeof saved !== "object") continue;
      const answers: Record<string, number> = {};
      lesson.quiz.forEach((question, i) => {
        const answer = saved.answers?.[i];
        if (
          Number.isInteger(answer) &&
          answer >= 0 &&
          answer < question.options.length
        )
          answers[i] = answer;
      });
      const allCorrect = lesson.quiz.every(
        (question, i) => answers[i] === question.correct,
      );
      result.lessons[lesson.id] = {
        visited: saved.visited === true,
        completed: saved.completed === true && allCorrect,
        answers,
        bookmark: saved.bookmark === true,
        note: typeof saved.note === "string" ? saved.note.slice(0, 2000) : "",
        spread:
          Number.isInteger(saved.spread) &&
          saved.spread >= 0 &&
          saved.spread <= 5
            ? saved.spread
            : 0,
      };
    }
    result.lastLesson = book.lessons.some(
      (lesson) => lesson.id === raw.lastLesson,
    )
      ? raw.lastLesson
      : "";
    return result;
  } catch {
    return emptyBookProgress();
  }
}
export function writeBookProgress(
  storage: Pick<Storage, "setItem">,
  owner: string,
  book: ScienceBook,
  progress: BookProgress,
): boolean {
  try {
    storage.setItem(bookProgressKey(owner, book.id), JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
export function completedLessonCount(
  progress: BookProgress,
  book: ScienceBook,
) {
  return book.lessons.filter((lesson) => progress.lessons[lesson.id]?.completed)
    .length;
}
