import * as THREE from "three";
import { C } from "./activity-kit.mjs";
import {
  organelle,
  membrane,
  path,
  waterMolecule,
} from "./activity-shapes.mjs";

function cellWall(a, pos = [0, 1.1, 0], parent = a.root) {
  const g = a.group("cellulose-wall", pos, parent);
  for (const x of [-1.45, 1.45]) a.box(0.1, 1.65, 1.8, C.green, [x, 0, 0], g);
  for (const z of [-0.85, 0.85])
    a.box(2.9, 1.65, 0.1, C.green, [0, 0, z], g, 0.3);
  return g;
}
const selected = (s, i) => s.selected.has(String(i));
export function biologyActivity(a) {
  const { spec, state: s, updates: u, frames: f, root } = a,
    kind = spec.kind,
    v = () => s.value;
  // Cell layers, membranes and flow diagrams are connected teaching models.
  // Move the complete assembly; use their native handles to change the process.
  root.userData.readerAssembly = true;
  a.ctx.group.userData.readerPreferredMode = spec.control ? "experiment" : "move";
  if (kind === "cell-layers") {
    const wall = cellWall(a),
      mem = a.box(2.65, 0.12, 1.6, C.gold, [0, 0.4, 0], root, 0.6),
      cytoplasm = a.box(2.4, 0.12, 1.4, C.blue, [0, 0.7, 0], root, 0.4),
      n = organelle(a, "nucleus", [0, 0.95, 0]);
    n.group.scale.setScalar(0.45);
    a.text("Thành", [-1.8, 1.8, 0]);
    a.text("Màng", [1.6, 0.6, 0]);
    a.drag(n.group, "y", () => a.setValue(v() < 0.5 ? 1 : 0));
    u.push(() => {
      mem.position.y = 0.4 + v() * 0.45;
      cytoplasm.position.y = 0.7 + v() * 0.75;
      n.group.position.y = 0.95 + v() * 1.15;
      wall.position.y = 1.1;
    });
    a.readout = () =>
      "Thành ở ngoài màng; các lớp đang được tách để quan sát vị trí.";
  } else if (kind === "chloroplast" || kind === "mitochondrion") {
    const model = organelle(a, kind, [0, 1.2, 0]);
    model.group.scale.setScalar(1.5);
    a.drag(model.covers[0], "x", () => a.setValue(v() < 0.5 ? 1 : 0));
    u.push(() =>
      model.covers.forEach((cover, i) => {
        cover.position.z = (i ? 1 : -1) * v() * 0.65;
      }),
    );
    a.text(
      kind === "chloroplast" ? "Chồng thylakoid" : "Các mào màng trong",
      [0, 2.5, 0],
      0.2,
    );
    const carrier = a.ball(.065, C.gold, [0, 0, .15], model.group);
    carrier.name = "organelle-inspection-marker";
    a.text("Điểm quan sát", [0, .25, 0], .1, carrier);
    f.push(() => {
      const phase = s.phase * Math.PI * 2;
      carrier.position.set(.65 * Math.cos(phase), .12 * Math.sin(phase * 2), .25 * Math.sin(phase));
    });
    a.readout = () =>
      kind === "chloroplast"
        ? "Vỏ lục lạp mở để nhìn các chồng túi thylakoid trong chất nền."
        : "Màng trong gấp nếp; phần vỏ ngoài được tách ra để quan sát.";
  } else if (kind === "vacuole" || kind === "plasmolysis") {
    if(kind==="plasmolysis"){
      // Context: a strip of adjacent tissue, rather than another isolated vacuole.
      for(const side of [-1,1]){
        const g=a.group("neighboring-epidermal-cell",[side*1.85,.8,-.3]);g.scale.set(.38,.55,.55);
        cellWall(a,[0,0,0],g);a.box(2.4,1.35,1.4,C.gold,[0,0,0],g,.18);
        const neighbor=a.ball(.65,C.blue,[0,0,0],g,.35);neighbor.scale.set(1.8,1,1);
      }
      a.text("Mô biểu bì · khối nguyên sinh co khỏi thành",[0,2.55,0],.15);
    }else{
      const osmotic=a.arrow([-.5,2.35,0],[.5,2.35,0],C.blue);
      a.text("Áp suất trương / thể tích không bào",[0,2.7,0],.15);
    }
    cellWall(a);
    const protoplast = a.box(2.65, 1.4, 1.45, C.gold, [0, 1.1, 0], root, 0.18),
      vacuole = a.ball(0.65, C.blue, [0, 1.05, 0], root, 0.5);
    vacuole.scale.set(1.8, 1, 1);
    const n = organelle(a, "nucleus", [1, 0.95, 0.3]);
    n.group.scale.setScalar(0.26);
    a.drag(vacuole, "y", () => a.setValue(v() < 0.5 ? 1 : spec.control.min));
    u.push(() => {
      const water = kind === "plasmolysis" ? 1 - v() * 0.5 : v();
      protoplast.scale.setScalar(kind === "plasmolysis" ? water : 1);
      vacuole.scale.set(1.8 * water, water, water);
      n.group.position.x = kind === "plasmolysis" ? water : 1;
    });
    a.readout = () =>
      kind === "plasmolysis"
        ? "Khối nguyên sinh co bên trong, trong khi thành vẫn giữ khung ngoài."
        : "Không bào tăng kích thước theo lượng nước tương đối; thành giới hạn độ trương.";
  } else if (kind === "plant-traffic" || kind === "golgi") {
    const types =
        kind === "golgi" ? ["golgi", "vesicle"] : ["er", "golgi", "vesicle"],
      models = [];
    types.forEach((type, i) => {
      const x = (i - (types.length - 1) / 2) * 1.5;
      const model = organelle(a, type, [x, 1.2, 0]);
      model.group.scale.setScalar(0.8);
      a.pick(model.group, String(i));
      a.text(spec.choices[i].label, [x, 2.1, 0], 0.15);
      models.push(model.group);
      if (i) a.arrow([x - 1.1, 0.5, 0], [x - 0.35, 0.5, 0], C.gold);
    });
    const cargo = a.ball(0.1, C.gold, [0, 0.6, 0.3]);
    a.flow(
      types.map((_, i) => [(i - (types.length - 1) / 2) * 1.5, 0.65, 0.3]),
      C.gold,
      () => s.running || s.impulse > 0,
    );
    u.push(() => {
      const index = Math.min(types.length - 1, s.step);
      cargo.position.x = (index - (types.length - 1) / 2) * 1.5;
      models.forEach((g, i) => {
        g.position.y = 1.2 + (selected(s, i) ? 0.15 : 0);
      });
    });
    a.readout = () =>
      `${s.step}/${spec.sequence.length} chặng đã chọn đúng; hạt vàng theo dấu một lô protein tiết.`;
  } else if (kind === "plant-organelle-quiz") {
    ["nucleus", "chloroplast", "mitochondrion"].forEach((type, i) => {
      const g = organelle(a, type, [(i - 1) * 1.45, 1.1, 0]).group;
      g.scale.setScalar(0.6);
      a.text(["A", "B", "C"][i], [(i - 1) * 1.45, 2.1, 0]);
      a.pick(g, String(i));
      u.push(() => {
        g.position.y = 1.1 + (selected(s, i) ? 0.2 : 0);
      });
    });
    a.readout = () =>
      "Ba mẫu có hình dạng và cấu trúc trong khác nhau. Tìm chồng thylakoid của lục lạp.";
  } else if (kind === "lipid-membrane" || kind === "water-channel") {
    membrane(a);
    if(kind==="lipid-membrane"){
      // Magnified amphiphilic molecule, connected to the membrane cross section.
      const lipid=a.group("phospholipid-detail",[-1.2,2.35,0]);
      a.ball(.17,C.gold,[0,0,0],lipid);
      for(const sign of [-1,1])a.rod([sign*.06,-.12,0],[sign*.13,-.65,.08],.035,C.gray,lipid);
      a.text("Đầu ưa nước · đuôi kỵ nước",[.5,2.7,0],.15);
    }
    if (kind === "water-channel") {
      const pore = a.group("water-selective-protein", [0, 1.2, 0]);
      for (const x of [-0.2, 0.2]) {
        const rim = a.ring(0.22, C.purple, [x, 0, 0], pore);
        rim.rotation.y = Math.PI / 2;
      }
      for (let i = 0; i < 6; i++) {
        const t = (i * Math.PI) / 3;
        a.rod(
          [-0.2, Math.cos(t) * 0.22, Math.sin(t) * 0.22],
          [0.2, Math.cos(t) * 0.22, Math.sin(t) * 0.22],
          0.045,
          C.purple,
          pore,
        );
      }
    }
    const particle = a.ball(0.11, C.blue, [-1.5, 1.2, 0]);
    a.text("Ngoài", [-1.4, 2.3, 0]);
    a.text("Trong", [1.4, 2.3, 0]);
    const draw = () => {
      const small = s.choice === "0";
      particle.scale.setScalar(small ? 1 : 2.7);
      particle.position.x = small
        ? -1.6 + s.phase * 3.2
        : Math.min(-0.4, -1.6 + s.phase * 2);
    };
    u.push(draw);
    f.push(draw);
    a.readout = () =>
      s.choice === "0"
        ? kind === "water-channel"
          ? "Nước qua được màng của ví dụ."
          : "O₂ nhỏ, không phân cực: có thể qua lớp lipid."
        : kind === "water-channel"
          ? "Chất tan của ví dụ bị màng giữ lại."
          : "Đại phân tử không tự xuyên qua lõi lipid.";
  } else if (kind === "nuclear-pore") {
    const shell = a.ball(0.8, C.purple, [-0.6, 1.2, 0], root, 0.2);
    const n = organelle(a, "nucleus", [-0.6, 1.2, 0]);
    n.group.scale.setScalar(0.65);
    const pore = a.ring(0.18, C.gold, [0.2, 1.2, 0.02]);
    pore.rotation.y = Math.PI / 2;
    const rna = a.group("rna-strand");
    for (let i = 0; i < 8; i++)
      a.ball(
        0.045,
        i % 2 ? C.blue : C.gold,
        [i * 0.08, 0, Math.sin(i) * 0.05],
        rna,
      );
    a.drag(rna, "x", () => a.setValue(Math.min(1, v() + 0.25)));
    u.push(() => rna.position.set(-0.7 + v() * 1.8, 1.2, 0.05));
    a.text("DNA trong nhân", [-0.85, 2.4, 0]);
    a.text("RNA → tế bào chất", [1.1, 0.5, 0], 0.16);
    a.readout = () =>
      "RNA đi qua phức hợp lỗ nhân; DNA nhiễm sắc thể vẫn trong nhân.";
    shell.userData.noFit = true;
  } else if (kind === "cell-comparison") {
    const wall = cellWall(a, [-1.15, 1.1, 0]);
    wall.scale.setScalar(0.55);
    const plantN = organelle(a, "chloroplast", [-1.15, 1.15, 0]);
    plantN.group.scale.setScalar(0.4);
    const animal = a.ball(0.7, C.gold, [1.1, 1.1, 0], root, 0.25);
    const nucleus = organelle(a, "nucleus", [1.1, 1.1, 0]);
    nucleus.group.scale.setScalar(0.4);
    a.pick(wall, "1");
    a.pick(plantN.group, "1");
    a.pick(animal, "0");
    a.text("Tế bào lá", [-1.2, 2.2, 0]);
    a.text("Động vật", [1.1, 2.2, 0]);
    a.readout = () =>
      "Cả hai có màng. Thành cellulose và lục lạp được thể hiện ở tế bào lá bên trái.";
  } else if (kind === "u-tube") {
    for (const x of [-1, 1]) a.box(.7, .16, .6, C.gray, [x, .08, 0]);
    const columns = [
      a.cylinder(0.3, 1, C.blue, [-1, 1, 0], root, 0.45),
      a.cylinder(0.3, 1, C.blue, [1, 1, 0], root, 0.45),
    ];
    [-1, 1].forEach((x) =>
      a.mesh(
        new THREE.CylinderGeometry(0.35, 0.35, 1.8, 24, 1, true),
        C.gray,
        [x, 1.05, 0],
        root,
        0.2,
      ),
    );
    a.rod([-1, 0.22, 0], [1, 0.22, 0], 0.13, C.blue);
    a.box(0.04, 0.4, 0.4, C.gold, [0, 0.25, 0]);
    a.text("Ít chất tan", [-1, 2.35, 0]);
    a.text("Nhiều chất tan", [1, 2.35, 0]);
    const arrow = a.arrow([-0.8, 0.25, 0.2], [0.8, 0.25, 0.2], C.gold);
    u.push(() => {
      columns.forEach((c, i) => {
        const h = 1 + (i ? 1 : -1) * v() * 0.65;
        c.scale.y = h;
        c.position.y = 0.3 + h * 0.5;
      });
      arrow.visible = v() < 0.95;
    });
    a.drag(columns[1], "y", () => a.setValue(Math.min(1, v() + 0.2)));
    a.readout = () =>
      v() > 0.95
        ? "Chênh áp thủy tĩnh có thể cân bằng xu hướng thẩm thấu."
        : "Cột bên nhiều chất tan dâng; chênh áp đối kháng tăng dần trong sơ đồ.";
  } else if (kind === "animal-tonicity") {
    const cell = a.ball(0.75, C.gold, [0, 1.2, 0], root, 0.28),
      n = organelle(a, "nucleus", [0, 1.2, 0]);
    n.group.scale.setScalar(0.35);
    const solutes = Array.from({ length: 18 }, (_, i) =>
      a.ball(0.05, C.purple, [
        Math.cos(i * 2.4) * 1.6,
        0.45 + (i % 5) * 0.36,
        Math.sin(i * 2.4) * 0.8,
      ]),
    );
    u.push(() => {
      const mode = Number(s.choice);
      cell.scale.setScalar([1.3, 1, 0.68][mode]);
      solutes.forEach((p, i) => {
        p.visible = i < [5, 10, 18][mode];
      });
    });
    a.readout = () =>
      [
        "Nhược trương: nước có xu hướng vào, tế bào trương.",
        "Đẳng trương: thể tích tương đối ổn định, vẫn có trao đổi nước.",
        "Ưu trương: nước có xu hướng ra, tế bào co.",
      ][Number(s.choice)];
  } else if (kind === "dynamic-equilibrium") {
    membrane(a);
    const dots = [];
    for (let i = 0; i < 12; i++)
      dots.push(
        a.ball(0.065, i % 2 ? C.blue : C.green, [
          0,
          0.65 + (i % 4) * 0.35,
          ((i % 3) - 1) * 0.25,
        ]),
      );
    const draw = () =>
      dots.forEach((p, i) => {
        const direction = i % 2 ? 1 : -1;
        p.position.x =
          ((((s.phase * direction + i / 12) % 1) + 1) % 1) * 3.4 - 1.7;
      });
    u.push(draw);
    f.push(draw);
    a.arrow([-1.6, 2.35, 0], [1.6, 2.35, 0], C.blue);
    a.arrow([1.6, 0.25, 0], [-1.6, 0.25, 0], C.green);
    a.readout = () =>
      "Hai chiều có cùng số hạt đánh dấu: trao đổi vẫn diễn ra nhưng dòng thuần bằng 0.";
  } else if (
    kind === "leaf-chamber" ||
    kind === "limiting-light" ||
    kind === "carbon-tracer"
  ) {
    const leaf = a.ball(0.7, C.green, [0, 1.1, 0]);
    leaf.scale.set(1.35, 0.18, 0.75);
    leaf.rotation.z = 0.22;
    a.rod([0, 0.15, 0], [0, 1.1, 0], 0.055, C.green);
    a.cylinder(.32, .25, C.cream, [0, .125, 0]);
    const lamp = a.ball(0.2, C.gold, [-1.4, 2.3, 0]);
    a.box(.65, .12, .55, C.gray, [-1.4, .06, 0]);
    a.rod([-1.4, .12, 0], [-1.4, 2.3, 0], .03, C.gray);
    a.arrow([-1.3, 2.1, 0], [-0.4, 1.3, 0], C.gold);
    a.text("Ánh sáng", [-1.4, 2.65, 0], 0.15);
    if (kind === "leaf-chamber") {
      const co2 = a.ball(0.15, C.gray, [1.4, 1.2, 0]),
        water = a.ball(0.13, C.blue, [-1.2, 0.35, 0]);
      a.arrow([1.2, 1.2, 0], [0.5, 1.2, 0], C.gray);
      a.arrow([-1, 0.35, 0], [-0.2, 0.8, 0], C.blue);
      a.text("CO₂", [1.5, 1.65, 0]);
      a.text("H₂O", [-1.3, 0.7, 0]);
      a.pick(lamp, "0");
      a.pick(co2, "1");
      a.pick(water, "2");
      a.readout = () =>
        `Đường vào đang chọn: ${spec.choices[Number(s.choice)].label}.`;
    } else if (kind === "limiting-light") {
      const output = a.cylinder(0.14, 1, C.gold, [1.4, 0.7, 0]);
      a.box(.75,.1,.65,C.cream,[1.4,.05,0]);
      for(let i=0;i<6;i++)a.rod([1.8,.3+i*.25,0],[1.95,.3+i*.25,0],.012,C.gray);
      const shutter=a.box(.15,.85,.9,C.ink,[-.75,1.65,0]);
      u.push(()=>shutter.position.y=1.3+(1-v()/100)*.8);
      a.text("Mức minh họa", [1.25, 2.4, 0], 0.15);
      a.drag(lamp, "y", () => a.setValue(100));
      u.push(() => {
        const co2 = Number(s.choice) ? 100 : 20,
          rate = Math.min(v(), co2) / 100;
        output.scale.y = 0.05 + rate * 1.6;
        output.position.y = 0.2 + output.scale.y * 0.5;
        lamp.scale.setScalar(0.65 + (v() / 100) * 0.5);
      });
      a.readout = () =>
        `Ánh sáng ${v().toFixed(0)}, CO₂ ${Number(s.choice) ? 100 : 20}; mức giới hạn minh họa ${Math.min(v(), Number(s.choice) ? 100 : 20).toFixed(0)} đv.`;
    } else {
      const sources = ["CO₂", "Nước", "Khoáng"];
      sources.forEach((name, i) => {
        const p = a.ball(0.16, [C.gray, C.blue, C.gold][i], [
          (i - 1) * 1.2,
          0.35,
          0.65,
        ]);
        a.text(name, [(i - 1) * 1.2, 0.1, 0.7], 0.14);
        a.pick(p, String(i));
      });
      const sugar = a.group("carbon-skeleton", [1.3, 1.4, 0]);
      for (let i = 0; i < 6; i++) {
        a.ball(0.09, C.ink, [(i - 2.5) * 0.17, (i % 2) * 0.12, 0], sugar);
        if(i)a.rod([(i-3.5)*.17,((i-1)%2)*.12,0],[(i-2.5)*.17,(i%2)*.12,0],.025,C.gray,sugar);
      }
      a.text("Theo dấu carbon → khung chất hữu cơ",[.5,2.55,0],.15);
      u.push(() => {
        sugar.visible = s.correct;
      });
      a.readout = () =>
        s.correct
          ? "Carbon từ CO₂ được theo dấu vào khung chất hữu cơ."
          : "Chọn đúng nguồn carbon, không nhầm với nguồn nước hoặc khoáng.";
    }
  } else if (kind === "light-reaction") {
    a.box(3.5, 0.14, 0.9, C.green, [0, 1.1, 0]);
    a.text("Màng thylakoid", [0, 0.65, 0]);
    const sites = [
      a.ball(0.23, C.gold, [-1.15, 1.3, 0]),
      a.ball(0.23, C.gold, [1.15, 1.3, 0]),
    ];
    a.text("II", [-1.15, 1.8, 0]);
    a.text("I", [1.15, 1.8, 0]);
    const photon = a.ball(0.12, C.gold, [-1.15, 2.5, 0]),
      electron = a.ball(0.07, C.blue, [-1, 1.5, 0]);
    a.drag(photon, "y", () => a.setValue(v() ? 0 : 1));
    const oxygen = a.group("oxygen-from-water", [-1.3, 0.32, 0]);
    a.ball(0.1, C.red, [-0.12, 0, 0], oxygen);
    a.ball(0.1, C.red, [0.12, 0, 0], oxygen);
    a.text("H₂O → O₂", [-1.1, 0.1, 0], 0.14);
    a.text("ATP · NADPH", [1.2, 2.3, 0], 0.16);
    u.push(() => {
      photon.position.y = 2.5 - v() * 0.8;
      oxygen.visible = v() > 0;
      electron.position.x = -1 + s.phase * 2;
      electron.visible = v() > 0;
      sites.forEach((o) => o.scale.setScalar(1 + v() * 0.18));
    });
    f.push(() => {});
    a.readout = () =>
      v() > 0
        ? "Có ánh sáng: mô hình theo dấu dòng electron và các chất mang năng lượng."
        : "Tăng ánh sáng hoặc chạm photon để mở phản ứng ánh sáng minh họa.";
  } else if (kind === "calvin") {
    const points = [
      [-1.2, 1.7, 0],
      [1.2, 1.7, 0],
      [0, 0.45, 0.1],
    ];
    points.forEach((p, i) => {
      const g = a.group(`calvin-step-${i}`, p);
      a.ball(0.28, [C.green, C.gold, C.blue][i], [0, 0, 0], g);
      a.text(spec.choices[i].label, [0, 0.5, 0], 0.15, g);
      a.pick(g, String(i));
      const q = points[(i + 1) % 3];
      a.arrow(p, q, C.gray);
      u.push(() => {
        g.scale.setScalar(selected(s, i) ? 1.15 : 1);
      });
    });
    const product = a.group("three-carbon-product", [1.4, 0.35, 0.2]);
    for (let i = 0; i < 3; i++) a.ball(0.09, C.ink, [i * 0.2, 0, 0], product);
    u.push(() => {
      product.visible = s.step >= 2;
    });
    a.readout = () =>
      `${s.step}/3 chặng; đường 3 carbon là một đầu ra dùng tổng hợp chất hữu cơ.`;
  } else if (kind === "oxygen-tracer") {
    const water = waterMolecule(a, [-1.2, 1.15, 0]);
    const carbon = a.group("carbon-dioxide", [1.2, 1.15, 0]);
    a.ball(0.15, C.ink, [0, 0, 0], carbon);
    for (const x of [-0.4, 0.4]) {
      a.ball(0.18, C.gray, [x, 0, 0], carbon);
      a.rod([0, 0, 0], [x, 0, 0], 0.035, C.gray, carbon);
    }
    a.pick(water.group, "0");
    a.pick(carbon, "1");
    a.text("Nước", [-1.2, 2.1, 0]);
    a.text("CO₂", [1.2, 2.1, 0]);
    const out = a.group("released-oxygen", [0, 0.45, 0.5]);
    a.ball(0.13, C.red, [-0.13, 0, 0], out);
    a.ball(0.13, C.red, [0.13, 0, 0], out);
    a.text("O₂", [0, -0.25, 0], 0.16, out);
    u.push(() => {
      out.visible = s.correct;
    });
    a.readout = () =>
      s.correct
        ? "Đúng: oxygen giải phóng thành O₂ có nguồn gốc từ nước."
        : "Theo dấu nguồn oxygen; không chỉ đếm nguyên tố có trong chất nào.";
  } else if (kind === "heart-route") {
    const p = [
      [-0.65, 1.6, 0],
      [-0.65, 0.55, 0],
      [-1.65, 2.4, 0],
      [0.65, 1.6, 0],
      [0.65, 0.55, 0],
      [1.65, 2.4, 0],
    ];
    p.forEach((pos, i) => {
      const chamber = a.ball(0.23, i < 2 ? C.blue : C.red, pos);
      a.text(spec.choices[i].label, [pos[0], pos[1] + 0.35, pos[2]], 0.14);
      a.pick(chamber, String(i));
      u.push(() => chamber.scale.setScalar(selected(s, i) ? 1.2 : 1));
      if (i < 5) a.arrow(pos, p[i + 1], C.gray);
    });
    a.arrow(p[5], p[0], C.gray);
    a.flow([...p, p[0]], C.gold, () => s.running || s.impulse > 0);
    a.readout = () =>
      `${s.step}/6 chặng: tim phải → phổi → tim trái → cơ thể → tim phải.`;
  } else if (kind === "valve") {
    a.mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 2.7, 28, 1, true),
      C.gray,
      [0, 1.2, 0],
      root,
      0.15,
    ).rotation.z = Math.PI / 2;
    const leaflets = [];
    for (const sign of [-1, 1]) {
      const hinge = a.group("valve-leaflet", [0, 1.2 + sign * 0.45, 0]);
      a.box(0.07, 0.45, 0.7, C.cream, [0, -sign * 0.2, 0], hinge);
      leaflets.push({ hinge, sign });
    }
    const particle = a.ball(0.1, C.red, [-1, 1.2, 0]);
    a.drag(leaflets[0].hinge, "x", () => a.setValue(-v()));
    u.push(() => {
      const open = v() > 0;
      leaflets.forEach(({ hinge, sign }) => {
        hinge.rotation.z = open ? -sign * 0.9 : 0;
      });
      particle.position.x = open
        ? -1 + s.phase * 2
        : Math.max(0.35, 1 - s.phase * 1.2);
    });
    f.push(() => {});
    a.readout = () =>
      v() > 0
        ? "Chênh áp thuận mở van; hạt minh họa đi theo chiều thuận."
        : "Chênh áp ngược đóng van; dòng ngược bị hạn chế.";
  } else if (kind === "double-circuit") {
    const pts = [
        [-0.4, 1.2, 0],
        [-1.5, 2.1, 0],
        [0.4, 1.2, 0],
        [1.5, 0.4, 0],
        [-0.4, 1.2, 0],
      ],
      track = path(a, pts, C.purple),
      p = a.ball(0.12, C.red, [0, 0, 0]);
    a.text("Phổi", [-1.5, 2.55, 0]);
    a.text("Cơ thể", [1.4, 0.15, 0]);
    a.text("Tim", [0, 1.8, 0]);
    a.drag(p, "x", () => a.setValue(Math.min(1, v() + 0.25)));
    u.push(() => p.position.copy(track.curve.getPoint(Math.min(0.999, v()))));
    a.readout = () =>
      `Vị trí theo tuyến ${v().toFixed(2)}; hai vòng phổi và hệ thống mắc nối tiếp.`;
  } else if (kind === "cardiac-phases") {
    const chambers = [];
    a.box(.07,1.6,.5,C.cream,[0,1.3,0]);
    const chamberNames = ["Tâm nhĩ phải", "Tâm nhĩ trái", "Tâm thất phải", "Tâm thất trái"];
    for (let i = 0; i < 4; i++) {
      const x = i % 2 ? 0.65 : -0.65,
        y = i < 2 ? 1.8 : 0.75;
      chambers.push(
        a.ball(i < 2 ? 0.29 : 0.4, i % 2 ? C.red : C.blue, [x, y, 0]),
      );
      const chamber = chambers[i];
      chamber.name = `cardiac-chamber-${i}`;
      a.text(["Nhĩ P", "Nhĩ T", "Thất P", "Thất T"][i], [0,.04,.35], .1, chamber);
      a.ctx.pick(chamber, () => a.ctx.info(chamberNames[i], i < 2 ? "Buồng nhận máu trở về tim, phía trên van nhĩ–thất trong sơ đồ." : "Buồng tống máu ra động mạch. Theo dõi trạng thái van khi đổi pha của chu kỳ tim."));
    }
    a.text("Nhĩ", [-1.4, 1.8, 0]);
    a.text("Thất", [-1.4, 0.75, 0]);
    const valves = [
      a.box(0.45, 0.06, 0.4, C.gold, [-0.65, 1.3, 0]),
      a.box(0.45, 0.06, 0.4, C.gold, [0.65, 1.3, 0]),
    ];
    const semilunar = [-0.65, 0.65].map((x) => {
      a.rod([x, 0.9, -0.3], [x, 2.5, -0.3], 0.06, C.cream);
      return a.box(0.38, 0.05, 0.34, C.gold, [x, 2.48, -0.3]);
    });
    for (const x of [-.65,.65]) {
      a.rod([x,1.65,0],[x,.85,0],.07,x<0?C.blue:C.red);
      a.flow([[x,1.65,.1],[x,1.25,.1],[x,.8,.1]], x<0?C.blue:C.red, () => Number(s.choice)!==1);
      a.flow([[x,.85,-.3],[x,1.7,-.3],[x,2.5,-.3]], x<0?C.blue:C.red, () => Number(s.choice)===1);
    }
    u.push(() => {
      const phase = Number(s.choice);
      chambers.forEach((o, i) =>
        o.scale.setScalar(
          (phase === 0 && i < 2) || (phase === 1 && i >= 2) ? 0.78 : 1,
        ),
      );
      valves.forEach((o) => {
        o.rotation.z = phase === 1 ? 0 : 0.8;
      });
      semilunar.forEach((o) => {
        o.rotation.z = phase === 1 ? 0.8 : 0;
      });
    });
    a.readout = () =>
      [
        "Nhĩ co: van nhĩ–thất mở trong sơ đồ.",
        "Thất co tống máu: van nhĩ–thất đóng; van bán nguyệt mở trong sơ đồ.",
        "Giãn chung và đổ đầy: các buồng giãn; van nhĩ–thất mở khi áp suất cho phép.",
      ][Number(s.choice)];
  } else if (kind === "vessel-quiz") {
    [C.red, C.blue, C.red].forEach((color, i) => {
      const tube = a.cylinder(0.22, 1.45, color, [(i - 1) * 1.25, 1.1, 0]);
      a.arrow(
        [(i - 1) * 1.25, i === 2 ? 1.7 : 0.5, 0.3],
        [(i - 1) * 1.25, i === 2 ? 0.5 : 1.7, 0.3],
        C.gold,
      );
      a.text(spec.choices[i].label, [(i - 1) * 1.25, 2.15, 0], 0.14);
      a.pick(tube, String(i));
    });
    a.readout = () =>
      "Động mạch: rời tim. Tĩnh mạch: về tim. Màu chỉ mã hóa mức oxygen.";
  } else if (kind === "airway") {
    const nodes = [
      [0, 2.35, 0],
      [0, 1.7, 0],
      [-0.75, 1.1, 0],
      [-1.2, 0.55, 0],
    ];
    a.rod(nodes[0], nodes[1], 0.13, C.cream);
    a.rod(nodes[1], [-0.75, 1.1, 0], 0.09, C.cream);
    a.rod(nodes[1], [0.75, 1.1, 0], 0.09, C.cream);
    for (const sign of [-1, 1])
      for (const offset of [0, 0.5]) {
        a.rod(
          [sign * 0.75, 1.1, 0],
          [sign * (0.95 + offset), 0.55, 0],
          0.05,
          C.cream,
        );
        for (let i = 0; i < 3; i++)
          a.ball(0.14, C.red, [
            sign * (0.95 + offset) + Math.cos(i * 2.1) * 0.13,
            0.5 + Math.sin(i * 2.1) * 0.12,
            0,
          ]);
      }
    nodes.forEach((pos, i) => {
      const marker = a.ball(0.105, C.blue, pos);
      a.pick(marker, String(i));
      a.text(spec.choices[i].label, [pos[0] + 0.65, pos[1], 0.2], 0.14);
    });
    const tracker = a.ball(0.07, C.blue, nodes[0]);
    a.flow(nodes, C.blue, () => s.running || s.impulse > 0);
    u.push(() => tracker.position.set(...nodes[Math.min(3, s.step)]));
    a.readout = () =>
      `${s.step}/4 chặng: đường dẫn khí phân nhánh trước vùng trao đổi.`;
  } else if (kind === "diaphragm") {
    a.box(3, .1, 1.8, C.gray, [0, .05, 0]);
    a.mesh(
      new THREE.SphereGeometry(1.25, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2),
      C.gray,
      [0, 0.4, 0],
      root,
      0.15,
    );
    const balloons = [
      a.ball(0.4, C.red, [-0.47, 1.1, 0], root, 0.6),
      a.ball(0.4, C.red, [0.47, 1.1, 0], root, 0.6),
    ];
    a.rod([0, 2.4, 0], [0, 1.6, 0], 0.07, C.cream);
    for (const x of [-0.47, 0.47])
      a.rod([0, 1.6, 0], [x, 1.35, 0], 0.06, C.cream);
    const diaphragm = a.cylinder(1.22, 0.06, C.gold, [0, 0.35, 0]);
    diaphragm.name = "breathing-diaphragm";
    balloons.forEach((balloon, i) => balloon.name = `breathing-lung-${i}`);
    a.drag(diaphragm, "y-down", () => a.setValue(v() < 0.5 ? 1 : 0));
    u.push(() => {
      diaphragm.position.y = 0.35 - v() * 0.25;
      balloons.forEach((o) => {
        o.scale.setScalar(0.65 + v() * 0.4);
      });
    });
    a.readout = () =>
      "Kéo màng xuống → thể tích khoang tăng → bóng phổi nở trong mô hình bình chuông.";
  } else if (kind === "alveolar-diffusion") {
    a.box(1.7, 1.6, 0.9, C.blue, [-0.95, 1.2, 0], root, 0.12);
    a.box(1.7, 1.6, 0.9, C.red, [0.95, 1.2, 0], root, 0.12);
    a.box(0.05, 1.8, 1, C.cream, [0, 1.2, 0]);
    a.text("Phế nang", [-1.05, 2.4, 0]);
    a.text("Mao mạch", [1.05, 2.4, 0]);
    const oxygen = a.ball(0.09, C.red, [-1, 1.5, 0.1]),
      co2 = a.ball(0.1, C.gray, [1, 0.8, 0.1]);
    const draw = () => {
      oxygen.position.x = -1.5 + s.phase * 3;
      co2.position.x = 1.5 - s.phase * 3;
      oxygen.scale.setScalar(s.choice === "0" ? 1.3 : 0.75);
      co2.scale.setScalar(s.choice === "1" ? 1.3 : 0.75);
    };
    u.push(draw);
    f.push(draw);
    a.readout = () =>
      s.choice === "0"
        ? "O₂: phế nang → máu, theo chênh lệch áp suất riêng phần."
        : "CO₂: máu → phế nang, theo chênh lệch áp suất riêng phần.";
  } else if (kind === "alveolar-area") {
    const sacs = [];
    for (let i = 0; i < 8; i++) {
      const pos = [((i % 4) - 1.5) * 0.7, 0.7 + Math.floor(i / 4) * 0.8, 0];
      const sac = a.ball(0.29, C.red, pos, root, 0.55);
      const branch = a.rod([0, 2.4, 0], pos, 0.025, C.cream);
      sacs.push({ sac, branch });
    }
    const handle = a.ball(0.15, C.gold, [1.65, 2.35, 0]);
    a.drag(handle, "x", () => a.setValue(Math.min(8, v() + 1)));
    u.push(() =>
      sacs.forEach(({ sac, branch }, i) => {
        sac.visible = branch.visible = i < Math.round(v());
      }),
    );
    a.readout = () =>
      `${Math.round(v())} túi cùng bán kính → tổng diện tích cầu minh họa ${Math.round(v())}× một túi.`;
  } else if (kind === "breathing-quiz") {
    const air = a.group("ventilation", [-1.1, 1.2, 0]);
    a.rod([0, -0.6, 0], [0, 0.7, 0], 0.15, C.cream, air);
    a.arrow([0, 0.6, 0.2], [0, -0.5, 0.2], C.blue, air);
    a.pick(air, "0");
    a.text("A", [-1.1, 2.3, 0]);
    const exchange = a.group("gas-diffusion", [1.1, 1.2, 0]);
    a.box(0.04, 1.2, 0.6, C.cream, [0, 0, 0], exchange);
    a.ball(0.1, C.red, [-0.4, 0, 0], exchange);
    a.arrow([-0.5, 0, 0.1], [0.5, 0, 0.1], C.red, exchange);
    a.pick(exchange, "1");
    a.text("B", [1.1, 2.3, 0]);
    a.readout = () =>
      "A: khí đi dọc đường dẫn. B: phân tử khí vượt qua màng trao đổi.";
  } else throw new Error(`Chưa có mô hình Sinh học: ${kind}`);
}
