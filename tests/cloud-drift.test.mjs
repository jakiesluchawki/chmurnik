import assert from "node:assert/strict";
import test from "node:test";
import { describeDrift, driftAt, editDrift, restoreDrift } from "../src/laboratory/drift.js";
import { layerSources, layersHeadings } from "../src/data/layers-copy.js";
import { sources } from "../src/data/sources.js";

test("the compass reads north at the top and snaps every point to the nearest sector", () => {
  for (const [width, height] of [[266, 266], [480, 480], [510, 386]]) {
    for (let angle = -360; angle <= 360; angle++) {
      const rad = angle * Math.PI / 180;
      const picked = driftAt((0.5 + 0.41 * Math.sin(rad)) * width, (0.5 - 0.41 * Math.cos(rad)) * height, width, height);
      const expected = Math.floor(((angle + 360 + 22.5) % 360) / 45) * 45;
      assert.equal(picked, expected, angle + " degrees");
    }
    assert.equal(driftAt(width / 2, height / 2, width, height), null);
    assert.equal(driftAt(width * 0.48, height * 0.56, width, height), null);
  }
  for (const invalid of [NaN, null, "", Infinity, {}]) assert.equal(driftAt(invalid, 5, 100, 100), null);
  assert.equal(driftAt(0, 0, 0, 0), null);
});

test("readouts name the wind origin, never the arrow destination, in idiomatic Polish", () => {
  const expected = [
    ["N", "S", "na północ", "z południa"],
    ["NE", "SW", "na północny wschód", "z południowego zachodu"],
    ["E", "W", "na wschód", "z zachodu"],
    ["SE", "NW", "na południowy wschód", "z północnego zachodu"],
    ["S", "N", "na południe", "z północy"],
    ["SW", "NE", "na południowy zachód", "z północnego wschodu"],
    ["W", "E", "na zachód", "ze wschodu"],
    ["NW", "SE", "na północny zachód", "z południowego wschodu"],
  ];
  expected.forEach(([towardLabel, fromLabel, cloud, wind], i) => {
    assert.deepEqual(describeDrift(i * 45), { towardLabel, fromLabel, cloud, wind });
  });
});

test("each cloud level keeps its own example; reverse twice restores it and invalid storage cannot invent a bearing", () => {
  const initial = restoreDrift(null);
  let current = initial;
  for (let i = 0; i < 3; i++) {
    current = editDrift(current, { type: "level", value: i });
    for (let motion = 0; motion < 360; motion += 45) {
      const before = current;
      current = editDrift(before, { type: "set", value: motion });
      assert.deepEqual(current.motions, before.motions.map((item, index) => i === index ? motion : item));
      const reversed = editDrift(current, { type: "reverse" });
      assert.equal(reversed.motions[i], (motion + 180) % 360);
      assert.deepEqual(editDrift(reversed, { type: "reverse" }), current);
      assert.deepEqual(restoreDrift(JSON.parse(JSON.stringify(current))), current);
    }
  }
  assert.deepEqual(current.motions, [315, 315, 315]);
  assert.deepEqual(editDrift(current, { type: "reset" }), initial);
  for (const value of [-1, 3.5, 361, "45", NaN, 360, null]) {
    assert.equal(editDrift(current, { type: "set", value }), current);
    assert.equal(editDrift(current, { type: "level", value }), current);
    assert.deepEqual(restoreDrift({ active: value, motions: [value, value, value] }), initial);
  }
  assert.deepEqual(restoreDrift({ active: 2, motions: [0, "90", 270, 180] }), { active: 2, motions: [0, 90, 270] });
});

test("each layer opens relevant references instead of the decoder bibliography", () => {
  assert.deepEqual(Object.keys(layerSources).sort(), Object.keys(layersHeadings).sort());
  for (const [tab, ids] of Object.entries(layerSources)) {
    assert.ok(ids.length > 0);
    assert.equal(new Set(ids).size, ids.length);
    ids.forEach(id => assert.ok(sources[id]?.url?.startsWith("https://")));
    if (tab !== "decoder") assert.ok(!ids.includes("windyOverlays"));
  }
  for (const [tab, id] of Object.entries({
    decoder: "windyOverlays", lab: "ecmwfModelLevels", wind: "wmoCloudMotion",
    metar: "awcCodes", sounding: "nwsRadiosonde", hazards: "faaWeather",
  })) assert.ok(layerSources[tab].includes(id));
});
