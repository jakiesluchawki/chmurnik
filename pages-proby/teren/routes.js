import { plateFor } from "../../src/sky-atlas/plates.js";
import { studyPlate } from "../../src/sky-atlas/cechy/studies.js";

// Each route teaches one contrast. The checks use other, independently credited frames.
const routes = [
  {
    id: "jezioro", place: "Nad jeziorem", title: "Wieża czy kowadło?",
    intro: "Nad wodą rośnie chmura. Wydaje się wyższa od gór, ale czy to wystarczy, żeby nazwać ją burzową? Spójrz na sam szczyt.",
    alt: "Filcowa panorama jeziora. Nad małym lotniskiem piętrzy się chmura z szerokim, złotym wierzchołkiem.",
    pair: ["congestus", "incus"], cues: [0, 0],
    prompt: "Gdzie kończy się wieża?",
    watch: "Porównaj zarys obu wierzchołków. Poszukaj miejsca, w którym pojedyncze kopuły ustępują szerokiej, włóknistej krawędzi.",
    contrast: "Na szczycie Cumulus congestus można jeszcze obrysować każdy kłąb osobno. U Cumulonimbus incus wierzchołek rozlewa się na boki jak kowadło.",
    limit: "Nie każdy Cumulonimbus ma już kowadło. U gatunku calvus dopiero zacierają się kontury górnych kłębów. Sama wysokość i ciemny spód nie wystarczą.",
    practice: 1, exercise: "Niebo nad Krakowem",
    choices: ["cumulus", "cumulonimbus", "stratocumulus"],
    checks: [
      {
        id: "cumulonimbus-noaa-anvil", plate: "incus", size: [1280, 827],
        look: "Oceń główną chmurę w centrum, nie drobne chmury na dole zdjęcia.",
        reasons: ["Grube wały tworzą jedną niską warstwę.", "Szczyt rozchodzi się na boki daleko poza trzon wieży.", "Widać osobne kopuły o równych, płaskich podstawach."],
        best: 1, detail: "Po prawej stronie szeroki brzeg wystaje daleko poza pionową część chmury. To rozległe kowadło. Ponad nim wciąż mogą być widoczne wypukłości.",
        spot: [79, 41, 34, 17], note: "Brzeg kowadła",
      },
      {
        id: "cumulus-golden-meadows", plate: "humilis", size: [1225, 919],
        look: "Przyjrzyj się chmurom nad łąką, w połowie wysokości zdjęcia.",
        reasons: ["Oddzielne, zaokrąglone kłęby mają podobnie położone, dość płaskie spody.", "Szczyt tworzy szeroką, włóknistą półkę.", "Wały łączą się w rozległą pokrywę o wspólnym spodzie."],
        best: 0, detail: "Po prawej widać kopułę z dość równym spodem. Obok są kolejne, a pomiędzy nimi błękit. To ten sam rodzaj co wysoka wieża z planszy, choć tu kłęby są dużo niższe.",
        spot: [75, 40, 35, 22], note: "Osobne kłęby",
      },
    ],
  },
  {
    id: "zatoka", place: "Nad zatoką", title: "Co zdradza cień?",
    intro: "Z plaży oba układy chmur wyglądają jak „baranki”. Przyjrzyj się jednemu kłębkowi. Czy jego spód jest równie jasny jak góra?",
    alt: "Filcowe wybrzeże z latarnią i żaglówką. Nad morzem powtarzają się rzędy białych kłębków.",
    pair: ["cc", "ac"], cues: [1, 1],
    prompt: "Cień czy przerwa?",
    watch: "Porównaj pojedyncze elementy, nie całe niebo. Sprawdź, gdzie pojawia się ciemniejszy odcień: między kłębkami czy na nich.",
    contrast: "Cirrocumulus przypomina drobne ziarna bez własnego cienia. W tej ławicy Altocumulus kłębki są większe i mają ciemniejsze spody.",
    limit: "Na zdjęciu trudno ocenić rozmiar kątowy. Zbliżenie powiększy każdy kłębek, a światło zmienia kontrast. Łącz kilka cech i w razie wątpliwości wróć do obserwacji nieba.",
    practice: 1, exercise: "Światło na kłębkach",
    choices: ["altocumulus", "stratocumulus", "cirrocumulus"],
    checks: [
      {
        id: "cirrocumulus-tallinn", plate: "cc", size: [1600, 1200],
        look: "Zacznij nad gałęziami i przenieś wzrok w lewo, na główne pole chmur.",
        reasons: ["Kilka ciężkich wałów wypełnia niemal całe niebo.", "Na większych, zwartych kłębkach widać szare spody.", "Drobne jasne ziarna nie mają wyraźnego własnego cienia."],
        best: 2, detail: "Nad Tallinnem widać gęsty, drobny wzór. Ciemniejsze pasma między ziarnami to głównie tło, nie rozbudowane cienie na spodach.",
        spot: [32, 61, 43, 26], note: "Drobne ziarna",
      },
      {
        id: "altocumulus-mackerel", plate: "ac", size: [1600, 1200],
        look: "Oceń ławicę w górnej połowie kadru. Wybierz kilka sąsiednich elementów.",
        reasons: ["Jasne kłębki mają też własne szare partie i tworzą powtarzalne rzędy.", "Widać niemal jednolitą warstwę bez rozróżnialnych elementów.", "Bardzo drobne ziarna są jasne na całej powierzchni."],
        best: 0, detail: "Ponad latarnią widać rzędy jasnych wypukłości z szarymi partiami. Tu cieniowanie i budowa ławicy razem przemawiają za Altocumulus.",
        spot: [34, 38, 43, 30], note: "Cieniowane kłębki",
      },
    ],
  },
  {
    id: "dolina", place: "W dolinie", title: "Zasłona czy wały?",
    intro: "Ze szlaku widać tylko szczyty. Reszta doliny zniknęła pod chmurami. Jak odróżnić gładką zasłonę od połączonych ze sobą kłębów?",
    alt: "Filcowy świt w górach. Ponad niską warstwą chmur wystają szczyty, przy ścieżce stoi drewniana chata.",
    pair: ["st", "sc"], cues: [1, 0],
    prompt: "Czy widać osobne części?",
    watch: "Obejrzyj środek każdej warstwy. Spróbuj poprowadzić wzrok wzdłuż krawędzi jednego wału.",
    contrast: "W tym przykładzie Stratus jest niemal gładki. W Stratocumulus widać szerokie, cieniowane wały, nawet gdy łączą się ze sobą.",
    limit: "Szary kolor nie rozstrzyga o rodzaju. Stratus bywa też postrzępiony. Gdy nie widać całej warstwy, sam kadr może nie wystarczyć.",
    practice: 1, exercise: "Nad Jastrzębiem-Zdrojem",
    choices: ["stratocumulus", "cumulus", "stratus"],
    checks: [
      {
        id: "stratus-vodno", plate: "st", size: [1280, 853],
        look: "Tym razem patrzysz z góry. Oceń warstwę między bliskim zboczem a odległymi szczytami.",
        reasons: ["Osobne kopuły rosną wysoko ponad płaskimi podstawami.", "Obniżenia terenu wypełnia gładka pokrywa bez wyraźnych wałów.", "Seria cieniowanych wałów tworzy wyraźny, powtarzalny relief."],
        best: 1, detail: "Pas pomiędzy grzbietami jest niemal jednolity. Nie ma w nim szeregu wyraźnych kłębów. Z góry ta niska warstwa przypomina spokojną taflę.",
        spot: [38, 32, 62, 22], note: "Gładka pokrywa",
      },
      {
        id: "stratocumulus-ewing", plate: "sc", size: [1600, 1200],
        look: "Spójrz na spód chmur tuż nad drzewami i dalej, w stronę środka kadru.",
        reasons: ["Warstwa ma łagodne przejścia bez wyodrębnionych członów.", "Pomiędzy odosobnionymi kopułami są duże przerwy błękitu.", "Wspólny spód składa się z dużych, cieniowanych wypukłości."],
        best: 2, detail: "Nad drzewami kilka dużych wybrzuszeń przechodzi jedno w drugie. Ciemniejsze zagłębienia pozwalają prześledzić ich granice mimo zwartej pokrywy.",
        spot: [51, 56, 57, 32], note: "Pofałdowany spód",
      },
    ],
  },
];

export function prepareRoute(route, index) {
  const sheets = route.pair.map(key => studyPlate(plateFor(key)));
  return {
    ...route, index, sheets,
    choices: route.choices.map(id => plateFor(id).cloud),
    checks: route.checks.map(check => {
      const sheet = plateFor(check.plate);
      return { ...check, sheet, photo: sheet.cloud.images.find(image => image.id === check.id) };
    }),
  };
}

export const journeys = routes.map(prepareRoute);
export const findTrip = id => journeys.find(trip => trip.id === id);
export const stages = ["Ilustracje", "Na zdjęciu", "Kadr 1", "Kadr 2", "Wnioski"];
