import assert from "node:assert/strict";
import test from "node:test";
import { clouds } from "../src/data/clouds.js";
import {
  dailyIndex,
  localDateKey,
  millisecondsUntilNextLocalDay,
  selectDailyCloud,
  selectDailyPractice,
} from "../src/lib/daily-cloud.js";

test("daily cloud selection is stable for a local calendar date", () => {
  const morning = new Date(2026, 5, 26, 7, 10);
  const evening = new Date(2026, 5, 26, 22, 45);
  assert.equal(localDateKey(morning), "2026-06-26");
  assert.equal(dailyIndex(morning, 30), dailyIndex(evening, 30));
});

test("daily cloud selection returns a real image candidate", () => {
  const cloudList = [
    { id: "a", images: [{ id: "a-1", src: "a.jpg" }] },
    { id: "b", images: [{ id: "b-1", src: "b.jpg" }] },
  ];
  const selected = selectDailyCloud(cloudList, new Date(2026, 5, 26));
  assert.ok(selected.cloud.id === "a" || selected.cloud.id === "b");
  assert.match(selected.image.src, /\.jpg$/);
  assert.equal(selected.total, 2);
});

test("daily index declines empty candidate collections", () => {
  assert.equal(dailyIndex(new Date(2026, 5, 26), 0), -1);
  assert.equal(selectDailyCloud([], new Date(2026, 5, 26)), null);
});

test("the next daily refresh follows the local calendar boundary", () => {
  assert.equal(millisecondsUntilNextLocalDay(new Date(2026, 5, 26, 23, 59, 30)), 30_000);
  assert.equal(millisecondsUntilNextLocalDay(new Date(2026, 5, 26, 12, 0, 0)), 43_200_000);
  assert.throws(() => millisecondsUntilNextLocalDay(new Date("invalid")), /Invalid date/);
});

test("Pages rotates all 30 photos and all ten genera in every 30/10 local dates, including DST and leap day", () => {
  const start = new Date(2026, 11, 7);
  assert.equal(selectDailyPractice(clouds, start).image.id, selectDailyCloud(clouds, start).image.id);
  const sequence = Array.from({ length: 950 }, (_, i) => {
    const early = new Date(2026, 1, 1 + i, 0, 0, 1);
    const late = new Date(2026, 1, 1 + i, 23, 59, 59);
    const frame = selectDailyPractice(clouds, early);
    assert.equal(frame.dateKey, localDateKey(early));
    assert.equal(frame.total, 30);
    assert.equal(frame.image, selectDailyPractice(clouds, late).image);
    return frame;
  });
  for (let i = 0; i <= sequence.length - 30; i++) {
    assert.equal(new Set(sequence.slice(i, i + 10).map(f => f.cloud.id)).size, 10);
    assert.equal(new Set(sequence.slice(i, i + 30).map(f => f.image.id)).size, 30);
    assert.notEqual(sequence[i].cloud.level, sequence[i + 1].cloud.level);
  }
});

test("daily practice skips empty groups and uses each frame even with uneven or new genera", () => {
  assert.equal(selectDailyPractice([]), null);
  const sample = [{ code: "Cu", images: ["a"] }, {}, { code: "new", images: ["b", "c"] }];
  const visits = [0, 1, 2].map(n => selectDailyPractice(sample, new Date(2026, 11, n + 7)).image);
  assert.deepEqual(new Set(visits), new Set(["a", "b", "c"]));
});
