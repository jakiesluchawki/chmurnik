import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { translate, englishPreview } from "./locale.mjs";
import { clouds } from "../src/data/clouds.js";
import { taxonomyTerms } from "../src/data/encyclopedia.js";
import { learningModules } from "../src/data/learning.js";
import { journeys } from "../pages-nowy/journeys.js";
import { fragments } from "../pages-proby/teren/fragments.js";
import { copy } from "../pages-nowy/review/edits.mjs";
import { bilingualReview } from "../pages-nowy/review/preview.mjs";
import { build, transform } from "esbuild";
import { parseAst } from "rollup/parseAst";

const messages = JSON.parse(readFileSync(new URL("./en.json", import.meta.url)));
test("all field trips, lessons, genera and WMO terms have English display text", () => {
  for (const {title, place, intro} of journeys) {
    for (const s of [title, place, intro]) assert.ok(messages[s], s);
  }
  for (const {title} of learningModules) assert.ok(messages[title], title);
  for (const {name, polish} of [...clouds,...taxonomyTerms]) {
    assert.ok(messages[polish], polish);
    assert.ok(!messages[name], name);
  }
});
test("preserve METAR codes, links, authors, comparison keys and numeric inputs", () => {
  for (const {code, parts} of fragments) {
    assert.equal(parts.map(([piece]) => piece).join(""), code);
    for (const [piece] of parts) assert.ok(!messages[piece], piece);
    assert.ok(!messages[code], code);
  }
  for (const {images} of clouds) for (const photo of images) {
    if (!photo.author.includes("pierwszy plik")) assert.ok(!messages[photo.author]);
    assert.ok(!messages[photo.src]);
  }
  for (const [key, value] of Object.entries(messages)) {
    assert.ok(!/^(https?:|#\/|chmurnik[.:]|cloud-recognition:|translate[X(Y]|rotate\()|[|]/.test(key), key);
    assert.ok(value.trim() && !/[⁇�]/.test(value), key);
  }
  const code = 'const route="#/learn/wiatr", n=123, re=/Chmura/, html="i", raw="07007G18KT", a="cirrus|cumulus";';
  assert.equal(translate(code, messages), code);
});
test("localise templates and fragments, retaining layout spaces and safe interpolation", () => {
  assert.equal(translate('const a=`Lekcja ${n} z ${total}`, b=" z ", c="z ";', messages),
    'const a=`Lesson ${n} of ${total}`, b=" of ", c="from ";');
  assert.equal(translate('const x=`a`;', {a:'${b}`'}), 'const x=`\\${b}\\``;');
});
test("the English range separator survives while known Polish code explanations use means", () => {
  const range = 'const text = "from " + min + " to " + max + " ft";';
  assert.equal(translate(range,messages),range);
  const plugin = englishPreview();
  for (const [file,count] of [["src/sky-atlas/flights.js",2],["src/laboratory/metar/reports.js",1],
    ["src/laboratory/metar/Handover.jsx",4],["src/laboratory/metar/MetarStation.jsx",1]]) {
    const path = process.cwd()+"/"+file;
    const raw = readFileSync(file, "utf8");
    const src = bilingualReview(true).transform(raw,path) ?? raw;
    const edited = plugin.transform(src,path);
    assert.equal(edited.split(" means ").length - src.split(" means ").length,count,file);
    assert.doesNotMatch(edited,/" to "|} to \{readout/);
  }
});
test("the English pass does not translate an already edited English phrase a second time", async () => {
  const edited = new Set(Object.values(copy).flatMap(rows => Object.values(rows).map(pair => pair[1])));
  const add = node => {
    if (node?.type === "Literal" && typeof node.value === "string") edited.add(node.value);
    if (node?.type === "ArrayExpression") node.elements.forEach(add);
  };
  function collect(node) {
    if (!node || typeof node !== "object") return;
    if (node.type === "CallExpression" && ["tr","t","local"].includes(node.callee.name)) add(node.arguments[1]);
    if (node.type === "ArrayExpression" && node.elements.length === 2 &&
      typeof node.elements[0]?.value === "string" && /[ąćęłńóśźż]/iu.test(node.elements[0].value)) add(node.elements[1]);
    if (node.type === "ConditionalExpression" && ["english","en","__SPECIES_EN__"].includes(node.test.name)) add(node.consequent);
    for (const child of Object.values(node)) collect(child);
  }
  for (const dir of ["pages-nowy/review","pages-species"]) {
    for (const name of readdirSync(dir).filter(name=>/\.jsx?$/.test(name))) {
      const {code} = await transform(readFileSync(dir+"/"+name,"utf8"),{loader:"jsx"});
      collect(parseAst(code));
    }
  }
  assert.ok(edited.size > 600);
  for (const phrase of [...edited, ...Object.values(messages)]) {
    const text = "const example = " + JSON.stringify(phrase);
    assert.equal(translate(text,messages),text,phrase);
  }
});
test("localisation leaves focus selectors and SVG references intact", () => {
  const selectors = [
    '[aria-modal="true"], dialog[open]', '[data-target="', '-arrow)', '-apparent)',
    'url(#', '[data-target="answer"]', '[aria-modal="true"]',
  ];
  for (const selector of selectors) {
    const js = "const identifier = " + JSON.stringify(selector);
    assert.equal(translate(js, messages), js, selector);
  }
  for (const key of Object.keys(messages)) assert.doesNotMatch(key, /^\[(?:aria|data)-|^-[a-z]+\)$/);
});
test("English storage, worker, exercise links and page language remain isolated", () => {
  const plugin = englishPreview();
  const transform = (path, code) => plugin.transform(code, process.cwd() + "/" + path);
  assert.equal(transform("pages-nowy/vault.js", '"chmurnik:nowy:v1:"'), '"chmurnik:en:v1:"');
  assert.equal(transform("src/App.jsx", '"nowy/offline.js"'), '"en/offline.js"');
  assert.equal(transform("src/lib/weather-lesson-links.js", '"nowy/pogoda.html"'), '"en/pogoda.html"');
  assert.match(plugin.transformIndexHtml('<html lang="pl">'), /lang="en"/);
});
test("keep the direct sunlight warning across plate, photo and field notes", () => {
  const overrides = Object.values(copy).flatMap(rows => Object.values(rows));
  const warnings = [...Object.entries(messages), ...overrides].filter(([text]) =>
    /nie patrz (?:wprost |prosto |bezpośrednio )?(?:na|w) (?:Słońce|jego tarczę)|nigdy (?:wprost na Słońce|bezpośrednio w jego tarczę)/i.test(text));
  assert.ok(warnings.length >= 24);
  for (const [source, en] of warnings) assert.match(en, /Never look directly at the Sun/, source);
});
test("translations retain numeric readings, report groups and WMO names", () => {
  const latin = [...clouds,...taxonomyTerms].map(item => item.name).filter(s => !s.includes(" "));
  const terms = new RegExp("\\b(?:" + latin.join("|") + ")\\b", "gi");
  const groups = /\b(?:[A-Z]{2,6}\d{1,8}(?:[A-Z]+)?|\d+[A-Z]+\d*[A-Z]*|SCT|BKN|FEW|OVC|TSRA|TCU|CAVOK|TEMPO|BECMG|QNH|METAR|TAF|MSL|AGL|UTC|CB|CAPE|CIN|LCL|LFC|VV|VRB|NOSIG)\b/g;
  for (const [source, en] of Object.entries(messages)) {
    assert.equal(en.replace(/\D/g, ""), source.replace(/\D/g, ""), source);
    for (const word of source.match(terms) || []) assert.ok(en.toLowerCase().includes(word.toLowerCase()), source);
    for (const code of source.match(groups) || []) assert.ok((en.match(groups) || []).includes(code), source);
  }
});

test("weather terms retain their meaning in short labels and longer answers", () => {
  for (const [source, en] of Object.entries(messages)) {
    if (/\bwęz(?:ły|łów|łach|eł)\b/i.test(source)) assert.match(en, /knot/i, source);
    if (/\blej(?:a|em)?\b/i.test(source)) assert.match(en, /funnel/i, source);
    if (/szkwał/i.test(source)) assert.match(en, /squall/i, source);
  }
  assert.equal(messages["tęcza"], "rainbow");
  assert.equal(messages["Wznów"], "Resume");
});

async function englishModule(file) {
  const path = process.cwd()+"/"+file;
  const raw = readFileSync(file, "utf8");
  const source = bilingualReview(true).transform(raw, path) ?? raw;
  const result = await build({stdin:{contents:englishPreview().transform(source, path) ?? source,
    resolveDir:path.slice(0, path.lastIndexOf("/"))}, bundle:true, format:"esm", write:false});
  const code = result.outputFiles[0].text;
  return import("data:text/javascript;base64,"+Buffer.from(translate(code, messages)).toString("base64"));
}
test("weather codes have English meanings without changing the report", async () => {
  const {decodeMetar}=await englishModule("src/lib/metar-reader.js");
  for (const [code,meaning] of [["BR","mist"],["HZ","haze"],["-SHRA","light rain showers"],["FZRA","freezing rain"]]) {
    const report=decodeMetar("METAR EPWA 151200Z 09003KT 0350 "+code+" OVC025 03/03 Q1020");
    assert.deepEqual(report.weather,[meaning]);
    assert.ok(JSON.stringify(report).includes("8/8 of the sky"));
  }
});
test("Polish and English journals exchange all confidence levels and recover the former English draft", async () => {
  const pl=await import("../src/lib/journal.js");
  const en=await englishModule("src/lib/journal.js");
  for (const confidence of ["niska","średnia","wysoka"]) {
    const sample={id:"manual",createdAt:1700000000000,cloud:"Cirrus",date:"2026-12-15",evidence:"Test",location:"Kraków",confidence};
    const backup=pl.serializeJournalBackup([sample]);
    const entries=en.parseJournalBackup(backup);
    assert.deepEqual(entries,pl.parseJournalBackup(backup));
    assert.deepEqual(pl.parseJournalBackup(en.serializeJournalBackup(entries)),entries);
    assert.deepEqual(en.parseJournalBackup(backup.replace("średnia","average")),entries);
  }
});

test("classification distinguishes the genus from optional species and varieties",()=>{
  assert.match(messages["Rodzaj jest obowiązkowy, reszta opisuje szczegóły"],/genus/i);
  assert.match(messages["Odmiana mówi o układzie lub przejrzystości"],/varieties/i);
  for(const [pl,en] of Object.entries(messages)) {
    if (/\brodzaj/i.test(pl) && !/gatun/i.test(pl)) assert.doesNotMatch(en,/\bspecies\b/i,pl);
    if (/odmian/i.test(pl) && !/METAR/i.test(pl)) assert.match(en,/variet/i,pl);
  }
});
