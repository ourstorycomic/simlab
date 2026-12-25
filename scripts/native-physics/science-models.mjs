import * as THREE from "three";
import { GLTFLoader } from "./vendor/science/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "./vendor/science/meshopt_decoder.module.js";
import { label } from "./js/engine/sketch.js";
import { beaker } from "./js/mon/vat-li/vl-lab.js";
import { rangeCtl } from "./js/mon/vat-li/vl-ui.js";
import { escapeHtml as e } from "./science-book.mjs";

const models = new Map();
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const colors = {
  blue: 0x427da5,
  copper: 0xb26d46,
  cream: 0xf7f3e7,
  green: 0x6c9672,
  ink: 0x3b5147,
};
const mesh = (geometry, color, position = [0, 0, 0], options = {}) => {
  const object = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, roughness: 0.65, ...options }),
  );
  object.position.set(...position);
  object.castShadow = object.receiveShadow = true;
  return object;
};
const ball = (radius, color, position) =>
  mesh(new THREE.SphereGeometry(radius, 24, 16), color, position, {
    roughness: 0.45,
  });
function bond(a, b, radius = 0.045, color = 0xa3aaa3) {
  const from = new THREE.Vector3(...a),
    to = new THREE.Vector3(...b),
    direction = to.clone().sub(from);
  const object = mesh(
    new THREE.CylinderGeometry(radius, radius, direction.length(), 12),
    color,
  );
  object.position.copy(from.add(to).multiplyScalar(0.5));
  object.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    direction.normalize(),
  );
  return object;
}
const note = (ctx, lesson, text) =>
  ctx.status(
    `<div class="st-op">${e(lesson.title)}</div>${text}<br><small>${e(lesson.formulaNote)}</small>`,
  );
export function sciencePH(baseMl) {
  const c =
    (0.01 * 0.01 - (0.01 * Math.max(0, baseMl)) / 1000) /
    (0.01 + Math.max(0, baseMl) / 1000);
  const h =
    c >= 0
      ? (c + Math.sqrt(c * c + 4e-14)) / 2
      : 2e-14 / (Math.sqrt(c * c + 4e-14) - c);
  return -Math.log10(h);
}
export function scienceViewOptions(scene) {
  if (scene === "atom")
    return [
      { id: "whole", label: "Nguyên tử" },
      { id: "nucleus", label: "Hạt nhân" },
      { id: "shells", label: "Lớp electron" },
    ];
  if (scene === "water")
    return [
      { id: "whole", label: "Hai phân tử" },
      { id: "single", label: "Một phân tử" },
    ];
  if (["silver", "copper", "redox"].includes(scene))
    return [
      { id: "initial", label: "Trước phản ứng", ratio: 0 },
      { id: "mixing", label: "Đang phản ứng", ratio: 0.45 },
      { id: "result", label: "Sau phản ứng", ratio: 1 },
    ];
  if (scene === "neutralization")
    return [
      { id: "initial", label: "Axit dư", ratio: 0 },
      { id: "mixing", label: "Tương đương", ratio: 0.5 },
      { id: "result", label: "Bazơ dư", ratio: 1 },
    ];
  if (scene === "osmosis")
    return [
      { id: "equal", label: "Cân bằng", value: 1 },
      { id: "right", label: "Phải đậm đặc", value: 2 },
      { id: "left", label: "Trái đậm đặc", value: 0.5 },
    ];
  return [
    { id: "whole", label: "Mô hình" },
    { id: "labels", label: "Chú giải" },
  ];
}
export function scienceModel(ctx, lesson, send, { page = 0 } = {}) {
  const viewOptions = scienceViewOptions(lesson.scene);
  const initialView =
    lesson.scene === "atom" && page === 2
      ? "nucleus"
      : lesson.scene === "atom" && page === 3
        ? "shells"
        : lesson.scene === "water" && page === 2
          ? "single"
          : viewOptions[0].id;
  let currentView = initialView;
  let value = lesson.control.value,
    playing = true,
    clock = 0,
    buttons;
  let demo = true,
    cycleWait = 0;
  ctx.group.userData.readerAutoplay = true;
  const root = new THREE.Group();
  root.name = lesson.model ? "biological-specimen" : "science-model";
  root.userData.readerMovable = true;
  root.userData.readerAssembly = true;
  root.userData.hoverLabel = lesson.title;
  root.userData.readerGrounded = !!lesson.model;
  root.userData.pauseForManipulation = () => { playing = false; demo = false; };
  ctx.group.userData.pauseForManipulation = root.userData.pauseForManipulation;
  const pedestal = mesh(
    new THREE.BoxGeometry(4.8, 0.08, 3.8),
    0xe8e4d7,
    [0, 0.04, 0],
  );
  pedestal.userData.readerSupport = true;
  ctx.add(pedestal);
  if (lesson.model) {
    ctx.group.userData.readerFixedSupport = pedestal;
    ctx.group.userData.readerSurface = { frame: ctx.group, y: .08, minX: -2.4, maxX: 2.4, minZ: -1.9, maxZ: 1.9 };
  }
  root.position.y = lesson.model ? .08 : .12;
  const visual = lesson.model
    ? biological(
        ctx,
        lesson,
        root,
        () => value,
        () => clock,
        () => currentView,
      )
    : lesson.scene === "atom"
      ? atom(
          root,
          () => value,
          () => currentView,
        )
      : lesson.scene === "water"
        ? water(
            root,
            () => value,
            () => currentView,
          )
        : lesson.scene === "osmosis"
          ? osmosis(root, () => value)
          : reaction(root, lesson, () => value);
  ctx.add(root, { pop: !lesson.model });
  const show = (index) => {
    const point = lesson.hotspots[index];
    if (point) ctx.info(point.label, e(point.description));
  };
  if (!lesson.model)
    lesson.hotspots.forEach((point, i) => {
      const marker = ball(0.1, 0x497f77, [-1.9 + i * 1.9, 2.4, 0.1]);
      const tag = label(String(i + 1), { h: 0.16 });
      tag.position.y = 0.12;
      marker.add(tag);
      ctx.pick(marker, () => show(i));
      marker.userData.hoverLabel = point.label;
      ctx.add(marker);
    });
  const display = () => {
    if (!ctx.alive) return;
    viewButtons.forEach((button, i) => {
      const option = viewOptions[i];
      const preset =
        option.ratio != null
          ? lesson.control.min +
            option.ratio * (lesson.control.max - lesson.control.min)
          : option.value;
      button.setAttribute(
        "aria-pressed",
        String(
          preset != null
            ? Math.abs(preset - value) < 0.001
            : option.id === currentView,
        ),
      );
    });
    visual.update?.();
    if (["silver", "copper", "redox"].includes(lesson.scene))
      note(
        ctx,
        lesson,
        value <= 0
          ? "Quan sát trạng thái ban đầu; chọn Chạy để xem diễn tiến."
          : lesson.scene === "silver"
            ? "Kết tủa AgCl trắng xuất hiện."
            : lesson.scene === "copper"
              ? "Kết tủa Cu(OH)₂ xanh lam xuất hiện trong cốc."
              : "Đồng đỏ nâu bám trên sắt, màu xanh dung dịch nhạt dần.",
      );
    else if (lesson.scene === "neutralization")
      note(
        ctx,
        lesson,
        `Đã thêm <b>${value.toFixed(1)} mL NaOH 0,01 M</b> vào 10 mL HCl 0,01 M.<br>pH lý tưởng ở 25 °C: <b>${sciencePH(value).toFixed(2)}</b>. Màu chỉ thị là màu quy ước.`,
      );
    else if (lesson.scene === "atom")
      note(
        ctx,
        lesson,
        `<b>${value} proton · ${value} neutron · ${value} electron.</b><br>Sơ đồ lớp electron cho nguyên tử trung hòa; không phải quỹ đạo thật của electron.`,
      );
    else if (lesson.scene === "water")
      note(
        ctx,
        lesson,
        `${currentView === "single" ? "Một phân tử nước" : "Hai phân tử nước"} có cấu trúc gấp khúc. Góc H–O–H xấp xỉ <b>104,5°</b>. ${currentView === "single" ? "Chọn Hai phân tử để so sánh khoảng cách giữa các phân tử." : "Thay đổi khoảng cách để so sánh liên kết trong và giữa các phân tử."}`,
      );
    else if (lesson.scene === "osmosis")
      note(
        ctx,
        lesson,
        `Nồng độ quy ước bên trái: 1; bên phải: ${value.toFixed(1)}.<br>Dòng nước thuần ban đầu: <b>${value > 1 ? "trái → phải" : value < 1 ? "phải → trái" : "cân bằng hai chiều"}</b>. Chất tan không qua màng.`,
      );
    else
      note(
        ctx,
        lesson,
        `${e(lesson.action)}<br><b>${e(lesson.control.label)}: ${value.toLocaleString("vi-VN")} ${e(lesson.control.unit)}</b>. Chạm điểm đánh số hoặc chọn cấu trúc để đọc.`,
      );
  };
  const restart = () => {
    value = lesson.control.value;
    currentView = initialView;
    clock = 0;
    lastUpdate = 0;
    playing = true;
    demo = true;
    cycleWait = 0;
    parameter.set(value);
    display();
  };
  const parameter = rangeCtl({
    ...lesson.control,
    label: lesson.control.label,
    show: (v) => v.toLocaleString("vi-VN", { maximumFractionDigits: 2 }),
    onInput(next) {
      value = next;
      playing = !["silver", "copper", "redox", "neutralization"].includes(
        lesson.scene,
      );
      demo = false;
      display();
    },
  });
  parameter
    .querySelector("input")
    .setAttribute("aria-label", lesson.control.label);
  parameter.dataset.readerSecondary = "true";
  const views = document.createElement("div");
  views.className = "science-model-views";
  views.setAttribute("role", "group");
  views.setAttribute("aria-label", "Cách xem mô hình");
  const viewButtons = viewOptions.map((option) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option.label;
    button.setAttribute("aria-pressed", String(currentView === option.id));
    button.addEventListener("click", () => {
      currentView = option.id;
      playing = !["silver", "copper", "redox", "neutralization"].includes(
        lesson.scene,
      );
      demo = false;
      if (option.ratio != null)
        value =
          lesson.control.min +
          option.ratio * (lesson.control.max - lesson.control.min);
      if (option.value != null)
        value = Math.max(
          lesson.control.min,
          Math.min(lesson.control.max, option.value),
        );
      parameter.set(value);
      viewButtons.forEach((item, i) =>
        item.setAttribute(
          "aria-pressed",
          String(viewOptions[i].id === currentView),
        ),
      );
      display();
    });
    return button;
  });
  views.append(...viewButtons);
  const defs = [
    { label: "Xem lại", primary: true, onClick: restart },
    {
      label: "Về đầu",
      onClick: restart,
    },
    parameter,
    views,
  ];
  lesson.hotspots.forEach((point, i) =>
    defs.push({ label: `${i + 1}. ${e(point.label)}`, onClick: () => show(i) }),
  );
  if (lesson.video)
    defs.push({
      label: "▶ Video thực nghiệm",
      onClick: () => send("video", { lesson: lesson.id }),
    });
  buttons = ctx.controls(defs);
  buttons[0].dataset.readerSecondary = "true";
  buttons[1].dataset.readerSecondary = "true";
  let lastUpdate = 0;
  ctx.onFrame((dt) => {
    if (!playing || !ctx.group.visible || performance.now() < ctx.readyAt)
      return;
    clock += dt;
    if (
      demo &&
      ["silver", "copper", "redox", "neutralization"].includes(lesson.scene)
    ) {
      if (value >= lesson.control.max) {
        cycleWait += dt;
        if (cycleWait >= 2) {
          value = lesson.control.min;
          cycleWait = 0;
        }
      } else
        value = Math.min(
          lesson.control.max,
          value + dt * (lesson.scene === "neutralization" ? 0.75 : 12),
        );
    }
    visual.animate?.(dt);
    if (clock - lastUpdate > 0.1) {
      lastUpdate = clock;
      parameter.set(value);
      display();
    }
  });
  display();
}

function atom(root, value, view) {
  const nucleus = new THREE.Group(),
    shells = new THREE.Group();
  nucleus.name = "atom-nucleus";
  shells.name = "atom-electron-shells";
  root.add(nucleus, shells);
  nucleus.position.y = shells.position.y = 1.3;
  let previous = -1;
  return {
    update() {
      nucleus.visible = view() !== "shells";
      shells.visible = view() !== "nucleus";
      nucleus.scale.setScalar(view() === "nucleus" ? 2.3 : 1);
      if (previous === value()) return;
      previous = value();
      for (const group of [nucleus, shells]) {
        for (const child of [...group.children]) {
          child.traverse((o) => {
            o.geometry?.dispose();
            if (o.material) o.material.dispose();
          });
          group.remove(child);
        }
      }
      for (let i = 0; i < value() * 2; i++) {
        const a = i * 2.399;
        const r = 0.1 + (i % 3) * 0.08;
        nucleus.add(
          ball(0.12, i % 2 ? 0x9ab0b5 : 0xb96d53, [
            r * Math.cos(a),
            r * Math.sin(a),
            0.16 * Math.sin(i),
          ]),
        );
      }
      [0.85, 1.55].forEach((r, ring) => {
        const orbit = mesh(new THREE.TorusGeometry(r, 0.009, 8, 96), 0x93a69e);
        orbit.rotation.x = Math.PI / 2;
        shells.add(orbit);
        const count = ring ? value() - 2 : 2;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          shells.add(
            ball(0.075, colors.blue, [r * Math.cos(a), 0, r * Math.sin(a)]),
          );
        }
      });
    },
    animate(dt) {
      root.rotation.y += dt * 0.18;
    },
  };
}
function water(root, value, view) {
  const groups = [];
  [-1, 1].forEach((side, index) => {
    const g = new THREE.Group();
    g.name = `water-molecule-${index + 1}`;
    g.position.set(side * 0.9, 1.3, 0);
    g.rotation.y = index * 0.8;
    root.add(g);
    groups.push(g);
    g.add(ball(0.32, 0xb55748, [0, 0, 0]));
    [-1, 1].forEach((sign) => {
      const p = [
        sign * 0.72 * Math.sin((52.25 * Math.PI) / 180),
        0.72 * Math.cos((52.25 * Math.PI) / 180),
        0,
      ];
      g.add(bond([0, 0, 0], p, 0.05));
      g.add(ball(0.21, 0xf5f1df, p));
    });
  });
  return {
    update() {
      groups.forEach((g, i) => {
        g.visible = i === 0 || view() !== "single";
        g.position.x = view() === "single" ? 0 : (i ? 1 : -1) * value() * 0.8;
      });
    },
    animate(dt) {
      root.rotation.y += dt * 0.15;
    },
  };
}
function reaction(root, lesson, value) {
  const neutral = lesson.scene === "neutralization",
    redox = lesson.scene === "redox";
  const cups = [
    beaker({
      rCm: 5,
      hCm: 13,
      levelCm: 7,
      liquid: lesson.scene === "silver" ? 0xe7ecdf : 0x5a9cbd,
      mlStep: 100,
    }),
    beaker({ rCm: 5, hCm: 13, levelCm: 7, liquid: 0xdce7e4, mlStep: 100 }),
  ];
  cups.forEach((cup, i) => {
    cup.obj.position.x = i ? 1.16 : -1.16;
    root.add(cup.obj);
  });
  const caption = label(
    neutral
      ? "HCl + NaOH"
      : redox
        ? "Fe + CuSO₄"
        : lesson.scene === "silver"
          ? "AgNO₃ + NaCl"
          : "CuSO₄ + NaOH",
    { h: 0.22 },
  );
  caption.position.set(0, 2.1, 0);
  root.add(caption);
  const sediment = mesh(
    new THREE.CylinderGeometry(0.52, 0.52, 1, 40),
    lesson.scene === "silver" ? 0xf3f1df : 0x579bc5,
    [-1.16, 0.08, 0],
    { roughness: 1 },
  );
  root.add(sediment);
  const nail = mesh(
    new THREE.CylinderGeometry(0.055, 0.08, 1.2, 12),
    0x87928d,
    [-1.16, 0.8, 0],
    { metalness: 0.5, roughness: 0.5 },
  );
  const coating = mesh(
    new THREE.CylinderGeometry(0.085, 0.1, 0.78, 16),
    colors.copper,
    [-1.16, 0.65, 0],
    { metalness: 0.5, roughness: 0.55 },
  );
  if (redox) {
    root.add(nail, coating);
  }
  if (neutral) {
    const stem = mesh(
      new THREE.CylinderGeometry(0.045, 0.045, 2, 16),
      0xc7d5cd,
      [1.16, 1.5, 0],
      { transparent: true, opacity: 0.45 },
    );
    root.add(stem);
  }
  return {
    update() {
      const ratio = value() / lesson.control.max;
      sediment.visible = !neutral && !redox && ratio > 0;
      sediment.scale.y = Math.max(0.001, ratio * 0.22);
      sediment.position.y = 0.04 + ratio * 0.11;
      if (redox) {
        coating.visible = ratio > 0;
        coating.scale.y = Math.max(0.001, ratio);
        cups[0].setColor(
          new THREE.Color(0x5a9cbd).lerp(new THREE.Color(0xb2c4ae), ratio),
        );
      }
      if (neutral) {
        const ph = sciencePH(value());
        cups[0].setColor(ph < 6 ? 0xdfa078 : ph > 8 ? 0x9284ba : 0x9bb89c);
        cups[0].setLevel(Math.min(11.5, 7 + value() * 0.16));
      }
    },
  };
}
function osmosis(root, value) {
  const tank = mesh(
    new THREE.BoxGeometry(4, 2.1, 0.9),
    0xb8caca,
    [0, 1.12, 0],
    {
      transparent: true,
      opacity: 0.15,
      side: THREE.DoubleSide,
      depthWrite: false,
    },
  );
  root.add(tank);
  const membrane = mesh(
    new THREE.BoxGeometry(0.035, 2.1, 0.93),
    0x8ba68c,
    [0, 1.12, 0],
    { transparent: true, opacity: 0.65 },
  );
  root.add(membrane);
  const particles = [];
  for (let i = 0; i < 20; i++) {
    const p = ball(0.045, 0x588eae, [0, 0.4 + (i % 5) * 0.33, 0.32]);
    root.add(p);
    particles.push(p);
  }
  const solutes = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 16; i++) {
      const p = ball(0.08, 0xc08c59, [
        side * (0.35 + (i % 4) * 0.4),
        0.35 + Math.floor(i / 4) * 0.48,
        0,
      ]);
      root.add(p);
      solutes.push({ p, side, i });
    }
  });
  const caption = label("MÀNG CHỌN LỌC", { h: 0.19 });
  caption.position.set(0, 2.4, 0);
  root.add(caption);
  let t = 0;
  return {
    update() {
      solutes.forEach(({ p, side, i }) => {
        p.visible = i < Math.min(16, Math.round((side < 0 ? 1 : value()) * 8));
      });
    },
    animate(dt) {
      t += dt;
      particles.forEach((p, i) => {
        const direction = value() > 1 ? 1 : value() < 1 ? -1 : i % 2 ? 1 : -1;
        p.position.x =
          ((((i / particles.length + t * 0.12 * direction) % 1) + 1) % 1) *
            3.6 -
          1.8;
      });
    },
  };
}
function biological(ctx, lesson, root, value, clock, view) {
  const status = label("Đang tải mô hình chi tiết…", { h: 0.22 });
  status.position.set(0, 1.3, 0);
  root.add(status);
  let model = null;
  const annotations = [];
  const load = () => {
    if (!models.has(lesson.model))
      models.set(
        lesson.model,
        loader.loadAsync(lesson.model).catch((error) => {
          models.delete(lesson.model);
          throw error;
        }),
      );
    return models.get(lesson.model);
  };
  load()
    .then((gltf) => {
      if (!ctx.alive) return;
      root.remove(status);
      status.material.map.dispose();
      status.material.dispose();
      const clone = gltf.scene.clone(true);
      // Native page disposal owns these instances; cached source data stays intact.
      clone.traverse((o) => {
        if (o.isMesh) {
          o.geometry = o.geometry.clone();
          o.material = Array.isArray(o.material)
            ? o.material.map((m) => m.clone())
            : o.material.clone();
          for (const m of Array.isArray(o.material)
            ? o.material
            : [o.material]) {
            for (const v of Object.values(m))
              if (v?.isTexture) v.userData.shared = true;
          }
          o.castShadow = o.receiveShadow = true;
        }
      });
      const box = new THREE.Box3().setFromObject(clone),
        center = box.getCenter(new THREE.Vector3()),
        size = box.getSize(new THREE.Vector3());
      const scale = Math.min(3.7 / size.x, 2.65 / size.y, 3.5 / size.z);
      const normalized = new THREE.Group();
      normalized.scale.setScalar(scale);
      clone.position.copy(center).negate();
      normalized.add(clone);
      const spin = new THREE.Group();
      spin.position.y = (size.y * scale) / 2;
      spin.userData.halfHeight = (size.y * scale) / 2;
      spin.add(normalized);
      ctx.add(spin, { parent: root });
      model = spin;
      lesson.hotspots.forEach((point, i) => {
        const position = point.position
          ? new THREE.Vector3(...point.position)
              .sub(center)
              .multiplyScalar(scale)
          : new THREE.Vector3(i ? 0.6 : -0.6, 0.5 - i * 0.6, 0.6);
        const marker = ball(0.075, 0x438c80, position.toArray());
        const tag = label(String(i + 1), { h: 0.15 });
        tag.position.y = 0.1;
        marker.add(tag);
        marker.userData.onPick = () =>
          ctx.info(point.label, e(point.description));
        marker.userData.hoverLabel = point.label;
        spin.add(marker);
        const annotation = label(point.label, {
          h: 0.14,
          bg: "#fffdf5",
          border: "#8ca88d",
        });
        annotation.name = "science-annotation";
        annotation.position.copy(position);
        annotation.position.y += 0.25;
        annotation.visible = view() === "labels";
        spin.add(annotation);
        annotations.push(annotation);
      });
      ctx.stage.refitSoon(ctx.wait + 1300);
      ctx.stage.invalidatePicking?.();
    })
    .catch((failure) => {
      console.error(`Không tải được model ${lesson.model}:`, failure);
      if (!ctx.alive) return;
      root.remove(status);
      const error = label("Chưa tải được mô hình · Bấm Thử lại", { h: 0.2 });
      error.position.set(0, 1, 0);
      root.add(error);
      ctx.controls([
        {
          label: "Thử tải lại mô hình",
          primary: true,
          onClick: () => {
            location.reload();
          },
        },
      ]);
      ctx.info(
        "Mô hình chưa tải được",
        "Nội dung và câu hỏi vẫn đọc được. Kiểm tra kết nối rồi chọn Thử tải lại mô hình.",
      );
    });
  return {
    update() {
      annotations.forEach((annotation) => {
        annotation.visible = view() === "labels";
      });
      if (model && ["plant", "animal"].includes(lesson.scene)) {
        const z = value();
        model.scale.setScalar(z);
        model.position.y = model.userData.halfHeight * z;
      }
    },
    animate(dt) {
      if (!model) return;
      const pulse =
        lesson.scene === "heart"
          ? 1 + 0.025 * Math.sin(((clock() * value()) / 60) * Math.PI * 2)
          : lesson.scene === "lungs"
            ? 1 + 0.045 * Math.sin(((clock() * value()) / 60) * Math.PI * 2)
            : 1;
      if (["heart", "lungs"].includes(lesson.scene)) {
        model.scale.setScalar(pulse);
        model.position.y = model.userData.halfHeight * pulse;
      } else model.rotation.y += dt * 0.18;
    },
  };
}
