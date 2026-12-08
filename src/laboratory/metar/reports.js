import { decodeMetar } from "../../lib/metar-reader.js";

export const skillNames = {
  direction: "Kierunek wiatru", sky: "Pułap", visibility: "Widzialność",
  time: "Godzina", speed: "Prędkość wiatru", temperature: "Termometr", pressure: "Ciśnienie",
};
export const skills = Object.keys(skillNames);
export const references = [
  ["Met Office · grupy METAR", "https://docs.mavis.metoffice.gov.uk/guidance/metar-decode/"],
  ["WMO · odczytywanie depesz lotniskowych, część A (PDF)", "https://www.imgw.pl/sites/default/files/2021-06/aerodromereportsandforecasts.pdf"],
  ["EASA · definicja pułapu, SERA art. 2 pkt 50", "https://www.easa.europa.eu/en/document-library/easy-access-rules/online-publications/easy-access-rules-standardised-european?erules-id=ERULES-1963177438-9812"],
];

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
const sites = ["EPWA", "EPGD", "EPPO", "EPWR", "EPKK", "EPKT"];
const pad = (n, width = 2) => String(n).padStart(width, "0");
const clock = n => pad(Math.floor(n / 60)) + ":" + pad(n % 60);

export function reportFor(number) {
  const sky = skies[number % skies.length];
  const stamp = pad(1 + (number * 5 + 13) % 28) + pad((number * 7 + 11) % 24)
    + (number % 2 ? "00" : "30") + "Z";
  const direction = ((number * 5 + 7) % 12 + 1) * 30;
  const speed = 9 + (number * 7 + 3) % 11;
  const gust = speed + 10 + (number * 3 + 4) % 9;
  const wind = pad(direction, 3) + pad(speed) + "G" + gust + "KT";
  const qnh = "Q" + pad(992 + (number * 13 + 19) % 35, 4);
  const raw = ["METAR", sites[number % sites.length], stamp, wind, sky, qnh].join(" ");
  const decoded = decodeMetar(raw);
  const { visibility, clouds, temperature, dewpoint, pressure } = decoded;
  const [hours, minutes] = decoded.time.slice(0, 5).split(":").map(Number);
  const ceiling = clouds.find(c => c.height === decoded.ceiling.height);
  const groups = decoded.groups.map(group => group.code);
  const peak = number % 3 !== 2;
  const dew = number % 2 === 0;
  const question = {
    direction: {
      prompt: "Skąd wieje wiatr?", cue: "Dotknij tarczy po stronie, z której wieje.",
      token: wind, value: decoded.wind.from === 0 ? 360 : decoded.wind.from,
      hint: "Trzy pierwsze cyfry przed prędkością to kierunek, z którego wieje. W 07008KT jest to 070°, nie 250°.",
      why: "Początek " + wind.slice(0, 3) + " wskazuje, skąd napływa powietrze. Kierunek mierzymy od północy geograficznej, zgodnie z ruchem wskazówek zegara.",
    },
    sky: {
      prompt: "Jak wysoko jest pułap?", cue: "Ustaw podstawę chmury na skali.",
      token: ceiling.code, value: ceiling.height,
      hint: "Szukaj najniższej warstwy BKN lub OVC. W SCT008 BKN019 decyduje BKN019: 19 setek stóp, czyli 1900 ft.",
      why: ceiling.cover + " zasłania " + (ceiling.cover === "BKN" ? "5 do 7 ósmych nieba" : "całe niebo")
        + ". " + ceiling.code.slice(3) + " × 100 = " + ceiling.height
        + " ft nad lotniskiem. " + (ceiling === clouds[0] ? "Wyższa warstwa nie zmienia pułapu."
          : clouds[0].cover + " to " + (clouds[0].cover === "FEW" ? "1–2/8" : "3–4/8")
            + " nieba. To za mało, żeby ta warstwa wyznaczała pułap."),
    },
    visibility: {
      prompt: "Jaka jest widzialność?", cue: "Zaznacz widzialność przeważającą.",
      token: visibility.qualifier === "at-least" ? "9999" : pad(visibility.meters, 4),
      value: visibility.meters,
      hint: "Cztery cyfry po wietrze to zwykle metry. 4500 to 4,5 km. Wyjątkiem jest 9999: co najmniej 10 km.",
      why: visibility.qualifier === "at-least"
        ? "9999 to próg, nie dokładny pomiar 9999 m. Wiemy tylko, że widzialność przeważająca wynosi co najmniej 10 km."
        : "Po wietrze podano " + visibility.meters + " m. Dzielisz liczbę metrów przez 1000 i otrzymujesz "
          + km(visibility.meters) + " widzialności przeważającej. Nie jest to zasięg widzenia wzdłuż drogi startowej.",
    },
    time: {
      prompt: "Kiedy to było?", cue: "Wskaż godzinę obserwacji w UTC.",
      token: stamp, value: hours * 60 + minutes,
      hint: "W 062130Z liczba 06 to dzień miesiąca, a 2130 oznacza godzinę 21:30. Z to czas UTC.",
      why: stamp.slice(0, 2) + " oznacza dzień miesiąca. Kolejne cyfry, " + stamp.slice(2, 6)
        + ", to " + decoded.time + ". Litera Z oznacza czas UTC. Nie przeliczamy go na czas lokalny.",
    },
    speed: {
      prompt: peak ? "Ile wyniósł poryw?" : "Jaka była średnia prędkość wiatru?", cue: "Ustaw prędkość wiatru w węzłach.",
      token: wind, value: peak ? decoded.wind.gust : decoded.wind.speed,
      hint: "W 13010G21KT średnia prędkość wiatru to 10 węzłów, a poryw to 21 węzłów. G oddziela te dwie liczby.",
      why: "Przed G, po kierunku, jest średnia prędkość (" + decoded.wind.speed + " kt). Po G odczytasz poryw ("
        + decoded.wind.gust + " kt). KT oznacza węzły.",
    },
    temperature: {
      prompt: dew ? "Jaki był punkt rosy?" : "Ile stopni miało powietrze?", cue: "Ustaw temperaturę na termometrze.",
      token: groups.find(token => token.includes("/")), value: dew ? dewpoint : temperature,
      hint: "W 01/M06 przed ukośnikiem jest temperatura powietrza (1°C), po nim punkt rosy (−6°C). M znaczy minus.",
      why: "Przed ukośnikiem odczytujesz temperaturę powietrza (" + degrees(temperature)
        + "), a po nim punkt rosy (" + degrees(dewpoint) + "). Literę M czytamy jako minus.",
    },
    pressure: {
      prompt: "Jakie jest QNH?", cue: "Odczytaj nastawę ciśnienia do wysokościomierza w hektopaskalach.",
      token: qnh, value: pressure.hpa,
      hint: "Q zapowiada wartość QNH w hPa. Odczytaj cztery cyfry za literą. Przykład: Q0995 to 995 hPa.",
      why: "Po Q są cztery cyfry. " + qnh + " oznacza nastawę wysokościomierza " + pressure.hpa
        + " hPa. To nie jest pomiar ciśnienia na wysokości płyty lotniska.",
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
  if (skill === "sky" && clouds.some(c => c.height < goal && (c.code === token || c.height === value))) {
    return "Niższa warstwa to " + clouds[0].code + ". Sama wysokość podstawy nie wystarczy do wyznaczenia pułapu.";
  }
  if (skill === "temperature" && wrong) {
    if (value === -goal && goal < 0) return "Liczba się zgadza, ale brakuje znaku minus. Spójrz na literę M.";
    if (value === temperature) return "To temperatura powietrza. Odczytaj punkt rosy z drugiej części grupy.";
    if (value === dewpoint) return "To punkt rosy. Odczytaj temperaturę powietrza z pierwszej części grupy.";
  }
  if (token !== question.token) {
    const selected = groups.find(group => group.code === token);
    if (selected) return "Wybrana grupa " + selected.code + " należy do sekcji „" + selected.label + "”.";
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
