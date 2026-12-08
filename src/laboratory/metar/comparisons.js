import { shuffle } from "../../lib/recognition.js";
import { decodeMetar } from "../../lib/metar-reader.js";
import { pressureCount, readout, reportFor, reportPeriod, skills, skyCount } from "./reports.js";
import { seeded } from "./seeded.js";

export const choices = { a: "A", b: "B", equal: "Remis", unknown: "Nie wiadomo" };

// Each question compares one quantity. The numeric value determines the
// verdict; neither the chip order nor the formatted text is used for scoring.
const winds = ["północy", "wschodu", "południa", "zachodu"];
const pad = n => String(n).padStart(2, "0");
const timeCode = n => pad(Math.floor(n / 1440)) + pad(Math.floor(n / 60) % 24) + pad(n % 60) + "Z";
const variants = {
  direction: winds.map((pole, i) => ({
    question: "Gdzie kierunek wiatru jest bliższy " + pole + "?",
    rule: "Wiatr wieje z podanego kierunku. Porównaj krótsze łuki na tarczy względem " + (i * 90 || 360) + "°. VRB nie daje jednego kierunku.",
    lower: true,
    read: ({ wind }) => {
      if (wind.variable) return [null, "zmienny kierunek"];
      const gap = Math.abs(wind.from - i * 90);
      const arc = Math.min(gap, 360 - gap);
      return [arc, readout("direction", wind.from || 360) + ", różnica " + arc + "°"];
    },
  })),
  time: [{
    question: "Która obserwacja była później?",
    rule: "W tym samym miesiącu najpierw porównaj dzień, potem godzinę i minuty w UTC.",
    read: ({ day, time }) => [+day * 1440 + +time.slice(0, 2) * 60 + +time.slice(3, 5), day + ". dzień, " + time],
  }],
  speed: [
    { question: "Gdzie średnia prędkość wiatru była większa?",
      rule: "Szukaj prędkości między kierunkiem wiatru a literą G. Nie porównuj porywów.",
      read: ({ wind }) => [wind.speed, "średnia " + wind.speed + " kt"] },
    { question: "Gdzie odnotowano silniejszy poryw?",
      rule: "Prędkość porywu to liczba po G, a nie średnia prędkość przed G.",
      read: ({ wind }) => [wind.gust, "poryw " + wind.gust + " kt"] },
    { question: "Gdzie poryw bardziej przewyższał średnią?",
      rule: "W każdej grupie wiatru odejmij średnią prędkość od prędkości porywu. Porównaj różnice.",
      read: ({ wind: w }) => [w.gust - w.speed, w.gust + " − " + w.speed + " = " + (w.gust - w.speed) + " kt"] },
  ],
  temperature: [
    { question: "Gdzie było cieplej?",
      rule: "Temperatura powietrza jest przed ukośnikiem. M przed liczbą oznacza minus.",
      read: r => [r.temperature, readout("temperature", r.temperature)] },
    { question: "Gdzie punkt rosy był niższy?", lower: true,
      rule: "Po ukośniku jest punkt rosy. Gdy porównujesz dwie ujemne temperatury, niższa jest ta dalej od zera.",
      read: r => [r.dewpoint, readout("temperature", r.dewpoint)] },
    { question: "Gdzie temperatura była bliżej punktu rosy?", lower: true,
      rule: "Od temperatury powietrza odejmij punkt rosy. Przy M po ukośniku odejmujesz liczbę ujemną.",
      read: r => [r.temperature - r.dewpoint, "różnica " + (r.temperature - r.dewpoint) + "°C"] },
  ],
  pressure: [...[true, false].map(lower => ({
    lower, question: "Który meldunek podaje " + (lower ? "niższe" : "wyższe") + " QNH?",
    rule: "Porównaj cztery cyfry po Q. Zero z przodu tylko uzupełnia zapis do czterech cyfr.",
    read: r => [r.pressure.hpa, readout("pressure", r.pressure.hpa)],
  })), {
    lower: true, question: "Gdzie QNH było bliżej 1000 hPa?",
    rule: "Oblicz odległość każdej wartości od 1000 hPa. Różnice po obu stronach mogą być takie same.",
    read: r => distance("pressure", r.pressure.hpa, 1000),
  }],
  sky: [...[true, false].map(lower => ({
    lower, question: "Gdzie pułap był " + (lower ? "niższy" : "wyższy") + "?",
    rule: "W obu meldunkach znajdź najniższą grupę BKN lub OVC. Porównaj ich wysokości w setkach stóp.",
    read: r => [r.ceiling.height, readout("sky", r.ceiling.height)],
  })), {
    lower: true, question: "Gdzie pułap był bliżej 2000 ft nad lotniskiem?",
    rule: "Znajdź najniższą grupę BKN lub OVC, pomnóż jej liczbę przez 100 i sprawdź, o ile stóp wynik różni się od 2000 ft.",
    read: r => distance("sky", r.ceiling.height, 2000),
  }],
  visibility: [...[true, false].map(lower => ({
    lower, question: "Gdzie widzialność przeważająca była " + (lower ? "mniejsza" : "większa") + "?",
    rule: "Porównaj widzialność w metrach. 9999 oznacza co najmniej 10 km. Dwóch takich progów nie da się uporządkować.",
    read: r => [r.visibility.meters, readout("visibility", r.visibility.meters)],
  })), ...[3, 5, 8].map(km => ({
    lower: true, question: "Gdzie widzialność przeważająca była bliżej " + km + " km?",
    rule: "Porównaj odległości od " + km + " km. Przy 9999 różnica wynosi co najmniej " + (10 - km)
      + " km. Jeśli druga różnica nie jest mniejsza, nie da się rozstrzygnąć.",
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
  const { question, rule, lower } = variants[skill][variant];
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
  return { skill, variant, question, rule, a, b, answer };
}

export function compareResult(task, entry) {
  const decision = entry.pick === task.answer;
  const a = entry.a === task.a.token;
  const b = entry.b === task.b.token;
  const correct = decision && a && b;
  return { decision, a, b, correct, solo: correct && !entry.helped };
}
