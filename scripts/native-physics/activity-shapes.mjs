import * as THREE from "three";
import { C } from "./activity-kit.mjs";

export function waterMolecule(
  a,
  pos = [0, 0, 0],
  parent = a.root,
  angle = 104.5,
) {
  const g = a.group("water-molecule", pos, parent);
  const oxygen = a.ball(0.22, C.red, [0, 0, 0], g);
  oxygen.name = "water-oxygen";
  const detailed = ["water-angle", "lone-pairs", "dipole"].includes(a.spec.kind);
  if (detailed) a.text("O", [0, .02, .24], .11, g);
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
    if (detailed) a.text("H", [0, .02, .15], .1, h);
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
    const envelope = a.ball(.62, C.purple, [0,0,0], g, .13);
    envelope.name = "inner-nuclear-envelope";
    for (let i = 0; i < 8; i++) {
      const normal = new THREE.Vector3(Math.cos(i * Math.PI/4), .12, Math.sin(i * Math.PI/4)).normalize();
      const pore = a.mesh(new THREE.TorusGeometry(.06,.015,4,12), C.gold, normal.clone().multiplyScalar(.65).toArray(), g);
      pore.name = "nuclear-pore-complex";
      pore.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1), normal);
    }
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
      shell.name = "organelle-outer-membrane";
      const inner = a.mesh(shell.geometry.clone(), type === "chloroplast" ? 0x92b676 : 0xd3a18c, [0,0,0], shell, .19);
      inner.name = "organelle-inner-membrane";
      inner.scale.setScalar(.94);
      covers.push(shell);
    }
    if (type === "chloroplast") {
      for (let x = -0.65; x <= 0.66; x += 0.43) {
        const granum = a.group("granum-thylakoid-stack", [x,0,0], g);
        for (let j = 0; j < 5; j++) {
          a.cylinder(0.18, 0.045, 0x3f8056, [0, -0.16 + j * 0.07, 0], granum);
          const rim = a.mesh(new THREE.TorusGeometry(.17,.009,4,20), 0xa7bd78, [0, -.14 + j*.07, 0], granum);
          rim.rotation.x = Math.PI/2;
        }
        if (a.spec.kind === "chloroplast") a.ctx.pick(granum, () => a.ctx.info("Grana · Chồng túi thylakoid", "Các túi thylakoid xếp chồng. Chạm các chồng túi để nhận biết cấu trúc; đây là sơ đồ phóng đại, không theo tỉ lệ thật."));
      }
      a.rod([-0.8, -0.12, 0], [0.8, -0.12, 0], 0.025, C.green, g);
    } else {
      const points = [], faces = [];
      for (let i=0;i<=48;i++) {
        const x = -.85 + i/48 * 1.7, y = .24 * Math.sin(i/48 * Math.PI * 10);
        points.push(x,y,-.3,x,y,.3);
        if (i<48) { const n=i*2; faces.push(n,n+1,n+2,n+1,n+3,n+2); }
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
      geometry.setIndex(faces); geometry.computeVertexNormals();
      const cristae = a.mesh(geometry,0xd49a64,[0,0,0],g);
      cristae.name = "mitochondrial-cristae";
      cristae.material = cristae.material.clone(); cristae.material.side = THREE.DoubleSide;
      if (a.spec.kind === "mitochondrion") a.ctx.pick(cristae, () => a.ctx.info("Mào ti thể", "Màng trong gấp nếp thành các mào. Phần nền bên trong và hai lớp màng được tách để quan sát; hình là sơ đồ cấu trúc."));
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
        for (const offset of [-.035,.035]) {
          const tail = a.rod([x, y + offset, z], [x * .08, y + offset, z + .025], .014, C.cream, g);
          tail.name = "phospholipid-hydrophobic-tail";
        }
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
