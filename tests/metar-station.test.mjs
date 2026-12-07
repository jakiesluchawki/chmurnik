import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { decodeMetar } from "../src/lib/metar-reader.js";
import { skills, scales, reportFor, readout, readingParts, contrast } from "../src/laboratory/metar/reports.js";
import { angle, positionFor, instrumentIndex, changeIndex } from "../src/laboratory/metar/geometry.js";
import {
  dutyUpdate, newBook, restoreBook, getBook, keepBook, progressBySkill, resultFor, retrySkills, score,
} from "../src/laboratory/metar/duty.js";

const { Round, Summary } = await loadJsx(new URL("../src/laboratory/metar/MetarStation.jsx", import.meta.url),
  ["Round", "Summary"]);
const render = (run, book) => renderToStaticMarkup(createElement(
  run.index < run.order.length ? Round : Summary, { run, book, dispatch() {} },
));
const act = (book, type, value) => dutyUpdate(book, { type, value });
const reload = book => restoreBook(JSON.parse(JSON.stringify(book)));

function respond(book, { help = false, wrongValue = false, wrongToken = false } = {}) {
  const { number, order, index } = book[book.active];
  const report = reportFor(number);
  const id = order[index];
  const { value, token } = report.question[id];
  let next = help ? act(book, "hint") : book;
  next = act(next, "read", wrongValue ? scales[id].values.find(n => n !== value) : value);
  next = act(next, "mark", wrongToken ? report.groups.find(t => t !== token) : token);
  return act(next, "commit");
}

function finish(book, choices = {}) {
  let state = book;
  const { order, index } = state[book.active];
  for (const id of order.slice(index)) {
    const answered = respond(state, choices[id]);
    const next = reload(act(answered, "next"));
    assert.equal(next[state.active].index, state[state.active].index + 1);
    state = next;
  }
  return state;
}

test("synthetic reports decode cleanly; every evidence token and answer exists on the instrument", () => {
  // 14 skies, 12 directions, 24 observation times, 33 speed/peak combinations,
  // 35 pressures and 28 days. Includes wraparound for every sequence.
  const stations = new Set();
  const raw = new Set();
  let previous;
  for (let n = 0; n <= 9240; n++) {
    const report = reportFor(n);
    const data = decodeMetar(report.raw);
    assert.deepEqual(data.unsupported, []);
    assert.deepEqual(data.warnings, []);
    assert.equal(report.raw, "METAR " + report.groups.join(" "));
    assert.equal(report.groups.length, new Set(report.groups).size);
    stations.add(report.station);
    if (n < 400) raw.add(report.raw);
    for (const id of skills) {
      const q = report.question[id];
      assert.ok(report.groups.includes(q.token), q.token);
      assert.ok(scales[id].values.includes(q.value), id + ":" + q.value);
      assert.ok(q.prompt && q.cue && q.why && q.hint);
      const parts = readingParts(id, q);
      assert.equal(parts.join(""), q.token);
      assert.ok(parts[1]);
      assert.equal(contrast({ skill: id, question: q, value: q.value, token: q.token }, report), null);
      if (previous) assert.notEqual(q.value, previous.question[id].value, n + ":" + id);
    }
    const { direction, time, sky, visibility, speed, temperature, pressure } = report.question;
    assert.equal(direction.value, Number(direction.token.slice(0, 3)));
    assert.equal(direction.value % 360, data.wind.from);
    assert.equal(speed.token, direction.token);
    assert.equal(speed.value, speed.prompt.includes("poryw") ? data.wind.gust : data.wind.speed);
    assert.equal(data.wind.unit, "KT");
    assert.equal(pressure.value, Number(pressure.token.slice(1)));
    assert.equal(temperature.value, temperature.prompt.includes("rosy") ? data.dewpoint : data.temperature);
    assert.equal(readingParts("temperature", temperature)[1], temperature.token.split("/")[temperature.prompt.includes("rosy") ? 1 : 0]);
    assert.equal(Number(readingParts("speed", speed)[1]), speed.value);
    assert.equal(readingParts("time", time)[1], data.time.slice(0, 5).replace(":", ""));
    assert.equal(Number(readingParts("direction", direction)[1]), direction.value);
    assert.equal(Number(readingParts("sky", sky)[1]) * 100, sky.value);
    assert.equal(Number(readingParts("pressure", pressure)[1]), pressure.value);
    assert.equal(readout("time", time.value), data.time);
    assert.equal(visibility.value, visibility.token === "9999" ? 10000 : Number(visibility.token));
    assert.equal(sky.value, data.clouds.find(c => ["BKN", "OVC"].includes(c.cover)).height);
    assert.equal(sky.value, Number(sky.token.slice(3)) * 100);
    previous = report;
  }
  assert.equal(stations.size, 6);
  assert.equal(raw.size, 400);
});

test("the correction points to the specific misconception, including selecting a different group", () => {
  function feedback(n, id, value, token) {
    const report = reportFor(n);
    const question = report.question[id];
    return contrast({ skill: id, question, value, token: token ?? question.token }, report);
  }
  assert.match(feedback(0, "direction", 60), /dokąd/);
  assert.match(feedback(0, "speed", 12), /średnia/);
  assert.match(feedback(2, "speed", 26), /poryw/);
  assert.match(feedback(0, "sky", 1200, "FEW012"), /FEW012/);
  assert.match(feedback(2, "visibility", 9999), /10 km/);
  assert.match(feedback(0, "time", 1410), /12 godzin/);
  assert.match(feedback(1, "temperature", 2), /znaku minus/);
  assert.match(feedback(0, "temperature", 14), /temperatura powietrza/);
  assert.match(feedback(1, "temperature", -4), /punkt rosy/);
  assert.match(feedback(0, "pressure", 1011, "EPWA"), /Stacja/);
});

test("instruments map every marked tick back to itself, reject the pivot and respect circular scales", () => {
  for (const id of skills) {
    const { values, circular, vertical } = scales[id];
    const last = values.length - 1;
    const dial = !vertical && id !== "visibility";
    for (const [i, value] of values.entries()) {
      const radians = angle(id, i) * Math.PI / 180;
      const [x, y] = dial ? [100 + 80 * Math.sin(radians), 100 - 80 * Math.cos(radians)] : positionFor(id, i);
      assert.equal(instrumentIndex(id, x, y), i, id + ":" + value);
      assert.ok(!readout(id, value).includes("NaN"));
    }
    if (dial) assert.equal(instrumentIndex(id, 100, 100), null);
    assert.equal(changeIndex(id, -1, 1), 0);
    assert.equal(changeIndex(id, -1, -1), last);
    assert.equal(changeIndex(id, 0, -1), circular ? last : 0);
    assert.equal(changeIndex(id, last, 1), circular ? 0 : last);
  }
  assert.equal(readout("direction", 360), "360°");
  assert.equal(readout("time", 30), "00:30 UTC");
  assert.equal(readout("visibility", 9999), "9999 m");
  assert.equal(readout("visibility", 10000), "≥ 10 km");
  assert.equal(readout("temperature", -3), "−3°C");
});

test("guided play can teach all seven readings without awarding an independent result", () => {
  let book = act(newBook(), "start", "guide");
  for (const skill of skills) {
    const task = reportFor(0).question[skill];
    const opening = render(book.guide, book);
    assert.ok(opening.includes(task.hint));
    assert.ok(!opening.includes(task.why));
    book = reload(respond(book));
    assert.ok(render(book.guide, book).includes(task.why));
    book = reload(act(book, "next"));
  }
  assert.equal(score(book.guide), 0);
  assert.equal(book.best, null);
  assert.equal(book.last, null);
  assert.equal(book.first, null);
  const summary = render(book.guide, book);
  assert.match(summary, /Trafne pary z przewodnikiem: 7 z 7/);
  assert.doesNotMatch(summary, /Naszywka zdobyta/);
});

test("the selection is a pair, not a single lucky tap; drafts, help and feedback persist", () => {
  let book = act(newBook(), "start", "solo");
  const task = reportFor(1).question[book.solo.order[0]];
  const before = render(book.solo, book);
  assert.ok(!before.includes(task.hint));
  assert.ok(!before.includes(task.why));
  assert.doesNotMatch(before, /data-correct|met-solution|data-wrong/);
  for (const [type, value] of [["next"], ["read", -900], ["mark", "QBAD"], ["commit"]]) {
    assert.equal(act(book, type, value), book);
  }
  book = reload(act(act(book, "hint"), "read", task.value));
  assert.equal(act(book, "commit"), book);
  const lobby = act(book, "lobby");
  assert.deepEqual(act(lobby, "start", "solo"), book);
  const guide = act(lobby, "start", "guide");
  assert.deepEqual(act(guide, "start", "solo").solo, book.solo);
  book = reload(act(act(book, "mark", task.token), "commit"));
  assert.equal(book.solo.entries[0].helped, true);
  assert.equal(resultFor(book.solo)[0].right, true);
  assert.equal(score(book.solo), 0);
  assert.match(render(book.solo, book), /Próba z podpowiedzią/);
  for (const type of ["mark", "read", "hint", "commit"]) assert.equal(act(book, type, task.token), book);
  assert.equal(act(book, "next").solo.draft.helped, false);
});

test("one error of each kind and one helped pair lead to three fresh cases, not a replacement score", () => {
  let book = finish(act(newBook(), "start", "solo"), {
    sky: { wrongToken: true }, temperature: { wrongValue: true }, speed: { help: true },
  });
  assert.equal(book.best, 4);
  const original = book.first;
  const rows = resultFor(book.solo);
  assert.ok(rows.find(row => row.skill === "sky").reading);
  assert.ok(!rows.find(row => row.skill === "sky").evidence);
  assert.ok(rows.find(row => row.skill === "temperature").evidence);
  assert.ok(!rows.find(row => row.skill === "temperature").reading);
  assert.deepEqual(new Set(retrySkills(book.solo)), new Set(["sky", "speed", "temperature"]));
  book = reload(act(book, "retry"));
  assert.equal(book.solo.correction, true);
  assert.deepEqual(book.solo.order, retrySkills(original));
  for (const id of book.solo.order) {
    assert.notEqual(reportFor(book.solo.number).question[id].value, reportFor(original.number).question[id].value);
  }
  book = finish(book);
  assert.equal(score(book.solo), 3);
  assert.equal(book.best, 4);
  assert.deepEqual(book.first, original);
  assert.deepEqual(book.last, original);
  assert.doesNotMatch(render(book.solo, book), /Naszywka zdobyta/);
  assert.equal(act(book, "retry"), book);
  book = finish(act(book, "start", "solo"));
  assert.equal(book.best, 7);
  assert.deepEqual(book.first, original);
  assert.equal(book.last.number, 3);
  assert.match(render(book.solo, book), /Naszywka zdobyta/);
  book = finish(act(book, "start", "solo"), { sky: { help: true } });
  assert.equal(score(book.last), 6);
  assert.equal(book.best, 7);
  assert.deepEqual(book.first, original);
});

test("reopening a card cannot restart a completed shift or reveal an unfinished one", () => {
  const active = act(newBook(), "start", "guide");
  const open = act(active, "lobby");
  assert.equal(act(open, "recap", "guide"), open);
  const guide = finish(active);
  const saved = reload(act(guide, "lobby"));
  assert.deepEqual(act(saved, "recap", "guide"), guide);
  assert.equal(act(saved, "recap", "solo"), saved);
  const solo = finish(act(saved, "start", "solo"));
  assert.equal(act(solo, "recap", "guide"), solo);
  const bonus = act(act(solo, "compare"), "signal", { field: "sky", index: 1 });
  const station = reload(act(act(bonus, "summary"), "lobby"));
  const back = act(act(station, "recap", "solo"), "compare");
  assert.deepEqual(back, bonus);
});

test("the progress card follows skills, not their rotated positions, and ignores correction runs", () => {
  const first = finish(act(newBook(), "start", "solo"), { speed: { help: true } });
  const correction = finish(act(first, "retry"));
  assert.deepEqual(progressBySkill(correction), []);
  const last = finish(act(correction, "start", "solo"), { sky: { wrongToken: true } });
  assert.notDeepEqual(last.first.order, last.last.order);
  const progress = progressBySkill(last);
  assert.equal(progress.length, 7);
  for (const { id, first: a, last: b } of progress) {
    assert.equal(a.skill, id);
    assert.equal(b.skill, id);
    assert.equal(a.solo, id !== "speed");
    assert.equal(b.solo, id !== "sky");
  }
  assert.deepEqual(progressBySkill(finish(act(last, "retry"))), progress);
});

test("a full-length correction does not award the badge even at 7/7", () => {
  const failed = finish(act(newBook(), "start", "solo"), Object.fromEntries(skills.map(id => [id, { wrongValue: true }])));
  const retake = finish(act(failed, "retry"));
  assert.notEqual(retake.solo.number, failed.solo.number);
  assert.equal(score(retake.solo), 7);
  assert.equal(retake.best, 0);
  assert.doesNotMatch(render(retake.solo, retake), /Naszywka zdobyta/);
});

test("malformed history cannot fabricate a score, duplicate readings or skip pending steps", () => {
  const book = act(newBook(), "start", "solo");
  for (const data of [null, {}, { serial: -1 }, { serial: Infinity }]) assert.deepEqual(restoreBook(data), newBook());
  for (const changed of [{ index: 8 }, { index: 1 }, { number: 0 }, { number: 2 },
    { order: ["direction", "direction"] }, { order: ["constructor"], correction: true },
    { entries: [{ value: 110, token: "xyz", helped: false }] }, { draft: {} }, { draft: { value: 1 } }]) {
    const recovered = restoreBook({ ...book, solo: { ...book.solo, ...changed }, best: 7 });
    assert.equal(recovered.active, null);
    assert.equal(recovered.solo, null);
    assert.equal(recovered.best, null);
  }
  assert.equal(restoreBook({ ...book, serial: 2 }).solo, null);
  assert.equal(restoreBook({ ...book, first: book.solo }).first, null);
});

test("an unavailable storage area never blocks a subsequent question", t => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    setItem() { throw new Error("quota"); }, getItem() { throw new Error("blocked"); },
  } });
  const fresh = getBook();
  assert.deepEqual(fresh, newBook());
  const book = respond(act(fresh, "start", "solo"));
  assert.equal(keepBook(book), false);
  assert.deepEqual(getBook(), book);
  assert.equal(act(getBook(), "next").solo.index, 1);
});
