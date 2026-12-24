// Print the actual laid-out DOM onto a turning WebGL sheet. Canvas typography
// uses the locally loaded fonts; no foreignObject image, network renderer or
// screenshot service is needed, and form controls remain live on the landed page.
const WIDTH = 5.8, DEPTH = 7.6, TEXT_WIDTH = 5.05, TEXT_DEPTH = 6.4;
const transparent = color => !color || color === "transparent" || color === "rgba(0, 0, 0, 0)";

export function paintLeafOnCanvas(canvas, leaf) {
  if (!canvas?.getContext || !leaf?.cloneNode || !document.createRange) return false;
  const clone = leaf.cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  clone.inert = true;
  clone.querySelectorAll("input[name],select[name],textarea[name]").forEach(node => node.removeAttribute("name"));
  clone.querySelectorAll("script,style,iframe").forEach(node => node.remove());
  const width = parseFloat(leaf.style.width) || 620;
  const height = width * TEXT_DEPTH / TEXT_WIDTH;
  Object.assign(clone.style, { position: "fixed", left: "-12000px", top: "0", width: `${width}px`, height: `${height}px`,
    transform: "none", opacity: "1", visibility: "visible", display: "block", overflow: "hidden",
    pointerEvents: "none", maskImage: "none", webkitMaskImage: "none", transition: "none" });
  document.body.append(clone);
  clone.scrollTop = leaf.scrollTop || 0;
  const g = canvas.getContext("2d");
  try {
    const origin = clone.getBoundingClientRect();
    const x = (WIDTH - TEXT_WIDTH) / (2 * WIDTH) * canvas.width;
    const y = ((DEPTH - TEXT_DEPTH) / 2 + .06) / DEPTH * canvas.height;
    const scaleX = (canvas.width * TEXT_WIDTH / WIDTH) / width;
    const scaleY = (canvas.height * TEXT_DEPTH / DEPTH) / height;
    g.save();
    g.beginPath(); g.rect(x, y, width * scaleX, height * scaleY); g.clip();
    g.translate(x, y); g.scale(scaleX, scaleY);
    for (const element of [clone, ...clone.querySelectorAll("*")]) {
      const css = getComputedStyle(element), r = element.getBoundingClientRect();
      if (!r.width || !r.height || css.display === "none" || css.visibility === "hidden") continue;
      const left = r.left - origin.left, top = r.top - origin.top;
      if (top > height || top + r.height < 0) continue;
      if (!transparent(css.backgroundColor)) { g.fillStyle = css.backgroundColor; g.fillRect(left, top, r.width, r.height); }
      for (const [side, bx, by, bw, bh] of [["Top", left, top, r.width, parseFloat(css.borderTopWidth)],
        ["Bottom", left, top + r.height - parseFloat(css.borderBottomWidth), r.width, parseFloat(css.borderBottomWidth)],
        ["Left", left, top, parseFloat(css.borderLeftWidth), r.height], ["Right", left + r.width - parseFloat(css.borderRightWidth), top, parseFloat(css.borderRightWidth), r.height]]) {
        const color = css[`border${side}Color`];
        if (bw > 0 && bh > 0 && !transparent(color) && css[`border${side}Style`] !== "none") { g.fillStyle = color; g.fillRect(bx, by, bw, bh); }
      }
      if (element.tagName === "INPUT" && ["radio", "checkbox"].includes(element.type)) {
        g.strokeStyle = "#65806b"; g.lineWidth = 1;
        g.beginPath(); g.arc(left + r.width / 2, top + r.height / 2, Math.max(2, r.width * .36), 0, Math.PI * 2); g.stroke();
        if (element.checked) { g.fillStyle = "#276747"; g.beginPath(); g.arc(left + r.width / 2, top + r.height / 2, r.width * .2, 0, Math.PI * 2); g.fill(); }
      }
      if (element.tagName === "IMG" && element.complete && element.naturalWidth) {
        try { g.drawImage(element, left, top, r.width, r.height); } catch { /* text still prints */ }
      }
    }
    const walker = document.createTreeWalker(clone, 4), range = document.createRange();
    let node;
    while ((node = walker.nextNode())) {
      const css = getComputedStyle(node.parentElement);
      if (css.display === "none" || css.visibility === "hidden") continue;
      g.font = `${css.fontStyle || "normal"} ${css.fontWeight || "400"} ${css.fontSize || "18px"} ${css.fontFamily || "sans-serif"}`;
      g.fillStyle = css.color || "#243e31";
      g.textBaseline = "alphabetic";
      const metrics = g.measureText("Mg");
      for (const match of node.textContent.matchAll(/\S+/gu)) {
        range.setStart(node, match.index); range.setEnd(node, match.index + match[0].length);
        const rects = range.getClientRects();
        for (const r of rects) {
          if (!r.width || !r.height || r.top - origin.top > height || r.bottom < origin.top) continue;
          const ascent = metrics.fontBoundingBoxAscent || parseFloat(css.fontSize) * .8;
          const descent = metrics.fontBoundingBoxDescent || parseFloat(css.fontSize) * .2;
          const baseline = r.top - origin.top + (r.height - ascent - descent) / 2 + ascent;
          g.fillText(match[0], r.left - origin.left, baseline);
          // A normal word has one rect. Long unbroken formulas are clipped to
          // their first laid-out line rather than duplicated across line boxes.
          break;
        }
      }
    }
    range.detach?.();
    g.restore();
    return true;
  } catch {
    // A transient font/image/layout failure must not interrupt navigation.
    try { g.restore(); } catch { /* retain the original paper */ }
    return false;
  } finally { clone.remove(); }
}

export function installPaperContent(stage, paint = paintLeafOnCanvas) {
  let previousLeaf = null, active = 0, turning = null;
  const show = stage.showPage.bind(stage), flip = stage.flipPage.bind(stage);
  const printed = (texture, leaf) => {
    if (!texture?.image || !leaf) return;
    try { if (paint(texture.image, leaf)) texture.needsUpdate = true; } catch { /* original paper remains valid */ }
  };
  const replacePaper = (texture, sheet, info) => {
    if (!texture?.image) return;
    const fresh = sheet.snapshot(info);
    try {
      texture.image.getContext('2d').drawImage(fresh.image, 0, 0);
      texture.needsUpdate = true;
    } finally { fresh.dispose(); }
  };
  stage.printPaperPreview = (front, back, direction = -1) => {
    let live = true;
    const current = stage.leaf.cloneNode(true);
    current.scrollTop = stage.leaf.scrollTop;
    const left = stage.lastLeft, right = stage.lastRight;
    if (direction < 0 || !stage.getPaperPreview) printed(back, current);
    if (direction > 0 && stage.sheetL.c) {
      try { if (paint(stage.sheetL.c, current)) stage.sheetL.tex.needsUpdate = true; } catch { /* original paper remains */ }
    }
    if (stage.getPaperPreview) Promise.resolve(stage.getPaperPreview(direction)).then(page => {
      if (!live || !page) return;
      const next = current.cloneNode(true);
      next.innerHTML = page.html; next.scrollTop = 0;
      if (direction > 0) {
        // The back of this sheet is the next left page; the next right page is
        // exposed underneath as the sheet bends away from it.
        replacePaper(back, stage.sheetL, page.left);
        printed(back, next);
        stage.sheetR.draw(page.right);
      } else {
        replacePaper(front, stage.sheetR, page.right);
        stage.sheetL.draw(page.left);
        if (stage.sheetL.c && paint(stage.sheetL.c, next)) stage.sheetL.tex.needsUpdate = true;
      }
    }).catch(() => { /* chapter loading cannot interrupt the current gesture */ });
    return () => {
      live = false;
      if (left) stage.sheetL.draw(left);
      if (right) stage.sheetR?.draw(right);
    };
  };
  stage.showPage = (options, ...args) => {
    previousLeaf = stage.leaf?.cloneNode(true) || null;
    if (previousLeaf) previousLeaf.scrollTop = stage.leaf.scrollTop;
    const camera = stage.setView;
    // A turn should not also rotate/reset the reader's camera.
    if (stage.isOpen && !stage.flat) stage.setView = () => {};
    try {
      const ctx = show(options, ...args);
      if (ctx?.alive && stage.flipToken && turning?.tween && turning.tween.ms < 1000) {
        const oldReady = ctx.readyAt, shift = 1000 - turning.tween.ms;
        ctx.readyAt -= shift;
        for (const tween of ctx.tweens || []) if (tween.start >= oldReady) tween.start -= shift;
        for (const tween of stage.tweens) if (tween.ms === 1 && tween.start === oldReady) tween.start -= shift;
      }
      return ctx;
    }
    finally { stage.setView = camera; }
  };
  stage.flipPage = (direction, left, right) => {
    const id = ++active;
    const before = new Set(stage.tweens || []);
    const result = flip(direction, left, right);
    turning = { id, tween: [...(stage.tweens || [])].find(tween => !before.has(tween) && tween.ms === 1000) };
    if (!stage.flat) {
      // The reverse of a forward turn becomes the next left page; a backward
      // turn carries the old left page. Both use the same deformed paper UVs.
      printed(stage.flipBack.material.map, direction > 0 ? stage.leaf : previousLeaf);
      const stationary = direction > 0 ? previousLeaf : stage.leaf;
      try {
        if (stage.sheetL.c && stationary && paint(stage.sheetL.c, stationary)) stage.sheetL.tex.needsUpdate = true;
      } catch { /* a print failure must not interrupt a page turn */ }
      stage.leaf.style.transition = "none";
      stage.leaf.style.opacity = "0";
    }
    const finish = () => {
      if (id !== active) return;
      if (stage.lastLeft) stage.sheetL.draw(stage.lastLeft);
      stage.leaf.style.transition = "none";
      stage.leaf.style.opacity = "1";
      previousLeaf = null;
    };
    if (stage.finishFlip) {
      const nativeFinish = stage.finishFlip;
      stage.finishFlip = () => { nativeFinish(); finish(); };
    }
    return Promise.resolve(result).then(value => { finish(); return value; });
  };
  // Fold the old assembly into the paper instead of instantly hiding untagged
  // groups, then let the native engine own its geometry/material cleanup.
  const fold = stage.foldAway?.bind(stage);
  if (fold) stage.foldAway = group => {
    if (stage.flat || !stage.isOpen) return fold(group);
    const scale = group.scale.clone(), rotation = group.rotation.x;
    stage.tweens.add({ start: performance.now(), ms: 220, e: k => 1 - (1-k)**3,
      fn: k => { group.scale.copy(scale).multiplyScalar(Math.max(.001, 1-k)); group.rotation.x = rotation - k * Math.PI * .42; },
      resolve: () => fold(group) });
  };
}
