import { scopedBookStorage, archivedPhysicsAccess } from "./reader-storage.mjs";

const channel = "simlab-native-physics";
const requestedSubject = new URLSearchParams(location.search).get("subject");
const subject = ["chemistry", "biology"].includes(requestedSubject)
  ? requestedSubject
  : "physics";
const routeId = subject === "physics" ? "vat-li" : subject;
const routeBase = `#/${routeId}/`;
const subjectName = {
  physics: "Vật lí",
  chemistry: "Hóa học",
  biology: "Sinh học",
}[subject];
let subjectBook;
const loading = document.querySelector("#native-loading");
if (loading) loading.textContent = `Đang mở sách ${subjectName} 3D…`;
const flatLink = document.querySelector("#native-error a");
if (flatLink) flatLink.href = `/books/${subject}?view=flat`;
const send = (type, extra = {}) => {
  if (parent !== window)
    parent.postMessage({ channel, type, ...extra }, location.origin);
};
let owner = null;
let book = null;
function receiveOwner() {
  if (parent === window) return Promise.resolve("guest");
  return new Promise((resolve) => {
    const accept = (event) => {
      if (
        event.origin !== location.origin ||
        event.source !== parent ||
        event.data?.channel !== channel ||
        event.data.type !== "owner"
      )
        return;
      const next =
        typeof event.data.owner === "string" ? event.data.owner : "guest";
      if (owner !== null && next !== owner) {
        location.reload();
        return;
      }
      owner = next;
      clearInterval(retry);
      clearTimeout(timeout);
      resolve(next);
    };
    window.addEventListener("message", accept);
    const retry = setInterval(() => send("request-owner"), 250);
    const timeout = setTimeout(() => {
      owner = "guest";
      clearInterval(retry);
      resolve(owner);
    }, 3000);
    send("request-owner");
  });
}
function fail(error) {
  document.querySelector("#native-loading").hidden = true;
  const panel = document.querySelector("#native-error");
  panel.hidden = false;
  panel.querySelector("p").textContent =
    error?.message || "Hãy tải lại trang hoặc dùng bản đọc phẳng.";
  send("error");
}

try {
  const account = await receiveOwner();
  // Accessing localStorage can fail in private browsing; the native reader catches
  // read/write failures. Do not fall back to an unscoped account's progress.
  try {
    const storage = scopedBookStorage(window.localStorage, account);
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => storage,
    });
  } catch {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get() {
        throw new Error("Browser storage unavailable");
      },
    });
  }
  let access = {
    full: true,
    preview: [],
    price: 0,
    loggedIn: false,
    userId: "",
  };
  if (subject === "physics") {
    const response = await fetch("./public-api-snapshot.json");
    if (!response.ok) throw new Error("Không tải được dữ liệu sách Vật lí.");
    access = archivedPhysicsAccess(await response.json());
  }
  if (parent !== window) document.body.classList.add("simlab-hosted");
  try {
    if (localStorage.getItem("simlabReaderUi") !== "3") {
      localStorage.setItem("scenery", "desk");
      localStorage.setItem("simlabReaderUi", "3");
    }
  } catch {
    /* keep reading without persistence */
  }
  // The original reader's server-sync stays off (archived userId is empty).
  // Do not send original account/payment/progress requests to SimLab's APIs.
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = new URL(
      input instanceof Request ? input.url : String(input),
      location.href,
    );
    if (url.origin === location.origin && url.pathname.startsWith("/api/")) {
      return Promise.resolve(
        new Response(
          JSON.stringify({
            error: "Dịch vụ tài khoản của bộ đọc không được tích hợp.",
          }),
          { status: 501, headers: { "Content-Type": "application/json" } },
        ),
      );
    }
    return originalFetch(input, init);
  };
  if (!location.hash.startsWith(routeBase))
    history.replaceState(null, "", routeBase);
  const { startBook } = await import("./js/main.js");
  subjectBook =
    subject === "physics"
      ? (await import("./js/mon/vat-li/mon.js")).default
      : await (
          await import("./science-book.mjs")
        ).loadScienceSubject(subject, send);
  // Capture the exact chapter objects used by the native controller. Previewing
  // paper ink must not create a second reader or mark another page as visited.
  let previewChapters = [];
  const loadSubject = subjectBook.load.bind(subjectBook);
  subjectBook = { ...subjectBook, async load() {
    const module = await loadSubject();
    if (!module.loadLessons) { previewChapters = module.LESSONS || []; return module; }
    return { ...module, async loadLessons(...args) {
      previewChapters = await module.loadLessons(...args);
      if (subject === "physics") {
        const {useAuthoredPhysicsModels} = await import("./authored-physics.mjs");
        useAuthoredPhysicsModels(previewChapters);
      }
      return previewChapters;
    } };
  } };
  book = await startBook(subjectBook, access);
  const stage = window.__stage;
  const [
    { installSimlabScene },
    { installPageDrag },
    { installReaderInteractions },
    { applySimlabCover },
    { installBookInteractions },
    { installReaderView },
    { installReaderAutoplay },
    { installModelManipulation },
    { installModelMotion },
    { installPaperContent },
    { createPaperPreview },
  ] = await Promise.all([
    import("./simlab-scene.mjs"),
    import("./page-drag.mjs"),
    import("./reader-interactions.mjs"),
    import("./book-cover.mjs"),
    import("./book-interactions.mjs"),
    import("./reader-view.mjs"),
    import("./reader-autoplay.mjs"),
    import("./model-manipulation.mjs"),
    import("./model-motion.mjs"),
    import("./paper-content.mjs"),
    import("./page-preview.mjs"),
  ]);
  installSimlabScene(stage, subject);
  applySimlabCover(stage, subject);
  installBookInteractions(stage, send);
  installReaderView(stage);
  installReaderAutoplay(stage);
  installModelMotion(stage);
  stage.getPaperPreview = createPaperPreview(previewChapters, subjectBook, () => location.hash.slice(routeBase.length));
  installPaperContent(stage);
  // Hosted readers already provide a full-size reading sheet. Keep one book
  // canvas at every viewport, including landscape phones and narrow iframes.
  // Standalone readers retain the original responsive text/model layout.
  stage.mq = window.matchMedia(parent !== window ? "not all" :
    "(max-width: 820px), (pointer: coarse) and (max-height: 520px) and (orientation: landscape)");
  stage.mq.addEventListener("change", () => stage.applyLayout());
  // Native desktop fitting reserved room for its own two floating toolbars.
  // SimLab places navigation outside the canvas, so fit the same book geometry
  // to the actual remaining controls rather than leaving that space twice.
  const fitBook = stage.fitBook.bind(stage);
  stage.fitBook = (pos, target, area, fit = false) =>
    fitBook(
      pos,
      target,
      area,
      fit ||
        (!stage.flat &&
          stage.viewName === "book" &&
          Math.abs(stage.leftHalf.rotation.z) < 0.01),
    );
  const openBook = stage.open.bind(stage);
  stage.open = async (...args) => {
    await openBook(...args);
    if (!stage.flat && stage.viewName === "book") stage.setView("book", 300);
  };
  stage.applyLayout();
  stage.setView("closed", 0);
  installReaderInteractions(stage, parent !== window ? send : null);
  installModelManipulation(stage);
  installPageDrag(stage);
  const {installReaderFreelook} = await import("./reader-freelook.mjs");
  installReaderFreelook(stage);
  let lastReported = "";
  const report = () => {
    const parts = location.hash
      .slice(routeBase.length)
      .match(/^([\w-]+)\/(\d+)$/);
    if (!parts || !stage.leaf?.textContent || lastReported === location.hash)
      return;
    const copy = stage.leaf.cloneNode(true);
    copy
      .querySelectorAll(
        ".quiz, .tf, .predict, .teacher, .read-mark, script, style, input, select, button",
      )
      .forEach((el) => el.remove());
    copy
      .querySelectorAll(".m-frac")
      .forEach((el) =>
        el.replaceWith(
          `(${el.querySelector(".m-num")?.textContent || ""}) / (${el.querySelector(".m-den")?.textContent || ""})`,
        ),
      );
    copy
      .querySelectorAll(".m-sqrt")
      .forEach((el) =>
        el.replaceWith(`√(${el.querySelector(".m-rc")?.textContent || ""})`),
      );
    const selector = "h3, h4, p, ul, ol, table, .fx";
    const blocks = [...copy.querySelectorAll(selector)]
      .filter((el) => !el.parentElement?.closest(selector))
      .map((el) => ({
        kind: /^H/.test(el.tagName)
          ? "heading"
          : el.matches(".fx")
            ? "formula"
            : "text",
        text: el.matches("ul,ol")
          ? [...el.children]
              .map((li) => "• " + li.textContent.trim())
              .join("\n")
          : el.matches("table")
            ? [...el.querySelectorAll("tr")]
                .map((tr) =>
                  [...tr.children]
                    .map((td) => td.textContent.trim())
                    .join(" · "),
                )
                .join("\n")
            : el.textContent.trim(),
      }))
      .filter((block) => block.text)
      .slice(0, 60);
    lastReported = location.hash;
    send("page", {
      chapter: parts[1],
      subject,
      page: Number(parts[2]),
      title: document.querySelector("#bar-title").textContent,
      blocks,
    });
  };
  let reportTimer;
  const observer = new MutationObserver(() => {
    clearTimeout(reportTimer);
    reportTimer = setTimeout(report, 180);
  });
  observer.observe(stage.leaf, { childList: true, subtree: true });
  window.addEventListener("message", async (event) => {
    if (
      event.origin !== location.origin ||
      event.source !== parent ||
      event.data?.channel !== channel ||
      event.data.type !== "command"
    )
      return;
    const data = event.data;
    const click = (id) => document.querySelector(id)?.click();
    if (data.action === "study" && subject !== "physics")
      subjectBook.applyStudy(data.progress);
    if (data.action === "previous") click("#btn-prev");
    if (data.action === "next") click("#btn-next");
    if (data.action === "open") click("#btn-open");
    if (data.action === "settings")
      document.querySelector(".settings-btn")?.click();
    if (data.action === "reader-layout") stage.applyReaderView(data);
    if (data.action === "close-info") stage.hideInfo();
    if (data.action === "resize") {
      if (data.active === true) stage.readerResizing = true;
      else stage.finishReaderResize();
    }
    if (
      data.action === "view" &&
      ["book", "model", "text"].includes(data.view)
    ) {
      if (stage.flat && data.view === "text")
        stage.flatPage.scrollIntoView({ behavior: "smooth", block: "start" });
      else {
        window.scrollTo({ top: 0, behavior: "smooth" });
        stage.requestReaderView(stage.flat ? "model" : data.view);
      }
    }
    if (data.action === "scene" && ["desk", "none"].includes(data.scene)) {
      document
        .querySelector(`.set-sec[data-id="scenery"] [data-k="${data.scene}"]`)
        ?.click();
      stage.scenery.set(data.scene);
      try {
        localStorage.setItem("scenery", data.scene);
      } catch {
        /* optional */
      }
      send("scene", { scene: data.scene });
    }
    if (data.action === "tour") {
      const { startTour } = await import("./js/tour.js");
      startTour({ stage, trial: false });
    }
    if (
      data.action === "go" &&
      typeof data.chapter === "string" &&
      /^[\w-]+$/.test(data.chapter) &&
      Number.isInteger(data.page) &&
      data.page > 0 &&
      data.page <= 14
    )
      location.hash = `${routeBase}${data.chapter}/${data.page}`;
  });
  const route = () => {
    // Original settings progress links use the short chapter hash.
    if (!location.hash.startsWith(routeBase)) {
      location.replace(routeBase + location.hash.replace(/^#\/?/, ""));
      return;
    }
    const rest = location.hash.slice(routeBase.length);
    if (rest && !rest.startsWith("muc-luc/")) {
      try {
        localStorage.setItem(`lastPage:${routeId}`, rest);
      } catch {
        /* optional persistence */
      }
    }
    book.route(rest);
    setTimeout(report, 1400);
  };
  window.addEventListener("hashchange", route);
  document.querySelector("#btn-shelf").addEventListener("click", () => {
    if (parent !== window) send("exit");
    else location.assign("/books");
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) book.pause();
    else book.resume();
  });
  document
    .querySelector("#stage")
    .addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      book.pause();
      fail(
        new Error(
          "Trình duyệt vừa mất kết nối đồ họa. Bấm Thử lại để mở lại sách.",
        ),
      );
    });
  route();
  // Readiness means an actual rendered frame, rather than just a mounted canvas.
  const started = performance.now();
  const rendered = () => {
    if (window.__stage?.renderer?.info.render.calls > 0) {
      document.querySelector("#native-loading").hidden = true;
      send("ready");
      send("scene", { scene: stage.scenery.kind });
      report();
    } else if (performance.now() - started < 20000)
      requestAnimationFrame(rendered);
    else
      fail(
        new Error("Đồ họa 3D chưa vẽ được. Hãy tải lại hoặc mở bản đọc phẳng."),
      );
  };
  requestAnimationFrame(rendered);
} catch (error) {
  // The bootstrap owns startup recovery, including failed static dependencies.
  throw error;
}
