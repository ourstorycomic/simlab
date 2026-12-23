// Explicit SimLab timing changes; the supplied reference archive is never edited.
export function physicsTimingOverride(file, source) {
  const replace = (from, to, count = 1) => {
    if (source.split(from).length - 1 !== count)
      throw new Error(
        `Physics timing patch no longer matches ${file}: ${from}`,
      );
    source = source.replaceAll(from, to);
  };
  if (file === "js/mon/vat-li/nhiet-d.js") {
    replace("const rate = 28;", "const rate = 1;");
    replace("pause = 0.75;", "pause = 0;");
    replace("Đun (tua nhanh ×28)", "Đun", 2);
    replace(
      "Mô hình chạy tua nhanh khoảng 28 lần.",
      "Mô hình chạy theo thời gian thực: 1 giây mô phỏng ứng với 1 giây quan sát.",
    );
    replace(
      "await ctx.tween(8000, (k) => {\n      st.time = DE18.t * k;",
      "await ctx.tween(DE18.t * 1000, (k) => {\n      st.time = DE18.t * k;",
    );
  }
  if (file === "js/mon/vat-li/nhiet-c.js") {
    replace("s (tua nhanh). Đọc oát kế", "s theo thời gian thực. Đọc oát kế");
    replace(
      "await ctx.tween(7600, (k) => {\n        st.time = DE16.t * k;",
      "await ctx.tween(DE16.t * 1000, (k) => {\n        st.time = DE16.t * k;",
    );
  }
  return source;
}
