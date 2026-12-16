import { relative } from "node:path";
import assert from "node:assert/strict";

// Attach the study only to the two Pages builds. Do not inject extra assets,
// routes or code in the public site, Apple or the 1.6 archive.
export function speciesPreview(english) {
  const hub = english ? "Weather for pilots and sailors" : "Pogoda dla pilotów i żeglarzy";
  const caption = english ? "Explore clouds, wind, radar and TAF time windows in eight exercises." : "Osiem ćwiczeń z chmurami, wiatrem, radarem i prognozą TAF.";
  const files = {
    "src/sky-atlas/FlightDeck.jsx": [
      ['>Pogoda dla pilotów</h1>', '>'+hub+'</h1><TrainingMenu/>'],
      ['<References links={deck.sources} />', '<TrainingMenu deck={deck.id}/>$&'],
    ],
    "pages-nowy/catalog.js":[
      ['"Pogoda dla pilotów"', JSON.stringify(hub)],
      ['"Sytuacje do przećwiczenia dla SPL, PPL i ATPL."', JSON.stringify(caption)],
    ],
    "pages-nowy/main.jsx": [
      ['const [, view, ids, frame] = parts;', '$&\n  if (view === "trening") return <WeatherPractice id={ids} assessment={frame === "sprawdz"} caseNumber={parts[4]} settings={frame === "ustaw" ? parts[4] : undefined} navigate={navigate}/>;\n  if (view === "gatunki") return <SpeciesPage ids={ids} frame={frame} caseNumber={parts[4]} navigate={navigate}/>;'],
    ],
    "pages-nowy/Navigation.jsx": [
      ['const results = findMaterials(query);', 'const {results, help} = pairResults(query, findMaterials(query));'],
      ['<p className="tr-hint" role="status">', '{help && <div role="status">{help}</div>}$&'],
      ['["Cirrus", "baranki", "METAR"', '["Sc cas", "Sc str pe", "VV002", "Cirrus", "baranki", "METAR"'],
      ['maxLength={100}', 'maxLength={160}'],
      ['<a href="#/atlas/spis"', '<a href="#/atlas/gatunki" onClick={close}>' +
        (english ? "Genus and species · 29 pairs" : "Rodzaj i gatunek · 29 par") + ' <ArrowRight size={18}/></a>$&'],
    ],
    "pages-proby/teren/Atlas.jsx": [
      ['<div className="tr-categories"', '<SpeciesStrip query={query}/>$&'],
      ['<button className="tr-link" disabled={!results.length}', '{!readName(query) && <>$&'],
      ['Indeks WMO · {terms.length}</button>', '$&</>}'],
      ['const results = !q ? plates', 'const results = readName(query) ? [] : !q ? plates'],
      ['const terms = searchTaxonomyTerms(illustratedTerms', 'const terms = readName(query) ? [] : searchTaxonomyTerms(illustratedTerms'],
      ['!results.length && !terms.length &&', '!asksGuide(query) && !matchPairs(query).length && $&'],
    ],
    "src/App.jsx": [
      ['<p className="term-definition">{term.definition}</p>', '$&{!AtlasStudio && <SpeciesStrip term={term.id}/>}'],
      ['const selectCloud = (id, imageId, options) => setSelection({ id, imageId, ...options });',
       'const selectCloud = (id, imageId, options) => {const pair=byName(id,options?.fromTerm); if(pair) location.hash=speciesLink(pair); else setSelection({id,imageId,...options});};'],
      ['setSelection({ id, fromTerm: termId });', 'selectCloud(id, undefined, {fromTerm:termId});'],
      ['{studio && <Suspense fallback={<p role="status">Rozkładam plansze…</p>}>', '{(tab==="atlas" || tab==="encyclopedia") && <SpeciesStrip/>}$&'],
      ['{hasAtlasQuery ? (\n            <AtlasSearchResults','{hasAtlasQuery && <SpeciesStrip query={query}/>}\n          {hasAtlasQuery ? readName(query) ? null : (\n            <AtlasSearchResults'],
      ['const hasResults = cloudResults.length', 'const hasResults = asksGuide(query) || matchPairs(query).length > 0 || cloudResults.length'],
      ['? `${formatPolishCount(filtered.length, "rodzaj"', '? readName(query) ? "WMO · " + readName(query).code : matchPairs(query).length ? "Rodzaj i gatunek · " + matchPairs(query).length : `${formatPolishCount(filtered.length, "rodzaj"'],
    ],
    "src/sky-atlas/AtlasStudio.jsx": [
      ['Pogoda dla pilotów <ArrowRight', hub+' <ArrowRight'],
      ['SPL, PPL i ATPL. Sprawdź, co da się wywnioskować z nieba i depesz.',caption],
      ['<div className="felt-note">', '<SpeciesStrip genus={cloud.id}/>$&'],
    ],
    "src/sky-atlas/cechy/Study.jsx": [
      ['<div className="shape-contrast">', '<SpeciesStrip term={term.id}/>$&'],
    ],
  };
  return {
    name: "species-pages",
    enforce:"pre",
    transform(source,id) {
      const file = relative(process.cwd(),id);
      if (file === "pages-nowy/information.js") return source.replace("44 MB","45 MB");
      if (!Object.hasOwn(files,file)) return;
      const path = "../".repeat(file.split("/").length-1)+"pages-species/";
      for (const [needle,replacement] of files[file]) {
        assert.equal(source.split(needle).length,2,"Review species integration in "+file+" at "+needle);
        source=source.replace(needle,replacement);
      }
      return 'import { Training as WeatherPractice, TrainingMenu } from "' + path + 'Training.jsx";\n'
        + 'import { readName } from "' + path + 'names.js";\n'
        + 'import { SpeciesPage, SpeciesStrip, pairResults, asksGuide } from "' + path + 'Species.jsx";\n'
        + 'import { byName, matchPairs, speciesLink } from "' + path + 'pairs.js";\n' + source;
    },
  };
}
