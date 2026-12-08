import test from "node:test";
import assert from "node:assert/strict";
import { comparisonFor, compareResult, comparisonReason } from "../src/laboratory/metar/comparisons.js";
import { examples } from "../src/laboratory/metar/examples.js";
import {
  dailyScore, dailyTask, dailyUpdate, getDaily, keepDaily, newDaily, restoreDaily, topicHistory, weekOf,
} from "../src/laboratory/metar/daily.js";
import { skills } from "../src/laboratory/metar/reports.js";

const start = "2026-12-08";
const date = n => new Date(Date.parse(start) + n * 86400000).toISOString().slice(0, 10);
const act = (book, type, value) => dailyUpdate(book, { type, value });
const save = book => JSON.parse(JSON.stringify(book));
const answer = task => ({ a: task.a.token, b: task.b.token, pick: task.answer, helped: false });

function respond(book, { hint, wrong, miss } = {}) {
  const task = dailyTask(book);
  const pick = wrong ? task.answer === "a" ? "b" : "a" : task.answer;
  const b = miss ? task.b.codes.find(code => code !== task.b.token) : task.b.token;
  let writing = act(book, "pick", pick);
  if (hint) writing = act(writing, "hint");
  return act(act(act(writing, "b", b), "a", task.a.token), "commit");
}

function finish(book, errors = []) {
  while (book.index < 3) book = act(respond(book, errors[book.index]), "next");
  return book;
}

// Independently derive the result from visible codes, not the source report
// or the internal answer. This also catches omitted or ambiguous evidence.
function decode({ codes, token }, skill, variant) {
  assert.ok(codes.length >= 3 && codes.length <= 4);
  assert.equal(new Set(codes).size, codes.length);
  const find = pattern => {
    const first = codes.find(t => pattern.test(t));
    assert.equal(first, token, codes.join(" "));
    return first;
  };
  if (skill === "time") {
    const t = find(/^\d{6}Z$/);
    const day = +t.slice(0, 2), hour = +t.slice(2, 4), minute = +t.slice(4, 6);
    assert.ok(day >= 1 && day <= 28 && hour <= 23 && minute <= 59);
    return day * 1440 + hour * 60 + minute;
  }
  if (skill === "direction" || skill === "speed") {
    // The station code EPKT also ends in KT.
    const wind = find(/^(?:\d{3}|VRB)\d{2}(?:G\d{2})?KT$/);
    if (skill === "direction") {
      if (wind.startsWith("VRB")) return null;
      const degrees = +wind.slice(0, 3) - variant * 90;
      return Math.abs(((degrees + 540) % 360) - 180);
    }
    const speed = +wind.slice(3, 5), gust = +wind.slice(6, 8);
    assert.ok(gust > speed);
    return [speed, gust, gust - speed][variant];
  }
  if (skill === "visibility") {
    const t = find(/^\d{4}$/);
    const value = t === "9999" ? 10000 : +t;
    return variant < 2 ? value : Math.abs(value - [3000, 5000, 8000][variant - 2]);
  }
  if (skill === "temperature") {
    const [air, dew] = find(/\//).split("/").map(s => Number(s.replace("M", "-")));
    assert.ok(air >= dew);
    return [air, dew, air - dew][variant];
  }
  if (skill === "pressure") {
    const hpa = +find(/^Q\d{4}$/).slice(1);
    return variant === 2 ? Math.abs(hpa - 1000) : hpa;
  }
  assert.equal(skill, "sky");
  const height = +find(/^(BKN|OVC)/).slice(3) * 100;
  assert.ok(codes.filter(t => /^(BKN|OVC)/.test(t)).every(t => +t.slice(3) * 100 >= height));
  return variant === 2 ? Math.abs(height - 2000) : height;
}

test("daily: every variant can be decided from both fragments, including midnight, ties and lower bounds", () => {
  const topics = new Set(), answers = new Set(), unknown = new Set();
  let midnight = false;
  for (let day = 20795; day < 20795 + 366; day++) for (const skill of skills) {
    const task = comparisonFor(day, day % 7, skill);
    const { a, b, answer: actual, question, variant } = task;
    assert.match(task.find, /Wybierz kod .* w A i w B/);
    assert.doesNotMatch(question, /QNH|ft\b|przeważająca/);
    assert.doesNotMatch(task.rule, /4700|988 hPa|70° do|−5°C/, "keep example numbers out of feedback");
    if (task.example) assert.ok(!task.rule.includes(task.example));
    if (actual === "unknown" || actual === "equal") assert.ok(comparisonReason(task));
    assert.notDeepEqual(a.codes, b.codes);
    for (const part of [a, b]) {
      assert.ok(!part.codes.includes(examples[task.topic].code.join("")));
      assert.equal(part.notes[part.token], undefined);
      for (const token of part.codes.filter(t => t !== part.token)) {
        assert.ok(part.notes[token]?.length > 2, "explain " + token);
        if (skill === "sky" && /^(FEW|SCT)/.test(token)) assert.match(part.notes[token], /5\/8/);
        if (skill === "sky" && /^(BKN|OVC)/.test(token)) assert.match(part.notes[token], /powyżej/);
      }
    }
    topics.add(question);
    answers.add(actual);
    const lower = skill === "direction" || (skill === "temperature" && variant > 0) ||
      (["sky", "visibility", "pressure"].includes(skill) && variant !== 1);
    const x = decode(a, skill, variant), y = decode(b, skill, variant);
    assert.equal(x, a.value);
    assert.equal(y, b.value);
    if (skill === "time" && a.token.slice(0, 2) !== b.token.slice(0, 2)) midnight = true;
    const unranked = x === null || y === null || (skill === "visibility" &&
      ((a.token === "9999" && b.token === "9999") || (variant === 4 &&
        ((a.token === "9999" && +b.token <= 6000) || (b.token === "9999" && +a.token <= 6000)))));
    if (unranked) unknown.add(skill);
    const expected = unranked ? "unknown" : x === y ? "equal" : (lower ? x < y : x > y) ? "a" : "b";
    assert.equal(actual, expected);
    assert.ok(compareResult(task, answer(task)).solo);
    assert.ok(!compareResult(task, { ...answer(task), a: a.codes.find(code => code !== a.token) }).correct);
    assert.doesNotMatch(a.text + b.text, /NaN|undefined|null/);
  }
  assert.equal(topics.size, 22);
  assert.deepEqual(answers, new Set(["a", "b", "equal", "unknown"]));
  assert.deepEqual(unknown, new Set(["direction", "visibility"]));
  assert.ok(midnight);
});

for (const missed of [false, true]) test("daily: a year of fresh comparisons " +
  (missed ? "after scoring 0/3 every day" : "with the default rotation"), () => {
  const seen = new Set(), evidence = new Map(), topics = new Set();
  let saved;
  for (let day = 0; day < 365; day++) {
    const book = restoreDaily(saved, date(day));
    for (const [i] of book.order.entries()) {
      const { question, a, b } = dailyTask(book, i);
      const full = JSON.stringify([question, [a.codes.join(" "), b.codes.join(" ")].sort()]);
      assert.ok(!seen.has(full), full);
      seen.add(full);
      const key = [question, ...[a.token, b.token].sort()].join(" ");
      assert.ok(!evidence.has(key) || day - evidence.get(key) >= 28, key + " repeated on day " + day);
      evidence.set(key, day);
      topics.add(question);
    }
    if (missed) {
      saved = save(finish(book, book.order.map(() => ({ wrong: true }))));
      assert.equal(saved.history.length, Math.min(day + 1, 7));
    }
  }
  assert.equal(seen.size, 1095);
  // Deliberate review may repeat evidence, never within the first four
  // weeks. Swapping the sides or unrelated codes does not count as variety.
  if (missed) assert.ok(evidence.size / seen.size >= 0.99);
  else assert.equal(evidence.size, 1095);
  assert.equal(topics.size, 22);
});

test("daily: seven rotating topics, no immediate repeat except weakness, and retirement on independent success", () => {
  const week = Array.from({ length: 7 }, (_, i) => newDaily(date(i)));
  for (let i = 0; i < 7; i++) {
    const book = week[i];
    assert.equal(new Set(book.order).size, 3);
    assert.ok(week[(i + 1) % 7].order.every(id => !book.order.includes(id)));
    assert.deepEqual(newDaily(book.day), book);
  }
  assert.deepEqual(new Set(week.flatMap(b => b.order.slice(0, 2))), new Set(skills));
  const weak = week[0].order[0];
  const fromDuty = newDaily(date(1), [], [weak]);
  assert.equal(fromDuty.order[2], weak);
  const first = finish(week[0], [{ hint: true }]);
  const next = newDaily(date(1), first.history);
  assert.equal(next.order[2], weak);
  assert.notDeepEqual(dailyTask(next, 2).a.codes, dailyTask(first, 0).a.codes);
  const cleared = finish(next);
  assert.deepEqual(newDaily(date(3), cleared.history, [weak]).order, week[3].order);
  const expired = newDaily(date(8), first.history);
  assert.equal(expired.history.length, 0);
  assert.deepEqual(expired.order, week[1].order);
});

test("daily: only an unaided decision and both correct pieces earn a point, including after reload", () => {
  const fresh = newDaily(start);
  const one = act(fresh, "a", dailyTask(fresh).a.token);
  assert.strictEqual(act(one, "commit"), one);
  assert.strictEqual(act(one, "pick", ["a"]), one);
  assert.strictEqual(act(one, "b", "Q1234"), one);
  assert.strictEqual(act(one, "next"), one);
  assert.deepEqual(restoreDaily(save(one), start), one);
  const hinted = respond(one, { hint: true });
  assert.equal(dailyScore(hinted), 0);
  assert.strictEqual(act(hinted, "commit"), hinted);
  assert.strictEqual(act(hinted, "pick", "unknown"), hinted);
  assert.deepEqual(restoreDaily(save(hinted), start), hinted);
  const second = respond(act(hinted, "next"), { miss: true });
  assert.equal(dailyScore(second), 0);
  const last = respond(act(second, "next"));
  assert.equal(dailyScore(last), 1);
  assert.deepEqual(restoreDaily(save(last), start), last);
  const done = act(last, "next");
  assert.deepEqual(restoreDaily(save(done), start), done);
  assert.equal(weekOf(start, done.history)[6].score, 1);
  const retry = act(done, "more");
  assert.deepEqual(retry.order.slice(0, 2), done.order.slice(0, 2));
  assert.notDeepEqual(dailyTask(retry).a.codes, dailyTask(done, 0).a.codes);
  const extra = finish(retry);
  assert.equal(dailyScore(extra), 3);
  assert.deepEqual(restoreDaily(save(extra), start), extra);
  assert.deepEqual(extra.history, done.history);
  assert.ok(act(extra, "more").order.every(skill => !extra.order.includes(skill)));
  assert.equal(dailyScore(finish(fresh, [{ wrong: true }])), 2);
});

test("daily: even after 0/3 each bonus round contains a different topic; focused drills still start as requested", () => {
  const mistakes = [{ miss: true }, { wrong: true }, { hint: true }];
  for (const errors of [[], mistakes]) {
    let book = finish(newDaily(start), errors);
    const history = save(book.history);
    const topics = new Set(book.order);
    const seen = new Set();
    for (let n = 0; n < 100; n++) {
      const next = act(book, "more");
      const fresh = next.order.filter(skill => !book.order.includes(skill));
      assert.equal(fresh.length, errors.length ? 1 : 3);
      assert.equal(new Set(next.order).size, 3);
      for (const [i, skill] of next.order.entries()) {
        topics.add(skill);
        const { question, a, b } = dailyTask(next, i);
        seen.add([question, ...[a.codes.join(" "), b.codes.join(" ")].sort()].join(" | "));
      }
      if (n === 6) assert.deepEqual(topics, new Set(skills));
      book = finish(next, errors);
      assert.deepEqual(book.history, history);
    }
    assert.equal(seen.size, 300);
    for (const topic of skills) {
      const chosen = act(book, "practice", topic);
      assert.equal(chosen.order[0], topic);
      assert.ok(chosen.order.some(s => !book.order.includes(s)));
    }
  }
});

test("daily: a partial card can cross midnight, including a calendar boundary; no fabricated missed-day scores", () => {
  for (const [before, after] of [["2026-03-28", "2026-03-29"], ["2026-10-25", "2026-10-26"],
    ["2026-12-31", "2027-01-01"], ["2028-02-29", "2028-03-01"]]) {
    const book = newDaily(before);
    assert.equal(restoreDaily(book, after).day, after);
    const pending = act(book, "hint");
    assert.deepEqual(restoreDaily(save(pending), after), pending);
    assert.equal(act(pending, "date", { day: after }).day, before);
    const complete = finish(pending, [{ wrong: true }, { wrong: true }, { wrong: true }]);
    const rolled = act(complete, "date", { day: after });
    assert.equal(rolled.day, after);
    assert.deepEqual(restoreDaily(save(complete), after), rolled);
    assert.deepEqual(weekOf(after, rolled.history).map(d => d.score), [null, null, null, null, null, 0, null]);
  }
  let book = newDaily(start);
  for (let n = 0; n < 50; n++) book = finish(restoreDaily(save(book), date(n)));
  assert.equal(book.history.length, 7);
  assert.ok(weekOf(date(49), book.history).every(d => d.score === 3));
  assert.deepEqual(restoreDaily(act(newDaily(start), "hint"), date(7)), newDaily(date(7)));
});

test("daily: discard damaged selections, but keep a valid first result and ignore forged scores", () => {
  const book = finish(newDaily(start), [{ miss: true }]);
  const extra = act(book, "more");
  for (const invalid of [{ index: 4 }, { day: "2026-02-30" }, { series: -1 }, { order: ["sky", "sky", "time"] },
    { entries: [null] }, { series: Number.MAX_SAFE_INTEGER }]) {
    const restored = restoreDaily({ ...extra, ...invalid, score: 3 }, start);
    assert.deepEqual(restored, book);
    assert.equal(dailyScore(restored), 2);
  }
  const fake = finish(newDaily(start));
  assert.deepEqual(restoreDaily({ ...fake, history: [...book.history, ...fake.history] }, start), book);
  const corrupt = { ...extra, draft: { ...extra.draft, pick: ["a"] } };
  assert.deepEqual(restoreDaily(corrupt, start), extra);
  assert.deepEqual(restoreDaily({ day: [], history: [false, null, 1] }, start), newDaily(start));
});

test("daily: the topic picker differentiates evidence, verdicts, help, absent attempts and independent success", () => {
  const first = finish(newDaily(start), [{ miss: true }, { wrong: true }, { hint: true }]);
  const topics = topicHistory(first.history);
  assert.deepEqual(topics.map(t => t.skill), skills);
  assert.deepEqual(first.order.map(skill => topics.find(t => t.skill === skill).status), ["evidence", "decision", "hint"]);
  const fresh = topics.filter(t => !t.day);
  assert.equal(fresh.length, 4);
  for (const { skill } of topics) {
    const drill = act(first, "practice", skill);
    assert.equal(drill.order[0], skill);
    assert.deepEqual(topicHistory(finish(drill).history), topics);
  }
  const second = finish(newDaily(date(1), first.history), [{ wrong: true, miss: true }]);
  const week = topicHistory(second.history);
  assert.deepEqual(second.order.map(skill => week.find(t => t.skill === skill).status), ["both", "solo", "solo"]);
  const outdated = { ...first, history: second.history };
  assert.deepEqual(restoreDaily(outdated, date(1)), second);
  assert.deepEqual(topicHistory(newDaily(date(8), second.history).history), skills.map(skill => ({ skill })));
});

test("daily: a chosen topic leads the next three, without altering a past or current grade", () => {
  const yesterday = finish(newDaily(start));
  const book = finish(newDaily(date(1), yesterday.history));
  const topic = yesterday.order[2];
  assert.strictEqual(act(book, "practice", "constructor"), book);
  const practice = act(book, "practice", topic);
  assert.equal(practice.order[0], topic);
  assert.equal(new Set(practice.order).size, 3);
  assert.notDeepEqual(dailyTask(practice).b.codes, dailyTask(yesterday, 2).b.codes);
  assert.strictEqual(act(practice, "practice", book.order[0]), practice);
  assert.deepEqual(restoreDaily(save(practice), date(1)), practice);
  assert.deepEqual(finish(practice, [{ wrong: true }]).history, book.history);
});

test("daily: a denied write keeps the current game in memory until storage recovers", () => {
  const old = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  let saved;
  try {
    const store = { getItem() { return saved; }, setItem() { throw new Error("quota"); } };
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: store });
    const book = act(getDaily(), "hint");
    assert.equal(keepDaily(book), false);
    assert.deepEqual(getDaily(), book);
    store.setItem = (_, value) => { saved = value; };
    assert.equal(keepDaily(book), true);
    assert.deepEqual(getDaily(), book);
  } finally {
    if (old) Object.defineProperty(globalThis, "localStorage", old);
    else delete globalThis.localStorage;
  }
});
