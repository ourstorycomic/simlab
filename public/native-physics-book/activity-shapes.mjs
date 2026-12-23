import * as THREE from "three";
import { C } from "./activity-kit.mjs";

export function waterMolecule(
  a,
  pos = [0, 0, 0],
  parent = a.root,
  angle = 104.5,
) {
  const g = a.group("water-molecule", pos, parent);
  a.ball(0.22, C.red, [0, 0, 0], g);
  const arms = [];
  for (const sign of [-1, 1]) {
    const p = [
      sign * 0.62 * Math.sin((angle * Math.PI) / 360),
      0.62 * Math.cos((angle * Math.PI) / 360),
      0,
    ];
    const rod = a.rod([0, 0, 0], p, 0.035, C.gray, g),
      h = a.ball(0.14, C.white, p, g);
    arms.push({ rod, h, sign });
  }
  return { group: g, arms };
}
export function nucleus(a, p, n, pos = [0, 1.15, 0], parent = a.root) {
  const g = a.group("nucleon-cluster", pos, parent),
    parts = [];
  for (let i = 0; i < p + n; i++) {
    const r = 0.14 + 0.08 * (i % 3),
      phi = i * 2.399;
    parts.push(
      a.ball(
        0.115,
        i < p ? C.red : C.gray,
        [Math.cos(phi) * r, Math.sin(phi) * r, Math.sin(i * 1.7) * 0.24],
        g,
      ),
    );
  }
  return { group: g, parts };
}
export function electronShells(
  a,
  e,
  pos = [0, 1.25, 0],
  parent = a.root,
  capacities = [2, 8],
) {
  const g = a.group("electron-layers", pos, parent),
    dots = [];
  capacities.forEach((count, shell) => {
    const radius = 0.65 + shell * 0.4,
      ring = a.ring(radius, C.gray, [0, 0, 0], g);
    ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const o = a.ball(
        0.07,
        C.blue,
        [radius * Math.cos(angle), 0, radius * Math.sin(angle)],
        g,
      );
      dots.push(o);
    }
  });
  dots.forEach((o, i) => {
    o.visible = i < e;
  });
  return { group: g, dots };
}
export function organelle(a, type, pos = [0, 1.05, 0], parent = a.root) {
  const g = a.group(type, pos, parent),
    covers = [];
  if (type === "nucleus") {
    const shell = a.ball(0.65, C.purple, [0, 0, 0], g, 0.28);
    covers.push(shell);
    a.ball(0.21, C.purple, [0.1, 0.05, 0], g);
    for (let i = 0; i < 8; i++)
      a.rod(
        [Math.cos(i) * 0.4, Math.sin(i) * 0.35, -0.1],
        [Math.cos(i + 1) * 0.4, Math.sin(i + 1) * 0.35, 0.12],
        0.022,
        C.cream,
        g,
      );
  } else if (type === "chloroplast" || type === "mitochondrion") {
    for (const sign of [-1, 1]) {
      const shell = a.mesh(
        new THREE.SphereGeometry(0.7, 24, 16, sign < 0 ? Math.PI : 0, Math.PI),
        type === "chloroplast" ? C.green : C.red,
        [0, 0, 0],
        g,
        0.35,
      );
      shell.scale.set(1.6, 0.72, 1);
      covers.push(shell);
    }
    if (type === "chloroplast") {
      for (let x = -0.65; x <= 0.66; x += 0.43) {
        for (let j = 0; j < 4; j++)
          a.cylinder(0.18, 0.045, C.green, [x, -0.13 + j * 0.07, 0], g);
      }
      a.rod([-0.8, -0.12, 0], [0.8, -0.12, 0], 0.025, C.green, g);
    } else
      for (let i = 0; i < 7; i++) {
        const x = -0.8 + i * 0.26;
        a.rod([x, -0.25, -0.3], [x, 0.25, 0.3], 0.035, C.gold, g);
        if (i < 6)
          a.rod([x, 0.25, 0.3], [x + 0.26, -0.25, -0.3], 0.035, C.gold, g);
      }
  } else if (type === "golgi") {
    for (let i = 0; i < 5; i++) {
      const o = a.mesh(
        new THREE.TorusGeometry(0.43 + i * 0.025, 0.065, 8, 32, Math.PI * 1.35),
        C.purple,
        [0, (i - 2) * 0.14, 0],
        g,
      );
      o.rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 3; i++)
      a.ball(0.1, C.gold, [0.65, 0.1 + i * 0.23, 0], g);
  } else if (type === "er") {
    for (let i = 0; i < 5; i++) {
      a.box(0.85, 0.08, 0.42, C.blue, [(i % 2) * 0.2, (i - 2) * 0.16, 0], g);
      for (let j = 0; j < 3; j++)
        a.ball(
          0.035,
          C.ink,
          [-0.3 + j * 0.25 + (i % 2) * 0.2, (i - 2) * 0.16 + 0.055, 0.15],
          g,
        );
    }
  } else if (type === "vesicle") a.ball(0.32, C.gold, [0, 0, 0], g, 0.7);
  return { group: g, covers };
}
export function membrane(a, pos = [0, 1.2, 0], parent = a.root) {
  const g = a.group("lipid-bilayer", pos, parent);
  for (const x of [-0.17, 0.17])
    for (let row = 0; row < 6; row++)
      for (let depth = 0; depth < 3; depth++) {
        const y = (row - 2.5) * 0.28,
          z = (depth - 1) * 0.3;
        a.ball(0.085, C.gold, [x, y, z], g);
        a.rod([x, y, z], [x * 0.2, y + 0.03, z + 0.02], 0.018, C.gray, g);
      }
  return g;
}
export function path(a, points, color = C.blue, parent = a.root) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  );
  const tube = a.mesh(
    new THREE.TubeGeometry(curve, 64, 0.035, 8, false),
    color,
    [0, 0, 0],
    parent,
  );
  return { curve, tube };
}
export function well(a, label, pos, color = C.blue, parent = a.root) {
  const g = a.group(label, pos, parent);
  a.cylinder(0.43, 0.18, C.cream, [0, 0.1, 0], g);
  const fill = a.cylinder(0.35, 0.06, color, [0, 0.21, 0], g);
  a.text(label, [0, 0.7, 0], 0.16, g);
  return { group: g, fill };
}
