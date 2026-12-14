import { plates } from "../../src/sky-atlas/plates.js";
import { illustratedTerms } from "../../src/sky-atlas/cechy/studies.js";
import { restoreCases } from "../../src/laboratory/metar/detective.js";
import { journeys } from "./routes.js";

export const storageKey = "proby.chmurnik.teren.v1";
const allowed = new Set([
  ...plates.map(p => "plansza/" + p.key),
  ...illustratedTerms.map(t => "encyclopedia/" + t.id),
]);

export function toggleSaved(saved, key) {
  if (!allowed.has(key)) return saved;
  return saved.includes(key) ? saved.filter(item => item !== key) : [key, ...saved];
}

export function inspected(state, index, cue) {
  const focus = [...state.focus];
  focus[index] = cue;
  return { ...state, focus };
}

export function judge(check, answer) {
  const name = check.sheet.cloudId === answer?.name;
  const evidence = check.best === answer?.reason;
  return { name, evidence, right: name && evidence };
}

// Looking at the other plate doesn't count as having examined it.
export function completed(state) {
  if (state.focus.some(i => i === null)) return 0;
  if (!state.compared) return 1;
  const next = state.answers.findIndex(a => !a.first);
  return next < 0 ? 4 : 2 + next;
}

export function nextTrip(trip, trips, routes = journeys) {
  const sequence = [...routes.slice(trip.index + 1), ...routes.slice(0, trip.index)];
  return sequence.find(t => !trips[t.id] || completed(trips[t.id]) < 4);
}

export function submit(answer) {
  const { name, reason } = answer.draft;
  if (!name || reason === null || (answer.last && !answer.retry)) return answer;
  return { first: answer.first || answer.draft, last: answer.draft, draft: answer.draft, retry: false, choosingClue: false };
}

const emptyDraft = { name: null, reason: null };
export function revise(answer) {
  return { ...answer, draft: emptyDraft, retry: true, choosingClue: false };
}

export function summarize(trip, state) {
  const rows = trip.checks.map((check, i) => {
    const { first, last } = state.answers[i];
    return { check, i, seen: Boolean(first), first: judge(check, first).right, last: judge(check, last).right };
  });
  return {
    rows, first: rows.filter(row => row.first).length,
    repeat: rows.filter(row => row.seen && !row.last),
  };
}

export function answeredFrames(trips, routes = journeys) {
  return routes.flatMap(trip => trips[trip.id] ? summarize(trip, trips[trip.id]).rows
    .filter(row => row.seen).map(row => ({ ...row, trip })) : []);
}

export function revisitFrame(journal, trip, index, retry) {
  const state = journal.trips[trip.id];
  const answer = state?.answers[index];
  if (!answer?.first) return journal;
  const answers = [...state.answers];
  answers[index] = retry ? (answer.retry ? answer : revise(answer)) :
    { ...answer, draft: answer.last, retry: false, choosingClue: false };
  const next = { ...state, stage: index + 2, answers };
  return { ...journal, active: trip.id, trips: { ...journal.trips, [trip.id]: next } };
}

function restoreAnswer(trip, check, saved) {
  const read = value => {
    const name = trip.choices.find(c => c.id === value?.name)?.id ?? null;
    const reason = name && Number.isInteger(value?.reason) && check.reasons[value.reason] ? value.reason : null;
    return { name, reason };
  };
  const entry = value => value.reason === null ? null : value;
  const first = entry(read(saved?.first));
  const last = first && (entry(read(saved?.last)) || first);
  const retry = !!last && saved?.retry === true;
  const draft = last && !retry ? last : read(saved?.draft);
  const choosingClue = !!draft.name && (!last || retry) && saved?.choosingClue === true;
  return { first, last, draft, retry, choosingClue };
}

export function tripState(trip, saved) {
  const mark = Array.isArray(saved?.mark) && saved.mark.length === 2 &&
    saved.mark.every(n => Number.isFinite(n) && n >= 0 && n <= 100) ? saved.mark : null;
  const focus = trip.sheets.map((sheet, i) => {
    const cue = saved?.focus?.[i];
    return Number.isInteger(cue) && sheet.clues[cue] ? cue : null;
  });
  const compared = !!mark && !focus.includes(null) && saved?.compared === true;
  const state = {
    stage: 0, selected: saved?.selected === 1 ? 1 : 0, focus, mark, compared,
    answers: trip.checks.map((check, i) => restoreAnswer(trip, check, compared ? saved?.answers?.[i] : null)),
  };
  if (Number.isInteger(saved?.stage)) state.stage = Math.max(0, Math.min(saved.stage, completed(state)));
  return state;
}

export function restoreJournal(raw, routes = journeys) {
  let saved;
  try { saved = JSON.parse(raw); } catch { saved = null; }
  const valid = Array.isArray(saved?.saved) ? saved.saved.filter(item => allowed.has(item)) : [];
  return {
    saved: [...new Set(valid)],
    active: routes.find(trip => trip.id === saved?.active)?.id || routes[0].id,
    metar: restoreCases(saved?.metar),
    bench: saved?.bench === true,
    trips: Object.fromEntries(routes.filter(t => saved?.trips?.[t.id])
      .map(t => [t.id, tripState(t, saved.trips[t.id])])),
  };
}

export function readJournal() {
  try { return restoreJournal(window.sessionStorage.getItem(storageKey)); }
  catch { return restoreJournal(null); }
}

export function saveJournal(state) {
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify(state));
    return true;
  } catch { return false; }
}
