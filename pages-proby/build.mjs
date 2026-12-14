// Add the experiment only after the Pages bundle and its offline manifest are final.
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { resolve, dirname } from "node:path";
import { screens } from "./cases.js";

const dist = resolve("dist");
const index = await readFile(resolve(dist, "index.html"), "utf8");
assert(index.includes('src="/chmurnik/assets/'), "Build GitHub Pages first, not the native or production web target.");
const { output } = await build({
  configFile: false,
  envFile: false,
  base: "/chmurnik/",
  plugins: [react(), {
    name: "no-learner-storage",
    enforce: "pre",
    load(id) {
      // The original exercise hooks keep their API, but each pane owns a volatile book.
      if (id === resolve("src/laboratory/progress.js")) {
        return `const book = new Map();
          export const isTemporary = () => false;
          export const readProgress = (key, restore) => restore(book.get(key) ?? null);
          export function writeProgress(key, state) { book.set(key, state); return true; }`;
      }
    },
  }],
  build: {
    write: false,
    copyPublicDir: false,
    reportCompressedSize: false,
    rollupOptions: {
      input: [resolve("pages-proby/index.html"), resolve("pages-proby/teren/index.html")],
      output: {
        entryFileNames: "proby/ui/[name]-[hash].js",
        chunkFileNames: "proby/ui/[name]-[hash].js",
        assetFileNames: asset => asset.names[0]?.endsWith(".css") || asset.originalFileNames.some(file => file.includes("pages-proby/teren/art/"))
          ? "proby/ui/[name]-[hash][extname]" : "assets/[name]-[hash][extname]",
      },
    },
  },
});

const additions = new Map();
for (const part of output) {
  const name = part.fileName;
  if (name === "pages-proby/index.html") {
    additions.set("index.html", part.source);
    for (const [id, screen] of Object.entries(screens)) {
      additions.set(id + "/index.html", part.source.replace("<title>", "<title>" + screen.name + " · "));
    }
  } else if (name === "pages-proby/teren/index.html") {
    additions.set("teren/index.html", part.source);
  } else if (name.startsWith("proby/ui/")) {
    if (part.type === "chunk") {
      assert(!Object.keys(part.modules).some(id => /native-cloud-recognizer|@capacitor|\/src\/App\.jsx/.test(id)));
      assert(!/\b(?:localStorage|indexedDB|getUserMedia|serviceWorker)\b/.test(part.code),
        name + ": the comparison must not use the app's storage, service worker or camera.");
    }
    additions.set(name.slice("proby/".length), part.type === "chunk" ? part.code : part.source);
  } else {
    // Share byte-identical art already in the Pages site. Never overwrite another route.
    assert(name.startsWith("assets/") && part.type === "asset", "Unexpected output " + name);
    assert((await readFile(resolve(dist, name))).equals(Buffer.from(part.source)), "Asset mismatch: " + name);
  }
}
assert(additions.has("index.html") && additions.has("teren/index.html") && additions.size > Object.keys(screens).length + 2);
let size = 0;
for (const [file, body] of additions) {
  const path = resolve(dist, "proby", file);
  assert(path.startsWith(resolve(dist, "proby") + "/"));
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, body);
  size += Buffer.byteLength(body);
}
console.log("Added", additions.size, "files under /chmurnik/proby/ only:", size, "bytes.");
