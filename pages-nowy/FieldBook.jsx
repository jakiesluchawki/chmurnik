import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { usePractice, unsavedPractice } from "../src/laboratory/metar/usePractice.js";
import { caseKey, caseUpdate, getCases, keepCases } from "../src/laboratory/metar/detective.js";
import FeltObject from "./FeltObject.jsx";
import { answeredFrames, judge, restoreJournal, revisitFrame, tripState } from "../pages-proby/teren/notes.js";
import { covers, PageTitle } from "../pages-proby/teren/Shared.jsx";
import Notebook from "../pages-proby/teren/Notebook.jsx";
import { Weather } from "../pages-proby/teren/Workshop.jsx";
import { journeys } from "./journeys.js";
import { changes, local } from "./vault.js";
import { apple, published } from "./platform.js";
import przelecz from "./art/przelecz.webp";
import miasto from "./art/miasto.webp";

export const landscapes = { ...covers, przelecz, miasto };
export const FieldBook = createContext(null);
const key = "wyprawy";

function read() {
  try { return { journal: restoreJournal(local.getItem(key), journeys), durable: true }; }
  catch { return { journal: restoreJournal(null, journeys), durable: false }; }
}

// The correction exercise has an existing book shared with the METAR station.
// Store only the expeditions and their bookmarks here.
export function useFieldBook(trip) {
  const [book, setBook] = useState(read);
  const latest = useRef(book);
  const update = useCallback(change => {
    const current = latest.current.journal;
    const journal = typeof change === "function" ? change(current) : change;
    if (journal === current) return;
    let durable = true;
    const { trips, saved, active, bench } = journal;
    try { local.setItem(key, JSON.stringify({ trips, saved, active, bench })); }
    catch { durable = false; }
    latest.current = { journal, durable };
    setBook(latest.current);
  }, []);
  useEffect(() => {
    function receive(event) {
      if ((event.key !== key && event.key !== null) || !latest.current.durable) return;
      latest.current = read();
      setBook(latest.current);
    }
    changes.add(receive);
    return () => changes.remove(receive);
  }, []);
  useEffect(() => {
    if (!trip) return;
    update(prev => prev.active === trip.id && prev.trips[trip.id] ? prev : {
      ...prev, active: trip.id, trips: { ...prev.trips, [trip.id]: prev.trips[trip.id] || tripState(trip) },
    });
  }, [trip, update]);
  return { ...book, update };
}

export function FieldReview({ navigate }) {
  const { journal, update } = useContext(FieldBook);
  const pending = answeredFrames(journal.trips, journeys).filter(row => !row.last);
  if (!pending.length) return null;
  const { trip, i, check } = pending[0];
  const answer = journal.trips[trip.id].answers[i];
  const { name, evidence } = judge(check, answer.last);
  const suggestion = name ? "Nazwa była trafna. Poszukaj cechy, która ją potwierdza." :
    evidence ? "Cecha się zgadzała. Który rodzaj chmury do niej pasuje?" :
      "Przyjrzyj się jeszcze raz kształtowi chmury. Wybierz jej nazwę i pasującą cechę.";
  return <section className="nw-retry" aria-label="Powtórki z wypraw">
    <img alt="" src={landscapes[trip.id]}/>
    <div>
      <p className="tr-kicker">Kadry do powtórki: {pending.length}</p>
      <h2 className="tr-caption">{trip.place} · kadr {i + 1}</h2>
      <p>{suggestion}</p>
      <button className="tr-link" onClick={() => {
        update(prev => revisitFrame(prev, trip, i, true));
        navigate("wyprawa/" + trip.id);
      }}>{answer.retry ? "Dokończ powtórkę" : "Powtórz kadr"} <ArrowRight size={18}/></button>
    </div>
  </section>;
}

export function Logbook({ parts, navigate, sketchbook, reading }) {
  const { journal, update, durable } = useContext(FieldBook);
  const [metar, dispatch, recorded] = usePractice(caseKey, getCases, keepCases, caseUpdate);
  const props = { journal: { ...journal, metar }, update };
  return <>
    {!recorded && <p className="tr-hint" role="status">{unsavedPractice}</p>}
    {parts[0] === "metar" ?
      <Weather parts={parts} {...props} onCase={({ type, value }) => dispatch(type, value)}/> :
      <Notebook {...props} navigate={navigate} sketchbook={sketchbook} durable={durable}
        routes={journeys} art={landscapes} integrated>
        <PageTitle title="Notes" tag={apple ? "Na tym urządzeniu" : "Zapisane w przeglądarce"}>
          <p>Tu wrócisz do swoich odpowiedzi i zakładek. {apple ? "Swoje zdjęcia i obserwacje znajdziesz w zakładce „Moje niebo”." : "Własne obserwacje nieba zapisuj w dzienniku."}{!published && " Ta wersja ma osobne miejsce na Twoje wpisy."}</p>
        </PageTitle>
        <div className="nw-journal">
          <a className="tr-row" href="#/journal">
            <FeltObject lesson="obserwacja"/>
            <span><strong>{apple ? "Moje niebo" : "Dziennik obserwacji"}</strong><small>Dodaj wpis lub wróć do zapisanych zdjęć.</small></span><ArrowRight size={22}/>
          </a>
          <a className="tr-row" href="#/learn/powtorki">
            <FeltObject art="naszywka"/>
            <span><strong>Postępy w nauce</strong>
              <small>Ukończone lekcje: {reading.completed.length}. Zobacz, co warto powtórzyć.</small></span><ArrowRight size={22}/>
          </a>
        </div>
      </Notebook>}
  </>;
}
