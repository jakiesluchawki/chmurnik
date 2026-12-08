import { shuffle } from "../../lib/recognition.js";
import { decodeMetar } from "../../lib/metar-reader.js";
import { pressureCount, readout, reportFor, reportPeriod, skills, skyCount } from "./reports.js";
import { ceilingMeaning, dewMeaning } from "./examples.js";
import { seeded } from "./seeded.js";

export const choices = { a: "A", b: "B", equal: "Remis", unknown: "Nie wiadomo" };

// Each question compares one quantity. The numeric value determines the
// verdict; neither the chip order nor the formatted text is used for scoring.
const winds = ["z północy", "ze wschodu", "z południa", "z zachodu"];
const pad = n => String(n).padStart(2, "0");
const timeCode = n => pad(Math.floor(n / 1440)) + pad(Math.floor(n / 60) % 24) + pad(n % 60) + "Z";
const codesToFind = {
  direction: "kierunkiem wiatru", speed: "prędkością wiatru", time: "godziną",
  temperature: "temperaturą", pressure: "ciśnieniem", sky: "pułapem chmur", visibility: "widzialnością",
};
const cues = {
  time: "Oba raporty są z tego samego miesiąca. Używają tego samego czasu (UTC).",
  speed: "Poryw to chwilowe przyspieszenie wiatru. Prędkość podajemy w węzłach (kt).",
  dew: dewMeaning, spread: dewMeaning,
  pressure: "QNH to ciśnienie do ustawienia wysokościomierza. Podajemy je w hektopaskalach (hPa).",
  sky: ceilingMeaning + " Wysokość podajemy w stopach (ft).",
};
const variants = {
  direction: winds.map((pole, i) => ({
    question: "Gdzie wiatr wieje bardziej " + pole + "?",
    cue: ["Północ to 360° lub 0°.", "Wschód to 90°.", "Południe to 180°.", "Zachód to 270°."][i]
      + " Szukasz mniejszej różnicy na tarczy.",
    rule: "W kodzie z KT pierwsze trzy cyfry mówią, skąd wieje. Do " + (i * 90 || 360)
      + "° licz krótszą drogą po tarczy. VRB oznacza zmienny kierunek.",
    example: "Od 70° do " + (i * 90 || 360) + "° jest " + Math.min(Math.abs(70 - i * 90), 360 - Math.abs(70 - i * 90)) + "°.",
    lower: true,
    read: ({ wind }) => {
      if (wind.variable) return [null, "zmienny kierunek"];
      const gap = Math.abs(wind.from - i * 90);
      const arc = Math.min(gap, 360 - gap);
      return [arc, readout("direction", wind.from || 360) + ", różnica " + arc + "°"];
    },
  })),
  time: [{
    question: "Gdzie później sprawdzono pogodę?",
    rule: "W kodzie zakończonym literą Z pierwsze dwie cyfry to dzień miesiąca. Jeśli dzień jest ten sam, porównaj godzinę i minuty.",
    read: ({ day, time }) => [+day * 1440 + +time.slice(0, 2) * 60 + +time.slice(3, 5), day + ". dzień, " + time],
  }],
  speed: [
    { topic: "mean", question: "Gdzie średnio wiało mocniej?",
      rule: "W kodzie z KT porównaj dwie cyfry tuż przed G. To średnia prędkość wiatru.",
      read: ({ wind }) => [wind.speed, "średnia " + wind.speed + " kt"] },
    { topic: "gust", question: "Gdzie poryw wiatru był silniejszy?",
      rule: "Porównaj liczby po G. To prędkość w porywie. Liczba tuż przed G to średnia.",
      read: ({ wind }) => [wind.gust, "poryw " + wind.gust + " kt"] },
    { topic: "rise", question: "Gdzie wiatr bardziej przyspieszał w porywach?",
      rule: "Od prędkości w porywie (po G) odejmij średnią (dwie cyfry tuż przed G). Porównaj różnice.",
      read: ({ wind: w }) => [w.gust - w.speed, w.gust + " − " + w.speed + " = " + (w.gust - w.speed) + " kt"] },
  ],
  temperature: [
    { topic: "air", question: "Gdzie było cieplej?",
      rule: "Temperatura powietrza jest przed ukośnikiem. M przed liczbą oznacza minus.",
      read: r => [r.temperature, readout("temperature", r.temperature)] },
    { topic: "dew", question: "Gdzie punkt rosy był niższy?", lower: true,
      rule: "Porównaj liczby za ukośnikiem. M oznacza minus.",
      example: "Jeśli obie liczby są ujemne, pamiętaj: −5°C to mniej niż −2°C.",
      read: r => [r.dewpoint, readout("temperature", r.dewpoint)] },
    { topic: "spread", question: "Gdzie temperatura była bliżej punktu rosy?", lower: true,
      rule: "Od liczby przed ukośnikiem odejmij tę po nim. M oznacza minus. Wybierz mniejszą różnicę.",
      read: ({ temperature, dewpoint }) => {
        const gap = temperature - dewpoint;
        const right = dewpoint < 0 ? "(−" + Math.abs(dewpoint) + ")" : dewpoint;
        return [gap, String(temperature).replace("-", "−") + " − " + right + " = " + gap + "°C"];
      } },
  ],
  pressure: [...[true, false].map(lower => ({
    lower, question: "Gdzie ciśnienie było " + (lower ? "niższe" : "wyższe") + "?",
    rule: "Porównaj cztery cyfry po Q. Zero z przodu tylko uzupełnia zapis do czterech cyfr.",
    read: r => [r.pressure.hpa, readout("pressure", r.pressure.hpa)],
  })), {
    lower: true, question: "Gdzie ciśnienie było bliżej 1000 hPa?",
    rule: "Odczytaj liczbę po Q. Sprawdź, o ile różni się od 1000. Szukasz mniejszej różnicy.",
    example: "Dla 988 hPa różnica to 12 hPa.",
    read: r => distance("pressure", r.pressure.hpa, 1000),
  }],
  sky: [...[true, false].map(lower => ({
    lower, question: "Gdzie pułap chmur był " + (lower ? "niższy" : "wyższy") + "?",
    rule: "Szukaj najniższej warstwy BKN lub OVC. Pomiń FEW i SCT. Dopisz dwa zera do liczby, żeby dostać wysokość w stopach.",
    read: r => [r.ceiling.height, readout("sky", r.ceiling.height)],
  })), {
    lower: true, question: "Gdzie pułap chmur był bliżej 2000 stóp?",
    rule: "Weź najniższą warstwę BKN lub OVC i pomnóż liczbę przez 100. Szukasz mniejszej różnicy względem 2000 stóp.",
    example: "Od 4700 do 2000 stóp jest 2700 stóp różnicy.",
    read: r => distance("sky", r.ceiling.height, 2000),
  }],
  visibility: [...[true, false].map(lower => ({
    lower, question: lower ? "Gdzie było widać na mniejszą odległość?" : "Gdzie było widać dalej?",
    rule: "Cztery cyfry bez liter to metry. 1000 m to 1 km. Wyjątek: 9999 znaczy co najmniej 10 km, bez dokładnej odległości.",
    read: r => [r.visibility.meters, readout("visibility", r.visibility.meters)],
  })), ...[3, 5, 8].map(km => ({
    lower: true, question: "Gdzie widzialność była bliższa " + km + " km?",
    rule: "Cztery cyfry bez liter to metry. Sprawdź, ile brakuje do " + km
      + " km lub o ile więcej widać. 9999 oznacza co najmniej 10 km, więc różnica wynosi co najmniej " + (10 - km) + " km.",
    read: r => distance("visibility", r.visibility.meters, km * 1000),
  }))],
};

function distance(skill, reading, target) {
  const gap = Math.abs(reading - target);
  const bound = skill === "visibility" && reading === 10000;
  return [gap, readout(skill, reading) + ", różnica " + (bound ? "≥ " : "") + readout(skill, gap)];
}

// Draw without replacement on the evidence itself. Picking two random skies
// would deal 9999 far more often just because many skies have good visibility.
const decks = new Map();
function evidencePair(skill, sequence, variant, random) {
  const period = skill === "pressure" ? pressureCount : skyCount;
  if (!decks.has(skill)) {
    const origins = new Map();
    for (let n = 1; n <= period; n++) {
      const { token } = reportFor(n, 2).question[skill];
      if (!origins.has(token)) origins.set(token, []);
      origins.get(token).push(n);
    }
    const groups = [...origins.values()];
    const pairs = groups.flatMap((a, i) => groups.slice(i).map(b => [a, b]));
    decks.set(skill, shuffle(pairs, seeded(731 + skills.indexOf(skill))));
  }
  const deck = decks.get(skill);
  const index = Math.floor(sequence / variants[skill].length) + variant * 17;
  return deck[index % deck.length].map(origins => {
    const start = origins[Math.floor(random() * origins.length)];
    return reportFor(start + period * Math.floor(random() * (reportPeriod / period)), 2);
  });
}

function fragment(report, skill, variant, random, override, other = []) {
  const { groups, question, decoded } = report;
  const token = override || question[skill].token;
  // Keep the original order in each abridged report. For a ceiling question
  // include *all* cloud groups, otherwise the lowest layer could disappear.
  const needed = skill === "sky" ? decoded.clouds.map(c => c.code) : [question[skill].token];
  const extra = shuffle(groups.filter(t => !needed.includes(t)), random);
  const context = extra.slice(0, Math.max(1, 3 - needed.length));
  // Even when the measured values coincide, never deal identical fragments.
  if (context.every(t => other.includes(t))) {
    const different = extra.find(t => !other.includes(t));
    if (different) context[0] = different;
  }
  const kept = new Set([...needed, ...context]);
  const codes = groups.filter(t => kept.has(t)).map(t => t === question[skill].token ? token : t);
  const data = override ? decodeMetar("METAR " + groups.map(t => t === question[skill].token ? token : t).join(" ")) : decoded;
  const [value, text] = variants[skill][variant].read(data);
  const notes = {};
  for (const { code, label, detail } of data.groups) {
    if (code === token || !kept.has(code)) continue;
    if (skill === "sky" && data.clouds.some(c => c.code === code)) {
      notes[code] = /^(FEW|SCT)/.test(code) ? "pokrycie poniżej 5/8 nieba" : "warstwa powyżej pułapu";
    } else if (label === "Zjawiska") {
      notes[code] = detail;
    } else {
      notes[code] = label === "Niebo" ? "zachmurzenie" : label.toLocaleLowerCase("pl-PL");
    }
  }
  return { codes, token, value, text, notes, lowerBound: skill === "visibility" && token === "9999" };
}

export function comparisonFor(dayNumber, series, skill) {
  const sequence = dayNumber + series * 65537;
  const random = seeded(sequence * 17 + skills.indexOf(skill));
  const variant = (dayNumber + series) % variants[skill].length;
  const { question, rule, example, lower, topic = skill, cue = cues[topic] || cues[skill] } = variants[skill][variant];
  const report = () => reportFor(1 + Math.floor(random() * reportPeriod), 2);
  const reports = ["visibility", "sky", "pressure", "temperature"].includes(skill)
    ? evidencePair(skill, sequence, variant, random) : [report(), report()];
  const replacements = [];
  // Partial observations from two imaginary stations, never live data.
  // Include crossings of midnight and cases where the order is unknowable.
  if (skill === "time") {
    // Reserve five late slots for midnight cases. For the same calendar
    // date the late branch recurs every 26 × 3 turns; vary its start too.
    const date = 1 + sequence * 11 % 26;
    const halfHour = sequence % 3 === 0 ? 43 + Math.floor(sequence / 78) % 5 : sequence * 7 % 43;
    const start = date * 1440 + 30 * halfHour;
    const end = start + (sequence % 5 === 1 ? 0 : 30 * (1 + Math.floor(random() * 6)));
    [start, end].forEach((n, i) => {
      replacements[i] = timeCode(n);
    });
  } else if (skill === "direction" && sequence % 5 === 0) {
    replacements[0] = "VRB02KT";
  }
  const first = fragment(reports[0], skill, variant, random, replacements[0]);
  const second = fragment(reports[1], skill, variant, random, replacements[1], first.codes);
  const [a, b] = shuffle([first, second], random);
  // 9999 bounds both visibility and its distance from any of our targets
  // below 10 km. An overlapping exact value may be a tie or a different rank.
  const unknown = a.value === null || b.value === null ||
    (a.lowerBound && b.value >= a.value) || (b.lowerBound && a.value >= b.value);
  const answer = unknown ? "unknown" : a.value === b.value ? "equal" : (lower ? a.value < b.value : a.value > b.value) ? "a" : "b";
  const find = "Wybierz kod z " + codesToFind[skill] + " w A i w B.";
  return { skill, variant, question, rule, example, a, b, answer, topic, cue, find };
}

export function comparisonReason({ answer, skill, a, b, variant }) {
  if (answer === "equal") return skill === "direction" || variant >= 2
    ? "W obu raportach różnica jest taka sama." : "Porównywane wartości są takie same.";
  if (answer !== "unknown") return "";
  if (skill === "direction") return "VRB nie wskazuje jednego kierunku, więc nie da się porównać obu kierunków.";
  if (a.lowerBound && b.lowerBound) return "Dwa kody 9999 nie oznaczają remisu. W jednej z obserwacji mogło być widać dalej.";
  return variant >= 2 ? "Przy 9999 znamy tylko dolną granicę różnicy. Odległość od celu może być taka jak w drugim raporcie albo większa." : "";
}

export function compareResult(task, entry) {
  const decision = entry.pick === task.answer;
  const a = entry.a === task.a.token;
  const b = entry.b === task.b.token;
  const correct = decision && a && b;
  return { decision, a, b, correct, solo: correct && !entry.helped };
}
