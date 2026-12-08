// Separate teaching examples from the exercise generator. Never interpolate
// the learner's report or proposed answer into an example.
export const examples = {
  air: {
    code: ["", "23", "/17"], reading: "23°C", observation: "23°C, punkt rosy 17°C",
    how: "Liczba przed ukośnikiem (/) to temperatura powietrza. Tutaj są 23 stopnie. Litera M przed liczbą oznacza minus.",
  },
  frost: {
    code: ["", "M05", "/M08"], reading: "−5°C",
    how: "Przed ukośnikiem jest temperatura. M oznacza minus, a 05 to 5. Tutaj mamy 5 stopni poniżej zera.",
  },
  dew: {
    code: ["23/", "17", ""], reading: "17°C",
    how: "Druga liczba, za ukośnikiem (/), to punkt rosy. M przed liczbą oznacza minus.",
  },
  spread: {
    code: ["", "23/17", ""], reading: "23 − 17 = 6°C",
    how: "Przed ukośnikiem jest temperatura, po nim punkt rosy. Szukasz mniejszej różnicy.",
  },
  visibility: {
    code: ["", "1500", ""], reading: "1,5 km",
    how: "Cztery cyfry bez liter podają odległość w metrach. 1000 m to 1 km. Wyjątek: 9999 znaczy co najmniej 10 km (≥ 10 km).",
  },
  time: {
    code: ["29", "0845", "Z"], reading: "08:45", observation: "29. dzień, 08:45 UTC",
    how: "Pomiń dzień miesiąca (29). Dalej masz godzinę (08) i minuty (45). Z oznacza czas UTC, wspólny dla całego świata.",
  },
  pressure: {
    code: ["Q", "0988", ""], reading: "988 hPa", observation: "988,9 hPa",
    how: "Za Q czytaj cztery cyfry jako jedną liczbę. Pomiń zero na początku. hPa to hektopaskale, jednostka ciśnienia.",
  },
  direction: {
    code: ["", "070", "07G18KT"], reading: "70°",
    how: "W kodzie z końcówką KT pierwsze trzy cyfry mówią, skąd wieje. Na tarczy północ (360°) jest u góry. Liczby rosną jak na zegarze.",
  },
  gust: {
    code: ["07007G", "18", "KT"], reading: "18 kt",
    how: "Poryw to chwilowe przyspieszenie wiatru. Jego prędkość czytaj po G. KT oznacza węzły, jednostkę prędkości.",
  },
  mean: {
    code: ["070", "07", "G18KT"], reading: "7 kt",
    how: "Dwie cyfry tuż przed G to średnia prędkość. Po G jest chwilowy poryw. KT oznacza węzły, jednostkę prędkości.",
  },
  rise: {
    code: ["070", "07G18", "KT"], reading: "18 − 7 = 11 kt",
    how: "Przed G masz średnią prędkość, a po G prędkość w porywie. Szukasz większej różnicy.",
  },
  sky: {
    code: ["BKN", "047", ""], reading: "4700 ft",
    how: "BKN i OVC zasłaniają ponad pół nieba. Pomiń FEW i SCT. Dopisz dwa zera: 047 to 4700 stóp (ft) nad lotniskiem.",
  },
  wind: {
    code: ["070", "07G18", "KT"], reading: "70°, 7 kt, do 18 kt",
    how: "070° to kierunek, z którego wieje. Dalej: średnia prędkość, G i prędkość w porywie. KT oznacza węzły.",
  },
  weather: {
    code: ["1500 ", "-SN", ""], reading: "1,5 km i słaby śnieg",
    how: "Najpierw odległość w metrach, potem zjawisko: RA to deszcz, SN śnieg, DZ mżawka. Minus oznacza słaby opad.",
  },
  layer: {
    code: ["SCT", "003", ""], reading: "3–4/8 nieba, 300 ft",
    how: "Podziel niebo na 8 części. FEW zakrywa 1 lub 2, SCT 3 lub 4, BKN od 5 do 7, a OVC wszystkie 8. Liczba to wysokość w setkach stóp.",
  },
};

export const dewMeaning = "Punkt rosy to temperatura, do której trzeba schłodzić powietrze, żeby para wodna mogła się skraplać.";
export const ceilingMeaning = "Pułap to wysokość, na której zaczyna się najniższa warstwa chmur zasłaniająca ponad pół nieba.";

// The first report is also the original, saved guide. Additional practice
// stays out of the solo deck. Each choice set includes a plausible mix-up
// (e.g. the other temperature, opposite bearing, or a lower but sparse layer).
export const guideOrder = ["temperature", "visibility", "time", "pressure", "direction", "speed", "sky"];
export const guideReports = [
  {
    raw: "METAR EPWA 141130Z 24012G26KT 8000 FEW012 BKN026 14/09 Q1011",
    options: { air: [9, 14, 4], dew: [14, -9, 9], visibility: [8000, 4000, 10000],
      time: [14 * 60, 23 * 60 + 30, 11 * 60 + 30], pressure: [1011, 1010, 1012],
      direction: [60, 240, 120], gust: [24, 12, 26], sky: [1200, 2600, 2000] },
  },
  {
    raw: "METAR EPGD 070600Z 03009G20KT 3500 -SN SCT005 OVC010 M02/M04 Q0996", speed: "mean", airExample: "frost",
    options: { air: [2, -4, -2], visibility: [3000, 3500, 5000],
      time: [6 * 60, 7 * 60, 18 * 60], pressure: [1006, 996, 999],
      direction: [30, 300, 210], mean: [3, 20, 9], sky: [1000, 500, 1500] },
  },
  {
    raw: "METAR EPPO 121500Z 18015G27KT 9999 FEW018 BKN034 21/12 Q1023", temperature: "dew",
    options: { dew: [12, 21, -12], visibility: [9999, 9000, 10000],
      time: [3 * 60, 15 * 60, 12 * 60], pressure: [1003, 1020, 1023],
      direction: [360, 80, 180], gust: [27, 15, 18], sky: [1800, 3000, 3400] },
  },
  {
    raw: "METAR EPKK 230030Z 36011G22KT 4500 -RA BKN014 OVC026 09/07 Q1002", speed: "mean",
    options: { air: [7, 9, -9], visibility: [4500, 4000, 5000],
      time: [23 * 60, 12 * 60 + 30, 30], pressure: [1020, 1002, 1000],
      direction: [60, 360, 180], mean: [11, 22, 36], sky: [1400, 2600, 1000] },
  },
];

const steps = {
  air: ["Wybierz kod z ukośnikiem (/).", "Ile stopni odczytujesz przed ukośnikiem?"],
  dew: ["Wybierz kod z ukośnikiem (/).", "Ile stopni odczytujesz za ukośnikiem?"],
  visibility: ["Wybierz cztery cyfry bez liter.", "Jaką odległość oznaczają?"],
  time: ["Wybierz kod zakończony literą Z.", "Którą godzinę ustawisz?"],
  pressure: ["Wybierz kod zaczynający się od Q.", "Jaką liczbę widzisz po Q?"],
  direction: ["Wybierz kod zakończony literami KT.", "Który kierunek wskazują pierwsze trzy cyfry?"],
  gust: ["Wybierz kod wiatru z literą G.", "Ile węzłów odczytujesz po G?"],
  mean: ["Wybierz kod wiatru z literą G.", "Ile węzłów podają dwie cyfry przed G?"],
  sky: ["Znajdź BKN lub OVC. Jeśli są oba, wybierz kod z mniejszą liczbą.", "Ile to stóp nad lotniskiem?"],
};

export function guideStep(run, report) {
  const skill = run.order[run.index];
  const { topic = skill, token } = report.question[skill];
  const [find, read] = steps[topic];
  const lesson = run.lesson || 0;
  const options = guideReports[lesson].options[topic];
  const sample = topic === "air" ? guideReports[lesson].airExample || topic : topic;
  const example = topic === "air" && !lesson
    ? "Spójrz na liczbę przed ukośnikiem (/). Tu widzisz 23, więc na lotnisku są 23 stopnie." : examples[sample].how;

  // Keep the real order, the whole sky for ceiling questions and every
  // previously selected code when returning from an older, longer excerpt.
  const { groups } = report;
  const size = skill === "sky" || run.index === run.order.length - 1 ? groups.length : 2 + run.index;
  const offset = (run.index + lesson) % size;
  const start = Math.min(groups.length - size, Math.max(0, groups.indexOf(token) - offset));
  const excerpt = groups.slice(start, start + size);
  const selected = [run.draft.token, run.entries[run.index]?.token, run.repair?.token];
  const codes = selected.some(code => code && !excerpt.includes(code)) ? groups : excerpt;
  return { find, read, options, codes, topic, sample, example };
}
