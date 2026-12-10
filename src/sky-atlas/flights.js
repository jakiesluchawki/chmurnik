import { shuffle } from "../lib/recognition.js";
import { nightScenes } from "./night.js";

const gliding = ["FAA: meteorologia szybowcowa", "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_9.pdf"];
const waves = ["NWS: fale i rotory", "https://www.weather.gov/media/publications/front/11nov-front.pdf#page=2"];
const convective = ["FAA: konwekcja i turbulencja", "https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf#page=235"];
const metar = ["Met Office: METAR", "https://docs.mavis.metoffice.gov.uk/guidance/metar-decode/"];
const ceiling = ["UE: definicja pułapu chmur", "https://eur-lex.europa.eu/eli/reg/2012/965/2025-05-01/eng"];
const taf = ["Met Office: TAF", "https://docs.mavis.metoffice.gov.uk/guidance/taf-decode/"];
const sigmet = ["ICAO EUR: SIGMET", "https://www.icao.int/sites/default/files/EURNAT/Documents/EUR%20and%20Nat%20Docs/EUR%20Documents/EUR%20Documents/014%20-%20EUR%20SIGMET%20and%20AIRMET%20Guide/EUR-Doc-14-EN-5th-Ed-2023-rev-Dec23-clean.pdf#page=19"];
const space = ["ICAO: pogoda kosmiczna", "https://www.icao.int/sites/default/files/METP/Event%20and%20Workshop/SWX%20User%20Workshop%202025/SWXFlyer_Jan2026.pdf"];
const swxExamples = ["SWX: przykłady depesz z 2026 r.", "https://www.spaceweather.gc.ca/files-fichiers/spaceweather_icao.pdf#page=2"];

export const decks = [
  { id: "spl", title: "SPL", plane: "sail", subtitle: "Szybowiec", lesson: "W poszukiwaniu noszenia",
    lead: "Widzisz gładką soczewkę za grzbietem. Po chwili wciąż jest w tym samym miejscu. Czy to znaczy, że powietrze stoi?",
    lessonText: "Nie. Powietrze może płynąć przez falę. Po jednej stronie ochładza się i tworzy chmurę, po drugiej opada i chmura zanika. Kształt zostaje, choć powietrze się wymienia.",
    guide: "Oddziel to, co widzisz, od wniosku o ruchu powietrza. Noszenie to wznoszące się powietrze, z którego może skorzystać szybowiec.",
    sources: [gliding, waves], further: ["Porównaj kłęby", "atlas/zestaw/humilis,congestus"] },
  { id: "ppl", title: "PPL", plane: "piston", subtitle: "Samolot turystyczny", lesson: "Od chmury do depeszy",
    lead: "W raporcie z lotniska widzisz FEW010 BKN028. Czy podstawa najniższych chmur to zarazem pułap?",
    lessonText: "Nie. FEW to 1–2 ósme nieba, SCT to 3–4, BKN to 5–7, a OVC to 8. W tym przykładzie pierwsze chmury są 1000 stóp nad lotniskiem. Dopiero warstwa BKN pokrywa ponad połowę nieba. Pułap: 2800 stóp.",
    guide: "W tych grupach METAR trzy cyfry po literach podają setki stóp nad lotniskiem. Pułap wyznacza najniższa warstwa poniżej 20 000 stóp, która pokrywa więcej niż połowę nieba.",
    sources: [metar, ceiling], further: ["Stacja METAR", "laboratorium/metar"] },
  { id: "atpl", title: "ATPL", plane: "jet", subtitle: "Samolot liniowy", lesson: "Pogoda na trasie",
    lead: "Na północnej trasie widać zorzę. Co dokładnie mówi to o działaniu nawigacji satelitarnej?",
    lessonText: "Światło nie mierzy jakości sygnału. W komunikacie o pogodzie kosmicznej (SWX) sprawdź, czego dotyczy ostrzeżenie. GNSS to nawigacja satelitarna, HF COM to łączność na falach krótkich, a RADIATION dotyczy promieniowania.",
    guide: "W depeszach z 2026 roku czytaj każdy termin osobno. OBS to obserwacja, FCST to prognoza. Po czasie szukaj natężenia: MOD oznacza umiarkowane, SEV silne. Dalej znajdziesz obszar zjawiska.",
    sources: [swxExamples, space, ...nightScenes.find(scene => scene.key === "aurora").sources], further: ["Jak powstaje zorza?", "atlas/noc/aurora"] },
];

// Each scenario has an interpretation and an independent observable reason.
// The key comes first only here; both sets of choices are shuffled separately.
const thermalCases = [
  {
    key: "growth", kind: "Dwa szkice · ten sam kłąb", views: [["humilis", "13:10"], ["mediocris", "13:18"]],
    briefing: "Podstawa pozostaje prawie płaska. Zwróć uwagę na górną część kłębu.",
    ask: "Który wniosek najlepiej tłumaczy zmianę?",
    options: ["Możliwe, że zasila go prąd wstępujący.", "Prawdopodobnie zanika ostatni komin.", "Najlepiej pasuje tu stała fala górska."],
    evidence: ["Pojawiły się wyższe, wyraźne kopuły.", "Krawędzie stały się poszarpane i nikną.", "Na górze widać pas równych soczewek."],
    explain: "Rosnący kłąb to wskazówka, że wilgotne powietrze unosi się i ochładza. Obraz nie poda położenia ani siły noszenia. Nie każda część chmury wciąż rośnie.",
    sources: [gliding], more: ["Porównaj szkice", "atlas/zestaw/humilis,mediocris"],
  },
  {
    key: "clear", kind: "Obserwacja z ziemi", art: "blank", briefing: "Jest słonecznie. Powietrze przy rozgrzanej ziemi jest suche. Nad polem nie widać chmur.",
    ask: "Co z termiką, czyli ruchem ogrzanego powietrza w górę?",
    options: ["Może wystąpić bez widocznych kłębów.", "Zacznie się dopiero od pierwszego kłębu.", "Już sięga do poziomu kondensacji."],
    evidence: ["Wznoszące się powietrze może nie osiągnąć nasycenia.", "Powietrze zaczyna się unosić dopiero po nasyceniu.", "Suche powietrze pozostaje nasycone przy ziemi."],
    explain: "Jeżeli komin termiczny zaniknie przed osiągnięciem poziomu kondensacji, nie zobaczysz nad nim chmury. Brak chmur nie potwierdza ani nie wyklucza noszenia.",
    sources: [gliding], more: ["Wróć do warstw", "layers/lab"],
  },
  {
    key: "rotor", kind: "Zawietrzna strona gór", art: "rotor", briefing: "Stabilne powietrze przepływa nad grzbietem. Widać nieruchomą soczewkę, a niżej poszarpany wał równoległy do grzbietu.",
    ask: "Czego może dotyczyć ostrzeżenie instruktora?",
    options: ["Turbulencji w rotorze pod falą.", "Wygaszenia wiatru za grzbietem.", "Oblodzenia oznaczonego kształtem soczewki."],
    evidence: ["Niżej od gładkiej soczewki jest postrzępiony wał.", "Czubek chmury ułożył się w szerokie kowadło.", "Przed chmurą pojawiła się długa smuga opadu."],
    explain: "Gładka soczewka może wyznaczać grzbiet fali. Niżej może obracać się powietrze, tworząc rotor z silną turbulencją. Bywa też niewidoczny. To opis ryzyka, nie wyznaczenie granic rotoru.",
    sources: [waves, gliding], more: ["Obejrzyj soczewkę", "atlas/plansza/lens"],
  },
  {
    key: "tower", kind: "Dwa szkice · rozwój pionowy", views: [["congestus", "14:20"], ["incus", "14:45"]],
    briefing: "Porównaj wierzchołek w obu chwilach. Za drugim razem pod podstawą pojawił się opad.",
    ask: "Co szczególnie zmienia ocenę sytuacji?",
    options: ["Widać oznaki rozwoju chmury burzowej.", "Rozwój pionowy ustąpił płaskiej warstwie.", "Wieża zmieniła się w soczewkę falową."],
    evidence: ["Włóknisty wierzchołek rozlał się na boki.", "Rozpadły się wszystkie wyższe kopuły.", "Wzdłuż grzbietu ułożyły się gładkie wały."],
    explain: "Widać Cumulonimbus z kowadłem. Z rozwiniętą konwekcją wiążą się silne ruchy pionowe i turbulencja także poza widoczną chmurą. Na wcześniejszej planszy brak kowadła nie był dowodem bezpieczeństwa.",
    sources: [convective, ["WMO: Cumulonimbus", "https://cloudatlas.wmo.int/en/cumulonimbus-cb.html"]], more: ["Sprawdź szczyty", "atlas/zestaw/congestus,incus"],
  },
];

const pad = n => String(n).padStart(3, "0");
const pick = (items, random) => items[Math.floor(random() * items.length)];
// These are the exact groups in our teaching examples, not a decoder for real flight reports.
function bulletin(...lines) {
  return {
    lines,
    code: lines.map(row => row.map(([text]) => text).join(" ")).join("\n"),
  };
}

function layer(amount, hundreds, type = "") {
  const cover = { FEW: "1–2 ósme", SCT: "3–4 ósme", BKN: "5–7 ósmych", OVC: "8 ósmych" }[amount];
  const kind = { CB: " CB to Cumulonimbus.", TCU: " TCU to silnie wypiętrzony Cumulus." }[type] || "";
  return [amount + pad(hundreds) + type, amount + " to " + cover + " nieba. Podstawa: " + hundreds * 100 + " ft nad lotniskiem." + kind];
}

function aerodromeCases(random) {
  const low = pick([6, 8, 12, 14, 16], random);
  const mid = low + pick([7, 10, 14], random);
  const high = mid + pick([9, 12, 16], random);
  const base = pick([15, 18, 22, 24], random);
  const broken = pick(["BKN", "OVC"], random);
  return [
    { key: "ceiling", kind: "Fragment METAR", ...bulletin([layer("FEW", low), layer("SCT", mid), layer(broken, high)]),
      ask: "Jaki pułap podają te grupy?",
      options: [high * 100, low * 100, mid * 100].map(n => n + " ft nad lotniskiem"),
      evidence: ["Dopiero " + broken + " przekracza połowę nieba.", "Pierwsza wzmianka o chmurach to FEW.", "Warstwa SCT pokrywa ponad cztery ósme."],
      explain: "Najniższe chmury zaczynają się na " + (low * 100) + " ft, ale FEW i SCT nie spełniają warunku pułapu. " + broken + pad(high) + " to " + (high * 100) + " ft nad poziomem lotniska.",
      sources: [metar, ceiling] },
    { key: "tower-code", kind: "Fragment METAR", ...bulletin([layer("SCT", base, "TCU"), layer("BKN", base + 22)]),
      ask: "Co wiesz o niższej warstwie?",
      options: ["Wypiętrzone chmury kłębiaste.", "Chmury kłębiasto-deszczowe.", "Ciągły pokład niskiego Stratus."],
      evidence: ["TCU opisuje rozbudowane pionowo kłęby.", "SCT oznacza pełne pokrycie nieba.", "Ostatnie trzy litery potwierdzają CB."],
      explain: "TCU to Towering Cumulus. SCT mówi o 3–4 ósmych, a " + pad(base) + " o podstawie " + (base * 100) + " ft nad lotniskiem. Kod CB oznaczałby Cumulonimbus. TCU nie jest zapewnieniem o braku zagrożeń.",
      sources: [metar], more: ["Porównaj szczyty", "atlas/zestaw/congestus,calvus"] },
    { key: "vertical", kind: "Fragment METAR", ...bulletin([["VV003", "VV oznacza widzialność pionową. 003 to 300 ft. Nie podano tu podstawy chmur."]]),
      ask: "Co oznacza 300 ft w tej grupie?",
      options: ["Widzialność pionową.", "Wysokość podstawy Stratus.", "Widzialność poziomą."],
      evidence: ["Przed cyframi jest VV zamiast pokrycia chmur.", "Dane poprzedza oznaczenie warstwy OVC.", "Widoczny jest kod kierunku widzialności."],
      explain: "Gdy nieba nie da się ocenić, VV podaje widzialność pionową. 003 to trzy setki stóp. Ta grupa nie identyfikuje chmury ani nie podaje jej podstawy.",
      sources: [metar] },
    { key: "convective-base", kind: "Fragment METAR", ...bulletin([layer("FEW", low, "CB"), layer("BKN", mid)]),
      ask: "Na jakiej wysokości zgłoszono podstawę chmur burzowych?",
      options: [(low * 100) + " ft nad lotniskiem", (mid * 100) + " ft nad lotniskiem", (low * 100) + " ft nad poziomem morza"],
      evidence: ["CB należy do pierwszej grupy, zaraz za cyframi.", "CB zawsze odnosi się do warstwy wyznaczającej pułap.", "CB podaje wierzchołek nad średnim poziomem morza."],
      explain: "Czytaj do spacji: FEW" + pad(low) + "CB. To 1–2 ósme nieba pokryte przez Cumulonimbus z podstawą na " + (low * 100) + " ft nad lotniskiem. Małe pokrycie nie mierzy siły konwekcji.",
      sources: [metar, convective], more: ["Obejrzyj kowadło", "atlas/plansza/incus"] },
  ];
}

function routeCases(random) {
  const top = pick([330, 350, 370, 390], random);
  const speed = pick([15, 20, 25, 30], random);
  const chance = pick([30, 40], random);
  const hour = pick([10, 12, 14], random);
  const limit = hour + pick([3, 5], random);
  const severity = pick(["MOD", "SEV"], random);
  const severityLabel = severity === "MOD" ? "umiarkowany" : "silny";
  return [
    { key: "swx", kind: "Fragmenty SWX · pominięto współrzędne",
      ...bulletin(
        [["SWX EFFECT:", "Rodzaj wpływu pogody kosmicznej."], ["HF COM", "Łączność radiowa na falach krótkich."]],
        [["OBS SWX:", "Obserwacja zjawiska."], ["16/0628Z", "16. dzień miesiąca, godzina 06:28 UTC."], ["SEV", "Zaobserwowano silny wpływ."], ["…"]],
        [["FCST SWX +6 HR:", "Prognoza na termin oznaczony jako +6 godzin."], ["16/1300Z", "16. dzień miesiąca, godzina 13:00 UTC."], [severity, "Prognozowany wpływ: " + severityLabel + "."], ["…"]],
        [["FCST SWX +12 HR:", "Kolejny termin prognozy."], ["16/1900Z", "16. dzień miesiąca, godzina 19:00 UTC."], ["NO SWX EXP", "Nie przewiduje się opisanego wpływu w tym terminie. NOT AVBL oznaczałoby brak dostępnej informacji."]]
      ),
      ask: "Co przewidziano na godzinę 13:00 UTC, 16. dnia miesiąca?",
      options: ["Prognozowany wpływ na łączność HF: " + severityLabel + ".", "Spodziewany błąd pozycji GNSS.", "Brak prognozowanego wpływu na HF."],
      evidence: ["Wiersz +6 HR ma oznaczenie czasu 16/1300Z.", "OBS SWX dotyczy godziny 13:00 UTC.", "NO SWX EXP widnieje przy +6 HR."],
      explain: "HF COM dotyczy łączności na falach krótkich. O 06:28 zaobserwowano silny wpływ. Dla godziny 13:00 podano " + severity + " (" + severityLabel + "). Dopiero na 19:00 nie przewidziano tego efektu. Z tych fragmentów nie ustalisz jego zasięgu.",
      sources: [swxExamples, space], more: ["Skąd się bierze zorza?", "atlas/noc/aurora"] },
    { key: "embedded", kind: "Fragmenty SIGMET · pominięto obszar",
      ...bulletin(
        [["EMBD TS", "Burze wbudowane w inne warstwy chmur."], ["OBS AT 1120Z", "Zaobserwowano o 11:20 UTC."]],
        [["…"], ["TOP ABV FL" + top, "Szczyty powyżej poziomu lotu " + top + ". Górnej granicy nie podano."],
          ["MOV NE " + speed + "KT", "Ruch na północny wschód z prędkością " + speed + " węzłów."], ["NC", "Bez oczekiwanej zmiany natężenia."]]
      ),
      ask: "Jak opisać pionowy zasięg burz?",
      options: ["Wierzchołki powyżej FL" + top + ".", "Wierzchołki dokładnie na FL" + top + ".", "Podstawy powyżej FL" + top + "."],
      evidence: ["TOP podaje wierzchołek, a ABV dolną granicę jego położenia.", "EMBD podaje podstawę warstwy zakrywającej burze.", "NC utrzymuje wierzchołek na jednej wysokości."],
      explain: "EMBD TS to burze wbudowane w inne warstwy chmur. ABV nie podaje górnej granicy. Układ przemieszcza się na północny wschód z prędkością " + speed + " kt. NC dotyczy natężenia, nie położenia.",
      sources: [sigmet] },
    { key: "taf", kind: "Fragment TAF",
      ...bulletin([["PROB" + chance, "Prawdopodobieństwo wystąpienia opisanych warunków: " + chance + "%."],
        ["TEMPO", "Zmiany przejściowe, a nie stała zmiana warunków."],
        ["17" + hour + "/17" + limit, "17. dzień miesiąca, od " + hour + ":00 do " + limit + ":00 UTC."],
        ["3000", "Widzialność 3000 metrów."], ["TSRA", "Burza z deszczem."], layer("BKN", 14, "CB")]),
      ask: "Co oznacza liczba " + chance + " dla przedziału " + hour + ":00–" + limit + ":00 UTC?",
      options: [chance + "% szans na przejściowe warunki.", "Warunki przez " + chance + "% długości przedziału.", "Zmiana dokładnie na " + chance + " minut."],
      evidence: ["PROB podaje szansę, a TEMPO charakter zmian.", "PROB wyznacza część czasu, a TEMPO pewność.", "TEMPO przypisuje liczbę minut do grupy PROB."],
      explain: "W prognozie na 17. dzień miesiąca chodzi o możliwość przejściowego wystąpienia m.in. burzy z deszczem i widzialności 3000 m. Nie ma tu konkretnej godziny wystąpienia ani pomiaru czasu trwania burzy.",
      sources: [taf] },
    { key: "movement", kind: "Fragmenty SIGMET · pominięto obszar",
      ...bulletin(
        [["SEV TURB", "Silna turbulencja."], ["OBS AT 0830Z", "Zaobserwowano o 08:30 UTC."]],
        [["…"], ["FL250/370", "Między poziomami lotu 250 i 370."],
          ["MOV E " + speed + "KT", "Strefa przemieszcza się na wschód z prędkością " + speed + " węzłów."], ["WKN", "Oczekiwane słabnięcie zjawiska."]]
      ),
      ask: "Co opisuje " + speed + "KT?",
      options: ["Prędkość przesuwania się strefy na wschód.", "Prędkość wiatru wiejącego ze wschodu.", "Tempo słabnięcia turbulencji w ciągu godziny."],
      evidence: ["MOV opisuje ruch zjawiska, a WKN zmianę natężenia.", "MOV opisuje wiatr, a WKN jego prędkość.", "SEV podaje prędkość, a MOV stopień turbulencji."],
      explain: "Zaobserwowano silną turbulencję między poziomami lotu 250 i 370. Strefa przemieszcza się na wschód. Oczekuje się słabnięcia zjawiska, nie jego natychmiastowego ustąpienia.",
      sources: [sigmet] },
  ];
}

export function flightCases(id, random = Math.random) {
  const rows = id === "spl" ? thermalCases : id === "ppl" ? aerodromeCases(random) : id === "atpl" ? routeCases(random) : [];
  return rows.map(({ options, evidence, ...item }) => ({
    ...item, options: shuffle(options, random), evidence: shuffle(evidence, random),
    correct: options[0], reason: evidence[0],
  }));
}
