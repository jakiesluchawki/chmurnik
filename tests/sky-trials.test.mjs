import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { controls, fallSeconds, rainTrail } from "../src/laboratory/model.js";
import { normalizeObservation, observationFromRecognition } from "../src/lib/observations.js";
import { assessment, nextDrop, noteText, photoCases, photoSeries, timeLeft } from "../src/sky-trials/practice.js";

const { default: SkyTrials } = await loadJsx(new URL("../src/sky-trials/SkyTrials.jsx", import.meta.url));
const render = trial => renderToStaticMarkup(createElement(SkyTrials, { trial }));

test("the three trials use separate illustrated covers, never as evidence for cloud names", async () => {
  const menu = render();
  for (const id of ["kadr", "okno", "deszcz"]) {
    assert.ok(menu.includes('href="#/learn/spojrzenia/' + id + '"'));
    const bytes = await readFile(new URL("../src/sky-trials/lab-" + id + ".webp", import.meta.url));
    assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
  }
  assert.equal(render("unknown"), menu);
  for (const path of ["kadr", "deszcz"]) {
    const html = render(path);
    assert.match(html, /assets\/clouds\/.+\.jpg/);
    assert.match(html, /Fot\. .+CC BY/);
    assert.doesNotMatch(html, /commons\.wikimedia|cloudatlas\.wmo|W atlasie:|Pokaż szczegół|\.webp/);
    assert.match(html, /class="sky-choice" disabled/);
  }
});

test("photo series always transfers to two other frames and varies the position of both correct answers", () => {
  const seen = new Set();
  for (const seed of [0, 0.99]) {
    const items = photoSeries(() => seed);
    assert.equal(items[0].frame, "altocumulus-bidgee");
    assert.equal(new Set(items.map(item => item.frame)).size, 3);
    assert.deepEqual(new Set(items.slice(1).map(item => item.shape)), new Set(["sheet", "clumps"]));
    for (const item of items) {
      seen.add(item.frame);
      assert.equal(item.frame, item.photo.id);
      assert.ok(item.photo.author && item.photo.page && item.photo.license && item.point.cue);
      assert.ok(item.choices.includes(item.shape));
      assert.equal(item.traceOrder[0], seed ? 1 : 0);
    }
    assert.equal(items[0].choices[0] === items[0].shape, seed === 0);
  }
  assert.deepEqual(seen, new Set(photoCases.map(item => item.frame)));
});

test("correct evidence cannot turn the wrong description into a pass or vice versa", () => {
  for (const item of photoCases) {
    for (const description of ["clumps", "sheet"]) {
      for (const detail of item.traces) {
        const first = Object.freeze({ description, detail });
        const result = assessment(item, first);
        assert.equal(result.description, item.shape === description);
        assert.equal(result.detail, item.traces[0] === detail);
        assert.equal(result.retry, !result.description ? "description" : !result.detail ? "detail" : null);
      }
    }
  }
});

test("notes use elapsed time, not timer ticks, and skip never claims 90 seconds", () => {
  const start = 10_000;
  assert.deepEqual([-10, 0, 89_999, 90_000, 310_000].map(t => timeLeft(start, start + t)), [90, 90, 1, 0, 0]);
  assert.equal(noteText("  ", "druga", 90), "");
  assert.equal(noteText("pierwsza", " ", 90), "");
  assert.doesNotMatch(noteText("a", "b", 89), /90/);
  const evidence = noteText("a".repeat(700), "b".repeat(700), 90);
  assert.match(evidence, /Po co najmniej 90 sekundach/);
  const entry = normalizeObservation({ ...observationFromRecognition(null), evidence });
  assert.equal(entry.evidence, evidence);
  assert.equal(entry.photo, null);
  assert.equal(entry.hypothesis, null);
  assert.equal(entry.location, "");
});

test("rain transfer uses valid new values on both sides, never a boundary or the last slider value", () => {
  const { min, max, step } = controls.virga.life;
  for (let previous = min; previous <= max; previous += step) {
    const outcomes = new Set();
    for (let i = 0; i < 80; i++) {
      const { life, answers, reasons } = nextDrop(previous, () => i / 80);
      assert.notEqual(life, previous);
      assert.notEqual(life, fallSeconds);
      assert.ok(life >= min && life <= max && (life - min) % step === 0);
      assert.deepEqual(new Set(answers), new Set(["air", "ground"]));
      assert.deepEqual(new Set(reasons), new Set(answers));
      outcomes.add(rainTrail({ life, wind: 1 }).reaches);
    }
    assert.deepEqual(outcomes, new Set([true, false]));
  }
});
