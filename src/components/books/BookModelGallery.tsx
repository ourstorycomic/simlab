import React from "react";
import { Box, Check } from "lucide-react";
import { BookFigure } from "./BookFigure";
import BookActivityPreview from "./BookActivityPreview";
import { normalizeBookSearch } from "@/lib/books/catalog";
import type { NativeBookModelOption } from "@/lib/books/nativeScience";

export default function BookModelGallery({
  options,
  activeId,
  disabled,
  onSelect,
}: {
  options: NativeBookModelOption[];
  activeId?: string;
  disabled: boolean;
  onSelect: (option: NativeBookModelOption) => void;
}) {
  const [search, setSearch] = React.useState("");
  const matches = options.filter((option) =>
    normalizeBookSearch(`${option.title} ${option.group}`).includes(
      normalizeBookSearch(search),
    ),
  );
  return (
    <>
      <label className="book-model-search">
        <span>Tìm mô hình hoặc thao tác</span>
        <input
          type="search"
          placeholder="Ví dụ: buret, lọc, màng tế bào…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <div
        className="book-model-gallery"
        role="group"
        aria-label="Chọn mô hình trong sách"
      >
        {matches.map((option) => (
          <button
            type="button"
            key={option.id}
            className="book-model-card"
            aria-pressed={activeId === option.id}
            disabled={disabled}
            onClick={() => onSelect(option)}
          >
            {option.activityKind &&
            !option.activityKind.startsWith("specimen-") ? (
              <div className="book-model-preview">
                <BookActivityPreview
                  kind={option.activityKind}
                  title={option.title}
                />
              </div>
            ) : option.preview ? (
              <div className="book-model-preview">
                <BookFigure scene={option.preview} value={option.value} />
              </div>
            ) : (
              <span className="book-model-chapter">
                <Box size={20} />
                {option.group}
              </span>
            )}
            <span className="book-model-card-copy">
              <small>
                {String(options.indexOf(option) + 1).padStart(2, "0")} ·{" "}
                {option.preview ? option.group : `Trang ${option.page}`}
              </small>
              <strong>{option.title}</strong>
              <span>
                {activeId === option.id ? (
                  <>
                    <Check size={13} />
                    Đang xem
                  </>
                ) : (
                  "Mở mô hình →"
                )}
              </span>
            </span>
          </button>
        ))}
        {!matches.length && (
          <p>Không tìm thấy mô hình phù hợp. Thử từ khóa khác.</p>
        )}
      </div>
    </>
  );
}
