import { getTaxonomyTerm, taxonomyTerms } from "../../data/encyclopedia.js";
import { matchingCue, normalizeCloudSearch } from "../../lib/cloud-search.js";
import { galleryFeatures } from "../../laboratory/photo-clues.js";
import { fieldExample } from "../observations.js";
import { plateFor, plates } from "../plates.js";
import { fieldPhotos } from "./credits.js";
import { examples } from "./examples.js";
import { onLocation } from "./onLocation.js";

// Only borrow an existing photograph when that exact feature was checked in it.
// A genus match alone is not evidence that a species, variety or origin is visible.
const sharedPhotos = {
  uncinus: "unc", lenticularis: "lens", nebulosus: "st",
  humilis: "humilis", mediocris: "mediocris", incus: "incus",
};

export function studyPlate(plate) {
  const { term, points, drawing: areas } = onLocation[plate.key];
  const photo = fieldExample(plate);
  const features = term ? examples[term].clues.map(c => c.photo) : points;
  return {
    id: plate.key, label: plate.name, art: [plate.key], alt: plate.view,
    plate, photo, photoAlt: photo.note, wmo: plate.url,
    clues: plate.clues.map((drawing, i) => ({
      title: drawing.title, drawing: { ...drawing, area: areas[i] }, photo: features[i],
    })),
  };
}

export function studyTerm(term) {
  const entry = examples[term.id];
  const shared = sharedPhotos[term.id];
  const photo = fieldPhotos[term.id]
    ? { ...fieldPhotos[term.id], local: term.id }
    : shared ? fieldExample(plateFor(shared)) : term.image;
  return { ...entry, id: term.id, photo, related: getTaxonomyTerm(entry.other) };
}

export { galleryFeatures };

export function illustrates(plate, termId) {
  return Boolean(termId && (plate.speciesId === termId || plate.featureIds?.includes(termId)
    || plate.varietyIds?.includes(termId)));
}

// Keep visual vocabulary in the same lazy bundle as the drawings.
export const illustratedTerms = taxonomyTerms.map(term => ({
  ...term,
  cues: examples[term.id].clues.map(point => point.title),
}));

// Keep a plate distinct from an index term: Nimbostratus, for example,
// has no species to which we could attach the two landmarks.
const sheets = plates.map(p => ({ ...p, cues: p.clues.map(point => point.title) }));

export function matchingSheets(query) {
  const name = normalizeCloudSearch(query).replace(/\s+/g, " ");
  if (!name) return [];
  return sheets.filter(p => matchingCue(p, name) !== null ||
    normalizeCloudSearch(p.label) === name || normalizeCloudSearch(p.name) === name);
}

export function variantFor(cloud, termId, photoId, initialPlate) {
  const matches = plates.filter(p => p.cloudId === cloud.id);
  const previous = matches.find(p => p.key === initialPlate);
  if (previous) return previous;
  return matches.find(p => illustrates(p, termId)) || matches.find(p => p.key === galleryFeatures[photoId]?.[0]) || matches[0];
}

// Keep image-space coordinates independent of display size, pin placement and zoom.
export function studyArt([key, row]) {
  const strip = row !== undefined;
  return { key, row, width: strip ? 1024 : 1536, height: strip ? 512 : 1024 };
}

export function zoomFor([x, y, width, height]) {
  const scale = Math.min(3.2, Math.max(1.35, 83 / Math.max(width, height)));
  const shift = value => Math.max(100 - 100 * scale, Math.min(0, 50 - value * scale));
  return { scale, left: shift(x), top: shift(y) };
}

const clamp = (v, min, max) => Math.min(Math.max(min, v), max);

// Offset the 44 px hit targets from small details. The connector always ends
// at the actual landmark, even in a portrait photo or on a narrow phone.
export function placePins(areas, width, height) {
  const points = areas.map(([x, y, w, h]) => ({
    x: x * width / 100, y: y * height / 100, w: w * width / 100, h: h * height / 100,
  }));
  const places = [];
  for (const point of points) {
    const dx = Math.min(78, point.w / 2 + 19);
    const dy = Math.min(63, point.h / 2 + 19);
    const candidates = [[0, -dy], [0, dy], [-dx, 0], [dx, 0],
      [-dx, -dy], [dx, -dy], [-dx, dy], [dx, dy]];
    const choices = candidates.map(([a, b]) => {
      const x = clamp(point.x + a, 22, width - 22);
      const y = clamp(point.y + b, 22, height - 22);
      const distance = Math.hypot(x - point.x, y - point.y);
      const overlaps = places.some(p => Math.abs(x - p.x) < 45 && Math.abs(y - p.y) < 45);
      const covers = points.some(p => Math.hypot((x - p.x) / (p.w / 2 + 14), (y - p.y) / (p.h / 2 + 14)) < 1);
      const cost = (overlaps ? 2000 : 0) + (distance < 25 ? 500 : 0) + (covers ? 150 : 0) + distance;
      return { x, y, cost };
    });
    places.push(choices.sort((a, b) => a.cost - b.cost)[0]);
  }
  return places;
}
