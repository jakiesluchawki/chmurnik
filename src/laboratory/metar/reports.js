import { decodeMetar } from "../../lib/metar-reader.js";
import { ceilingMeaning, dewMeaning, examples, guideReports } from "./examples.js";

export const skillNames = {
  direction: "Kierunek wiatru", sky: "Pułap", visibility: "Widzialność",
  time: "Godzina", speed: "Prędkość wiatru", temperature: "Termometr", pressure: "Ciśnienie",
};
export const skills = Object.keys(skillNames);
export const wmoGuide = "https://www.imgw.pl/sites/default/files/2021-06/aerodromereportsandforecasts.pdf";
export const references = [
  ["Met Office · grupy METAR", "https://docs.mavis.metoffice.gov.uk/guidance/metar-decode/"],
  ["WMO · odczytywanie depesz lotniskowych, część A (PDF)", wmoGuide],
  ["EASA · definicja pułapu, SERA art. 2 pkt 50", "https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-standardised-european?erules-id=ERULES-1963177438-9812"],
  ["National Weather Service · punkt rosy", "https://www.weather.gov/crp/weather_education"],
  ["NIST · przeliczanie stóp i węzłów na jednostki metryczne", "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b9"],
];

// Use familiar, approximate equivalents only after checking an answer.
// The original METAR units remain the source of truth for scoring.
export const speedInKmh = knots => Math.round(knots * 1.852) + " km/h";
export const heightInMetres = feet => Math.round(feet * .3048 / 10) * 10 + " m";

function bearing(from) {
  if (from % 90 === 0) return "Wiatr wieje " + ["z północy", "ze wschodu", "z południa", "z zachodu"][from / 90 % 4] + ".";
  const quadrant = ["północą a wschodem", "wschodem a południem", "południem a zachodem", "zachodem a północą"];
  return "To kierunek między " + quadrant[Math.floor(from / 90)] + ".";
}

// Keep the weather internally consistent. Mix only independent training fields.
// Report 0 belongs to the guide. It is never a scored solo report.
const skies = [
  "8000 FEW012 BKN026 14/09",
  "3500 -SN SCT005 OVC010 M02/M04",
  "9999 FEW015 BKN032 19/13",
  "6000 -RA BKN014 OVC026 11/08",
  "4000 RA SCT006 BKN012 07/05",
  "9000 FEW010 OVC021 04/M01",
  "9999 BKN030 OVC045 M03/M10",
  "2500 SN FEW004 BKN009 M05/M07",
  "7000 -RA SCT009 OVC017 16/12",
  "8000 FEW016 BKN028 08/02",
  "3000 -SN BKN008 OVC019 M01/M03",
  "9999 SCT018 BKN038 22/14",
  "5000 -RA FEW007 OVC013 06/04",
  "9000 SCT011 OVC024 02/M04",
];

// Existing cards refer to their weather by serial number. Never extend the
// original modulus: a returning learner must get the same sky and answers.
const soloSkies = [
  ...skies.slice(1),
  "4500 -DZ OVC007 08/07",
  "9999 FEW012 SCT021 BKN041 21/13",
  "6000 -SN SCT008 OVC016 M04/M08",
  "3000 RA FEW004 BKN010 OVC018 10/08",
  "8000 SCT014 BKN025 03/M03",
  "9999 OVC035 12/06",
  "4000 -RA BKN009 OVC014 07/06",
  "7000 FEW007 SCT012 BKN019 04/01",
  "9000 SCT012 OVC029 15/07",
  "2500 SN OVC006 M06/M08",
  "9999 BKN042 17/11",
  "5000 -RA FEW005 SCT010 OVC015 09/06",
  "8000 BKN023 OVC034 05/M01",
  "3500 -SN FEW006 BKN011 M02/M03",
  "9999 FEW022 BKN040 24/16",
  "6000 -DZ SCT005 OVC009 07/05",
  "9000 FEW012 SCT020 OVC036 16/09",
  "4000 RA BKN013 12/10",
  "7000 -SN FEW008 SCT014 BKN022 M02/M05",
  "9999 SCT013 BKN026 OVC040 14/08",
  "3000 -DZ OVC005 06/05",
  "8000 FEW009 BKN017 00/M04",
  "5000 -RA BKN015 OVC030 12/10",
  "9999 SCT020 OVC039 M05/M11",
  "4500 -SN SCT007 BKN012 M02/M04",
  "6000 OVC018 08/05",
  "9000 FEW017 SCT026 BKN033 18/12",
  "3500 RA SCT006 OVC011 10/09",
  "9999 BKN027 OVC041 13/06",
  "7000 -RA FEW005 BKN014 09/07",
  "2500 SN BKN006 OVC012 M04/M06",
  "8000 SCT011 BKN020 OVC028 01/M03",
  "9999 FEW014 OVC037 22/15",
  "4000 -DZ SCT004 OVC008 05/04",
  "6000 -SN BKN013 OVC020 M03/M07",
  "9000 FEW008 SCT017 BKN031 11/07",
  "5000 -RA OVC012 06/05",
  "9999 FEW018 BKN034 OVC042 20/12",
  "7000 SCT009 OVC016 03/00",
];
export const skyCount = soloSkies.length;
export const pressureCount = 35;
// LCM of the independent field cycles in the second deck.
export const reportPeriod = 120120;
const sites = ["EPWA", "EPGD", "EPPO", "EPWR", "EPKK", "EPKT"];
const pad = (n, width = 2) => String(n).padStart(width, "0");
const clock = n => pad(Math.floor(n / 60)) + ":" + pad(n % 60);

function generateReport(number, deck) {
  const sky = number && deck === 2 ? soloSkies[(number - 1) % skyCount] : skies[number % skies.length];
  const stamp = pad(1 + (number * 5 + 13) % 28) + pad((number * 7 + 11) % 24)
    + (number % 2 ? "00" : "30") + "Z";
  const direction = ((number * 5 + 7) % 12 + 1) * 30;
  const speed = 9 + (number * 7 + 3) % 11;
  const gust = speed + 10 + (number * 3 + 4) % 9;
  const wind = pad(direction, 3) + pad(speed) + "G" + gust + "KT";
  const qnh = "Q" + pad(992 + (number * 13 + 19) % pressureCount, 4);
  return ["METAR", sites[number % sites.length], stamp, wind, sky, qnh].join(" ");
}

export function reportFor(number, deck = 1, lesson = 0) {
  const practice = number === 0 && deck === 2 ? guideReports[lesson] : null;
  const raw = practice?.raw ?? generateReport(number, deck);
  const decoded = decodeMetar(raw);
  const { visibility, clouds, temperature, dewpoint, pressure } = decoded;
  const [hours, minutes] = decoded.time.slice(0, 5).split(":").map(Number);
  const ceiling = clouds.find(c => c.height === decoded.ceiling.height);
  const groups = decoded.groups.map(group => group.code);
  const [, stamp, wind] = groups;
  const qnh = groups.at(-1);
  const peak = practice ? practice.speed !== "mean" : number % 3 !== 2;
  // The new guide opens with air temperature. Old guide cards asked for
  // dew point, so they must still be scored against the other number.
  const dew = practice ? practice.temperature === "dew" : number % 2 === 0;
  const question = {
    direction: {
      prompt: "Skąd wieje wiatr?", cue: "Wybierz kierunek, z którego wieje. Na tarczy N to północ, E wschód, S południe, W zachód.",
      token: wind, value: decoded.wind.from === 0 ? 360 : decoded.wind.from,
      hint: examples.direction.how,
      why: "Pierwsze trzy cyfry (" + wind.slice(0, 3) + ") mówią, skąd wieje. " + bearing(decoded.wind.from)
        + " Kierunek liczymy od północy zgodnie z ruchem wskazówek zegara.",
    },
    sky: {
      prompt: "Jak wysoko jest pułap chmur?", cue: ceilingMeaning,
      token: ceiling.code, value: ceiling.height,
      hint: examples.sky.how,
      why: ceiling.cover + " zasłania " + (ceiling.cover === "BKN" ? "5 do 7 ósmych nieba" : "całe niebo")
        + ". " + ceiling.code.slice(3) + " × 100 = " + ceiling.height
        + " ft, czyli około " + heightInMetres(ceiling.height) + " nad lotniskiem. " + (clouds.length === 1 ? "To jedyna zgłoszona warstwa."
          : ceiling === clouds[0] ? "Wyższa warstwa nie zmienia pułapu."
          : ceiling === clouds[2] ? "Niższe warstwy FEW i SCT nie pokrywają więcej niż połowy nieba."
          : clouds[0].cover + " to " + (clouds[0].cover === "FEW" ? "1–2/8" : "3–4/8")
            + " nieba. To za mało, żeby ta warstwa wyznaczała pułap."),
    },
    visibility: {
      prompt: "Jak daleko widać?", cue: "Podaj widzialność w kilometrach. Chodzi o ogólną widzialność na lotnisku, nie tylko o widok wzdłuż pasa.",
      token: visibility.qualifier === "at-least" ? "9999" : pad(visibility.meters, 4),
      value: visibility.meters,
      hint: examples.visibility.how,
      why: visibility.qualifier === "at-least"
        ? "9999 znaczy, że widać na co najmniej 10 km. Nie wiemy, czy to 10 km, 12 km czy jeszcze dalej."
        : "1000 metrów to 1 kilometr. Tutaj mamy " + visibility.meters + " m, czyli "
          + km(visibility.meters) + ". To widzialność na lotnisku, nie tylko wzdłuż pasa.",
    },
    time: {
      prompt: "O której sprawdzono pogodę?", cue: "Ustaw godzinę z raportu. UTC to wspólny czas dla całego świata. Nie przeliczaj go na czas w Polsce.",
      token: stamp, value: hours * 60 + minutes,
      hint: examples.time.how,
      why: stamp.slice(0, 2) + " oznacza dzień miesiąca. Kolejne cyfry, " + stamp.slice(2, 6)
        + ", to " + decoded.time + ". Litera Z oznacza czas UTC. Nie przeliczamy go na czas lokalny.",
    },
    speed: {
      topic: peak ? "gust" : "mean",
      prompt: peak ? "Jak szybko wiało w porywie?" : "Jak szybko wiało średnio?",
      cue: "Poryw to chwilowe przyspieszenie wiatru. Prędkość podajemy w węzłach (kt), nie w kilometrach na godzinę.",
      token: wind, value: peak ? decoded.wind.gust : decoded.wind.speed,
      hint: (peak ? examples.gust : examples.mean).how,
      why: "Przed G jest średnia prędkość (" + decoded.wind.speed + " kt), a po G prędkość w porywie ("
        + decoded.wind.gust + " kt). " + (peak ? "W porywie" : "Średnio") + " wiatr osiągał około "
        + speedInKmh(peak ? decoded.wind.gust : decoded.wind.speed) + ".",
    },
    temperature: {
      topic: dew ? "dew" : "air",
      prompt: dew ? "Ile stopni miał punkt rosy?" : "Ile stopni jest na lotnisku?",
      cue: dew ? dewMeaning : "Szukasz temperatury powietrza w stopniach Celsjusza (°C).",
      token: groups.find(token => token.includes("/")), value: dew ? dewpoint : temperature,
      hint: (dew ? examples.dew : examples.air).how,
      why: (dewpoint < 0 ? "M oznacza minus. " : "") + "Przed ukośnikiem jest temperatura powietrza ("
        + degrees(temperature) + "), a po nim punkt rosy (" + degrees(dewpoint) + "). " + dewMeaning,
    },
    pressure: {
      prompt: "Jakie ciśnienie podaje raport?", cue: "Szukasz ciśnienia do ustawienia wysokościomierza (QNH). Jednostką jest hektopaskal (hPa).",
      token: qnh, value: pressure.hpa,
      hint: examples.pressure.how,
      why: "Po Q czytamy " + pressure.hpa + " hPa. To QNH, czyli ciśnienie do ustawienia wysokościomierza w samolocie.",
    },
  };
  return { number, raw, station: decoded.station, groups, question, decoded };
}

// Show the exact digits behind the requested reading only once the pair is locked.
export function readingParts(skill, { token, value }) {
  const cut = (start, end) => [token.slice(0, start), token.slice(start, end), token.slice(end)];
  switch (skill) {
    case "direction": return cut(0, 3);
    case "time": return cut(2, 6);
    case "sky": return cut(3, token.length);
    case "pressure": return cut(1, token.length);
    case "speed": return Number(token.slice(3, 5)) === value ? cut(3, 5) : cut(6, -2);
    case "temperature": {
      const slash = token.indexOf("/");
      const air = Number(token.slice(0, slash).replace("M", "-"));
      return air === value ? cut(0, slash) : cut(slash + 1, token.length);
    }
    default: return ["", token, ""];
  }
}

export function contrast({ skill, question, value, token }, report) {
  const { groups, wind, temperature, dewpoint, clouds } = report.decoded;
  const goal = question.value;
  const wrong = value !== goal;
  // When both parts are wrong, explain the selected code first. Calling
  // 9°C "the dew point" without context can imply Q1011 encodes it.
  if (token !== question.token) {
    const selected = groups.find(group => group.code === token);
    if (selected) {
      if (skill === "sky" && selected.label === "Niebo") {
        return clouds.find(c => c.code === token)?.height < goal
          ? token + " jest niżej, ale zasłania za mało nieba. Szukaj pierwszej warstwy BKN lub OVC."
          : token + " jest wyżej. Pułap wyznacza już niższa warstwa " + question.token + ".";
      }
      if (selected.label === "Stacja") return "Stacja " + token + " to miejsce obserwacji.";
      const meaning = { Niebo: "chmury", Zjawiska: "zjawisko pogodowe", "Temperatura / punkt rosy": "temperaturę i punkt rosy" };
      return "Kod " + token + " opisuje " + (meaning[selected.label] || selected.label.toLocaleLowerCase("pl")) + ".";
    }
  }
  if (skill === "direction" && Math.abs(goal - value) === 180) {
    return "To przeciwna strona tarczy. Twój odczyt pokazuje, dokąd wieje wiatr, a nie skąd.";
  }
  if (skill === "speed" && wrong && [wind.gust, wind.speed].includes(value)) {
    return value === wind.gust ? "To poryw. Tym razem szukamy średniej prędkości." :
      "To średnia prędkość. Pytanie dotyczy porywu.";
  }
  if (skill === "time" && Math.abs(value - goal) === 720) {
    return "Różnica wynosi 12 godzin. Tarcza obejmuje całą dobę: u góry jest północ, na dole południe.";
  }
  if (skill === "visibility" && value === 9999 && goal === 10000) {
    return "Na skali wybierz próg ≥ 10 km, nie punkt 9999 m.";
  }
  if (skill === "sky") {
    const lower = clouds.find(c => c.height < goal && c.height === value);
    if (lower) return lower.code + " jest niżej, ale zasłania za mało nieba. Szukaj pierwszej warstwy BKN lub OVC.";
  }
  if (skill === "temperature" && wrong) {
    if (value === -goal && goal < 0) return "Liczba się zgadza, ale brakuje znaku minus. Spójrz na literę M.";
    if (value === temperature) return degrees(value) + " to temperatura powietrza. Punkt rosy jest za ukośnikiem.";
    if (value === dewpoint) return degrees(value) + " to punkt rosy. Temperatura powietrza jest przed ukośnikiem.";
  }
  return null;
}

const km = meters => (meters / 1000).toLocaleString("pl-PL") + " km";
const degrees = n => String(n).replace("-", "−") + "°C";
const range = (start, end, step) => Array.from({ length: 1 + (end - start) / step }, (_, i) => start + i * step);

export const scales = {
  direction: { values: [360, ...range(10, 350, 10)], format: n => pad(n, 3) + "°", circular: true },
  time: { values: range(0, 1410, 30), format: n => clock(n) + " UTC", circular: true },
  speed: { values: range(0, 45, 1), format: n => n + " kt" },
  pressure: { values: range(990, 1030, 1), format: n => n + " hPa" },
  temperature: { values: range(-12, 24, 1), format: degrees, vertical: true },
  sky: { values: range(0, 5000, 100), format: n => n + " ft", vertical: true },
  visibility: { values: [...range(500, 9500, 500), 9999, 10000],
    format: n => n === 10000 ? "≥ 10 km" : n === 9999 ? "9999 m" : km(n) },
};
export const readout = (skill, value) => value === null ? "Ustaw" : scales[skill].format(value);
