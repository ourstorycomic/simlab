import React from "react";
import { Check, ChevronRight, Search } from "lucide-react";
import type { ScienceBook } from "@/lib/books/catalog";
import { normalizeBookSearch } from "@/lib/books/catalog";
import type { BookProgress } from "@/lib/books/progress";
import { BOOK_SPREAD_TITLES } from "@/lib/books/popupBook";

export default function BookContents({
  book,
  progress,
  lessonId,
  leaf,
  query,
  onQuery,
  onSelect,
}: {
  book: ScienceBook;
  progress: BookProgress;
  lessonId: string;
  leaf: number;
  query: string;
  onQuery: (query: string) => void;
  onSelect: (id: string, leaf?: number) => void;
}) {
  const matches = book.lessons.filter((item) =>
    normalizeBookSearch(`${item.title} ${item.formula}`).includes(
      normalizeBookSearch(query),
    ),
  );
  return (
    <div className="popup-toc science-book-contents">
      <label>
        <Search size={17} />
        <input
          type="search"
          aria-label="Tìm bài trong sách"
          placeholder="Tìm bài, công thức…"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
        />
      </label>
      {book.chapters.map((chapter, chapterIndex) => (
        <section key={chapter}>
          <h3>
            {String(chapterIndex + 1).padStart(2, "0")} / {chapter}
          </h3>
          {matches
            .filter((item) => item.chapter === chapter)
            .map((item) => (
              <div key={item.id}>
                <button
                  aria-current={item.id === lessonId ? "page" : undefined}
                  onClick={() => onSelect(item.id)}
                >
                  <span>
                    {progress.lessons[item.id]?.completed ? (
                      <Check size={15} />
                    ) : (
                      String(book.lessons.indexOf(item) + 1).padStart(2, "0")
                    )}
                  </span>
                  <span>
                    {item.title}
                    <small>Lớp {item.grade} · 6 trang tương tác</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
                {item.id === lessonId && (
                  <ol
                    className="science-book-leaves"
                    aria-label="Các trang của bài đang đọc"
                  >
                    {BOOK_SPREAD_TITLES.map((title, i) => (
                      <li key={title}>
                        <button
                          aria-current={i === leaf ? "step" : undefined}
                          onClick={() => onSelect(item.id, i)}
                        >
                          <span>{i + 1}</span>
                          {title}
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            ))}
        </section>
      ))}
      {!matches.length && (
        <p className="science-empty-search">
          Không tìm thấy bài. Thử tên chủ đề hoặc công thức khác.
        </p>
      )}
    </div>
  );
}
