import { findReportedCeiling, parseSkyGroup } from "../lib/metar-training.js";
import { localDateKey } from "../lib/daily-cloud.js";

// Synthetic observations. Keep both the explanation and the answer key
// tied to the groups students see, using the same reader as the station.
function sky(report) {
  const groups = report.split(" ").map(parseSkyGroup).filter(Boolean);
  const ceiling = findReportedCeiling(report);
  return {
    report,
    question: "Z której grupy odczytasz pułap?",
    options: groups.map(group => group.token),
    choice: ceiling.token,
    fields: [{ label: "Pułap", value: ceiling.heightFt }],
    unit: "ft AGL",
    calculation: `${ceiling.token}: ${ceiling.heightFt / 100} × 100 = ${ceiling.heightFt} ft AGL.`,
    explanation: `${ceiling.token} to najniższa grupa BKN lub OVC w tej depeszy. ` +
      (groups[0].createsCeiling ? "Wyższa warstwa nie zmienia pułapu." : "Niższe warstwy FEW lub SCT nie wyznaczają pułapu."),
  };
}

function terrain(level, points) {
  const fields = points.map(([label, elevation]) => ({ label, elevation, value: level - elevation }));
  const closer = fields[0].value < fields[1].value ? fields[0] : fields[1];
  return {
    level,
    question: "Gdzie poziom 850 hPa jest bliżej gruntu?",
    options: fields.map(field => field.label),
    choice: closer.label,
    fields,
    unit: "m AGL",
    calculation: fields.map(f => `${f.label}: ${level} − ${f.elevation} = ${f.value} m AGL.`).join(" "),
    explanation: "Bliżej gruntu: " + closer.label + ". Poziom ciśnienia jest tu na tej samej wysokości nad morzem. Im wyżej leży teren, tym mniej metrów dzieli go od tego poziomu.",
  };
}

export const heightCases = {
  lotnictwo: () => [
    sky("EPWA 161200Z 24012KT 9999 SCT018 BKN042 18/11 Q1016"),
    sky("EPGD 171300Z 31008KT 8000 BKN012 OVC038 14/10 Q1011"),
    sky("EPKK 180900Z 05006KT 9999 FEW008 SCT022 OVC065 19/14 Q1018"),
  ],
  warstwy: () => [
    terrain(1500, [["Łąka", 250], ["Przełęcz", 1200]]),
    terrain(1480, [["Schronisko", 1180], ["Jezioro", 180]]),
    terrain(1550, [["Stacja", 320], ["Polana", 1380]]),
  ],
};

function metresOrFeet(input) {
  if (typeof input !== "string") return null;
  const trimmed = input.trim();
  return /^(?:\d{1,5}|\d{1,2}[ \u00a0\u202f]\d{3})$/.test(trimmed) ? Number(trimmed.replace(/\s/, "")) : null;
}

export function checkHeights(task, choice, entries) {
  const values = task.fields.map((_, i) => metresOrFeet(entries[i] ?? ""));
  const missing = values.indexOf(null);
  // Don't leak either half of the solution or score incomplete input.
  if (!task.options.includes(choice)) return { incomplete: "Wybierz jedną z odpowiedzi.", field: "choice" };
  if (missing !== -1) return { incomplete: "Wpisz wysokość jako liczbę całkowitą, bez jednostki.", field: String(missing) };

  const errors = {};
  if (choice !== task.choice) {
    errors.choice = task.report
      ? parseSkyGroup(choice).createsCeiling ? "Sprawdź, czy niżej też jest BKN lub OVC." : "Czy ta grupa ma wystarczające pokrycie nieba?"
      : "Porównaj oba odstępy od gruntu. Szukasz mniejszego.";
  }
  task.fields.forEach((field, i) => {
    if (values[i] === field.value) return;
    if (task.report) {
      errors[i] = values[i] === field.value / 100
        ? "Masz liczbę setek. Przelicz ją na stopy."
        : "Odczytaj trzy cyfry grupy, która wyznacza pułap. Każda jednostka oznacza 100 ft.";
    } else {
      errors[i] = values[i] === task.fields[1 - i].value
        ? "To odległość dla drugiego miejsca."
        : "Od wysokości poziomu nad morzem odejmij wysokość tego miejsca.";
    }
  });
  return { choice, values, errors, correct: !Object.keys(errors).length };
}

const sheetKey = lesson => "chmurnik:rachunek:v1:" + lesson;
export const emptySheet = () => ({ results: [], first: null, feedback: null, draft: null, repeat: false });

// Only retain decisions and digits for this tab and day. Recompute the mark
// from the original entries, never from a stored total or a later correction.
export function restoreSheet(cases, saved, day = localDateKey()) {
  if (saved?.day !== day || !Array.isArray(saved.results) || saved.results.length >= cases.length) return emptySheet();
  const task = cases[saved.results.length];
  const grade = (answer, i) => {
    if (!Array.isArray(answer?.values)) return null;
    const result = checkHeights(cases[i], answer.choice, answer.values);
    return result.incomplete ? null : result;
  };
  const results = saved.results.map(grade);
  const first = grade(saved.first, results.length);
  const checked = first && grade(saved.checked, results.length);
  const feedback = first?.correct ? first : saved.assisted === true ? { assisted: true } : checked;
  return { results, first, feedback, repeat: saved.repeat === true, draft: {
    choice: task.options.includes(saved.draft?.choice) ? saved.draft.choice : null,
    values: task.fields.map((_, i) => metresOrFeet(saved.draft?.values?.[i]) ?? ""),
  } };
}

export function readSheet(lesson, cases) {
  try { return restoreSheet(cases, JSON.parse(window.sessionStorage.getItem(sheetKey(lesson)))); }
  catch { return emptySheet(); }
}

export function keepSheet(lesson, sheet) {
  const pair = answer => answer?.values ? {
    choice: answer.choice, values: answer.values.map(n => String(metresOrFeet(String(n)) ?? "")),
  } : null;
  try {
    window.sessionStorage.setItem(sheetKey(lesson), JSON.stringify({
      day: localDateKey(), results: sheet.results.map(pair), repeat: sheet.repeat,
      first: pair(sheet.first), checked: pair(sheet.feedback), assisted: Boolean(sheet.feedback?.assisted), draft: pair(sheet.draft),
    }));
  } catch {
    try { window.sessionStorage.removeItem(sheetKey(lesson)); } catch { /* memory only */ }
  }
}
