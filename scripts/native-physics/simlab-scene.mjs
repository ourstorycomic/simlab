import * as THREE from "three";
import { createDeskDecor } from "./desk-decor.mjs";

// Original SimLab desk; the teaching model and page-turn geometry are untouched.
export function installSimlabScene(stage, subject = "physics") {
  stage.scenery.set("none");
  stage.desk.material.map?.dispose();
  stage.desk.material.map = null;
  const background = 0xe5eae3;
  stage.desk.material.color.setHex(background);
  stage.desk.material.needsUpdate = true;
  const group = new THREE.Group();
  group.name = "simlab-study-desk";
  const pad = new THREE.Mesh(
    new THREE.BoxGeometry(14.4, 0.025, 9.8),
    new THREE.MeshStandardMaterial({ color: 0xd0daca, roughness: 0.95 }),
  );
  pad.position.set(0, 0.015, 0.1);
  pad.receiveShadow = true;
  group.add(pad);
  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(14.05, 0.008, 9.45)),
    new THREE.LineBasicMaterial({ color: 0xafbfac }),
  );
  border.position.set(0, 0.035, 0.1);
  group.add(border);
  const decor = createDeskDecor(subject);
  group.add(decor.root);
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 80;
  const context = canvas.getContext("2d");
  context.fillStyle = "#315849";
  context.fillRect(0, 0, 512, 80);
  context.fillStyle = "#fff9e9";
  context.textAlign = "center";
  context.font = '600 25px "Be Vietnam Pro",sans-serif';
  context.fillText(
    subject === "chemistry"
      ? "HÓA HỌC · QUAN SÁT PHẢN ỨNG"
      : subject === "biology"
        ? "SINH HỌC · KHÁM PHÁ SỰ SỐNG"
        : "VẬT LÍ · KHÁM PHÁ QUY LUẬT",
    256,
    50,
  );
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 0.5),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 1 }),
  );
  plaque.position.set(0, 0.06, -5.18);
  plaque.rotation.x = -Math.PI / 2;
  group.add(plaque);
  stage.scene.add(group);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = "desk";
  try {
    current = localStorage.getItem("scenery") === "none" ? "none" : "desk";
  } catch {
    /* optional preference */
  }
  const apply = () => {
    group.visible = current !== "none" && !stage.grid;
    if (!stage.grid) {
      stage.scene.background.setHex(background);
      stage.scene.fog.color.setHex(background);
    }
  };
  stage.scenery = {
    get kind() {
      return current;
    },
    get root() {
      return group;
    },
    get bg() {
      return background;
    },
    set(kind) {
      current = kind === "none" ? "none" : "desk";
      apply();
    },
    setChapter() {},
  };
  stage.frames.add((dt, time) => {
    group.visible = current !== "none" && !stage.grid;
    if (group.visible && !reduced.matches && !stage.lite)
      decor.animate(dt, time);
  });
  apply();
  const city = document.querySelector(
    '.set-sec[data-id="scenery"] [data-k="city"]',
  );
  if (city) city.hidden = true;
  const label = document.querySelector(
    '.set-sec[data-id="scenery"] [data-k="desk"] .set-opt-t',
  );
  if (label) label.textContent = "Bàn học SimLab";
  return stage.scenery;
}
