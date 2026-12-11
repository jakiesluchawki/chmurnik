import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import sharp from "sharp";
import { clouds } from "../src/data/clouds.js";
import {
  shapes, plates, pairedPlates, plateFor, createPlate, validPlate, nextPlate, readLabel,
} from "../src/sky-atlas/plates.js";
import { fieldExample, licenseLink } from "../src/sky-atlas/observations.js";
import { dusk, nightScenes, eveningRound } from "../src/sky-atlas/night.js";
import { decks, flightCases } from "../src/sky-atlas/flights.js";
import { matchingTopics } from "../src/sky-atlas/topics.js";
import { illustratedPlacement } from "../src/sky-atlas/placement.js";
import { calculatePlacement } from "../src/lib/placement.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadJsx } from "./helpers/load-jsx.mjs";
import { fileURLToPath } from "node:url";
import { pagesIllustrations } from "../vite.config.mjs";
import { atlasLessonHref } from "../src/lib/atlas-navigation.js";

test("only a lesson visit links back to its own saved chapter, including after changing scene", () => {
  const reading = { order: ["rodziny"], positions: { ekspert: 2, lotnictwo: 4 } };
  for (const [view, name, sub] of [["rysuj", "rodziny"], ["noc", "ekspert", "aurora"], ["loty", "lotnictwo", "ppl"]]) {
    const link = "#/learn/" + name;
    assert.equal(atlasLessonHref(view, "lekcja"), link);
    assert.equal(atlasLessonHref(view, "lekcja", null, reading), link + "/czytaj");
    assert.equal(atlasLessonHref(view, sub, undefined, reading), null);
    if (sub) assert.equal(atlasLessonHref(view, sub, "lekcja", reading), link + "/czytaj");
  }
  assert.equal(atlasLessonHref("constructor", "lekcja", null, reading), null);
});

test("both sites include the atlas; only native packages include the camera cover", () => {
  for (const [base, mode, preview, internal] of [
    ["/", "production", true, false], ["/chmurnik/", "production", true, false],
    ["/", "native", true, true], ["/another-path/", "native", false, false],
    ["/", "testflight", true, true], ["/another-path/", "testflight", false, false],
  ]) {
    const plugin = pagesIllustrations();
    plugin.configResolved({ base, mode, command: "build" });
    for (const [asset, allowed] of [
      ["sky-atlas/art/lab-plate-cc.webp", preview], ["sky-atlas/art/lab-sky-ho-jj.jpg", preview],
      ["sky-atlas/cechy/art/lab-detal-ksztalt.webp", preview], ["sky-atlas/cechy/teren/lab-przyklad-volutus.webp", preview],
      ["warstwy/art/lab-warstwy-dolina.webp", preview],
      ["sky-trials/lab-kadr.webp", preview], ["components/recognition-cover.webp", internal],
    ]) {
      const file = fileURLToPath(new URL("../src/" + asset, import.meta.url));
      assert.equal(plugin.load(file + "?url") === undefined, allowed);
      const output = "assets/" + asset.split("/").at(-1).replace(".", "-hash.");
      const emit = () => plugin.generateBundle({}, { [output]: {} });
      if (allowed) assert.doesNotThrow(emit);
      else assert.throws(emit, /Unexpected preview asset/);
    }
    assert.equal(plugin.load("/other/asset.jpg?url"), undefined);
  }
});

test("the course survey uses real plate keys and length alone cannot recommend aviation", () => {
  assert.equal(illustratedPlacement.length, 5);
  for (const item of illustratedPlacement) {
    for (const [key] of item.pair || []) assert.ok(plates.some(plate => plate.key === key));
    assert.equal(item.answers.filter(a => a.score === 2).length, 1);
    assert.equal(new Set(item.answers.map(a => a.label)).size, 3);
  }
  const scores = bias => illustratedPlacement.map(({ answers }) =>
    answers.toSorted((a, b) => bias(b) - bias(a))[0].score);
  assert.equal(calculatePlacement(scores(a => a.score)).moduleId, "lotnictwo");
  for (const style of [1, -1]) {
    assert.notEqual(calculatePlacement(scores(a => style * a.label.length)).moduleId, "lotnictwo");
  }
});

const art = new URL("../src/sky-atlas/art/", import.meta.url);
const { default: Studio } = await loadJsx(new URL("../src/sky-atlas/AtlasStudio.jsx", import.meta.url));
const render = (mode, ids) => renderToStaticMarkup(createElement(Studio, { mode, ids }));

test("each of the sixteen constructions is reachable from just one shape and has a WMO name", () => {
  assert.equal(plates.length, 16);
  assert.deepEqual(new Set(plates.map(p => p.cloud)), new Set(clouds));
  assert.deepEqual(shapes.flatMap(s => s.keys).sort(), plates.map(p => p.key).sort());
  assert.equal(createPlate("unknown", "cc"), null);
  for (const shape of shapes) {
    assert.ok(shape.keys.includes(shape.start));
    for (const key of [...plates.map(p => p.key), "nacre", "aurora", "incus,lens", "", null]) {
      const match = createPlate(shape.id, key);
      if (!shape.keys.includes(key)) assert.equal(match, null);
      else {
        assert.ok(match);
        assert.equal(match.key, key);
        assert.equal(validPlate(match).name, match.name);
        assert.equal(plateFor(match.cloudId).cloud, match.cloud);
        assert.match(match.url, /^https:\/\/cloudatlas\.wmo\.int\/en\/[\w-]+\.html$/);
        assert.ok(!render("plate", key).includes("undefined"));
      }
    }
  }
  assert.equal(plateFor("incus").name, "Cumulonimbus capillatus incus");
  assert.equal(plateFor("as").name, "Altostratus translucidus");
  assert.equal(createPlate("sheet", "incus"), null);
  assert.equal(createPlate("heap", "lens"), null);
});

test("incompatible names are rejected even when the editor would silently remove a term", () => {
  for (const fields of [
    { speciesId: "calvus" }, { featureIds: ["incus"] }, { varietyIds: ["opacus"] }, { varietyIds: "bad" },
    { originId: "cumulus" }, { accessoryIds: ["pileus"] }, { photo: "cumulonimbus-calvus" },
    { speciesId: "stray" }, { cloudId: "aurora" },
  ]) assert.equal(validPlate({ ...plateFor("humilis"), ...fields }), null);
  assert.equal(validPlate(null), null);
  for (const p of plates) {
    const linked = plateFor(p.pair);
    assert.ok(linked && linked !== p && linked.label !== p.label);
    for (const ids of [p.key + ",", p.key + "," + p.key, p.key + ",missing"]) {
      assert.deepEqual(pairedPlates(ids), [p, linked]);
    }
  }
  assert.deepEqual(pairedPlates("unknown"), [plateFor("cc"), plateFor("ac")]);
  assert.match(render("pair", "cc,ac"), /Granica między ilustracjami/);
});

test("a Polish signature may use singular, a simple keyboard or a typographic hyphen", () => {
  const genres = {
    mediocris: "chmura klebiasta", incus: "Kłębiasto‐deszczowa", sc: "kłębiasto-warstwowa",
    cc: "kłębiasto pierzasta", ac: "średnia kłębiasta", cs: "warstwowo-pierzasta",
    as: "ŚREDNIA WARSTWOWA", ns: "chmura warstwowa deszczowa", st: "warstwowa", fib: "pierzasta",
  };
  for (const [key, word] of Object.entries(genres)) {
    const plate = plateFor(key);
    assert.equal(readLabel(word, plate), plate.cloud, key);
    assert.equal(readLabel("Chmury " + plate.cloud.polish, plate), plate.cloud);
  }
  for (const unclear of ["baranki", "burza", "c", "cuu", "C u", "kłębiasty?"]) {
    assert.equal(readLabel(unclear, plateFor("mediocris")), null);
  }
});

test("the signature accepts Polish, Latin or code and a round visits every example before repeating", () => {
  for (const plate of plates) {
    for (const label of [plate.name, plate.cloud.name, plate.cloud.polish.normalize("NFD"), plate.cloud.code]) {
      assert.equal(readLabel("  " + label.toLocaleUpperCase("pl") + "   ", plate), plate.cloud);
    }
    for (const typo of ["", "cirr", "Cu incus", "Stratus uncinus", "CB?"]) assert.equal(readLabel(typo, plate), null);
    assert.ok(!render("draw").includes(plate.name));
  }
  for (const seed of [0, .45, .999]) {
    const seen = [];
    for (let i = 0; i < plates.length; ++i) seen.push(nextPlate(seen, seen.at(-1), () => seed).key);
    assert.equal(new Set(seen).size, plates.length);
    assert.notEqual(nextPlate(seen, seen.at(-1), () => seed).key, seen.at(-1));
  }
});

test("the paired photographic transfer always has a real, local, credited subject and a different prompt", async () => {
  const sources = new Set();
  const prompts = new Set();
  for (const item of [...plates, ...nightScenes]) {
    const photo = item.clues && item.cloud ? fieldExample(item) : item.photo;
    assert.ok(photo.author && photo.license && (photo.alt || photo.note));
    assert.match(photo.page, /^https?:\/\//);
    const url = photo.local ? new URL("../cechy/teren/lab-przyklad-" + photo.local + ".webp", art)
      : photo.src ? new URL("../public/" + photo.src, import.meta.url) : new URL("lab-sky-" + photo.file + ".jpg", art);
    const info = await sharp(await readFile(url)).metadata();
    assert.equal(info.format, photo.local ? "webp" : "jpeg");
    if (photo.width) assert.deepEqual([info.width, info.height], [photo.width, photo.height]);
    if (photo.license.startsWith("CC")) assert.match(licenseLink(photo.license), /^https:\/\/creativecommons\.org\//);
    sources.add(photo.page);
    prompts.add(photo.prompt || item.transfer);
  }
  assert.equal(sources.size, 19);
  assert.equal(prompts.size, 19);
  assert.ok(!prompts.has(undefined));
  assert.match(fieldExample(plateFor("congestus")).note, /congestus/);
  assert.match(fieldExample(plateFor("fractus")).note, /fractus/);
});

test("all 120 pairs keep the two corresponding field examples even within one genus", () => {
  for (const [i, a] of plates.entries()) {
    for (const b of plates.slice(i + 1)) {
      const pair = renderToStaticMarkup(createElement(Studio, { mode: "pair", ids: a.key + "," + b.key, photos: true }));
      const [left, right] = [fieldExample(a), fieldExample(b)];
      const links = [...pair.matchAll(/href="([^"]+)"[^>]+aria-label="Oryginał zdjęcia:/g)];
      const expected = [left, right].map(photo => renderToStaticMarkup(photo.page));
      assert.deepEqual(links.map(match => match[1]), expected, a.key + "," + b.key);
      assert.ok(pair.includes(renderToStaticMarkup(left.note)) && pair.includes(renderToStaticMarkup(right.note)));
      assert.ok(pair.includes(a.cloudId === b.cloudId ? "Zdjęcia tego rodzaju" : "Więcej zdjęć i cech"));
      assert.doesNotMatch(pair, /Granica między ilustracjami/);
    }
  }
});

test("the twenty-five tactile scenes are distinct, with usable registration and landmarks", async () => {
  const keys = new Set(["blank", "rotor", dusk.key, ...decks.map(deck => deck.plane)]);
  for (const item of [...plates, ...nightScenes]) {
    keys.add(item.key);
    assert.equal(item.clues.length, 2);
    for (const clue of item.clues) {
      assert.ok(clue.x > 15 && clue.x < 285 && clue.y > 15 && clue.y < 185);
      assert.ok(clue.title && clue.text && clue.line.startsWith("M"));
    }
    const [a, b] = item.clues;
    assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) >= 47, item.key);
  }
  const hashes = new Set();
  for (const key of keys) {
    const file = await readFile(new URL("lab-plate-" + key + ".webp", art));
    const { width, height, format } = await sharp(file).metadata();
    assert.deepEqual([width, height, format], [1536, 1024, "webp"]);
    hashes.add(createHash("sha256").update(file).digest("hex"));
  }
  assert.equal(hashes.size, 25);
  assert.equal((await readdir(art)).filter(file => file.endsWith(".webp")).length, hashes.size);
});

test("upper atmospheric clouds and aurora remain outside the genus list and use a three-photo exercise", () => {
  assert.equal(clouds.length, 10);
  assert.equal(matchingTopics(" ZÓRZA ")[0][0], "noc/aurora");
  assert.equal(matchingTopics("obloki srebrzyste")[0][0], "noc/nlc");
  assert.equal(matchingTopics("chmury perlowe")[0][0], "noc/nacre");
  for (const term of ["spl", "ppl", "atpl"]) assert.equal(matchingTopics(term)[0][0], "loty/" + term);
  assert.deepEqual(matchingTopics("Cu"), []);
  assert.match(render("night", "aurora"), /To nie jest chmura/);
  for (const scene of nightScenes) {
    assert.equal(plateFor(scene.key), undefined);
    assert.ok(scene.sources.length);
    assert.ok(!scene.description.includes(scene.title));
  }
  for (const value of [0.01, .98]) {
    const round = eveningRound(() => value);
    assert.deepEqual(new Set(round.map(task => task.scene)), new Set(nightScenes));
    for (const task of round) {
      assert.deepEqual(new Set(task.names), new Set(nightScenes));
      assert.deepEqual(new Set(task.evidence), new Set(nightScenes));
    }
  }
});

test("each pilot track separates reasoning from conclusions, shuffles answers and labels the training limits", () => {
  assert.deepEqual(flightCases("unknown"), []);
  const keys = new Set();
  for (const deck of decks) {
    const first = flightCases(deck.id, () => 0);
    const second = flightCases(deck.id, () => .999);
    assert.equal(first.length, 4);
    assert.match(render("flight", deck.id), /nie do planowania lotu/);
    for (const [i, task] of first.entries()) {
      keys.add(task.key);
      assert.equal(second[i].key, task.key);
      assert.ok(task.explain && task.ask && task.sources.length);
      assert.ok(task.sources.every(([, url]) => url.startsWith("https://")));
      assert.ok(deck.id === "spl" ? task.art || task.views.length === 2 : task.code);
      for (const [list, key] of [["options", "correct"], ["evidence", "reason"]]) {
        assert.equal(new Set(task[list]).size, 3);
        assert.ok(task[list].includes(task[key]));
        assert.notEqual(task[list].indexOf(task[key]), second[i][list].indexOf(second[i][key]));
      }
    }
  }
  assert.equal(keys.size, 12);
});

test("training bulletins never conflate CB base with ceiling, movement with wind, or TAF probability with duration", () => {
  for (let sample = 0; sample < 100; ++sample) {
    const random = () => sample / 100;
    const [ceiling, tower, vertical, convective] = flightCases("ppl", random);
    assert.equal(ceiling.correct, Number(ceiling.code.match(/(?:BKN|OVC)(\d{3})$/)[1]) * 100 + " ft nad lotniskiem");
    assert.match(tower.code, /TCU/);
    assert.match(vertical.correct, /pionową/);
    assert.equal(convective.correct, Number(convective.code.match(/FEW(\d{3})CB/)[1]) * 100 + " ft nad lotniskiem");
    const [swx, top, taf, movement] = flightCases("atpl", random);
    assert.match(swx.code, /^SWX EFFECT: HF COM\nOBS SWX: 16\/0628Z SEV …\n/);
    const forecast = swx.code.match(/FCST SWX \+6 HR: 16\/1300Z (MOD|SEV) …/);
    assert.ok(forecast, "Severity follows the timestamp of this forecast, not SWX EFFECT");
    assert.match(swx.correct, forecast[1] === "MOD" ? /umiarkowany/ : /silny/);
    for (const row of [ceiling, tower, vertical, convective, swx, top, taf, movement]) {
      assert.equal(row.code, row.lines.map(line => line.map(([code]) => code).join(" ")).join("\n"));
      for (const line of row.lines) for (const [group, definition] of line) {
        if (group !== "…") assert.ok(definition?.length > 8, group + " lacks an explanation");
      }
    }
    assert.match(top.code, /TOP ABV FL\d{3} MOV NE/);
    assert.ok(top.correct.includes(top.code.match(/FL\d+/)[0]));
    assert.ok(taf.correct.startsWith(taf.code.slice(4, 6) + "%"));
    assert.match(movement.correct, /na wschód/);
  }
});
