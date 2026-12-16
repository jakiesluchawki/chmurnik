import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";
import { englishPreview, translate } from "../pages-en/locale.mjs";
import { bilingualReview } from "./review/preview.mjs";
import { copy } from "./review/edits.mjs";
import { recentContext, runwayRange } from "./review/runway.js";
import { usComparison } from "./review/sky.js";
import { weatherLessonLinks } from "../src/lib/weather-lesson-links.js";
import { stations, metarStation, stationHref } from "../src/laboratory/catalog.js";
import { atlasExercises } from "../src/lib/atlas-navigation.js";

const files = [
  "src/lib/taf-reader", "src/lib/metar-training", "src/data/field-practice",
  "src/data/metar-training", "src/data/lessons", "src/data/learning", "src/data/sources",
  "src/laboratory/metar/reports", "src/laboratory/metar/encoding",
  "src/laboratory/metar/stamps", "src/laboratory/metar/comparisons",
  "src/sky-atlas/flights", "src/laboratory/height-practice",
  "src/data/clouds", "src/lib/cloud-search", "src/sky-atlas/plates",
  "src/sky-atlas/night", "src/sky-atlas/topics", "pages-nowy/catalog", "pages-species/pairs",
  "src/sky-atlas/cechy/examples", "src/sky-atlas/cechy/onLocation", "src/sky-atlas/cechy/studies",
  "src/laboratory/observer-questions",
  "src/laboratory/drift", "src/lib/nomenclature",
  "src/data/soundings", "src/lib/sounding",
  "src/data/weather-layers",
  "src/laboratory/trials", "src/laboratory/model", "src/laboratory/photo-pairs",
  "src/laboratory/notebook",
  "src/laboratory/metar/detective", "src/laboratory/metar/handover",
  "src/sky-atlas/placement", "src/sky-trials/practice", "src/warstwy/cases",
  "pages-nowy/journeys", "pages-species/details",
];
const modules = [
  "weather-preview/content", "weather-preview/learning/catalog",
  "weather-preview/learning/guide-probes", "weather-preview/learning/transfer-cases",
  "weather-preview/learning/wind-workshop", "weather-preview/learning/sounding-workshop",
  "weather-preview/learning/foundation-workshop",
];
const messages = JSON.parse(readFileSync("pages-en/en.json", "utf8"));

// Exercise the actual per-file adapters and the final string pass together.
// The English reader must preserve codes, calculations and scored choices.
async function compile(english) {
  const transforms = [bilingualReview(english), ...(english ? [englishPreview()] : [])];
  const result = await build({
    stdin: { contents: [
      'export * as metarGuide from "./src/laboratory/metar/examples.js";',
      'export * as fieldGuide from "./src/data/field-guide.js";',
      'export * as valley from "./src/warstwy/model.js";',
      'export * as guide from "./src/warstwy/guided.js";',
      'export * as maps from "./src/warstwy/reader-model.js";',
      'export * as mapCases from "./src/warstwy/reader-cases.js";',
      'export * as chapters from "./src/warstwy/chapters.js";',
      'export * as weather from "./weather-preview/model.mjs";',
      'export * as scene from "./weather-preview/learning/science.mjs";',
      'export * as variants from "./weather-preview/learning/variants.mjs";',
      'export * as training from "./weather-preview/learning/transfer-state.mjs";',
      'export * as tutorial from "./weather-preview/learning/catalog.mjs";',
      'export { returnLessonHref } from "./weather-preview/tutorial.mjs";',
      'export * as route from "./pages-nowy/review/chapters.js";',
      'export { languageHref } from "./pages-nowy/review/language.js";',
      'export * as turbulence from "./weather-preview/learning/turbulence-workshop.mjs";',
      'export * as storm from "./weather-preview/learning/storm-model.mjs";',
      'export * as observations from "./src/lib/observations.js";',
      'export * as journal from "./src/lib/journal.js";',
      'export * as checkBank from "./pages-species/checks.js";',
      'export * as pilotLab from "./pages-species/training.js";',
      'export * as origins from "./pages-species/origins.js";',
      'export * as names from "./pages-species/names.js";',
      'export * as indexTerms from "./src/data/encyclopedia.js";',
      'export { licenseLink } from "./src/sky-atlas/observations.js";',
      'export * as gloss from "./pages-nowy/review/search.js";',
      ...files.map(f => 'export * from "./' + f + '.js";'),
      ...modules.map(f => 'export * from "./' + f + '.mjs";'),
    ].join("\n"), resolveDir: process.cwd() },
    bundle: true, format: "esm", write: false,
    plugins: [{
      name: "test-bilingual-edition",
      setup(build) {
        build.onLoad({filter: /\.m?js$/}, ({path}) => {
          let text = readFileSync(path, "utf8");
          for (const plugin of transforms) text = plugin.transform(text, path) ?? text;
          return { contents: text };
        });
      }
    }],
  });
  const js = result.outputFiles[0].text;
  return import("data:text/javascript;base64," + Buffer.from(english ? translate(js, messages) : js).toString("base64"));
}
const [pl, en] = await Promise.all([compile(false), compile(true)]);

test("after changing language, 214 exercise links per edition lead back to the exact chapter", () => {
  for (const [source, target, lang] of [[en,pl,"pl"],[pl,en,"en"]]) {
    const home = "https://example.test/";
    const { lastChapter, exerciseHref } = source.route;
    const { afterExercise, atlasTrail, mapTwin } = target.route;
    const counts = { workshop:0, station:0, map:0, atlas:0 };
    assert.deepEqual(Object.keys(lastChapter).sort(),Object.keys(source.lessons).sort());
    for (const [module, { chapters }] of Object.entries(source.lessons)) {
      assert.equal(lastChapter[module], chapters.length);
      for (const [i,{ number }] of chapters.entries()) {
        assert.equal(number,String(i+1).padStart(2,"0"));
        const root = "#/learn/" + module;
        const destination = root + "/czytaj/" + number;
        const visit = link => {
          assert.equal(exerciseHref(link, module, false), link);
          const hash = exerciseHref(link,module,number);
          const next = new URL(source.languageHref(lang,{hash}), home).hash;
          assert.equal(afterExercise(root, next), destination);
          assert.equal(afterExercise(root + "/czytaj", next), destination);
          return next;
        };
        for (const { href } of weatherLessonLinks(module,"/")) {
          const link = exerciseHref(href,module,number);
          const { hash, search } = new URL(link,home);
          const next = new URL(source.languageHref(lang,{pathname:"/pogoda.html",hash,search}),home);
          assert.equal(next.hash,hash);
          assert.equal(target.returnLessonHref(home,module,next.search),home+destination);
          assert.equal(target.returnLessonHref(home,"other",next.search),home+"#/learn/other");
          counts.workshop++;
        }
        for (const station of [...stations,metarStation].filter(s => s.lessons.includes(module))) {
          visit(stationHref(station,module));
          counts.station++;
        }
        for (const topic of source.chapters.topics.filter(t => t.route === module)) {
          const view = visit("#/layers/mapa/" + topic.id + "/" + module);
          const twin = mapTwin("#/layers/decoder/" + topic.id + "/" + module,view);
          assert.equal(afterExercise(root.slice(2) + "/czytaj", twin),destination.slice(2));
          counts.map++;
        }
        for (const {route} of atlasExercises.filter(({lesson}) => lesson === module)) {
          visit("#/atlas/" + route + "/lekcja");
          const hash = "#/atlas/" + route + "/ppl" + atlasTrail(destination);
          assert.equal(afterExercise(root,hash),destination);
          counts.atlas++;
        }
      }
    }
    assert.deepEqual(counts,{workshop:83,station:67,map:45,atlas:19});
    const bookmark = "#/learn/rodziny/czytaj";
    for (const hash of ["#/atlas/loty/lekcja/03","#/atlas/rysuj/lekcja/06","#/laboratorium/halo/obserwacja/01","#/other/rodziny/02"]) {
      assert.equal(afterExercise(bookmark,hash),bookmark);
    }
    assert.equal(atlasTrail(null),"");
    assert.equal(atlasTrail(bookmark),"/lekcja");
  }
});

test("the complete result resets once per report, with no sibling keys shared by weather and wind", () => {
  const file = resolve("src/components/FieldPractice.jsx");
  for (const english of [false, true]) {
    const jsx = bilingualReview(english).transform(readFileSync(file, "utf8"), file);
    assert.match(jsx, /<div className="field-metar-result" key=\{result\.raw\}>/);
    assert.equal(jsx.match(/key=\{result\.raw\}/g)?.length, 1);
    assert.equal(jsx.match(/<ReportGroups /g)?.length, 1);
    assert.equal(jsx.match(/reportWind=\{/g)?.length, 1);
  }
});

test("the English build leaves authored cases, controls and observed cloud histories intact", () => {
  assert.deepEqual(pl.checkBank.makeChecks(true), en.checkBank.makeChecks(true));
  assert.deepEqual(pl.pilotLab.tracks, en.pilotLab.tracks);
  for (const id of pl.pilotLab.exerciseIds) {
    assert.deepEqual(pl.pilotLab.exercises[id].slice(1), en.pilotLab.exercises[id].slice(1), id);
    const [,,minimum,maximum,step] = pl.pilotLab.exercises[id];
    for (let v=minimum; v<=maximum; v+=step) {
      const settings = pl.pilotLab.choicesByTopic[id] || [undefined];
      for (const other of settings) assert.deepEqual(pl.pilotLab.exerciseResult(id,v,other),
        en.pilotLab.exerciseResult(id,v,other), id);
    }
  }
  const english = api => api.origins.histories.map(([id,,title,,cue])=>[id,title,cue]);
  assert.deepEqual(english(pl),english(en));
});

test("translated answers and their reasons stay distinct, with stable keys and scores", t => {
  const normalize = value => String(value).trim().toLowerCase().replace(/\s+/gu, " ").replace(/[.!?]$/, "");
  const label = item => typeof item === "string" ? item : Array.isArray(item) && item.length === 2 ? item[1] : item?.label ?? item?.text ?? item?.title;
  const id = item => Array.isArray(item) ? item[0] : item.id;
  const keys = new Set(["answers", "reasons", "options", "choices", "evidence", "evidenceOptions", "predictions"]);
  let count = 0;
  function visit(a, b, path) {
    if (!a || typeof a !== "object") return;
    for (const [key, values] of Object.entries(a)) {
      const location = path + "." + key;
      if (keys.has(key) && Array.isArray(values) && values.length > 1 && values.every(v => typeof label(v) === "string")) {
        assert.equal(b?.[key]?.length, values.length, location);
        for (const rows of [values, b[key]]) {
          const names = rows.map(row => normalize(label(row)));
          assert.ok(!names.includes("undefined") && !names.includes(""), location);
          assert.equal(new Set(names).size, names.length, location + " · " + names.join(" | "));
        }
        assert.deepEqual(b[key].map(id), values.map(id), location);
        count++;
      }
      if (["correct", "reason", "solution", "target", "score", "evidenceCorrect"].includes(key) && Number.isInteger(values)) {
        assert.equal(b?.[key], values, location);
      }
      visit(values, b?.[key], location);
    }
  }
  visit(pl, en, "app");
  assert.ok(count >= 476, String(count));
  t.diagnostic(count + " choice sets checked in Polish and English");
});
test("the two journal formats preserve notes, image bytes, confidence and unnamed clouds in both directions", () => {
  for (const [source, target] of [[pl,en],[en,pl]]) {
    for (const confidence of ["niska", "średnia", "wysoka"]) {
      for (const cloud of ["Nierozpoznana", "Unidentified", "Cirrus"]) {
        const note = {id:"test", createdAt:1700000000000, date:"2026-12-15",
          location:"Łódź", cloud, confidence, evidence:"Niebo · Zjawiska · average · z 3 · Są prześwity.",
          photo:"data:image/png;base64,iVBORw0KGgo="};
        const canonical = source.observations.normalizeObservation(note);
        for (const write of [source.journal.serializeJournalBackup, source.observations.serializeObservationBackup]) {
          const json = write([note]);
          const [read] = target.observations.parseObservationBackup(json);
          assert.deepEqual(read, canonical);
          assert.equal(target.observations.observationTitle(read), cloud === "Cirrus" ? cloud :
            target === pl ? "Moja obserwacja" : "My observation");
          if (confidence === "średnia") {
            const old = JSON.parse(json);
            old.entries[0].confidence = "average";
            assert.deepEqual(target.observations.parseObservationBackup(JSON.stringify(old)), [canonical]);
          }
        }
      }
    }
  }
});
test("a sinking parcel, wind shear and the lee of an obstacle retain their physical meanings", () => {
  assert.equal(messages["Zacznie opadać"], "It will start to sink");
  assert.match(messages["Zanik: dominuje opadanie"] ?? copy["weather-preview/learning/Scenes.jsx"]["Zanik: dominuje opadanie"][1], /downdraught/);
  const expected = ["down", "up", "up", "down", "up"];
  for (const [i, trial] of en.storm.stormTrials.entries()) {
    for (const height of [trial.target - 100, trial.target, trial.target + 100]) {
      const data = en.storm.initialResponse(trial.profile, trial.humidity, height);
      assert.equal(data.tendency, expected[i]);
      assert.equal(data.tendency, data.environment > data.temperature ? "down" : "up");
      assert.equal(data.end > data.height, data.tendency === "up");
      assert.deepEqual(data, pl.storm.initialResponse(trial.profile, trial.humidity, height));
    }
  }
  for (const [i, trial] of en.turbulence.turbulenceTrials.entries()) {
    assert.equal(trial.correctPrediction, pl.turbulence.turbulenceTrials[i].correctPrediction);
    assert.equal(trial.correctEvidence, pl.turbulence.turbulenceTrials[i].correctEvidence);
    assert.ok(trial.predictions.some(([id]) => id === trial.correctPrediction));
    assert.ok(trial.evidence.some(([id]) => id === trial.correctEvidence));
  }
  const obstacle = en.turbulence.turbulenceTrials[0];
  assert.match(Object.fromEntries(obstacle.predictions)[obstacle.correctPrediction], /downwind.*leeward/i);
  assert.match(Object.fromEntries(obstacle.evidence)[obstacle.correctEvidence], /downwind/i);
  const [drift, shear, wave] = en.windStations;
  assert.match(Object.fromEntries(drift.options)[drift.correct], /from the west/i);
  assert.match(Object.fromEntries(shear.evidenceOptions)[shear.correctEvidence], /east.*south-west/);
  assert.match(Object.fromEntries(wave.evidenceOptions)[wave.correctEvidence], /dot moved.*outline/);
  assert.match(en.soundingStages[1].conclusion[0], /spread is 5°C.*12°C/);
  assert.doesNotMatch(en.soundingStages[1].conclusion[0], /lapse rate/);
  for (const [hpa, temperature, dewpoint, parcel] of [[925,22,17,21], [800,20,8,13], [700,9,1,8], [500,-8,-18,-7]]) {
    const data = en.soundingRow(hpa);
    assert.deepEqual([data.temperature, data.dewpoint, data.parcel], [temperature, dewpoint, parcel]);
  }
});
test("the guided decisions, evidence and all transfer challenges keep their scores", t => {
  let decisions = 0, challenges = 0, answers = 0;
  for (const [id, probes] of Object.entries(pl.guideProbes)) {
    for (const [i, probe] of probes.entries()) {
      const translated = en.guideProbes[id][i];
      assert.equal(translated.kind, probe.kind);
      for (const [choices, score] of [["options", "correct"], ["evidenceOptions", "evidenceCorrect"]]) {
        assert.ok(translated[choices][translated[score]]);
        assert.equal(translated[score], probe[score]);
      }
      for (const revealed of [false, true]) {
        assert.deepEqual(en.probeState(id, i, revealed), pl.probeState(id, i, revealed), id);
      }
      decisions++;
    }
  }
  for (const [id, cases] of Object.entries(pl.transferCases)) {
    for (const [i, c] of cases.entries()) {
      const translated = en.transferCases[id][i];
      assert.equal(c.id, translated.id);
      assert.deepEqual(c.correct, translated.correct);
      assert.deepEqual(c.sourceUrls, translated.sourceUrls);
      assert.ok(en.training.evaluateTransfer(translated, c.correct).correct);
      for (const field of [...c.fields, { ...c.reason, id: "reason" }]) {
        for (const { id: choice } of field.options) {
          const response = { ...c.correct, [field.id]: choice };
          const result = en.training.evaluateTransfer(translated, response);
          assert.deepEqual(result, pl.training.evaluateTransfer(c, response), c.id);
          assert.equal(result.correct, choice === c.correct[field.id]);
          answers++;
        }
      }
      challenges++;
    }
  }
  assert.equal(decisions, 26);
  assert.equal(challenges, 28);
  t.diagnostic(decisions + " investigations, " + challenges + " transfer challenges, " + answers + " individual answers");
});
test("fixed heights, TAF endpoints and 36 sky settings agree with the reader", () => {
  for (const app of [pl, en]) {
    for (const cover of ["FEW", "SCT", "BKN", "OVC"]) {
      for (let base = 5; base <= 45; base += 5) {
        const result = app.scene.skyReport({cover, base});
        const expected = cover === "BKN" || cover === "OVC" ? base * 100 : 6000;
        assert.equal(result.base, base * 100);
        assert.equal(result.ceiling, expected);
        assert.equal(result.decoded.ceiling.height, expected);
        assert.equal(result.groups.includes("BKN060"), cover !== "OVC");
        assert.equal(result.report, pl.scene.skyReport({cover,base}).report);
        assert.match(app.variants.variantResult("metar", {cover,base}),
          new RegExp((app === pl ? "pułap " : "ceiling ") + expected + " ft AGL", "i"));
      }
    }
    for (let h = 12; h <= 18; h++) {
      const state = app.scene.tafAt(h);
      assert.equal(state.valid, h < 18);
      assert.equal(Boolean(state.temporary), h >= 13 && h < 15);
      if (state.valid) assert.match(state.base, h < 16 ? /SCT020 BKN060/ : /SCT030/);
    }
    assert.deepEqual(app.scene.heightReference({terrain:1800}),
      {msl:1500, terrain:1800, agl:null, belowGround:true});
    assert.equal(app.scene.heightReference({terrain:1300}).agl, 200);
    assert.ok(app.tutorial.activities.metar.sources.includes("seraCeiling"));
    assert.match(app.tutorial.sources.metReporting[1], /easa\.europa\.eu/);
  }
  assert.match(en.variants.variantResult("wysokosc", {terrain:1800}), /300 m below ground/);
  const q = en.guideProbes.wysokosc[1];
  assert.equal(q.options[q.correct], "300 m below ground");
  assert.equal(q.options[1], "300 m above ground");
});
test("parcel, fog and sea breeze numbers match the unrounded training models", () => {
  for (const [temperature, humidity, height, base, rounded] of [
    [20,65,1200,847,850], [30,30,2800,2433,2438], [24,80,880,458,463], [24,25,1980,2655,2650],
  ]) {
    const x = {temperature, humidity, height};
    const result = en.weather.cloud(x);
    assert.deepEqual(result, pl.weather.cloud(x));
    assert.equal(Math.round(result.base), base);
    assert.equal(Math.round(125 * (temperature - Number(result.dew.toFixed(1))) + 1e-8), rounded);
    assert.equal(result.saturated, height >= base);
  }
  for (const [temperature, humidity, cooling, needed, relative] of [[22,80,2,3.6,90], [26,50,9,11.2,87]]) {
    const result = en.weather.fog({temperature,humidity,cooling});
    assert.equal(Number(result.needed.toFixed(1)), needed);
    assert.equal(Math.round(result.relative), relative);
    assert.equal(result.saturated, false);
  }
  for (const [hour, heating, direction] of [[7,80,"offshore"], [19,60,"onshore"]]) {
    const result = en.weather.breeze({hour,heating});
    assert.equal(result.direction, direction);
    assert.equal(result.water > result.land, direction === "offshore");
  }
  for (const [stability, buoyant, environment] of [["stable", false, 17.8], ["unstable",true,10.1]]) {
    const result = en.scene.forcedLift({progress:70, moisture:"wet", stability});
    assert.equal(result.height,1540);
    assert.equal(result.buoyant,buoyant);
    assert.equal(Number(result.parcel.toFixed(1)),13);
    assert.equal(Number(result.temperatureEnvironment.toFixed(1)),environment);
  }
});
test("the valley, pass and ridge use the same height, reference, legend and masked cells across languages", t => {
  const {maps: map} = en;
  assert.deepEqual(map.points.map(p=>[p.name,p.ground]), [["Airport",300],["Pass",900],["Ridge",2400]]);
  const meaning = r => [r.label, r.index, r.color, r.ground, r.value, r.time, r.model, r.pressure?.agl];
  let count = 0, missing = 0;
  for (const [id, field] of Object.entries(map.fields)) {
    assert.deepEqual(map.legend(id), pl.maps.legend(id));
    for (const model of map.models) for (const hour of map.hours) for (let place=0; place<3; place++) {
      for (const level of field.near ? map.levels : ["surface"]) {
        for (const band of id === "cloud-bands" ? ["low","medium","high"] : ["low"]) {
          const scene = {...map.defaultScene, hour, model, level, place, band};
          const p = pl.maps.readMap(id, scene), q = map.readMap(id, scene);
          if (q.value === null) {
            missing++;
            assert.equal(q.label,"No data");
            assert.equal(q.index,-1);
            assert.equal(p.value,null);
          } else {
            assert.deepEqual(meaning(q), meaning(p));
            assert.ok(q.index>=0 && q.color);
          }
          const detail = map.describeMap(id, scene);
          assert.doesNotMatch(detail, /undefined|NaN|[ąćęłńóśźż]|\d,\d|\.\.\./i);
          assert.equal(detail.replace(/\D/g,""), pl.maps.describeMap(id,scene).replace(/\D/g,""));
          count++;
        }
      }
    }
    for (const [i, task] of en.mapCases.missions[id].entries()) {
      const source = pl.mapCases.missions[id][i];
      assert.equal(task.decision, source.decision);
      assert.equal(task.reason, source.reason);
      assert.deepEqual(task.scene, source.scene);
      if (task.scale) assert.equal(task.decision, map.readMap(id,task.scene).index);
    }
  }
  assert.equal(count,504);
  assert.ok(missing > 0);
  t.diagnostic(count + " map readings, including " + missing + " missing readings");
  assert.deepEqual(map.points.map((_,i)=>map.readMap("cloud-base",map.defaultScene,i).value), [600,0,500]);
  assert.match(en.mapCases.missions.cape[1].explanation, /pass.*600 J\/kg/);
  assert.match(en.mapCases.missions["rain-thunder"][1].explanation, /12 mm.*ridge/);
  assert.match(en.mapCases.missions.temperature[2].explanation, /pass.*900 m/);
  assert.match(en.mapCases.missions["cloud-base"][0].prompt, /pass/);
});
test("all 24 guided map steps retain their actions, scores and numerical feedback", () => {
  const answers = {
    "cloud-base":[{place:1},{base:1100},{place:2}],
    wind:[{place:2},{level:"700"},{level:"surface"}],
    "cloud-tops":[{datum:"same"},{roof:2700},{selection:"gap"}],
    "cloud-bands":[{offset:5},{offset:0},{offset:3}],
    temperature:[{altitude:600},{altitude:900},{period:1}],
    humidity:[{temperature:10},{temperature:8},{temperature:12}],
    "rain-thunder":[{gauge:true},{storm:1},{end:15}],
    cape:[{place:1},{place:0},{revealed:true}],
  };
  for (const [id, steps] of Object.entries(answers)) for (const [step,action] of steps.entries()) {
    const initial = en.guide.startStep(id, step);
    assert.deepEqual(initial, pl.guide.startStep(id,step));
    for (const state of [initial,{...initial,...action}]) {
      const a = pl.guide.instruction(id,step,state), b = en.guide.instruction(id,step,state);
      assert.equal(a.ok, b.ok);
      assert.equal(b.ok, state !== initial, id + step);
      assert.equal(b.feedback.replace(/\D/g,""),a.feedback.replace(/\D/g,""));
      assert.doesNotMatch(JSON.stringify(b), /undefined|NaN|[ąćęłńóśźż]|\d,\d|[a-z]\d\s*m\b/i);
    }
  }
  assert.deepEqual([18,10,8].map(temperature=>en.valley.humidityReading({temperature,dew:8}).rh),[52,87,100]);
  assert.match(en.guide.instruction("cloud-base",2,{base:720,place:2}).feedback,/1140 m above the top/);
  assert.match(en.guide.instruction("wind",0,{level:"850",place:2,day:0}).feedback,/ridge.*940 m/);
});
test("all four winter profiles and their answers distinguish freezing rain from ice pellets", () => {
  for (const [middle, bottom, type, title, end] of [
    [0, 1, "snow", "Snow", "snow"], [1, 0, "rain", "Rain", "water"],
    [1, 1, "freezing", "Freezing rain", "glaze"], [1, 2, "pellets", "Ice pellets", "ice"],
  ]) {
    const profile = en.winter({middle, bottom});
    assert.equal(profile.type, type);
    assert.equal(profile.title, title);
    assert.equal(en.phaseAt(profile, 1), end);
    assert.equal(en.phaseAt(profile, 0.99), type === "freezing" ? "cold" : end);
  }
  const [branches, valleys] = en.trials.opad.test;
  assert.equal(branches.answers[branches.correct], "Freezing rain");
  assert.match(branches.why, /glaze/);
  assert.equal(valleys.answers[valleys.correct], "Snow and ice pellets");
  assert.match(en.notebook.opad.example, /Ice pellets/);
  assert.equal(en.rainTrail({life:80, wind:3}).drift, 240);
  assert.equal(en.moonRing({medium:2, size:2}).radius, 2.25);
  assert.match(en.moonRing({medium:2, size:2}).title, /2\.25°/);
});
test("every pair of genera keeps both names and a distinct comparison in both languages", () => {
  const seen = new Set();
  for (const left of pl.clouds) for (const right of pl.clouds) {
    if (left.id >= right.id) continue;
    const a=pl.photoContrast(left.id, right.id), b=en.photoContrast(left.id, right.id);
    assert.equal(en.photoContrast(right.id, left.id), b);
    assert.notEqual(a, b);
    for (const word of [left.name, right.name]) assert.ok(b.includes(word), b);
    seen.add(b);
  }
  assert.equal(seen.size, 45);
});
test("sounding labels agree with the drawn log-pressure profiles and the selected parcel", () => {
  const expected = [[985, null, 757], [890, 600, 588], [890, 890, 624], [825, 748, 712]];
  assert.equal(en.soundingScenarios.length, expected.length);
  for (const [i, original] of pl.soundingScenarios.entries()) {
    const translated = en.soundingScenarios[i];
    assert.deepEqual(translated.profile, original.profile);
    assert.deepEqual(translated.levels, original.levels);
    assert.equal(translated.check.correct, original.check.correct);
    const {lcl, lfc, el, elUnresolved, freezing} = original.levels;
    assert.deepEqual([lcl, lfc, freezing], expected[i]);
    assert.equal(original.cloudLayers[0].bottom, lcl);
    assert.equal(el, null);
    assert.equal(elUnresolved, i !== 0);
    const first = original.profile.find(p=>p.parcel!==null);
    assert.ok(lcl < first.pressure);
    assert.ok(!lfc || lfc <= lcl);
    const j = original.profile.findIndex(p => p.temperature <= 0);
    const [below, above] = original.profile.slice(j - 1, j + 1);
    const ratio = Math.log(freezing / below.pressure) / Math.log(above.pressure / below.pressure);
    assert.ok(Math.abs(below.temperature + ratio * (above.temperature - below.temperature)) < 0.1);
  }
});
test("the compass names the wind origin opposite the cloud motion", () => {
  const bearings = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"];
  for (const [i, name] of bearings.entries()) {
    const a=pl.describeDrift(i*45), b=en.describeDrift(i*45);
    assert.equal(b.towardLabel, a.towardLabel);
    assert.equal(b.fromLabel, a.fromLabel);
    assert.equal(b.wind, "from the " + bearings[(i + 4) % 8]);
    assert.equal(b.cloud, "towards the " + name);
  }
});
test("the name builder keeps species, possible combinations and origin evidence distinct", () => {
  for (const api of [pl, en]) {
    const { evaluateNomenclature: name } = api;
    for (const pair of api.pairs) {
      const {cloud, species} = pair;
      assert.equal(name({cloudId:cloud.id, speciesId:species}).name, pair.name);
    }
    const cloudId = "altocumulus";
    for (const v of ["translucidus", "opacus"]) {
      assert.equal(name({cloudId, varietyIds:["perlucidus", v]}).status, "valid");
    }
    assert.equal(name({cloudId, varietyIds:["translucidus", "opacus"]}).status, "conflict");
    const trail = {cloudId:"cirrus", originId:"contrail"};
    assert.equal(name(trail).status, "needs-evidence");
    assert.equal(name({...trail, speciesId:"fibratus"}).status, "conflict");
    assert.equal(name({...trail, evidenceConfirmed:true}).name, "Cirrus homogenitus");
  }
});
test("the 49 illustrated terms use the same markers, photos and drawing geometry in both languages", () => {
  const coordinates = c => [c.drawing.area, c.drawing.line, c.photo.area, c.photo.line];
  assert.equal(Object.keys(en.examples).length, 49);
  for (const [id, source] of Object.entries(pl.examples)) {
    const target = en.examples[id];
    assert.deepEqual(target.art, source.art);
    assert.equal(target.wmo, source.wmo);
    assert.equal(target.other, source.other);
    assert.deepEqual(target.clues.map(coordinates), source.clues.map(coordinates));
    const term = en.illustratedTerms.find(t=>t.id===id);
    for (const [i, clue] of target.clues.entries()) {
      assert.equal(en.matchingCue(term, clue.title), i);
      assert.notEqual(clue.photo.task, source.clues[i].photo.task);
      assert.notEqual(clue.photo.text, source.clues[i].photo.text);
      assert.notEqual(clue.drawing.text, source.clues[i].drawing.text);
    }
    assert.doesNotMatch(JSON.stringify(target), /[ĄąĆćĘęŁłŃńŚśŹźŻż]/, id);
    assert.doesNotMatch(JSON.stringify(target), /tornadic|weather stations|Wolkas|vel[oO] /i, id);
  }
  for (const [id, row] of Object.entries(pl.onLocation)) {
    const geometry = s=>[s.drawing,s.width,s.height,s.points?.map(p=>[p.area,p.line])];
    assert.deepEqual(geometry(en.onLocation[id]), geometry(row));
  }
  assert.match(en.examples.castellanus.clues[1].photo.task, /turrets/);
  assert.match(en.examples.castellanus.contrast, /share a base/);
  assert.match(en.examples.floccus.clues[0].photo.task, /blue sky/);
  assert.match(en.examples.opacus.alt, /Sun/);
  assert.match(en.examples.nacreous.contrast, /iridescence/);
  assert.match(en.examples.homogenitus.clues[1].drawing.text, /at least 10 minutes/);
  for (const api of [pl, en]) {
    const light = api.fieldQuestions.find(q=>q.id==="light");
    const rim = light.options.find(o=>o.id==="sharp-disc");
    assert.equal(rim.weights.stratus, rim.weights.cirrostratus);
    if (api === en) {
      assert.match(light.help, /Never look directly at the Sun/);
      assert.match(rim.label, /solar disc/);
    }
  }
});
test("the 58 named species details follow the same outlines in Polish and English", () => {
  const lines=new Set();
  for (const [i,pair] of pl.pairs.entries()) {
    const a=pl.speciesClues(pair,false), b=en.speciesClues(en.pairs[i],true);
    assert.equal(a.length,2,pair.name);
    assert.equal(b.length,a.length);
    assert.notEqual(b[0].title,b[1].title);
    for (const [j,{line,title,text}] of a.entries()) {
      assert.equal(line,b[j].line);
      assert.notEqual(title,b[j].title);
      assert.notEqual(text,b[j].text);
      assert.doesNotMatch(b[j].title+b[j].text,/[ąćęłńóśźż]/iu);
      assert.match(line,/^M[MLQCAZ0-9 .-]+$/);
      lines.add(line);
      if (!pair.plate) for(const [command,...args] of line.matchAll(/([MLQ])([0-9 ]+)/g)) {
        const [type,numbers]=args;
        const values=numbers.trim().split(/ +/).map(Number);
        assert.equal(values.length,type==="Q"?4:2,command[0]);
        assert.ok(values.every((v,n)=>v>=0 && v<=(n%2?200:300)),command[0]);
      }
    }
  }
  assert.equal(lines.size,58);
  assert.deepEqual(en.examples.lacunosus.clues[0].drawing.area,[43,14,14,17]);
});
test("49 term studies retain photographic attribution, licences and external sources", () => {
  const terms = data => data.indexTerms.taxonomyTerms.map(t => data.studyTerm(t));
  const original = terms(pl);
  assert.equal(original.length,49);
  const credit = (data, {id,wmo,photo}) => [id, wmo, photo.page, photo.study, photo.width, photo.height,
    photo.author.replace("(pierwszy plik)", "(original)").replace("(korekta barw)", "(colour correction)"),
    data.licenseLink(photo.license)];
  for (const [i,study] of terms(en).entries()) {
    assert.deepEqual(credit(en,study),credit(pl,original[i]));
    assert.ok(study.photo.author && study.photo.page && study.photo.license,study.id);
    if (study.id==="flumen") {
      assert.equal(study.photo.author,"NOAA / NSSL");
      assert.ok(study.photo.study.includes("010529/case.html"));
      assert.equal(en.licenseLink(study.photo.license),"https://www.nssl.noaa.gov/disclaimer.php");
    }
  }
});

test("the 30 photos and ten field challenges teach the same evidence in both languages", () => {
  const photos = data => data.clouds.flatMap(cloud=>cloud.images);
  const checks = data => data.journeys.flatMap(journey=>journey.checks);
  const credit = ({id,src,page,author,license}) => [id,src,page,
    author.replace("(pierwszy plik)", "(original)").replace("(korekta barw)", "(colour correction)"),
    license.replace("domena publiczna","public domain")];
  assert.equal(photos(en).length, 30);
  assert.equal(checks(en).length, 10);
  assert.equal(new Set(photos(en).map(p=>p.id)).size, 30);
  for (const [i,photo] of photos(en).entries()) {
    const original = photos(pl)[i];
    assert.deepEqual(credit(original),credit(photo));
    assert.notEqual(photo.note,original.note);
    assert.notEqual(photo.diagnostic,original.diagnostic);
  }
  for (const [i,check] of checks(en).entries()) {
    const original = checks(pl)[i];
    const settings = c=>[c.id,c.plate,c.best,c.spot,c.size,credit(c.photo)];
    assert.deepEqual(settings(original),settings(check));
    assert.equal(check.photo.id,check.id);
    assert.equal(check.reasons.length,original.reasons.length);
    assert.equal(new Set(check.reasons).size,check.reasons.length);
    assert.notEqual(check.reasons[check.best],original.reasons[original.best]);
    assert.notEqual(check.detail,original.detail);
  }
  for (const [data,expect] of [[pl,/bez cieniowania|nie widać cieniowania|nie mają własnego cienia/],[en,/no shading/]]) {
    const cc = checks(data).find(c=>c.id==="cirrocumulus-tallinn");
    for (const caption of [cc.photo.diagnostic, cc.detail, cc.reasons[cc.best],
        data.clouds.find(c=>c.code==="Cc").headline]) assert.match(caption,expect);
    const size = data.fieldQuestions.flatMap(q=>q.options).find(o=>o.id==="tiny");
    assert.doesNotMatch(size.signal,/shad|cień|cien/i);
  }
  assert.match(checks(en).find(c=>c.id==="altocumulus-mackerel").detail,/street lamp/);
  assert.match(photos(en).find(c=>c.id==="cirrostratus-mock-sun").diagnostic,/Never look directly at the Sun/);
});
test("English search recognises common names and preserves ambiguous visual clues", () => {
  const search = query => en.searchCloudAtlas(en.clouds, {query}).map(c => c.code).sort();
  for (const [q, codes] of [
    ["thunderclouds", ["Cb"]], ["towering cumulus", ["Cu"]], ["mares’ tails", ["Ci"]],
    ["anvil", ["Cb"]], ["mackerel sky", ["Ac", "Cc"]], ["rain cloud", ["Cb", "Ns"]],
    ["lenticular clouds", ["Ac", "Cc", "Sc"]], ["baranki", ["Ac", "Cc", "Sc"]],
  ]) assert.deepEqual(search(q), codes, q);
  for (const c of en.clouds) {
    assert.deepEqual(search(c.code), [c.code]);
    for (const word of [c.code, c.name, c.name + " cloud", c.name + " clouds", c.polish]) {
      assert.equal(en.readLabel(word, en.plates[0]).code, c.code, word);
    }
  }
  assert.equal(en.readLabel("Cb", en.plates[0]).name, "Cumulonimbus");
  assert.equal(en.readLabel("C", en.plates[0]), null);
  assert.equal(pl.readLabel("chmura pierzasta", pl.plates[0]).code, "Ci");
  for (const api of [pl, en]) {
    assert.equal(api.pairs.length, 29);
    for (const pair of api.pairs) {
      for (const q of [pair.name, pair.code]) assert.deepEqual(api.matchPairs(q).map(p=>p.number), [pair.number]);
    }
    assert.equal(api.matchPairs("Sc Castle Lanus")[0].number, "sc-cas");
    assert.equal(api.matchPairs("Sc stratofilbis")[0].number, "sc-str");
    assert.deepEqual(api.matchPairs("Ns cas"), []);
  }
});

test("topics, global catalogue and photo captions agree on their English terms", () => {
  const aurora = en.nightScenes.find(s=>s.key==="aurora");
  assert.equal(aurora.title, "Aurora");
  assert.match(aurora.place, /Iceland/);
  assert.match(aurora.photo.alt, /aurora.*Iceland/);
  for (const q of ["northern lights", "aurora", "aurora borealis", "southern lights"]) {
    assert.equal(en.matchingTopics(q)[0][0], "noc/aurora");
    assert.equal(en.findMaterials(q)[0].href, "#/atlas/noc");
  }
  for (const [q, href] of [
    ["icing", "layers/hazards"], ["supercooled", "layers/hazards"], ["altitude", "layers/lab"],
    ["drizzle", "practice/metar"], ["mist", "practice/metar"], ["vertical visibility", "practice/metar"],
    ["glider", "atlas/loty"], ["sailing", "atlas/loty"], ["headwind", "practice/wind"],
  ]) assert.ok(en.findMaterials(q).some(r => r.href === "#/" + href), q);
});
test("paired questions keep the weather evidence and the answer separate from the translation", () => {
  for (const [i, a] of pl.reports.entries()) {
    const b = en.reports[i];
    assert.deepEqual([b.code, b.token], [a.code, a.token]);
    assert.equal(new Set([b.yes, b.no, b.open]).size, 3, b.token);
    if (b.token === "BR") {
      assert.match(b.yes, /mist/);
      assert.match(b.no, /drizzle/);
      assert.match(b.why, /BR means mist/);
    }
    if (b.token === "-DZ") {
      assert.match(b.yes, /drizzle/);
      assert.match(b.why, /DZ means drizzle/);
    }
    if (b.token === "VV005") {
      assert.match(b.yes, /vertical visibility.*500 ft/i);
      assert.match(b.open, /cloud base/);
    }
  }
  for (const skill of pl.skills) for (let day = 0; day < 64; day++) {
    const [a, b] = [pl, en].map(api => api.comparisonFor(day, 0, skill));
    const score = row => [row.a.token, row.a.value, row.b.token, row.b.value, row.answer];
    assert.deepEqual(score(a), score(b));
    assert.doesNotMatch(JSON.stringify(b), /undefined|NaN|[ąćęłóśźż]/i);
    if (skill === "direction") {
      assert.match(b.question, /from the (north|south|east|west)/);
      assert.doesNotMatch(b.question, /stronger/);
    }
    if (skill === "sky" && b.variant === 2) assert.match(b.question, /closer to 2000 ft/);
    if (skill === "time") assert.match(b.a.text, /^Day \d+, \d\d:\d\d UTC/);
  }
});

test("English weather terms preserve the observed process, including incorrect choices", () => {
  const checks = [
    [/przechłodz/i, /supercool/i], [/oblodze/i, /ice|icing/i],
    [/mżaw/i, /drizz/i], [/zamgle/i, /mist/i], [/kowad/i, /anvil/i],
    [/kalafior/i, /cauliflower/i],
  ];
  for (const [original, english] of Object.entries(messages)) {
    for (const [polishTerm, meaning] of checks) if (polishTerm.test(original)) {
      assert.match(english, meaning, original);
    }
  }
  const ice = en.moduleChecks.zagrozenia;
  assert.match(ice.prompt, /icing/);
  assert.match(ice.options[ice.correct], /supercooled liquid water/);
  assert.match(en.moduleChecks.wiatr.options[en.moduleChecks.wiatr.correct], /south-west/);
  assert.ok(en.hardCases.some(c => /anvil/.test(c.question) && /outline/.test(c.answer)));
});

test("English learners can type the grouped integer they see on a height card", () => {
  const task = en.heightCases.lotnictwo()[0];
  for (const input of ["4200", "4 200", "4,200", "4\u00a0200", "4\u202f200"]) {
    assert.ok(en.checkHeights(task, task.choice, [input]).correct, input);
  }
  for (const input of ["4,2", "4,20", "4,200.0", "0,125", "4,20,0", "4200 ft"]) {
    assert.ok(en.checkHeights(task, task.choice, [input]).incomplete, input);
  }
  assert.ok(pl.checkHeights(task, task.choice, ["4,200"]).incomplete);
});
const metar = (api, sky, station = "EPWA") => api.decodeAviationReport(
  "METAR " + station + " 151200Z 09003KT " + (sky.startsWith("CAVOK") ? "" : "3500 ") + sky + " 03/03 Q1020");

test("the two reader menus use the same intact examples and cover unknown and known VV", () => {
  const examples = api => [...api.metarExamples, ...api.tafExamples];
  assert.deepEqual(examples(pl).map(item => item.report), examples(en).map(item => item.report));
  for (const api of [pl, en]) {
    const list = examples(api);
    assert.equal(new Set(list.map(item => item.label)).size, list.length);
    const reports = list.map(({ report }) => api.decodeAviationReport(report));
    assert.equal(reports.filter(item => item.type === "TAF").length, 3);
    assert.equal(reports.find(r => r.raw.includes("VV002")).verticalVisibility.height, 200);
    assert.equal(reports.find(r => r.raw.includes("VV///")).verticalVisibility.height, null);
    const recent = reports.find(r => r.raw.includes("RETSRA"));
    assert.deepEqual(recent.weather, [api === pl ? "słaby deszcz" : "light rain"]);
    assert.ok(recent.groups.some(group => group.code === "RETSRA"));
    assert.equal(recent.ceiling.height, 3500);
    assert.deepEqual(recent.unsupported, []);
  }
});

for (const [locale, api] of Object.entries({pl, en})) {
  test(locale + " · the three visibility readings use different axes, units and scopes", () => {
    const english = locale === "en";
    const sample = api.metarExamples.find(e => e.report.includes("R33/0800U")).report;
    for (const kind of ["METAR","SPECI"]) {
      const r = api.decodeAviationReport(sample.replace("METAR",kind) + " WS R33");
      assert.equal(r.type,kind);
      assert.equal(r.visibility.meters,400);
      assert.equal(r.runwayRanges.length,1);
      assert.equal(r.runwayRanges[0].runway,"33");
      assert.equal(r.runwayRanges[0].unit,"m");
      assert.equal(r.runwayRanges[0].low,800);
      assert.equal(r.runwayRanges[0].tendency,"U");
      assert.equal(r.ceiling,null);
      assert.equal(r.verticalVisibility.height,300);
      assert.deepEqual(r.weather,[english ? "fog" : "mgła"]);
      assert.equal(r.windShear[0].code,"WS R33");
      assert.equal(r.windShear[0].runway,"33");
      assert.match(r.windShear[0].detail,english ? /Wind shear/ : /uskok wiatru/);
      assert.match(r.runwayRanges[0].detail,english ? /800 m · increasing trend/ : /800 m · tendencja rosnąca/);
      assert.deepEqual(r.unsupported,[]);
      assert.deepEqual(r.warnings,[]);
    }
    const all = api.decodeAviationReport(sample.replace("R33/0800U","R11/0600U R27R/1100D R36/P2000 R09L/M0150") + " WS ALL RWY");
    assert.deepEqual(all.runwayRanges.map(v=>v.runway),["11","27R","36","09L"]);
    assert.deepEqual(all.windShear.map(v=>v.code),["WS ALL RWY"]);
    assert.deepEqual(all.unsupported,[]);
    for (const code of ["R18/0750","R11/0700N","R11/0600U"]) {
      const bad = api.decodeAviationReport(all.raw.replace(" FG"," "+code+" FG"));
      const repeated = code.startsWith("R11");
      assert.deepEqual(bad.unsupported,repeated ? ["R11/0600U",code] : [code]);
      assert.equal(bad.runwayRanges.length,repeated ? 3 : 4);
      assert.ok(bad.groups.every(g => !bad.unsupported.includes(g.code)));
      assert.ok(bad.warnings.length);
    }
    for (const mark of ["RMK","TEMPO","BECMG"]) {
      const end = api.decodeAviationReport(sample.split(" R33")[0]+" FG VV003 03/03 Q1020 "+mark+" R33/0800U WS R33 RERA");
      assert.deepEqual(end.runwayRanges,[]);
      assert.deepEqual(end.windShear,[]);
      assert.equal(recentContext(end.groups),null);
    }
    const taf = api.decodeAviationReport("TAF EPWA 151100Z 1512/1612 10008KT 9999 BKN018 TEMPO 1514/1518 0500 R33/0800U FG VV002 WS R33 RERA");
    const tempo=taf.segments[1].conditions;
    assert.deepEqual(tempo.runwayRanges,[]);
    assert.deepEqual(tempo.windShear,[]);
    assert.equal(recentContext(tempo.groups),null);
    assert.ok(tempo.unsupported.includes("R33/0800U"));
    assert.equal(tempo.verticalVisibility.height,200);
  });

  test(locale + " · RVR distinguishes limits, a variable range, direction of change and unavailable values", () => {
    const english = locale === "en";
    const raw = "METAR KAAA 011955Z AUTO 22015G25KT 180V250 3/4SM R01L/0600V1000FT +TSRA BR OVC010CB 18/16 A2992";
    const example = api.decodeAviationReport(raw);
    assert.equal(example.raw,raw);
    assert.equal(example.visibility.text,english ? "0.75 SM (≈ 1.21 km)" : "0,75 SM (≈ 1,21 km)");
    assert.equal(example.pressure.text,english ? "29.92 inHg (≈ 1013 hPa)" : "29,92 inHg (≈ 1013 hPa)");
    assert.equal(example.visibility.meters,0.75*1609.344);
    assert.deepEqual(example.unsupported,[]);
    for (const [code,unit,low,high,tendency,qualifier] of [
      ["R11/0600U","m",600,null,"U",null], ["R27R/1100D","m",1100,null,"D",null],
      ["R24/M0150","m",150,null,null,"M"], ["R24/P2000","m",2000,null,null,"P"],
      ["R24/////",null,null,null,null,null], ["R24/0400N","m",400,null,"N",null],
      ["R17L/2600FT","ft",2600,null,null,null], ["R01L/0600V1000FT","ft",600,1000,null,null],
      ["R27/P6000FT","ft",6000,null,null,"P"], ["R01L/M0600FT","ft",600,null,null,"M"],
    ]) {
      const item = runwayRange(code,english);
      assert.deepEqual([item.unit,item.low,item.high,item.tendency,item.qualifier],[unit,low,high,tendency,qualifier],code);
      if (qualifier==="P") assert.match(item.detail,english?/more than/:/powyżej/);
      if (qualifier==="M") assert.match(item.detail,english?/less than/:/poniżej/);
      if (!unit) assert.match(item.detail,english?/unavailable/:/nieznany/);
      if (high) assert.match(item.detail,english?/600 to 1000 ft/:/600 do 1000 ft/);
      if (english) assert.doesNotMatch(item.detail,/droga|tendencja|nieznany|powyżej|poniżej/i);
      assert.equal(api.gloss.codeResults(code,english)?.detail,item.detail);
    }
    for (const code of ["R00/0800","R37/0800","R11RL/0800","R33/0800V0300FT","R11/0810","R34/0000",
      "R33/0800ZZ","R33/0800UFT","R33/5000","R33/0400V0300","R33/123456","R17/0800V0800FT","R17/1700FT"]) {
      assert.equal(runwayRange(code,english),null,code);
      assert.equal(api.gloss.codeResults(code,english),null,code);
    }
  });

  test(locale + " · earlier rain does not imply rain now, even when a group matches a preset", () => {
    const read = body => api.decodeAviationReport("METAR EPWA 151200Z 09003KT 4000 "+body).groups;
    assert.equal(recentContext(read("BKN010 08/07 Q1020 RERA")),"previous");
    assert.equal(recentContext(read("BKN010 08/07 Q1020 RETSRA")),"previous");
    assert.equal(recentContext(read("RA BKN010 08/07 Q1020 RERA")),"continued");
    assert.equal(recentContext(read("-RA BKN010 08/07 Q1020 RETSRA")),"eased");
    assert.equal(recentContext(read("-RA BKN010 08/07 Q1020 RMK RETSRA")),null);
    assert.equal(recentContext(read("BKN010 08/07 Q1020 RERA TEMPO RA")),"previous");
  });

  test(locale + " · distinguish calm, variable winds and conflicting groups before calculating components", () => {
    const report = body => api.decodeAviationReport("METAR EPWA 151200Z " + body);
    assert.ok(report("00000KT 9999 SCT030").wind.calm);
    assert.ok(report("VRB03KT CAVOK").wind.variable);
    assert.equal(report("36005KT 330V050 9999 SCT012").wind.from,0);
    assert.deepEqual(report("36005KT 330V050 9999 SCT012").wind.range,[330,50]);
    for (const code of ["00001KT", "VRB00KT", "26000KT", "00000G11KT", "19007KT 36005KT",
      "VRB03KT 200V290", "00000KT 100V230", "19010KT 160V230 150V230", "22008KT 130P99KT"]) {
      const r = report(code + " 9999 BKN030");
      assert.equal(r.wind, null, code);
      assert.ok(r.warnings.length,code);
      assert.equal(r.ceiling.height,3000);
    }
    assert.equal(report("12003KT 9999 SCT020 TEMPO 24015G25KT").wind.from,120);
    assert.equal(report("12003KT 9999 SCT020 RMK 20004KT").wind.from,120);
    const duplicate = report("13007KT 9999 BKN016 15/14 17/13 Q1020 Q1013");
    for (const key of ["temperature","dewpoint","pressure"]) assert.equal(duplicate[key], null, key);
    const bad = api.decodeAviationReport("TAF KAAA 261730Z 2618/2718 29008KT 20009KT P6SM SCT090");
    assert.equal(bad.segments[0].conditions.wind,null);
  });

  test(locale + " · directional minimum, reports of earlier rain and present rain do not replace each other", () => {
    const text = api.metarExamples.find(e=>e.report.includes("RERA")).report;
    const r = api.decodeAviationReport(text);
    assert.equal(r.visibility.meters,4000);
    assert.equal(r.minimumVisibility.direction,"SW");
    assert.equal(r.minimumVisibility.meters,1400);
    assert.deepEqual(r.weather,[locale==="pl"?"deszcz":"rain"]);
    assert.deepEqual(r.unsupported,[]);
    assert.deepEqual(r.wind.range,[170,250]);
    const detail = r.groups.find(group=>group.code==="RERA").detail;
    assert.match(detail,locale==="pl"?/mógł osłabnąć/:/may have eased/);
    assert.doesNotMatch(detail,/no longer present|ustało przed/);
    for(const visibility of ["1400SW","9999NDV 1400SW","0400 1400SW","CAVOK 1400SW","1SM 1400SW"]){
      const unknown = api.decodeAviationReport("EPWA 181200Z AUTO 19009KT " + visibility);
      assert.ok(unknown.unsupported.includes("1400SW"),visibility);
    }
  });

  test(locale + " · an automatic visibility report can lack directional data and conflicting values remain unresolved", () => {
    const report = body => api.decodeAviationReport("METAR EPWA 151200Z " + body);
    const cases = [["9999", 10000, "at-least"], ["0000", 50, "less-than"], ["0700", 700, "reported"]];
    for (const [code, meters, qualifier] of cases) {
      const basic = report("13003KT " + code + " SCT010").visibility;
      assert.equal(basic.meters, meters);
      assert.equal(basic.qualifier, qualifier);
      const auto = report("AUTO 13003KT " + code + "NDV SCT010");
      assert.equal(auto.visibility.meters, meters);
      assert.equal(auto.visibility.qualifier, qualifier);
      assert.ok(auto.visibility.text.startsWith(basic.text));
      assert.match(auto.visibility.text, locale === "pl" ? /kierunkami/ : /direction/);
      assert.deepEqual(auto.unsupported, []);
      assert.ok(report("13003KT " + code + "NDV SCT010 RMK AUTO").unsupported.includes(code + "NDV"));
    }
    for (const mixed of ["9999 CAVOK", "CAVOK 0300", "8000 0300", "1 1/2SM 6SM", "CAVOK CAVOK"]) {
      const r = report("12008KT " + mixed);
      assert.equal(r.visibility, null, mixed);
      assert.ok(r.warnings.some(w => locale === "pl" ? /kilka grup/iu.test(w) : /more than one visibility/i.test(w)));
    }
    assert.equal(report("12008KT CAVOK RMK NIL 0300").visibility.meters, 10000);
    assert.equal(report("12008KT 3000 BKN008 TEMPO 1000 BR").visibility.meters, 3000);
    assert.ok(report("NIL").nil);
    assert.throws(() => report("NIL 08003KT CAVOK"), /NIL/);
    assert.throws(() => report("00000KT 0400 NIL"), /NIL/);
  });

  test(locale + " · SERA limit is exclusive. Neither language nor station selects a convention", () => {
    for (const station of ["EPWA", "KJFK"]) {
      for (const [sky, height] of [
        ["FEW001 SCT010 BKN015CB OVC090", 1500], ["BKN199", 19900],
        ["BKN200", null], ["OVC250", null], ["SCT020TCU", null], ["CAVOK", null],
        ["OVC040 BKN015", 1500], ["BKN025///", 2500], ["BKN/// OVC020", null],
        ["CAVOK BKN010", null], ["BKN010 VV002", null], ["VV002CB", null],
        ["BKN000", null], ["BKN01 OVC020", null], ["", null],
      ]) {
        const r = metar(api, sky, station);
        assert.equal(r.ceiling?.height ?? null, height, sky);
        if (height) assert.equal(r.ceiling.uncertain, false);
      }
    }
    assert.equal(metar(api, "BKN200").highLayer.height, 20000);
    assert.equal(metar(api, "BKN000").skyState, "sky-zero");
    assert.equal(metar(api, "OVC///").skyState, "sky-incomplete");
    assert.equal(metar(api, "CAVOK").skyState, "sky-no-layer");
    assert.equal(metar(api, "VV002 OVC004").skyState, "sky-conflict");
    assert.equal(metar(api, "VV002 VV002").skyState, "sky-conflict");
    assert.equal(metar(api, "BKN008 TEMPO VV002").ceiling.height, 800);
    assert.equal(api.findReportedCeiling("SCT020 BKN030").heightFt, 3000);
    assert.equal(api.findReportedCeiling("BKN014 TEMPO 0400 VV002").heightFt, 1400);
    assert.equal(api.findReportedCeiling("BKN011/// RMK BKN001").heightFt, 1100);
    assert.equal(api.findReportedCeiling("CAVOK BKN014"),null);
    for (const code of ["VV002", "BKN200", "OVC250", "BKN/// OVC020", "BKN000 OVC015"])
      assert.equal(api.findReportedCeiling(code), null, code);
  });

  test(locale + " · give a labelled FAA comparison only for a known VV or high base and flag unusual observation scales", () => {
    const english = locale === "en";
    for (const [sky, amount] of [["FEW090 BKN200",20000],["OVC250",25000],["VV002",200]]) {
      const report = metar(api,sky);
      const text = usComparison(report,english);
      assert.equal(report.ceiling,null);
      assert.match(text,/FAA/);
      assert.ok(text.includes(amount.toLocaleString(english ? "en-GB":"pl-PL")+" ft"),text);
      assert.equal(text.includes("Indefinite ceiling"),sky==="VV002");
      assert.deepEqual(report.warnings,[]);
    }
    for (const sky of ["SCT008", "BKN190 OVC250", "VV000","VV///","OVC///","VV003 OVC020","BKN010 CAVOK",""]) {
      assert.equal(usComparison(metar(api,sky),english),"");
    }
    for (const sky of ["BKN199","VV021","OVC101","SCT129"]) {
      const report = metar(api,sky);
      assert.equal(report.warnings.length,1,sky);
      assert.match(report.warnings[0],english ? /European METAR/ : /europejsk/i);
      assert.ok(api.gloss.codeResults(sky,english).detail.includes(report.warnings[0]));
    }
    const sample = api.tafExamples.find(e=>e.report.startsWith("KLVM")).report;
    const [base,next] = api.decodeAviationReport(sample).segments.map(s=>s.conditions);
    assert.match(usComparison(base,english),/BKN200/);
    assert.equal(usComparison(next,english),"");
    const cb = api.decodeAviationReport("TAF KAAA 261730Z 2618/2718 29008KT 1/4SM +TSRA FG VV002CB").segments[0].conditions;
    assert.equal(cb.verticalVisibility.height,200);
    assert.equal(cb.clouds.length,0);
    assert.ok(cb.groups.find(g=>g.code==="VV002CB").detail.includes("Cumulonimbus"));
  });

  test(locale + " · VV is never returned as a layer or a measured cloud base", () => {
    for (const [code, height] of [["VV002", 200], ["VV///", null], ["VV000", 0]]) {
      const report = metar(api, code);
      assert.equal(report.skyState, "sky-vertical");
      assert.deepEqual(report.verticalVisibility, { code, height });
      assert.deepEqual(report.clouds, []);
      assert.equal(report.ceiling, null);
      const detail = report.groups.find(g => g.code === code);
      assert.match(detail.label, locale === "pl" ? /pionowa/ : /vertical visibility/i);
      assert.doesNotMatch(detail.detail, /0 ft nad|0 ft above|undefined|NaN/);
    }
    const taf = api.decodeAviationReport("TAF EPWA 151100Z 1512/1612 10008KT 9999 BKN018 TEMPO 1514/1518 0500 FG VV002 BECMG 1520/1522 19006KT");
    const [base, tempo, trend] = taf.segments.map(item => item.conditions);
    assert.equal(base.ceiling.height, 1800);
    assert.equal(tempo.ceiling, null);
    assert.equal(tempo.verticalVisibility.height, 200);
    assert.equal(trend.skyState, "sky-missing");
    assert.equal(trend.verticalVisibility, null);
  });

  test(locale + " · drill, briefing, definitions and explanations agree", () => {
    const { chapters } = api.lessons.lotnictwo;
    assert.ok(chapters[2].sourceIds.includes("seraCeiling"));
    assert.ok(chapters[3].sourceIds.includes("faaCeiling"));
    assert.ok(chapters[3].sourceIds.includes("imgwMetar"));
    assert.match(chapters[3].paragraphs.join(" "), /VV\/\/\//);
    const group = api.metarTrainingScenarios.find(item => item.id === "epgd-low");
    assert.ok(!group.groups.find(g => g.token === "VV002").ceiling);
    const question = group.questions.find(item => item.id === "epgd-vv");
    const correct = question.options[question.correct];
    assert.match(correct, /200 ft/);
    assert.doesNotMatch(correct, /pułap|ceiling/i);
    assert.equal(api.practiceCases.find(item => item.id === "unknown-vv").answer, 2);
    const comparison = api.aviationBriefingSets.flatMap(s => s.questions).find(q => q.id === "brief-lowest-ceiling");
    assert.match(comparison.prompt, locale === "pl" ? /widzialność pionową/ : /vertical visibility/);
    assert.equal(comparison.options[comparison.correct], "EPGD");
    for (const item of api.metarTrainingScenarios) for (const {label, token} of item.groups) {
      const section = api.metarSectionByGroupLabel[label];
      assert.ok(api.metarDecodeSections.some(entry => entry.id === section), token + " · " + label);
    }
  });
}

test("all reviewed bilingual overrides agree on numbers and have an actual source", () => {
  for (const [file, entries] of Object.entries(copy)) for (const [original, [pl, en]] of Object.entries(entries)) {
    const source = readFileSync(file, "utf8");
    assert.ok(!Object.hasOwn(messages, original.trim()), "Duplicate translation of " + original);
    assert.ok(!Object.hasOwn(messages, en), "Second translation of " + en);
    assert.ok(source.includes(JSON.stringify(original)), original);
    assert.ok(!source.includes(JSON.stringify(original) + ":") && !original.includes("|"), original);
    assert.equal(pl,pl.trim());
    assert.equal(en,en.trim());
    assert.equal(pl.replace(/\D/g, ""), en.replace(/\D/g, ""), pl);
    assert.ok(pl.trim() && en.trim() && !/[ĄąĆćĘęŁłŃńŚśŹźŻż]/.test(en), en);
  }
});

test("weather intensity qualifies precipitation, recent groups are separate and unsupported codes stay visible", () => {
  const pairs = [
    ["+TSRA","burza z silnym deszczem","thunderstorm with heavy rain"],
    ["-TSRA","burza ze słabym deszczem","thunderstorm with light rain"],
    ["-SHRA","słaby przelotny deszcz","light rain showers"],
    ["+SHSN","silny przelotny śnieg","heavy snow showers"],
    ["SHRA","przelotny deszcz","rain showers"],["-FZDZ","słaba marznąca mżawka","light freezing drizzle"],
    ["FZFG","mgła marznąca","freezing fog"],["MIFG","płytka mgła","shallow fog"],
    ["BCFG","mgła w płatach","patches of fog"],["VCSH","opady przelotne w pobliżu lotniska","showers in the vicinity"],
    ["VCTS","burza w pobliżu lotniska","thunderstorm in the vicinity"],
    ["BLSN","wysoka zamieć śnieżna","blowing snow"],["DRSN","niska zamieć śnieżna","low drifting snow"],
    ["+FC","trąba powietrzna lub wodna (zapis amerykański)","tornado or waterspout (US coding)"],
    ["-PL","słabe ziarna lodowe","light ice pellets"],["RASN","deszcz i śnieg","rain and snow"],
    ["+TSRAGR","burza · deszcz i grad (łączne natężenie opadu silne)","thunderstorm with rain and hail (heavy precipitation overall)"],
  ];
  for (const [code, polish, english] of pairs) for (const [api, expected] of [[pl,polish],[en,english]]) {
    const report = metar(api, code);
    assert.deepEqual(report.weather, [expected], code);
    assert.equal(report.groups.find(g=>g.code===code).detail, expected);
    assert.ok(report.raw.includes(code));
  }
  for (const api of [pl, en]) {
    for (const code of ["SH","FZ","TSFG","TSHZZZ","BLSQ","VCSHRA","-FG","+TS","-FC","MIRA","RARA"]) {
      assert.ok(metar(api, code).unsupported.includes(code), code);
      assert.deepEqual(metar(api, code).weather, []);
    }
    const r = metar(api, "BR BKN012 RETSRA");
    assert.deepEqual(r.weather, [api===pl?"zamglenie":"mist"]);
    assert.match(r.groups.find(g=>g.code==="RETSRA").detail, api===pl?/burza z deszczem.*wcześniej/:/thunderstorm with rain.*earlier/);
    assert.equal(r.ceiling.height, 1200);
    const taf = api.decodeAviationReport("TAF KAAA 261730Z 2618/2718 29008KT P6SM VCSH SCT100 PROB30 2623/2704 6SM -TSRA BKN080CB");
    assert.equal(taf.segments[0].conditions.weather[0], api===pl?pairs[9][1]:pairs[9][2]);
    assert.equal(taf.segments[1].conditions.weather[0], api===pl?pairs[1][1]:pairs[1][2]);
  }
});

test("the English codebook, weather questions and reader all distinguish mist, fog and showers", () => {
  const lesson = en.metarDecodeSections.find(s => s.id === "weather");
  assert.match(lesson.syntax, /BR mist and FG fog/);
  const entries = Object.fromEntries(lesson.examples.map(({code, meaning}) => [code, meaning]));
  for (const [code, expected] of Object.entries({
    BR: "mist", FG: "fog", FZFG: "freezing fog", "-RA": "light rain", SHRA: "rain showers",
  })) {
    assert.equal(entries[code], expected);
    assert.deepEqual(metar(en, code).weather, [expected]);
  }
  assert.equal(messages["słaba mżawka"], "light drizzle");
  assert.deepEqual(metar(en, "-DZ").weather, ["light drizzle"]);
  const br = en.metarTrainingScenarios.flatMap(s => s.questions).find(q => q.id === "epgd-br");
  assert.equal(br.options[br.correct], "Mist");
  assert.match(br.explanation, /mist/);
  assert.doesNotMatch(br.explanation, /fog/);
});

test("changing language keeps the direction, UTC times, codes and answer positions in every flight deck", () => {
  for (const [plText, enText] of [
    ["z północnego wschodu", "from the north-east"], ["z północnego zachodu", "from the north-west"],
    ["Jest północ UTC na początku pierwszego dnia miesiąca.", "It is midnight UTC at the start of the first day of the month."],
    ["Południe to 180°.", "South is 180°."],
  ]) assert.equal(messages[plText], enText);
  for (const track of ["spl", "ppl", "atpl"]) for (let i = 0; i < 32; i++) {
    const cases = [pl, en].map(api => {
      let state = 721 + i;
      return api.flightCases(track, () => ((state = (state * 16807) % 2147483647) / 2147483647));
    });
    const pick = rows => rows.map(t => [t.key, t.code, t.options.indexOf(t.correct), t.evidence.indexOf(t.reason)]);
    assert.deepEqual(pick(cases[0]), pick(cases[1]));
    for (const row of cases[1]) {
      assert.equal(new Set(row.options).size, row.options.length);
      assert.equal(new Set(row.evidence).size, row.evidence.length);
      if (row.key === "embedded") {
        assert.match(row.code, /MOV NE/);
        assert.match(row.explain, /north-east/);
        assert.match(row.lines.flat().find(([code]) => code.startsWith("MOV NE"))[1], /north-east/);
      }
      if (row.key === "rotor") assert.match(row.kind, /leeward/);
      if (row.key === "swx") assert.match(row.correct, /moderate|severe/);
      if (row.key === "tower-code") assert.match(row.correct, /towering cumulus/i);
    }
  }
});

test("METAR encoder can submit each answer in both languages, including no precipitation", () => {
  let clear = 0;
  for (let n = 0; n < 128; n++) {
    const a = pl.machineFor(n), b = en.machineFor(n);
    assert.equal(a.raw, b.raw);
    assert.deepEqual(a.steps.map(s => s.code), b.steps.map(s => s.code));
    for (const step of b.steps) {
      assert.doesNotMatch(step.observation, /undefined|NaN|\d,\d/);
      assert.ok(en.readBack(step, step.code), step.code);
      for (const field of step.fields) {
        assert.ok(field.options.includes(field.target));
        assert.equal(field.options.length, new Set(field.options).size);
      }
      if (step.id === "weather" && /^\d{4}$/.test(step.code)) {
        clear++;
        assert.match(step.observation, /no precipitation/i);
      }
    }
  }
  assert.ok(clear > 0);
});

test("read a cloud name in full or in WMO shorthand without mistaking a genus for part of a longer word",()=>{
  const counts={species:29,varieties:31,features:36,accessoryClouds:9};
  for (const [api,english] of [[pl,false],[en,true]]) {
    const {readName, nameLink, nameResults, nameNote} = api.names;
    const tally={};
    const codes=new Map();
    for (const cloud of api.clouds) {
      for (const field of Object.keys(counts)) {
        const group=field==="accessoryClouds"?"accessory":field;
        const terms=api.indexTerms.taxonomyTerms.filter(t=>t.category===group);
        for (const term of terms) {
          const key=cloud.name+" "+term.name;
          const v=readName(key);
          assert.equal(v?.cloud.id,cloud.id,key);
          assert.equal(v.parts[0].id,term.id,key);
          const compatible=cloud[field].includes(term.id);
          assert.deepEqual(v.warnings,compatible?[]:["outside"],key);
          if (compatible) tally[field]=(tally[field]||0)+1;
          const abbr=v.parts[0].code;
          assert.equal(codes.get(abbr)||term.id,term.id,key);
          codes.set(abbr,term.id);
          assert.deepEqual(readName(v.code.toUpperCase()),v,key);
          assert.deepEqual(readName(nameLink(v).split("/").at(-1)),v,key);
          const list=nameResults(v,english);
          assert.ok(list.length && new Set(list.map(r=>r.href)).size===list.length,key);
          for (const row of list) {
            assert.match(row.href,/^#\/atlas\/(?:gatunki\/[a-z-]+|encyclopedia\/[a-z-]+\/pokaz)$/);
            if (english) assert.doesNotMatch(row.kind+row.title,/[ąćęłńóśźż]/iu);
          }
          if (english) assert.doesNotMatch(nameNote(v,true),/[ąćęłńóśźż]/iu);
          if (group==="species" && !compatible) {
            assert.equal(v.pair,undefined);
            assert.ok(v.alternatives.length>0);
            assert.ok(v.alternatives.every(p=>p.cloud!==cloud && p.species===term.id));
          }
        }
      }
    }
    assert.equal(codes.size,39);
    assert.deepEqual(tally,counts);
    assert.equal(readName("Sc castle lanus").code,"Sc cas");
    assert.equal(readName("stratocumulus stratofilbis perlucidus").code,"Sc str pe");
    assert.equal(readName("Cb cap inc flm").parts.at(-1).name,"flumen");
    assert.equal(readName("Sc flu").parts[0].name,"fluctus");
    assert.deepEqual(readName("Cumulus castellanus").alternatives.map(p=>p.number).sort(),["ac-cas","cc-cas","ci-cas","sc-cas"]);
    assert.equal(readName("Sc cas str").comparison,"#/atlas/gatunki/sc-cas/sc-str");
    assert.deepEqual(readName("Sc cas str").warnings,["species"]);
    assert.deepEqual(readName("sc str tr op").warnings,["opacity"]);
    assert.deepEqual(readName("Ac str pe tr undulatus").warnings,[]);
    assert.deepEqual(readName("Sc cas pe").warnings,[]);
    assert.deepEqual(nameResults(readName("Sc cas pe"),english).map(item=>item.href),["#/atlas/gatunki/sc-cas","#/atlas/encyclopedia/perlucidus/pokaz"]);
    for (const q of ["SPECI","BR","Sc cas invalid","Ac Sc str","Ci Ci","str","Sc /cas","__proto__","Cu unrecognised"]) assert.equal(readName(q),null);
  }
});

test("names keep the whole or partial transformation of each mother cloud separate from species and features",()=>{
  for (const [api,english] of [[pl,false],[en,true]]) {
    const {readName,nameResults}=api.names;
    let transitions=0;
    for (const cloud of api.clouds) {
      const options=api.indexTerms.getCloudProfile(cloud.id).motherClouds;
      for (const [mode,terms] of Object.entries(options)) for (const name of terms) {
        const v=readName(cloud.name+" "+name);
        assert.equal(v.parts[0].id,mode);
        assert.deepEqual(v.warnings,[]);
        assert.match(v.parts[0].code,/^(?:ci|cc|cs|ac|as|ns|sc|st|cu|cb)(?:mut|gen)$/);
        assert.deepEqual(readName(v.code),v);
        if (cloud.code==="Ns") assert.equal(nameResults(v,english)[0].href,api.origins.originHref+"/"+name);
        transitions++;
      }
    }
    assert.equal(transitions,48);
    assert.equal(readName("Ns asmut").parts[0].name,"altostratomutatus");
    assert.equal(readName("Ns cugen").parts[0].name,"cumulogenitus");
    assert.equal(readName("Cu med hogen").parts[1].name,"homogenitus");
    assert.equal(readName("Ci homut").parts[0].name,"homomutatus");
    assert.deepEqual(readName("Ns cugen asmut").warnings,["origin"]);
  }
});

test("a single group in search uses the same descriptions as the report reader and links only to known views",()=>{
  const extra=["LLWS","RVR","R33/0800U","WS R33","WS ALL RWY","QNH","AGL","MSL","SERA","TCU","CB","VV","VV///","VV000","BKN200","BKN199","OVC///","BKN010///",
    "RERA","1400SW","0100N","TSRA","FZRA","-SHSN","+TSRAGR","−TSRA","FZ","RE","VC","SH","VCTS","NDV","NSW","NSC",
    "TAF","METAR","SPECI","CNL","AMD","VRB","SCT","OVC","BKN","FEW","TEMPO","BECMG","PROB","PROB30","PROB40","FM"];
  const codes=new Set([...pl.metarDecodeSections.flatMap(s=>s.examples.map(e=>e.code)),...extra]);
  for (const code of codes) {
    const a=pl.gloss.codeResults(" "+code.toLowerCase(),false);
    const b=en.gloss.codeResults(code,true);
    assert.ok(a?.detail,code);
    assert.ok(b?.detail,code);
    assert.equal(a.code,b.code,code);
    assert.deepEqual(a.results.map(r=>r.href),b.results.map(r=>r.href),code);
    // Keep official city names intact even when the interface is English.
    assert.doesNotMatch(JSON.stringify(b).replace(/Gdańsk|Kraków/g,""),/[ąćęłńóśźż]/iu,code);
    assert.ok(!JSON.stringify(b).includes("undefined"),code);
    assert.equal(new Set(b.results.map(r=>r.href)).size,b.results.length);
    assert.ok(b.results.some(r=>r.href==="#/practice/metar"));
    assert.ok(b.results.every(r=>/^#\/(?:layers|learn|metar|atlas|practice)(\/[a-z0-9-]+)*$/.test(r.href)));
  }
  for(const [q,expect] of [["VV002",/200 ft.*No cloud base/i],["VV///",/unknown/i],["BKN200",/outside/i],
    ["BR",/^Mist/],["FG",/^Fog/],["Q1013",/1013 hPa/],["PROB40",/40% chance/],["1400SW",/1400 m towards SW/],
    ["RERA",/earlier/],["GR",/hail/i],["TSRA",/thunderstorm with rain/i],["-TSRA",/thunderstorm with light rain/i]]) {
    assert.match(en.gloss.codeResults(q,true).detail,expect,q);
  }
  for (const q of ["","Sc","Sc cas","Ac cas pe","castellanus","SPL","PPL","VV002TCU","BR123","BR Q1013","random",
    "PROB60","VV1234","1400SWS","Q8888","9999SW","__proto__","<script>","NIL OVC010","BKN010 VV002"]) {
    assert.equal(pl.gloss.codeResults(q,false),null,q);
    assert.equal(en.gloss.codeResults(q,true),null,q);
  }
  assert.ok(en.findMaterials("aircraft icing").some(item=>item.href==="#/layers/hazards"));
});
