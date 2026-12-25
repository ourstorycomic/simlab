import * as THREE from "three";
export const READER_VIEW_DEFAULTS = { zoom: 1, modelScale: 1.18, fontSize: 16 };
export function cleanReaderView(input) {
  const number = (name, min, max) =>
    typeof input?.[name] === "number" && Number.isFinite(input[name])
      ? THREE.MathUtils.clamp(input[name], min, max)
      : READER_VIEW_DEFAULTS[name];
  return {
    zoom: number("zoom", 0.85, 1.45),
    modelScale: number("modelScale", 0.85, 1.45),
    fontSize: number("fontSize", 14, 22),
  };
}
export function installReaderView(stage) {
  const settings = { ...READER_VIEW_DEFAULTS };
  stage.readerView = settings;
  const pose = stage.viewPose.bind(stage),
    setView = stage.setView.bind(stage);
  stage.viewPose = (name) => {
    let view = pose(name);
    if (name === "model" && stage.isOpen && typeof stage.fitContent === "function")
      view = stage.fitContent(view.pos, view.target);
    if (name !== "closed") {
      const offset = view.pos.clone().sub(view.target);
      view.pos.copy(view.target).add(offset.divideScalar(settings.zoom));
    }
    return view;
  };
  stage.setView = (...args) => {
    if (!stage.readerResizing) return setView(...args);
  };
  stage.uiReserve = () => {
    const wrap = stage.wrap.getBoundingClientRect(),
      controls = stage.ui.controls;
    const r =
      controls && !controls.hidden ? controls.getBoundingClientRect() : null;
    return {
      top: 12,
      bottom: r?.height && r.top < wrap.bottom ? Math.max(12, wrap.bottom - r.top + 8) : 12,
    };
  };
  const applyModel = () => {
    const g = stage.ctx?.group;
    if (!stage.ctx?.alive || !g?.userData.activityKind) return;
    g.scale.setScalar(settings.modelScale);
  };
  stage.frames.add(applyModel);
  const contentBox = stage.contentBox.bind(stage);
  stage.contentBox = () => {
    const box = contentBox();
    const g = stage.ctx?.group;
    if (g?.userData.activityKind) {
      g.updateWorldMatrix(true, true);
      const inverse = stage.bookRoot.matrixWorld.clone().invert(),
        bounds = new THREE.Box3();
      g.traverse((object) => {
        let visible = true;
        for (let p = object; p && p !== g.parent; p = p.parent)
          if (!p.visible || p.userData.readerSupport || p.userData.readerAnnotation || p.userData.noFit) visible = false;
        if (
          !visible ||
          !object.isMesh ||
          object.userData.noFit ||
          object.material?.opacity < 0.05
        )
          return;
        if (!object.geometry.boundingBox) object.geometry.computeBoundingBox();
        bounds.union(
          object.geometry.boundingBox
            .clone()
            .applyMatrix4(object.matrixWorld)
            .applyMatrix4(inverse),
        );
      });
      if (!bounds.isEmpty()) {
        // Inspect the teaching object rather than fitting the entire worktop.
        // The full-book view still frames both printed pages normally.
        bounds.max.y += 0.15;
        return bounds;
      }
    }
    return box;
  };
  stage.applyReaderView = (input) => {
    Object.assign(settings, cleanReaderView(input));
    applyModel();
    stage.leaf?.style.setProperty("font-size", `${settings.fontSize * 1.15}px`);
    if (stage.isOpen) stage.setView(stage.viewName, 220);
  };
  stage.finishReaderResize = () => {
    stage.readerResizing = false;
    stage.setView(stage.viewName, 180);
  };
  return settings;
}
