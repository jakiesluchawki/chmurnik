import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { publicInformationPages } from "./scripts/public-info-pages.mjs";
import { clouds } from "./src/data/clouds.js";
import { taxonomyTerms } from "./src/data/encyclopedia.js";
import { plates } from "./src/sky-atlas/plates.js";
import { studyPlate, studyTerm } from "./src/sky-atlas/cechy/studies.js";
import { buildWorkshops, productionLanguages } from "./bilingual/build.mjs";

const base = process.env.CHMURNIK_BASE_PATH || "/";
const workshopDirectory = fileURLToPath(new URL("./build/weather-bundle/", import.meta.url));
const workshopPrefix = "pogoda-preview/";
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

// Vite emits glob imports before tree-shaking. Keep camera artwork out of both websites.
export function pagesIllustrations() {
  const entry = fileURLToPath(new URL("./src/laboratory/art.js", import.meta.url));
  const atlas = fileURLToPath(new URL("./src/sky-atlas/", import.meta.url));
  const trials = fileURLToPath(new URL("./src/sky-trials/lab-", import.meta.url));
  const map = fileURLToPath(new URL("./src/warstwy/", import.meta.url));
  const cover = fileURLToPath(new URL("./src/components/recognition-cover.webp", import.meta.url));
  let enabled = false;
  let camera = false;
  return {
    name: "chmurnik-pages-illustrations",
    enforce: "pre",
    configResolved(config) {
      const native = config.base === "/" && (config.mode === "native" || config.mode === "testflight");
      enabled = config.base === "/chmurnik/" || config.base === "/";
      camera = native || config.command === "serve";
    },
    load(id) {
      if (!enabled && id === entry) return "export const labArt = () => undefined;";
      const file = id.split("?", 1)[0];
      // The map also references artwork from CSS, before tree shaking.
      if (!enabled && file === map + "Studio.jsx") return "export default () => null;";
      if ((!camera && file === cover) ||
        (!enabled && (file.startsWith(atlas) || file.startsWith(trials) || file.startsWith(map)) && /\.(webp|jpg)$/.test(file))) {
        return "export default undefined;";
      }
    },
    generateBundle(_, bundle) {
      for (const name of Object.keys(bundle)) {
        if ((!enabled && /^assets\/lab-.*\.(webp|jpg)$/.test(name))
          || (!camera && /^assets\/recognition-cover-.*\.webp$/.test(name))) {
          throw new Error("Unexpected preview asset in this build: " + name);
        }
      }
    },
  };
}

export async function workshopBundleFiles(directory) {
  const files = [];
  async function visit(relative = "") {
    for (const entry of (await readdir(resolve(directory, relative), { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name, "en"))) {
      if (entry.name.startsWith(".")) continue;
      const file = `${relative}${entry.name}`;
      if (entry.isDirectory()) await visit(`${file}/`);
      else if (entry.isFile()) files.push({ file, source: await readFile(resolve(directory, file)) });
      else throw new Error(`Unsupported workshop bundle entry: ${file}`);
    }
  }
  try { await visit(); } catch (error) {
    throw new Error(`Cannot read workshop bundle at ${directory}. Run npm run weather:bundle before the main Vite build.`, { cause: error });
  }
  if (!files.some(({ file, source }) => file === "index.html" && source.length)
    || !files.some(({ file }) => /^assets\/.+\.js$/.test(file))
    || !files.some(({ file }) => /^assets\/.+\.css$/.test(file))) {
    throw new Error(`Incomplete workshop bundle at ${directory}; rebuild it with npm run weather:bundle.`);
  }
  return files;
}

export function bundledWorkshops({ directory = process.env.CHMURNIK_WORKSHOP_BUNDLE || workshopDirectory } = {}) {
  let sourceDirectory = resolve(directory);
  let appleMode;
  return {
    name: "chmurnik-bundled-workshops",
    configResolved(config) {
      sourceDirectory = resolve(config.root, directory);
      if (["native", "testflight"].includes(config.mode)) {
        appleMode = config.mode;
        sourceDirectory = resolve(config.root, "build/apple-workshops");
      }
      const output = resolve(config.root, config.build.outDir);
      if (sourceDirectory === output || sourceDirectory.startsWith(`${output}${sep}`)) {
        throw new Error("Workshop staging must be outside the main build output directory.");
      }
    },
    async generateBundle() {
      if (appleMode) await buildWorkshops(appleMode, sourceDirectory);
      const files = await workshopBundleFiles(sourceDirectory);
      for (const { file, source } of files) this.emitFile({ type: "asset", fileName: `${workshopPrefix}${file}`, source });
      this.emitFile({ type: "asset", fileName: `${workshopPrefix}bundle-manifest.json`, source: JSON.stringify({
        revision: 1, entry: "index.html", files: Object.fromEntries(files.map(({ file, source }) => [file, sha256(source)])),
      }, null, 2) });
    },
    configureServer(server) {
      const prefix = `${server.config.base}${workshopPrefix}`;
      server.middlewares.use(async (request, response, next) => {
        let pathname;
        try { pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname); } catch { return next(); }
        if (!pathname.startsWith(prefix)) return next();
        const relative = pathname.slice(prefix.length) || "index.html";
        const file = resolve(sourceDirectory, relative);
        if (!file.startsWith(`${sourceDirectory}${sep}`)) { response.statusCode = 400; response.end(); return; }
        try {
          const bytes = await readFile(file);
          const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".woff": "font/woff" };
          response.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
          response.setHeader("Cache-Control", "no-cache"); response.end(bytes);
        } catch { response.statusCode = 503; response.end("Workshop bundle unavailable. Run npm run weather:bundle."); }
      });
    },
  };
}

export function completeOfflineManifest() {
  return {
    name: "chmurnik-offline-manifest",
    async writeBundle(options, bundle) {
      const runtimeAssets = Object.keys(bundle)
        .filter((file) => /\.(?:js|css)$/.test(file) || /^assets\/lab-[\w-]+\.(?:webp|jpg)$/.test(file) || file.startsWith(workshopPrefix))
        .sort();
      // Hashed examples are already in the bundle. Include the remaining
      // public/ photographs used in the guided pairs, not the whole gallery.
      const guided = runtimeAssets.some(file => file.startsWith("assets/lab-przyklad-"))
        ? [...new Set([...plates.map(studyPlate), ...taxonomyTerms.map(studyTerm)]
          .map(study => study.photo.src).filter(Boolean))].sort() : [];
      const directory = options.dir || "dist";
      const workerPath = resolve(directory, "service-worker.js");
      const source = await readFile(workerPath, "utf8");
      const workshopAssets = runtimeAssets.filter(file => file.startsWith(workshopPrefix));
      for (const marker of ['"__CHMURNIK_BUILD_VERSION__"', "/* __CHMURNIK_RUNTIME_ASSETS__ */ []", "/* __CHMURNIK_ATLAS_HASHES__ */ {}", "/* __CHMURNIK_ENTRY_INTEGRITY__ */ {}"]) {
        if (!source.includes(marker)) throw new Error(`Missing offline build marker: ${marker}`);
      }
      const entries = ["index.html", ...workshopAssets.filter(file =>
        file === `${workshopPrefix}index.html` || file === `${workshopPrefix}bundle-manifest.json`)];
      const entryIntegrity = {};
      for (const file of entries) {
        const digest = createHash("sha256").update(await readFile(resolve(directory, file))).digest("base64");
        entryIntegrity[file] = `sha256-${digest}`;
      }
      const photoPaths = [...new Set(clouds.flatMap(cloud => cloud.images.map(image => image.src.replace(/^\//, ""))))].sort();
      const atlasHashes = {};
      for (const file of photoPaths) {
        if (!/^assets\/clouds\/[\w-]+\.jpg$/.test(file)) throw new Error(`Unexpected atlas path: ${file}`);
        atlasHashes[file.slice("assets/clouds/".length)] = createHash("sha256")
          .update(await readFile(resolve(directory, file))).digest("hex");
      }
      const workshopHashes = {};
      for (const file of workshopAssets) workshopHashes[file] = sha256(await readFile(resolve(directory, file)));
      // Map only byte-identical photos already installed with the workshops.
      const aliases = {};
      for (const [file, hash] of Object.entries(atlasHashes)) {
        const match = workshopAssets.find(path => path.startsWith("pogoda-preview/photos/") && workshopHashes[path] === hash);
        if (match) aliases[file] = match;
      }
      for (const file of guided) {
        if (!/^assets\/(clouds|upper-atmosphere)\/[\w-]+\.jpg$/.test(file)) throw new Error("Unexpected study photo: " + file);
        if (aliases[file.slice("assets/clouds/".length)]) continue;
        runtimeAssets.push(file);
        entryIntegrity[file] = "sha256-" + createHash("sha256").update(await readFile(resolve(directory, file))).digest("base64");
      }
      const version = createHash("sha256")
        .update(runtimeAssets.join("\n"))
        .update(source)
        .update(JSON.stringify(entryIntegrity))
        .update(JSON.stringify(atlasHashes))
        .update(JSON.stringify(workshopHashes))
        .digest("hex")
        .slice(0, 12);
      const prepared = source
        .replace('"__CHMURNIK_BUILD_VERSION__"', JSON.stringify(version))
        .replace("/* __CHMURNIK_RUNTIME_ASSETS__ */ []", JSON.stringify(runtimeAssets))
        .replace("/* __CHMURNIK_ENTRY_INTEGRITY__ */ {}", JSON.stringify(entryIntegrity))
        .replace("/* __CHMURNIK_ATLAS_ALIASES__ */ {}", JSON.stringify(aliases))
        .replace("/* __CHMURNIK_ATLAS_HASHES__ */ {}", JSON.stringify(atlasHashes));
      if (prepared === source || /__CHMURNIK_(?:BUILD_VERSION|RUNTIME_ASSETS|ATLAS_HASHES|ENTRY_INTEGRITY)__/.test(prepared)) {
        throw new Error("The service worker runtime manifest could not be generated.");
      }
      await writeFile(workerPath, prepared);
    },
  };
}

const appleBuild = {
    rollupOptions: {
      output: {
        assetFileNames(asset) {
          const field = asset.originalFileNames.some(name => /pages-(nowy|species|proby\/teren)\/art\//.test(name));
          return "assets/" + (field ? "field-" : "") + "[name]-[hash][extname]";
        },
        manualChunks(id) {
          if (id.includes("node_modules/@phosphor-icons/")) return "icons";
          if (id.includes("node_modules/react-dom/") || id.includes("node_modules/react/")) {
            return "react-runtime";
          }
          if (id.includes("node_modules/")) return "platform";
          if (id.includes("/src/data/")) return "cloud-knowledge";
          return undefined;
        },
      },
    },
  };

export default defineConfig({
  base,
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  server: {
    watch: {
      ignored: ["**/build/**", "**/ios/**", "**/release/**"],
    },
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  build: appleBuild,
  plugins: [
    ...productionLanguages({ apple: true, art: pagesIllustrations, build: appleBuild }),
    react(), publicInformationPages(), pagesIllustrations(), bundledWorkshops(), completeOfflineManifest(),
  ],
});
