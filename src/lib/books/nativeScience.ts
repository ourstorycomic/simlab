import type { ScienceBook } from "./catalog";
import type { BookSceneKind } from "./catalog";
import { BOOK_SPREAD_TITLES } from "./popupBook";
import { bookPageActivities } from "./pageActivities";
import { NATIVE_BOOK_RUNTIME } from "./runtime";
import {
  NATIVE_PHYSICS_CHAPTERS,
  nativePhysicsReaderUrl,
} from "./nativePhysics";

export interface NativeBookModelOption {
  id: string;
  chapter: string;
  page: number;
  title: string;
  group: string;
  preview?: BookSceneKind;
  value?: number;
  activityKind?: string;
}
export function nativeBookModelOptions(
  book: ScienceBook,
): NativeBookModelOption[] {
  if (book.id === "physics")
    return NATIVE_PHYSICS_CHAPTERS.flatMap((chapter) =>
      chapter.pages.map((title, index) => ({
        id: `${chapter.id}/${index + 1}`,
        chapter: chapter.id,
        page: index + 1,
        title,
        group: chapter.title,
      })),
    );
  return book.lessons.flatMap((lesson) =>
    bookPageActivities(lesson.scene).map((activity, index) => ({
      id: `${lesson.id}/${index + 1}`,
      chapter: lesson.id,
      page: index + 1,
      title: activity.title,
      group: lesson.title,
      preview: lesson.scene,
      value: lesson.control.value,
      activityKind: activity.kind,
    })),
  );
}

export function nativeBookChapters(book: ScienceBook) {
  if (book.id === "physics") return NATIVE_PHYSICS_CHAPTERS;
  return book.lessons.map((lesson, index) => ({
    id: lesson.id,
    no: index + 1,
    title: lesson.title,
    grade: `Lớp ${lesson.grade}`,
    summary: lesson.goal,
    pages: bookPageActivities(lesson.scene).map((activity) => activity.title),
  }));
}
export function nativeBookReaderUrl(
  book: ScienceBook,
  chapter?: string,
  page?: string,
  lesson?: string,
) {
  if (book.id === "physics")
    return nativePhysicsReaderUrl(chapter, page, lesson);
  const found = book.lessons.find((item) => item.id === (chapter || lesson));
  const selected = found?.id || (chapter || lesson ? "muc-luc" : "");
  const requested = Number(page);
  const bounded =
    Number.isInteger(requested) && requested > 0
      ? Math.min(requested, found ? BOOK_SPREAD_TITLES.length : 1)
      : 1;
  return `${NATIVE_BOOK_RUNTIME}index.html?subject=${book.id}#/${book.id}/${selected ? `${selected}/${bounded}` : ""}`;
}
