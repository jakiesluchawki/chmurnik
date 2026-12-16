import assert from "node:assert/strict";
import { relative } from "node:path";
import { copy } from "./edits.mjs";
import { chapterLinks } from "./chapter-links.mjs";
import { sera, met, faa, wmo782 } from "./links.js";

// Used by both review editions and the production readers. A change must be reviewed
// before it can silently bypass a correction. Keep all stored question IDs.
function once(code, before, after) {
  const pattern = typeof before === "string" ? before : new RegExp(before.source, "g");
  assert.equal(typeof pattern === "string" ? code.split(pattern).length - 1
    : [...code.matchAll(pattern)].length, 1, "Review bilingual adapter at " + before);
  return code.replace(before, () => after);
}

const skyImport = 'import { SkyReading, SkyComparison, SkyRule, ReadingExample } from "../../pages-nowy/review/SkyReading.jsx";\n';

export function bilingualReview(english = false, { published = false } = {}) {
  const local = (pl, en) => english ? en : pl;
  const references = {
    metviewLcl: {
      id: "metviewLcl", organization: "ECMWF", title: "Metview · lifted condensation level",
      label: local("Metview · poziom kondensacji", "Metview · lifting condensation level"),
      url: "https://metview.readthedocs.io/en/new-users-tutorial/api/functions/lifted_condensation_level.html",
      kind: local("Dokumentacja", "Documentation"),
      trust: local("Opis metody obliczeń w Metview.", "Calculation method documented by Metview."),
      scope: local("Przybliżenie Boltona dla LCL i przemiana suchoadiabatyczna.", "Bolton’s approximation for the LCL and dry adiabatic ascent."),
      checkText: "Bolton", retrieved: local("15 grudnia 2026", "15 December 2026"),
    },
    metpyLfc: {
      id: "metpyLfc", organization: "Unidata", title: "MetPy · level of free convection",
      label: local("MetPy · poziom swobodnej konwekcji", "MetPy · level of free convection"),
      url: "https://unidata.github.io/MetPy/latest/api/generated/metpy.calc.lfc.html",
      kind: local("Dokumentacja", "Documentation"),
      trust: local("Opis metody w dokumentacji MetPy.", "Calculation method documented by MetPy."),
      scope: local("Dlaczego LFC może pokryć się z LCL.", "Why the LFC can coincide with the LCL."),
      checkText: "LCL", retrieved: local("15 grudnia 2026", "15 December 2026"),
    },
    seraCeiling: {
      id: "seraCeiling", organization: "EASA", title: "Standardised European Rules of the Air",
      label: local("SERA, art. 2 pkt 50", "SERA, Article 2(50)"),
      url: sera, kind: local("Przepisy europejskie", "European rules"),
      trust: local("Tekst udostępniony przez EASA.", "Text published by EASA."),
      scope: local("Pułap chmur w rozumieniu SERA.", "Definition of ceiling under SERA."),
      checkText: "ceiling", retrieved: local("15 grudnia 2026", "15 December 2026"),
    },
    metReporting: {
      id: "metReporting", organization: "EASA", title: "ATM/ANS · Part-MET",
      label: local("Part-MET · raportowanie zachmurzenia", "Part-MET · reporting cloud"),
      url: met, kind: local("Przepisy europejskie", "European rules"),
      trust: local("Przepisy i wskazówki udostępnione przez EASA.", "Rules and guidance published by EASA."),
      scope: local("Dobór warstw i chmury istotne dla lotnictwa.", "Selection of layers and clouds of operational significance."),
      checkText: "MET.TR.205", retrieved: local("15 grudnia 2026", "15 December 2026"),
    },
    faaCeiling: {
      id: "faaCeiling", organization: "FAA", title: "Pilot/Controller Glossary",
      label: local("FAA i ICAO o pułapie", "FAA and ICAO definitions of ceiling"),
      url: faa, kind: local("Słownik lotniczy", "Aviation glossary"),
      trust: local("Słownik terminów opublikowany przez FAA.", "Glossary published by the FAA."),
      scope: local("Porównanie pojęcia pułapu w USA i w ICAO.", "Comparison of US and ICAO terminology."),
      checkText: "CEILING", retrieved: local("15 grudnia 2026", "15 December 2026"),
    },
    imgwMetar: {
      id: "imgwMetar", organization: "WMO", title: "Aerodrome Reports and Forecasts",
      label: local("WMO · kod METAR (po angielsku)", "WMO · METAR codes"),
      url: wmo782,
      kind: local("Objaśnienia kodu", "Code reference"),
      trust: local("Podręcznik WMO nr 782, wydanie z 2025 r.", "WMO handbook No. 782, 2025 edition."),
      scope: local("Grupy chmur i widzialność pionowa.", "Cloud groups and vertical visibility."),
      checkText: "Aerodrome reports and forecasts", retrieved: local("16 grudnia 2026", "16 December 2026"),
    },
  };
  return {
    name: "chmurnik-pages-bilingual-review",
    enforce: "pre",
    transform(source, id) {
      const file = relative(process.cwd(), id);
      let code = chapterLinks(file, source, once);
      const swap = (before, after) => { code = once(code, before, after); };
      if (file === "pages-nowy/Navigation.jsx") {
        code = 'import { Language } from "./review/Language.jsx";\n' + code;
        swap(' : "Wersja próbna"}</p>', ' : "Wersja próbna"}</p>\n      <p className="tr-hint">' +
          local("Materiały do nauki. Przed lotem lub rejsem sprawdź oficjalne prognozy i ostrzeżenia.",
            "For study only. Check official forecasts and warnings before flying or sailing.") + '</p>');
        swap('className="nw-top tr-top"', 'className="nw-top tr-top nw-bilingual"');
        swap('<Eye size={22}/></button>', '<Eye size={22}/></button>\n      <Language/>');
        if (published) swap('<a href="https://apps.apple.com/', '<Language direct/>\n        <a href="https://apps.apple.com/');
        else swap('<a href="../proby/"', '<Language direct/>\n        <a href="../proby/"');
      } else if (file === "pages-nowy/main.jsx") {
        code = 'import { Language } from "./review/Language.jsx";\n' + code;
        swap('{!standalone && <Footer search={lookup} recognize={recognize}/>}',
          '{!standalone ? <Footer search={lookup} recognize={recognize}/> : <div className="nw-language-foot"><Language direct/></div>}');
      } else if (published && file === "src/components/ApplicationInfo.jsx") {
        code = 'import { releaseInformation } from "../../bilingual/information.js";\n' + code;
        swap('import { applicationInformation }', 'import { applicationInformation as originalInfo }');
        swap('export function ApplicationInfo', 'const applicationInformation = releaseInformation(originalInfo, ' +
          english + ', import.meta.env.MODE === "cloud");\n\nexport function ApplicationInfo');
      } else if (file === "pages-nowy/information.js" && !published) {
        const info = {
          title: local("Język tej wersji", "Language in this preview"),
          paragraphs: [
            local("Wybierz PL / EN u góry strony. Ustawienie działa pod wspólnym adresem /chmurnik/start/. Domyślnie używamy pierwszego obsługiwanego języka przeglądarki. Jeśli nie ma na liście polskiego ani angielskiego, otwiera się angielski.",
              "Use PL / EN at the top of the page. Your choice applies at /chmurnik/start/. The default follows your browser’s first supported language, with English as the fallback."),
            local("Bezpośrednie adresy zawsze otwierają wskazany język. Dzienniki, postępy i pakiety offline są nadal osobne. Zapisz notatki przed zmianą języka. Zmiana języka nie zmienia jednostek ani reguł odczytu depesz.",
              "Direct links always open the specified language. Journals, progress and offline packs remain separate. Save your notes before switching. Units and report interpretation stay the same."),
            local("Wspólny adres startowy wymaga połączenia. Bez internetu otwórz zapisaną wersję bezpośrednio. Jeśli chcesz bez sieci zmieniać język, wcześniej wybierz „Pobierz atlas” w obu wersjach.",
              "The shared start page needs an internet connection. When offline, open the downloaded edition directly. To switch languages offline, first use “Download atlas” in both editions."),
          ],
        };
        const privacy = local(
          "Obie wersje próbne korzystają z jednego ustawienia języka w tej przeglądarce. Przy zmianie języka w czytniku tymczasowo przekazujemy treść depeszy i miejsce odczytu w tej samej karcie. Druga wersja usuwa ten zapis przy otwarciu i ignoruje go po 90 sekundach. Depesza nie trafia do adresu strony ani na serwer.",
          "Both previews share one language setting in this browser. When you switch languages in the reader, your report and reading position pass temporarily through tab storage. The next edition removes the entry on opening and ignores it after 90 seconds. The report stays out of the web address and is never sent to a server.");
        swap('        {\n          title: "Od rysunku do zdjęcia",',
          '        ' + JSON.stringify(info) + ',\n        {\n          title: "Od rysunku do zdjęcia",');
        swap('        ...privacy.sections,', '        ' + JSON.stringify({ title: info.title, paragraphs: [privacy] }) + ',\n        ...privacy.sections,');
      } else if (file === "src/App.jsx") {
        code = 'import { offerChapter } from "../pages-nowy/review/handoff.js";\n' + code;
        if (published) {
          code = 'import { afterExercise } from "../pages-nowy/review/chapters.js";\n' + code;
          swap('lessonHref={atlasLessonHref(routeDetail, routePayload, routeFrame, reading)}',
            'lessonHref={afterExercise(atlasLessonHref(routeDetail, routePayload, routeFrame, reading))}');
          swap('{!fullScreen && <BottomNav route={validRoute} navigate={navigate} />}',
            '{field && fullScreen && <div className="nw-language-foot"><field.Language direct/></div>}\n      {!fullScreen && <BottomNav route={validRoute} navigate={navigate} />}');
        }
        swap('const scrollingIntoLesson = useRef(false);', [
          'const scrollingIntoLesson = useRef(false);',
          '  useLayoutEffect(() => {',
          '    if (selected && jumpToReading) return offerChapter(selected, lessons[selected]?.chapters[activeChapter]?.number);',
          '  }, [selected, activeChapter, jumpToReading]);',
        ].join("\n"));
        swap(">Poza klasyfikacją WMO:</span>", local(">Powiązane tematy</span>", ">Related topics</span>"));
        swap('ids={layerSources.sounding}', 'ids={[...layerSources.sounding, "metviewLcl", "metpyLfc"]}');
        const method = local(
          "To przybliżenia dla czterech ćwiczeń. LCL szacujemy z temperatury, punktu rosy i ciśnienia na starcie porcji (wzór Boltona). Poziom 0°C odczytujemy z linii temperatury otoczenia. LFC to tutaj początek przewagi temperatury porcji nad otoczeniem, najwcześniej na LCL. Gdy porcja wciąż jest cieplejsza na górze wykresu, EL pozostaje nieznany. Między punktami interpolujemy na logarytmicznej osi ciśnienia. Linia porcji jest umowna, pomijamy wpływ wilgoci na gęstość.",
          "These are estimates for four training profiles. The LCL uses the parcel’s starting temperature, dew point and pressure (Bolton’s formula). Read the freezing level from the environmental temperature line. Here the LFC starts where the parcel becomes warmer than its surroundings, at or above the LCL. If it is still warmer at the top of the chart, the EL remains unknown. We interpolate on the logarithmic pressure axis. The parcel line is illustrative and we ignore the effect of moisture on density.");
        swap('<dl className="sounding-levels">', '<details className="sounding-plot-note"><summary>' +
          local("Skąd się biorą te poziomy?", "How are the levels estimated?") + '</summary><p>' + method + '</p></details>\n          <dl className="sounding-levels">');
        for (const key of ["lcl", "lfc", "el"]) {
          const value = "`\${summary." + key + "} hPa`";
          swap(value, "`≈ " + value.slice(1));
        }
        swap("<dd>{summary.freezing} hPa", "<dd>≈ {summary.freezing} hPa");
      } else if (file === "src/lib/journal.js" && !english) {
        // The earliest English preview exported the translated confidence ID.
        // Recover those backups in either preview without touching notes.
        const check = 'if (!["niska", "średnia", "wysoka"].includes(entry.confidence))';
        swap(check, 'if (entry.confidence === "average") entry={...entry,confidence:"średnia"};\n  ' + check);
      } else if (file === "src/lib/observations.js") {
        // Both values occur in existing backups. Keep their raw fields intact.
        swap('entry.cloud !== "Nierozpoznana"', '!["Nierozpoznana", "Unidentified"].includes(entry.cloud)');
      } else if (file === "src/components/SkyCollection.jsx") {
        const placeholder = 'form.cloud !== "Nierozpoznana"';
        assert.equal(code.split(placeholder).length, 3);
        code = code.replaceAll(placeholder, '!["Nierozpoznana", "Unidentified"].includes(form.cloud)');
      } else if (file === "src/warstwy/Experiments.jsx") {
        swap('"Rosa " + celsius(dew)', '"Punkt rosy " + celsius(dew)');
      } else if (file === "src/warstwy/Reader.jsx" && !english) {
        swap("UTC oznacza czas uniwersalny.", "UTC to uniwersalny czas koordynowany.");
      } else if (file === "src/data/soundings.js") {
        code = 'import { markTrainingProfile } from "../../pages-nowy/review/profile.js";\n' + code;
        swap("];\n\nexport function getSoundingScenario", "].map(markTrainingProfile);\n\nexport function getSoundingScenario");
      } else if (file === "src/components/PressureHeightLab.jsx" && !english) {
        swap("MSL to wysokość nad średnim poziomem morza, a AGL nad gruntem.",
          "MSL oznacza średni poziom morza. Wysokość z dopiskiem AGL liczymy od powierzchni gruntu.");
      } else if (file === "weather-preview/main.jsx") {
        code = 'import { Language } from "../pages-nowy/review/Language.jsx";\n' +
          'import { refreshSwitchLinks } from "../pages-nowy/review/handoff.js";\n' + code;
        const change = 'history.replaceState(null, "", `#${sceneHashes[next]}`);';
        swap(change, change + '\n    refreshSwitchLinks();');
        swap('<PreviewRouter /></Suspense>',
          '<PreviewRouter /><div className="nw-language-foot"><Language direct/></div></Suspense>');
        swap("https://about.metservice.com/learning/radiation-fog-s7gkj",
          "https://about.metservice.com/learning/radiation-fog");
      } else if (file === "weather-preview/learning/science.mjs") {
        swap('return { code, base: base * 100, groups, report, decoded: decodeMetar(report),',
          'const decoded = decodeMetar(report);\n  return { code, base: base * 100, groups, report, decoded,');
        swap('ceiling: ["BKN", "OVC"].includes(code) ? base * 100 : 6000,', 'ceiling: decoded.ceiling.height,');
      } else if (file === "weather-preview/learning/catalog.mjs") {
        const links = Object.fromEntries(["seraCeiling", "metReporting"].map(key =>
          [key, [references[key].label, references[key].url]]));
        swap('export const sources = {', 'export const sources = {\n  ...' + JSON.stringify(links) + ',');
        swap('sources: ["metar"],', 'sources: ["metar", "seraCeiling", "metReporting"],');
      } else if (file === "weather-preview/learning/transfer-cases.mjs") {
        swap('"https://www.weather.gov/asos/METAR.html"', JSON.stringify(sera));
      } else if (file === "weather-preview/learning/Scenes.jsx") {
        swap("MSL oznacza wysokość nad średnim poziomem morza, AGL nad lokalnym gruntem. Zmiana terenu nie przesuwa stałego poziomu MSL.", local(
          "MSL to średni poziom morza. Wysokość z dopiskiem AGL liczymy od miejscowego gruntu. Gdy przesuwasz teren, zaznaczony poziom pozostaje na tej samej wysokości nad morzem.",
          "MSL stands for mean sea level. AGL means above ground level. As you move the terrain, the marked level stays at the same altitude above mean sea level."));
        swap("METAR szkoleniowy · AGL: nad lotniskiem", local(
          "METAR do ćwiczeń · wysokości nad lotniskiem (AGL). Warstwy są przykładowe.",
          "Practice METAR · heights above the aerodrome (AGL). The layers are fictional."));
        swap("Prognoza szkoleniowa · dzień 8 · UTC", local(
          "Fikcyjna prognoza do ćwiczeń · dzień 8 · UTC", "Fictional practice forecast · day 8 · UTC"));
      } else if (file === "weather-preview/learning/StormWorkshop.jsx") {
        swap("{relations[release.tendency]} od otoczenia. W tym uproszczeniu ", local(
          "{relations[release.tendency]}. W tym uproszczeniu ",
          "{relations[release.tendency]}. In this simplified model, "));
        swap("{completed.length} zapisanych prób w tej przeglądarce.", local(
          "Liczba prób w tej przeglądarce · {completed.length}.",
          "Trials in this browser · {completed.length}."));
        if (!english) swap("Silniejsze uniesienie w próbie B doprowadziło ją do poziomu, na którym była cieplejsza.",
          "W próbie B ta sama porcja trafiła wyżej. Tam była cieplejsza od otoczenia.");
      } else if (file === "src/data/clouds.js") {
        for (const range of ["5–13", "2–7"]) {
          const before = JSON.stringify("zwykle " + range + " km");
          assert.equal(code.split(before).length, 3, "Review level ranges for " + range);
          code = code.replaceAll(before, JSON.stringify(local("zwykle " + range + " km w umiarkowanych szerokościach",
            "usually " + range + " km in temperate regions")));
        }
      } else if (file === "src/lib/metar-reader.js") {
        code = 'import { readSky, skyDetail, observationScale } from "../../pages-nowy/review/sky.js";\n' + code;
        code = 'import { runwayRange, shearGroup, resolveRunways } from "../../pages-nowy/review/runway.js";\n' + code;
        swap('    weather: [],', '    weather: [],\n    runwayRanges: [],\n    windShear: [],');
        if (!english) {
          swap('${miles} SM', '${String(miles).replace(".", ",")} SM');
          swap('(miles * 1.609344).toFixed(2)', '(miles * 1.609344).toFixed(2).replace(".", ",")');
          swap('(+match[2] / 100).toFixed(2)', '(+match[2] / 100).toFixed(2).replace(".", ",")');
        }
        swap(/const WEATHER = \{[^}]+\};/, 'import { weatherText, recentWeather, metricVisibility, directionalVisibility, resolveAmbiguities } from "../../pages-nowy/review/weather.js";');
        swap(/function weatherText\(token\) \{[\s\S]*?\n\}/, "");
        swap('} else if (weatherText(token)) {\n      const text = weatherText(token);', [
          '} else if (!forecast && (match = runwayRange(token, ' + english + '))) {',
          '      result.runwayRanges.push(match);',
          '      group(token, match.label, match.detail);',
          '    } else if (!forecast && (match = shearGroup(tokens, index, ' + english + '))) {',
          '      result.windShear.push(match);',
          '      group(match.code, match.label, match.detail);',
          '      index += match.length - 1;',
          '    } else if (!forecast && (match = recentWeather(token, ' + english + '))) {',
          '      result.groups.push({code:token, recent:true, label:' + JSON.stringify(local("Zjawisko wcześniejsze", "Recent weather")) + ', detail:match});',
          '    } else if (weatherText(token, ' + english + ')) {',
          '      const text = weatherText(token, ' + english + ');',
        ].join("\n"));
        swap('const conditions = decodeAviationConditions(tokens);', [
          'const observation = tokens.slice(0, tokens.includes("RMK") ? tokens.indexOf("RMK") : undefined);',
          'if (observation.includes("NIL") && observation.some(t => !["AUTO", "COR", "NIL"].includes(t)))',
          '  throw new Error(' + JSON.stringify(local("NIL razem z warunkami pogody. Sprawdź oryginalną depeszę.",
            "NIL appears alongside weather conditions. Check the original report.")) + ');',
          'const conditions = decodeAviationConditions(tokens);',
        ].join("\n"));
        swap(/\} else if \(\/\^\\d\{4\}\$\/\.test\(token\) && !result\.visibility\) \{[\s\S]*?group\(token, "Widzialność", result\.visibility\.text\);/, [
          '} else if (!result.visibility && (match = metricVisibility(token,',
          '      !forecast && result.groups.some(group => group.code === "AUTO"), ' + english + '))) {',
          '      result.visibility = match;',
          '      group(token, "Widzialność", match.text);',
        ].join("\n"));
        swap('    } else if (token === "CAVOK") {', [
          '    } else if (!forecast && result.visibility && !result.minimumVisibility &&',
          '      (match = directionalVisibility(token, tokens[index - 1], ' + english + '))) {',
          '      result.minimumVisibility = match;',
          '      group(token, ' + JSON.stringify(local("Widzialność minimalna", "Minimum visibility")) + ', match.text);',
          '    } else if (token === "CAVOK") {',
        ].join("\n"));
        swap('if (match[1] === "000" && !calm)', 'if (calm ? match[1] !== "000" || match[2] !== "00" : match[1] === "000" || +match[2] === 0)');
        swap('result.wind &&\n      +match[1] <= 360', '!forecast && result.wind && !result.wind.calm && !result.wind.variable && !result.wind.range &&\n      +match[1] > 0 && +match[2] > 0 && +match[1] !== +match[2] && +match[1] <= 360');
        swap('if (result.cavok && (result.clouds.length || result.weather.length))',
          'if (result.cavok && (result.skyState === "sky-conflict" || result.weather.length))');
        swap('  if (result.unsupported.length)', [
          '  if (!forecast) result.warnings.push(...observationScale(result, ' + english + '));',
          '  resolveRunways(result, ' + english + ');',
          '  if (result.unsupported.length)',
        ].join("\n"));
        swap('  return result;', '  resolveAmbiguities(result, ' + english + ');\n  return result;');
        swap('(CB|TCU)?$/))', '(CB|TCU|\\/\\/\\/)?$/)) &&\n      (match[1] !== "VV" || !match[3] || (forecast && match[3] === "CB"))');
        swap(/"Niebo",\s+[^;\n]+COVER\[match\[1\]\].+?,\n/, 'match[1] === "VV" ? "Widzialność pionowa" : "Niebo",\n        skyDetail(match, height, COVER[match[1]], ' + english + '),\n');
        swap(/  const ceilings = result\.clouds\.filter[\s\S]+?\n  }\n  if \(result\.nil\)/,
          '  Object.assign(result, readSky(result));\n  result.clouds = result.clouds.filter(c => c.cover !== "VV");\n  if (result.nil)');
      } else if (file === "src/lib/taf-reader.js") {
        swap('Od ${formatTafTime(result.validity.start)} do ${formatTafTime(result.validity.end)}',
          '${formatTafTime(result.validity.start)} → ${formatTafTime(result.validity.end)}');
      } else if (file === "src/lib/metar-training.js") {
        code = 'import { layerCanSetCeiling } from "../../pages-nowy/review/sky.js";\n' +
          'import { decodeAviationConditions } from "./metar-reader.js";\n' + code;
        swap('amount === "BKN" || amount === "OVC" || amount === "VV"', 'heightFt > 0 && layerCanSetCeiling(amount, heightFt)');
        swap('if (!match) return null;', 'if (!match || match[1] === "VV") return null;');
        swap('(CB|TCU)?$/;', '(CB|TCU|\\/\\/\\/)?$/;');
        swap(/  const skyGroups = report[\s\S]*?\n\}/,
          '  const { ceiling } = decodeAviationConditions(report.trim().split(/\\s+/));\n  return ceiling?.height ? parseSkyGroup(ceiling.code) : null;\n}');
      } else if (file === "src/components/FieldPractice.jsx") {
        code = skyImport + 'import { useReader } from "../../pages-nowy/review/useReader.js";\n' +
          'import { initialReader } from "../../pages-nowy/review/handoff.js";\n' + code;
        swap('function AviationReader({ onSources, onTraining })', 'function AviationReader({ onSources, onTraining, panel })');
        swap('<AviationReader\n            onSources=', '<AviationReader panel={panel}\n            onSources=');
        swap('const [panel, setPanel] = useState("tool");',
          'const [panel, setPanel] = useState(() => selected === "metar" && initialReader()?.panel === "training" ? "training" : "tool");');
        swap(/  const \[text, setText\] = useState\(metarExamples[\s\S]+?  const \[error, setError\] = useState\(""\);/,
          '  const { text, setText, example, setExample, result, setResult, error, setError, cursor } = useReader(panel);');
        // Key the entire result once. ReportGroups and WindWorkbench were
        // siblings with identical keys, so a change of report could leave
        // the previous station's buttons under the new summary.
        swap('<div className="field-metar-result">', '<div className="field-metar-result" key={result.raw}>');
        swap('<TafForecast key={result.raw}', '<TafForecast cursor={cursor}');
        swap('<WindWorkbench\n                    key={result.raw}', '<WindWorkbench');
        const visibility = '<strong>{result.visibility?.text || "Brak danych"}</strong>';
        swap(visibility, visibility + '\n                  {result.minimumVisibility && <small>' +
          'Minimum · {result.minimumVisibility.text}</small>}');
        swap('Przykłady do ćwiczeń · nie aktualna pogoda:', local("Depesze do ćwiczeń · dane przykładowe", "Practice reports and forecasts · sample data"));
        swap(' · obserwacja, nie prognoza TAF', local(' · obserwacja pogody', ' · weather observation'));
        swap(/Przy raportowanym porywie [^\n]+\n\s*<strong>[^\n]+\n\s*zakładając ten sam kierunek\./,
          local('Jeśli kierunek pozostanie ten sam, przy porywie {format(reportWind.gust)} kt składowa boczna wyniesie <strong>{format(Math.abs(gust.crosswind))} kt</strong>.',
            'At the reported gust speed of {format(reportWind.gust)} kt, the crosswind component would be <strong>{format(Math.abs(gust.crosswind))} kt</strong> if the direction stayed the same.'));
        swap('ids={["awcCodes", "faaTaf"]}', 'ids={["awcCodes", "faaTaf", "seraCeiling", "metReporting"]}');
        swap(/<span>Raportowany pułap<\/span>[\s\S]+?<\/strong>/, '<SkyReading reading={result} />');
        swap('              </div>\n              <ReportGroups key={result.raw}', [
          '                <SkyComparison reading={result} />',
          '              </div>',
          '              <SkyRule />',
          '              <ReadingExample reading={result} synthetic={example === "synthetic"} />',
          '              <ReportGroups cursor={cursor}',
        ].join("\n"));
      } else if (file === "src/components/TafForecast.jsx") {
        code = skyImport + 'import { validIndex } from "../../pages-nowy/review/language.js";\n' +
          'import { feet } from "../../pages-nowy/review/sky.js";\n' + code;
        swap('import { useId, useState }', 'import { useId }');
        swap('ReportGroups({ groups })', 'ReportGroups({ groups, cursor })');
        swap('const [active, setActive] = useState(0);',
          'const active = validIndex(cursor.token, groups.length);\n  const setActive = cursor.setToken;');
        swap('TafForecast({ result })', 'TafForecast({ result, cursor })');
        if (!english) swap('Od ${formatTafTime(segment.start)}', 'Początek · ${formatTafTime(segment.start)}');
        swap('const [selected, setSelected] = useState(0);',
          'const { segment: selected, setSegment: setSelected } = cursor;');
        swap('<ReportGroups key={selected}', '<ReportGroups cursor={cursor} key={selected}');
        swap(/  const ceiling = !conditions\.skyReported[\s\S]+?;\n/, "");
        swap(/<span>Pułap w tej grupie prognozy<\/span>\s+<strong>{ceiling}<\/strong>/,
          '<SkyReading reading={conditions} forecast fallback={fallback} />');
        swap('        </div>\n        {segment.partial && (', [
          '          <SkyComparison reading={conditions} />',
          '        </div>',
          '        <SkyRule />',
          '        {segment.partial && (',
        ].join("\n"));
        swap('cloud.height == null ? "wysokość nieznana"', 'cloud.height === 0 ? ' + JSON.stringify(local("kod 000", "code 000")) + ' : cloud.height == null ? "wysokość nieznana"');
        swap('`${cloud.height} ft`', 'feet(cloud.height, ' + english + ')');
      } else if (file === "src/data/sources.js") {
        swap('export const sources = {', 'export const sources = {\n  ...' + JSON.stringify(references) + ',');
      } else if (file === "src/data/lessons.js") {
        for (const [chapter, ids] of [["04", '"imgwMetar", "faaCeiling"'], ["05", '"imgwMetar", "faaCeiling"']]) {
          const anchor = 'sourceIds: ["awcCodes", "easaAircrew"],\n      },\n      {\n        number: "' + chapter + '"';
          swap(anchor, anchor.replace('"easaAircrew"', '"seraCeiling", "metReporting", ' + ids));
        }
      } else if (file === "src/data/field-practice.js") {
        swap('  {\n    label: "Raport z USA",', [
          '  {',
          '    label: ' + JSON.stringify(local("Mgła i VV002", "Fog and VV002")) + ',',
          '    report: "METAR EPWA 150600Z 00000KT 0350 FG VV002 03/03 Q1020",',
          '  },',
          '  {',
          '    label: ' + JSON.stringify(local("Mgła · RVR i VV", "Fog · RVR and VV")) + ',',
          '    report: "METAR EPWA 150630Z 14003KT 0400 R33/0800U FG VV003 03/03 Q1020",',
          '  },',
          '  {',
          '    label: ' + JSON.stringify(local("Po burzy · RETSRA", "After a storm · RETSRA")) + ',',
          '    report: "METAR EPWA 151430Z 26007KT 7000 -RA SCT017 BKN035 18/16 Q1012 RETSRA",',
          '  },',
          '  {',
          '    label: ' + JSON.stringify(local("Deszcz · 1400SW i RERA", "Rain · 1400SW and RERA")) + ',',
          '    report: "METAR EPWA 151000Z 21008KT 170V250 4000 1400SW RA BKN014 13/12 Q1008 RERA",',
          '  },',
          '  {\n    label: "Raport z USA",',
        ].join("\n"));
        swap('takeaway: "Nieznane pozostaje nieznane.",\n    sources: ["awcCodes", "faaWeather"]',
          'takeaway: "Nieznane pozostaje nieznane.",\n    sources: ["imgwMetar", "awcCodes", "faaWeather"]');
      } else if (file === "src/data/metar-training.js") {
        swap('id: "epgd-vv",\n        stage: "Pułap"', 'id: "epgd-vv",\n        stage: "Widzialność pionowa"');
        swap(/(token: "VV002"[^\n]+), ceiling: true/, code.match(/token: "VV002"[^\n]+?(?=, ceiling: true)/)[0]);
      } else if (file === "src/sky-atlas/cechy/examples.js") {
        // Centre the first lacunosus marker inside the opening, clear of the lower rim.
        swap("[43, 21, 13, 15]", "[43, 14, 14, 17]");
      } else if (file === "src/sky-atlas/cechy/Study.jsx") {
        // Keep the NSSL attribution, photograph and source links. Give
        // offline readers the context a single photograph cannot show.
        swap('<p>{example.contrast}</p>', [
          '<p>{example.contrast}</p>',
          '        {term.id === "flumen" && <details className="sp-more">',
          '          <summary>' + local("Skąd wiadomo, dokąd płynie powietrze?", "Which way is the air moving?") + '</summary>',
          '          <p>' + local("Conway w Teksasie, 29 maja 2001 r. Na zdjęciu NOAA / NSSL widać szerokie, płaskie pasmo zwane bobrzym ogonem. Z jednego kadru można ocenić kształt, ale nie kierunek przepływu.",
            "Conway, Texas, 29 May 2001. The NOAA / NSSL photograph shows a broad, flat band known as a beaver’s tail. A single frame shows its shape but cannot tell us which way the air is moving.") + '</p>',
          '          <p>' + local("Obserwator odnotował wiatr ze wschodu, w stronę burzy. Przekroje z radaru dopplerowskiego pokazały, jak powietrze napływa i unosi się. Na zwykłej mapie opadu nie zobaczysz tego przepływu.",
            "The observer reported an easterly wind blowing towards the storm. Doppler radar cross-sections showed air flowing in and rising. An ordinary precipitation map cannot show that flow.") + '</p>',
          '          <a className="sp-link" href="#/atlas/trening/radar">' +
            local("Co pokazuje radar opadów?", "What does precipitation radar show?") + ' <ArrowRight size={17} aria-hidden="true"/></a>',
          '        </details>}',
        ].join("\n"));
      } else if (file === "src/sky-atlas/flights.js") {
        swap("https://eur-lex.europa.eu/eli/reg/2012/965/2025-05-01/eng", sera);
      } else if (file === "src/laboratory/metar/reports.js") {
        swap("export const references = [", "export const references = [\n  " +
          JSON.stringify([references.metReporting.label, met]) + ",");
      } else if (file === "src/laboratory/metar/Ceiling.jsx") {
        swap("Pułap wyznacza najniższa warstwa chmur, która zasłania ponad pół nieba.",
          local("Według SERA pułap wyznacza najniższa warstwa poniżej 20 000 ft, która zasłania ponad pół nieba.",
            "Under SERA, the lowest cloud layer below 20,000 ft covering more than half the sky sets the ceiling."));
      }
      for (const [old, pair] of Object.entries(copy[file] || {})) {
        const updated = old.match(/^\s*/)[0] + local(...pair) + old.match(/\s*$/)[0];
        swap(JSON.stringify(old), JSON.stringify(updated));
      }
      if (code !== source) return code;
    },
  };
}
