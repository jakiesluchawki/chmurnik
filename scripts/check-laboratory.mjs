// Run after npm run build:pages. No real profile, weather data or permissions are used.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { preview } from "vite";
import { trials } from "../src/laboratory/trials.js";
import { sessionKey } from "../src/laboratory/session.js";
import { levels } from "../src/laboratory/height.js";
import { driftKey } from "../src/laboratory/drift.js";
import { layerSources, layersHeadings } from "../src/data/layers-copy.js";
import { getWeatherLayer } from "../src/data/weather-layers.js";
import { sources } from "../src/data/sources.js";
import { caseFor } from "../src/laboratory/metar/detective.js";
import { activeCards, deal, stampKey, verdicts } from "../src/laboratory/metar/stamps.js";
import { dutyKey, score } from "../src/laboratory/metar/duty.js";
import { handoverFor } from "../src/laboratory/metar/handover.js";
import { angle, positionFor } from "../src/laboratory/metar/geometry.js";
import { reportFor, readout, readingParts, scales, skills } from "../src/laboratory/metar/reports.js";
import { soundingScenarios } from "../src/data/soundings.js";
import { soundingPoint } from "../src/lib/sounding.js";
import { clouds } from "../src/data/clouds.js";
import { fieldQuestions } from "../src/laboratory/observer-questions.js";
import { parseObservationBackup } from "../src/lib/observations.js";
import { selectDailyPractice } from "../src/lib/daily-cloud.js";

const { values } = parseArgs({ options: {
  "playwright-path": { type: "string" }, engine: { type: "string", default: "chromium" },
  url: { type: "string" }, width: { type: "string" }, output: { type: "string" },
  cloud: { type: "boolean" },
} });
const playwright = await import(values["playwright-path"] ? pathToFileURL(values["playwright-path"]).href : "playwright");
assert.ok(["chromium", "webkit", "firefox"].includes(values.engine));
const widths = [[320, 568], [390, 844], [768, 1024], [1440, 900]]
  .filter(([width]) => !values.width || Number(values.width) === width);
assert.ok(widths.length, "Use --width 320, 390, 768 or 1440");
const button = (p, name) => p.getByRole("button", { name, exact: true });
const choice = (p, name) => p.getByRole("radio", { name, exact: true });
const stored = (p, key) => p.evaluate(name => JSON.parse(localStorage.getItem(name)), key);
const book = p => stored(p, dutyKey);
async function snapshot(p, name) {
  if (!values.output) return;
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ animations: "disabled", path: values.output + "/" + values.engine + "-" +
    p.viewportSize().width + "-" + name + ".png" });
}
async function fit(p, label) {
  const gap = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(gap <= 1, label + ": overflow by " + gap + "px");
  assert.equal(await p.locator(".onboarding-modal").count(), 0, "Never block a deep link");
}

// The shell clips horizontal overflow. A page-width check alone misses a
// third tab or the right of a pressure reading disappearing at larger sizes.
async function textZoom(p, selector) {
  if (p.viewportSize().width > 390) return;
  await p.locator(selector).first().waitFor();
  const clipped = await p.evaluate(async selector => {
    await document.fonts.ready;
    const root = document.documentElement;
    const previous = root.style.fontSize;
    const failures = [];
    try {
      for (const zoom of ["150%", "200%"]) {
        root.style.fontSize = zoom;
        for (const el of document.querySelectorAll(selector)) {
          const box = el.getBoundingClientRect();
          if (box.width && (box.left < -1 || box.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 2)) {
            failures.push(zoom + " " + el.innerText.slice(0, 40));
          }
        }
      }
    } finally { root.style.fontSize = previous; }
    return failures;
  }, selector);
  assert.deepEqual(clipped, [], selector);
}

async function labels(p, base) {
  await p.goto(base + "#/learn");
  await textZoom(p, ".mastery-card");
  await p.goto(base + "#/atlas");
  await textZoom(p, ".cloud-card-body > span:first-child");
}

async function probe(p, base) {
  await p.goto(base + "#/layers/sounding");
  const diagram = p.locator(".profile-viewport > svg");
  const pin = p.locator(".profile-pin");
  const select = p.locator(".profile-step select");
  const table = p.locator(".profile-readout table");
  for (const [index, { profile }] of soundingScenarios.entries()) {
    await p.locator(".sounding-scenarios button").nth(index).click();
    assert.equal(await select.inputValue(), "0");
    assert.equal(await table.locator("thead th").count(), 2);
    if (profile[0].parcel === null) assert.match(await table.innerText(), /brak/);
    await pin.click();
    await table.locator("thead th").nth(2).waitFor();
    await diagram.evaluate(svg => window.scrollBy({ top: svg.getBoundingClientRect().top - 42, behavior: "instant" }));
    const point = (x, y) => diagram.evaluate((svg, coords) => {
      const cursor = new DOMPoint(...coords).matrixTransform(svg.getScreenCTM());
      return [cursor.x, cursor.y];
    }, [x, y]);
    for (const [i, level] of profile.entries()) {
      const { y } = soundingPoint(0, level.pressure, { top: 30, height: 540 });
      const coords = await point(180, Math.min(566, Math.max(34, y)));
      if (p.viewportSize().width < 800) await p.touchscreen.tap(...coords);
      else await p.mouse.click(...coords);
      await p.waitForFunction(value => document.querySelector(".profile-step select").value === value, String(i));
      assert.equal(await table.locator("thead th").nth(1).innerText(), "A · 1000 hPa");
      assert.equal(await table.locator("thead th").last().innerText(), "B · " + level.pressure + " hPa");
    }
    await fit(p, "profile " + index);
    if (index === 0) {
      await button(p, "Powiększ wykres").click();
      const port = p.locator(".profile-viewport[data-zoomed=true]");
      await port.waitFor();
      await p.waitForFunction(() => {
        const el = document.querySelector(".profile-viewport");
        return el.scrollWidth >= 838 && el.scrollWidth > el.clientWidth;
      });
      await port.evaluate(el => {
        el.scrollLeft = el.scrollWidth;
        window.scrollBy({ top: el.getBoundingClientRect().top - 40, behavior: "instant" });
      });
      const { y } = soundingPoint(0, 300, { top: 30, height: 540 });
      await p.mouse.click(...await point(586, y));
      await table.getByText("B · 300 hPa", { exact: true }).waitFor();
      await button(p, "Dopasuj wykres").click();
      await port.waitFor({ state: "detached" });
      await fit(p, "zoomed profile");
    }
  }
}

async function experiments(p, base) {
  await p.goto(base + "#/laboratorium");
  await p.locator(".lab-card").first().waitFor();
  assert.equal(await p.locator(".lab-card").count(), Object.keys(trials).length);
  for (const [id, sets] of Object.entries(trials)) {
    await p.locator('.lab-card[href$="/' + id + '"]').click();
    await p.locator(".lab-station").waitFor();
    await textZoom(p, ".lab-modes button");
    const pause = button(p, "Wstrzymaj ruch");
    if (await pause.count()) {
      await pause.click();
      await button(p, "Wznów ruch").waitFor();
    }
    for (const mode of ["guide", "test"]) {
      for (const [index, task] of sets[mode].entries()) {
        const grid = p.locator(".lab-" + mode);
        await grid.locator(".lab-responses button").first().waitFor();
        await fit(p, id + " " + mode);
        if (mode === "test") {
          assert.equal(await p.locator(".lab-reference, .lab-notes, .lab-board, .lab-feedback").count(), 0);
          assert.ok(!(await grid.textContent()).includes(task.why));
        }
        await button(grid, task.answers[task.correct]).click();
        if (mode === "guide") {
          await button(p, task.action).waitFor();
          assert.ok(await button(p, "Przejdź do wniosku").isDisabled());
          await button(p, task.action).click();
          await button(p, "Przejdź do wniosku").click();
        } else if (index === 0) {
          await p.reload();
        }
        const reason = button(grid, task.reasons[task.reason]);
        await reason.waitFor();
        assert.equal(await p.locator(".lab-feedback").count(), 0);
        await reason.click();
        await grid.locator(".lab-feedback").waitFor();
        assert.equal(await grid.locator(".lab-check[data-correct=true]").count(), 2);
        if (mode === "guide" || index === 0) await grid.locator(".lab-feedback .lab-primary").click();
      }
    }
    await button(p, "Swobodnie").click();
    await button(p, "Zapisz A").click();
    assert.equal(await button(p, "Zapisz B").getAttribute("aria-disabled"), "true");
    if (id === "virga") await p.locator("#lab-life").press("End");
    else await button(p, { tecza: "Oba łuki", opad: "Długo na mrozie", halo: "Kropelki wody", wysokosc: "Równo z linią" }[id]).click();
    await button(p, "Zapisz B").click();
    const wipe = p.locator(".lab-divider input");
    await wipe.press("End");
    assert.equal(await wipe.inputValue(), "100");
    await p.reload();
    await wipe.waitFor();
    await button(p, "Przywróć A").click();
    await button(p, "Zapisano A").waitFor();
    const state = await stored(p, sessionKey(id));
    assert.deepEqual(state.free, state.samples[0]);
    assert.notDeepEqual(state.samples[0], state.samples[1]);
    if (id === "tecza" || id === "halo") {
      if (id === "halo") await button(p, "Kropelki wody").click();
      const scene = p.locator(".lab-board .lab-canvas");
      await scene.scrollIntoViewIfNeeded();
      const box = await scene.boundingBox();
      await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await p.mouse.down();
      await p.mouse.move(box.x + box.width * .61, box.y + box.height * .61);
      const remove = button(p, id === "tecza" ? "Bez kropli" : "Czyste niebo");
      await remove.press("Space");
      assert.equal(await remove.getAttribute("aria-pressed"), "true");
      await p.mouse.up();
      assert.equal(await scene.getAttribute("data-drag"), null);
      assert.deepEqual((await stored(p, sessionKey(id))).samples, state.samples);
    }
    await fit(p, id + " comparison");
    await p.locator(".lab-top a").first().click();
  }
}

async function altitude(p, base) {
  const key = sessionKey("wysokosc");
  await p.goto(base + "#/layers/decoder");
  await p.locator(".wr .ws-pick").click();
  await p.locator(".ws-index [data-layer-id=humidity]").click();
  const humidity = p.locator(".wr[data-current=humidity]");
  await humidity.locator(".ws-path [data-option=free]").click();
  await humidity.locator(".wr-levels [data-option='925']").click();
  const ground = humidity.locator(".wr-terrain input");
  await ground.press("Home");
  await ground.press("ArrowRight");
  assert.equal(await ground.inputValue(), "10");
  await p.locator(".wr-terrain a[href='#/layers/lab']").click();
  const bench = p.locator(".height-workspace");
  const cliff = bench.locator(".height-board .height-terrain");
  const balloon = bench.locator(".height-board .height-level");
  const scene = bench.locator(".height-board .height-scene");
  await cliff.waitFor();
  await textZoom(p, ".height-mark, .height-presets button, .height-workspace .lab-switch button");
  assert.equal(await cliff.getAttribute("aria-valuenow"), "10");
  assert.match(await balloon.getAttribute("aria-valuetext"), /925 hPa/);
  const before = await stored(p, key);
  await button(bench, "Równo z linią").click();
  assert.equal(await scene.getAttribute("data-position"), "same");
  assert.equal(await cliff.getAttribute("aria-valuenow"), "760");
  await cliff.press("ArrowUp");
  assert.equal(await scene.getAttribute("data-position"), "below");
  await cliff.press("Home");
  assert.equal(await scene.getAttribute("data-position"), "above");
  await balloon.press("Home");
  for (const [index, level] of levels.entries()) {
    if (index) await balloon.press("ArrowUp");
    assert.ok((await balloon.getAttribute("aria-valuetext")).endsWith(level + " hPa"));
    assert.equal(await button(bench, level + " hPa").getAttribute("aria-pressed"), "true");
    assert.equal(await bench.locator(".height-presets button").count(), index < 3 ? 3 : 2);
  }
  await balloon.press("Home");
  await cliff.press("Home");
  await scene.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await p.waitForTimeout(330);
  for (const marker of [balloon, cliff]) {
    // Measure the actual CSS rectangle. Reconstructing it from Playwright's
    // transformed corner coordinates can turn a 44px handle into 43.99998px.
    const box = await marker.evaluate(el => el.getBoundingClientRect().toJSON());
    assert.ok(box.width >= 44 && box.height >= 44 && box.x >= 0 && box.x + box.width <= p.viewportSize().width);
    const x = Math.round(box.x + box.width / 2);
    await p.mouse.move(x, Math.round(box.y + box.height / 2));
    await p.mouse.down();
    await p.mouse.move(x, Math.round((await scene.boundingBox()).y + 3), { steps: 12 });
    await p.mouse.up();
    assert.equal(await marker.getAttribute("aria-valuenow"), await marker.getAttribute("aria-valuemax"));
  }
  await button(bench, "850 hPa").click();
  await button(bench, "Równo z linią").click();
  await p.reload();
  await cliff.waitFor();
  assert.equal(await scene.getAttribute("data-position"), "same");
  await bench.getByRole("link", { name: "Jak czytać Windy" }).click();
  await humidity.waitFor();
  assert.equal(await humidity.locator(".wr-levels [data-option='850']").getAttribute("aria-pressed"), "true");
  assert.equal(await ground.inputValue(), "1460");
  assert.match(await p.locator(".wr-terrain p").innerText(), /równo z gruntem/i);
  const after = await stored(p, key);
  for (const name of ["guide", "test", "samples", "mode"]) assert.deepEqual(after[name], before[name]);
  await fit(p, "reader after terrain changes");
}

async function finishPair(p, expected) {
  await p.locator(".met-board .lab-primary").click();
  await p.locator(".met-result").waitFor();
  assert.equal(await p.locator(".met-result").getAttribute("data-ok"), String(expected));
}
async function checkRepair(p, original, token, value, open = true) {
  const saved = await book(p);
  const run = saved[saved.active];
  assert.deepEqual(run.repair, { index: run.index, token, value, open });
  delete run.repair;
  assert.deepEqual(saved, original, "guided edits must never change the submitted pair or score");
}
async function handover(p, miss) {
  const before = await book(p);
  const { number, deck, lesson } = before[before.active];
  const { answer } = handoverFor(number, deck, lesson);
  await p.locator(".hand-start").click();
  const submit = p.locator(".hand-play .lab-primary");
  await p.locator(".hand-round .met-key summary").click();
  await button(p.locator(".hand-round .met-key"), "Widzialność").click();
  await p.locator(".hand-round .met-example").waitFor();
  assert.equal(await p.locator(".hand-field [aria-pressed=true]").count(), 0);
  await p.locator(".hand-round .met-key summary").click();
  await snapshot(p, "handover-start");
  await submit.waitFor();
  assert.ok(await submit.isDisabled());
  assert.equal(await p.locator(".hand-evidence, .hand-scene, .hand-reports [data-active=true]").count(), 0);
  const field = (i, pick) => p.locator(".hand-field").nth(i).locator("button").nth(pick);
  await field(0, answer.visibility).click();
  assert.ok(await submit.isDisabled());
  await fit(p, "handover");
  await p.reload();
  assert.equal(await field(0, answer.visibility).getAttribute("aria-pressed"), "true");
  await field(1, (answer.sky + Number(miss)) % 3).click();
  await submit.click();
  await p.locator(".hand-scene").waitFor();
  assert.equal(await p.locator(".hand-evidence[data-ok=true]").count(), miss ? 1 : 2);
  assert.equal(await p.locator(".hand-reports [data-active=true]").count(), 4);
  await p.locator(".hand-switch button").last().click();
  assert.match(await p.locator(".hand-replay figcaption strong").innerText(), /^B /);
  await fit(p, "handover replay");
  await p.locator(".hand-verdict .lab-primary").click();
  assert.match(await p.locator(".hand-start").innerText(), miss ? /1\/2/ : /2\/2/);
  await p.locator(".hand-start").click();
  await p.locator(".hand-scene").waitFor();
  assert.equal(await p.locator(".hand-field").count(), 0);
  await button(p, "Wynik dyżuru").click();
  await p.locator(".met-summary").waitFor();
  const after = await book(p);
  delete after[after.active].handover;
  assert.deepEqual(after, before);
}
async function guide(p) {
  await p.locator(".met-welcome button").first().click();
  const run = (await book(p)).guide;
  const report = reportFor(0, run.deck, run.lesson);
  for (const id of run.order) {
    const { token, value } = report.question[id];
    const wrongCode = id === "visibility" || id === "sky";
    await choice(p, wrongCode ? report.decoded.clouds[0].code : token).check();
    const index = scales[id].values.indexOf(value);
    const radians = angle(id, index) * Math.PI / 180;
    const position = scales[id].vertical || id === "visibility" ? positionFor(id, index)
      : [100 + 77 * Math.sin(radians), 100 - 77 * Math.cos(radians)];
    const svg = p.locator(".met-" + id + " .met-face > svg");
    await svg.waitFor();
    await svg.scrollIntoViewIfNeeded();
    const [x, y] = await svg.evaluate((el, coords) => {
      const cursor = new DOMPoint(...coords).matrixTransform(el.getScreenCTM());
      return [cursor.x, cursor.y];
    }, position);
    // WebKit truncates synthetic mouse coordinates. The smallest sky scale
    // has just over one CSS pixel per tick, so target the nearest pixel.
    await p.mouse.click(Math.round(x), Math.round(y));
    assert.equal(Number(await p.locator(".met-face input").inputValue()), index, id);
    await textZoom(p, ".met-presets button, .met-example, .met-equation");
    if (id === "sky") {
      await button(p, readout(id, report.decoded.clouds[0].height)).click();
    }
    const reverse = id === "direction" && p.viewportSize().width === 390;
    if (reverse) {
      const opposite = value > 180 ? value - 180 : value + 180;
      await button(p, readout(id, opposite)).click();
    }
    await finishPair(p, !reverse && !wrongCode);
    if (wrongCode) {
      const saved = await book(p);
      await button(p, id === "sky" ? "Popraw krok po kroku" : "Popraw kod").click();
      const repair = p.locator(".met-repair");
      await repair.locator("p[data-correct=false]").waitFor();
      assert.equal(await repair.locator(".met-instrument").count(), 0, "Fix the code before changing a number");
      await snapshot(p, "repair-" + id);
      await textZoom(p, ".met-repair .met-tokens label, .met-repair p, .met-repair button");
      await choice(p, token).check();
      if (id === "sky") {
        await checkRepair(p, saved, token, report.decoded.clouds[0].height);
        await p.reload();
        await repair.locator("h1:focus").waitFor();
        assert.ok(await choice(p, token).isChecked());
        assert.equal(await repair.locator(".lab-primary").count(), 0);
        await button(p, "Stacja METAR").click();
        await button(p, "Korekta z przewodnikiem").click();
        assert.ok(await choice(p, token).isChecked());
        await button(repair, readout(id, value)).click();
      } else {
        assert.equal(await repair.locator(".met-instrument").count(), 0);
      }
      await repair.locator("p[data-correct=true]").waitFor();
      await snapshot(p, "fixed-" + id);
      await checkRepair(p, saved, token, value);
      await button(p, "Wróć do wyjaśnienia").click();
      await p.locator(".met-result[data-ok=false] h2").waitFor();
      await checkRepair(p, saved, token, value, false);
      await button(p, "Wróć do korekty").click();
      await repair.locator("p[data-correct=true]").waitFor();
      await button(p, "Wróć do wyjaśnienia").click();
    }
    if (reverse) {
      const before = await book(p);
      assert.match(await p.locator(".met-contrast").innerText(), /przeciwna strona/);
      await p.locator(".met-result a[href='#/layers/wind']").click();
      await button(p, "Odwróć ruch").click();
      await p.getByRole("link", { name: "Wróć do odczytu METAR" }).click();
      await p.locator(".met-result[data-ok=false]").waitFor();
      assert.deepEqual(await book(p), before, "the compass is a separate example, not a rescore");
    }
    await fit(p, "guided " + id);
    await p.getByRole("button", { name: /^(Następne pytanie|Zakończ dyżur)$/ }).click();
  }
  await p.locator(".met-summary").waitFor();
  assert.equal(await p.locator(".met-award").count(), 0, "No badge for assisted work");
  await handover(p, true);
  await button(p, "Nowy samodzielny dyżur").click();
}

async function solo(p, mistakes = false) {
  await p.locator(".met-round").waitFor();
  const run = (await book(p)).solo;
  const report = reportFor(run.number, run.deck);
  for (const id of run.order) {
    const wrong = mistakes && id === "speed";
    const hint = mistakes && id === "temperature";
    const question = report.question[id];
    await p.locator(".met-" + id + " .met-face").waitFor();
    const commit = p.locator(".met-board .lab-primary");
    assert.ok(await commit.isDisabled());
    assert.equal(await p.locator(".met-tip, .met-solution").count(), 0);
    if (hint) {
      await button(p, "Pokaż przykład · bez punktu").click();
      await p.locator(".met-tip").waitFor();
      await p.reload();
      await p.locator(".met-prompt button").waitFor();
      assert.equal((await book(p)).solo.draft.helped, true);
    }
    await choice(p, question.token).check();
    assert.ok(await commit.isDisabled());
    async function read(value) {
      const index = scales[id].values.indexOf(value);
      const slider = p.locator(".met-face input");
      if (mistakes && p.viewportSize().width === 390) {
        const first = index < scales[id].values.length / 2;
        await slider.press(first ? "Home" : "End");
        const steps = Math.abs(index - Number(await slider.inputValue()));
        for (let i = 0; i < steps; i++) await slider.press(first ? "ArrowRight" : "ArrowLeft");
      } else if (p.viewportSize().width === 320 || !mistakes) {
        await p.locator(".met-precise select").selectOption(String(index));
      } else await slider.fill(String(index));
      assert.equal(Number(await slider.inputValue()), index);
      assert.equal(Number(await p.locator(".met-precise select").inputValue()), index);
    }
    await read(wrong ? report.decoded.wind.speed : question.value);
    await finishPair(p, !wrong);
    assert.equal(await p.locator(".met-solution mark").textContent(), readingParts(id, question)[1]);
    if (wrong) {
      assert.match(await p.locator(".met-contrast").innerText(), /średnia/);
      const saved = await book(p);
      await button(p, "Popraw odpowiedź").click();
      await read(question.value);
      await p.locator(".met-repair [data-correct=true]").waitFor();
      await checkRepair(p, saved, question.token, question.value);
      await p.locator(".met-station .lab-top").getByRole("link", { name: "Laboratorium", exact: true }).click();
      await p.getByRole("link", { name: "METAR · Wróć do korekty", exact: true }).click();
      await p.locator(".met-repair [data-correct=true]").waitFor();
      await p.reload();
      await p.locator(".met-repair [data-correct=true]").waitFor();
      await button(p, "Stacja METAR").click();
      await p.getByRole("button", { name: /^Wróć do korekty · / }).click();
      await p.locator(".met-repair [data-correct=true]").waitFor();
      await checkRepair(p, saved, question.token, question.value);
      await button(p, "Wróć do wyjaśnienia").click();
      await p.reload();
      await p.locator(".met-result[data-ok=false]").waitFor();
      await checkRepair(p, saved, question.token, question.value, false);
    }
    await fit(p, "solo " + id);
    await p.getByRole("button", { name: /^(Następne pytanie|Zakończ dyżur)$/ }).click();
  }
  await p.locator(".met-summary").waitFor();
  await fit(p, "station summary");
  return (await book(p)).solo;
}

async function station(p, base) {
  await p.goto(base + "#/laboratorium/metar");
  await guide(p);
  const original = await solo(p, true);
  assert.equal(score(original), 5);
  await p.locator(".hand-start").click();
  await p.locator(".hand-field").first().locator("button").nth(1).click();
  await button(p, "Wynik dyżuru").click();
  await button(p, "Powtórz na nowej depeszy (2)").click();
  const retry = await solo(p);
  assert.deepEqual(retry.order, ["speed", "temperature"]);
  assert.notEqual(retry.number, original.number);
  assert.equal(score(retry), 2);
  assert.equal((await book(p)).best, 5);
  assert.equal(await p.locator(".hand-start").count(), 0);
  assert.equal(await p.locator(".met-award").count(), 0);
  await button(p, "Karta pełnego dyżuru i dogrywka").click();
  await p.reload();
  await p.getByRole("heading", { name: "Ostatni pełny dyżur" }).waitFor();
  await snapshot(p, "full-card");
  await p.locator(".hand-start").click();
  const firstAnswer = p.locator(".hand-field").first().locator("button").nth(1);
  assert.equal(await firstAnswer.getAttribute("aria-pressed"), "true");
  await p.locator(".hand-field").last().locator("button").last().click();
  await p.locator(".hand-play .lab-primary").click();
  await p.locator(".hand-scene").waitFor();
  await button(p, "Wynik dyżuru").click();
  await button(p, "Wróć do wyniku powtórki").click();
  assert.deepEqual((await book(p)).solo, retry);
  assert.equal((await book(p)).last.handover.submitted, true);
  assert.deepEqual((await book(p)).first, original);
  await button(p, "Nowy samodzielny dyżur").click();
  const complete = await solo(p);
  assert.equal(score(complete), 7);
  await p.locator(".met-award").waitFor();
  assert.deepEqual((await book(p)).first, original);
  assert.equal((await book(p)).best, 7);
  await handover(p, false);
  await button(p, "Wróć na stację").click();
  await p.locator(".met-history summary").click();
  assert.equal(await p.locator(".met-history tbody tr").count(), 7);
  assert.equal(await p.locator(".met-history td[data-correct=false]").count(), 2);
  assert.deepEqual(await p.locator(".met-history tfoot td").allTextContents(), ["5/7", "7/7"]);
  await fit(p, "shift comparison");
  const finishedBook = await book(p);
  await p.reload();
  await button(p, "Karta dyżuru i dogrywka").click();
  await p.locator(".met-award").waitFor();
  assert.deepEqual((await book(p)).solo, finishedBook.solo);
  assert.match(await p.locator(".hand-start").innerText(), /2\/2/);
  await p.locator(".det-invite").click();
  await p.locator(".det-board").waitFor();
  for (let i = 0; i < 3; i++) {
    const puzzle = caseFor(i);
    const target = i === 0 ? puzzle.notes.find(n => n.id !== puzzle.fault.id) : puzzle.fault;
    const reply = i === 2 ? target.answer : target.options.find(option => option !== target.answer);
    if (!i) {
      const key = p.locator(".det-note .met-key");
      await snapshot(p, "detective-start");
      assert.equal(await p.getByRole("radio").count(), 4);
      assert.equal(await p.locator(".det-board").getByText(puzzle.fault.answer, { exact: true }).count(), 0);
      for (const note of puzzle.notes) {
        const radio = choice(p, note.given);
        const description = await radio.evaluate(el => document.getElementById(el.getAttribute("aria-describedby")).textContent);
        assert.equal(description, note.label + " " + note.value);
      }
      await key.locator("summary").press("Enter");
      assert.equal(await key.getByRole("button").count(), 4);
      await key.getByRole("button").first().press("Space");
      await key.locator(".met-example").waitFor();
      await textZoom(p, ".det-paper, .det-pairs label, .met-key, .met-key button, .met-example");
      await key.locator("summary").press("Enter");
      assert.equal(await p.locator(".det-board :checked, .det-patch").count(), 0);
      await choice(p, puzzle.notes[0].given).press("End");
      assert.ok(await choice(p, puzzle.notes.at(-1).given).isChecked());
    }
    await choice(p, target.given).check();
    if (i === 0) {
      await choice(p, reply).waitFor();
      await snapshot(p, "detective-fix");
      await p.reload();
    }
    await choice(p, reply).check();
    await p.locator(".det-patch .lab-primary").click();
    await p.locator(".met-result .lab-primary").waitFor();
    assert.equal(await p.locator(".met-solution strong:last-child").textContent(), puzzle.fault.answer);
    await p.locator(".det-full summary").click();
    assert.equal(await p.locator(".det-full p").innerText(), reportFor(i + 17).groups.join(" "));
    await fit(p, "detective " + i);
    await p.locator(".met-result .lab-primary").click();
  }
  const scores = await p.locator(".det-score").innerText();
  assert.match(scores, /2\s*\/\s*3/);
  assert.match(scores, /1\s*\/\s*3/);
  await p.locator(".met-summary .lab-primary").click();
  assert.equal(await p.locator(".det-paper > div").innerText(), "Notatka ze stacji " + caseFor(3).station);
}

async function stamps(p, base) {
  await p.goto(base + "#/laboratorium/metar");
  await p.locator(".stamp-invite").click();
  const task = p.locator(".stamp-paper p");
  const answer = p.locator(".stamp-board .lab-primary");
  const submit = p.locator(".met-result .lab-primary");
  const choices = p.getByRole("radiogroup", { name: "Pieczątka", exact: true });
  const first = deal(0);
  for (const [i, card] of first.entries()) {
    assert.equal(await task.innerText(), card.claim);
    assert.equal(await answer.isDisabled(), true);
    assert.equal(await p.getByText(card.why, { exact: true }).count(), 0);
    const mark = i === 0 ? Object.keys(verdicts).find(key => key !== card.mark) : card.mark;
    const before = (await answer.boundingBox()).y + await p.evaluate(() => scrollY);
    const stamp = choice(choices, verdicts[mark]);
    if (i === 0) await stamp.press("Space");
    else await stamp.check();
    assert.equal(await answer.isDisabled(), true);
    const after = (await answer.boundingBox()).y + await p.evaluate(() => scrollY);
    assert.ok(Math.abs(before - after) < 2, "Stamping moved the controls by " + (after - before));
    if (i === 0) {
      await p.reload();
      await task.waitFor();
      assert.ok(await stamp.isChecked());
      await textZoom(p, ".stamp-note h1,.stamp-board button,.stamp-board label,.stamp-note p");
      await p.goto(base + "#/laboratorium");
      const returns = p.locator(".lab-returns");
      await returns.locator(".stamp-invite").waitFor();
      assert.equal(await returns.locator("a").count(), 2);
      assert.match(await returns.locator(".det-invite p").innerText(), /depesza 1\/3/);
      assert.match(await returns.locator(".stamp-invite p").innerText(), /kartka 1\//);
      await textZoom(p, ".lab-returns a, .lab-returns h2, .lab-returns p");
      await snapshot(p, "two-games");
      await returns.locator(".stamp-invite").click();
      assert.ok(await stamp.isChecked());
    }
    const code = choice(p, i === 1 ? card.groups[0] : card.token);
    await code.check();
    if (i === 0) {
      await code.press("ArrowRight");
      assert.ok(!await code.isChecked());
      assert.ok(await stamp.isChecked(), "Two independent groups");
      await p.keyboard.press("ArrowLeft");
      assert.ok(await code.isChecked());
      await p.keyboard.press("Home");
      await p.keyboard.press("ArrowLeft");
      assert.ok(await choice(p, card.groups.at(-1)).isChecked(), "Wrap within one report");
      await p.keyboard.press("ArrowRight");
      assert.ok(await choice(p, card.groups[0]).isChecked());
      await p.keyboard.press("End");
      assert.ok(await choice(p, card.groups.at(-1)).isChecked());
      await code.press("Enter");
      assert.ok(await code.isChecked());
      assert.ok(await code.evaluate(el => getComputedStyle(el.parentElement).outlineStyle !== "none"));
      const tab = values.engine === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
      await p.keyboard.press(tab);
      assert.ok(await stamp.evaluate(el => document.activeElement === el));
      await p.keyboard.press(tab);
      assert.ok(await answer.evaluate(el => document.activeElement === el));
      assert.equal((await stored(p, stampKey)).first.entries.length, 0, "Arrow keys never commit a pair");
    }
    await answer.click();
    await submit.waitFor();
    assert.equal(await task.innerText(), card.claim);
    assert.equal(await p.locator(".met-solution strong:first-child").textContent(), card.token);
    assert.equal(await p.locator(".met-solution strong:last-child").textContent(), verdicts[card.mark]);
    assert.equal(await p.locator(".met-result p").textContent(), card.why);
    await fit(p, "stamps " + i);
    await submit.click();
  }
  const scores = p.locator(".stamp-summary .det-score strong");
  await scores.first().waitFor();
  assert.deepEqual(await scores.allTextContents(), ["4/5", "4/5"]);
  const original = (await stored(p, stampKey)).first;
  await p.locator(".stamp-summary .lab-primary").click();
  await task.waitFor();
  const retry = activeCards(await stored(p, stampKey));
  assert.deepEqual(retry.map(t => t.id), first.slice(0, 2).map(t => t.id));
  for (const [i, card] of retry.entries()) {
    assert.notEqual(card.claim, first[i].claim);
    assert.equal(await task.innerText(), card.claim);
    await choice(p, card.token).check();
    await choice(choices, verdicts[card.mark]).check();
    await answer.click();
    await submit.click();
  }
  await p.reload();
  await scores.first().waitFor();
  assert.deepEqual(await scores.allTextContents(), ["2/2", "2/2"]);
  assert.deepEqual((await stored(p, stampKey)).first, original);
  assert.equal(await p.locator(".stamp-history details").count(), 7);
  await fit(p, "stamp summary");
  await button(p, "Nowe rozdanie").click();
  assert.equal(await task.innerText(), deal(1)[0].claim);
}

async function drift(p, base) {
  await p.goto(base + "#/layers/wind");
  const dial = p.locator(".drift-dial");
  const range = p.locator(".drift-controls input");
  const floors = p.locator(".drift-levels button");
  await dial.waitFor();
  await p.evaluate(() => document.fonts.ready);
  await textZoom(p, ".drift-pair > div,.drift-controls > p,.drift-levels button,.drift-cases h3,.drift a");
  await dial.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const rect = await dial.boundingBox();
  const centre = [rect.x + rect.width / 2, rect.y + rect.height / 2];
  const names = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const check = async i => {
    assert.equal(await range.inputValue(), String(i * 45));
    assert.deepEqual(await p.locator(".drift-pair strong").allTextContents(), [names[i], names[(i + 4) % 8]]);
    assert.equal(await dial.locator(".drift-to").innerText(), names[i]);
    assert.equal(await dial.locator(".drift-from").innerText(), names[(i + 4) % 8]);
  };
  const point = i => [Math.round(centre[0] + Math.sin(i * Math.PI / 4) * .42 * rect.width),
    Math.round(centre[1] - Math.cos(i * Math.PI / 4) * .42 * rect.height)];
  for (let i = 0; i < 8; i++) {
    if (p.viewportSize().width < 800) await p.touchscreen.tap(...point(i));
    else await p.mouse.click(...point(i));
    await check(i);
  }
  await p.mouse.move(...centre.map(Math.round));
  await p.mouse.down();
  await p.mouse.move(...point(3), { steps: 5 });
  await check(3);
  assert.equal((await stored(p, driftKey)).motions[0], 315, "preview must not overwrite saved bearings");
  await p.mouse.move(...centre.map(Math.round));
  await p.mouse.up();
  await check(7);
  await p.mouse.move(...point(7));
  await p.mouse.down();
  await p.mouse.move(...point(2), { steps: 5 });
  await p.mouse.up();
  await check(2);
  await floors.nth(1).click();
  await range.press("Home");
  await check(0);
  for (let i = 1; i < 8; i++) {
    await range.press("ArrowRight");
    await check(i);
  }
  await button(p, "Odwróć ruch").click();
  await check(3);
  await p.reload();
  await dial.waitFor();
  assert.equal(await floors.nth(1).getAttribute("aria-pressed"), "true");
  await check(3);
  assert.deepEqual(await stored(p, driftKey), { active: 1, motions: [90, 135, 315] });
  await floors.first().click();
  await check(2);
  await button(p, "Przywróć przykłady").click();
  await check(1);
  await fit(p, "drift");
  for (const [tab, ids] of Object.entries(layerSources)) {
    await p.goto(base + "#/layers/" + tab);
    let expected = ids;
    if (tab === "decoder") {
      const reader = p.locator(".wr[data-current]");
      await reader.locator(".wr-valley").waitFor();
      expected = getWeatherLayer(await reader.getAttribute("data-current")).sourceIds;
      await button(reader, "Źródła").click();
    } else {
      const heading = tab === "lab" ? "Balon i klif" : layersHeadings[tab][1];
      await p.getByRole("heading", { name: heading, exact: true, level: 1 }).waitFor();
      await p.locator(".layers-page > header .source-button").click();
    }
    const urls = await p.locator(".source-drawer .source-list a").evaluateAll(links => links.map(a => a.getAttribute("href")));
    assert.deepEqual(urls.sort(), expected.map(id => sources[id].url).sort(), tab);
    await button(p, "Zamknij źródła").click();
  }
  await p.goto(base + "#/layers/hazards");
  await textZoom(p, ".hazard-examples h2,.hazard-grid h3,.hazard-examples article a");
  await p.locator(".hazard-grid img").first().waitFor();
  await p.evaluate(() => Promise.all([...document.querySelectorAll(".hazard-grid img")].map(img => img.decode())));
  const links = await p.locator(".hazard-grid a").evaluateAll(elements => elements.map(a => a.hash));
  assert.deepEqual(links, ["#oblodzenie", "#turbulencja", "#burza"]);
  await fit(p, "hazards");
}

async function workshop(p, base) {
  await p.goto(base + "pogoda-preview/index.html#pracownia");
  await p.locator(".learning-catalog-nav select").selectOption({ label: "Odczytaj (4)" });
  await p.locator('.learning-tile[href$="#metar"]').click();
  await button(p, "Swobodnie").click();
  await button(p, "Zapisz A").click();
  await button(p, "TAF · prognoza").click();
  await button(p, "Zapisz B").click();
  await button(p, "Odtwórz A").click();
  await button(p, "Zapisano A").waitFor();
  await fit(p, "METAR workshop");
  await p.goto(base + "pogoda-preview/index.html?from=wiatr#bryza");
  await button(p, "Swobodnie").click();
  await button(p, "Zapisz A").click();
  await button(p, "Zwiększ: Kontrast nagrzewania").click();
  await button(p, "Zapisz B").click();
  await button(p, "Z przewodnikiem").click();
  await button(p, "Swobodnie").click();
  await p.locator(".foundation-comparison-inputs").waitFor();
  await button(p, "Odtwórz B").click();
  await button(p, "Zapisano B").waitFor();
  await fit(p, "sea breeze workshop");
}

async function notebook(p, base) {
  const draft = "cloud-recognition:observation-draft";
  const note = p.getByRole("textbox", { name: /^Notatka/ });
  await p.goto(base + "#/journal");
  await button(p, "Dodaj wpis").click();
  assert.equal(await stored(p, draft), null);
  assert.ok(await button(p, "Zapisz obserwację").isDisabled());
  await note.fill("Płaska podstawa");
  await note.fill("Płaska podstawa, ciemna od spodu.");
  await button(p, "Zamknij formularz").click();
  await button(p, "Wróć do szkicu").click();
  assert.equal(await note.inputValue(), "Płaska podstawa, ciemna od spodu.");
  await p.reload();
  assert.equal(await note.inputValue(), "Płaska podstawa, ciemna od spodu.");
  await p.goto(base + "#/atlas/observer");
  const answers = ["heaps", "large", "shadows", "none", "steady"];
  for (const [i, id] of answers.entries()) {
    const index = fieldQuestions[i].options.findIndex(option => option.id === id);
    assert.ok(index >= 0);
    await p.locator(".field-options button").nth(index).click();
    await button(p, i === 4 ? "Zobacz propozycje" : "Następne pytanie").click();
  }
  await button(p, "Zapisz obserwację w dzienniku").click();
  await button(p, "Zastąp szkic wynikiem").waitFor();
  assert.equal((await stored(p, draft)).evidence, "Płaska podstawa, ciemna od spodu.");
  await button(p, "Zastąp szkic wynikiem").click();
  const generated = await note.inputValue();
  for (const [i, id] of answers.entries()) {
    const option = fieldQuestions[i].options.find(item => item.id === id);
    assert.ok(generated.includes(option.label), "Observer draft should include " + option.label);
  }
  assert.ok(!generated.includes("Płaska podstawa, ciemna od spodu."));
  await button(p, "Usuń szkic").click();
  await button(p, "Anuluj").click();
  await button(p, "Usuń szkic").click();
  await button(p, "Potwierdź usunięcie szkicu").click();
  await button(p, "Dodaj wpis").click();
  assert.equal(await stored(p, draft), null);
  assert.equal(await note.inputValue(), "");
  await p.getByLabel("Zdjęcie nieba (opcjonalnie)").setInputFiles("public/assets/clouds/cumulus.jpg");
  const preview = p.getByAltText("Zdjęcie do zapisania", { exact: true });
  const image = await preview.evaluate(async img => { await img.decode(); return img.src; });
  await note.fill("Płaska podstawa");
  await p.getByLabel("Własne rozpoznanie").selectOption("cumulus");
  await button(p, "Zamknij formularz").click();
  await button(p, "Wróć do szkicu").click();
  assert.ok(await preview.getAttribute("src") === image);
  assert.ok(!("photo" in await stored(p, draft)));
  await fit(p, "journal form");
  await button(p, "Zapisz obserwację").click();
  const saved = p.locator("img.sky-detail-photo");
  await saved.waitFor();
  assert.equal(await stored(p, draft), null);
  await p.getByLabel("Ulubiona obserwacja").check();
  await button(p, "Zapisz zmiany").click();
  await p.getByText("Zmiany zapisane.", { exact: true }).waitFor();
  await p.reload();
  assert.ok(await p.getByLabel("Ulubiona obserwacja").isChecked());
  await p.goto(base + "#/journal");
  await p.locator(".sky-backups summary").click();
  await button(p, "Eksportuj kopię").click();
  const file = p.waitForEvent("download");
  await p.getByRole("button", { name: /Pobierz część 1\/1/ }).click();
  const backup = await readFile(await (await file).path());
  const entries = parseObservationBackup(backup.toString());
  assert.equal(entries.length, 1);
  assert.ok(entries[0].photo === image, "Backup must retain the attachment byte for byte");
  await p.locator(".sky-card-main").click();
  await button(p, "Usuń obserwację…").click();
  await button(p, "Usuń tę obserwację").click();
  await button(p, "Dodaj wpis").waitFor();
  await p.locator(".sky-backups summary").click();
  await p.locator('.sky-backups input[type="file"]').setInputFiles({
    name: "backup.json", mimeType: "application/json", buffer: backup,
  });
  await p.getByText("Kopia przywrócona. Istniejące wpisy nie zostały nadpisane.").waitFor();
  assert.equal(await p.locator(".sky-card").count(), 1);
  await p.locator(".sky-card-main").click();
  const restored = await saved.evaluate(async img => {
    await img.decode();
    const blob = await (await fetch(img.src)).blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  });
  assert.ok(restored === image, "Imported attachment differs");
  assert.ok(await p.getByLabel("Ulubiona obserwacja").isChecked());
  assert.equal(await note.inputValue(), "Płaska podstawa");
}

async function calendar(p, base) {
  // Start a fresh document before installing the page-only clock: a hash
  // navigation would keep the previous route's timer and skip onboarding.
  await p.goto("about:blank");
  await p.clock.install({ time: new Date("2026-12-07T22:59:48Z") });
  await p.goto(base + "#/home");
  await button(p, "Pomiń").first().click();
  const day = p.locator(".daily-sky");
  const photo = day.locator(".lab-photo-pick");
  const seen = new Set();
  await day.locator(".lab-photo-pick:enabled").waitFor();
  for (let i = 0; i <= 30; i++) {
    const expected = selectDailyPractice(clouds, new Date(2026, 11, 7 + i, 12));
    if (i) {
      const previous = await photo.locator("img").getAttribute("src");
      await p.clock.fastForward(i === 1 ? 15_000 : 86_400_000);
      await p.waitForFunction(old => {
        const img = document.querySelector(".daily-sky .lab-photo-pick:enabled img");
        return img && img.naturalWidth && img.getAttribute("src") !== old;
      }, previous);
    }
    const path = await photo.locator("img").getAttribute("src");
    assert.ok(path.endsWith(expected.image.src.split("/").at(-1)));
    if (i < 30) seen.add(path);
    assert.equal(await day.locator(".text-button, .atlas-detail, .lab-photo-mark, .photo-loupe-glass, .daily-credit").count(), 0);
    const concealed = (await day.ariaSnapshot()).toLowerCase();
    for (const cloud of clouds) assert.ok(!concealed.includes(cloud.name.toLowerCase()));
    await photo.tap();
    await day.locator(".lab-photo-mark").waitFor();
    await button(day, "Odsłoń odpowiedź").tap();
    assert.equal(await day.locator(".daily-sky__answer h3").innerText(), expected.cloud.name);
  }
  assert.equal(seen.size, 30);
}

let browser;
let server;
try {
  assert.ok(!values.cloud || !values.url, "Cloud checks only use a local build");
  const prefix = values.cloud ? "/" : "/chmurnik/";
  if (!values.url) server = await preview({
    base: prefix, preview: { host: "127.0.0.1", port: 0 },
  });
  const base = values.url || "http://127.0.0.1:" + server.httpServer.address().port + prefix;
  assert.equal(new URL(base).pathname, prefix);
  browser = await playwright[values.engine].launch();
  for (const [width, height] of widths) {
    const errors = [];
    const p = await browser.newPage({
      locale: "pl-PL", timezoneId: "Europe/Warsaw", viewport: { width, height }, hasTouch: width < 800,
      serviceWorkers: "block", reducedMotion: width === 768 || width === 1440 ? "no-preference" : "reduce",
    });
    p.setDefaultTimeout(10_000);
    p.on("pageerror", err => errors.push(err.message));
    p.on("response", response => {
      if (response.status() >= 400) errors.push(response.status() + " " + new URL(response.url()).pathname);
    });
    const flows = [experiments, station, stamps, probe, altitude, drift, workshop];
    if (width <= 390) flows.push(labels);
    if (width === 390) flows.push(notebook, calendar);
    for (const flow of flows) {
      console.log(values.engine, width, flow.name);
      await flow(p, base);
      assert.deepEqual(errors, [], flow.name);
    }
    await p.context().close();
  }
  console.log("PASS:", widths.map(([width]) => width).join(", "), "px, laboratory and METAR", widths.some(([width]) => width === 390) ? "including journal and calendar" : "");
} finally {
  await browser?.close();
  await server?.close();
}
