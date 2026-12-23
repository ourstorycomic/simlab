"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import type { BookLesson, ScienceBook } from "@/lib/books/catalog";
import { getBookLesson, normalizeBookSearch } from "@/lib/books/catalog";
import {
  completedLessonCount,
  emptyLessonProgress,
  type LessonProgress,
} from "@/lib/books/progress";
import { getBookReading, bookNumber } from "@/lib/books/simulation";
import { videoForReaction } from "@/lib/experimentVideos";
import { videoPoster } from "@/lib/videoPosters";
import { getReaction } from "@/lib/reactions";
import { getChemicalById } from "@/lib/chemicals";
import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import { WorkspaceGuide } from "@/components/workspace/GuideProvider";
import { guides } from "@/lib/guideCatalog";
import { BookFigure } from "./BookFigure";
import { useBookProgress } from "./useBookProgress";

const BookScene = dynamic(() => import("./BookScene"), {
  ssr: false,
  loading: () => (
    <p className="book-scene-status" role="status">
      Đang mở mô hình 3D…
    </p>
  ),
});
const ReactionVideo = dynamic(
  () => import("@/components/RealReactionVideoModal"),
  { ssr: false },
);
class ViewportBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
const LessonModel = React.memo(function LessonModel({
  lesson,
}: {
  lesson: BookLesson;
}) {
  const [value, setValue] = useState(lesson.control.value),
    [playing, setPlaying] = useState(false),
    [selected, setSelected] = useState(0),
    [view, setView] = useState(0),
    [flat, setFlat] = useState(false),
    [videoOpen, setVideoOpen] = useState(false);
  const reading = getBookReading(lesson.scene, value),
    reaction = ["silver", "copper", "redox"].includes(lesson.scene);
  const orbitOnly = [
    "plant",
    "animal",
    "photosynthesis",
    "atom",
    "water",
    "refraction",
  ].includes(lesson.scene);
  const video = lesson.videoPair
      ? videoForReaction(...lesson.videoPair)
      : undefined,
    poster = video ? videoPoster(video.url) : undefined;
  const first = lesson.videoPair && getChemicalById(lesson.videoPair[0]),
    second = lesson.videoPair && getChemicalById(lesson.videoPair[1]);
  const videoReaction =
    first && second ? getReaction(first, second) : undefined;
  const valueRef = useRef(value);
  valueRef.current = value;
  useEffect(() => {
    if (!playing || !reaction) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const next = Math.min(100, valueRef.current + 2);
      valueRef.current = next;
      setValue(next);
      if (next >= 100) setPlaying(false);
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, reaction]);
  const togglePlaying = () => {
    if (reaction && value >= 100) {
      valueRef.current = 0;
      setValue(0);
    }
    setPlaying((previous) => !previous);
  };
  const reset = () => {
    setPlaying(false);
    setValue(lesson.control.value);
    valueRef.current = lesson.control.value;
    setView((v) => v + 1);
    setSelected(0);
  };
  const diagram = (
    <div className="book-flat-figure">
      <BookFigure scene={lesson.scene} value={value} />
      <p>Sơ đồ tham khảo 2D · Đọc giá trị tính theo thông số ở bên dưới.</p>
    </div>
  );
  return (
    <section
      className="book-model-panel"
      id="book-model-section"
      aria-labelledby="book-model-title"
    >
      <div className="book-model-top">
        <div>
          <span className="book-section-no">02 / KHÁM PHÁ</span>
          <h2 id="book-model-title">Thử để hiểu.</h2>
        </div>
        <div className="book-view-switch" aria-label="Cách xem mô hình">
          <button aria-pressed={!flat} onClick={() => setFlat(false)}>
            3D
          </button>
          <button
            aria-pressed={flat}
            onClick={() => {
              setPlaying(false);
              setFlat(true);
            }}
          >
            Hình 2D
          </button>
        </div>
      </div>
      <p className="book-model-instruction">{lesson.action}</p>
      <div className="book-model-canvas" aria-label={`Mô hình ${lesson.title}`}>
        {flat ? (
          diagram
        ) : (
          <ViewportBoundary
            fallback={
              <>
                <p className="book-model-fallback">
                  Thiết bị chưa mở được 3D. Bạn vẫn có thể học qua sơ đồ và
                  thông số.
                </p>
                {diagram}
              </>
            }
          >
            <BookScene
              lesson={lesson}
              value={value}
              playing={playing}
              selected={selected}
              onSelect={setSelected}
              view={view}
            />
          </ViewportBoundary>
        )}
        {!flat && (
          <span className="book-orbit-hint">
            Kéo để xoay · Cuộn hoặc chụm 2 ngón để thu phóng
          </span>
        )}
      </div>
      <div className="book-model-controls">
        <button
          className="book-button book-button-primary"
          disabled={flat}
          onClick={togglePlaying}
        >
          {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
          {playing
            ? orbitOnly
              ? "Dừng xoay"
              : "Tạm dừng"
            : orbitOnly
              ? "Xoay tự động"
              : reaction && value >= 100
                ? "Chạy lại"
                : "Chạy mô hình"}
        </button>
        <button
          className="book-icon-button"
          aria-label="Đặt lại mô hình"
          title="Đặt lại mô hình"
          onClick={reset}
        >
          <RotateCcw size={17} />
        </button>
        <label className="book-parameter">
          <span>
            {lesson.control.label}
            <output>
              {bookNumber(value, lesson.control.step < 1 ? 1 : 0)}{" "}
              {lesson.control.unit}
            </output>
          </span>
          <input
            aria-label={lesson.control.label}
            type="range"
            min={lesson.control.min}
            max={lesson.control.max}
            step={lesson.control.step}
            value={value}
            onChange={(event) => {
              setPlaying(false);
              setValue(Number(event.target.value));
            }}
          />
        </label>
      </div>
      <div className="book-model-reading" aria-live="polite">
        <span>{reading.label}</span>
        <strong>{reading.value}</strong>
        <small>{reading.detail}</small>
      </div>
      <div className="book-hotspots" aria-label="Khám phá các phần của mô hình">
        {lesson.hotspots.map((point, index) => (
          <button
            key={point.label}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            <span>{index + 1}</span>
            {point.label}
          </button>
        ))}
      </div>
      <div className="book-hotspot-detail" aria-live="polite">
        <strong>{lesson.hotspots[selected]?.label}</strong>
        <p>{lesson.hotspots[selected]?.description}</p>
      </div>
      <div className="book-model-task">
        <span>THỬ THÊM MỘT CHÚT</span>
        <p>{lesson.task}</p>
      </div>
      {video && (
        <>
          <button
            className="book-video-preview"
            onClick={() => setVideoOpen(true)}
          >
            {poster && (
              <Image
                src={poster.src}
                alt="Ảnh xem trước thí nghiệm thực tế"
                width={180}
                height={100}
                unoptimized
                loading="lazy"
              />
            )}
            <span>
              <small>ĐỐI CHIẾU VỚI THỰC TẾ</small>
              <b>
                <Play size={14} /> Xem video phản ứng
              </b>
              <span>Đọc ghi chú điều kiện trước khi so sánh.</span>
            </span>
          </button>
          {videoOpen && (
            <ReactionVideo
              isOpen
              video={video}
              reaction={videoReaction!}
              onClose={() => setVideoOpen(false)}
            />
          )}
        </>
      )}
    </section>
  );
});
function LessonQuiz({
  lesson,
  state,
  onUpdate,
}: {
  lesson: BookLesson;
  state: LessonProgress;
  onUpdate: (change: Partial<LessonProgress>) => void;
}) {
  const correct = lesson.quiz.every(
    (question, index) => state.answers[index] === question.correct,
  );
  return (
    <section
      className="book-quiz"
      id="book-self-check"
      aria-labelledby="book-check-title"
    >
      <div className="book-quiz-heading">
        <div>
          <span className="book-section-no">03 / TỰ KIỂM TRA</span>
          <h2 id="book-check-title">Bạn đã hiểu điều gì?</h2>
        </div>
        <span>
          {Object.keys(state.answers).length}/{lesson.quiz.length} câu đã trả
          lời
        </span>
      </div>
      {lesson.quiz.map((question, i) => (
        <fieldset key={question.question}>
          <legend>
            {i + 1}. {question.question}
          </legend>
          <div role="radiogroup" aria-label={question.question}>
            {question.options.map((option, index) => (
              <label
                key={option}
                className={state.answers[i] === index ? "is-chosen" : ""}
              >
                <input
                  type="radio"
                  name={`book-${lesson.id}-${i}`}
                  checked={state.answers[i] === index}
                  onChange={() => {
                    const answers: Record<string, number> = {
                      ...state.answers,
                      [i]: index,
                    };
                    onUpdate({
                      answers,
                      completed:
                        state.completed &&
                        lesson.quiz.every(
                          (item, n) => answers[n] === item.correct,
                        ),
                    });
                  }}
                />
                <span>{String.fromCharCode(65 + index)}</span>
                {option}
              </label>
            ))}
          </div>
          {state.answers[i] !== undefined && (
            <p
              className={`book-answer-feedback ${state.answers[i] === question.correct ? "is-correct" : ""}`}
              role="status"
            >
              <b>
                {state.answers[i] === question.correct
                  ? "Đúng rồi. "
                  : "Thử lại nhé. "}
              </b>
              {question.explanation}
            </p>
          )}
        </fieldset>
      ))}
      <div className="book-complete-row">
        <button
          className="book-button book-button-primary"
          disabled={!correct || state.completed}
          onClick={() => onUpdate({ completed: true })}
        >
          <Check size={17} />
          {state.completed ? "Đã hoàn thành bài" : "Hoàn thành bài"}
        </button>
        <p>
          {state.completed
            ? "Tiến độ của bài này đã được ghi lại."
            : correct
              ? "Bạn đã trả lời đúng. Bấm để ghi nhận hoàn thành."
              : "Chọn đáp án đúng cho cả hai câu để hoàn thành."}
        </p>
      </div>
    </section>
  );
}
export default function BookReader({
  book,
  requestedLesson,
}: {
  book: ScienceBook;
  requestedLesson?: string;
}) {
  const { progress, ready, saved, update } = useBookProgress(book);
  const [lessonId, setLessonId] = useState(
      getBookLesson(book, requestedLesson).id,
    ),
    [initialized, setInitialized] = useState(false),
    [tocOpen, setTocOpen] = useState(false),
    [focus, setFocus] = useState(false),
    [query, setQuery] = useState("");
  const main = useRef<HTMLDivElement>(null),
    title = useRef<HTMLHeadingElement>(null),
    tocButton = useRef<HTMLButtonElement>(null),
    toc = useRef<HTMLElement>(null);
  const lesson = getBookLesson(book, lessonId),
    index = book.lessons.indexOf(lesson),
    count = completedLessonCount(progress, book),
    state = progress.lessons[lesson.id] || emptyLessonProgress();
  useEffect(() => {
    if (ready && !initialized) {
      if (!requestedLesson && progress.lastLesson)
        setLessonId(progress.lastLesson);
      setInitialized(true);
    }
  }, [ready, initialized, progress.lastLesson, requestedLesson]);
  useEffect(() => {
    if (!initialized) return;
    update((previous) => ({
      ...previous,
      lastLesson: lessonId,
      lessons: {
        ...previous.lessons,
        [lessonId]: {
          ...emptyLessonProgress(),
          ...previous.lessons[lessonId],
          visited: true,
        },
      },
    }));
  }, [lessonId, initialized, update]);
  const change = useCallback(
    (id: string, writeUrl = true) => {
      setLessonId(id);
      setTocOpen(false);
      main.current?.scrollTo({ top: 0 });
      if (writeUrl)
        window.history.pushState({}, "", `/books/${book.id}?lesson=${id}`);
      requestAnimationFrame(() =>
        title.current?.focus({ preventScroll: true }),
      );
    },
    [book.id],
  );
  useEffect(() => {
    const back = () =>
      change(
        getBookLesson(
          book,
          new URLSearchParams(window.location.search).get("lesson") ||
            undefined,
        ).id,
        false,
      );
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [book, change]);
  const updateLesson = (patch: Partial<LessonProgress>) =>
    update((previous) => ({
      ...previous,
      lessons: {
        ...previous.lessons,
        [lesson.id]: {
          ...emptyLessonProgress(),
          ...previous.lessons[lesson.id],
          ...patch,
        },
      },
    }));
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === "Escape") {
        setFocus(false);
        setTocOpen(false);
        tocButton.current?.focus();
        return;
      }
      if (target.closest("input,textarea,select,button,a,[role=dialog]"))
        return;
      if (
        event.altKey &&
        event.key === "ArrowRight" &&
        index < book.lessons.length - 1
      ) {
        event.preventDefault();
        change(book.lessons[index + 1].id);
      }
      if (event.altKey && event.key === "ArrowLeft" && index > 0) {
        event.preventDefault();
        change(book.lessons[index - 1].id);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [book, index, change]);
  useEffect(() => {
    if (!tocOpen || !window.matchMedia("(max-width: 1100px)").matches) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const trigger = tocButton.current;
    const first = toc.current?.querySelector<HTMLInputElement>("input");
    first?.focus();
    const trap = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;
      const nodes = Array.from(
        toc.current?.querySelectorAll<HTMLElement>("button,input,a[href]") ||
          [],
      ).filter((el) => el.getClientRects().length);
      const first = nodes[0],
        last = nodes.at(-1);
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    };
    document.addEventListener("keydown", trap);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", trap);
      trigger?.focus();
    };
  }, [tocOpen]);
  return (
    <div
      className={`book-reader subject-${book.id} ${focus ? "is-focused" : ""}`}
    >
      {!focus && <WorkspaceNavbar currentSubject="books" />}
      <WorkspaceGuide guide={guides.bookReader} />
      <a className="book-skip-link" href="#book-reading-content">
        Đến nội dung bài
      </a>
      <header className="book-reader-bar">
        <Link href="/books" className="book-back-link">
          <ArrowLeft size={17} />
          <span>Kệ sách</span>
        </Link>
        <div className="book-current-title">
          <BookOpen size={19} />
          <strong>{book.title}</strong>
          <span>{book.subtitle}</span>
        </div>
        <div className="book-reader-actions">
          <span className="book-saved-status" role="status">
            {saved
              ? `${count}/${book.lessons.length} bài hoàn thành`
              : "Chưa lưu được · trình duyệt đang chặn lưu trữ"}
          </span>
          <button
            className="book-icon-button"
            aria-label={focus ? "Thoát chế độ tập trung" : "Đọc tập trung"}
            onClick={() => setFocus(!focus)}
          >
            {focus ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </header>
      <div className="book-reading-layout">
        <button
          className={`book-toc-scrim ${tocOpen ? "is-open" : ""}`}
          aria-label="Đóng mục lục"
          onClick={() => setTocOpen(false)}
          tabIndex={-1}
        />
        <aside
          className={`book-toc ${tocOpen ? "is-open" : ""}`}
          ref={toc}
          aria-label="Mục lục sách"
        >
          <div className="book-toc-heading">
            <span>MỤC LỤC</span>
            <button
              className="book-icon-button book-toc-close"
              aria-label="Đóng mục lục"
              onClick={() => setTocOpen(false)}
            >
              <X size={18} />
            </button>
          </div>
          <label className="book-toc-search">
            <Search size={15} />
            <input
              type="search"
              aria-label="Tìm bài trong mục lục"
              placeholder="Tìm bài…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <nav aria-label="Các chương và bài học">
            {book.chapters.map((chapter, chapterIndex) => (
              <div className="book-toc-chapter" key={chapter}>
                <h2>
                  <span>{String(chapterIndex + 1).padStart(2, "0")}</span>
                  {chapter}
                </h2>
                {book.lessons
                  .filter(
                    (item) =>
                      item.chapter === chapter &&
                      normalizeBookSearch(
                        `${item.title} ${item.formula}`,
                      ).includes(normalizeBookSearch(query)),
                  )
                  .map((item) => (
                    <button
                      key={item.id}
                      aria-current={item.id === lesson.id ? "page" : undefined}
                      onClick={() => change(item.id)}
                    >
                      <span className="book-toc-state">
                        {progress.lessons[item.id]?.completed ? (
                          <Check size={13} />
                        ) : (
                          book.lessons.indexOf(item) + 1
                        )}
                      </span>
                      <span>
                        {item.title}
                        <small>
                          Lớp {item.grade} · {item.minutes} phút
                          {progress.lessons[item.id]?.bookmark
                            ? " · Đã đánh dấu"
                            : ""}
                        </small>
                      </span>
                    </button>
                  ))}
              </div>
            ))}
          </nav>
          <div className="book-toc-foot">
            <span>
              {count} / {book.lessons.length} bài hoàn thành
            </span>
            <progress
              aria-label="Tiến độ sách"
              value={count}
              max={book.lessons.length}
            />
            <small>
              {saved
                ? "Tự lưu trên trình duyệt này"
                : "Tiến độ chỉ giữ trong lần mở này"}
            </small>
          </div>
        </aside>
        <div className="book-reading-main" ref={main} id="book-reading-content">
          <div className="book-lesson-toolbar">
            <button
              className="book-button book-toc-toggle"
              ref={tocButton}
              aria-expanded={tocOpen}
              onClick={() => setTocOpen(!tocOpen)}
            >
              <List size={17} />
              Mục lục · {index + 1}/{book.lessons.length}
            </button>
            <span>
              {lesson.chapter} <ChevronRight size={13} /> Bài {index + 1}
            </span>
            <button
              className={`book-button book-bookmark ${state.bookmark ? "is-marked" : ""}`}
              aria-pressed={state.bookmark}
              onClick={() => updateLesson({ bookmark: !state.bookmark })}
            >
              <Bookmark size={16} />
              {state.bookmark ? "Đã đánh dấu" : "Đánh dấu"}
            </button>
          </div>
          {requestedLesson &&
            !book.lessons.some((item) => item.id === requestedLesson) && (
              <p className="book-invalid-lesson" role="status">
                Bài trong liên kết không tồn tại. Đã mở bài đầu tiên của sách.
              </p>
            )}
          <nav className="book-section-jumps" aria-label="Đi nhanh trong bài">
            <a href="#book-text-section">01 · Đọc bài</a>
            <a href="#book-model-section">02 · Thử mô hình</a>
            <a href="#book-self-check">03 · Tự kiểm tra</a>
          </nav>
          <div className="book-spread" key={lesson.id}>
            <article className="book-text-page" id="book-text-section">
              <span className="book-section-no">01 / ĐỌC & DỰ ĐOÁN</span>
              <div className="book-lesson-meta">
                LỚP {lesson.grade}
                <span>·</span>
                {lesson.minutes} PHÚT
              </div>
              <h1 ref={title} tabIndex={-1}>
                {lesson.title}
              </h1>
              <p className="book-opening-question">{lesson.question}</p>
              <div className="book-learning-goal">
                <span>SAU BÀI NÀY, BẠN CÓ THỂ</span>
                <p>{lesson.goal}</p>
              </div>
              {lesson.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="book-formula">
                <span>GHI NHỚ MỐI LIÊN HỆ</span>
                <strong>{lesson.formula}</strong>
                <p>{lesson.formulaNote}</p>
              </div>
              <div className="book-takeaway">
                <Check size={19} />
                <p>{lesson.takeaway}</p>
              </div>
              <div className="book-misconception">
                <strong>Một điều dễ nhầm</strong>
                <p>{lesson.misconception}</p>
              </div>
              <a
                href={lesson.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="book-source-link"
              >
                Nguồn đối chiếu: {lesson.source.title}
                <ExternalLink size={13} />
              </a>
              <a className="book-jump-check" href="#book-self-check">
                Đã đọc xong? Tự kiểm tra <ArrowRight size={15} />
              </a>
            </article>
            <LessonModel lesson={lesson} />
          </div>
          <div className="book-after-reading">
            <LessonQuiz lesson={lesson} state={state} onUpdate={updateLesson} />
            <aside className="book-study-notes">
              <span className="book-section-no">SỔ TAY CỦA BẠN</span>
              <h2>Giữ lại điều vừa khám phá.</h2>
              <label htmlFor="book-note">
                Câu hỏi, nhận xét hoặc số đo muốn nhớ
              </label>
              <textarea
                id="book-note"
                placeholder="Tôi nhận thấy… Tôi muốn thử thêm…"
                maxLength={2000}
                value={state.note}
                onChange={(event) => updateLesson({ note: event.target.value })}
              />
              <small>
                {state.note.length}/2000 ·{" "}
                {saved
                  ? "Lưu trong trình duyệt, riêng theo tài khoản"
                  : "Lưu trữ chưa khả dụng"}
              </small>
              <div className="book-lab-bridge">
                <span>TIẾP TỤC BẰNG THỰC NGHIỆM</span>
                <h3>Đưa câu hỏi này vào lab.</h3>
                <p>
                  Khảo sát thêm thông số, quan sát hiện tượng và đối chiếu với
                  điều vừa đọc.
                </p>
                <Link
                  className="book-button book-button-primary"
                  href={lesson.lab.href}
                >
                  {lesson.lab.label}
                  <ArrowRight size={17} />
                </Link>
              </div>
            </aside>
          </div>
          <footer className="book-page-footer">
            <span>
              SIMLAB / SÁCH THỰC HÀNH
              <span>Nội dung bổ trợ · Mô hình có điều kiện giản lược</span>
            </span>
            <a
              href={lesson.source.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Đọc tài liệu tham khảo <ExternalLink size={13} />
            </a>
          </footer>
        </div>
      </div>
      <nav className="book-reader-pagination" aria-label="Chuyển bài">
        <button
          className="book-button"
          disabled={index === 0}
          onClick={() => change(book.lessons[index - 1].id)}
        >
          <ChevronLeft size={17} />
          <span>Bài trước</span>
        </button>
        <span>
          <b>{String(index + 1).padStart(2, "0")}</b> /{" "}
          {String(book.lessons.length).padStart(2, "0")}
          <small>Alt + ← / → để chuyển bài</small>
        </span>
        {index < book.lessons.length - 1 ? (
          <button
            className="book-button book-button-primary"
            onClick={() => change(book.lessons[index + 1].id)}
          >
            <span>Bài tiếp theo</span>
            <ChevronRight size={17} />
          </button>
        ) : (
          <Link className="book-button book-button-primary" href="/books">
            Chọn sách khác <ArrowRight size={17} />
          </Link>
        )}
      </nav>
    </div>
  );
}
