import * as THREE from "three";
import type { BookLesson, ScienceBook } from "./catalog";
import { frameApparatus } from "../cameraFraming";

export const BOOK_PAGE_WIDTH = 4.8;
export const BOOK_PAGE_DEPTH = 6.4;
export const BOOK_TURN_MS = 820;
export const BOOK_SPREAD_TITLES = [
  "Đặt câu hỏi",
  "Khám phá quy luật",
  "Lý giải hiện tượng",
  "Ghi nhớ",
  "Quan sát & kết nối",
  "Tự kiểm tra",
] as const;
export type BookCameraView = "whole" | "text" | "model";
export interface BookSpread {
  lesson: BookLesson;
  lessonIndex: number;
  leaf: number;
  index: number;
}
export function bookSpreads(book: ScienceBook): BookSpread[] {
  return book.lessons.flatMap((lesson, lessonIndex) =>
    BOOK_SPREAD_TITLES.map((_, leaf) => ({
      lesson,
      lessonIndex,
      leaf,
      index: lessonIndex * BOOK_SPREAD_TITLES.length + leaf,
    })),
  );
}
export function bookSpreadIndex(
  book: ScienceBook,
  lessonId?: string,
  leaf = 0,
) {
  const lessonIndex = Math.max(
    0,
    book.lessons.findIndex((lesson) => lesson.id === lessonId),
  );
  return (
    lessonIndex * BOOK_SPREAD_TITLES.length +
    Math.max(
      0,
      Math.min(
        BOOK_SPREAD_TITLES.length - 1,
        Number.isInteger(leaf) ? leaf : 0,
      ),
    )
  );
}
/** A continuous sheet hinged at the spine. Both directions stay above the paper block. */
export function turningPaperPoint(
  u: number,
  z: number,
  progress: number,
  direction: -1 | 1,
) {
  const t = Math.max(0, Math.min(1, progress));
  const angle = Math.PI * (direction === 1 ? t : 1 - t);
  const distance = Math.max(0, Math.min(BOOK_PAGE_WIDTH, u));
  const curl =
    0.38 *
    Math.sin(Math.PI * t) *
    Math.sin((distance / BOOK_PAGE_WIDTH) * Math.PI);
  return [
    distance * Math.cos(angle),
    0.18 + distance * Math.sin(angle) + curl,
    z + 0.055 * Math.sin(Math.PI * t) * Math.sin(z),
  ] as [number, number, number];
}
export function bookTurnProgress(
  now: number,
  start: number,
  reducedMotion = false,
) {
  if (reducedMotion) return 1;
  const t = Math.max(0, Math.min(1, (now - start) / BOOK_TURN_MS));
  return t * t * (3 - 2 * t);
}
export function bookPopupScale(turnProgress: number) {
  return Math.min(
    1,
    Math.abs(2 * Math.max(0, Math.min(1, turnProgress)) - 1) * 1.35,
  );
}
export function popupCameraFrame(
  aspect: number,
  view: BookCameraView | "cover",
) {
  const bounds =
    view === "cover"
      ? new THREE.Box3(
          new THREE.Vector3(0.02, -0.45, -3.4),
          new THREE.Vector3(5.03, 0.55, 3.4),
        )
      : view === "text"
        ? new THREE.Box3(
            new THREE.Vector3(-4.86, -0.15, -3.24),
            new THREE.Vector3(-0.06, 0.3, 3.24),
          )
        : view === "model"
          ? new THREE.Box3(
              new THREE.Vector3(0.02, 0, -3.24),
              new THREE.Vector3(4.9, 3.85, 3.24),
            )
          : new THREE.Box3(
              new THREE.Vector3(-5.03, -0.45, -3.4),
              new THREE.Vector3(5.03, 5.2, 3.4),
            );
  return {
    ...frameApparatus(
      bounds,
      aspect,
      39,
      new THREE.Vector3(0, view === "text" ? 3.8 : 1.65, 1),
    ),
    bounds,
  };
}
