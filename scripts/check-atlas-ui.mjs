import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { createServer } from "vite";
import { clouds } from "../src/data/clouds.js";
import { photoClues } from "../src/laboratory/photo-clues.js";
import { plateFor } from "../src/sky-atlas/plates.js";
import { galleryFeatures } from "../src/sky-atlas/cechy/studies.js";
import { cloudProfiles, taxonomyTerms } from "../src/data/encyclopedia.js";
import { getNomenclatureOrigins } from "../src/lib/nomenclature.js";

const { values } = parseArgs({ options: {
  "playwright-path": { type: "string" }, "browser-path": { type: "string" },
  native: { type: "boolean", default: false }, output: { type: "string", default: "build/atlas-ui-qa" },
} });
const { chromium } = await import(values["playwright-path"] ? pathToFileURL(values["playwright-path"]).href : "playwright");
const output = resolve(values.output);
await mkdir(output, { recursive: true });
let server;
let browser;
let page;
const errors = [];
let checked = 0;
try {
  server = await createServer({ mode: values.native ? "native" : "development", server: { host: "127.0.0.1", port: 0 }, define: {
    "import.meta.env.VITE_QA_NATIVE_LAYOUT": JSON.stringify(values.native ? "1" : "0"),
    "import.meta.env.VITE_QA_NO_ONBOARDING": '"1"',
  } });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}${server.config.base}`;
  browser = await chromium.launch({ headless: true, executablePath: values["browser-path"] });
  page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", locale: "pl-PL" });
  page.on("pageerror", (error) => errors.push(error.message));
  const checkOverflow = async (dialog, label) => {
    assert.equal(await dialog.evaluate((element) => element.scrollWidth > element.clientWidth + 1), false, label);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, label);
  };
  for (const width of [320, 390, 1100]) {
    await page.setViewportSize({ width, height: 844 });
    for (const cloud of clouds) {
      await page.goto(`${base}#/atlas/compare/${cloud.id}`);
      const dialog = page.getByRole("dialog", { name: `Monografia ${cloud.name}`, exact: true });
      await dialog.waitFor();
      await page.evaluate(() => document.fonts.ready);
      const profile = cloudProfiles[cloud.id];
      const text = await dialog.textContent();
      for (const value of [cloud.headline, cloud.trap, profile.essence, profile.composition, ...profile.aviation]) {
        assert.ok(text.includes(value), `${cloud.id}: ${value}`);
      }
      const pages = server.config.base === "/" || (server.config.base === "/chmurnik/" && !values.native);
      if (pages) {
        await dialog.locator('.shape-study[data-view="drawing"] .felt-pin').first().waitFor();
        assert.equal(await dialog.locator(".felt-pin").count(), 2);
        assert.equal(await dialog.locator(".shape-sheet.felt-photo").count(), 0);
        await dialog.getByRole("button", { name: /^Galeria i lupa/ }).click();
      }
      for (const [index, photo] of cloud.images.entries()) {
        const label = `Pokaż kadr ${index + 1} z ${cloud.images.length}`;
        await dialog.getByRole("button", { name: pages ? label : label + ": " + photo.note, exact: true }).click();
        const reveal = dialog.getByRole("button", { name: "Pokaż opis zdjęcia", exact: true });
        await reveal.waitFor();
        assert.equal(await reveal.getAttribute("aria-expanded"), "false");
        assert.equal(await dialog.getByRole("heading", { name: photo.diagnostic, exact: true }).count(), 0);
        const question = dialog.getByRole("heading", { name: photoClues[photo.id].question, exact: true });
        if (pages) {
          await question.waitFor({ state: "visible", timeout: 5000 });
          assert.equal(await dialog.getByText(photoClues[photo.id].cue, { exact: true }).count(), 0);
          await checkOverflow(dialog, photo.id + "/question/" + width);
          const sketch = dialog.locator(".shape-sketch");
          const [plate] = galleryFeatures[photo.id];
          await sketch.locator("img").evaluate(img => img.decode());
          assert.ok((await sketch.locator("img").getAttribute("src")).includes("lab-plate-" + plate + ".webp"));
          const small = await sketch.boundingBox();
          await sketch.click();
          assert.equal(await sketch.getAttribute("aria-expanded"), "true");
          assert.ok((await sketch.boundingBox()).width > small.width);
          await checkOverflow(dialog, photo.id + "/sketch/" + width);
          await sketch.click();
          assert.equal(await sketch.getAttribute("aria-expanded"), "false");
        }
        const guide = dialog.locator(".shape-field-guide");
        assert.equal(await guide.count(), 0, "The guide must not give the answer away");
        await reveal.click();
        await dialog.getByRole("heading", { name: photo.diagnostic, exact: true }).waitFor();
        assert.ok((await dialog.textContent()).includes(photo.note));
        if (pages) {
          assert.ok(await question.isVisible());
          const [key, focus] = galleryFeatures[photo.id];
          const clue = plateFor(key).clues[focus];
          await guide.getByText(clue.title, { exact: true }).waitFor();
          assert.equal(await dialog.locator(".shape-sketch").count(), 0);
          const link = await guide.getByRole("button").boundingBox();
          const sheet = await dialog.boundingBox();
          const top = await dialog.locator(".atlas-plate-title").boundingBox();
          assert.ok(link.y > top.y + top.height && link.y + link.height <= sheet.y + sheet.height + 1,
            photo.id + " / " + width + ": the highlighted sketch must be in view");
          assert.equal(await guide.locator(".felt-trace path").first().getAttribute("d"), clue.line);
          await checkOverflow(dialog, photo.id + "/" + width);
          await guide.getByRole("button", { name: "Pokaż w kadrze: " + clue.title }).click();
          const point = dialog.locator(".photo-loupe[data-reference] .lab-photo-mark");
          await point.waitFor();
          const { x, y } = photoClues[photo.id];
          assert.deepEqual(await point.evaluate(el => [el.style.left, el.style.top]), [x + "%", y + "%"]);
          await dialog.getByRole("button", { name: "Wróć do zdjęcia", exact: true }).click();
          await point.waitFor({ state: "hidden" });
        }
        assert.equal(await dialog.getByRole("button", { name: "Ukryj opis zdjęcia", exact: true }).getAttribute("aria-expanded"), "true");
        await dialog.locator("img").evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
      }
      await checkOverflow(dialog, `${cloud.id}/${width}`);
      if (["stratus", "cirrocumulus"].includes(cloud.id)) {
        await dialog.getByRole("heading", { name: "Genitus i mutatus", exact: true }).scrollIntoViewIfNeeded();
        await page.screenshot({ path: resolve(output, `${width}-${cloud.id}-origins.png`) });
      }
      await dialog.locator(".source-button").click();
      await page.getByRole("dialog", { name: "Źródła", exact: true }).waitFor();
      assert.ok(await page.getByRole("dialog", { name: "Źródła", exact: true }).getByRole("link").count() > 0);
      await page.keyboard.press("Escape");
      assert.equal(await dialog.isVisible(), true, "Closing sources preserves the cloud card");
      await page.keyboard.press("Escape");
      checked++;
    }
    await page.goto(`${base}#/atlas`);
    await page.getByRole("tab", { name: "Indeks · 49", exact: true }).click();
    await page.locator(".encyclopedia-tools").waitFor();
    const pages = await page.locator(".index-modes").count() > 0;
    const search = page.locator(".encyclopedia-tools input");
    const examples = page.locator(".nomenclature-presets summary");
    if (pages) {
      assert.ok(await search.evaluate(el => el.getBoundingClientRect().top + scrollY < 580), "Index starts on the first screen");
      await search.fill("virga");
      await page.getByRole("combobox", { name: "Kategoria pojęć" }).selectOption(taxonomyTerms.find(item => item.id === "virga").category);
      assert.equal(await page.locator(".term-card-main").count(), 1);
      await page.getByRole("button", { name: "Zbuduj nazwę" }).click();
    }
    await page.getByRole("heading", { name: "Sprawdź, jak połączyć nazwy chmur", exact: true }).waitFor();
    for (const cloud of clouds) {
      await page.locator(".nomenclature-step--genus button").filter({ has: page.getByText(cloud.name, { exact: true }) }).click();
      const origins = await page.locator('.nomenclature-step--origin optgroup[label="Chmura macierzysta"] option').evaluateAll((items) => items.map((item) => item.value));
      assert.deepEqual(origins, getNomenclatureOrigins(cloud.id).filter((item) => item.type === "mother").map((item) => item.id));
    }
    if (pages) await examples.click();
    await page.getByRole("button", { name: /Historia przemiany/ }).click();
    await page.getByText("Potwierdź, skąd znasz pochodzenie", { exact: true }).waitFor();
    await page.getByRole("checkbox", { name: /Mam podstawę do opisania pochodzenia/ }).check();
    await page.locator(".nomenclature-result.is-valid").waitFor();
    if (pages) await examples.click();
    await page.getByRole("button", { name: /Znajdź sprzeczność/ }).click();
    await page.locator(".nomenclature-result.is-conflict").waitFor();
    if (pages) {
      const current = page.locator(".nomenclature-step:not([hidden])");
      assert.equal(await current.locator('button[aria-pressed="true"]').count(), 2);
      await current.getByRole("button", { name: /opacus/ }).click();
      await page.locator(".nomenclature-result.is-valid").waitFor();
      await page.getByRole("button", { name: "Cofnij wybór" }).click();
      await page.locator(".nomenclature-result.is-conflict").waitFor();
      await checkOverflow(page.locator(".nomenclature-workshop"), `name conflict/${width}`);
      await page.getByRole("button", { name: "Zacznij od nowa" }).click();
      await current.locator("img").evaluateAll(images => Promise.all(images.map(image => image.decode())));
      assert.equal(await current.locator("img:visible").count(), clouds.length);
      await page.getByRole("button", { name: "Dalej: gatunek" }).click();
      await current.getByRole("button", { name: /stratiformis/ }).click();
      await page.getByRole("button", { name: "1. Rodzaj" }).click();
      await current.getByRole("button", { name: /Altocumulus/ }).click();
      const result = page.locator(".nomenclature-result h4");
      assert.equal(await result.textContent(), "Altocumulus stratiformis");
      await page.getByRole("button", { name: "Szukaj pojęcia" }).click();
      assert.equal(await search.inputValue(), "virga");
      assert.equal(await page.locator(".term-card-main").count(), 1);
      await page.getByRole("button", { name: "Wyczyść filtry" }).click();
      assert.equal(await page.locator(".term-card-main").count(), taxonomyTerms.length);
      await page.getByRole("button", { name: "Zbuduj nazwę" }).click();
      assert.equal(await result.textContent(), "Altocumulus stratiformis");
      await page.getByRole("button", { name: "Szukaj pojęcia" }).click();
    }
    for (const term of taxonomyTerms) {
      await search.fill(term.name);
      await page.locator(".term-card-main").filter({ has: page.getByText(term.name, { exact: true }) }).click();
      const dialog = page.getByRole("dialog", { name: `Hasło ${term.name}`, exact: true });
      await dialog.waitFor();
      const text = await dialog.textContent();
      for (const value of [term.definition, term.diagnostic]) assert.ok(text.includes(value), term.id);
      await checkOverflow(dialog, `${term.id}/${width}`);
      if (pages) {
        await dialog.locator('.shape-study[data-view="drawing"] .shape-pin').first().waitFor();
        assert.equal(await dialog.locator(".shape-pin").count(), 2, term.id);
        assert.equal(await dialog.locator(".shape-sheet.felt-photo").count(), 0, term.id);
      }
      if (["virga", "tuba"].includes(term.id)) await page.screenshot({ path: resolve(output, `${width}-${term.id}.png`) });
      await page.keyboard.press("Escape");
      checked++;
    }
    if (pages) {
      await page.goto(`${base}#/atlas/encyclopedia/virga`);
      await page.locator(".term-card-main").filter({ has: page.getByText("virga", { exact: true }) }).click();
      await page.getByRole("link", { name: /Zbadaj, gdzie znika deszcz/ }).click();
      await page.getByRole("link", { name: "Virga w indeksie WMO" }).click();
      assert.equal(await search.inputValue(), "virga");
      assert.equal(await page.locator(".term-card-main").count(), 1);
    }
    console.log(`Atlas checked: ${width}px`);
  }
  assert.deepEqual(errors, []);
  console.log(`PASS: ${checked} cloud/term/viewport checks, all photo captions, sources and canonical name choices.`);
} catch (error) {
  console.error("Browser errors:", errors);
  console.error("URL:", page?.url());
  await page?.screenshot({ path: resolve(output, "failure.png"), fullPage: true }).catch(() => {});
  throw error;
} finally {
  await browser?.close();
  await server?.close();
}
