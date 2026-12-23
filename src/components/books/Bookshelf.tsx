"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Clock3,
  MousePointer2,
  Search,
} from "lucide-react";
import {
  SCIENCE_BOOKS,
  normalizeBookSearch,
  type ScienceBook,
} from "@/lib/books/catalog";
import { completedLessonCount } from "@/lib/books/progress";
import { useBookProgress } from "./useBookProgress";
import { BookCover } from "./BookFigure";

function ShelfBook({ book }: { book: ScienceBook }) {
  const { progress, ready } = useBookProgress(book),
    count = completedLessonCount(progress, book);
  const current = book.lessons.find(
    (lesson) => lesson.id === progress.lastLesson,
  );
  return (
    <article className={`shelf-book subject-${book.id}`}>
      <Link
        className="shelf-cover-link"
        href={`/books/${book.id}${current ? `?lesson=${current.id}&page=${(progress.lessons[current.id]?.spread || 0) + 1}` : ""}`}
        aria-label={`Mở sách ${book.title}`}
      >
        <BookCover book={book} />
        <span className="shelf-open-hint">
          Mở sách <ArrowRight size={16} />
        </span>
      </Link>
      <div className="shelf-book-info">
        <div className="shelf-book-meta">
          <span>TẬP {book.edition}</span>
          <span>{book.lessons.length} bài tương tác</span>
        </div>
        <h2>{book.title}</h2>
        <p>{book.description}</p>
        <div className="shelf-chapters">
          {book.chapters.map((chapter) => (
            <span key={chapter}>{chapter}</span>
          ))}
        </div>
        <Link
          className="book-button book-button-primary"
          href={`/books/${book.id}${current ? `?lesson=${current.id}&page=${(progress.lessons[current.id]?.spread || 0) + 1}` : ""}`}
        >
          <BookOpen size={17} />
          {current ? "Đọc tiếp" : "Mở sách"}
          <ArrowRight size={17} />
        </Link>
        <p className="shelf-progress">
          {ready && current ? (
            <>
              <Check size={14} />
              {count}/{book.lessons.length} bài hoàn thành · Đang đọc:{" "}
              {current.title}
            </>
          ) : (
            <>
              <Clock3 size={14} />
              Mỗi bài 6–8 phút · Không cần đăng nhập
            </>
          )}
        </p>
      </div>
    </article>
  );
}
export default function Bookshelf() {
  const [query, setQuery] = useState("");
  const found = query.trim()
    ? SCIENCE_BOOKS.flatMap((book) =>
        book.lessons
          .filter((lesson) =>
            normalizeBookSearch(
              `${book.title} ${lesson.title} ${lesson.chapter} ${lesson.formula}`,
            ).includes(normalizeBookSearch(query)),
          )
          .map((lesson) => ({ book, lesson })),
      )
    : [];
  return (
    <>
      <div className="books-library-top">
        <div>
          <span className="book-eyebrow">THƯ VIỆN HỌC TẬP / 01</span>
          <h1>
            Trang sách mở.
            <br />
            <em>Khoa học chuyển động.</em>
          </h1>
          <p>
            Đọc một điều mới. Chạm vào mô hình để hiểu.
            <br />
            Mang câu hỏi của bạn sang phòng thực hành.
          </p>
          <a className="book-text-link" href="#books-collection">
            Chọn sách của bạn <ArrowRight size={17} />
          </a>
        </div>
        <div className="books-editor-note">
          <span className="book-editor-line" />
          <BookOpen size={28} />
          <h2>
            Học đến đâu,
            <br />
            thử ngay đến đó.
          </h2>
          <p>
            3 cuốn sách · 18 bài mở đầu
            <br />
            Lật trang giấy, xem mô hình dựng lên và ghi chú trong từng bài.
          </p>
          <span className="books-touch-note">
            <MousePointer2 size={16} /> Chuột, bàn phím & cảm ứng
          </span>
        </div>
      </div>
      <section
        className="books-collection"
        id="books-collection"
        aria-labelledby="books-collection-title"
      >
        <div className="books-section-heading">
          <div>
            <span className="book-eyebrow">BỘ SÁCH THỰC HÀNH SIMLAB</span>
            <h2 id="books-collection-title">Hôm nay bạn muốn khám phá gì?</h2>
          </div>
          <label className="book-search">
            <Search size={18} />
            <input
              type="search"
              aria-label="Tìm bài trong bộ sách"
              placeholder="Tìm bài, công thức, hiện tượng…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
        {query.trim() ? (
          <div className="book-search-results" aria-live="polite">
            <p>{found.length} bài phù hợp</p>
            {found.map(({ book, lesson }) => (
              <Link
                key={`${book.id}-${lesson.id}`}
                href={`/books/${book.id}?lesson=${lesson.id}`}
              >
                <span>
                  {book.title} · Lớp {lesson.grade}
                </span>
                <strong>{lesson.title}</strong>
                <ArrowRight size={18} />
              </Link>
            ))}
            {!found.length && (
              <p>Thử từ khóa “tế bào”, “sóng”, “nước” hoặc “kết tủa”.</p>
            )}
          </div>
        ) : (
          <div className="books-shelf">
            {SCIENCE_BOOKS.map((book) => (
              <ShelfBook key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>
      <section className="books-how" aria-label="Cách học với sách">
        <div>
          <span>01</span>
          <h3>Chọn một câu hỏi</h3>
          <p>
            Mục lục mở sẵn. Chọn bài bạn quan tâm, không cần đọc theo thứ tự.
          </p>
        </div>
        <div>
          <span>02</span>
          <h3>Thử trên mô hình</h3>
          <p>
            Xoay để nhìn rõ. Kéo thanh thông số và đọc điều thay đổi ngay bên
            dưới.
          </p>
        </div>
        <div>
          <span>03</span>
          <h3>Tự kiểm tra & thực hành</h3>
          <p>Giải thích đáp án, lưu ghi chú, rồi mở lab để khảo sát sâu hơn.</p>
        </div>
      </section>
      <p className="books-editorial-note">
        Nội dung do SimLab biên soạn theo chủ đề khoa học THPT, có nguồn tham
        khảo ở từng bài. Đây là tài liệu học tập bổ trợ; bộ hiện tại gồm 18 bài,
        không thay thế toàn bộ sách giáo khoa chính thức. Tiến độ lưu trên trình
        duyệt này, tách riêng theo tài khoản.
      </p>
    </>
  );
}
