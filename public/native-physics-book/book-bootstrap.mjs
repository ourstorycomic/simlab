export function moduleLoadFailure(error) {
  return error?.code === "BOOK_BOOT_TIMEOUT" || /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|failed to load module script/i.test(String(error?.message || error));
}

export function recoveryUrl(href, error) {
  const url = new URL(href);
  if (!moduleLoadFailure(error) || url.searchParams.get("bootRetry") === "1") return null;
  // A new path gives the entire relative ESM graph new module-map identities,
  // including a dependency that the browser cached as a failed import.
  url.pathname = url.pathname.replace(/\/runtime\/([a-f0-9]{12})(?:-\d+)?\//, "/runtime/$1-1/");
  url.searchParams.set("bootRetry", "1");
  return url.href;
}

export async function bootBook({ href, load, navigate, loading, failure, timeoutMs = 30000 }) {
  let timer;
  try {
    await Promise.race([
      load(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(Object.assign(new Error("Book startup timed out"), { code: "BOOK_BOOT_TIMEOUT" })), timeoutMs);
      }),
    ]);
    return "ready";
  } catch (error) {
    const next = recoveryUrl(href, error);
    if (next) {
      loading?.("Đang kết nối lại để mở sách…");
      navigate(next);
      return "retry";
    }
    failure(error, moduleLoadFailure(error));
    return "error";
  } finally { clearTimeout(timer); }
}

if (typeof window !== "undefined" && typeof document !== "undefined") {
  void bootBook({
    href: location.href,
    load: () => import("./native-reader.mjs"),
    navigate: href => location.replace(href),
    loading: text => { const node = document.querySelector("#native-loading"); if (node) node.textContent = text; },
    failure(error, network) {
      console.error("SimLab book startup failed", error);
      const loading = document.querySelector("#native-loading"), panel = document.querySelector("#native-error");
      if (loading) loading.hidden = true;
      if (panel) {
        panel.hidden = false;
        panel.querySelector("p").textContent = network
          ? "Kết nối bị gián đoạn khi mở sách. Bấm Thử lại để kết nối lại, hoặc tiếp tục với bản đọc rõ."
          : "Sách chưa khởi động được. Bấm Thử lại hoặc mở bản đọc rõ để tiếp tục học.";
        const subject = new URLSearchParams(location.search).get("subject");
        panel.querySelector("a").href = `/books/${["chemistry", "biology"].includes(subject) ? subject : "physics"}?view=flat`;
      }
      if (parent !== window) parent.postMessage({ channel: "simlab-native-physics", type: "error" }, location.origin);
    },
  });
}
