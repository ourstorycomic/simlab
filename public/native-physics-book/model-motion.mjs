import * as THREE from "three";
import { isBenchActivity, createWorkSurface } from "./model-support.mjs";

export function motionProfile(key = "") {
  const kind = String(key).toLowerCase();
  if (["nucleus", "electron-shells", "ionization", "isotopes", "water-angle", "lone-pairs", "dipole", "hydration"].includes(kind)) return "turntable";
  if (["silver-cluster", "copper-ratio", "hydrogen-network", "bond-quiz"].includes(kind)) return "inspect";
  // Native Physics already animates its own apparatus. A vessel, specimen on a
  // pedestal or mounted schematic must not receive decorative translation.
  return "anchored";
}

export function presentationPose(profile, time) {
  const t = Math.max(0, time);
  return { x: 0, y: 0, z: 0, yaw: profile === "turntable" ? t * .18 : profile === "inspect" ? .16 * Math.sin(t * .55) : 0 };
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
        revision++;
        return add(object, { ...settings, parent });
      };
      const result = options.scene?.(ctx);
      const kind = ctx.group.userData.activityKind || "";
      if (ctx.group.userData.readerFixedSupport) {
        directAdd(ctx.group.userData.readerFixedSupport);
        objects.userData.readerGrounded = true;
      } else if (isBenchActivity(kind)) {
        ctx.group.userData.readerSurface = createWorkSurface(ctx.group, directAdd);
        objects.userData.readerGrounded = true;
      } else if (!kind) {
        // The paper is the support for the original Physics apparatus.
        ctx.group.userData.readerSurface = { frame: ctx.group, y: 0, minX: -2.9, maxX: 2.9, minZ: -3.2, maxZ: 3.2 };
        objects.userData.readerGrounded = true;
      }
      const state = { time: 0, paused: false, profile: motionProfile(kind), boundsReady: false };
      ctx.group.userData.presentation = state;
      ctx.group.userData.pausePresentation = () => { state.paused = true; };
      ctx.group.userData.resumePresentation = () => { state.paused = false; };
      const pivot = new THREE.Vector3(), rotated = new THREE.Vector3(), offset = new THREE.Vector3();
      let lastChildren = -1;
      ctx.onFrame(dt => {
        if (!ctx.alive || !ctx.group.visible || stage.flipToken || state.paused || performance.now() < ctx.readyAt + 900) return;
        state.time += Math.min(.05, Math.max(0, dt));
        if (state.profile === "anchored") return;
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
