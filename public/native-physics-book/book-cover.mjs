import * as THREE from "three";

export const COVER_TITLES = {
  physics: "Vật lí",
  chemistry: "Hóa học",
  biology: "Sinh học",
};
const palette = {
  physics: ["#244c76", "#93b9cb"],
  chemistry: ["#904936", "#ddaf80"],
  biology: ["#285f4a", "#abd0a5"],
};

/** Original SimLab cover artwork. Attribution remains in the reader credits. */
export function simlabCoverCanvas(subject) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1355;
  const g = canvas.getContext("2d"),
    [ink, accent] = palette[subject] || palette.physics;
  g.fillStyle = ink;
  g.fillRect(0, 0, 1024, 1355);
  g.fillStyle = "#00000018";
  g.fillRect(0, 0, 38, 1355);
  g.strokeStyle = "#ffffff30";
  g.lineWidth = 2;
  g.strokeRect(66, 66, 892, 1223);
  g.fillStyle = "#f7f4e8";
  g.textAlign = "left";
  g.font = '700 61px "Be Vietnam Pro",sans-serif';
  g.fillText("simlab.", 100, 168);
  g.font = '500 19px "Be Vietnam Pro",sans-serif';
  g.fillStyle = accent;
  g.fillText("SÁCH TƯƠNG TÁC / THPT", 102, 219);
  g.fillStyle = "#fffbef";
  g.font = '700 116px "Be Vietnam Pro",sans-serif';
  g.fillText(COVER_TITLES[subject] || COVER_TITLES.physics, 96, 404);
  g.font = '400 26px "Be Vietnam Pro",sans-serif';
  g.fillStyle = accent;
  g.fillText(
    subject === "chemistry"
      ? "Đọc dấu hiệu, hiểu bản chất"
      : subject === "biology"
        ? "Đi vào thế giới sống"
        : "Nhìn thấy quy luật",
    102,
    467,
  );
  g.save();
  g.translate(520, 822);
  g.strokeStyle = accent;
  g.lineWidth = 5;
  if (subject === "physics") {
    g.beginPath();
    g.moveTo(-270, -170);
    g.lineTo(260, -170);
    g.stroke();
    g.setLineDash([7, 12]);
    g.beginPath();
    g.arc(0, -165, 310, 0, Math.PI);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.moveTo(0, -170);
    g.lineTo(160, 107);
    g.stroke();
    g.fillStyle = "#dfbc76";
    g.beginPath();
    g.arc(160, 107, 40, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#ffffff50";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, -170);
    g.lineTo(0, 145);
    g.stroke();
  } else if (subject === "chemistry") {
    g.lineWidth = 18;
    for (const x of [-150, 150]) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(x, -125);
      g.stroke();
      g.fillStyle = "#f1ebda";
      g.beginPath();
      g.arc(x, -125, 54, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = "#c8795f";
    g.beginPath();
    g.arc(0, 0, 91, 0, Math.PI * 2);
    g.fill();
    g.font = '500 27px "Be Vietnam Pro",sans-serif';
    g.fillStyle = accent;
    g.textAlign = "center";
    g.fillText("H₂O · 104,5°", 0, 204);
  } else {
    g.fillStyle = "#aac699";
    g.beginPath();
    g.ellipse(0, 0, 260, 175, -0.2, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = "#e2efd6";
    g.lineWidth = 9;
    g.stroke();
    g.fillStyle = "#82729b";
    g.beginPath();
    g.arc(60, -10, 69, 0, Math.PI * 2);
    g.fill();
    for (const [x, y] of [
      [-145, -30],
      [-77, 98],
      [143, 75],
    ]) {
      g.fillStyle = "#477a56";
      g.beginPath();
      g.ellipse(x, y, 46, 22, -0.45, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  g.fillStyle = accent;
  g.fillRect(100, 1164, 824, 2);
  g.textAlign = "left";
  g.font = '500 23px "Be Vietnam Pro",sans-serif';
  g.fillText("ĐỌC · CHẠM · HIỂU", 100, 1224);
  g.textAlign = "right";
  g.fillText("SIMLAB EDUCATION", 922, 1224);
  return canvas;
}

export function applySimlabCover(stage, subject) {
  const art = stage.coverMesh.children.find(
    (object) =>
      object.isMesh &&
      object.geometry?.type === "PlaneGeometry" &&
      object.material?.map,
  );
  if (!art) throw new Error("Không tìm thấy mặt bìa sách.");
  const source = simlabCoverCanvas(subject),
    oriented = document.createElement("canvas");
  oriented.width = source.width;
  oriented.height = source.height;
  const g = oriented.getContext("2d");
  g.setTransform(-1, 0, 0, -1, oriented.width, oriented.height);
  g.drawImage(source, 0, 0);
  const texture = new THREE.CanvasTexture(oriented);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const material = art.material;
  const previous = new Set([
    material.map,
    material.metalnessMap,
    material.bumpMap,
  ]);
  for (const map of previous) map?.dispose();
  material.map = texture;
  material.metalnessMap = null;
  material.bumpMap = null;
  material.metalness = 0;
  material.roughness = 0.94;
  material.bumpScale = 0;
  material.needsUpdate = true;
  stage.coverMesh.userData.hoverLabel =
    "Chạm để mở sách " + (COVER_TITLES[subject] || COVER_TITLES.physics);
  return texture;
}
