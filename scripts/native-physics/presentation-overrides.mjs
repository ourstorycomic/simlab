// Presentation-only changes in the mounted copy. Source notices and the
// supplied archive are kept separately; scientific content stays unchanged.
export function readerPresentationOverride(file, source) {
  const replacements = file === "js/main.js"
    ? [["document.title = `${P.title} · SuperBook`;", "document.title = `${P.title} · SimLab`;"]]
    : file === "js/tour.js"
      ? [["Chào mừng bạn đến với SuperBook! 👋", "Khám phá sách tương tác SimLab"]]
      : file === "js/engine/stage.js"
        ? [["g.fillText('SuperBook', W / 2, 172);", "g.fillText('SimLab', W / 2, 172);"],
          ["g.measureText('SuperBook').width", "g.measureText('SimLab').width"]]
        : [];
  for (const [from, to] of replacements) {
    if (source.split(from).length !== 2)
      throw new Error(`Reader presentation patch no longer matches ${file}`);
    source = source.replace(from, to);
  }
  return source;
}
