import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { pagesIllustrations } from "../vite.config.mjs";
import { edition } from "./edition.mjs";

const dist = resolve("dist");
const base = "/chmurnik/";
assert((await readFile(resolve(dist, "index.html"), "utf8")).includes('src="/chmurnik/assets/'),
  "Build the Pages site before the independent edition.");
const { output } = await build({
  configFile: false,
  envFile: false,
  base,
  mode: "nowy",
  plugins: [edition(), pagesIllustrations(), react()],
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
        entryFileNames: "nowy/ui/[name]-[hash].js",
        chunkFileNames: "nowy/ui/[name]-[hash].js",
        assetFileNames(asset) {
          const mask = "[name]-[hash][extname]";
          const belongsTo = folder => asset.originalFileNames.some(name => name.includes(folder));
          if (asset.names[0]?.endsWith(".css") || belongsTo("pages-nowy/art/")) return "nowy/ui/" + mask;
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

const additions = new Map(), common = new Set(), storage = [];
for (const part of output) {
  const name = part.fileName.replace(/^pages-nowy\//, "nowy/");
  if (name.startsWith("nowy/")) {
    if (part.type === "chunk") {
      assert(!Object.keys(part.modules).some(id => id.includes("/node_modules/@capacitor/")));
      assert(!/getUserMedia|\bcaches\.|\.serviceWorker\.register\(/.test(part.code), name);
      assert(!part.code.includes("pogoda-preview/index.html"), name);
      assert(!/\bpreview(?:Local|Session|Changes|DB)\b/.test(part.code), "Unbound storage in " + name);
      const accesses = part.code.match(/\b(?:localStorage|sessionStorage|indexedDB)\b(?=[.\[)])/g) || [];
      if (accesses.length) {
        assert(Object.hasOwn(part.modules, resolve("pages-nowy/vault.js")), "Storage outside the vault: " + name);
        storage.push(...accesses);
      }
    }
    additions.set(name, part.type === "chunk" ? part.code : part.source);
  } else {
    assert(part.type === "asset" && /^(?:assets|proby\/ui|pogoda-preview\/assets)\//.test(name), name);
    assert((await readFile(resolve(dist, name))).equals(Buffer.from(part.source)),
      "Cannot share a non-identical asset: " + name);
    common.add(name);
  }
}
assert(additions.has("nowy/index.html") && additions.has("nowy/pogoda.html"));
assert.equal([...additions.keys()].filter(file => file.endsWith(".webp")).length, 5);
assert.deepEqual(storage.sort(), ["indexedDB", "localStorage", "sessionStorage"]);

// Only an explicit Atlas download installs this edition offline. Enumerate
// packaged, public resources; never cache journal photos, URLs or API replies.
const digest = data => createHash("sha256").update(data).digest("base64");
const worker = await readFile("pages-nowy/offline.js", "utf8");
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
additions.set("nowy/offline.js", worker
  .replace("/* PREVIEW_ASSETS */ {}", encoded)
  .replace("__REVISION__", digest(worker + encoded).slice(0, 20)));

let total = 0;
for (const [file, body] of additions) {
  const path = resolve(dist, file);
  assert(path.startsWith(resolve(dist, "nowy") + "/"), path);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, body);
  total += Buffer.byteLength(body);
}
assert(total < 10_000_000, "Keep margin for the complete Pages site.");
console.log("Added", additions.size, "files under /chmurnik/nowy/ only:", total, "bytes.");
