// In-memory moves survive navigation when storage is denied or its quota is full.
// Never send them anywhere, or show an older saved draft over those moves.
const pending = new Map();

export const isTemporary = key => pending.has(key);

export function readProgress(key, restore) {
  if (pending.has(key)) return pending.get(key);
  try { return restore(JSON.parse(localStorage.getItem(key))); }
  catch { return restore(null); }
}

export function writeProgress(key, current) {
  try {
    localStorage.setItem(key, JSON.stringify(current));
    pending.delete(key);
    return true;
  } catch {
    pending.set(key, current);
    return false;
  }
}
