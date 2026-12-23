"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  PanelLeftClose,
  PanelLeftOpen,
  HelpCircle,
  X,
  Box,
  LampDesk,
  Sparkles,
  Settings2,
  ArrowUpRight,
  ChartNoAxesCombined,
} from "lucide-react";
import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import BookFullscreenButton from "./BookFullscreenButton";
import { getCurrentUser, onDataChange } from "@/lib/storage";
import { getScienceBook, type ScienceBook } from "@/lib/books/catalog";
import {
  nativeBookChapters,
  nativeBookReaderUrl,
  nativeBookModelOptions,
} from "@/lib/books/nativeScience";
import BookModelGallery from "./BookModelGallery";
import { useBookProgress } from "./useBookProgress";
import { emptyLessonProgress } from "@/lib/books/progress";
import BookReadingPanel from "./BookReadingPanel";
import BookPanelResize from "./BookPanelResize";
import { bookPageActivities } from "@/lib/books/pageActivities";
import { readerLayout, DEFAULT_READER_LAYOUT } from "@/lib/books/readerLayout";
import Modal from "@/components/workspace/Modal";
import { videoForReaction } from "@/lib/experimentVideos";
import { videoPoster } from "@/lib/videoPosters";
import { getChemicalById } from "@/lib/chemicals";
import { getReaction } from "@/lib/reactions";
import { PHYSICS_STUDY_PROMPTS } from "@/lib/books/nativePhysicsStudy";

const ReactionVideo = dynamic(
  () => import("@/components/RealReactionVideoModal"),
  { ssr: false },
);

type ReaderPage = {
  chapter: string;
  page: number;
  title: string;
  blocks: { kind: string; text: string }[];
};
type Panel = "contents" | "reading" | "models" | "help" | "observations";
type Observation = { title: string; lines: string[]; info: boolean };
export default function NativePhysicsBook({
  chapter,
  page,
  legacyLesson,
  book = getScienceBook("physics")!,
}: {
  chapter?: string;
  page?: string;
  legacyLesson?: string;
  book?: ScienceBook;
}) {
  const chapters = React.useMemo(() => nativeBookChapters(book), [book]);
  const modelOptions = React.useMemo(
    () => nativeBookModelOptions(book),
    [book],
  );
  const isPhysics = book.id === "physics";
  const {
    progress,
    ready: progressReady,
    saved,
    update,
  } = useBookProgress(book);
  const [notesOpen, setNotesOpen] = useState(false),
    [videoOpen, setVideoOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState(DEFAULT_READER_LAYOUT),
    [layoutReady, setLayoutReady] = useState(false);
  const [observation, setObservation] = useState<Observation>({
    title: "",
    lines: [],
    info: false,
  });
  const frame = useRef<HTMLIFrameElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [ready, setReady] = useState(false),
    [focus, setFocus] = useState(false),
    [sidebar, setSidebar] = useState(true);
  const [panel, setPanel] = useState<Panel>(
    chapter || legacyLesson ? "reading" : "contents",
  );
  const [current, setCurrent] = useState<ReaderPage | null>(null);
  const [expanded, setExpanded] = useState(
    chapter || (!isPhysics && legacyLesson) || chapters[0].id,
  );
  const [scene, setScene] = useState("desk"),
    [view, setView] = useState("book");
  const command = (action: string, extra = {}) =>
    frame.current?.contentWindow?.postMessage(
      { channel: "simlab-native-physics", type: "command", action, ...extra },
      location.origin,
    );
  const openPanel = React.useCallback((tab: Panel) => {
    setPanel(tab);
    if (window.matchMedia("(max-width: 1199px)").matches)
      dialog.current?.showModal();
    else setSidebar(true);
  }, []);
  useEffect(() => {
    try {
      setLayout(
        readerLayout(
          JSON.parse(localStorage.getItem("simlab-book-layout-v1") || "null"),
        ),
      );
    } catch {
      /* use defaults */
    }
    setLayoutReady(true);
  }, []);
  useEffect(() => {
    if (!layoutReady) return;
    try {
      localStorage.setItem("simlab-book-layout-v1", JSON.stringify(layout));
    } catch {
      /* optional */
    }
  }, [layout, layoutReady]);
  useEffect(() => {
    if (!ready || !layoutReady) return;
    frame.current?.contentWindow?.postMessage(
      {
        channel: "simlab-native-physics",
        type: "command",
        action: "reader-layout",
        zoom: layout.zoom,
        modelScale: layout.modelScale,
        fontSize: layout.fontSize,
      },
      location.origin,
    );
  }, [ready, layoutReady, layout.zoom, layout.modelScale, layout.fontSize]);
  useEffect(() => {
    const sendOwner = () => {
      let owner = "guest";
      try {
        owner = getCurrentUser()?.id || "guest";
      } catch {
        /* guest */
      }
      frame.current?.contentWindow?.postMessage(
        { channel: "simlab-native-physics", type: "owner", owner },
        location.origin,
      );
    };
    const receive = (event: MessageEvent) => {
      if (
        event.origin !== location.origin ||
        event.source !== frame.current?.contentWindow ||
        event.data?.channel !== "simlab-native-physics"
      )
        return;
      const data = event.data;
      if (data.type === "request-owner") sendOwner();
      if (data.type === "exit") router.push("/books");
      if (data.type === "ready") setReady(true);
      if (data.type === "error") setReady(false);
      if (data.type === "model-picker") openPanel("models");
      if (data.type === "observations") {
        setObservation({
          title: typeof data.title === "string" ? data.title.slice(0, 240) : "",
          lines: Array.isArray(data.lines)
            ? data.lines
                .filter((line: unknown) => typeof line === "string")
                .slice(0, 40)
                .map((line: string) => line.slice(0, 6000))
            : [],
          info: data.info === true,
        });
        if (data.reveal === true) openPanel("observations");
      }
      if (data.type === "page") {
        const entry = chapters.find((c) => c.id === data.chapter);
        if (
          (!entry && data.chapter !== "muc-luc") ||
          !Number.isInteger(data.page) ||
          data.page < 1 ||
          data.page > (entry?.pages.length || 1)
        )
          return;
        setCurrent({
          chapter: data.chapter,
          page: data.page,
          title: String(data.title).slice(0, 240),
          blocks: Array.isArray(data.blocks)
            ? data.blocks
                .slice(0, 60)
                .map((b: { kind: unknown; text: unknown }) => ({
                  kind: String(b.kind),
                  text: String(b.text).slice(0, 6000),
                }))
            : [],
        });
        if (entry) setExpanded(entry.id);
        setView("book");
        const url = new URL(location.href);
        url.searchParams.delete(isPhysics ? "lesson" : "chapter");
        url.searchParams.set(isPhysics ? "chapter" : "lesson", data.chapter);
        url.searchParams.set("page", String(data.page));
        history.replaceState(history.state, "", url);
      }
      if (
        !isPhysics &&
        data.type === "video" &&
        book.lessons.some((item) => item.id === data.lesson)
      )
        setVideoOpen(true);
      if (!isPhysics && data.type === "study") {
        const lesson = book.lessons.find((item) => item.id === data.lesson);
        if (!lesson || !data.patch || typeof data.patch !== "object") return;
        update((previous) => {
          const old = {
            ...emptyLessonProgress(),
            ...previous.lessons[lesson.id],
          };
          const answers = { ...old.answers };
          lesson.quiz.forEach((question, i) => {
            const answer = data.patch.answers?.[i];
            if (
              Number.isInteger(answer) &&
              answer >= 0 &&
              answer < question.options.length
            )
              answers[i] = answer;
          });
          const completed =
            (data.patch.completed === true || old.completed) &&
            lesson.quiz.every((question, i) => answers[i] === question.correct);
          return {
            ...previous,
            lessons: {
              ...previous.lessons,
              [lesson.id]: { ...old, answers, completed },
            },
          };
        });
      }
      if (data.type === "scene")
        setScene(data.scene === "none" ? "none" : "desk");
    };
    window.addEventListener("message", receive);
    const off = onDataChange(sendOwner);
    sendOwner();
    return () => {
      off();
      window.removeEventListener("message", receive);
    };
  }, [router, book, chapters, isPhysics, update, openPanel]);
  const go = (id: string, index: number) => {
    command("go", { chapter: id, page: index });
    dialog.current?.close();
  };
  const activeChapter = chapters.find((c) => c.id === current?.chapter);
  const activeModelId = `${current?.chapter}/${current?.page}`;
  const modelIndex = modelOptions.findIndex(
    (option) => option.id === activeModelId,
  );
  const selectedModel = modelIndex >= 0 ? modelOptions[modelIndex] : undefined;
  const prompt = isPhysics
    ? PHYSICS_STUDY_PROMPTS[current?.chapter || ""]
    : undefined;
  const scienceLesson = book.lessons.find(
    (item) => item.id === (current?.chapter || legacyLesson || chapter),
  );
  const activity = scienceLesson
    ? bookPageActivities(scienceLesson.scene)[(current?.page || 1) - 1]
    : undefined;
  const lessonState = scienceLesson
    ? progress.lessons[scienceLesson.id] || emptyLessonProgress()
    : emptyLessonProgress();
  const updateLesson = (patch: Partial<typeof lessonState>) => {
    if (!scienceLesson) return;
    update((previous) => ({
      ...previous,
      lessons: {
        ...previous.lessons,
        [scienceLesson.id]: {
          ...emptyLessonProgress(),
          ...previous.lessons[scienceLesson.id],
          ...patch,
        },
      },
    }));
  };
  useEffect(() => {
    if (ready && progressReady && !isPhysics)
      frame.current?.contentWindow?.postMessage(
        {
          channel: "simlab-native-physics",
          type: "command",
          action: "study",
          progress,
        },
        location.origin,
      );
  }, [ready, progressReady, isPhysics, progress]);
  useEffect(() => {
    if (
      !progressReady ||
      isPhysics ||
      !current ||
      !book.lessons.some((item) => item.id === current.chapter)
    )
      return;
    update((previous) => ({
      ...previous,
      lastLesson: current.chapter,
      lessons: {
        ...previous.lessons,
        [current.chapter]: {
          ...emptyLessonProgress(),
          ...previous.lessons[current.chapter],
          visited: true,
          spread: current.page - 1,
        },
      },
    }));
  }, [current, progressReady, isPhysics, book, update]);
  const video =
    scienceLesson?.videoPair && videoForReaction(...scienceLesson.videoPair);
  const poster = video && videoPoster(video.url);
  const first =
    scienceLesson?.videoPair && getChemicalById(scienceLesson.videoPair[0]);
  const second =
    scienceLesson?.videoPair && getChemicalById(scienceLesson.videoPair[1]);
  const videoReaction = first && second && getReaction(first, second);
  const modelNavigation = (
    <nav className="book-model-navigation" aria-label="Đổi mô hình">
      <button type="button" onClick={() => openPanel("models")}>
        <Box size={17} />
        <span>Đổi mô hình</span>
        <small>
          {modelIndex >= 0 ? modelIndex + 1 : "—"}/{modelOptions.length}
        </small>
      </button>
      <div>
        <small>MÔ HÌNH ĐANG XEM</small>
        <strong>{selectedModel?.title || "Chọn mô hình để mở sách"}</strong>
      </div>
      <button
        type="button"
        disabled={!ready || modelIndex <= 0}
        aria-label="Mô hình trước"
        onClick={() => {
          const option = modelOptions[modelIndex - 1];
          if (option) go(option.chapter, option.page);
        }}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        disabled={!ready || modelIndex === modelOptions.length - 1}
        aria-label="Mô hình tiếp theo"
        onClick={() => {
          const option = modelOptions[Math.max(0, modelIndex + 1)];
          go(option.chapter, option.page);
        }}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
  const panelContent = (
    <>
      <div className="physics-panel-tabs" aria-label="Thông tin sách">
        <button
          aria-pressed={panel === "contents"}
          onClick={() => setPanel("contents")}
        >
          <List size={16} />
          Chọn bài
        </button>
        <button
          aria-pressed={panel === "reading"}
          onClick={() => setPanel("reading")}
        >
          <BookOpen size={16} />
          Bài đọc
        </button>
        <button
          aria-pressed={panel === "observations"}
          onClick={() => setPanel("observations")}
        >
          <ChartNoAxesCombined size={16} />
          Số liệu
        </button>
        <button
          aria-pressed={panel === "models"}
          onClick={() => setPanel("models")}
        >
          <Box size={16} />
          Mô hình
        </button>
        <button
          aria-pressed={panel === "help"}
          onClick={() => setPanel("help")}
        >
          <HelpCircle size={16} />
          Cách dùng
        </button>
      </div>
      <div className="physics-panel-scroll">
        {panel === "observations" && (
          <div className="book-observation-content">
            <span>QUAN SÁT & SỐ LIỆU</span>
            <h2>{observation.title || current?.title || "Chọn một mô hình"}</h2>
            {observation.lines.length ? (
              observation.lines.map((line, i) => <p key={i}>{line}</p>)
            ) : (
              <p>
                Mô hình tự chuyển động khi mở trang. Chọn cấu trúc để đọc hiện
                tại đây.
              </p>
            )}
            {observation.info && (
              <button
                className="ui-button"
                onClick={() => command("close-info")}
              >
                Trở lại số liệu đang chạy
              </button>
            )}
          </div>
        )}
        {panel === "models" && (
          <>
            <div className="physics-panel-intro">
              <span>{modelOptions.length} MÔ HÌNH TRONG SÁCH</span>
              <h2>Chọn điều muốn khám phá.</h2>
              <p>
                Mỗi trang có một mô hình và nhiệm vụ riêng. Chọn hình bên dưới
                để mở đúng hoạt động và phần giải thích đi kèm.
              </p>
            </div>
            {modelNavigation}
            <BookModelGallery
              options={modelOptions}
              activeId={activeModelId}
              disabled={!ready}
              onSelect={(option) => go(option.chapter, option.page)}
            />
          </>
        )}
        {panel === "contents" && (
          <>
            <div className="physics-panel-intro">
              <span>SÁCH {book.title.toLocaleUpperCase("vi")}</span>
              <h2>Chọn bài để khám phá</h2>
              <p>Mở một bài, rồi chọn hoạt động theo từng trang.</p>
            </div>
            <button
              className="physics-toc-home"
              onClick={() => go("muc-luc", 1)}
              disabled={!ready}
            >
              <BookOpen size={16} />
              Mục lục trên trang sách
              <ChevronRight size={16} />
            </button>
            {chapters.map((item) => (
              <section className="physics-chapter" key={item.id}>
                <button
                  className={item.id === current?.chapter ? "is-current" : ""}
                  aria-expanded={expanded === item.id}
                  onClick={() =>
                    setExpanded(expanded === item.id ? "" : item.id)
                  }
                >
                  <span>{String(item.no).padStart(2, "0")}</span>
                  <strong>{item.title}</strong>
                  <small>{item.pages.length}</small>
                </button>
                {expanded === item.id && (
                  <ol>
                    {item.pages.map((title, i) => (
                      <li key={title}>
                        <button
                          disabled={!ready}
                          aria-current={
                            current?.chapter === item.id &&
                            current.page === i + 1
                              ? "page"
                              : undefined
                          }
                          onClick={() => go(item.id, i + 1)}
                        >
                          <span>{i + 1}</span>
                          {title}
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            ))}
          </>
        )}
        {panel === "reading" && (
          <>
            <div className="physics-panel-intro">
              <span>BẢN ĐỌC RÕ</span>
              <h2>{current?.title || "Mở trang sách để bắt đầu"}</h2>
              <p>
                Chữ lớn, cuộn để đọc. Mô hình và câu hỏi tương tác ở ngay trên
                trang sách.
              </p>
            </div>
            {!isPhysics && scienceLesson ? (
              <BookReadingPanel
                lesson={scienceLesson}
                activity={activity}
                leaf={(current?.page || 1) - 1}
                state={lessonState}
                onUpdate={updateLesson}
              />
            ) : (
              current?.blocks.map((block, i) =>
                block.kind === "heading" ? (
                  <h3 key={i} className="physics-reading-heading">
                    {block.text}
                  </h3>
                ) : (
                  <p
                    key={i}
                    className={`physics-reading-text ${block.kind === "formula" ? "is-formula" : ""}`}
                  >
                    {block.text}
                  </p>
                ),
              )
            )}
            {!current && (
              <button
                className="ui-button ui-button-primary"
                disabled={!ready}
                onClick={() => command("open")}
              >
                Mở sách
                <ChevronRight size={16} />
              </button>
            )}
            {prompt && (
              <div className="physics-study-note">
                <span>GỢI Ý KHẢO SÁT · SIMLAB</span>
                <h3>{prompt.question}</h3>
                <p>{prompt.try}</p>
                <Link href="/physics">
                  Mở phòng thực hành Vật lý
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            )}
          </>
        )}
        {panel === "help" && (
          <>
            <div className="physics-panel-intro">
              <span>BẮT ĐẦU TRONG MỘT PHÚT</span>
              <h2>Đọc. Thử. Tự giải thích.</h2>
              <p>Không cần camera hay điện thoại kết nối để dùng sách.</p>
            </div>
            <ol className="physics-help-steps">
              <li>
                <BookOpen />
                <div>
                  <h3>Chọn bài để mở sách</h3>
                  <p>
                    Dùng mục Chọn bài. Nút Trang sau và phím ← → giúp em lật
                    từng trang.
                  </p>
                </div>
              </li>
              <li>
                <Box />
                <div>
                  <h3>Thử ngay trên mô hình</h3>
                  <p>
                    Animation tự chạy khi mở trang. Kéo để xoay; cuộn chuột hoặc
                    chụm hai ngón để thu phóng. Mở Khám phá để đổi góc xem, chọn
                    cấu trúc, đặt lại hoặc xem video.
                  </p>
                </div>
              </li>
              <li>
                <HelpCircle />
                <div>
                  <h3>Đọc rõ, rồi tự kiểm tra</h3>
                  <p>
                    Mở Bài đọc nếu chữ trên giấy nhỏ. Cuộn phần kiến thức trên
                    sách để tìm các câu hỏi tự kiểm tra.
                  </p>
                </div>
              </li>
            </ol>
            <div className="physics-study-note">
              <h3>Trên điện thoại</h3>
              <p>
                Mô hình ở phía trên, bài đọc bên dưới. Vuốt phần bài đọc để xem
                tiếp; các nút Chọn bài và Bài đọc luôn ở thanh dưới.
              </p>
            </div>
            <button
              className="ui-button"
              disabled={!ready}
              onClick={() => {
                dialog.current?.close();
                command("tour");
              }}
            >
              Xem hướng dẫn trực tiếp
              <ArrowUpRight size={16} />
            </button>
          </>
        )}
        {!isPhysics &&
          scienceLesson &&
          panel !== "models" &&
          panel !== "help" &&
          panel !== "observations" && (
            <div className="native-science-extras">
              <strong>{scienceLesson.formula}</strong>
              <p>{scienceLesson.formulaNote}</p>
              <Link href={scienceLesson.lab.href}>
                {scienceLesson.lab.label} ↗
              </Link>
              <div>
                <button
                  className="ui-button"
                  aria-pressed={lessonState.bookmark}
                  onClick={() =>
                    updateLesson({ bookmark: !lessonState.bookmark })
                  }
                >
                  {lessonState.bookmark ? "Đã đánh dấu" : "Đánh dấu"}
                </button>
                <button
                  className="ui-button"
                  onClick={() => setNotesOpen(true)}
                >
                  Ghi chú
                </button>
              </div>
              {video && (
                <button
                  className="native-science-video"
                  onClick={() => setVideoOpen(true)}
                >
                  {poster && (
                    <Image
                      src={poster.src}
                      width={130}
                      height={76}
                      alt="Khung hình thí nghiệm"
                      unoptimized
                    />
                  )}
                  <span>▶ Video thực nghiệm</span>
                </button>
              )}
            </div>
          )}
      </div>
      <div className="physics-panel-source">
        {isPhysics ? "Nội dung & mô hình: " : "Bộ dựng sách: "}
        <a href="https://superbook3d.com/" target="_blank" rel="noreferrer">
          SuperBook3D
          <ArrowUpRight size={12} />
        </a>
        <span>
          {isPhysics
            ? "Gợi ý khảo sát bổ sung: SimLab"
            : "Nội dung Hóa/Sinh: SimLab · nguồn theo từng bài"}
        </span>
      </div>
    </>
  );
  return (
    <div
      ref={root}
      style={
        {
          "--reader-panel-width": `${layout.width}px`,
          "--reader-font-size": `${layout.fontSize}px`,
        } as React.CSSProperties
      }
      className={`native-physics-book workspace ${focus ? "is-focused" : ""}`}
    >
      {!focus && (
        <WorkspaceNavbar
          currentSubject="books"
          onTourOpen={() => openPanel("help")}
        />
      )}
      <main
        className="physics-book-workspace"
        aria-label={`Sách ${book.title} tương tác`}
      >
        <header className="physics-reader-toolbar">
          <div className="physics-book-identity">
            <Link href="/books">
              <ChevronLeft size={17} />
              <span>Thư viện</span>
            </Link>
            <span className="physics-toolbar-divider" />
            <h1>
              {book.title} <span>· Sách tương tác</span>
            </h1>
          </div>
          <div className="physics-view-switch" aria-label="Góc nhìn sách">
            {[
              { id: "book", label: "Cuốn sách", icon: BookOpen },
              { id: "text", label: "Trang chữ", icon: List },
              { id: "model", label: "Mô hình", icon: Box },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                disabled={!ready}
                aria-pressed={view === id}
                onClick={() => {
                  setView(id);
                  command("view", { view: id });
                }}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            ))}
          </div>
          <div className="physics-toolbar-actions">
            <details className="book-layout-settings">
              <summary className="ui-button">
                <Settings2 size={16} />
                <span>Tùy chỉnh</span>
              </summary>
              <div className="book-layout-settings-body">
                <strong>Bố cục của bạn</strong>
                <label>
                  Chiều rộng bảng đọc{" "}
                  <output>{Math.round(layout.width)} px</output>
                  <input
                    type="range"
                    min={300}
                    max={700}
                    step={10}
                    value={layout.width}
                    onChange={(e) =>
                      setLayout((previous) => ({
                        ...previous,
                        width: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label>
                  Cỡ chữ <output>{layout.fontSize} px</output>
                  <input
                    type="range"
                    min={14}
                    max={22}
                    value={layout.fontSize}
                    onChange={(e) =>
                      setLayout((previous) => ({
                        ...previous,
                        fontSize: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                <label>
                  Phóng to góc nhìn{" "}
                  <output>{Math.round(layout.zoom * 100)}%</output>
                  <input
                    type="range"
                    min={0.85}
                    max={1.45}
                    step={0.05}
                    value={layout.zoom}
                    onChange={(e) =>
                      setLayout((previous) => ({
                        ...previous,
                        zoom: Number(e.target.value),
                      }))
                    }
                  />
                </label>
                {!isPhysics && (
                  <label>
                    Kích thước mô hình{" "}
                    <output>{Math.round(layout.modelScale * 100)}%</output>
                    <input
                      type="range"
                      min={0.85}
                      max={1.45}
                      step={0.05}
                      value={layout.modelScale}
                      onChange={(e) =>
                        setLayout((previous) => ({
                          ...previous,
                          modelScale: Number(e.target.value),
                        }))
                      }
                    />
                  </label>
                )}
                <p>
                  Kéo đường phân cách bên cạnh bảng để đổi chiều rộng. Tùy chọn
                  được nhớ trên trình duyệt này.
                </p>
                <button
                  type="button"
                  onClick={() => setLayout(DEFAULT_READER_LAYOUT)}
                >
                  Đặt lại bố cục
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => command("settings")}
                >
                  Đồ họa & âm thanh…
                </button>
              </div>
            </details>
            <BookFullscreenButton onChange={setFocus} />
          </div>
        </header>
        <div
          className={`physics-reader-layout ${sidebar ? "has-sidebar" : ""}`}
        >
          {sidebar && (
            <aside
              className="physics-reader-sidebar"
              aria-label="Mục lục và bài đọc"
            >
              {panelContent}
            </aside>
          )}
          {sidebar && (
            <BookPanelResize
              container={root}
              width={layout.width}
              onChange={(width) =>
                setLayout((previous) => ({ ...previous, width }))
              }
              onResize={(active) => command("resize", { active })}
            />
          )}
          <section
            className="physics-book-stage"
            aria-label="Cuốn sách và mô hình 3D"
          >
            <div className="physics-stage-tools">
              <button
                className="physics-panel-toggle"
                onClick={() => {
                  if (window.matchMedia("(max-width: 1199px)").matches)
                    openPanel("contents");
                  else setSidebar(!sidebar);
                }}
              >
                {sidebar ? (
                  <PanelLeftClose size={16} />
                ) : (
                  <PanelLeftOpen size={16} />
                )}
                <span>{sidebar ? "Thu mục lục" : "Mục lục & bài đọc"}</span>
              </button>
              <button
                type="button"
                className="physics-panel-toggle"
                onClick={() => openPanel("observations")}
              >
                <ChartNoAxesCombined size={16} />
                <span>Số liệu</span>
              </button>
              <details className="physics-scenery-menu">
                <summary>
                  <LampDesk size={15} />
                  <span>Không gian</span>
                </summary>
                <div className="physics-scenery-switch" aria-label="Phong cảnh">
                  {[
                    { id: "desk", label: "Bàn học SimLab", icon: LampDesk },
                    { id: "none", label: "Nền trơn", icon: Sparkles },
                  ].map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      disabled={!ready}
                      aria-pressed={scene === id}
                      onClick={() => {
                        setScene(id);
                        command("scene", { scene: id });
                      }}
                    >
                      <Icon size={14} />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </details>
            </div>
            <iframe
              ref={frame}
              src={nativeBookReaderUrl(book, chapter, page, legacyLesson)}
              title={`Sách ${book.title}: lật trang, mô hình và phong cảnh 3D`}
              allowFullScreen
            />
          </section>
        </div>
        <footer className="physics-reader-navigation">
          <button
            type="button"
            className="physics-model-picker"
            onClick={() => openPanel("models")}
          >
            <Box size={17} />
            <span>Đổi mô hình</span>
          </button>
          <div className="physics-mobile-panels">
            <button onClick={() => openPanel("contents")}>
              <List size={17} />
              Chọn bài
            </button>
            <button onClick={() => openPanel("reading")}>
              <BookOpen size={17} />
              Bài đọc
            </button>
          </div>
          <div className="physics-navigation-label">
            <span>
              {activeChapter
                ? `CHƯƠNG ${activeChapter.no} · ${activeChapter.title}`
                : `SÁCH ${book.title.toLocaleUpperCase("vi")} 3D`}
            </span>
            <strong>
              {current?.title ||
                (ready ? "Chạm bìa để mở sách" : "Đang mở sách…")}
            </strong>
          </div>
          <div className="physics-page-buttons">
            <button
              disabled={!ready || !current || current.chapter === "muc-luc"}
              onClick={() => command("previous")}
              aria-label="Trang trước"
            >
              <ChevronLeft size={19} />
              <span>Trang trước</span>
            </button>
            <span>
              {current && activeChapter
                ? `${current.page} / ${activeChapter.pages.length}`
                : "—"}
            </span>
            <button
              disabled={
                !ready ||
                (current?.chapter === chapters[chapters.length - 1].id &&
                  current.page === chapters[chapters.length - 1].pages.length)
              }
              onClick={() => command(current ? "next" : "open")}
              aria-label="Trang sau"
            >
              <span>{current ? "Trang sau" : "Mở sách"}</span>
              <ChevronRight size={19} />
            </button>
          </div>
        </footer>
      </main>
      <dialog
        ref={dialog}
        className="physics-mobile-dialog"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="physics-mobile-dialog-head">
          <strong>Sách {book.title}</strong>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Đóng bảng sách"
          >
            <X size={21} />
          </button>
        </div>
        {panelContent}
      </dialog>
      {notesOpen && scienceLesson && (
        <Modal
          title="Ghi chú bên lề"
          description={scienceLesson.title}
          onClose={() => setNotesOpen(false)}
        >
          <div className="native-science-notes">
            <label htmlFor="science-note">
              Điều quan sát được hoặc câu hỏi muốn nhớ
            </label>
            <textarea
              id="science-note"
              value={lessonState.note}
              maxLength={2000}
              onChange={(event) => updateLesson({ note: event.target.value })}
            />
            <p>
              {saved
                ? "Tự lưu riêng theo tài khoản trên trình duyệt này."
                : "Trình duyệt đang chặn lưu ghi chú."}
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
