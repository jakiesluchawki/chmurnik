import { reportFor } from "./reports.js";

export const signals = {
  visibility: { name: "Widzialność", choices: ["Zmalała", "Wzrosła", "Nie wiadomo"] },
  sky: { name: "Pułap", choices: ["Obniżył się", "Podniósł się", "Bez zmiany"] },
};
const choice = n => Number.isInteger(n) && n >= 0 && n < 3;
export const completePair = pair => choice(pair?.visibility) && choice(pair?.sky);
export const validHandover = pair => typeof pair?.open === "boolean" && typeof pair?.submitted === "boolean"
  && [pair.visibility, pair.sky].every(n => n === null || choice(n)) && (!pair.submitted || completePair(pair));

export function editHandover(pair, type, value) {
  if (type === "compare") {
    return { visibility: null, sky: null, submitted: false, ...pair, open: true };
  }
  if (!pair?.open) return pair;
  if (type === "summary") return { ...pair, open: false };
  if (pair.submitted) return pair;
  if (type === "seal" && completePair(pair)) return { ...pair, submitted: true };
  if (type === "signal" && Object.hasOwn(signals, value?.field) && choice(value.index)) {
    return { ...pair, [value.field]: value.index };
  }
  return pair;
}

const pad = (value, length = 2) => String(value).padStart(length, "0");
const clock = minutes => pad(Math.floor(minutes / 60)) + pad(minutes % 60);
const code = meters => meters >= 10000 ? "9999" : pad(meters, 4);

// These are excerpts, not a second operational report. B is 30 minutes later
// in the same fictional month. No other weather fields are implied by it.
export function handoverFor(number, deck, lesson) {
  const { station, question, decoded } = reportFor(number, deck, lesson);
  const a = {
    stamp: question.time.token,
    visibility: question.visibility.value,
    sky: question.sky.value,
    clouds: decoded.clouds.map(item => item.code),
    ceiling: question.sky.token,
  };
  const time = question.time.value + 30;
  const day = Number(a.stamp.slice(0, 2)) + Math.floor(time / 1440);
  const variant = (number || lesson || 0) % 9;
  const up = [0, 4, 6, 8].includes(variant);
  const higher = Math.min(10000, Math.floor(a.visibility / 1000) * 1000 + 2000);
  const distance = a.visibility === 10000 ? (variant % 3 === 2 ? 10000 : 8000)
    : up ? higher : Math.max(1500, a.visibility - 1000);
  const height = Math.max(500, a.sky + [-600, 600, 0, -400, 800, -500, 0, 0, 400][variant]);
  const lower = (number % 2 ? "FEW" : "SCT") + pad(Math.floor(height / 200), 3);
  const ceiling = (a.ceiling.startsWith("BKN") ? "OVC" : "BKN") + pad(height / 100, 3);
  const b = { stamp: pad(day) + clock(time % 1440) + "Z", visibility: distance,
    sky: height, clouds: [lower, ceiling], ceiling };
  const direction = field => a[field] === b[field] ? 2 : Number(b[field] > a[field]);
  return { station, frames: [a, b].map(frame => ({ ...frame, code: code(frame.visibility) })),
    answer: { visibility: direction("visibility"), sky: direction("sky") } };
}

export function handoverScore(pair, answer) {
  if (!pair?.submitted) return null;
  return Number(pair.sky === answer.sky) + Number(pair.visibility === answer.visibility);
}
