import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { journeys } from "./teren/routes.js";
import {
  completed, inspected, judge, nextTrip, readJournal, restoreJournal, revise, saveJournal,
  storageKey, submit, summarize, toggleSaved, tripState,
} from "./teren/notes.js";
import { plates } from "../src/sky-atlas/plates.js";
import { illustratedTerms } from "../src/sky-atlas/cechy/studies.js";
import { caseFor, caseUpdate } from "../src/laboratory/metar/detective.js";

const restore = journal => restoreJournal(JSON.stringify(journal));
const correct = check => ({ name: check.sheet.cloudId, reason: check.best });
const begin = trip => {
  const studied = inspected(inspected(tripState(trip), 0, trip.cues[0]), 1, trip.cues[1]);
  return { ...studied, stage: 2, compared: true, mark: [17.25, 30] };
};

test("three trips pair credited examples with six different, uncut assessment photos", async () => {
  assert.deepEqual(journeys.map(t => t.id), ["jezioro", "zatoka", "dolina"]);
  const seen = new Set(journeys.flatMap(t => t.sheets.map(s => s.photo.id)));
  for (const trip of journeys) {
    const cover = await readFile(new URL("./teren/art/" + trip.id + ".webp", import.meta.url));
    const { width, height } = await sharp(cover).metadata();
    assert.deepEqual([width, height], [1536, 1024]);
    assert.equal(trip.sheets.length, 2);
    assert.equal(trip.checks.length, 2);
    assert.equal(new Set(trip.choices.map(c => c.id)).size, 3);
    for (const [i, sheet] of trip.sheets.entries()) {
      assert(sheet.clues[trip.cues[i]].drawing.text);
      assert(sheet.clues[trip.cues[i]].photo.task);
    }
    const example = trip.sheets[trip.practice].photo;
    assert(example.author && example.page && example.license);
    for (const check of trip.checks) {
      const { photo, id, spot, size, reasons } = check;
      assert(!seen.has(id), id);
      seen.add(id);
      assert.equal(photo.id, id);
      assert(photo.author && photo.license && photo.page && photo.note);
      const data = await readFile(new URL("../public/" + photo.src, import.meta.url));
      const { width, height } = await sharp(data).metadata();
      assert.deepEqual(size, [width, height]);
      assert.equal(new Set(reasons).size, 3);
      assert(trip.sheets.some(s => s.plate.cloudId === check.sheet.cloudId));
      const [x, y, w, h] = spot;
      assert(w > 0 && h > 0 && x >= w / 2 && y >= h / 2 && x + w / 2 <= 100 && y + h / 2 <= 100);
      const pairs = trip.choices.flatMap(c => reasons.map((_, reason) => ({ name: c.id, reason })));
      assert.deepEqual(pairs.filter(p => judge(check, p).right), [correct(check)]);
    }
  }
});

test("restoring a route requires a cue on each drawing, a valid mark, and its comparison", () => {
  for (const trip of journeys) {
    const a = inspected(tripState(trip), 0, 0);
    assert.equal(completed(a), 0);
    const b = inspected(a, 1, 0);
    assert.equal(completed(b), 1);
    assert.equal(completed({ ...b, mark: [0, 0] }), 1);
    const state = { ...begin(trip), stage: 4 };
    assert.equal(tripState(trip, state).stage, 2);
    assert.equal(tripState(trip, { ...state, mark: [10, 101] }).stage, 1);
    assert.equal(tripState(trip, { ...state, focus: [0, 99] }).stage, 0);
    assert.equal(tripState(trip, { ...state, compared: "yes" }).stage, 1);
    assert.equal(tripState(trip, { ...state, mark: [0, 100] }).stage, 2);
  }
});

test("an interrupted identification reopens at the same prompt and cannot submit halfway", () => {
  const trip = journeys[0];
  const state = begin(trip);
  const a = state.answers[0];
  assert.equal(submit(a), a);
  a.draft = { name: trip.choices[0].id, reason: null };
  assert.equal(submit(a), a);
  assert.deepEqual(tripState(trip, state), state);
  a.choosingClue = true;
  assert.deepEqual(tripState(trip, state), state);
  a.draft = { name: "nope", reason: 1 };
  assert.deepEqual(tripState(trip, state).answers[0], tripState(trip).answers[0]);
});

test("retrying a partial match changes the repeat list without rewriting the first answer", () => {
  for (const trip of journeys) {
    const state = begin(trip);
    const [one, two] = trip.checks;
    const partial = { name: two.sheet.cloudId, reason: one.best };
    assert.deepEqual(judge(one, partial), { name: false, evidence: true, right: false });
    state.answers[0] = submit({ ...state.answers[0], draft: partial });
    assert.equal(completed(state), 3);
    assert.deepEqual(summarize(trip, state).repeat.map(row => row.i), [0]);
    const original = state.answers[0];
    assert.equal(submit({ ...original, draft: correct(one) }).last, original.last);
    const retry = revise(original);
    state.answers[0] = submit({ ...retry, draft: correct(one) });
    state.answers[1] = submit({ ...state.answers[1], draft: correct(two) });
    assert.equal(completed(state), 4);
    const final = tripState(trip, { ...state, stage: 4 });
    assert.equal(final.stage, 4);
    assert.deepEqual(final.answers[0].first, partial);
    const summary = summarize(trip, final);
    assert.equal(summary.first, 1);
    assert.equal(summary.repeat.length, 0);
    assert(summary.rows.every(row => row.last));
  }
});

test("next destinations skip finished trips and stop after all three", () => {
  const trips = {};
  const [lake, bay, valley] = journeys;
  function finish(trip) {
    const state = begin(trip);
    state.answers = state.answers.map((answer, i) => submit({ ...answer, draft: correct(trip.checks[i]) }));
    trips[trip.id] = state;
  }
  finish(bay);
  assert.equal(nextTrip(bay, trips), valley);
  finish(lake);
  assert.equal(nextTrip(lake, trips), valley);
  finish(valley);
  assert.equal(nextTrip(valley, trips), undefined);
});

test("journal validates all 16 plates and 49 terms and never stores arbitrary links", () => {
  const paths = [...plates.map(p => "plansza/" + p.key), ...illustratedTerms.map(t => "encyclopedia/" + t.id)];
  assert.equal(plates.length, 16);
  assert.equal(illustratedTerms.length, 49);
  const saved = paths.reduce(toggleSaved, []);
  assert.deepEqual(saved, [...paths].reverse());
  assert.deepEqual(toggleSaved(saved, saved[0]), saved.slice(1));
  assert.deepEqual(restore({ saved: [...saved, "x", "plansza/incus", "https://example.org"] }).saved, saved);
  assert.deepEqual(restoreJournal("!"), restoreJournal(null));
  assert.deepEqual(restore({ active: "constructor", trips: { wrong: {} }, bench: 1 }), restoreJournal(null));
});

test("switching METAR view preserves the same draft and checked answer on reload", () => {
  const journal = restoreJournal(null);
  const { fault } = caseFor(0);
  journal.metar = caseUpdate(journal.metar, { type: "mark", value: fault.given });
  journal.bench = true;
  assert.deepEqual(restore(journal), journal);
  journal.metar = caseUpdate(journal.metar, { type: "replace", value: fault.answer });
  journal.bench = false;
  assert.deepEqual(restore(journal), journal);
  journal.metar = caseUpdate(journal.metar, { type: "commit" });
  assert.deepEqual(restore(journal), journal);
});

test("only the tab-specific key is used; a blocked store still permits practice", t => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "window");
  t.after(() => {
    if (old) Object.defineProperty(globalThis, "window", old);
    else delete globalThis.window;
  });
  const values = new Map();
  const sessionStorage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  Object.defineProperty(globalThis, "window", { configurable: true, value: { sessionStorage } });
  const state = { ...readJournal(), saved: ["encyclopedia/volutus"], trips: { jezioro: begin(journeys[0]) } };
  assert(saveJournal(state));
  assert.deepEqual([...values.keys()], [storageKey]);
  assert.equal(storageKey, "proby.chmurnik.teren.v1");
  assert.deepEqual(readJournal(), state);
  Object.defineProperty(globalThis, "window", { configurable: true, get() { throw Error("blocked"); } });
  assert.deepEqual(readJournal(), restoreJournal(null));
  assert(!saveJournal(state));
});
