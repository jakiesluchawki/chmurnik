import { scales } from "./reports.js";

const clamp = (x, upper = 1) => Math.max(0, Math.min(upper, x));
export const angle = (id, index) => {
  const scale = scales[id];
  return scale.circular ? index / scale.values.length * 360 : -135 + index / (scale.values.length - 1) * 270;
};

export function positionFor(id, index) {
  const t = index / (scales[id].values.length - 1);
  if (id === "visibility") return [22 + t * 236, 100];
  return [100, 166 - t * 136];
}

// Map to the same viewBox as the marks, not the size of the page or the label.
export function instrumentIndex(id, x, y) {
  const { values, circular, vertical } = scales[id];
  if (vertical) return Math.round(clamp((166 - y) / 136) * (values.length - 1));
  if (id === "visibility") return Math.round(clamp((x - 22) / 236) * (values.length - 1));
  if (Math.hypot(x - 100, y - 100) < 15) return null;
  const degrees = Math.atan2(x - 100, 100 - y) * 180 / Math.PI;
  return circular ? Math.round((degrees + 360) / 360 * values.length) % values.length
    : Math.round(clamp((degrees + 135) / 270) * (values.length - 1));
}

export function changeIndex(id, index, step) {
  const { values, circular } = scales[id];
  if (index < 0) return step > 0 ? 0 : values.length - 1;
  return circular ? (index + step + values.length) % values.length : clamp(index + step, values.length - 1);
}
