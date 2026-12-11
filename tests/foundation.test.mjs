import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import sharp from "sharp";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

function relativeLuminance(hex) {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) => channel <= 0.03928
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4);

  return (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
}

function contrastRatio(first, second) {
  const luminances = [relativeLuminance(first), relativeLuminance(second)].sort((a, b) => b - a);
  return (luminances[0] + 0.05) / (luminances[1] + 0.05);
}

test("version 1 boundaries keep photo recognition private and non-authoritative", async () => {
  const product = await read("PRODUCT.md");

  assert.match(product, /runs on-device/);
  assert.match(product, /No hosted recognition, automatic photo upload, or authoritative diagnosis/);
  assert.match(product, /No Windy integration/);
  assert.match(product, /No recorded or synthesized voice/);
});

test("the iOS photo assistant bundles a small local model and honest uncertainty", async () => {
  const app = await read("src/App.jsx");
  const interpretation = await read("src/lib/photo-recognition.js");
  const native = await read("ios/App/App/CloudRecognizerPlugin.swift");
  const plist = await read("ios/App/App/Info.plist");
  const baseWeights = await stat(new URL(
    "../ios/App/App/Models/CloudGenusClassifier.mlpackage/Data/com.apple.CoreML/weights/weight.bin",
    import.meta.url,
  ));
  const candidateWeights = await stat(new URL(
    "../ios/App/App/Models/CloudGenusClassifierV3.mlpackage/Data/com.apple.CoreML/weights/weight.bin",
    import.meta.url,
  ));

  const result = await read("src/components/PhotoRecognitionResult.jsx");
  const messages = await read("src/lib/recognition-message.js");
  assert.match(app, /<PhotoRecognitionResult/);
  assert.match(messages, /Nie udało się rozpoznać rodzaju chmury/);
  assert.match(messages, /To hipoteza do sprawdzenia/);
  assert.match(result, /Własne zdjęcie nieba/);
  assert.match(result, /Szczegóły analizy i jej ograniczenia/);
  assert.doesNotMatch(app, /Najbliższa rodzina.*% sygnału/);
  assert.match(app, /Zdjęcie zostaje na urządzeniu/);
  assert.match(app, /nie wysyła fotografii na serwer/);
  assert.match(interpretation, /marginThreshold: 0\.68/);
  assert.match(interpretation, /low-layered/);
  assert.match(native, /VNCoreMLRequest/);
  assert.match(native, /private var cachedModels: \[String: VNCoreMLModel\]/);
  assert.match(native, /selectedRegion\(data: imageData\)/);
  assert.match(native, /: self\.centerCrop\(imageData: imageData, fraction: self\.trainingCropFraction\)/);
  assert.match(native, /minimumConfidence": selectedRegion \? 1\.01 : self\.minimumConfidence/);
  assert.match(native, /trainingCropFraction = 0\.902/);
  assert.match(native, /imageCropAndScaleOption = \.scaleFill/);
  assert.match(native, /baseWeight = 0\.4/);
  assert.match(native, /candidateWeight = 0\.6/);
  assert.match(native, /marginThreshold = 0\.51/);
  assert.match(native, /modelVersion": selectedRegion \? "3\.0-ensemble-selected-region-experimental" : "3\.0-ensemble"/);
  assert.match(plist, /NSCameraUsageDescription/);
  assert.match(plist, /NSPhotoLibraryUsageDescription/);
  assert.ok(
    baseWeights.size + candidateWeights.size < 15_000_000,
    "the bundled Core ML ensemble weights should stay below 15 MB",
  );
});

test("the project records its visual source of truth", async () => {
  const design = await read("DESIGN.md");

  assert.match(design, /felt/i);
  assert.match(design, /design\/approved\/chmurnik-mobile-density-v1\.png/);
});

test("hero copy and actions remain separate from the artwork", async () => {
  const app = await read("src/App.jsx");
  const redesign = await read("src/zgrywa.css");

  assert.ok(app.indexOf('className="hero-content"') < app.indexOf('className="hero-visual"'));
  assert.doesNotMatch(app, /Ilustracja dekoracyjna wygenerowana dla projektu/);
  assert.match(app, /!nativeLayout && !\["home", "journal", "practice", "support", "privacy", "laboratorium"\]\.includes\(validRoute\)/);
  assert.match(app, /<FieldHome[\s\S]*onRecognition=\{openRecognition\}/);
  assert.match(redesign, /\.hero-visual\s*\{[^}]*margin: 34px auto 0/s);
  assert.match(redesign, /\.hero-image\s*\{[^}]*position: relative/s);
});

test("web launch discovery links to the store without replacing the learning home", async () => {
  const app = await read("src/App.jsx");
  const home = app.slice(app.indexOf("function HomePage("), app.indexOf("function HomePage(") + 22000);
  assert.match(home, /className="web-app-note"/);
  assert.match(home, /https:\/\/apps\.apple\.com\/pl\/app\/chmurnik\/id6782159027/);
  assert.match(home, /Już także na iPhone’a/);
  assert.ok(home.indexOf('className="web-field-shortcuts"') < home.indexOf('className="web-app-note"'));
  assert.match(app, /validRoute === "home" && !nativeLayout/);
});

test("shared website links have static canonical metadata and a real social preview", async () => {
  const index = await read("index.html");
  assert.match(index, /rel="canonical" href="https:\/\/chmurnik\.cloud\/"/);
  assert.match(index, /property="og:url" content="https:\/\/chmurnik\.cloud\/"/);
  assert.match(index, /property="og:title" content="CHMURNIK · czytaj niebo"/);
  assert.match(index, /property="og:image" content="https:\/\/chmurnik\.cloud\/brand\/chmurnik-share-20260903\.jpg"/);
  const metadata = await sharp(new URL("../public/brand/chmurnik-share-20260903.jpg", import.meta.url).pathname).metadata();
  assert.equal(metadata.format, "jpeg");
  assert.equal(metadata.width, 1200);
  assert.equal(metadata.height, 630);
});

test("scientific cloud names stay intact in display text", async () => {
  const app = await read("src/App.jsx");
  const styles = await read("src/styles.css");

  assert.match(app, /function CloudName\(\{ children \}\)/);
  assert.match(app, /Po czym poznajesz, że to <CloudName>\{cloud\.name\}<\/CloudName>\?/);
  assert.match(styles, /\.scientific-name\s*\{[^}]*white-space: nowrap/s);
  assert.match(styles, /\.scientific-name\s*\{[^}]*hyphens: none/s);
  assert.match(styles, /\.diagnostic-gallery__analysis h4\s*\{[^}]*text-wrap: pretty/s);
  assert.doesNotMatch(styles, /\.diagnostic-gallery__analysis h4\s*\{[^}]*overflow-wrap: anywhere/s);
});

test("the home atlas workshop uses a licensed noctilucent-cloud photograph", async () => {
  const app = await read("src/App.jsx");
  const sources = await read("src/data/sources.js");

  assert.match(app, /assets\/upper-atmosphere\/noctilucent-clouds-laboe\.jpg/);
  assert.match(app, /alt="Obłoki srebrzyste nad wodą w Laboe"/);
  assert.match(sources, /Noctilucent-clouds-msu-6817\.jpg/);
  assert.match(sources, /Matthias Süßen/);
  assert.match(sources, /CC BY-SA 4\.0/);
});

test("upper-atmosphere terms show licensed photographic evidence", async () => {
  const app = await read("src/App.jsx");
  const encyclopedia = await read("src/data/encyclopedia.js");

  assert.match(app, /className="term-detail-visual"/);
  assert.match(app, /Fot\. \{term\.image\.author\} · \{term\.image\.license\}/);
  assert.match(app, />Plik i licencja</);
  assert.match(encyclopedia, /assets\/upper-atmosphere\/nacreous-clouds-antarctica\.jpg/);
  assert.match(encyclopedia, /assets\/upper-atmosphere\/polar-stratospheric-cloud-type-i\.jpg/);
  assert.match(encyclopedia, /assets\/upper-atmosphere\/noctilucent-clouds-laboe\.jpg/);
});

test("responsive navigation and long scientific names stay bounded", async () => {
  const styles = await read("src/styles.css");
  const redesign = await read("src/zgrywa.css");

  assert.match(redesign, /\.mobile-menu\s*\{[^}]*max-height: calc\(100svh - 95px\)/s);
  assert.match(redesign, /\.mobile-menu\s*\{[^}]*overflow-y: auto/s);
  assert.match(
    redesign,
    /@media \(max-width: 640px\)\s*\{[^}]*\.menu-button,\s*\.mobile-menu\s*\{\s*display: none/s,
  );
  assert.match(
    redesign,
    /@media \(max-width: 900px\)\s*\{[^}]*\.atlas-search\s*\{\s*grid-template-columns: 1fr/s,
  );
  assert.match(styles, /\.diagnostic-gallery__analysis h4\s*\{[^}]*overflow-wrap: break-word/s);
  assert.match(styles, /\.detail-body h2\s*\{[^}]*overflow-wrap: break-word/s);
  assert.match(styles, /\.term-detail-heading h2\s*\{[^}]*overflow-wrap: break-word/s);
});

test("the public base path supports both the custom domain and GitHub Pages", async () => {
  const config = await read("vite.config.mjs");
  const packageJson = JSON.parse(await read("package.json"));
  const styles = await read("src/zgrywa.css");

  assert.match(config, /process\.env\.CHMURNIK_BASE_PATH \|\| "\/"/);
  assert.match(config, /base,/);
  assert.equal(packageJson.scripts["build:pages"], "CHMURNIK_BASE_PATH=/chmurnik/ VITE_WEATHER_PREVIEW=true vite build");
  assert.doesNotMatch(styles, /\/chmurnik\//);
  assert.match(styles, /url\("\/fonts\/Romie-Regular\.woff2"\) format\("woff2"\)/);
  assert.match(styles, /url\("\/fonts\/Roobert-Regular\.woff2"\) format\("woff2"\)/);
  assert.match(styles, /url\("\/fonts\/Romie-Regular\.otf"\)/);
  assert.match(styles, /url\("\/fonts\/Roobert-Regular\.otf"\)/);
});

test("the installable app and offline shell use the custom domain root", async () => {
  const index = await read("index.html");
  const manifest = JSON.parse(await read("public/manifest.webmanifest"));
  const worker = await read("public/service-worker.js");

  assert.match(index, /href="\.\/manifest\.webmanifest"/);
  assert.match(index, /rel="icon" type="image\/png" href="\.\/icons\/icon-192\.png"/);
  assert.match(index, /href="\.\/icons\/apple-touch-icon\.png"/);
  assert.equal(manifest.start_url, "./");
  assert.equal(manifest.scope, "./");
  assert.match(worker, /const BASE = new URL\("\.\/", self\.location\.href\)\.pathname/);
  assert.match(worker, /const CACHE_PREFIX = "chmurnik-"/);
  assert.match(worker, /__CHMURNIK_BUILD_VERSION__/);
  assert.match(worker, /__CHMURNIK_RUNTIME_ASSETS__/);
  assert.match(worker, /CACHE_ATLAS/);
  assert.match(worker, /observer-guide-still-life-720\.webp/);
  assert.match(worker, /fonts\/Roobert-Regular\.woff2/);
  assert.match(worker, /fonts\/Romie-Regular\.woff2/);
  assert.match(worker, /key\.startsWith\(CACHE_PREFIX\)/);
});

test("GitHub Pages deployment runs tests before publishing", async () => {
  const workflow = await read(".github/workflows/deploy-pages.yml");

  assert.match(workflow, /npm test/);
  assert.match(workflow, /npm run check:lessons/);
  assert.match(workflow, /npm run build:pages/);
  assert.match(workflow, /actions\/deploy-pages@v4/);
  assert.match(workflow, /FORCE_JAVASCRIPT_ACTIONS_TO_NODE24/);
});

test("the compact guided experience keeps five destinations and local onboarding", async () => {
  const app = await read("src/App.jsx");
  const storage = await read("src/lib/storage.js");
  const styles = await read("src/zgrywa.css");
  const packageJson = JSON.parse(await read("package.json"));

  assert.match(app, /const navItems = \[[\s\S]*Start[\s\S]*Nauka[\s\S]*Atlas[\s\S]*Warstwy[\s\S]*Dziennik[\s\S]*\];/);
  assert.doesNotMatch(app, /<span>Test<\/span>/);
  assert.match(app, /function OnboardingModal/);
  assert.match(app, /Pierwszy raz\?/);
  assert.match(app, /Pomiń/);
  assert.match(app, /saveOnboarding/);
  assert.match(storage, /chmurnik:onboarding:v1/);
  assert.match(styles, /\.bottom-nav\s*\{\s*grid-template-columns: repeat\(5, 1fr\)/s);
  assert.match(await read("src/warstwy/reader.css"), /grid-template-areas:\s*"intro" "board" "controls" "notes"/);
  assert.match(styles, /\.lesson-orientation-disclosure/);
  assert.equal(packageJson.scripts["release:web"], "sh scripts/build-web-release.sh");
});

test("the shared host serves production security headers", async () => {
  const config = await read("public/.htaccess");

  assert.match(config, /Header always set Content-Security-Policy "default-src 'self';/);
  assert.match(config, /frame-ancestors 'none'/);
  assert.match(config, /object-src 'none'/);
  assert.match(config, /Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"/);
  assert.match(config, /Header always set X-Content-Type-Options "nosniff"/);
  assert.match(config, /Header always set X-Frame-Options "DENY"/);
  assert.match(config, /Header always set Referrer-Policy "strict-origin-when-cross-origin"/);
  assert.match(config, /Header always set Permissions-Policy "/);
  assert.match(config, /Header always set Cross-Origin-Opener-Policy "same-origin"/);
  assert.match(config, /Header always set Cross-Origin-Resource-Policy "same-origin"/);
  assert.match(config, /RewriteCond %\{HTTPS\} !=on/);
  assert.match(config, /RewriteRule \^ https:\/\/chmurnik\.cloud%\{REQUEST_URI\}/);
  const noCacheBlock = [...config.matchAll(/<FilesMatch "([^"]+)">\s*Header set Cache-Control "no-cache, no-store, must-revalidate"\s*<\/FilesMatch>/g)][0];
  assert.ok(noCacheBlock, "a no-cache rule must exist for documents");
  const noCacheFiles = new RegExp(noCacheBlock[1]);
  for (const name of ["index.html", "privacy.html", "support.html", "manifest.webmanifest", "service-worker.js"]) {
    assert.ok(noCacheFiles.test(name), name);
  }
  assert.equal(noCacheFiles.test("assets/index-hash.js"), false);
  assert.match(config, /Cache-Control "no-cache, no-store, must-revalidate"/);
});

test("npm configuration remains portable across local and CI machines", async () => {
  const npmrc = await read(".npmrc");

  assert.doesNotMatch(npmrc, /\/Users\//);
  assert.match(npmrc, /cache=\.npm-cache/);
});

test("small annotation colors meet WCAG AA against their surfaces", async () => {
  const styles = await read("src/zgrywa.css");
  const token = (name) => styles.match(new RegExp(`--${name}: (#[0-9a-f]{6})`))[1];
  const paper = token("paper");
  const white = token("white");

  assert.ok(contrastRatio(token("coral"), paper) >= 4.5);
  assert.ok(contrastRatio(token("coral"), white) >= 4.5);
  assert.ok(contrastRatio(token("coral-bright"), paper) >= 4.5);
  assert.ok(contrastRatio(token("coral-bright"), white) >= 4.5);
  assert.ok(contrastRatio(token("ink"), paper) >= 4.5);
  assert.ok(contrastRatio(token("moss"), paper) >= 4.5);
  assert.ok(contrastRatio(token("muted"), paper) >= 4.5);
});

test("home media and licensed fonts use compact production formats", async () => {
  const app = await read("src/App.jsx");
  const styles = await read("src/zgrywa.css");
  const compactAssets = [
    "public/assets/atmosphere-still-life-1536.avif",
    "public/assets/convection-still-life-1280.avif",
    "public/assets/wind-profile-still-life-1280.avif",
    "public/assets/observer-guide-still-life-720.avif",
    "public/assets/upper-atmosphere/noctilucent-clouds-laboe-1280.avif",
  ];

  assert.match(app, /<picture>/);
  assert.match(app, /type="image\/avif"/);
  assert.match(app, /type="image\/webp"/);
  assert.match(app, /loading="lazy"/);
  assert.match(styles, /Roobert-Regular\.woff2/);
  assert.match(styles, /Romie-Regular\.woff2/);

  for (const asset of compactAssets) {
    assert.ok((await stat(new URL(`../${asset}`, import.meta.url))).size < 150_000, `${asset} should stay below 150 KB`);
  }

  assert.ok(
    (await stat(new URL("../public/fonts/Roobert-Regular.woff2", import.meta.url))).size
      < (await stat(new URL("../public/fonts/Roobert-Regular.otf", import.meta.url))).size,
  );
});

test("polished controls expose selection and scroll affordances", async () => {
  const app = await read("src/App.jsx");
  const styles = await read("src/zgrywa.css");
  const tabletStyles = styles.slice(styles.indexOf("@media (max-width: 900px)"));

  assert.match(app, /aria-pressed=\{level === item\}/);
  assert.match(styles, /\.segmented-control,\s*\.filter-scroll\s*\{[^}]*scroll-snap-type: x proximity/s);
  assert.match(tabletStyles, /\.app-header,\s*\.app-shell:has\(\.page\) \.app-header\s*\{[^}]*height: 104px/s);
});

test("the recognition test is globally available and explains its methodology", async () => {
  const app = await read("src/App.jsx");

  assert.match(app, /className="quick-test-button"/);
  assert.match(app, /function RecognitionTest/);
  assert.match(app, /cztery prawdopodobne odpowiedzi/i);
  assert.match(app, /Porównujesz podobne chmury/);
  assert.match(app, /answer && <span>\{cloud\.level\}<\/span>/);
  assert.match(app, /Każdy rodzaj jest ćwiczony na kilku niezależnych fotografiach/);
  assert.match(app, /Dowód w tym kadrze/);
  assert.match(app, /formatResultCount/);
});

test("cloud monographs teach visual variation through active recall", async () => {
  const app = await read("src/App.jsx");
  const styles = await read("src/styles.css");

  assert.match(app, /function DiagnosticPhotoGallery/);
  assert.match(app, /Ten sam rodzaj nie zawsze wygląda tak samo/);
  assert.match(app, /Najpierw obserwacja/);
  assert.match(app, /Pokaż opis zdjęcia/);
  assert.match(app, /Cechy widoczne na zdjęciu/);
  assert.match(app, /cloud\.images\.map/);
  assert.match(app, /setRevealed\(false\)/);
  assert.match(app, /aria-label="Poprzedni kadr"/);
  assert.match(app, /aria-label="Następny kadr"/);
  assert.match(app, /aria-pressed=\{index === activeIndex\}/);
  assert.match(app, /aria-expanded=\{revealed\}/);
  assert.match(app, /aria-controls=\{`\$\{galleryTitleId\}-analysis`\}/);
  assert.match(styles, /\.diagnostic-gallery__stage/);
  assert.match(styles, /\.diagnostic-gallery__thumbs/);
});

test("lessons expose honest time plans, adaptive practice and keyboard-safe dialogs", async () => {
  const app = await read("src/App.jsx");
  const lessons = await read("src/data/lessons.js");

  assert.match(app, /navigate\(`learn\/\$\{id\}`\)/);
  assert.match(app, /learningModules\.find\(\(module\) => module\.id === routeDetail\)/);
  assert.match(app, /Plan na około/);
  assert.match(app, /Spróbuj odpowiedzieć z pamięci/);
  assert.match(app, /lesson-mobile-progress/);
  assert.match(app, /saveLessonPosition/);
  assert.match(app, /Ten czas obejmuje czytanie, analizę przykładów, przypomnienia i ćwiczenia/);
  assert.match(app, /Twoje powtórki/);
  assert.match(app, /Dlaczego nie/);
  assert.match(app, /function useDialogFocus/);
  assert.match(app, /event\.key === "Escape"/);
  assert.match(app, /event\.key !== "Tab"/);
  assert.match(lessons, /METAR opisuje warunki obserwowane/);
  assert.match(lessons, /Pułap nie jest najniższą dowolną chmurą/);
});

test("the METAR and TAF workshop preserves active recall and keyboard context", async () => {
  const app = await read("src/App.jsx");
  const storage = await read("src/lib/storage.js");

  assert.match(app, /Budowa depeszy/);
  assert.match(app, /Jak czytać METAR od początku do końca/);
  assert.match(app, /Słownik sekcji METAR/);
  assert.match(app, /Co jeszcze możesz tu spotkać/);
  assert.match(app, /Wyjaśnij dokładnie/);
  assert.match(app, /aria-pressed=\{mode === "taf"\}/);
  assert.match(app, /aria-pressed=\{mode === "briefing"\}/);
  assert.match(app, /aria-pressed=\{mode === "review"\}/);
  assert.match(app, /Porównaj 3 stacje/);
  assert.match(app, /Wyniki na tym urządzeniu/);
  assert.match(app, /Co zapisano na tym urządzeniu/);
  assert.match(app, /Potwierdź usunięcie/);
  assert.match(app, /recordAviationAnswer\(metarReviewItem/);
  assert.match(app, /recordAviationAnswer\(\s*tafReviewItem/);
  assert.match(storage, /cloud-recognition:aviation-review/);
  assert.match(storage, /clearAviationReview/);
  assert.match(app, /role="timer"/);
  assert.match(app, /feedbackDetail=\{tafAnswerIndex !== null/);
  assert.match(app, /Wyjaśnienie osi czasu/);
  assert.match(app, /trainingHeadingRef/);
  assert.match(app, /feedbackRef\.current\?\.focus/);
  assert.doesNotMatch(app, /className=\{`metar-timer[^`]+aria-live="polite"/s);
});

test("the encyclopedia exposes formation, differential diagnosis and aviation context", async () => {
  const app = await read("src/App.jsx");

  assert.match(app, /Najczęstsze mechanizmy powstawania/);
  assert.match(app, /Z czym najłatwiej pomylić/);
  assert.match(app, /Znaczenie lotnicze/);
  assert.match(app, /Wiatr z nieba/);
});

test("the encyclopedia teaches complete WMO names with an evidence-aware validator", async () => {
  const app = await read("src/App.jsx");
  const rules = await read("src/lib/nomenclature.js");
  const styles = await read("src/styles.css");

  assert.match(app, /function NomenclatureWorkshop/);
  assert.match(app, /Sprawdź, jak połączyć nazwy chmur/);
  assert.match(app, /Wypróbuj przykład/);
  assert.match(app, /Potwierdź, skąd znasz pochodzenie/);
  assert.match(app, /Mam podstawę do opisania pochodzenia/);
  assert.match(app, /aria-live="polite"/);
  assert.match(app, /aria-pressed=\{isSelected\}/);
  assert.match(rules, /translucidus/);
  assert.match(rules, /opacus/);
  assert.match(rules, /Cirrus homogenitus/);
  assert.match(rules, /mother:genitus:cumulonimbogenitus/);
  assert.match(styles, /\.nomenclature-workshop\s*\{/);
  assert.match(styles, /\.nomenclature-result\.is-conflict/);
});

test("the Layers page exposes a practical, assessed Windy decoder", async () => {
  const app = await read("src/App.jsx");
  const data = await read("src/data/weather-layers.js");
  const reader = await read("src/warstwy/Reader.jsx");
  const map = await read("src/warstwy/ReaderMap.jsx");
  const bar = await read("src/warstwy/Navigation.jsx");
  const styles = await read("src/warstwy/reader.css");

  assert.match(app, /<WindyReader initialLayer=\{initialLayer\}/);
  assert.match(bar, /"layers\/decoder\/" \+ topic.id, "Jak czytać Windy"/);
  assert.match(bar, /Wybierz warstwę\. Teraz:/);
  assert.match(reader, /<LayerBar reader/);
  assert.match(reader, /<ReaderMap/);
  assert.match(reader, /Co jeszcze warto sprawdzić/);
  assert.match(reader, /<Footnotes topic=\{topic\} scene=\{scene\}/);
  assert.match(map, /<Contrast id=\{id\} scene=\{scene\} task=\{task\}/);
  assert.match(map, /aria-label="Legenda"/);
  assert.match(data, /cloud-base/);
  assert.match(data, /cloud-tops/);
  assert.match(data, /rain-thunder/);
  assert.match(data, /CAPE jest wynikiem obliczenia/);
  assert.match(styles, /\.wr-valley\s*\{/);
  assert.match(styles, /\.wr-pin:focus-visible/);
});

test("the Layers page includes a source-aware interactive sounding laboratory", async () => {
  const app = await read("src/App.jsx");
  const data = await read("src/data/soundings.js");
  const projection = await read("src/lib/sounding.js");
  const styles = await read("src/styles.css");

  assert.match(app, /Jak pogoda zmienia się z wysokością/);
  assert.match(app, /Pomiar radiosondą/);
  assert.match(app, /Profil prognozowany/);
  assert.match(app, /Profile w tej pracowni/);
  assert.match(app, /Pięć kroków czytania profilu/);
  assert.match(app, /Temperatura i punkt rosy/);
  assert.match(app, /Unoszona porcja powietrza/);
  assert.match(app, /Czego ten profil nie dowodzi/);
  assert.match(app, /Który wniosek pasuje do tego przykładu/);
  assert.match(app, /aria-pressed=\{visible\[id\]\}/);
  assert.match(app, /aria-live="polite"/);
  assert.match(data, /Stratus uwięziony pod inwersją/);
  assert.match(data, /Wilgotny dół pod ciepłą pokrywą/);
  assert.match(data, /Głęboka chwiejność powierzchniowa/);
  assert.match(data, /Chwiejność wyniesiona ponad stabilnym dołem/);
  assert.match(projection, /Math\.log/);
  assert.match(projection, /temperatureFraction/);
  assert.match(styles, /\.sounding-workbench\s*\{/);
  assert.match(styles, /\.sounding-profile--temperature/);
  assert.match(styles, /\.sounding-feedback\.wrong/);
});

test("the cloud atlas exposes a prominent evidence-aware search", async () => {
  const app = await read("src/App.jsx");
  const styles = await read("src/styles.css");

  assert.match(app, /Wyszukiwarka chmur/);
  assert.match(app, /Co widzisz na niebie\?/);
  assert.match(app, /type="search"/);
  assert.match(app, /Wyczyść wyszukiwanie/);
  assert.match(app, /Wyniki w całej klasyfikacji/);
  assert.match(app, /Hasła WMO/);
  assert.match(app, /Rodzaje chmur/);
  assert.match(app, /Wyszukiwanie obejmuje wszystkie wysokości/);
  assert.match(app, /if \(nextQuery\.trim\(\)\) setLevel\("wszystkie"\)/);
  assert.match(app, /searchCloudAtlas/);
  assert.match(app, /searchTaxonomyTerms/);
  assert.match(styles, /\.atlas-search\s*\{/);
  assert.match(styles, /\.atlas-search__field:focus-within/);
  assert.match(styles, /\.atlas-term-results\s*\{/);
});

test("the field observer replaces the shallow binary key with transparent hypotheses", async () => {
  const app = await read("src/App.jsx");

  assert.match(app, /function FieldObserver/);
  assert.match(app, /Co pasuje do Twoich odpowiedzi\?/);
  assert.match(app, /Co pasuje/);
  assert.match(app, /Co nie pasuje/);
  assert.match(app, /Co jeszcze sprawdzić/);
  assert.match(app, /Dwie pierwsze propozycje/);
  assert.match(app, /fieldHypotheses\(ranked\)/);
  assert.match(app, /first && second &&/);
  assert.doesNotMatch(app, /function DecisionKey/);
});

test("the atlas includes a full differential comparison laboratory", async () => {
  const app = await read("src/App.jsx");
  const comparison = await read("src/data/comparison.js");

  assert.match(app, /function CloudComparison/);
  assert.match(app, /Porównanie rodzajów/);
  assert.match(app, /Zmień rodzaj/);
  assert.match(app, /Sprawdź też, jak powstają, zmieniają się i wiążą z pogodą/);
  assert.match(app, /atlasDestination\(routeDetail, routePayload/);
  assert.match(app, /initialComparisonIds=\{atlasTarget.comparisonIds\}/);
  assert.match(comparison, /Znaczenie operacyjne i ograniczenia/);
  assert.match(comparison, /Co łatwo pomylić/);
});

test("authoritative source links use verified current destinations", async () => {
  const sources = await read("src/data/sources.js");

  assert.match(
    sources,
    /faa\.gov\/regulationspolicies\/handbooksmanuals\/aviation\/faa-h-8083-28b-aviation-weather-handbook/,
  );
  assert.doesNotMatch(sources, /regulations_policies|handbooks_manuals/);
  assert.match(sources, /cloudatlas\.wmo\.int\/en\/upper-atmospheric-clouds\.html/);
  assert.match(sources, /cloudatlas\.wmo\.int\/en\/identifying-clouds\.html/);
  assert.match(sources, /aviationweather\.gov\/help\/data\//);
  assert.match(sources, /community\.windy\.com\/topic\/43145\/cloud-tops-lower-than-cloud-base/);
  assert.match(sources, /community\.windy\.com\/topic\/7102\/is-the-cloud-base-layer-in-agl-or-msl/);
});

test("external sources and image provenance have a scheduled link monitor", async () => {
  const packageJson = JSON.parse(await read("package.json"));
  const workflow = await read(".github/workflows/check-links.yml");
  const monitor = await read("scripts/check-links.mjs");

  assert.equal(packageJson.scripts["check:links"], "node scripts/check-links.mjs");
  assert.match(workflow, /schedule:/);
  assert.match(workflow, /npm run check:links/);
  assert.match(monitor, /sourceList/);
  assert.match(monitor, /cloud\.images\.map/);
  assert.match(monitor, /url: image\.page/);
  assert.match(monitor, /page or file you requested cannot be found/i);
  assert.match(monitor, /expected content marker/);
});

test("the iOS package embeds the complete production app", async () => {
  const packageJson = JSON.parse(await read("package.json"));
  const capacitor = await read("capacitor.config.ts");
  const entry = await read("src/main.jsx");

  assert.equal(packageJson.version, "1.0.0");
  assert.equal(packageJson.scripts["ios:sync"], "CHMURNIK_BASE_PATH=/ npm run build -- --mode native && cap sync ios");
  assert.equal(packageJson.scripts["release:ios:testflight"], "sh scripts/upload-ios-testflight.sh");
  assert.ok(packageJson.dependencies["@capacitor/core"]);
  assert.ok(packageJson.dependencies["@capacitor/ios"]);
  assert.match(capacitor, /appId: "cloud\.chmurnik\.app"/);
  assert.match(capacitor, /webDir: "dist"/);
  assert.match(capacitor, /launchAutoHide: true/);
  const splashTimeout = Number(capacitor.match(/launchShowDuration:\s*(\d+)/)?.[1]);
  assert.ok(splashTimeout > 0 && splashTimeout <= 3000, "Native startup must release touch input even if the web load event stalls");
  assert.match(entry, /SplashScreen\.hide\(/);
  assert.match(entry, /Capacitor\.isNativePlatform\(\)/);
  assert.match(entry, /document\.documentElement\.classList\.add\("native-ios"\)/);
  assert.match(entry, /else if \("serviceWorker" in navigator/);
});

test("the iOS shell respects safe areas and release metadata", async () => {
  const styles = await read("src/zgrywa.css");
  const project = await read("ios/App/App.xcodeproj/project.pbxproj");
  const info = await read("ios/App/App/Info.plist");

  assert.match(styles, /html\.native-ios \.app-header/);
  assert.match(styles, /env\(safe-area-inset-top\)/);
  assert.match(styles, /env\(safe-area-inset-bottom\)/);
  assert.match(styles, /html\.native-ios \.bottom-nav button\s*\{[^}]*min-height: 56px/s);
  assert.match(project, /DEVELOPMENT_TEAM = 78N6WG8P57/g);
  assert.match(project, /PRODUCT_BUNDLE_IDENTIFIER = cloud\.chmurnik\.app/g);
  assert.equal([...project.matchAll(/TARGETED_DEVICE_FAMILY = "1,2"/g)].length, 4);
  assert.match(project, /SUPPORTS_MACCATALYST = YES/);
  assert.match(info, /<key>ITSAppUsesNonExemptEncryption<\/key>\s*<false\/>/s);
  assert.match(info, /UIStatusBarStyleDarkContent/);
  const phoneOrientations = info.match(/<key>UISupportedInterfaceOrientations<\/key>\s*<array>(.*?)<\/array>/s)?.[1];
  assert.match(phoneOrientations, /UIInterfaceOrientationPortrait/);
  assert.doesNotMatch(phoneOrientations, /Landscape/);
  assert.match(info, /<key>UISupportedInterfaceOrientations~ipad<\/key>\s*<array>.*?UIInterfaceOrientationLandscapeLeft.*?UIInterfaceOrientationLandscapeRight.*?<\/array>/s);
  assert.match(info, /UIApplicationSceneManifest/);
  assert.match(info, /UIApplicationSupportsIndirectInputEvents<\/key>\s*<true\/>/s);
});

test("the iOS artwork follows the current pink and olive CHMURNIK design", async () => {
  const appIcon = await stat(new URL(
    "../ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png",
    import.meta.url,
  ));
  const launchImage = await stat(new URL(
    "../ios/App/App/Assets.xcassets/Splash.imageset/Default@3x~universal~anyany.jpg",
    import.meta.url,
  ));
  const sourceIcon = await stat(new URL("../resources/icon.png", import.meta.url));
  const assetScript = await read("scripts/generate-ios-assets.mjs");

  assert.ok(appIcon.size > 100_000);
  assert.ok(launchImage.size > 100_000);
  assert.ok(sourceIcon.size > 100_000);
  assert.match(assetScript, /jpeg\(\{/);
  assert.match(assetScript, /for \(const scale of \[1, 2, 3\]\)/);
});
