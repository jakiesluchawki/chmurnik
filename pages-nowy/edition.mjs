import assert from "node:assert/strict";
import { resolve, relative } from "node:path";
import { transformWithEsbuild } from "vite";

// Share the reader and its original data model. Only the Pages sandbox
// redirects the workshop, worker and access to a learner's storage.
const reader = {
  "src/components/PhotoLoupe.jsx": [
    ['className="photo-loupe"', 'className="photo-loupe" data-format={aspect && (aspect < 1 ? "portrait" : aspect >= 2 ? "panorama" : "landscape")}'],
  ],
  "src/sky-atlas/FieldPhoto.jsx": [
    ['<figure className="felt-photo">', '<figure className="felt-photo" style={zoom ? { "--shape": photo.width / photo.height } : undefined}>'],
  ],
  "src/App.jsx": [
    ["recognitionSeries(cloudIds, stats, initialCloudId)",
      "startWithPhoto(recognitionSeries(cloudIds, stats, initialCloudId), initialCloudId, initialImageId)"],
    ["if (queue.length) return buildQuestion(queue[0].cloudId, queue[0].focus);",
      `if (queue.length) {
        const { cloudId, focus, imageId } = queue[0];
        const first = buildQuestion(cloudId, focus);
        return imageId ? { ...first, imageId } : first;
      }`],
  ],
};

const webReader = {
  ...reader,
  "src/components/ApplicationInfo.jsx": [
    ['"../data/app-information.js"', '"../../pages-nowy/information.js"'],
  ],
};

const preview = {
  ...webReader,
  "src/App.jsx": [
    ...reader["src/App.jsx"],
    ['import.meta.env.BASE_URL + "service-worker.js"', 'import.meta.env.BASE_URL + "nowy/offline.js"'],
    ["Zachowaj prawdziwe fotografie do oglądania bez internetu.", "Zapisz w przeglądarce 30 zdjęć i materiały tej wersji, żeby korzystać z nich bez internetu (ok. 45 MB)."],
  ],
  "src/lib/weather-lesson-links.js": [
    ["pogoda-preview/index.html", "nowy/pogoda.html"],
  ],
  "weather-preview/main.jsx": [
    ['location.pathname.includes("/pogoda-preview/")', 'location.pathname.endsWith("/nowy/pogoda.html")'],
    ['new URL("../", location.href)', 'new URL("./", location.href)'],
    ['${mainSite}assetySM/', '${mainSite}../assetySM/'],
  ],
  "weather-preview/tutorial.mjs": [
    ['mainSite.endsWith("/chmurnik/")', 'mainSite.endsWith("/chmurnik/nowy/")'],
  ],
  "weather-preview/learning/LearningStudio.jsx": [
    ['location.pathname.includes("/pogoda-preview/")', 'location.pathname.endsWith("/nowy/pogoda.html")'],
    ['${mainSite}#/laboratorium', '${mainSite}#/pracownia'],
    ['>Laboratorium <ArrowRight', '>Wszystkie ćwiczenia <ArrowRight'],
  ],
};

const published = {
  ...webReader,
  "pages-proby/fixture.js": [
    ['"/chmurnik/" + src', 'import.meta.env.BASE_URL + src'],
  ],
  "pages-proby/Photo.jsx": [
    ['"/chmurnik/#/"', 'import.meta.env.BASE_URL + "#/"'],
    ['"/chmurnik/#/atlas/observer"', 'import.meta.env.BASE_URL + "#/atlas/observer"'],
  ],
};

const exportsForReader = [
  "useLocalDay", "AtlasPage", "AtlasStudio", "MapStudio", "LayersPage",
  "SkyTrials", "Laboratory", "MetarInvite", "LearnPage", "PlacementModal",
  "RecognitionTest", "SourceDrawer", "SourcesPage", "QuizModal",
];

const bindings = { localStorage: "previewLocal", sessionStorage: "previewSession", indexedDB: "previewDB" };
const define = Object.fromEntries(Object.entries(bindings).flatMap(([name, value]) =>
  [name, "window." + name, "globalThis." + name].map(key => [key, value])));

export function edition({ cloud = false, apple = false } = {}) {
  const adapters = apple ? reader : cloud ? published : preview;
  const required = new Set(Object.keys(adapters));
  return {
    name: "chmurnik-independent-edition",
    enforce: "pre",
    apply: apple ? (_, { mode }) => mode === "native" || mode === "testflight" : undefined,
    resolveId(id, importer) {
      if (importer === resolve("src/App.jsx") && id === "./sky-atlas/AtlasStudio.jsx") {
        return resolve("pages-nowy/Studio.jsx");
      }
    },
    async transform(source, id) {
      const file = relative(process.cwd(), id);
      if (!/^(src|weather-preview|pages-proby)\/.*\.(jsx?|mjs)$/.test(file)) return;
      let code = source;
      for (const [needle, replacement] of adapters[file] || []) {
        assert.equal(code.split(needle).length, 2, "Review Pages adapter: " + file + " (" + needle + ")");
        code = code.replace(needle, replacement);
      }
      required.delete(file);
      if (file === "src/App.jsx") {
        code = 'import { startWithPhoto } from "../pages-nowy/practice.js";\n' + code;
        if (!apple) code += "\nexport { " + exportsForReader.join(", ") + " };\n";
      }
      if (file.startsWith("weather-preview/")) {
        // Relative media in the original workshop lives alongside its own document.
        code = code.replace(/(["'`])\.\/(?=photos\/|covers\/|[\w-]+\.(?:webp|png))/g, cloud || apple ? "$1/pogoda-preview/" : "$1../pogoda-preview/");
      }
      if (cloud || apple) return code !== source ? { code, map: null } : undefined;
      if (code.includes('window.addEventListener("storage",')) {
        code = code.replaceAll('window.addEventListener("storage", ', 'previewChanges.add(')
          .replaceAll('window.removeEventListener("storage", ', 'previewChanges.remove(');
      }
      if (/\b(localStorage|sessionStorage|indexedDB|previewChanges)\b/.test(code)) {
        // Replace global references as identifiers, not words in Polish copy.
        const result = await transformWithEsbuild(code, id, {
          loader: file.endsWith(".jsx") ? "jsx" : "js", jsx: "preserve", define, sourcemap: false,
        });
        code = 'import { local as previewLocal, session as previewSession, journalDB as previewDB, changes as previewChanges } from '
          + JSON.stringify(resolve("pages-nowy/vault.js")) + ";\n" + result.code;
      }
      if (code !== source) return { code, map: null };
    },
    buildEnd(error) {
      if (!error) assert.deepEqual([...required], [], "Missing Pages adapters");
    },
  };
}
