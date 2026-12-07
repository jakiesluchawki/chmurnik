import { compassDirections, windFromCloudMotion } from "../lib/wind.js";
import { readProgress, writeProgress } from "./progress.js";

export const skyLevels = ["Niskie", "Średnie", "Wysokie"];
export const driftKey = "chmurnik:ruch-chmur:v1";

const examples = [45, 90, 315];
const bearing = value => Number.isInteger(value) && value >= 0 && value <= 315 && value % 45 === 0;
const validLevel = level => Number.isInteger(level) && level >= 0 && level < skyLevels.length;

export function restoreDrift(raw) {
  return {
    active: validLevel(raw?.active) ? raw.active : 0,
    motions: examples.map((value, i) =>
      Array.isArray(raw?.motions) && bearing(raw.motions[i]) ? raw.motions[i] : value),
  };
}

export const loadDrift = () => readProgress(driftKey, restoreDrift);
export const saveDrift = state => writeProgress(driftKey, state);

export function editDrift(state, { type, value }) {
  if (type === "reset") return restoreDrift(null);
  if (type === "level" && validLevel(value) && state.active !== value) return { ...state, active: value };
  const motion = state.motions[state.active];
  const next = type === "reverse" ? windFromCloudMotion(motion).from : value;
  if ((type !== "set" && type !== "reverse") || !bearing(next) || next === motion) return state;
  return { ...state, motions: state.motions.map((item, i) => i === state.active ? next : item) };
}

// Bearings grow clockwise from north. A touch near the pivot has no direction.
export function driftAt(x, y, width, height) {
  if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0) return null;
  const east = x / width - 0.5;
  const north = 0.5 - y / height;
  if (Math.hypot(east, north) < 0.09) return null;
  const sector = Math.round(Math.atan2(east, north) * 4 / Math.PI);
  return ((sector + 8) % 8) * 45;
}

const toward = ["północ", "północny wschód", "wschód", "południowy wschód", "południe",
  "południowy zachód", "zachód", "północny zachód"];
const from = ["północy", "północnego wschodu", "wschodu", "południowego wschodu", "południa",
  "południowego zachodu", "zachodu", "północnego zachodu"];

export function describeDrift(motion) {
  const { towardLabel, fromLabel } = windFromCloudMotion(motion);
  const target = toward[compassDirections.indexOf(towardLabel)];
  const origin = from[compassDirections.indexOf(fromLabel)];
  return {
    towardLabel, fromLabel,
    cloud: "na " + target,
    wind: (fromLabel === "E" ? "ze " : "z ") + origin,
  };
}
