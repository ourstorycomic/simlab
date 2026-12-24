import * as THREE from "three";

export function motionProfile(key = "") {
  const text = String(key).toLowerCase();
  if (/specimen|atom|molecul|phan-tu|crystal|te-bao/.test(text)) return "turntable";
  let hash = 0;
  for (const letter of text) hash = (hash * 31 + letter.charCodeAt(0)) >>> 0;
  return ["levitate", "sway", "drift", "inspect"][hash % 4];
}

export function presentationPose(profile, time) {
  const t = Math.max(0, time);
  if (profile === "turntable") return { x: 0, y: .075 * (1 - Math.cos(t * 1.3)), z: 0, yaw: t * .24 };
  if (profile === "levitate") return { x: 0, y: .12 * (1 - Math.cos(t * 1.7)), z: 0, yaw: .08 * Math.sin(t * .7) };
  if (profile === "sway") return { x: 0, y: .045 * (1 - Math.cos(t * 1.4)), z: 0, yaw: .18 * Math.sin(t * .85) };
  if (profile === "drift") return { x: .07 * Math.sin(t * .9), y: .08 * (1 - Math.cos(t * 1.1)), z: .04 * Math.sin(t * .6), yaw: .07 * Math.sin(t * 1.1) };
  return { x: 0, y: .05 * (1 - Math.cos(t * 1.2)), z: 0, yaw: .26 * Math.sin(t * .55) };
}

/** Presentation transforms live outside simulation coordinates, on every page. */
export function installModelMotion(stage) {
  const caption = stage.keepCaptionClear?.bind(stage);
  if (caption) stage.keepCaptionClear = group => caption(group.userData.readerSceneRig || group);
  const show = stage.showPage.bind(stage);
  stage.showPage = (options, ...args) => show({
    ...options,
    scene(ctx) {
      const motion = new THREE.Group(), objects = new THREE.Group();
      motion.name = "reader-presentation-motion";
      objects.name = "Toàn bộ mô hình";
      objects.userData.readerMovable = true;
      objects.userData.hoverLabel = options.caption || options.head || "Toàn bộ mô hình";
      motion.add(objects);
      ctx.group.add(motion);
      ctx.group.userData.readerSceneRig = objects;
      let revision = 0, lastRevision = -1;
      const directAdd = ctx.group.add.bind(ctx.group), directRemove = ctx.group.remove.bind(ctx.group);
      ctx.group.add = (...nodes) => {
        for (const node of nodes) node.userData.readerMovable ??= true;
        revision++; objects.add(...nodes); return ctx.group;
      };
      ctx.group.remove = (...nodes) => {
        for (const node of nodes) {
          let ancestor = node.parent;
          while (ancestor && ancestor !== objects) ancestor = ancestor.parent;
          // A grabbed apparatus has an extra pose pivot. Legacy scenes still
          // remove their original object when rebuilding a wave/orbit/label.
          if (ancestor === objects) node.removeFromParent();
          else directRemove(node);
        }
        revision++;
        return ctx.group;
      };
      // Keep the native container itself available for disposal/fold operations.
      ctx.group.userData.addContainerChild = directAdd;
      const add = ctx.add.bind(ctx);
      ctx.add = (object, settings = {}) => {
        const parent = settings.parent || objects;
        if (parent === objects) object.userData.readerMovable ??= true;
        revision++;
        return add(object, { ...settings, parent });
      };
      const result = options.scene?.(ctx);
      const state = { time: 0, paused: false, profile: motionProfile(ctx.group.userData.activityId || options.caption || options.html), boundsReady: false };
      ctx.group.userData.presentation = state;
      ctx.group.userData.pausePresentation = () => { state.paused = true; };
      ctx.group.userData.resumePresentation = () => { state.paused = false; };
      const pivot = new THREE.Vector3(), rotated = new THREE.Vector3(), offset = new THREE.Vector3();
      let lastChildren = -1;
      ctx.onFrame(dt => {
        if (!ctx.alive || !ctx.group.visible || stage.flipToken || state.paused || performance.now() < ctx.readyAt + 900) return;
        if (!state.boundsReady || lastRevision !== revision || lastChildren !== objects.children.length) {
          objects.updateWorldMatrix(true, true);
          const bounds = new THREE.Box3().setFromObject(objects);
          if (!bounds.isEmpty()) {
            objects.worldToLocal(bounds.getCenter(pivot));
            state.boundsReady = true;
          }
          lastChildren = objects.children.length;
          lastRevision = revision;
        }
        if (!state.boundsReady) return;
        state.time += Math.min(.05, Math.max(0, dt));
        const pose = presentationPose(state.profile, state.time);
        // Labels and apparatus move as one assembly. Only yaw is decorative;
        // gravity, concentrations, measured values and quiz state stay intact.
        motion.rotation.y = pose.yaw;
        rotated.copy(pivot).applyQuaternion(motion.quaternion);
        motion.position.copy(pivot).sub(rotated).add(offset.set(pose.x, pose.y, pose.z));
      });
      return result;
    },
  }, ...args);
}
