"use client";
import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  List,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  HelpCircle,
  X,
  Box,
  LampDesk,
  Sparkles,
  Settings2,
  ArrowUpRight,
} from "lucide-react";
import WorkspaceNavbar from "@/components/workspace/WorkspaceNavbar";
import { getCurrentUser, onDataChange } from "@/lib/storage";
import {
  NATIVE_PHYSICS_CHAPTERS,
  nativePhysicsReaderUrl,
} from "@/lib/books/nativePhysics";
import { PHYSICS_STUDY_PROMPTS } from "@/lib/books/nativePhysicsStudy";

type ReaderPage = {
  chapter: string;
  page: number;
  title: string;
  blocks: { kind: string; text: string }[];
};
type Panel = "contents" | "reading" | "help";
export default function NativePhysicsBook({
  chapter,
  page,
  legacyLesson,
}: {
  chapter?: string;
  page?: string;
  legacyLesson?: string;
}) {
  const frame = useRef<HTMLIFrameElement>(null),
    dialog = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const [ready, setReady] = useState(false),
    [focus, setFocus] = useState(false),
    [sidebar, setSidebar] = useState(true);
  const [panel, setPanel] = useState<Panel>(chapter ? "reading" : "contents");
  const [current, setCurrent] = useState<ReaderPage | null>(null);
  const [expanded, setExpanded] = useState(
    chapter || NATIVE_PHYSICS_CHAPTERS[0].id,
  );
  const [scene, setScene] = useState("desk"),
    [view, setView] = useState("book");
  const command = (action: string, extra = {}) =>
    frame.current?.contentWindow?.postMessage(
      { channel: "simlab-native-physics", type: "command", action, ...extra },
      location.origin,
    );
  const openPanel = (tab: Panel) => {
    setPanel(tab);
    if (window.matchMedia("(max-width: 1199px)").matches)
      dialog.current?.showModal();
    else setSidebar(true);
  };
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
      if (data.type === "page") {
        const entry = NATIVE_PHYSICS_CHAPTERS.find(
          (c) => c.id === data.chapter,
        );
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
        url.searchParams.delete("lesson");
        url.searchParams.set("chapter", data.chapter);
        url.searchParams.set("page", String(data.page));
        history.replaceState(history.state, "", url);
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
  }, [router]);
  const go = (id: string, index: number) => {
    command("go", { chapter: id, page: index });
    dialog.current?.close();
  };
  const activeChapter = NATIVE_PHYSICS_CHAPTERS.find(
    (c) => c.id === current?.chapter,
  );
  const prompt = PHYSICS_STUDY_PROMPTS[current?.chapter || ""];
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
          aria-pressed={panel === "help"}
          onClick={() => setPanel("help")}
        >
          <HelpCircle size={16} />
          Cách dùng
        </button>
      </div>
      <div className="physics-panel-scroll">
        {panel === "contents" && (
          <>
            <div className="physics-panel-intro">
              <span>SÁCH VẬT LÍ</span>
              <h2>Học điều em muốn hiểu.</h2>
              <p>Chọn một chương, rồi chọn bài để mở đúng trang có mô hình.</p>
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
            {NATIVE_PHYSICS_CHAPTERS.map((item) => (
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
            {current?.blocks.map((block, i) =>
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
                    Chọn các nút Chạy/Đun của bài. Kéo để xoay; cuộn chuột hoặc
                    chụm hai ngón để thu phóng.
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
      </div>
      <div className="physics-panel-source">
        Nội dung & mô hình:{" "}
        <a href="https://superbook3d.com/" target="_blank" rel="noreferrer">
          SuperBook3D
          <ArrowUpRight size={12} />
        </a>
        <span>Gợi ý khảo sát bổ sung: SimLab</span>
      </div>
    </>
  );
  return (
    <div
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
        aria-label="Sách Vật lí tương tác"
      >
        <header className="physics-reader-toolbar">
          <div className="physics-book-identity">
            <Link href="/books">
              <ChevronLeft size={17} />
              <span>Thư viện</span>
            </Link>
            <span className="physics-toolbar-divider" />
            <h1>
              Vật lí <span>· Sách tương tác</span>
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
            <button
              className="ui-button physics-settings"
              disabled={!ready}
              onClick={() => command("settings")}
            >
              <Settings2 size={16} />
              <span>Tùy chỉnh</span>
            </button>
            <button
              className="ui-button physics-focus"
              aria-label={focus ? "Về giao diện đầy đủ" : "Tập trung vào sách"}
              aria-pressed={focus}
              onClick={() => setFocus(!focus)}
            >
              {focus ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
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
            </div>
            <iframe
              ref={frame}
              src={nativePhysicsReaderUrl(chapter, page, legacyLesson)}
              title="Sách Vật lí SuperBook: lật trang, mô hình và phong cảnh 3D"
              allowFullScreen
            />
          </section>
        </div>
        <footer className="physics-reader-navigation">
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
                : "SÁCH VẬT LÍ 3D"}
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
                (current?.chapter === "on-tap-10-11" && current.page === 12)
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
          <strong>Sách Vật lí</strong>
          <button
            onClick={() => dialog.current?.close()}
            aria-label="Đóng bảng sách"
          >
            <X size={21} />
          </button>
        </div>
        {panelContent}
      </dialog>
    </div>
  );
}
