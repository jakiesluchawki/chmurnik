import React, { useEffect, useRef, useState } from "react";
import { saveObservation } from "../lib/observation-store.js";
import { observationFromRecognition } from "../lib/observations.js";
import { noteText, secondsToWait, timeLeft } from "./practice.js";
import { Heading, Forward, trialPath } from "./Elements.jsx";

function Interval({ start, finish }) {
  const [seconds, setSeconds] = useState(() => timeLeft(start, Date.now()));
  useEffect(() => {
    // Background tabs throttle intervals. Recompute from the first look, never count ticks.
    const update = () => {
      const remaining = timeLeft(start, Date.now());
      setSeconds(remaining);
      if (!remaining) clearInterval(timer);
    };
    const timer = setInterval(update, 1000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [start]);

  return <>
    <div className="sky-watch" role="timer" aria-label="Do drugiego spojrzenia" aria-live="off">
      <strong>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</strong>
      <progress value={secondsToWait - seconds} max={secondsToWait} aria-label="Czas obserwacji" />
    </div>
    <p role="status">{seconds ? "Możesz odłożyć telefon. Kiedy wrócisz, spójrz na to samo miejsce." : "Minęło 90 sekund. Spójrz w to samo miejsce."}</p>
    <Forward onClick={finish}>{seconds ? "Drugie spojrzenie bez czekania" : "Spójrz po raz drugi"}</Forward>
  </>;
}

export function WindowPractice({ cover, navigate }) {
  const [step, setStep] = useState("first");
  const [first, setFirst] = useState("");
  const [second, setSecond] = useState("");
  const [started, setStarted] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const draft = useRef(null);
  const evidence = noteText(first, second, elapsed);

  function compare() {
    setElapsed(secondsToWait - timeLeft(started, Date.now()));
    setStep("second");
  }

  async function save() {
    if (!evidence || saved || busy) return;
    setError(false);
    setBusy(true);
    try {
      draft.current ??= observationFromRecognition(null, new Date(started));
      await saveObservation({ ...draft.current, evidence });
      setSaved(draft.current.id);
      setStep("saved");
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const titles = {
    first: "Wybierz kawałek nieba",
    wait: "Daj niebu chwilę",
    second: "Co się zmieniło?",
    saved: "Oba spojrzenia w jednym wpisie",
  };
  return <>
    <Heading label={step === "saved" ? "Dziennik" : step === "second" ? "Drugie spojrzenie" : "Pierwsze spojrzenie"} step={step}>
      {titles[step]}
    </Heading>
    <div className="sky-stage">
      <figure className="sky-window">
        <img src={cover} width="1536" height="1024" alt="" />
        {step !== "first" && <figcaption>{saved ? evidence : first}</figcaption>}
      </figure>
      <section className="sky-action">
        {step === "first" && <>
          <label htmlFor="sky-first">Spójrz ponad dach albo drzewo. Co teraz widzisz? Nie musisz znać nazwy chmury.</label>
          <textarea id="sky-first" maxLength={700} rows={3} value={first} onChange={event => setFirst(event.target.value)}
            placeholder="Np. Nad kominem jest wąska przerwa w chmurach." />
          <Forward disabled={!first.trim()} onClick={() => {
            setStarted(Date.now());
            setStep("wait");
          }}>Zacznij obserwację</Forward>
          <small>Na razie to tylko szkic. Po wyjściu z ćwiczenia zniknie.</small>
          {!first && <a className="sky-text" href={trialPath + "/kadr"}>Nie widzę teraz nieba. Wybieram zdjęcie</a>}
        </>}
        {step === "wait" && <>
          <Interval start={started} finish={compare} />
          <button className="sky-text" onClick={() => setStep("first")}>Popraw pierwszą notatkę i zacznij od nowa</button>
        </>}
        {step === "second" && <>
          <label htmlFor="sky-second">Co widzisz teraz nad tym samym punktem?</label>
          <textarea id="sky-second" rows={3} maxLength={700} disabled={busy} value={second}
            onChange={event => setSecond(event.target.value)}
            placeholder="Np. Przerwa przesunęła się nad drzewo." />
          <button type="button" className="sky-text" disabled={busy || (!!second.trim() && second !== "Nie widzę zmiany.")}
            onClick={() => setSecond(second.trim() ? "" : "Nie widzę zmiany.")}>
            {second === "Nie widzę zmiany." ? "Cofnij „Nie widzę zmiany”" : "Nie widzę zmiany"}
          </button>
          <Forward disabled={busy || !evidence} onClick={save}>{busy ? "Zapisuję…" : "Zapisz w Dzienniku"}</Forward>
          <small>Zapiszesz obie notatki tylko w tej przeglądarce na GitHub Pages. Wpis nie pojawi się na chmurnik.cloud ani w aplikacji.</small>
          {error && <p role="alert">Nie udało się zapisać. Obie notatki są nadal tutaj. Sprawdź wolne miejsce lub skopiuj tekst przed wyjściem.</p>}
          {!busy && <a className="sky-text" href={trialPath}>Zakończ bez zapisu</a>}
        </>}
        {saved && <>
          <p>Wróć tu o innej porze. W Dzienniku możesz zestawić dwie obserwacje tego samego fragmentu nieba.</p>
          <Forward onClick={() => navigate("journal/" + encodeURIComponent(saved))}>Otwórz swój wpis</Forward>
          <a className="sky-text" href={trialPath + "/deszcz"}>Przejdź do zagadki o deszczu</a>
          <a className="sky-text" href="#/learn/obserwacja">Lekcja 01 · Obserwacja</a>
        </>}
      </section>
    </div>
  </>;
}
