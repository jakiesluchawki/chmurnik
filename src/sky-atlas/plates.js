import { clouds } from "../data/clouds.js";
import { normalizeCloudSearch } from "../lib/cloud-search.js";
import { evaluateNomenclature } from "../lib/nomenclature.js";

// These are teaching examples, not a key for classifying arbitrary skies.
// Never take a Cartesian product of features: each leaf has a checked plate,
// a supporting definition, and two landmarks in its own 300 x 200 frame.
const cue = (title, text, x, y, line) => ({ title, text, x, y, line });

const examples = [
  {
    key: "mediocris", cloudId: "cumulus", speciesId: "mediocris",
    label: "Kopuła", photo: "cumulus-mediocris", pair: "humilis",
    definition: "species-cumulus-mediocris-cu-med",
    view: "Biała kopuła rośnie nad płaskim, lekko przyciemnionym spodem.",
    clues: [
      cue("Kopuła", "Przyjrzyj się małym wypukłościom na szczycie. Kłąb ma już wyraźną kopułę, ale nie tworzy wysokiej wieży.", 185, 49, "M76 65 Q86 57 96 61 Q94 43 114 47 Q116 26 132 31 Q137 17 150 26 Q165 25 169 42 Q190 40 188 58"),
      cue("Płaska podstawa", "Poprowadź wzrokiem linię pod chmurą. W przeciwieństwie do góry jest prawie prosta.", 92, 111, "M52 111 Q147 115 236 110"),
    ],
    field: "Poszukaj osobnych kłębów. Gdy zlewają się w warstwę, przyjrzyj się też chmurom Stratocumulus.",
  },
  {
    key: "humilis", cloudId: "cumulus", speciesId: "humilis",
    label: "Płaski kłąb", photo: "cumulus-humilis-schwarzwald", pair: "mediocris",
    definition: "species-cumulus-humilis-cu-hum",
    view: "Nad długą podstawą piętrzy się tylko kilka płytkich wypukłości.",
    clues: [
      cue("Mały wzrost", "Od spodu do najwyższej wypukłości jest blisko. To spłaszczony kłąb, a nie wieża.", 126, 67, "M75 92 Q90 78 105 85 Q119 80 125 82 Q144 71 158 84 Q171 81 181 91"),
      cue("Osobny obrys", "Widać oba końce chmury i błękit pod nią. Nie jest częścią ciągłej warstwy.", 246, 115, "M201 89 Q211 81 223 94 Q236 88 254 105 Q250 113 192 110"),
    ],
    field: "Porównaj szerokość i wysokość jednego kłębu. Nie oceniaj go po tym, ile miejsca zajmuje na fotografii.",
  },
  {
    key: "congestus", cloudId: "cumulus", speciesId: "congestus",
    label: "Ostra wieża", photo: "cumulus-mediocris", pair: "calvus",
    definition: "species-cumulus-congestus-cu-con",
    view: "Wysoka wieża ma ostro zarysowane wypukłości aż po sam szczyt.",
    clues: [
      cue("Wyraźny czubek", "Na samej górze widać małe, odrębne wybrzuszenia. Ich kontury jeszcze się nie zacierają.", 184, 27, "M115 47 Q122 43 124 40 Q122 27 134 24 Q136 15 142 15 Q147 4 156 13 Q165 16 166 32 Q181 33 177 50"),
      cue("Pionowy wzrost", "Wzrok wędruje w górę po kolejnych kłębach. Wieża wyrasta ze wspólnej podstawy.", 87, 100, "M89 118 Q84 112 102 111 Q89 96 108 88 Q105 76 116 74 Q101 59 116 48"),
    ],
    field: "Sama wysokość nie rozstrzyga. Porównaj szczegóły na szczycie z chmurą Cumulonimbus calvus.",
  },
  {
    key: "incus", cloudId: "cumulonimbus", speciesId: "capillatus", featureIds: ["incus"],
    label: "Kowadło", photo: "cumulonimbus-incus-krakow", pair: "congestus",
    definition: "species-cumulonimbus-capillatus-cb-cap",
    view: "Włóknisty szczyt rozlewa się na boki nad masywną wieżą.",
    clues: [
      cue("Kowadło", "Wierzchołek jest płaski i szerszy niż środek wieży. Po bokach kończy się włóknami.", 221, 36, "M26 20 Q101 6 283 23 Q250 46 198 53"),
      cue("Ciemna podstawa", "Pod wieżą wisi lokalna smuga deszczu. Nad resztą jeziora widać błękit.", 143, 143, "M83 135 Q144 143 209 135 M128 145 L125 163 M158 145 L158 162"),
    ],
    field: "Nie każda chmura burzowa ma kowadło. Nazwa incus opisuje tę szczególną formę szczytu.",
  },
  {
    key: "calvus", cloudId: "cumulonimbus", speciesId: "calvus",
    label: "Gładki szczyt", photo: "cumulonimbus-calvus", pair: "congestus",
    definition: "species-cumulonimbus-calvus-cb-cal",
    view: "Na szczycie wysokiej wieży kłęby tracą ostre kontury.",
    clues: [
      cue("Gładki szczyt", "U góry małe wypukłości zlewają się w miękką, jaśniejszą masę. Nie ma jeszcze włókien.", 113, 30, "M89 52 Q86 13 140 10 Q189 10 193 33"),
      cue("Wyraźne boki", "Niżej wciąż widać osobne kłęby. Porównaj ich ostre brzegi z gładką górą.", 207, 100, "M198 65 Q211 67 210 83 Q225 83 225 109 Q240 106 240 122"),
    ],
    field: "Porównaj szczyt z Cumulus congestus. Sam ciemny spód ani sam przelotny deszcz nie wystarczą do rozróżnienia tej pary.",
  },
  {
    key: "cc", cloudId: "cirrocumulus", speciesId: "stratiformis",
    label: "Drobne ziarna", photo: "cirrocumulus-20040830", pair: "ac",
    definition: "cirrocumulus-cc",
    view: "Drobną białą ławicę tworzą ziarenka bez własnego szarego cienia.",
    clues: [
      cue("Wielkość ziaren", "Spójrz wysoko nad horyzont. Nawet tam w krótkim rzędzie mieści się wiele ziaren.", 76, 46, "M34 59 Q74 50 125 29"),
      cue("Bez cienia", "Między ziarnami prześwituje błękit. Na samych ziarnach nie ma ciemniejszego spodu.", 196, 81, "M170 82 C184 60 224 54 230 74 Q225 97 177 95 Q168 94 170 82"),
    ],
    field: "Wysoko na niebie większość ziaren ma szerokość kątową poniżej 1°. Nie przykładaj tej miary do ekranu.",
  },
  {
    key: "ac", cloudId: "altocumulus", speciesId: "stratiformis",
    label: "Kłębki z cieniem", photo: "altocumulus-bidgee", pair: "cc",
    definition: "altocumulus-ac",
    view: "W ławicy można wyróżnić jasną stronę i szary spód wielu kłębków.",
    clues: [
      cue("Rytm kłębków", "Wybierz jeden kłębek. Obok powtarzają się podobne, czasem złączone ze sobą.", 90, 43, "M11 68 Q69 64 148 34"),
      cue("Własny cień", "Spójrz na spód jednego kłębka. Szarość należy do niego, a nie do przerwy w niebie.", 209, 74, "M154 77 Q175 87 213 68"),
    ],
    field: "Wysoko na niebie większość regularnych elementów ma zwykle od 1° do 5° szerokości kątowej. Na zdjęciu zależy to od powiększenia.",
  },
  {
    key: "lens", cloudId: "altocumulus", speciesId: "lenticularis",
    label: "Soczewka", photo: "altocumulus-lenticularis-nyons", pair: "ac",
    definition: "species-altocumulus-lenticularis-ac-len",
    view: "Jeden gładki, wypukły płat zwęża się ku obu końcom. W tym przykładzie jest na średnim piętrze.",
    clues: [
      cue("Łuk", "Górna krawędź tworzy gładki łuk bez piętrzących się kopuł.", 135, 44, "M41 84 C154 39 175 52 258 83"),
      cue("Zwężony brzeg", "Jasna góra i ciemniejsza dolna część schodzą się na końcu jak brzegi migdała.", 225, 85, "M206 70 L260 85 Q218 96 190 101"),
    ],
    field: "Soczewki mogą też tworzyć Cirrocumulus i Stratocumulus. Tu znamy piętro chmury. Z samego kształtu nie da się go odczytać.",
  },
  {
    key: "sc", cloudId: "stratocumulus", speciesId: "stratiformis",
    label: "Szerokie wały", photo: "stratocumulus-jastrzebie", pair: "ac",
    definition: "stratocumulus-sc",
    view: "Szerokie, cieniowane wały przylegają do siebie i tworzą niski sufit.",
    clues: [
      cue("Szerokie wały", "Wysoko nad głową mieści się zaledwie kilka szerokich członów. To nie drobna kaszka.", 102, 39, "M12 41 Q52 62 110 61 Q145 62 199 45"),
      cue("Wspólny spód", "Jeden wał przechodzi w drugi, ale ciemniejsze zagłębienia wciąż oddzielają ich krawędzie.", 194, 109, "M73 99 Q142 122 227 101"),
    ],
    field: "Na prawdziwym niebie patrz wysoko. Większość regularnych elementów ma ponad 5° szerokości kątowej. Ku horyzontowi perspektywa je pomniejsza.",
  },
  {
    key: "cs", cloudId: "cirrostratus", speciesId: "nebulosus",
    label: "Delikatne halo", photo: "cirrostratus-faint-halo", pair: "as",
    definition: "cirrostratus-cs",
    view: "Przez cienką mleczną zasłonę przebija błękit. Światło tworzy pierścień.",
    clues: [
      cue("Świetlny pierścień", "Ten jasny okrąg to halo. Może pojawić się na cienkiej zasłonie z kryształków lodu.", 211, 69, "M89 76 A57 57 0 1 1 204 76 A57 57 0 1 1 89 76"),
      cue("Cienki welon", "Poza pierścieniem błękit prześwituje przez białawy welon bez osobnych kłębków.", 65, 123, "M23 130 Q54 115 95 122"),
    ],
    field: "Brak halo nie wyklucza Cirrostratus. Na zewnątrz zasłoń tarczę Słońca przeszkodą. Nie patrz wprost w Słońce.",
  },
  {
    key: "as", cloudId: "altostratus", varietyIds: ["translucidus"],
    label: "Rozmyte światło", photo: "altostratus-sterling", pair: "cs",
    definition: "altostratus-as",
    view: "Przez szaroniebieską warstwę światło przenika jak przez matowe szkło.",
    clues: [
      cue("Rozmyty blask", "Jasna plama zdradza położenie Słońca, ale jego krawędzi prawie nie widać. Nie ma halo.", 112, 88, "M114 72 A27 22 0 1 1 168 72"),
      cue("Ciągła warstwa", "Widać lekkie smugi szarości, ale nie rozdzielisz ich na osobne kłębki.", 217, 115, "M151 115 Q204 100 266 115"),
    ],
    field: "Pokazujemy przepuszczającą światło część warstwy. W terenie nie patrz bezpośrednio w Słońce, także przez chmury.",
  },
  {
    key: "ns", cloudId: "nimbostratus",
    label: "Długotrwały deszcz", photo: "nimbostratus-hockenheim-1", pair: "as",
    definition: "nimbostratus-ns",
    view: "Gruba szara warstwa zasłania Słońce. Nad całym jeziorem od dawna pada.",
    clues: [
      cue("Bez prześwitów", "Warstwa jest na tyle gruba, że nigdzie nie widać tarczy Słońca.", 86, 47, "M28 52 Q86 42 139 53"),
      cue("Kurtyna opadu", "Deszcz rozmywa dolną granicę chmury na dużej szerokości. Pada także za jeziorem.", 193, 128, "M167 111 L164 149 M190 115 L187 151 M215 106 L212 147"),
    ],
    field: "Ciągłość opadu znamy z obserwacji w czasie. Na pojedynczym zdjęciu ciemny kolor nie wystarczy do rozpoznania.",
  },
  {
    key: "st", cloudId: "stratus", speciesId: "nebulosus",
    label: "Niski sufit", photo: "stratus-sterling", pair: "sc",
    definition: "stratus-st",
    view: "Nad wzgórzami rozciąga się niska szara warstwa o dość równym spodzie.",
    clues: [
      cue("Niska podstawa", "Porównaj spód z grzbietem wzgórz. W tym przykładzie dzieli je wąski pas powietrza.", 99, 145, "M37 159 Q89 157 184 158"),
      cue("Gładka szarość", "Spróbuj wydzielić osobny wał lub kłąb. Tutaj szarość jest niemal jednolita.", 200, 61, "M145 64 Q184 57 249 63"),
    ],
    field: "W terenie potrzebujesz punktu odniesienia, np. znanego wzgórza. Sama szarość nie mówi, jak wysoko jest chmura.",
  },
  {
    key: "fractus", cloudId: "stratus", speciesId: "fractus",
    label: "Porwane strzępy", photo: "stratus-vodno", pair: "st",
    definition: "species-stratus-fractus-st-fra",
    view: "Nad wzgórzami wiszą niskie, postrzępione kawałki szarej chmury.",
    clues: [
      cue("Poszarpane brzegi", "Na końcach chmury zostają nieregularne strzępy. Nie ma równych kopuł.", 66, 131, "M10 141 L34 144 L38 138 Q48 144 64 144 L77 139"),
      cue("Przerwy", "Nisko nad grzbietem widać oddzielne płaty. Nie tworzą już równego sufitu.", 210, 135, "M193 153 Q205 160 219 147"),
    ],
    field: "Takie brzegi szybko się zmieniają. Pojedynczy strzęp łatwo pomylić z rozpadającym się kłębem.",
  },
  {
    key: "unc", cloudId: "cirrus", speciesId: "uncinus",
    label: "Haczyki", photo: "cirrus-uncinus-new-jersey", pair: "fib",
    definition: "species-cirrus-uncinus-ci-unc",
    view: "Cienkie białe włókna zaginają się na końcu jak przecinek.",
    clues: [
      cue("Zagięty koniec", "Najpierw znajdź krótki, wygięty haczyk w górnej części smugi.", 196, 44, "M140 74 C210 56 174 20 153 44"),
      cue("Długi ogon", "Od haczyka ciągną się osobne, coraz delikatniejsze białe nitki.", 71, 86, "M28 103 Q96 86 160 65"),
    ],
    field: "Szukaj kilku podobnych smug. Nie każdy Cirrus ma haczyk.",
  },
  {
    key: "fib", cloudId: "cirrus", speciesId: "fibratus",
    label: "Proste nitki", photo: "cirrus-field", pair: "unc",
    definition: "species-cirrus-fibratus-ci-fib",
    view: "Smukłe białe pasma rozdzielają się na nitki i zanikają bez haczyków.",
    clues: [
      cue("Osobne nitki", "Między pasmami zostaje dużo błękitu. Nie są rozległą zasłoną.", 96, 85, "M11 119 Q101 88 175 70"),
      cue("Cienki koniec", "Podążaj do końca włókna. Nie zwija się w haczyk ani nie kończy kępką.", 229, 36, "M155 51 Q212 36 267 13"),
    ],
    field: "W tym przykładzie włókna są niemal proste. Mogą też łagodnie się wyginać.",
  },
];

export const shapes = [
  { id: "heap", title: "Kłąb", prompt: "Jak wygląda szczyt?", keys: ["humilis", "mediocris", "congestus", "calvus", "incus"], start: "mediocris" },
  { id: "patch", title: "Płaty", prompt: "Ułóż płaty", keys: ["cc", "ac", "sc", "lens"], start: "ac" },
  { id: "sheet", title: "Warstwa", prompt: "Wybierz wygląd warstwy", keys: ["cs", "as", "ns", "st", "fractus"], start: "st" },
  { id: "threads", title: "Włókna", prompt: "Wykończ włókna", keys: ["fib", "unc"], start: "fib" },
];

// The nomenclature editor normalizes inconsistent inputs for manual editing.
// A published example must fail closed instead of silently losing a term.
export function validPlate(item) {
  if (!item || item.originId != null || (item.accessoryIds ?? []).length !== 0
    || ["featureIds", "varietyIds", "accessoryIds"].some(field => item[field] != null && !Array.isArray(item[field]))) return null;
  const match = evaluateNomenclature(item);
  const a = match.normalized;
  return match.status === "valid" && a.cloudId === item.cloudId
    && a.speciesId === (item.speciesId ?? null)
    && ["varietyIds", "featureIds"].every(field => a[field].length === (item[field] ?? []).length
      && a[field].every((id, i) => id === item[field][i]))
    && !a.accessoryIds.length && !a.originId
    && match.cloud.images.some(photo => photo.id === item.photo) ? match : null;
}

export const plates = examples.map(item => {
  const match = validPlate(item);
  if (!match) throw new Error("Nieprawidłowa plansza: " + item.key);
  return { ...item, cloud: match.cloud, name: match.name,
    url: "https://cloudatlas.wmo.int/en/" + item.definition + ".html" };
});

export const plateFor = id => plates.find(p => p.key === id) || plates.find(p => p.cloudId === id);
export function createPlate(shapeId, key) {
  const shape = shapes.find(s => s.id === shapeId);
  return shape?.keys.includes(key) ? plates.find(p => p.key === key) : null;
}

export function pairedPlates(ids) {
  const [left, right] = (ids || "").split(",").map(plateFor);
  const a = left || plateFor("cc");
  return [a, right && right !== a ? right : plateFor(a.pair)];
}

// Allow Polish keyboard variants and singular forms, but no fuzzy matching:
// "Ci", "Cc", "Cb" and "Cu" must never be treated as typos for each other.
const normalized = word => normalizeCloudSearch(word).replace(/[\s\u2010\u2011-]+/gu, " ");
const signatures = new Map();
for (const cloud of clouds) {
  const plural = normalized(cloud.polish);
  const singular = plural.replace(/srednie /u, "srednia ").replace(/e\b/gu, "a");
  for (const alias of [cloud.name, cloud.code, plural, singular, "chmury " + plural, "chmura " + singular]) {
    signatures.set(normalized(alias), cloud);
  }
}
export function readLabel(word, plate) {
  const label = normalized(word);
  if (label === normalized(plate.name)) return plate.cloud;
  return signatures.get(label) || null;
}

export function nextPlate(seen, current, random = Math.random) {
  const remaining = plates.filter(p => !seen.includes(p.key) && p.key !== current);
  const pool = remaining.length ? remaining : plates.filter(p => p.key !== current);
  return pool[Math.floor(random() * pool.length)];
}
