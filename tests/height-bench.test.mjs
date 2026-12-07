import test from "node:test";
import assert from "node:assert/strict";
import { pressureLevels } from "../src/data/weather-layers.js";
import {
  coast, dragHeight, elevationY, ground, heightReading, heightScale, levels, wholeSky,
} from "../src/laboratory/height.js";
import { activeTrial, restore, start, update, updateWorkspace } from "../src/laboratory/session.js";
import { trials } from "../src/laboratory/trials.js";

const station = "wysokosc";
const set = (key, value) => ({ type: "set", key, value });
const free = (state, event) => updateWorkspace(state, { type: "free", value: event });
const reload = state => restore(station, JSON.parse(JSON.stringify(state)));

test("six standard pressure levels: distinguish ground contact from below and near ground", () => {
  assert.deepEqual(levels, [1000, 925, 850, 700, 500, 300]);
  const metres = [110, 760, 1460, 3010, 5570, 9160];
  for (const [level, pressure] of levels.entries()) {
    const altitude = metres[level];
    assert.equal(pressureLevels[pressure].altitude, altitude);
    const scale = heightScale({ level });
    assert.ok(scale <= wholeSky && scale >= coast);
    for (let terrain = ground.min; terrain <= ground.max; terrain += ground.step) {
      const reading = heightReading({ level, terrain });
      assert.equal(reading.pressure, pressure);
      assert.equal(reading.agl, altitude - terrain);
      assert.equal(reading.intersectsTerrain, terrain >= altitude);
      assert.equal(reading.nearTerrain, altitude > terrain && altitude - terrain < 300);
      if (terrain === altitude) assert.equal(reading.title, "Równo z gruntem");
      else if (terrain > altitude) assert.equal(reading.title, "Poziom pod terenem");
      else assert.match(reading.title, /nad gruntem/);
      const line = elevationY(altitude, scale);
      const cliff = elevationY(terrain, scale);
      assert.equal(Math.sign(cliff - line), Math.sign(altitude - terrain));
      assert.ok(line > 28 && line < 86 && cliff > 30 && cliff < 86);
      assert.equal(dragHeight("terrain", 0, (elevationY(0, scale) - cliff) / 100, scale), terrain);
    }
    assert.equal(dragHeight("terrain", 0, -2, scale), 0);
    assert.equal(dragHeight("terrain", 0, 2, scale), 2200);
  }
});

test("dragging the balloon follows the displayed coordinates in auto and locked scale, including endpoints", () => {
  for (const auto of [true, false]) {
    const scale = level => auto ? heightScale({ level }) : wholeSky;
    const at = level => elevationY(pressureLevels[levels[level]].altitude, scale(level));
    for (const from of levels.keys()) {
      if (from) assert.ok(at(from) < at(from - 1));
      for (const to of levels.keys()) {
        const delta = (at(from) - at(to)) / 100;
        assert.equal(dragHeight("level", from, delta, scale(from), auto), to);
        assert.equal(heightScale({ level: from }, { level: to }), heightScale({ level: Math.max(from, to) }));
      }
      assert.equal(dragHeight("level", from, 1, scale(from), auto), levels.length - 1);
      assert.equal(dragHeight("level", from, -1, scale(from), auto), 0);
    }
  }
});

test("Windy and Warstwy share free values, not the current prediction, attempts or illustrated examples", () => {
  let book = update(start(station), { type: "answer", value: 1 });
  const first = activeTrial(book);
  book = updateWorkspace(book, { type: "layerId", value: "humidity" });
  book = updateWorkspace(book, { type: "cloudBand", value: "high" });
  book = free(book, set("terrain", 1460));
  book = free(book, { type: "save", value: 0 });
  book = free(book, set("level", 4));
  book = free(book, { type: "save", value: 1 });
  book = reload(book);
  assert.deepEqual(book.reader, { layerId: "humidity", cloudBand: "high" });
  assert.deepEqual(book.free, { terrain: 1460, level: 4 });
  assert.deepEqual(book.samples[0], { terrain: 1460, level: 2 });
  assert.deepEqual(activeTrial(book), first);
  assert.equal(free(book, { type: "mode", value: "test" }), book);
  assert.equal(free(book, { type: "observe" }), book);
  assert.deepEqual(free(book, { type: "restore", value: 0 }).free, book.samples[0]);
  assert.deepEqual(free(book, { type: "reset" }).free, start(station).free);
  for (const [key, value] of [["terrain", 50.1], ["terrain", -10], ["terrain", 2201],
    ["terrain", "50"], ["terrain", 125], ["level", -1], ["level", 850], ["level", 6]]) {
    assert.equal(free(book, set(key, value)), book);
  }
  const bad = reload({ ...book, free: { terrain: 20, level: null }, reader: { layerId: "constructor", cloudBand: "__proto__" } });
  assert.deepEqual(bad.free, start(station).free);
  assert.deepEqual(bad.reader, start(station).reader);
  assert.deepEqual(activeTrial(bad), first);
});

test("guided targets land below and exactly on the cliff; independent tasks use other elevations", () => {
  const { guide, test } = trials[station];
  assert.deepEqual(guide.map(task => heightReading(task.after).agl), [-340, 0]);
  assert.equal(test[0].answers[test[0].correct], (3010 - 1280) + " m");
  assert.notEqual(pressureLevels[925].altitude, 800);
  assert.ok(test[1].setup.includes("800 m"));
  assert.equal(test[1].answers[test[1].correct], "Tylko w dolinie");
});
