import { clouds } from "../src/data/clouds.js";
import { plates } from "../src/sky-atlas/plates.js";
import { normalizeCloudSearch } from "../src/lib/cloud-search.js";

// WMO International Cloud Atlas, Table 1. Each species belongs only to
// its listed genera. The first three letters are the WMO species symbol.
export const pairs = clouds.flatMap(cloud => cloud.species.map(species => {
  const short = species.slice(0, 3);
  const number = cloud.code.toLowerCase() + "-" + short;
  return {
    cloud, species, number, name: cloud.name + " " + species,
    code: cloud.code + " " + short,
    plate: plates.find(p => p.cloudId === cloud.id && p.speciesId === species),
    url: "https://cloudatlas.wmo.int/en/species-" + cloud.id + "-" + species + "-" + number + ".html",
  };
}));
export const sheet = number => pairs.find(p => p.number === number);
export const byName = (id, term) => pairs.find(p => p.cloud.id === id && p.species === term);
export const speciesLink = p => "#/atlas/gatunki" + (p ? "/" + p.number : "");

// Only repair unambiguous dictated forms. Short codes must match exactly.
export function cloudWords(query) {
  return normalizeCloudSearch(query).replace(/[.·-]+/g, " ").replace(/\s+/g," ").trim()
    .replace(/\b(?:castle lanus|castell?anus|castlelanus)\b/g, "castellanus")
    .replace(/\bstratofi(?:rmis|lbis)\b/g, "stratiformis");
}
export function matchPairs(query) {
  const q = cloudWords(query);
  if (q.length < 2) return [];
  const parts = q.split(" ");
  return pairs.filter(p => {
    const words = (p.name + " " + p.code).toLowerCase().split(" ");
    return parts.every(token => words.some(word => word === token ||
      (token.length >= 4 && word.startsWith(token))));
  });
}
