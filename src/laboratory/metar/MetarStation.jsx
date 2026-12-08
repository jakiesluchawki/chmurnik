import { useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ArrowCounterClockwise, BookOpen, CheckCircle, Lightbulb,
  XCircle, Compass, Cloud,
} from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { reportFor, skillNames, skills, readout, references, readingParts, contrast } from "./reports.js";
import { getBook, keepBook, dutyUpdate, dutyKey, canReviewFullDuty, progressBySkill, resultFor, retrySkills, score } from "./duty.js";
import Instrument, { symbols } from "./Instruments.jsx";
import ReportChoices from "./ReportChoices.jsx";
import { usePractice } from "./usePractice.js";
import "./station.css";
import Detective from "./Detective.jsx";
import Handover, { HandoverLink } from "./Handover.jsx";
import StampGame from "./StampGame.jsx";
import Ceiling from "./Ceiling.jsx";
import SideGames from "./SideGames.jsx";
import Daily, { DailyInvite } from "./Daily.jsx";
import Machine from "./Machine.jsx";

const ongoing = run => run && run.index < run.order.length;
const destinations = {
  teren: ["#/practice/metar", "Czytnik depesz"], warstwy: ["#/layers/metar", "METAR i TAF"],
};

function Methods({ game }) {
  return <details className="met-method">
    <summary>Jak powstają depesze? Źródła i ograniczenia</summary>
    <p>To przykłady szkoleniowe, nie aktualna pogoda. {game === "machine"
      ? "Kodujesz sześć części fikcyjnej obserwacji. Maszyna dostarcza identyfikator stacji i ewentualne wyższe warstwy chmur. Wydruk pokazuje poprawną wersję, ocena dotyczy Twojej pierwszej próby."
      : game === "daily"
      ? "Porównujesz skrócone fragmenty dwóch fikcyjnych depesz. Przy pytaniu o pułap pokazujemy wszystkie zgłoszone warstwy chmur. Daty w parze dotyczą tego samego miesiąca."
      : game === "stamps"
      ? "Do 30 przygotowanych depesz dobieramy po trzy różne notatki. Oceniaj je tylko na podstawie podanego zapisu."
      : "Na dyżurze łączymy przygotowane układy chmur, widzialności i temperatury z różnymi grupami wiatru, czasu i QNH."}
      {" "}Używamy metrów, węzłów i wysokości w stopach nad lotniskiem.</p>
    <p>Ćwiczysz wybrane zapisy, nie wszystkie odmiany METAR. Tarcze i widok lotniska to ilustracje,
      nie symulator widoczności ani przyrządy do lotu. Wynik nie ocenia gotowości do lotu.</p>
    <p>Na klawiaturze przechodź między polami klawiszem Tab. Strzałki zmieniają wybór,
      a spacja zaznacza bieżącą odpowiedź. Wynik liczy się dopiero po sprawdzeniu.</p>
    <p>Postęp jest zapisany tylko w tej przeglądarce. Nie wysyłamy wyników ani nie pobieramy danych pogodowych.</p>
    {references.map(([label, href]) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">
      {label} <ArrowUpRight aria-label="Otwiera się w nowej karcie" /></a>)}
  </details>;
}

function ProgressCard({ book }) {
  const rows = progressBySkill(book);
  if (!rows.length) return null;
  const label = row => row.solo ? "Trafnie" : !row.right ? "Błąd" : "Z pomocą";
  return <details className="met-history">
    <summary>Porównaj pierwszy i ostatni dyżur</summary>
    <table>
      <caption>Tylko pełne dyżury solo, bez krótkich powtórek.</caption>
      <thead><tr><th scope="col">Odczyt</th><th scope="col">Pierwszy</th><th scope="col">Ostatni</th></tr></thead>
      <tbody>{rows.map(({ id, first, last }) => <tr key={id}>
        <th scope="row">{skillNames[id]}</th>
        <td data-correct={first.solo}>{label(first)}</td>
        <td data-correct={last.solo}>{label(last)}</td>
      </tr>)}</tbody>
      <tfoot><tr><th scope="row">Bez pomocy</th><td>{score(book.first)}/7</td><td>{score(book.last)}/7</td></tr></tfoot>
    </table>
  </details>;
}

function Lobby({ book, dispatch, today }) {
  const { guide, solo, best } = book;
  const waiting = ongoing(solo);
  const retry = solo && !waiting && retrySkills(solo).length;
  return <>
    <div className="met-lobby">
      <div className="met-art">
        <img src={labArt("stacja")} width="1160" height="652" alt="" />
        {best === skills.length && <img className="met-award" src={labArt("naszywka")} alt="Zdobyta naszywka obserwatora" />}
      </div>
      <div className="met-welcome">
        <span className="lab-kicker">Trening METAR · 7 odczytów</span>
        <h1 tabIndex={-1}>Dyżur na lotnisku</h1>
        <p>METAR to meldunek o pogodzie na lotnisku. Ustaw przyrządy i wskaż w depeszy, skąd znasz każdy odczyt.</p>
        <div className="met-actions">
          <button className={waiting || guide && !ongoing(guide) ? "met-quiet" : "lab-primary"}
            onClick={() => dispatch("start", "guide")}>
            <BookOpen weight="bold" />{guide?.repair?.open ? "Korekta z przewodnikiem" : ongoing(guide) ? "Wróć do przewodnika"
              : guide ? "Powtórz z przewodnikiem" : "Zacznij z przewodnikiem"}
          </button>
          <button className={waiting || guide && !ongoing(guide) ? "lab-primary" : "met-quiet"}
            onClick={() => dispatch("start", "solo")}>
            {waiting ? (solo.repair?.open ? "Wróć do korekty" : solo.correction ? "Wznów powtórkę" : "Wznów dyżur")
              + " · " + (solo.index + 1) + "/" + solo.order.length
              : solo ? "Nowy samodzielny dyżur" : "Spróbuj samodzielnie"} <ArrowRight weight="bold" />
          </button>
          {retry > 0 && <button className="lab-text" onClick={() => dispatch("retry")}>
            <ArrowCounterClockwise /> Powtórz trudniejsze odczyty ({retry})</button>}
        </div>
        <small>{best === null ? "Za 7 trafnych par bez podpowiedzi w samodzielnym dyżurze zdobędziesz naszywkę." :
          "Najlepszy samodzielny dyżur: " + best + "/7. " + (best === skills.length ? "Naszywka zdobyta!" : "Naszywka czeka za 7/7.")}</small>
        {((solo && !waiting) || (guide && !ongoing(guide))) && <div className="lab-inline met-recap">
          {solo && !waiting && <button className="lab-text" onClick={() => dispatch("recap", "solo")}>
            {solo.correction ? "Wynik powtórki" : "Karta dyżuru i dogrywka"} <ArrowRight /></button>}
          {canReviewFullDuty(book) && <button className="lab-text" onClick={() => dispatch("recap", "last")}>
            Karta pełnego dyżuru i dogrywka <ArrowRight /></button>}
          {guide && !ongoing(guide) && <button className="lab-text" onClick={() => dispatch("recap", "guide")}>
            Karta przewodnika <ArrowRight /></button>}
        </div>}
        <ProgressCard book={book} />
      </div>
    </div>
    <DailyInvite key={today} today={today} />
    <SideGames />
    <div className="met-more">
      <div><h2>Chcesz poćwiczyć po swojemu?</h2>
        <p>Rozłóż na części własny meldunek albo porównaj raporty z trzech stacji.</p></div>
      <div><a className="lab-text" href="#/practice/metar">Czytnik METAR i TAF <ArrowRight /></a>
        <a className="lab-text" href="#/layers/metar">Pytania i sprint <ArrowRight /></a></div>
    </div>
    <Methods />
  </>;
}

function Milestones({ run, rows }) {
  return <ol className="met-stages" aria-label="Etapy dyżuru">
    {run.order.map((id, i) => {
      const row = rows[i];
      const Icon = symbols[id];
      const status = !row ? "pending" : !row.right ? "retry" : row.helped ? "hint" : "done";
      return <li key={id} data-result={status} aria-current={i === run.index ? "step" : undefined}
        aria-label={skillNames[id] + (row ? !row.right ? ": do powtórki" : row.helped ? ": z pomocą" : ": poprawnie" : "")}>
        <Icon aria-hidden="true" weight="duotone" />
        {row && (row.right ? <CheckCircle weight="fill" /> : <XCircle weight="fill" />)}
      </li>;
    })}
  </ol>;
}

function Repair({ row, report, repair, dispatch, last }) {
  const { value, token } = repair;
  const { skill, question } = row;
  const reading = value === question.value;
  const evidence = token === question.token;
  const fixed = reading && evidence;
  const tip = !fixed && value !== null && contrast({ skill, question, value, token }, report);
  return <div className="met-layout met-repair">
    <section className="met-task">
      <h1 tabIndex={-1}>{question.prompt}</h1>
      <p>{row.reading ? "Odczyt był dobry. Znajdź w depeszy jego źródło."
        : row.evidence ? "Fragment był dobry. Dopasuj do niego ustawienie przyrządu."
          : "Popraw ustawienie przyrządu i wskaż pasujący fragment."}</p>
      {row.reading ? <div className="met-solution"><CheckCircle weight="fill" />
        <strong>{readout(skill, question.value)}</strong></div> :
        <Instrument skill={skill} value={value} onChange={setting => dispatch("repair-read", setting)} />}
    </section>
    <section className="met-board" aria-label="Korekta z pomocą">
      {row.evidence ? <div className="met-solution"><CheckCircle weight="fill" />
        <strong>{question.token}</strong></div> :
        <ReportChoices label="Popraw fragment depeszy" codes={report.groups} selected={token}
          onChange={code => dispatch("repair-mark", code)} />}
      <p role="status" data-correct={fixed}>
        {fixed ? <><CheckCircle weight="fill" /> Teraz się zgadza: {question.token} to {readout(skill, question.value)}.</>
          : tip || (!reading ? "Ustaw " + readout(skill, question.value) + "." : "Sprawdź jeszcze, gdzie jest ten odczyt.")}
      </p>
      <small>Ćwiczenie z pomocą. Wynik pierwszej próby zostaje bez zmian.</small>
      {fixed && <button className="lab-primary" onClick={() => dispatch("next")}>
        {last ? "Zakończ dyżur" : "Następny przyrząd"} <ArrowRight weight="bold" />
      </button>}
      <button className="lab-text" onClick={() => dispatch("explain")}><ArrowLeft /> Wróć do wyjaśnienia</button>
    </section>
  </div>;
}

function Feedback({ row, report, last, dispatch, repair }) {
  const { skill, question, reading, evidence, right, value, token, helped } = row;
  const [prefix, focus, suffix] = readingParts(skill, question);
  const note = contrast(row, report);
  return <div className="met-result" data-ok={right}>
    <h2 tabIndex={-1}>{right ? "Odczyt i fragment się zgadzają" : reading ? "Odczyt dobry, sprawdź fragment" :
      evidence ? "Dobry fragment, popraw odczyt" : "Prześledźmy ten zapis"}</h2>
    <div className="met-solution"><strong>{prefix}<mark>{focus}</mark>{suffix}</strong><ArrowRight weight="bold" />
      <strong>{readout(skill, question.value)}</strong></div>
    {note && <p className="met-contrast">{note}</p>}
    <p>{question.why}</p>
    {!right && <small>Twój wybór: {token} · {readout(skill, value)}</small>}
    {helped && <small>Próba z podpowiedzią.</small>}
    {!right && <button className="met-quiet" onClick={() => dispatch("repair")}>
      <ArrowCounterClockwise />
      {repair ? "Wróć do korekty" : reading ? "Popraw fragment depeszy"
        : evidence ? "Popraw odczyt na przyrządzie" : "Popraw odczyt i fragment"}
    </button>}
    <button className="lab-primary" onClick={() => dispatch("next")}>
      {last ? "Zakończ dyżur" : "Następny przyrząd"} <ArrowRight weight="bold" />
    </button>
    {!reading && skill === "direction" && <a className="lab-text" href="#/layers/wind">
      <Compass /> Porównaj „skąd” i „dokąd” na innym przykładzie
    </a>}
    {skill === "sky" && <a className="lab-text" href="#/laboratorium/metar/pulap">
      <Cloud /> Zobacz, co zmienia jedna ósma nieba
    </a>}
  </div>;
}

function Round({ run, dispatch }) {
  const { number, order, index, draft, correction } = run;
  const report = useMemo(() => reportFor(number, run.deck), [number, run.deck]);
  const rows = resultFor(run, report);
  const skill = order[index];
  const row = rows[index];
  const task = report.question[skill];
  const guide = number === 0;
  const ready = draft.token !== null && draft.value !== null;
  const [hint, setHint] = useState(false);
  const repairing = run.repair?.open;
  const round = useRef(null);
  useLayoutEffect(() => {
    if (!row) return;
    round.current.querySelector(repairing ? "h1" : ".met-result h2")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [repairing, Boolean(row)]);
  const last = index === order.length - 1;
  return <div className="met-round" ref={round}>
    <div className="met-progress">
      <span>{guide ? "Przewodnik" : correction ? "Powtórka" : "Solo"} · {index + 1}/{order.length}</span>
      <Milestones run={run} rows={rows} />
    </div>
    {repairing && row && !row.right ? <Repair row={row} report={report} last={last}
      repair={run.repair} dispatch={dispatch} /> : <div className="met-layout">
      <section className="met-task">
        <h1 tabIndex={-1}>{task.prompt}</h1>
        {!row && <>
          <p>{task.cue}</p>
          <Instrument skill={skill} value={draft.value} onChange={value => dispatch("read", value)} />
        </>}
        {row && <Feedback row={row} report={report} dispatch={dispatch} last={last} repair={run.repair} />}
      </section>
      <section className="met-board" aria-label="Depesza szkoleniowa">
        <div className="met-prompt"><span>METAR · przykład szkoleniowy</span>
          {!guide && !row && <button aria-expanded={hint} className="lab-text" onClick={() => {
            if (!hint) dispatch("hint");
            setHint(!hint);
          }}><Lightbulb weight="duotone" />{hint ? "Schowaj" : "Podpowiedź"}</button>}
        </div>
        {!row && <p>Który fragment to potwierdza?</p>}
        {row ? <div className="met-tokens" role="group" aria-label="Grupy kodu METAR">
          {report.groups.map(token => <span key={token} data-correct={token === task.token}
            data-wrong={!row.evidence && token === row.token}>{token}</span>)}
        </div> : <ReportChoices label="Grupy kodu METAR" codes={report.groups} selected={draft.token}
          onChange={token => dispatch("mark", token)} />}
        {!row && <>
          <button className="lab-primary" disabled={!ready} onClick={() => dispatch("commit")}>
            {ready ? "Sprawdź parę" : draft.value === null && draft.token === null ? "Ustaw przyrząd i wskaż kod"
              : draft.token === null ? "Wskaż jeszcze fragment" : "Ustaw jeszcze przyrząd"}
            {ready && <ArrowRight weight="bold" />}
          </button>
          {(guide || hint) && <div className="met-tip"><Lightbulb weight="duotone" /><p>{task.hint}</p></div>}
          {!guide && <small>{draft.helped ? "Ten odczyt zapiszemy jako próbę z podpowiedzią."
            : "Podpowiedź wyłącza tylko ten odczyt z wyniku samodzielnego."}</small>}
        </>}
      </section>
    </div>}
    {row && <Methods />}
  </div>;
}

function Summary({ run, book, dispatch }) {
  const rows = resultFor(run);
  const guide = !run.number;
  const earned = !run.correction && score(run) === skills.length;
  const reviewing = book.active === "last";
  const next = reviewing ? [] : retrySkills(run);
  return <section className="met-summary">
    <div>
      {earned && <img className="met-award" src={labArt("naszywka")} alt="Naszywka obserwatora" />}
      <span className="lab-kicker">{guide ? "Z przewodnikiem" : run.correction ? "Powtórka na nowym przykładzie" : "Samodzielny dyżur"}</span>
      <h1 tabIndex={-1}>{reviewing ? "Ostatni pełny dyżur" : earned ? "Naszywka zdobyta!" : run.correction ? "Koniec powtórki" : "Koniec dyżuru"}</h1>
      <p>{guide ? "Trafne pary z przewodnikiem: " + rows.filter(row => row.right).length : "Trafne pary bez podpowiedzi: " + score(run)} z {rows.length}.</p>
      {!guide && <p>{rows.filter(row => row.helped).length > 0 && "Z podpowiedzią: " + rows.filter(row => row.helped).length + ". "}
        {book.first && "Pierwszy pełny dyżur: " + score(book.first) + "/7. Najlepszy: " + book.best + "/7."}</p>}
      <div className="met-actions">
        {!guide && next.length > 0 && <button className="lab-primary" onClick={() => dispatch("retry")}>
          Powtórz na nowej depeszy ({next.length}) <ArrowRight /></button>}
        {reviewing && <button className="lab-primary" onClick={() => dispatch("recap", "solo")}>
          <ArrowLeft /> Wróć do wyniku powtórki</button>}
        {run.correction && canReviewFullDuty(book) && <button className="met-quiet" onClick={() => dispatch("recap", "last")}>
          Karta pełnego dyżuru i dogrywka <ArrowRight /></button>}
        <button className={guide || (!next.length && !reviewing) ? "lab-primary" : "met-quiet"} onClick={() => dispatch("start", "solo")}>
          {ongoing(book.solo) ? "Wznów dyżur" : "Nowy samodzielny dyżur"} <ArrowRight /></button>
        <button className="lab-text" onClick={() => dispatch("lobby")}>Wróć na stację</button>
      </div>
      <HandoverLink run={run} dispatch={dispatch} />
    </div>
    <div className="met-log">
      <h2>Karta odczytów · {reportFor(run.number, run.deck).station}</h2>
      {rows.map(row => <details key={row.skill}>
        <summary>
          {row.right ? <CheckCircle weight="fill" /> : <XCircle data-wrong="true" weight="fill" />}
          <span>{skillNames[row.skill]}<small>{!row.right ? "Do poprawy" : row.helped ? "Z pomocą" : "Poprawnie"}</small></span>
          <strong>{readout(row.skill, row.question.value)}</strong>
        </summary>
        <p>Twój wybór: {row.token} · {readout(row.skill, row.value)}.</p>
        <p>{row.question.token}: {row.question.why}</p>
      </details>)}
      {!guide && <ProgressCard book={book} />}
    </div>
  </section>;
}

export default function MetarStation({ from, lessonHref, today }) {
  if (from === "dzis") return <Daily key={today} today={today}><Methods game="daily" /></Daily>;
  if (from === "maszyna") return <Machine><Methods game="machine" /></Machine>;
  if (from === "pulap") return <Ceiling />;
  if (from === "tropiciel") return <Detective><Methods /></Detective>;
  if (from === "stemple") return <StampGame><Methods game="stamps" /></StampGame>;
  return <Duty from={from} lessonHref={lessonHref} today={today} />;
}

function Duty({ from, lessonHref = "#/learn/lotnictwo", today }) {
  const [book, dispatch, durable] = usePractice(dutyKey, getBook, keepBook, dutyUpdate);
  const root = useRef(null);
  const run = book.active && book[book.active];
  const playing = ongoing(run);
  const comparing = run?.handover?.open;
  const [href, label] = from === "lotnictwo" && run ? [lessonHref, "Lekcja"]
    : Object.hasOwn(destinations, from) ? destinations[from] : ["#/laboratorium", "Laboratorium"];
  const answered = playing && run.entries.length > run.index;
  useLayoutEffect(() => {
    if (answered) return;
    root.current.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [run?.number, run?.index, answered, comparing, run?.handover?.submitted]);
  return <main className="lab lab-station met-station" ref={root}>
    <nav className="lab-top" aria-label="Stacja METAR">
      {comparing ? <button onClick={() => dispatch("summary")}><ArrowLeft />Wynik dyżuru</button>
        : run ? <button onClick={() => dispatch("lobby")}><ArrowLeft />Stacja METAR</button>
        : <a href={href}><ArrowLeft />{label}</a>}
      {run ? <a href={href}>{label} <ArrowUpRight /></a> : <a href={lessonHref}><BookOpen /> Lekcja</a>}
    </nav>
    {!durable && <p className="lab-storage" role="status">Zapis jest niedostępny. Postęp zostanie tylko do przeładowania strony.</p>}
    {!run ? <Lobby book={book} dispatch={dispatch} today={today} />
      : comparing ? <Handover run={run} dispatch={dispatch}><Methods /></Handover>
      : playing ? <Round key={run.number + ":" + run.index} run={run} dispatch={dispatch} />
      : <><Summary run={run} book={book} dispatch={dispatch} />
        <DailyInvite key={today} today={today} onClick={() => dispatch("lobby")} />
        <SideGames onClick={() => dispatch("lobby")} /></>}
  </main>;
}
