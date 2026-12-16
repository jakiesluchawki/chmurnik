import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { build as bundleScript } from "esbuild";
import { build } from "vite";
import react from "@vitejs/plugin-react";
import { speciesPreview } from "../pages-species/preview.mjs";
import { bilingualReview } from "../pages-nowy/review/preview.mjs";
import { englishPreview } from "../pages-en/locale.mjs";
import { edition } from "../pages-nowy/edition.mjs";
import weather from "../weather-preview/vite.config.mjs";

const switches = english => ({
  __SPECIES_EN__: JSON.stringify(english),
  __CHMURNIK_RELEASE__: "true",
});
const teaching = english => [speciesPreview(english), bilingualReview(english, { published: true })];
const mainEntry = html => {
  const match = html.match(/<script type="module" crossorigin src="((?:\.\/|\/)assets\/[\w-]+\.js)"><\/script>/);
  assert(match, "Missing Vite entry");
  return match[1];
};
const bytes = file => Buffer.from(file.type === "chunk" ? file.code : file.source);

// Compile the second language before sealing the offline manifest. Rollup
// hashes the final JS, so both versions can share identical photographs,
// drawings, font files, CSS, icons and vendor chunks without collision.
function mergeLanguages(englishConfig, workshop = false) {
  let english;
  return {
    name: "chmurnik-two-languages",
    apply: "build",
    config() { return { define: switches(false) }; },
    async buildStart() {
      const config = englishConfig();
      const result = await build({
        ...config, configFile: false, envFile: false, logLevel: "warn",
        plugins: [...config.plugins, englishPreview({ published: true })],
        define: switches(true),
        build: { ...config.build, write: false, copyPublicDir: false, reportCompressedSize: false },
      });
      english = result.output;
    },
    generateBundle: {
      order: "post",
      async handler(_, bundle) {
        const name = "index.html";
        const first = String(bundle[name].source);
        const second = String(english.find(file => file.fileName === name).source);
        const styles = html => html.match(/<link rel="stylesheet"[^>]+>/g);
        assert.deepEqual(styles(first), styles(second), "Review language-specific styles");
        const common = new Set();
        for (const file of english) {
          const key = file.fileName;
          if (key === name) continue;
          assert(key.startsWith("assets/"), key);
          if (bundle[key]) {
            assert(bytes(file).equals(bytes(bundle[key])), "Conflicting content at " + key);
            common.add(key);
          } else {
            this.emitFile({ type: "asset", fileName: key, source: bytes(file) });
          }
        }
        const pl = mainEntry(first), en = mainEntry(second);
        assert.notEqual(pl, en);
        const asImport = entry => JSON.stringify("./" + entry.split("/").pop());
        const { outputFiles } = await bundleScript({
          entryPoints: [resolve("bilingual/entry.js")],
          bundle: true, minify: true, format: "esm", write: false, target: "es2020",
          define: { ...switches(false), __WORKSHOP__: JSON.stringify(workshop),
            __EN_MODULE__: asImport(en), __PL_MODULE__: asImport(pl) },
          external: ["./index-*.js"],
        });
        const source = outputFiles[0].text;
        for (const entry of [pl, en]) assert(source.includes(entry.split("/").pop()));
        const fileName = "assets/language-" + createHash("sha256").update(source).digest("hex").slice(0, 12) + ".js";
        this.emitFile({ type: "asset", fileName, source });
        bundle[name].source = first.replace(pl, (workshop ? "./" : "/") + fileName)
          .replace(/<link rel="modulepreload" crossorigin href="\/([^"]+)">/g,
            (tag, key) => common.has(key) ? tag : "")
          .replace("Otwieram Chmurnika…", "Chmurnik");
      },
    },
  };
}

function workshopConfig(mode, directory, english) {
  return {
    ...weather, mode, envFile: false, configFile: false,
    plugins: [...weather.plugins, bilingualReview(english, { published: true }), {
      name: "chmurnik-bundled-workshop-links",
      enforce: "pre",
      transform(code, id) {
        if (id === resolve("weather-preview/main.jsx")) {
          assert(code.includes("https://jakiesluchawki.github.io/chmurnik/"));
          return code.replace("https://jakiesluchawki.github.io/chmurnik/", "https://chmurnik.cloud/") +
            '\nimport "../pages-nowy/pogoda.css";\nimport "../pages-nowy/photos.css";\n';
        }
        if (id === resolve("weather-preview/learning/LearningStudio.jsx")) {
          return code.replace("${mainSite}#/laboratorium", "${mainSite}#/pracownia")
            .replace(">Laboratorium <ArrowRight", ">Wszystkie ćwiczenia <ArrowRight");
        }
      },
    }],
    build: { ...weather.build, outDir: directory, emptyOutDir: true, reportCompressedSize: false },
  };
}

export async function buildWorkshops(mode, directory) {
  const config = workshopConfig(mode, directory, false);
  config.plugins.push(mergeLanguages(() => workshopConfig(mode, directory, true), true));
  await build(config);
}

export function productionLanguages({ apple = false, art, entry, resolve: aliases, build: options }) {
  // Leave the archive, the comparison, standalone workshops and the
  // separate /nowy/ and /en/ review vaults entirely outside this plugin.
  const production = (_, { mode }) => apple ? ["native", "testflight"].includes(mode) : mode === "cloud";
  const adapters = english => [...teaching(english), edition({ apple, cloud: !apple })];
  let mode;
  const merge = mergeLanguages(() => ({
    mode, base: "/", resolve: aliases,
    plugins: [...(entry ? [entry] : []), ...adapters(true), art(), react()],
    build: options,
  }));
  merge.configResolved = config => { mode = config.mode; };
  return [...adapters(false), merge].map(plugin => ({ ...plugin, apply: production }));
}
