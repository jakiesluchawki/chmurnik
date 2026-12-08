import assert from "node:assert/strict";
import test from "node:test";
import { decodeMetar } from "../src/lib/metar-reader.js";
import {
  ceilingPairs, ceilingScene, ceilingSetCount, ceilingUpdate, changes, checkCeiling, newCeiling, restoreCeiling, pairsFor,
} from "../src/laboratory/metar/ceiling.js";

const step = (book, type, value) => ceilingUpdate(book, { type, value });
const play = (start, ...commands) => commands.reduce((book, cmd) =>
  Array.isArray(cmd) ? step(book, ...cmd) : step(book, cmd), start);
const example = () => play(newCeiling(), ["predict", 2], "add");
const restored = book => restoreCeiling(JSON.parse(JSON.stringify(book)));

test("the fifth eighth changes the ceiling, never either of the cloud bases", () => {
  ["FEW", "FEW", "SCT", "SCT", "BKN", "BKN", "BKN", "OVC"].forEach((code, i) => {
    const scene = ceilingScene(i + 1);
    assert.equal(scene.lower, code + "012");
    assert.equal(scene.upper, "OVC026");
    assert.equal(scene.token, i < 4 ? "OVC026" : code + "012");
    assert.equal(scene.height, i < 4 ? 2600 : 1200);
  });
  const start = newCeiling();
  assert.equal(play(start, "practice", "remove", "add", ["predict", 3], ["predict", "0"]), start);
  const prediction = step(start, "predict", 0);
  assert.equal(step(prediction, "predict", 2), prediction);
  assert.deepEqual(restored(prediction), prediction);
  const exploring = step(prediction, "add");
  assert.equal(exploring.amount, 5);
  const low = play(exploring, ...Array(9).fill("remove"));
  const high = play(low, ...Array(9).fill("add"));
  assert.equal(low.amount, 1);
  assert.equal(high.amount, 8);
  assert.equal(high.prediction, 0);
  assert.deepEqual(restored(high), high);
});

test("all twelve sky groups agree with the app reader; every pair has exactly one solution", () => {
  const directions = [0, 0, 0];
  const used = new Set();
  for (const [i, { a, b, change }] of ceilingPairs.entries()) {
    for (const scene of [a, b]) {
      const groups = scene.lower + " " + scene.upper;
      assert.equal(used.has(groups), false);
      used.add(groups);
      assert.ok(scene.base < scene.higher && scene.higher < 20000);
      const report = decodeMetar("METAR EPWA 141130Z 24012KT 8000 " + groups + " 14/09 Q1011");
      assert.deepEqual(report.warnings, []);
      assert.deepEqual(report.ceiling, { height: scene.height, uncertain: false });
    }
    assert.equal(change, a.height < b.height ? 2 : a.height > b.height ? 0 : 1);
    directions[change]++;
    let solutions = 0;
    for (const clue of [b.lower, b.upper]) {
      for (const choice of changes.keys()) {
        const answer = checkCeiling({ token: clue, change: choice }, i);
        assert.equal(answer.direction, choice === change);
        assert.equal(answer.evidence, clue === b.token);
        if (answer.right) solutions++;
      }
    }
    assert.equal(solutions, 1);
  }
  assert.deepEqual(directions, [2, 2, 2]);
});

test("24 series vary the reasoning across 144 unique pairs and preserve first attempts after a full circuit", () => {
  const unique = new Set();
  let book = play(example(), "practice");
  let sameHeightSwitch = false;
  assert.equal(ceilingSetCount, 24);
  for (let s = 0; s < ceilingSetCount; s++) {
    const pairs = pairsFor(s);
    assert.equal(book.series, s);
    assert.deepEqual(pairs.map(p => p.change).sort(), [0, 0, 1, 1, 2, 2]);
    assert.equal(step(book, "another"), book);
    for (const [i, pair] of pairs.entries()) {
      unique.add([pair.a.lower, pair.a.upper, pair.b.lower, pair.b.upper].join(" "));
      for (const sky of [pair.a, pair.b]) {
        const decoded = decodeMetar("METAR EPWA 011200Z 09006KT 9999 " + sky.lower + " " + sky.upper + " 12/06 Q1012");
        assert.deepEqual(decoded.warnings, []);
        assert.equal(decoded.ceiling.height, sky.height);
        assert.ok(sky.base < sky.higher);
      }
      if (pair.a.low !== pair.b.low && pair.change === 1) sameHeightSwitch = true;
      book = restored(play(book, ["change", pair.change], ["mark", pair.b.token], "commit"));
      assert.ok(checkCeiling(book.entries[i], i, s).right);
      book = step(book, "next");
    }
    const first = book.first;
    book = restored(step(book, "another"));
    assert.deepEqual(book.archive[s], first);
  }
  assert.equal(unique.size, 144);
  assert.ok(sameHeightSwitch);
  assert.equal(book.series, 0);
  assert.ok(book.replay);
  assert.deepEqual(book.first, book.archive[0]);
  assert.deepEqual(restored({ ...book, series: 24 }), newCeiling());
  assert.deepEqual(restored({ ...book, archive: [null] }), newCeiling());
});

test("the second layer matters even when the lower layer looks different", () => {
  const { a, b, change } = ceilingPairs[4];
  assert.notEqual(a.cover, b.cover);
  assert.ok(a.base !== b.base && a.higher !== b.higher);
  assert.equal(change, 2);
  assert.equal(b.token, "OVC025");
});

test("paired attempts cannot be skipped, regraded or credited as solo after help", () => {
  const start = step(example(), "practice");
  assert.equal(play(start, "commit", "next", "replay", ["mark", "BKN008"], ["change", -1]), start);
  const partial = step(start, "change", 0);
  assert.equal(step(partial, "commit"), partial);
  const assisted = play(restored(partial), "explore", "remove", "practice");
  assert.deepEqual(assisted.draft, { token: null, change: 0, helped: true });
  const locked = play(assisted, ["mark", "SCT008"], "commit");
  assert.deepEqual(restored(locked), locked);
  assert.equal(play(locked, "commit", ["mark", "OVC019"], ["change", 2], "replay"), locked);
  assert.deepEqual(checkCeiling(locked.entries[0], 0), { direction: false, evidence: false, right: false });
  let book = play(locked, "explore", "practice", "next");
  const complete = book => {
    for (const pair of ceilingPairs.slice(book.index)) {
      book = play(book, ["mark", pair.b.token], ["change", pair.change], "commit");
      assert.deepEqual(restored(book), book);
      book = play(book, "explore", "practice", "next");
      assert.equal(book.draft.helped, false);
    }
    return book;
  };
  book = complete(book);
  assert.equal(book.index, 6);
  assert.equal(step(book, "commit"), book);
  assert.deepEqual(book.first, book.entries);
  const repeated = complete(play(restored(book), "explore", "practice", "replay"));
  assert.deepEqual(repeated.first, book.first);
  assert.equal(repeated.replay, true);
  assert.ok(repeated.entries.every((e, i) => checkCeiling(e, i).right));
  assert.equal(repeated.first.filter((e, i) => !e.helped && checkCeiling(e, i).right).length, 5);
  assert.deepEqual(restored(repeated), repeated);
});

test("consulting the lesson assists only the open pair without changing the learner's choices", () => {
  const task = ceilingPairs[0];
  const started = play(example(), "practice", ["mark", task.b.token], ["change", task.change]);
  const back = restored(step(started, "lesson"));
  assert.deepEqual(back, { ...started, draft: { ...started.draft, helped: true } });
  assert.equal(step(back, "lesson"), back);
  const committed = step(back, "commit");
  assert.equal(committed.first[0].helped, true);
  assert.equal(step(committed, "lesson"), committed);
  assert.equal(step(committed, "next").draft.helped, false);
  const solo = step(started, "commit");
  assert.equal(step(solo, "lesson"), solo);
  assert.equal(solo.first[0].helped, false);
});

test("damaged local data cannot invent progress, hints or completed rounds", () => {
  const book = play(example(), "practice", ["mark", "OVC019"], ["change", 2], "commit", "next");
  const changed = { ...book.entries[0], helped: true };
  for (const altered of [
    { prediction: false }, { amount: 0 }, { amount: 9 }, { amount: 3.2 }, { index: -1 }, { index: 3 },
    { entries: [null] }, { mode: "result" }, { first: [changed] }, { replay: true },
    { first: [] }, { draft: {} }, { draft: { ...book.draft, change: "2" } },
    { draft: { ...book.draft, token: "SCT008" } }, { draft: { ...book.draft, helped: 0 } },
  ]) assert.deepEqual(restoreCeiling({ ...book, ...altered }), newCeiling());
  for (const missing of [null, [], false, undefined]) assert.deepEqual(restoreCeiling(missing), newCeiling());
});
