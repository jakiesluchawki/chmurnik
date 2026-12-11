import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ArrowCounterClockwise, BookOpen, CaretDown, CheckCircle,
  Lightbulb, Pause, Play, XCircle,
} from "@phosphor-icons/react";
import { weatherWorkshopCatalog } from "../lib/weather-lesson-links.js";
import { labArt } from "./art.js";
import { stationHref, stations } from "./catalog.js";
import { notebook } from "./notebook.js";
import { activeTrial, loadSession, saveSession, sessionKey, update, updateWorkspace } from "./session.js";
import { levels } from "./height.js";
import { isTemporary } from "./progress.js";
import { usePractice } from "./metar/usePractice.js";
import { Board, FreeBench, Setting } from "./Bench.jsx";
import CloudDrift from "./CloudDrift.jsx";
import "./style.css";
import MetarStation from "./metar/MetarStation.jsx";
import SideGames from "./metar/SideGames.jsx";
import { DailyInvite } from "./metar/Daily.jsx";
import { getBook } from "./metar/duty.js";

const modes = { guide: "Z przewodnikiem", free: "Swobodnie", test: "Sprawdź się" };
const reducedQuery = "(prefers-reduced-motion: reduce)";

function Catalogue({ today }) {
  const [book, setBook] = useState(() => stations.map(({ id }) => loadSession(id)));
  const [shifts, setShifts] = useState(getBook);
  const run = shifts.active && shifts[shifts.active];
  const invitation = !run ? "Poznaj pogodowe kody od zera. Zacznij od temperatury na lotnisku."
    : run.repair?.open ? "Wróć do korekty. Odczyt " + (run.index + 1) + " z " + run.order.length + "."
    : run.index < run.order.length ? "Wróć do stacji. Odczyt " + (run.index + 1) + " z " + run.order.length + "."
    : run.handover?.open ? "Wróć do porównania meldunków z lotniska."
    : "Zobacz swoją kartę odczytów lub zacznij kolejny dyżur.";
  useEffect(() => {
    const reload = () => {
      setBook(stations.map(({ id }) => loadSession(id)));
      setShifts(getBook());
    };
    window.addEventListener("storage", reload);
    return () => window.removeEventListener("storage", reload);
  }, []);
  return <main className="lab lab-catalog">
    <div className="lab-intro">
      <h1 tabIndex={-1}>Laboratorium pogody</h1>
      <div><p>Przesuń tęczę, zatrzymaj deszcz w powietrzu albo odczytaj meldunek z lotniska.</p>
        <div className="lab-inline">
          <a className="lab-text" href="#/laboratorium/metar">{run?.repair?.open ? "METAR · Wróć do korekty" : "Trening METAR"}
            <ArrowRight weight="bold" /></a>
          <DailyInvite compact key={today} today={today} />
        </div></div>
    </div>
    <SideGames pendingOnly />
    <div className="lab-gallery">
      {stations.map((station, i) => {
        const { id, title, action, question } = station;
        const { guide, test } = book[i];
        const steps = [...guide.steps, ...test.steps];
        const done = steps.filter(step => step.first?.reason != null).length;
        const repeating = steps.some(step => step.repeated && step.current.reason === null);
        return <a key={id} href={stationHref(station)} className="lab-card" data-station={id}>
          <div className="lab-cover">
            <img src={labArt(id)} width="840" height="560" alt="" />
          </div>
          <div className="lab-caption">
            <div className="lab-row"><span>{title}</span>
              {done > 0 && <span className="lab-mark"><CheckCircle />{done} z {steps.length}</span>}
            </div>
            <h2>{question}</h2>
            <p>{action}</p>
            <span className="lab-start">{repeating ? "Dokończ powtórkę" : done === steps.length ? "Wróć do prób" :
              done || steps.some(step => step.first) ? "Kontynuuj" : "Otwórz"} <ArrowRight weight="bold" /></span>
          </div>
        </a>;
      })}
      <a className="met-invite" href="#/laboratorium/metar">
        <img src={labArt("stacja")} width="1160" height="652" alt="" />
        <span><span className="lab-kicker">Stacja METAR</span>
          <strong>Dyżur na lotnisku</strong>
          <span>{invitation}</span>
        </span>
        <ArrowRight weight="bold" />
      </a>
    </div>
    <aside className="lab-cross">
      <div><h2>Jeszcze więcej pogody</h2>
        <p>W Pracowni możesz m.in. zbudować chmurę, wywołać bryzę i sprawdzić, skąd bierze się mgła.</p></div>
      <div>
        <a className="lab-pill" href={weatherWorkshopCatalog(import.meta.env.BASE_URL)}>Pracownia <ArrowRight /></a>
        <a className="lab-text" href="#/learn">Wszystkie lekcje <ArrowRight /></a>
      </div>
    </aside>
  </main>;
}

function Reference({ id }) {
  const { heading, explanation, rule, example, limits, sources } = notebook[id];
  return <article className="lab-reference">
    <div><h2>{heading}</h2><p>{explanation}</p><p>{rule}</p></div>
    <div><h3>Przykład</h3><p>{example}</p><h3>Uproszczenia modelu</h3><p>{limits}</p></div>
    <div><h3>Źródła</h3>
      {sources.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noopener noreferrer">
        {label} <ArrowUpRight aria-label="Otwiera się w nowej karcie" />
      </a>)}
    </div>
  </article>;
}

function CheckLine({ ok, label, chosen, right }) {
  return <div className="lab-check" data-correct={ok}>
    {ok ? <CheckCircle weight="fill" /> : <XCircle weight="fill" />}
    <div><strong>{label}: {ok ? "trafnie" : "do poprawy"}</strong>
      <span>{ok ? chosen : "Twój wybór: " + chosen}</span>
      {!ok && <span>Poprawnie: {right}</span>}</div>
  </div>;
}

function Feedback({ trial, dispatch, mode, next }) {
  const { task, first, attempt, index, total } = trial;
  const correct = attempt.answer === task.correct;
  const reason = attempt.reason === task.reason;
  const last = index === total - 1;
  return <div className="lab-feedback">
    <h2 tabIndex={-1}>{correct && reason ? "Zgadza się!" : "Porównaj z wyjaśnieniem"}</h2>
    <p>{task.why}</p>
    <CheckLine label="Odpowiedź" ok={correct} chosen={task.answers[attempt.answer]} right={task.answers[task.correct]} />
    <CheckLine label="Uzasadnienie" ok={reason} chosen={task.reasons[attempt.reason]} right={task.reasons[task.reason]} />
    <small>{attempt.helped ? (attempt.answerHelped ? "Próba ze wsparciem." : "Po pierwszym wyborze skorzystano ze wsparcia.")
      : "Próba bez podpowiedzi."}</small>
    {trial.repeated && <details>
      <summary>Pierwsza próba</summary>
      <p>{task.answers[first.answer]} · {first.answerHelped ? "ze wsparciem" : "samodzielnie"}</p>
      <p>{task.reasons[first.reason]} · {first.helped ? "ze wsparciem" : "samodzielnie"}</p>
    </details>}
    {!last ? <button className="lab-primary" onClick={() => dispatch({ type: "move", value: index + 1 })}>
      {mode === "guide" ? "Drugie doświadczenie" : "Drugi przypadek"} <ArrowRight />
    </button> : mode === "guide" ? <button className="lab-primary" onClick={() => dispatch({ type: "mode", value: "test" })}>
      Sprawdź się <ArrowRight />
    </button> : <a className="lab-primary" href={stationHref(next)}>Dalej: {next.title} <ArrowRight /></a>}
    <div className="lab-inline">
      <button className="lab-text" onClick={() => dispatch({ type: "repeat" })}><ArrowCounterClockwise />Powtórz próbę</button>
      {last && <button className="lab-text" onClick={() => dispatch({ type: "move", value: 0 })}>Wróć do pierwszej</button>}
    </div>
  </div>;
}

function Responses({ choices, pick }) {
  return <div className="lab-responses">
    {choices.map((text, i) =>
      <button key={text} onClick={() => pick(i)}><span aria-hidden="true">{"ABCD"[i]}</span>{text}</button>)}
  </div>;
}

function Exercise({ state, dispatch, reduced, next }) {
  const { id, mode, paused } = state;
  const trial = activeTrial(state);
  const { task, input, index, total, attempt, phase } = trial;
  const guide = mode === "guide";
  const reached = attempt.value === task.target;
  const set = (key, value) => {
    if (attempt.value !== value) dispatch({ type: "set", key, value });
  };
  return <div className={"lab-grid " + (guide ? "lab-guide" : "lab-test")} data-phase={phase}>
    {guide ? <Board id={id} input={input} before={task.before}
      preview={phase === "predict"} locked={phase !== "change"} control={task.key}
      paused={paused} reduced={reduced} onChange={set} /> :
      <div className="lab-case">
        <span>Przypadek {index + 1} z {total}</span>
        <h2>{task.name}</h2>
        <p>{task.setup}</p>
      </div>}
    <section className="lab-inquiry">
      {guide && <span className="lab-kicker">Próba {index + 1} z {total} · {task.name}</span>}
      {phase === "predict" && <>
        {guide && <p>{task.setup}</p>}
        <h2 tabIndex={-1}>{task.question}</h2>
        <Responses choices={task.answers} pick={value => dispatch({ type: "answer", value })} />
        <p className="lab-note">Wybór zapisze odpowiedź. {guide ? "Potem sprawdzisz ją na ilustracji." : "Wynik poznasz po uzasadnieniu."}</p>
      </>}
      {phase === "change" && <>
        <h2 tabIndex={-1}>Sprawdź na ilustracji</h2>
        <p>{task.instruction}</p>
        <Setting id={id} name={task.key} input={input} onChange={set} />
        <button className="lab-shortcut" onClick={() => set(task.key, reached ? task.before[task.key] : task.target)}>
          {reached ? <>Przywróć początek <ArrowCounterClockwise /></> : <>{task.action} <ArrowRight /></>}
        </button>
        <button className="lab-primary" disabled={!reached} onClick={() => dispatch({ type: "observe" })}>
          Przejdź do wniosku <ArrowRight />
        </button>
      </>}
      {phase === "reason" && <>
        <p className="lab-choice">Twój wybór: <strong>{task.answers[attempt.answer]}</strong></p>
        <h2 tabIndex={-1}>{task.evidence}</h2>
        <Responses choices={task.reasons} pick={value => dispatch({ type: "reason", value })} />
      </>}
      {phase === "complete" && <Feedback trial={trial} dispatch={dispatch} mode={mode} next={next} />}
      {phase !== "complete" && attempt.helped && <small className="lab-note">Ta próba jest zapisana jako próba ze wsparciem.</small>}
    </section>
  </div>;
}

const loadHeight = () => loadSession("wysokosc");

function HeightWorkspace({ workspace, Decoder, onSources }) {
  const [book, dispatch, durable] = usePractice(sessionKey("wysokosc"), loadHeight, saveSession, updateWorkspace);
  const apply = event => dispatch("free", event);
  const warning = !durable && <p role="status">Zapis jest niedostępny. Po ponownym otwarciu Chmurnika ustawienia mogą zniknąć.</p>;
  if (workspace === "decoder") return <>
    {warning}
    <Decoder reader={book.reader} onReader={dispatch} onSources={onSources}
      terrain={book.free.terrain} pressure={levels[book.free.level]}
      setPressure={pressure => apply({ type: "set", key: "level", value: levels.indexOf(pressure) })}
      setTerrain={value => apply({ type: "set", key: "terrain", value })} />
  </>;
  return <section className="lab height-workspace" data-paused={book.paused} aria-label="Balon i klif">
    {warning}
    <FreeBench state={book} dispatch={apply} />
    <div className="height-further">
      <p>Wysokość nad morzem (MSL) i nad gruntem (AGL) w atmosferze standardowej. Na prawdziwej mapie sprawdź wysokość warstwy dla wybranego miejsca i czasu.</p>
      <div className="lab-inline">
        <a className="lab-pill" href="#/laboratorium/wysokosc" onClick={() => dispatch("guide")}>Z przewodnikiem <ArrowRight /></a>
        <a className="lab-text" href="#/layers/decoder">Czytnik Windy <ArrowRight /></a>
        <a className="lab-text" href="#/learn/warstwy">Lekcja o warstwach <BookOpen /></a>
      </div>
    </div>
    <details className="lab-notes">
      <summary>Jak to działa? Model i źródła</summary>
      <Reference id="wysokosc" />
    </details>
  </section>;
}

function Station({ station, lessonHref }) {
  const { id, title } = station;
  const [state, setState] = useState(() => loadSession(id));
  const [durable, setDurable] = useState(() => !isTemporary(sessionKey(id)));
  const [reading, setReading] = useState(false);
  const [reduced, setReduced] = useState(() => typeof window !== "undefined" && window.matchMedia(reducedQuery).matches);
  const live = useRef(state);
  const focus = useRef(null);
  const { mode, paused } = state;
  const trial = activeTrial(state);
  const next = stations[(stations.indexOf(station) + 1) % stations.length];

  function dispatch(event) {
    const current = live.current;
    const updated = update(current, event);
    if (updated === current) return;
    if (event.type === "mode" || event.type === "repeat" || event.type === "move") setReading(false);
    live.current = updated;
    setDurable(saveSession(updated));
    setState(updated);
  }
  useEffect(() => {
    const motion = window.matchMedia(reducedQuery);
    const change = () => setReduced(motion.matches);
    const receive = event => {
      if (event.key !== sessionKey(id) && event.key !== null) return;
      live.current = loadSession(id);
      setReading(false);
      setState(live.current);
    };
    motion.addEventListener("change", change);
    const leave = () => {
      if (location.hash.split("/")[2] === id) return;
      const current = live.current;
      const updated = update(current, { type: "help" });
      if (updated !== current) saveSession(updated);
    };
    window.addEventListener("hashchange", leave, true);
    window.addEventListener("storage", receive);
    return () => {
      motion.removeEventListener("change", change);
      window.removeEventListener("hashchange", leave, true);
      window.removeEventListener("storage", receive);
    };
  }, [id]);

  useLayoutEffect(() => {
    if (!focus.current) return;
    const node = focus.current.querySelector(".lab-inquiry h2, #lab-free");
    node?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [mode, trial?.index, trial?.phase]);

  const help = () => dispatch({ type: "help" });
  const concealed = mode === "test" && trial.phase !== "complete";

  return <main className="lab lab-station" data-paused={paused || reduced} ref={focus}>
    <nav className="lab-top" aria-label="Nawigacja doświadczenia">
      <a href="#/laboratorium" onClick={help}><ArrowLeft /> Laboratorium</a>
      <div>
        {!reduced && <button aria-pressed={paused} onClick={() => dispatch({ type: "pause" })}>
          {paused ? <Play weight="fill" /> : <Pause weight="fill" />} {paused ? "Wznów ruch" : "Wstrzymaj ruch"}
        </button>}
        <a href={lessonHref} onClick={help}><BookOpen /> Lekcja</a>
      </div>
    </nav>
    <div className="lab-heading">
      <h1 tabIndex={-1}>{title}</h1>
      <nav className="lab-modes" aria-label="Tryb pracy">
        {Object.entries(modes).map(([key, text]) => <button key={key} aria-pressed={key === mode}
          onClick={() => dispatch({ type: "mode", value: key })}>{text}</button>)}
      </nav>
    </div>
    {!durable && <p className="lab-storage" role="status">Zapis jest niedostępny. Po ponownym otwarciu Chmurnika próby mogą zniknąć.</p>}
    {mode === "free" ? <FreeBench state={state} dispatch={dispatch} reduced={reduced} />
      : <Exercise state={state} dispatch={dispatch} reduced={reduced} next={next} />}
    {!concealed && <div className="lab-notes">
      <button className="lab-row" aria-expanded={reading} onClick={() => {
        if (!reading) help();
        setReading(!reading);
      }}><Lightbulb />Jak to działa? Model i źródła <CaretDown /></button>
      {reading && <Reference id={id} />}
    </div>}
    {concealed && <p className="lab-note">Model i źródła zobaczysz po odpowiedzi i uzasadnieniu.</p>}
    {id === "wysokosc" && !concealed && <a className="lab-text" href="#/layers/decoder" onClick={help}>
      Czytnik Windy <ArrowRight />
    </a>}
    {id === "virga" && !concealed && <a className="lab-text" href="#/atlas/encyclopedia/virga" onClick={help}>
      Virga w indeksie WMO <ArrowRight />
    </a>}
  </main>;
}

function LaboratoryPage({ station, from, resumeLesson, today, previewLabel }) {
  useLayoutEffect(() => {
    const initial = document.title;
    document.title = (station ? station.title + " · " : "") + "Laboratorium pogody · Chmurnik"
      + (previewLabel ? " · " + previewLabel : "");
    document.querySelector(".lab h1")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => { document.title = initial; };
  }, [station, from, previewLabel]);
  if (!station) return <Catalogue today={today} />;
  const origin = station.lessons.includes(from);
  const lessonHref = "#/learn/" + (origin ? from : station.lessons[0]) + (origin && resumeLesson ? "/czytaj" : "");
  if (station.id === "metar") return <MetarStation from={from} lessonHref={lessonHref} today={today} />;
  return <Station key={station.id} station={station} lessonHref={lessonHref} />;
}

export default function Laboratory(props) {
  if (props.workspace === "wind") return <CloudDrift />;
  return props.workspace ? <HeightWorkspace {...props} /> : <LaboratoryPage {...props} />;
}
