import { getCloud, getCloudImage } from "../data/clouds.js";
import { photoClues } from "../laboratory/photo-clues.js";
import { fallSeconds } from "../laboratory/model.js";

export const photoCases = [
  {
    genus: "altocumulus", frame: "altocumulus-bidgee", shape: "clumps",
    description: "Na niebieskim tle widać wiele niewielkich jasnych plam. Każda ma jaśniejszą i ciemniejszą stronę.",
    traces: ["Przy każdej jasnej plamie widać cień.", "Jeden cień ciągnie się przez cały kadr."],
    lesson: "Cień powtarza się przy kolejnych kłębkach. Spróbuj obrysować jeden z nich, a potem sąsiedni.",
  },
  {
    genus: "altostratus", frame: "altostratus-undulatus-dulles", shape: "sheet",
    description: "Nad długim budynkiem ciągną się jasne i ciemne pasy. W środku kadru można śledzić ciemną linię od lewej aż po prawy brzeg.",
    traces: ["Długi pas cienia łączy obie strony kadru.", "Każdy z cieni zamyka się wokół jednej plamki."],
    lesson: "Chociaż spód jest pofalowany, fale łączą się ze sobą. Spróbuj poprowadzić wzrok wzdłuż ciemniejszego pasa.",
  },
  {
    genus: "cumulus", frame: "cumulus-golden-meadows", shape: "clumps",
    description: "Na tle błękitu widać białe kopuły. Pod nimi jest ciemniej. Między jasnymi fragmentami zostają niebieskie przerwy.",
    traces: ["Błękit rozdziela jasne kopuły chmur.", "Szare pasy łączą oba brzegi zdjęcia."],
    lesson: "Tu granice wyznacza błękit między chmurami. Każda kopuła ma własny obrys, choć wygląda inaczej niż na pierwszym zdjęciu.",
  },
  {
    genus: "stratus", frame: "stratus-sterling", shape: "sheet",
    description: "Za linią drzew niebo ma bardzo podobny odcień szarości. Nie widać wyraźnych jasnych krawędzi ani niebieskich prześwitów.",
    traces: ["Nad drzewami szarość prawie się nie zmienia.", "Nad drzewami widać osobne jasne wierzchołki."],
    lesson: "Nad linią drzew trudno znaleźć choć jeden wyraźny obrys. W tym kadrze uwagę zwraca równa szara powierzchnia.",
  },
].map(item => ({
  ...item, name: getCloud(item.genus).name, photo: getCloudImage(item.genus, item.frame), point: photoClues[item.frame],
}));

export const descriptions = {
  clumps: "Widzę osobne kłęby chmur",
  sheet: "Widzę ciągłą zasłonę chmur",
};

// Pick one comparison of each kind. Keep the references and fresh photos disjoint.
export function photoSeries(random = Math.random) {
  const [example, waves, clumps, sheet] = photoCases;
  const layer = random() < 0.5 ? sheet : waves;
  const transfer = random() < 0.5 ? [clumps, layer] : [layer, clumps];
  return [example, ...transfer].map(item => ({
    ...item, choices: random() < 0.5 ? ["clumps", "sheet"] : ["sheet", "clumps"],
    traceOrder: random() < 0.5 ? [0, 1] : [1, 0],
  }));
}

export function assessment(item, selection) {
  const description = selection.description === item.shape;
  const detail = selection.detail === item.traces[0];
  const retry = !description ? "description" : !detail ? "detail" : null;
  return { description, detail, retry };
}

// Both outcomes, never the boundary or the value the learner just tried.
export function nextDrop(previous, random = Math.random) {
  const values = [-40, -25, -15, -5, 5, 10, 20, 45]
    .map(delta => fallSeconds + delta).filter(value => value !== previous);
  return {
    life: values[Math.floor(random() * values.length)],
    answers: random() < 0.5 ? ["ground", "air"] : ["air", "ground"],
    reasons: random() < 0.5 ? ["ground", "air"] : ["air", "ground"],
  };
}

export const secondsToWait = 90;

export function timeLeft(startedAt, now) {
  return Math.min(secondsToWait, Math.max(0, secondsToWait - Math.floor((now - startedAt) / 1000)));
}

export function noteText(first, second, elapsed) {
  if (!first.trim() || !second.trim()) return "";
  const lead = elapsed >= secondsToWait ? "Po co najmniej 90 sekundach" : "Drugie spojrzenie";
  return "Pierwsze spojrzenie: " + first.trim() + "\n" + lead + ": " + second.trim();
}
