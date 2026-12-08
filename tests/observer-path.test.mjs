import test from "node:test";
import assert from "node:assert/strict";
import { clouds } from "../src/data/clouds.js";
import { fieldQuestions as original } from "../src/data/field-guide.js";
import { fieldQuestions } from "../src/laboratory/observer-questions.js";
import { fieldDraft, fieldFrame, fieldReading as reading } from "../src/laboratory/field-frames.js";
import { emptyObservation, resumeObservation } from "../src/laboratory/observer-session.js";
import { photoContrast } from "../src/laboratory/photo-pairs.js";

const day = "2026-12-08";
const answered = { shape: "fibres", scale: "none", light: "bright", precipitation: "none", evolution: "unknown" };
const saved = { day, answers: answered, resultsOpen: true, step: 4, alternate: true };
const ids = clouds.map(cloud => cloud.id);

test("the observer only restores today's ordered choices and view, never private content or a stored diagnosis", () => {
  const progress = resumeObservation({ ...saved, scores: { cirrus: 100 }, photo: "data:", answers: {
    ...answered, extra: "irrelevant" } }, day);
  assert.deepEqual(progress, { answers: answered, step: 4, resultsOpen: true, alternate: true });
  assert.deepEqual(resumeObservation(saved, "2026-12-09"), emptyObservation());
  for (const value of [null, 1, [], { day, answers: null }, { day, step: -2, answers: { shape: "missing" } }]) {
    assert.deepEqual(resumeObservation(value, day), emptyObservation());
  }
  const broken = resumeObservation({ ...saved, answers: { ...answered, light: "large" } }, day);
  assert.deepEqual(broken, { answers: { shape: "fibres", scale: "none" }, step: 2, resultsOpen: false, alternate: false });
  assert.equal(resumeObservation({ ...saved, resultsOpen: false, step: 0 }, day).step, 0);
});

test("drift and lack of visible precipitation are not enough to name a genus", () => {
  const unknown = Object.fromEntries(fieldQuestions.map(q => [q.id, "unknown"]));
  for (const answers of [unknown, { ...unknown, evolution: "steady" },
    { ...unknown, evolution: "steady", precipitation: "none" }, { ...unknown, scale: "none" }]) {
    assert.deepEqual(reading(answers).results, []);
    assert.equal(fieldDraft(answers, [], true), null);
  }
});

test("weak, tied or conflicting evidence stays unconfirmed in the notebook", () => {
  for (const answers of [{ light: "halo" }, { shape: "layer" }, { shape: "fibres", precipitation: "continuous" },
    { shape: "fibres", evolution: "steady" }, { scale: "tiny", precipitation: "none", evolution: "steady" }]) {
    const { results, uncertain } = reading(answers);
    assert.equal(uncertain, true);
    const draft = fieldDraft(answers, results, uncertain);
    assert.equal(draft.cloudId, null);
    assert.equal(draft.confidence, "niska");
    assert.match(draft.evidence, /Hipotezy/);
  }
  const { results, uncertain } = reading(answered);
  assert.deepEqual(results.map(r => r.cloudId), ["cirrus", "cirrostratus", "altostratus"]);
  assert.equal(fieldDraft(answered, results, uncertain).cloudId, "cirrus");
});

test("atlas order never breaks a tie at the edge of a shortlist", () => {
  const split = reading({ shape: "fibres", scale: "medium", evolution: "thickening" });
  assert.deepEqual(split.results, []);
  assert.match(split.verdict.explanation, /pasuje podobnie/);
  const veil = reading({ shape: "veil", scale: "none" });
  assert.deepEqual(veil.results.map(item => item.cloudId), ["cirrostratus", "altostratus"]);
});

test("a sharp solar outline is not a halo, in the choices or the draft", () => {
  assert.deepEqual(fieldQuestions.map(q => q.id), original.map(q => q.id));
  assert.ok(!original.find(q => q.id === "light").options.some(option => option.id === "sharp-disc"));
  const answers = { light: "sharp-disc" };
  const { results, uncertain } = reading(answers);
  assert.deepEqual(new Set(results.map(r => r.cloudId)), new Set(["stratus", "cirrostratus"]));
  assert.equal(results[0].score, results[1].score);
  assert.equal(uncertain, true);
  const draft = fieldDraft(answers, results, uncertain);
  assert.equal(draft.cloudId, null);
  assert.match(draft.evidence, /Ostry brzeg tarczy bez widocznego halo/);
  assert.equal(reading({ light: "halo" }).results[0].cloudId, "cirrostratus");
  assert.equal(resumeObservation({ ...saved, answers: { ...answered, ...answers } }, day).answers.light, answers.light);
});

test("no path can use a non-specific answer to tip the scales or confirm a weak hypothesis", () => {
  const paths = fieldQuestions.reduce((previous, q) =>
    previous.flatMap(answers => q.options.map(({ id }) => ({ ...answers, [q.id]: id }))), [{}]);
  assert.equal(paths.length, 8820);
  for (const answers of paths) {
    const { results, uncertain } = reading(Object.freeze(answers));
    if (answers.precipitation === "none" || answers.evolution === "steady") {
      const neutral = { ...answers };
      if (neutral.precipitation === "none") neutral.precipitation = "unknown";
      if (neutral.evolution === "steady") neutral.evolution = "unknown";
      assert.deepEqual(results, reading(neutral).results);
    }
    const draft = fieldDraft(answers, results, uncertain);
    if (!results.length) {
      assert.equal(draft, null);
      continue;
    }
    if (answers.precipitation === "none") assert.match(draft.evidence, /Brak widocznego opadu/);
    if (answers.evolution === "steady") assert.match(draft.evidence, /Głównie dryfuje lub faluje/);
    const [first, second] = results;
    if (first.matches.length < 2 || first.conflicts.length || second && first.score - second.score < 3) {
      assert.equal(draft.cloudId, null);
      assert.equal(draft.confidence, "niska");
    }
  }
});

test("every possible observer comparison has three distinct credited frames and a specific contrast", () => {
  for (const cloud of clouds) {
    const frames = [0, 1, 2].map(n => fieldFrame(cloud, n));
    assert.equal(new Set(frames).size, 3);
    assert.deepEqual(new Set(frames), new Set(cloud.images));
    assert.equal(fieldFrame(cloud.id, frames.length), frames[0]);
    for (const photo of frames) assert.ok(photo.license && photo.page && photo.note && photo.author && photo.diagnostic);
    for (const other of ids.filter(id => id !== cloud.id)) assert.ok(photoContrast(other, cloud.id));
  }
});
