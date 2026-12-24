import * as THREE from "three";

export function interactionBlend(current, target, delta, reduced = false) {
  if (reduced) return target;
  return (
    current +
    (target - current) * (1 - Math.exp(-14 * Math.max(0, Math.min(0.1, delta))))
  );
}

/** Smooth hover without re-running a full GLB raycast on every mouse event. */
export function installBookInteractions(stage, send) {
  const canvas = stage.canvas;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hint = document.createElement("div");
  hint.className = "reader-hover-hint";
  hint.hidden = true;
  stage.wrap.append(hint);
  const ray = new THREE.Raycaster(),
    ndc = new THREE.Vector2(),
    targetColor = new THREE.Color(),
    glowColor = new THREE.Color("#3b7864");
  const materials = new Map();
  let pointer = null,
    dirty = false,
    hovered = null,
    roots = [],
    context = null,
    revision = 0,
    selectedRevision = -1,
    press = null;
  stage.invalidatePicking = () => {
    revision++;
  };
  const setHover = (object) => {
    if (hovered === object) return;
    for (const record of materials.values()) record.target = 0;
    hovered = object;
    if (object)
      object.traverse((child) => {
        const list = Array.isArray(child.material)
          ? child.material
          : child.material
            ? [child.material]
            : [];
        for (const material of list) {
          if (!material.emissive || material.userData?.shared) continue;
          if (!materials.has(material))
            materials.set(material, {
              base: material.emissive.clone(),
              weight: 0,
              target: 1,
            });
          else materials.get(material).target = 1;
        }
      });
    canvas.style.cursor = object ? "pointer" : "grab";
    hint.hidden = !object;
    if (object)
      hint.textContent =
        object.userData.hoverLabel ||
        (object === stage.coverMesh
          ? "Chạm bìa để mở sách"
          : object.userData.readerMovable
            ? "Kéo để cầm · Shift kéo để xoay"
            : "Nhấp để tìm hiểu mô hình");
  };
  const collect = () => {
    roots = [stage.coverMesh];
    if (stage.ctx?.alive) roots.push(stage.ctx.group);
    context = stage.ctx;
    selectedRevision = revision;
  };
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (event.buttons || event.pointerType === "touch") {
        pointer = null;
        setHover(null);
        return;
      }
      // This replaces the native instantaneous hover only. Its click picking,
      // dragging and OrbitControls keep their original handlers.
      event.stopImmediatePropagation();
      pointer = { x: event.clientX, y: event.clientY };
      dirty = true;
    },
    true,
  );
  canvas.addEventListener("pointerleave", () => {
    pointer = null;
    dirty = false;
    setHover(null);
  });
  canvas.addEventListener(
    "pointerdown",
    (event) => {
      press = { x: event.clientX, y: event.clientY, id: event.pointerId };
      setHover(null);
    },
    true,
  );
  canvas.addEventListener(
    "pointerup",
    (event) => {
      if (!press || press.id !== event.pointerId) return;
      const click =
        Math.hypot(event.clientX - press.x, event.clientY - press.y) < 6;
      press = null;
      if (!click || reduced.matches) return;
      const bounds = stage.wrap.getBoundingClientRect(),
        dot = document.createElement("span");
      dot.className = "reader-tap-feedback";
      dot.style.left = `${event.clientX - bounds.left}px`;
      dot.style.top = `${event.clientY - bounds.top}px`;
      stage.wrap.append(dot);
      dot.addEventListener("animationend", () => dot.remove(), { once: true });
    },
    true,
  );
  canvas.addEventListener("pointercancel", () => {
    press = null;
    pointer = null;
    setHover(null);
  });
  window.addEventListener("keydown", (event) => {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.altKey ||
      event.target.closest?.(
        "input,textarea,select,button,[contenteditable=true]",
      ) ||
      document.querySelector("dialog[open],.tour")
    )
      return;
    if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      send("model-picker");
    }
  });
  stage.frames.add((dt) => {
    if (stage.modelGesture) {
      pointer = null;
      dirty = false;
      setHover(null);
    }
    if (stage.ctx !== context || selectedRevision !== revision) {
      collect();
      dirty = true;
      setHover(null);
    }
    if (dirty && pointer && !stage.flipToken) {
      dirty = false;
      const bounds = canvas.getBoundingClientRect();
      if (bounds.width && bounds.height) {
        ndc.set(
          ((pointer.x - bounds.left) / bounds.width) * 2 - 1,
          1 - ((pointer.y - bounds.top) / bounds.height) * 2,
        );
        ray.setFromCamera(ndc, stage.camera);
        const visible = roots.filter((object) => {
          for (let p = object; p; p = p.parent) if (!p.visible) return false;
          return true;
        });
        const hit = ray.intersectObjects(visible, true).find(hit => {
          for (let p = hit.object; p; p = p.parent) if (!p.visible) return false;
          return hit.object.material?.opacity !== 0;
        });
        let object = hit?.object;
        while (object && !object.userData.onPick && !object.userData.readerMovable) object = object.parent;
        setHover(object || null);
      }
    }
    for (const [material, record] of materials) {
      record.weight = interactionBlend(
        record.weight,
        record.target,
        dt,
        reduced.matches,
      );
      targetColor.copy(record.base).lerp(glowColor, record.weight * 0.32);
      material.emissive.copy(targetColor);
      if (!record.target && record.weight < 0.001) {
        material.emissive.copy(record.base);
        materials.delete(material);
      }
    }
  });
  const moveCamera = stage.moveCamera.bind(stage);
  stage.moveCamera = (position, target, ms) =>
    moveCamera(
      position,
      target,
      reduced.matches ? 0 : ms ? Math.min(ms, 680) : 0,
    );
}
