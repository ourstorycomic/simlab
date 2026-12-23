import * as THREE from "three";

/** Lightweight, original desk exhibits. Nothing enters the open book footprint. */
export function createDeskDecor(subject = "physics") {
  const root = new THREE.Group();
  root.name = `simlab-desk-${subject}`;
  const palette = {
    green: 0x315e4c,
    cream: 0xf8f3e4,
    brass: 0xbd945d,
    ink: 0x3f504b,
    red: 0xb66a51,
    blue: 0x609ab2,
  };
  const materials = new Map(),
    animated = [];
  const material = (color) => {
    if (!materials.has(color))
      materials.set(
        color,
        new THREE.MeshStandardMaterial({ color, roughness: 0.65 }),
      );
    return materials.get(color);
  };
  const piece = (parent, geometry, color, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(
      geometry,
      color?.isMaterial ? color : material(color),
    );
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  };
  const box = (p, w, h, d, c, x, y, z) =>
    piece(p, new THREE.BoxGeometry(w, h, d), c, x, y, z);
  const ball = (p, r, c, x, y, z) =>
    piece(p, new THREE.SphereGeometry(r, 16, 12), c, x, y, z);
  const cylinder = (p, r1, r2, h, c, x, y, z) =>
    piece(p, new THREE.CylinderGeometry(r1, r2, h, 20), c, x, y, z);
  const rod = (p, a, b, r, c) => {
    const from = new THREE.Vector3(...a),
      to = new THREE.Vector3(...b),
      delta = to.clone().sub(from);
    const o = cylinder(
      p,
      r,
      r,
      delta.length(),
      c,
      ...from.clone().add(to).multiplyScalar(0.5).toArray(),
    );
    o.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      delta.normalize(),
    );
    return o;
  };
  const exhibit = (name, x, z) => {
    const g = new THREE.Group();
    g.name = name;
    g.position.set(x, 0.04, z);
    root.add(g);
    cylinder(g, 0.83, 0.88, 0.1, palette.cream, 0, 0.05, 0);
    return g;
  };
  const glass = new THREE.MeshStandardMaterial({
    color: 0xc8e3dd,
    transparent: true,
    opacity: 0.32,
    roughness: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  });

  // A small real 3D plant, distinct from the chapter's teaching model.
  const plant = new THREE.Group();
  plant.name = "desk-plant";
  plant.position.set(-6.5, 0.04, -5.5);
  root.add(plant);
  cylinder(plant, 0.38, 0.28, 0.58, palette.red, 0, 0.29, 0);
  cylinder(plant, 0.34, 0.34, 0.02, palette.ink, 0, 0.59, 0);
  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5,
      tip = [
        Math.cos(angle) * 0.42,
        0.95 + (i % 2) * 0.25,
        Math.sin(angle) * 0.42,
      ];
    rod(plant, [0, 0.55, 0], tip, 0.018, palette.green);
    const leaf = ball(plant, 0.22, i % 2 ? 0x73956a : 0x477a57, ...tip);
    leaf.scale.set(0.55, 1.55, 0.35);
    leaf.rotation.set(0.35, angle, 0.55);
  }
  // Graph paper notebook and a pencil near the back edge.
  const stationery = new THREE.Group();
  stationery.name = "desk-stationery";
  stationery.position.set(-7, 0.03, -3);
  stationery.rotation.y = -0.18;
  root.add(stationery);
  box(stationery, 1.45, 0.12, 2.1, palette.green, 0, 0.06, 0);
  box(stationery, 1.3, 0.025, 1.95, palette.cream, 0, 0.135, 0);
  for (let i = 0; i < 6; i++)
    box(stationery, 1.05, 0.005, 0.009, 0xc4d2c0, 0, 0.152, -0.65 + i * 0.24);
  rod(stationery, [0.61, 0.18, -0.8], [0.42, 0.18, 1.0], 0.035, palette.brass);

  if (subject === "chemistry") {
    const flask = exhibit("chemistry-flask", -6.9, 0.3);
    piece(
      flask,
      new THREE.SphereGeometry(
        0.48,
        20,
        14,
        0,
        Math.PI * 2,
        0.45,
        Math.PI - 0.45,
      ),
      glass,
      0,
      0.63,
      0,
    );
    cylinder(flask, 0.15, 0.22, 0.75, glass, 0, 1.17, 0);
    cylinder(flask, 0.18, 0.18, 0.09, palette.cream, 0, 1.58, 0);
    const liquid = ball(flask, 0.43, 0x85ada8, 0, 0.57, 0);
    liquid.scale.y = 0.7;
    const rack = exhibit("chemistry-test-tubes", 6.9, 0.3);
    for (const x of [-0.43, 0, 0.43]) {
      cylinder(rack, 0.105, 0.105, 1.15, glass, x, 0.83, 0);
      ball(rack, 0.105, glass, x, 0.255, 0);
      cylinder(
        rack,
        0.085,
        0.085,
        0.45,
        x === 0 ? 0xabc497 : x < 0 ? palette.blue : palette.red,
        x,
        0.5,
        0,
      );
    }
    box(rack, 1.45, 0.08, 0.52, palette.brass, 0, 0.2, 0);
    box(rack, 1.45, 0.08, 0.52, palette.brass, 0, 0.98, 0);
    for (const x of [-0.65, 0.65])
      box(rack, 0.065, 0.85, 0.065, palette.brass, x, 0.59, 0);
    const molecule = exhibit("chemistry-molecule", 5.8, -5.8),
      body = new THREE.Group();
    body.position.y = 1.2;
    molecule.add(body);
    ball(body, 0.28, palette.red, 0, 0, 0);
    for (const sign of [-1, 1]) {
      const tip = [sign * 0.59, 0.45, 0];
      rod(body, [0, 0, 0], tip, 0.055, palette.cream);
      ball(body, 0.19, palette.cream, ...tip);
    }
    rod(molecule, [0, 0.1, 0], [0, 0.9, 0], 0.025, palette.brass);
    animated.push((dt) => {
      body.rotation.y += dt * 0.12;
    });
  } else if (subject === "biology") {
    const scope = exhibit("biology-microscope", -6.9, 0.3);
    box(scope, 1.12, 0.16, 0.84, palette.green, 0, 0.18, 0);
    rod(scope, [-0.35, 0.2, 0], [-0.48, 1.4, 0], 0.1, palette.cream);
    box(scope, 0.8, 0.08, 0.62, palette.ink, 0.05, 0.8, 0);
    box(scope, 0.34, 0.025, 0.14, palette.cream, 0.1, 0.86, 0);
    rod(scope, [-0.4, 1.4, 0], [0.22, 1.67, 0], 0.14, palette.cream);
    rod(scope, [0.22, 1.67, 0], [0.4, 1.76, 0], 0.1, palette.ink);
    cylinder(scope, 0.11, 0.08, 0.35, palette.brass, 0.04, 1.2, 0);
    ball(scope, 0.12, palette.ink, -0.48, 0.95, 0.1);
    const specimen = exhibit("biology-specimen", 6.9, 0.3);
    cylinder(specimen, 0.61, 0.61, 0.12, glass, 0, 0.2, 0);
    cylinder(specimen, 0.57, 0.57, 0.025, palette.cream, 0, 0.15, 0);
    const leaf = ball(specimen, 0.38, 0x72916a, 0, 0.25, 0);
    leaf.scale.set(0.7, 0.15, 1.35);
    leaf.rotation.y = 0.5;
    rod(specimen, [-0.2, 0.29, -0.36], [0.2, 0.29, 0.36], 0.012, palette.cream);
    const helix = exhibit("biology-dna", 5.8, -5.8),
      strand = new THREE.Group();
    helix.add(strand);
    for (let i = 0; i < 10; i++) {
      const a = i * 0.6,
        y = 0.25 + i * 0.17,
        p = [Math.cos(a) * 0.35, y, Math.sin(a) * 0.35],
        q = [-p[0], y, -p[2]];
      ball(strand, 0.075, palette.blue, ...p);
      ball(strand, 0.075, palette.red, ...q);
      rod(strand, p, q, 0.025, i % 2 ? palette.brass : 0x7a9c75);
      if (i) {
        const t = a - 0.6;
        rod(
          strand,
          p,
          [Math.cos(t) * 0.35, y - 0.17, Math.sin(t) * 0.35],
          0.035,
          palette.blue,
        );
        rod(
          strand,
          q,
          [-Math.cos(t) * 0.35, y - 0.17, -Math.sin(t) * 0.35],
          0.035,
          palette.red,
        );
      }
    }
    animated.push((dt) => {
      strand.rotation.y += dt * 0.08;
    });
  } else {
    const stand = exhibit("physics-pendulum", -6.9, 0.3);
    box(stand, 0.09, 1.7, 0.1, palette.green, -0.42, 0.95, 0);
    box(stand, 1.1, 0.08, 0.15, palette.green, 0.05, 1.82, 0);
    const swing = new THREE.Group();
    swing.position.set(0.35, 1.77, 0);
    stand.add(swing);
    rod(swing, [0, 0, 0], [0, -1.15, 0], 0.013, palette.ink);
    ball(swing, 0.2, palette.brass, 0, -1.15, 0);
    animated.push((_dt, time) => {
      swing.rotation.z = 0.22 * Math.sin(time * 1.4);
    });
    const optics = exhibit("physics-optics", 6.9, 0.3);
    const prism = piece(
      optics,
      new THREE.CylinderGeometry(0.52, 0.52, 0.8, 3),
      glass,
      0,
      0.55,
      0,
    );
    prism.rotation.y = 0.3;
    const magnet = exhibit("physics-magnet", 5.8, -5.8);
    box(magnet, 0.38, 0.85, 0.33, palette.red, -0.34, 0.55, 0);
    box(magnet, 0.38, 0.85, 0.33, palette.blue, 0.34, 0.55, 0);
    box(magnet, 1.06, 0.18, 0.33, palette.ink, 0, 0.2, 0);
  }
  return {
    root,
    animate(dt, time) {
      for (const fn of animated) fn(dt, time);
    },
  };
}
