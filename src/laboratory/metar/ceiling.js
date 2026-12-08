import { readProgress, writeProgress } from "../progress.js";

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
].map(([from, to]) => {
  const a = ceilingScene(...from);
  const b = ceilingScene(...to);
  return { a, b, change: 1 + Math.sign(b.height - a.height) };
});

export function checkCeiling(entry, index) {
  const pair = ceilingPairs[index];
  const direction = entry.change === pair.change;
  const evidence = entry.token === pair.b.token;
  return { direction, evidence, right: direction && evidence };
}

const blank = () => ({ change: null, token: null, helped: false });
export const newCeiling = () => ({
  prediction: null, mode: "guide", amount: 4, index: 0, entries: [], draft: blank(), first: [], replay: false,
});
const changeOption = n => Number.isInteger(n) && n >= 0 && n < changes.length;
const validToken = (token, task) => task && [task.b.lower, task.b.upper].includes(token);
const valid = (pair, i) => changeOption(pair?.change) && validToken(pair.token, ceilingPairs[i])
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
  if (done) return type === "replay" ? { ...book, entries: [], index: 0, replay: true } : book;
  if (locked) return type === "next" ? { ...book, index: index + 1 } : book;
  if (type === "lesson" && !draft.helped) return { ...book, draft: { ...draft, helped: true } };
  if (type === "change" && changeOption(value)) return { ...book, draft: { ...draft, change: value } };
  if (type === "mark" && validToken(value, ceilingPairs[index])) return { ...book, draft: { ...draft, token: value } };
  if (type === "commit" && valid(draft, index)) {
    const updated = [...entries, draft];
    return { ...book, entries: updated, first: first.length === index ? updated : first, draft: blank() };
  }
  return book;
}

export function restoreCeiling(saved) {
  const clean = newCeiling();
  if (!changeOption(saved?.prediction)) return clean;
  if (saved.mode === "guide") return { ...clean, prediction: saved.prediction };
  const { mode, amount, index, entries, draft, first, replay } = saved;
  const count = ceilingPairs.length;
  const validSet = rows => Array.isArray(rows) && rows.length <= count && rows.every(valid);
  if (!["explore", "practice"].includes(mode) || !Number.isInteger(amount) || amount < 1 || amount > 8 ||
      !Number.isInteger(index) || index < 0 || !validSet(entries) || !validSet(first) ||
      (entries.length !== index && entries.length !== index + 1) ||
      typeof replay !== "boolean" || first.length !== (replay ? count : entries.length) || typeof draft?.helped !== "boolean" ||
      (draft.change !== null && !changeOption(draft.change)) ||
      (draft.token !== null && !validToken(draft.token, ceilingPairs[index]))) return clean;
  if (!replay && first.some((entry, i) => entry.change !== entries[i].change ||
      entry.token !== entries[i].token || entry.helped !== entries[i].helped)) return clean;
  return { mode, prediction: saved.prediction, amount, index, first, entries, replay,
    draft: index === count || entries.length > index ? blank() : draft };
}

export const getCeiling = () => readProgress(ceilingKey, restoreCeiling);
export const keepCeiling = book => writeProgress(ceilingKey, book);
