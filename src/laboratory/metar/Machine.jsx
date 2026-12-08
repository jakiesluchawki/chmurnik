import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle, Lightbulb, XCircle } from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { wmoGuide } from "./reports.js";
import { Choice } from "./ReportChoices.jsx";
import ReadingExample from "./ReadingExample.jsx";
import { usePractice } from "./usePractice.js";
import { changes, checkLine, lineCount, machineFor, readBack } from "./encoding.js";
import { fromMemory, getMachine, keepMachine, machineKey, machineLine, machineUpdate, typedCode } from "./machine.js";
import "./machine.css";

const station = "#/laboratorium/metar";
const modeName = { keys: "Z klawiszy", memory: "Z pamięci" };
const changeLabel = "Zmiana w zapisie QNH";

function Start({ series, dispatch }) {
  return <section className="machine-start">
    <img alt="" src={labArt("maszyna")} width="216" height="216" />
    <div>
      <span className="lab-kicker">Stacja METAR · meldunek {series + 1}</span>
      <h1 tabIndex={-1}>Maszyna depesz</h1>
      <p>Masz notatki o pogodzie na lotnisku. Zamień je w krótki raport METAR. Zacznij od klawiszy: w każdym rzędzie wybierz jeden.</p>
      <div className="met-actions">
        <button className="lab-primary" onClick={() => dispatch("start", "keys")}>Składam z klawiszy <ArrowRight weight="bold" /></button>
        <button className="met-quiet" onClick={() => dispatch("start", "memory")}>Piszę z pamięci <ArrowRight /></button>
      </div>
      <small>Sześć części, po punkcie za każdą poprawną bez pomocy. To ćwiczenie, niczego nie wysyłasz.</small>
    </div>
  </section>;
}

function Keys({ label, options, selected, onChange }) {
  const name = useId();
  return <div className="machine-keys">
    <span>{label}</span>
    <div role="radiogroup" aria-label={label}>
      {options.map(value => <Choice name={name} value={value} key={value}
        checked={selected === value} onChange={onChange} />)}
    </div>
  </div>;
}

function Keyboard({ book, dispatch, step, line }) {
  const { draft } = book;
  const manual = fromMemory(book);
  const description = useId();
  // Keep bad input editable without saving or grading an earlier, valid prefix.
  const [rejected, setRejected] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const invalid = manual && rejected !== null;
  const example = draft.helped && !collapsed;
  const missing = manual ? null : step.fields.find((_, i) => !draft.parts[i]);
  const action = invalid ? "Popraw wpis" : line.ready ? "Sprawdź zapis" : manual && !line.code ? "Wpisz kod"
    : missing ? "Wybierz: " + missing.label : "Wybierz zmianę ciśnienia";
  const instructions = step.id === "weather" ? "Wpisz widzialność i ewentualny opad, oddzielone spacją."
    : step.id === "sky" ? "Wpisz jedną grupę. Wyższe warstwy uzupełni maszyna."
      : step.id === "pressure" ? "Wpisz kod QNH. Poniżej porównaj go z poprzednim."
        : "Wpisz cały kod razem z literami i znakami.";
  return <form className="machine-controls" onSubmit={event => {
    event.preventDefault();
    if (line.ready && !invalid) dispatch("commit");
  }}>
    {!manual && <p className="machine-action">W każdym rzędzie wybierz jeden klawisz.</p>}
    <button className="lab-text" type="button" aria-expanded={example} onClick={() => {
      if (!draft.helped) dispatch("hint");
      setCollapsed(example);
    }}>
      <Lightbulb weight="duotone" /> {example ? "Schowaj przykład" : (manual ? "Pokaż klawisze" : "Pokaż przykład") + " · bez punktu"}
    </button>
    {example && <div className="machine-rule" role="status">
      <ReadingExample topic={step.topic} write>{step.rule}</ReadingExample>
    </div>}
    {manual ? <label className="machine-input">
      <span>Twój kod</span>
      <input type="text" value={rejected ?? draft.text} autoCapitalize="characters" autoComplete="off" autoCorrect="off"
        spellCheck="false" aria-label="Twój kod" aria-describedby={description} maxLength={64} aria-invalid={invalid}
        onChange={event => {
          const value = event.target.value;
          if (typedCode(value) === null) return setRejected(value);
          setRejected(null);
          dispatch("type", value);
        }} />
      <small id={description} role="status">{invalid ? rejected.length > 16
        ? "Wpisz tylko ten fragment depeszy, do 16 znaków."
        : "Użyj liter A–Z, cyfr, spacji, ukośnika lub łącznika." : instructions}</small>
    </label> : step.fields.map((field, i) => <Keys {...field} key={i} selected={draft.parts[i]}
      onChange={code => dispatch("part", { i, code })} />)}
    {step.change && <Keys label={changeLabel} options={changes} selected={draft.change} onChange={value => dispatch("change", value)} />}
    <button className="lab-primary" disabled={invalid || !line.ready} type="submit">
      {action} <ArrowRight weight="bold" />
    </button>
    {draft.helped && <small>Z przykładem ćwiczysz bez punktu w tej części.</small>}
  </form>;
}

function Meaning({ step, entry }) {
  const result = checkLine(step, entry);
  const text = readBack(step, entry.code);
  return <div className="machine-meaning">
    <p>Twój zapis: <strong>{entry.code}</strong>{entry.change && " · " + entry.change}.</p>
    {!result.code && <>
      <p>{text ? "Czytnik: " + text : "Czytnik nie rozpoznał tego kodu."}</p>
      <p>Do notatki pasuje: <strong>{step.code}</strong>.</p>
    </>}
    {result.code && <p>{text}</p>}
    {step.change && <p>{changeLabel}: <b>{step.change}</b>.</p>}
    <p>{step.rule}</p>
    {step.id === "pressure" && <a className="lab-text" href={wmoGuide + "#page=29"} target="_blank" rel="noopener noreferrer">
      WMO · zapis QNH (PDF) <ArrowUpRight aria-label="Otwiera się w nowej karcie" />
    </a>}
    {!!step.extra?.length && <p>Wyższe warstwy dopisane przez maszynę: <b>{step.extra.join(" ")}</b>.</p>}
  </div>;
}

function Feedback({ step, entry, dispatch, last }) {
  const { solo, right, code } = checkLine(step, entry);
  const title = solo ? "Trafnie! +1" : right ? "Trafnie z pomocą" : code ? "Kod dobry, sprawdź zmianę" : "Korekta na taśmie";
  return <section className="machine-feedback">
    <h2 tabIndex={-1}>{title}</h2>
    <Meaning step={step} entry={entry} />
    <button className="lab-primary" onClick={() => dispatch("next")}>
      {last ? "Zobacz całą depeszę" : "Następna część"} <ArrowRight weight="bold" />
    </button>
  </section>;
}

function Sheet({ station, step, index, line, checked }) {
  const code = checked ? step.code : line.code;
  return <section className="machine-sheet">
    <span className="lab-kicker">Maszyna depesz · {station} · {index + 1}/{lineCount}</span>
    <h1 tabIndex={-1}>{step.title}</h1>
    <p>{step.observation}</p>
    {!checked && <small>{step.cue}</small>}
    <div className="machine-carriage">
      <img alt="" src={labArt("maszyna")} width="216" height="216" />
      <div className="machine-paper" data-printed={checked} aria-live="polite" aria-atomic="true">
        <span>{checked ? "Poprawny zapis" : "Twój zapis"}</span>
        <b key={code}>{code || "…"}</b>
      </div>
    </div>
  </section>;
}

function Printout({ report, book, dispatch }) {
  const rows = report.steps.map((step, i) => ({ step, entry: book.entries[i], ...checkLine(step, book.entries[i]) }));
  const points = rows.filter(row => row.solo).length;
  return <section className="machine-summary">
    <div>
      <span className="lab-kicker">Meldunek {book.series + 1} · {modeName[book.mode]}</span>
      <h1 tabIndex={-1}>Gotowe! {points}/{lineCount}</h1>
      <p>Samodzielnie: {points}. Z pomocą: {rows.filter(r => r.right && !r.solo).length}. Po korekcie: {rows.filter(r => !r.right).length}.</p>
      <div className="machine-printout"><span>Depesza szkoleniowa po sprawdzeniu</span><p>{report.raw}</p></div>
      <button className="lab-primary" onClick={() => dispatch("more")}>Kolejna depesza <ArrowRight weight="bold" /></button>
    </div>
    <div className="met-log">
      <h2>Jak powstał zapis?</h2>
      {rows.map(({ step, entry, right, solo }) => <details key={step.id}>
        <summary>
          {right ? <CheckCircle weight="fill" /> : <XCircle weight="fill" data-wrong="true" />}
          <span>{step.title}<small>{solo ? "Samodzielnie" : right ? "Z pomocą" : "Po korekcie"}</small></span>
          <strong>{step.code}</strong>
        </summary>
        <p>{step.observation}</p>
        <Meaning step={step} entry={entry} />
      </details>)}
    </div>
  </section>;
}

export default function Machine({ children }) {
  const [book, dispatch, durable] = usePractice(machineKey, getMachine, keepMachine, machineUpdate);
  const report = useMemo(() => machineFor(book.series), [book.series]);
  const { series, mode, entries, index } = book;
  const step = report.steps[index];
  const entry = entries[index];
  const root = useRef(null);
  useLayoutEffect(() => {
    const heading = root.current.querySelector(entry ? ".machine-feedback h2" : "h1");
    heading?.focus({ preventScroll: true });
    if (entry) heading?.scrollIntoView({ block: "nearest", behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [series, mode, index, entry]);
  const line = step && machineLine(book, step);
  return <main className="lab lab-station met-station machine" ref={root}>
    <nav className="lab-top" aria-label="Maszyna depesz">
      <a href={station}><ArrowLeft />Stacja METAR</a>
      <a href="#/laboratorium">Laboratorium <ArrowUpRight /></a>
    </nav>
    {!durable && <p className="lab-storage" role="status">Zapis jest niedostępny. Postęp zostanie tylko do przeładowania strony.</p>}
    {!mode ? <Start series={series} dispatch={dispatch} />
      : !step ? <Printout book={book} dispatch={dispatch} report={report} />
        : <div className="machine-desk" key={index}>
          <Sheet step={step} station={report.station} line={line} index={index} checked={!!entry} />
          {entry ? <Feedback step={step} entry={entry} dispatch={dispatch} last={index === lineCount - 1} /> :
            <Keyboard step={step} book={book} line={line} dispatch={dispatch} />}
        </div>}
    {(!step || entry) && children}
  </main>;
}
