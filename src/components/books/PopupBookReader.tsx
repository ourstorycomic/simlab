"use client";
import React, { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  List,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  StickyNote,
} from "lucide-react";
import type { ScienceBook } from "@/lib/books/catalog";
import {
  bookSpreads,
  bookSpreadIndex,
  BOOK_SPREAD_TITLES,
  type BookCameraView,
} from "@/lib/books/popupBook";
import {
  completedLessonCount,
  emptyLessonProgress,
  type LessonProgress,
} from "@/lib/books/progress";
import { getBookReading, bookNumber } from "@/lib/books/simulation";
import { videoForReaction } from "@/lib/experimentVideos";
import { videoPoster } from "@/lib/videoPosters";
import { getChemicalById } from "@/lib/chemicals";
import { getReaction } from "@/lib/reactions";
import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import Modal from "@/components/workspace/Modal";
import { WorkspaceGuide } from "@/components/workspace/GuideProvider";
import { guides } from "@/lib/guideCatalog";
import BookPaper from "./BookPaper";
import BookContents from "./BookContents";
import BookFullscreenButton from "./BookFullscreenButton";
import { BookFigure } from "./BookFigure";
import { useBookProgress } from "./useBookProgress";
import type { BookTurn } from "./PopupBookStage";

const BookStage = dynamic(() => import("./PopupBookStage"), { ssr: false });
const MobileBookScene = dynamic(() => import("./BookScene"), { ssr: false });
const ReactionVideo = dynamic(
  () => import("@/components/RealReactionVideoModal"),
  { ssr: false },
);
class PopupBoundary extends React.Component<
  { children: React.ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function PopupBookReader({
  book,
  requestedLesson,
  requestedPage,
}: {
  book: ScienceBook;
  requestedLesson?: string;
  requestedPage?: string;
}) {
  const spreads = React.useMemo(() => bookSpreads(book), [book]);
  const { progress, ready, saved, update } = useBookProgress(book);
  const [index, setIndex] = useState(
    bookSpreadIndex(book, requestedLesson, Number(requestedPage || 1) - 1),
  );
  const [initialized, setInitialized] = useState(false),
    [open, setOpen] = useState(true),
    [stageReady, setStageReady] = useState(false),
    [failed, setFailed] = useState(false),
    [focus, setFocus] = useState(false);
  const [compact, setCompact] = useState(false);
  const [panel, setPanel] = useState<"contents" | "reading" | "help">(
    "contents",
  );
  const [readingOpen, setReadingOpen] = useState(false);
  const [cameraView, setCameraView] = useState<BookCameraView>("whole"),
    [turn, setTurn] = useState<BookTurn | null>(null),
    [tocOpen, setTocOpen] = useState(false),
    [notesOpen, setNotesOpen] = useState(false),
    [query, setQuery] = useState("");
  const [value, setValue] = useState(spreads[index].lesson.control.value),
    [playing, setPlaying] = useState(false),
    [selected, setSelected] = useState(0),
    [zoom, setZoom] = useState(1),
    [videoOpen, setVideoOpen] = useState(false),
    [stageRevision, setStageRevision] = useState(0);
  const currentTurn = useRef<BookTurn | null>(null),
    turnToken = useRef(0),
    title = useRef<HTMLHeadingElement>(null),
    liveIndex = useRef(index),
    valueRef = useRef(value);
  const spread = spreads[index],
    lesson = spread.lesson,
    state = progress.lessons[lesson.id] || emptyLessonProgress(),
    completed = completedLessonCount(progress, book),
    reading = getBookReading(lesson.scene, value);
  liveIndex.current = index;
  valueRef.current = value;
  const reaction = ["silver", "copper", "redox"].includes(lesson.scene),
    orbitOnly = [
      "plant",
      "animal",
      "photosynthesis",
      "atom",
      "water",
      "refraction",
    ].includes(lesson.scene);
  const video = lesson.videoPair && videoForReaction(...lesson.videoPair),
    poster = video && videoPoster(video.url);
  const first = lesson.videoPair && getChemicalById(lesson.videoPair[0]),
    second = lesson.videoPair && getChemicalById(lesson.videoPair[1]),
    videoReaction = first && second && getReaction(first, second);
  useEffect(() => {
    if (!ready || initialized) return;
    if (!requestedLesson && progress.lastLesson)
      setIndex(
        bookSpreadIndex(
          book,
          progress.lastLesson,
          progress.lessons[progress.lastLesson]?.spread || 0,
        ),
      );
    setInitialized(true);
  }, [ready, initialized, requestedLesson, progress, book]);
  useEffect(() => {
    if (!initialized) return;
    update((previous) => ({
      ...previous,
      lastLesson: lesson.id,
      lessons: {
        ...previous.lessons,
        [lesson.id]: {
          ...emptyLessonProgress(),
          ...previous.lessons[lesson.id],
          visited: true,
          spread: spread.leaf,
        },
      },
    }));
  }, [initialized, lesson.id, spread.leaf, update]);
  useEffect(() => {
    setValue(lesson.control.value);
    setPlaying(false);
    setSelected(0);
    setZoom(1);
  }, [lesson.id, lesson.control.value]);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 820px)");
    const sync = () => {
      setCompact(media.matches);
      setStageReady(false);
      setFailed(false);
      if (currentTurn.current) {
        setIndex(currentTurn.current.to.index);
        currentTurn.current = null;
        setTurn(null);
      }
    };
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  const updateLesson = useCallback(
    (patch: Partial<LessonProgress>) =>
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
      })),
    [lesson.id, update],
  );
  const commitIndex = useCallback(
    (target: number, history = true) => {
      const next = spreads[target];
      setIndex(target);
      if (history)
        window.history.pushState(
          window.history.state,
          "",
          `/books/${book.id}?lesson=${next.lesson.id}&page=${next.leaf + 1}`,
        );
    },
    [spreads, book.id],
  );
  const turnPage = useCallback(
    (direction: -1 | 1) => {
      const fromIndex = liveIndex.current,
        target = fromIndex + direction;
      if (
        !open ||
        currentTurn.current ||
        target < 0 ||
        target >= spreads.length
      )
        return;
      setPlaying(false);
      if (
        !stageReady ||
        compact ||
        failed ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        commitIndex(target);
        return;
      }
      const request = {
        token: ++turnToken.current,
        direction,
        from: spreads[fromIndex],
        to: spreads[target],
      };
      currentTurn.current = request;
      setTurn(request);
    },
    [open, spreads, stageReady, failed, compact, commitIndex],
  );
  const midTurn = useCallback(
    (token: number) => {
      if (currentTurn.current?.token === token)
        commitIndex(currentTurn.current.to.index);
    },
    [commitIndex],
  );
  const finishTurn = useCallback((token: number) => {
    if (currentTurn.current?.token === token) {
      currentTurn.current = null;
      setTurn(null);
      if (!document.querySelector("dialog[open]"))
        title.current?.focus({ preventScroll: true });
    }
  }, []);
  const selectLesson = (id: string, leaf = 0) => {
    if (currentTurn.current) return;
    commitIndex(bookSpreadIndex(book, id, leaf));
    setTocOpen(false);
    setOpen(true);
  };
  const readyStage = useCallback(() => setStageReady(true), []),
    failStage = useCallback(() => {
      setFailed(true);
      setStageReady(false);
    }, []);
  useEffect(() => {
    const restore = () => {
      currentTurn.current = null;
      setTurn(null);
      const params = new URLSearchParams(window.location.search);
      setIndex(
        bookSpreadIndex(
          book,
          params.get("lesson") || undefined,
          Number(params.get("page") || 1) - 1,
        ),
      );
    };
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [book]);
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        document.querySelector("dialog[open]") ||
        (event.target as HTMLElement).closest("input,textarea,select,a") ||
        ((event.target as HTMLElement).closest("button") &&
          !(event.target as HTMLElement).closest(".popup-turn-controls"))
      )
        return;
      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        turnPage(1);
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        turnPage(-1);
      }
      if (event.key === "Escape") setFocus(false);
    };
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, [turnPage]);
  useEffect(() => {
    if (!playing || !reaction || !open || turn) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const next = Math.min(100, valueRef.current + 2);
      valueRef.current = next;
      setValue(next);
      if (next >= 100) setPlaying(false);
    }, 100);
    return () => window.clearInterval(timer);
  }, [playing, reaction, open, turn]);
  const play = () => {
    if (reaction && value >= 100) setValue(0);
    setPlaying((v) => !v);
  };
  const resetModel = () => {
    if (failed) {
      setFailed(false);
      setStageReady(false);
    }
    setPlaying(false);
    setValue(lesson.control.value);
    setZoom(1);
    setSelected(0);
    setStageRevision((v) => v + 1);
  };
  const panelContent = (
    <div className="science-reader-scroll">
      {panel === "contents" && (
        <BookContents
          book={book}
          progress={progress}
          lessonId={lesson.id}
          leaf={spread.leaf}
          query={query}
          onQuery={setQuery}
          onSelect={selectLesson}
        />
      )}
      {panel === "reading" && (
        <div className="science-readable-paper">
          <BookPaper
            spread={spread}
            state={state}
            onUpdate={updateLesson}
            onTurn={turnPage}
          />
        </div>
      )}
      {panel === "help" && (
        <div className="science-book-help">
          <h2>Bắt đầu trong ba bước</h2>
          <ol>
            <li>
              <b>Chọn bài.</b> Mở một chủ đề và chọn trang ở mục lục.
            </li>
            <li>
              <b>Thử trên mô hình.</b> Kéo để xoay; chọn Chạy hoặc kéo thanh
              thông số. Các chấm số mở thông tin cấu trúc.
            </li>
            <li>
              <b>Đọc và tự kiểm tra.</b> Chọn Bài đọc, lật tới trang cuối để trả
              lời câu hỏi. Tiến độ và ghi chú tự lưu trên trình duyệt này.
            </li>
          </ol>
          <p>
            Dùng phím ← → để lật trang. Trên điện thoại, chạm Bài đọc để mở chữ
            cỡ lớn; dùng Toàn màn hình để mở rộng khung mô hình.
          </p>
        </div>
      )}
      {open && panel !== "contents" && (
        <div className="popup-parts-bar">
          <div role="group" aria-label="Các phần của mô hình">
            {lesson.hotspots.map((point, i) => (
              <button
                key={point.label}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                <span>{i + 1}</span>
                {point.label}
              </button>
            ))}
          </div>
          <p aria-live="polite">{lesson.hotspots[selected].description}</p>
        </div>
      )}
      <div className="popup-resources">
        <details className="popup-lesson-summary" open>
          <summary>Kiến thức & nguồn của bài</summary>
          <strong>{lesson.formula}</strong>
          <p>{lesson.formulaNote}</p>
          <a href={lesson.source.url} target="_blank" rel="noopener noreferrer">
            {lesson.source.title}
            <ExternalLink size={12} />
          </a>
          <Link href={lesson.lab.href}>
            {lesson.lab.label}
            <ArrowRight size={14} />
          </Link>
        </details>
        <div>
          <button
            className="book-button"
            aria-pressed={state.bookmark}
            onClick={() => updateLesson({ bookmark: !state.bookmark })}
          >
            <Bookmark size={15} />
            {state.bookmark ? "Đã đánh dấu" : "Đánh dấu"}
          </button>
          <button className="book-button" onClick={() => setNotesOpen(true)}>
            <StickyNote size={15} />
            Ghi chú
          </button>
          {video && (
            <button
              className="popup-video-link"
              onClick={() => setVideoOpen(true)}
            >
              {poster && (
                <Image
                  src={poster.src}
                  width={86}
                  height={50}
                  alt="Khung hình video phản ứng"
                  unoptimized
                  loading="lazy"
                />
              )}
              <span>
                <Play size={14} />
                Video đối chiếu
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
  return (
    <div
      className={`popup-reader science-book-workspace subject-${book.id} ${focus ? "is-focused" : ""} ${compact ? "is-compact" : ""}`}
    >
      {!focus && <WorkspaceNavbar currentSubject="books" />}
      <WorkspaceGuide guide={guides.popupBook} />
      <header className="popup-reader-header">
        <Link
          href="/books"
          className="popup-back"
          aria-label="Về thư viện sách"
        >
          <ArrowLeft size={17} />
          <span>Kệ sách</span>
        </Link>
        <div className="popup-current-book">
          <span>SÁCH {book.title.toLocaleUpperCase("vi")}</span>
          <h1 ref={title} tabIndex={-1}>
            {lesson.title}
          </h1>
        </div>
        <div className="popup-header-actions">
          <button
            className="book-button science-read-button"
            onClick={() => {
              setPanel("reading");
              setReadingOpen(true);
            }}
          >
            <BookOpen size={16} />
            Bài đọc
          </button>
          <button
            className="book-button"
            onClick={() => setTocOpen(true)}
            disabled={!!turn}
          >
            <List size={16} />
            Mục lục
          </button>
          <BookFullscreenButton onChange={setFocus} />
        </div>
      </header>
      <main id="book-reading-content" className="popup-main">
        {requestedLesson &&
          !book.lessons.some((item) => item.id === requestedLesson) && (
            <p className="book-invalid-lesson">
              Bài trong liên kết không tồn tại. Đã mở bài đầu tiên.
            </p>
          )}
        <div className="popup-viewbar">
          <div>
            <span className="popup-subject-dot" />
            <span>
              {open
                ? `${lesson.chapter} / ${BOOK_SPREAD_TITLES[spread.leaf]}`
                : "Cuốn sách của bạn đã sẵn sàng"}
            </span>
          </div>
          <div className="popup-camera-choices" aria-label="Góc nhìn cuốn sách">
            {(
              [
                ["whole", "Cả cuốn sách"],
                ["text", "Đọc gần"],
                ["model", "Xem mô hình"],
              ] as [BookCameraView, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                aria-pressed={cameraView === id}
                disabled={!open}
                onClick={() => setCameraView(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <Link
            className="popup-flat-link"
            href={`/books/${book.id}?lesson=${lesson.id}&view=flat`}
          >
            Đọc phẳng <ExternalLink size={12} />
          </Link>
        </div>
        <section
          className={`popup-desk ${open ? "is-open" : ""} ${turn ? "is-turning" : ""} ${stageReady ? "has-stage" : ""}`}
          aria-label="Cuốn sách 3D mở trên bàn"
          aria-busy={!!turn}
        >
          {!failed && (
            <PopupBoundary onFailure={failStage}>
              {compact ? (
                <MobileBookScene
                  key={lesson.id}
                  lesson={lesson}
                  value={value}
                  playing={playing && open}
                  selected={selected}
                  onSelect={setSelected}
                  view={stageRevision}
                  zoom={zoom}
                  onReady={readyStage}
                  onGraphicsFailure={failStage}
                />
              ) : (
                <BookStage
                  modelRevision={stageRevision}
                  book={book}
                  spread={spread}
                  state={state}
                  onUpdate={updateLesson}
                  onTurn={turnPage}
                  open={open}
                  cameraView={cameraView}
                  value={value}
                  playing={playing}
                  selected={selected}
                  onSelect={setSelected}
                  zoom={zoom}
                  turn={turn}
                  onMidTurn={midTurn}
                  onTurnDone={finishTurn}
                  onReady={readyStage}
                  onGraphicsFailure={failStage}
                />
              )}
            </PopupBoundary>
          )}
          {!stageReady && (
            <div className={`popup-desk-fallback ${open ? "is-reading" : ""}`}>
              {open ? (
                <>
                  {!compact && (
                    <BookPaper
                      spread={spread}
                      state={state}
                      onUpdate={updateLesson}
                      onTurn={turnPage}
                    />
                  )}
                  <div className="popup-fallback-figure">
                    <BookFigure scene={lesson.scene} value={value} />
                  </div>
                </>
              ) : (
                <div
                  className="popup-loading-cover"
                  style={{ backgroundColor: book.color }}
                >
                  <small>SIMLAB / SÁCH TƯƠNG TÁC</small>
                  <strong>{book.title}</strong>
                  <span>{book.subtitle}</span>
                </div>
              )}
            </div>
          )}
          {!open && (
            <div className="popup-open-prompt">
              <button
                className="book-button book-button-primary"
                onClick={() => setOpen(true)}
              >
                <BookOpen size={20} />
                {initialized && progress.lastLesson
                  ? "Mở sách · Đọc tiếp"
                  : "Mở cuốn sách"}
                <ArrowRight size={18} />
              </button>
              <p>Lật từng trang · Mô hình dựng lên từ mặt giấy</p>
            </div>
          )}
          {open && (
            <div className="popup-page-edge-actions">
              <button
                aria-label="Lật trang trước"
                disabled={index === 0 || !!turn}
                onClick={() => turnPage(-1)}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                aria-label="Lật trang tiếp theo"
                disabled={index === spreads.length - 1 || !!turn}
                onClick={() => turnPage(1)}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
          <span className="popup-desk-caption">
            {failed
              ? "Chưa mở được 3D · Bạn vẫn có thể đọc và làm bài trên trang sách"
              : open
                ? compact
                  ? "Kéo để xoay · Chụm hai ngón để thu phóng · Bài đọc ở phía trên"
                  : "Kéo ngang mô hình để xoay · Dùng phím ← → hoặc nút góc giấy để lật"
                : stageReady
                  ? "Bìa cứng · Gáy sách · Trang giấy · Mô hình tương tác"
                  : "Đang chuẩn bị cuốn sách 3D…"}
          </span>
        </section>
        <section
          className="popup-tools"
          aria-label="Điều khiển mô hình trên trang"
        >
          <div className="popup-model-actions">
            <button
              className="book-button book-button-primary"
              disabled={!open || !!turn}
              onClick={play}
            >
              {playing ? <Pause size={16} /> : <Play size={16} />}{" "}
              {playing
                ? "Tạm dừng"
                : orbitOnly
                  ? "Tự xoay"
                  : reaction && value >= 100
                    ? "Chạy lại"
                    : "Chạy"}
            </button>
            <button
              className="book-icon-button"
              aria-label="Đặt lại mô hình trên sách"
              disabled={!!turn}
              onClick={resetModel}
            >
              <RotateCcw size={17} />
            </button>
            <button
              className="book-icon-button"
              aria-label="Thu nhỏ mô hình"
              disabled={!open}
              onClick={() => setZoom((v) => Math.max(0.65, v - 0.1))}
            >
              <Minus size={16} />
            </button>
            <button
              className="book-icon-button"
              aria-label="Phóng to mô hình"
              disabled={!open}
              onClick={() => setZoom((v) => Math.min(1.25, v + 0.1))}
            >
              <Plus size={16} />
            </button>
          </div>
          <label className="popup-model-parameter">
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
              disabled={!open || !!turn}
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
          <div className="popup-reading">
            <span>{reading.label}</span>
            <strong>{reading.value}</strong>
          </div>
        </section>
        <aside
          className="science-reader-sidebar"
          aria-label="Mục lục và bài đọc"
        >
          <div
            className="science-reader-tabs"
            role="group"
            aria-label="Thông tin sách"
          >
            {(
              [
                { id: "contents", label: "Chọn bài" },
                { id: "reading", label: "Bài đọc" },
                { id: "help", label: "Cách dùng" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                aria-pressed={panel === tab.id}
                onClick={() => setPanel(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {panelContent}
          <div className="science-reader-credit">
            SimLab · {completed}/{book.lessons.length} bài hoàn thành
          </div>
        </aside>
      </main>
      <footer className="popup-turn-controls">
        <nav className="science-mobile-panels" aria-label="Mục lục và bài đọc">
          <button className="book-button" onClick={() => setTocOpen(true)}>
            <List size={16} />
            Chọn bài
          </button>
          <button
            className="book-button"
            onClick={() => {
              setPanel("reading");
              setReadingOpen(true);
            }}
          >
            <BookOpen size={16} />
            Bài đọc
          </button>
        </nav>
        <button
          className="book-button"
          aria-label="Trang trước"
          disabled={!open || index === 0 || !!turn}
          onClick={() => turnPage(-1)}
        >
          <ChevronLeft size={17} />
          <span>Trang trước</span>
        </button>
        <div className="science-page-count" aria-live="polite">
          <span>
            TRANG{" "}
            <b>
              {String(index * 2 + 1).padStart(2, "0")}–
              {String(index * 2 + 2).padStart(2, "0")}
            </b>{" "}
            / {spreads.length * 2}
          </span>
          <small>
            {BOOK_SPREAD_TITLES[spread.leaf]} · Bài {spread.lessonIndex + 1}/
            {book.lessons.length} · {completed} bài hoàn thành
          </small>
        </div>
        <button
          className="book-button book-button-primary"
          aria-label="Lật trang tiếp theo"
          disabled={!open || index === spreads.length - 1 || !!turn}
          onClick={() => turnPage(1)}
        >
          <span>Lật trang</span>
          <ChevronRight size={17} />
        </button>
        <button
          className="popup-close-book"
          disabled={!!turn}
          onClick={() => {
            setOpen((v) => !v);
            setPlaying(false);
          }}
        >
          {open ? "Đóng bìa" : "Mở bìa"}
        </button>
      </footer>
      {tocOpen && (
        <Modal
          title={`Mục lục · ${book.title}`}
          description="Chọn bài để mở tới đúng trang trong sách."
          onClose={() => setTocOpen(false)}
        >
          <BookContents
            book={book}
            progress={progress}
            lessonId={lesson.id}
            leaf={spread.leaf}
            query={query}
            onQuery={setQuery}
            onSelect={selectLesson}
          />
        </Modal>
      )}
      {readingOpen && (
        <Modal
          title={`Bài đọc · ${lesson.title}`}
          description="Chọn trang ở mục lục hoặc vuốt ngang phần bài đọc để lật trang."
          onClose={() => setReadingOpen(false)}
        >
          <div
            className="science-reader-tabs"
            role="group"
            aria-label="Thông tin sách"
          >
            {(
              [
                { id: "reading", label: "Bài đọc" },
                { id: "help", label: "Cách dùng" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                aria-pressed={panel === tab.id}
                onClick={() => setPanel(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {panelContent}
          <div className="science-dialog-navigation">
            <button
              className="book-button"
              disabled={index === 0}
              onClick={() => turnPage(-1)}
            >
              <ChevronLeft size={16} />
              Trước
            </button>
            <span>{BOOK_SPREAD_TITLES[spread.leaf]}</span>
            <button
              className="book-button"
              disabled={index === spreads.length - 1}
              onClick={() => turnPage(1)}
            >
              Tiếp
              <ChevronRight size={16} />
            </button>
          </div>
        </Modal>
      )}
      {notesOpen && (
        <Modal
          title="Ghi chú bên lề"
          description={lesson.title}
          onClose={() => setNotesOpen(false)}
        >
          <div className="popup-notes">
            <label htmlFor="popup-note">
              Điều quan sát được hoặc câu hỏi muốn nhớ
            </label>
            <textarea
              id="popup-note"
              value={state.note}
              maxLength={2000}
              placeholder="Tôi nhận thấy… Tôi muốn thử thêm…"
              onChange={(event) => updateLesson({ note: event.target.value })}
            />
            <p>
              {saved
                ? "Tự lưu trên trình duyệt này, riêng theo tài khoản."
                : "Trình duyệt đang chặn lưu trữ; ghi chú chưa được lưu."}
            </p>
          </div>
        </Modal>
      )}
      {videoOpen && video && videoReaction && (
        <ReactionVideo
          isOpen
          video={video}
          reaction={videoReaction}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </div>
  );
}
