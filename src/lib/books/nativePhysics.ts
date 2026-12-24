import chapters from "@/data/native-physics-chapters.json";
import { NATIVE_BOOK_RUNTIME } from "./runtime";

export const NATIVE_PHYSICS_CHAPTERS = chapters;
export const NATIVE_PHYSICS_SPREADS = chapters.reduce(
  (sum, chapter) => sum + chapter.pages.length,
  0,
);

export function nativePhysicsReaderUrl(
  chapter?: string,
  page?: string,
  legacyLesson?: string,
) {
  const selected = chapters.find((entry) => entry.id === chapter);
  // Old SimLab lesson links open the original contents, never the replaced model.
  const id = selected?.id || (chapter || legacyLesson ? "muc-luc" : "");
  const requested = Number(page);
  const bounded =
    Number.isInteger(requested) && requested > 0
      ? Math.min(requested, selected?.pages.length || 1)
      : 1;
  return `${NATIVE_BOOK_RUNTIME}index.html#/vat-li/${id ? `${id}/${bounded}` : ""}`;
}
