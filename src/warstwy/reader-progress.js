import { readProgress, writeProgress } from "../laboratory/progress.js";
import { missions } from "./reader-cases.js";
import { hours, models, points } from "./reader-model.js";

export const readerKey = "chmurnik.windy.map.v1";
const fresh = () => ({ decision:null, reason:null, observed:false, helped:false, decisionHelped:false });
const empty = () => ({ first:null, current:fresh() });
const option = (list, i) => Number.isInteger(i) && i >= 0 && i < list.length;

export function phase(task, row) {
  if (row.reason !== null) return "result";
  if (row.decision === null) return "predict";
  return task.field && !row.observed ? "change" : "reason";
}

function valid(task, row) {
  if (!row || ![row.observed, row.helped, row.decisionHelped].every(v => typeof v === "boolean")) return false;
  if (row.decisionHelped && !row.helped) return false;
  if (row.decision === null) return !row.decisionHelped && !row.observed && row.reason === null;
  if (!option(task.choices || points, row.decision) || (!task.field && row.observed)) return false;
  return row.reason === null || (option(task.reasons, row.reason) && (!task.field || row.observed));
}

function restoreTrial(task, saved) {
  if (!valid(task, saved?.first) || saved.first.decision === null) {
    return valid(task, saved?.current) && saved.current.decision === null ? { first:null, current:saved.current } : empty();
  }
  const first = saved.first;
  return { first, current:first.reason !== null && valid(task, saved.current) ? saved.current : first };
}

const settings = { place:[0,1,2], hour:hours, model:models, surface:[true,false] };
export function restoreReader(saved) {
  const free = {};
  for (const [k, values] of Object.entries(settings)) {
    const value = saved?.free?.[k];
    free[k] = values.includes(value) ? value : values[0];
  }
  const layers = {};
  for (const [id, tasks] of Object.entries(missions)) {
    const row = saved?.layers?.[id];
    layers[id] = {
      current:row?.current === "free" || option(tasks, row?.current) ? row.current : 0,
      test:[2,3].includes(row?.test) ? row.test : 1,
      trials:tasks.map((task, i) => restoreTrial(task, row?.trials?.[i])),
    };
  }
  return { layers, free };
}

export const loadReader = () => readProgress(readerKey, restoreReader);
export const saveReader = book => writeProgress(readerKey, book);

export function result(task, row) {
  return row.decision === task.decision && row.reason === task.reason;
}

export function progress(id, layer) {
  const summary = { answered:0, independent:0, review:[] };
  layer.trials.forEach(({ first, current }, i) => {
    if (first?.reason == null) return;
    summary.answered++;
    if (result(missions[id][i], first) && !first.helped) summary.independent++;
    if (!result(missions[id][i], current)) summary.review.push(i);
  });
  return summary;
}

export function updateReader(book, { type:id, value:{ type, value } }) {
  if (!Object.hasOwn(missions, id)) return book;
  const layer = book.layers[id];
  const index = layer.current;
  const commit = patch => ({ ...book, layers:{ ...book.layers, [id]:{ ...layer, ...patch } } });
  if (type === "open" && (option(missions[id], value) || value === "free")) {
    if (index === value) return book;
    const updated = index !== "free" && layer.trials[index].current.decision !== null
      ? updateReader(book, { type:id, value:{ type:"help" } }) : book;
    return { ...updated, layers:{ ...updated.layers, [id]:{ ...updated.layers[id], current:value,
      test:option(missions[id], value) && value !== 0 ? value : layer.test } } };
  }
  if (index === "free") {
    if (Object.hasOwn(settings, type) && settings[type].includes(value)) return { ...book, free:{ ...book.free, [type]:value } };
    return book;
  }
  const task = missions[id][index];
  const { current, first } = layer.trials[index];
  const stage = phase(task, current);
  let move;
  if (type === "help" && stage !== "result" && !current.helped) move = { helped:true };
  else if (type === "decide" && stage === "predict" && option(task.choices || points, value))
    move = { decision:value, decisionHelped:current.helped };
  else if (type === "observe" && stage === "change" && value === task.target) move = { observed:true };
  else if (type === "justify" && stage === "reason" && option(task.reasons, value)) move = { reason:value };
  else if (type === "repeat" && stage === "result") move = fresh();
  else return book;
  const next = { ...current, ...move };
  // Lock the decision immediately. Later help can affect the explanation,
  // but must not overwrite an unaided decision or a finished first attempt.
  const recorded = first?.reason == null && next.decision !== null ? next : first;
  return commit({ trials:layer.trials.map((t, i) => i === index ? { current:next, first:recorded } : t) });
}
