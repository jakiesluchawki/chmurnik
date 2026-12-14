import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
import { clouds } from "../src/data/clouds.js";
import { learningModules } from "../src/data/learning.js";
import { lessons } from "../src/data/lessons.js";
import { studyPlan } from "../src/laboratory/study-path.js";
import { plates } from "../src/sky-atlas/plates.js";
import { fieldExample } from "../src/sky-atlas/observations.js";
import { illustratedTerms } from "../src/sky-atlas/cechy/studies.js";
import { answeredFrames, completed, inspected, judge, nextTrip, restoreJournal, revisitFrame, revise, submit, summarize, tripState } from "../pages-proby/teren/notes.js";
import { journeys, tripFor, tripForPlate } from "./journeys.js";
import { fragments, selectedFragment } from "../pages-proby/teren/fragments.js";
import { readSketchbook, recordSketchbook } from "./sketchbook.js";
import { recognitionSeries } from "../src/lib/recognition.js";
import { selectDailyPractice } from "../src/lib/daily-cloud.js";
import { galleryFeatures, photoClues } from "../src/laboratory/photo-clues.js";
import { newBook, dutyUpdate } from "../src/laboratory/metar/duty.js";
import { dutyAction, experimentStep, startWithPhoto } from "./practice.js";
import { activeTrial, start, update } from "../src/laboratory/session.js";
import { stations } from "../src/laboratory/catalog.js";
import { chapterLink, exercises, findMaterials, games, looks, readLink, tripReading, workshops } from "./catalog.js";

test("the five expeditions cover every genus, in a consistent navigation order", () => {
  assert.deepEqual(journeys.map(t => t.id), ["przelecz", "jezioro", "zatoka", "dolina", "miasto"]);
  const all = journeys.flatMap(t => t.sheets.map(s => s.plate.cloudId));
  assert.deepEqual(all.sort(), clouds.map(c => c.id).sort());
  for (const [i, trip] of journeys.entries()) {
    assert.equal(trip.index, i);
    assert.equal(tripFor(trip.id), trip);
    assert.equal(nextTrip(trip, {}, journeys), journeys[(i + 1) % journeys.length]);
    assert.deepEqual(trip.checks.map(check => check.sheet.cloudId).sort(), trip.sheets.map(s => s.plate.cloudId).sort());
    for (const [j, sheet] of trip.sheets.entries()) {
      assert.equal(tripForPlate(sheet.plate.cloudId), trip);
      const clue = sheet.clues[trip.cues[j]];
      assert(clue.drawing.text && clue.photo.task);
    }
  }
  assert.equal(tripFor("constructor"), undefined);
  assert.equal(tripForPlate("aurora"), undefined);
});

test("every comparison photo supplies its natural proportions before the pair loads", () => {
  for (const plate of plates) {
    const { width, height } = fieldExample(plate);
    assert(Number.isInteger(width) && width > 0 && Number.isInteger(height) && height > 0, plate.key);
  }
});

test("original felt panoramas and 15 separate credited field examples have not been mixed", async () => {
  for (const name of ["miasto", "przelecz", "metar", "kurs", "pracownia"]) {
    const data = await readFile(new URL("./art/" + name + ".webp", import.meta.url));
    const { width, height, format, exif, xmp } = await sharp(data).metadata();
    assert.deepEqual([width, height, format, exif, xmp], [1536, 1024, "webp", undefined, undefined]);
  }
  const seen = new Set();
  for (const trip of journeys) {
    for (const { photo, size } of [trip.sheets[trip.practice], ...trip.checks]) {
      assert(photo.page && photo.author && photo.license && photo.note);
      assert.match(photo.src, /^assets\/clouds\/.+\.jpg$/);
      assert(!seen.has(photo.id), photo.id);
      seen.add(photo.id);
      const data = await readFile(new URL("../public/" + photo.src, import.meta.url));
      const { width, height } = await sharp(data).metadata();
      if (size) assert.deepEqual(size, [width, height]);
    }
    for (const check of trip.checks) {
      assert(check.sheet.cloud.images.includes(check.photo), check.id);
      assert(!trip.sheets.some(s => s.photo.id === check.id));
      const [x, y, w, h] = check.spot;
      assert(x - w/2 >= 0 && y - h/2 >= 0 && x + w/2 <= 100 && y + h/2 <= 100 && w > 0 && h > 0);
      assert.equal(new Set(check.reasons).size, 3);
      const answers = trip.choices.flatMap(c => check.reasons.map((_, reason) => ({ name: c.id, reason })));
      assert.deepEqual(answers.filter(a => judge(check, a).right), [{ name: check.sheet.cloudId, reason: check.best }]);
    }
  }
  assert.equal(seen.size, 15);
});

test("five routes restore mid-task, distinguish evidence from names and keep the first result on retry", () => {
  const restore = book => restoreJournal(JSON.stringify(book), journeys);
  const book = restore(null);
  assert.equal(book.active, "przelecz");
  for (const trip of journeys) {
    const [a, b] = trip.checks;
    const study = inspected(inspected(tripState(trip), 0, trip.cues[0]), 1, trip.cues[1]);
    const state = { ...study, stage: 2, compared: true, mark: [42, 16] };
    const mistake = { name: b.sheet.cloudId, reason: a.best };
    state.answers[0] = submit({ ...state.answers[0], draft: mistake });
    book.trips[trip.id] = state;
    book.active = trip.id;
    assert.equal(restore(book).active, trip.id);
    assert.deepEqual(restore(book).trips[trip.id], state);
    assert.deepEqual(judge(a, mistake), { name: false, evidence: true, right: false });
    assert.equal(summarize(trip, state).repeat.length, 1);
    state.answers[0] = revise(state.answers[0]);
    state.answers = state.answers.map((ans, i) => submit({
      ...ans, draft: { name: trip.checks[i].sheet.cloudId, reason: trip.checks[i].best },
    }));
    state.stage = 4;
    assert.equal(completed(state), 4);
    const summary = summarize(trip, restore(book).trips[trip.id]);
    assert.equal(summary.first, 1);
    assert.equal(summary.repeat.length, 0);
  }
  assert.equal(nextTrip(journeys[0], restore(book).trips, journeys), undefined);
  assert.equal(Object.keys(restore(book).trips).length, 5);
  assert.equal(restore({ ...book, active: "missing" }).active, journeys[0].id);
});

test("the course and expeditions agree on a single chapter per expedition", () => {
  assert.equal(tripReading.length, journeys.length);
  for (const [index, { trip, module, chapter, href }] of tripReading.entries()) {
    assert.equal(trip, journeys[index]);
    assert(lessons[module.id].chapters.includes(chapter));
    assert.equal(href, chapterLink(module, chapter));
    assert(findMaterials(chapter.title).some(item => item.href === href));
  }
});

test("notes and course review open the same missed frame without clearing a partial retry", () => {
  for (const trip of journeys) {
    const state = tripState(trip);
    state.focus = trip.cues;
    state.mark = [16, 49];
    state.compared = true;
    state.stage = 4;
    const [a, b] = trip.checks;
    const correct = { name: b.sheet.cloudId, reason: b.best };
    const first = { name: b.sheet.cloudId, reason: (b.best + 1) % 3 };
    state.answers[0] = submit({ draft: { name: a.sheet.cloudId, reason: a.best } });
    state.answers[1] = submit({ draft: first });
    const journal = { trips: { [trip.id]: state } };
    const missed = book => answeredFrames(book.trips, journeys).filter(item => !item.last).map(item => item.i);
    assert.deepEqual(missed(journal), [1]);
    const again = revisitFrame(journal, trip, 1, true);
    assert.equal(again.active, trip.id);
    assert.equal(again.trips[trip.id].stage, 3);
    assert.equal(state.stage, 4);
    const retry = again.trips[trip.id].answers[1];
    assert(retry.retry);
    retry.draft = { name: correct.name, reason: null };
    retry.choosingClue = true;
    const resumed = revisitFrame(restoreJournal(JSON.stringify(again), journeys), trip, 1, true);
    const answers = resumed.trips[trip.id].answers;
    assert.deepEqual(answers[1], retry);
    answers[1] = submit({ ...answers[1], draft: correct });
    assert.deepEqual(answers[1].first, first);
    assert.deepEqual(missed(resumed), []);
    assert.equal(revisitFrame(journal, trip, 2, true), journal);
  }
});

test("the catalogue leads to every real chapter, all three trials, stations, field tools and workshops", () => {
  const chapters = learningModules.flatMap(m => lessons[m.id].chapters.map(c => [chapterLink(m, c), c.title]));
  assert.equal(learningModules.length, 9);
  assert.equal(new Set(chapters.map(([url]) => url)).size, 52);
  for (const [href, title] of chapters) assert(findMaterials(title).some(r => r.href === href), title);
  assert.deepEqual(workshops.map(group => group.items.length), [5, 9, 14]);
  assert.equal(new Set(exercises.map(x => x.id)).size, 14);
  assert.equal(new Set([...looks, ...games].map(g => g[0])).size, 9);
  const ids = learningModules.map(m => m.id);
  const trail = { positions: { wiatr: 2 }, order: ["wiatr"] };
  assert.equal(readLink(studyPlan(trail, [])), "#/learn/wiatr/czytaj");
  assert.equal(readLink(studyPlan(trail, ["wiatr"])), "#/learn/lotnictwo");
  assert.equal(readLink(studyPlan(trail, ids)), "#/learn/powtorki");
});

test("the two wind activities are not interchangeable", () => {
  for (const [query, href] of [["wiatr z nieba", "#/layers/wind"], ["wiatr boczny", "#/practice/wind"],
    ["wiatr pozorny", "#/practice/wind"], ["składowe wiatru", "#/practice/wind"]]) {
    assert.equal(findMaterials(query)[0].href, href, query);
  }
});

test("experiment links announce the saved step, never the chosen answer or a premature score", () => {
  for (const { id } of stations) {
    const initial = start(id);
    const { task } = activeTrial(initial);
    assert.equal(experimentStep(initial), null);
    let trial = update(initial, { type: "answer", value: 0 });
    assert.match(experimentStep(trial), /zmień ustawienie$/);
    trial = update(trial, { type: "set", key: task.key, value: task.target });
    trial = update(trial, { type: "observe" });
    assert.match(experimentStep(trial), /uzasadnij wybór$/);
    trial = update(trial, { type: "reason", value: 0 });
    assert.match(experimentStep(trial), /zobacz wynik$/);
    assert.match(experimentStep(update(trial, { type: "repeat" })), /przewiduj$/);
    assert.match(experimentStep(update(trial, { type: "mode", value: "free" })), /Swobodnie/);
    const test = update(initial, { type: "mode", value: "test" });
    assert.match(experimentStep(test), /Sprawdź się/);
    const response = value => experimentStep(update(test, { type: "answer", value }));
    assert.equal(response(0), response(1));
    assert.match(response(0), /uzasadnij wybór$/);
  }
});

test("all ten short codes rank the right plates first, then link to just the matching expedition", () => {
  for (const cloud of clouds) {
    const found = findMaterials(" " + cloud.code.toUpperCase() + " ");
    const expected = plates.filter(p => p.cloudId === cloud.id).map(p => "#/atlas/plansza/" + p.key);
    assert.deepEqual(found.map(r => r.href), [...expected, "#/wyprawa/" + tripForPlate(cloud.id).id]);
  }
  for (const plate of plates) assert.equal(findMaterials(plate.name)[0].href, "#/atlas/plansza/" + plate.key);
  for (const term of illustratedTerms) {
    const href = "#/atlas/encyclopedia/" + term.id + "/pokaz";
    assert(findMaterials(term.name).some(r => r.href === href), term.name);
  }
});

test("quick search handles common Polish spellings, shortcuts and the in-place photo quiz", () => {
  for (const [word, target] of [
    ["METAR", "metar"], ["TAF", "layers/metar"], ["windy", "layers/decoder"],
    ["przelecz", "wyprawa/przelecz"], ["walcowaty", "atlas/encyclopedia/volutus/pokaz"],
    ["zorza  polarna", "atlas/noc"], ["SPL", "atlas/loty"], ["Narysuj  chmure", "atlas/rysuj"],
  ]) assert.equal(findMaterials(word)[0].href, "#/" + target, word);
  assert.equal(findMaterials("quiz")[0].title, "Quiz zdjęciowy");
  assert.equal(findMaterials("quiz")[0].href, null);
  assert.deepEqual(findMaterials("  "), []);
  assert.deepEqual(findMaterials("javascript:alert()"), []);
});

test("the METAR chooser uses six distinct felt objects, not landscape covers", async () => {
  const symbols = new Set();
  for (const [path, title, , { art, lesson }] of games) {
    assert.notEqual(Boolean(art), Boolean(lesson), title);
    if (lesson) assert(learningModules.some(m => m.id === lesson), lesson);
    const file = new URL("../src/laboratory/art/lab-" + (art || "lekcje") + ".webp", import.meta.url);
    const { width, height, hasAlpha } = await sharp(await readFile(file)).metadata();
    assert(hasAlpha && width === height, title);
    // The lesson sheet is a 3 x 3 grid. Each symbol must cover a 104px slot at 2x.
    assert(width / (lesson ? 3 : 1) >= 208, title);
    symbols.add(art || lesson);
    assert(findMaterials(title).some(item => item.href === "#/" + path), title);
  }
  assert.equal(symbols.size, 6);
});

test("the airport sample opens on the group that matched the search", () => {
  assert.deepEqual(fragments.map(f => f.code), ["290845Z", "07007G18KT", "1500", "SCT003", "23/17", "Q0988"]);
  for (const fragment of fragments) {
    assert.equal(fragment.parts.map(([code]) => code).join(""), fragment.code);
    assert.ok(fragment.parts.every(([code, detail]) => code.length && detail.length));
    const [match] = findMaterials(fragment.code);
    assert.equal(match.href, "#/metar/grupa/" + fragment.id);
    assert.equal(selectedFragment(match.href.split("/").at(-1)), fragment);
  }
  assert.match(selectedFragment("air").reading, /17°C/);
  assert.match(selectedFragment("time").reading, /29.*UTC/);
  assert.equal(selectedFragment("pressure").reading, "988 hPa");
  assert.deepEqual(selectedFragment("wind").parts.map(([part]) => part), ["070", "07", "G18", "KT"]);
  assert.equal(selectedFragment("anything").id, "wind");
  assert.equal(findMaterials("QNH")[0].href, "#/metar/grupa/pressure");
  assert.equal(findMaterials("SPL").length, 1);
});

test("a trip through the weather workshop preserves signed plates and first guesses in this tab", () => {
  const [a, b] = plates;
  const state = { book: [a, b], first: {
    [a.key]: { guess: a.cloud, reason: a.key, practiced: true },
    [b.key]: { guess: clouds.find(c => c !== b.cloud), reason: b.pair, practiced: false },
  } };
  const storage = new Map();
  const tab = { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  assert(recordSketchbook(state, tab));
  const restored = readSketchbook(tab);
  assert.deepEqual(restored, state);
  assert.equal(restored.book[0], a);
  assert.equal(restored.first[a.key].guess, a.cloud);
  assert.equal(restored.first[b.key].guess, state.first[b.key].guess);
  assert(!storage.get("rysunki").includes(a.name));
  storage.set("rysunki", JSON.stringify([null, { key: "__proto__" }, { key: a.key, reason: "unrelated" }, { key: a.key }]));
  assert.deepEqual(readSketchbook(tab), { book: [a], first: {} });
  storage.set("rysunki", "{");
  assert.deepEqual(readSketchbook(tab), { book: [], first: {} });
  assert(!recordSketchbook(state, { setItem() { throw new Error("storage full"); } }));
});

test("the presented photo is the first frame for every day, not only the same genus", () => {
  const seen = new Set();
  for (let i = 0; i < 30; i++) {
    const { cloud, image } = selectDailyPractice(clouds, new Date(2026, 11, 14 + i));
    seen.add(image.src);
    const [key] = galleryFeatures[image.id];
    assert.equal(plates.find(plate => plate.key === key).cloudId, cloud.id, image.id);
    assert(photoClues[image.id].cue && image.diagnostic && image.author && image.page);
    assert([photoClues[image.id].x, photoClues[image.id].y].every(pos => pos >= 0 && pos <= 100));
    const series = recognitionSeries(clouds.map(c => c.id), {}, cloud.id, [], () => 0);
    const round = startWithPhoto(series, cloud.id, image.id);
    assert.equal(round[0].cloudId, cloud.id);
    assert.equal(round[0].imageId, image.id);
    assert.equal(new Set(round.map(row => row.cloudId)).size, 5);
    assert.deepEqual(round.slice(1), series.filter(row => row.cloudId !== cloud.id));
    assert.equal(startWithPhoto(series, cloud.id, null), series);
    assert.equal(startWithPhoto(series, cloud.id, "invalid"), series);
  }
  assert.equal(seen.size, 30);
});

test("returning to the station recognizes unfinished guided and solo shifts", () => {
  assert.equal(dutyAction(newBook()), "Otwórz dyżur");
  for (const value of ["guide", "solo"]) {
    const ongoing = dutyUpdate(newBook(), { type: "start", value });
    assert.equal(dutyAction(ongoing), "Wróć na dyżur");
    const parked = dutyUpdate(ongoing, { type: "lobby" });
    assert.equal(dutyAction(parked), "Wróć na dyżur");
    assert.equal(dutyAction({ ...ongoing, [value]: { ...ongoing[value], index: ongoing[value].order.length } }), "Wynik dyżuru");
  }
});
