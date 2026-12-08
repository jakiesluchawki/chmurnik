import test from "node:test";
import assert from "node:assert/strict";
import { decodeMetar } from "../src/lib/metar-reader.js";
import { isTemporary } from "../src/laboratory/progress.js";
import {
  reports, packSize, deal, activeCards, checkStamp, retryPack, verdicts,
  stampKey, newStamps, stampUpdate, restoreStamps, keepStamps, getStamps,
} from "../src/laboratory/metar/stamps.js";

const act = (book, type, value) => stampUpdate(book, { type, value });
const other = task => Object.keys(verdicts).find(key => key !== task.mark);
const copy = book => JSON.parse(JSON.stringify(book));

test("all thirty training reports pass the reader; the three claims depend on one unambiguous group", () => {
  assert.equal(packSize, 5);
  assert.equal(reports.length, 6 * packSize);
  assert.equal(new Set(reports.map(row => row.code)).size, reports.length);
  for (const row of reports) {
    const report = decodeMetar("METAR " + row.code);
    assert.deepEqual(report.warnings, [], row.code);
    const groups = report.groups.map(group => group.code);
    assert.deepEqual(groups, row.code.split(" "));
    assert.equal(groups.filter(token => token === row.token).length, 1);
    assert.ok(row.why.length >= 70);
    assert.equal(new Set(Object.keys(verdicts).map(key => row[key])).size, 3);
    for (const key of Object.keys(verdicts)) assert.ok(row[key].length > 15);
  }
  const [fair, nsc, variable, calm, far, auto, vertical, few, broken, gust] = reports.map(t => decodeMetar("METAR " + t.code));
  assert.equal(fair.visibility.meters, 10000);
  assert.equal(nsc.visibility.meters, 8000);
  assert.equal(variable.wind.variable, true);
  assert.equal(variable.wind.from, null);
  assert.equal(variable.wind.speed, 2);
  assert.equal(calm.wind.from, null);
  assert.equal(calm.wind.speed, 0);
  assert.equal(far.visibility.qualifier, "at-least");
  assert.ok(auto.groups.some(group => group.code === "NCD"));
  assert.equal(vertical.clouds[0].cover, "VV");
  assert.equal(vertical.clouds[0].height, 500);
  assert.equal(few.clouds[0].height, 900);
  assert.equal(broken.clouds[0].cover, "BKN");
  assert.equal(gust.wind.speed, 16);
  assert.equal(gust.wind.gust, 28);
});

test("18 deals show 90 distinct claims, without memorizing one answer for a token", () => {
  for (let first = 0; first < 72; first += 18) {
    const seen = new Set();
    for (let i = first; i < first + 18; i++) {
      const tasks = deal(i);
      assert.deepEqual(tasks, deal(i));
      assert.equal(tasks.length, 5);
      assert.equal(new Set([...tasks, ...deal(i + 1)].map(task => task.id)).size, 10);
      assert.equal(new Set(tasks.map(task => task.mark)).size, 3);
      for (const task of tasks) {
        seen.add(task.claim);
        assert.equal(reports[task.id][task.mark], task.claim);
        for (const mark of Object.keys(verdicts)) for (const token of task.groups) {
          const verdict = task.mark === mark;
          const evidence = task.token === token;
          assert.deepEqual(checkStamp(task, { token, mark }), { verdict, evidence, right: verdict && evidence });
        }
      }
    }
    assert.equal(seen.size, 90);
  }
});

test("only complete pairs are scored; a move survives reload and a locked choice cannot be changed", () => {
  const clean = newStamps();
  const task = activeCards(clean)[0];
  for (const [type, value] of [["next"], ["again"], ["retry"], ["commit"], ["stamp", "toString"], ["mark", "NIL"]]) {
    assert.equal(act(clean, type, value), clean);
  }
  let book = act(clean, "stamp", task.mark);
  assert.equal(act(book, "commit"), book);
  book = act(book, "mark", task.token);
  assert.deepEqual(restoreStamps(copy(book)), book);
  book = act(book, "commit");
  assert.equal(book.first.entries.length, 1);
  assert.deepEqual(restoreStamps(copy(book)), book);
  for (const [type, value] of [["stamp", other(task)], ["mark", task.groups[0]], ["retry"], ["commit"]]) {
    assert.equal(act(book, type, value), book);
  }
  assert.equal(act(book, "next").first.index, 1);
});

test("all patterns of missed cards get a new claim, preserving the original verdicts and scores", () => {
  for (let series = 0; series < 18; series++) for (let mask = 0; mask < 32; mask++) {
    let book = newStamps(series);
    const errors = [];
    for (const [i, task] of deal(series).entries()) {
      const wrong = mask & (1 << i);
      if (wrong) errors.push(task);
      book = act(book, "mark", wrong && i % 2 ? task.groups[0] : task.token);
      book = act(book, "stamp", wrong && !(i % 2) ? other(task) : task.mark);
      book = act(act(book, "commit"), "next");
    }
    assert.equal(book.first.index, packSize);
    const original = copy(book.first);
    if (!mask) { assert.equal(act(book, "retry"), book); continue; }
    book = act(book, "retry");
    const tasks = activeCards(book);
    assert.deepEqual(tasks, retryPack(series, original.entries));
    assert.deepEqual(tasks.map(t => t.id), errors.map(t => t.id));
    for (const [i, task] of tasks.entries()) {
      assert.notEqual(task.claim, errors[i].claim);
      assert.notEqual(task.mark, errors[i].mark);
      book = act(act(book, "mark", task.token), "stamp", task.mark);
      book = act(book, "commit");
      assert.deepEqual(restoreStamps(copy(book)), book);
      book = act(book, "next");
    }
    assert.deepEqual(restoreStamps(copy(book)), book);
    assert.deepEqual(original, book.first);
    assert.equal(act(book, "retry"), book);
    assert.deepEqual(act(book, "again"), newStamps(series + 1));
  }
});

test("malformed stamps, phantom retries and missing evidence never count", () => {
  for (const bad of [false, null, {}, -1, 20000000, 1.6]) assert.deepEqual(restoreStamps({ series: bad }), newStamps());
  const book = newStamps(3);
  const task = deal(3)[0];
  book.first.entries = [{ mark: task.mark, token: null }];
  book.first.index = 1;
  book.retry = { index: 1, entries: [{ mark: "yes", token: "NCD" }] };
  assert.deepEqual(restoreStamps(book), newStamps(3));
  assert.deepEqual(restoreStamps({ series: 2, first: { entries: [null], index: 1 } }), newStamps(2, 1));
});

test("a v1 hand keeps the old prompts and retry, then switches to the enlarged deck", () => {
  const series = 3;
  const first = deal(series, 1).map(t => ({ mark: other(t), token: t.token }));
  const saved = { series, first: { index: 5, entries: first } };
  const book = act(restoreStamps(saved), "retry");
  assert.deepEqual(activeCards(book), retryPack(series, first, 1));
  assert.deepEqual(restoreStamps(copy(book)), book);
  assert.ok(activeCards(book).every(t => t.id < 10));
  const next = act(restoreStamps(saved), "again");
  assert.ok(activeCards(next).every(t => t.id >= 20));
});

test("a temporary draft wins over stale data until the next successful local save", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map([[stampKey, JSON.stringify(newStamps(4))]]);
  let blocked = true;
  try {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
      getItem: key => values.get(key),
      setItem(key, value) { if (blocked) throw Error("quota"); values.set(key, value); },
    } });
    const book = act(getStamps(), "stamp", "no");
    assert.equal(keepStamps(book), false);
    assert.equal(isTemporary(stampKey), true);
    assert.deepEqual(getStamps(), book);
    blocked = false;
    assert.equal(keepStamps(book), true);
    assert.equal(isTemporary(stampKey), false);
    assert.deepEqual(getStamps(), book);
    values.set(stampKey, "broken");
    assert.deepEqual(getStamps(), newStamps());
  } finally {
    if (original) Object.defineProperty(globalThis, "localStorage", original);
    else delete globalThis.localStorage;
  }
});
