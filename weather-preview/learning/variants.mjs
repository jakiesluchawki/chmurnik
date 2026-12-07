import { heightReference, icingConditions, selectedSounding, skyReport, tafAt } from "./science.mjs";

const pending = new Map();
const storageKey = id => "chmurnik:pracownia:porownanie:v1:" + id;

// Keep independently saved variants through route changes without touching lesson progress.
export function validVariant(fields, input, initial) {
  if (!input || typeof input !== "object" || Array.isArray(input) ||
    Object.keys(input).length !== fields.length) return false;
  return fields.every(({ key, options, min, max, step = 1 }) => {
    if (!Object.hasOwn(input, key)) return false;
    const value = input[key];
    if (options) return (value === "" && initial[key] === "") || options.some(([id]) => id === value);
    if (!Number.isFinite(value)) return false;
    const units = (value - min) / step;
    return value >= min && value <= max && Math.abs(units - Math.round(units)) < 1e-7;
  });
}

export function readVariants(id, fields, initial) {
  const values = [null, null];
  const key = storageKey(id);
  let raw = pending.get(key);
  if (!raw) {
    try { raw = JSON.parse(sessionStorage.getItem(key)); } catch { return values; }
  }
  return values.map((_, i) => validVariant(fields, raw?.[i], initial) ? raw[i] : null);
}

export function writeVariants(id, pair) {
  const key = storageKey(id);
  try {
    sessionStorage.setItem(key, JSON.stringify(pair));
    pending.delete(key);
    return true;
  } catch {
    pending.set(key, pair);
    return false;
  }
}

export function controlDisplay(control, value) {
  if (control.options) return control.options.find(([id]) => id === value)?.[1] || "Nie wybrano";
  if (control.key === "base") return value * 100 + " ft AGL";
  if (control.key === "hour") return value + ":00 UTC";
  if (control.key === "level") return selectedSounding(value).pressure + " hPa";
  if (control.key === "phase") return ["Rozwój", "Dojrzałość", "Zanik"][value];
  const space = ["°C", "°", "%"].includes(control.unit) ? "" : " ";
  return String(value) + (control.unit ? space + control.unit : "");
}

export function variantResult(id, input) {
  if (id === "metar") {
    if (input.product === "taf") {
      const result = tafAt(input.hour);
      return [result.base, result.temporary].filter(Boolean).join(" · ");
    }
    const result = skyReport(input);
    return result.groups + " · pułap " + result.ceiling + " ft AGL";
  }
  if (id === "wysokosc") {
    const { msl, terrain, belowGround, agl } = heightReference(input);
    return msl + " m MSL · " + (belowGround ? terrain - msl + " m pod terenem" : agl + " m AGL");
  }
  if (id === "oblodzenie") return icingConditions(input).amount > 0
    ? "W modelu narasta lód." : "W modelu nie przybyło lodu.";
  return null;
}
