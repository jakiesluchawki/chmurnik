import { readFileSync } from "node:fs";
import { parseAst } from "rollup/parseAst";
import { relative } from "node:path";
import assert from "node:assert/strict";

// Object identifiers survive translation of string literals. These three
// dictionaries are indexed by a localised display value, not by a code.
// Translate only those keys, never identifiers such as a pin's width ("w").
const labelKeys = {
  "src/data/metar-training.js": [
    "Miejsce", "Czas", "Wiatr", "Widzialność", "Warunki", "Zjawisko",
    "Chmury", "Widzialność pionowa", "Temperatura", "Ciśnienie",
  ],
  "src/laboratory/metar/encoding.js": ["Brak"],
  "src/laboratory/metar/reports.js": ["Niebo", "Zjawiska", "Temperatura / punkt rosy"],
};

// Keep route pieces, <i>, METAR Z and the root element (#teren) intact.
// The spaces belong to the rendered sentence or template.
const connectors = new Map([
  [" i ", " and "], [" do ", " to "], ["do ", "towards "],
  ["To ", "Here are "], ["Z ", "From "],
  ["teren ", "ground "], [" chmury", " clouds"],
]);

// Keep ambiguous everyday terms as leads to compare, not unique diagnoses.
// Preserve the Polish keywords as well, even when they are also UI messages.
function searchNames(source) {
  const lenses = ["lenticular", "lenticular cloud", "lenticular clouds", "lens cloud", "lens clouds"];
  const extra = {
    cumulonimbus: ["thundercloud", "thunderclouds", "thunderstorm", "thunderstorm cloud", "thunderstorm clouds", "storm cloud", "storm clouds", "anvil", "anvil cloud", "rain cloud", "rain clouds"],
    cumulus: ["puffy clouds", "fair weather cumulus", "fair-weather cumulus", "towering cumulus", "tcu", "cauliflower"],
    cirrus: ["wisps", "wispy clouds", "mares' tails", "mare's tail", "mares tails", "mares’ tails", "mare’s tail"],
    cirrocumulus: ["mackerel sky", "fish scales", ...lenses],
    altocumulus: ["mackerel sky", "fish scales", ...lenses],
    stratocumulus: ["low rolls", "low patches", ...lenses],
    cirrostratus: ["high veil", "thin veil", "halo", "sun halo", "solar halo", "lunar halo"],
    stratus: ["low layer", "low cloud", "grey layer", "gray layer"],
    nimbostratus: ["rain cloud", "rain clouds", "grey layer", "gray layer", "steady rain"],
    altostratus: ["grey layer", "gray layer", "watery sun"],
  };
  for (const [id, words] of Object.entries(extra)) {
    const row = new RegExp("^  " + id + ": (\\[.*\\]),$", "m");
    const original = JSON.parse(source.match(row)[1]);
    const index = [...original, ...words, id + " cloud", id + " clouds"].join("|");
    source = source.replace(row, "  " + id + ": " + JSON.stringify(index) + '.split("|"),');
  }
  return source;
}

function localKeys(source, keys, messages) {
  assert.equal(new Set(keys.map(key => messages[key])).size, keys.length);
  for (const key of keys) {
    const token = (/^\p{L}+$/u.test(key) ? key : JSON.stringify(key)) + ": ";
    assert.ok(messages[key], "Missing label " + key);
    assert.equal(source.split(token).length, 2, "Check label dictionary " + key);
    source = source.replace(token, JSON.stringify(messages[key]) + ": ");
  }
  return source;
}

// Compile exact messages while the UI and study data are still JS literals.
// This also localises the search index before it is constructed. Never touch
// learner input, routes, regular expressions, or text in the rendered DOM.
export function translate(code, messages) {
  const edits = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (node.type === "Literal" || node.type === "TemplateElement") {
      const template = node.type === "TemplateElement";
      const value = template ? node.value.cooked : node.value;
      if (typeof value !== "string") return;
      // A leading "z" in wind displays means "from", while the
      // separator in a progress counter means "of".
      const key = value.trim();
      if (connectors.has(value)) {
        const text = connectors.get(value);
        edits.push([node.start, node.end, template ? text : JSON.stringify(text)]);
        return;
      }
      if (key === "z" && value.startsWith("z ")) {
        const wind = value.replace(/^z /, "from ");
        edits.push([node.start, node.end, template ? wind : JSON.stringify(wind)]);
        return;
      }
      if (!Object.hasOwn(messages, key)) return;
      const text = value.replace(key, () => messages[key]);
      const literal = JSON.stringify(text);
      edits.push([node.start, node.end, template
        ? literal.slice(1, -1).replace(/[`$]/g, "\\$&") : literal]);
      return;
    }
    for (const child of Object.values(node)) visit(child);
  }
  visit(parseAst(code));
  let output = "", offset = 0;
  for (const [start, end, text] of edits.sort((a,b) => a[0] - b[0])) {
    output += code.slice(offset, start) + text;
    offset = end;
  }
  return output + code.slice(offset);
}

export function englishPreview({ published = false } = {}) {
  const messages = JSON.parse(readFileSync(new URL("./en.json", import.meta.url)));
  if (published) Object.assign(messages, JSON.parse(readFileSync(new URL("../bilingual/english.json", import.meta.url))));
  return {
    name: "chmurnik-english-preview",
    enforce: "pre",
    transform(source, id) {
      const file = relative(process.cwd(), id);
      // Polish "to" can gloss a code. English "to" can separate two
      // readings, as in 600 to 1000 ft. Never substitute it bundle-wide.
      if (file === "src/sky-atlas/flights.js" || file === "src/laboratory/metar/reports.js") {
        source = source.replaceAll(' + " to " + ', ' + " means " + ');
      }
      if (file === "src/laboratory/metar/Handover.jsx" || file === "src/laboratory/metar/MetarStation.jsx") {
        source = source.replaceAll(' + " to " + readout(', ' + " means " + readout(')
          .replaceAll("} to {readout(", "} means {readout(");
      }
      if (file === "src/warstwy/model.js") return source
        .replace('name: "Lotnisko"', 'name: "Airport"')
        .replace('name: "Przełęcz"', 'name: "Pass"');
      if (file === "src/lib/cloud-search.js") return searchNames(source);
      if (file === "src/laboratory/drift.js") return source
        .replace('cloud: "na " + target', 'cloud: "towards the " + target')
        .replace('wind: (fromLabel === "E" ? "ze " : "z ") + origin', 'wind: "from the " + origin');
      if (file === "src/App.jsx") source = source
        .replace('>„{query}”</h2>', '>“{query}”</h2>')
        .replace('{steadyCount}</strong> rodzajów z dobrym wynikiem', '{steadyCount}</strong> {steadyCount === 1 ? "genus with strong results" : "genera with strong results"}')
        .replace('{masteryAttempts}</strong> odpowiedzi', '{masteryAttempts}</strong> {masteryAttempts === 1 ? "answer" : "answers"}')
        .replace('>wiatr z kierunku · kt</text>', '>Wind from · kt</text>');
      if (file === "src/laboratory/height-practice.js") {
        // The UI uses en-GB formatting. Accept the thousands separator only
        // in a complete group of three, never as a decimal or in raw codes.
        return source.replace("const trimmed = input.trim();",
          'const trimmed = input.trim().replace(/^([1-9]\\d?),([0-9]{3})$/, "$1$2");');
      }
      if (Object.hasOwn(labelKeys, file)) source = localKeys(source, labelKeys[file], messages);
      if (file === "src/laboratory/metar/encoding.js") source = source
        .replace('day + ". dzień miesiąca, godzina "', '"Day " + day + ", "')
        .replace('pressureNow + "," + fraction', 'pressureNow + "." + fraction');
      if (file === "src/laboratory/metar/comparisons.js") source = source
        .replace('"średnia " + wind.speed', '"mean " + wind.speed')
        .replace('day + ". dzień, "', '"Day " + day + ", "');
      if (file === "src/laboratory/metar/MetarStation.jsx") return source
        .replace('<p>O {report.decoded.time}', '<p>At {report.decoded.time}');
      if (file === "src/sky-atlas/plates.js") {
        // Keep genus names and short codes exact. Polish endings would turn
        // "low blue" into bogus aliases when applied to English descriptors.
        const polishInflection = /  const plural = normalized\(cloud.polish\);[\s\S]*?for \(const alias of \[cloud.name,[^\n]+?\]\) \{/;
        assert.match(source, polishInflection);
        return source.replace(polishInflection, [
          '  const aliases = [cloud.name, cloud.code, cloud.polish, cloud.name + " cloud", cloud.name + " clouds"];',
          '  if (cloud.id === "cumulonimbus") aliases.push("thunderclouds", "thunderstorm cloud", "thunderstorm clouds");',
          '  for (const alias of aliases) {',
        ].join("\n"));
      }
      if (file === "src/laboratory/metar/reports.js") source = source
        .replace(': "chmury",', ': "cloud cover",')
        .replace('" opisuje "', '" describes "');
      if (file === "src/data/learning.js") {
        const outcomes = { opad: "precipitation", oblodzenie: "icing", turbulencja: "turbulence", gatunki: "species" };
        source = source.replace(/outcomes: \[[^\]]+\]/g, row =>
          row.replace(/"(opad|oblodzenie|turbulencja|gatunki)"/g, (_, key) => JSON.stringify(outcomes[key])));
      }
      if (file === "src/lib/metar-reader.js") return source.replaceAll("Z ${", "From ${");
      if (file === "src/components/TafForecast.jsx") return source.replaceAll("Z ${", "From ${");
      // The first English draft stored "average" instead of the canonical
      // confidence value. Accept that draft without rewriting saved files.
      if (file === "src/lib/journal.js") return source.replace(
        'if (!["niska", "średnia", "wysoka"].includes(entry.confidence))',
        'if (entry.confidence === "average") entry={...entry,confidence:"średnia"};\n  $&');
      if (file === "pages-nowy/catalog.js") return source
        .replace('["aparat", "zdjęcie", "biblioteka", "rozpoznaj"]', '["camera", "photo", "library", "identify", "picture", "image recognition", "photograph"]')
        .replace('["PPL", "SPL", "ATPL"]', '["PPL", "SPL", "ATPL", "glider", "gliding", "sailplane", "soaring", "flying", "aviation", "sailing", "pilot"]')
        .replace('["zorza", "zorza polarna", "aurora", "zorze", "noc"]', '["aurora", "aurora borealis", "aurora australis", "northern lights", "southern lights", "night", "noctilucent clouds", "nacreous clouds", "NLC"]')
        .replace('["wiatr boczny", "wiatr pozorny", "jacht"]', '["crosswind", "headwind", "tailwind", "apparent wind", "true wind", "yacht", "sailing"]')
        .replace('["layers/hazards", "Zagrożenia", "burze turbulencja oblodzenie"]', '["layers/hazards", "Zagrożenia", "thunderstorms turbulence aircraft icing airframe icing supercooled water wind shear low-level wind shear"]')
        .replace('["practice/metar", "Czytnik depesz", "METAR TAF wiatr"]', '["practice/metar", "Czytnik depesz", "METAR TAF wind light rain drizzle fog mist haze snow showers hail vertical visibility cloud base ceiling"]');
      if (file === "pages-nowy/edition.css" && !published) {
        return source + `
          @media (max-width: 355px) {
            .nw .nw-top { column-gap: 4px; }
            .nw .nw-top .tr-logo { flex-basis: 82px; }
            .nw .nw-top .nw-tools { gap: 0; }
          }`;
      }
      if (file === "pages-proby/Photo.jsx") return source.replaceAll("/chmurnik/#/", "/chmurnik/en/#/");
      if (!published && file === "pages-nowy/vault.js") return source.replace("chmurnik:nowy:", "chmurnik:en:");
      if (file === "pages-nowy/Navigation.jsx") return source
        .replace('"wiatr", "tęcza", "oblodzenie"', '"wind", "rainbow", "icing"');
      if (/^(src|weather-preview)\//.test(file) && /\.(m?js|jsx)$/.test(file))
        return source.replaceAll('.replace(".", ",")', '')
          .replaceAll("nowy/pogoda.html", "en/pogoda.html")
          .replaceAll("nowy/offline.js", "en/offline.js").replaceAll("/chmurnik/nowy/", "/chmurnik/en/");
    },
    transformIndexHtml(html) {
      return html.replace('lang="pl"', 'lang="en"')
        .replace("Wyprawy i atlas chmur", "Field trips and cloud atlas")
        .replace("Pracownia pogody", "Weather workshop")
        .replace("Otwieram Chmurnika", "Opening Chmurnik")
        .replace(/<noscript>.*?<\/noscript>/, "<noscript>Enable JavaScript to open Chmurnik.</noscript>");
    },
    renderChunk(source, chunk) {
      if (["runtime", "symbols"].includes(chunk.name)) return null;
      return {code: translate(source, messages), map: null};
    },
  };
}
