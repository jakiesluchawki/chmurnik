import { languageStore } from "../vault.js";
import { isReader, languageHref, reportFields } from "./language.js";

export const locale = __SPECIES_EN__ ? "en" : "pl";
export const otherLocale = locale === "en" ? "pl" : "en";

// Consume at most once per document, even across a React re-render. Until
// a language change, the mounted reader keeps the draft only in memory.
let incoming = languageStore.receive(locale, location.hash);
let current;
export const initialReader = () => incoming;
export function offerReport(state) {
  incoming = null;
  const snapshot = reportFields(state);
  current = snapshot;
  return () => { if (current === snapshot) current = null; };
}
export const hasReport = () => Boolean(current && isReader(location.hash));
let chapter;
let exercise;
const listeners = new Set();
export function refreshSwitchLinks() {
  for (const listener of listeners) listener();
}
export function watchSwitchLinks(listener) {
  listeners.add(listener);
  window.addEventListener("hashchange", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("hashchange", listener);
  };
}
export function offerChapter(module, number) {
  const entry = { module, number };
  chapter = entry;
  refreshSwitchLinks();
  return () => {
    if (chapter !== entry) return;
    chapter = null;
    refreshSwitchLinks();
  };
}
export function offerExercise(route, link) {
  const entry = { route, link };
  exercise = entry;
  refreshSwitchLinks();
  return () => {
    if (exercise !== entry) return;
    exercise = null;
    refreshSwitchLinks();
  };
}
export function switchHref(target) {
  if (exercise?.link && location.hash === exercise.route)
    return languageHref(target, { hash: exercise.link });
  return languageHref(target, location, chapter);
}
export const otherHref = () => switchHref(otherLocale);
export function readyToLeave(target) {
  return !hasReport() || languageStore.pass(current, target);
}
