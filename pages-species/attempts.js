// Assessment records stay inside this language's session vault. No answers
// from free exploration are counted as independent evidence.
import { exerciseIds } from "./training.js";

export const topics = [...exerciseIds, "clouds"];
export const keyForCase = (id, index) => id + "-" + index;
const known = new Set(topics.flatMap(id => [keyForCase(id, 0), keyForCase(id, 1)]));
const storeKey = "weather-checks:v1";
const choice = n => Number.isInteger(n) && n >= 0 && n < 3;
const valid = row => row && choice(row.answer) && choice(row.reason) && typeof row.helped === "boolean";

export function readChecks(store) {
  try {
    const data = JSON.parse(store.getItem(storeKey));
    const safe = {};
    for (const id of known) {
      const row = data?.[id];
      if (!row) continue;
      if (!row.first && row.helped === true) safe[id] = { helped: true };
      else if (valid(row.first) && valid(row.last) && Number.isSafeInteger(row.count) &&
        row.count >= 1 && typeof row.passed === "boolean") {
        safe[id] = { first: row.first, last: row.last, passed: row.passed, count: row.count,
          helped: row.helped === true };
      }
    }
    return safe;
  } catch { return {}; }
}

export function matches(item, entry) {
  return entry?.answer === item.answer && entry?.reason === item.reason;
}

export function recordCheck(store, rows, key, item, selection) {
  if (!known.has(key)) return rows;
  const previous = rows[key];
  let next;
  if (selection === "hint") {
    next = { ...previous, helped: true };
  } else {
    if (!choice(selection?.answer) || !choice(selection?.reason)) return rows;
    const entry = { answer: selection.answer, reason: selection.reason, helped: previous?.helped === true };
    next = {
      first: previous?.first || entry,
      last: entry,
      passed: !!previous?.passed || matches(item, entry),
      count: (previous?.count || 0) + 1,
      helped: entry.helped,
    };
  }
  const data = { ...rows, [key]: next };
  try { store.setItem(storeKey, JSON.stringify(data)); } catch { /* Optional, still works in this view. */ }
  return data;
}

export function checkSummary(rows, bank) {
  const count = { tried: 0, independent: 0, solved: 0 };
  for (const id of exerciseIds) {
    bank[id].forEach((item, index) => {
      const row = rows[keyForCase(id, index)];
      if (!row?.first) return;
      count.tried++;
      if (row.passed) count.solved++;
      if (matches(item, row.first) && !row.first.helped) count.independent++;
    });
  }
  return count;
}

// Keep missed cases at the front. Revisiting a case can change its status
// without turning an assisted/corrected first try into an independent one.
export function reviewCases(rows, bank) {
  const queue = [];
  for (const id of exerciseIds) bank[id].forEach((item, index) => {
    const key = keyForCase(id, index);
    const row = rows[key];
    if (!row?.first) return;
    const decision = row.first.answer === item.answer;
    const evidence = row.first.reason === item.reason;
    if (decision && evidence && !row.first.helped) return;
    const issue = !decision && !evidence ? "both" : !decision ? "decision" : !evidence ? "evidence" : "hint";
    queue.push({key, id, index, issue, passed: row.passed});
  });
  return queue.sort((a,b)=>Number(a.passed)-Number(b.passed));
}
