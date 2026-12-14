import { learningModules } from "../src/data/learning.js";
import { lessons } from "../src/data/lessons.js";
import { clouds } from "../src/data/clouds.js";
import { weatherLessonLinks } from "../src/lib/weather-lesson-links.js";
import { normalizeCloudSearch, searchCloudAtlas, searchTaxonomyTerms } from "../src/lib/cloud-search.js";
import { stations, stationHref } from "../src/laboratory/catalog.js";
import { topics } from "../src/warstwy/chapters.js";
import { plates } from "../src/sky-atlas/plates.js";
import { illustratedTerms } from "../src/sky-atlas/cechy/studies.js";
import { journeys } from "./journeys.js";
import { fragments } from "../pages-proby/teren/fragments.js";
import { apple } from "./platform.js";

export const games = [
  ["metar/korekta", "Korekta depesz", "Popraw jeden błąd w depeszy. Do wyboru dwa tryby gry.", { art: "tropiciel" }],
  ["laboratorium/metar/dzis", "Depesze dnia", "Porównaj dwa raporty. Co zmieniło się na lotnisku?", { art: "notes" }],
  ["laboratorium/metar/pulap", "O jedną ósmą", "Sprawdź, która warstwa wyznacza pułap chmur.", { lesson: "rodziny" }],
  ["laboratorium/metar/stemple", "Co wiesz na pewno?", "Czy depesza potwierdza notatkę, przeczy jej czy brakuje danych?", { art: "stempel" }],
  ["laboratorium/metar/maszyna", "Maszyna depesz", "Spójrz na przyrządy i zapisz obserwację kodem METAR.", { art: "maszyna" }],
  ["layers/metar", "METAR i TAF", "Odróżnij obserwację od prognozy. Ćwicz we własnym tempie lub na czas.", { lesson: "lotnictwo" }],
];

export const looks = [
  ["learn/spojrzenia/kadr", "Szkoła patrzenia", "Obejrzyj trzy fotografie pod lupą.", "kadr"],
  ["learn/spojrzenia/okno", "90 sekund pod niebem", "Spójrz dwa razy w to samo miejsce. Co się zmieniło?", "okno"],
  ["learn/spojrzenia/deszcz", "Smuga nad górami", "Czy krople dotrą na dno doliny?", "deszcz"],
];

const field = [
  ["atlas/rysuj", "Narysuj chmurę", "Zbuduj ją z cech i dobierz nazwę.", "mediocris"],
  ["atlas/noc", "Po zmroku", "Odróżnij obłoki srebrzyste od zorzy polarnej.", "aurora"],
  ["atlas/loty", "Pogoda dla pilotów", "Sytuacje do przećwiczenia dla SPL, PPL i ATPL.", "sail"],
  ["pracownia/kadr", "Rozpoznanie ze zdjęcia", apple
    ? "Wybierz własny kadr. Porównaj podpowiedź modelu z Atlasem."
    : "Przejrzyj przykładowy wynik. To demonstracja bez aparatu.", "kadr"],
  ["pracownia/balon", "Klif w ruchu", "Przesuń klif, a potem balon. Który odczyt zmieni się pod koszem?", "klif"],
  ["layers/wind", "Wiatr z nieba", "Porównaj ruch chmur z kierunkiem, z którego wieje wiatr.", "plate-fib"],
  ["practice/wind", "Składowe wiatru", "Zmień kurs jachtu albo kierunek pasa. Sprawdź wiatr pozorny na pokładzie lub boczny na lotnisku.", "zatoka"],
  ["layers/decoder", "Jak czytać Windy", "Przyjrzyj się mapie od poziomu doliny aż po szczyty.", "warstwy-dolina"],
  ["metar", "Stacja METAR", "Przeczytaj pierwszą depeszę. Wybierz dyżur lub krótką grę.", "stacja"],
];
export const exercises = learningModules.flatMap(module =>
  weatherLessonLinks(module.id, import.meta.env?.BASE_URL || "/chmurnik/").map(({ title, href }) => ({
    title, href, id: href.split("#")[1], caption: "Lekcja " + module.number + " · " + module.title,
  })));
export const workshops = [
  { id: "zjawiska", title: "Zjawiska", items: stations.map(s => ({
    title: s.question, href: stationHref(s), caption: s.action, art: s.id, label: s.title,
  })) },
  { id: "teren", title: "W terenie", items: field.map(([path, title, caption, art]) => ({ title, caption, art, href: "#/" + path })) },
  { id: "lekcje", title: "Do kursu", items: exercises },
];

export const chapterLink = (module, chapter) => "#/learn/" + module.id + "/czytaj/" + chapter.number;
export const readLink = ({ module, resume, finished }) => finished ? "#/learn/powtorki"
  : "#/learn/" + module.id + (resume ? "/czytaj" : "");

const chaptersByTrip = {
  przelecz: ["obserwacja", "02"], jezioro: ["procesy", "03"], zatoka: ["rodziny", "02"],
  dolina: ["procesy", "04"], miasto: ["fronty", "02"],
};
export const tripReading = journeys.map(trip => {
  const [id, number] = chaptersByTrip[trip.id];
  const module = learningModules.find(item => item.id === id);
  const chapter = lessons[id].chapters.find(item => item.number === number);
  return { trip, module, chapter, href: chapterLink(module, chapter) };
});

const commonLinks = [
  ["wyprawy", "Wyprawy", "trasy zdjęcia"],
  ["atlas", "Atlas chmur", "rodzaje chmur"],
  ["layers", "Warstwy", "mapa pogody"],
  ["pracownia", "Pracownia", "laboratorium eksperymenty doświadczenia"],
  ["atlas/observer", "Opisz chmurę", "obserwator rozpoznaj"],
  ["atlas/spis", "Spis plansz i haseł", "atlas chmur"],
  ["atlas/encyclopedia", "Indeks WMO", "nazwy gatunki odmiany"],
  ["atlas/cases", "Trudne przypadki", "pomyłki"],
  ["atlas/zestaw/ac,cc", "Porównaj dwie chmury", "atlas zdjęcia"],
  ["learn", "Kurs o chmurach", "lekcje nauka"],
  ["learn/powtorki", "Moje postępy w nauce", "test powtórki"],
  ["laboratorium/metar", "Dyżur na lotnisku", "stacja METAR"],
  ["laboratorium/metar/na-probe", "METAR · próba bez zapisu", "pierwsze kroki poradnik"],
  ["practice/metar", "Czytnik depesz", "METAR TAF wiatr"],
  ["layers/lab", "Wysokość", "AGL MSL balon klif"],
  ["layers/sounding", "Sondaż i Skew-T", "profil pionowy"],
  ["layers/hazards", "Zagrożenia", "burze turbulencja oblodzenie"],
  ["notes", "Notes", "zakładki zapisane wyprawy"],
  ["journal", apple ? "Moje niebo" : "Dziennik obserwacji", "dziennik obserwacji dodaj zdjęcie wpis notatka"],
  ["sources", "Źródła", "licencje autorzy literatura"],
  ["support", "Pomoc", "kontakt"],
  ["privacy", "Prywatność", "dane"],
];

const aliases = {
  "#/metar": ["METAR", "stacja"],
  "#/atlas/noc": ["zorza", "zorza polarna", "aurora", "zorze", "noc"],
  "#/atlas/loty": ["PPL", "SPL", "ATPL"],
  "#/layers/decoder": ["Windy"],
  "#/practice/wind": ["wiatr boczny", "wiatr pozorny", "jacht"],
  "#/layers/metar": ["TAF"],
  "#/journal": ["dziennik"],
  ...(apple ? { "#/pracownia/kadr": ["aparat", "zdjęcie", "biblioteka", "rozpoznaj"] } : {}),
  "#/learn": ["kurs", "nauka"],
};
const entry = (href, title, kind, words = "", labels = aliases[href] || []) => ({
  href, title, kind, name: normalizeCloudSearch(title),
  labels: labels.map(normalizeCloudSearch),
  text: normalizeCloudSearch([title, kind, words, ...labels].join(" ")),
});
const materials = [
  entry(null, "Quiz zdjęciowy", "Ćwiczenie", "sprawdzian ze zdjęć", ["quiz"]),
  ...commonLinks.map(([id, title, keys]) => entry("#/" + id, title, "Chmurnik", keys)),
  ...journeys.map(t => entry("#/wyprawa/" + t.id, t.place + " · " + t.title, "Wyprawa",
    t.sheets.map(s => s.plate.name).join(" "), t.sheets.map(s => s.plate.cloud.code))),
  ...[...games, ...looks].map(([id, title, keys]) => entry("#/" + id, title, id.includes("metar") ? "METAR" : "Ćwiczenie", keys)),
  ...workshops.flatMap(w => w.items.map(i => entry(i.href, i.title, i.label || "Pracownia", i.caption))),
  ...topics.map(t => entry("#/layers/mapa/" + t.id, t.name, "Warstwy", [t.id, t.title, t.line].join(" "))),
  ...fragments.map(f => entry("#/metar/grupa/" + f.id, f.label + " · " + f.code, "METAR", "", [f.code, ...f.aliases])),
  ...learningModules.flatMap(m => [
    entry("#/learn/" + m.id, m.title, "Lekcja " + m.number, m.outcomes.join(" ")),
    ...lessons[m.id].chapters.map(c => entry(chapterLink(m, c), c.title, "Rozdział " + m.number + "." + c.number)),
  ]),
];

export function findMaterials(query) {
  const q = normalizeCloudSearch(query).replace(/\s+/g, " ");
  if (!q) return [];
  if (["spl", "ppl", "atpl"].includes(q)) return materials.filter(r => r.href === "#/atlas/loty");
  const tokens = q.split(" ");
  // Two-letter genus codes are not substrings: "Cu" must not start with Cumulonimbus.
  const code = clouds.some(c => c.code.toLowerCase() === q);
  const accepts = row => code ? row.labels.includes(q) : tokens.every(t => row.text.includes(t));
  const items = materials.filter(accepts);
  const matches = searchCloudAtlas(clouds, { query });
  for (const p of plates) {
    const row = entry("#/atlas/plansza/" + p.key, p.name, "Plansza · " + p.cloud.code,
      p.label, [p.cloud.code, p.cloud.name, p.cloud.polish]);
    if (matches.includes(p.cloud) || accepts(row)) items.push(row);
  }
  for (const term of searchTaxonomyTerms(illustratedTerms, { query, cloudList: clouds })) {
    items.push(entry("#/atlas/encyclopedia/" + term.id + "/pokaz", term.name + " · " + term.polish,
      "Indeks WMO", "", [term.name, term.polish]));
  }
  const score = row => row.name === q ? 0 : row.labels.includes(q) ? (row.kind === "Wyprawa" ? 2 : 1)
    : row.name.startsWith(q) ? 3 : row.name.includes(q) ? 4 : row.text.includes(q) ? 5 : 6;
  return items.sort((a, b) => score(a) - score(b));
}
