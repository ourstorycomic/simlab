export type ReaderLayout = {
  width: number;
  fontSize: number;
  zoom: number;
  modelScale: number;
};
export const DEFAULT_READER_LAYOUT: ReaderLayout = {
  width: 380,
  fontSize: 16,
  zoom: 1,
  modelScale: 1.18,
};
const bounded = (value: unknown, fallback: number, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value)
    ? Math.min(max, Math.max(min, value))
    : fallback;
export function readerLayout(value: unknown): ReaderLayout {
  const item =
    value && typeof value === "object" ? (value as Partial<ReaderLayout>) : {};
  return {
    width: bounded(item.width, 380, 300, 700),
    fontSize: bounded(item.fontSize, 16, 14, 22),
    zoom: bounded(item.zoom, 1, 0.85, 1.45),
    modelScale: bounded(item.modelScale, 1.18, 0.85, 1.45),
  };
}
export function panelWidth(value: number, viewport: number) {
  return Math.round(
    Math.min(
      Math.min(700, Math.max(300, viewport - 460)),
      Math.max(300, value),
    ),
  );
}

/** Resize only CSS during the drag. React state and persistence commit once. */
export function installPanelResize(
  handle: HTMLElement,
  container: HTMLElement,
  initial: () => number,
  commit: (value: number) => void,
  onActive: (value: boolean) => void = () => {},
) {
  const abort = new AbortController();
  let drag: { id: number; x: number; value: number; next: number } | null =
      null,
    frame = 0;
  const paint = () => {
    frame = 0;
    if (drag)
      container.style.setProperty("--reader-panel-width", `${drag.next}px`);
  };
  const finish = (event?: PointerEvent) => {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    cancelAnimationFrame(frame);
    paint();
    const done = drag;
    drag = null;
    container.classList.remove("book-panel-resizing");
    onActive(false);
    if (handle.hasPointerCapture(done.id))
      handle.releasePointerCapture(done.id);
    commit(done.next);
  };
  handle.addEventListener(
    "pointerdown",
    (event) => {
      if (event.button !== 0 || drag) return;
      event.preventDefault();
      const value = panelWidth(initial(), container.clientWidth);
      drag = { id: event.pointerId, x: event.clientX, value, next: value };
      handle.setPointerCapture(event.pointerId);
      container.classList.add("book-panel-resizing");
      onActive(true);
    },
    { signal: abort.signal },
  );
  handle.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || drag.id !== event.pointerId) return;
      event.preventDefault();
      drag.next = panelWidth(
        drag.value + event.clientX - drag.x,
        container.clientWidth,
      );
      if (!frame) frame = requestAnimationFrame(paint);
    },
    { signal: abort.signal },
  );
  for (const name of [
    "pointerup",
    "pointercancel",
    "lostpointercapture",
  ] as const)
    handle.addEventListener(name, finish, { signal: abort.signal });
  window.addEventListener("blur", () => finish(), { signal: abort.signal });
  handle.addEventListener(
    "dblclick",
    () => {
      const value = panelWidth(380, container.clientWidth);
      container.style.setProperty("--reader-panel-width", `${value}px`);
      commit(value);
    },
    { signal: abort.signal },
  );
  handle.addEventListener(
    "keydown",
    (event) => {
      const next =
        event.key === "ArrowLeft"
          ? initial() - 24
          : event.key === "ArrowRight"
            ? initial() + 24
            : event.key === "Home"
              ? 300
              : event.key === "End"
                ? 700
                : null;
      if (next == null) return;
      event.preventDefault();
      commit(panelWidth(next, container.clientWidth));
    },
    { signal: abort.signal },
  );
  return () => {
    finish();
    abort.abort();
    cancelAnimationFrame(frame);
  };
}
