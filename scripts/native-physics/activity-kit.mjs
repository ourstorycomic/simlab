import * as THREE from "three";
import { label } from "./js/engine/sketch.js";
import { rangeCtl } from "./js/mon/vat-li/vl-ui.js";
import { isBenchActivity, isMountedActivity } from "./model-support.mjs";

export const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function titrationPH(v, ca = 0.01, cb = 0.01, va = 10) {
  const c = (ca * va - cb * v) / (va + v),
    kw = 1e-14;
  const h =
    c >= 0
      ? (c + Math.sqrt(c * c + 4 * kw)) / 2
      : (2 * kw) / (Math.sqrt(c * c + 4 * kw) - c);
  return -Math.log10(h);
}
export const reactionUnits = (a, b, ratio = 1) =>
  Math.min(a, Math.floor(b / ratio));
export const C = {
  blue: 0x528eae,
  red: 0xb9654f,
  green: 0x709c71,
  cream: 0xf4ecd8,
  ink: 0x36544a,
  gold: 0xc3a263,
  purple: 0x9982af,
  gray: 0xadb8b1,
  white: 0xf9f8ed,
};

export function activityKit(ctx, lesson, spec) {
  const root = new THREE.Group();
  root.position.y = 0.14;
  root.name = `activity-${spec.kind}`;
  root.userData.readerMovable = true;
  root.userData.hoverLabel = spec.title;
  root.userData.readerGrounded = isBenchActivity(spec.kind);
  root.userData.readerAssembly = isMountedActivity(spec.kind);
  ctx.add(root);
  root.userData.activityKind = spec.kind;
  root.userData.activityId = spec.id;
  root.userData.pauseForManipulation = () => api.pause();
  const state = {
    value: spec.control?.value ?? 0,
    choice: "0",
    selected: new Set(),
    step: 0,
    phase: 0,
    time: 0,
    running: true,
    demo: true,
    cycleWait: 0,
    impulse: 0,
    feedback: "",
    correct: false,
  };
  const updates = [],
    frames = [],
    handles = [],
    materials = new Map();
  const responses = new Map();
  const vessels = [];
  const reduced = () =>
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;
  let parameter,
    action,
    brief,
    optionButtons = [],
    lastText = -1;
  const api = {
    ctx,
    lesson,
    spec,
    root,
    state,
    updates,
    frames,
    handles,
    readout: () => spec.why,
  };
  api.material = (color, opacity = 1) => {
    const key = `${color}/${opacity}`;
    if (!materials.has(key))
      materials.set(
        key,
        new THREE.MeshStandardMaterial({
          color,
          roughness: 0.6,
          transparent: opacity < 1,
          opacity,
          depthWrite: opacity >= 1,
          side: opacity < 1 ? THREE.DoubleSide : THREE.FrontSide,
        }),
      );
    return materials.get(key);
  };
  api.group = (name, pos = [0, 0, 0], parent = root) => {
    const g = new THREE.Group();
    g.name = name;
    // A structural subgroup is not a detachable object. Complete vessels and
    // mounted rigs opt in below; native experiment handles keep their own mode.
    g.userData.readerMovable = false;
    g.position.set(...pos);
    parent.add(g);
    return g;
  };
  api.mesh = (geometry, color, pos = [0, 0, 0], parent = root, opacity = 1) => {
    const o = new THREE.Mesh(geometry, api.material(color, opacity));
    o.position.set(...pos);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  api.ball = (r, color, pos, parent = root, opacity = 1) =>
    api.mesh(new THREE.SphereGeometry(r, 18, 12), color, pos, parent, opacity);
  api.box = (w, h, d, color, pos, parent = root, opacity = 1) =>
    api.mesh(new THREE.BoxGeometry(w, h, d), color, pos, parent, opacity);
  api.cylinder = (r, h, color, pos, parent = root, opacity = 1) =>
    api.mesh(
      new THREE.CylinderGeometry(r, r, h, 24),
      color,
      pos,
      parent,
      opacity,
    );
  api.rod = (a, b, r, color, parent = root) => {
    const from = new THREE.Vector3(...a),
      to = new THREE.Vector3(...b),
      delta = to.clone().sub(from);
    const o = api.cylinder(
      r,
      delta.length(),
      color,
      from.clone().add(to).multiplyScalar(0.5).toArray(),
      parent,
    );
    o.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      delta.normalize(),
    );
    return o;
  };
  api.ring = (r, color, pos, parent = root) =>
    api.mesh(new THREE.TorusGeometry(r, 0.018, 8, 64), color, pos, parent);
  api.text = (text, pos, h = 0.17, parent = root) => {
    const o = label(text, { h, bg: "#fffdf5", border: "#b6c9b6" });
    o.userData.readerAnnotation = true;
    o.position.set(...pos);
    parent.add(o);
    return o;
  };
  api.readoutLabel = (getText, pos, h = 0.2) => {
    let previous = "",
      sprite = null;
    updates.push(() => {
      const text = getText();
      if (text === previous) return;
      previous = text;
      const next = api.text(text, pos, h);
      if (sprite) {
        root.remove(sprite);
        sprite.material.map?.dispose();
        sprite.material.dispose();
      }
      sprite = next;
    });
  };
  api.arrow = (a, b, color, parent = root) => {
    const from = new THREE.Vector3(...a),
      delta = new THREE.Vector3(...b).sub(from);
    const arrow = new THREE.ArrowHelper(
      delta.clone().normalize(),
      from,
      delta.length(),
      color,
      0.16,
      0.09,
    );
    parent.add(arrow);
    return arrow;
  };
  api.flow = (
    points,
    color,
    active = () => state.running || state.impulse > 0,
  ) => {
    const curve = new THREE.CatmullRomCurve3(
        points.map((point) => new THREE.Vector3(...point)),
      ),
      bead = api.ball(0.075, color, points[0]);
    bead.name = "activity-flow-particle";
    frames.push(() => {});
    updates.push(() => {
      bead.visible = active();
      bead.position.copy(curve.getPoint((state.time * 0.4) % 1));
    });
    return bead;
  };
  api.cup = (pos = [0, 0, 0], color = C.blue, parent = root) => {
    const g = api.group("glass-vessel", pos, parent);
    g.userData.readerMovable = true;
    g.userData.readerAssembly = true;
    g.userData.readerGrounded = true;
    g.userData.hoverLabel = "Cốc chứa mẫu";
    api.cylinder(.48, .05, 0xbfd4ce, [0, .025, 0], g, .35);
    api.mesh(
      new THREE.CylinderGeometry(0.52, 0.48, 1.25, 28, 1, true),
      0xbfd4ce,
      [0, 0.67, 0],
      g,
      0.2,
    );
    const rim = api.ring(0.52, C.gray, [0, 1.295, 0], g);
    rim.rotation.x = Math.PI / 2;
    const liquid = api.cylinder(0.465, 0.7, color, [0, 0.4, 0], g, 0.5);
    const meniscus = api.ring(.46, color, [0, .75, 0], g);
    meniscus.material = meniscus.material.clone();
    meniscus.name = "liquid-meniscus";
    meniscus.rotation.x = Math.PI / 2;
    const graduations = api.group("vessel-relative-graduations", [0, 0, 0], g);
    api.text("Mức tương đối", [0, 1.45, 0], .09, graduations);
    for (let i = 1; i <= 4; i++) {
      const y = .05 + i * .3;
      const points = [];
      for (let j = 0; j <= 8; j++) {
        const angle = -.28 + j * .07;
        points.push(new THREE.Vector3(Math.sin(angle) * .525, y, Math.cos(angle) * .525));
      }
      graduations.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), new THREE.LineBasicMaterial({color:0x637c74})));
      api.text(`${i * 25}%`, [.26, y, .49], .075, graduations);
    }
    vessels.push({liquid, meniscus});
    return { group: g, liquid, meniscus };
  };
  api.pick = (object, id, title) => {
    object.traverse((child) => {
      if (child.isMesh && !child.userData.activityOwnMaterial) {
        child.material = Array.isArray(child.material)
          ? child.material.map((m) => m.clone())
          : child.material.clone();
        child.userData.activityOwnMaterial = true;
      }
    });
    ctx.pick(object, () => api.choose(String(id)));
    object.userData.activityChoice = String(id);
    object.userData.hoverLabel =
      title ||
      spec.choices?.find((x) => x.id === String(id))?.label ||
      spec.prompt;
  };
  api.drag = (object, axis = "x", tap) => {
    object.traverse((child) => {
      if (child.isMesh && !child.userData.activityOwnMaterial) {
        child.material = Array.isArray(child.material)
          ? child.material.map((m) => m.clone())
          : child.material.clone();
        child.userData.activityOwnMaterial = true;
      }
    });
    handles.push({ object, axis, tap });
    object.userData.activityParameterHandle = true;
    ctx.pick(object, () => tap?.());
    object.userData.hoverLabel ||= spec.prompt;
    if (object.geometry?.parameters?.radius < 0.18) {
      const proxy = api.ball(0.24, C.cream, [0, 0, 0], object, 0.001);
      proxy.castShadow = false;
      proxy.userData.noFit = true;
    }
  };
  const report = () => {
    if (!ctx.alive) return;
    if (brief && brief.textContent !== (state.feedback || spec.prompt))
      brief.textContent = state.feedback || spec.prompt;
    optionButtons.forEach((button, i) =>
      button.setAttribute(
        "aria-pressed",
        String(state.selected.has(spec.choices[i].id)),
      ),
    );
    ctx.status(
      `<div class="st-op">${esc(spec.title)}</div><b>${esc(api.readout())}</b><p>${esc(state.feedback || spec.prompt)}</p><small>${esc(spec.why)}</small>`,
    );
  };
  const draw = () => {
    for (const fn of updates) fn();
    for (const {liquid, meniscus} of vessels) {
      liquid.scale.y = clamp(liquid.scale.y, .001, 1.7);
      liquid.position.y = .05 + .35 * liquid.scale.y;
      meniscus.position.y = .05 + .7 * liquid.scale.y;
      meniscus.material.color.copy(liquid.material.color);
    }
  };
  api.setValue = (next) => {
    if (!spec.control) return;
    api.pause?.();
    state.impulse = 0.4;
    const c = spec.control;
    state.value = clamp(
      Math.round((Number(next) - c.min) / c.step) * c.step + c.min,
      c.min,
      c.max,
    );
    parameter?.set(state.value);
    if (spec.target != null) {
      state.correct = Math.abs(state.value - spec.target) <= c.step * 0.51;
      state.feedback = state.correct
        ? "✓ Đã đạt mục tiêu. Quan sát kết quả trên mô hình."
        : "Tiếp tục điều chỉnh và đối chiếu mô hình.";
    }
    draw();
    report();
  };
  api.choose = (id) => {
    if (!spec.choices?.some((x) => x.id === id)) return;
    state.demo = false;
    state.running = frames.length > 0;
    state.choice = id;
    if (spec.sequence) {
      if (id === spec.sequence[state.step]) {
        state.selected.add(id);
        state.step++;
        state.correct = state.step === spec.sequence.length;
        state.feedback = state.correct
          ? "✓ Đã hoàn thành đúng tuyến."
          : `Đúng chặng ${state.step}. Tiếp tục theo tuyến.`;
      } else
        state.feedback = state.correct
          ? "✓ Tuyến đã hoàn thành. Chọn Làm lại để thử nữa."
          : "Chặng này chưa đúng. Theo lại đường đi trong bài.";
    } else if (spec.correct) {
      if (spec.correct.length === 1) state.selected = new Set([id]);
      else if (spec.correct.includes(id)) {
        if (state.selected.has(id)) state.selected.delete(id);
        else state.selected.add(id);
      }
      state.correct =
        state.selected.size === spec.correct.length &&
        spec.correct.every((key) => state.selected.has(key));
      state.feedback = state.correct
        ? "✓ Chính xác. Đọc lời giải trong Quan sát & số liệu."
        : spec.correct.includes(id)
          ? "Đã chọn đúng một phần; kiểm tra đủ các mục cần tìm."
          : "Chưa đúng. Đối chiếu cấu trúc và thử lại.";
    } else {
      state.selected = new Set([id]);
      state.feedback = `Đang theo dõi: ${spec.choices.find((x) => x.id === id).label}.`;
    }
    draw();
    state.impulse = 0.65;
    if (!reduced())
      root.traverse((object) => {
        if (object.userData.activityChoice === id)
          responses.set(object, { elapsed: 0, base: object.scale.clone() });
      });
    report();
  };
  api.pause = () => {
    state.running = false;
    state.demo = false;
    state.impulse = 0;
    if (action) action.textContent = "Xem lại";
  };
  api.reset = () => {
    state.value = spec.control?.value ?? 0;
    state.choice = "0";
    state.selected.clear();
    state.step = 0;
    state.phase = 0;
    state.time = 0;
    lastText = -1;
    state.running = true;
    state.demo = true;
    state.cycleWait = 0;
    state.impulse = 0;
    state.feedback = "";
    state.correct = false;
    for (const [object, response] of responses)
      object.scale.copy(response.base);
    responses.clear();
    parameter?.set(state.value);
    if (action) action.textContent = "Xem lại";
    draw();
    report();
  };
  api.finish = () => {
    ctx.group.userData.readerAutoplay = true;
    const directChoices = new Set();
    root.traverse((object) => {
      if (object.userData.activityChoice != null)
        directChoices.add(object.userData.activityChoice);
    });
    const missing = (spec.choices || []).filter(
      (option) => !directChoices.has(option.id),
    );
    missing.forEach((option, index) => {
      const x =
        (index - (missing.length - 1) / 2) *
        Math.min(1.3, 4.6 / Math.max(1, missing.length));
      const choice = api.group("activity-choice-tab", [x, 0.17, 1.65]);
      api.box(
        Math.min(1.15, 4.1 / Math.max(1, missing.length)),
        0.09,
        0.43,
        C.cream,
        [0, 0, 0],
        choice,
      );
      api.text(option.label, [0, 0.13, 0], 0.14, choice);
      api.pick(choice, option.id, `Chạm: ${option.label}`);
    });
    const defs = [];
    brief = document.createElement("div");
    brief.className = "activity-brief";
    brief.dataset.activityInstruction = "true";
    brief.title = spec.prompt;
    brief.setAttribute("aria-live", "polite");
    brief.textContent = spec.prompt;
    defs.push(brief);
    defs.push({
      label: "Xem lại",
      primary: true,
      onClick: () => api.reset(),
    });
    if (spec.control) {
      parameter = rangeCtl({
        ...spec.control,
        show: (v) => v.toLocaleString("vi-VN", { maximumFractionDigits: 3 }),
        onInput: (v) => {
          state.running = false;
          action.textContent = "Xem lại";
          api.setValue(v);
        },
      });
      parameter
        .querySelector("input")
        .setAttribute("aria-label", spec.control.label);
      defs.push(parameter);
      parameter.dataset.readerSecondary = "true";
    }
    optionButtons = (spec.choices || []).map((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pill";
      button.dataset.readerSecondary = "true";
      button.textContent = option.label;
      button.addEventListener("click", () => api.choose(option.id));
      defs.push(button);
      return button;
    });
    if (lesson.video)
      defs.push({
        label: "▶ Video thực nghiệm",
        onClick: () => api.send?.("video", { lesson: lesson.id }),
      });
    const buttons = ctx.controls(defs);
    action = buttons[1];
    action.dataset.readerSecondary = "true";
    ctx.onFrame((dt) => {
      if (
        !ctx.alive ||
        !ctx.group.visible ||
        (!state.running && state.impulse <= 0 && !responses.size) ||
        performance.now() < ctx.readyAt
      )
        return;
      state.impulse = Math.max(0, state.impulse - dt);
      state.time += dt;
      state.phase = (state.phase + dt * 0.2) % 1;
      if (state.demo && spec.choices?.length && !spec.correct && !spec.sequence)
        state.choice =
          spec.choices[Math.floor(state.time / 3.5) % spec.choices.length].id;
      if (spec.control && state.running && state.demo) {
        const c = spec.control;
        if (state.value >= c.max) {
          state.cycleWait += dt;
          if (state.cycleWait >= 2) {
            state.value = c.min;
            state.cycleWait = 0;
          }
        } else
          state.value = Math.min(
            c.max,
            state.value + (dt * (c.max - c.min)) / 8,
          );
        parameter.set(state.value);
      }
      for (const fn of frames) fn(dt);
      draw();
      for (const [object, response] of responses) {
        response.elapsed += dt;
        const t = Math.min(1, response.elapsed / 0.5);
        object.scale
          .copy(response.base)
          .multiplyScalar(reduced() ? 1 : 1 + 0.1 * Math.sin(t * Math.PI));
        if (t === 1) responses.delete(object);
      }
      if (state.time - lastText > 0.1) {
        lastText = state.time;
        report();
      }
    });
    installDrag(api);
    draw();
    report();
    ctx.stage.invalidatePicking?.();
    return api;
  };
  return api;
}

function installDrag(api) {
  const { ctx, handles, state } = api,
    stage = ctx.stage,
    canvas = stage.canvas;
  if (!canvas || !handles.length || !api.spec.control) return;
  const abort = new AbortController(),
    ray = new THREE.Raycaster(),
    point = new THREE.Vector2();
  let drag = null;
  const finish = (event) => {
    if (!drag || (event?.pointerId != null && event.pointerId !== drag.id))
      return;
    const done = drag;
    drag = null;
    stage.controls.enabled = done.enabled;
    if (canvas.hasPointerCapture(done.id))
      canvas.releasePointerCapture(done.id);
    if (event && done.moved < 4) done.handle.tap?.();
  };
  const capture = { capture: true, signal: abort.signal };
  canvas.addEventListener(
    "pointerdown",
    (event) => {
      if (
        !ctx.alive ||
        event.button !== 0 ||
        drag ||
        performance.now() < ctx.readyAt
      )
        return;
      const bounds = canvas.getBoundingClientRect();
      point.set(
        ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((event.clientY - bounds.top) / bounds.height) * 2,
      );
      ray.setFromCamera(point, stage.camera);
      const hit = ray.intersectObjects(
        handles.map((h) => h.object),
        true,
      )[0];
      if (!hit) return;
      let o = hit.object,
        handle;
      while (o && !handle) {
        handle = handles.find((h) => h.object === o);
        o = o.parent;
      }
      if (!handle) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      api.pause();
      drag = {
        id: event.pointerId,
        handle,
        x: event.clientX,
        y: event.clientY,
        value: state.value,
        enabled: stage.controls.enabled,
        moved: 0,
        extent: handle.axis.startsWith("y") ? bounds.height : bounds.width,
      };
      stage.controls.enabled = false;
      canvas.setPointerCapture(event.pointerId);
    },
    capture,
  );
  canvas.addEventListener(
    "pointermove",
    (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      const dx = event.clientX - drag.x,
        dy = event.clientY - drag.y;
      drag.moved = Math.hypot(dx, dy);
      const c = api.spec.control,
        delta =
          drag.handle.axis === "y"
            ? -dy
            : drag.handle.axis === "y-down"
              ? dy
              : dx;
      api.setValue(
        drag.value +
          (delta / Math.max(100, drag.extent)) * (c.max - c.min) * 2.5,
      );
    },
    capture,
  );
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"])
    canvas.addEventListener(
      name,
      (event) => {
        if (drag) {
          event.stopImmediatePropagation();
          finish(name === "pointerup" ? event : undefined);
        }
      },
      capture,
    );
  window.addEventListener("blur", () => finish(), { signal: abort.signal });
  const stop = ctx.stop?.bind(ctx);
  ctx.stop = () => {
    finish();
    abort.abort();
    stop?.();
  };
}
