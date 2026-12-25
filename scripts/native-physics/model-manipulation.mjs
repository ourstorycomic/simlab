import * as THREE from "three";
import { manipulationTarget, surfaceAdjustment, translatePoseInFrame } from "./model-support.mjs";

const clamp = THREE.MathUtils.clamp;
const editable = "input,textarea,select,button,summary,a,[contenteditable=true]";

// Keep the model's own animation coordinates intact. A separate pivot applies
// the reader's pose, so simulation frames cannot snap a grabbed object back.
export function createModelPose(object) {
  object.updateWorldMatrix(true, true);
  const parent = object.parent;
  const center = new THREE.Box3().setFromObject(object).getCenter(new THREE.Vector3());
  parent.worldToLocal(center);
  const wrapper = new THREE.Group();
  wrapper.userData.readerManipulation = true;
  wrapper.userData.readerTarget = object;
  parent.add(wrapper);
  wrapper.add(object);
  return { object, wrapper, pivot: center, offset: new THREE.Vector3(), yaw: 0, pitch: 0, scale: 1 };
}

export function applyModelPose(pose) {
  pose.pitch = clamp(pose.pitch, -Math.PI * .48, Math.PI * .48);
  pose.scale = clamp(pose.scale, .45, 2.4);
  pose.wrapper.quaternion.setFromEuler(new THREE.Euler(pose.pitch, pose.yaw, 0, "YXZ"));
  pose.wrapper.scale.setScalar(pose.scale);
  const rotated = pose.pivot.clone().multiplyScalar(pose.scale).applyQuaternion(pose.wrapper.quaternion);
  pose.wrapper.position.copy(pose.pivot).sub(rotated).add(pose.offset);
  pose.wrapper.updateWorldMatrix(true, true);
}

export function resetModelPose(pose) {
  pose.offset.set(0, 0, 0);
  pose.yaw = pose.pitch = 0;
  pose.scale = 1;
  applyModelPose(pose);
}

export function installModelManipulation(stage) {
  const canvas = stage.canvas;
  const footer = document.createElement("footer");
  footer.className = "reader-workbench-bar";
  const tools = document.createElement("div");
  tools.className = "reader-model-tools";
  tools.setAttribute("role", "toolbar");
  tools.setAttribute("aria-label", "Cầm và xoay mô hình");
  const status = document.createElement("span");
  status.className = "reader-model-selection";
  status.setAttribute("aria-live", "polite");
  let mode = "move", context = null, selected = null, drag = null, wholeSelected = false;
  const poses = new Map();
  const settling = new Map();
  const button = (text, title, action) => {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = text;
    node.title = title;
    node.setAttribute("aria-label", title);
    node.addEventListener("click", action);
    tools.append(node);
    return node;
  };
  tools.append(status);
  const wholeButton = button("Cả mô hình", "Chọn toàn bộ mô hình trên trang, kể cả vật nhỏ hoặc trong suốt", () => {
    selected = stage.ctx?.group.userData.readerSceneRig || stage.ctx?.group.children[0] || null;
    wholeSelected = !!selected;
    mode = "move";
    update();
  });
  const moveButton = button("Cầm vật", "Kéo để di chuyển từng vật", () => { mode = "move"; wholeSelected = false; update(); });
  const rotateButton = button("Xoay", "Kéo để xoay vật", () => { mode = "rotate"; update(); });
  const experimentButton = button("Thử nghiệm", "Thao tác bộ phận để thay đổi thông số thí nghiệm; Alt kéo có cùng tác dụng", () => { mode = "experiment"; update(); });
  const pause = (object) => {
    stage.ctx?.group.userData.pausePresentation?.();
    stage.ctx?.group.userData.pauseForManipulation?.();
    for (let p = object; p; p = p.parent) {
      if (p.userData.pauseForManipulation) { p.userData.pauseForManipulation(); break; }
    }
    stage.userMovedAt = performance.now();
  };
  const poseFor = () => {
    if (!selected) return null;
    if (!poses.has(selected)) {
      const pose = createModelPose(selected);
      pose.support = selected.userData.readerGrounded ? stage.ctx?.group.userData.readerSurface : null;
      poses.set(selected, pose);
    }
    return poses.get(selected);
  };
  const constrain = (pose, place = false) => {
    applyModelPose(pose);
    if (!pose.support) return 0;
    const { delta, clearance } = surfaceAdjustment(pose.object, pose.support, place);
    if (delta.lengthSq() > 1e-12) {
      translatePoseInFrame(pose, pose.support.frame, delta);
      applyModelPose(pose);
    }
    return clearance;
  };
  const release = pose => { if (pose?.support) settling.set(pose, { velocity: 0 }); };
  const resize = (ratio) => {
    const pose = poseFor();
    if (!pose) return;
    pause(selected);
    pose.scale *= ratio;
    constrain(pose, !!pose.support);
    stage.invalidatePicking?.();
    update();
  };
  const smaller = button("−", "Thu nhỏ vật đang chọn", () => resize(1 / 1.12));
  const larger = button("+", "Phóng to vật đang chọn", () => resize(1.12));
  const restore = button("Đặt lại vật", "Khôi phục vị trí, góc xoay và kích thước các vật", () => {
    settling.clear();
    for (const pose of poses.values()) resetModelPose(pose);
    stage.ctx?.group.userData.resumePresentation?.();
    stage.invalidatePicking?.();
    update();
  });
  const hint = document.createElement("span");
  hint.className = "reader-model-shortcuts";
  hint.textContent = "Kéo cả cụm để di chuyển · Buông tay để đặt xuống mặt đỡ · Shift/kéo phải: xoay · Thử nghiệm: đổi thông số";
  const more = document.createElement("details");
  more.className = "reader-object-options";
  const summary = document.createElement("summary");
  summary.textContent = "Thêm";
  summary.title = "Chọn cả mô hình, đổi kích thước và đặt lại vị trí";
  const options = document.createElement("div");
  options.className = "reader-object-options-body";
  options.setAttribute("role", "group");
  options.setAttribute("aria-label", "Vị trí và kích thước mô hình");
  options.append(wholeButton, smaller, larger, restore, hint);
  more.append(summary, options);
  tools.append(more);
  footer.append(tools, stage.ui.controls);
  stage.wrap.after(footer);
  document.body.classList.add("reader-has-workbench");
  const measure = () => {
    document.body.style.setProperty("--reader-tools-height", `${Math.ceil(footer.getBoundingClientRect().height)}px`);
  };
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(measure).observe(footer);
  measure();
  function update() {
    status.textContent = selected
      ? `${drag ? "Đang cầm" : settling.has(poses.get(selected)) ? "Đang đặt xuống" : "Đã chọn"}: ${(selected.userData.hoverLabel || selected.name || "mô hình").slice(0, 80)}`
      : "Chạm một vật rồi kéo để di chuyển";
    moveButton.setAttribute("aria-pressed", String(mode === "move"));
    rotateButton.setAttribute("aria-pressed", String(mode === "rotate"));
    experimentButton.setAttribute("aria-pressed", String(mode === "experiment"));
    wholeButton.setAttribute("aria-pressed", String(wholeSelected));
    wholeButton.disabled = !stage.ctx?.alive;
    smaller.disabled = larger.disabled = !selected;
    restore.disabled = !poses.size && !stage.ctx?.group.userData.presentation?.paused;
  }
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const plane = new THREE.Plane(), worldPoint = new THREE.Vector3();
  const visible = (object) => {
    for (let p = object; p; p = p.parent) if (!p.visible) return false;
    return true;
  };
  const setRay = (event) => {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    ndc.set(2 * (event.clientX - box.left) / box.width - 1, 1 - 2 * (event.clientY - box.top) / box.height);
    stage.ctx.group.updateWorldMatrix(true, true);
    stage.camera.updateWorldMatrix(true, false);
    ray.setFromCamera(ndc, stage.camera);
    return true;
  };
  const hitAt = (event) => {
    if (!stage.ctx?.alive || !stage.ctx.group.visible || !stage.isOpen || stage.flipToken || !setRay(event)) return null;
    return ray.intersectObjects(stage.ctx.group.children, true).find(hit => {
      for (let p = hit.object; p; p = p.parent) if (p.userData.readerSupport) return false;
      return (hit.object.isMesh || hit.object.isSprite || hit.object.isLine || hit.object.isPoints) &&
        visible(hit.object) && hit.object.material?.opacity !== 0;
    }) || null;
  };
  const targetFor = (hit) => {
    return manipulationTarget(hit.object, stage.ctx.group);
  };
  const stopEvent = event => { event.preventDefault(); event.stopImmediatePropagation(); };
  const finish = (event, cancelled = false) => {
    if (!drag || (event?.pointerId != null && event.pointerId !== drag.id)) return;
    const active = drag;
    drag = null;
    stage.modelGesture = false;
    stage.controls.enabled = active.orbit;
    if (canvas.hasPointerCapture?.(active.id)) canvas.releasePointerCapture(active.id);
    canvas.style.cursor = "grab";
    if (!cancelled && !active.moved && active.pick && active.ctx.alive)
      active.pick.userData.onPick?.(active.pick, active.hit);
    if (active.moved && active.ctx.alive && active.ctx === stage.ctx) release(active.pose);
    update();
  };
  window.addEventListener("pointerdown", event => {
    if (event.target !== canvas || ![0, 2].includes(event.button) || drag) return;
    if (mode === "experiment" || event.altKey) {
      stage.ctx?.group.userData.pausePresentation?.();
      update();
      return;
    }
    let hit = hitAt(event);
    if (!hit && wholeSelected && selected && stage.ctx?.alive && stage.ctx.group.visible && stage.isOpen && !stage.flipToken) {
      const point = ray.ray.intersectBox(new THREE.Box3().setFromObject(selected), new THREE.Vector3());
      if (point) hit = { object: selected, point };
    }
    const target = hit && (wholeSelected ? { object: selected, pick: null } : targetFor(hit));
    if (!target || performance.now() < stage.ctx.readyAt + 800) return;
    more.open = false;
    selected = target.object;
    settling.delete(poses.get(selected));
    for (const node of stage.ui.controls.querySelectorAll?.("details[open]") || []) node.open = false;
    update();
    stopEvent(event);
    const normal = stage.camera.getWorldDirection(new THREE.Vector3());
    plane.setFromNormalAndCoplanarPoint(normal, hit.point);
    drag = {
      id: event.pointerId, ctx: stage.ctx, hit, pick: target.pick,
      x: event.clientX, y: event.clientY, start: hit.point.clone(),
      rotate: mode === "rotate" || event.shiftKey || event.button === 2,
      orbit: stage.controls.enabled, moved: false, pose: null,
    };
    stage.modelGesture = true;
    stage.controls.enabled = false;
    canvas.style.cursor = "grabbing";
    canvas.focus({ preventScroll: true });
    canvas.setPointerCapture?.(event.pointerId);
    update();
  }, true);
  window.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    stopEvent(event);
    if (!drag.ctx.alive || drag.ctx !== stage.ctx) { finish(event, true); return; }
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 6) return;
    if (!drag.moved) {
      drag.moved = true;
      pause(selected);
      drag.pose = poseFor();
      drag.offset = drag.pose.offset.clone();
      drag.yaw = drag.pose.yaw;
      drag.pitch = drag.pose.pitch;
      drag.parent = drag.pose.wrapper.parent;
      drag.localStart = drag.parent.worldToLocal(drag.start.clone());
    }
    const pose = drag.pose;
    if (drag.rotate) {
      pose.yaw = drag.yaw + dx * .012;
      pose.pitch = drag.pitch + dy * .009;
    } else {
      setRay(event); // A drag needs a plane intersection, not another GLB triangle raycast.
      if (ray.ray.intersectPlane(plane, worldPoint)) {
        const delta = drag.parent.worldToLocal(worldPoint.clone()).sub(drag.localStart);
        pose.offset.copy(drag.offset).add(delta);
        pose.offset.x = clamp(pose.offset.x, -4.5, 4.5);
        pose.offset.y = clamp(pose.offset.y, 0, 5);
        pose.offset.z = clamp(pose.offset.z, -4.5, 4.5);
      }
    }
    constrain(pose);
    stage.invalidatePicking?.();
  }, { capture: true, passive: false });
  for (const name of ["pointerup", "pointercancel"])
    window.addEventListener(name, event => {
      if (!drag || event.pointerId !== drag.id) return;
      stopEvent(event);
      finish(event, name === "pointercancel");
    }, true);
  canvas.addEventListener("lostpointercapture", event => finish(event, true));
  canvas.addEventListener("contextmenu", event => { if (selected) event.preventDefault(); });
  window.addEventListener("blur", () => finish(null, true));
  window.addEventListener("wheel", event => {
    if (event.target !== canvas || !selected || drag || !stage.ctx?.alive || !stage.isOpen) return;
    if (!setRay(event) || !ray.ray.intersectsBox(new THREE.Box3().setFromObject(selected))) return;
    stopEvent(event);
    resize(Math.exp(clamp(-event.deltaY * .0015, -.15, .15)));
    update();
  }, { capture: true, passive: false });
  window.addEventListener("keydown", event => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    // Native arrow navigation must never receive keys from a focused control.
    if (event.target.closest?.(editable)) {
      if (["ArrowLeft", "ArrowRight"].includes(event.key)) event.stopImmediatePropagation();
      return;
    }
    if (event.key === "Escape") {
      finish(null, true); selected = null; wholeSelected = false; update(); return;
    }
    if (!selected || !stage.ctx?.alive) return;
    const arrows = { ArrowLeft: [-.15,0,0], ArrowRight: [.15,0,0], ArrowUp: [0,.15,0], ArrowDown: [0,-.15,0] };
    if (arrows[event.key]) {
      stopEvent(event); pause(selected);
      const pose = poseFor(), d = arrows[event.key];
      if (mode === "rotate" || event.shiftKey) { pose.yaw += d[0]; pose.pitch += d[1]; }
      else if (pose.support) translatePoseInFrame(pose, pose.support.frame, new THREE.Vector3(d[0], 0, -d[1]));
      else { pose.offset.add(new THREE.Vector3(...d)); pose.offset.y = Math.max(0, pose.offset.y); }
      constrain(pose, !!pose.support);
      if (mode === "rotate" || event.shiftKey) release(pose);
    } else if (["+", "=", "-"].includes(event.key)) {
      stopEvent(event); resize(event.key === "-" ? 1 / 1.12 : 1.12);
    } else if (event.key === "Home") {
      settling.clear();
      stopEvent(event); for (const pose of poses.values()) resetModelPose(pose);
      stage.ctx?.group.userData.resumePresentation?.();
    }
    update();
  }, true);
  canvas.tabIndex = 0;
  ray.params.Line.threshold = .14;
  ray.params.Points.threshold = .2;
  canvas.setAttribute("aria-label", "Mô hình 3D: kéo vật để di chuyển, Shift kéo để xoay, cuộn để đổi kích thước");
  stage.frames.add((dt = 1/60) => {
    if (context === stage.ctx && context?.alive && context.group.visible && !stage.flipToken) {
      const step = Math.min(.05, Math.max(0, dt));
      for (const [pose, fall] of settling) {
        pose.pitch *= Math.exp(-18 * step);
        if (Math.abs(pose.pitch) < .002) pose.pitch = 0;
        fall.velocity += 9.8 * step;
        translatePoseInFrame(pose, pose.support.frame, new THREE.Vector3(0, -fall.velocity * step, 0));
        const clearance = constrain(pose);
        if (clearance < .001 && pose.pitch === 0) { constrain(pose, true); settling.delete(pose); update(); }
      }
    }
    if (footer.hidden !== !stage.isOpen) {
      footer.hidden = !stage.isOpen;
      measure();
    }
    if (context === stage.ctx) return;
    finish(null, true);
    context = stage.ctx;
    selected = null;
    wholeSelected = false;
    mode = stage.ctx?.group.userData.readerPreferredMode === "experiment" ? "experiment" : "move";
    more.open = false;
    poses.clear();
    settling.clear();
    footer.hidden = !stage.isOpen;
    update(); measure();
  });
  update();
  return { footer, select: object => { selected = object; update(); }, poses };
}
