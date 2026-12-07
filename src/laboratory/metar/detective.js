import { shuffle } from "../../lib/recognition.js";
import { readout, reportFor } from "./reports.js";

export const caseKey = "chmurnik:korekta-metar:v1";
export const caseCount = 3;
const fields = ["time", "direction", "visibility", "sky", "temperature", "pressure"];
const ranges = ["2500", "3000", "3500", "4000", "4500", "5000", "6000", "7000", "8000", "9000", "9999"];
const pad = (n, width = 2) => String(n).padStart(width, "0");

// Shuffle from the case number: reloading a draft must not move its answers.
function seeded(index) {
  let n = Math.imul(index + 1, 0x9e3779b9);
  return () => {
    n ^= n << 13;
    n ^= n >>> 17;
    n ^= n << 5;
    return (n >>> 0) / 4294967296;
  };
}

function candidates(skill, task, decoded, random) {
  const { token, value } = task;
  const { wind, dewpoint, temperature } = decoded;
  const offsets = shuffle([-3, -2, -1, 1, 2, 3], random).slice(0, 3);
  switch (skill) {
    case "time":
      return offsets.map(n => token.slice(0, 2) + pad((24 + Math.floor(value / 60) + n) % 24) + token.slice(4));
    case "direction": {
      const turn = n => pad((value + n - 1 + 360) % 360 + 1, 3) + token.slice(3);
      return [turn(180), turn(offsets[0] * 10), token.slice(0, 6) + (wind.gust + 2) + "KT"];
    }
    case "visibility":
      return shuffle(ranges.filter(group => group !== token && Math.abs(ranges.indexOf(group) - ranges.indexOf(token)) <= 3), random).slice(0, 3);
    case "sky":
      return offsets.map(n => token.slice(0, 3) + pad(value / 100 + n, 3));
    case "temperature":
      return shuffle([-1, -2, -3, 1].filter(n => dewpoint + n < temperature), random).slice(0, 3)
        .map(n => token.split("/")[0] + "/" + (dewpoint + n < 0 ? "M" : "") + pad(Math.abs(dewpoint + n)));
    case "pressure":
      return offsets.map(n => "Q" + pad(value + n, 4));
  }
}

function describe(skill, task, { wind, temperature, dewpoint }) {
  const reading = readout(skill, task.value);
  switch (skill) {
    case "time": return ["Dzień i godzina", task.token.slice(0, 2) + " · " + reading];
    case "direction": return ["Wiatr i poryw", "Z " + reading + " · " + wind.speed + " kt, do " + wind.gust + " kt"];
    case "visibility": return ["Widzialność", reading];
    case "sky": return ["Pułap nad lotniskiem", reading];
    case "temperature": return ["Powietrze i punkt rosy", readout(skill, temperature) + " · " + readout(skill, dewpoint)];
    case "pressure": return ["QNH", reading];
  }
}

export function caseFor(index) {
  const report = reportFor(index + 17);
  const { decoded } = report;
  const random = seeded(index);
  const target = shuffle(fields, seeded(713 + Math.floor(index / fields.length)))[index % fields.length];
  const selected = [target, ...shuffle(fields.filter(id => id !== target), random).slice(0, 3)];
  const notes = fields.filter(id => selected.includes(id)).map(id => {
    const task = report.question[id];
    const [label, value] = describe(id, task, decoded);
    const alternatives = shuffle(candidates(id, task, decoded, random), random);
    // The true group appears among the three replacements only for the faulty field.
    const given = id === target ? alternatives.shift() : task.token;
    if (id === target) alternatives.push(task.token);
    return { id, label, value, given, answer: task.token, options: shuffle(alternatives, random) };
  });
  const fault = notes.find(note => note.id === target);
  const groups = report.groups.map(code => code === fault.answer ? fault.given : code);
  const explanation = report.question[target === "direction" && fault.answer.slice(0, 3) === fault.given.slice(0, 3)
    ? "speed" : target].why;
  return { station: report.station, groups, notes, fault, explanation };
}

const blank = () => ({ given: null, replacement: null });
export const newCases = (series = 0) => ({ series, index: 0, entries: [], draft: blank() });
export const caseIndex = state => state.series * caseCount + state.index;
export function assess(puzzle, entry) {
  const found = entry.given === puzzle.fault.given;
  const fixed = found && entry.replacement === puzzle.fault.answer;
  return { found, fixed };
}

export function caseUpdate(state, { type, value }) {
  const { entries, index, draft } = state;
  if (index === caseCount) return type === "again" ? newCases(state.series + 1) : state;
  if (entries.length > index) {
    return type === "next" ? { ...state, index: index + 1 } : state;
  }
  const { notes } = caseFor(caseIndex(state));
  if (type === "mark" && value !== draft.given && notes.some(n => n.given === value)) {
    return { ...state, draft: { given: value, replacement: null } };
  }
  const choices = notes.find(n => n.given === draft.given)?.options;
  if (type === "replace" && choices?.includes(value)) return { ...state, draft: { ...draft, replacement: value } };
  if (type === "commit" && choices?.includes(draft.replacement)) return { ...state, entries: [...entries, draft], draft: blank() };
  return state;
}

export function restoreCases(saved) {
  if (!Number.isInteger(saved?.series) || saved.series < 0 || saved.series > 10000000) return newCases();
  const state = newCases(saved.series);
  if (!Array.isArray(saved.entries) || !Number.isInteger(saved.index)
    || saved.index < 0 || saved.index > caseCount || saved.entries.length > caseCount
    || ![saved.index, saved.index + 1].includes(saved.entries.length)) return state;
  const match = (entry, i) => caseFor(caseIndex(state) + i).notes.find(n => n.given === entry?.given);
  const entries = [];
  for (const entry of saved.entries) {
    if (!match(entry, entries.length)?.options.includes(entry.replacement)) break;
    entries.push({ given: entry.given, replacement: entry.replacement });
  }
  const index = Math.min(saved.index, entries.length);
  const draft = blank();
  if (index === entries.length && index < caseCount) {
    const note = match(saved.draft, index);
    if (note) {
      draft.given = note.given;
      if (note.options.includes(saved.draft.replacement)) draft.replacement = saved.draft.replacement;
    }
  }
  return { ...state, entries, index, draft };
}

let pending;
export function getCases() {
  if (pending) return pending;
  try { return restoreCases(JSON.parse(localStorage.getItem(caseKey))); }
  catch { return newCases(); }
}

export function keepCases(state) {
  try {
    localStorage.setItem(caseKey, JSON.stringify(state));
    pending = null;
    return true;
  } catch {
    pending = state;
    return false;
  }
}
