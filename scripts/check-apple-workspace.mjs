import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { createServer } from "vite";

const { values } = parseArgs({ options: {
  "playwright-path": { type: "string" }, "browser-path": { type: "string" },
  output: { type: "string", default: "build/apple-workspace-qa" },
  browser: { type: "string", default: "chromium" },
  testflight: { type: "boolean" },
} });
assert(["chromium", "webkit"].includes(values.browser));
const browsers = await import(values["playwright-path"] ? pathToFileURL(values["playwright-path"]).href : "playwright");
const output = resolve(values.output);
await mkdir(output, { recursive: true });
const server = await createServer({ mode: values.testflight ? "testflight" : "native",
  optimizeDeps: { entries: ["index.html"] },
  server: { host: "127.0.0.1", port: 4181 }, define: {
  "import.meta.env.VITE_QA_NATIVE_LAYOUT": '"1"', "import.meta.env.VITE_QA_NO_ONBOARDING": '"1"',
} });
let browser;
try {
  await server.listen();
  browser = await browsers[values.browser].launch({ headless: true, executablePath: values["browser-path"] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: "no-preference" });
  page.setDefaultNavigationTimeout(90000);
  page.setDefaultTimeout(30000);
  await page.addInitScript(() => { window.__CHMURNIK_NATIVE_DEVICE__ = "mac"; });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const navigate = async (route) => {
    await page.goto(`${base}/#/${route}`);
    await page.locator("h1").first().waitFor();
    await page.evaluate(() => document.fonts.ready);
  };
  let combinations = 0;
  for (const width of [390, 440, 760, 820, 1024, 1100, 1366, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const route of ["home", "wyprawy", "atlas", "learn", "pracownia", "notes", "metar",
      "practice/metar", "practice/wind", "journal", "layers", "layers/mapa/temperature", "layers/decoder/temperature",
      "layers/lab", "practice/maps"]) {
      await navigate(route);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, `${width}: ${route} overflow`);
      const clipped = await page.locator(':is(main, [role="main"]) :is(button,input,textarea,select)').evaluateAll((nodes) => nodes
        .filter((node) => node.getClientRects().length)
        .filter((node) => {
          // Atlas tabs/filter chips intentionally scroll horizontally on compact screens.
          for (let parent = node.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
            if (/auto|scroll/.test(getComputedStyle(parent).overflowX) && parent.scrollWidth > parent.clientWidth) return false;
          }
          return true;
        })
        .filter((node) => { const r = node.getBoundingClientRect(); return r.left < -1 || r.right > innerWidth + 1; })
        .map((node) => node.textContent || node.getAttribute("aria-label")));
      if (clipped.length) await page.screenshot({ path: resolve(output, "clipped-controls.png") });
      assert.deepEqual(clipped, [], `${width}: ${route} clipped controls`);
      if (route === "home") {
        assert.equal(await page.locator(".field-home .met-invite").count(), 1);
        assert.equal(await page.locator(".app-header .apple-search").count(), 1);
      }
      if (route === "metar") {
        const parts = await page.locator(".tr-tokens button").evaluateAll(items => items.map(button => ({
          top: button.getBoundingClientRect().top, clipped: button.scrollWidth > button.clientWidth + 1,
        })));
        assert.equal(parts.length, 6);
        assert.equal(new Set(parts.map(p => p.top)).size, 1, `${width}: split report`);
        assert(!parts.some(p => p.clipped), `${width}: clipped report group`);
        // Two icons share the nine-lesson sprite, the others are individual felt objects.
        const icons = await page.locator(".nw-games .nw-felt > :is(img,.lesson-symbol)").evaluateAll(items =>
          items.map(item => {
            const style = getComputedStyle(item);
            const { width, height } = item.getBoundingClientRect();
            const fit = item.tagName === "IMG" ? style.objectFit === "contain"
              : style.backgroundSize === "300% 300%" && style.backgroundImage !== "none";
            return { fit, width, height };
          }));
        assert.equal(icons.length, 6);
        assert(icons.every(({ fit, width, height }) => fit && width > 0 && width <= 105 && Math.abs(width - height) < 1),
          `${width}: clipped or oversized METAR illustration`);
      }
      if (route === "layers" || route === "layers/mapa/temperature") {
        const twin = page.getByRole("link", { name: "Jak czytać Windy", exact: true });
        await twin.waitFor();
        if (route === "layers/mapa/temperature") {
          assert.equal(await twin.getAttribute("href"), "#/layers/decoder/temperature");
          await twin.click();
          await page.getByRole("link", { name: "Wróć do Warstw", exact: true }).waitFor();
          assert.equal(await page.locator(".ws-twin").getAttribute("href"), "#/layers/mapa/temperature");
          await page.locator(".ws-twin").click();
          await twin.waitFor();
        }
      }
      if (route === "layers/lab") {
        const overlaps = await page.locator(".workbench-heading").evaluate((heading) => {
          const source = heading.querySelector(":scope > .source-button").getBoundingClientRect();
          return [...heading.querySelectorAll("h1,p,.eyebrow")].filter((node) => {
            const range = document.createRange();
            range.selectNodeContents(node);
            return [...range.getClientRects()].some((rect) =>
              Math.min(source.right, rect.right) > Math.max(source.left, rect.left)
              && Math.min(source.bottom, rect.bottom) > Math.max(source.top, rect.top));
          }).map((node) => node.tagName);
        });
        assert.deepEqual(overlaps, [], `${width}: source button overlaps the workshop heading`);
      }
      if ([820, 1366].includes(width)) await page.screenshot({ path: resolve(output, `${width}-${route.replaceAll("/", "-")}.png`) });
      combinations++;
    }
    assert.equal(await page.locator(".native-workspace-sidebar").isVisible(), width >= 1100);
  }
  const phone = await browser.newPage({ viewport: { width: 390, height: 678 } });
  phone.on("pageerror", (error) => errors.push(error.message));
  await phone.addInitScript(() => { window.__CHMURNIK_NATIVE_DEVICE__ = "iphone"; });
  await phone.goto(`${base}/#/home`);
  await phone.locator("h1").first().waitFor();
  if (values.testflight) {
    for (const width of [320, 375, 640, 721, 900, 901, 1024, 1100, 1366]) {
      await phone.setViewportSize({ width, height: 768 });
      const bounds = await phone.locator(".app-header :is(.brand, .apple-search, .apple-more):visible")
        .evaluateAll(items => items.map(item => item.getBoundingClientRect().toJSON()));
      assert.equal(bounds.length, width < 1100 ? 3 : 2);
      assert(bounds.every(({ left, right }, i) => left >= (bounds[i - 1]?.right || 0) - 1 && right <= width + 1),
        `${width}: header overflow or overlap`);
      await phone.locator(".field-home .met-invite").click();
      await phone.getByRole("button", { name: "Zacznij od zera" }).waitFor();
      assert.equal(await phone.locator(".bottom-nav, .native-workspace-sidebar, .app-header").count(), 0);
      const box = await phone.locator(".lab-station").boundingBox();
      assert(Math.abs(box.x * 2 + box.width - width) < 3, `${width}: station is not centered`);
      await phone.getByRole("link", { name: "Dziś", exact: true }).click();
      await phone.locator(".field-home").waitFor();
    }
    console.log("PASS: nine native header widths, METAR guide entry separate from daily reports, return to Dziś");
  }
  for (const width of [640, 641, 669, 720, 721, 900, 901, 951]) {
    await phone.setViewportSize({ width, height: 678 });
    const bottomVisible = await phone.locator(".bottom-nav").isVisible();
    assert.equal(bottomVisible, true, `${width}: bottom navigation`);
    assert.equal(await phone.locator(".apple-more").isVisible(), true);
    assert.deepEqual(await phone.locator(".bottom-nav button").allTextContents(), ["Dziś", "Moje niebo", "Wyprawy", "Atlas", "Warstwy"]);
  }
  for (const [width, label, route] of [[390, "Warstwy", "layers"], [669, "Atlas", "atlas"], [951, "Moje niebo", "journal"], [450, "Dziś", "home"]]) {
    await phone.setViewportSize({ width, height: 678 });
    const navigation = phone.locator(".bottom-nav");
    await navigation.getByRole("button", { name: label, exact: true }).click();
    await phone.waitForURL(`**/#/${route}`);
    await navigation.locator('button[aria-current="page"]').filter({ hasText: label }).waitFor();
    assert.equal(await navigation.getByRole("button", { name: label, exact: true }).getAttribute("aria-current"), "page");
  }
  await phone.setViewportSize({ width: 390, height: 678 });
  await phone.goto(`${base}/#/learn/wiatr`);
  const plan = phone.locator(".lesson-orientation-disclosure");
  await plan.waitFor();
  assert.equal(await plan.getAttribute("open"), null, "compact lesson starts with a collapsed plan");
  await phone.setViewportSize({ width: 721, height: 678 });
  await phone.waitForFunction(() => document.querySelector(".lesson-orientation-disclosure")?.open);
  assert(await plan.locator(".lesson-objectives").isVisible(), "lesson objectives remain accessible after expanding");
  await phone.setViewportSize({ width: 850, height: 678 });
  const thirdChapter = phone.locator(".lesson-chapters .lesson-chapter").nth(2);
  await thirdChapter.waitFor();
  await thirdChapter.evaluate((node) => window.scrollTo({ top: window.scrollY + node.getBoundingClientRect().top - 150, behavior: "instant" }));
  await phone.waitForTimeout(200);
  await phone.setViewportSize({ width: 390, height: 678 });
  await phone.locator('.lesson-contents [data-chapter-index="2"][aria-current="step"]').waitFor();
  assert(await thirdChapter.isVisible(), "the chapter being read remains visible after narrowing");
  await phone.goto(`${base}/#/atlas`);
  await phone.evaluate(() => {
    document.documentElement.style.setProperty("--native-safe-left", "36px");
    document.documentElement.style.setProperty("--native-safe-right", "60px");
  });
  const shellPadding = await phone.locator(".native-field-layout").evaluate((node) => ({ left: getComputedStyle(node).paddingLeft, right: getComputedStyle(node).paddingRight }));
  assert.deepEqual(shellPadding, { left: "36px", right: "60px" }, "native content respects asymmetric safe areas");
  const navBounds = await phone.locator(".bottom-nav button").evaluateAll((nodes) => nodes.map((node) => ({ left: node.getBoundingClientRect().left, right: node.getBoundingClientRect().right })));
  assert(navBounds.every((rect) => rect.left >= 36 && rect.right <= 330), "navigation remains inside safe areas");
  await phone.locator(".cloud-card").first().click();
  await phone.waitForURL("**/#/atlas/plansza/*");
  await phone.getByRole("region", {name: "Ilustrowany atlas"}).waitFor();
  await phone.getByRole("button", { name: "Zdjęcia i opis", exact: true }).click();
  const closeBounds = await phone.locator(".cloud-detail .detail-close").boundingBox();
  assert(closeBounds.x + closeBounds.width <= 330, "detail close button remains inside the safe area");
  if (values.testflight) {
    // Match the Duo's closed and open viewports without reloading the exercise.
    const closed = { width: 466, height: 678 };
    const open = { width: 951, height: 669 };
    const rotate = { width: open.height, height: open.width };
    const choice = (name) => phone.getByRole("button", { name, exact: true });
    const resizeDrawing = async (size) => {
      await phone.setViewportSize(size);
      await phone.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
      assert(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        `${size.width}: drawing overflow after resize`);
    };
    await phone.goto("about:blank");
    await phone.setViewportSize(closed);
    await phone.goto(`${base}/#/atlas/rysuj`);
    await choice("Kłąb").click();
    await resizeDrawing(open);
    assert.equal(await choice("Kłąb").getAttribute("aria-pressed"), "true");
    await choice("Kowadło").click();
    await resizeDrawing(closed);
    assert.equal(await choice("Kowadło").getAttribute("aria-pressed"), "true");
    await resizeDrawing(open);
    await choice("Podpisz chmurę").click();
    const signature = phone.getByRole("textbox", { name: "Który to rodzaj chmury?" });
    await signature.fill("Cb");
    for (const size of [rotate, closed]) {
      await resizeDrawing(size);
      assert.equal(await signature.inputValue(), "Cb", "retain the unfinished signature");
    }
    await choice("Sprawdź podpis").click();
    await phone.getByText("Trafny podpis", { exact: true }).waitFor();
    console.log("PASS: drawing, partial signature and grading survive Duo viewport changes");
  }
  if (values.testflight && values.browser === "chromium") {
    // Emulate the inset itself, not just the shell variables: an inner env() can count it twice.
    await phone.goto("about:blank");
    await phone.setViewportSize({ width: 466, height: 678 });
    const cdp = await phone.context().newCDPSession(phone);
    for (const [left, right] of [[0, 83], [83, 0]]) {
      await cdp.send("Emulation.setSafeAreaInsetsOverride", { insets: { left, right } });
      for (const slug of ["rysuj", "noc", "loty"]) {
        await phone.goto(`${base}/#/atlas/${slug}`);
        const nav = phone.locator(".felt-drawing > nav");
        await nav.waitFor();
        await phone.evaluate(() => document.fonts.ready);
        const box = await nav.boundingBox();
        const edge = 466 * 0.038;
        assert(Math.abs(box.x - left - edge) < 1 && Math.abs(466 - box.x - box.width - right - edge) < 1,
          `${slug}: apply the ${left}/${right} safe area only once (${box.x}, ${box.width})`);
        if (slug === "rysuj") {
          const label = phone.getByRole("button", { name: "Warstwa", exact: true });
          const lines = await label.evaluate(node => {
            const range = document.createRange();
            range.selectNodeContents(node.lastChild);
            return range.getClientRects().length;
          });
          assert.equal(lines, 1, "Warstwa should fit on one line");
        }
      }
    }
    await cdp.detach();
    console.log("PASS: drawing, night sky and pilot exercises respect both side insets");
  }
  await phone.close();
  await page.setViewportSize({ width: 390, height: 844 });
  await navigate("home");
  const bottom = page.locator(".bottom-nav");
  assert.deepEqual(await bottom.locator("button").allTextContents(), ["Dziś", "Moje niebo", "Wyprawy", "Atlas", "Warstwy"]);
  const daily = page.locator(".field-daily");
  const hidden = async () => {
    assert.equal(await daily.locator("h3").count(), 0);
    assert.equal(await daily.getByRole("button", { name: "Ćwicz rozpoznawanie" }).count(), 0);
    assert.equal(await daily.locator("a").count(), 0);
    assert.equal(await daily.locator("img").getAttribute("alt"), "Zdjęcie z atlasu wybrane do dzisiejszego ćwiczenia");
  };
  await hidden();
  await daily.getByRole("button", { name: "Odsłoń odpowiedź" }).click();
  await daily.locator("h3").waitFor();
  assert(await daily.getByRole("button", { name: "Ćwicz rozpoznawanie" }).isVisible());
  await daily.getByRole("button", { name: "Ukryj odpowiedź" }).click();
  await hidden();
  await daily.scrollIntoViewIfNeeded();
  await page.screenshot({ path: resolve(output, "iphone-daily-hidden.png") });
  await daily.getByRole("button", { name: "Odsłoń odpowiedź" }).click();
  await page.clock.install();
  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate()+1);
  await page.clock.setSystemTime(tomorrow);
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")));
  await daily.getByRole("button", { name: "Odsłoń odpowiedź" }).waitFor();
  await hidden();
  const openReader = async () => {
    await bottom.getByRole("button", { name: "Warstwy", exact: true }).click();
    await page.getByRole("link", { name: "Jak czytać Windy", exact: true }).click();
    await page.locator(".native-layer-shortcuts").waitFor();
  };
  for (const [label,route] of [["Rozczytaj depeszę","practice/metar"],["Oblicz składowe wiatru","practice/wind"],["Zrozum warstwy mapy","practice/maps"]]) {
    await openReader();
    await page.locator(".native-layer-shortcuts").getByRole("button", { name: new RegExp(label) }).click();
    await page.waitForURL(`**/#/${route}`);
    assert.equal(await bottom.locator('[aria-current="page"]').innerText(), "Warstwy");
  }
  await openReader();
  await page.screenshot({ path: resolve(output, "iphone-layers.png") });
  await page.locator(".native-layer-shortcuts").getByRole("button", { name: "Pełne lekcje", exact: true }).click();
  await page.waitForURL("**/#/learn");
  await bottom.getByRole("button", { name: "Atlas", exact: true }).click();
  assert.equal(await page.locator(".native-layer-shortcuts,.native-atlas-shortcuts").count(), 0);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await navigate("home");
  await page.getByRole("button", { name: "Wybierz zdjęcie nieba", exact: true }).waitFor();
  await page.keyboard.press("Meta+5");
  await page.waitForURL("**/#/practice/metar");
  const input = page.locator(".field-metar-reader textarea");
  await input.focus();
  await page.keyboard.press("Meta+3");
  assert.match(page.url(), /practice\/metar$/);
  await input.blur();
  await page.keyboard.press("Meta+3");
  await page.waitForURL("**/#/atlas");
  await page.locator(".native-workspace-sidebar").getByRole("button", { name: "Lekcje", exact: true }).click();
  await page.waitForURL("**/#/learn");
  // Hash navigation commits before React closes the previous route's dialog.
  await page.locator('.app-shell[data-area="learn"] h1').first().waitFor();
  await page.keyboard.press("Meta+k");
  await page.getByRole("dialog", { name: "Szukaj w Chmurniku" }).waitFor();
  await page.getByRole("searchbox", { name: "Szukaj w materiałach" }).fill("volutus");
  await page.getByRole("link", { name: /Indeks WMO volutus/ }).click();
  await page.getByRole("dialog", { name: "Hasło volutus" }).waitFor();
  assert.deepEqual(errors, []);
  console.log(`PASS (${values.browser}): ${combinations} native-layout viewport/route combinations, iPhone resize navigation and lesson continuity, asymmetric safe areas, five mobile tabs, direct tools, daily conceal/reveal/date reset, METAR layout, temperature chart, search, sidebar and Mac shortcuts.`);
} finally {
  await browser?.close();
  await server.close();
}
