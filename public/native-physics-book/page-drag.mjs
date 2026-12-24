import * as THREE from "three";

export const dragProgress = (direction, startX, x, width) =>
  Math.max(
    0,
    Math.min(1, (direction * (startX - x)) / Math.max(120, width * 0.65)),
  );
export const shouldCommitDrag = (progress, distance, elapsed) =>
  progress >= 0.32 ||
  (progress > 0.08 && Math.abs(distance) / Math.max(16, elapsed) > 0.65);

export function installPageDrag(stage) {
  const layer = document.createElement("div");
  layer.className = "simlab-page-corners";
  const hint = document.createElement("span");
  hint.className = "simlab-drag-hint";
  hint.textContent = "Giữ mép giấy và kéo để lật trang";
  layer.append(hint);
  stage.wrap.append(layer);
  let drag = null,
    pending = null,
    returning = null;
  const ray = new THREE.Raycaster(),
    plane = new THREE.Plane(),
    point = new THREE.Vector3(),
    normal = new THREE.Vector3(0, 1, 0),
    screen = new THREE.Vector3();
  const previewTextures = (direction) => {
    const A = stage.sheetR.snapshot(stage.lastRight),
      B = stage.sheetL.snapshot(stage.lastLeft);
    B.repeat.x = -1;
    B.offset.x = 1;
    stage.flipFront.material.map = A;
    stage.flipFront.material.needsUpdate = true;
    stage.flipBack.material.map = B;
    stage.flipBack.material.needsUpdate = true;
    const textures = [A, B];
    textures.cleanup = stage.printPaperPreview?.(A, B, direction);
    return textures;
  };
  function clean(state, restore = true) {
    if (!state) return;
    stage.flipSheet.visible = false;
    state.textures?.cleanup?.();
    state.textures?.forEach((texture) => texture.dispose());
    stage.leaf.style.opacity = state.opacity;
    if (restore && state.group) state.group.visible = state.visible;
    stage.controls.enabled = state.orbit;
    document.body.classList.remove("simlab-dragging-page");
  }
  function finishReturn() {
    if (!returning) return;
    const active = returning;
    returning = null;
    stage.tweens.delete(active.tween);
    clean(active.state);
  }
  // Continue the original turn from the user's actual bend, rather than replay
  // a second full animation after release. Native chapter/model loading stays intact.
  const nativeFlip = stage.flipPage.bind(stage);
  stage.flipPage = (direction, left, right) => {
    finishReturn();
    const held = pending;
    pending = null;
    if (held) {
      clean(held, false);
      stage.leaf.style.transition = "none";
      stage.leaf.style.opacity = "0";
    }
    const before = new Set(stage.tweens);
    const result = nativeFlip(direction, left, right);
    if (held && direction === held.direction) {
      const tween = [...stage.tweens].find(
        (t) => !before.has(t) && t.ms === 1000,
      );
      if (tween) {
        const fn = tween.fn;
        tween.ms = Math.max(160, 1000 * (1 - held.progress));
        tween.fn = (k) => fn(held.progress + (1 - held.progress) * k);
      }
    }
    return result;
  };
  const allowed = (direction) =>
    stage.isOpen &&
    !returning &&
    !stage.flipToken &&
    !pending &&
    !stage.modelGesture &&
    !document.querySelector(".tour") &&
    !document.querySelector(direction > 0 ? "#btn-next" : "#btn-prev").disabled;
  const begin = (event, direction, fromHandle = false) => {
    if (event.button !== 0 || drag || !allowed(direction)) return;
    event.preventDefault();
    event.stopPropagation();
    stage.finishFlip?.();
    const box = stage.wrap.getBoundingClientRect();
    drag = {
      direction,
      fromHandle,
      startX: event.clientX,
      startY: event.clientY,
      time: performance.now(),
      progress: 0,
      pointer: event.pointerId,
      width: box.width * 0.8,
      opacity: stage.leaf.style.opacity,
      group: stage.ctx?.group,
      visible: stage.ctx?.group.visible,
      orbit: stage.controls.enabled,
      textures: previewTextures(direction),
    };
    stage.controls.enabled = false;
    stage.leaf.style.opacity = "0";
    if (drag.group) drag.group.visible = false;
    stage.setFlip(direction > 0 ? 0 : Math.PI, direction);
    stage.flipSheet.visible = true;
    document.body.classList.add("simlab-dragging-page");
    event.target.setPointerCapture?.(event.pointerId);
  };
  const handles = [-1, 1].map((direction) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "simlab-page-corner";
    button.dataset.side = direction > 0 ? "next" : "previous";
    button.setAttribute(
      "aria-label",
      direction > 0
        ? "Kéo mép phải để lật trang sau"
        : "Kéo mép trái để lật trang trước",
    );
    button.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M2 2h36v36L2 2Z"/><path d="M13 15h15v15M28 15 14 29"/></svg>`;
    button.addEventListener("pointerdown", (event) => begin(event, direction, true));
    button.addEventListener("click", (event) => {
      if (event.detail === 0)
        document
          .querySelector(direction > 0 ? "#btn-next" : "#btn-prev")
          .click();
    });
    layer.append(button);
    return { button, direction };
  });
  const positionHandles = () => {
    const box = stage.wrap.getBoundingClientRect();
    layer.hidden =
      !stage.isOpen ||
      stage.flat ||
      !!stage.flipToken ||
      !!document.querySelector(".tour");
    handles.forEach(({ button, direction }) => {
      screen.set(direction * 5.58, stage.flipSheet.position.y + 0.04, 3.56);
      stage.bookRoot.localToWorld(screen);
      screen.project(stage.camera);
      button.style.left = `${((screen.x + 1) * box.width) / 2}px`;
      button.style.top = `${((1 - screen.y) * box.height) / 2}px`;
      button.disabled = !allowed(direction);
      button.hidden =
        screen.z > 1 || Math.abs(screen.x) > 1 || Math.abs(screen.y) > 1;
    });
  };
  stage.frames.add(positionHandles);
  // Grab the real paper edge as well as the visible folded-corner handle.
  stage.wrap.addEventListener(
    "pointerdown",
    (event) => {
      if (
        event.target.closest(
          "button,input,select,a,.stage-controls,.side-cards,.settings-panel",
        ) ||
        stage.flat ||
        drag
      )
        return;
      const box = stage.wrap.getBoundingClientRect();
      ray.setFromCamera(
        {
          x: (2 * (event.clientX - box.left)) / box.width - 1,
          y: 1 - (2 * (event.clientY - box.top)) / box.height,
        },
        stage.camera,
      );
      // A model in front of the paper always owns its pointer, even when it
      // overlaps the book edge. Blank paper taps never turn the page.
      if (stage.ctx?.alive && ray.intersectObjects(stage.ctx.group.children, true)
        .some(hit => {
          for (let p = hit.object; p; p = p.parent) if (!p.visible) return false;
          return hit.object.isMesh || hit.object.isSprite || hit.object.isLine || hit.object.isPoints;
        })) return;
      point.set(0, stage.flipSheet.position.y, 0);
      stage.bookRoot.localToWorld(point);
      plane.setFromNormalAndCoplanarPoint(normal, point);
      if (!ray.ray.intersectPlane(plane, point)) return;
      stage.bookRoot.worldToLocal(point);
      if (
        Math.abs(point.x) > 5.05 &&
        Math.abs(point.x) < 6 &&
        Math.abs(point.z) < 3.85
      )
        begin(event, point.x > 0 ? 1 : -1);
    },
    true,
  );
  window.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.pointer) return;
      event.preventDefault();
      event.stopPropagation();
      drag.progress = dragProgress(
        drag.direction,
        drag.startX,
        event.clientX,
        drag.width,
      );
      stage.setFlip(
        (drag.direction > 0 ? drag.progress : 1 - drag.progress) * Math.PI,
        drag.direction,
      );
    },
    { capture: true, passive: false },
  );
  const finish = (event, cancel = false) => {
    if (!drag || event.pointerId !== drag.pointer) return;
    event.preventDefault();
    event.stopPropagation();
    const state = drag;
    drag = null;
    const distance = event.clientX - state.startX;
    if (
      !cancel &&
      ((state.fromHandle && Math.abs(distance) < 5) ||
        shouldCommitDrag(
          state.progress,
          distance,
          performance.now() - state.time,
        ))
    ) {
      pending = state;
      document
        .querySelector(state.direction > 0 ? "#btn-next" : "#btn-prev")
        .click();
      setTimeout(() => {
        if (pending === state) {
          pending = null;
          clean(state);
        }
      }, 8000);
    } else {
      const tween = {
        start: performance.now(),
        ms: 200,
        e: (k) => k,
        resolve: finishReturn,
        fn: (k) => {
          const p = state.progress * (1 - k);
          stage.setFlip(
            (state.direction > 0 ? p : 1 - p) * Math.PI,
            state.direction,
          );
        },
      };
      returning = { state, tween };
      stage.tweens.add(tween);
    }
  };
  window.addEventListener("pointerup", (event) => finish(event), true);
  window.addEventListener(
    "pointercancel",
    (event) => finish(event, true),
    true,
  );
  window.addEventListener(
    "keydown",
    (event) => {
      if (["Escape", "ArrowLeft", "ArrowRight"].includes(event.key))
        finishReturn();
      if (["Escape", "ArrowLeft", "ArrowRight"].includes(event.key) && drag) {
        const state = drag;
        drag = null;
        clean(state);
      }
    },
    true,
  );
  window.addEventListener("blur", () => {
    finishReturn();
    if (drag) {
      const state = drag;
      drag = null;
      clean(state);
    }
  });
  // Phone: horizontal drag on the readable page turns it; vertical drag keeps
  // native scrolling and pinch remains available on the separate model canvas.
  let swipe = null;
  stage.leaf.addEventListener("pointerdown", (event) => {
    if (
      !stage.flat ||
      event.button !== 0 ||
      event.target.closest("button,input,select,a") ||
      !stage.isOpen
    )
      return;
    const bounds = stage.leaf.getBoundingClientRect();
    if (event.clientX - bounds.left > 24 && bounds.right - event.clientX > 24) return;
    swipe = {
      x: event.clientX,
      y: event.clientY,
      time: performance.now(),
      id: event.pointerId,
      horizontal: false,
    };
  });
  stage.leaf.addEventListener(
    "pointermove",
    (event) => {
      if (!swipe || swipe.id !== event.pointerId) return;
      const dx = event.clientX - swipe.x,
        dy = event.clientY - swipe.y;
      if (
        !swipe.horizontal &&
        Math.abs(dy) > 12 &&
        Math.abs(dy) > Math.abs(dx)
      ) {
        swipe = null;
        return;
      }
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4)
        swipe.horizontal = true;
      if (swipe.horizontal) {
        event.preventDefault();
        stage.leaf.setPointerCapture(event.pointerId);
        stage.leaf.style.transform = `translateX(${dx * 0.3}px)`;
      }
    },
    { passive: false },
  );
  const endSwipe = (event) => {
    if (!swipe || swipe.id !== event.pointerId) return;
    const state = swipe;
    swipe = null;
    stage.leaf.style.transform = "";
    if (event.type === "pointercancel" || !state.horizontal) return;
    const distance = event.clientX - state.x,
      direction = distance < 0 ? 1 : -1;
    if (
      allowed(direction) &&
      Math.abs(distance) > Math.max(55, stage.leaf.clientWidth * 0.2)
    )
      document.querySelector(direction > 0 ? "#btn-next" : "#btn-prev").click();
  };
  stage.leaf.addEventListener("pointerup", endSwipe);
  stage.leaf.addEventListener("pointercancel", endSwipe);
}
