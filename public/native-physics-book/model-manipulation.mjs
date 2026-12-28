import * as THREE from "three";

const clamp = THREE.MathUtils.clamp;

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

/** Keep the authored scene fixed; native experiment handles own all gestures. */
export function installModelManipulation(stage) {
  const footer = document.createElement("footer");
  footer.className = "reader-workbench-bar reader-fixed-workbench";
  const hint = document.createElement("p");
  hint.className = "reader-fixed-hint";
  hint.textContent = "Mô hình cố định · Chạm cấu trúc để xem chú thích; chỉ kéo bộ phận được hướng dẫn.";
  footer.append(hint, stage.ui.controls);
  stage.wrap.after(footer);
  document.body.classList.add("reader-has-workbench");
  // Camera orbit/zoom remains available, but panning cannot displace the scene.
  stage.controls.enablePan = false;
  window.addEventListener("keydown", event => {
    if (["ArrowLeft", "ArrowRight"].includes(event.key) &&
      event.target.closest?.('input,textarea,select,button,summary,[contenteditable="true"]'))
      event.stopImmediatePropagation();
  }, true);
  stage.canvas.setAttribute("aria-label", "Mô hình cố định: chạm để khám phá, kéo bộ phận thí nghiệm được hướng dẫn");
  const measure = () => document.body.style.setProperty("--reader-tools-height", `${Math.ceil(footer.getBoundingClientRect().height)}px`);
  if (typeof ResizeObserver !== "undefined") new ResizeObserver(measure).observe(footer);
  let context = null;
  stage.frames.add(() => {
    if (footer.hidden !== !stage.isOpen || context !== stage.ctx) {
      context = stage.ctx;
      footer.hidden = !stage.isOpen;
      measure();
    }
    stage.controls.enablePan = false;
  });
  footer.hidden = !stage.isOpen;
  measure();
  return { footer };
}
