import { useId, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, CaretDown, Check, CheckCircle, Lightbulb, XCircle,
} from "@phosphor-icons/react";
import { labArt } from "../art.js";
import { skillNames } from "./reports.js";
import { choices, compareResult, comparisonReason } from "./comparisons.js";
import {
  dailyCount, dailyKey, dailyRows, dailyScore, dailyTask, dailyUpdate, dutyFocus,
  getDaily, keepDaily, topicHistory, weekOf,
} from "./daily.js";
import { symbols } from "./Instruments.jsx";
import ReportChoices, { Choice } from "./ReportChoices.jsx";
import ReadingExample from "./ReadingExample.jsx";
import { usePractice } from "./usePractice.js";
import "./daily.css";

const station = "#/laboratorium/metar";
const dateLabel = new Intl.DateTimeFormat("pl-PL", { day: "numeric", month: "short", timeZone: "UTC" });
const displayDay = day => dateLabel.format(new Date(day + "T00:00:00Z"));
const sides = ["a", "b"];

function Week({ book, today }) {
  const days = weekOf(today, book.history);
  const count = days.filter(d => d.score !== null).length;
  return <div className="daily-week">
    <span>Ostatnie 7 dni · {count} z 7</span>
    <ol aria-label="Ukończone dni">
      {days.map(({ day, score }) => <li key={day} aria-current={day === today ? "date" : undefined}
        aria-label={displayDay(day) + (score === null ? ", bez wyniku" : ", samodzielnie " + score + " z 3")}>
        {score === null ? Number(day.slice(-2)) : <Check weight="bold" aria-hidden />}
      </li>)}
    </ol>
  </div>;
}

function Flight({ index }) {
  return <div className="daily-flight" aria-hidden="true">
    <img alt="" src={labArt("lotnisko")} width="1160" height="652" />
    <div><i /><i /><i /></div>
    <img alt="" src={labArt("balon")} width="144" height="202" style={{ left: (17 + 32 * index) + "%" }} />
  </div>;
}

export function DailyInvite({ compact, today, onClick }) {
  const [book] = usePractice(dailyKey, getDaily, keepDaily, dailyUpdate);
  const done = book.index === dailyCount;
  const started = !done && (book.series || book.entries.length || book.draft.helped ||
    book.draft.a || book.draft.b || book.draft.pick);
  const position = (book.index + 1) + "/3";
  const status = done ? "Wynik i kolejna seria" : book.series ? "Seria dodatkowa · " + position :
    started ? "Wróć · " + position : "3 porównania";
  if (compact) return <a className="lab-text daily-link" href={station + "/dzis"}>
    Depesze dnia{started ? (book.series ? " · dodatkowa " : " · ") + position : ""} <ArrowRight weight="bold" />
  </a>;
  return <a className="daily-invite" href={station + "/dzis"} onClick={onClick}>
    <img width="144" height="202" alt="" src={labArt("balon")} />
    <div><span className="lab-kicker">{displayDay(book.day)} · {status}</span>
      <h2>Depesze dnia</h2>
      <p>Porównaj dwa raporty o pogodzie. Wybierz po jednym kodzie z każdego i odpowiedz na pytanie.</p>
    </div>
    <Week book={book} today={today} />
    <ArrowRight weight="bold" />
  </a>;
}

function pickedCode(side, code) {
  return side.notes[code] ? code + " (" + side.notes[code] + ")" : code;
}

function Messages({ task, draft, dispatch, result }) {
  return <div className="daily-pair">
    {sides.map(side => {
      const { codes, token, text } = task[side];
      const name = side.toUpperCase();
      const matches = result?.[side];
      return <div key={side} className="daily-message" data-side={side}>
        <strong aria-hidden>{name}</strong>
        {result ? <div>
          <div className="met-tokens" aria-hidden>
            {codes.map(code => <span key={code} data-correct={token === code}
              data-wrong={!matches && draft[side] === code}>{code}</span>)}
          </div>
          <p><b>{name}: {token}</b> · {text}</p>
          <small>{matches ? "Właściwy kod" : "Twój wybór: " + pickedCode(task[side], draft[side])}</small>
        </div> : <ReportChoices codes={codes} label={"Kod z raportu " + name} selected={draft[side]}
          onChange={value => dispatch(side, value)} />}
      </div>;
    })}
  </div>;
}

function Instructions({ task, helped, dispatch }) {
  const [collapsed, setCollapsed] = useState(false);
  const show = helped && !collapsed;
  return <>
    {task.cue && <p className="daily-cue">{task.cue}</p>}
    <div className="daily-guide">
      <p className="met-step"><b>1</b>{task.find}</p>
      <button className="lab-text" aria-expanded={show} onClick={() => {
        if (!helped) dispatch("hint");
        setCollapsed(show);
      }}>
        <Lightbulb weight="duotone" /> {show ? "Schowaj przykład" : "Pokaż przykład · bez punktu"}
      </button>
    </div>
    {show && <div role="status" className="daily-hint">
      <ReadingExample topic={task.topic}>{task.rule}{task.example && " " + task.example}</ReadingExample>
    </div>}
  </>;
}

function Decision({ draft, dispatch }) {
  const name = useId();
  const missing = !draft.a ? "Wybierz kod w A" : !draft.b ? "Wybierz kod w B" : !draft.pick ? "Wybierz odpowiedź" : "";
  return <>
    <p className="met-step"><b>2</b>Porównaj i wybierz odpowiedź.</p>
    <div className="daily-options" role="radiogroup" aria-label="Twoja odpowiedź">
      {Object.entries(choices).map(([key, label]) => <Choice key={key} name={name} value={key}
        checked={draft.pick === key} onChange={value => dispatch("pick", value)}>{label}</Choice>)}
    </div>
    <small>Remis: tyle samo. Nie wiadomo: za mało danych.</small>
    <div className="daily-submit">
      <button className="lab-primary" disabled={!!missing} onClick={() => dispatch("commit")}>
        {missing || "Sprawdź porównanie"} <ArrowRight weight="bold" />
      </button>
      {draft.helped && <small>Z przykładem ćwiczysz bez punktu w tym pytaniu.</small>}
    </div>
  </>;
}

function Explanation({ task, result, entry, last, dispatch }) {
  const title = result.solo ? "Trafnie! +1" : result.correct ? "Trafnie z podpowiedzią"
    : result.decision ? "Dobra odpowiedź, sprawdź kody" : "Porównaj te liczby";
  return <div className="daily-explanation">
    <h2 tabIndex={-1}>{title}</h2>
    <p>{!result.decision && <>Twój wybór: {choices[entry.pick]}. </>}
      <b>Odpowiedź: {choices[task.answer]}.</b> {comparisonReason(task)} {task.rule}</p>
    <button className="lab-primary" onClick={() => dispatch("next")}>
      {last ? "Zobacz wynik" : "Następne porównanie"} <ArrowRight weight="bold" />
    </button>
  </div>;
}

function Review({ row, onPractice }) {
  const { task, entry, correct, solo } = row;
  return <li><details>
    <summary>
      {correct ? <CheckCircle weight="fill" /> : <XCircle />}
      <strong>{skillNames[task.skill]}</strong>
      <span>{solo ? "Samodzielnie" : correct ? "Z podpowiedzią" : "Do powtórki"}</span>
    </summary>
    <div className="daily-review">
      <p><b>{task.question}</b></p>
      {sides.map(side => <p key={side}>{side.toUpperCase()}: <b>{task[side].token}</b> · {task[side].text}</p>)}
      <p>Twój wybór: {choices[entry.pick]}. A: {pickedCode(task.a, entry.a)}, B: {pickedCode(task.b, entry.b)}.
        {entry.helped && " Z podpowiedzią."}</p>
      <p><b>Odpowiedź: {choices[task.answer]}.</b> {comparisonReason(task)} {task.rule}</p>
      {onPractice && <button className="met-quiet" onClick={onPractice}>Zacznij serię od tego tematu <ArrowRight /></button>}
    </div>
  </details></li>;
}

const labels = {
  solo: "Samodzielnie", hint: "Z podpowiedzią", decision: "Sprawdź wniosek",
  evidence: "Sprawdź kody", both: "Do powtórki",
};

function TopicPicker({ history, dispatch }) {
  return <details className="daily-topics">
    <summary>Wybierz temat serii <CaretDown weight="bold" aria-hidden /></summary>
    <p>Od wybranego tematu zaczniesz serię trzech porównań. Pod nazwą widać ostatni wynik
      z 7 dni, bez serii dodatkowych.</p>
    <div>{topicHistory(history).map(({ skill, day, status }) => {
      const Icon = symbols[skill];
      return <button key={skill} data-status={status} onClick={() => dispatch("practice", skill)}>
        <Icon weight="duotone" aria-hidden />
        <span><b>{skillNames[skill]}</b>
          <small>{day ? displayDay(day) + " · " + labels[status] : "Jeszcze bez próby"}</small>
        </span>
        <ArrowRight weight="bold" aria-hidden />
      </button>;
    })}</div>
  </details>;
}

function Recap({ book, today, dispatch }) {
  const [picked, setPicked] = useState("");
  const done = dailyScore(book);
  const original = book.history.find(page => page.day === book.day);
  const newDay = book.day !== today;
  const past = book.history.filter(page => book.series || page.day !== book.day).reverse();
  const page = past.find(p => p.day === picked) || book;
  const title = page => displayDay(page.day) + " · " + (page.series ? "Seria dodatkowa " + page.series : "Depesze dnia");
  return <>
    <div className="daily-recap">
      <div className="daily-ticket">
        {past.length ? <label className="daily-dates">
          <span className="lab-kicker">Notatnik · ostatnie 7 dni</span>
          <select value={page === book ? "" : picked} onChange={event => setPicked(event.target.value)}>
            <option value="">{title(book)}</option>
            {past.map(p => <option value={p.day} key={p.day}>{title(p)}</option>)}
          </select>
        </label> : <span className="lab-kicker">{title(book)}</span>}
        <h1 tabIndex={-1} aria-live="polite">Samodzielnie: {dailyScore(page)}/3</h1>
        <ol key={title(page)}>{dailyRows(page).map(row => <Review key={row.task.skill} row={row}
          onPractice={newDay ? undefined : () => dispatch("practice", row.task.skill)} />)}</ol>
        <Week book={book} today={today} />
      </div>
      <div className="daily-again">
        <img width="144" height="202" alt="" src={labArt("balon")} />
        <h2>{newDay ? "Czeka nowy dzień" : page !== book ? "Wracamy do dziś?" : done === dailyCount ? "Zmieniamy temat?" : "Jeszcze jedna próba?"}</h2>
        <p>{newDay ? "Dzisiejsze trzy porównania są już gotowe." : page !== book
          ? "Otwórz odczyt, żeby go przećwiczyć, lub zacznij kolejny zestaw na dziś." : done === dailyCount
          ? "Następna seria sprawdzi trzy inne umiejętności." : "W następnej serii trudniejsze odczyty wrócą na innych przykładach."}</p>
        <button className="lab-primary" onClick={() => newDay
          ? dispatch("date", { day: today, difficult: dutyFocus() }) : dispatch("more")}>
          {newDay ? "Dzisiejsze depesze" : "Jeszcze 3 porównania"} <ArrowRight weight="bold" />
        </button>
        {original && <small>Wynik dnia: {dailyScore(original)}/3. Dodatkowe serie go nie zmieniają.</small>}
      </div>
    </div>
    {!newDay && <TopicPicker history={book.history} dispatch={dispatch} />}
  </>;
}

export default function Daily({ today, children }) {
  const [book, dispatch, durable] = usePractice(dailyKey, getDaily, keepDaily, dailyUpdate);
  const root = useRef(null);
  const { day, series, index, entries, draft } = book;
  const done = index === dailyCount;
  const task = !done && dailyTask(book);
  const entry = entries[index];
  const result = entry && compareResult(task, entry);
  useLayoutEffect(() => {
    const heading = root.current.querySelector(entry ? ".daily-explanation h2" : "h1");
    heading?.focus({ preventScroll: true });
    if (entry) heading?.scrollIntoView({ block: "nearest", behavior: "instant" });
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [day, series, index, entry]);
  return <main className="lab lab-station met-station daily" ref={root}>
    <nav className="lab-top" aria-label="Depesze dnia">
      <a href={station}><ArrowLeft />Stacja METAR</a>
      <a href="#/laboratorium">Laboratorium <ArrowUpRight /></a>
    </nav>
    {!durable && <p className="lab-storage" role="status">Zapis jest niedostępny. Postęp zostanie tylko do przeładowania strony.</p>}
    {!done && <Flight index={index} />}
    {done ? <Recap book={book} dispatch={dispatch} today={today} /> :
      <div className="daily-round" key={day + ":" + series + ":" + index}>
        <div className="daily-head">
          <span className="lab-kicker">{series ? "Seria dodatkowa " + series : "Depesze dnia"} · {displayDay(day)} · {index + 1}/3</span>
          <span aria-hidden className="daily-progress">{book.order.map((id, i) =>
            <i key={id} data-active={index === i} data-done={i < entries.length} />)}</span>
        </div>
        {day !== today && <small>Dokończ tę serię. Czekają już dzisiejsze depesze.</small>}
        <h1 tabIndex={-1}>{task.question}</h1>
        {!entry && <Instructions task={task} helped={draft.helped} dispatch={dispatch} />}
        <Messages task={task} draft={entry || draft} dispatch={dispatch} result={result} />
        {entry ? <Explanation task={task} result={result} entry={entry} last={index === dailyCount - 1} dispatch={dispatch} />
          : <Decision draft={draft} dispatch={dispatch} />}
        {!entry && <small className="daily-notice">Raporty szkoleniowe.
          {" "}{series ? "Wynik dnia zostaje bez zmian." : "Punkt za oba kody i odpowiedź bez pomocy."}</small>}
      </div>}
    {(entry || done) && children}
  </main>;
}
