import { readProgress, writeProgress } from "../progress.js";
import { changes, lineCount, machineFor } from "./encoding.js";
import { reportPeriod } from "./reports.js";

export const machineKey = "chmurnik:maszyna-depesz:v1";
const blank = () => ({ parts: [], text: "", change: null, helped: false });
export const newMachine = (series = 0) => ({ series, mode: null, index: 0, entries: [], draft: blank() });
const validMode = mode => mode === "memory" || mode === "keys";
const input = text => typeof text === "string" && /^[A-Z0-9 /-]{0,16}$/.test(text);
const normalized = text => text.trim().replace(/ +/g, " ");
export const fromMemory = book => book.mode === "memory" && !book.draft.helped;

export function typedCode(value) {
  if (typeof value !== "string") return null;
  const text = value.toUpperCase().replace(/[−–‑]/g, "-").replace(/[\u00a0\u202f]/g, " ");
  return input(text) ? text : null;
}

export function machineLine(book, step) {
  const { parts, text, change, helped } = book.draft;
  const manual = fromMemory(book);
  const values = step.fields.map((field, i) => parts[i] ?? "…");
  const code = manual ? normalized(text) : step.print(...values);
  const ready = (manual ? !!code : !values.includes("…")) && (!step.change || !!change);
  return { code, change, helped, ready };
}

export function machineUpdate(book, { type, value }) {
  const { series, index, mode, entries, draft } = book;
  if (!mode) return type === "start" && validMode(value) ? { ...book, mode: value } : book;
  if (index === lineCount) return type === "more" ? newMachine((series + 1) % reportPeriod) : book;
  if (entries[index]) return type === "next" ? { ...book, index: index + 1 } : book;
  const step = machineFor(series).steps[index];
  const update = changes => ({ ...book, draft: { ...draft, ...changes } });
  if (type === "hint" && !draft.helped) return update({ helped: true, text: "" });
  if (type === "type" && fromMemory(book)) {
    const text = typedCode(value);
    if (text !== null && text !== draft.text) return update({ text });
  }
  if (type === "part" && !fromMemory(book) && Number.isInteger(value?.i) && step.fields[value.i]?.options.includes(value.code)) {
    if (draft.parts[value.i] === value.code) return book;
    return update({ parts: step.fields.map((_, i) => i === value.i ? value.code : draft.parts[i] ?? null) });
  }
  if (type === "change" && step.change && changes.includes(value) && value !== draft.change) return update({ change: value });
  if (type === "commit") {
    const { ready, ...line } = machineLine(book, step);
    if (ready) return { ...book, entries: [...entries, line], draft: blank() };
  }
  return book;
}

function restoreDraft(step, saved, mode) {
  const helped = saved?.helped === true;
  const manual = mode === "memory" && !helped;
  const parts = !manual && Array.isArray(saved?.parts) && saved.parts.length
    ? step.fields.map((field, i) => field.options.includes(saved.parts[i]) ? saved.parts[i] : null) : [];
  return {
    parts, helped, text: manual && input(saved?.text) ? saved.text : "",
    change: step.change && changes.includes(saved?.change) ? saved.change : null,
  };
}

export function restoreMachine(saved) {
  if (!Number.isInteger(saved?.series) || saved.series < 0 || saved.series >= reportPeriod) return newMachine();
  const book = newMachine(saved.series);
  if (!validMode(saved.mode) || !Array.isArray(saved.entries) || !Number.isInteger(saved.index)) return book;
  book.mode = saved.mode;
  const { steps } = machineFor(book.series);
  for (const [i, line] of saved.entries.slice(0, lineCount).entries()) {
    if (!input(line?.code) || !line.code || normalized(line.code) !== line.code || typeof line.helped !== "boolean" ||
        (steps[i].change ? !changes.includes(line.change) : line.change !== null)) break;
    book.entries.push({ code: line.code, helped: line.helped, change: line.change });
  }
  book.index = saved.index === book.entries.length - 1 && saved.index >= 0 ? saved.index : book.entries.length;
  if (steps[book.index] && !book.entries[book.index] && saved.entries.length === book.index) {
    book.draft = restoreDraft(steps[book.index], saved.draft, book.mode);
  }
  return book;
}

export const getMachine = () => readProgress(machineKey, restoreMachine);
export const keepMachine = book => writeProgress(machineKey, book);
