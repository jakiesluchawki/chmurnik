import { useId, useLayoutEffect, useRef } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, CheckCircle, Minus, Plus, XCircle,
} from "@phosphor-icons/react";
import { labArt } from "../art.js";
import ReportChoices, { Choice } from "./ReportChoices.jsx";
import { ceilingKey, ceilingPairs, ceilingScene, ceilingSetCount, ceilingUpdate, changes, checkCeiling, getCeiling, keepCeiling, pairsFor } from "./ceiling.js";
import { references } from "./reports.js";
import { ceilingMeaning } from "./examples.js";
import { usePractice } from "./usePractice.js";
import "./ceiling.css";

const station = "#/laboratorium/metar";
const forecasts = ["Obniży się", "Bez zmiany", "Podniesie się"];
const arrows = [ArrowDown, ArrowRight, ArrowUp];
const count = ceilingPairs.length;

function Airfield({ scene }) {
  // The runway horizon is 62% down this illustration. The two bases share
  // that origin and the same vertical scale. The textures are not a sky map.
  const y = feet => 62 - feet * 45 / 2600 + "%";
  return <figure className="ceiling-airfield">
    <div className="ceiling-scene" aria-hidden="true">
      <img className="ceiling-runway" src={labArt("lotnisko")} alt="" width="1160" height="652" />
      {[scene.higher, scene.base].map((feet, i) => <div key={feet} className="ceiling-level"
        data-active={feet === scene.height} style={{ top: y(feet) }}>
        <div className="ceiling-bank" data-solid={i === 0 || scene.amount === 8}>
          {[7, 3, 5, 1, 6, 2, 4, 8].map((slot, column) => (!i || slot <= scene.amount) &&
            <img key={slot} src={labArt("pulap")} alt="" data-mirror={column % 2 === 0} style={{ gridColumn: column + 1 }} />)}
        </div>
        <span>{feet} ft</span>
      </div>)}
      <strong className="ceiling-pin" style={{ top: y(scene.height) }}>Pułap</strong>
    </div>
    <figcaption aria-live="polite" aria-atomic="true">
      <span>Pułap: <b>{scene.height} ft</b></span>
      <span>Dolna warstwa: <b>{scene.lower}</b></span>
    </figcaption>
  </figure>;
}

function Coverage({ amount, dispatch, interactive }) {
  return <div className="ceiling-scale" role="group" aria-label="Pokrycie nieba przez dolną warstwę">
    {interactive && <button aria-label="Odejmij jedną ósmą" disabled={amount === 1}
      onClick={() => dispatch("remove")}><Minus weight="bold" /></button>}
    <div>
      <div className="ceiling-octas" aria-hidden="true">
        {Array.from({ length: 8 }, (_, i) => <span key={i} data-full={i < amount} />)}
      </div>
      <span aria-live="polite">Dolna warstwa: <strong>{amount}/8</strong></span>
    </div>
    {interactive && <button aria-label="Dodaj jedną ósmą" disabled={amount === 8}
      onClick={() => dispatch("add")}><Plus weight="bold" /></button>}
  </div>;
}

function Example({ book, dispatch }) {
  const { amount, prediction, mode } = book;
  const scene = ceilingScene(amount);
  const exploring = mode === "explore";
  return <div className="met-layout">
    <section className="met-task">
      <span className="lab-kicker">Pułap chmur · {exploring ? "Eksperyment" : "Przewodnik"}</span>
      <h1 tabIndex={-1}>O jedną ósmą</h1>
      <Airfield scene={scene} />
      <Coverage amount={amount} dispatch={dispatch} interactive={exploring} />
    </section>
    <section className="ceiling-notes">
      {exploring ? <>
        <div className="ceiling-rule" role="status">
          <h2>{scene.low ? "Decyduje dolna warstwa" : "Decyduje górna warstwa"}</h2>
          <p>{scene.low ? "Dolna warstwa zasłania więcej niż połowę nieba. To jej podstawa wyznacza pułap."
            : "Dolna warstwa zasłania najwyżej połowę nieba. Pułap wyznacza pełna górna warstwa."}</p>
        </div>
        <p>Użyj przycisków − i +. Między 4/8 a 5/8 pułap zmienia się o {scene.higher - scene.base} ft, choć chmury nie zmieniają wysokości.</p>
        <div className="ceiling-key" role="group" aria-label="Kody zachmurzenia">
          {Object.entries({ FEW: "1–2/8", SCT: "3–4/8", BKN: "5–7/8", OVC: "8/8" }).map(([code, range]) =>
            <span key={code} aria-current={scene.cover === code ? "true" : undefined}><b>{code}</b> {range}</span>)}
        </div>
        <p>Po literach jest wysokość spodu chmur. Dopisz dwa zera: w kodzie <b>{scene.lower}</b> liczba 012 oznacza 1200 stóp (ft).</p>
        <small>Pierwsza prognoza: „{forecasts[prediction]}”. {prediction === 0 ? "Trafnie." : "Po dodaniu piątej ósmej pułap się obniżył."}</small>
        <button className="lab-primary" onClick={() => dispatch("practice")}>
          {book.index === count ? "Zobacz wynik" : book.entries.length || book.draft.helped ? "Wróć do prób" :
            "Sprawdź się na innych meldunkach"} <ArrowRight />
        </button>
      </> : <>
        <p>Pułap wyznacza najniższa warstwa chmur, która zasłania ponad pół nieba.</p>
        {prediction === null ? <>
          <h2>Co z pułapem, gdy na dole dodasz 1/8?</h2>
          <div className="ceiling-picks" role="group" aria-label="Przewidź zmianę pułapu">
            {forecasts.map((choice, i) => {
              const Icon = arrows[i];
              return <button key={choice} onClick={() => dispatch("predict", i)}><Icon aria-hidden="true" />{choice}</button>;
            })}
          </div>
        </> : <>
          <p>Twoja prognoza: „{forecasts[prediction]}”.</p>
          <h2>Obserwuj znacznik „Pułap”.</h2>
          <button className="lab-primary" onClick={() => dispatch("add")}><Plus /> Dodaj 1/8</button>
        </>}
        <small>Podziel niebo na osiem równych części. Na dole chmury zakrywają cztery z nich (4/8), a wyżej wszystkie. Wysokość podajemy w stopach (ft) nad lotniskiem.</small>
      </>}
    </section>
  </div>;
}

function Why({ task }) {
  const { a, b, change } = task;
  return <div className="ceiling-why">
    <p>A: {a.token} wyznacza pułap {a.height} ft. B: {b.token} wyznacza pułap {b.height} ft.</p>
    <p>{b.low ? "Już dolna warstwa BKN zasłania więcej niż połowę nieba." :
      b.cover + " nie przekracza połowy nieba, więc w B liczy się dopiero wyższa warstwa OVC."}
      {a.low !== b.low ? (a.base === b.base && a.higher === b.higher
        ? " Zmieniło się pokrycie, nie wysokość podstaw."
        : change === 1 ? " Pułap wyznacza teraz inna warstwa, ale na tej samej wysokości."
        : " Zmieniły się pokrycie i wysokość podstawy. Pułap wyznacza teraz inna warstwa.") :
        change !== 1 ? " Zmieniła się wysokość podstawy warstwy wyznaczającej pułap." :
        b.low ? " Górna warstwa zmieniła wysokość, ale pułap nadal wyznacza dolna." :
        " Ani FEW, ani SCT nie wyznacza pułapu."}</p>
  </div>;
}

function Practice({ book, dispatch }) {
  const name = useId();
  const { index, entries, draft, replay } = book;
  const task = pairsFor(book.series)[index];
  const entry = entries[index];
  const result = entry && checkCeiling(entry, index, book.series);
  const ready = draft.token && draft.change !== null;
  return <div className="met-layout ceiling-test">
    <section className="met-task">
      <span className="lab-kicker">{replay ? "Powtórka" : "Próba"} {index + 1} z {count} · Zestaw {book.series + 1}/{ceilingSetCount}</span>
      <h1 tabIndex={-1}>Co z pułapem?</h1>
      <p>{ceilingMeaning}</p>
      {!entry && <p className="met-step"><b>1</b>Wybierz w B kod warstwy, która wyznacza pułap.</p>}
      <div className="ceiling-ticket">
        <div><b>A</b> Wcześniej</div>
        <div className="met-tokens">{[task.a.lower, task.a.upper].map(code =>
          <span key={code} data-correct={entry && code === task.a.token}>{code}</span>)}</div>
        <div><b>B</b> Teraz</div>
        {entry ? <div className="met-tokens">{[task.b.lower, task.b.upper].map(code =>
          <span key={code} data-correct={code === task.b.token} data-wrong={!result.evidence && code === entry.token}>{code}</span>)}</div>
          : <ReportChoices label="Warstwa wyznaczająca pułap w B" codes={[task.b.lower, task.b.upper]}
            selected={draft.token} onChange={token => dispatch("mark", token)} />}
      </div>
    </section>
    {entry ? <section className="met-result" data-ok={result.right}>
      <h2 tabIndex={-1}>{result.right ? "Zmiana i warstwa się zgadzają" : result.evidence ? "Dobra warstwa, sprawdź zmianę"
        : result.direction ? "Trafna zmiana, sprawdź warstwę" : "Przyjrzyj się obu warstwom"}</h2>
      <div className="met-solution"><strong>{task.a.height} ft</strong><ArrowRight /><strong>{task.b.height} ft</strong></div>
      <Why task={task} />
      <small>Twój wybór: {entry.token} · {changes[entry.change]}.{entry.helped && " Próba z pomocą."}</small>
      <button className="lab-primary" onClick={() => dispatch("next")}>
        {index + 1 === count ? "Zobacz wynik" : "Kolejna para"} <ArrowRight /></button>
      <button className="lab-text" onClick={() => dispatch("explore")}>Wróć do modelu</button>
    </section> : <section className="ceiling-notes">
      <h2 className="met-step"><b>2</b>Jak zmienił się pułap od A do B?</h2>
      <div className="ceiling-picks" role="radiogroup" aria-label="Zmiana pułapu">
        {changes.map((change, i) => {
          const Icon = arrows[i];
          return <Choice key={change} name={name} value={i} checked={draft.change === i}
            onChange={value => dispatch("change", value)}><Icon aria-hidden="true" />{change}</Choice>;
        })}
      </div>
      <button className="lab-primary" disabled={!ready} onClick={() => dispatch("commit")}>
        {ready ? <>Sprawdź parę <ArrowRight /></> : draft.token ? "Wybierz zmianę" :
          draft.change !== null ? "Wskaż warstwę w B" : "Wskaż warstwę i zmianę"}
      </button>
      <button className="lab-text" onClick={() => dispatch("explore")}>Model jako podpowiedź</button>
      <small id="ceiling-help">{draft.helped ? "Ta próba jest już oznaczona jako wspomagana." :
        "Jeśli przed sprawdzeniem zajrzysz do modelu lub lekcji, tę parę oznaczymy jako próbę z pomocą."}</small>
    </section>}
  </div>;
}

function Recap({ book, dispatch }) {
  const pairs = pairsFor(book.series);
  const solo = book.first.filter((row, i) => !row.helped && checkCeiling(row, i, book.series).right).length;
  const total = book.entries.filter((row, i) => checkCeiling(row, i, book.series).right).length;
  const next = (book.series + 1) % ceilingSetCount;
  return <div className="met-summary">
    <div>
      <span className="lab-kicker">Pułap chmur · {book.replay ? "Powtórka" : "Zestaw"} {book.series + 1}/{ceilingSetCount}</span>
      <h1 tabIndex={-1}>Trafne pary: {total}/{count}</h1>
      <p>Za pierwszym razem bez pomocy: {solo}/{count}. Powtórzenie tych samych przykładów nie zmieni tego wyniku ani wyniku dyżuru.</p>
      <button className="lab-primary" onClick={() => dispatch("another")}>
        {book.archive[next] || next === 0 ? "Wróć do zestawu " + (next + 1) : "Kolejne 6 par"} <ArrowRight />
      </button>
      <button className="met-quiet" onClick={() => dispatch("replay")}>Powtórz te same pary <ArrowRight /></button>
      <button className="lab-text" onClick={() => dispatch("explore")}>Wróć do modelu</button>
    </div>
    <section className="met-log">
      <h2>Sprawdź rozumowanie</h2>
      {book.entries.map((entry, i) => {
        const { right } = checkCeiling(entry, i, book.series);
        const original = book.first[i];
        return <details key={i}>
          <summary>{right ? <CheckCircle weight="fill" /> : <XCircle data-wrong="true" />}
            <span>Para {i + 1}<small>{right ? "Trafnie" : "Do powtórki"}{entry.helped && " · z pomocą"}</small></span>
            <strong>{changes[pairs[i].change]}</strong>
          </summary>
          <p>Twój wybór: {entry.token} · {changes[entry.change]}.</p>
          {book.replay && <p>Pierwsza próba: {original.token} · {changes[original.change]}{original.helped && " · z pomocą"}.</p>}
          <Why task={pairs[i]} />
        </details>;
      })}
    </section>
  </div>;
}

export default function Ceiling() {
  const [book, dispatch, durable] = usePractice(ceilingKey, getCeiling, keepCeiling, ceilingUpdate);
  const root = useRef(null);
  const { mode, index, entries, prediction } = book;
  const answered = entries.length > index;
  const testing = mode === "practice" && !answered && index < count;
  useLayoutEffect(() => {
    const feedback = mode === "practice" && answered;
    const prompt = mode === "guide" && prediction !== null;
    const target = root.current.querySelector(feedback ? ".met-result h2" : prompt ? ".lab-primary" : "h1");
    target?.focus({ preventScroll: true });
    if (feedback) {
      const panel = target.closest(".met-result");
      panel.scrollIntoView({ block: panel.offsetHeight < window.innerHeight ? "nearest" : "start", behavior: "instant" });
    } else if (prompt) target?.scrollIntoView({ block: "nearest", behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [mode, index, answered, prediction]);
  return <main className="lab lab-station met-station ceiling" ref={root}>
    <nav className="lab-top" aria-label="Pułap chmur">
      <a href={station}><ArrowLeft />Stacja METAR</a>
      <a href="#/learn/lotnictwo/czytaj/03" aria-describedby={testing ? "ceiling-help" : undefined}
        onClick={() => dispatch("lesson")} onAuxClick={event => { if (event.button === 1) dispatch("lesson"); }}>
        <BookOpen /> Lekcja
      </a>
    </nav>
    {!durable && <p className="lab-storage" role="status">Zapis jest niedostępny. Postęp zostanie tylko do przeładowania strony.</p>}
    {mode !== "practice" ? <Example book={book} dispatch={dispatch} /> :
      index === count ? <Recap book={book} dispatch={dispatch} /> : <Practice book={book} dispatch={dispatch} />}
    <details className="met-method" key={mode}>
      <summary>O modelu i źródłach</summary>
      {mode === "explore" && <p>Pułap to wysokość nad ziemią lub wodą podstawy najniższej warstwy poniżej 6000 m
        (20 000 ft), która pokrywa więcej niż połowę nieba. Cyfry po kodzie zachmurzenia to setki stóp:
        012 oznacza 1200 ft. Sam kod, np. BKN, podaje zakres, nie dokładną liczbę ósmych.</p>}
      <p>Ilustracja to przekrój, a nie widok rzeczywistego nieba. Podstawy warstw są na wspólnej skali.
        Wielkość obłoków jest umowna. W ćwiczeniu widzisz jedynie grupy chmur z fikcyjnych meldunków.</p>
      <p>To materiał do nauki, nie informacja do planowania lotu. Wynik pozostaje w tej przeglądarce.</p>
      {testing ? <p>Źródła zobaczysz po sprawdzeniu pary.</p> :
        references.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">
        {label} <ArrowUpRight aria-label="Otwiera się w nowej karcie" /></a>)}
    </details>
  </main>;
}
