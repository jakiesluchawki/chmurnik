import { Fragment, useLayoutEffect, useRef, useReducer, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CheckCircle, XCircle } from "@phosphor-icons/react";
import { labArt } from "../src/laboratory/art.js";
import Detective from "../src/laboratory/metar/Detective.jsx";
import { caseCount, caseFor, newCases, caseUpdate, caseIndex, assess } from "../src/laboratory/metar/detective.js";
import Codebook from "../src/laboratory/metar/Codebook.jsx";
import { references } from "../src/laboratory/metar/reports.js";

function Bulletin({ groups, highlight }) {
  return <p className="bulletin">
    {groups.map((token, i) => <Fragment key={i}>
      {i > 0 && " "}<span>{highlight === token ? <mark>{token}</mark> : token}</span>
    </Fragment>)}
  </p>;
}

function Summary({ state, again }) {
  const cases = state.entries.map((entry, i) => {
    const puzzle = caseFor(state.series * caseCount + i);
    return { ...puzzle, ...assess(puzzle, entry), entry };
  });
  return <section className="fix-result">
    <h1 className="display">Koniec serii</h1>
    <p>Wykryte błędy: <strong>{cases.filter(row => row.found).length}/{caseCount}</strong>.
      Trafne poprawki: <strong>{cases.filter(row => row.fixed).length}/{caseCount}</strong>.</p>
    {cases.map(({ station, fixed, fault, entry, explanation }, i) =>
      <details key={i}>
        <summary>{station} · {fixed ? "Poprawiono" : "Do powtórki"}</summary>
        <p>Twój wybór: {entry.given} → {entry.replacement}. Poprawka: {fault.given} → {fault.answer}.</p>
        <p>{explanation}</p>
      </details>)}
    <button className="do" onClick={again}>Nowe trzy depesze <ArrowRight/></button>
  </section>;
}

function Result({ puzzle, entry, last, next }) {
  const { found, fixed } = assess(puzzle, entry);
  const { fault } = puzzle;
  return <section className="fix-result" data-ok={fixed}>
    {fixed ? <CheckCircle weight="fill" size={40}/> : <XCircle weight="fill" size={40}/>}
    <h1 className="display">{fixed ? "Depesza poprawiona!" : found ? "Błąd znaleziony, ale poprawka nietrafiona" : "Wybrany kod był poprawny"}</h1>
    <strong className="correction">{fault.given} <ArrowRight aria-label="zamień na"/> {fault.answer}</strong>
    <p><strong>{fault.label}: {fault.value}.</strong> {puzzle.explanation}</p>
    {!fixed && <p>Twój wybór: {entry.given} → {entry.replacement}.</p>}
    <details><summary>Cały raport po poprawce</summary>
      <Bulletin groups={puzzle.groups.map(code => code === fault.given ? fault.answer : code)}/>
    </details>
    <button className="do" onClick={next}>{last ? "Zobacz wynik" : "Otwórz kolejną depeszę"}<ArrowRight/></button>
  </section>;
}

function Repair({ puzzle, draft, dispatch, view }) {
  const [choosing, select] = useState(true);
  const steps = view === "kroki";
  const bench = view === "pracownia";
  const selected = puzzle.notes.find(item => item.given === draft.given);
  const patch = useRef(null);
  const report = useRef(null);
  const mark = value => {
    dispatch({ type: "mark", value });
    select(false);
  };
  useLayoutEffect(() => {
    if (!selected || choosing) return;
    patch.current.focus({ preventScroll: true });
    if (steps) window.scrollTo(0, 0);
    else if (!bench) patch.current.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [selected?.id, choosing, steps, bench]);
  useLayoutEffect(() => {
    if (!bench || !selected) return;
    // Keep the editable report in sight together with the proposed correction.
    const handle = requestAnimationFrame(() => {
      const top = report.current.getBoundingClientRect().top;
      const bottom = patch.current.getBoundingClientRect().bottom;
      if (top < 0 || bottom > window.innerHeight) {
        window.scrollTo({ top: window.scrollY + Math.max(top - 6, bottom - window.innerHeight + 6), behavior: "instant" });
      }
    });
    return () => cancelAnimationFrame(handle);
  }, [selected?.id, draft.replacement, bench]);
  const change = () => {
    select(true);
    requestAnimationFrame(() => document.querySelector(".notes button[aria-pressed=true]")?.focus());
  };

  const form = selected && (!choosing || !steps) && <div className="fix-form" ref={patch} tabIndex={-1}>
    <h2 className="page-title">Czym zastąpisz {selected.given}?</h2>
    <p>{selected.label}: <strong>{selected.value}</strong></p>
    <div className="choices" role="group" aria-label="Propozycje poprawki">
      {selected.options.map(option => <button key={option} className="chip" aria-pressed={draft.replacement === option}
        onClick={() => dispatch({ type: "replace", value: option })}>{option}</button>)}
    </div>
    <button className="do" disabled={!draft.replacement} onClick={() => dispatch({ type: "commit" })}>
      Sprawdź poprawkę <Check weight="bold"/>
    </button>
    {steps && <button className="plain" onClick={change}><ArrowLeft/>Wybierz inny kod</button>}
  </div>;
  const notes = <div className="notes" role="group" aria-label="Który kod nie pasuje?">
    {puzzle.notes.map(n => <button key={n.id} aria-pressed={draft.given === n.given} onClick={() => mark(n.given)}>
      <span>{n.label}<strong>{n.value}</strong></span>
      <b>{n.given}</b>
    </button>)}
  </div>;
  const book = <Codebook topics={puzzle.notes.map(n => n.id)} />;
  if (steps) return <>
    {choosing ? <>
      <h1 className="display">Który kod nie pasuje?</h1>
      <p className="lead">Opisy są poprawne. Jeden kod jest błędny.</p>
      {notes}
    </> : form}
    {book}
  </>;
  if (bench) return <>
    <h1 className="display">Popraw depeszę</h1>
    <p className="lead">Wybierz kod w depeszy lub w notatce. Jeden nie pasuje do opisu.</p>
    <div ref={report} className="wire" role="group" aria-label="Depesza szkoleniowa">
      {puzzle.groups.map((token, i) => {
        const used = draft.given === token;
        const value = used && draft.replacement;
        return puzzle.notes.some(n => n.given === token)
          ? <button className="token" key={i} aria-pressed={used}
              onClick={() => mark(token)}><span key={value || token}>{value || token}</span>
            </button>
          : <span key={i}>{token}</span>;
      })}
    </div>
    <div className="bench-metar">
      {form || <figure className="await-note"><img alt="" src={labArt("tropiciel")}/></figure>}
      <div>{notes}{book}</div>
    </div>
  </>;
  return <div className="spread met-spread">
    <div className="station-print">
      <img alt="" src={labArt("stacja")} width="960" height="640"/>
      <h1 className="display">Znajdź błąd</h1>
      <Bulletin groups={puzzle.groups} highlight={draft.given}/>
      {book}
    </div>
    <section>
      <h2 className="page-title">Notatka ze stacji {puzzle.station}</h2>
      <p>Opisy są poprawne. Jeden kod jest błędny.</p>
      {notes}
      {form}
    </section>
  </div>;
}

function Game({ view, state, dispatch }) {
  const { index, entries, draft, series } = state;
  const entry = entries[index];
  const root = useRef(null);
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    if (entry || index || series) root.current.focus({ preventScroll: true });
  }, [index, !!entry, series]);
  if (index === caseCount) return <div tabIndex={-1} ref={root}>
    <Summary state={state} again={() => dispatch({ type: "again" })}/>
  </div>;
  const puzzle = caseFor(caseIndex(state));
  return <div ref={root} tabIndex={-1}>
    <div className="station-progress"><strong>{puzzle.station} · trening METAR</strong>
      <span>Depesza {index + 1} z {caseCount}</span>
    </div>
    {entry ? <Result puzzle={puzzle} entry={entry} last={index === caseCount - 1} next={() => dispatch({ type: "next" })}/>
      : <Repair key={caseIndex(state)} {...{ view, puzzle, draft, dispatch }}/>}
  </div>;
}

export default function Metar({ view, game }) {
  const [state, dispatch] = useReducer(caseUpdate, 0, newCases);
  return <>
    {view === "przed" ? <Detective/> : <main className="lab met-station sheet"><Game view={view} {...(game || { state, dispatch })}/></main>}
    <aside className="references"><p>Depesze szkoleniowe, nie aktualna pogoda.</p>
      <details><summary>Źródła i ograniczenia</summary>
        <p>Ćwiczysz wybrane zapisy, nie wszystkie odmiany METAR. Wynik nie ocenia gotowości do lotu.</p>
        {references.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer">{label}</a>)}
      </details>
    </aside>
  </>;
}
