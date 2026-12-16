import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { build } from "vite";
import { parseAst } from "rollup/parseAst";
import react from "@vitejs/plugin-react";
import { pagesIllustrations } from "../vite.config.mjs";
import { speciesPreview } from "../pages-species/preview.mjs";
import { bilingualReview } from "./review/preview.mjs";
import { edition } from "./edition.mjs";

const english = process.argv.includes("--english");
const folder = english ? "en" : "nowy";
// Compile out production storage keys and workshop URLs in both previews.
const previewFlags = { __CHMURNIK_RELEASE__: "false" };
const locale = english ? (await import("../pages-en/locale.mjs")).englishPreview() : null;
const dist = resolve("dist");
const base = "/chmurnik/";
assert((await readFile(resolve(dist, "index.html"), "utf8")).includes('src="/chmurnik/assets/'),
  "Build the Pages site before the independent edition.");
const { output } = await build({
  configFile: false,
  envFile: false,
  base,
  mode: "nowy",
  define: { ...previewFlags, __SPECIES_EN__: JSON.stringify(english) },
  plugins: [speciesPreview(english), bilingualReview(english), edition(), pagesIllustrations(), react(), locale],
  resolve: { alias: {
    "@capacitor/core": resolve("pages-nowy/web.js"),
    "@capacitor/camera": resolve("pages-nowy/web.js"),
  } },
  build: {
    copyPublicDir: false,
    write: false,
    reportCompressedSize: false,
    rollupOptions: {
      input: [resolve("pages-nowy/index.html"), resolve("pages-nowy/pogoda.html")],
      output: {
        entryFileNames: folder + "/ui/[name]-[hash].js",
        chunkFileNames: folder + "/ui/[name]-[hash].js",
        assetFileNames(asset) {
          const mask = "[name]-[hash][extname]";
          const belongsTo = folder => asset.originalFileNames.some(name => name.includes(folder));
          if (asset.names[0]?.endsWith(".css")) return folder + "/ui/" + mask;
          if (belongsTo("pages-nowy/art/") || belongsTo("pages-species/art/")) return "nowy/ui/" + mask;
          if (belongsTo("pages-proby/teren/art/")) return "proby/ui/" + mask;
          if (asset.names[0]?.endsWith(".woff2")) return "pogoda-preview/assets/" + mask;
          return "assets/" + mask;
        },
        manualChunks(id) {
          if (id.includes("node_modules/@phosphor-icons/")) return "symbols";
          if (id.includes("node_modules/")) return "runtime";
          if (id.includes("/src/data/")) return "knowledge";
        },
      },
    },
  },
});

// Minification can move a getter before a comma or a semicolon. Count
// actual references, without counting the privacy notice's plain text.
function storageReferences(code) {
  const found = [];
  const storage = /^(localStorage|sessionStorage|indexedDB)$/;
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (node.type === "Identifier" && storage.test(node.name)) found.push(node.name);
    if (node.type === "MemberExpression" && node.computed && node.property.type === "Literal"
      && storage.test(node.property.value)) found.push(node.property.value);
    for (const child of Object.values(node)) if (typeof child === "object") visit(child);
  }
  if (/localStorage|sessionStorage|indexedDB/.test(code)) visit(parseAst(code));
  return found;
}

const additions = new Map(), common = new Set(), storage = [];
for (const part of output) {
  const name = part.fileName.replace(/^pages-nowy\//, folder + "/");
  if (name.startsWith(folder + "/")) {
    if (part.type === "chunk") {
      assert(!Object.keys(part.modules).some(id => id.includes("/node_modules/@capacitor/")));
      assert(!/getUserMedia|\bcaches\.|\.serviceWorker\.register\(/.test(part.code), name);
      assert(!part.code.includes("pogoda-preview/index.html"), name);
      assert(!/chmurnik:(?:language|reader-once):v1/.test(part.code), name);
      assert(!/\bpreview(?:Local|Session|Changes|DB)\b/.test(part.code), "Unbound storage in " + name);
      const accesses = storageReferences(part.code);
      if (accesses.length) {
        assert(Object.hasOwn(part.modules, resolve("pages-nowy/vault.js")), "Storage outside the vault: " + name);
        storage.push(...accesses);
      }
    }
    additions.set(name, part.type === "chunk" ? part.code : part.source);
  } else {
    assert(part.type === "asset" && /^(?:assets|nowy\/ui|proby\/ui|pogoda-preview\/assets)\//.test(name), name);
    assert((await readFile(resolve(dist, name))).equals(Buffer.from(part.source)),
      "Cannot share a non-identical asset: " + name);
    common.add(name);
  }
}
assert(additions.has(folder + "/index.html") && additions.has(folder + "/pogoda.html"));
assert.equal([...additions.keys()].filter(file => file.endsWith(".webp")).length, english ? 0 : 20);
if (english) {
  const bundle = [...additions].filter(([name]) => name.endsWith(".js")).map(([,code]) => code).join("\n");
  for (const needle of ["chmurnik:en:v1:", "en/offline.js", "en/pogoda.html", "Search Chmurnik", "Threads or a veil?"])
    assert(bundle.includes(needle), "Missing English preview binding: " + needle);
  assert(!/chmurnik:nowy:|nowy\/(?:offline\.js|pogoda\.html)|speechSynthesis/.test(bundle));
  for (const name of ["en/index.html", "en/pogoda.html"]) {
    assert.match(String(additions.get(name)), /<html lang="en">/);
    assert.match(String(additions.get(name)), /src="\/chmurnik\/en\/ui\//);
  }
}
assert.deepEqual(storage.sort(), ["indexedDB", "localStorage", "sessionStorage"]);

// Only an explicit Atlas download installs this edition offline. Enumerate
// packaged, public resources; never cache journal photos, URLs or API replies.
const digest = data => createHash("sha256").update(data).digest("base64");
const worker = (await readFile("pages-nowy/offline.js", "utf8")).replace("nowy-chmurnik:", folder + "-chmurnik:");
const manifest = {};
let download = 0;
for (const prefix of ["assets/", "fonts/", "pogoda-preview/"]) {
  const files = await readdir(resolve(dist, prefix), { recursive: true });
  for (const file of files) {
    // The full-size decorative PNGs of the old landing page are not in use.
    if (prefix === "assets/" && /^(?:[\w-]+-still-life|hero-atlas-swiatla)\.png$/.test(file)) continue;
    if (/\.(?:jpg|webp|avif|png|woff2|svg)$/.test(file)) common.add(prefix + file);
  }
}
common.add("brand/chmurnik-wordmark.png");
common.add("icons/icon-192.png");
for (const name of [...common, ...additions.keys()].sort()) {
  const bytes = additions.get(name) || await readFile(resolve(dist, name));
  manifest[base + name] = "sha256-" + digest(bytes);
  download += Buffer.byteLength(bytes);
}
const encoded = JSON.stringify(manifest);
assert(!encoded.includes("/assetySM/") && !encoded.includes("/premiera/"));
assert.equal(Object.keys(manifest).filter(path => path.includes("/assets/clouds/") && path.endsWith(".jpg")).length, 30);
assert(download < 46_000_000, "Review the offline download size and label");
console.log("Optional offline inventory:", Object.keys(manifest).length, "files,", download, "bytes.");
additions.set(folder + "/offline.js", worker
  .replace("/* PREVIEW_ASSETS */ {}", encoded)
  .replace("__REVISION__", digest(worker + encoded).slice(0, 20)));

let total = 0;
for (const [file, body] of additions) {
  const path = resolve(dist, file);
  assert(path.startsWith(resolve(dist, folder) + "/"), path);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, body);
  total += Buffer.byteLength(body);
}
assert(total < 10_000_000, "Keep margin for the complete Pages site.");
console.log("Added", additions.size, "files under /chmurnik/" + folder + "/ only:", total, "bytes.");

// Optional entry address for people who want a remembered language. The
// archive at /chmurnik/ and both direct links retain their original meaning.
if (english) {
  // Use the same Rollup constant folding as the readers. The launcher
  // should not even ship an unused branch for the production preference.
  const { output: launcher } = await build({
    configFile: false, envFile: false, define: previewFlags,
    build: {
      write: false, copyPublicDir: false, target: "es2020",
      rollupOptions: { input: resolve("pages-nowy/review/start.js"), output: { format: "iife" } },
    },
  });
  assert.equal(launcher.length, 1);
  const script = launcher[0].code;
  assert(script.includes("chmurnik:pages:language:v1") && !/reader-once|sessionStorage|fetch\(|indexedDB/.test(script));
  assert(!script.includes("chmurnik:language:v1"));
  const name = "language-" + createHash("sha256").update(script).digest("hex").slice(0,12) + ".js";
  const html = (await readFile("pages-nowy/review/start.html", "utf8")).replace("__START__", name);
  const path = resolve(dist, "start");
  await mkdir(path, { recursive: true });
  await writeFile(resolve(path, name), script);
  await writeFile(resolve(path, "index.html"), html);
  console.log("Added the optional language entry at /chmurnik/start/.");
}
