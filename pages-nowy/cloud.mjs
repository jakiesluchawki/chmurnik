import assert from "node:assert/strict";
import { resolve } from "node:path";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { bundledWorkshops, completeOfflineManifest, pagesIllustrations } from "../vite.config.mjs";
import { publicInformationPages } from "../scripts/public-info-pages.mjs";
import weather from "../weather-preview/vite.config.mjs";
import { edition } from "./edition.mjs";

// Build for the domain root separately from both Pages and Capacitor.
// The existing workshop URL, its manifest and its relative media stay intact.
const config = { configFile: false, envFile: false, mode: "cloud" };
const directory = resolve("build/web-wyprawy-workshops");
const outDir = resolve("build/web-wyprawy");
const once = (code, needle, replacement) => {
  assert.equal(code.split(needle).length, 2, "Review cloud entry: " + needle);
  return code.replace(needle, replacement);
};

await build({
  ...weather, ...config,
  plugins: [...weather.plugins, {
    name: "chmurnik-cloud-workshops",
    enforce: "pre",
    transform(code, id) {
      if (id === resolve("weather-preview/main.jsx")) {
        return once(code, "https://jakiesluchawki.github.io/chmurnik/", "https://chmurnik.cloud/") +
          '\nimport "../pages-nowy/pogoda.css";\nimport "../pages-nowy/photos.css";\n';
      }
      if (id === resolve("weather-preview/learning/LearningStudio.jsx")) {
        return once(once(code, "${mainSite}#/laboratorium", "${mainSite}#/pracownia"),
          ">Laboratorium <ArrowRight", ">Wszystkie ćwiczenia <ArrowRight");
      }
    },
  }],
  build: { ...weather.build, outDir: directory, reportCompressedSize: false },
});

const { output } = await build({
  ...config,
  base: "/",
  resolve: { alias: {
    "@capacitor/core": resolve("pages-nowy/web.js"),
    "@capacitor/camera": resolve("pages-nowy/web.js"),
  } },
  plugins: [
    { name: "chmurnik-cloud-entry",
      transformIndexHtml: {
        order: "pre",
        handler(html) {
          // Retain the canonical URL, share image, icons and web manifest.
          const entry = once(html, 'src="/src/main.jsx"', 'src="/pages-nowy/main.jsx"');
          return {
            html: once(entry, '<div id="root"></div>', '<div id="teren"><p>Otwieram Chmurnika…</p></div><noscript>Włącz JavaScript, żeby otworzyć atlas i ćwiczenia.</noscript>'),
            tags: ["Romie", "Roobert"].map(face => ({
              tag: "link", attrs: { rel: "preload", as: "font", href: "/fonts/" + face + "-Regular.woff2", crossorigin: true },
            })),
          };
        },
      },
    },
    edition({ cloud: true }), react(), publicInformationPages(),
    pagesIllustrations(), bundledWorkshops({ directory }), completeOfflineManifest(),
  ],
  build: {
    outDir, emptyOutDir: true, reportCompressedSize: false,
    rollupOptions: {
      output: {
        assetFileNames(asset) {
          // Include all eight new illustrations in the normal offline shell.
          const field = asset.originalFileNames.some(name => /pages-(nowy|proby\/teren)\/art\//.test(name));
          return "assets/" + (field ? "lab-wyprawy-" : "") + "[name]-[hash][extname]";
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

const scripts = output.filter(file => file.fileName.endsWith(".js"));
const code = scripts.map(file => file.type === "chunk" ? file.code : Buffer.from(file.source).toString()).join("\n");
for (const marker of ["getUserMedia", "speechSynthesis", "chmurnik:nowy:", "nowy/offline", "/proby/",
  "./pogoda.html", "wersja próbna", "Wersja próbna", "jakiesluchawki.github.io/chmurnik/"]) {
  assert(!code.includes(marker), "Unexpected API or preview reference: " + marker);
}
for (const file of scripts.filter(file => file.type === "chunk")) {
  assert(!file.code.includes('"/chmurnik/'), "Pages path in " + file.fileName);
}
for (const marker of ["Ruszaj na wyprawę", "cloud-recognition:progress", "chmurnik-observations",
  "chmurnik:wyprawy:v1:", "pogoda-preview/index.html", "/service-worker.js", "SKIP_WAITING"]) {
  assert(code.includes(marker), "Missing production integration: " + marker);
}
assert.equal(output.filter(file => file.fileName.startsWith("assets/lab-wyprawy-")).length, 8);
