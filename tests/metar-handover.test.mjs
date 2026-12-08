import test from "node:test";
import assert from "node:assert/strict";
import { decodeMetar } from "../src/lib/metar-reader.js";
import { dutyUpdate, newBook, restoreBook, score } from "../src/laboratory/metar/duty.js";
import { reportFor } from "../src/laboratory/metar/reports.js";
import { handoverFor, handoverScore } from "../src/laboratory/metar/handover.js";

function complete(mode, mistake = false) {
  let book = dutyUpdate(newBook(), { type: "start", value: mode });
  const { question } = reportFor(book[mode].number, book[mode].deck, book[mode].lesson);
  for (const id of book[mode].order) {
    const { token, value } = question[id];
    if (mistake && id === "speed") book = dutyUpdate(book, { type: "hint" });
    book = dutyUpdate(book, { type: "read", value });
    book = dutyUpdate(book, { type: "mark", value: token });
    book = dutyUpdate(book, { type: "commit" });
    book = dutyUpdate(book, { type: "next" });
  }
  return book;
}
const reload = book => restoreBook(JSON.parse(JSON.stringify(book)));

test("Excerpts use valid report codes and the same station thirty minutes later, even past midnight", () => {
  const cases = { visibility: new Set(), sky: new Set() };
  const time = stamp => +stamp.slice(0, 2) * 1440 + +stamp.slice(2, 4) * 60 + +stamp.slice(4, 6);
  let rollover = false;
  for (let n = 0; n < 9240; n++) {
    const { station, frames: [a, b], answer } = handoverFor(n);
    const original = reportFor(n);
    assert.equal(station, original.station);
    assert.deepEqual([a.stamp, a.code, a.ceiling], ["time", "visibility", "sky"].map(k => original.question[k].token));
    assert.deepEqual(a.clouds, original.decoded.clouds.map(row => row.code));
    assert.match(b.stamp, /^(0[1-9]|[12]\d)([01]\d|2[0-3])(00|30)Z$/);
    rollover ||= b.stamp.slice(2) === "0000Z";
    assert.equal(time(b.stamp) - time(a.stamp), 30);
    const decoded = decodeMetar(["METAR", station, b.stamp, "09008KT", b.code, ...b.clouds, "10/08", "Q1012"].join(" "));
    assert.deepEqual(decoded.unsupported, []);
    assert.deepEqual(decoded.warnings, []);
    assert.equal(decoded.visibility.meters, b.visibility);
    assert.equal(decoded.ceiling.height, b.sky);
    assert.ok(decoded.clouds[0].height < b.sky);
    assert.ok(b.sky >= 500 && b.sky <= 5000);
    assert.equal(b.visibility % (b.visibility >= 5000 ? 1000 : 100), 0);
    assert.equal(decoded.clouds[1].code, b.ceiling);
    assert.equal(answer.sky, a.sky === b.sky ? 2 : Number(a.sky < b.sky));
    assert.equal(answer.visibility, a.code === "9999" && b.code === "9999" ? 2 : Number(a.visibility < b.visibility));
    for (const key of Object.keys(cases)) cases[key].add(answer[key]);
  }
  assert.ok(rollover);
  assert.deepEqual(cases.visibility, new Set([0, 1, 2]));
  assert.deepEqual(cases.sky, new Set([0, 1, 2]));
});

test("the extended deck handover uses the original sky even after the fourteenth shift", () => {
  // The handover offsets have period 9, weather 52.
  for (let n = 1; n <= 9 * 52; n++) {
    const [a, b] = handoverFor(n, 2).frames;
    const current = reportFor(n, 2).question;
    assert.equal(a.sky, current.sky.value);
    assert.equal(a.visibility, current.visibility.value);
    assert.equal(a.ceiling, current.sky.token);
    assert.ok(b.sky >= 500 && b.sky <= 5000 && (b.visibility !== a.visibility || b.code === "9999"));
    assert.equal(b.visibility % (b.visibility >= 5000 ? 1000 : 100), 0);
  }
});

test("Comparing the same 9999 threshold is inconclusive, not proof of constant visibility", () => {
  const { frames, answer } = handoverFor(2);
  assert.deepEqual(frames.map(f => f.code), ["9999", "9999"]);
  assert.deepEqual(answer, { visibility: 2, sky: 2 });
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      const pair = { visibility: i, sky: j, submitted: false };
      assert.equal(handoverScore(pair, answer), null);
      assert.equal(handoverScore({ ...pair, submitted: true }, answer), Number(i === 2) + Number(j === 2));
    }
  }
});

test("Bonus is optional, persisted separately, sealed once, and never modifies a duty score", () => {
  for (const mode of ["guide", "solo"]) {
    const book = complete(mode);
    const { answer } = handoverFor(book[mode].number);
    let current = dutyUpdate(book, { type: "compare" });
    const signal = (field, index) => dutyUpdate(current, { type: "signal", value: { field, index } });
    assert.equal(signal("visibility", 12), current);
    assert.equal(signal("other", 0), current);
    current = reload(signal("visibility", answer.visibility));
    assert.equal(dutyUpdate(current, { type: "seal" }), current);
    current = reload(dutyUpdate(current, { type: "summary" }));
    assert.equal(current[mode].handover.open, false);
    current = dutyUpdate(current, { type: "compare" });
    current = signal("sky", (answer.sky + 1) % 3);
    current = reload(dutyUpdate(current, { type: "seal" }));
    assert.equal(handoverScore(current[mode].handover, answer), 1);
    assert.equal(signal("sky", answer.sky), current);
    assert.equal(score(current[mode]), score(book[mode]));
    current[mode].handover.sky = null;
    assert.deepEqual(reload(current), book);
  }
});

test("No bonus during active play or after a short corrective series", () => {
  let book = dutyUpdate(complete("solo", true), { type: "retry" });
  assert.equal(dutyUpdate(book, { type: "compare" }), book);
  const { token, value } = reportFor(book.serial).question.speed;
  book = dutyUpdate(book, { type: "mark", value: token });
  book = dutyUpdate(book, { type: "read", value });
  book = dutyUpdate(book, { type: "commit" });
  book = dutyUpdate(book, { type: "next" });
  assert.equal(book.solo.index, book.solo.order.length);
  assert.equal(dutyUpdate(book, { type: "compare" }), book);
});

test("A correction keeps the last full card and its separate, unfinished bonus accessible", () => {
  const start = complete("solo", true);
  const send = (book, type, value) => reload(dutyUpdate(book, { type, value }));
  const answer = handoverFor(start.solo.number).answer;
  let book = send(start, "compare");
  book = send(book, "signal", { field: "sky", index: answer.sky });
  book = send(book, "summary");
  const saved = book.solo;
  book = send(book, "retry");
  assert.deepEqual(book.last, saved);
  assert.equal(dutyUpdate(book, { type: "recap", value: "last" }), book);
  assert.equal(reload({ ...book, active: "last" }).active, null);
  const { token, value } = reportFor(book.serial).question.speed;
  book = send(book, "read", value);
  book = send(book, "mark", token);
  book = send(send(book, "commit"), "next");
  const corrected = book.solo;
  book = send(book, "recap", "last");
  assert.equal(book.active, "last");
  assert.deepEqual(book.last, saved);
  book = send(book, "compare");
  assert.equal(book.last.handover.sky, answer.sky);
  book = send(book, "signal", { field: "visibility", index: answer.visibility });
  book = send(book, "seal");
  assert.equal(handoverScore(book.last.handover, answer), 2);
  assert.equal(dutyUpdate(book, { type: "retry" }), book);
  book = send(book, "summary");
  const checks = send(book, "recap", "solo");
  assert.equal(checks.active, "solo");
  assert.deepEqual(checks.solo, corrected);
  assert.deepEqual(checks.first, start.first);
  assert.deepEqual(checks.best, start.best);
  assert.equal(score(checks.last), score(start.last));
  assert.deepEqual(send(send(checks, "lobby"), "recap", "last"), book);
});
