import { useState } from "react";
import { ArrowRight, ArrowCounterClockwise, BookmarkSimple, CheckCircle, Trash } from "@phosphor-icons/react";
import { assess, caseFor, caseCount } from "../../src/laboratory/metar/detective.js";
import { labArt } from "../../src/laboratory/art.js";
import { journeys, stages } from "./routes.js";
import { answeredFrames, completed, restoreJournal, revisitFrame, summarize } from "./notes.js";
import { covers, Modal, PageTitle } from "./Shared.jsx";
import { savedEntry } from "./Atlas.jsx";

export function Entry({ trip, state, openFrame, art = covers }) {
  const started = Boolean(state);
  const done = started && completed(state) === 4;
  const summary = started && summarize(trip, state);
  const link = "wyprawa/" + trip.id;
  return <article>
    <a className="tr-row" href={"#/" + link}>
      <img alt="" src={art[trip.id]}/>
      <span><strong>{trip.place}</strong>
        <small>{done ? "Za pierwszym razem: " + summary.first + " z 2" :
          started ? "Wróć do etapu: " + stages[state.stage] : trip.title}</small></span><ArrowRight size={20}/>
    </a>
    {started && summary.rows.some(r => r.seen) && <details className="tr-info">
      <summary>Moje odpowiedzi{summary.repeat.length > 0 && " · do powtórki: " + summary.repeat.length}</summary>
      {summary.rows.filter(r => r.seen).map(row => {
        const { first } = state.answers[row.i];
        return <div key={row.i}>
          <strong>Kadr {row.i + 1} · {row.last ? row.first ? "Trafnie" : "Po powtórce" : "Do powtórki"}</strong>
          <p>Pierwszy wybór: {trip.choices.find(c => c.id === first.name).name}. {row.check.reasons[first.reason]}</p>
          <div className="tr-actions">
            <button className="tr-link" onClick={() => openFrame(trip, row.i, false)}>Zobacz wyjaśnienie <ArrowRight size={17}/></button>
            <button className="tr-link" onClick={() => openFrame(trip, row.i, true)}>Powtórz <ArrowCounterClockwise size={17}/></button>
          </div>
        </div>;
      })}
    </details>}
  </article>;
}

export default function Notebook({ journal, update, navigate, durable, sketchbook,
  routes = journeys, art = covers, children, integrated = false }) {
  const [reset, ask] = useState(false);
  const { saved, trips, metar } = journal;
  const total = routes.filter(t => trips[t.id] && completed(trips[t.id]) === 4).length;
  const frames = answeredFrames(trips, routes);
  const pending = frames.filter(row => !row.last);
  const next = pending[0];
  function openFrame(trip, index, retry) {
    update(prev => revisitFrame(prev, trip, index, retry));
    navigate("wyprawa/" + trip.id);
  }
  const series = metar.entries.map((entry, i) => assess(caseFor(metar.series * caseCount + i), entry));
  const content = saved.length || Object.keys(trips).length || journal.bench ||
    (!integrated && (metar.series || metar.draft.given || series.length));
  return <>
    {children || <PageTitle title="Notes" tag="Twoje obserwacje">
      <p>{durable ? "Wyprawy, zakładki i bieżąca korekta METAR zostają w tej karcie do jej zamknięcia." : "Pamięć karty jest niedostępna. Postępy znikną po odświeżeniu."} Nic nie trafia do dziennika w aplikacji.</p>
    </PageTitle>}
    <div className="tr-book">
      <section>
        <h2 className="tr-sub">Wyprawy <small><CheckCircle size={20}/> {total} z {routes.length}</small></h2>
        {frames.length > 0 && <div className="tr-finding tr-totals">
          <p>Za pierwszym razem: <strong>{frames.filter(row => row.first).length} z {frames.length}.</strong>{" "}
            {next ? "Do powtórki: " + pending.length + "." :
              total === routes.length ? "Wszystkie kadry rozpoznane." : "Nie ma zaległych powtórek."}</p>
          {next && <button className="tr-link" onClick={() => openFrame(next.trip, next.i, true)}>
            <ArrowCounterClockwise size={19}/>Powtórz: {next.trip.place}, kadr {next.i + 1}
          </button>}
        </div>}
        {routes.map(trip => <Entry key={trip.id} trip={trip} state={trips[trip.id]} openFrame={openFrame} art={art}/>)}
        <h2 className="tr-sub">Stacja METAR</h2>
        <a className="tr-row" href="#/metar/korekta">
          <img alt="" src={labArt("stacja")}/>
          <span><strong>Korekta depesz</strong>
            <small>{series.length ? "Sprawdzone: " + series.length + " z " + caseCount + ". Trafne poprawki: " + series.filter(r => r.fixed).length + "."
              : metar.draft.given ? "Wróć do pierwszej poprawki." : "Znajdź i popraw błąd w trzech depeszach."}</small>
          </span><ArrowRight size={20}/>
        </a>
      </section>
      <section>
        <h2 className="tr-sub">Zakładki <small><BookmarkSimple size={20}/> {saved.length}</small></h2>
        {saved.length === 0 && <div className="tr-empty">
          <img src={labArt("notes")} alt=""/>
          <p>Wybierz „Do notesu” przy ilustracji lub haśle WMO. Wrócisz stąd prosto do wybranego przykładu.</p>
          <a className="tr-link" href="#/atlas/spis">Przejrzyj atlas <ArrowRight size={18}/></a>
        </div>}
        {saved.map(key => {
          const entry = savedEntry(key);
          return <div className="tr-bookmark" key={key}>
            <a className="tr-row" href={"#/atlas/" + key + (integrated && key.startsWith("encyclopedia/") ? "/pokaz" : "")}>{entry.image}<span><strong>{entry.title}</strong><small>{entry.caption}</small></span></a>
            <button className="tr-icon" aria-label={"Usuń zakładkę: " + entry.title}
              onClick={() => update(prev => ({ ...prev, saved: toggleSaved(prev.saved, key) }))}>
              <BookmarkSimple weight="fill" size={22}/>
            </button>
          </div>;
        })}
        {sketchbook.book.length > 0 && <>
          <h2 className="tr-sub">Szkice</h2>
          <a href="#/atlas/rysuj" className="tr-link">Otwórz szkicownik · {sketchbook.book.length} <ArrowRight size={16}/></a>
          <p className="tr-hint">{integrated && sketchbook.savedInTab !== false
            ? "Podpisane rysunki zostają w tej karcie do jej zamknięcia."
            : "Szkice są dostępne do odświeżenia strony."}</p>
        </>}
      </section>
    </div>
    {!!content && <button className="tr-link tr-reset" onClick={() => ask(true)}><Trash size={18}/>Wyczyść notes</button>}
    {reset && <Modal title="Wyczyścić notes?" close={() => ask(false)}>
      <div className="tr-confirm">
        <p>{integrated
          ? "Usuniesz zakładki i wyniki wypraw w tej wersji. Wpisy w dzienniku, kurs i gry METAR pozostaną bez zmian."
          : "Usuniesz z tej makiety zakładki, wyniki wypraw i korektę depesz. Dane w Chmurniku 1.6 pozostaną bez zmian."}</p>
        <div className="tr-actions">
          <button className="tr-btn" onClick={() => ask(false)}>Anuluj</button>
          <button className="tr-link" onClick={() => { update(restoreJournal(null, routes)); ask(false); }}>Wyczyść notes</button>
        </div>
      </div>
    </Modal>}
  </>;
}
