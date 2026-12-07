import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { decodeMetar } from "../src/lib/metar-reader.js";
import {
  assess, caseFor, newCases, caseUpdate, restoreCases, getCases, keepCases,
} from "../src/laboratory/metar/detective.js";
import { reportFor } from "../src/laboratory/metar/reports.js";

const { CaseBoard } = await loadJsx(new URL("../src/laboratory/metar/Detective.jsx", import.meta.url), ["CaseBoard"]);
const act = (state, type, value) => caseUpdate(state, { type, value });
const reload = value => restoreCases(JSON.parse(JSON.stringify(value)));

test("each set of six correction cases covers six fields, with exactly one solution per report", () => {
  const targets = new Set();
  for (let i = 0; i < 9240; i++) {
    const { groups, notes, fault } = caseFor(i);
    const report = reportFor(i + 17);
    assert.equal(notes.length, 4);
    assert.equal(notes.filter(n => n.answer !== n.given).length, 1);
    assert.equal(new Set(groups).size, groups.length);
    assert.equal(groups.filter((g, j) => report.groups[j] !== g).length, 1);
    targets.add(fault.id);
    if (i % 6 === 5) {
      assert.equal(targets.size, 6);
      targets.clear();
    }
    let solutions = 0;
    for (const note of notes) {
      assert.ok(groups.includes(note.given));
      assert.equal(note.options.length, 3);
      assert.equal(new Set([note.given, ...note.options]).size, 4);
      assert.ok(note.label && note.value);
      for (const change of note.options) {
        const corrected = groups.map(group => group === note.given ? change : group);
        if (corrected.join(" ") === report.groups.join(" ")) solutions++;
        if (i < 84) {
          const data = decodeMetar("METAR " + corrected.join(" "));
          assert.deepEqual(data.warnings, []);
          assert.deepEqual(data.unsupported, []);
          assert.ok(data.temperature > data.dewpoint);
          assert.ok(data.clouds[0].height < data.clouds[1].height);
          assert.ok(data.wind.gust - data.wind.speed >= 10);
        }
      }
    }
    assert.equal(solutions, 1);
  }
});

test("finding and correcting are separate; switching a token invalidates its proposed patch", () => {
  let state = newCases();
  for (let i = 0; i < 3; i++) {
    const puzzle = caseFor(i);
    const { fault } = puzzle;
    const good = puzzle.notes.find(n => n.id !== fault.id);
    assert.equal(act(state, "next"), state);
    assert.equal(act(state, "commit"), state);
    assert.equal(act(state, "mark", "METAR"), state);
    state = act(state, "mark", good.given);
    assert.equal(act(state, "replace", fault.answer), state);
    state = reload(act(state, "replace", good.options[0]));
    assert.equal(state.draft.replacement, good.options[0]);
    if (i > 0) {
      state = act(state, "mark", fault.given);
      assert.equal(state.draft.replacement, null);
      state = act(state, "replace", i === 1 ? fault.options.find(code => code !== fault.answer) : fault.answer);
    }
    const html = renderToStaticMarkup(createElement(CaseBoard, { puzzle, draft: state.draft, dispatch() {} }));
    assert.ok(!html.includes(puzzle.explanation));
    assert.doesNotMatch(html, /data-(?:correct|wrong|focus)=/);
    state = reload(act(state, "commit"));
    assert.deepEqual(assess(puzzle, state.entries[i]), { found: i > 0, fixed: i === 2 });
    assert.equal(act(state, "commit"), state);
    assert.equal(act(state, "mark", good.given), state);
    assert.equal(act(state, "again"), state);
    state = reload(act(state, "next"));
  }
  assert.equal(state.index, 3);
  assert.deepEqual(act(state, "again"), newCases(1));
  assert.notDeepEqual(caseFor(3), caseFor(0));
});

test("a damaged save never yields a false pass or prevents starting, including without storage", () => {
  const { fault } = caseFor(0);
  const proper = { given: fault.given, replacement: fault.answer };
  const broken = { given: fault.given, replacement: "XXX" };
  assert.deepEqual(restoreCases(null), newCases());
  assert.deepEqual(restoreCases({ series: -1 }), newCases());
  assert.deepEqual(restoreCases({ ...newCases(), index: 1, entries: [broken] }), newCases());
  const partial = { ...newCases(), index: 2, entries: [proper, null] };
  assert.deepEqual(restoreCases(partial), { ...newCases(), index: 1, entries: [proper] });
  const marked = act(newCases(), "mark", fault.given);
  assert.deepEqual(restoreCases({ ...newCases(), draft: broken }), marked);
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  try {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw Error("unavailable"); } });
    assert.equal(keepCases(marked), false);
    assert.deepEqual(getCases(), marked);
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});
