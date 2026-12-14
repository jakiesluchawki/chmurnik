import { journeys as first, prepareRoute } from "../pages-proby/teren/routes.js";

const pass = {
  id: "przelecz", place: "Na przełęczy", title: "Nitki czy welon?",
  intro: "Z wagonika widać kilka białych smużek. Zanim dojedziesz na górę, spójrz pomiędzy nie. Czy błękit wciąż jest tak samo głęboki?",
  alt: "Czerwony wagonik nad złotą halą. Na granatowym, filcowym niebie długie włókna chmur zawijają się na końcach.",
  pair: ["unc", "cs"], cues: [0, 1],
  prompt: "Gdzie kończy się smuga?",
  watch: "Poprowadź wzrok wzdłuż jednego włókna. Na drugiej ilustracji spróbuj znaleźć równie wyraźny koniec chmury.",
  contrast: "Tutaj Cirrus ma postać osobnych smug z haczykami. W Cirrostratus widać cienki welon. Nawet pomiędzy jaśniejszymi pasmami błękit jest przygaszony.",
  limit: "Oba rodzaje bywają włókniste. Obejrzyj większy obszar nieba, bo w wąskim kadrze nie zawsze widać, czy pasma się łączą. Nie patrz wprost na Słońce.",
  source: "https://cloudatlas.wmo.int/en/ci-compared-with-cs.html",
  practice: 0, exercise: "Haczyki nad New Jersey",
  choices: ["cirrostratus", "cirrus", "cirrocumulus"],
  checks: [
    {
      id: "cirrus-elko", plate: "unc", size: [1600, 1200],
      look: "Spójrz ponad przewody, na jasne pasma nieco na lewo od środka.",
      reasons: ["Warstwa składa się z bardzo drobnych, powtarzających się ziaren.", "Całą górną połowę zdjęcia przykrywa jednolity welon.", "Pojedyncze włókna rozchodzą się na tle czystego błękitu."],
      best: 2, detail: "Nad linią przewodów widać kilka oddzielnych, pierzastych smug. Prześledź ich końce na ciemniejszym tle. Nie musisz znaleźć idealnego haczyka, żeby rozpoznać ten rodzaj.",
      spot: [44, 54, 35, 20], note: "Osobne włókna",
    },
    {
      id: "cirrostratus-mock-sun", plate: "cs", size: [1280, 960],
      look: "Spójrz na niebo między koroną drzewa a budynkiem po prawej. W terenie nie patrz wprost na Słońce.",
      reasons: ["Cienka, prawie ciągła warstwa tłumi błękit na dużej powierzchni.", "Krótkie włókna są wyraźnie oddzielone pasami czystego nieba.", "Małe, białe ziarna układają się w równe szeregi."],
      best: 0, detail: "Od rozświetlonej części nieba aż po ścianę budynku ciągnie się półprzezroczysty welon. Nawet pomiędzy drobnymi smugami nie widać czystego błękitu. Nie kieruj się samą jasnością zdjęcia.",
      spot: [63, 54, 43, 30], note: "Rozległy welon",
    },
  ],
};

const city = {
  id: "miasto", place: "W mieście", title: "Dokąd zniknął drugi brzeg?",
  intro: "Tramwaj wjeżdża na most. Dachy za rzeką powoli nikną w deszczu. Jak rozpoznać chmurę, która zasłoniła całe niebo?",
  alt: "Deszczowa filcowa panorama. Czerwony tramwaj mija latarnie na moście, za rzeką zacierają się kontury domów.",
  pair: ["as", "ns"], cues: [0, 1],
  prompt: "Co widać przez warstwę?",
  watch: "Na pierwszej ilustracji odszukaj jaśniejsze miejsce w chmurze. Na drugiej sprawdź, czy widać daleki brzeg jeziora.",
  contrast: "Przez cieńszą część Altostratus prześwituje rozmyta tarcza Słońca. Nimbostratus zasłania ją całkowicie, a pod chmurą widać szeroką kurtynę opadu.",
  limit: "Sam odcień szarości nie wystarczy. Gruby Altostratus też potrafi zasłonić Słońce. Z jednego zdjęcia nie odczytasz, jak długo pada ani czy opad wszędzie dociera do ziemi.",
  source: "https://cloudatlas.wmo.int/en/ns-compared-with-as-op.html",
  practice: 1, exercise: "Deszcz nad Hockenheim",
  choices: ["altostratus", "cumulonimbus", "nimbostratus"],
  checks: [
    {
      id: "nimbostratus-ns1", plate: "ns", size: [1280, 960],
      look: "Spójrz w dal ponad dachami i drzewami. Oceń główną warstwę, nie małe strzępy na jej tle.",
      reasons: ["Na niebie wyraźnie odcina się jedna wysoka wieża z kowadłem.", "Pod zwartą warstwą szeroki pas opadu zaciera zarys wzgórz.", "Przez szarą warstwę prześwituje tarcza Słońca o niewyraźnych brzegach."],
      best: 1, detail: "Spójrz, jak słabo widać odległe wzgórza w porównaniu z bliskimi drzewami. W połączeniu z rozmytym spodem chmury to wskazówka, że oglądasz rozległą warstwę opadową.",
      spot: [34, 87, 55, 18], note: "Zatarty horyzont",
    },
    {
      id: "altostratus-wavy-base", plate: "as", size: [1280, 960],
      look: "Porównaj powierzchnię chmury po lewej z linią zabudowań. Który opis najlepiej pasuje do tego zdjęcia?",
      reasons: ["Widać pofalowany spód rozległej warstwy i wyraźny horyzont bez kurtyny opadu.", "Zatarte pasmo opadu sięga aż do dachów i zasłania horyzont.", "U góry widać pojedynczą wieżę rozlaną na boki."],
      best: 0, detail: "Równoległe fale są częścią wspólnej szarej pokrywy. To inny przykład Altostratus niż na ilustracji. Same fale nie rozstrzygają o rodzaju, ale tu nie widać też kurtyny opadu.",
      spot: [36, 61, 60, 33], note: "Fale w warstwie",
    },
  ],
};

export const journeys = [
  prepareRoute(pass, 0), ...first.map((trip, i) => ({ ...trip, index: i + 1 })),
  prepareRoute(city, first.length + 1),
];

export const tripFor = id => journeys.find(trip => trip.id === id);
export const tripForPlate = key => journeys.find(trip => trip.sheets.some(s => s.plate.cloudId === key));
