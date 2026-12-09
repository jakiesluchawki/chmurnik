import { useId, useState } from "react";
import { ArrowRight, ArrowsLeftRight, Notebook, Stack, Warning } from "@phosphor-icons/react";
import { fieldQuestions } from "./observer-questions.js";
import { getCloud } from "../data/clouds.js";
import { loadObservationDraft } from "../lib/storage.js";
import { genusSource, photoContrast } from "./photo-pairs.js";
import { fieldDraft, fieldFrame } from "./field-frames.js";

function Candidate({ cloud, open }) {
  const [unavailable, setUnavailable] = useState(false);
  const photo = fieldFrame(cloud);
  const description = useId();
  return <article>
    <button type="button" className="observer-specimen" onClick={() => open(cloud.id, photo.id)}
      aria-describedby={unavailable ? undefined : description}>
      <span className="sr-only">Zdjęcia i opis: </span>
      <span className="observer-print">
        {unavailable ? <span>Zdjęcie niedostępne</span> :
          <img src={import.meta.env.BASE_URL + photo.src} onError={() => setUnavailable(true)}
            alt="" />}
        <b>{cloud.code}</b>
        <ArrowRight size={26} aria-hidden="true" />
      </span>
      <span className="observer-name" lang="la">{cloud.name}</span>
      <span>{cloud.polish}</span>
    </button>
    {!unavailable && <span id={description} hidden>{photo.note}</span>}
  </article>;
}

function Reason({ result }) {
  const cloud = getCloud(result.cloudId);
  return <article>
    <h3 lang="la">{cloud.name}</h3>
    <strong>Co pasuje</strong>
    <ul>{result.matches.map(signal => <li key={signal}>{signal}</li>)}</ul>
    {result.conflicts.length > 0 && <>
      <strong>Co nie pasuje</strong>
      <ul>{result.conflicts.map(signal => <li key={signal}>{signal}</li>)}</ul>
    </>}
    <a href={genusSource(cloud.id)} target="_blank" rel="noreferrer">Atlas WMO · {cloud.name}</a>
  </article>;
}

export function ObservationResult({ answers, results, verdict, uncertain, headingRef, onOpenCloud,
  onCompareClouds, onSaveObservation, onEdit, onReset, alternate, onSwap, children }) {
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");
  const [first, second, third] = results.map(result => getCloud(result.cloudId));
  const [right, other] = alternate && third ? [third, second] : [second, third];
  const title = !first ? verdict.label : !second ? "Jeden trop do sprawdzenia"
    : verdict.level === "close" ? "Kilka podobnych tropów" : "Porównaj z niebem";
  const revisit = fieldQuestions.findIndex(q => answers[q.id] === "unknown");

  const openDraft = () => {
    const draft = loadObservationDraft();
    if (draft && JSON.stringify(draft) !== pending) {
      setError(pending ? "Szkic zmienił się w innej karcie." : "");
      setPending(JSON.stringify(draft));
      return;
    }
    if (!onSaveObservation(fieldDraft(answers, results, uncertain))) {
      setPending(null);
      setError("Nie udało się otworzyć szkicu. Sprawdź, czy masz wolne miejsce na urządzeniu, i spróbuj ponownie.");
    }
  };

  return <section className="observer-result" aria-labelledby="observer-title">
    <header>
      <span className="eyebrow">Obserwator · {fieldQuestions.length} z {fieldQuestions.length}</span>
      <h2 id="observer-title" ref={headingRef} tabIndex={-1}>{title}</h2>
      <p>{!first ? verdict.explanation : uncertain && verdict.level !== "close" ?
        verdict.explanation : "To wskazówki z Twoich odpowiedzi, nie pewne rozpoznanie."}</p>
      {!first && revisit >= 0 && <button className="button button--coral observer-again" onClick={() => onEdit(revisit)}>
        Wróć do pytania {revisit + 1} <ArrowRight size={18} aria-hidden="true" />
      </button>}
    </header>
    {first && <div className="observer-reading">
      <div className="observer-prints">
        <Candidate key={first.id} cloud={first} open={onOpenCloud} />
        {right && <Candidate key={right.id} cloud={right} open={onOpenCloud} />}
      </div>
      <div className="observer-guide">
        {other && <button className="text-button observer-swap" onClick={onSwap}>
          <ArrowsLeftRight size={18} aria-hidden="true" />
          <span>Porównaj też z <span lang="la">{other.name}</span></span>
        </button>}
        <div aria-live="polite" aria-atomic="true">
          <h3>{right ? "Co je odróżnia?" : "Na co spojrzeć?"}</h3>
          <p>{right ? photoContrast(first.id, right.id) : fieldFrame(first).diagnostic}</p>
        </div>
        <div className="observer-actions">
          {right ? <button className="button button--coral"
            onClick={() => onCompareClouds([first.id, right.id])}>
            <Stack size={20} aria-hidden="true" /> Otwórz pełne porównanie
          </button> : <button className="button button--coral" onClick={() => onOpenCloud(first.id, fieldFrame(first).id)}>
            Zdjęcia i opis w atlasie <ArrowRight size={18} aria-hidden="true" />
          </button>}
          {(pending || error) && <div className="observer-confirm" role="alert">
            <Warning size={20} aria-hidden="true" />
            <div>{error} {pending && <>Masz już szkic. <a href="#/journal">Wróć do szkicu</a> albo potwierdź jego zastąpienie.</>}</div>
          </div>}
          <button className="button button--secondary" onClick={openDraft} aria-describedby="observer-draft">
            <Notebook size={20} aria-hidden="true" />
            {pending ? "Zastąp szkic wynikiem" : "Zapisz obserwację w dzienniku"}
          </button>
          {pending && <button className="text-button" onClick={() => { setPending(null); setError(""); }}>Anuluj</button>}
          <p id="observer-draft">W dzienniku otworzy się szkic. To Ty zatwierdzasz wpis.</p>
        </div>
      </div>
    </div>}
    <div className="observer-notes">
      <details open={!first}>
        <summary>Zmień odpowiedź</summary>
        {fieldQuestions.map((question, index) => {
          const option = question.options.find(item => item.id === answers[question.id]);
          return <button key={question.id} onClick={() => onEdit(index)}>
            <b>{index + 1}</b>
            <span>{question.prompt}<strong>{option.label}</strong></span>
            <ArrowRight size={19} aria-hidden="true" />
          </button>;
        })}
      </details>
      {first && <details>
        <summary>{second ? "Skąd te propozycje?" : "Skąd ta propozycja?"}</summary>
        <p>{verdict.explanation}</p>
        {(answers.evolution === "steady" || answers.precipitation === "none") &&
          <p>W tym ćwiczeniu sam dryf chmury ani brak widocznego opadu nie zmieniają kolejności propozycji. W notatce zachowasz wszystkie odpowiedzi.</p>}
        <div className="observer-reasons">{results.map(result => <Reason key={result.cloudId} result={result} />)}</div>
      </details>}
      {first && <details>
        <summary>Fotografie i licencje</summary>
        {results.map(({ cloudId }) => {
          const photo = fieldFrame(cloudId);
          return <a key={cloudId} href={photo.page} target="_blank" rel="noreferrer">
            {getCloud(cloudId).name}: {photo.author} · {photo.license}
          </a>;
        })}
      </details>}
      <footer>
        <button className="text-button" onClick={onReset}>Nowa obserwacja</button>
        {children}
      </footer>
    </div>
  </section>;
}
