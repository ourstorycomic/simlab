/** Text-only bridge: no embedded HTML is injected into the surrounding app. */
export function observationContent(element) {
  if (!element) return { title: "", lines: [] };
  const copy = element.cloneNode(true);
  copy
    .querySelectorAll("button,script,style,input,select")
    .forEach((node) => node.remove());
  const heading = copy.querySelector("h4,h3,.st-op"),
    title = (heading?.textContent || "").trim().slice(0, 240);
  heading?.remove();
  copy.querySelectorAll("br").forEach((node) => node.replaceWith("\n"));
  copy
    .querySelectorAll("p,div,li,tr,small")
    .forEach((node) => node.append(document.createTextNode("\n")));
  return {
    title,
    lines: (copy.textContent || "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 40)
      .map((line) => line.slice(0, 6000)),
  };
}
export function installHostedObservations(stage, send) {
  const { info, status } = stage.ui,
    old = stage.ui.cards || info.parentElement;
  old.hidden = true;
  stage.noticeBtn && (stage.noticeBtn.hidden = true);
  clearTimeout(stage.noticeTimer);
  let last = "",
    lastInfo = "",
    timer = 0;
  const report = () => {
    timer = 0;
    const showingInfo = !info.hidden,
      source = showingInfo ? info : status;
    const payload = observationContent(source);
    if (!showingInfo && !stage.statusOn) {
      payload.title = "";
      payload.lines = [];
    }
    const signature = JSON.stringify({ info: showingInfo, ...payload });
    if (signature === last) return;
    const reveal = showingInfo && signature !== lastInfo;
    last = signature;
    lastInfo = showingInfo ? signature : "";
    send("observations", { ...payload, info: showingInfo, reveal });
  };
  const schedule = () => {
    if (timer) return;
    timer = setTimeout(report, 90);
  };
  stage.layoutNotice = () => {
    status.hidden = !stage.statusOn || !info.hidden;
    old.hidden = true;
    schedule();
  };
  stage.expandNotice = () => {};
  stage.collapseNotice = () => {};
  if (typeof MutationObserver !== "undefined") {
    const observer = new MutationObserver(schedule);
    for (const node of [status, info])
      observer.observe(node, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ["hidden"],
      });
  }
  stage.layoutNotice();
  return { report };
}
