import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { clouds } from "../src/data/clouds.js";
import { photoContrast } from "../src/laboratory/photo-pairs.js";
import { practiceCases, tafExamples } from "../src/data/field-practice.js";
import { learningModules } from "../src/data/learning.js";
import { parseObservationBackup } from "../src/lib/observations.js";
import { createServer, preview } from "vite";

const { values } = parseArgs({
  options: {
    "playwright-path": { type: "string" },
    "browser-path": { type: "string" },
    base: { type: "string" },
    output: { type: "string", default: "build/field-ui-qa" },
    native: { type: "boolean", default: false },
    preview: { type: "boolean", default: false },
    "build-dir": { type: "string" },
    capture: { type: "boolean", default: false },
    testflight: { type: "boolean", default: false },
    engine: { type: "string", default: "chromium" },
    "path-prefix": { type: "string", default: "/" },
  },
});
assert.ok(!values["build-dir"] || (values.preview && !values.base),
  "A build directory requires the local production preview.");
assert.ok(!values.testflight || (values.capture && values.native && !values.base && !values.preview),
  "Use the TestFlight fixture only with the isolated native capture test.");
assert.ok(["chromium", "webkit"].includes(values.engine));
const { [values.engine]: engine } = await import(
  values["playwright-path"]
    ? pathToFileURL(values["playwright-path"]).href
    : "playwright"
);
const output = path.resolve(values.output);
await mkdir(output, { recursive: true });
let server;
let browser;
const errors = [];
const policyViolations = [];
let page;
try {
  if (!values.base) {
    if (values.preview) {
      assert.equal(
        values.capture,
        false,
        "Capture fixtures require the isolated QA build.",
      );
      const apache = await readFile(values["build-dir"]
        ? path.join(values["build-dir"], ".htaccess") : "public/.htaccess", "utf8");
      const headers = Object.fromEntries(
        [...apache.matchAll(/^\s*Header always set ([\w-]+) "([^"]+)"/gm)].map(
          (match) => [match[1], match[2]],
        ),
      );
      server = await preview({
        base: values["path-prefix"],
        ...(values["build-dir"] ? { build: { outDir: path.resolve(values["build-dir"]) } } : {}),
        preview: { host: "127.0.0.1", port: 4177, headers },
      });
    } else {
      server = await createServer({
        mode: values.testflight ? "testflight" : "development",
        server: { host: "127.0.0.1", port: 4177 },
        define: {
          "import.meta.env.VITE_QA_NATIVE_LAYOUT": JSON.stringify(
            values.native ? "1" : "0",
          ),
          "import.meta.env.VITE_QA_NO_ONBOARDING": '"1"',
          "import.meta.env.VITE_QA_PHOTO_RECOGNITION": JSON.stringify(
            values.capture ? "result" : "",
          ),
        },
      });
      await server.listen();
    }
  }
  const base =
    values.base ||
    `http://127.0.0.1:${server.httpServer.address().port}${server.config.base}`;
  // A fresh temporary profile only. Never connect to the user's browser session.
  browser = await engine.launch({
    headless: true,
    executablePath: values["browser-path"],
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    locale: "pl-PL",
    reducedMotion: "reduce",
  });
  page = await context.newPage();
  await page.exposeFunction("recordPolicyViolation", (violation) =>
    policyViolations.push(violation),
  );
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => {
      window.recordPolicyViolation(
        `${event.effectiveDirective}: ${event.blockedURI}`,
      );
    });
  });
  page.setDefaultTimeout(15000);
  page.setDefaultNavigationTimeout(90000);
  page.on("pageerror", (error) => errors.push(error.message));
  const navigate = async (route) => {
    console.log(`Checking route: ${route}`);
    const url = new URL(base);
    url.hash = `/${route}`;
    url.searchParams.set("qa-route", route);
    await page.goto(url.href);
    await page.locator("h1").first().waitFor({ timeout: 45000 });
    // The production onboarding opens on an animation frame after the first render.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const skip = page.getByRole("button", { name: "Pomiń", exact: true });
    if (await skip.isVisible()) await skip.click();
    await page.evaluate(() => document.fonts.ready);
  };
  const screenshot = async (name) => {
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForFunction(() => [...document.images].every((image) => {
      const rect = image.getBoundingClientRect();
      const visible = rect.width > 0 && rect.height > 0 &&
        rect.bottom > 0 && rect.right > 0 && rect.top < innerHeight && rect.left < innerWidth;
      return !visible || (image.complete && image.naturalWidth > 0);
    }), undefined, { timeout: 45000 });
    await page.screenshot({ path: path.join(output, `${name}-viewport.png`) });
    await page.screenshot({
      path: path.join(output, `${name}.png`),
      fullPage: true,
    });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    );
    assert.equal(overflow, false, `Horizontal overflow: ${name}`);
  };
  if (values.capture) {
    const observationRoutes = new Set();
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await navigate("home");
      if (
        !(await page
          .getByRole("dialog", { name: "Rozpoznawanie chmur ze zdjęcia" })
          .isVisible())
      ) {
        await page
          .getByRole("button", { name: "Zrób zdjęcie", exact: true })
          .click();
      }
      await page
        .getByRole("button", { name: "Zapisz w Moim niebie" })
        .waitFor();
      const picker = page.getByRole("region", { name: "Wybór obszaru nieba" });
      const marker = picker.getByRole("button", { name: `Zaznacz proponowany fragment ${attempt + 1}`, exact: true });
      await marker.click();
      assert.equal(await marker.getAttribute("aria-pressed"), "true");
      assert.equal(await picker.getByRole("slider").count(), 1, "Only the resize corner is adjustable");
      const bounds = async () => picker.locator(".photo-region-selection").evaluate((element) => ({
        x: parseFloat(element.style.left), y: parseFloat(element.style.top),
        width: parseFloat(element.style.width), height: parseFloat(element.style.height),
      }));
      const proposed = await bounds();
      assert.ok(proposed.width > 0 && proposed.height > 0);
      const selection = picker.locator(".photo-region-selection");
      const checkCrop = async (selector, shown) => {
        const preview = await picker.locator(selector).evaluate(async img => {
          await img.decode();
          const lens = img.parentElement.getBoundingClientRect(), original = img.getBoundingClientRect();
          return { x: (lens.x-original.x)/original.width*100, y: (lens.y-original.y)/original.height*100,
            width: lens.width/original.width*100, height: lens.height/original.height*100 };
        });
        for (const axis of Object.keys(preview)) assert.ok(Math.abs(preview[axis]-shown[axis]) < .25,
          selector + " must show the selected photo coordinates on axis " + axis);
      };
      await checkCrop('.photo-suggestions button[aria-pressed=true] img', proposed);
      const undo = picker.getByRole("button", { name: "Cofnij zmianę kadru" });
      await undo.click();
      assert.equal(await selection.count(), 0);
      await picker.getByRole("button", { name: "Fragment " + (attempt + 1), exact: true }).click();
      assert.deepEqual(await bounds(), proposed, "The thumbnail and marker select the same sample");
      for (const reducedMotion of ["no-preference", "reduce"]) {
        await page.emulateMedia({ reducedMotion });
        const duration = await selection.evaluate(e => getComputedStyle(e).transitionDuration);
        assert.equal(duration.split(",").some(d => parseFloat(d) > 0), reducedMotion === "no-preference");
      }
      if (attempt === 1) {
        const surface = picker.getByRole("button", { name: "Wskaż miejsce na zdjęciu; strzałki przesuwają wybór", exact: true });
        await surface.focus();
        await surface.press("ArrowLeft");
        const moved = await bounds();
        assert.equal(moved.width, proposed.width, "Keyboard retains proposal width");
        assert.equal(moved.height, proposed.height, "Keyboard retains proposal height");
        assert.ok(moved.x < proposed.x, "Keyboard moves the existing selection");
        await picker.getByRole("button", { name: "Więcej kontekstu", exact: true }).click();
        assert.ok((await bounds()).width > moved.width);
        const grip = picker.getByRole("button", { name: /^Przesuń ramkę:/ });
        await grip.scrollIntoViewIfNeeded();
        await page.emulateMedia({ reducedMotion: "no-preference" });
        const box = await grip.boundingBox();
        const start = await bounds();
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        await page.mouse.move(box.x + box.width / 2 - 35, box.y + box.height / 2, { steps: 8 });
        assert.equal(await picker.getAttribute("data-dragging"), "true");
        assert.equal(await selection.evaluate(e => getComputedStyle(e).transitionDuration), "0s");
        await page.mouse.up();
        await page.emulateMedia({ reducedMotion: "reduce" });
        const dragged = await bounds();
        assert.ok(dragged.x < start.x && dragged.width === start.width, "Drag moves the same crop");
        const corner = picker.getByRole("slider", { name: /^Zmień rozmiar ramki:/ });
        await corner.scrollIntoViewIfNeeded();
        const cb = await corner.boundingBox();
        await page.mouse.move(cb.x+cb.width*.8, cb.y+cb.height*.8);
        await page.mouse.down();
        await page.mouse.move(cb.x+cb.width*.8-24, cb.y+cb.height*.8-24, {steps: 6});
        await page.mouse.up();
        const smaller = await bounds();
        assert.ok(smaller.width < dragged.width && smaller.x === dragged.x && smaller.y === dragged.y);
        // Reproduce iPadOS's compatibility click after it gives focus back to the dialog.
        // locator.press() would refocus the range itself and hide a broken touch handoff.
        await corner.evaluate(el => document.addEventListener("click", () => {
          el.closest('[role="dialog"]').focus({ preventScroll: true });
        }, { once: true, capture: true }));
        await corner.click();
        assert.equal(await corner.evaluate(el => el === document.activeElement), true);
        await page.keyboard.press("ArrowRight");
        assert.ok((await bounds()).width > smaller.width, "Keyboard can also resize the exact crop");
        const afterResize = await bounds();
        await page.keyboard.press("Tab");
        assert.equal(await corner.evaluate(el => el === document.activeElement), false);
        await page.keyboard.press("ArrowRight");
        assert.deepEqual(await bounds(), afterResize, "Leaving the corner must release keyboard control");
        await grip.click();
        assert.deepEqual(await bounds(), afterResize, "Touching the center handle only focuses the crop");
        const touched = await grip.boundingBox();
        const towardCenter = afterResize.x + afterResize.width / 2 < 50 ? .75 : .25;
        await grip.click({ position: { x: touched.width * towardCenter, y: touched.height * .5 } });
        const centered = await bounds();
        assert.notEqual(centered.x, afterResize.x, "A cloud inside the existing frame can still be selected");
        assert.equal(centered.width, afterResize.width, "Touch selection inside the frame retains its size");
        const area = await surface.boundingBox();
        const edge = centered.x + centered.width / 2 < 50 ? area.width - 18 : 18;
        await surface.click({ position: { x: edge, y: area.height / 2 } });
        const outside = await bounds();
        assert.notEqual(outside.x, centered.x);
        assert.equal(outside.width, centered.width, "A new point outside the frame must not reset a custom size");
        await undo.click();
        assert.deepEqual(await bounds(), centered);
        await picker.getByRole("button", { name: "Usuń zaznaczenie" }).click();
        assert.equal(await selection.count(), 0);
        await undo.click();
        assert.deepEqual(await bounds(), centered);
      }
      await screenshot(`capture-${attempt + 1}-selection`);
      await checkCrop(".photo-crop-loupe img", await bounds());
      await picker.getByRole("button", { name: "Sprawdź zaznaczony fragment", exact: true }).click();
      await page.getByText("Wynik dotyczy zaznaczonego fragmentu.", { exact: true }).waitFor();
      await page.getByRole("region", { name: "Porównanie własnego zdjęcia z atlasem" }).waitFor();
      const pixelError = await page.evaluate(async () => {
        const full = document.querySelector(".photo-region-image img");
        const result = document.querySelector(".photo-evidence-images img");
        await Promise.all([full.decode(), result.decode()]);
        const image = full.getBoundingClientRect();
        const frame = document.querySelector(".photo-region-selection").getBoundingClientRect();
        const sample = (img, x, y, w, h) => {
          const canvas = document.createElement("canvas");
          canvas.width = result.naturalWidth;
          canvas.height = result.naturalHeight;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, x, y, w, h, 0, 0, canvas.width, canvas.height);
          return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        };
        const a = sample(full, (frame.x-image.x)*full.naturalWidth/image.width,
          (frame.y-image.y)*full.naturalHeight/image.height, frame.width*full.naturalWidth/image.width,
          frame.height*full.naturalHeight/image.height);
        const b = sample(result, 0, 0, result.naturalWidth, result.naturalHeight);
        let error = 0;
        for (let i = 0; i < a.length; i++) if (i % 4 !== 3) error += Math.abs(a[i]-b[i]);
        return error / (a.length * .75);
      });
      assert.ok(pixelError < 4, `JPEG does not match the visible crop: mean channel error ${pixelError}/255`);
      if (attempt === 0) {
        console.log("Mean channel error of selected JPEG: " + pixelError.toFixed(3) + "/255");
        const result = page.locator(".photo-recognition-result");
        await page.screenshot({path: path.join(output, "capture-response.png")});
        const names = await result.locator(".photo-evidence-options strong").allTextContents();
        const ids = names.map(name => clouds.find(cloud => cloud.name === name).id);
        assert.equal(ids.length, 2);
        assert.ok((await result.locator(".photo-pair-cue").textContent()).includes(photoContrast(...ids)));
        const buttons = result.locator(".photo-evidence-images button");
        for (const index of [0, 1]) {
          const image = buttons.nth(index);
          const initial = await image.boundingBox();
          await image.click();
          assert.match(await image.getAttribute("aria-label"), /^Pomniejsz:/);
          assert.ok((await image.boundingBox()).width > initial.width);
          await image.click();
          assert.match(await image.getAttribute("aria-label"), /^Powiększ:/);
        }
        const drawing = result.getByRole("button", {name: "Pokaż ilustrację"});
        assert.equal(await drawing.count(), values.testflight ? 1 : 0);
        if (values.testflight) {
          await drawing.click();
          const guide = result.getByRole("region", {name: "Wzór z atlasu"});
          await guide.getByText(/nie wynik analizy/).waitFor();
          await guide.locator(".felt-print").evaluate(img => img.decode());
          const note = guide.getByRole("status");
          const text = await note.innerText();
          await guide.locator(".felt-pin").first().click();
          assert.notEqual(await note.innerText(), text);
          await guide.evaluate(el => el.scrollIntoView({block:"center"}));
          await page.screenshot({path: path.join(output, "capture-guide.png")});
          await result.getByRole("button", {name: "Ukryj ilustrację"}).click();
          assert.deepEqual(await bounds(), proposed, "Illustrations are instruction only");
        }
        await page.getByRole("button", { name: "Wróć do kadru" }).click();
        await picker.locator(".photo-frame-grip:focus").waitFor();
        assert.deepEqual(await bounds(), proposed);
        await page.locator(".modal-backdrop--center").click({ position: { x: 1, y: 1 } });
        assert.ok(await result.isVisible(), "A stray tap outside must not discard an open photo");
        await picker.getByRole("button", { name: "Zaznacz proponowany fragment 2", exact: true }).click();
        assert.equal(await result.count(), 0, "The previous comparison must not survive a new selection");
        assert.equal(await page.locator(".photo-frame-note").count(), 0, "Do not retain previous crop coordinates");
        await picker.getByRole("button", { name: "Sprawdź zaznaczony fragment", exact: true }).click();
        await result.waitFor();
      }
      const imageSizes = await page.locator(".photo-region-image img, .photo-evidence-images img").evaluateAll((images) =>
        Promise.all(images.map(async (image) => {
          await image.decode();
          return { width: image.naturalWidth, height: image.naturalHeight, src: image.src };
        })));
      assert.equal(imageSizes.length, 3, "Full photo, selected crop and atlas reference are retained");
      assert.equal(imageSizes[1].width, imageSizes[1].height, "Analyzed selection is the shown square");
      assert.notEqual(imageSizes[1].src, imageSizes[2].src, "Own photo is distinct from atlas evidence");
      if (attempt === 0) {
        for (const viewport of [
          { width: 320, height: 640 },
          { width: 390, height: 844 },
          { width: 844, height: 390 },
          { width: 1024, height: 768 },
          { width: 1280, height: 800 },
        ]) {
          await page.setViewportSize(viewport);
          const modal = page.getByRole("dialog", { name: "Rozpoznawanie chmur ze zdjęcia" });
          await modal.evaluate(el => el.scrollTo({top: 0, behavior: "instant"}));
          await page.screenshot({path: path.join(output, `capture-picker-${viewport.width}.png`)});
          const technical = modal.locator(".photo-technical summary");
          await technical.click();
          await technical.click();
          await modal.evaluate((element) => element.scrollTo({ top: element.scrollHeight, behavior: "instant" }));
          const headerState = await modal.evaluate((element) => {
            const header = element.querySelector(".photo-recognition-header");
            const modalRect = element.getBoundingClientRect();
            const headerRect = header.getBoundingClientRect();
            const probe = document.elementFromPoint(modalRect.left + modalRect.width / 2, modalRect.top + 2);
            const close = header.querySelector("button.icon-button");
            const rect = close.getBoundingClientRect();
            return {
              gap: headerRect.top - modalRect.top,
              headerOwnsTop: header.contains(probe),
              closeClickable: close.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2)),
              overflowing: element.scrollWidth > element.clientWidth + 1,
            };
          });
          assert.ok(Math.abs(headerState.gap) <= 1, `Sticky header leaves no exposed strip: ${JSON.stringify(headerState)} at ${viewport.width}`);
          assert.equal(headerState.headerOwnsTop, true, "Scrolled controls cannot appear above the sticky header");
          assert.equal(headerState.closeClickable, true, "Close remains clickable after scrolling");
          assert.equal(headerState.overflowing, false, "Modal does not overflow horizontally");
          await modal.getByRole("button", { name: "Zapisz w Moim niebie" }).click({ trial: true });
          await page.screenshot({ path: path.join(output, `capture-header-${viewport.width}.png`) });
        }
        await page.setViewportSize({ width: 390, height: 844 });
      }
      const selectedFrame = await bounds();
      await page.getByRole("button", { name: "Sprawdź szerszy kadr" }).click();
      await page.locator(".photo-context img").waitFor();
      await page.locator(".photo-context-note").waitFor();
      assert.deepEqual(await bounds(), selectedFrame);
      await page.getByRole("button", { name: "Otwórz opisy w atlasie" }).click();
      await page.locator(".atlas-page").waitFor();
      await page.getByRole("button", { name: "Wróć do zdjęcia" }).click();
      await picker.waitFor();
      assert.deepEqual(await bounds(), selectedFrame);
      await page.getByRole("button", { name: "Zamknij rozpoznawanie" }).click();
      await page.getByRole("button", { name: "Wróć do zdjęcia" }).click();
      assert.deepEqual(await bounds(), selectedFrame);
      await screenshot(`capture-${attempt + 1}-frame`);
      await page.getByText("Porównaj z inną chmurą", { exact: true }).click();
      await page.getByLabel("Rodzaj z atlasu").selectOption("stratocumulus");
      await page.getByText("Twój wybór z atlasu · Stratocumulus", { exact: true }).waitFor();
      await screenshot(`capture-${attempt + 1}-manual-comparison`);
      await page.getByRole("button", { name: "Zapisz w Moim niebie" }).click();
      await page.getByRole("combobox", { name: /Moje rozpoznanie/ }).waitFor();
      assert.equal(
        await page
          .getByRole("combobox", { name: /Moje rozpoznanie/ })
          .inputValue(),
        "",
      );
      assert.match(
        await page.locator(".sky-hypothesis").textContent(),
        /qa-fixture/,
      );
      observationRoutes.add(new URL(page.url()).hash);
      const editDate = page.locator('form input[type="date"]').first();
      await editDate.fill("2026-09-10");
      await page.getByRole("button", { name: "Zapisz zmiany" }).click();
      await page.getByText(/Zmiany zapisane/).waitFor();
      assert.doesNotMatch(await page.locator(".sky-hypothesis").textContent(), /Stratocumulus/i,
        "A manual atlas comparison is not a model suggestion");
      await page.reload();
      await page.getByRole("button", { name: "Zamknij rozpoznawanie" }).click();
      const discard = page.getByRole("button", { name: "Porzuć bez zapisu" });
      if (await discard.isVisible()) await discard.click();
      await page.waitForFunction(
        () => document.querySelector("img.sky-detail-photo")?.naturalWidth > 0,
      );
      const savedSize = await page.locator("img.sky-detail-photo").evaluate((image) => ({ width: image.naturalWidth, height: image.naturalHeight }));
      const scaledHeight = savedSize.width * imageSizes[0].height / imageSizes[0].width;
      assert.ok(Math.abs(savedSize.height - scaledHeight) <= 1, "Saved full photo retains its aspect ratio within one resize pixel");
      assert.match(
        await page.locator(".sky-hypothesis").textContent(),
        /qa-fixture/,
      );
      assert.equal(
        await page
          .getByRole("combobox", { name: /Moje rozpoznanie/ })
          .inputValue(),
        "",
      );
      assert.equal(await editDate.inputValue(), "2026-09-10");
      const savedFrame = await page.locator(".sky-original .photo-region-selection").evaluate(el =>
        ({ x: parseFloat(el.style.left), y: parseFloat(el.style.top), width: parseFloat(el.style.width), height: parseFloat(el.style.height) }));
      assert.deepEqual(savedFrame, selectedFrame);
      await page.getByRole("button", { name: "Ukryj zaznaczenie" }).click();
      assert.equal(await page.locator(".sky-original .photo-region-selection").count(), 0);
      await page.getByRole("button", { name: "Pokaż zaznaczenie" }).click();
      await screenshot(`capture-${attempt + 1}-saved`);
      await page
        .getByRole("button", { name: "Usuń obserwację…", exact: true })
        .click();
      await page
        .getByRole("button", { name: "Usuń tę obserwację", exact: true })
        .click();
      await page
        .getByRole("heading", { name: "Tu pojawią się Twoje obserwacje" })
        .waitFor();
    }
    assert.equal(observationRoutes.size, 2);
    await navigate("home");
    const autoOpened = page.getByRole("button", { name: "Zamknij rozpoznawanie" });
    if (await autoOpened.isVisible()) {
      await autoOpened.click();
      const discard = page.getByRole("button", { name: "Porzuć bez zapisu" });
      if (await discard.isVisible()) await discard.click();
    }
    await page.getByRole("button", { name: "Zdjęcie z biblioteki", exact: true }).click();
    await page.getByRole("button", { name: "Zaznacz proponowany fragment 1", exact: true }).click();
    await page.getByRole("button", { name: "Sprawdź zaznaczony fragment", exact: true }).click();
    await page.locator(".photo-recognition-result").waitFor();
    await page.getByRole("button", { name: "Zaznacz proponowany fragment 2", exact: true }).click();
    await page.getByRole("button", { name: "Zapisz w Moim niebie", exact: true }).click();
    await page.getByRole("combobox", { name: /Moje rozpoznanie/ }).waitFor();
    assert.equal(await page.locator(".sky-hypothesis").count(), 0, "An unanalysed replacement crop must save without the old hypothesis");
    console.log(
      "PASS: repeated fixture-photo framing, save, persistence, unconfirmed model hypothesis, and delete. This does not test physical camera hardware or model accuracy.",
    );
  } else {
    await navigate("home");
    if (values.native)
      assert.equal(await page.locator("h1").textContent(), "Poznaj chmury nad sobą");
    if (!values.native) {
      const store = page.getByRole("link", { name: "Bezpłatnie w App Store" });
      assert.equal(await store.getAttribute("href"), "https://apps.apple.com/pl/app/chmurnik/id6782159027");
      assert.equal(await page.locator('meta[property="og:url"]').getAttribute("content"), "https://chmurnik.cloud/");
      assert.ok(await page.locator(".web-app-note").isVisible());
    } else {
      assert.equal(await page.locator(".web-app-note").count(), 0);
    }
    await navigate("atlas");
    await page.locator(".skip-link").focus();
    await page.keyboard.press("Enter");
    assert.ok(new URL(page.url()).hash.includes("/atlas"), "Skip to content must preserve the current route");
    assert.equal(await page.evaluate(() => document.activeElement?.id), "main-content");
    await navigate("home");
    await screenshot("01-home-mobile");

    const dailyExercise = page.locator(".daily-sky");
    const assertConcealedDailyAnswer = async () => {
      const labels = await dailyExercise.evaluate((element) => [
        element.innerText,
        ...[...element.querySelectorAll("[alt], [title], [aria-label]")].flatMap((node) =>
          ["alt", "title", "aria-label"].map((attribute) => node.getAttribute(attribute) || "")),
      ].join(" ").toLowerCase());
      for (const cloud of clouds) assert.ok(!labels.includes(cloud.name.toLowerCase()),
        `Concealed daily exercise leaks ${cloud.name}`);
      assert.equal(await dailyExercise.locator(".text-button").count(), 0);
      assert.equal(await dailyExercise.getByRole("button", { name: "Odsłoń odpowiedź" })
        .getAttribute("aria-expanded"), "false");
    };
    await assertConcealedDailyAnswer();
    await dailyExercise.getByRole("button", { name: "Odsłoń odpowiedź" }).click();
    const dailyName = (await dailyExercise.locator("h3").innerText()).trim();
    assert.ok(clouds.some((cloud) => cloud.name === dailyName));
    const continueExercise = dailyExercise.getByRole("button", { name: `Ćwicz rozpoznawanie ${dailyName}`, exact: true });
    await continueExercise.waitFor();
    assert.equal(await dailyExercise.getByRole("button", { name: "Ukryj odpowiedź" })
      .getAttribute("aria-expanded"), "true");
    await dailyExercise.getByRole("button", { name: "Ukryj odpowiedź" }).click();
    await assertConcealedDailyAnswer();
    await dailyExercise.screenshot({ path: path.join(output, "daily-answer-concealed.png") });
    await dailyExercise.getByRole("button", { name: "Odsłoń odpowiedź" }).click();
    await continueExercise.click();
    await page.locator(".recognition-test").waitFor();
    console.log("PASS: daily answer and targeted action stay concealed until reveal; reveal/hide and follow-up training work.");

    await navigate("journal");
    await page
      .getByRole("heading", { name: "Tu pojawią się Twoje obserwacje" })
      .waitFor();
    await page.getByRole("button", { name: "Dodaj wpis", exact: true }).click();
    await page
      .getByLabel("Zdjęcie nieba (opcjonalnie)")
      .setInputFiles(
        path.resolve(
          "public",
          clouds.find((cloud) => cloud.id === "cumulus").images[0].src,
        ),
      );
    await page
      .getByLabel("Notatka", { exact: true })
      .fill("QA: obserwacja zachowana po ponownym otwarciu.");
    await page.getByLabel("Własne rozpoznanie").selectOption("cumulus");
    await page.getByAltText("Zdjęcie do zapisania", { exact: true }).waitFor();
    await page
      .getByRole("button", { name: "Zapisz obserwację", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Zapisz zmiany", exact: true })
      .waitFor();
    await page.getByLabel("Ulubiona obserwacja").check();
    await page
      .getByRole("button", { name: "Zapisz zmiany", exact: true })
      .click();
    await page
      .getByText("Zmiany zapisane.", { exact: true })
      .waitFor();
    await page.getByRole("button", { name: "Zobacz pocztówkę" }).click();
    const card = page.getByAltText("Podgląd pocztówki przed udostępnieniem");
    await card.waitFor();
    await page.waitForFunction(
      () => document.querySelector(".sky-share img")?.naturalWidth === 1080,
    );
    await screenshot("02-observation-and-postcard");
    await page.reload();
    await page.getByLabel("Ulubiona obserwacja").waitFor();
    assert.equal(
      await page.getByLabel("Ulubiona obserwacja").isChecked(),
      true,
    );
    assert.match(
      await page.getByRole("textbox", { name: /^Notatka/ }).inputValue(),
      /QA: obserwacja/,
    );

    await navigate("journal");
    await page.locator(".sky-card").waitFor();
    await screenshot("03-collection-mobile");
    await page.locator(".sky-backups summary").click();
    await page.getByRole("button", { name: "Eksportuj kopię" }).click();
    const downloaded = page.waitForEvent("download");
    await page.getByRole("button", { name: /Pobierz część 1\/1/ }).click();
    const backup = await downloaded;
    const backupText = await readFile(await backup.path(), "utf8");
    assert.equal(
      parseObservationBackup(backupText)[0].confirmedCloudId,
      "cumulus",
    );
    await page.locator(".sky-card-main").click();
    await page
      .getByRole("button", { name: "Usuń obserwację…", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Usuń tę obserwację", exact: true })
      .click();
    await page
      .getByRole("heading", { name: "Tu pojawią się Twoje obserwacje" })
      .waitFor();
    await page.locator(".sky-backups summary").click();
    await page.locator('.sky-backups input[type="file"]').setInputFiles({
      name: "backup.json",
      mimeType: "application/json",
      buffer: Buffer.from(backupText),
    });
    await page
      .getByText("Kopia przywrócona. Istniejące wpisy nie zostały nadpisane.")
      .waitFor();
    assert.equal(await page.locator(".sky-card").count(), 1);

    await navigate("practice/metar");
    await screenshot("04-metar-mobile");
    await page
      .getByLabel("Wklej jeden METAR, SPECI lub TAF")
      .fill("METAR EPGD 261200Z VRB04KT CAVOK 22/13 Q1015 NOSIG=");
    await page.getByRole("button", { name: "Wyjaśnij depeszę" }).click();
    await page
      .getByText("Wklejona depesza, bez sprawdzania aktualności", { exact: true })
      .waitFor();
    await page.getByRole("button", { name: "CAVOK", exact: true }).click();
    assert.equal(await page.locator(".field-wind-workbench").count(), 0);
    assert.match(
      await page.locator(".field-metar-result").textContent(),
      /VRB: kierunek wiatru jest zmienny/,
    );
    const readReport = async (report) => {
      await page.getByLabel("Wklej jeden METAR, SPECI lub TAF").fill(report);
      await page.getByRole("button", { name: "Wyjaśnij depeszę" }).click();
    };
    await readReport(tafExamples[0].report);
    await page
      .getByText("Rozpoznano TAF · prognoza, nie obserwacja", { exact: true })
      .waitFor();
    assert.equal(await page.locator(".field-taf-timeline button").count(), 4);
    assert.match(
      await page.locator(".field-taf-window").textContent(),
      /dzień 26, 18:00 UTC.*dzień 27, 18:00 UTC/,
    );
    assert.equal(
      await page.getByText("Temperatura / punkt rosy", { exact: true }).count(),
      0,
    );
    assert.equal(
      await page.getByText("Nastawa wysokościomierza", { exact: true }).count(),
      0,
    );
    await page
      .locator(".field-taf-timeline")
      .getByRole("button", { name: /30%/ })
      .click();
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /Kierunek zmienny · 25 kt, porywy 40 kt/,
    );
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /8000 ft nad lotniskiem/,
    );
    assert.equal(await page.locator(".field-wind-workbench").count(), 0);
    await screenshot("07-taf-mobile");
    await page.locator(".field-taf-period-heading").scrollIntoViewIfNeeded();
    await page.screenshot({
      path: path.join(output, "07-taf-probability-mobile.png"),
    });
    await page.getByRole("button", { name: "2618/2718", exact: true }).click();
    assert.match(
      await page.locator(".field-token-detail").textContent(),
      /Okres ważności prognozy/,
    );
    await page.locator(".field-taf-timeline button").nth(3).click();
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /Z 300°T · 8 kt/,
    );
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /16000 ft nad lotniskiem/,
    );
    await page
      .getByRole("button", { name: "TAF: BECMG i TEMPO", exact: true })
      .click();
    await page
      .locator(".field-taf-timeline")
      .getByRole("button", { name: /40%/ })
      .click();
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /Bez zmiany w tej grupie/,
    );
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /każdy krótszy niż godzina/,
    );
    await page
      .getByRole("button", { name: "TAF: północ i uskok wiatru", exact: true })
      .click();
    assert.match(
      await page.locator(".field-taf-period").textContent(),
      /Uskok wiatru LLWS/,
    );
    await readReport("TAF EPWA 261130Z 2612/2712 CNL");
    assert.equal(await page.locator(".field-taf-timeline").count(), 0);
    assert.match(
      await page.locator(".field-metar-result").textContent(),
      /CNL: prognoza została odwołana/,
    );
    await readReport(`METAR ${tafExamples[0].report}`);
    await page.getByRole("alert").waitFor();
    assert.equal(await page.locator(".field-metar-result").count(), 0);
    await readReport(
      "METAR EPGD 261200Z 24010KT 9999 SCT030 20/10 Q1015 TEMPO 3000 RA BKN008",
    );
    assert.equal(await page.locator(".field-taf-timeline").count(), 0);
    assert.match(
      await page.locator(".field-report-type").textContent(),
      /METAR · obserwacja/,
    );
    assert.match(
      await page.locator(".field-metar-summary").textContent(),
      /co najmniej 10 km/,
    );
    await page.locator(".field-report-guide summary").click();
    await page.getByRole("button", { name: "Przećwicz różnicę" }).click();
    const metarCases = practiceCases.filter((item) => item.track === "metar");
    const mixed = await page.locator("main .met-invite").count() > 0;
    const answerCase = async (item, choice, position, total) => {
      const heading = page.locator("#challenge-metar");
      assert.equal(await heading.innerText(), mixed ? `Przypadek ${position} z ${total}` : item.title);
      assert.equal(await page.locator(".field-question").innerText(), item.question);
      const buttons = page.locator(".field-answers button");
      // Match the content, not the shuffled slot letter. Verify all distractors too.
      const labels = await buttons.evaluateAll(rows => rows.map(row => row.textContent.slice(1)));
      assert.deepEqual(labels.slice().sort(), item.choices.slice().sort());
      await buttons.nth(labels.indexOf(item.choices[choice])).click();
      await page.locator(".field-explanation").waitFor();
      assert.equal(await heading.innerText(), item.title);
      assert.equal(await page.locator(".field-answers .is-correct").evaluate(row => row.textContent.slice(1)), item.choices[item.answer]);
    };
    for (const [index, item] of metarCases.entries()) {
      await answerCase(item, index === 0 ? (item.answer + 1) % item.choices.length : item.answer, index + 1, metarCases.length);
      await page
        .getByRole("button", {
          name:
            index === metarCases.length - 1
              ? "Podsumowanie"
              : "Kolejny przypadek",
          exact: true,
        })
        .click();
    }
    await page.getByRole("button", { name: "Powtórz trudniejsze (1)" }).click();
    assert.equal(await page.locator(".field-case-progress i").count(), 1);
    await answerCase(metarCases[0], metarCases[0].answer, 1, 1);
    await page
      .getByRole("button", { name: "Podsumowanie", exact: true })
      .click();
    assert.match(
      await page.locator(".field-round-summary").textContent(),
      /1 z 1/,
    );

    await navigate("practice/wind");
    await screenshot("05-wind-sailing-mobile");
    const method = page.locator("details.field-disclosure").first();
    await method.locator("summary").click();
    const methodColors = await method.evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      summary: getComputedStyle(element.querySelector("summary")).color,
      paragraph: getComputedStyle(element.querySelector("p")).color,
    }));
    assert.equal(methodColors.background, "rgba(0, 0, 0, 0)");
    assert.equal(methodColors.summary, methodColors.paragraph);
    await method.locator("summary").click();
    await page.getByRole("slider", { name: /Prędkość jachtu/ }).press("End");
    assert.match(await page.locator(".field-readouts").textContent(), /27,7/);
    await page
      .getByRole("button", { name: "Na drodze startowej", exact: true })
      .click();
    assert.match(
      await page.locator(".field-readouts").textContent(),
      /12.*boczny z prawej/,
    );
    await page
      .locator(".field-wind-workbench")
      .getByRole("button", { name: "Źródła i metoda" })
      .click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");

    await navigate("practice/maps");
    await page.getByRole("combobox", { name: /^Poziom/ }).selectOption("upper");
    await page.getByLabel("Model szkoleniowy").selectOption("B");
    await page.getByRole("slider", { name: /Za ile godzin/ }).press("End");
    assert.match(
      await page.locator(".field-map-readout").textContent(),
      /45.*850.*za 6 h/,
    );
    await screenshot("06-maps-mobile");

    for (const route of [
      "atlas",
      "learn",
      "layers/metar",
      "layers/decoder",
      "layers/wind",
      "layers/sounding",
      "layers/lab",
      "layers/hazards",
      "atlas/observer",
      "atlas/compare/cumulus,cumulonimbus",
      "sources",
      ...learningModules.map((module) => `learn/${module.id}`),
    ]) {
      await navigate(route);
      await screenshot(`route-${route.replaceAll("/", "-")}`);
    }
    await page.setViewportSize({ width: 320, height: 740 });
    for (const route of [
      "home",
      "journal",
      "practice/metar",
      "practice/wind",
      "practice/maps",
    ]) {
      await navigate(route);
      await screenshot(`compact-${route.replaceAll("/", "-")}`);
      if (route === "practice/metar") {
        await readReport(tafExamples[0].report);
        await page
          .locator(".field-taf-timeline")
          .getByRole("button", { name: /30%/ })
          .click();
        await screenshot("compact-taf");
      }
      const clippedControls = await page
        .locator("main button, main input, main textarea, main select")
        .evaluateAll((controls) =>
          controls
            .filter((control) => control.getClientRects().length)
            .filter((control) => {
              const rect = control.getBoundingClientRect();
              return rect.left < -1 || rect.right > innerWidth + 1;
            })
            .map(
              (control) =>
                control.getAttribute("aria-label") || control.textContent,
            ),
        );
      assert.deepEqual(
        clippedControls,
        [],
        `Clipped controls at 320px: ${route}`,
      );
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
    for (const route of [
      "home",
      "journal",
      "practice/metar",
      "practice/wind",
      "practice/maps",
    ]) {
      await navigate(route);
      await screenshot(`desktop-${route.replaceAll("/", "-")}`);
      if (route === "practice/metar") {
        await readReport(tafExamples[0].report);
        await page
          .locator(".field-taf-timeline")
          .getByRole("button", { name: /30%/ })
          .click();
        await screenshot("desktop-taf");
        await page.locator(".field-taf-timeline").scrollIntoViewIfNeeded();
        await page.screenshot({
          path: path.join(output, "desktop-taf-timeline.png"),
        });
      }
    }
  }
  if (!values.capture) {
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await navigate("atlas");
      await page.getByRole("searchbox", { name: "Szukaj w atlasie chmur" }).fill("chmura burzowa");
      await page.locator(".atlas-results .cloud-card").first().waitFor();
      assert.match(await page.locator(".atlas-results .cloud-card").first().innerText(), /Cumulonimbus/i);
      await screenshot(`storm-${width}`);
      await page.getByRole("tab", { name: "Porównaj" }).click();
      if (new URL(base).pathname === "/chmurnik/") {
        await page.getByRole("region", { name: "Porównanie ilustracji" }).waitFor();
        await page.getByRole("button", { name: "Porównaj zdjęcia", exact: true }).click();
        await page.locator(".felt-photo-pair img").first().waitFor();
        await page.getByRole("button", { name: "Więcej zdjęć i cech", exact: true }).click();
      }
      const names = page.locator(".comparison-replace");
      await names.first().waitFor();
      const fixed = await names.nth(1).inputValue();
      const replacement = fixed === "cumulus" ? "stratocumulus" : "cumulus";
      await names.first().selectOption(replacement);
      assert.equal(await names.nth(1).inputValue(), fixed);
      assert.equal(await names.first().inputValue(), replacement);
      assert.equal(await names.first().locator(`option[value="${fixed}"]`).count(), 0);
      assert.ok(await page.locator(".comparison-cloud-strip img").evaluateAll(images =>
        images.length === 2 && images.every(image => image.getBoundingClientRect().right <= innerWidth)));
      await screenshot(`pair-${width}`);
      await navigate("layers");
      await page.getByRole("button", { name: "Sondaż i Skew-T", exact: true }).click();
      await page.waitForURL(/#\/layers\/sounding$/);
      await page.reload();
      await page.locator(".layers-tabs button.active").waitFor();
      assert.equal(await page.locator(".layers-tabs button.active").innerText(), "Sondaż i Skew-T");
    }
    for (const route of ["support", "privacy"]) {
      for (const width of [320, 390, 1440]) {
        await page.setViewportSize({ width, height: 844 });
        await navigate(route);
        await page.getByRole("navigation", { name: "Informacje o aplikacji" }).waitFor();
        await screenshot(`information-${route}-${width}`);
      }
      const response = await page.goto(new URL(`${route}.html`, base).href);
      assert.equal(response.status(), 200);
      await page.getByRole("heading", { name: route === "privacy" ? "Prywatność" : "Pomoc", exact: true }).waitFor();
      assert.ok((await page.locator("main").innerText()).includes("Mieszko Mahboob"));
      await screenshot(`public-${route}`);
    }
  }
  assert.deepEqual(errors, [], "No uncaught browser errors");
  assert.deepEqual(
    policyViolations,
    [],
    "No Content Security Policy violations",
  );
  if (!values.capture)
    console.log(
      "PASS: persistent photo collection, edit, postcard, delete, backup round trip, METAR/TAF detection, KLVM forecast timeline, PROB/BECMG/TEMPO, cancellation/error recovery, scenario replay, wind vectors, map controls, mobile/desktop route rendering",
    );
  console.log(`Screenshots: ${output}`);
} catch (error) {
  console.error("QA failure:", error);
  console.error("Browser errors:", errors);
  if (page) {
    console.error((await page.locator("body").innerText({ timeout: 3000 }).catch(() => "Page body unavailable")).slice(0, 5000));
    await page
      .screenshot({ path: path.join(output, "failure.png"), fullPage: true })
      .catch(() => {});
  }
  throw error;
} finally {
  await browser?.close();
  if (server?.close) await server.close();
  else if (server?.httpServer)
    await new Promise((resolve) => server.httpServer.close(resolve));
}
