import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, mkdir, writeFile, mkdtemp, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { createServer as createSecureServer } from "node:https";
import path from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { clouds } from "../src/data/clouds.js";
import { reportFor, scales, skills } from "../src/laboratory/metar/reports.js";
import { deal, verdicts } from "../src/laboratory/metar/stamps.js";
import { machineFor } from "../src/laboratory/metar/encoding.js";
import { dailyKey, dailyTask } from "../src/laboratory/metar/daily.js";
import { choices } from "../src/laboratory/metar/comparisons.js";

const { values } = parseArgs({ options: {
  "before-dir": { type: "string" }, "after-dir": { type: "string" },
  "path-prefix": { type: "string", default: "/" },
  "playwright-path": { type: "string" }, "browser-path": { type: "string" },
  engine: { type: "string", default: "chromium" },
  persistent: { type: "boolean", default: false },
  "loopback-http": { type: "boolean", default: false },
  "legacy-metar": { type: "boolean", default: false },
  "legacy-guide": { type: "boolean", default: false },
  "tls-key": { type: "string" }, "tls-cert": { type: "string" },
  "offline-method": { type: "string", default: "browser" },
  output: { type: "string", default: "build/offline-upgrade-qa" },
} });
assert(values["before-dir"] && values["after-dir"], "Two immutable build directories are required");
const prefix = values["path-prefix"];
const oldStation = values["legacy-metar"];
const oldGuide = values["legacy-guide"];
assert.ok(!(oldStation && oldGuide), "One interrupted shift per upgrade");
assert.ok(!(oldStation || oldGuide) || prefix === "/chmurnik/");
assert(["/", "/chmurnik/"].includes(prefix), "Use root builds or the /chmurnik/ Pages build");
assert(["chromium", "webkit"].includes(values.engine));
assert(["browser", "server-disconnect"].includes(values["offline-method"]));
assert.equal(Boolean(values["tls-key"]), Boolean(values["tls-cert"]), "Both local TLS files are required");
if (values["loopback-http"]) assert(values.engine === "webkit" && !values["tls-key"]);
const engines = await import(values["playwright-path"] ? pathToFileURL(values["playwright-path"]).href : "playwright");
const before = path.resolve(values["before-dir"]), after = path.resolve(values["after-dir"]);
const output = path.resolve(values.output);
await mkdir(output, { recursive: true });
const hash = (value) => createHash("sha256").update(value).digest("hex");
const receipt = async dir => ({
  html: hash(await readFile(path.join(dir, "index.html"))),
  worker: hash(await readFile(path.join(dir, "service-worker.js"))),
});
const report = { before: await receipt(before), after: await receipt(after), engine: values.engine,
  profile: values.persistent ? "fresh temporary persistent" : "fresh private", checks: {} };
report.offlineMethod = values["offline-method"];
report.after.workshop = hash(await readFile(path.join(after, "pogoda-preview/index.html")));
report.after.workshopManifest = hash(await readFile(path.join(after, "pogoda-preview/bundle-manifest.json")));
assert.notEqual(report.before.worker, report.after.worker, "Actual different service workers required");
const expectedPhotos = {};
for (const file of new Set(clouds.flatMap(cloud => cloud.images.map(image => image.src.replace(/^\//, ""))))) {
  const bytes = await readFile(path.join(after, file));
  assert.equal(hash(bytes), hash(await readFile(path.join(before, file))), "This case requires unchanged atlas photos");
  expectedPhotos[prefix + file] = hash(bytes);
}
const mime = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".webmanifest": "application/manifest+json", ".jpg": "image/jpeg", ".png": "image/png", ".avif": "image/avif",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const headers = new Map();
for (const dir of [before, after]) {
  if (prefix !== "/") {
    headers.set(dir, { Vary: "Accept-Encoding", "Access-Control-Allow-Origin": "*" });
    continue;
  }
  const apache = await readFile(path.join(dir, ".htaccess"), "utf8");
  headers.set(dir, Object.fromEntries([...apache.matchAll(/^\s*Header always set ([\w-]+) "([^"]+)"/gm)]
    .map(match => [match[1], match[2]])));
  if (values["loopback-http"]) {
    // Only the local HTTP fixture: WebKit otherwise tries TLS on its loopback port.
    const h = headers.get(dir);
    const policy = h["Content-Security-Policy"];
    assert(policy.endsWith("; upgrade-insecure-requests"));
    h["Content-Security-Policy"] = policy.slice(0, -"; upgrade-insecure-requests".length);
    report.localTestOnly = "WebKit HTTP loopback: CSP upgrade omitted in the test server, no file changes";
  }
}
let active = before, browser, context, profile, page, reachable = true, phase = "baseline";
const errors = [];
const requestFailures = [];
const serve = async (req, res) => {
  if (!reachable) { req.socket.destroy(); return; }
  try {
    const directory = active;
    const url = new URL(req.url, "http://localhost");
    if (!url.pathname.startsWith(prefix)) { res.writeHead(404).end(); return; }
    const requested = "/" + decodeURIComponent(url.pathname.slice(prefix.length));
    const file = path.resolve(directory, `.${requested === "/" ? "/index.html" : requested}`);
    if (!file.startsWith(`${directory}${path.sep}`) || requested.includes("..")) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    // As on Pages, the browser may still have the previous HTML in its HTTP cache.
    const policy = prefix === "/chmurnik/" ? "max-age=600" : "no-store";
    res.writeHead(200, { ...headers.get(directory), "Content-Type": mime[path.extname(file)] || "application/octet-stream", "Cache-Control": policy });
    res.end(body);
  } catch { res.writeHead(404).end(); }
};
const tls = values["tls-key"] ? {
  key: await readFile(values["tls-key"]), cert: await readFile(values["tls-cert"]),
} : null;
const loopback = handler => tls ? createSecureServer(tls, handler) : createServer(handler);
const server = loopback(serve);
await new Promise((resolve, reject) => { server.once("error", reject); server.listen(0, "127.0.0.1", resolve); });
const base = `${values["tls-key"] ? "https" : "http"}://127.0.0.1:${server.address().port}${prefix}`;
report.prefix = prefix;
report.transport = values["tls-key"] ? "loopback HTTPS with temporary self-signed test certificate" : "loopback HTTP";
try {
  // Only a fresh test profile and public atlas fixture; never the owner's browser.
  const options = { viewport: { width: 390, height: 844 }, locale: "pl-PL", reducedMotion: "reduce",
    ignoreHTTPSErrors: Boolean(values["tls-cert"]) };
  if (values.persistent) {
    profile = await mkdtemp(path.join(output, "profile-"));
    context = await engines[values.engine].launchPersistentContext(profile, { ...options, headless: true, executablePath: values["browser-path"] });
  } else {
    browser = await engines[values.engine].launch({ headless: true, executablePath: values["browser-path"] });
    context = await browser.newContext(options);
  }
  page = await context.newPage();
  const offline = async value => {
    if (values["offline-method"] === "browser") await context.setOffline(value);
    else reachable = !value;
  };
  page.setDefaultTimeout(20000);
  page.on("pageerror", e => errors.push({ phase, message: e.message }));
  page.on("requestfailed", request => requestFailures.push({ url: request.url(), error: request.failure()?.errorText }));
  await page.addInitScript(() => {
    window.__qaDatabaseErrors = [];
    for (const method of ["get", "getAll", "count", "put"]) {
      const original = IDBObjectStore.prototype[method];
      IDBObjectStore.prototype[method] = function (...args) {
        try {
          const request = original.apply(this, args);
          request.addEventListener("error", () => window.__qaDatabaseErrors.push({ method, name: request.error?.name, message: request.error?.message }));
          return request;
        } catch (error) {
          window.__qaDatabaseErrors.push({ method, name: error.name, message: error.message });
          throw error;
        }
      };
    }
  });
  const ready = async () => {
    await page.locator("h1").first().waitFor();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const skip = page.getByRole("button", { name: "Pomiń", exact: true });
    if (await skip.isVisible()) await skip.click();
  };
  const stored = () => page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open("chmurnik-observations", 1);
      request.onsuccess = () => resolve(request.result); request.onerror = () => reject(request.error);
    });
    const digest = async bytes => [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))]
      .map(v => v.toString(16).padStart(2, "0")).join("");
    const result = { localStorage: Object.fromEntries(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])), stores: {} };
    for (const name of ["entries", "photos", "meta"]) {
      const items = await new Promise((resolve, reject) => {
        const tx = db.transaction(name), store = tx.objectStore(name), keys = store.getAllKeys(), values = store.getAll();
        tx.oncomplete = () => resolve({ keys: keys.result, values: values.result }); tx.onerror = () => reject(tx.error);
      });
      result.stores[name] = await Promise.all(items.values.map(async (value, i) => {
        const bytes = value instanceof Blob ? await value.arrayBuffer()
          : value?.format === "image-bytes-v1" ? value.bytes : null;
        return [items.keys[i], bytes
          ? { size: bytes.byteLength, type: value.type, sha256: await digest(bytes) } : value];
      }));
    }
    db.close();
    return result;
  });
  await page.goto(`${base}#/journal`);
  await ready();
  await page.getByRole("button", { name: "Dodaj wpis", exact: true }).click();
  const sample = path.join(before, "assets/clouds/cumulus.jpg");
  await page.getByLabel("Zdjęcie nieba (opcjonalnie)").setInputFiles({
    name: "cumulus.jpg", mimeType: "image/jpeg", buffer: await readFile(sample),
  });
  await page.getByLabel("Notatka", { exact: true }).fill("QA: zachowaj zdjęcie i notatkę przy aktualizacji offline.");
  await page.getByLabel("Własne rozpoznanie").selectOption("cumulus");
  await page.getByAltText("Zdjęcie do zapisania", { exact: true }).waitFor();
  await page.getByAltText("Zdjęcie do zapisania", { exact: true }).evaluate(image => image.decode());
  await page.getByRole("button", { name: "Zapisz obserwację", exact: true }).click();
  await page.getByRole("button", { name: "Zapisz zmiany", exact: true }).waitFor();
  await page.getByLabel("Ulubiona obserwacja").check();
  await page.getByRole("button", { name: "Zapisz zmiany", exact: true }).click();
  await page.waitForFunction(async () => {
    const db = await new Promise(resolve => { const r = indexedDB.open("chmurnik-observations", 1); r.onsuccess = () => resolve(r.result); });
    const entries = await new Promise(resolve => { const r = db.transaction("entries").objectStore("entries").getAll(); r.onsuccess = () => resolve(r.result); });
    db.close(); return entries.length === 1 && entries[0].favorite === true;
  });
  const observationRoute = new URL(page.url()).hash;
  // The old lesson asked for the dew point in the sixth step. A new
  // lesson starts with the air temperature in that very same code.
  if (oldGuide) {
    const prior = await context.newPage();
    try {
      await prior.goto(base + "#/laboratorium/metar");
      await prior.getByRole("button", { name: "Zacznij z przewodnikiem" }).click();
      for (const id of ["direction", "sky", "visibility", "time", "speed", "temperature"]) {
        const { token, value } = reportFor(0).question[id];
        await prior.locator(".met-precise select").selectOption(String(scales[id].values.indexOf(value)));
        await prior.getByRole("radio", { name: token, exact: true }).check();
        if (id === "temperature") break;
        await prior.getByRole("button", { name: "Sprawdź parę" }).click();
        await prior.locator(".met-result[data-ok=true] .lab-primary").click();
      }
    } finally { await prior.close(); }
  }
  // Only for baselines containing the original station. The old bundle,
  // not a manually constructed storage fixture, writes the partial answers.
  if (oldStation) {
    const prior = await context.newPage();
    try {
      await prior.goto(base + "#/laboratorium/metar");
      await prior.getByRole("button", { name: "Spróbuj samodzielnie" }).click();
      const { token } = reportFor(1).question.time;
      await prior.getByRole("radio", { name: token, exact: true }).check();
      await prior.goto(base + "#/laboratorium/metar/stemple");
      const card = deal(0, 1)[0];
      await prior.getByRole("radio", { name: verdicts[card.mark], exact: true }).check();
      await prior.getByRole("radio", { name: card.token, exact: true }).check();
    } finally { await prior.close(); }
  }
  const originalStorage = await stored();
  report.originalStorageSha256 = hash(JSON.stringify(originalStorage));
  assert.equal(originalStorage.stores.photos.length, 1);
  // A persistent profile can finish saving the observation while the
  // offline package is still installing. Wait for the worker controlling
  // this document before sending it the first atlas request.
  await page.waitForFunction(() => navigator.serviceWorker.controller?.state === "activated",
    undefined, { timeout: 45000 });
  await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    if (registration.active !== navigator.serviceWorker.controller)
      throw new Error("Unexpected worker controlling the baseline document");
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("Atlas cache timed out")), 45000);
      const receive = event => {
        if (!event.data?.type?.startsWith("CHMURNIK_ATLAS_CACHE")) return;
        clearTimeout(timeout); navigator.serviceWorker.removeEventListener("message", receive);
        if (event.data.type === "CHMURNIK_ATLAS_CACHED") resolve(); else reject(new Error("Atlas download failed"));
      };
      navigator.serviceWorker.addEventListener("message", receive);
      registration.active.postMessage({ type: "CACHE_ATLAS" });
    });
  });
  report.beforeCaches = await page.evaluate(() => caches.keys());
  await offline(true);
  await page.reload();
  await ready();
  await page.getByRole("button", { name: "Zapisz zmiany", exact: true }).waitFor();
  assert.equal(hash(JSON.stringify(await stored())), report.originalStorageSha256);
  report.checks.baselineOffline = true;
  await offline(false);
  const oldScripts = await page.evaluate(() => [...document.scripts].map(s => s.src).filter(Boolean));
  active = after;
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  await page.locator(".app-update-notice").waitFor();
  assert.deepEqual(await page.evaluate(() => [...document.scripts].map(s => s.src).filter(Boolean)), oldScripts,
    "Waiting update does not replace the running app without acceptance");
  report.checks.notice = true;
  const pending = await page.evaluate(async ({ prefix, oldKeys }) => {
    const names = (await caches.keys()).filter(key => key.startsWith("chmurnik-") && !oldKeys.includes(key));
    if (names.length !== 1) throw new Error("Missing or ambiguous waiting version");
    const cache = await caches.open(names[0]);
    const read = async file => (await cache.match(prefix + file)).text();
    return {
      html: await read(""),
      workshop: await read("pogoda-preview/index.html"),
      workshopManifest: await read("pogoda-preview/bundle-manifest.json"),
    };
  }, { prefix, oldKeys: report.beforeCaches });
  report.installation = Object.fromEntries(Object.entries(pending).map(([key, text]) => [key, hash(text)]));
  for (const [file, digest] of Object.entries(report.installation)) {
    assert.equal(digest, report.after[file], `Waiting worker must contain the new ${file}`);
  }
  report.checks.currentDocuments = true;
  await offline(true);
  phase = "upgrade";
  await Promise.all([page.waitForEvent("load"),
    page.locator(".app-update-notice").getByRole("button", { name: "Odśwież" }).click()]);
  await ready();
  const scripts = await page.evaluate(html => {
    const sources = doc => [...doc.scripts].map(script => script.getAttribute("src")).filter(Boolean);
    return { loaded: sources(document), expected: sources(new DOMParser().parseFromString(html, "text/html")) };
  }, pending.html);
  assert.ok(scripts.expected.length);
  assert.deepEqual(scripts.loaded, scripts.expected, "The accepted update loads the exact new app bundle");
  assert.equal(hash(await page.evaluate(async key => (await caches.match(key)).text(), prefix)), report.after.html,
    "Offline navigation is backed by the exact new release HTML");
  await page.getByRole("button", { name: "Zapisz zmiany", exact: true }).waitFor();
  // 1.8 adds one language marker at first launch. Compare *all* prior
  // entries, image bytes, metadata and local keys, including bookmarks.
  const snapshot = async (choice) => {
    const current = await stored();
    const key = "chmurnik:language:v1";
    if (!Object.hasOwn(originalStorage.localStorage, key) && Object.hasOwn(current.localStorage, key)) {
      const language = current.localStorage[key];
      if (!choice) assert(["pl", "auto"].includes(language));
      report.initialPreference ??= language;
      assert.equal(language, choice ?? report.initialPreference);
      delete current.localStorage[key];
    }
    return current;
  };
  assert.deepEqual(await snapshot(), originalStorage, "Previous storage survives update exactly");
  assert.equal(hash(JSON.stringify(await snapshot())), report.originalStorageSha256, "Existing data digest");
  report.checks.storageAfterUpdate = true;
  report.checks.activationOffline = true;
  report.afterCaches = await page.evaluate(() => caches.keys());
  await offline(true);
  await page.goto(`${base}${observationRoute}`);
  await ready();
  await page.getByRole("button", { name: "Zapisz zmiany", exact: true }).waitFor();
  await page.waitForFunction(() => document.querySelector("img.sky-detail-photo")?.naturalWidth > 0);
  assert.equal(hash(JSON.stringify(await snapshot())), report.originalStorageSha256);
  report.checks.photoAndStorageOffline = true;
  if (report.initialPreference) {
    const button = name => page.getByRole("button", { name, exact: true });
    const polish = "Język / Language · Polski";
    const favorite = page.getByLabel("Ulubiona obserwacja");
    await favorite.uncheck();
    await button(polish).click();
    await button("English").click();
    await page.getByRole("dialog").getByRole("alert").getByText(/niezapisane/).waitFor();
    await button("Zamknij").click();
    await favorite.check();
    await button(polish).click();
    await button("English").click();
    await button("Save changes").waitFor();
    await page.waitForFunction(() => document.querySelector("img.sky-detail-photo")?.naturalWidth > 0);
    assert.equal(new URL(page.url()).hash, observationRoute);
    assert.deepEqual(await snapshot("en"), originalStorage);
    await page.reload();
    await button("Save changes").waitFor();
    await button("Language / Język · English").click();
    const back = report.initialPreference === "auto" ? /^Automatic/ : /^Polski$/;
    await page.getByRole("dialog").getByRole("button", { name: back }).click();
    await button("Zapisz zmiany").waitFor();
    assert.equal(new URL(page.url()).hash, observationRoute);
    assert.deepEqual(await snapshot(), originalStorage);
    report.checks.unsavedEditProtected = true;
    report.checks.languageRoundTripOffline = true;
  }
  report.atlas = await page.evaluate(async expected => {
    const results = [];
    for (const [url, sha256] of Object.entries(expected)) {
      try {
        const response = await fetch(url);
        const buffer = await response.arrayBuffer();
        const actual = [...new Uint8Array(await crypto.subtle.digest("SHA-256", buffer))].map(v => v.toString(16).padStart(2, "0")).join("");
        results.push({ url, ok: response.ok && actual === sha256 });
      } catch { results.push({ url, ok: false }); }
    }
    return results;
  }, expectedPhotos);
  await page.screenshot({ path: path.join(output, "offline-observation.png"), fullPage: true });
  assert.equal(report.atlas.filter(r => r.ok).length, 30, "All downloaded atlas photos survive offline upgrade");
  report.checks.atlasOffline = true;
  // Both production paths now support illustrated offline lessons.
  {
    await page.goto(base + "#/atlas/compare/cirrus,cirrostratus/2");
    await page.reload();
    await page.locator(".comparison-reel").getByText("Ujęcie 2 z 3").waitFor();
    const photos = page.locator(".comparison-cloud-strip img");
    assert.equal(await photos.count(), 2);
    for (const img of await photos.all()) await img.evaluate(el => el.decode());
    await page.locator(".comparison-reel button").click();
    await page.locator(".comparison-reel").getByText("Ujęcie 3 z 3").waitFor();
    for (const img of await photos.all()) await img.evaluate(el => el.decode());
    report.checks.offlineComparison = true;

    const tap = name => page.getByRole("button", { name, exact: true }).click();
    const images = async (selector, count = 1) => {
      const list = page.locator(selector);
      await list.first().waitFor();
      assert.equal(await list.count(), count);
      for (const img of await list.all()) await img.evaluate(el => el.decode());
    };
    await page.goto(base + "#/atlas/rysuj");
    await page.reload();
    await tap("Kłąb");
    await tap("Kowadło");
    await images('.felt-print[src*="lab-plate-incus-"]');
    await tap("Podpisz chmurę");
    await page.getByRole("textbox", { name: "Który to rodzaj chmury?" }).fill("Cb");
    await tap("Sprawdź podpis");
    await page.getByText("Trafny podpis", { exact: true }).waitFor();
    await tap("Atlas chmur");
    await tap("Zdjęcie");
    await images(".felt-photo img");
    await page.goto(base + "#/atlas/zestaw/congestus,calvus");
    await images(".felt-curtain img", 2);
    await tap("Porównaj zdjęcia");
    await images(".felt-photo-pair img", 2);
    await page.reload();
    await images('.felt-photo-pair img[src*="lab-sky-ho-jj"]');
    await images('.felt-photo-pair img[src*="lab-przyklad-calvus"]');
    await tap("Ilustracje");
    await images(".felt-curtain img", 2);
    report.checks.offlinePlates = true;

    await page.goto(base + "#/atlas/encyclopedia/volutus/pokaz");
    await page.reload();
    const lesson = page.locator('.term-detail [data-study="volutus"]');
    await images('.term-detail [data-study="volutus"][data-view="drawing"] .shape-print');
    await lesson.getByRole("button", { name: "Ilustracja, punkt 2: Wolne niebo", exact: true }).click();
    await lesson.getByRole("button", { name: "Oba", exact: true }).click();
    await images('.term-detail [data-study="volutus"] .shape-print', 2);
    await images('.term-detail .felt-photo img[src*="lab-przyklad-volutus"]');
    assert.equal(await lesson.locator(".shape-trace").count(), 2);
    await page.locator(".term-detail .shape-difference button").click();
    await images('.term-detail [data-study="arcus"][data-view="drawing"] .shape-print');
    await tap("Wróć do: volutus");
    await images('.term-detail [data-study="volutus"] .shape-print');
    await tap("Zamknij hasło");
    await page.locator(".term-detail").waitFor({ state: "hidden" });
    report.checks.offlineIllustratedTerms = true;

    for (const key of ["nlc", "aurora", "nacre"]) {
      await page.goto(base + "#/atlas/noc/" + key);
      await images('.felt-print[src*="lab-plate-' + key + '-"]');
      await tap("Zdjęcie");
      await images(".felt-photo img");
    }
    await tap("Pogoda kosmiczna i lot");
    await images(".flight-cover");
    await tap("Rozwiąż cztery przypadki");
    await page.locator(".flight-telegram button").first().waitFor();
    report.checks.offlineSkyAndAviation = true;

    await page.goto(base + "#/learn/spojrzenia");
    await page.reload();
    await images(".sky-poster img", 3);
    await page.getByRole("link", { name: /Szkoła patrzenia/ }).click();
    await images(".lab-photo-pick img");
    report.checks.offlineTrials = true;

    await page.goto(base + "#/laboratorium/metar/pulap");
    await page.reload();
    await page.getByRole("button", { name: "Bez zmiany", exact: true }).click();
    await page.getByRole("button", { name: "Dodaj 1/8", exact: true }).click();
    await page.locator(".ceiling-key").waitFor();
    assert.equal(await page.locator(".ceiling-level[data-active=true]").innerText(), "1200 ft");
    await page.locator(".ceiling-runway").evaluate(el => el.decode());
    await page.locator(".ceiling-bank img").first().evaluate(el => el.decode());
    await page.reload();
    await page.getByRole("button", { name: "Odejmij jedną ósmą" }).click();
    assert.equal(await page.locator(".ceiling-level[data-active=true]").innerText(), "2600 ft");
    report.checks.offlineCeiling = true;

    await page.goto(base + "#/laboratorium");
    const pending = page.locator(".lab-returns .ceiling-invite");
    await pending.getByText("Wróć do modelu").waitFor();
    await pending.click();
    await page.locator(".ceiling-key").waitFor();
    assert.equal(await page.locator(".ceiling-level[data-active=true]").innerText(), "2600 ft");
    await page.getByRole("link", { name: "Lekcja", exact: true }).click();
    const card = page.locator("#chapter-lotnictwo-03.is-active:focus .chapter-trial");
    await card.waitFor();
    await card.scrollIntoViewIfNeeded();
    for (const img of await card.locator("img").all()) await img.evaluate(el => el.decode());
    await card.click();
    await page.locator(".ceiling-key").waitFor();
    report.checks.offlineChapterTrip = true;

    await page.goto(base + "#/laboratorium/metar");
    await page.reload();
    if (oldStation) {
      const question = reportFor(1).question;
      const radio = name => page.getByRole("radio", { name, exact: true });
      assert.ok(await radio(question.time.token).isChecked());
      const order = [...skills.slice(3), ...skills.slice(0, 3)];
      for (const id of order) {
        await page.locator(".met-precise select").selectOption(String(scales[id].values.indexOf(question[id].value)));
        if (id !== "time") await radio(question[id].token).check();
        await page.locator(".met-board .lab-primary").click();
        await page.locator(".met-result[data-ok=true] .lab-primary").click();
      }
      await page.getByText("Trafne pary bez podpowiedzi: 7 z 7.").waitFor();
      await page.getByRole("button", { name: "Stacja METAR", exact: true }).click();
      await page.locator(".stamp-invite").click();
      for (const [i, card] of deal(0, 1).entries()) {
        const mark = radio(verdicts[card.mark]), group = radio(card.token);
        if (!i) assert.ok(await mark.isChecked() && await group.isChecked());
        else { await mark.check(); await group.check(); }
        await page.locator(".stamp-board .lab-primary").click();
        await page.locator(".met-result[data-ok=true] .lab-primary").click();
      }
      await page.locator(".stamp-summary").waitFor();
      await page.getByRole("link", { name: "Wróć na stację" }).click();
      report.checks.legacyMetar = true;
    }
    if (oldGuide) {
      await page.getByRole("heading", { name: "Ile stopni miał punkt rosy?" }).waitFor();
      assert.ok(await page.getByRole("radio", { name: "14/09", exact: true }).isChecked());
      assert.equal(await page.locator(".met-presets output").innerText(), "9°C");
      await page.getByRole("button", { name: "Sprawdź odpowiedź" }).click();
      await page.locator(".met-result[data-ok=true] .lab-primary").click();
      await page.getByRole("radio", { name: "Q1011", exact: true }).check();
      await page.getByRole("button", { name: "1011 hPa", exact: true }).click();
      await page.getByRole("button", { name: "Sprawdź odpowiedź" }).click();
      await page.locator(".met-result[data-ok=true] .lab-primary").click();
      await page.getByText("Trafne odpowiedzi z przewodnikiem: 7 z 7.").waitFor();
      await page.getByRole("button", { name: "Stacja METAR", exact: true }).click();
      report.checks.legacyGuide = true;
    }
    await page.locator(".met-art img").first().evaluate(img => img.decode());
    await page.getByRole("button", { name: oldGuide ? "Powtórz od zera" : "Zacznij od zera" }).click();
    await page.getByRole("heading", { name: "Ile stopni jest na lotnisku?" }).waitFor();
    await page.getByRole("radio", { name: "Q1011", exact: true }).check();
    await page.locator(".met-round .met-face").waitFor();
    report.checks.offlineStation = true;

    // Interrupt a correction after just the code was fixed. No
    // network or second scored attempt should be needed to finish it.
    await page.getByRole("button", { name: "9°C", exact: true }).click();
    await page.getByRole("button", { name: "Sprawdź odpowiedź", exact: true }).click();
    await page.getByRole("button", { name: "Popraw krok po kroku" }).click();
    const corrected = page.getByRole("button", { name: "14°C", exact: true });
    assert.equal(await corrected.count(), 0);
    const clue = page.getByRole("radio", { name: "14/09", exact: true });
    await clue.check();
    await corrected.waitFor();
    await page.reload();
    await page.locator(".met-repair h1:focus").waitFor();
    assert.ok(await clue.isChecked());
    await corrected.click();
    assert.equal(await corrected.getAttribute("aria-pressed"), "true");
    await page.locator(".met-repair p[data-correct=true]").waitFor();
    await page.getByRole("button", { name: "Wróć do wyjaśnienia" }).click();
    await page.locator(".met-result[data-ok=false]").waitFor();
    report.checks.offlineCorrection = true;

    await page.goto(base + "#/laboratorium/metar/dzis");
    await page.reload();
    await page.locator(".daily-flight img").first().evaluate(img => img.decode());
    await page.locator(".daily-message[data-side=a] input").first().check();
    const storedDaily = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), dailyKey);
    await page.reload();
    assert.ok(await page.locator(".daily-message[data-side=a] input").first().isChecked());
    const pair = dailyTask(storedDaily);
    for (const side of ["a", "b"]) {
      await page.locator(".daily-message[data-side=" + side + "]").getByRole("radio", { name: pair[side].token, exact: true }).check();
    }
    await page.locator(".daily-options").getByRole("radio", { name: choices[pair.answer], exact: true }).check();
    await page.getByRole("button", { name: "Sprawdź porównanie" }).click();
    await page.getByText("Trafnie! +1").waitFor();
    report.checks.offlineDaily = true;

    await page.goto(base + "#/laboratorium/metar/maszyna");
    await page.locator(".machine-start img").evaluate(img => img.decode());
    await page.getByRole("button", { name: "Piszę z pamięci" }).click();
    const input = page.getByRole("textbox", { name: "Twój kod" });
    const clock = machineFor(0).steps[0].code;
    await input.fill(clock);
    await page.reload();
    assert.equal(await input.inputValue(), clock);
    await input.press("Enter");
    await page.getByText("Trafnie! +1").waitFor();
    report.checks.offlineMachine = true;

    // A different local origin has neither an installed shell nor the album.
    // Refuse a required file until the user gets a chance to retry in place.
    await offline(false);
    let blocked = true, refused = 0;
    const fresh = loopback((req, res) => {
      if (blocked && req.url === prefix + "icons/icon-192.png") {
        refused++;
        res.writeHead(503, { "Cache-Control": "no-store" }).end();
      } else serve(req, res);
    });
    await new Promise((resolve, reject) => {
      fresh.once("error", reject);
      fresh.listen(0, "127.0.0.1", resolve);
    });
    try {
      const url = new URL(base);
      url.port = fresh.address().port;
      await page.goto(url.href + "#/atlas");
      await ready();
      const lifetime = await page.evaluate(() => performance.timeOrigin);
      const atlas = page.locator(".atlas-offline");
      await atlas.getByRole("button", { name: "Pobierz atlas" }).click();
      await atlas.getByRole("alert").waitFor();
      assert.ok(refused, "Interrupted the initial offline installation");
      blocked = false;
      await atlas.getByRole("button", { name: "Ponów pobieranie" }).click();
      await atlas.getByRole("button", { name: "Gotowy offline" }).waitFor();
      assert.equal(await page.evaluate(() => performance.timeOrigin), lifetime);
      await offline(true);
      await page.reload();
      await atlas.getByRole("button", { name: "Gotowy offline" }).waitFor();
      assert.match(await atlas.getByRole("status").innerText(), /30 z 30/);
      report.checks.retryFailedFirstInstall = true;
    } finally {
      await new Promise(resolve => fresh.close(resolve));
    }
  }
  report.baselineErrors = errors.filter(error => error.phase === "baseline");
  report.candidateErrors = errors.filter(error => error.phase === "upgrade");
  assert.deepEqual(report.candidateErrors, [], "No errors from the candidate after activation");
  report.result = "PASS";
} catch (error) {
  report.result = "FAIL"; report.error = error.stack; process.exitCode = 1;
  report.pageErrors = errors;
  report.requestFailures = requestFailures;
  if (page) {
    report.workerState = await page.evaluate(async () => {
      const r = await navigator.serviceWorker.getRegistration();
      return { active: r?.active?.state, waiting: r?.waiting?.state, installing: r?.installing?.state,
        controller: navigator.serviceWorker.controller?.state, caches: await caches.keys() };
    }).catch(() => null);
    report.databaseErrors = await page.evaluate(() => window.__qaDatabaseErrors).catch(() => []);
    report.pageText = await page.locator("body").innerText().catch(() => "unavailable");
    await page.screenshot({ path: path.join(output, "failure.png"), fullPage: true }).catch(() => {});
  }
} finally {
  const cleanupErrors = [];
  for (const resource of [context, browser]) {
    try { await resource?.close(); } catch (error) { cleanupErrors.push(error.message); }
  }
  if (profile) await rm(profile, { recursive: true, force: true });
  await new Promise(resolve => server.close(resolve));
  if (cleanupErrors.length) {
    report.cleanupErrors = cleanupErrors;
    report.result = "FAIL";
    process.exitCode = 1;
  }
  await writeFile(path.join(output, "report.json"), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
}
