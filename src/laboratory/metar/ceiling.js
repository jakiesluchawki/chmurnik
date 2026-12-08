import { readProgress, writeProgress } from "../progress.js";
import { shuffle } from "../../lib/recognition.js";
import { seeded } from "./seeded.js";

export const ceilingKey = "chmurnik:metar-pulap:v1";
export const changes = ["Obniżył się", "Bez zmiany", "Podniósł się"];

// Exact eighths are a teaching input, not a reconstruction from a METAR.
// Each pair contains the lower layer (amount, base in feet) and an upper
// overcast layer. All example bases are below 20,000 ft.
export function ceilingScene(amount, base = 1200, higher = 2600) {
  const cover = amount <= 2 ? "FEW" : amount <= 4 ? "SCT" : amount <= 7 ? "BKN" : "OVC";
  const group = (name, height) => name + String(height / 100).padStart(3, "0");
  const lower = group(cover, base);
  const upper = group("OVC", higher);
  const low = amount > 4;
  return { amount, base, higher, cover, lower, upper, low,
    token: low ? lower : upper, height: low ? base : higher };
}

// Keep this order stable for saved attempts. Same-base changes and changes
// in the base itself are intentionally mixed. Never show exact amounts here.
export const ceilingPairs = [
  [[6, 800, 1900], [3, 800, 1900]],
  [[1, 700, 2100], [4, 700, 2100]],
  [[3, 1600, 3200], [5, 1600, 3200]],
  [[7, 1100, 2200], [5, 800, 2200]],
  [[3, 500, 1400], [2, 600, 2500]],
  [[5, 1300, 2500], [6, 1300, 3000]],
].map(makePair);

function makePair([from, to]) {
  const a = ceilingScene(...from);
  const b = ceilingScene(...to);
  return { a, b, change: 1 + Math.sign(b.height - a.height) };
}

export const ceilingSetCount = 24;
const sets = [ceilingPairs];

// Two rises, two falls, two unchanged. Sometimes the lower layer moves in
// the opposite direction to the ceiling, or a *different* layer takes over at
// exactly the same height. A change of cloud code alone cannot decide a pair.
export function pairsFor(series = 0) {
  if (sets[series]) return sets[series];
  const random = seeded(401 + series);
  const pairs = Array.from({ length: 6 }, (_, i) => {
    const base = 100 * (5 + (series * 11 + i * 7) % 23);
    const high = base + 100 * (9 + (series * 3 + i * 5) % 9);
    const delta = 100 * (2 + (series + i) % 4);
    const thin = random() < 0.5 ? 2 : 4;
    const move = series < 5 ? 0 : 200;
    switch (i) {
      case 0: return [[6, base, high], [thin, base - move, high]];
      case 1: return [[thin, base, high], [5, base + move, high]];
      case 2: return [[thin, base, high], [6 - thin, base + delta, high]];
      case 3: return series % 2
        ? [[5, base, high], [7, base, high - delta]]
        : [[7, high, high + 300], [thin, base, high]];
      case 4: return [[5, base, high], [6, base + delta, high - move]];
      default: return [[thin, base, high], [6 - thin, base + move, high - delta]];
    }
  });
  if (series % 3 === 0) pairs.forEach(pair => pair.reverse());
  sets[series] = shuffle(pairs, random).map(makePair);
  return sets[series];
}

export function checkCeiling(entry, index, series = 0) {
  const pair = pairsFor(series)[index];
  const direction = entry.change === pair.change;
  const evidence = entry.token === pair.b.token;
  return { direction, evidence, right: direction && evidence };
}

const blank = () => ({ change: null, token: null, helped: false });
export const newCeiling = () => ({
  series: 0, archive: [],
  prediction: null, mode: "guide", amount: 4, index: 0, entries: [], draft: blank(), first: [], replay: false,
});
const changeOption = n => Number.isInteger(n) && n >= 0 && n < changes.length;
const validToken = (token, task) => task && [task.b.lower, task.b.upper].includes(token);
const valid = (pair, task) => changeOption(pair?.change) && validToken(pair.token, task)
  && typeof pair.helped === "boolean";

export function ceilingUpdate(book, { type, value }) {
  const { mode, prediction, amount, entries, draft, index, first } = book;
  if (mode === "guide") {
    if (type === "predict" && prediction === null && changeOption(value)) return { ...book, prediction: value };
    if (type === "add" && prediction !== null) return { ...book, mode: "explore", amount: 5 };
    return book;
  }
  if (mode === "explore") {
    if (type === "practice") return { ...book, mode: "practice" };
    if (type === "add" && amount < 8) return { ...book, amount: amount + 1 };
    if (type === "remove" && amount > 1) return { ...book, amount: amount - 1 };
    return book;
  }
  const locked = entries.length > index;
  const done = index === ceilingPairs.length;
  if (type === "explore") return { ...book, mode: "explore",
    draft: locked || done ? draft : { ...draft, helped: true } };
  if (done) {
    if (type === "replay") return { ...book, entries: [], index: 0, replay: true };
    if (type !== "another") return book;
    const archive = book.archive.slice();
    archive[book.series] = first;
    const series = (book.series + 1) % ceilingSetCount;
    return { ...book, series, archive, entries: [], index: 0, first: archive[series] || [], replay: !!archive[series] };
  }
  if (locked) return type === "next" ? { ...book, index: index + 1 } : book;
  if (type === "lesson" && !draft.helped) return { ...book, draft: { ...draft, helped: true } };
  if (type === "change" && changeOption(value)) return { ...book, draft: { ...draft, change: value } };
  const task = pairsFor(book.series)[index];
  if (type === "mark" && validToken(value, task)) return { ...book, draft: { ...draft, token: value } };
  if (type === "commit" && valid(draft, task)) {
    const updated = [...entries, draft];
    return { ...book, entries: updated, first: first.length === index ? updated : first, draft: blank() };
  }
  return book;
}

export function restoreCeiling(saved) {
  const clean = newCeiling();
  if (!changeOption(saved?.prediction)) return clean;
  if (saved.mode === "guide") return { ...clean, prediction: saved.prediction };
  const { mode, amount, index, entries, draft, first, replay, series = 0, archive = [] } = saved;
  const count = ceilingPairs.length;
  if (!Number.isInteger(series) || series < 0 || series >= ceilingSetCount || !Array.isArray(archive)
      || (archive.length !== series && archive.length !== ceilingSetCount)) return clean;
  const validSet = (rows, set = series) => Array.isArray(rows) && rows.length <= count &&
    rows.every((row, i) => valid(row, pairsFor(set)[i]));
  if (!archive.every((rows, i) => validSet(rows, i) && rows.length === count)) return clean;
  if (!["explore", "practice"].includes(mode) || !Number.isInteger(amount) || amount < 1 || amount > 8 ||
      !Number.isInteger(index) || index < 0 || !validSet(entries) || !validSet(first) ||
      (entries.length !== index && entries.length !== index + 1) ||
      typeof replay !== "boolean" || first.length !== (replay ? count : entries.length) || typeof draft?.helped !== "boolean" ||
      (draft.change !== null && !changeOption(draft.change)) ||
      (draft.token !== null && !validToken(draft.token, pairsFor(series)[index]))) return clean;
  if (!replay && first.some((entry, i) => entry.change !== entries[i].change ||
      entry.token !== entries[i].token || entry.helped !== entries[i].helped)) return clean;
  if (archive[series] && !replay) return clean;
  return { mode, prediction: saved.prediction, amount, index, first: archive[series] || first, entries, replay, series, archive,
    draft: index === count || entries.length > index ? blank() : draft };
}

export const getCeiling = () => readProgress(ceilingKey, restoreCeiling);
export const keepCeiling = book => writeProgress(ceilingKey, book);
