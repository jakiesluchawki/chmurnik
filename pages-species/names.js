import { clouds } from "../src/data/clouds.js";
import { getCloudProfile, taxonomyTerms } from "../src/data/encyclopedia.js";
import { pairs, cloudWords, byName, speciesLink } from "./pairs.js";
import { originHref } from "./origins.js";

// WMO International Cloud Atlas §2.1.5, tables 3–5. Keep codes case
// insensitive. In particular flu = fluctus, flm = flumen.
// https://cloudatlas.wmo.int/en/cloud-abbreviations-and-symbols.html
const short = {
  intortus:"in", vertebratus:"ve", undulatus:"un", radiatus:"ra",
  lacunosus:"la", duplicatus:"du", translucidus:"tr", perlucidus:"pe", opacus:"op",
  incus:"inc", mamma:"mam", virga:"vir", cavum:"cav", fluctus:"flu", asperitas:"asp",
  praecipitatio:"pra", arcus:"arc", murus:"mur", tuba:"tub", cauda:"cau",
  pileus:"pil", velum:"vel", pannus:"pan", flumen:"flm",
  cataractagenitus:"cagen", flammagenitus:"flgen", homogenitus:"hogen",
  homomutatus:"homut", silvagenitus:"sigen",
};
const parents = {
  cirro:"ci", cirrocumulo:"cc", cirrostrato:"cs", altocumulo:"ac",
  altostrato:"as", nimbostrato:"ns", stratocumulo:"sc", strato:"st",
  cumulo:"cu", cumulonimbo:"cb",
};
const names = new Map();
function add(item) {
  names.set(item.code.toLowerCase(), item);
  names.set(item.name.toLowerCase(), item);
}
for (const term of taxonomyTerms) {
  const { id, name, category, genera } = term;
  const code = category === "species" ? id.slice(0,3) : short[id];
  if (code) add({ code, name, category, genera, id });
}
const mother = new Map();
for (const {id} of clouds) {
  for (const [mode, list] of Object.entries(getCloudProfile(id).motherClouds)) {
    for (const name of list) {
      if (!mother.has(name)) {
        const parentCode = parents[name.slice(0, -mode.length)];
        const parent = clouds.find(c=>c.code.toLowerCase()===parentCode).name;
        const code = parentCode + mode.slice(0,3);
        mother.set(name, { code, name, parent, category:"mother", genera:[], id:mode });
      }
      mother.get(name).genera.push(id);
    }
  }
}
for (const item of mother.values()) add(item);

export const labels = {
  genus: ["Rodzaj", "Genus"],
  species: ["Gatunek", "Species"],
  varieties: ["Odmiana", "Variety"],
  features: ["Cecha dodatkowa", "Supplementary feature"],
  accessory: ["Chmura towarzysząca", "Accessory cloud"],
  mother: ["Pochodzenie", "Origin"],
  special: ["Chmura szczególna", "Special cloud"],
};
export const featureLink = term => "#/atlas/encyclopedia/" + term.id + "/pokaz";
export const nameLink = value => "#/atlas/gatunki/nazwa/" + value.code.toLowerCase().replaceAll(" ", "-");

// Only interpret a full set of dictionary tokens. The genus can come at
// either end (as in “castellanus Sc”). This is a reading aid, not proof
// of the simultaneous presence or order of the terms in an observation.
export function readName(query) {
  const words = cloudWords(query).split(" ");
  if (words.length < 2 || words.length > 12) return null;
  let cloud = null;
  const parts = [];
  for (const word of words) {
    const next = clouds.find(c=>c.id === word || c.code.toLowerCase() === word);
    if (next) {
      if (cloud) return null;
      cloud = next;
    } else {
      const term = names.get(word);
      if (!term) return null;
      if (!parts.includes(term)) parts.push(term);
    }
  }
  if (!cloud || !parts.length) return null;
  const species = parts.filter(t=>t.category === "species");
  const kinds = parts.filter(t=>t.category === "mother" || t.category === "special");
  const outside = parts.filter(t=>!t.genera.includes(cloud.id));
  const warnings = [];
  if (outside.length) warnings.push("outside");
  if (species.length>1) warnings.push("species");
  if (kinds.length>1) warnings.push("origin");
  if (parts.some(t=>t.id==="translucidus") && parts.some(t=>t.id==="opacus")) warnings.push("opacity");
  const pair = species.length === 1 ? byName(cloud.id,species[0].name) : null;
  const alternatives = outside.flatMap(t=>t.category === "species" ? pairs.filter(p=>p.species===t.id) : []);
  const compare = species.length === 2 ? species.map(t=>byName(cloud.id,t.name)).filter(Boolean) : [];
  const code = [cloud.code, ...parts.map(t=>t.code)].join(" ");
  return { cloud, parts, code, outside, warnings, pair, alternatives,
    comparison: compare.length===2 ? speciesLink(compare[0]) + "/" + compare[1].number : null };
}

export function nameNote(value, english) {
  const tr = (pl,en)=>english ? en : pl;
  const { cloud, outside, warnings, parts } = value;
  const notes = [];
  if (outside.length) {
    if (!cloud.species.length && outside.some(t=>t.category==="species")) {
      notes.push(cloud.name + tr(" nie dzieli się na gatunki.", " has no species."));
    }
    for (const term of outside) {
      const others = clouds.filter(c=>term.genera.includes(c.id)).map(c=>c.name);
      notes.push(english
        ? "The WMO table does not list " + term.name + " under " + cloud.name + ". Look for it in " + others.join(", ") + "."
        : "W tabeli WMO określenie " + term.name + " nie występuje przy " + cloud.name +
          ". Pasuje do " + (others.length===1 ? "rodzaju " : "rodzajów ") + others.join(", ") + ".");
    }
  }
  if (warnings.includes("species")) notes.push(tr(
    "Jednej chmurze przypisujemy najwyżej jeden gatunek. Porównaj kształty.",
    "A cloud can have only one species. Compare the shapes."));
  if (warnings.includes("opacity")) notes.push(tr(
    "Odmiany translucidus i opacus wykluczają się. Czy przez większą część warstwy można określić położenie Słońca lub Księżyca?",
    "The varieties translucidus and opacus are mutually exclusive. Can you tell where the Sun or Moon is through most of the layer?"));
  if (warnings.includes("origin")) notes.push(tr(
    "Sprawdź pochodzenie. Określenia na końcu nazwy wymagają znajomości historii chmury.",
    "Check the origin. These final terms require evidence of how the cloud formed."));
  if (!notes.length) {
    if (parts.some(t=>t.category === "mother" || t.category === "special")) {
      notes.push(tr("Pochodzenie dopisz tylko wtedy, gdy wiesz, jak powstała chmura.",
        "Add an origin only if you know how the cloud formed."));
    }
    if (parts.some(t=>t.category==="varieties")) notes.push(tr(
      "Gatunek opisuje kształt lub budowę. Odmiana opisuje układ elementów albo przepuszczanie światła.",
      "A species describes shape or structure. A variety describes a pattern or how much light gets through."));
    if (parts.length > 1) notes.push(tr("Sprawdź każdą cechę osobno. Ilustracje mogą pokazywać różne chmury.",
      "Look for each feature separately. The illustrations may show different clouds."));
  }
  return notes.join(" ");
}

export function nameResults(value, english) {
  const {cloud, parts, pair, alternatives, comparison} = value;
  const items = [];
  const append = (href, title, kind) => {
    if (!items.some(i=>i.href===href)) items.push({href,title,kind});
  };
  if (comparison) append(comparison, parts.filter(t=>t.category==="species").map(t=>t.name).join(" · "),
    english ? "Compare the species" : "Porównaj gatunki");
  if (pair) append(speciesLink(pair),pair.name,(english?"Genus and species":"Rodzaj i gatunek")+" · "+pair.code);
  for (const p of alternatives) append(speciesLink(p),p.name,(english?"See instead":"Zobacz też")+" · "+p.code);
  for (const term of parts) {
    if (term.category==="species" && pair) continue;
    if (cloud.id==="nimbostratus" && term.category==="mother" && term.genera.includes(cloud.id)) {
      append(originHref+"/"+term.name, cloud.name+" "+term.name,english?"How did it form?":"Jak powstała?");
    }
    append(featureLink(term), term.category==="mother"?"-"+term.id:term.name,
      labels[term.category][english?1:0]+" · "+term.code);
  }
  return items;
}
