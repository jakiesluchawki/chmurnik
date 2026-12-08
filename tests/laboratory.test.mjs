import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { learningModules } from "../src/data/learning.js";
import { lessons } from "../src/data/lessons.js";
import { stations, metarStation, stationFor, stationHref, chapterExperiment } from "../src/laboratory/catalog.js";
import {
  defaults, validInputs, visibleKeys, sameScene, settingsLabel, observe, rainbow, rainTrail, winter,
  moonRing, phaseAt, cloudBase, fallSeconds, fallSpeed,
} from "../src/laboratory/model.js";
import { activeTrial, start, saveSession, loadSession, sessionKey, restore, update } from "../src/laboratory/session.js";
import { trials } from "../src/laboratory/trials.js";
import { notebook } from "../src/laboratory/notebook.js";
import {
  validVariant, readVariants, writeVariants, controlDisplay, variantResult,
} from "../weather-preview/learning/variants.mjs";

const { Exercise } = await loadJsx(new URL("../src/laboratory/Laboratory.jsx", import.meta.url), ["Exercise"]);
const render = state => renderToStaticMarkup(createElement(Exercise, {
  state, dispatch() {}, reduced: true, next: stations[1],
}));
const act = (state, type, value, key) => update(state, { type, value, key });
const reload = state => restore(state.id, JSON.parse(JSON.stringify(state)));

test("laboratory links cover the nine lessons, ignore unknown suffixes and have public sources", () => {
  const links = [...stations, metarStation];
  assert.deepEqual(new Set(links.flatMap(s => s.lessons)), new Set(learningModules.map(m => m.id)));
  for (const station of links) {
    assert.equal(stationFor(station.id), station);
    assert.equal(stationHref(station, "__proto__"), "#/laboratorium/" + station.id);
    for (const lesson of station.lessons) {
      assert.equal(stationHref(station, lesson), "#/laboratorium/" + station.id + "/" + lesson);
    }
    if (station === metarStation) continue;
    const { sources, rule, limits, example } = notebook[station.id];
    assert.ok(rule && limits && example && sources.length >= 2);
    for (const [label, href] of sources) {
      assert.ok(label);
      assert.equal(new URL(href).protocol, "https:");
    }
  }
  assert.equal(stationFor("constructor"), undefined);
});

test("chapter shortcuts use real illustrations, approved routes and neutral captions", async () => {
  const images = await readdir(new URL("../src/laboratory/art/", import.meta.url));
  const found = new Set();
  for (const { id } of learningModules) {
    const links = lessons[id].chapters.map(({ number }) => chapterExperiment(id, number)).filter(Boolean);
    assert.ok(links.length, id);
    for (const { href, title, art } of links) {
      assert.equal(found.has(href), false, href);
      found.add(href);
      assert.ok(images.includes("lab-" + art + ".webp"), art);
      if (href === "#/laboratorium/metar/pulap") {
        assert.equal(id, "lotnictwo");
        assert.equal(title, "O jedną ósmą");
      } else {
        const station = stationFor(href.split("/")[2]);
        assert.equal(href, stationHref(station, id));
        assert.equal(title, station.title);
      }
    }
  }
  assert.equal(found.size, 11);
  assert.equal(chapterExperiment("wiatr", "05").href, "#/laboratorium/virga/wiatr");
  assert.equal(chapterExperiment("wiatr", "03"), null);
  assert.equal(chapterExperiment("__proto__", "05"), null);
});

test("original, distinct WebP artwork stays inside the lightweight illustration budget", async () => {
  const dir = new URL("../src/laboratory/art/", import.meta.url);
  const names = (await readdir(dir)).filter(name => name.endsWith(".webp"));
  const expected = ["hero", "naszywka", "stacja", "lotnisko", "lekcje", "tropiciel", "pulap", "stempel", "notes", "maszyna",
    ...stations.flatMap(({ id }) => id === "wysokosc" ? [id, "balon", "klif", "morze"] : [id, id + "-scene"])];
  assert.deepEqual(new Set(names), new Set(expected.map(name => "lab-" + name + ".webp")));
  const art = new Set();
  let total = 0;
  for (const label of expected) {
    const name = "lab-" + label + ".webp";
    assert.ok(names.includes(name), name);
    const file = await readFile(new URL(name, dir));
    assert.equal(file.toString("ascii", 8, 12), "WEBP");
    assert.ok(file.length < 280000, name + " " + file.length);
    art.add(file.toString("base64"));
    if (label === "notes") assert.ok(file.length < 45000, "Journal illustration");
    else total += file.length;
  }
  assert.equal(art.size, expected.length);
  assert.ok(total < 1470000, String(total));
});

test("rainbow: horizon crossings, dry sky and a secondary arc above a hidden primary", () => {
  for (let sun = 0; sun <= 60; sun++) {
    const sky = rainbow({ sun, rain: 1, second: 1 });
    assert.equal(sky.primary, 42 - sun);
    assert.equal(sky.secondary, 54 - sun);
    assert.equal(rainbow({ sun, rain: 1, second: 0 }).secondary, null);
    const dry = rainbow({ sun, rain: 0, second: 1 });
    assert.equal(dry.primary, null);
    assert.equal(dry.secondary, null);
  }
  assert.match(rainbow({ sun: 42, rain: 1 }).title, /na horyzoncie/);
  assert.match(rainbow({ sun: 43, rain: 1, second: 1 }).detail, /11° nad/);
});

test("virga: wind changes drift only, and the final evaporating drop is not surface rain", () => {
  assert.equal(fallSeconds, 120);
  for (let life = 20; life <= 200; life += 5) {
    for (let wind = -4; wind <= 4; wind++) {
      const trail = rainTrail({ life, wind });
      assert.equal(trail.height, Math.max(0, cloudBase - fallSpeed * life));
      assert.equal(trail.time, Math.min(120, life));
      assert.equal(trail.drift, wind * trail.time);
      assert.equal(trail.reaches, life > 120);
    }
  }
  assert.match(rainTrail({ life: 120, wind: 0 }).title, /Na granicy/);
});

test("winter profiles distinguish ice before landing from freezing on contact", () => {
  for (const [middle, bottom, type, phases] of [
    [0, 0, "rain", ["snow", "water"]], [1, 0, "rain", ["snow", "water"]],
    [0, 1, "snow", ["snow"]], [0, 2, "snow", ["snow"]],
    [1, 1, "freezing", ["snow", "water", "cold", "glaze"]],
    [1, 2, "pellets", ["snow", "water", "ice"]],
  ]) {
    const profile = winter({ middle, bottom });
    assert.equal(profile.type, type);
    const samples = Array.from({ length: 101 }, (_, i) => phaseAt(profile, i / 100));
    assert.deepEqual([...new Set(samples)], phases);
    assert.ok(!samples.slice(0, 100).includes("glaze"));
  }
});

test("moon: smaller droplets produce a larger corona, not a rescaled ice halo", () => {
  let previous = 3;
  for (let size = 1; size <= 7; size++) {
    const { radius } = moonRing({ medium: 2, size });
    assert.ok(radius > 0 && radius < previous && 2 * radius <= 5);
    previous = radius;
    assert.equal(moonRing({ medium: 1, size }).radius, 22);
    assert.equal(moonRing({ medium: 0, size }).radius, null);
  }
  assert.deepEqual(visibleKeys("halo", defaults.halo), ["medium"]);
  assert.deepEqual(visibleKeys("tecza", { rain: 0 }), ["sun", "rain"]);
});

for (const { id } of stations) {
  for (const mode of ["guide", "test"]) {
    test(id + ": " + mode + " locks prediction and reason, hides solutions, survives reload and retries", () => {
      let state = act(start(id), "mode", mode);
      assert.equal(trials[id][mode].length, 2);
      for (const [i, task] of trials[id][mode].entries()) {
        assert.equal(activeTrial(state).index, i);
        assert.equal(activeTrial(state).phase, "predict");
        assert.ok(task.answers[task.correct] && task.reasons[task.reason]);
        assert.equal(new Set(task.answers).size, task.answers.length);
        const initial = render(state);
        assert.ok(initial.includes(task.question));
        assert.ok(!initial.includes(task.why));
        assert.ok(!initial.includes(task.reasons[task.reason]));
        if (mode === "test") {
          assert.doesNotMatch(initial, /lab-canvas|lab-feedback|type="range"|data-correct/);
          assert.ok(!trials[id].guide.some(guide => guide.setup === task.setup));
        }
        for (const [type, value] of [["answer", -1], ["answer", task.answers.length],
          ["answer", null], ["reason", 0], ["move", 1], ["set", task.target], ["observe"]]) {
          assert.equal(act(state, type, value, task.key), state);
        }
        const wrong = (task.correct + 1) % task.answers.length;
        state = reload(act(state, "answer", wrong));
        assert.equal(activeTrial(state).first.answer, wrong);
        assert.equal(act(state, "answer", task.correct), state);
        if (mode === "guide") {
          assert.deepEqual(activeTrial(state).input, task.before);
          assert.equal(activeTrial(state).phase, "change");
          assert.equal(act(state, "observe"), state);
          assert.equal(act(state, "reason", task.reason), state);
          assert.equal(act(state, "set", task.target, "wrong"), state);
          assert.equal(act(state, "set", 1e5, task.key), state);
          state = reload(act(state, "set", task.target, task.key));
          assert.deepEqual(activeTrial(state).input, task.after);
          assert.notDeepEqual(observe(id, task.before), observe(id, task.after));
          state = reload(act(state, "observe"));
        }
        assert.equal(activeTrial(state).phase, "reason");
        const reasoning = render(state);
        assert.ok(!reasoning.includes(task.why));
        assert.ok(reasoning.includes(task.reasons[task.reason]));
        assert.doesNotMatch(reasoning, /lab-feedback|data-correct/);
        state = reload(act(state, "help"));
        const done = reload(act(state, "reason", task.reason));
        const first = activeTrial(done).first;
        assert.equal(first.answerHelped, false);
        assert.equal(first.helped, true);
        assert.equal(first.reason, task.reason);
        assert.equal(activeTrial(done).phase, "complete");
        assert.ok(render(done).includes(task.why));
        assert.equal(act(done, "reason", 0), done);
        state = reload(act(done, "repeat"));
        assert.equal(activeTrial(state).phase, "predict");
        assert.equal(activeTrial(state).repeated, true);
        state = act(act(state, "help"), "answer", task.correct);
        if (mode === "guide") state = act(act(state, "set", task.target, task.key), "observe");
        state = reload(act(state, "reason", task.reason));
        assert.deepEqual(activeTrial(state).first, first);
        assert.equal(activeTrial(state).attempt.answerHelped, true);
        assert.equal(activeTrial(state).attempt.answer, task.correct);
        assert.match(render(state), /Pierwsza próba/);
        if (!i) state = reload(act(state, "move", 1));
      }
    });
  }

  test(id + ": snapshots restore independently of assessment and concealed inputs", () => {
    const task = trials[id].guide[0];
    let state = act(start(id), "mode", "free");
    assert.equal(activeTrial(state), null);
    for (const [key, value] of Object.entries(task.before)) state = act(state, "set", value, key);
    state = act(state, "save", 0);
    assert.equal(act(state, "save", 1), state);
    assert.equal(act(state, "set", -1e5, task.key), state);
    state = reload(act(act(state, "set", task.target, task.key), "save", 1));
    assert.deepEqual(state.samples, [task.before, task.after]);
    assert.equal(act(state, "save", 0), state);
    assert.deepEqual(act(state, "restore", 0).free, task.before);
    assert.deepEqual(act(state, "restore", 1).free, task.after);
    assert.ok(settingsLabel(id, state.free));
    assert.deepEqual(act(state, "reset").free, defaults[id]);
    state = act(state, "mode", "test");
    assert.equal(activeTrial(state).attempt.helped, false);
    state = act(act(state, "mode", "free"), "mode", "test");
    assert.equal(activeTrial(state).attempt.helped, true);
  });
}

test("invalid saved input cannot produce a fabricated result or crash the controller", () => {
  const input = { ...defaults.virga, life: 21 };
  assert.ok(!validInputs("virga", input));
  assert.ok(!validInputs("virga", { ...defaults.virga, wind: "2" }));
  assert.throws(() => observe("virga", input), TypeError);
  const state = start("virga");
  state.guide.steps[0].current.reason = 0;
  state.guide.index = -12;
  state.samples[1] = input;
  state.free = null;
  assert.deepEqual(reload(state), start("virga"));
  assert.deepEqual(restore("tecza", state), start("tecza"));
  assert.ok(sameScene("halo", defaults.halo, { medium: 1, size: 7 }));
  assert.ok(!sameScene("halo", defaults.halo, { medium: 2, size: 3 }));
});

test("private storage blocked: use session memory and clear the fallback when saving succeeds", t => {
  const state = act(start("opad"), "pause");
  const saved = new Map();
  let blocked = true;
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: key => saved.get(key),
    setItem(key, value) { if (blocked) throw new Error("quota"); saved.set(key, value); },
  } });
  assert.equal(saveSession(state), false);
  assert.deepEqual(loadSession("opad"), state);
  blocked = false;
  assert.equal(saveSession(state), true);
  assert.deepEqual(loadSession("opad"), state);
  saved.set(sessionKey("opad"), "{");
  assert.deepEqual(loadSession("opad"), start("opad"));
});

test("older workshops: validate both variants against their own controls, keep physical units", () => {
  const fields = [{ key: "base", min: 1, max: 30, step: 1 }, { key: "cover", options: [["BKN", "Broken"]] }];
  const a = { base: 11, cover: "BKN" };
  const b = { base: 27, cover: "BKN" };
  assert.equal(validVariant(fields, b, a), true);
  for (const base of ["11", 0, 11.5, 50, null, { toString: 3 }]) {
    assert.equal(validVariant(fields, { ...a, base }, a), false);
  }
  assert.equal(validVariant(fields, { ...a, cover: "OVC" }, a), false);
  assert.equal(controlDisplay(fields[0], a.base), "1100 ft AGL");
  assert.equal(controlDisplay({ key: "hour" }, 14), "14:00 UTC");
  assert.match(variantResult("metar", { product: "taf", hour: 14 }), /\S/);
  writeVariants("metar", [a, b]);
  assert.deepEqual(readVariants("metar", fields, a), [a, b]);
  assert.deepEqual(readVariants("chmura", fields, a), [null, null]);
});
