import { localDateKey } from "../../lib/daily-cloud.js";
import { readProgress, writeProgress } from "../progress.js";
import { choices, comparisonFor, compareResult } from "./comparisons.js";
import { getBook, retrySkills } from "./duty.js";
import { skills } from "./reports.js";

export const dailyKey = "chmurnik:depesze-dnia:v1";
export const dailyCount = 3;
const dayMs = 86400000;
// Calendar arithmetic on local date labels, not elapsed 24-hour periods.
const ordinal = day => Date.parse(day + "T00:00:00Z") / dayMs;
const dateAt = n => new Date(n * dayMs).toISOString().slice(0, 10);
const validDate = day => typeof day === "string" && /^20\d\d-\d\d-\d\d$/.test(day)
  && Number.isInteger(ordinal(day)) && dateAt(ordinal(day)) === day;
const empty = () => ({ a: null, b: null, pick: null, helped: false });
const inProgress = book => book.index < dailyCount &&
  (book.entries.length || book.draft.a || book.draft.b || book.draft.pick || book.draft.helped);

export function dailyTask(book, i = book.index) {
  return comparisonFor(ordinal(book.day), book.series, book.order[i]);
}

export function dailyRows(book) {
  return book.entries.map((entry, i) => {
    const task = dailyTask(book, i);
    return { task, entry, ...compareResult(task, entry) };
  });
}

export const dailyScore = book => dailyRows(book).filter(row => row.solo).length;
const missed = book => dailyRows(book).filter(row => !row.solo).map(row => row.task.skill);

// Show the most recent first attempt for each topic; extra series do not
// erase the original difficulty or masquerade as another completed day.
export function topicHistory(history) {
  const last = new Map();
  for (const page of history) for (const { task, solo, correct, decision, a, b } of dailyRows(page)) {
    const status = solo ? "solo" : correct ? "hint" : decision ? "evidence" : a && b ? "decision" : "both";
    last.set(task.skill, { day: page.day, status });
  }
  return skills.map(skill => ({ skill, ...last.get(skill) }));
}

export function weekOf(today, history) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = dateAt(ordinal(today) - 6 + i);
    const card = history.find(page => page.day === day);
    return { day, score: card ? dailyScore(card) : null };
  });
}

function rotation(day, series) {
  const start = ordinal(day) * 2 + series * dailyCount;
  return skills.map((_, i) => skills[(start + i) % skills.length]);
}

// Two slots rotate through all seven instruments. Only the third is adaptive.
// Recent independent success retires a weakness until it is missed again.
export function newDaily(day, history = [], difficult = []) {
  const priorities = new Set(difficult.filter(skill => skills.includes(skill)));
  const recent = history.filter(p => p.day < day && ordinal(day) - ordinal(p.day) < 7);
  for (const page of recent) for (const { task, solo } of dailyRows(page)) {
    if (solo) priorities.delete(task.skill);
    else priorities.add(task.skill);
  }
  // Offset the spare topic by four so two adjacent days don't overlap by default.
  const [a, b, , , fallback] = rotation(day, 0);
  const review = [...priorities].find(skill => skill !== a && skill !== b);
  return { day, series: 0, index: 0, order: [a, b, review || fallback], history: recent, entries: [], draft: empty() };
}

function more(book, topic) {
  const series = book.series + 1;
  const topics = rotation(book.day, series);
  const fresh = topics.filter(skill => !book.order.includes(skill));
  // Leave one place for a different topic, even after three misses. Keep
  // the latest misses so successive difficult rounds rotate the oldest out.
  const limit = dailyCount - 1 - Number(book.order.includes(topic));
  const retry = missed(book).filter(skill => skill !== topic).slice(-limit);
  const order = [...(topic ? [topic] : []), ...retry, ...fresh.filter(skill => skill !== topic)].slice(0, dailyCount);
  return { ...book, series, order, index: 0, entries: [], draft: empty() };
}

export function rollover(book, day, difficult = []) {
  if (book.day === day || (inProgress(book) && book.day < day && ordinal(day) - ordinal(book.day) < 7)) return book;
  return newDaily(day, book.history, difficult);
}

function validField(task, field, value) {
  if (typeof value !== "string") return false;
  return field === "pick" ? Object.hasOwn(choices, value)
    : (field === "a" || field === "b") && task[field].codes.includes(value);
}

export function dailyUpdate(book, { type, value }) {
  if (type === "date" && validDate(value?.day)) return rollover(book, value.day, value.difficult);
  const { entries, index, draft, history } = book;
  if (index === dailyCount) {
    if (type === "practice" && skills.includes(value)) return more(book, value);
    return type === "more" ? more(book) : book;
  }
  if (entries[index]) return type === "next" ? { ...book, index: index + 1 } : book;
  if (type === "hint" && !draft.helped) return { ...book, draft: { ...draft, helped: true } };
  if (type === "commit" && draft.pick && draft.a && draft.b) {
    const answers = [...entries, draft];
    const first = book.series === 0 && answers.length === dailyCount;
    const card = { day: book.day, series: 0, order: book.order, entries: answers };
    return { ...book, entries: answers, draft: empty(), history: first ? [...history, card] : history };
  }
  if (validField(dailyTask(book), type, value) && draft[type] !== value) {
    return { ...book, draft: { ...draft, [type]: value } };
  }
  return book;
}

function readAnswer(task, answer, partial = false) {
  if (typeof answer?.helped !== "boolean") return null;
  const pair = { helped: answer.helped };
  for (const field of ["a", "b", "pick"]) {
    const value = answer[field];
    if (!(partial && value === null) && !validField(task, field, value)) return null;
    pair[field] = value;
  }
  return pair;
}

function readCard(page, complete) {
  if (!validDate(page?.day) || !Number.isInteger(page.series) || page.series < 0 || page.series > 1000000 ||
      !Array.isArray(page.order) || page.order.length !== dailyCount || new Set(page.order).size !== dailyCount ||
      !page.order.every(id => skills.includes(id)) || !Array.isArray(page.entries) || page.entries.length > dailyCount ||
      (complete && (page.series !== 0 || page.entries.length !== dailyCount))) return null;
  const entries = page.entries.map((answer, i) => readAnswer(dailyTask(page, i), answer));
  if (entries.some(item => !item)) return null;
  return { day: page.day, series: page.series, order: page.order, entries };
}

export function restoreDaily(saved, day, difficult = []) {
  if (!saved) return newDaily(day, [], difficult);
  const history = [];
  if (Array.isArray(saved.history)) for (const page of saved.history.slice(-7)) {
    const clean = readCard(page, true);
    if (clean && clean.day <= day && ordinal(day) - ordinal(clean.day) < 7 && clean.day > (history.at(-1)?.day || "")) {
      history.push(clean);
    }
  }
  const last = history.at(-1);
  const fallback = () => last?.day === day ? { ...last, history, index: dailyCount, draft: empty() }
    : newDaily(day, history, difficult);
  const card = readCard(saved, false);
  const index = saved.index;
  if (!card || card.day > day || (last && card.day < last.day) || !Number.isInteger(index) || index < 0 || index > dailyCount ||
      ![index, index + 1].includes(card.entries.length) || (card.series > 0 && last?.day !== card.day)) return fallback();
  if (card.series === 0 && last?.day === card.day) {
    if (index < dailyCount - 1) return fallback();
    return rollover({ ...last, history, index, draft: empty() }, day, difficult);
  }
  if (card.series === 0 && card.entries.length === dailyCount) history.push(card);
  const draft = card.entries.length === index && index < dailyCount && readAnswer(dailyTask(card, index), saved.draft, true);
  return rollover({ ...card, history, index, draft: draft || empty() }, day, difficult);
}

export function dutyFocus() {
  const { last } = getBook();
  return last ? retrySkills(last) : [];
}

export function getDaily() {
  const today = localDateKey();
  const focus = dutyFocus();
  const book = readProgress(dailyKey, raw => restoreDaily(raw, today, focus));
  return rollover(book, today, focus);
}
export const keepDaily = book => writeProgress(dailyKey, book);
