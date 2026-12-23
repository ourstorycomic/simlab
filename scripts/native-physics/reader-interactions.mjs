import { installControlDock } from "./reader-control-dock.mjs";
import { installHostedObservations } from "./reader-observations.mjs";
// SimLab UI adapter. Original chapter models and engine remain unchanged.
export function splitRatio(start, delta, extent, horizontal = false) {
  const min = horizontal ? 0.35 : 0.28;
  const max = horizontal ? 0.75 : 0.82;
  return Math.min(
    max,
    Math.max(min, start + (horizontal ? -delta : delta) / Math.max(1, extent)),
  );
}

export function installReaderInteractions(stage, send) {
  installSplit(stage);
  if (send) installHostedObservations(stage, send);
  else installObservations(stage);
  installControlDock(stage);
  // Expensive chapter plots receive the latest slider value once per frame.
  // The native range stays under the pointer, including the final released value.
  let pending = null,
    frame = 0,
    replay = false;
  const flush = () => {
    frame = 0;
    const input = pending;
    pending = null;
    if (!input?.isConnected) return;
    replay = true;
    try {
      input.dispatchEvent(new Event("input", { bubbles: true }));
    } finally {
      replay = false;
    }
  };
  stage.ui.controls.addEventListener(
    "input",
    (event) => {
      if (replay || !event.target.matches('input[type="range"]')) return;
      event.stopImmediatePropagation();
      pending = event.target;
      if (!frame) frame = requestAnimationFrame(flush);
    },
    true,
  );
  stage.ui.controls.addEventListener(
    "change",
    () => {
      if (!pending) return;
      cancelAnimationFrame(frame);
      flush();
    },
    true,
  );
}

function installSplit(stage) {
  const old = stage.wrap.querySelector(".split-handle");
  if (!old) return;
  const handle = old.cloneNode(true);
  old.replaceWith(handle); // Remove upstream's anonymous pointer handlers.
  let drag = null,
    frame = 0,
    next = 0;
  const extent = (wide) => (wide ? innerWidth : innerHeight);
  const key = (wide) => (wide ? "splitW" : "splitH");
  const ratio = (wide) => stage.splitK[key(wide)] ?? (wide ? 0.56 : 0.6);
  const apply = (wide, value, size = extent(wide)) => {
    value = splitRatio(value, 0, size, wide);
    stage.splitK[key(wide)] = value;
    document.body.style.setProperty(
      wide ? "--stage-w" : "--stage-h",
      `${Math.round(value * size)}px`,
    );
    handle.setAttribute("aria-orientation", wide ? "vertical" : "horizontal");
    handle.setAttribute("aria-valuemin", wide ? "35" : "28");
    handle.setAttribute("aria-valuemax", wide ? "75" : "82");
    handle.setAttribute("aria-valuenow", String(Math.round(value * 100)));
    handle.setAttribute(
      "aria-valuetext",
      `Khung mô hình ${Math.round(value * 100)}% màn hình`,
    );
  };
  const save = (wide) => {
    try {
      localStorage.setItem(key(wide), String(ratio(wide)));
    } catch {
      /* optional */
    }
  };
  // ResizeObserver still resizes the drawing buffers. Do not reset the camera
  // on every pixel of a drag (that used to fight OrbitControls and cause jumps).
  const setView = stage.setView.bind(stage);
  stage.setView = (...args) => {
    if (!drag) return setView(...args);
  };
  const paint = () => {
    frame = 0;
    if (!drag) return;
    apply(drag.wide, next, drag.extent);
  };
  const finish = (event) => {
    if (!drag || (event?.pointerId != null && event.pointerId !== drag.id))
      return;
    cancelAnimationFrame(frame);
    paint();
    const done = drag;
    drag = null;
    handle.classList.remove("drag");
    document.body.classList.remove("splitting");
    if (handle.hasPointerCapture(done.id))
      handle.releasePointerCapture(done.id);
    save(done.wide);
    stage.controls.enabled = done.controls;
    stage.setView(stage.viewName, 0);
  };
  handle.addEventListener("pointerdown", (event) => {
    if (!stage.flat || event.button !== 0 || drag) return;
    event.preventDefault();
    const wide = stage.wide;
    drag = {
      id: event.pointerId,
      wide,
      extent: extent(wide),
      start: wide ? event.clientX : event.clientY,
      ratio: ratio(wide),
      controls: stage.controls.enabled,
    };
    next = drag.ratio;
    handle.setPointerCapture(event.pointerId);
    stage.controls.enabled = false;
    handle.classList.add("drag");
    document.body.classList.add("splitting");
  });
  handle.addEventListener("pointermove", (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    event.preventDefault();
    next = splitRatio(
      drag.ratio,
      (drag.wide ? event.clientX : event.clientY) - drag.start,
      drag.extent,
      drag.wide,
    );
    if (!frame) frame = requestAnimationFrame(paint);
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    handle.addEventListener(name, finish);
  window.addEventListener("blur", () => finish());
  handle.addEventListener("dblclick", () => {
    apply(stage.wide, stage.wide ? 0.56 : 0.6);
    save(stage.wide);
  });
  handle.addEventListener("keydown", (event) => {
    const wide = stage.wide;
    const delta = wide
      ? { ArrowLeft: 0.05, ArrowRight: -0.05 }[event.key]
      : { ArrowDown: 0.05, ArrowUp: -0.05 }[event.key];
    const value =
      event.key === "Home"
        ? wide
          ? 0.35
          : 0.28
        : event.key === "End"
          ? wide
            ? 0.75
            : 0.82
          : delta
            ? ratio(wide) + delta
            : null;
    if (value == null) return;
    event.preventDefault();
    apply(wide, value);
    save(wide);
  });
  const resize = () => {
    if (drag) finish();
    apply(stage.wide, ratio(stage.wide));
  };
  window.addEventListener("resize", resize);
  const layout = stage.applyLayout.bind(stage);
  stage.applyLayout = (...args) => {
    const result = layout(...args);
    resize();
    return result;
  };
  resize();
}

function installObservations(stage) {
  const { info, status } = stage.ui;
  const old = stage.ui.cards || info.parentElement;
  clearTimeout(stage.noticeTimer);
  const panel = document.createElement("details");
  panel.className = "reader-observations";
  panel.innerHTML =
    '<summary><strong>Quan sát & số liệu</strong><span class="reader-disclosure-open">Mở chi tiết</span><span class="reader-disclosure-close">Thu gọn</span></summary><div class="reader-observations-body"></div>';
  panel.open = false;
  try {
    panel.open = localStorage.getItem("simlabObservations") === "open";
  } catch {
    /* optional */
  }
  panel.addEventListener("toggle", () => {
    try {
      localStorage.setItem(
        "simlabObservations",
        panel.open ? "open" : "closed",
      );
    } catch {
      /* optional */
    }
  });
  panel.lastElementChild.append(status, info);
  stage.wrap.after(panel);
  old.hidden = true;
  stage.ui.cards = panel;
  stage.layoutNotice = () => {
    status.hidden = !stage.statusOn || !info.hidden;
    panel.hidden = status.hidden && info.hidden;
  };
  // Keep information open until the reader chooses to collapse it. Native
  // chapters update these same nodes, so no duplicate text/render loop is needed.
  stage.expandNotice = () => {
    panel.open = true;
  };
  stage.collapseNotice = () => {};
  stage.layoutNotice();
}
