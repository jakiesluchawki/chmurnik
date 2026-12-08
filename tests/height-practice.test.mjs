import assert from "node:assert/strict";
import test from "node:test";
import { decodeMetar } from "../src/lib/metar-reader.js";
import { heightCases as build, checkHeights, restoreSheet } from "../src/laboratory/height-practice.js";
import { lessons } from "../src/data/lessons.js";
import { moduleChecks } from "../src/data/learning.js";

const heightCases = { lotnictwo: build.lotnictwo(), warstwy: build.warstwy() };

test("the three transfer reports agree with the reader and move the ceiling between groups", () => {
  const positions = [];
  for (const task of heightCases.lotnictwo) {
    const report = decodeMetar(task.report);
    assert.deepEqual(report.warnings, []);
    assert.deepEqual(report.unsupported, []);
    assert.equal(report.ceiling.height, task.fields[0].value);
    assert.equal(report.ceiling.uncertain, false);
    assert.ok(!JSON.stringify(lessons.lotnictwo).includes(task.options.join(" ")));
    assert.ok(!JSON.stringify(moduleChecks.lotnictwo).includes(task.choice));
    positions.push(task.options.indexOf(task.choice));
  }
  assert.deepEqual(positions, [1, 0, 2]);
});

test("each synthetic isobaric surface is above both places, with a different near and far point", () => {
  const positions = new Set();
  for (const task of heightCases.warstwy) {
    const [a, b] = task.fields;
    for (const field of task.fields) {
      assert.equal(field.value, task.level - field.elevation);
      assert.ok(field.value > 0);
    }
    assert.notEqual(a.value, b.value);
    assert.equal(task.choice, a.elevation > b.elevation ? a.label : b.label);
    positions.add(task.options.indexOf(task.choice));
  }
  assert.equal(positions.size, 2);
});

test("an incomplete decision never grades the other half, including blank, partial and malformed numbers", () => {
  for (const task of Object.values(heightCases).flat()) {
    const entries = task.fields.map(field => String(field.value));
    for (const choice of [null, "", "other"]) {
      const result = checkHeights(task, choice, entries);
      assert.ok(result.incomplete);
      assert.equal(result.correct, undefined);
      assert.equal(result.errors, undefined);
    }
    for (const invalid of ["", "  ", "-1", "1.2", "1 2", "1 00", "1e3", "100 m", "10.0", "100000"]) {
      const result = checkHeights(task, task.options[0], [...entries.slice(0, -1), invalid]);
      assert.ok(result.incomplete);
      assert.equal(result.field, String(entries.length - 1));
      assert.equal(result.errors, undefined);
    }
  }
});

test("both the choice and every height are required; thousands separators in Polish are accepted", () => {
  for (const task of Object.values(heightCases).flat()) {
    const entries = task.fields.map(field => String(field.value));
    for (const choice of task.options) {
      const result = checkHeights(task, choice, entries);
      assert.equal(result.correct, choice === task.choice);
      assert.deepEqual(Object.keys(result.errors), result.correct ? [] : ["choice"]);
    }
    for (const index of entries.keys()) {
      const result = checkHeights(task, task.choice, entries.map((n, i) => index === i ? "0" : n));
      assert.equal(result.correct, false);
      assert.deepEqual(Object.keys(result.errors), [String(index)]);
    }
  }
  const metar = heightCases.lotnictwo[0];
  for (const value of ["4 200", " 4200 ", "4\u00a0200", "4\u202f200"]) {
    assert.equal(checkHeights(metar, metar.choice, [value]).correct, true);
  }
  assert.match(checkHeights(metar, metar.choice, ["42"]).errors[0], /setek/);
  const map = heightCases.warstwy[0];
  assert.match(checkHeights(map, map.choice, ["300", "1250"]).errors[1], /drugiego/);
});

test("the sheet restores only today's numeric input and rechecks the first decision", () => {
  const cases = heightCases.lotnictwo;
  const day = "2026-12-08";
  const saved = { day, results: [{ choice: "SCT018", values: ["4200"], correct: true }],
    first: { choice: "BKN012", values: ["12"], correct: true },
    checked: { choice: "BKN012", values: ["1200"] }, draft: { choice: "bad", values: [{ bad: true }] } };
  const restored = restoreSheet(cases, saved, day);
  assert.equal(restored.results[0].correct, false);
  assert.equal(restored.first.correct, false);
  assert.equal(restored.feedback.correct, true);
  assert.deepEqual(restored.draft, { choice: null, values: [""] });
  assert.deepEqual(restoreSheet(cases, saved, "2026-12-09").results, []);
  assert.deepEqual(restoreSheet(cases, { ...saved, results: [null, null, null] }, day).results, []);
});
