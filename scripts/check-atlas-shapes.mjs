// Local builds only. Example: node scripts/check-atlas-shapes.mjs --engine webkit --width 390
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { preview } from "vite";
import { clouds } from "../src/data/clouds.js";
import { fieldFrame } from "../src/laboratory/field-frames.js";
import { galleryFeatures } from "../src/laboratory/photo-clues.js";
import { taxonomyTerms } from "../src/data/encyclopedia.js";
import { plates } from "../src/sky-atlas/plates.js";
import { studyArt, studyTerm, studyPlate } from "../src/sky-atlas/cechy/studies.js";

const { values } = parseArgs({ options: {
  "playwright-path": { type: "string" }, engine: { type: "string", default: "chromium" },
  width: { type: "string", default: "390" }, height: { type: "string", default: "844" },
  dist: { type: "string", default: "dist" }, root: { type: "boolean" }, native: { type: "boolean" },
  offline: { type: "boolean" }, book: { type: "string" }, axe: { type: "string" },
  output: { type: "string", default: "build/atlas-shapes" }, smoke: { type: "boolean" },
  zoom: { type: "boolean" }, motion: { type: "boolean" },
} });
assert.ok(["webkit", "chromium", "firefox"].includes(values.engine));
const width = Number(values.width);
const height = Number(values.height);
const { book, native, offline } = values;
const pw = await import(values["playwright-path"] ? pathToFileURL(values["playwright-path"]).href : "playwright");
const prefix = values.root || native ? "/" : "/chmurnik/";
assert.ok(!offline || (!book && !native && values.engine === "chromium"));
const dest = resolve(values.output);
const report = { engine: values.engine, width, height, book: !!book, native: !!native, offline: !!offline,
  terms: [], genera: [], plates: [], checks: 0, tries: 0, scans: 0, issues: [], errors: [] };
let server, browser, page, last;
await mkdir(dest, { recursive: true });
const out = name => resolve(dest, name);
const shot = name => page.screenshot({ path: out(name + ".png"), animations: "disabled" });
const btn = (root, name) => root.getByRole("button", { name, exact: typeof name === "string" });
async function press(locator) {
  if (width <= 760) await locator.tap();
  else await locator.click();
}
async function scan(locator, label) {
  if (!values.axe) return;
  if (!await page.evaluate(() => !!window.axe)) await page.addScriptTag({ path: values.axe });
  const result = await locator.evaluate(async node => {
    const { violations } = await window.axe.run(node, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      resultTypes: ["violations"],
    });
    return violations.map(v => ({ id: v.id, n: v.nodes.length, target: v.nodes[0].target, reason: v.nodes[0].failureSummary }));
  });
  report.scans++;
  for (const problem of result) report.issues.push({ label, ...problem });
}

async function frame(study, x, mode, clue) {
  const panel = study.locator(".shape-pictures");
  const expected = mode === "pair" ? 2 : 1;
  await panel.locator("img").first().waitFor();
  assert.equal(await panel.locator("img").count(), expected, last);
  const state = await study.evaluate(async el => {
    const dialog = el.closest("[role=dialog]") || el.closest("main");
    const imgs = [...el.querySelectorAll(".shape-sheet img")];
    await Promise.all(imgs.map(img => img.decode()));
    const items = imgs.map(img => {
      const area = img.closest(".shape-frame,.felt-scene");
      const bounds = area.getBoundingClientRect();
      const pins = [...area.querySelectorAll("button:is(.felt-pin,.shape-pin)")];
      return {
        fullWidth: img.naturalWidth, fullHeight: img.naturalHeight, alt: img.alt,
        ratio: bounds.width / bounds.height, w: bounds.width, h: bounds.height,
        pins: pins.length, selected: pins.findIndex(p => p.getAttribute("aria-pressed") === "true"),
        traced: !!area.querySelector(".felt-trace path,.shape-trace :is(ellipse,path)"),
        line: area.querySelector(".shape-trace path,.felt-trace path")?.getAttribute("d"),
      };
    });
    const overflow = [document.documentElement, dialog, el, el.querySelector(".shape-copy")].some(
      node => node.scrollWidth > node.clientWidth + 2);
    const text = [...el.querySelectorAll(".shape-reading")].map(node => node.innerText).join(" ");
    return { items, overflow, mode: el.dataset.view, id: el.dataset.study, text };
  });
  assert.equal(state.id, x.id);
  assert.equal(state.mode, mode);
  assert.equal(state.overflow, false, "overflow: " + last);
  for (const [i, info] of state.items.entries()) {
    const photo = mode === "photo" || i === 1;
    const source = photo ? x.photo : studyArt(x.art);
    const rows = !photo && source.row !== undefined ? 3 : 1;
    assert.equal(info.fullWidth, source.width, last);
    assert.equal(info.fullHeight, source.height * rows, last);
    assert.equal(info.alt, photo ? x.photoAlt : x.alt);
    assert.ok(info.w > 115 && info.h >= 64, last + " small frame: " + info.w + "/" + info.h);
    assert.ok(Math.abs(info.ratio - source.width / source.height) < .035, "cropped: " + last);
    assert.equal(info.pins, 2);
    assert.equal(info.selected, clue ?? -1);
    assert.equal(info.traced, clue != null);
    if (clue != null) {
      const expectedClue = x.clues[clue][photo ? "photo" : "drawing"];
      assert.ok(state.text.includes(expectedClue.text), last);
      assert.equal(info.line, expectedClue.line, last);
    }
  }
  if (mode !== "drawing") {
    const byline = study.locator(".shape-byline");
    const text = await byline.textContent();
    assert.ok(text.includes(x.photo.author) && text.includes(x.photo.license), last);
    assert.equal(await byline.locator("a").first().getAttribute("href"), x.photo.page);
  }
  report.checks++;
}
async function exercise(root, x, full = true) {
  const study = root.locator('.shape-study[data-study="' + x.id + '"]');
  const pin = study.locator(".shape-sheet").first().locator(".shape-pin,.felt-pin");
  last = x.id + " / illustration";
  await pin.first().waitFor();
  await frame(study, x, "drawing");
  await press(pin.nth(1));
  await frame(study, x, "drawing", 1);
  if (full || !x.plate) await scan(study, last);
  last = x.id + " / photo";
  await press(btn(study, "Zdjęcie"));
  await study.locator(".shape-pin").first().waitFor();
  await frame(study, x, "photo", 1);
  await press(study.locator(".shape-pin").first());
  await frame(study, x, "photo", 0);
  if (full) {
    await press(btn(study, "Ukryj punkty"));
    assert.equal(await study.locator(".shape-pin,.shape-trace").count(), 0);
    await press(btn(study, "Pokaż punkty"));
    await press(btn(study, "Zbliż szczegół"));
    assert.equal(await study.locator(".shape-pin").count(), 0);
    assert.equal(await study.locator(".shape-trace").count(), 1);
    await press(btn(study, "Całe zdjęcie"));
    await press(btn(study, "Oba"));
    await study.locator(".shape-sheet").first().locator(".shape-pin,.felt-pin").first().waitFor();
    await frame(study, x, "pair", 0);
    await press(study.locator(".felt-photo .shape-pin").nth(1));
    await frame(study, x, "pair", 1);
    last = x.id + " / pair";
    await scan(study, last);
    if (["volutus","unc","cataractagenitus","noctilucent"].includes(x.id)) await shot("para-" + x.id);
    last = x.id + " / try";
    await press(btn(study, "Spróbuj bez podpowiedzi"));
    const target = study.locator(".shape-target");
    await target.waitFor();
    assert.equal(await study.locator(".shape-instruction").textContent(), x.clues[1].photo.task, x.id);
    await page.waitForFunction(() => document.activeElement?.classList.contains("shape-target"));
    assert.equal(await study.locator(".shape-pin,.shape-trace,.felt-cues").count(), 0);
    assert.equal(await target.getAttribute("aria-label"), "Wskaż na zdjęciu");
    assert.ok(await target.evaluate((button, task) =>
      document.getElementById(button.getAttribute("aria-describedby"))?.textContent.includes(task), x.clues[1].photo.task));
    assert.equal(await root.locator(".shape-contrast:visible,.term-detail-body:visible,.detail-body:visible,.felt-note:visible").count(), 0);
    await target.press("ArrowRight");
    await target.press("Shift+ArrowUp");
    const point = study.locator(".shape-mark");
    assert.deepEqual(await point.evaluate(el => [el.style.left, el.style.top]), ["55%", "49%"]);
    await press(target);
    const pos = await point.evaluate(el => [parseFloat(el.style.left), parseFloat(el.style.top)]);
    assert.ok(pos.every(v => Math.abs(v - 50) < 3), "point not relative to photo: " + pos);
    if (["volutus","fib","uncinus"].includes(x.id)) await scan(study, last);
    await press(btn(study, "Porównaj z atlasem"));
    await study.locator(".shape-sheet.felt-photo .shape-legend").waitFor();
    assert.equal(await study.locator(".shape-legend").getAttribute("data-line"), String(!!x.clues[1].photo.line));
    await frame(study, x, "photo", 1);
    assert.equal(await point.count(), 1);
    await press(study.locator(".felt-cues button").first());
    assert.equal(await point.count(), 0);
    await press(btn(study, "Ilustracja"));
    await frame(study, x, "drawing", 0);
    report.tries++;
  }
}

try {
  let base;
  if (book) base = pathToFileURL(resolve(book)).href;
  else {
    server = await preview({ base: prefix, build: { outDir: values.dist }, preview: { host: "127.0.0.1", port: 0 } });
    base = "http://127.0.0.1:" + server.httpServer.address().port + prefix;
  }
  browser = await pw[values.engine].launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width, height }, hasTouch: width <= 760, isMobile: width <= 760 && values.engine !== "firefox",
    locale: "pl-PL", timezoneId: "Europe/Warsaw", reducedMotion: values.motion ? "no-preference" : "reduce",
    serviceWorkers: offline ? "allow" : "block",
  });
  if (native) await context.addInitScript(() => { window.CapacitorCustomPlatform = { name: "ios" }; });
  if (book) {
    await context.route(/^https?:/, route => { report.errors.push("external request"); return route.abort(); });
    if (values.engine === "chromium") await context.setOffline(true);
  }
  page = await context.newPage();
  page.setDefaultTimeout(7500);
  page.on("pageerror", e => report.errors.push(e.message.slice(0, 130)));
  page.on("response", r => { if (r.status() >= 400) report.errors.push(new URL(r.url()).pathname.slice(0, 120)); });
  page.on("console", e => { if (e.type() === "error") report.errors.push(e.text().slice(0, 150)); });
  last = "volutus / entry";
  const dialog = page.locator(".term-detail,.cloud-detail");
  await page.goto(book ? base : base + "#/atlas/encyclopedia/volutus/pokaz");
  await page.evaluate(() => document.fonts.ready);
  if (await page.locator(".onboarding-close").count()) await page.locator(".onboarding-close").click();
  if (offline) {
    await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 60000 });
    report.shell = await page.evaluate(async () => {
      const keys = await caches.keys();
      const names = (await (await caches.open(keys.find(k => k.startsWith("chmurnik-")))).keys()).map(q => new URL(q.url).pathname);
      return { total: names.length, drawings: names.filter(n => n.includes("lab-detal-")).length,
        photos: names.filter(n => n.includes("lab-przyklad-")).length };
    });
    assert.equal(report.shell.drawings, 12);
    assert.equal(report.shell.photos, 40);
    await context.setOffline(true);
    await page.reload();
    if (await page.locator(".onboarding-close").count()) await page.locator(".onboarding-close").click();
  }
  if (values.zoom) await page.addStyleTag({ content: "html { font-size: 200% !important }" });
  await dialog.locator('[data-study="volutus"]').waitFor();
  if (!book) {
    const sandbox = prefix === "/chmurnik/";
    assert.equal(await page.locator(".app-header [data-preview]").count(), sandbox ? 1 : 0);
    assert.equal((await page.title()).includes("Podgląd 1.6"), sandbox);
  }
  if (!book && !offline) {
    last = "volutus / recovery";
    const study = dialog.locator('[data-study="volutus"]');
    await page.route("**/lab-przyklad-volutus*.webp", route =>
      route.fulfill({ contentType: "image/webp", body: "invalid" }), { times: 1 });
    await press(btn(study, "Spróbuj bez podpowiedzi"));
    const retry = btn(study, "Spróbuj ponownie");
    await retry.waitFor();
    await page.waitForFunction(() => document.activeElement?.closest(".shape-missing"));
    assert.equal(await study.getByRole("alert").innerText(), "Nie udało się otworzyć zdjęcia.");
    assert.equal(await btn(study, "Pokaż przykład").isVisible(), false);
    await retry.press("Enter");
    await study.locator(".shape-target").waitFor();
    await study.locator(".shape-print").evaluate(img => img.decode());
    await page.waitForFunction(() => document.activeElement?.classList.contains("shape-target"));
    await press(btn(study, "Do ilustracji"));
    await study.locator(".shape-pin").first().waitFor();
    report.recovered = true;
  }
  await press(dialog.locator(".shape-contrast button"));
  await dialog.locator('[data-study="arcus"]').waitFor();
  await press(btn(dialog, "Wróć do: volutus"));
  await dialog.locator('[data-study="volutus"]').waitFor();
  await scan(dialog, "term dialog");
  await press(btn(dialog, "Zamknij hasło"));
  const grid = page.locator(".term-grid");
  const search = page.locator(".encyclopedia-tools input");
  await grid.first().waitFor();
  assert.equal(await grid.count(), 1);
  if (!book) {
    await page.waitForFunction(() => !window.location.hash.includes("pokaz"));
    await page.locator(".term-card-main").first().waitFor();
    assert.equal(await search.inputValue(), "volutus");
    assert.equal(await page.locator(".term-card-main").count(), 1);
    await search.fill("");
  }
  last = "thumbnails";
  const entries = grid.locator(".term-card-main");
  await grid.locator(".shape-mini").nth(48).waitFor();
  const collapsed = await entries.evaluateAll(items => items.filter(item => {
    const thumb = item.querySelector(".shape-mini");
    const row = item.closest(".term-card");
    return !thumb || thumb.clientHeight < 60 || thumb.clientWidth < 118 || row.scrollWidth > row.clientWidth + 2
      || row.scrollHeight > row.clientHeight + 2;
  }).map(item => item.querySelector("strong").textContent));
  assert.deepEqual(collapsed, []);
  assert.equal(await entries.count(), 49);
  await scan(grid, last);
  const card = name => grid.locator(".term-card").filter({ has: page.getByText(name, { exact: true }) });
  for (const term of taxonomyTerms) {
    if (values.smoke && !["fibratus","volutus","tuba","flumen","polar-stratospheric"].includes(term.id)) continue;
    last = term.id + " / open";
    const entry = card(term.name).locator(".term-card-main");
    await entry.scrollIntoViewIfNeeded();
    await page.waitForFunction(name => {
      const row = [...document.querySelectorAll(".term-card-main")].find(el => el.querySelector("strong").textContent === name);
      return row?.querySelector("img")?.naturalWidth > 0;
    }, term.name);
    await entry.locator("img").evaluate(img => img.decode());
    await press(entry);
    await exercise(dialog, studyTerm(term));
    assert.equal(await dialog.locator(".shape-references a").first().getAttribute("href"), studyTerm(term).wmo);
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await grid.count(), 1);
    report.terms.push(term.id);
    if (report.terms.length % 10 === 0) console.log(report.terms.length, "entries");
  }
  last = "index / search by a landmark";
  report.vocabulary = [];
  for (const [query, label, key, dialogName, point] of [
    ["wolne niebo", "Wolne niebo", "volutus", "Zamknij hasło", 1],
    ["dlugi walec", "Długi walec", "volutus", "Zamknij hasło", 0],
    ["zagiety koniec", "Zagięty koniec", "unc", "Zamknij kartę", 0],
    ["bez przeswitow", "Bez prześwitów", "ns", "Zamknij kartę", 0],
  ]) {
    await search.fill(query);
    const target = entries.filter({ hasText: "Pokaż: " + label }).first();
    await target.waitFor();
    assert.ok(await target.evaluate(node => node.scrollWidth <= node.clientWidth + 2), query);
    await press(target);
    const detail = dialog.locator('[data-study="' + key + '"][data-view="drawing"]');
    await detail.waitFor();
    await detail.locator('.shape-pin[aria-pressed=true]').waitFor();
    assert.equal(await detail.locator('.shape-pin[aria-pressed=true]').textContent(), String(point + 1));
    await press(btn(dialog, "Oba"));
    await dialog.locator('.shape-sheet [aria-pressed=true]').nth(1).waitFor();
    assert.equal(await dialog.locator('.shape-pin[aria-pressed=true]').count(), 2);
    await press(btn(dialog, dialogName));
    await dialog.waitFor({ state: "hidden" });
    assert.equal(await search.inputValue(), query);
    report.vocabulary.push(key);
  }
  last = "volutus / compatible genus";
  await search.fill("volutus");
  await press(entries.first());
  await press(dialog.locator(".term-detail-body button").filter({ hasText: "Stratocumulus" }).first());
  await dialog.locator(".shape-origin").waitFor();
  await press(btn(dialog, "Wróć do hasła: volutus"));
  await dialog.locator('[data-study="volutus"]').waitFor();
  await press(btn(dialog, "Zamknij hasło"));
  assert.equal(await search.inputValue(), "volutus");
  assert.equal(await entries.count(), 1);
  last = "fibratus / genus link";
  await search.fill("fibratus");
  await press(btn(card("fibratus"), "Ci: otwórz Cirrus"));
  await dialog.locator('[data-study="fib"] .felt-pin').first().waitFor();
  await press(btn(dialog, "Zdjęcie"));
  await press(btn(dialog, "Haczyki"));
  await dialog.locator('[data-study="unc"][data-view="drawing"]').waitFor();
  if (!offline) {
    await press(btn(dialog, /^Galeria i lupa/));
    await dialog.locator("img").evaluateAll(images => Promise.all(images.map(i => i.decode())));
    await press(btn(dialog, "Kształt na ilustracji"));
    await dialog.locator('[data-study="unc"][data-view="drawing"]').waitFor();
  }
  await press(btn(dialog, "Zamknij kartę"));
  assert.equal(await search.inputValue(), "fibratus");
  await search.fill("");
  if (book) await press(btn(page.locator("nav.book-nav"), "Rodzaje · 10"));
  else await press(page.getByRole("tab", { name: /^Rodzaje/ }));
  const genera = page.locator(".felt-grid");
  await genera.waitFor();
  for (const cloud of clouds) {
    if (values.smoke && !["cirrus","cumulus","altostratus"].includes(cloud.id)) continue;
    last = cloud.id + " / genus";
    await press(btn(genera, cloud.name + ", " + cloud.polish));
    const subject = book ? dialog : page.locator(".shape-atlas");
    const ids = plates.filter(p => p.cloudId === cloud.id);
    await subject.locator('.shape-study[data-study="' + ids[0].key + '"]').waitFor();
    for (const [index, plate] of ids.entries()) {
      if (index) {
        const option = btn(subject.locator(".felt-variants"), plate.label);
        await option.focus();
        await option.press("Enter");
        await subject.locator('.shape-study[data-study="' + plate.key + '"]').waitFor();
        assert.ok(await option.evaluate(n => n === document.activeElement), "variant lost focus: " + plate.key);
      }
      await exercise(subject, studyPlate(plate));
      report.plates.push(plate.key);
    }
    if (book) await press(btn(dialog, "Zamknij kartę"));
    report.genera.push(cloud.id);
  }
  if (!book) {
    last = "main atlas";
    const main = page.locator(".shape-atlas");
    await main.waitFor();
    const change = btn(main, "Następny rodzaj");
    const before = page.url();
    await change.focus();
    await change.press("Enter");
    await page.waitForFunction(before => location.href !== before, before);
    assert.ok(await change.evaluate(node => document.activeElement === node), "main chooser lost focus");
    await main.locator(".shape-study[data-view=drawing]").waitFor();
  }
  // An entry reached from the index must compare the selected form, not
  // silently reset to the first illustration of that genus.
  if (!offline) {
    const pair = page.locator(".felt-compare");
    report.pairs = [];
    const selectedPair = async () => Promise.all(["Lewa plansza", "Prawa plansza"].map(name =>
      pair.getByRole("combobox", { name }).inputValue()));
    const ordered = [...plates.filter(p => p.key !== "fib"), plates.find(p => p.key === "fib")];
    for (const plate of ordered) {
      if (values.smoke && !["congestus", "fractus", "fib"].includes(plate.key)) continue;
      last = plate.key + " / compare from card";
      if (book) {
        await press(btn(page.locator("nav.book-nav"), "Rodzaje · 10"));
        await press(btn(genera, plate.cloud.name + ", " + plate.cloud.polish));
      } else {
        await page.goto(base + "#/atlas/compare/" + plate.cloudId);
      }
      await dialog.locator(".shape-lesson").waitFor();
      if (plates.find(p => p.cloudId === plate.cloudId) !== plate) {
        await press(btn(dialog.locator(".felt-variants"), plate.label));
      }
      await dialog.locator('.shape-study[data-study="' + plate.key + '"]').waitFor();
      const other = plates.find(p => p.key === plate.pair);
      await press(btn(dialog, "Porównaj z " + other.name));
      await pair.waitFor();
      assert.deepEqual(await selectedPair(), [plate.key, other.key], last);
      report.pairs.push(plate.key);
    }
    last = "gallery from two Cirrus illustrations";
    await press(btn(pair, "Zdjęcia"));
    await press(btn(pair, "Zdjęcia tego rodzaju"));
    await press(btn(dialog, "Kształt na ilustracji"));
    await dialog.locator('[data-study="fib"]').waitFor();
    await press(btn(dialog, "Zamknij kartę"));
    last = "gallery / more photos / matched drawings";
    await press(btn(pair, "Granica wieży"));
    await press(btn(pair, "Więcej zdjęć i cech"));
    const field = page.locator(".cloud-comparison");
    await field.waitFor();
    for (let i = 0; i < 3; i++) {
      if (i) await press(btn(field, "Pokaż inne zdjęcia"));
      await field.getByText("Ujęcie " + (i + 1) + " z 3", { exact: true }).waitFor();
      const row = field.locator(".comparison-cloud-strip img");
      assert.deepEqual(await row.evaluateAll(nodes => nodes.map(n => n.alt)),
        ["cumulus", "cumulonimbus"].map(id => fieldFrame(id, i).note));
      // Wait until the replacements have entered WebKit's lazy image queue.
      for (const img of await row.all()) await img.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => {
        const photos = [...document.querySelectorAll(".comparison-cloud-strip img")];
        return photos.length === 2 && photos.every(img => img.complete && img.naturalWidth > 0);
      });
      await row.evaluateAll(nodes => Promise.all(nodes.map(n => n.decode())));
    }
    await scan(field, "different field examples");
    await press(btn(field, "Nałóż na siebie ilustracje"));
    await pair.waitFor();
    assert.deepEqual(await selectedPair(), ["cumulus", "cumulonimbus"].map(id => galleryFeatures[fieldFrame(id, 2).id][0]));
    report.fieldReturn = true;
  }
  assert.equal(report.errors.length, 0, JSON.stringify(report.errors.slice(0, 3)));
  assert.equal(report.issues.length, 0, JSON.stringify(report.issues.slice(0, 2)));
  console.log("PASS", report.engine, width, report.terms.length, "terms,", report.genera.length,
    "genera,", report.plates.length, "plates,", report.tries, "attempts,", report.checks, "views,", report.scans, "scans");
  report.done = true;
} catch (error) {
  console.error(last, error.message.slice(0, 520));
  report.failure = last;
  if (page) await shot("error").catch(() => {});
  throw error;
} finally {
  await writeFile(out("report.json"), JSON.stringify(report, null, 2) + "\n");
  await browser?.close();
  await server?.close();
}
