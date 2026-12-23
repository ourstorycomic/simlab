import * as THREE from "three";

// Original SimLab scenery; no upstream desk/city assets or texture generators.
export function installSimlabScene(stage) {
  const native = stage.scenery;
  native.set("none");
  stage.desk.material.map?.dispose();
  stage.desk.material.map = null;
  stage.desk.material.color.set("#e5eae3");
  stage.desk.material.needsUpdate = true;
  const group = new THREE.Group();
  const mat = (color, roughness = 0.75) =>
    new THREE.MeshStandardMaterial({ color, roughness });
  const ink = mat("#244d40"),
    white = mat("#fffdf5"),
    graphite = mat("#546258"),
    brass = mat("#bd945d", 0.4);
  const add = (geo, material, x, y, z, parent = group) => {
    const mesh = new THREE.Mesh(geo, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  // One restrained green desk pad, stitched border, and independent stationery.
  add(new THREE.BoxGeometry(14.4, 0.025, 9.8), mat("#d0daca"), 0, 0.015, 0.1);
  const border = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(14.05, 0.008, 9.45)),
    new THREE.LineBasicMaterial({ color: "#afbfac" }),
  );
  border.position.set(0, 0.035, 0.1);
  group.add(border);
  const stationery = new THREE.Group();
  stationery.position.set(-7.1, 0.03, -3.4);
  stationery.rotation.y = -0.18;
  group.add(stationery);
  add(new THREE.BoxGeometry(1.7, 0.16, 2.5), ink, 0, 0.1, 0, stationery);
  add(new THREE.BoxGeometry(1.54, 0.02, 2.32), white, 0, 0.19, 0, stationery);
  for (let i = 0; i < 7; i++)
    add(
      new THREE.BoxGeometry(1.05, 0.005, 0.009),
      mat("#d7dfd1"),
      0,
      0.205,
      -0.7 + i * 0.2,
      stationery,
    );
  const pen = add(
    new THREE.CylinderGeometry(0.045, 0.045, 2.1, 12),
    graphite,
    0.63,
    0.24,
    0.13,
    stationery,
  );
  pen.rotation.x = Math.PI / 2;
  pen.rotation.z = 0.13;
  add(
    new THREE.SphereGeometry(0.055, 10, 8),
    brass,
    0.63,
    0.24,
    1.17,
    stationery,
  );
  const tray = new THREE.Group();
  tray.position.set(7.4, 0.03, -2.6);
  group.add(tray);
  add(
    new THREE.CylinderGeometry(0.73, 0.77, 0.055, 40),
    white,
    0,
    0.045,
    0,
    tray,
  );
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#e5f2ed",
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
    metalness: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  add(
    new THREE.CylinderGeometry(0.43, 0.35, 1.1, 40, 1, true),
    glass,
    0,
    0.62,
    0,
    tray,
  );
  add(
    new THREE.CylinderGeometry(0.38, 0.34, 0.48, 32),
    new THREE.MeshStandardMaterial({
      color: "#8db6ab",
      transparent: true,
      opacity: 0.5,
      roughness: 0.2,
    }),
    0,
    0.32,
    0,
    tray,
  );
  // Small specimen stand, deliberately quieter than a scene filling every edge.
  const specimen = new THREE.Group();
  specimen.position.set(5.7, 0.03, -6);
  group.add(specimen);
  add(
    new THREE.CylinderGeometry(0.65, 0.7, 0.09, 32),
    white,
    0,
    0.06,
    0,
    specimen,
  );
  add(
    new THREE.CylinderGeometry(0.04, 0.04, 1.6, 12),
    brass,
    0,
    0.9,
    0,
    specimen,
  );
  const ring = add(
    new THREE.TorusGeometry(0.55, 0.035, 10, 48),
    ink,
    0,
    1.75,
    0,
    specimen,
  );
  ring.rotation.x = 0.5;
  add(
    new THREE.SphereGeometry(0.17, 20, 12),
    mat("#d3a552", 0.35),
    0,
    1.75,
    0,
    specimen,
  );
  stage.scene.add(group);
  const apply = (kind) => {
    group.visible = kind !== "none" && !stage.grid;
    const background = new THREE.Color("#e5eae3");
    stage.scene.background.copy(background);
    stage.scene.fog.color.copy(background);
    stage.desk.material.color.copy(background);
  };
  let current = "desk";
  try {
    current = localStorage.getItem("scenery") === "none" ? "none" : "desk";
  } catch {
    /* default */
  }
  stage.scenery = {
    get kind() {
      return current;
    },
    get root() {
      return group;
    },
    get bg() {
      return 0xe5eae3;
    },
    set(kind) {
      current = kind === "none" ? "none" : "desk";
      apply(current);
    },
    setChapter() {},
  };
  stage.frames.add(() => {
    group.visible = current !== "none" && !stage.grid;
  });
  apply(current);
  // Preserve the native settings handlers while removing the copied city choice.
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
