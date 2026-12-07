import { pressureLevels } from "../data/weather-layers.js";
import { pressureSurfaceContext } from "../lib/weather-layers.js";

export const levels = Object.keys(pressureLevels).map(Number)
  .sort((a, b) => pressureLevels[a].altitude - pressureLevels[b].altitude);
export const ground = { min: 0, max: 2200, step: 10 };
export const wholeSky = 10000;
export const coast = 2500;
export const metres = value => value.toLocaleString("pl-PL") + " m";

export function heightReading({ level, terrain }) {
  const reading = pressureSurfaceContext(levels[level], terrain);
  const { pressure, altitude, agl } = reading;
  const title = agl > 0 ? metres(agl) + " nad gruntem"
    : agl === 0 ? "Równo z gruntem" : "Poziom pod terenem";
  const detail = pressure + " hPa ≈ " + metres(altitude) + " n.p.m. · teren: " + metres(terrain) + " n.p.m.";
  return { ...reading, title, detail };
}

// Independent of the pixel size of the balloon, controls and labels.
const horizon = 85.4;
const span = 61.5;
export const elevationY = (metres, max) => horizon - span * metres / max;

// Zoom out progressively. Every higher level must still land higher on screen.
const spanByLevel = [coast, coast, coast, 4400, 6900, wholeSky];
export const heightScale = (...inputs) => Math.max(...inputs.map(({ level }) => spanByLevel[level]));

export function dragHeight(key, start, fraction, max, auto) {
  if (key === "terrain") {
    const delta = fraction * max * 100 / span;
    const snapped = Math.round((start + delta) / ground.step) * ground.step;
    return Math.max(ground.min, Math.min(ground.max, snapped));
  }
  const y = index => elevationY(pressureLevels[levels[index]].altitude, auto ? spanByLevel[index] : max);
  const target = y(start) - fraction * 100;
  let index = 0;
  while (index < levels.length - 1 && target < (y(index) + y(index + 1)) / 2) index++;
  return index;
}
