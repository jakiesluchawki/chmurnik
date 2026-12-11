import { isTemporary, readProgress } from "../laboratory/progress.js";
import { exercises, grade } from "./cases.js";
import { initialModels, standardBase, pressures } from "./model.js";
import { startStep, instruction } from "./guided.js";

export const storageKey = id => "chmurnik.warstwy.szkic.v1." + id;
export const modes = ["guide", "play", "test"];
const oneOf = (value, allowed) => allowed.includes(value);
const choice = n => Number.isInteger(n) && n >= 0 && n < 4;
const multiple = (n, low, high, step = 1) =>
  Number.isInteger(n) && n >= low && n <= high && (n - low) % step === 0;
const binary = n => n === 0 || n === 1;
const bool = n => typeof n === "boolean";
const location = n => oneOf(n, [0,1,2]);

export function validModel(id, s, step = null) {
  if (!s || typeof s !== "object") return false;
  const free = step === null;
  switch (id) {
    case "cloud-base":
      return location(s.place) && multiple(s.base,300,2600,20) && bool(s.camera) &&
        (s.base === standardBase || !s.camera) && (free || (step === 1 ? s.place === 1 : s.base === standardBase));
    case "wind":
      return location(s.place) && binary(s.day) && oneOf(s.level, ["surface", ...pressures]) &&
        (free || (s.day === 0 && (step !== 1 || s.place === 2)));
    case "cloud-tops":
      return bool(s.pair) && oneOf(s.datum, s.pair ? ["same"] : ["different","same"]) &&
        multiple(s.roof, s.pair ? 2100 : 960, 3300, 60) &&
        oneOf(s.selection, [undefined, "low", "top", "gap"]) &&
        (free || (step === 0 ? !s.pair && s.roof === 2340 : step === 1 ? !s.pair && s.datum === "same" : s.pair && s.roof === 2700));
    case "cloud-bands":
      return multiple(s.low, 1, 9) && multiple(s.high, 2, 8) &&
        multiple(s.offset, 0, 10 - s.high) && (free || s.low === 5 && s.high === 3);
    case "temperature":
      return binary(s.period) && multiple(s.altitude,0,1500,100) && (free || (step === 2 ? s.altitude === 900 : !s.period));
    case "humidity":
      return oneOf(s.dew, [2,8,14]) && multiple(s.temperature, s.dew, 26) && (free || s.dew === 8);
    case "rain-thunder":
      return binary(s.storm) && multiple(s.end,12,15) && bool(s.gauge) && (free ||
        (step === 2 ? s.storm === 1 && s.gauge : s.end === 12 && (step === 0 ? s.storm === 0 : s.gauge)));
    case "cape":
      return location(s.place) && bool(s.revealed) &&
        (free || (step === 2 ? s.place === 2 : s.place < 2 && !s.revealed));
    default:
      return false;
  }
}

function trial() {
  return { count: 0, first: null, last: null, help: false, decision: null, done: false };
}

const validAnswer = a => !!a && bool(a.help) && choice(a.decision) && choice(a.reason);
function validTrial(row) {
  if (!row || !multiple(row.count, 0, 9999) || !bool(row.help) || !bool(row.done)) return false;
  if (row.done && (row.help || row.decision !== null)) return false;
  if (row.decision !== null && !choice(row.decision)) return false;
  if (!row.count) return row.first === null && row.last === null && !row.done;
  if (!validAnswer(row.first) || !validAnswer(row.last)) return false;
  return row.count > 1 || ["decision", "reason", "help"].every(k => row.first[k] === row.last[k]);
}

export function initialRecord(id) {
  return {
    id, mode: "guide", step: 0, completed: 0, checked: false, guide: startStep(id, 0), play: { ...initialModels[id] },
    current: 0, trials: exercises[id].map(trial),
  };
}

export function readRecord(id, serialized) {
  const clean = initialRecord(id);
  if (!serialized || serialized.length > 20000) return clean;
  try {
    const data = JSON.parse(serialized);
    if (data?.id !== id) return clean;
    if (oneOf(data.mode, modes)) clean.mode = data.mode;
    if (multiple(data.completed, 0, 3)) clean.completed = data.completed;
    if (location(data.step) && data.step <= clean.completed && validModel(id, data.guide, data.step)) {
      clean.step = data.step;
      clean.guide = data.guide;
      clean.checked = data.checked === true && clean.completed > clean.step &&
        instruction(id, clean.step, clean.guide).ok;
    }
    if (validModel(id, data.play)) clean.play = data.play;
    if (multiple(data.current, 0, clean.trials.length - 1)) clean.current = data.current;
    clean.trials = clean.trials.map((t, i) => validTrial(data.trials?.[i]) ? data.trials[i] : t);
    return clean;
  } catch {
    return clean;
  }
}

export function changeTrial(record, action, selected) {
  const { current, trials } = record;
  const t = trials[current];
  if (t.done && action !== "again") return record;
  let item;
  switch (action) {
    case "help":
      if (t.help) return record;
      item = { ...t, help: true };
      break;
    case "decide":
      if (t.decision !== null || !choice(selected)) return record;
      item = { ...t, decision: selected };
      break;
    case "justify": {
      if (t.decision === null || !choice(selected)) return record;
      const response = { help: t.help, decision: t.decision, reason: selected };
      item = { ...t, done: true, first: t.first ?? response, last: response,
        count: Math.min(9999, t.count + 1), decision: null, help: false };
      break;
    }
    case "again":
      if (!t.done) return record;
      item = { ...t, done: false };
      break;
    default: return record;
  }
  return { ...record, trials: trials.map((other, i) => i === current ? item : other) };
}

// Leaving a half-answered question for the practice material counts as help,
// even if a different case is selected just before switching modes.
export function switchMode(record, mode) {
  if (!oneOf(mode, modes) || record.mode === mode) return record;
  if (record.mode !== "test") return { ...record, mode };
  const trials = record.trials.map(t => t.decision !== null ? { ...t, help: true } : t);
  return { ...record, trials, mode };
}

export function score(record) {
  const results = record.trials.map((entry, i) => {
    const item = exercises[record.id][i];
    return { first: entry.first && grade(item, entry.first), help: entry.first?.help,
      last: entry.last && grade(item, entry.last) };
  });
  return {
    answered: results.filter(t => t.first).length,
    independent: results.filter(t => t.first?.correct && !t.help).length,
    help: results.filter(t => t.help).length,
    review: results.flatMap((t, i) => t.first && !t.last.correct ? [i] : []),
  };
}

export function practiceSummary(book, ids) {
  const summary = { answered:0, independent:0, total:0, review:[] };
  for (const id of ids) {
    const record = book[id];
    const result = score(record);
    summary.total += record.trials.length;
    summary.answered += result.answered;
    summary.independent += result.independent;
    for (const index of result.review) summary.review.push({ id, index });
  }
  return summary;
}

export function revisit(record, index) {
  if (!score(record).review.includes(index)) return record;
  const open = { ...record, mode:"test", current:index };
  return open.trials[index].done ? changeTrial(open, "again") : open;
}

export function loadBook(ids, storage) {
  let temporary = false;
  const book = {};
  for (const id of ids) {
    const key = storageKey(id);
    if (isTemporary(key)) {
      // The in-memory attempt is newer than the last successful write.
      book[id] = readProgress(key, () => initialRecord(id));
      temporary = true;
      continue;
    }
    let serialized = null;
    try { serialized = storage().getItem(key); } catch { temporary = true; }
    book[id] = readRecord(id, serialized);
  }
  return { book, temporary };
}
