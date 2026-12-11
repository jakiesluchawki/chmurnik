import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import test from "node:test";
import sharp from "sharp";
import { clouds } from "../src/data/clouds.js";
import { photoClues } from "../src/laboratory/photo-clues.js";
import { taxonomyTerms } from "../src/data/encyclopedia.js";
import { matchingCue, normalizeCloudSearch, searchTaxonomyTerms } from "../src/lib/cloud-search.js";
import { plates } from "../src/sky-atlas/plates.js";
import { fieldExample, licenseLink } from "../src/sky-atlas/observations.js";
import { examples } from "../src/sky-atlas/cechy/examples.js";
import { fieldPhotos } from "../src/sky-atlas/cechy/credits.js";
import { onLocation } from "../src/sky-atlas/cechy/onLocation.js";
import {
  galleryFeatures, illustratedTerms, illustrates, matchingSheets, placePins, studyArt, studyPlate, studyTerm, variantFor, zoomFor,
} from "../src/sky-atlas/cechy/studies.js";

const terms = taxonomyTerms.map(studyTerm);
const lessons = [...terms, ...plates.map(studyPlate)];
const atlas = "../src/sky-atlas/";
const photos = atlas + "cechy/teren/";
const drawings = atlas + "cechy/art/";
const names = rows => rows.map(row => row.id).sort();

test("the 98 index landmarks and 32 plate landmarks are searchable without Polish diacritics", () => {
  const clean = label => normalizeCloudSearch(label).toUpperCase().replaceAll(" ", "   ");
  const results = (query, category = "all") => searchTaxonomyTerms(illustratedTerms, {
    query, category, cloudList: clouds, includeCompatibleGenera: true,
  }).map(term => term.id);
  for (const term of illustratedTerms) {
    assert.deepEqual(results(term.name), [term.id]);
    assert.deepEqual(term.cues, studyTerm(term).clues.map(point => point.title));
    for (const [i, label] of term.cues.entries()) {
      const text = clean(label);
      assert.ok(results(text).includes(term.id), term.id + "/" + label);
      assert.equal(matchingCue(term, text), i);
    }
  }
  for (const plate of plates) {
    for (const label of [plate.label, plate.name]) assert.ok(matchingSheets(clean(label)).some(p => p.key === plate.key));
    plate.clues.forEach((point, i) => {
      const text = clean(point.title);
      const sheet = matchingSheets(text).find(p => p.key === plate.key);
      assert.ok(sheet, plate.key + "/" + text);
      assert.equal(matchingCue(sheet, text), i);
    });
  }
  assert.deepEqual(results("wolne niebo", "varieties"), []);
  assert.deepEqual(results("wał"), ["volutus", "arcus"]);
  assert.deepEqual(results("wall cloud"), ["murus"]);
  assert.deepEqual(results("włóknisty"), ["fibratus", "capillatus"]);
  assert.equal(matchingCue(illustratedTerms.find(t => t.id === "volutus"), "volutus"), null);
  for (const cloud of clouds) {
    const expected = illustratedTerms.filter(term => term.genera.includes(cloud.id)).map(t => t.id);
    for (const name of [cloud.name, cloud.code, cloud.polish]) assert.deepEqual(results(name), expected, name);
  }
});
const disk = path => new URL(path, import.meta.url);

test("each WMO entry and plate has its own pair and two matching prompts", () => {
  assert.deepEqual(Object.keys(examples).sort(), names(taxonomyTerms));
  assert.deepEqual(Object.keys(onLocation).sort(), plates.map(p => p.key).sort());
  assert.equal(terms.length, 49);
  assert.equal(plates.length, 16);
  assert.equal(new Set(terms.map(t => JSON.stringify(t.art))).size, terms.length);
  assert.equal(new Set(terms.map(t => t.photo.page)).size, terms.length);
  for (const t of terms) {
    assert.ok(t.related && t.related.id === t.other && t.other !== t.id, t.id);
    assert.ok(t.contrast.length > 40, t.id);
  }
  for (const x of lessons) {
    assert.equal(x.clues.length, 2, x.id);
    assert.notEqual(x.clues[0].title, x.clues[1].title);
    assert.match(x.wmo, /^https:\/\/cloudatlas\.wmo\.int\/en\/[^?#]+\.html/);
    assert.ok(x.alt && x.photoAlt && x.alt !== x.photoAlt, x.id);
    if (x.id === "flumen") {
      assert.equal(x.photo.page, "https://www.nssl.noaa.gov/tools/decision/cases/010529/TAIL1.JPG");
      assert.equal(x.photo.study, "https://www.nssl.noaa.gov/tools/decision/cases/010529/case.html");
      assert.equal(licenseLink(x.photo.license), "https://www.nssl.noaa.gov/disclaimer.php");
    } else assert.match(x.photo.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    assert.ok(x.photo.author && !/[<>]/.test(x.photo.author), x.id);
    assert.ok(x.photo.license === "domena publiczna" || licenseLink(x.photo.license), x.id);
    for (const { title, drawing, photo } of x.clues) {
      assert.ok(title && drawing.text && photo.text && drawing.text !== photo.text, x.id);
      if (x.plate) assert.ok(drawing.line && drawing.x && drawing.y, x.id);
      else assert.notDeepEqual(drawing.area, photo.area, x.id);
    }
  }
});

test("each additional gallery frame links to a drawn feature of the same genus and a real loupe point", () => {
  const images = clouds.flatMap(c => c.images);
  assert.equal(images.length, 30);
  assert.deepEqual(Object.keys(galleryFeatures).sort(), names(images));
  for (const image of images) {
    assert.ok(image.license === "domena publiczna" || licenseLink(image.license), image.id);
  }
  assert.equal(licenseLink("CC BY 3.0 US"), "https://creativecommons.org/licenses/by/3.0/us/");
  const prompts = images.map(({ id }) => photoClues[id].question);
  assert.equal(new Set(prompts).size, images.length);
  for (const q of prompts) assert.match(q, /^.{15,75}\?$/);
  // The prompt, dark layer and loupe must stay on the same side of the sunlit gap.
  assert.ok(photoClues["nimbostratus-hockenheim-2"].x < 32);
  for (const genus of clouds) {
    for (const { id } of genus.images) {
      const [key, focus] = galleryFeatures[id];
      const plate = plates.find(p => p.key === key);
      assert.equal(plate?.cloudId, genus.id, id);
      assert.equal(variantFor(genus, null, id), plate, id);
      assert.ok(plate.clues[focus]?.line && photoClues[id]?.cue, id);
    }
  }
});

test("photo pixels, plate rows and credits describe the actual, untrimmed assets", async () => {
  const localPhotos = Object.entries(fieldPhotos).map(([id, photo]) =>
    "lab-przyklad-" + id + "." + (photo.format || "webp")).sort();
  const strips = new Map();
  const hashes = new Set();
  assert.deepEqual((await readdir(disk(photos))).filter(n => /\.(webp|jpg)$/.test(n)).sort(), localPhotos);
  for (const x of lessons) {
    const { key, row, width, height } = studyArt(x.art);
    const strip = row !== undefined;
    const filename = strip ? "lab-detal-" + key + ".webp" : "lab-plate-" + key + ".webp";
    const meta = await sharp(await readFile(disk((strip ? drawings : atlas + "art/") + filename))).metadata();
    assert.equal(meta.width, width, x.id);
    assert.equal(meta.height, height * (strip ? 3 : 1), x.id);
    if (strip) strips.set(filename, [...(strips.get(filename) || []), row]);
    const img = x.photo;
    const target = img.local ? photos + "lab-przyklad-" + img.local + "." + (img.format || "webp")
      : img.file ? atlas + "art/lab-sky-" + img.file + ".jpg" : "../public/" + img.src;
    const bytes = await readFile(disk(target));
    const actual = await sharp(bytes).metadata();
    if (x.id === "flumen") {
      assert.equal(createHash("sha256").update(bytes).digest("hex"), "3bc0477fb120fa4d2ec0fe01a249b0cc25470a9d662ccabf2b1fb142807cbb2e");
    }
    assert.deepEqual([img.width, img.height], [actual.width, actual.height], x.id);
    if (!x.plate) hashes.add(createHash("sha256").update(bytes).digest("hex"));
  }
  assert.equal(hashes.size, terms.length);
  assert.deepEqual((await readdir(disk(drawings))).filter(n => n.endsWith(".webp")).sort(), [...strips.keys()].sort());
  for (const rows of strips.values()) assert.deepEqual(rows.sort(), [0, 1, 2]);
});

test("all field landmarks survive zoom and have distinct touch targets on small screens", () => {
  for (const x of lessons) {
    for (const kind of ["drawing", "photo"]) {
      const { width, height } = kind === "photo" ? x.photo : studyArt(x.art);
      const areas = x.clues.map(c => c[kind].area);
      assert.notDeepEqual(areas[0], areas[1], x.id);
      for (const area of areas) {
        const [cx, cy, w, h, angle = 0] = area;
        assert.ok(area.every(Number.isFinite) && w > 0 && h > 0 && Math.abs(angle) < 90, x.id);
        assert.ok(cx >= w / 2 && cx <= 100 - w / 2 && cy >= h / 2 && cy <= 100 - h / 2, x.id);
        const { scale, left, top } = zoomFor(area);
        assert.ok(scale > 1 && scale <= 3.2);
        for (const [shift, center] of [[left, cx], [top, cy]]) {
          assert.ok(shift <= 0 && shift + scale * 100 >= 100 - 1e-8, x.id);
          assert.ok(shift + center * scale >= 0 && shift + center * scale <= 100, x.id);
        }
      }
      for (const w of [225, 264, 288, 320, 365, 430, 590, 720]) {
        const h = Math.round(w * height / width);
        const pins = placePins(areas, w, h);
        for (const pin of pins) {
          assert.ok(pin.x >= 22 && pin.x <= w - 22, x.id);
          assert.ok(pin.y >= 22 && pin.y <= h - 22, x.id);
        }
        const [a, b] = pins;
        assert.ok(Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) >= 44, x.id + "/" + w);
      }
    }
  }
});

test("genus links keep the selected species and never conflate genus compatibility with an exact match", () => {
  const ci = clouds.find(c => c.id === "cirrus");
  assert.equal(variantFor(ci, "fibratus").key, "fib");
  assert.equal(variantFor(ci, "uncinus").key, "unc");
  assert.equal(variantFor(ci, "fibratus", "cirrus-field", "unc").key, "unc");
  assert.equal(variantFor(ci, "fibratus", null, "as").key, "fib");
  for (const t of taxonomyTerms) for (const id of t.genera) {
    const cloud = clouds.find(c => c.id === id);
    const p = variantFor(cloud, t.id);
    assert.equal(p.cloudId, id);
    const exact = plates.some(c => c.cloudId === id && (c.speciesId === t.id || c.featureIds?.includes(t.id)
      || c.varietyIds?.includes(t.id)));
    assert.equal(illustrates(p, t.id), exact, id + "/" + t.id);
    if (t.id === "volutus") assert.equal(exact, false);
  }
  for (const p of plates) assert.equal(variantFor(p.cloud, null, p.photo, p.key), p);
});

test("each practice prompt names an observable detail; the main and comparison photos agree", () => {
  for (const lesson of lessons) {
    const [a, b] = lesson.clues.map(clue => clue.photo);
    assert.ok(a.task && b.task && a.task !== b.task, lesson.id);
    for (const photo of [a, b]) {
      assert.match(photo.task, /^.{18,100}[.?]$/u, lesson.id);
      assert.notEqual(photo.task, photo.text);
    }
    if (lesson.plate) {
      const current = fieldExample(lesson.plate);
      assert.equal(lesson.photo.page, current.page);
      assert.equal(lesson.photoAlt, current.note);
    }
  }
  assert.match(examples.homogenitus.clues[1].photo.task, /wiek|czas/);
});

test("hand-traced contours use valid absolute points in the untrimmed frame", () => {
  for (const lesson of lessons) {
    for (const clue of lesson.clues) {
      for (const side of lesson.plate ? [clue.photo] : [clue.drawing, clue.photo]) {
        if (!side.line) continue;
        const tokens = side.line.split(" ");
        assert.equal(tokens[0], "M", lesson.id);
        for (let i = 0; i < tokens.length;) {
          const arity = { M: 2, L: 2, Q: 4, C: 6, T: 2, S: 4 }[tokens[i++]];
          assert.ok(arity, lesson.id);
          for (let j = 0; j < arity; j++) {
            const n = Number(tokens[i++]);
            assert.ok(Number.isFinite(n) && n >= 0 && n <= 100, lesson.id);
          }
        }
      }
    }
  }
  assert.ok(examples.volutus.clues[0].photo.line);
  assert.ok(!examples.volutus.clues[1].photo.line);
  assert.ok(examples.uncinus.clues[0].photo.line.includes("Q"));
});

test("an origin or rotation is not inferred from a single still", () => {
  assert.match(examples.mutatus.photoAlt, /bez udokumentowanej przemiany/);
  assert.match(examples.homomutatus.clues[1].photo.text, /Bez historii/);
  assert.match(examples.volutus.contrast, /obserwacji w czasie/);
  assert.match(taxonomyTerms.find(t => t.id === "volutus").definition, /wygląda tak, jakby/);
});
