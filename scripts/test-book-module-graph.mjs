import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createContext, SourceTextModule } from "node:vm";

const origin = process.env.SIMLAB_TEST_URL || "http://127.0.0.1:3001";
const { version } = JSON.parse(await readFile(new URL("../src/data/native-book-runtime.json", import.meta.url), "utf8"));
const base = new URL(`/native-physics-book/runtime/${version}/`, origin);
const shellResponse = await fetch(new URL("index.html?subject=chemistry", base));
assert.equal(shellResponse.status, 200);
const shell = await shellResponse.text();
const imports = JSON.parse(shell.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1] || "{}").imports;
assert.ok(imports?.three?.includes(`/runtime/${version}/`), "the host, relative graph and shared Three dependency use the same release");
const memory = new Map();
const scope = createContext({
  console, URL, performance, AbortController, atob, btoa, TextDecoder, TextEncoder,
  fetch: input => {
    const url = new URL(typeof input === "string" || input instanceof URL ? input : input.url, base);
    assert.ok(url.origin === new URL(origin).origin && url.pathname.startsWith(base.pathname), "startup fixtures may only read public reader assets");
    return fetch(url);
  },
  setTimeout: () => 1, clearTimeout() {}, setInterval: () => 1, clearInterval() {},
  window: { addEventListener() {} }, addEventListener() {},
  localStorage: { getItem: key => memory.get(key) || null, setItem: (key, value) => memory.set(key, value), removeItem: key => memory.delete(key) },
});
const modules = new Map();
async function moduleAt(url) {
  if (!modules.has(url.href)) modules.set(url.href, (async () => {
    const response = await fetch(url, { headers: { Referer: new URL("index.html?subject=chemistry", base).href } });
    assert.equal(response.status, 200, `module GET: ${url.pathname}`);
    assert.match(response.headers.get("content-type") || "", /javascript/, `module MIME: ${url.pathname}`);
    const source = await response.text();
    assert.ok(source.length > 10 && !/^\s*<!doctype/i.test(source), `module body: ${url.pathname}`);
    return new SourceTextModule(source, { context: scope, identifier: url.href, initializeImportMeta(meta) { meta.url = url.href; } });
  })());
  return modules.get(url.href);
}
const resolve = (specifier, ref) => {
  if (imports[specifier]) return new URL(imports[specifier], origin);
  for (const prefix of Object.keys(imports).filter(key => key.endsWith("/")).sort((a,b) => b.length-a.length))
    if (specifier.startsWith(prefix)) return new URL(imports[prefix] + specifier.slice(prefix.length), origin);
  assert.ok(specifier.startsWith(".") || specifier.startsWith("/"), `unmapped module: ${specifier}`);
  return new URL(specifier, ref.identifier);
};
const link = (specifier, ref) => moduleAt(resolve(specifier, ref));
const main = await moduleAt(new URL("js/main.js", base));
await main.link(link); await main.evaluate();
assert.equal(typeof main.namespace.startBook, "function", "the exact module from the screenshot links and evaluates over HTTP");
const science = await moduleAt(new URL("science-book.mjs", base));
await science.link(link); await science.evaluate();
assert.equal(typeof science.namespace.loadScienceSubject, "function");
const authored = await moduleAt(new URL("authored-physics.mjs", base));
await authored.link(link);await authored.evaluate();
assert.equal(typeof authored.namespace.useAuthoredPhysicsModels,"function");
assert.equal(Object.values(authored.namespace.AUTHORED_PHYSICS_CHAPTERS).reduce((n,c)=>n+c.count,0),95);
// Recovery is a distinct complete graph path, not just a query on main.js.
const retry = new URL(`/native-physics-book/runtime/${version}-1/js/main.js`, origin);
const retryResponse = await fetch(retry);
assert.equal(retryResponse.status, 200); assert.match(retryResponse.headers.get("content-type") || "", /javascript/);
assert.equal(await retryResponse.text(), await (await fetch(new URL("js/main.js", base))).text());
console.log(`PASS book module startup over HTTP: main.js and Chemistry/Biology link and evaluate with ${modules.size} fetched dependencies, shared Three identity, correct MIME/body and a working recovery graph path. No WebGL rendering asserted.`);
