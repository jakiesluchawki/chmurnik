import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { link, root, screens, views, selection, readPicks, savePicks, summary } from "./cases.js";
import { candidates, message, original, probabilities, proposal, result } from "./fixture.js";
import { caseFor, newCases, caseUpdate, assess } from "../src/laboratory/metar/detective.js";
import { defaults } from "../src/laboratory/model.js";
import { heightReading } from "../src/laboratory/height.js";
import { plateFor } from "../src/sky-atlas/plates.js";
import { studyPlate } from "../src/sky-atlas/cechy/studies.js";

test("all 16 links reopen the selected task and never compare Przed to itself", () => {
  assert.equal(Object.keys(screens).length * Object.keys(views).length, 16);
  for (const [id, screen] of Object.entries(screens)) {
    assert.equal(selection(id, "").view, screen.first);
    for (const view of Object.keys(views)) {
      for (const split of [true, false]) {
        const url = new URL(link(id, view, split), "https://example.org/");
        assert.equal(url.pathname, root + id + "/");
        assert.deepEqual(selection(id, url.search), { view, panel: null, compare: split && view !== "przed" });
        assert.equal(selection(id, "?panel=" + view).panel, view);
      }
    }
    assert.deepEqual(selection(id, "?widok=constructor&panel=__proto__"), {
      view: screen.first, panel: null, compare: true,
    });
  }
});

test("only explicit comparisons survive a same-tab reload; blocked storage is optional", t => {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  const values = new Map();
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: storage });
  t.after(() => {
    if (descriptor) Object.defineProperty(globalThis, "sessionStorage", descriptor);
    else delete globalThis.sessionStorage;
  });
  assert.deepEqual(readPicks(), {});
  assert.equal(values.size, 0);
  assert(savePicks({ atlas: "album", balon: "remis", metar: "toString", other: "kroki" }));
  assert.deepEqual([...values.keys()], ["proby.chmurnik.picks.v1"]);
  assert.deepEqual(readPicks(), { atlas: "album", balon: "remis" });
  assert.equal(summary(readPicks()), "Atlas chmur: Album\nBalon i klif: Bez różnicy");
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, get() { throw Error("blocked"); } });
  assert.deepEqual(readPicks(), {});
  assert.equal(savePicks({ atlas: "przed" }), false);
});

test("the demonstration stays tied to the first existing test region, not a new inference", async () => {
  const file = await readFile(new URL("../src/lib/native-cloud-recognizer.js", import.meta.url), "utf8");
  const saved = file.match(/const QA_PROBABILITIES = (\[.*?\]);/);
  assert.deepEqual(probabilities, JSON.parse(saved[1]));
  const bounds = file.match(/id: "qa-area-1", bounds: \{ x: ([.\d]+), y: ([.\d]+), width: ([.\d]+), height: ([.\d]+)/);
  assert.deepEqual(Object.values(proposal), bounds.slice(1).map(Number));
  assert.equal(result.modelVersion, "qa-fixture");
  assert.equal(message.kind, "ambiguous");
  assert.deepEqual(candidates.map(c => c.id), ["cumulus", "cumulonimbus"]);
  assert.equal(original.id, "cumulus-golden-meadows");
  assert(original.page && original.license && original.author);
});

test("the matched anvil, its two cues and the classroom atmosphere match the originals", () => {
  const example = studyPlate(plateFor("incus"));
  assert.equal(example.photo.id, "cumulonimbus-incus-krakow");
  assert.deepEqual(example.clues.map(c => c.title), ["Kowadło", "Ciemna podstawa"]);
  assert(example.photo.width > 0 && example.photo.height > 0 && example.photo.license);
  const input = defaults.wysokosc;
  assert.equal(heightReading(input).pressure, 850);
  assert.equal(heightReading(input).agl, 1160);
  assert.equal(heightReading({ ...input, terrain: 1800 }).agl, -340);
});

test("the same three training reports support correct and incorrect corrections", () => {
  const first = caseFor(0);
  assert.equal(first.station, "EPKT");
  assert.deepEqual([first.fault.given, first.fault.answer], ["4500", "6000"]);
  let state = newCases();
  for (let i = 0; i < 3; i++) {
    const puzzle = caseFor(i);
    const note = i === 1 ? puzzle.notes.find(n => n !== puzzle.fault) : puzzle.fault;
    state = caseUpdate(state, { type: "mark", value: note.given });
    assert.equal(caseUpdate(state, { type: "commit" }), state);
    state = caseUpdate(state, { type: "replace", value: i === 1 ? note.options[0] : note.answer });
    state = caseUpdate(state, { type: "commit" });
    assert.equal(assess(puzzle, state.entries[i]).fixed, i !== 1);
    state = caseUpdate(state, { type: "next" });
  }
  assert.equal(caseUpdate(state, { type: "again" }).series, 1);
});
