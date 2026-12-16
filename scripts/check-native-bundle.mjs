import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: {
  app: { type: "string" }, output: { type: "string" }, laboratory: { type: "boolean" }, atlas: { type: "boolean" },
} });
assert(values.app, "Pass --app with the actual built .app directory");
const root = fileURLToPath(new URL("../", import.meta.url));
const app = resolve(values.app);
const mac = existsSync(resolve(app, "Contents/Info.plist"));
const content = mac ? resolve(app, "Contents") : app;
const resources = mac ? resolve(content, "Resources") : content;
const info = JSON.parse(execFileSync("plutil", ["-convert", "json", "-o", "-", resolve(content, "Info.plist")], { encoding: "utf8" }));
assert(["cloud.chmurnik.app", "cloud.chmurnik.qa.v4.development"].includes(info.CFBundleIdentifier));
const files = (base, sub = "") => readdirSync(resolve(base, sub), { withFileTypes: true }).flatMap(entry => {
  assert(!entry.isSymbolicLink(), `Unexpected bundle symlink: ${sub}/${entry.name}`);
  const path = sub ? `${sub}/${entry.name}` : entry.name;
  return entry.isDirectory() ? files(base, path) : [path];
});
const hash = path => createHash("sha256").update(readFileSync(path)).digest("hex");
if (values.atlas) {
  // A synchronous configuration prompt before the first paint can hang WKWebView on iOS 27.
  const bridge = resolve(content, "Frameworks/Capacitor.framework", mac ? "Resources" : "", "native-bridge.js");
  const source = resolve(root, "node_modules/@capacitor/ios/Capacitor/Capacitor/assets/native-bridge.js");
  const code = readFileSync(bridge, "utf8");
  assert.ok(code.includes("CapacitorNativeConfig") && code.includes(".cookiesEnabled") && code.includes(".httpEnabled"),
    "Missing non-blocking Capacitor startup configuration");
  assert.ok(!/is(?:Cookies|Http)Enabled\s*=\s*prompt\s*\(/.test(code), "Blocking Capacitor startup prompt");
  assert.equal(hash(bridge), hash(source), "Packaged bridge does not match the installed iOS SDK");
}
const expected = files(resolve(root, "dist")).sort();
const publicDir = resolve(resources, "public");
const actual = files(publicDir).sort();
assert.deepEqual(actual.filter(file => !["cordova.js", "cordova_plugins.js"].includes(file)), expected,
  "The package must not omit current assets or retain obsolete web assets");
assert(!actual.some(file => /^(?:premiera|assetySM|ocena|aktualizacje)\//.test(file)));
const assets = {};
for (const file of expected) {
  assets[file] = hash(resolve(root, "dist", file));
  assert.equal(hash(resolve(publicDir, file)), assets[file], `Stale or changed packaged asset: ${file}`);
}
if (values.laboratory || values.atlas) {
  const scripts = pattern => actual.filter(file => pattern.test(file))
    .map(file => readFileSync(resolve(publicDir, file), "utf8")).join("\n");
  assert.equal(info.ITSAppUsesNonExemptEncryption, false);
  assert.match(scripts(/^assets\/index-.*\.js$/), /Odczytaj pogodę na lotnisku krok po kroku/);
  const laboratory = scripts(/^assets\/(?:Laboratory|MetarStation|index)-.*\.js$/);
  assert.match(laboratory, /Ile stopni jest na lotnisku/);
  assert.match(laboratory, /Zacznij od zera/);
  assert.match(laboratory, /laboratorium\/metar\/na-probe/);
  assert.doesNotMatch(readFileSync(resolve(publicDir, "index.html"), "utf8"), /["']\/chmurnik\//);
  const folders = ["src/laboratory/art"];
  if (values.atlas || actual.some(name => name.startsWith("assets/lab-plate-"))) {
    const atlas = scripts(/^assets\/(?:AtlasStudio|Studio|FieldBook|index)-.*\.js$/);
    for (const phrase of ["Narysuj chmurę", "Obłoki srebrzyste", "Pogoda dla pilotów", "TEMPO"]) {
      assert.ok(atlas.includes(phrase), "Missing atlas activity: " + phrase);
    }
    assert.match(scripts(/^assets\/SkyTrials-.*\.js$/), /Trzy spojrzenia na niebo/);
    const index = scripts(/^assets\/index-.*\.js$/);
    for (const phrase of ["Pokaż ilustrację", "Cofnij zmianę kadru", "Wróć do kadru"]) {
      assert.ok(index.includes(phrase), "Missing camera control: " + phrase);
    }
    assert.ok(actual.some(file => /^assets\/recognition-cover-.*\.webp$/.test(file)
      && assets[file] === hash(resolve(root, "src/components/recognition-cover.webp"))),
      "Missing camera artwork");
    const reader = scripts(/^assets\/Reader-.*\.js$/);
    for (const phrase of ["Czy to wiatr na pasie?", "Własna mapa", "Jak czytać Windy", "Odczytaj skalę"]) {
      assert.ok(reader.includes(phrase), "Missing map activity: " + phrase);
    }
    assert.ok(scripts(/^assets\/studio-.*\.js$/).includes("Wybierz warstwę. Teraz: "));
    folders.push("src/sky-atlas/art", "src/sky-atlas/cechy", "src/sky-trials", "src/warstwy/art");
  }
  const source = folders.flatMap(folder => files(resolve(root, folder))
    .filter(name => /(?:^|\/)lab-[^/]+\.(?:webp|jpg)$/.test(name))
    .map(name => hash(resolve(root, folder, name))));
  const packed = actual.filter(name => /^assets\/lab-.*\.(?:webp|jpg)$/.test(name));
  assert.ok(source.length > 0);
  assert.deepEqual(packed.map(file => assets[file]).sort(), source.sort(),
    "All the selected teaching artwork and field examples must be available offline");
  if (info.CFBundleShortVersionString === "1.7" || actual.some(file => file.startsWith("assets/NativeField-"))) {
    const field = scripts(/^assets\/NativeField-.*\.js$/);
    for (const text of ["Szukaj w Chmurniku", "Ruszaj na wyprawę", "Stacja METAR", "Rozpocznij wyprawę"]) {
      assert.ok(field.includes(text), "Missing field activity: " + text);
    }
    const multilingual = actual.some(file => /^assets\/language-[a-f0-9]+\.js$/.test(file));
    assert.ok(scripts(/^assets\/(?:FieldBook|index)-.*\.js$/).includes("wyprawy:v1:"));
    if (multilingual) {
      const index = scripts(/^assets\/index-.*\.js$/);
      const language = scripts(/^assets\/language-.*\.js$/);
      assert(language.includes("chmurnik:language:v1"));
      for (const prefix of ["index", "NativeField", "Reader", "SkyTrials", "Laboratory"]) {
        const pair = actual.filter(name => name.startsWith("assets/" + prefix + "-") && name.endsWith(".js"));
        assert.equal(pair.length, 2, "PL/EN programme: " + prefix);
        if (prefix === "index") for (const name of pair) assert(language.includes(name.slice(7)));
      }
      for (const text of ["Search Chmurnik", "Weather for pilots", "Draw a cloud"]) {
        assert.ok(field.includes(text), "Missing English field activity: " + text);
      }
      for (const phrase of ["Identify from a photo", "Stratocumulus castellanus", "Save changes"]) {
        assert.ok(index.includes(phrase), "Missing English control or species name: " + phrase);
      }
      for (const [source, translated] of [
        ["To zdjęcie z atlasu, nie widok dzisiejszej pogody.", "This atlas photo is for practice."],
        ["To wskazówka, nie potwierdzenie.", "Check this suggestion against the atlas before identifying the cloud."],
      ]) {
        const entries = actual.filter(name => /^assets\/index-.*\.js$/.test(name))
          .map(name => readFileSync(resolve(publicDir, name), "utf8"));
        assert(entries.some(text => text.includes(source) && !text.includes(translated)), "Missing Polish caption");
        assert(entries.some(text => text.includes(translated) && !text.includes(source)), "Missing English caption");
      }
      const art = files(resolve(root, "pages-species/art")).filter(name => name.endsWith(".webp"));
      assert.equal(art.length, 15);
      for (const file of art) {
        const digest = hash(resolve(root, "pages-species/art", file));
        assert.equal(Object.values(assets).filter(value => value === digest).length, 1, "Shared species illustration: " + file);
      }
      for (const lang of ["pl", "en"]) {
        const strings = name => JSON.parse(execFileSync("plutil", ["-convert", "json", "-o", "-", name], { encoding: "utf8" }));
        const file = lang + ".lproj/InfoPlist.strings";
        assert.deepEqual(strings(resolve(resources, file)), strings(resolve(root, "ios/App/App", file)));
      }
    } else assert.notEqual(info.CFBundleShortVersionString, "1.8", "Missing language selector");
    const code = scripts(/^assets\/.*\.js$/);
    for (const banned of [":nowy:", "demonstracja bez aparatu", "Wersja próbna", "VITE_QA_", '"/chmurnik/', "speechSynthesis"]) {
      assert.ok(!code.includes(banned), "Unexpected preview code: " + banned);
    }
    const images = ["pages-nowy/art", "pages-proby/teren/art"].flatMap(folder =>
      files(resolve(root, folder)).filter(name => name.endsWith(".webp")).map(name => resolve(root, folder, name)));
    assert.ok(images.length >= 8);
    for (const file of images) assert.ok(Object.values(assets).includes(hash(file)), "Missing field art: " + file);
    console.log(`PASS: search, field guide, local notebook and ${images.length} new field illustrations`);
  }
  console.log(`PASS: beginner METAR, local root, ${source.length} matching teaching assets`);
}
const report = { checkedAt: new Date().toISOString(), app, platform: mac ? "macOS" : "iOS/iPadOS",
  bundleId: info.CFBundleIdentifier, version: info.CFBundleShortVersionString, build: info.CFBundleVersion,
  matchedFiles: expected.length, assets, verified: true, uploaded: false };
if (values.output) writeFileSync(resolve(values.output), JSON.stringify(report, null, 2) + "\n", { mode: 0o600 });
console.log(`PASS: ${report.platform} ${report.version} (${report.build}), ${report.matchedFiles} packaged files match dist exactly. This is not an upload or App Store approval.`);
