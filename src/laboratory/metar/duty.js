import { skills, scales, reportFor } from "./reports.js";
import { guideOrder, guideReports } from "./examples.js";
import { editHandover, validHandover } from "./handover.js";
import { readProgress, writeProgress } from "../progress.js";

export const dutyKey = "chmurnik:stacja-metar:v1";
const emptyPair = () => ({ value: null, token: null, helped: false });
export const newBook = () => ({
  serial: 0, active: null, guide: null, solo: null, first: null, last: null, best: null,
});
const finished = run => run && run.index === run.order.length;
const full = run => run.order.length === skills.length && !run.correction && run.number > 0;
export const canReviewFullDuty = book => Boolean(finished(book.solo) && book.solo.correction &&
  finished(book.last) && full(book.last) && book.last.number < book.solo.number);
const hasSetting = (skill, value) => scales[skill].values.includes(value);
const matches = (pair, question) => pair.value === question.value && pair.token === question.token;

// A repair is a rehearsal of one revealed answer, never a new scored entry.
// The same checks apply to live edits and old tabs writing a saved shift.
function validRepair(run, repair, report) {
  const { index, entries, order } = run;
  const original = entries[index];
  if (!original || repair?.index !== index || typeof repair.open !== "boolean") return false;
  const question = report.question[order[index]];
  return !matches(original, question) && hasSetting(order[index], repair.value)
    && report.groups.includes(repair.token)
    && (original.value !== question.value || repair.value === original.value)
    && (original.token !== question.token || repair.token === original.token);
}

export function resultFor(run, report = reportFor(run.number, run.deck, run.lesson)) {
  return run.entries.map((entry, index) => {
    const skill = run.order[index];
    const question = report.question[skill];
    const reading = question.value === entry.value;
    const evidence = question.token === entry.token;
    return { ...entry, skill, question, reading, evidence, right: reading && evidence,
      solo: reading && evidence && !entry.helped && run.number > 0 };
  });
}
export const retrySkills = run => resultFor(run).filter(row => !row.right || row.helped).map(row => row.skill);
export const score = run => resultFor(run).filter(row => row.solo).length;

// Solo shifts rotate the order of the instruments. Compare the same skill,
// never the position of two answers, and leave the shorter drills out.
export function progressBySkill({ first, last }) {
  if (!first || !last || first.number === last.number) return [];
  const index = run => new Map(resultFor(run).map(row => [row.skill, row]));
  const a = index(first);
  const b = index(last);
  return skills.map(id => ({ id, first: a.get(id), last: b.get(id) }));
}

function begin(book, mode, correction, lesson = 0) {
  const prior = book[mode];
  if (prior && !finished(prior)) return { ...book, active: mode };
  let order = [...guideOrder];
  let number = 0;
  if (mode === "solo") {
    number = book.serial + 1;
    if (correction) {
      if (!prior || !retrySkills(prior).length) return book;
      order = retrySkills(prior);
      // Consecutive reports differ in all seven readings (tested over each cycle).
    } else {
      const offset = (number * 3) % skills.length;
      order = [...skills.slice(offset), ...skills.slice(0, offset)];
    }
  }
  // The optional handover is played after the original score was recorded.
  // Keep that work with the full card when a short drill takes the solo slot.
  const last = correction && full(prior) ? prior : book.last;
  const deck = correction ? prior.deck : 2;
  return { ...book, serial: number || book.serial, active: mode, last,
    [mode]: { number, order, index: 0, entries: [], draft: emptyPair(), correction,
      ...(deck === 2 ? { deck } : {}), ...(lesson ? { lesson } : {}) } };
}

export function dutyUpdate(book, { type, value }) {
  if (type === "recap") {
    if (canReviewFullDuty(book)) {
      if (value === "last" && (!book.active || book.active === "solo")) return { ...book, active: "last" };
      if (value === "solo" && book.active === "last") return { ...book, active: "solo" };
    }
    return !book.active && (value === "solo" || value === "guide") && finished(book[value])
      ? { ...book, active: value } : book;
  }
  if (type === "start" && (value === "solo" || value === "guide")) return begin(book, value, false);
  if (type === "practice" && book.active === "guide" && finished(book.guide)) {
    return begin(book, "guide", false, ((book.guide.lesson || 0) + 1) % guideReports.length);
  }
  if (type === "restart-guide" && !book.active && book.guide && !finished(book.guide)) {
    return begin({ ...book, guide: null }, "guide", false);
  }
  if (type === "retry") return book.active === "last" ? book : begin(book, "solo", true);
  if (type === "lobby") return { ...book, active: null };
  const run = book[book.active];
  if (!run) return book;
  const change = data => ({ ...book, [book.active]: { ...run, ...data } });
  if (finished(run)) {
    if (run.correction) return book;
    const handover = editHandover(run.handover, type, value);
    return handover === run.handover ? book : change({ handover });
  }
  const { entries, index, draft, order } = run;
  const answered = entries.length > index;
  if (answered) {
    const { repair, ...rest } = run;
    const report = reportFor(run.number, run.deck, run.lesson);
    if (type === "repair" && !repair?.open) {
      const { token, value } = repair || entries[index];
      const opened = { index, token, value, open: true };
      return validRepair(run, opened, report) ? change({ repair: opened }) : book;
    }
    if (repair?.open) {
      if (type === "explain") return change({ repair: { ...repair, open: false } });
      if (type === "repair-read" || type === "repair-mark") {
        const key = type === "repair-read" ? "value" : "token";
        const edit = { ...repair, [key]: value };
        return value !== repair[key] && validRepair(run, edit, report) ? change({ repair: edit }) : book;
      }
      if (!matches(repair, report.question[order[index]])) return book;
    }
    if (type !== "next") return book;
    const next = { ...book, [book.active]: { ...rest, index: index + 1, draft: emptyPair() } };
    if (!finished(next.solo) || book.active !== "solo" || !full(run)) return next;
    const points = score(run);
    return { ...next, first: book.first || next.solo, last: next.solo, best: Math.max(book.best ?? 0, points) };
  }
  if (type === "hint") return change({ draft: { ...draft, helped: true } });
  if (type === "read" && draft.value !== value && (value === null || hasSetting(order[index], value))) {
    return change({ draft: { ...draft, value } });
  }
  if (type === "mark" && reportFor(run.number, run.deck, run.lesson).groups.includes(value)) {
    return change({ draft: { ...draft, token: value } });
  }
  if (type === "commit" && draft.value !== null && draft.token !== null) {
    return change({ entries: [...entries, draft], draft: emptyPair() });
  }
  return book;
}

function restoreRun(run, guide, serial) {
  if (!run || !Number.isSafeInteger(run.number) || run.number < 0 || run.number > serial
    || (run.number === 0) !== guide || !Array.isArray(run.order) || !run.order.length
    || run.order.length > skills.length || new Set(run.order).size !== run.order.length
    || !run.order.every(id => skills.includes(id)) || typeof run.correction !== "boolean"
    || (!run.correction && run.order.length !== skills.length) || (guide && run.correction)
    || !Number.isInteger(run.index) || run.index < 0 || run.index > run.order.length
    || !Array.isArray(run.entries) || run.entries.length > run.order.length
    || ![run.index, run.index + 1].includes(run.entries.length)) return null;
  if (run.deck !== undefined && run.deck !== 2) return null;
  if (run.lesson !== undefined && (!guide || run.deck !== 2 || !Number.isInteger(run.lesson)
    || run.lesson < 0 || run.lesson >= guideReports.length)) return null;
  const report = reportFor(run.number, run.deck, run.lesson);
  const valid = (pair, i, partial) => typeof pair?.helped === "boolean"
    && ((partial && pair.value === null) || (i < run.order.length && hasSetting(run.order[i], pair.value)))
    && ((partial && pair.token === null) || report.groups.includes(pair.token));
  if (!run.entries.every((entry, i) => valid(entry, i, false)) || !valid(run.draft, run.index, true)) return null;
  const { handover, repair, ...core } = run;
  if (finished(run) && !run.correction && validHandover(handover)) core.handover = handover;
  if (validRepair(run, repair, report)) {
    const { index, token, value, open } = repair;
    core.repair = { index, token, value, open };
  }
  return core;
}

export function restoreBook(stored) {
  if (!Number.isSafeInteger(stored?.serial) || stored.serial < 0 || stored.serial > 100000000) return newBook();
  const book = { ...newBook(), serial: stored.serial };
  for (const key of ["guide", "solo", "first", "last"]) {
    const run = restoreRun(stored[key], key === "guide", stored.serial);
    if (key === "solo" && run && run.number !== stored.serial) continue;
    if (["first", "last"].includes(key) && !(finished(run) && full(run))) continue;
    book[key] = run;
  }
  if (book.last && Number.isInteger(stored.best) && stored.best >= 0 && stored.best <= skills.length) {
    book.best = stored.best;
  }
  if (["guide", "solo"].includes(stored.active) && book[stored.active]) book.active = stored.active;
  if (stored.active === "last" && canReviewFullDuty(book)) book.active = "last";
  return book;
}

export const getBook = () => readProgress(dutyKey, restoreBook);
export const keepBook = book => writeProgress(dutyKey, book);
