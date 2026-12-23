"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { getCurrentUser, onDataChange } from "@/lib/storage";
import type { ScienceBook } from "@/lib/books/catalog";
import {
  BOOK_PROGRESS_PREFIX,
  emptyBookProgress,
  readBookProgress,
  writeBookProgress,
  type BookProgress,
} from "@/lib/books/progress";

export function useBookProgress(book: ScienceBook) {
  const [progress, setProgress] = useState<BookProgress>(emptyBookProgress);
  const [ready, setReady] = useState(false);
  const [saved, setSaved] = useState(true);
  const owner = useRef("guest");
  const current = useRef(progress);
  useEffect(() => {
    const load = () => {
      owner.current = getCurrentUser()?.id || "guest";
      let available = true;
      try {
        current.current = readBookProgress(
          window.localStorage,
          owner.current,
          book,
        );
      } catch {
        current.current = emptyBookProgress();
        available = false;
      }
      setProgress(current.current);
      setReady(true);
      setSaved(available);
    };
    load();
    const off = onDataChange(load);
    const receive = (event: StorageEvent) => {
      if (event.key?.startsWith(BOOK_PROGRESS_PREFIX)) load();
    };
    window.addEventListener("storage", receive);
    return () => {
      off();
      window.removeEventListener("storage", receive);
    };
  }, [book]);
  const update = useCallback(
    (change: (previous: BookProgress) => BookProgress) => {
      const next = change(current.current);
      current.current = next;
      setProgress(next);
      try {
        setSaved(
          writeBookProgress(window.localStorage, owner.current, book, next),
        );
      } catch {
        setSaved(false);
      }
    },
    [book],
  );
  return { progress, ready, saved, update };
}
