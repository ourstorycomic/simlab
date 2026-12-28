/** Camera ownership belongs to the reader once OrbitControls receives input. */
export function installReaderFreelook(stage) {
  let manual = false, changingPage = 0, explicit = 0;
  const cancelMotion = () => {
    if (stage.camTween) stage.tweens.delete(stage.camTween);
    stage.camTween = null;
    clearTimeout(stage.fitTimer);
  };
  stage.controls.addEventListener("start", () => {manual = true; cancelMotion();});
  const move = stage.moveCamera.bind(stage);
  stage.moveCamera = (...args) => {
    if (!explicit && (manual || changingPage)) return;
    return move(...args);
  };
  const setView = stage.setView.bind(stage);
  stage.setView = (...args) => {
    if (!explicit && (manual || changingPage)) return;
    return setView(...args);
  };
  stage.requestReaderView = (...args) => {
    manual = false; cancelMotion(); explicit++;
    try {return stage.setView(...args);} finally {explicit--;}
  };
  const show = stage.showPage.bind(stage);
  stage.showPage = (...args) => {
    const turning = stage.isOpen && !!stage.ctx;
    if (turning) {manual = true; changingPage++; cancelMotion();}
    try {return show(...args);} finally {if (turning) changingPage--;}
  };
  const refit = stage.refitSoon?.bind(stage);
  stage.refitSoon = (...args) => {if (!manual && !changingPage) return refit?.(...args);};
  // The original standalone view buttons are intentional camera commands.
  window.addEventListener("click", event => {
    if (event.target.closest?.("#btn-view-book,#btn-view-model,#btn-view-text")) {
      manual = false; cancelMotion();
    }
  }, true);
  return {get manual() {return manual;}};
}
