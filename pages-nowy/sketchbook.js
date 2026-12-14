import { clouds } from "../src/data/clouds.js";
import { plates } from "../src/sky-atlas/plates.js";
import { session } from "./vault.js";

const key = "rysunki";

// The drawing game compares by identity. Only persist references and restore
// them from this edition's catalogue, never from serialized content.
export function readSketchbook(storage = session) {
  const book = [], first = {};
  try {
    const rows = JSON.parse(storage.getItem(key));
    if (Array.isArray(rows)) {
      for (const row of rows.slice(0, plates.length)) {
        const plate = plates.find(item => item.key === row?.key);
        if (!plate || book.includes(plate)) continue;
        book.push(plate);
        const guess = clouds.find(item => item.id === row.guess);
        if (guess && [plate.key, plate.pair].includes(row.reason) && typeof row.practiced === "boolean") {
          first[plate.key] = { guess, reason: row.reason, practiced: row.practiced };
        }
      }
    }
  } catch { /* No session storage or an invalid book. Drawing still works. */ }
  return { book, first };
}

export function recordSketchbook({ book, first }, storage = session) {
  const rows = book.map(({ key }) => {
    const answer = first[key];
    return answer ? { key, guess: answer.guess.id, reason: answer.reason, practiced: answer.practiced } : { key };
  });
  try {
    storage.setItem(key, JSON.stringify(rows));
    return true;
  } catch { return false; }
}
