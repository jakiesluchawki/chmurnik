import { interpolatePressureAtTemperature } from "../../src/lib/sounding.js";

// These four idealised soundings have at most one region of positive
// temperature difference above the starting point. The parcel line is
// supplied as teaching data. This is not a forecast sounding solver.
export function markTrainingProfile(scenario) {
  const { profile } = scenario;
  const samples = profile.filter(level => Number.isFinite(level.parcel));
  const start = samples[0];
  const kelvin = start.temperature + 273.15;
  const dew = start.dewpoint + 273.15;
  // Bolton (1980), equation 22. Dry adiabatic ascent up to saturation.
  const saturation = 56 + 1 / (1 / (dew - 56) + Math.log(kelvin / dew) / 800);
  const lcl = Math.round(start.pressure * (saturation / kelvin) ** 3.5);
  const offsets = samples.map(({pressure, temperature, parcel}) =>
    ({pressure, temperature: parcel - temperature}));
  // Find the positive side of a crossing, not just the equal temperature
  // at launch. In the deep example the parcel is already warmer at LCL.
  const positive = offsets.findIndex((point, i) => i > 0 && point.temperature > 0);
  const lfc = positive > 0
    ? Math.min(lcl, interpolatePressureAtTemperature(offsets.slice(positive - 1, positive + 1)))
    : null;
  const el = lfc ? interpolatePressureAtTemperature(offsets.slice(positive)) : null;
  const freezing = interpolatePressureAtTemperature(profile);
  const levels = { lcl, lfc, el, elUnresolved: lfc !== null && el === null, freezing };
  return {
    ...scenario, levels,
    cloudLayers: scenario.cloudLayers.map(layer => ({...layer, bottom: lcl})),
  };
}
