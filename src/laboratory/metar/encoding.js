import { decodeMetar } from "../../lib/metar-reader.js";
import { shuffle } from "../../lib/recognition.js";
import { readout, reportFor, reportPeriod } from "./reports.js";
import { seeded } from "./seeded.js";

const pad = (value, n = 2) => String(value).padStart(n, "0");
const degrees = n => (n < 0 ? "M" : "") + pad(Math.abs(n));
const q = n => "Q" + pad(n, 4);
const cover = { FEW: "1–2", SCT: "3–4", BKN: "5–7", OVC: "8" };
const weather = {
  Brak: "bez zjawiska do zakodowania", "-RA": "słaby deszcz", RA: "umiarkowany deszcz",
  "-SN": "słaby śnieg", SN: "umiarkowany śnieg", "-DZ": "słaba mżawka",
};
export const changes = ["Spadek", "Bez zmiany", "Wzrost"];
export const lineCount = 6;

// Keep six decisions even with multiple layers. The operator writes only
// the lowest cloud group; the machine supplies the higher ones after checking.
export function machineFor(series) {
  const report = reportFor(1 + (series + 13) % reportPeriod, 2);
  const random = seeded(913 + series);
  const { station, question, decoded, groups, raw } = report;
  const { day, time, wind, clouds, temperature, dewpoint, pressure } = decoded;
  const field = (label, target, candidates) => {
    const others = [...new Set(candidates)].filter(value => value !== target);
    return { label, target, options: shuffle([target, ...shuffle(others, random).slice(0, 2)], random) };
  };
  const stamp = question.time.token;
  const hour = +stamp.slice(2, 4);
  const from = question.direction.value;
  const vis = question.visibility.token;
  const wx = groups.find(code => Object.hasOwn(weather, code)) || "Brak";
  const low = clouds[0];
  const height = low.height / 100;
  const pressureNow = pressure.hpa;
  const previous = pressureNow + Math.floor(random() * 5) - 2;
  const fraction = 1 + Math.floor(random() * 9);
  const levels = t => [t + 1, t - 1, -t, t + 3].map(degrees);
  const steps = [
    {
      id: "time", title: "Dzień i czas", observation: day + ". dzień miesiąca, godzina " + time + ".",
      rule: "Najpierw dwie cyfry dnia, potem godzina i minuty. Z oznacza czas UTC.",
      fields: [
        field("Dzień", pad(day), [-1, 1, 2].map(n => pad(1 + (day + n + 27) % 28))),
        field("Godzina i minuty", stamp.slice(2, 6), [pad((hour + 1) % 24) + stamp.slice(4, 6),
          pad(hour) + (stamp.slice(4, 6) === "30" ? "00" : "30")]),
      ],
      print: (date, clock) => date + clock + "Z",
    },
    {
      id: "wind", title: "Wiatr z porywami",
      observation: "Z " + from + "°, średnio " + wind.speed + " kt, w porywach do " + wind.gust + " kt.",
      rule: "Trzy cyfry kierunku, dwie prędkości średniej, G i wartość porywu. KT oznacza węzły.",
      fields: [
        field("Kierunek", pad(from, 3), [180, -10].map(n => pad((from + n + 359) % 360 + 1, 3))),
        field("Średnia", pad(wind.speed), [-3, -1, 1, 2].map(n => pad(wind.speed + n))),
        field("Poryw", pad(wind.gust), [-3, -2, 1, 2].map(n => pad(wind.gust + n))),
      ],
      print: (direction, speed, gust) => direction + speed + "G" + gust + "KT",
    },
    {
      id: "weather", title: "Widzialność i opad",
      observation: "Widzialność " + (vis === "9999" ? "co najmniej 10 km" : readout("visibility", +vis)) + ", " + weather[wx] + ".",
      rule: "Cztery cyfry widzialności w metrach, od 10 km wpisz 9999. RA to deszcz, SN śnieg, DZ mżawka. Minus oznacza słaby opad. Brak zjawiska pomiń.",
      fields: [
        field("Widzialność", vis, ["2500", "3500", "5000", "7000", "9000", "9999"]),
        field("Zjawisko", wx, Object.keys(weather)),
      ],
      print: (visibility, code) => visibility + (code === "Brak" ? "" : " " + code),
    },
    {
      id: "sky", title: "Najniższa warstwa",
      observation: "Pokrycie: " + cover[low.cover] + "/8 nieba. Podstawa: " + low.height + " ft nad lotniskiem.",
      rule: "FEW to 1–2 ósme, SCT 3–4, BKN 5–7, OVC 8. Trzy cyfry po literach podają wysokość w setkach stóp.",
      fields: [
        field("Pokrycie", low.cover, Object.keys(cover)),
        field("Podstawa", pad(height, 3), [height + 5, height - 2, height + 1].map(n => pad(n, 3))),
      ],
      print: (amount, level) => amount + level,
      extra: clouds.slice(1).map(cloud => cloud.code),
    },
    {
      id: "temperature", title: "Temperatura i rosa",
      observation: "Powietrze: " + readout("temperature", temperature) + ". Punkt rosy: " + readout("temperature", dewpoint) + ".",
      rule: "Przed ukośnikiem zakoduj temperaturę powietrza, za nim punkt rosy. M przed dwiema cyframi oznacza minus.",
      fields: [
        field("Powietrze", degrees(temperature), [degrees(dewpoint), ...levels(temperature)]),
        field("Punkt rosy", degrees(dewpoint), [degrees(temperature), ...levels(dewpoint)]),
      ],
      print: (air, dew) => air + "/" + dew,
    },
    {
      id: "pressure", title: "Ciśnienie QNH",
      observation: "Teraz " + pressureNow + "," + fraction + " hPa. W poprzedniej depeszy: " + q(previous) + ".",
      rule: "Q i cztery cyfry. Opuść część dziesiętną, także przy 0,9. Porównuj zapisane całe hPa. Zmiany nie wpisuj do kodu.",
      fields: [field("QNH", q(pressureNow), [-2, -1, 1, 2].map(n => q(pressureNow + n)))],
      print: value => value,
      change: changes[1 + Math.sign(pressureNow - previous)],
    },
  ];
  for (const step of steps) step.code = step.print(...step.fields.map(f => f.target));
  return { station, raw, steps };
}

// Use the reader for the learner's group in isolation. Never decode a typo
// together with the correct group, or present a partial report as live data.
export function readBack(step, code) {
  try {
    const time = step.id === "time";
    const decoded = decodeMetar("METAR EPWA " + (time ? "" : "011200Z ") + code);
    const parts = decoded.groups.slice(time ? 1 : 2);
    if (!parts.length || decoded.unsupported.length || parts.map(g => g.code).join(" ") !== code) return null;
    return parts.map(g => g.detail).join(" · ");
  } catch {
    return null;
  }
}

export function checkLine(step, entry) {
  const code = entry.code === step.code;
  const change = !step.change || entry.change === step.change;
  return { code, change, right: code && change, solo: code && change && !entry.helped };
}
