/** Reparent live chapter controls; their native listeners and values stay intact. */
export function partitionControls(nodes) {
  nodes = nodes.filter((node) => !node.dataset?.readerPlayback);
  const available = nodes.filter((node) => !node.dataset?.readerSecondary);
  const instruction = nodes.some(node => node.dataset?.activityInstruction);
  const action = instruction ? null :
    available.find((node) => node.matches("button.primary")) ||
    available.find((node) => node.matches("button"));
  const parameter = nodes.find(
    (node) =>
      !node.dataset?.readerSecondary &&
      (node.matches("input,select") || node.querySelector("input,select")),
  );
  return {
    main: nodes.filter(
      (node) =>
        node === action ||
        node === parameter ||
        node.dataset?.activityInstruction,
    ),
    extra: nodes.filter(
      (node) =>
        node !== action &&
        node !== parameter &&
        !node.dataset?.activityInstruction,
    ),
  };
}

export function installControlDock(stage) {
  const box = stage.ui.controls;
  box.classList.add("reader-docked-controls");
  if (typeof MutationObserver === "undefined") return;
  let disclosure = null;
  const arrange = () => {
    if (box.firstElementChild?.classList.contains("reader-primary-controls"))
      return;
    const nodes = [...box.children];
    if (!nodes.length) {
      disclosure = null;
      return;
    }
    const { main, extra } = partitionControls(nodes);
    const row = document.createElement("div");
    row.className = "reader-primary-controls";
    row.append(...main);
    if (extra.length) {
      disclosure = document.createElement("details");
      disclosure.className = "reader-more-controls";
      const summary = document.createElement("summary");
      summary.textContent = "Khám phá";
      summary.title = "Góc xem, cấu trúc, đặt lại và video";
      const content = document.createElement("div");
      content.className = "reader-extra-controls";
      content.setAttribute("role", "group");
      content.setAttribute("aria-label", "Tùy chọn mô hình");
      content.append(...extra);
      disclosure.append(summary, content);
      row.append(disclosure);
    } else disclosure = null;
    box.replaceChildren(row);
    stage.refitSoon?.(80);
  };
  const observer = new MutationObserver(arrange);
  observer.observe(box, { childList: true });
  arrange();
  stage.canvas?.addEventListener("pointerdown", () => {
    if (disclosure) disclosure.open = false;
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && disclosure?.open) {
      disclosure.open = false;
      disclosure.querySelector("summary")?.focus();
    }
  });
  return observer;
}
