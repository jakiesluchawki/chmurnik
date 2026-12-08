import { fieldQuestions } from "./observer-questions.js";
import { localDateKey } from "../lib/daily-cloud.js";

const key = "chmurnik:observer:v1";
export const emptyObservation = () => ({ answers: {}, step: 0, resultsOpen: false, alternate: false });

// Keep only a contiguous run of option ids. Never restore scores, notes or photos.
export function resumeObservation(saved, day = localDateKey()) {
  const progress = emptyObservation();
  if (saved?.day !== day) return progress;
  for (const question of fieldQuestions) {
    const answer = saved.answers?.[question.id];
    if (!question.options.some(option => option.id === answer)) break;
    progress.answers[question.id] = answer;
  }
  const count = Object.keys(progress.answers).length;
  const last = Math.min(count, fieldQuestions.length - 1);
  progress.step = Number.isInteger(saved.step) && saved.step >= 0 ? Math.min(last, saved.step) : last;
  progress.resultsOpen = count === fieldQuestions.length && saved.resultsOpen === true;
  progress.alternate = progress.resultsOpen && saved.alternate === true;
  return progress;
}

// An in-page fallback also covers private tabs with sessionStorage disabled.
let memory;

export function readObservation() {
  if (memory !== undefined) return resumeObservation(memory);
  try {
    return resumeObservation(JSON.parse(window.sessionStorage.getItem(key)));
  } catch {
    return emptyObservation();
  }
}

export function rememberObservation(progress) {
  memory = Object.keys(progress.answers).length ? { ...progress, day: localDateKey() } : null;
  try {
    if (memory) window.sessionStorage.setItem(key, JSON.stringify(memory));
    else window.sessionStorage.removeItem(key);
    return true;
  } catch {
    // A previous step must not reappear after a quota failure.
    try { window.sessionStorage.removeItem(key); } catch { /* blocked storage */ }
    return false;
  }
}
