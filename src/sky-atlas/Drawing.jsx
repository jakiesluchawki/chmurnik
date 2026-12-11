import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowsClockwise, Camera, CaretDown, Check, DiceFive, PencilSimple, Stack } from "@phosphor-icons/react";
import { clouds } from "../data/clouds.js";
import { Illustration, Source, imageFor } from "./Illustration.jsx";
import { createPlate, nextPlate, plateFor, plates, readLabel, shapes } from "./plates.js";

// Small line drawings show the gestures; the finished plates are separate.
const strokes = {
  heap: "M5 22C2 15 8 11 13 13C13 3 26 3 27 12C35 9 40 20 33 23H6",
  sheet: "M5 8Q16 6 35 8M3 15H36M6 22Q20 21 33 22",
  patch: "M4 10Q7 4 11 10M15 10Q20 1 25 10M30 10Q33 5 36 10M5 21Q10 10 16 21M21 21Q29 9 35 21",
  threads: "M4 21Q11 20 16 15T30 6M10 24Q22 21 35 11M5 14Q14 10 19 5",
  humilis: "M2 19Q3 13 11 15Q19 5 25 14Q33 11 37 19H2",
  mediocris: "M4 22Q1 14 10 13Q9 9 16 9Q22 0 28 13Q38 12 35 22H4",
  congestus: "M8 24Q3 18 12 16Q8 10 16 9Q15 1 22 3Q27 4 26 10Q32 11 28 17Q35 16 33 24H8",
  calvus: "M7 24Q5 16 11 16Q5 3 19 3Q33 3 29 15Q36 16 33 24H7",
  incus: "M6 24Q5 21 12 18Q10 12 5 10L2 5Q17 2 38 5Q34 10 27 12Q26 19 34 24H6",
  cc: "M6 6h1m6 0h1m6 0h1m6 0h1m6 0h1M3 13h1m6 0h1m6 0h1m6 0h1m6 0h1M6 20h1m6 0h1m6 0h1m6 0h1m6 0h1",
  lens: "M2 14Q20 1 38 14Q20 25 2 14M8 14H32",
  sc: "M2 12Q7 23 19 13Q33 23 38 12M3 6Q10 16 20 6Q30 16 37 6M6 21Q14 26 24 20",
  cs: "M9 14A11 11 0 1 0 31 14A11 11 0 1 0 9 14M18 14A2 2 0 1 0 22 14A2 2 0 1 0 18 14",
  as: "M4 11H35M7 16H37M3 21H32M13 8Q21 0 27 8",
  ns: "M4 6H35M3 11H37M10 15L7 23M17 15L14 23M24 15L21 23M31 15L28 23",
  st: "M3 8H37M6 12H34M1 23L9 16L17 23M16 23L28 16L38 23",
  fractus: "M3 11L13 7L11 12L19 10M26 10L36 8M9 22L20 18L18 22L30 19",
  unc: "M4 20Q16 17 20 9C24 0 35 5 27 10M16 24Q22 24 28 17C35 10 39 15 34 18",
};
function Motif({ id }) {
  return <svg width="40" height="28" viewBox="0 0 40 28" aria-hidden="true" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"><path d={strokes[id] || strokes[id === "fib" ? "threads" : "patch"]} /></svg>;
}

function Toolbox({ shape, plate, set, onLabel }) {
  return <>
    <fieldset className="felt-tools">
      <legend>1. Wybierz kształt</legend>
      <div>{shapes.map(form => <button key={form.id} aria-pressed={shape === form}
        onClick={() => set(form, form.start)}>
        <Motif id={form.id} />{form.title}</button>)}</div>
    </fieldset>
    {shape ? <fieldset className="felt-tools felt-finishes">
      <legend>2. {shape.prompt}</legend>
      <div>{shape.keys.map(key => <button key={key} aria-pressed={plate.key === key}
        onClick={() => set(shape, key)}><Motif id={key} />{plateFor(key).label}</button>)}</div>
    </fieldset> : <p className="felt-copy">Zacznij od jednego z czterech kształtów. Potem zmieniaj szczegóły i zobacz, jak zmienia się niebo.</p>}
    {plate && <button className="felt-primary" onClick={onLabel}>
      <PencilSimple size={20} />Podpisz chmurę <ArrowRight size={19} />
    </button>}
  </>;
}

function Signature({ plate, challenge, onCheck }) {
  const [word, setWord] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState(false);
  const [choices] = useState(() => {
    const pair = [plate, plateFor(plate.pair)];
    return Math.random() < .5 ? pair : pair.reverse();
  });
  const input = useRef(null);
  return <form className="felt-sign" onSubmit={event => {
    event.preventDefault();
    const guess = readLabel(word, plate);
    if (!guess) {
      setError(true);
      input.current.focus();
      return;
    }
    if (!challenge || reason) onCheck(guess, reason);
  }}>
    <label htmlFor="plate-answer">Który to rodzaj chmury?</label>
    <div className="felt-answer">
      <input id="plate-answer" ref={input} value={word} autoComplete="off" spellCheck="false" maxLength="72"
        autoCapitalize="none" placeholder="Wpisz nazwę lub skrót" aria-invalid={error} aria-describedby={error ? "plate-error" : undefined}
        onChange={event => { setError(false); setWord(event.target.value); }} />
      <label className="felt-list">
        <select value="" aria-label="Wybierz nazwę z listy"
          onChange={event => { setWord(event.target.value); setError(false); }}>
          <option value="" disabled>Rodzaje chmur</option>
          {clouds.map(c => <option key={c.id} value={c.name}>{c.name} · {c.code} · {c.polish}</option>)}
        </select>
        <span aria-hidden="true">Z listy <CaretDown size={16} /></span>
      </label>
    </div>
    {error && <p id="plate-error" role="alert">Nie znam takiego podpisu. Wybierz rodzaj z listy albo popraw pisownię. To nie liczy się jako próba.</p>}
    {challenge && <fieldset className="felt-tools felt-reasons">
      <legend>Co widać na rysunku?</legend>
      <div>{choices.map(choice => <button key={choice.key} type="button" onClick={() => setReason(choice.key)}
        aria-pressed={choice.key === reason}>{choice.label}</button>)}</div>
    </fieldset>}
    <button className="felt-primary" type="submit" disabled={!word.trim() || (challenge && !reason)}>
      Sprawdź podpis <Check weight="bold" size={18} />
    </button>
  </form>;
}

function Confirmation({ plate, result, first, navigate, edit, startOver, random }) {
  const { guess, reason } = result;
  const right = guess === plate.cloud;
  const seen = !reason || reason === plate.key;
  const other = right ? plateFor(plate.pair) : plateFor(guess.id);
  return <div className="felt-result">
    <div role="status">
      <small>{right ? seen ? "Trafny podpis" : "Rodzaj pasuje, szczegół nie" : "Twój podpis: " + guess.name}</small>
      <h2>{plate.cloud.name} · {plate.cloud.code}</h2>
      <p>{plate.view}</p>
      {!seen && <p>Wskazany szczegół: {plateFor(reason).label.toLocaleLowerCase("pl")}. Tu lepiej pasuje: {plate.label.toLocaleLowerCase("pl")}.</p>}
      {!right && <p><strong>Na planszy {guess.name}:</strong> {other.view}</p>}
      <p className="felt-aside">Pełna nazwa na tej planszy: <em>{plate.name}</em>. {plate.field}</p>
      {first && first !== result && <p className="felt-aside">Pierwsza próba w zagadce: {first.guess.name}, {plateFor(first.reason).label.toLocaleLowerCase("pl")}.</p>}
    </div>
    <div className="felt-actions">
      <button className="felt-primary" onClick={reason ? random : startOver}>
        {reason ? "Następna zagadka" : "Narysuj kolejną"} <ArrowRight size={18} />
      </button>
      <button className="felt-secondary" onClick={edit}><PencilSimple size={18} />Zmień cechy</button>
    </div>
    <div className="felt-follow">
      <button className="felt-link" onClick={() => navigate("atlas/zestaw/" + plate.key + "," + other.key)}>
        <Stack size={17} />Porównaj z {other.cloud === plate.cloud ? other.name : other.cloud.name}
      </button>
      <button className="felt-link" onClick={() => navigate("atlas/compare/" + plate.cloudId)}>
        <Camera size={17} />Zdjęcia tego rodzaju
      </button>
      <Source plate={plate} />
    </div>
  </div>;
}

export function Drawing({ navigate, sketchbook, onSign, lessonHref }) {
  const [plate, setPlate] = useState(null);
  const shape = shapes.find(group => group.keys.includes(plate?.key));
  const [stage, setStage] = useState("draw");
  const [challenge, setChallenge] = useState(false);
  const [result, setResult] = useState(null);
  const { book = [], first = {} } = sketchbook || {};
  const [point, setPoint] = useState(null);
  const title = useRef(null);
  useLayoutEffect(() => {
    title.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [stage]);
  const draw = next => {
    setStage("draw"); setChallenge(false); setResult(null); setPoint(null); setPlate(next);
  };
  const sign = (p, quiz) => {
    setPlate(p); setStage("name"); setChallenge(quiz); setResult(null); setPoint(null);
  };
  const random = () => sign(nextPlate(Object.keys(first), plate?.key), true);
  const check = (guess, reason) => {
    const answer = { guess, reason, practiced: book.includes(plate) };
    onSign({
      first: challenge && !first[plate.key] ? { ...first, [plate.key]: answer } : first,
      book: answer.practiced ? book : [...book, plate],
    });
    setResult(answer);
    setStage("result");
  };
  return <main className="felt felt-drawing">
    <nav aria-label="Szkicownik">
      {lessonHref
        ? <a className="felt-link" href={lessonHref}><ArrowLeft size={17} />Wróć do lekcji</a>
        : <button className="felt-link" onClick={() => navigate("atlas")}><ArrowLeft size={17} />Atlas chmur</button>}
      {stage === "draw" ? <button className="felt-link" onClick={random}><DiceFive size={21} />Wylosuj zagadkę</button>
        : <button className="felt-link" onClick={() => draw(challenge ? null : plate)}>
          <ArrowLeft size={17} />{challenge ? "Wróć do rysowania" : "Wróć do szkicu"}</button>}
    </nav>
    <h1 ref={title} tabIndex={-1}>{stage === "draw" ? "Narysuj chmurę" : stage === "name"
      ? challenge ? "Co to za chmura?" : "Podpisz swój rysunek" : "Sprawdź szczegóły"}</h1>
    <section className="felt-canvas">
      <div className="felt-paper">
        <Illustration plate={plate} numbered={Boolean(result)} focus={point} onFocus={setPoint} />
        {stage === "draw" && plate && <button className="felt-erase" aria-label="Wyczyść niebo" onClick={() => draw(null)}>
          <ArrowsClockwise size={21} />
        </button>}
        <p className="felt-description" role="status">
          {stage === "draw" ? plate?.view || "Wybierz kształt pod niebem." : result
            ? plate.clues[point]?.text || "Wybierz punkt na rysunku, żeby zobaczyć szczegół."
            : plate.key === "lens" ? "Ten płat jest na średnim piętrze chmur."
            : plate.key === "ns" ? "Tu pada prawie bez przerwy od kilku godzin."
            : challenge && first[plate.key] ? "Powtórka. Pierwszą próbę zapamiętamy osobno."
            : challenge && book.includes(plate) ? "Zagadka po podpisaniu rysunku. Zwróć uwagę na szczegóły."
            : "Ilustracja. Szukamy rodzaju, bez nazwy gatunku."}
        </p>
      </div>
      <div className="felt-box">
        {stage === "draw" ? <Toolbox shape={shape} plate={plate}
          set={(s, key) => setPlate(createPlate(s.id, key))} onLabel={() => sign(plate, false)} />
          : stage === "name" ? <Signature key={plate.key} plate={plate} challenge={challenge} onCheck={check} />
          : <Confirmation plate={plate} result={result} first={challenge && first[plate.key]} navigate={navigate}
              edit={() => draw(plate)} startOver={() => draw(null)} random={random} />}
      </div>
    </section>
    {stage === "draw" && <>
      {book.length > 0 && <section className="felt-book">
        <h2>Podpisane w tej sesji · {book.length}/{plates.length}</h2>
        {[false, true].map(practiced => {
          const answers = Object.entries(first).filter(([, answer]) => answer.practiced === practiced);
          if (!answers.length) return null;
          const hits = answers.filter(([key, a]) => a.guess === plateFor(key).cloud && a.reason === key);
          return <p className="felt-aside" key={String(practiced)}>
            {practiced ? "Po ćwiczeniu" : "Bez wcześniejszego podpisu"}: {hits.length}/{answers.length}. Liczą się trafna nazwa i cecha w pierwszej próbie.
          </p>;
        })}
        <div>{book.map(item => <button key={item.key} onClick={() => navigate("atlas/plansza/" + item.key)}>
          <img alt="" src={imageFor(item.key)} /><span>{item.name}</span>
        </button>)}</div>
      </section>}
      <aside className="felt-note">
        <span>To {plates.length} wybranych przykładów. Każdy wybór prowadzi do istniejącej postaci chmury. W naturze jest ich więcej.</span>
        <a className="felt-source" href="https://cloudatlas.wmo.int/en/cloud-classification-summary.html"
          target="_blank" rel="noreferrer">Klasyfikacja WMO</a>
      </aside>
    </>}
  </main>;
}
