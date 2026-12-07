import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { studyQuiz } from "../src/lib/study-quiz.js";
import { quizQuestions, moduleChecks } from "../src/data/learning.js";
import { aviationBriefingSets, metarTrainingScenarios } from "../src/data/metar-training.js";
import { clouds } from "../src/data/clouds.js";
import {
  recognitionSet, createRecognitionQuestion, recognitionRoundSize, recognitionSeries,
  nextRecognitionCloud, recognitionWeight, updateRecognitionStats,
} from "../src/lib/recognition.js";
import { photoClues, photoSubjects } from "../src/laboratory/photo-clues.js";
import { photoContrast, genusSource } from "../src/laboratory/photo-pairs.js";

test("the 30 complete atlas photos have distinct visual clues, not scoring regions", () => {
  const images = clouds.flatMap(c => c.images);
  assert.equal(images.length, 30);
  assert.deepEqual(Object.keys(photoClues).sort(), images.map(img => img.id).sort());
  const cues = new Set();
  for (const { id } of images) {
    const { x, y, cue } = photoClues[id];
    assert.ok(x > 0 && x < 100 && y > 0 && y < 100, id);
    assert.ok(cue.length > 40, id);
    cues.add(cue);
  }
  assert.equal(cues.size, images.length);
  for (const [imageId, subject] of Object.entries(photoSubjects)) {
    assert.ok(photoClues[imageId]);
    assert.ok(!clouds.some(c => subject.toLowerCase().includes(c.id)));
  }
});

test("all 45 genus pairs can be compared from photographs without waiting outside", () => {
  const contrasts = new Set();
  for (const [i, a] of clouds.entries()) {
    assert.equal(genusSource(a.id), "https://cloudatlas.wmo.int/en/clouds-genera-" + a.id + ".html");
    for (const b of clouds.slice(i + 1)) {
      const tip = photoContrast(a.id, b.id);
      assert.equal(tip, photoContrast(b.id, a.id));
      assert.ok(tip.includes(a.name) && tip.includes(b.name), tip);
      assert.doesNotMatch(tip, /minut|wyciągnij rękę/i);
      contrasts.add(tip);
    }
  }
  assert.equal(contrasts.size, 45);
});

test("five different genera per series; practice can recover from earlier mistakes", () => {
  const stats = { cirrus: { correct: 90, wrong: 10 }, stratus: { correct: 0, wrong: 2 } };
  assert.ok(recognitionWeight(stats.cirrus) < recognitionWeight(stats.stratus));
  assert.ok(recognitionWeight(stats.cirrus) < recognitionWeight());
  const next = updateRecognitionStats(stats, "stratus", true);
  assert.ok(recognitionWeight(next.stratus) < recognitionWeight(stats.stratus));
  assert.deepEqual(stats.stratus, { correct: 0, wrong: 2 });
  const ids = clouds.map(c => c.id);
  assert.equal(recognitionRoundSize, 5);
  for (const seed of [0, .3, .64, .99999]) {
    const series = [];
    let previous = "cirrus";
    for (let i = 0; i < recognitionRoundSize; i++) {
      const cloudId = nextRecognitionCloud(ids, stats, series, previous, () => seed);
      assert.notEqual(cloudId, previous);
      series.push({ cloudId });
      previous = cloudId;
    }
    assert.equal(new Set(series.map(row => row.cloudId)).size, recognitionRoundSize);
  }
});

test("three different subjects, shuffled options, correct original meanings and review destinations", () => {
  const sources = [...quizQuestions, ...Object.entries(moduleChecks).map(([lesson, q]) => ({ ...q, lesson }))];
  const snapshot = JSON.stringify(sources);
  const seen = new Set();
  const slots = new Set();
  let seed = 41;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 120; i++) {
    const questions = studyQuiz(random);
    assert.equal(questions.length, 3);
    assert.equal(new Set(questions.map(q => q.lesson)).size, 3);
    for (const q of questions) {
      const source = sources.find(item => item.prompt === q.prompt);
      assert.ok(Object.hasOwn(moduleChecks, q.lesson));
      assert.equal(q.lesson, source.lesson);
      assert.equal(q.explanation, source.explanation);
      assert.deepEqual(new Set(q.options), new Set(source.options));
      assert.equal(q.options[q.correct], source.options[source.correct]);
      seen.add(q.prompt);
      slots.add(q.correct);
    }
  }
  assert.equal(seen.size, 12);
  assert.equal(slots.size, 4);
  assert.equal(JSON.stringify(sources), snapshot);
});

test("targeted practice covers the requested cloud without fixing its position, and revisits all misses", () => {
  const ids = clouds.map(c => c.id);
  for (const focus of ids) {
    const positions = new Set();
    for (const seed of [0, .11, .38, .68, .99]) {
      const random = () => seed;
      const series = recognitionSeries(ids, {}, focus, [], random);
      assert.equal(series.length, recognitionRoundSize);
      assert.equal(new Set(series.map(row => row.cloudId)).size, recognitionRoundSize);
      assert.equal(series.filter(row => row.focus === focus).length, 3);
      const index = series.findIndex(row => row.cloudId === focus);
      assert.notEqual(index, -1);
      positions.add(index);
      const answers = series.map((row, i) => ({ ...row, choice: i % 2 ? row.cloudId : "miss" }));
      const repeat = recognitionSeries(ids, {}, null, answers, random);
      assert.notEqual(repeat[0].cloudId, series.at(-1).cloudId);
      for (const { cloudId, choice } of answers) {
        if (choice !== cloudId) assert.ok(repeat.some(row => row.cloudId === cloudId));
      }
    }
    assert.ok(positions.has(0) && positions.size >= 3, focus);
  }
});

test("choosing a focus topic is not a guarantee of that photograph being the right answer", () => {
  for (const focus of clouds.map(c => c.id)) {
    const pool = recognitionSet(focus);
    assert.equal(new Set(pool).size, 4);
    for (const id of pool) {
      const images = clouds.find(c => c.id === id).images.map(img => img.id);
      const round = createRecognitionQuestion(id, { focus, imageIds: images, previousImageId: images[0] });
      assert.notEqual(round.imageId, images[0]);
      assert.ok(images.includes(round.imageId));
      assert.deepEqual(new Set(round.choices), new Set(pool));
      assert.ok(round.choices.includes(round.cloudId));
    }
  }
});

test("photo coordinates refer to the uncut image, clamp at edges, and support keyboard fine adjustment", async () => {
  const { photoPoint, markerStep } = await loadJsx(new URL("../src/components/PhotoLoupe.jsx", import.meta.url));
  const rect = { left: 120, top: 50, width: 200, height: 600 };
  assert.deepEqual(photoPoint(rect, 170, 350), { x: 25, y: 50 });
  assert.deepEqual(photoPoint(rect, 30, 800), { x: 0, y: 100 });
  assert.equal(photoPoint({ ...rect, width: 0 }, 170, 350), null);
  const point = markerStep(null, "ArrowUp");
  assert.deepEqual(point, { x: 50, y: 45 });
  assert.deepEqual(markerStep(point, "ArrowRight", true), { x: 51, y: 45 });
  assert.deepEqual(markerStep(point, "Home"), { x: 50, y: 50 });
  assert.deepEqual(markerStep({ x: 98, y: 0 }, "ArrowRight"), { x: 100, y: 0 });
  assert.equal(markerStep(point, "Escape"), null);
  assert.equal(markerStep(point, "Tab"), undefined);
});

test("old training reveals roles, station clues and explanations only after an answer", async () => {
  const { BriefingReportGrid, TrainingQuestion } = await loadJsx(
    new URL("../src/App.jsx", import.meta.url), ["BriefingReportGrid", "TrainingQuestion"]);
  for (const briefing of aviationBriefingSets) {
    for (const question of briefing.questions) {
      const grid = revealed => renderToStaticMarkup(createElement(BriefingReportGrid, { briefing, question, revealed }));
      const hidden = grid(false);
      const explained = grid(true);
      assert.doesNotMatch(hidden, /is-focus/);
      assert.match(explained, /is-focus/);
      for (const item of briefing.reports) {
        assert.ok(!hidden.includes(item.note) && !hidden.includes(item.role));
        assert.ok(explained.includes(item.note) && explained.includes(item.role));
      }
    }
  }
  for (const scenario of metarTrainingScenarios) {
    for (const question of scenario.questions) {
      const view = (answerIndex, timedOut = false) => renderToStaticMarkup(
        createElement(TrainingQuestion, { question, answerIndex, timedOut }));
      assert.doesNotMatch(view(null), /is-correct|is-wrong|metar-feedback/);
      assert.match(view(question.correct), /To poprawna odpowiedź/);
      assert.match(view(null, true), /Czas minął/);
    }
  }
});
