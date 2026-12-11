// Preview regression checks in disposable browser contexts, never a user's profile.
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { parseArgs } from "node:util";
import { pathToFileURL } from "node:url";
import { preview } from "vite";
import { fieldQuestions } from "../src/laboratory/observer-questions.js";
import { fieldFrame } from "../src/laboratory/field-frames.js";
import { ceilingPairs, changes } from "../src/laboratory/metar/ceiling.js";
import { caseFor, caseCount } from "../src/laboratory/metar/detective.js";
import { learningModules } from "../src/data/learning.js";
import { illustratedPlacement as placementQuestions } from "../src/sky-atlas/placement.js";
import { lessons } from "../src/data/lessons.js";
import { chapterExperiment } from "../src/laboratory/catalog.js";
import { heightCases } from "../src/laboratory/height-practice.js";
import { beginnerPractice, dailyPractice, machinePractice, packPractice } from "./study-metar.mjs";
import { skyTrials } from "./study-trials.mjs";
import { skyPlates } from "./study-plates.mjs";

const { values } = parseArgs({ options: {
  "playwright-path": { type: "string" }, engine: { type: "string", default: "chromium" },
  width: { type: "string" }, output: { type: "string", default: "build/study-qa" }, url: { type: "string" },
  ceiling: { type: "boolean" }, placement: { type: "boolean" }, observer: { type: "boolean" },
  tour: { type: "boolean" }, rotate: { type: "boolean" }, returns: { type: "boolean" },
  chapters: { type: "boolean" }, practice: { type: "boolean" }, axe: { type: "string" },
  daily: { type: "boolean" }, machine: { type: "boolean" }, packs: { type: "boolean" }, beginner: { type: "boolean" },
  testflight: { type: "boolean" }, trials: { type: "boolean" }, plates: { type: "boolean" }, cloud: { type: "boolean" },
} });
const engine = values.engine;
assert.ok(!values.trials || (!values.url && !values.testflight), "Synthetic trial notes only belong in local Pages tests");
assert.ok(!values.testflight || (!values.url && (values.beginner || values.daily || values.machine || values.packs || values.plates)),
  "TestFlight checks only use the local native bundle");
assert.ok(!values.axe || !values.url, "Only run the optional accessibility scan against local builds");
let scanned = 0;
const findings = [];
assert.ok(["chromium", "webkit", "firefox"].includes(engine));
const playwright = await import(values["playwright-path"] ? pathToFileURL(values["playwright-path"]).href : "playwright");
const sizes = values.trials || values.plates ? [[320, 568], [375, 667], [390, 844], [430, 932], [600, 800], [667, 375], [720, 880],
  [721, 860], [768, 1024], [844, 390], [901, 720], [1024, 768], [1440, 900]]
  : values.rotate ? [[320, 568], [375, 667], [390, 844], [430, 932]]
  : values.chapters || values.practice || values.daily || values.machine || values.beginner ? [[320, 568], [390, 844], [640, 800], [641, 800], [768, 1024], [1440, 900]]
  : values.observer ? [[375, 667], [721, 960], [900, 768], [1024, 768], [1366, 768]]
  : [[320, 568], [390, 844], [768, 1024], [1440, 900]];
const widths = sizes.filter(([w]) => !values.width || w === +values.width);
assert.ok(widths.length);
const button = (p, name) => p.getByRole("button", { name, exact: true });
const homeLink = p => button(p, /^Chmurnik, (?:atlas chmur i atmosfery|Podgląd \d+\.\d+), strona główna$/);
const activate = (p, target) => p.viewportSize().width < 800 ? target.tap() : target.click();
const shot = async (p, label) => {
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ animations: "disabled",
    path: values.output + "/" + engine + "-" + p.viewportSize().width + "-" + label + ".png" });
  if (values.axe && label !== "failed") {
    if (!await p.evaluate(() => Boolean(window.axe))) await p.addScriptTag({ path: values.axe });
    const audit = await p.evaluate(async () => (await window.axe.run(document)).violations.map(v =>
      [v.id, v.nodes.map(node => node.target.join(" ")).slice(0, 4), v.nodes[0].failureSummary]));
    scanned++;
    if (audit.length) findings.push({ label, width: p.viewportSize().width, audit });
  }
};

async function fit(p, selector, { checkFirstFrame = false, zoomWide = false } = {}) {
  const issues = await p.evaluate(async ({ selector, checkFirstFrame, zoomWide }) => {
    await document.fonts.ready;
    const root = document.documentElement;
    const original = root.style.fontSize;
    const errors = [];
    const measure = label => {
      if (root.scrollWidth > root.clientWidth + 1) errors.push(label + " document overflow");
      for (const el of document.querySelectorAll(selector)) {
        const box = el.getBoundingClientRect();
        if (!box.width || getComputedStyle(el).visibility === "hidden") continue;
        // Inline labels have no client box. Gecko still reports a scroll
        // width for their text, so compare it with the rendered bounds.
        const width = el.clientWidth === 0 && getComputedStyle(el).display === "inline"
          ? box.width : el.clientWidth;
        if (box.left < -1 || box.right > root.clientWidth + 1 || el.scrollWidth > width + 2) {
          errors.push([label, el.className, el.innerText.slice(0, 38), box.x, box.width, el.scrollWidth]);
        }
      }
    };
    try {
      for (const zoom of innerWidth < 500 || zoomWide ? ["100%", "150%", "200%"] : ["100%"]) {
        root.style.fontSize = zoom;
        measure(zoom);
        if (checkFirstFrame) {
          // Firefox may initially size type against the viewport, before
          // the dialog's named container has been laid out.
          for (let frame = 1; frame <= 2; frame++) {
            await new Promise(resolve => requestAnimationFrame(resolve));
            measure(zoom + " frame " + frame);
          }
        }
      }
    } finally { root.style.fontSize = original; }
    return errors;
  }, { selector, checkFirstFrame, zoomWide });
  assert.deepEqual(issues, [], selector);
}

// Gecko rejects decode() before a lazy image enters the loading queue.
// Check the full visible set, then require the actual decode to succeed.
async function decodeImages(p, selector, count) {
  await p.waitForFunction(({ selector, count }) => {
    const images = [...document.querySelectorAll(selector)];
    return images.length === count && images.every(img => img.complete && img.naturalWidth > 0);
  }, { selector, count });
  await p.locator(selector).evaluateAll(images => Promise.all(images.map(img => img.decode())));
}

async function reachable(locator) {
  const box = await locator.evaluate(el => {
    const { left, top, width, height, bottom } = el.getBoundingClientRect();
    const nav = !el.closest('[aria-modal="true"]') && document.querySelector(".bottom-nav")?.getBoundingClientRect();
    return { top, bottom, height, limit: nav?.height ? nav.top : innerHeight,
      visible: el.contains(document.elementFromPoint(left + width / 2, top + height / 2)) };
  });
  assert.ok(box.visible && box.top >= 0 && box.bottom <= box.limit + 1 && box.height >= 44, JSON.stringify(box));
}

async function contrast(locator) {
  const { ratio, transitions } = await locator.evaluate(el => {
    // Sample the actual flat colours, including translucent button fills over
    // their parent. A transition between two accessible states can lose text.
    const pixel = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    function luminance() {
      const linear = Array.from(pixel.getImageData(0, 0, 1, 1).data).slice(0, 3).map(n => n / 255)
        .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
      return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
    }
    const paint = color => { pixel.fillStyle = color; pixel.fillRect(0, 0, 1, 1); };
    const stack = [];
    for (let node = el; node; node = node.parentElement) stack.unshift(node);
    const measure = () => {
      paint("white");
      for (const node of stack) paint(getComputedStyle(node).backgroundColor);
      const bg = luminance();
      paint(getComputedStyle(el).color);
      const fg = luminance();
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    };
    let lowest = measure();
    const changes = el.getAnimations().filter(a => ["color", "background-color"].includes(a.transitionProperty));
    if (changes.length) {
      const end = Math.max(...changes.map(a => a.effect.getComputedTiming().endTime));
      for (let i = 0; i <= 12; i++) {
        for (const transition of changes) transition.currentTime = end * i / 12;
        lowest = Math.min(lowest, measure());
      }
    }
    return { ratio: lowest, transitions: changes.map(a => [a.transitionProperty, a.effect.getComputedTiming().endTime]) };
  });
  assert.ok(ratio >= 4.5, (await locator.innerText()) + ": " + ratio + " " + JSON.stringify(transitions));
}

async function choose(p, index, id) {
  const option = fieldQuestions[index].options.findIndex(o => o.id === id);
  assert.ok(option >= 0);
  await activate(p, p.locator(".field-options button").nth(option));
  const action = button(p, index === 4 ? "Zobacz propozycje" : "Następne pytanie");
  await reachable(action);
  await activate(p, action);
}

async function lessonReturns(p, base) {
  const links = p.locator(".lesson-experiment-links a");
  const trip = async (id, index, resume) => {
    const target = links.nth(index);
    const href = await target.getAttribute("href");
    const workshop = href.includes("pogoda-preview/");
    await activate(p, target);
    await p.waitForURL(new URL(href, base).href);
    if (href === "#/atlas/rysuj/lekcja") await activate(p, button(p, "Kłąb"));
    if (href === "#/atlas/noc/lekcja") {
      await activate(p, button(p, "Zorza polarna"));
      await p.waitForURL(base + "#/atlas/noc/aurora/lekcja");
    }
    if (href === "#/atlas/loty/lekcja") {
      await activate(p, p.locator('a[href="#/atlas/loty/ppl/lekcja"]'));
      await activate(p, button(p, "Dla pilotów"));
    }
    const back = p.locator(`a[href*="#/learn/${id}"]:visible`).first();
    await back.waitFor();
    const expected = "#/learn/" + id + (resume ? "/czytaj" : "");
    assert.equal(new URL(await back.getAttribute("href"), p.url()).hash, expected, href);
    await activate(p, back);
    await p.waitForURL(base + expected);
    await p.locator(".lesson-hero").waitFor();
    if (resume) {
      const chapter = p.locator("#chapter-" + id + "-02.is-active:focus");
      await chapter.waitFor();
      await p.evaluate(() => document.fonts.ready);
      const box = await chapter.locator("header h2").boundingBox();
      const top = await p.locator(".lesson-mobile-progress").evaluate(el => el.offsetHeight);
      assert.ok(box.y >= top - 1 && box.y < p.viewportSize().height / 2, href + JSON.stringify(box));
    } else {
      assert.equal(await p.evaluate(() => scrollY), 0);
    }
    return workshop ? "workshop" : href.startsWith("#/atlas/") ? "atlas" : "lab";
  };
  await p.goto(base + "#/learn/procesy");
  await trip("procesy", 0, false);
  await trip("procesy", 2, false);
  const trips = { workshop: 0, lab: 0, atlas: 0 };
  for (const { id } of learningModules) {
    await p.goto(base + "#/learn/" + id + "/czytaj/02");
    await p.locator("#chapter-" + id + "-02.is-active:focus").waitFor();
    const count = await links.count();
    for (let index = 0; index < count; index++) {
      trips[await trip(id, index, true)]++;
    }
  }
  assert.deepEqual(trips, { workshop: 14, lab: 12, atlas: 3 });
  await shot(p, "from-practice");
}

async function heightPractice(p, base) {
  const card = p.locator(".height-card");
  const inputs = card.getByRole("textbox");
  const solution = card.locator(".height-solution");
  const select = option => activate(p, card.getByRole("radio", { name: option, exact: true }));
  const controls = ".lesson-practice, .lesson-practice h2, .lesson-practice button, .height-card, .height-card :is(header, p, fieldset, legend, label, .height-actions, .height-hint, .height-solution)";
  const checkFit = () => fit(p, controls, { zoomWide: true });
  for (const [lesson, buildCases] of Object.entries(heightCases)) {
    const cases = buildCases();
    const final = lessons[lesson].chapters.at(-1).number;
    await p.goto(base + "#/learn/" + lesson + "/czytaj/" + final);
    await p.locator("#chapter-" + lesson + "-" + final + ".is-active").waitFor();
    const manual = button(p, "Oznacz jako ukończone");
    for (const [i, task] of cases.entries()) {
      const values = task.fields.map(f => String(f.value));
      const right = task.choice;
      const wrong = task.options.find(option => option !== right);
      await card.getByText("Przykład " + (i + 1) + " z 3", { exact: true }).waitFor();
      assert.equal(await solution.count(), 0);
      assert.equal(await card.locator(":checked").count(), 0);
      assert.deepEqual(await inputs.evaluateAll(nodes => nodes.map(n => n.value)), values.map(() => ""));
      assert.equal(await card.locator(".source-button").count(), 0);
      const markup = await card.innerHTML();
      for (const value of values) assert.ok(!markup.includes(value + " " + task.unit), "solution leaked");
      await card.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await decodeImages(p, ".height-card img", 1);
      await checkFit();
      if (!i) {
        await shot(p, "worksheet-" + lesson);
        const check = button(card, "Sprawdź wynik");
        await activate(p, check);
        await card.locator("input[type=radio]:focus").waitFor();
        await select(wrong);
        await inputs.first().fill("1e3");
        await activate(p, check);
        await card.locator("input[type=text]:focus").waitFor();
        assert.equal(await card.locator(".height-hint").count(), 1);
        for (const j of values.keys()) await inputs.nth(j).fill(task.report ? "42" : values[1 - j]);
        await activate(p, check);
        await card.locator(":checked:focus").waitFor();
        assert.equal(await card.locator(".height-hint").count(), 1 + values.length);
        assert.equal(await solution.count(), 0);
        await checkFit();
        await shot(p, "worksheet-hint-" + lesson);
        await select(right);
        if (p.viewportSize().width === 390) {
          await p.reload();
          await p.locator("#chapter-" + lesson + "-" + final + ".is-active").waitFor();
          assert.ok(await card.getByRole("radio", { name: right, exact: true }).isChecked());
        }
        assert.equal(await inputs.first().inputValue(), task.report ? "42" : values[1]);
        await activate(p, button(card, "Sprawdź poprawkę"));
        await card.locator("input[type=text]:focus").waitFor();
      }
      if (i === 1) {
        await activate(p, button(card, "Pokaż rozwiązanie"));
      } else {
        if (i) await select(right);
        for (const j of values.keys()) await inputs.nth(j).fill(values[j].replace(/^(\d)(\d{3})$/, "$1 $2"));
        await inputs.last().press("Enter");
      }
      await card.locator(".height-solution:focus").waitFor();
      const text = await solution.innerText();
      assert.ok(text.includes(task.calculation), text);
      assert.ok(text.includes(["Teraz się zgadza", "Rozwiązanie z pomocą", "Dobrze za pierwszym razem"][i]));
      assert.equal(text.includes("Pierwsza próba: " + wrong), i === 0);
      if (i === 2) assert.match(text, /Samodzielnie za pierwszym razem: 1 z 3/);
      assert.equal(await manual.getAttribute("aria-pressed"), "false");
      await checkFit();
      if (i === 0) {
        await shot(p, "worksheet-feedback-" + lesson);
        await activate(p, card.locator(".source-button"));
        const drawer = p.getByRole("dialog", { name: "Źródła" });
        await drawer.waitFor();
        assert.ok(await drawer.getByRole("link").count() > 0);
        await p.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden" });
      }
      await activate(p, button(card, i === 2 ? "Powtórz serię" : "Kolejny przykład"));
      await p.locator(".height-card:focus").waitFor();
    }
    assert.match(await card.innerText(), /Powtórka 1 z 3/);
    assert.equal(await solution.count(), 0);
    await activate(p, manual);
    await button(p, "Ukończono").waitFor();
    await button(p, "Ukończono").click();
  }
}

async function chapterTrips(p, base) {
  let visits = 0;
  for (const { id } of learningModules) {
    for (const { number } of lessons[id].chapters) {
      const trial = chapterExperiment(id, number);
      if (!trial) continue;
      const section = "#chapter-" + id + "-" + number;
      const chapter = p.locator(section + ".is-active:focus");
      const link = p.locator(section + " .chapter-trial");
      await p.goto(base + "#/learn/" + id + "/czytaj/" + number);
      await chapter.waitFor();
      await fit(p, ".chapter-trial, .chapter-trial span, .chapter-trial strong, .lesson-chapter-nav, .lesson-chapter-nav button, .lesson-chapter-body button", { zoomWide: true });
      const short = await chapter.locator("button:visible").evaluateAll(buttons =>
        buttons.filter(b => b.getBoundingClientRect().height < 44).map(b => b.innerText));
      assert.deepEqual(short, [], section + " needs 44px targets");
      assert.equal(await link.getAttribute("href"), trial.href);
      assert.equal(await link.locator("strong").innerText(), trial.title);
      await link.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await decodeImages(p, section + " .chapter-trial img", trial.art === "lotnisko" ? 3 : 1);
      await reachable(link);
      const { heading, body, card, next } = await p.locator(section).evaluate(el =>
        Object.fromEntries(Object.entries({ heading: "header", body: ".lesson-chapter-body",
          card: ".chapter-trial", next: "nav" }).map(([k, selector]) => [k, el.querySelector(selector).getBoundingClientRect().toJSON()])));
      const stacked = body.top >= heading.bottom;
      assert.ok(stacked ? card.top >= body.bottom && (!next.height || next.top >= card.bottom)
        : card.top >= heading.bottom && card.right <= body.left, id + " " + number + " overlap");
      assert.equal(stacked, await p.locator(".lesson-chapters").evaluate(el =>
        el.clientWidth < 50 * parseFloat(getComputedStyle(document.documentElement).fontSize)));
      if (id === "wiatr" || trial.art === "lotnisko") await shot(p, "chapter-" + trial.art);
      if (id === "procesy" && p.viewportSize().width === 320) {
        await p.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
        await link.evaluate(el => el.scrollIntoView({ block: "end", behavior: "instant" }));
        await shot(p, "chapter-zoom");
        await p.evaluate(() => { document.documentElement.style.fontSize = ""; });
        await link.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
      }
      if (p.viewportSize().width >= 800) {
        await link.focus();
        await p.keyboard.press("Enter");
      } else await activate(p, link);
      await p.waitForURL(base + trial.href);
      const back = p.getByRole("link", { name: "Lekcja", exact: true });
      await back.waitFor();
      assert.ok(await p.evaluate(() => scrollY < 2), trial.href);
      await activate(p, back);
      await chapter.waitFor();
      const title = await chapter.locator("h2").first().boundingBox();
      assert.ok(title.y >= 0 && title.y < p.viewportSize().height / 2, section);
      visits++;
    }
  }
  assert.equal(visits, 11);
  if (engine === "chromium" && p.viewportSize().width === 1440) {
    // A middle click opens a different chapter without navigating this tab.
    await p.goto(base + "#/learn/obserwacja/czytaj/03");
    await p.locator("#chapter-obserwacja-03.is-active:focus").waitFor();
    const opening = p.context().waitForEvent("page", { timeout: 7500 });
    await p.locator("#chapter-obserwacja-02 .chapter-trial").click({ button: "middle" });
    const other = await opening;
    try {
      await other.waitForURL(base + "#/laboratorium/tecza/obserwacja");
      await other.getByRole("link", { name: "Lekcja", exact: true }).click();
      await other.locator("#chapter-obserwacja-02.is-active:focus").waitFor({ timeout: 7500 });
      assert.equal(p.url(), base + "#/learn/obserwacja/czytaj");
    } finally { await other.close(); }
  }
}

async function rotatePhone(p, base) {
  const portrait = p.viewportSize();
  const landscape = { width: portrait.height, height: portrait.width };
  const painted = () => p.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const turn = async size => {
    await p.setViewportSize(size);
    await p.waitForFunction(width => innerWidth === width, size.width);
    await painted();
  };
  await p.goto(base + "#/learn/procesy/czytaj/04");
  const chapter = p.locator("#chapter-procesy-04.is-active");
  const head = chapter.locator("header h2");
  const second = chapter.locator(".lesson-chapter-body > p").nth(1);
  const visibleLine = async (target, message, aligned = false) => {
    const box = await target.evaluate(el => {
      const { top, bottom } = el.getBoundingClientRect();
      const start = document.querySelector(".lesson-mobile-progress").offsetHeight;
      const end = innerHeight - (document.querySelector(".bottom-nav")?.offsetHeight || 0);
      return { top, bottom, start, end };
    });
    assert.ok(Math.min(box.bottom, box.end) - Math.max(box.top, box.start) > 18, message + JSON.stringify(box));
    if (aligned) assert.ok(Math.abs(box.top - Math.max(24, box.start)) < 8, message + JSON.stringify(box));
  };
  await p.locator("#chapter-procesy-04.is-active:focus").waitFor();
  await p.evaluate(() => document.fonts.ready);
  await visibleLine(head, "start");
  await turn(landscape);
  await visibleLine(head, "turn the heading");
  await shot(p, "turned-reading");
  await turn(portrait);
  await visibleLine(head, "restore the heading");
  // Keep the second paragraph at the top even though its wrapping, the
  // chapter list, columns and sticky chrome all change with orientation.
  await second.evaluate(el => window.scrollBy({ top: el.getBoundingClientRect().top - 52, behavior: "instant" }));
  await painted();
  await visibleLine(second, "position the paragraph", true);
  await turn(landscape);
  await visibleLine(second, "turn the paragraph", true);
  await shot(p, "turned-paragraph");
  await turn(portrait);
  await visibleLine(second, "restore the paragraph", true);
  await p.reload();
  await p.locator("#chapter-procesy-04.is-active:focus").waitFor();
  await visibleLine(head, "keep the correct bookmark");
  await button(p, "Ścieżka nauki").tap();
  await p.locator(".learning-card").nth(2).tap();
  await button(p, "Wróć do rozdziału 4").waitFor();
  await turn(landscape);
  await visibleLine(p.locator(".lesson-hero h1"), "do not jump past the introduction");
  await turn(portrait);
  await visibleLine(p.locator(".lesson-hero h1"), "restore introduction");
  await p.locator(".lesson-contents button").last().tap();
  await p.locator("#chapter-procesy-05.is-active:focus").waitFor();
  await p.reload();
  await p.locator("#chapter-procesy-05.is-active:focus").waitFor();
  await visibleLine(p.locator("#chapter-procesy-05 h2"), "manual chapter after reload");
  await button(p, "Podsumowanie").tap();
  const recap = p.locator(".lesson-recap h2");
  await p.waitForFunction(() => document.querySelector(".lesson-recap").getBoundingClientRect().top < 90);
  await painted();
  await visibleLine(recap, "open the recap");
  await turn(landscape);
  await visibleLine(recap, "retain the recap");
  await turn(portrait);
  await visibleLine(recap, "restore the recap");

  // A reader may scroll through the long layout without touching the
  // contents list. Saving the chapter must not move the paragraph.
  await turn({ width: 721, height: 960 });
  await p.goto(base + "#/learn/wiatr");
  const wind = p.locator("#chapter-wiatr-05");
  const windText = wind.locator(".lesson-chapter-body > p").nth(1);
  await windText.waitFor();
  await p.evaluate(() => document.fonts.ready);
  await windText.evaluate(el => window.scrollBy({ top: el.getBoundingClientRect().top - 24, behavior: "instant" }));
  await p.locator("#chapter-wiatr-05.is-active").waitFor();
  await painted();
  await visibleLine(windText, "no jump when bookmarking a scroll", true);
  await turn(portrait);
  await visibleLine(windText, "keep paragraph on the narrow reader", true);
  await p.reload();
  await p.locator("#chapter-wiatr-05.is-active:focus").waitFor();
  await visibleLine(wind.locator("header h2"), "manual scroll after reload");

  await p.goto(base + "#/atlas/observer");
  const selected = p.locator(".field-options button.selected");
  const next = button(p, "Następne pytanie");
  await p.locator(".field-options button").first().tap();
  await reachable(next);
  await turn(landscape);
  await reachable(selected);
  await reachable(next);
  await shot(p, "turned-observer");
  await next.tap();
  await reachable(p.locator(".field-options button").first());
  await p.locator(".field-options button").nth(3).tap();
  await reachable(next);
  await turn(portrait);
  await reachable(selected);
  await reachable(next);
  await next.tap();
  assert.equal(await p.locator(".field-stepper button").nth(2).getAttribute("aria-current"), "step");

  await p.goto(base + "#/laboratorium/metar/pulap");
  await button(p, "Bez zmiany").tap();
  const add = button(p, "Dodaj 1/8");
  await add.waitFor();
  await turn(landscape);
  const runway = p.locator(".ceiling-scene");
  await reachable(runway);
  await reachable(add);
  await add.tap();
  const remove = button(p, "Odejmij jedną ósmą");
  await reachable(remove);
  await reachable(runway);
  await shot(p, "turned-ceiling");
  await remove.tap();
  await turn(portrait);
  assert.equal(await p.locator(".ceiling-level[data-active=true]").innerText(), "2600 ft");
  await reachable(runway);
  await reachable(remove);
  await button(p, "Sprawdź się na innych meldunkach").tap();
  const code = p.getByRole("radio", { name: ceilingPairs[0].b.token, exact: true });
  await code.tap();
  await turn(landscape);
  assert.ok(await code.isChecked());
  await fit(p, ".ceiling-test, .ceiling-ticket, .ceiling-ticket label, .ceiling-picks label, .ceiling-test button");
  await shot(p, "turned-pair");
}

async function observer(p, base) {
  await p.goto(base + "#/atlas/observer");
  const questions = p.locator(".field-question-panel");
  await questions.waitFor();
  await shot(p, "start");
  await reachable(p.locator(".field-options button").first());
  await fit(p, ".workbench-heading h1, .field-method h2, .field-question-panel, .field-question-actions button, .field-options button, .field-stepper button");
  await choose(p, 0, "fibres");
  await p.reload();
  await button(p, "Następne pytanie").waitFor();
  assert.equal(await p.locator(".field-stepper [aria-current]").getAttribute("aria-label"), "Krok 2: " + fieldQuestions[1].prompt);
  assert.ok(await button(p, "Następne pytanie").isDisabled());
  await shot(p, "second");
  for (const [i, id] of ["none", "bright", "none", "unknown"].entries()) await choose(p, i + 1, id);
  const pair = p.locator(".observer-name");
  const compare = button(p, "Otwórz pełne porównanie");
  const journal = button(p, "Zapisz obserwację w dzienniku");
  await compare.waitFor();
  assert.deepEqual(await pair.allTextContents(), ["Cirrus", "Cirrostratus"]);
  const firstFrame = button(p, "Zdjęcia i opis: Ci Cirrus pierzaste");
  assert.equal(await firstFrame.evaluate(item =>
    document.getElementById(item.getAttribute("aria-describedby"))?.textContent), fieldFrame("cirrus").note);
  await p.locator(".observer-print img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
  await shot(p, "pair");
  if (p.viewportSize().width >= 390) {
    await reachable(compare);
    await reachable(journal);
  }
  await fit(p, ".observer-result, .observer-result button, .observer-result summary, .observer-name");
  await activate(p, firstFrame);
  await checkCard(p, "cirrus", 0);
  await compare.click();
  const cycle = button(p, "Pokaż inne zdjęcia");
  await cycle.waitFor();
  await p.getByText("Wskazówki do tych zdjęć", { exact: true }).click();
  for (const frame of [0, 1, 2, 0]) {
    for (const [i, id] of ["cirrus", "cirrostratus"].entries()) {
      const photo = fieldFrame(id, frame);
      const image = p.locator(".comparison-cloud-strip img").nth(i);
      await image.evaluate(img => img.decode());
      assert.equal(await image.getAttribute("alt"), photo.note);
      assert.equal(await p.locator(".comparison-credit").nth(i).getAttribute("href"), photo.page);
      assert.ok((await p.locator(".comparison-next-evidence details").textContent()).includes(photo.diagnostic));
    }
    if (frame === 1) {
      await p.locator(".comparison-cloud-strip .card-link").nth(1).click();
      await checkCard(p, "cirrostratus", frame);
      assert.match(await p.locator(".comparison-reel").innerText(), /2 z 3/);
    }
    await cycle.click();
  }
  await fit(p, ".comparison-reel, .comparison-reel button, .comparison-credit, .comparison-replace, .comparison-next-evidence");
  await p.locator(".comparison-replace").nth(1).selectOption("altostratus");
  assert.equal(new URL(p.url()).hash, "#/atlas/compare/cirrus,altostratus/2");
  await p.reload();
  await cycle.waitFor();
  assert.equal(await p.locator(".comparison-replace").nth(1).inputValue(), "altostratus");
  assert.match(await p.locator(".comparison-reel").innerText(), /2 z 3/);
  assert.ok((await p.locator(".comparison-cloud-strip img").nth(1).getAttribute("src")).endsWith(fieldFrame("altostratus", 1).src));
  const views = p.locator(".comparison-cloud-strip img");
  await views.evaluateAll(images => Promise.all(images.map(img => img.decode())));
  await p.locator(".comparison-reel").evaluate(el => el.scrollIntoView({ block: "start", behavior: "instant" }));
  await reachable(cycle);
  assert.ok(await views.nth(1).evaluate(img => {
    const box = img.getBoundingClientRect();
    const nav = document.querySelector(".bottom-nav")?.getBoundingClientRect();
    const action = img.closest("article").querySelector(".card-link");
    const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
    return box.top >= 0 && box.bottom <= (nav?.height ? nav.top : innerHeight) && action.contains(hit);
  }), "The photo is fully visible beside its frame control and opens the correct card");
  assert.ok(await p.locator(".comparison-cloud-strip article").evaluateAll(cards => cards.every(card => {
    const box = selector => card.querySelector(selector).getBoundingClientRect();
    return box("select").height >= 44 && box("img").bottom <= box(".eyebrow").top + 1 &&
      box("h3").bottom <= box("small").top && box("small").bottom <= box("button").top + 1;
  })), "Photo, name, height and actions have their own space");
  await shot(p, "comparison");
  const photo = await views.nth(1).boundingBox();
  const center = [photo.x + photo.width / 2, photo.y + photo.height / 2];
  if (p.viewportSize().width < 800) await p.touchscreen.tap(...center);
  else await p.mouse.click(...center);
  await checkCard(p, "altostratus", 1);
  for (const credit of await p.locator(".comparison-credit").all()) {
    await credit.click({ trial: true });
  }
  await p.goBack();
  await compare.waitFor();
  assert.deepEqual(await pair.allTextContents(), ["Cirrus", "Cirrostratus"]);
  await reachable(p.locator(".observer-specimen").first());
  await button(p, "Porównaj też z Altostratus").click();
  await p.reload();
  await compare.waitFor();
  assert.deepEqual(await pair.allTextContents(), ["Cirrus", "Altostratus"]);
  await compare.click();
  await cycle.waitFor();
  assert.equal(await p.locator(".comparison-replace").nth(1).inputValue(), "altostratus");
  await button(p, "Wróć do mojej obserwacji").click();
  await p.getByText("Zmień odpowiedź", { exact: true }).click();
  await p.locator(".observer-notes details button").first().click();
  await p.locator(".field-options button").nth(1).click();
  await button(p, "Zobacz propozycje").click();
  assert.equal(await pair.first().innerText(), "Cirrostratus");
  await button(p, "Nowa obserwacja").click();
  await choose(p, 0, "unknown");
  await choose(p, 1, "unknown");
  const light = p.locator(".light-sources");
  await light.locator("summary").click();
  assert.equal(await light.locator("a").count(), 3);
  await shot(p, "light-note");
  const outline = questions.getByRole("button", { name: /Ostry brzeg tarczy/ });
  await outline.click();
  await p.reload();
  await outline.waitFor();
  assert.equal(await outline.getAttribute("aria-pressed"), "true");
  await fit(p, ".light-sources, .light-sources a, .field-options button");
  await button(p, "Następne pytanie").click();
  await choose(p, 3, "unknown");
  await choose(p, 4, "unknown");
  await compare.waitFor();
  assert.deepEqual((await pair.allTextContents()).sort(), ["Cirrostratus", "Stratus"]);
  await p.getByText("Skąd te propozycje?", { exact: true }).click();
  assert.equal(await p.locator(".observer-reasons").getByText("na zdjęciu tarcza Słońca ma wyraźny brzeg").count(), 2);
  await button(p, "Nowa obserwacja").click();
  for (let i = 0; i < fieldQuestions.length; i++) await choose(p, i, "unknown");
  await p.getByRole("heading", { name: "Za mało informacji" }).waitFor();
  assert.equal(await journal.count(), 0);
  assert.equal(await pair.count(), 0);
  await shot(p, "uncertain");
  await button(p, "Wróć do pytania 1").click();
  await p.locator(".field-options button").first().click();
  await button(p, "Zobacz propozycje").click();
  await button(p, "Nowa obserwacja").click();
  await p.reload();
  await questions.waitFor();
  assert.equal(await p.locator(".field-options [aria-pressed=true]").count(), 0);
  await p.goto(base + "#/atlas/compare/nimbostratus");
  await p.getByRole("dialog", { name: "Monografia Nimbostratus" }).waitFor();
  assert.equal(await p.locator(".cloud-comparison").count(), 0);
  await p.goto(base + "#/atlas/compare/cumulonimbus");
  await p.getByRole("dialog", { name: "Monografia Cumulonimbus" }).waitFor();
  await fit(p, ".atlas-plate-title, .atlas-plate-title h2, .atlas-plate-prompt h4, .atlas-plate-prompt .scientific-name", { checkFirstFrame: true });
  await p.keyboard.press("Escape");
  await p.locator(".cloud-detail").waitFor({ state: "hidden" });
}

async function checkCard(p, cloud, index) {
  const photo = fieldFrame(cloud, index);
  const dialog = p.locator(".cloud-detail");
  await dialog.waitFor();
  const image = dialog.locator(".diagnostic-gallery .lab-photo-pick img");
  const loupe = button(dialog, "Włącz lupę");
  await loupe.waitFor();
  await decodeImages(p, ".cloud-detail .shape-sketch img", 1);
  await decodeImages(p, ".cloud-detail figure img, .cloud-detail .diagnostic-gallery__thumbs img", 4);
  await shot(p, "card-" + cloud);
  const [source, distance] = await image.evaluate(img => [img.getAttribute("src"), img.getBoundingClientRect().top]);
  assert.ok(source.endsWith(photo.src), source + " instead of " + photo.src + " at " + distance);
  assert.ok(distance > 0 && distance < p.viewportSize().height / 2, "tools within reach: " + distance);
  assert.equal(await dialog.locator(".diagnostic-gallery__credit a").getAttribute("href"), photo.page);
  assert.equal(await dialog.getByText(photo.diagnostic, { exact: true }).count(), 0);
  const fitCard = () => fit(p, ".cloud-detail, .atlas-plate-title, .atlas-plate-title h2, .diagnostic-gallery, .diagnostic-gallery__analysis, .diagnostic-gallery__analysis button, .diagnostic-gallery__controls, .diagnostic-gallery__credit, .photo-loupe-bar");
  await fitCard();
  await loupe.click();
  await p.keyboard.press("ArrowRight");
  const mark = dialog.locator(".lab-photo-mark");
  const point = () => mark.evaluate(el => [el.style.left, el.style.top]);
  assert.deepEqual(await point(), ["55%", "50%"]);
  await button(p, "Pokaż opis zdjęcia").click();
  await dialog.getByText(photo.diagnostic, { exact: true }).waitFor();
  await fitCard();
  await dialog.getByRole("button", { name: /^Punkt z atlasu/ }).click();
  await button(dialog, "Pokaż mój punkt").waitFor();
  if (cloud === "cirrus") await shot(p, "card-reference");
  await button(dialog, "Pokaż mój punkt").click();
  assert.deepEqual(await point(), ["55%", "50%"]);
  await button(p, "Następny kadr").click();
  assert.equal(await mark.count(), 0);
  assert.equal(await dialog.getByText(photo.diagnostic, { exact: true }).count(), 0);
  await button(p, "Poprzedni kadr").click();
  assert.equal(await image.getAttribute("src"), source);
  await p.keyboard.press("Escape");
  await dialog.waitFor({ state: "hidden" });
}

async function placement(p, base) {
  const home = homeLink(p);
  await p.goto(base + "#/learn");
  await home.click();
  await button(p, "Dobierz lekcje dla siebie").click();
  const modal = p.locator(".placement-modal");
  const at = async i => {
    await modal.getByRole("heading", { name: placementQuestions[i].prompt, exact: true }).waitFor();
    if ([0, 3].includes(i)) {
      await decodeImages(p, ".placement-pair img", 2);
      const photos = await modal.locator(".placement-pair img").evaluateAll(items => items.map(item => [item.src, item.alt]));
      assert.notEqual(photos[0][0], photos[1][0]);
      assert.ok(photos.every(([, alt]) => alt.length > 10 && !/cumulus|nimbus/i.test(alt)));
    } else assert.equal(await modal.locator(".placement-pair").count(), 0);
  };
  const checkFit = () => fit(p, ".placement-modal, .placement-modal button, .placement-modal h2");
  await at(0);
  await shot(p, "placement");
  await button(modal, "Nie wiem jeszcze").click();
  await at(1);
  await button(modal, "Poprzednie pytanie").click();
  // Three correct answers and two distractors lead to 03, not 06.
  for (const [i, choice] of [1, 0, 1, 2, 0].entries()) {
    await at(i);
    await checkFit();
    assert.equal(await button(modal, "Nie wiem jeszcze").count(), 1);
    if (i === 3) await shot(p, "placement-long");
    if (placementQuestions[i].pair) await reachable(button(modal, "Nie wiem jeszcze"));
    await button(modal, placementQuestions[i].answers[choice].label).click();
    await p.waitForFunction(() => document.activeElement?.matches(".placement-modal"));
  }
  await button(modal, "Zmień odpowiedź").click();
  await at(4);
  await button(modal, placementQuestions[4].answers[0].label).click();
  const recommended = button(modal, "Otwórz lekcję 03");
  await recommended.waitFor();
  await checkFit();
  await shot(p, "placement-result");
  await recommended.click();
  await p.getByRole("heading", { name: learningModules[2].title, exact: true }).waitFor();
  await button(p, "Ścieżka nauki").click();
  await p.locator(".lesson-shelf .study-link").waitFor();
  assert.ok((await p.locator(".lesson-shelf .study-link").innerText()).includes(learningModules[2].title));
  await home.click();
  await button(p, "Przejdź do lekcji 03").click();
  await p.getByRole("heading", { name: learningModules[2].title, exact: true }).waitFor();
}

async function lesson(p, base) {
  const module = learningModules[2];
  const chapters = lessons[module.id].chapters;
  const current = p.locator("#chapter-" + module.id + "-" + chapters[3].number + ".is-active");
  const home = homeLink(p);
  const rail = p.locator(".lesson-contents button");
  await p.goto(base + "#/learn");
  await p.locator(".learning-card").nth(2).click();
  await button(p, "Czytaj pierwszy rozdział").waitFor();
  await reachable(button(p, "Czytaj pierwszy rozdział"));
  await shot(p, "lesson");
  await fit(p, ".lesson-resume, .lesson-hero h1, .lesson-mobile-progress, .lesson-mobile-progress button");
  await rail.nth(3).click();
  await current.waitFor();
  await p.waitForFunction(() => document.activeElement?.matches(".lesson-chapter.is-active"));
  await home.click();
  const resume = button(p, "Wznów lekcję 03 · rozdział 4");
  await resume.waitFor();
  assert.equal(await button(p, "Dobierz lekcje dla siebie").count(), 1);
  await shot(p, "bookmark");
  await fit(p, ".compact-home .hero-actions button, .blue-section h2, .study-placement");
  await resume.click();
  await current.waitFor();
  await p.waitForFunction(() => document.activeElement?.matches(".lesson-chapter.is-active"));
  await reachable(current.locator("header"));
  await shot(p, "reading");
  if (p.viewportSize().width < 640) {
    const contents = button(p, "Spis treści");
    await reachable(contents);
    await contents.click();
    await p.waitForFunction(() => {
      const current = document.querySelector(".lesson-contents [aria-current]");
      const rect = current.getBoundingClientRect();
      return document.activeElement === current && rect.top > 48 && rect.bottom < innerHeight - 80 &&
        rect.left >= 0 && rect.right <= document.documentElement.clientWidth;
    });
    await reachable(rail.nth(3));
    await shot(p, "contents");
  }
  await button(p, "Ścieżka nauki").click();
  const shelfLink = p.locator(".lesson-shelf .study-link");
  await shelfLink.waitFor();
  assert.ok((await shelfLink.innerText()).includes(chapters[3].title));
  await shot(p, "shelf");
  await fit(p, ".study-link, .study-link strong, .study-link small, .lesson-shelf .path-summary");
  await shelfLink.click();
  await current.waitFor();
  await rail.last().click();
  await p.waitForFunction(() => document.activeElement?.matches(".is-final-chapter .lesson-chapter.is-active"));
  const complete = button(p, "Oznacz jako ukończone");
  await contrast(complete);
  await complete.click();
  const next = p.locator(".study-follow .study-link");
  await next.waitFor();
  await contrast(button(p, "Ukończono"));
  assert.ok((await next.innerText()).includes(learningModules[3].title));
  await next.scrollIntoViewIfNeeded();
  await shot(p, "handoff");
  await fit(p, ".study-link, .lesson-practice button, .study-link strong");
  await next.click();
  await p.getByRole("heading", { name: learningModules[3].title, exact: true }).waitFor();
  await home.click();
  // Opening the introduction to 04 isn't reading it. The unfinished
  // aviation chapter we used for the ceiling experiment still comes first.
  await button(p, "Wznów lekcję 06 · rozdział 3").waitFor();
  await p.goto(base + "#/learn");
  await p.locator(".lesson-shelf").waitFor();
  assert.match(await p.locator(".path-summary strong").innerText(), /^1 z 9/);
  await p.evaluate(ids => localStorage.setItem("cloud-recognition:progress", JSON.stringify(ids)), learningModules.map(m => m.id));
  await p.reload();
  await p.getByText("9 z 9 modułów", { exact: true }).waitFor();
  await home.click();
  await button(p, "Powtórka ze zdjęciami").waitFor();
  assert.equal(await p.getByText("Następny krok", { exact: true }).count(), 0);
  await p.locator(".study-finished").scrollIntoViewIfNeeded();
  await contrast(button(p, "Zobacz swoje lekcje"));
  await shot(p, "finished");
}

async function homeTour(p, base) {
  const tour = p.locator(".onboarding-modal");
  const steps = [
    ["Otwórz Obserwatora", "atlas/observer", ".field-question-panel"],
    ["Przejdź do doświadczenia", "laboratorium/tecza", ".lab-station"],
    ["Zobacz lekcje", "learn", ".lesson-shelf"],
  ];
  await p.goto(base);
  await tour.waitFor();
  for (let i = 1; i <= 3; i++) {
    await tour.locator("figure img").evaluate(img => img.decode());
    await shot(p, "tour-" + i);
    const bar = tour.getByRole("progressbar");
    assert.equal(await bar.getAttribute("aria-valuenow"), String(i));
    assert.equal(await bar.locator(".active").count(), i);
    assert.equal(await bar.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(" ").length), 3);
    await reachable(button(tour, steps[i - 1][0]));
    await reachable(button(tour, i === 3 ? "Lekcja 01" : "Dalej"));
    await fit(p, ".onboarding-modal, .onboarding-copy, .onboarding-copy button, .onboarding-copy h2");
    if (i < 3) await button(tour, "Dalej").click();
  }
  await button(tour, "Wstecz").click();
  await button(tour, "Zamknij oprowadzenie").click();
  await p.reload();
  await p.locator(".home-tour-card").click();
  await tour.waitFor();
  await button(tour, "Pomiń").click();
  await tour.waitFor({ state: "hidden" });
  for (const [index, [label, path, selector]] of steps.entries()) {
    await p.locator(".home-tour-card").click();
    for (let i = 0; i < index; i++) await button(tour, "Dalej").click();
    await button(tour, label).click();
    await p.locator(selector).first().waitFor();
    assert.equal(new URL(p.url()).hash, "#/" + path);
    assert.equal(await tour.count(), 0);
    assert.ok(await p.evaluate(() => window.scrollY < 10), path + " should start at the top");
    await p.goBack();
  }
  await p.locator(".home-tour-card").click();
  for (let i = 0; i < 2; i++) await button(tour, "Dalej").click();
  await activate(p, button(tour, "Lekcja 01"));
  await p.locator("#chapter-obserwacja-01.is-active:focus").waitFor();
  assert.equal(new URL(p.url()).hash, "#/learn/obserwacja/czytaj");
  assert.equal(await tour.count(), 0);
}

async function photosInTwoTabs(p, base) {
  const other = await p.context().newPage();
  other.setDefaultTimeout(7500);
  const total = page => page.locator(".recognition-method strong");
  const answer = page => page.locator(".recognition-options button:enabled").first().click();
  for (const page of [p, other]) {
    await page.goto(base + "#/learn");
    await page.getByText("9 z 9 modułów", { exact: true }).waitFor();
    await page.goto(base + "#/home");
    await button(page, "Powtórka ze zdjęciami").click();
    assert.equal(await total(page).innerText(), "0");
  }
  await answer(p);
  assert.equal(await total(p).innerText(), "1");
  await answer(other);
  assert.equal(await total(other).innerText(), "2", "another tab's photo answer must not replace the first");
  await p.waitForFunction(() => document.querySelector(".recognition-method strong")?.textContent === "2");
  await button(p, "Następna chmura · Dalej").click();
  await answer(p);
  await other.reload();
  // The earlier entries were all deep links. This is the first cold start on Home.
  await button(other, "Zamknij oprowadzenie").click();
  await button(other, "Powtórka ze zdjęciami").click();
  assert.equal(await total(other).innerText(), "3");
  if (!values.url) {
    // Drop exactly one quiz write, then save an answer in the other tab.
    // The failed answer should remain in this tab, and be added just once.
    await p.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key !== "cloud-recognition:recognition") return original.call(this, key, value);
        Storage.prototype.setItem = original;
        throw new DOMException("Test", "QuotaExceededError");
      };
    });
    await button(p, "Następna chmura · Dalej").click();
    await answer(p);
    await p.getByText(/Nie udało się zapisać wyniku/).waitFor();
    assert.equal(await total(p).innerText(), "4");
    await answer(other);
    assert.equal(await total(other).innerText(), "4");
    await p.waitForFunction(() => document.querySelector(".recognition-method strong")?.textContent === "5");
    await button(p, "Następna chmura · Dalej").click();
    await p.getByText(/Po ponownym otwarciu Chmurnika część odpowiedzi zniknie/).waitFor();
    await answer(p);
    assert.equal(await total(p).innerText(), "6");
    await other.reload();
    await button(other, "Powtórka ze zdjęciami").click();
    assert.equal(await total(other).innerText(), "6");
  }
  await other.close();
  await button(p, "Zamknij test").click();
}

async function draftInTwoTabs(p, base) {
  const other = await p.context().newPage();
  other.setDefaultTimeout(7500);
  const note = page => page.getByRole("textbox", { name: /^Notatka/ });
  const saved = () => p.evaluate(() => JSON.parse(localStorage.getItem("cloud-recognition:observation-draft"))?.evidence);
  await other.goto(base + "#/journal");
  await button(other, "Dodaj wpis").click();
  await note(other).fill("Widoczne pasma");
  await p.goto(base + "#/atlas/observer");
  for (const [i, id] of ["heaps", "large", "shadows", "none", "steady"].entries()) await choose(p, i, id);
  await button(p, "Zapisz obserwację w dzienniku").click();
  const replace = button(p, "Zastąp szkic wynikiem");
  await replace.waitFor();
  await note(other).fill("Pasma nad horyzontem");
  await replace.click();
  assert.equal(await saved(), "Pasma nad horyzontem");
  await p.getByText(/Szkic zmienił się w innej karcie/).waitFor();
  await replace.click();
  const updated = await note(p).inputValue();
  assert.ok(updated && updated !== "Pasma nad horyzontem");
  await note(other).fill("Nadal widoczne");
  assert.equal(await saved(), updated, "the older form cannot overwrite a newer observer draft");
  const separate = button(other, "Zapisz jako osobny wpis");
  await separate.scrollIntoViewIfNeeded();
  await shot(other, "separate");
  await separate.click();
  await other.waitForURL(/#\/journal\/.+/);
  assert.equal(await saved(), updated, "saving a separate entry cannot clear another tab's draft");
  await other.goto(base + "#/journal");
  await button(other, "Wróć do szkicu").click();
  assert.equal(await note(other).inputValue(), updated);
  await button(other, "Usuń szkic").click();
  await note(p).fill("Nowa notatka w pierwszej karcie");
  await button(other, "Odrzuć tę kopię").click();
  await button(other, "Potwierdź odrzucenie kopii").click();
  assert.equal(await saved(), "Nowa notatka w pierwszej karcie");
  await button(other, "Wróć do szkicu").click();
  await note(p).fill("Nad jeziorem");
  await separate.waitFor();
  await note(other).fill("Nad drogą");
  await note(p).fill("Nowa notatka w pierwszej karcie");
  await note(other).fill("Nad drogą, bez opadu");
  assert.equal(await saved(), "Nowa notatka w pierwszej karcie", "undo in one tab must not reattach another edited copy");
  assert.equal(await other.getByText("Tekst zapisany w lokalnym szkicu.", { exact: true }).count(), 0);
  await separate.click();
  await other.waitForURL(/#\/journal\/.+/);
  await other.getByText("Nad drogą, bez opadu", { exact: true }).first().waitFor();
  assert.equal(await saved(), "Nowa notatka w pierwszej karcie");
  await other.close();
}

async function sharedBookmarks(p, base) {
  const other = await p.context().newPage();
  other.setDefaultTimeout(7500);
  const lesson = base + "#/learn/" + learningModules[2].id;
  await other.goto(lesson);
  await p.goto(lesson);
  await p.locator(".lesson-contents button").nth(1).click();
  await other.locator(".lesson-contents button").last().click();
  await button(other, "Ukończono").click();
  await p.waitForFunction(() => document.querySelector(".lesson-practice > button")?.ariaPressed === "false");
  assert.equal(await p.locator(".lesson-contents [aria-current]").getAttribute("data-chapter-index"), "1");
  await p.goto(base + "#/learn");
  await p.getByText("8 z 9 modułów", { exact: true }).waitFor();
  await button(other, "Oznacz jako ukończone").click();
  await p.getByText("9 z 9 modułów", { exact: true }).waitFor();
  await other.close();
}

async function memoryOnly(p, base) {
  // Only this disposable page refuses writes. Don't disturb the machine's
  // network state or the profile used for the other checks.
  await p.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException("Test", "QuotaExceededError"); };
  });
  await p.goto(base + "#/learn/" + learningModules[2].id);
  await p.locator(".lesson-contents button").nth(3).click();
  await p.locator(".study-warning").first().waitFor();
  const home = homeLink(p);
  await home.click();
  await button(p, "Wznów lekcję 03 · rozdział 4").click();
  await p.locator(".lesson-contents button[data-chapter-index='3'][aria-current]").waitFor();
  await p.locator(".lesson-contents button").last().click();
  await button(p, "Oznacz jako ukończone").click();
  await button(p, "Ukończono").waitFor();
  await home.click();
  await button(p, "Przejdź do lekcji 04").waitFor();
  await button(p, "Rozpoznaj widoczne cechy").click();
  await choose(p, 0, "fibres");
  await p.getByText(/Odpowiedzi są dostępne w tej karcie/).waitFor();
  await home.click();
  await button(p, "Wróć do obserwacji · 1/5").click();
  for (const [i, id] of ["none", "bright", "none", "unknown"].entries()) await choose(p, i + 1, id);
  await button(p, "Zapisz obserwację w dzienniku").click();
  await p.getByText(/Nie udało się otworzyć szkicu/).waitFor();
  assert.equal(await p.locator(".observer-name").count(), 2);
  await p.reload();
  await p.locator(".field-question-panel").waitFor();
  assert.equal(await p.locator(".field-options [aria-pressed=true]").count(), 0);
}

async function unavailablePhotos(p, base) {
  const atlas = "**/assets/clouds/*";
  await p.route(atlas, route => route.abort());
  await p.goto(base + "#/atlas/observer");
  await p.reload();
  const missing = p.locator(".shape-examples img[hidden]");
  await missing.first().waitFor({ state: "attached" });
  assert.ok(await missing.first().isHidden(), "Broken photo should not cover its text choice");
  await p.locator(".shape-examples button").first().click();
  await button(p, "Następne pytanie").click();
  await p.goto(base + "#/atlas/compare/cirrus,cirrostratus");
  const cards = p.locator(".comparison-cloud-strip");
  await cards.getByText("Zdjęcie niedostępne").nth(1).waitFor();
  assert.equal(await cards.locator("img:visible").count(), 0);
  await shot(p, "missing");
  await button(cards, "Zdjęcia i opis: Cirrus").click();
  const retry = button(p, "Wczytaj ponownie");
  await retry.waitFor();
  await p.unroute(atlas);
  await retry.click();
  await button(p, "Włącz lupę").waitFor();
  await p.keyboard.press("Escape");
  await button(p, "Pokaż inne zdjęcia").click();
  await cards.locator("img").evaluateAll(images => Promise.all(images.map(img => img.decode())));
  assert.equal(await cards.locator("img:visible").count(), 2);
}

async function ceilingPractice(p, base) {
  const cta = p.locator('.chapter-trial[href="#/laboratorium/metar/pulap"]');
  const lesson = p.getByRole("link", { name: "Lekcja", exact: true });
  const shortcut = p.locator(".lab-returns .ceiling-invite");
  // Arrive from the station with a different chapter bookmarked.
  await p.goto(base + "#/learn/lotnictwo");
  await p.locator(".lesson-contents button").nth(1).click();
  await p.locator("#chapter-lotnictwo-02.is-active").waitFor();
  await p.goto(base + "#/laboratorium/metar/pulap");
  await lesson.click();
  await p.locator("#chapter-lotnictwo-03.is-active:focus").waitFor();
  // A chapter link must not pin subsequent reading to that chapter.
  await p.locator(".lesson-contents button").nth(3).click();
  await p.locator("#chapter-lotnictwo-04.is-active").waitFor();
  await p.reload();
  await p.locator("#chapter-lotnictwo-04.is-active:focus").waitFor();
  await p.locator(".lesson-contents button").nth(2).click();
  await cta.click();
  await p.locator(".ceiling-scene").waitFor();
  assert.ok(p.url().endsWith("#/laboratorium/metar/pulap"));
  const active = p.locator(".ceiling-level[data-active=true]");
  const forecast = button(p, "Bez zmiany");
  await p.waitForFunction(() => [...document.querySelectorAll(".ceiling-scene img")].every(i => i.naturalWidth));
  assert.equal(await active.innerText(), "2600 ft");
  assert.equal(await p.locator(".ceiling-octas [data-full=true]").count(), 4);
  const fitGame = () => fit(p, ".ceiling, .ceiling h1, .ceiling h2, .ceiling button, .ceiling label, .ceiling .met-log summary, .ceiling .lab-top, .ceiling .ceiling-key");
  await shot(p, "ceiling-guide");
  await fitGame();
  await reachable(forecast);
  await forecast.focus();
  await p.keyboard.press("Enter");
  await button(p, "Dodaj 1/8").waitFor();
  await p.waitForFunction(() => document.activeElement?.matches(".ceiling .lab-primary"));
  await p.reload();
  await button(p, "Dodaj 1/8").waitFor();
  await p.waitForFunction(() => document.activeElement?.matches(".ceiling h1"));
  await p.keyboard.press(engine === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab");
  await p.waitForFunction(() => document.activeElement?.matches(".ceiling .lab-primary"));
  await p.keyboard.press("Space");
  await p.locator(".ceiling-key").waitFor();
  await shot(p, "ceiling");
  await fitGame();
  assert.equal(await active.innerText(), "1200 ft");
  await contrast(active.locator("span"));
  const add = button(p, "Dodaj jedną ósmą");
  const remove = button(p, "Odejmij jedną ósmą");
  await reachable(add);
  await activate(p, remove);
  assert.equal(await active.innerText(), "2600 ft");
  for (let amount = 5; amount <= 8; amount++) {
    await activate(p, add);
    assert.equal(await active.innerText(), "1200 ft");
    assert.equal(await p.locator(".ceiling-octas [data-full=true]").count(), amount);
  }
  assert.ok(await add.isDisabled());
  for (let amount = 7; amount >= 1; amount--) await activate(p, remove);
  assert.ok(await remove.isDisabled());
  assert.match(await p.locator(".ceiling-key [aria-current]").innerText(), /FEW/);
  await button(p, "Sprawdź się na innych meldunkach").click();
  const radio = name => p.getByRole("radio", { name, exact: true });
  for (const [i, task] of ceilingPairs.entries()) {
    const code = i === 1 ? task.b.lower : task.b.token;
    await radio(code).waitFor();
    assert.equal(await p.locator(".ceiling .met-solution, .ceiling-why, .ceiling [data-correct], .ceiling .met-result, .ceiling .met-method a").count(), 0);
    assert.ok(await button(p, "Wskaż warstwę i zmianę").isDisabled());
    if (i === 0) {
      await shot(p, "ceiling-pair");
      await fitGame();
      await radio(task.b.lower).focus();
      await p.keyboard.press("End");
      assert.ok(await radio(code).isChecked());
      await contrast(p.locator(".ceiling-ticket label[data-checked=true]"));
      await button(p, "Model jako podpowiedź").click();
      await button(p, "Wróć do prób").click();
      assert.ok(await radio(code).isChecked());
      assert.match(await p.locator(".ceiling-notes small").innerText(), /wspomagana/);
    } else await radio(code).click();
    if (i === 3) {
      await p.goto(base + "#/laboratorium");
      await shortcut.waitFor();
      assert.equal(await shortcut.locator("p").innerText(), "Wróć do gry · para 4/6");
      assert.ok(!(await shortcut.ariaSnapshot()).includes(code));
      await shot(p, "resume-pair");
      await fit(p, ".lab-returns, .lab-returns a, .lab-returns p, .lab-returns h2");
      await p.reload();
      await activate(p, shortcut);
      assert.ok(await radio(code).isChecked());
    }
    assert.ok(await button(p, "Wybierz zmianę").isDisabled());
    await radio(changes[task.change]).click();
    if (i === 0) {
      await contrast(p.locator(".ceiling-picks label[data-checked=true]"));
      await contrast(button(p, "Sprawdź parę"));
    }
    if (i === 2) {
      await lesson.click();
      await p.locator("#chapter-lotnictwo-03.is-active:focus").waitFor();
      await cta.click();
      await p.reload();
      assert.ok(await radio(code).isChecked());
      assert.match(await p.locator(".ceiling-notes small").innerText(), /wspomagana/);
    }
    await button(p, "Sprawdź parę").click();
    const result = p.locator(".ceiling .met-result");
    await result.waitFor();
    assert.equal(await result.getAttribute("data-ok"), String(i !== 1));
    assert.ok(await p.locator(".ceiling .met-method a").count());
    if (i === 1) {
      await p.waitForFunction(() => document.activeElement?.matches(".met-result h2"));
      await reachable(button(p, "Kolejna para"));
      await shot(p, "ceiling-feedback");
      await fitGame();
    }
    await button(p, i === 5 ? "Zobacz wynik" : "Kolejna para").click();
  }
  await p.getByRole("heading", { name: "Trafne pary: 5/6" }).waitFor();
  assert.match(await p.locator(".met-summary").innerText(), /bez pomocy: 3\/6/);
  await p.locator(".met-log summary").nth(1).click();
  await shot(p, "ceiling-recap");
  await fitGame();
  await p.getByRole("link", { name: "Stacja METAR", exact: true }).click();
  await p.locator(".ceiling-invite").getByText("Zobacz wynik lub przejdź do kolejnych par.").waitFor();
  await p.goto(base + "#/laboratorium");
  await p.locator(".lab-catalog").waitFor();
  assert.equal(await shortcut.count(), 0, "a completed series is not an interrupted exercise");
  await p.goto(base + "#/laboratorium/metar/pulap");
  await lesson.click();
  await p.locator("#chapter-lotnictwo-03.is-active").waitFor();
  await cta.click();
  await button(p, "Powtórz te same pary").click();
  await radio(ceilingPairs[0].b.lower).click();
  await p.getByRole("link", { name: "Stacja METAR", exact: true }).click();
  await p.locator(".ceiling-invite").getByText("Powtórka · para 1/6").waitFor();
  await p.locator(".ceiling-invite").click();
  assert.ok(await radio(ceilingPairs[0].b.lower).isChecked());
  assert.match(await p.locator(".ceiling .lab-kicker").innerText(), /Powtórka/i);
}

async function gamesInTwoTabs(p, base) {
  // The replay above is open. Leave the catalogue in a second tab while
  // starting two more games and completing one, without reloading it.
  const other = await p.context().newPage();
  other.setDefaultTimeout(7500);
  const returns = other.locator(".lab-returns");
  const detective = returns.locator(".det-invite");
  const radio = name => p.getByRole("radio", { name, exact: true });
  try {
    await other.goto(base + "#/laboratorium");
    await returns.getByText("Powtórka · para 1/6").waitFor();
    assert.equal(await returns.locator("a").count(), 1);
    await p.goto(base + "#/laboratorium/metar/stemple");
    await radio("Nie wiadomo").check();
    await returns.locator(".stamp-invite").waitFor();
    await p.goto(base + "#/laboratorium/metar/tropiciel");
    for (let i = 0; i < caseCount; i++) {
      const { fault } = caseFor(i);
      await radio(fault.given).check();
      await radio(fault.answer).check();
      if (!i) {
        await detective.getByText("Wróć do notatki · depesza 1/3").waitFor();
        assert.equal(await returns.locator("a").count(), 3);
        const info = await returns.ariaSnapshot();
        for (const hidden of [fault.given, fault.answer, "Nie wiadomo"]) assert.ok(!info.includes(hidden));
        await shot(other, "three-games");
        await fit(other, ".lab-returns, .lab-returns a, .lab-returns p, .lab-returns h2");
      }
      await p.locator(".det-patch .lab-primary").click();
      await detective.getByText("Wyjaśnienie · depesza " + (i + 1) + "/3").waitFor();
      await p.locator(".met-result .lab-primary").click();
    }
    await detective.waitFor({ state: "detached" });
    assert.equal(await returns.locator("a").count(), 2);
    await activate(other, returns.locator(".stamp-invite"));
    assert.ok(await other.getByRole("radio", { name: "Nie wiadomo", exact: true }).isChecked());
  } finally { await other.close(); }
}

let server, browser, page;
try {
  assert.ok(!values.cloud || (!values.url && !values.testflight), "Cloud checks only use a local web build");
  const prefix = values.testflight || values.cloud ? "/" : "/chmurnik/";
  if (!values.url) server = await preview({ base: prefix, preview: { host: "127.0.0.1", port: 0 } });
  const base = values.url || "http://127.0.0.1:" + server.httpServer.address().port + prefix;
  assert.equal(new URL(base).pathname, prefix);
  await mkdir(values.output, { recursive: true });
  browser = await playwright[engine].launch();
  for (const [width, height] of widths) {
    const errors = [];
    const context = await browser.newContext({ viewport: { width, height }, hasTouch: width < 800, serviceWorkers: "block",
      ...(values.rotate && engine !== "firefox" ? { isMobile: true } : {}),
      locale: "pl-PL", timezoneId: "Europe/Warsaw", reducedMotion: width === 390 || width === 768 ? "no-preference" : "reduce" });
    // Choose the iOS layout only. The real Capacitor bridge and cold starts are tested by XCUITest.
    if (values.testflight) await context.addInitScript(() => { window.CapacitorCustomPlatform = { name: "ios" }; });
    page = await context.newPage();
    page.setDefaultTimeout(7500);
    page.on("pageerror", e => errors.push(e.message));
    page.on("response", r => { if (r.status() >= 400) errors.push(new URL(r.url()).pathname); });
    if (values.plates) {
      await skyPlates(page, base, { activate, shot, fit, decodeImages, native: values.testflight });
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "illustrated atlas, comparison, builder, photo and independent puzzle");
      await context.close();
      continue;
    }
    if (values.trials) {
      await skyTrials(page, base, { activate, shot, fit, reachable, contrast, decodeImages });
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "three sky trials, first evidence, standalone notes, transfer and returns");
      await context.close();
      continue;
    }
    if (values.machine || values.daily || values.packs || values.beginner) {
      const check = values.beginner ? beginnerPractice : values.machine ? machinePractice : values.packs ? packPractice : dailyPractice;
      await check(page, base, { button, activate, shot, fit, reachable, contrast, local: !values.url });
      if (values.testflight) assert.equal(await page.locator(".native-field-layout .lab-station").count(), 1);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, values.beginner ? "28 guided readings, separate trial, interruption, feedback and restart" :
        values.packs ? "15 stamp notes, 12 ceiling pairs, next packs and interrupted answers" :
        values.machine ? "METAR encoding, manual input, help, correction, receipt and resume" :
        "daily comparisons, evidence, hints, interrupted rounds, score and extra practice across tabs");
      await context.close();
      continue;
    }
    if (values.practice) {
      await heightPractice(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "six worksheet cases, concealment, correction, help, repeat, sources and completion");
      await context.close();
      continue;
    }
    if (values.chapters) {
      await chapterTrips(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "11 illustrated chapter shortcuts and their return links");
      await context.close();
      continue;
    }
    if (values.returns) {
      await lessonReturns(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "intro, 14 workshops, 12 laboratory and 3 atlas returns to bookmarked chapters");
      await context.close();
      continue;
    }
    if (values.rotate) {
      await rotatePhone(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "touch and rotation during reading, observation, prediction and practice");
      await context.close();
      continue;
    }
    if (values.tour) {
      await homeTour(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "guided start, dismissal and replay");
      await context.close();
      continue;
    }
    if (values.observer) {
      await observer(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "observer and comparison");
      await context.close();
      continue;
    }
    if (!values.ceiling) {
      await placement(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "placement, back, recommendation and shelf");
      if (values.placement) {
        await context.close();
        continue;
      }
    }
    await ceilingPractice(page, base);
    await gamesInTwoTabs(page, base);
    assert.deepEqual(errors, []);
    console.log("PASS", engine, width, "ceiling guide, six pairs, assisted scoring, replay and three games across two tabs");
    if (values.ceiling) {
      await context.close();
      continue;
    }
    await observer(page, base);
    assert.deepEqual(errors, []);
    console.log("PASS", engine, width, "observer and comparison");
    await lesson(page, base);
    assert.deepEqual(errors, []);
    console.log("PASS", engine, width, "bookmark and next lesson");
    if (width === 390) {
      await sharedBookmarks(page, base);
      await photosInTwoTabs(page, base);
      await draftInTwoTabs(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "bookmarks, quiz and draft across two tabs");
    }
    if (width === 320) {
      if (!values.url) {
        await unavailablePhotos(page, base);
        assert.deepEqual(errors, []);
        console.log("PASS", engine, width, "missing photos and recovery");
      }
      await context.close();
      page = await browser.newPage({ viewport: { width, height }, hasTouch: true, serviceWorkers: "block",
        locale: "pl-PL", timezoneId: "Europe/Warsaw", reducedMotion: "reduce" });
      page.setDefaultTimeout(7500);
      page.on("pageerror", e => errors.push(e.message));
      await memoryOnly(page, base);
      assert.deepEqual(errors, []);
      console.log("PASS", engine, width, "unavailable storage");
    }
    await page.context().close();
  }
  if (values.axe) {
    console.log("Accessibility scans:", scanned);
    assert.equal(findings.length, 0, JSON.stringify(findings.slice(0, 4)));
  }
} catch (error) {
  if (page && !page.isClosed()) await shot(page, "failed");
  throw error;
} finally {
  await browser?.close();
  await server?.close();
}
