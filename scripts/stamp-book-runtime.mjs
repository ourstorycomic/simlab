import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = new URL("../", import.meta.url), base = new URL("public/native-physics-book/", root);
async function files(directory, prefix = "") {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) result.push(...await files(new URL(`${entry.name}/`, directory), `${prefix}${entry.name}/`));
    else if (/\.(?:m?js|css|json)$/.test(entry.name) && entry.name !== "UPSTREAM.json") result.push(prefix + entry.name);
  }
  return result;
}
export async function stampBookRuntime() {
  const hash = createHash("sha256");
  for (const file of (await files(base)).sort()) {
    hash.update(file); hash.update("\0");
    hash.update((await readFile(new URL(file, base), "utf8")).replace(/^\uFEFF/, "").replaceAll("\r\n", "\n"));
  }
  const version = hash.digest("hex").slice(0, 12);
  const shellPath = new URL("index.html", base);
  const shell = await readFile(shellPath, "utf8");
  const updated = shell.replace(/<script type="importmap">([\s\S]*?)<\/script>/, (_all, raw) => {
    const map = JSON.parse(raw);
    for (const key of Object.keys(map.imports)) map.imports[key] = map.imports[key]
      .replace(/\/native-physics-book\/(?:runtime\/[a-f0-9]{12}(?:-\d+)?\/)?/, `/native-physics-book/runtime/${version}/`);
    return `<script type="importmap">${JSON.stringify(map)}</script>`;
  });
  await writeFile(shellPath, updated);
  await writeFile(new URL("src/data/native-book-runtime.json", root), JSON.stringify({ version }, null, 2) + "\n");
  console.log(`Stamped book module graph: ${version}`);
  return version;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await stampBookRuntime();
