import { readdir, readFile, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { physicsTimingOverride } from "./native-physics/physics-overrides.mjs";
import { readerPresentationOverride } from "./native-physics/presentation-overrides.mjs";

// Copy the user-supplied archive without modifying the reference directory.
const root = fileURLToPath(new URL("../", import.meta.url));
const source = path.join(root, "superbook3d-local");
const destination = path.join(root, "public/native-physics-book");
const mount = "/native-physics-book/";
const digest = (data) => createHash("sha256").update(data).digest("hex");
async function files(dir, prefix = "") {
  const result = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const relative = prefix + entry.name;
    if (entry.isDirectory())
      result.push(...(await files(path.join(dir, entry.name), relative + "/")));
    else result.push(relative);
  }
  return result;
}
const all = await files(source);
const shared = new Set([
  "main.js",
  "busy.js",
  "lock-page.js",
  "progress.js",
  "settings.js",
  "study-timer.js",
  "tour.js",
]);
const selected = all
  .filter(
    (file) =>
      file.startsWith("js/engine/") ||
      file.startsWith("js/shelf/") ||
      file.startsWith("js/mon/vat-li/") ||
      file === "js/account/api.js" ||
      (file.startsWith("js/") && shared.has(file.slice(3))) ||
      file.startsWith("vendor/") ||
      file.startsWith("fonts/") ||
      ["css/style.css", "css/shelf.css", "public-api-snapshot.json"].includes(
        file,
      ) ||
      file.startsWith("css/logo/") ||
      /^(LICENSE|NOTICE)/i.test(file),
  )
  .sort();
const entries = [];
async function save(file, data) {
  const target = path.join(destination, file);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, data);
}
for (const file of selected) {
  const original = await readFile(path.join(source, file));
  let bundled = original;
  if (/\.(js|css)$/.test(file)) {
    const text = original.toString("utf8");
    const relocated = text.replace(
      /(["'`(])\/(vendor|fonts|css)\//g,
      `$1${mount}$2/`,
    );
    const adjusted = readerPresentationOverride(file, physicsTimingOverride(file, relocated));
    if (text !== adjusted) bundled = Buffer.from(adjusted);
  }
  await save(file, bundled);
  entries.push({
    file,
    sourceSha256: digest(original),
    bundledSha256: digest(bundled),
    relocated: /(["'`(])\/(vendor|fonts|css)\//.test(original.toString("utf8")),
    ...(file === "js/mon/vat-li/nhiet-c.js" ||
    file === "js/mon/vat-li/nhiet-d.js"
      ? { adjustment: "SimLab realtime heating (1x)" }
      : {}),
    ...(["js/main.js", "js/tour.js", "js/engine/stage.js"].includes(file)
      ? { presentation: "SimLab page title, cover imprint and onboarding" }
      : {}),
  });
}
const originalHtml = await readFile(path.join(source, "index.html"), "utf8");
const html = originalHtml
  .replace(/<head>[\s\S]*?<\/head>/, `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sách tương tác 3D · SimLab</title>
  <meta name="description" content="Đọc sách, thao tác mô hình 3D và khám phá Vật lí, Hóa học, Sinh học trong SimLab.">
  <meta name="robots" content="noindex, follow">
  <meta name="theme-color" content="#1f3d5c">
  <link href="${mount}vendor/google-fonts.css" rel="stylesheet">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="fonts/sach-xua/sach-xua.css">
  <link rel="stylesheet" href="css/shelf.css">
  <link rel="icon" type="image/svg+xml" href="/icon.svg">
  <script type="importmap">{"imports":{"three":"${mount}vendor/three/build/three.module.js","three/addons/":"${mount}vendor/three/examples/jsm/"}}</script>
</head>`)
  .replace(
    /<noscript>[\s\S]*?<\/noscript>/,
    '<noscript><p>Sách Vật lí 3D cần JavaScript. <a href="/books">Về thư viện SimLab</a></p></noscript>',
  )
  .replaceAll("Tin học 3D", "Vật lí 3D")
  .replace(
    '<script type="module" src="js/app.js"></script>',
    '<script type="module" src="book-bootstrap.mjs"></script>',
  )
  .replace(
    "</head>",
    '<link rel="stylesheet" href="native-embed.css">\n<link rel="modulepreload" href="js/main.js">\n</head>',
  )
  .replace(
    '<body class="glass">',
    `<body class="simlab-reader">
  <div class="native-source"><a href="/books" target="_top">← Thư viện SimLab</a><span>Sách tương tác 3D</span></div>
  <div id="native-loading" class="native-loading" role="status">Đang mở sách tương tác…</div>
  <div id="native-error" class="native-error" role="alert" hidden><h1>Chưa mở được sách 3D</h1><p></p><button type="button" onclick="location.reload()">Thử lại</button><a href="/books/physics?view=flat" target="_top">Mở bản đọc phẳng</a></div>`,
  );
if (!html.includes('src="book-bootstrap.mjs"'))
  throw new Error("Original bootstrap was not found");
await save("index.html", html);
// The library renders its own covers; remove the obsolete static preview.
await rm(path.join(destination, "physics-cover.svg"), { force: true });

for (const file of [
  "book-bootstrap.mjs",
  "native-reader.mjs",
  "reader-storage.mjs",
  "native-embed.css",
  "simlab-scene.mjs",
  "page-drag.mjs",
  "reader-interactions.mjs",
  "reader-observations.mjs",
  "reader-view.mjs",
  "reader-freelook.mjs",
  "physics-design.mjs",
  "authored-kit.mjs",
  "page-apparatus.mjs",
  "authored-thermal.mjs",
  "authored-electric.mjs",
  "authored-waves.mjs",
  "authored-nuclear.mjs",
  "authored-physics.mjs",
  "authored-biology.mjs",
  "authored-vessel.mjs",
  "reader-autoplay.mjs",
  "reader-control-dock.mjs",
  "desk-decor.mjs",
  "science-activities.mjs",
  "activity-kit.mjs",
  "activity-shapes.mjs",
  "chemistry-activities.mjs",
  "biology-activities.mjs",
  "science-book.mjs",
  "science-models.mjs",
  "book-cover.mjs",
  "book-interactions.mjs",
  "model-manipulation.mjs",
  "model-motion.mjs",
  "model-support.mjs",
  "paper-content.mjs",
  "page-preview.mjs",
]) {
  await save(
    file,
    await readFile(path.join(root, "scripts/native-physics", file)),
  );
}
for (const file of [
  "loaders/GLTFLoader.js",
  "utils/BufferGeometryUtils.js",
  "meshopt_decoder.module.js",
  "MESHOPT-LICENSE.md",
  "LICENSE",
]) {
  await save(
    `vendor/science/${file}`,
    await readFile(path.join(root, "scripts/native-physics/vendor", file)),
  );
}
await save(
  "UPSTREAM-README.md",
  await readFile(path.join(source, "README.md")),
);
await save(
  "NOTICE.md",
  `# Physics book source\n\nThis module is the SuperBook3D Physics reader from the user-supplied superbook3d-local archive, retrieved 2026-12-23. Original source, chapter text, models, artwork and brand remain attributable to SuperBook3D (https://superbook3d.com/). Third-party dependency notices are retained in vendor/. This integration grants no new rights in that material.\n\nThe original engine, curved page turn, scenery and chapter models are preserved. Source provenance remains in the notice and manifest; the visible front cover is replaced at runtime with original SimLab artwork shared across Physics, Chemistry and Biology. SimLab adds a model selector, hover feedback and its authored Chemistry/Biology lessons. SimLab changes the three heating demonstrations to real time (1x); the two affected chapter modules are explicitly marked as timing overrides in UPSTREAM.json. Page titles and onboarding use SimLab presentation, with the original hashes retained in UPSTREAM.json. Asset root paths are relocated to /native-physics-book/; the bootstrap, account-local storage bridge and full-viewport host are SimLab integration code. No original account, payment or administration service is mounted. The archived free Physics access response is used unchanged, only after checking its subject, price and free status.\n`,
);
await save(
  "UPSTREAM.json",
  JSON.stringify(
    {
      source: "user-provided:superbook3d-local",
      upstream: "https://superbook3d.com/",
      retrievedAt: "2026-12-23",
      entries,
    },
    null,
    2,
  ) + "\n",
);
const metadata = JSON.parse(
  await readFile(path.join(source, "js/mon/vat-li/chapters.json"), "utf8"),
);
await mkdir(path.join(root, "src/data"), { recursive: true });
await writeFile(
  path.join(root, "src/data/native-physics-chapters.json"),
  JSON.stringify(metadata.chapters, null, 2) + "\n",
);
console.log(
  `Mounted original Physics reader: ${entries.length} upstream files, ${metadata.chapters.length} chapters, ${metadata.chapters.reduce((n, c) => n + c.pages.length, 0)} spreads.`,
);
await (await import("./stamp-book-runtime.mjs")).stampBookRuntime();
