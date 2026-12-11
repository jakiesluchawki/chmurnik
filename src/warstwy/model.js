import { pressureLevels } from "../data/weather-layers.js";

// One valley, two calibrated illustrations. Coordinates belong to the artwork,
// never to the labels overlaid on it or to the size of the viewport.
export const sites = [
  { name: "Lotnisko", at: "na lotnisku", over: "nad lotniskiem", ground: 300, x: 393 },
  { name: "Przełęcz", at: "na przełęczy", over: "nad przełęczą", ground: 900, x: 992 },
  { name: "Grań", at: "na grani", over: "nad granią", ground: 2400, x: 1619 },
];
export const groundPath = "M0 565 L540 565 Q607 555 691 537 L817 509 Q876 487 937 488 L1060 488 Q1170 484 1245 467 L1320 439 L1394 417 L1440 391 L1475 365 L1500 368 L1545 347 L1589 317 L1619 295 L1658 325 L1694 341 L1719 344 L1755 368 L1808 384 L1912 421 L1983 439";
export const aboveGround = groundPath.replace("M0 565", "M0 0 V565") + " V0 Z";
export const altitudeY = h => 565 - (h - 300) * 270 / 2100;
export const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

// A grip moves by a difference in screen coordinates. Starting slightly off
// its centre must not change the cloud height on the first frame.
export function dragAltitude(value, deltaY, height, min, max, step) {
  if (height <= 0) return value;
  const delta = -deltaY * 793 / height * 2100 / 270;
  return clamp(value + Math.round(delta / step) * step, min, max);
}
export const nearestPoint = x => sites.reduce((chosen, s, i) =>
  Math.abs(s.x - x) < Math.abs(sites[chosen].x - x) ? i : chosen, 0);
export const m = n => n + "\u00a0m";
export const kt = n => n + "\u00a0kt";
export const pc = n => n + "%";
const decimal = new Intl.NumberFormat("pl-PL", { maximumFractionDigits: 1 });
export const celsius = n => decimal.format(n) + "\u00a0°C";
export const mm = n => decimal.format(n) + "\u00a0mm";
export const pressureName = l => l === "surface" ? "10\u00a0m" : l + "\u00a0hPa";
export const pressures = ["925", "850", "700"];
export const windDays = [
  {
    heights: Object.fromEntries(pressures.map(l => [l, pressureLevels[l].altitude])),
    speeds: { surface:[8,14,20], 925:[16,null,null], 850:[30,24,null], 700:[42,44,48] },
  },
  {
    heights: { 925:960, 850:1660, 700:3200 },
    speeds: { surface:[12,21,24], 925:[10,16,null], 850:[19,22,null], 700:[29,31,34] },
  },
];

export function windReading({ day, place, level }) {
  const spot = sites[place];
  const { heights, speeds } = windDays[day];
  const surface = level === "surface";
  const height = surface ? spot.ground + 10 : heights[level];
  const gap = height - spot.ground;
  const speed = gap > 0 ? speeds[level][place] : null;
  const firstFree = pressures.find(l => heights[l] > spot.ground);
  return { spot, height, surface, gap, speed, firstFree };
}

export const standardBase = 720;
export const slabDepth = 540;

export function layerReading(ground, base, top) {
  if (base >= top) throw new RangeError("Wierzch musi leżeć wyżej niż podstawa.");
  // A signed altitude difference may be negative; an observed base AGL may not.
  const side = ground < base ? "below" : ground === base ? "bottom" :
    ground < top ? "within" : ground === top ? "top" : "above";
  const clearance = Math.max(0, base - ground, ground - top);
  return { base, top, side, clearance, baseAGL: ground <= base ? base - ground : null };
}

export function cloudReading({ place, base }) {
  const spot = sites[place];
  return { ...layerReading(spot.ground, base, base + slabDepth), spot };
}

export const cloudRelation = {
  below: "Pod warstwą", bottom: "Na dolnej granicy", within: "W chmurze",
  top: "Na górnej granicy", above: "Nad warstwą",
};

export function topsReading({ roof, pair, datum }) {
  const g = sites[0].ground;
  const decks = pair ? [[900, 1260], [2040, roof]] : [[900, roof]];
  const from = datum === "same" ? 0 : g;
  const depth = decks.reduce((sum, [bottom, top]) => sum + top - bottom, 0);
  const extent = roof - decks[0][0];
  const missing = extent - depth;
  return { decks, from, lower: decks[0][0] - from, extent, depth, missing };
}

// Each square represents one equally weighted direction, not a cloud species,
// a tenth of an okta or a fraction of an aviation forecast.
export function covered({ low, high, offset }) {
  const cells = Array.from({ length: 10 }, (_, i) => ({
    low: i < low, high: i >= offset && i < offset + high,
  }));
  const common = cells.filter(c => c.low && c.high).length;
  return { cells, common, total: low + high - common };
}

export const profiles = [
  [[0, 3], [300, 6], [600, 9], [900, 7], [1200, 5], [1500, 3]],
  [[0, 16], [300, 14], [600, 12], [900, 10], [1200, 8], [1500, 6]],
];

export function temperatureReading({ period, altitude }) {
  const profile = profiles[period];
  const i = clamp(Math.floor(altitude / 300), 0, profile.length - 2);
  const [a, t] = profile[i];
  const [b, u] = profile[i + 1];
  const temp = Math.round(10 * (t + (u - t) * (altitude - a) / (b - a))) / 10;
  const difference = Math.round(10 * (temp - profile[0][1])) / 10;
  return { profile, temp, difference };
}

export function humidityReading({ temperature, dew }) {
  if (temperature < dew) throw new RangeError("Próba kończy się przy nasyceniu.");
  const term = t => 17.67 * t / (243.5 + t);
  const rh = 100 * Math.exp(term(dew) - term(temperature));
  return { rh: Math.round(rh), diff: temperature - dew, saturated: temperature === dew };
}

// Hourly amounts (tenths of a mm) are observed over intervals; the instrument
// at the end of each interval is a separate instantaneous observation.
export const rainSeries = [
  { sums: [24, 6, 0, 0, 0, 10], now: [true, false, false, false, false, true] },
  { sums: [0, 0, 30, 12, 0, 0], now: [false, false, true, false, false, false] },
];
export const hour = n => String(n).padStart(2, "0") + ":00";

export function rainReading({ storm, end }) {
  const { sums, now } = rainSeries[storm];
  const buckets = sums.slice(end - 12, end - 9);
  return { buckets, sum: buckets.reduce((a, b) => a + b, 0) / 10,
    current: now[end - 10], from: end - 3 };
}

export const storms = [
  { name: "Zachód", cape: 1500, cin: -110, trigger: "brak wyraźnego unoszenia",
    observation: "Nad łąką widać małe chmury. Stacja nie wykryła wyładowań.",
    alt: "Niewielkie kłębki nad polem.", picture: "small" },
  { name: "Wschód", cape: 1500, cin: -15, trigger: "napływ na stok, silne unoszenie",
    observation: "Nad stokiem urosła chmura z kowadłem. Stacja wykryła wyładowania.",
    alt: "Wysoka chmura z rozłożystym kowadłem.", picture: "tall" },
  { name: "Północ", cape: 2600, cin: -185, trigger: "słabe unoszenie",
    observation: "W tej próbie zostało kilka kłębków. Bez zarejestrowanych wyładowań.",
    alt: "Małe kłębki nad wodą i łąką.", picture: "small" },
];

export const initialModels = {
  "cloud-base": { place: 0, base: standardBase, camera: true },
  wind: { place: 0, level: "850", day: 0 },
  "cloud-tops": { roof: 2340, datum: "different", pair: false },
  "cloud-bands": { low: 5, high: 3, offset: 1 },
  temperature: { altitude: 0, period: 0 },
  humidity: { dew: 8, temperature: 18 },
  "rain-thunder": { storm: 0, end: 12, gauge: false },
  cape: { place: 0, revealed: false },
};
