import { useId, useLayoutEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle, EnvelopeSimple, XCircle } from "@phosphor-icons/react";
import { labArt } from "../art.js";
import {
  assess, caseCount, caseFor, caseIndex, caseKey, caseUpdate, getCases, keepCases,
} from "./detective.js";
import { usePractice } from "./usePractice.js";
import ReportChoices, { Choice } from "./ReportChoices.jsx";
import Codebook from "./Codebook.jsx";
import "./detective.css";

const stationHref = "#/laboratorium/metar";

function NotePaper({ puzzle, children }) {
  return <div className="det-paper">
    <div>Notatka ze stacji {puzzle.station}</div>
    <img src={labArt("tropiciel")} width="104" height="104" alt="" />
    {children}
  </div>;
}

function CaseBoard({ puzzle, draft, dispatch }) {
  const name = useId();
  const selected = puzzle.notes.find(note => note.given === draft.given);
  const panel = useRef(null);
  const usingKeys = useRef(false);
  useLayoutEffect(() => {
    if (selected && !usingKeys.current) {
      panel.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }, [draft.given]);
  function mark(token, keyboard) {
    usingKeys.current = keyboard;
    dispatch("mark", token);
  }
  return <section className="det-board" aria-label="Raport do poprawienia">
    <p className="met-step"><b>1</b>Który kod nie pasuje do opisu?</p>
    <NotePaper puzzle={puzzle}>
      <section className="det-pairs" role="radiogroup" aria-label="Który kod nie pasuje?">
        {puzzle.notes.map(note => <Choice key={note.id} name={name} value={note.given} describedBy={name + note.id}
          checked={draft.given === note.given} onChange={mark}>
          <span id={name + note.id}>{note.label} <strong>{note.value}</strong></span>
          <b>{note.given}</b>
        </Choice>)}
      </section>
    </NotePaper>
    {selected && <div ref={panel} className="det-patch" key={selected.id}>
      <p role="status" className="met-step"><b>2</b><span>Czym zastąpisz <strong>{selected.given}</strong>?</span></p>
      <p>{selected.label}: <strong>{selected.value}</strong></p>
      <ReportChoices label="Propozycje poprawki" codes={selected.options} selected={draft.replacement}
        onChange={option => dispatch("replace", option)} />
      <button className="lab-primary" disabled={!draft.replacement} onClick={() => dispatch("commit")}>
        Sprawdź poprawkę <ArrowRight /></button>
    </div>}
  </section>;
}

function CaseResult({ puzzle, entry, last, dispatch }) {
  const { found, fixed } = assess(puzzle, entry);
  const { fault, explanation } = puzzle;
  return <section className="met-result" data-ok={fixed}>
    <h2 tabIndex={-1}>{fixed ? "Depesza poprawiona!" : found ? "Błąd znaleziony, ale poprawka nietrafiona" : "Wybrany kod był poprawny"}</h2>
    <div className="met-solution"><strong>{fault.given}</strong><ArrowRight weight="bold" /><strong>{fault.answer}</strong></div>
    <p><strong>{fault.label}: {fault.value}.</strong> {explanation}</p>
    {!fixed && <small>Twój wybór: {entry.given} → {entry.replacement}.</small>}
    <details className="det-full">
      <summary>Cały raport po poprawce</summary>
      <p>{puzzle.groups.map(code => code === fault.given ? fault.answer : code).join(" ")}</p>
    </details>
    <button className="lab-primary" onClick={() => dispatch("next")}>
      {last ? "Zobacz wynik" : "Otwórz kolejną depeszę"} <ArrowRight /></button>
  </section>;
}

function CaseSummary({ state, dispatch }) {
  const rows = state.entries.map((entry, i) => {
    const puzzle = caseFor(state.series * caseCount + i);
    return { ...puzzle, entry, ...assess(puzzle, entry) };
  });
  const corrected = rows.filter(row => row.fixed).length;
  return <section className="met-summary det-summary">
    <div>
      <img src={labArt("tropiciel")} width="140" height="140" alt="" />
      <span className="lab-kicker">Znajdź błąd · seria {state.series + 1}</span>
      <h1 tabIndex={-1}>{corrected === caseCount ? "Wszystko się zgadza!" : "Koniec serii"}</h1>
      <div className="det-score">
        <p>Wykryte błędy <strong>{rows.filter(row => row.found).length}/{caseCount}</strong></p>
        <p>Trafne poprawki <strong>{corrected}/{caseCount}</strong></p>
      </div>
      <div className="met-actions">
        <button className="lab-primary" onClick={() => dispatch("again")}>Nowe trzy depesze <ArrowRight /></button>
        <a className="lab-text" href={stationHref}>Wróć na stację</a>
      </div>
    </div>
    <div className="met-log">
      <h2>Karta poprawek</h2>
      {rows.map(({ station, entry, fault, found, fixed, explanation }) =>
        <details key={station}>
          <summary>
            {fixed ? <CheckCircle weight="fill" /> : <XCircle weight="fill" data-wrong="true" />}
            <span>{station}<small>{fixed ? "Poprawiono" : found ? "Tylko wykryto" : "Do powtórki"}</small></span>
            <strong>{fault.answer}</strong>
          </summary>
          <p>W depeszy: {fault.given}. Twój wybór: {entry.given} → {entry.replacement}.</p>
          <p>{fault.label}: {fault.value}. {explanation}</p>
        </details>)}
    </div>
  </section>;
}

export default function Detective({ children }) {
  const [state, dispatch, durable] = usePractice(caseKey, getCases, keepCases, caseUpdate);
  const { index, entries, draft } = state;
  const entry = entries[index];
  const root = useRef(null);
  const finished = index === caseCount;
  const current = caseIndex(state);
  const puzzle = !finished && caseFor(current);
  useLayoutEffect(() => {
    root.current.querySelector(entry ? ".met-result h2" : "h1")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [index, !!entry]);
  return <main className="lab lab-station met-station det-station" ref={root}>
    <nav className="lab-top" aria-label="Znajdź błąd">
      <a href={stationHref}><ArrowLeft />Stacja METAR</a>
      <a href="#/laboratorium">Laboratorium <ArrowUpRight /></a>
    </nav>
    {!durable && <p className="lab-storage" role="status">Nie można zapisać wyniku. Postęp zostanie tylko do przeładowania strony.</p>}
    {finished ? <CaseSummary state={state} dispatch={dispatch} /> : <>
      <div className="met-progress">
        <span>Depesza {index + 1}/{caseCount}</span>
        <div className="det-stamps" aria-hidden="true">
          {Array.from({ length: caseCount }, (_, i) => entries[i]
            ? assess(caseFor(state.series * caseCount + i), entries[i]).fixed
              ? <CheckCircle key={i} weight="fill" /> : <XCircle key={i} weight="fill" />
            : <EnvelopeSimple key={i} weight={i === index ? "fill" : "regular"} />)}
        </div>
      </div>
      <div className="met-layout" key={current}>
        <section className="det-note">
          <h1 tabIndex={-1}>Znajdź błąd</h1>
          {!entry ? <>
            <p>Opisy są poprawne. Jeden kod jest błędny.</p>
            <Codebook topics={puzzle.notes.map(note => note.id)} />
          </> : <NotePaper puzzle={puzzle}>
            <dl>{puzzle.notes.map(note => <div key={note.id} data-focus={note.id === puzzle.fault.id}>
              <dt>{note.label}</dt><dd>{note.value}</dd>
            </div>)}</dl>
          </NotePaper>}
        </section>
        {entry ? <CaseResult puzzle={puzzle} entry={entry} last={index === caseCount - 1} dispatch={dispatch} />
          : <CaseBoard puzzle={puzzle} draft={draft} dispatch={dispatch} />}
      </div>
    </>}
    {children}
  </main>;
}
