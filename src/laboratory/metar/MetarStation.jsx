import { useLayoutEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ArrowCounterClockwise, BookOpen, CheckCircle, Lightbulb,
  XCircle, Compass, Cloud,
} from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { reportFor, skillNames, skills, readout, references, readingParts, contrast, speedInKmh } from "./reports.js";
import { newBook, getBook, keepBook, dutyUpdate, dutyKey, canReviewFullDuty, progressBySkill, resultFor, retrySkills, score } from "./duty.js";
import Instrument, { symbols } from "./Instruments.jsx";
import ReportChoices from "./ReportChoices.jsx";
import ReadingExample from "./ReadingExample.jsx";
import { guideReports, guideStep } from "./examples.js";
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
const trialHref = "#/laboratorium/metar/na-probe";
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
      : game === "guide" || game === "trial"
      ? "METAR to krótki raport o pogodzie na lotnisku. Każda z czterech rund uczy czytać inny raport. Najpierw widzisz tylko kilka kodów, a na końcu cały zapis."
      : "Na dyżurze łączymy przygotowane układy chmur, widzialności i temperatury z różnymi grupami wiatru, czasu i QNH."}
      {" "}Używamy metrów, węzłów i wysokości w stopach nad lotniskiem.</p>
    <p>Ćwiczysz wybrane zapisy, nie wszystkie odmiany METAR. Tarcze i widok lotniska to ilustracje,
      nie symulator widoczności ani przyrządy do lotu. Wynik nie ocenia gotowości do lotu.</p>
    <p>Na klawiaturze przechodź między polami klawiszem Tab. Strzałki zmieniają wybór,
      a spacja zaznacza bieżącą odpowiedź. Wynik liczy się dopiero po sprawdzeniu.</p>
    <p>{game === "trial"
      ? "Nie zapisujemy odpowiedzi z tej próby. Po odświeżeniu zaczniesz od temperatury. Twoje zapisane rundy pozostaną bez zmian."
      : "Jeśli zapis jest dostępny, postęp zostaje tylko w tej przeglądarce."}
      {" "}Nie wysyłamy wyników ani nie pobieramy danych pogodowych.</p>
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
        <span className="lab-kicker">Stacja METAR · 7 pytań na rundę</span>
        <h1 tabIndex={-1}>Dyżur na lotnisku</h1>
        <p>METAR to krótki raport o pogodzie na lotnisku.
          {" "}{ongoing(guide) ? "Wróć do pytania lub zacznij naukę od początku." : "Zacznij od temperatury. Na przykładach pokażemy Ci, jak czytać kolejne kody."}</p>
        <div className="met-actions">
          <button className={waiting || guide && !ongoing(guide) ? "met-quiet" : "lab-primary"}
            onClick={() => dispatch("start", "guide")}>
            <BookOpen weight="bold" />{guide?.repair?.open ? "Korekta z przewodnikiem" : ongoing(guide) ? "Wróć do przewodnika"
              : guide ? "Powtórz od zera" : "Zacznij od zera"}
          </button>
          {ongoing(guide) && <details className="met-restart">
            <summary>Zacznij od zera</summary>
            <p>Chcesz tylko spróbować? Twoja runda zostanie na miejscu.</p>
            <a className="lab-text" href={trialHref}>Poćwicz bez zapisu <ArrowRight /></a>
            <p>Jeśli zaczniesz naukę od nowa, zastąpisz obecną rundę z przewodnikiem. Wyniki solo zostaną.</p>
            <button className="lab-text" onClick={() => dispatch("restart-guide")}>
              <ArrowCounterClockwise /> Zacznij naukę od początku
            </button>
          </details>}
          <button className={waiting || guide && !ongoing(guide) ? "lab-primary" : "met-quiet"}
            onClick={() => dispatch("start", "solo")}>
            {waiting ? (solo.repair?.open ? "Wróć do korekty" : solo.correction ? "Wznów powtórkę" : "Wznów dyżur")
              + " · " + (solo.index + 1) + "/" + solo.order.length
              : solo ? "Nowy samodzielny dyżur" : "Spróbuj samodzielnie"} <ArrowRight weight="bold" />
          </button>
          {retry > 0 && <button className="lab-text" onClick={() => dispatch("retry")}>
            <ArrowCounterClockwise /> Powtórz trudniejsze odczyty ({retry})</button>}
        </div>
        <small>{best === null ? "Z przewodnikiem masz " + guideReports.length + " rundy z przykładami. W trybie solo zdobędziesz naszywkę za 7 trafnych odpowiedzi bez pomocy." :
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
      <div><a className="lab-text" href={trialHref}>Pierwsze pytania bez zapisu <ArrowRight /></a>
        <a className="lab-text" href="#/practice/metar">Czytnik METAR i TAF <ArrowRight /></a>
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

function revealStep(panel) {
  if (panel && panel.offsetHeight < window.innerHeight * .8) {
    panel.scrollIntoView({ block: "nearest", behavior: "instant" });
  }
}

function Repair({ row, report, repair, dispatch, last, step }) {
  const { value, token } = repair;
  const { skill, question } = row;
  const reading = value === question.value;
  const evidence = token === question.token;
  const fixed = reading && evidence;
  const tip = !fixed && value !== null && contrast({ skill, question, value, token }, report);
  const action = useRef(null);
  const tapping = useRef(false);
  useLayoutEffect(() => {
    if (tapping.current) revealStep(action.current);
  }, [evidence]);
  return <div className="met-layout met-repair">
    <section className="met-task">
      <h1 tabIndex={-1}>{question.prompt}</h1>
      <p>{row.reading ? "Odpowiedź się zgadza. Popraw tylko kod."
        : row.evidence ? "Kod się zgadza. Popraw tylko odpowiedź."
          : "Najpierw popraw kod, potem odpowiedź."}</p>
      <div className="met-target">Szukasz: <b>{question.token}</b><ArrowRight aria-hidden="true" /><span className="sr-only"> czyli </span>
        <b>{readout(skill, question.value)}</b></div>
      {!row.evidence && <ReportChoices label="Popraw kod" codes={step?.codes || report.groups} selected={token}
        onChange={(code, keyboard) => {
          tapping.current = !keyboard;
          dispatch("repair-mark", code);
        }} />}
    </section>
    <section className="met-board" ref={action} aria-label="Korekta z pomocą">
      <p role="status" data-correct={fixed}>
        {fixed ? <><CheckCircle weight="fill" /> Teraz się zgadza: {question.token} to {readout(skill, question.value)}.</>
          : <>{tip && tip + " "}{!evidence ? "Zaznacz kod " + question.token + "." : "Wybierz " + readout(skill, question.value) + "."}</>}
      </p>
      {evidence && !row.reading && <Instrument skill={skill} value={value} options={step?.options}
        onChange={setting => dispatch("repair-read", setting)} />}
      <small>Ćwiczenie z pomocą. Wynik pierwszej próby zostaje bez zmian.</small>
      {fixed && <button className="lab-primary" onClick={() => dispatch("next")}>
        {last ? "Zakończ dyżur" : "Następne pytanie"} <ArrowRight weight="bold" />
      </button>}
      <button className="lab-text" onClick={() => dispatch("explain")}><ArrowLeft /> Wróć do wyjaśnienia</button>
    </section>
  </div>;
}

function Explanation({ row, report }) {
  const { skill, question, right, token, value } = row;
  const [prefix, focus, suffix] = readingParts(skill, question);
  const note = contrast(row, report);
  return <>
    <div className="met-solution"><strong>{prefix}<mark>{focus}</mark>{suffix}</strong>
      <ArrowRight weight="bold" aria-hidden="true" /><span className="sr-only"> czyli </span>
      <strong>{readout(skill, question.value)}</strong></div>
    {note && <p className="met-contrast">{note}</p>}
    <p>{question.why}</p>
    {!right && <small>Twój wybór: {token} · {readout(skill, value)}</small>}
  </>;
}

function Feedback({ row, report, last, dispatch, repair, trial }) {
  const { skill, reading, evidence, right, helped } = row;
  return <div className="met-result" data-ok={right}>
    <h2 tabIndex={-1}>{right ? "Tak, kod i odpowiedź pasują" : reading ? "Dobra odpowiedź, sprawdź kod" :
      evidence ? "Dobry kod, sprawdź liczbę" : "Zobacz, jak to odczytać"}</h2>
    <Explanation row={row} report={report} />
    {helped && <small>Próba z podpowiedzią.</small>}
    {!right && <button className="lab-primary" onClick={() => dispatch("repair")}>
      <ArrowCounterClockwise />
      {repair ? "Wróć do korekty" : reading ? "Popraw kod"
        : evidence ? "Popraw odpowiedź" : "Popraw krok po kroku"}
    </button>}
    <button className={right ? "lab-primary" : "met-quiet"} onClick={() => dispatch("next")}>
      {last ? "Zakończ dyżur" : "Następne pytanie"} <ArrowRight weight="bold" />
    </button>
    {!trial && !reading && skill === "direction" && <a className="lab-text" href="#/layers/wind">
      <Compass /> Porównaj „skąd” i „dokąd” na innym przykładzie
    </a>}
    {!trial && skill === "sky" && <a className="lab-text" href="#/laboratorium/metar/pulap">
      <Cloud /> Zobacz, co zmienia jedna ósma nieba
    </a>}
  </div>;
}

function GuidedReading({ step, skill, task, draft, dispatch }) {
  const picked = draft.token !== null;
  const ready = draft.value !== null;
  const panel = useRef(null);
  const usingKeys = useRef(false);
  useLayoutEffect(() => {
    if (picked && !usingKeys.current) revealStep(panel.current);
  }, [picked]);
  return <div className="met-layout met-learn">
    <section className="met-task">
      <h1 tabIndex={-1}>{task.prompt}</h1>
      {["sky", "dew"].includes(step.topic) && <p>{task.cue}</p>}
      <div className="met-sample">
        <img alt="" src={labArt("lotnisko")} width="1160" height="652" />
        <ReadingExample topic={step.sample}>{step.example}</ReadingExample>
      </div>
    </section>
    <section className="met-board" aria-label="Twoje zadanie">
      <span className="lab-kicker">Twoja kolej · METAR szkoleniowy</span>
      <p className="met-step"><b>1</b>{step.find}</p>
      <ReportChoices label={step.find} codes={step.codes} selected={draft.token}
        onChange={(token, keyboard) => {
          usingKeys.current = keyboard;
          dispatch("mark", token);
        }} />
      <div className="met-second" ref={panel}>
        <p className="met-step" role="status">{picked && <><b>2</b>{step.read}</>}</p>
        {picked && <>
          <Instrument skill={skill} options={step.options} value={draft.value} onChange={(value, tapped) => {
            if (tapped) revealStep(panel.current);
            dispatch("read", value);
          }} />
          <button className="lab-primary" disabled={!ready} onClick={() => dispatch("commit")}>
            {ready ? "Sprawdź odpowiedź" : "Wybierz liczbę"} <ArrowRight weight="bold" />
          </button>
          <small>Kod i liczbę możesz zmieniać aż do sprawdzenia.</small>
        </>}
      </div>
    </section>
  </div>;
}

function SoloReading({ task, skill, codes, draft, dispatch }) {
  const ready = draft.token !== null && draft.value !== null;
  const [hint, setHint] = useState(draft.helped);
  return <div className="met-layout">
    <section className="met-task">
      <h1 tabIndex={-1}>{task.prompt}</h1>
      <p>{task.cue}</p>
      <div className="met-prompt"><span>METAR szkoleniowy</span>
        <button aria-expanded={hint} className="lab-text" onClick={() => {
          if (!hint) dispatch("hint");
          setHint(!hint);
        }}><Lightbulb weight="duotone" />{hint ? "Schowaj przykład" : "Pokaż przykład · bez punktu"}</button>
      </div>
      {hint && <div className="met-tip"><ReadingExample topic={task.topic || skill} /></div>}
      <p className="met-step"><b>1</b>Wybierz kod, w którym szukasz odpowiedzi.</p>
      <ReportChoices label="Grupy kodu METAR" codes={codes} selected={draft.token}
        onChange={token => dispatch("mark", token)} />
    </section>
    <section className="met-board" aria-label="Twoja odpowiedź">
      <p className="met-step"><b>2</b>Dotknij skali lub wybierz wartość z listy.</p>
      <Instrument skill={skill} value={draft.value} onChange={value => dispatch("read", value)} />
      <button className="lab-primary" disabled={!ready} onClick={() => dispatch("commit")}>
        {ready ? "Sprawdź odpowiedź" : draft.token === null ? "Wybierz kod" : "Ustaw przyrząd"}
        {ready && <ArrowRight weight="bold" />}
      </button>
      <small>{draft.helped ? "To pytanie ćwiczysz z pomocą, bez punktu."
        : "Za poprawny kod i liczbę bez pomocy dostaniesz punkt."}</small>
    </section>
  </div>;
}

function Round({ run, dispatch, trial }) {
  const { number, order, index, draft, correction } = run;
  const report = useMemo(() => reportFor(number, run.deck, run.lesson), [number, run.deck, run.lesson]);
  const rows = resultFor(run, report);
  const skill = order[index];
  const row = rows[index];
  const task = report.question[skill];
  const guide = number === 0;
  const step = guide ? guideStep(run, report) : null;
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
      <span>{guide ? "Nauka" : correction ? "Powtórka" : "Solo"} · {index + 1}/{order.length}</span>
      <Milestones run={run} rows={rows} />
    </div>
    {!row && (guide ? <GuidedReading step={step} skill={skill} task={task} draft={draft} dispatch={dispatch} />
      : <SoloReading skill={skill} task={task} codes={report.groups} draft={draft} dispatch={dispatch} />)}
    {row && (repairing && !row.right ? <Repair row={row} report={report} last={last}
      repair={run.repair} dispatch={dispatch} step={step} /> : <div className="met-layout">
      <section className="met-task">
        <h1 tabIndex={-1}>{task.prompt}</h1>
        <Feedback row={row} report={report} dispatch={dispatch} last={last} repair={run.repair} trial={trial} />
      </section>
      <section className="met-board" aria-label="Depesza szkoleniowa">
        <span className="lab-kicker">Tutaj znajdziesz odpowiedź</span>
        <div className="met-tokens" role="group" aria-label="Grupy kodu METAR">
          {(step?.codes || report.groups).map(token => <span key={token} data-correct={token === task.token}
            data-wrong={!row.evidence && token === row.token}>{token}</span>)}
        </div>
      </section>
    </div>)}
    {(guide || row) && <Methods game={trial ? "trial" : guide ? "guide" : "solo"} />}
  </div>;
}

const readingNames = { air: "Temperatura powietrza", dew: "Punkt rosy", gust: "Poryw wiatru", mean: "Średnia prędkość wiatru" };
const readingName = row => readingNames[row.question.topic] || skillNames[row.skill];

function Summary({ run, book, dispatch, trial }) {
  const report = reportFor(run.number, run.deck, run.lesson);
  const rows = resultFor(run, report);
  const guide = !run.number;
  const earned = !run.correction && score(run) === skills.length;
  const reviewing = book.active === "last";
  const next = reviewing ? [] : retrySkills(run);
  const missed = guide && rows.find(row => !row.right);
  const review = useRef(null);
  function showExplanation() {
    const card = review.current;
    card.open = true;
    card.querySelector("summary").focus({ preventScroll: true });
    card.scrollIntoView({ block: "start", behavior: "instant" });
  }
  return <section className="met-summary">
    <div>
      {earned && <img className="met-award" src={labArt("naszywka")} alt="Naszywka obserwatora" />}
      <span className="lab-kicker">{guide ? "Nauka · raport " + ((run.lesson || 0) + 1) + "/" + guideReports.length
        : run.correction ? "Powtórka na nowym przykładzie" : "Samodzielny dyżur"}</span>
      <h1 tabIndex={-1}>{guide ? "Pogoda z raportu" : reviewing ? "Ostatni pełny dyżur" : earned ? "Naszywka zdobyta!" : run.correction ? "Koniec powtórki" : "Koniec dyżuru"}</h1>
      {guide && <p>O {report.decoded.time} na lotnisku było <b>{readout("temperature", report.decoded.temperature)}</b>
        {report.question.temperature.topic === "dew" && <>, a punkt rosy wynosił <b>{readout("temperature", report.decoded.dewpoint)}</b></>}.
        {" "}Widać było na <b>{report.question.visibility.token === "9999" ? "co najmniej 10 km"
          : readout("visibility", report.question.visibility.value)}</b>.
        {" "}Wiatr osiągał {report.question.speed.topic === "mean" ? "średnio" : "w porywach"}{" "}
        <b>{readout("speed", report.question.speed.value)}</b>, czyli około <b>{speedInKmh(report.question.speed.value)}</b>.</p>}
      <p>{guide ? "Trafne odpowiedzi z przewodnikiem: " + rows.filter(row => row.right).length : "Trafne pary bez podpowiedzi: " + score(run)} z {rows.length}.</p>
      {!guide && <p>{rows.filter(row => row.helped).length > 0 && "Z podpowiedzią: " + rows.filter(row => row.helped).length + ". "}
        {book.first && "Pierwszy pełny dyżur: " + score(book.first) + "/7. Najlepszy: " + book.best + "/7."}</p>}
      <div className="met-actions">
        {missed && <button className="lab-text" onClick={showExplanation}>
          <BookOpen /> Zobacz wyjaśnienie: {readingName(missed).toLocaleLowerCase("pl")}
        </button>}
        {guide && <button className={trial || missed ? "lab-primary" : "met-quiet"} onClick={() => dispatch("practice")}><BookOpen weight="bold" />
          {run.lesson === guideReports.length - 1 ? "Wróć do pierwszego raportu" : "Inna pogoda z przewodnikiem"}
        </button>}
        {!guide && next.length > 0 && <button className="lab-primary" onClick={() => dispatch("retry")}>
          Powtórz na nowej depeszy ({next.length}) <ArrowRight /></button>}
        {reviewing && <button className="lab-primary" onClick={() => dispatch("recap", "solo")}>
          <ArrowLeft /> Wróć do wyniku powtórki</button>}
        {run.correction && canReviewFullDuty(book) && <button className="met-quiet" onClick={() => dispatch("recap", "last")}>
          Karta pełnego dyżuru i dogrywka <ArrowRight /></button>}
        {trial ? <a className="lab-text" href="#/laboratorium/metar">Przejdź do stacji <ArrowRight /></a> : <>
          <button className={!missed && !next.length && !reviewing ? "lab-primary" : "met-quiet"} onClick={() => dispatch("start", "solo")}>
            {ongoing(book.solo) ? "Wznów dyżur" : "Nowy samodzielny dyżur"} <ArrowRight /></button>
          <button className="lab-text" onClick={() => dispatch("lobby")}>Wróć na stację</button>
        </>}
      </div>
      {!trial && <HandoverLink run={run} dispatch={dispatch} />}
    </div>
    <div className="met-log">
      <h2>Karta odczytów · {report.station}</h2>
      {rows.map(row => <details key={row.skill} ref={row === missed ? review : null}>
        <summary>
          {row.right ? <CheckCircle weight="fill" /> : <XCircle data-wrong="true" weight="fill" />}
          <span>{readingName(row)}<small>{!row.right ? "Do powtórki" : row.helped ? "Z pomocą" : "Poprawnie"}</small></span>
          <strong>{readout(row.skill, row.question.value)}</strong>
        </summary>
        <Explanation row={row} report={report} />
      </details>)}
      {!guide && <ProgressCard book={book} />}
    </div>
  </section>;
}

export default function MetarStation({ from, lessonHref, today }) {
  if (from === "na-probe") return <Trial />;
  if (from === "dzis") return <Daily key={today} today={today}><Methods game="daily" /></Daily>;
  if (from === "maszyna") return <Machine><Methods game="machine" /></Machine>;
  if (from === "pulap") return <Ceiling />;
  if (from === "tropiciel") return <Detective><Methods /></Detective>;
  if (from === "stemple") return <StampGame><Methods game="stamps" /></StampGame>;
  return <Duty from={from} lessonHref={lessonHref} today={today} />;
}

function useDutyFocus(run) {
  const root = useRef(null);
  const answered = ongoing(run) && run.entries.length > run.index;
  useLayoutEffect(() => {
    if (answered) return;
    root.current.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [run?.number, run?.index, run?.lesson, answered, run?.handover?.open, run?.handover?.submitted]);
  return root;
}

// A shared link always starts at temperature, even on a device with a
// half-finished shift. Reuse the guide without subscribing to saved games.
function Trial() {
  const [book, send] = useReducer(dutyUpdate, null, () => dutyUpdate(newBook(), { type: "start", value: "guide" }));
  const run = book.guide;
  const root = useDutyFocus(run);
  const dispatch = (type, value) => send({ type, value });
  return <main className="lab lab-station met-station" ref={root}>
    <nav className="lab-top" aria-label="Stacja METAR">
      <a href="#/laboratorium/metar"><ArrowLeft />Stacja METAR</a>
      <small>Próba bez zapisu</small>
    </nav>
    {ongoing(run) ? <Round key={[run.index, run.lesson].join(":")} run={run} dispatch={dispatch} trial />
      : <Summary run={run} book={book} dispatch={dispatch} trial />}
  </main>;
}

function Duty({ from, lessonHref = "#/learn/lotnictwo", today }) {
  const [book, dispatch, durable] = usePractice(dutyKey, getBook, keepBook, dutyUpdate);
  const run = book.active && book[book.active];
  const root = useDutyFocus(run);
  const playing = ongoing(run);
  const comparing = run?.handover?.open;
  const [href, label] = from === "lotnictwo" && run ? [lessonHref, "Lekcja"]
    : Object.hasOwn(destinations, from) ? destinations[from] : ["#/laboratorium", "Laboratorium"];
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
      : playing ? <Round key={[run.number, run.index, run.lesson].join(":")} run={run} dispatch={dispatch} />
      : <><Summary run={run} book={book} dispatch={dispatch} />
        <DailyInvite key={today} today={today} onClick={() => dispatch("lobby")} />
        <SideGames onClick={() => dispatch("lobby")} /></>}
  </main>;
}
