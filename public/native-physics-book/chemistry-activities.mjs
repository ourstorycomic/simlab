import * as THREE from "three";
import { C, titrationPH, reactionUnits } from "./activity-kit.mjs";
import {
  waterMolecule,
  nucleus,
  electronShells,
  path,
  well,
} from "./activity-shapes.mjs";

export function chemistryActivity(a) {
  const { spec, root, state: s, updates: u } = a,
    v = () => s.value,
    kind = spec.kind;
  if (kind === "nucleus") {
    const cluster = nucleus(a, 6, 8);
    cluster.group.scale.setScalar(2.1);
    const spare = a.ball(0.2, C.gray, [1.7, 1.15, 0]);
    a.text("neutron", [1.6, 1.7, 0]);
    a.drag(spare, "y", () => a.setValue(Math.min(8, v() + 1)));
    a.text("6 proton", [-1.65, 1.9, 0]);
    u.push(() =>
      cluster.parts.forEach((o, i) => {
        o.visible = i < 6 + Math.round(v());
      }),
    );
    a.readout = () =>
      `Carbon-${6 + Math.round(v())}: 6p, ${Math.round(v())}n; Z luôn bằng 6.`;
  } else if (kind === "electron-shells" || kind === "ionization") {
    const z = kind === "ionization" ? 11 : 8;
    const n = nucleus(a, z, z + 1);
    n.group.scale.setScalar(0.6);
    const shells = electronShells(
      a,
      0,
      [0, 1.25, 0],
      root,
      kind === "ionization" ? [2, 8, 2] : [2, 8],
    );
    u.push(() =>
      shells.dots.forEach((o, i) => {
        o.visible = i < Math.round(v());
      }),
    );
    for (let i = 0; i < 2; i++) {
      const handle = a.ball(0.12, C.gold, [1.7, 1 + i * 0.5, 0]);
      a.text(i ? "− e⁻" : "+ e⁻", [1.7, 0.77 + i * 0.5, 0]);
      a.ctx.pick(handle, () =>
        a.setValue(
          Math.max(
            spec.control.min,
            Math.min(spec.control.max, v() + (i ? -1 : 1)),
          ),
        ),
      );
      handle.userData.hoverLabel = i ? "Lấy bớt electron" : "Thêm một electron";
    }
    a.drag(shells.group, "x", () => a.setValue(v() + 1));
    a.readout = () =>
      `${z} proton · ${Math.round(v())} electron · điện tích ${z - Math.round(v()) > 0 ? "+" : ""}${z - Math.round(v())}e.`;
  } else if (kind === "isotopes") {
    [6, 7, 8].forEach((n, i) => {
      const g = nucleus(a, 6, n, [(i - 1) * 1.45, 1.1, 0]).group;
      g.scale.setScalar(1.3);
      a.text(`C-${6 + n}`, [(i - 1) * 1.45, 1.95, 0]);
      a.pick(g, String(i));
      u.push(() => {
        g.rotation.y = s.choice === String(i) ? 0.2 : 0;
        g.position.y = s.selected.has(String(i)) ? 1.3 : 1.1;
      });
    });
    a.readout = () =>
      `C-${12 + Number(s.choice)}: 6 proton và ${6 + Number(s.choice)} neutron.`;
  } else if (kind === "particle-quiz") {
    [C.red, C.gray, C.blue].forEach((color, i) => {
      const p = a.ball(i === 2 ? 0.16 : 0.32, color, [(i - 1) * 1.4, 1.15, 0]);
      a.text(["+1", "0", "−1"][i], [(i - 1) * 1.4, 1.9, 0]);
      a.pick(p, String(i));
    });
    a.readout = () =>
      s.correct
        ? "Neutron có điện tích bằng 0."
        : "Tìm hạt trung hòa bằng dấu điện tích, không dựa vào kích thước.";
  } else if (["water-angle", "lone-pairs", "dipole"].includes(kind)) {
    const molecule = waterMolecule(a, [0, kind === "dipole" ? 1.7 : 1.1, 0]);
    molecule.group.scale.setScalar(1.6);
    if(kind==="water-angle"){
      const arc=a.mesh(new THREE.TorusGeometry(.9,.012,5,48,Math.PI),C.gray,[0,1.1,.05]);
      for(let i=0;i<=8;i++){const t=i*Math.PI/8;a.rod([.83*Math.cos(t),1.1+.83*Math.sin(t),.05],[.98*Math.cos(t),1.1+.98*Math.sin(t),.05],.012,C.gray);}
      a.text("Đo góc H–O–H",[0,.3,0],.16);
    }else if(kind==="lone-pairs"){
      // Volumes are electron-domain symbols, not classical electron trajectories.
      for(const sign of [-1,1]){const cloud=a.ball(.33,C.purple,[sign*.45,.55,.18],root,.22);cloud.scale.set(.8,1.4,.65);}
      a.text("Hai miền electron không liên kết",[0,2.55,0],.16);
    }else{
      for(const sign of [-1,1]){a.box(.08,1.7,.8,sign<0?C.red:C.blue,[sign*1.6,1.35,0]);a.text(sign<0?"+":"−",[sign*1.6,2.5,0],.25);}
      a.text("Mômen lưỡng cực là tổng vector",[0,.3,0],.16);
    }
    const pairs = [
      [-0.37, -0.35, 0.25],
      [0.37, -0.35, 0.25],
    ].map((pos) => {
      const g = a.group("lone-electron-pair", pos, molecule.group);
      a.ball(0.065, C.gold, [-0.06, 0, 0], g);
      a.ball(0.065, C.gold, [0.06, 0, 0], g);
      return g;
    });
    const arrows = [
      a.arrow([0, 0, 0], [0.5, 0.5, 0], C.blue, molecule.group),
      a.arrow([0, 0, 0], [-0.5, 0.5, 0], C.blue, molecule.group),
    ];
    const sum = a.arrow([0, 0, 0.2], [0, 1, 0.2], C.gold, molecule.group);
    arrows.forEach((o) => {
      o.visible = kind === "dipole";
    });
    sum.visible = kind === "dipole";
    u.push(() => {
      const angle = kind === "lone-pairs" ? 104.5 : v(),
        rad = (angle * Math.PI) / 360;
      molecule.arms.forEach(({ h, rod, sign }, i) => {
        const tip = new THREE.Vector3(
          sign * 0.62 * Math.sin(rad),
          0.62 * Math.cos(rad),
          0,
        );
        h.position.copy(tip);
        rod.position.copy(tip).multiplyScalar(0.5);
        rod.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          tip.clone().normalize(),
        );
        arrows[i].position.copy(tip);
        arrows[i].setDirection(tip.clone().negate().normalize());
        arrows[i].setLength(0.62, 0.12, 0.06);
      });
      pairs.forEach((o, i) => {
        o.visible = kind === "lone-pairs" && i < Math.round(v());
      });
      const strength = 2 * Math.cos(rad);
      sum.visible = kind === "dipole" && strength > 0.005;
      sum.setDirection(new THREE.Vector3(0, -1, 0));
      sum.setLength(Math.max(0.01, strength * 0.62), 0.13, 0.07);
    });
    a.drag(molecule.arms[1].h, "x", () =>
      a.setValue(kind === "lone-pairs" ? 2 : 104.5),
    );
    a.readout = () =>
      kind === "lone-pairs"
        ? `${Math.round(v())}/2 cặp electron không liên kết đang mở.`
        : kind === "dipole"
          ? `Tổng moment quy ước: ${(2 * Math.cos((v() * Math.PI) / 360)).toFixed(3)} μ.`
          : `Góc dựng hình: ${v().toFixed(1)}°; mục tiêu gần 104,5°.`;
  } else if (kind === "hydrogen-network" || kind === "bond-quiz") {
    const molecules = [];
    for (let i = 0; i < (kind === "bond-quiz" ? 2 : 4); i++) {
      const x = (i % 2 ? 1 : -1) * 0.8,
        z = Math.floor(i / 2) * 1.1 - 0.4;
      const m = waterMolecule(a, [x, 1.15, z]);
      m.group.rotation.z = i % 2 ? Math.PI : 0;
      molecules.push({ m, x, z });
    }
    const bridge = a.group("hydrogen-bond");
    for (let i = 0; i < 7; i++)
      a.ball(0.035, C.gold, [-0.55 + i * 0.18, 1.15, -0.4], bridge);
    if (kind === "bond-quiz") {
      a.pick(molecules[0].m.arms[0].rod, "0");
      a.pick(bridge, "1");
      a.text("Thanh liền", [-1.4, 2.15, 0]);
      a.text("Nét đứt", [1.3, 2.15, 0]);
    } else {
      a.drag(molecules[1].m.group, "x", () => a.setValue(v() < 0.5 ? 1 : 0));
      u.push(() => {
        molecules.forEach(({ m, x, z }) => {
          m.group.position.x = x * (1 + v() * 0.75);
          m.group.position.z = z * (1 + v() * 0.4);
        });
        bridge.visible = v() < 0.6;
      });
    }
    a.readout = () =>
      kind === "bond-quiz"
        ? "Thanh liền: O–H cộng hóa trị. Nét đứt: liên kết hydrogen giữa phân tử."
        : `Cụm nước đã tách tương đối ${v().toFixed(2)}×; nét đứt là ký hiệu tương tác.`;
  } else if (kind === "silver-ions" || kind.startsWith("spectator-")) {
    const names = spec.choices.map((x) => x.label),
      colors = [C.blue, C.gray, C.gold, C.green];
    names.forEach((name, i) => {
      const x = (i - (names.length - 1) / 2) * 1.05;
      const g = a.group(`ion-${name}`, [x, 1.1, 0]);
      a.ball(0.25, colors[i], [0, 0, 0], g);
      a.text(name, [0, 0.65, 0], 0.19, g);
      a.pick(g, String(i));
      u.push(() => {
        g.position.y = 1.1 + (s.selected.has(String(i)) ? 0.25 : 0);
      });
    });
    if (kind === "silver-ions") {
      a.box(1.95, 1.55, 1.1, C.blue, [-1.05, 0.9, 0], root, 0.08);
      a.box(1.95, 1.55, 1.1, C.green, [1.05, 0.9, 0], root, 0.08);
      a.text("AgNO₃", [-1.05, 2.3, 0]);
      a.text("NaCl", [1.05, 2.3, 0]);
    }else if(kind==="spectator-silver"){
      const lattice=a.group("agcl-crystal-lattice",[0,.25,.5]);
      for(let x=0;x<4;x++)for(let z=0;z<3;z++)a.ball(.09,(x+z)%2?C.white:C.green,[(x-1.5)*.25,0,(z-1)*.25],lattice);
      a.text("Mạng tinh thể AgCl rắn",[0,.07,.6],.14);
    }else{
      a.cup([0,0,.8],C.blue).group.scale.setScalar(.55);
      a.box(.15,.65,.25,C.gray,[0,.5,.8]);
      a.arrow([-.8,.5,.7],[-.2,.5,.7],C.gold);
      a.text("Fe → Fe²⁺ · SO₄²⁻ còn trong dung dịch",[0,2.35,0],.15);
    }
    a.readout = () =>
      kind === "silver-ions"
        ? `Đang theo dõi ${names[Number(s.choice)]}; ion vẫn tồn tại trong dung dịch.`
        : s.correct
          ? "Đã tìm đủ ion khán giả."
          : "Chạm từng loại ion để chọn; ion khán giả không bị biến đổi.";
  } else if (kind === "silver-cluster" || kind === "copper-ratio") {
    const ratio = kind === "copper-ratio" ? 2 : 1,
      total = ratio === 2 ? 4 : 8,
      groups = [];
    for (let i = 0; i < total; i++) {
      const g = a.group("precipitate-unit", [
        ((i % 4) - 1.5) * 0.85,
        0.65 + Math.floor(i / 4) * 0.7,
        0,
      ]);
      a.ball(0.16, ratio === 2 ? C.blue : C.gray, [0, 0, 0], g);
      const others = [];
      for (let j = 0; j < ratio; j++)
        others.push(
          a.ball(
            0.11,
            ratio === 2 ? C.white : C.green,
            [j ? -0.3 : 0.3, 0.12, 0],
            g,
          ),
        );
      groups.push({ g, others });
    }
    const handle = a.ball(0.15, C.gold, [1.7, 2.2, 0]);
    a.drag(handle, "x", () => a.setValue(v() + ratio));
    a.text(ratio === 2 ? "Cu²⁺ + 2 OH⁻" : "Ag⁺ + Cl⁻", [0, 2.5, 0], 0.21);
    u.push(() =>
      groups.forEach(({ g, others }, i) => {
        const formed = i < reactionUnits(total, Math.round(v()), ratio);
        g.position.z = formed ? 0 : 0.8;
        others.forEach((o) => {
          o.visible = formed;
        });
      }),
    );
    a.readout = () =>
      `${reactionUnits(total, Math.round(v()), ratio)} đơn vị ${ratio === 2 ? "Cu(OH)₂" : "AgCl"} hình thành; ${Math.max(0, Math.round(v()) - total * ratio)} ion thêm dư.`;
  } else if (kind === "silver-limiting" || kind === "neutral-ions") {
    const count = 6,
      paired = [];
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 1.05,
        y = 0.65 + Math.floor(i / 3) * 0.62;
      const left = a.ball(0.14, C.blue, [x - 0.22, y, 0]),
        right = a.ball(0.12, C.green, [x + 0.22, y, 0]);
      const product =
        kind === "neutral-ions"
          ? waterMolecule(a, [x, y, 0.1]).group
          : a.box(0.3, 0.3, 0.3, C.white, [x, y, 0.1]);
      if (kind === "neutral-ions") product.scale.setScalar(0.4);
      const second =
        kind === "neutral-ions"
          ? waterMolecule(a, [x + 0.3, y, 0.2]).group
          : null;
      if (second) second.scale.setScalar(0.35);
      paired.push({ left, right, product, second });
    }
    u.push(() =>
      paired.forEach(({ left, right, product, second }, i) => {
        const n = Math.round(v()),
          formed = i < Math.min(count, n);
        left.visible = i < count && !formed;
        right.visible = i < n && !formed;
        product.visible = formed;
        if (second) second.visible = formed;
      }),
    );
    const handle = a.ball(0.16, C.gold, [1.8, 1.2, 0.1]);
    a.drag(handle, "y", () => a.setValue(v() + 1));
    a.readout = () =>
      kind === "neutral-ions"
        ? `${Math.min(6, Math.round(v()))} cặp phản ứng → ${2 * Math.min(6, Math.round(v()))} H₂O; OH⁻ dư ${Math.max(0, Math.round(v()) - 6)}.`
        : `AgCl: ${Math.min(6, Math.round(v()))}; Ag⁺ dư ${Math.max(0, 6 - Math.round(v()))}; Cl⁻ dư ${Math.max(0, Math.round(v()) - 6)}.`;
  } else if (kind === "filtration") {
    const bottom = a.cup([0.9, 0, 0], C.gray),
      top = a.cup([-1.2, 1.0, 0], C.gray);
    top.group.rotation.z = -0.35;
    // The funnel and pouring vessel are supported by a fixed laboratory rig.
    a.box(.8, .12, .65, C.gray, [1.8, .06, -.25]);
    a.rod([1.8, .12, -.25], [1.8, 2.5, -.25], .035, C.gray);
    a.rod([1.8, 1.85, -.25], [.9, 1.85, 0], .035, C.gray);
    a.box(.65, .12, .65, C.gray, [-1.2, .06, -.3]);
    a.rod([-1.2, .12, -.3], [-1.2, 1.1, -.3], .035, C.gray);
    a.mesh(
      new THREE.ConeGeometry(0.67, 0.72, 28, 1, true),
      C.cream,
      [0.9, 1.95, 0],
      root,
      0.65,
    ).rotation.z = Math.PI;
    a.cylinder(0.07, 0.55, C.gray, [0.9, 1.3, 0], root, 0.5);
    const grains = Array.from({ length: 16 }, (_, i) =>
      a.ball(0.045, C.white, [
        0.9 + Math.cos(i) * 0.3,
        1.9 + Math.sin(i * 2) * 0.04,
        Math.sin(i) * 0.25,
      ]),
    );
    const drop = a.ball(0.065, C.blue, [0.9, 1.2, 0]);
    u.push(() => {
      top.liquid.scale.y = Math.max(0.01, 1 - v());
      bottom.liquid.scale.y = 0.05 + v();
      grains.forEach((o, i) => {
        o.visible = i < Math.round(v() * 16);
      });
      drop.position.y = 1.3 - s.phase * 0.6;
      drop.visible = v() > 0 && v() < 1;
    });
    a.drag(top.group, "y", () => a.setValue(Math.min(1, v() + 0.2)));
    a.readout = () =>
      `Giấy lọc giữ AgCl rắn; dịch lọc tăng khi rót. Đã lọc ${(v() * 100).toFixed(0)}% của mẫu minh họa.`;
  } else if (kind === "hydration") {
    const center = a.ball(0.3, C.blue, [0, 1.2, 0]);
    a.pick(center, "0");
    [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ].forEach((p) => {
      const m = waterMolecule(a, [p[0] * 0.9, 1.2 + p[1] * 0.9, p[2] * 0.9]);
      m.group.scale.setScalar(0.48);
      m.group.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        new THREE.Vector3(...p).normalize(),
      );
      a.pick(m.group, "1");
    });
    a.text("Cu²⁺", [0, 2.6, 0]);
    a.readout = () =>
      "Cu²⁺ ở giữa và các phân tử nước bao quanh: mô hình hydrat hóa giản lược.";
  } else if (kind === "suspension" || kind === "settling") {
    const cup = a.cup([0, 0, 0]),
      dots = [];
    for (let i = 0; i < 16; i++) {
      const dot = a.mesh(new THREE.IcosahedronGeometry(.05, 0), C.blue, [
          Math.cos(i * 2.4) * 0.34,
          0.22 + (i % 5) * 0.1,
          Math.sin(i * 2.4) * 0.3,
        ], cup.group);
      dot.name = "contained-solid-particle";
      dots.push(dot);
    }
    const beam = a.rod([-1.8, 0.8, 0], [1.8, 0.8, 0], 0.045, C.gold);
    if(kind==="suspension"){
      a.box(.4,.45,.45,C.ink,[-1.7,.8,0]);
      a.box(.55,.12,.6,C.gray,[-1.7,.06,0]);a.rod([-1.7,.12,0],[-1.7,.6,0],.035,C.gray);
      a.box(.1,1.3,.8,C.cream,[1.65,.75,0]);
      a.text("Tán xạ chùm sáng",[0,2.4,0],.17);
    }else{
      // A clock and sampling tube distinguish settling from the optical test.
      a.cylinder(.09,.95,C.gray,[.75,.7,0],root,.25);
      const dial=a.ring(.35,C.ink,[-1.25,1.15,0]);
      const needle=a.group("settling-clock-hand",[-1.25,1.15,0]);a.rod([0,0,0],[0,.27,0],.02,C.red,needle);
      a.frames.push(()=>needle.rotation.z=-v()*Math.PI*1.7);
      a.text("Thời gian lắng",[-1.25,1.75,0],.15);
    }
    a.text(
      kind === "settling" ? "Chất rắn vẫn còn" : "Hạt rắn phân tán",
      [0, 2, 0], .17, cup.group,
    );
    u.push(() => {
      dots.forEach((o, i) => {
        o.visible = kind === "settling" || i < Math.round(v());
        o.position.y =
          kind === "settling"
            ? 0.1 + (0.14 + (i % 5) * 0.1) * (1 - v())
            : 0.22 + (i % 5) * 0.1;
      });
      beam.visible = kind === "suspension" && v() > 0;
      cup.liquid.material.opacity = 0.38;
    });
    a.drag(cup.group, "y", () => a.setValue(kind === "settling" ? 1 : 16));
    a.readout = () =>
      kind === "settling"
        ? "Hạt dịch xuống đáy nhưng không mất đi hay biến thành ion hòa tan."
        : `${Math.round(v())} hạt rắn minh họa; tăng hạt làm hỗn hợp đục hơn.`;
  } else if (kind === "copper-state-quiz") {
    for (let side = 0; side < 2; side++) {
      const g = a.group(side ? "solid-hydroxide" : "hydrated-ions", [
        side ? 1.1 : -1.1,
        0,
        0,
      ]);
      g.userData.readerMovable = true;
      g.userData.readerAssembly = true;
      g.userData.readerGrounded = true;
      a.cup([0, 0, 0], C.blue, g);
      for (let i = 0; i < 8; i++) {
        const ion = a.ball(
          0.065,
          side ? C.blue : C.gold,
          [
            Math.cos(i * 2.4) * 0.3,
            side ? 0.115 : 0.25 + (i % 4) * 0.12,
            Math.sin(i * 2.4) * 0.3,
          ],
          g,
        );
        if (!side) ion.name = "hydrated-motion-ion";
        if (!side)
          a.updates.push(() => {
            ion.position.x = Math.cos(i * 2.4 + s.time * 0.4) * 0.3;
            ion.position.z = Math.sin(i * 2.4 + s.time * 0.4) * 0.3;
          });
      }
      a.text(side ? "Mẫu B" : "Mẫu A", [0, 1.85, 0], 0.2, g);
      a.pick(g, String(side));
    }
    a.frames.push(() => {});
    a.readout = () =>
      "Mẫu A: ion trong dung dịch; mẫu B: chất rắn xanh lam ở đáy.";
  } else if (kind === "burette") {
    const cup = a.cup([0.4, 0, 0], C.cream);
    a.cylinder(0.1, 1.25, C.gray, [0.4, 2.1, 0], root, 0.25);
    const liquid = a.cylinder(0.075, 1, C.blue, [0.4, 2.15, 0], root, 0.6);
    a.rod([-0.7, 0.1, 0], [-0.7, 2.75, 0], 0.035, C.gray);
    a.box(.8, .12, .65, C.gray, [-.7, .06, 0]);
    a.rod([-0.7, 2.7, 0], [0.4, 2.7, 0], 0.025, C.gray);
    const valve = a.box(0.48, 0.1, 0.17, C.gold, [0.4, 1.43, 0]);
    a.drag(valve, "y", () => a.setValue(Math.min(20, v() + 0.5)));
    const drop = a.ball(0.065, C.blue, [0.4, 1.25, 0]);
    u.push(() => {
      liquid.scale.y = Math.max(0.01, 1 - v() / 22);
      cup.liquid.scale.y = 0.4 + v() / 35;
      drop.position.y = 1.3 - ((s.time * 2.5) % 1) * 0.4;
      drop.visible = s.running || s.impulse > 0;
    });
    a.readout = () =>
      `${v().toFixed(1)} mL NaOH; pH = ${titrationPH(v()).toFixed(2)} (25°C, lý tưởng).`;
  } else if (kind === "titration-plot") {
    a.arrow([-1.7, 0.3, 0], [1.9, 0.3, 0], C.ink);
    a.arrow([-1.7, 0.3, 0], [-1.7, 2.5, 0], C.ink);
    a.text("V NaOH / mL", [1.1, 0.08, 0]);
    a.text("pH", [-1.9, 2.6, 0]);
    const points = [];
    for (let i = 0; i <= 200; i++)
      points.push([
        -1.6 + (i / 200) * 3.2,
        0.4 + (titrationPH(i / 10) / 14) * 1.9,
        0,
      ]);
    path(a, points, C.blue);
    const probe = a.ball(0.105, C.gold, [0, 0, 0.1]);
    a.drag(probe, "x", () => a.setValue(10));
    [0, 10, 20].forEach((vol, i) => {
      const p = a.ball(0.06, C.green, [
        -1.6 + (vol / 20) * 3.2,
        0.4 + (titrationPH(vol) / 14) * 1.9,
        0.02,
      ]);
      a.ctx.pick(p, () => a.setValue(vol));
      a.text(String(vol), [-1.6 + (vol / 20) * 3.2, 0.13, 0], 0.14);
    });
    u.push(() =>
      probe.position.set(
        -1.6 + (v() / 20) * 3.2,
        0.4 + (titrationPH(v()) / 14) * 1.9,
        0.1,
      ),
    );
    a.readout = () =>
      `Đầu dò: V = ${v().toFixed(1)} mL; pH = ${titrationPH(v()).toFixed(2)}.`;
  } else if (kind === "mole-cylinders") {
    a.cup([-1.05, 0, 0], C.red);
    const base = a.cup([1.05, 0, 0], C.blue);
    a.text("10 mL HCl 0,01 M", [-1.05, 2.1, 0]);
    a.text("NaOH vừa đủ", [1.05, 2.1, 0]);
    u.push(() => {
      const c = spec.choices.find((x) => x.id === s.choice).value;
      base.liquid.scale.y = (0.01 / c) * 0.5;
      base.liquid.position.y = 0.05 + 0.7 * base.liquid.scale.y * 0.5;
    });
    a.readoutLabel(
      () => {
        const c = spec.choices.find((x) => x.id === s.choice).value;
        return `${c.toFixed(3)} M → ${((0.01 * 10) / c).toFixed(0)} mL`;
      },
      [1.05, 1.6, 0],
      0.18,
    );
    a.flow(
      [
        [-1.05, 0.7, 0],
        [0, 0.9, 0],
        [1.05, 0.7, 0],
      ],
      C.gold,
    );
    a.text("Cùng 0,1 mmol", [0, 0.25, 0], 0.18);
    a.readout = () => {
      const c = spec.choices.find((x) => x.id === s.choice).value;
      return `NaOH ${c.toFixed(3)} M: cần ${((0.01 * 10) / c).toFixed(1)} mL, vẫn là 0,1 mmol.`;
    };
  } else if (kind === "ph-wells") {
    [C.red, C.green, C.purple].forEach((color, i) => {
      const w = well(a, ["A", "B", "C"][i], [(i - 1) * 1.3, 0.3, 0], color);
      a.pick(w.group, String(i));
    });
    a.readout = () =>
      `Mẫu ${["A", "B", "C"][Number(s.choice)]}: pH ${[2, 7, 12][Number(s.choice)]}.`;
  } else if (kind === "metal-surface") {
    const slab = a.box(2.8, 0.16, 1.25, C.gray, [0, 0.5, 0]),
      atoms = [];
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.6;
      atoms.push({
        fe: a.ball(0.15, C.gray, [x, 0.77, 0]),
        cu: a.ball(0.15, C.red, [x, 1.8, 0]),
      });
    }
    u.push(() =>
      atoms.forEach(({ fe, cu }, i) => {
        const changed = i < Math.round(v());
        fe.position.y = changed ? 1.9 : 0.77;
        cu.position.y = changed ? 0.77 : 1.8;
      }),
    );
    a.drag(slab, "x", () => a.setValue(v() + 1));
    a.text("Bề mặt Fe ↔ dung dịch", [0, 2.5, 0]);
    a.readout = () =>
      `${Math.round(v())} Fe chuyển thành Fe²⁺ và ${Math.round(v())} Cu²⁺ tạo Cu bám mặt.`;
  } else if (kind === "electron-transfer") {
    a.ball(0.32, C.gray, [-1.3, 1.1, 0]);
    a.ball(0.32, C.red, [1.3, 1.1, 0]);
    a.text("Fe → Fe²⁺ + 2e⁻", [-1.15, 2, 0]);
    a.text("Cu²⁺ + 2e⁻ → Cu", [1.1, 2, 0]);
    a.arrow([-0.8, 1.1, 0], [0.8, 1.1, 0], C.gold);
    for (let i = 0; i < 2; i++) {
      const electron = a.ball(0.09, C.blue, [-0.5, 1.35 + i * 0.3, 0]);
      a.drag(electron, "x", () => a.setValue(Math.min(2, v() + 1)));
      u.push(() => {
        electron.position.x = i < Math.round(v()) ? 0.75 : -0.65;
      });
    }
    a.readout = () =>
      `${Math.round(v())}/2 electron được theo dấu từ quá trình oxi hóa sang khử.`;
  } else if (kind === "metal-comparison") {
    ["Zn", "Fe", "Cu"].forEach((name, i) => {
      const cup = a.cup([(i - 1) * 1.35, 0, 0], C.blue),
        strip = a.box(
          0.15,
          1.3,
          0.16,
          i === 2 ? C.red : C.gray,
          [0, 0.95, 0],
          cup.group,
        ),
        coat = a.box(0.18, 0.65, 0.19, C.red, [0, 0.65, 0], cup.group);
      a.pick(cup.group, String(i));
      a.text(name, [0, 2.1, 0], .17, cup.group);
      u.push(() => {
        coat.visible = s.choice === String(i) && i < 2;
        strip.rotation.z = s.choice === String(i) ? 0.1 : 0;
      });
    });
    a.readout = () =>
      Number(s.choice) < 2
        ? `${["Zn", "Fe"][Number(s.choice)]} có thể thế Cu²⁺ trong điều kiện của bài.`
        : "Cu trong dung dịch CuSO₄: không có phản ứng thế thuần này.";
  } else if (kind === "redox-ledger") {
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 0.8,
        fe = a.ball(0.15, C.gray, [x, 1.6, 0]),
        cu = a.ball(0.15, C.red, [x, 0.55, 0]);
      u.push(() => {
        const changed = i < Math.round(v());
        fe.position.z = changed ? -0.65 : 0.15;
        cu.position.z = changed ? 0.65 : 0.15;
      });
    }
    a.text("4 Fe · 4 Cu, trước và sau", [0, 2.3, 0]);
    const handle = a.box(0.8, 0.12, 0.3, C.gold, [0, 0.15, 0.8]);
    a.drag(handle, "x", () => a.setValue(v() + 1));
    a.readout = () =>
      `Fe(s): ${4 - Math.round(v())}, Fe²⁺: ${Math.round(v())}; Cu²⁺: ${4 - Math.round(v())}, Cu(s): ${Math.round(v())}. Tổng mỗi nguyên tố luôn là 4.`;
  } else throw new Error(`Chưa có mô hình Hóa học: ${kind}`);
}
