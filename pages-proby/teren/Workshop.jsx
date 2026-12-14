import { useState } from "react";
import { ArrowRight, Radio, ArrowUpRight } from "@phosphor-icons/react";
import { imageFor } from "../../src/sky-atlas/Illustration.jsx";
import { labArt } from "../../src/laboratory/art.js";
import { examples } from "../../src/laboratory/metar/examples.js";
import { caseCount, caseUpdate } from "../../src/laboratory/metar/detective.js";
import { references } from "../../src/laboratory/metar/reports.js";
import { localDateKey } from "../../src/lib/daily-cloud.js";
import MetarStation from "../../src/laboratory/metar/MetarStation.jsx";
import Height from "../Height.jsx";
import Photo from "../Photo.jsx";
import Metar from "../Metar.jsx";
import kadr from "../../src/sky-trials/lab-kadr.webp";
import { Back, PageTitle } from "./Shared.jsx";

function Shelf({ items }) {
  return <div className="tr-shelf">
    {items.map(([path, title, caption, src]) => <a href={"#/" + path} className="tr-row" key={path}>
      <img alt="" src={src} loading="lazy"/><span><strong>{title}</strong><small>{caption}</small></span><ArrowRight size={22}/>
    </a>)}
  </div>;
}

export function Workshop() {
  return <>
    <PageTitle title="Pracownia" tag="Zjawiska i obserwacje"/>
    <section className="tr-poster">
      <a href="#/pracownia/balon" className="tr-sheet-link" aria-label="Otwórz eksperyment: Balon i klif">
        <img src={labArt("wysokosc")} alt="Żółty balon unosi się na skraju klifu."/>
      </a>
      <div>
        <span className="tr-kicker">Balon i klif</span>
        <h2 className="tr-title">Ile powietrza zostało pod koszem?</h2>
        <p>Podnieś klif, nie ruszając balonu. Sprawdź, co zmienia się w odczycie wysokości nad ziemią i nad poziomem morza.</p>
        <a className="tr-btn" href="#/pracownia/balon">Przesuń klif <ArrowRight size={20}/></a>
      </div>
    </section>
    <Shelf items={[
      ["atlas/rysuj", "Narysuj chmurę", "Zbuduj ją z cech, a potem dobierz nazwę.", imageFor("mediocris")],
      ["pracownia/kadr", "Rozpoznanie ze zdjęcia", "Porównaj przykładowy wynik z atlasem. Bez aparatu.", kadr],
      ["atlas/noc", "Po zmroku", "Czym różnią się obłoki srebrzyste i zorza?", imageFor("aurora")],
      ["atlas/loty", "Pogoda dla pilotów", "Sytuacje do przećwiczenia dla SPL, PPL i ATPL.", imageFor("sail")],
      ["atlas/zestaw/ac,cc", "Dwie chmury nad jeziorem", "Przesuwaj granicę między dwiema ilustracjami.", imageFor("ac")],
      ["metar", "Stacja METAR", "Naucz się odczytywać depesze z lotnisk.", labArt("stacja")],
    ]}/>
  </>;
}

const fragments = [
  ["time", "Dzień i godzina"], ["wind", "Wiatr"], ["visibility", "Widzialność"],
  ["layer", "Zachmurzenie"], ["air", "Temperatura powietrza"], ["pressure", "Ciśnienie QNH"],
];

function Station({ journal }) {
  const [picked, pick] = useState(1);
  const [id, label] = fragments[picked];
  const example = examples[id];
  const { index, entries, draft } = journal.metar;
  return <div className="tr-station">
    <PageTitle title="Stacja METAR" tag="Depesze szkoleniowe">
      <p>METAR to zapis obserwacji pogody na lotnisku. Wybierz fragment, żeby przeczytać go po polsku. To przykłady, nie bieżące dane.</p>
    </PageTitle>
    <section className="tr-poster">
      <img src={labArt("stacja")} alt="Filcowa wieża na lotnisku, obok rękaw wiatrowy."/>
      <div>
        <div className="tr-tokens" role="group" aria-label="Przykładowe fragmenty depesz">
          {fragments.map(([code, name], i) => <button key={code} aria-pressed={i === picked}
            aria-label={name + ": " + examples[code].code.join("")} onClick={() => pick(i)}>
            {examples[code].code.join("")}
          </button>)}
        </div>
        <div aria-live="polite">
          <span className="tr-kicker"><Radio size={19}/>{label}</span>
          <h2 className="tr-caption">{example.reading}</h2>
          <p>{example.how}</p>
        </div>
        <div className="tr-actions">
          <a className="tr-btn" href="#/metar/korekta">
            {index === caseCount ? "Wynik serii" : entries.length || draft.given ? "Dokończ korektę" : "Popraw depeszę"}<ArrowRight size={19}/>
          </a>
          <a href="#/metar/na-probe" className="tr-link">Pierwsze kroki <ArrowRight size={17}/></a>
        </div>
      </div>
    </section>
    <Shelf items={[
      ["metar/dzis", "Depesze dnia", "Zestaw ze sobą dwa raporty. Co się zmieniło?", labArt("lotnisko")],
      ["metar/pulap", "Znajdź pułap", "Która warstwa zasłania ponad połowę nieba?", labArt("pulap")],
      ["metar/stemple", "Stemple", "Dopasuj stempel do obserwacji.", labArt("stempel")],
      ["metar/maszyna", "Maszyna do depesz", "Zapisz obserwację językiem METAR.", labArt("maszyna")],
    ]}/>
    <p className="tr-hint">Notes zapamiętuje korektę trzech depesz. Pozostałe gry są próbne, ich wyniki znikają po odświeżeniu strony.</p>
    <details className="tr-info"><summary>Źródła i ograniczenia</summary>
      <p>Materiał do nauki wybranych zapisów. Nie zastępuje źródeł i procedur lotniczych.</p>
      {references.map(([name, url]) => <a className="tr-link" key={url} href={url} target="_blank" rel="noreferrer">{name}<ArrowUpRight size={17}/></a>)}
    </details>
  </div>;
}

export function Weather({ parts, journal, update }) {
  const [, view] = parts;
  if (["na-probe", "dzis", "pulap", "stemple", "maszyna"].includes(view)) {
    return <MetarStation from={view} today={localDateKey()} key={view}/>;
  }
  if (view !== "korekta") return <Station journal={journal}/>;
  const dispatch = action => update(prev => ({ ...prev, metar: caseUpdate(prev.metar, action) }));
  const mode = journal.bench ? "pracownia" : "kroki";
  return <>
    <div className="tr-bar"><Back to="metar">Stacja METAR</Back>
      <div className="tr-switch" role="group" aria-label="Sposób rozwiązywania">
        {["Krok po kroku", "Na depeszy"].map((item, index) => <button key={item} aria-pressed={!!index === journal.bench}
          onClick={() => update(prev => ({ ...prev, bench: !!index }))}>{item}</button>)}
      </div>
    </div>
    <div className={"sample " + mode} data-example="metar">
      <Metar view={mode} game={{ state: journal.metar, dispatch }}/>
    </div>
  </>;
}

export function Experiment({ name }) {
  const balloon = name === "balon";
  return <>
    <div className="tr-bar">
      <Back to="pracownia">Pracownia</Back>
      <a className="tr-link" href={balloon ? "#/metar/pulap" : "#/atlas/spis"}>
        {balloon ? "Pułap w METAR" : "Spis atlasu"} <ArrowRight size={17}/>
      </a>
    </div>
    <div className="sample pracownia" data-example={name}>
      {balloon ? <Height view="pracownia"/> : <Photo view="pracownia" integrated/>}
    </div>
  </>;
}
