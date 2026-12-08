import assert from "node:assert/strict";
import test from "node:test";
import { learningModules } from "../src/data/learning.js";
import { lessons } from "../src/data/lessons.js";
import { completions, lessonIds, nextLesson, studyPlan } from "../src/laboratory/study-path.js";

const ids = learningModules.map(m => m.id);
const empty = { positions: {}, order: [] };

test("the first visit and placement give way to an explicit recent bookmark, including chapter one", () => {
  const first = studyPlan(empty, []);
  assert.equal(first.active, false);
  assert.equal(first.module.id, ids[0]);
  assert.equal(studyPlan(empty, [], ids[5]).module.id, ids[5]);
  const order = [ids[2], ids[7]];
  const trail = { positions: { [ids[2]]: 0, [ids[7]]: 4 }, order };
  assert.deepEqual(studyPlan(trail, [], ids[5]),
    { module: learningModules[2], resume: true, active: true, finished: false, chapter: 0 });
  assert.equal(studyPlan(trail, [ids[2]], ids[5]).module.id, ids[7]);
  assert.equal(studyPlan(trail, order, ids[5]).module.id, ids[5]);
});

test("a completed lesson is never the next unfinished one, including wraparound and the last completion", () => {
  assert.equal(nextLesson([ids[1]], ids[1]).id, ids[2]);
  assert.equal(nextLesson(ids.slice(1), ids.at(-1)).id, ids[0]);
  assert.equal(nextLesson(ids, ids[1]), undefined);
  assert.equal(studyPlan(empty, [ids[0]], ids[0]).module.id, ids[1]);
  assert.deepEqual(studyPlan(empty, ids, ids[0]), { finished: true, active: true });
  for (const id of ids) {
    const done = ids.filter(other => other !== id);
    assert.equal(studyPlan({ ...empty, order: ids }, done).module.id, id);
  }
});

test("legacy positions resume only without guessing recency; damaged storage is bounded", () => {
  assert.deepEqual(lessonIds([{}, 3, ids[2], ids[0], ids[2], "nope"]), [ids[2], ids[0]]);
  assert.deepEqual(lessonIds(null), []);
  assert.deepEqual(completions("bad data"), []);
  const legacy = { positions: { [ids[4]]: 100 }, order: [] };
  assert.equal(studyPlan(legacy, []).chapter, lessons[ids[4]].chapters.length - 1);
  legacy.positions[ids[2]] = 1;
  assert.equal(studyPlan(legacy, []).resume, false);
  assert.equal(studyPlan(legacy, [ids[4]]).module.id, ids[2]);
});

test("local completion changes do not discard other tabs' marks", () => {
  assert.deepEqual(completions([ids[7]], { [ids[1]]: true }), [ids[1], ids[7]]);
  assert.deepEqual(completions(ids, { [ids[1]]: false }), ids.filter(id => id !== ids[1]));
});
