import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowCounterClockwise, BookOpen, Check, Info, MapTrifold } from "@phosphor-icons/react";
import { usePractice, unsavedPractice } from "../laboratory/metar/usePractice.js";
import { useHeightPractice } from "../laboratory/useHeightPractice.js";
import { levels as pressureLevels, ground, heightReading } from "../laboratory/height.js";
import { getSources } from "../data/sources.js";
import { weatherLessonLinks, weatherWorkshopCatalog } from "../lib/weather-lesson-links.js";
import { getWeatherLayer } from "../data/weather-layers.js";
import { windyReadingSteps } from "../data/layers-copy.js";
import { topicFor, nextTopic, readings } from "./chapters.js";
import { LayerBar, LayerList, Toolbox } from "./Navigation.jsx";
import { Sheet, Reveal, Outside } from "./Study.jsx";
import { Gauge, Options } from "./Instruments.jsx";
import { missions } from "./reader-cases.js";
import { readerKey, loadReader, saveReader, updateReader, phase, progress, result } from "./reader-progress.js";
import { fields, points, readMap, describeMap, levels } from "./reader-model.js";
import { adjustment, ReaderMap } from "./ReaderMap.jsx";
import "./studio.css";
import "./reader.css";

const modes = [["guide","Lekcja"], ["free","Własna mapa"], ["test","Sprawdź się"]];
const name = (task, i) => task.choices ? task.choices[i] : points[i].name;
const modeFor = index => index === 0 ? "guide" : index === "free" ? "free" : "test";

function Response({ task, row, stage, selection, select, submit, open, next, repeat }) {
  const { current, first } = row;
  if (stage === "change") return <p className="wr-locked">Twój wybór: <b>{name(task, current.decision)}</b></p>;
  if (stage === "result") {
    const right = result(task, current);
    const goodChoice = current.decision === task.decision;
    return <div className="wr-result" tabIndex="-1">
      <div className="ws-feedback" data-ok={right} role="status">
        <b>{right ? <><Check aria-hidden="true" weight="bold" />Trafny wybór i uzasadnienie.</>
          : goodChoice ? "Dobry wybór. Przyjrzyj się uzasadnieniu." : "Spójrz jeszcze raz na odczyt."}</b>
        {!goodChoice && <p>Twój wybór: {name(task, current.decision)}. Poprawnie: <b>{name(task, task.decision)}</b>.</p>}
        {current.reason !== task.reason && <p>Uzasadnienie: {task.reasons[task.reason]}</p>}
      </div>
      <p>{task.explanation}</p>
      <p className="wr-first">Pierwsza próba: {result(task, first) ? "obie części trafne" : "do powtórki"}{first.helped
        ? first.decisionHelped ? " · z pomocą" : " · pomoc po wyborze" : " · bez pomocy"}.</p>
      <button type="button" className="ws-primary" onClick={next}>
        {task.field ? "Sprawdź się na innej mapie" : task.scale ? "Następna warstwa" : task.choices ? "Odczytaj skalę" : "Drugie zadanie"}<ArrowRight aria-hidden="true" />
      </button>
      <div className="wr-repeat">
        <button type="button" className="ws-link" onClick={repeat}><ArrowCounterClockwise aria-hidden="true" />Powtórz</button>
        <button type="button" className="ws-link" onClick={() => open("free")}>Zmieniaj dane na mapie</button>
      </div>
    </div>;
  }
  const why = stage === "reason";
  const choices = why ? task.reasons : task.scale ? null : task.choices;
  return <div className="wr-response">
    {why && <p className="wr-locked">Twój wybór: <b>{name(task, current.decision)}</b></p>}
    {choices ? <div className="ws-choice-list" role="group" aria-label={why ? "Uzasadnienie" : "Twój wybór"}>
      {choices.map((choice, i) => <button key={i} type="button" aria-pressed={i === selection} onClick={() => select(i)}>
        <span aria-hidden="true">{String.fromCharCode(i + 65)}</span>{choice}
      </button>)}
    </div> : <p className="wr-locked">{selection === null ? (task.scale ? "Wybierz przedział na skali." : "Wybierz miejsce na mapie.") : <>Twój wybór: <b>{name(task, selection)}</b></>}</p>}
    <button type="button" className="ws-primary" onClick={submit} disabled={selection === null}>
      {why ? "Sprawdź odpowiedź" : task.field ? "Zapisz i sprawdź na mapie" : "Zatwierdź i uzasadnij"}<ArrowRight aria-hidden="true" />
    </button>
    {current.helped && <p className="wr-first">Próba z pomocą. Pomoc nie zmieni pierwszego wyboru.</p>}
  </div>;
}

function FreeMap({ id, scene, set, height, updateHeight }) {
  const surface = scene.level === "surface";
  const reading = heightReading(height);
  const control = key => {
    const [label, options] = adjustment(id, key);
    return <Options title={label} options={options} value={scene[key]} set={value => set(key, value)} />;
  };
  return <div className="wr-free">
    {control("model")}
    {control("hour")}
    {id === "cloud-bands" && control("band")}
    {fields[id].near && <>
      <p>Poziom · {surface ? "przy powierzchni" : "ciśnienie w hektopaskalach"}</p>
      <Options className="wr-levels" title="Poziom nad ziemią lub ciśnienie" value={scene.level}
        options={levels.map(level => [level, level === "surface" ? fields[id].near + " m" : level + " hPa"])}
        set={level => {
          if (level !== "surface") updateHeight("level", pressureLevels.indexOf(level));
          set("surface", level === "surface");
        }} />
      {!surface && <div className="wr-terrain">
        <Gauge label="Teren lotniska" min={ground.min} max={ground.max} step={ground.step}
          value={height.terrain} set={value => { set("place", 0); updateHeight("terrain", value); }}
          display={height.terrain + " m n.p.m."} />
        <p>Lotnisko: <strong>{reading.title.toLowerCase()}</strong>. Poziom {reading.pressure} hPa to orientacyjnie {reading.altitude} m n.p.m.</p>
        <a href="#/layers/lab">Zobacz ten poziom nad klifem <ArrowRight aria-hidden="true" /></a>
      </div>}
    </>}
  </div>;
}

const windyTip = topic => ({
  "cloud-base": "Wybierz „Podstawę chmur”. Odczytaj wysokość nad gruntem modelu. W górach porównaj jego teren z wysokością miejsca, które Cię interesuje.",
  "cloud-tops": "Otwórz opis wierzchołków chmur. Sprawdź, względem czego podano wysokość i jakich chmur dotyczy. Podstawa z innej warstwy nie musi do nich należeć.",
  temperature: "Wybierz temperaturę przy powierzchni. Zostaw ten sam model, miejsce i godzinę, a potem zmień poziom z 2 m na powierzchnię ciśnienia.",
})[topic.id] || topic.windy;

function Footnotes({ topic, scene }) {
  const layer = getWeatherLayer(topic.id);
  const links = [...getSources(layer.sourceIds), ...topic.citations.map(k => readings[k])];
  const unique = new Map(links.map(item => [item.url, item.label]));
  const [license, set] = useState(0);
  const reading = readMap(topic.id, scene);
  return <div className="ws-text">
    <h3>Jak odczytać ten przykład?</h3>
    <p><b>{reading.site.name} · {reading.label}</b> · {reading.reference} · {reading.time} · model {reading.model}</p>
    <p>{describeMap(topic.id, scene)}</p>
    <p>Model A i B to dwie wymyślone prognozy. UTC oznacza czas uniwersalny. Kolory i uproszczone obszary są tylko do ćwiczeń. W Windy zawsze sprawdź bieżącą legendę.</p>
    <p><b>Jednostka:</b> {layer.unit}.</p>
    <p>{layer.reference}</p>
    <p><b>Uważaj:</b> {layer.trap}</p>
    <Reveal title="Co jeszcze warto sprawdzić?">
      <ol>{layer.compare.map(item => <li key={item}>{item}</li>)}</ol>
    </Reveal>
    <Reveal title="Cztery kroki na dowolnej mapie">
      <ol>{windyReadingSteps.map(([n, title, copy]) => <li key={n}><b>{title}.</b> {copy}</li>)}</ol>
    </Reveal>
    <h3>W Windy</h3><p>{windyTip(topic)}</p>
    <h3>Dla kursantów lotniczych</h3>
    <Options title="Poziom szkolenia" value={license} set={set} options={[[0, "SPL"],[1, "PPL"],[2, "ATPL"]]} />
    <p>{topic.pro[license]}</p>
    <p className="ws-meta">Materiał szkoleniowy. Nie zastępuje odprawy ani przygotowania do lotu.</p>
    <h3>Źródła do tej warstwy</h3>
    <ul className="ws-source-links">
      {[...unique].map(([url, label]) => <li key={url}><Outside url={url}>{label}</Outside></li>)}
    </ul>
  </div>;
}

function Exercise({ id, book, act, open, pick, height, adjust, move, scene }) {
  const layer = book.layers[id];
  const index = layer.current;
  const mode = modeFor(index);
  const free = mode === "free";
  const row = layer.trials[index];
  const task = missions[id][index];
  const stage = free ? "free" : phase(task, row.current);
  const [selection, select] = useState(null);
  const [retry, setRetry] = useState(false);
  const progressTitle = mode === "guide" ? { predict:"1. Przewidź", change:"2. Porównaj", reason:"3. Wyjaśnij", result:"Wniosek" }[stage]
    : free ? "Własna mapa" : "Zadanie " + index + " z 3";
  const prompt = free ? "Dotknij miejsca na mapie. Zmień jedno ustawienie i porównaj odczyty."
    : stage === "change" ? task.action
    : stage === "reason" ? (task.field ? "Co wyjaśnia oba odczyty?" : "Na czym opierasz swój wybór?")
    : stage !== "result" ? task.prompt : null;
  const change = value => {
    if (value !== task.target) { setRetry(true); return; }
    act("observe", value);
    move();
  };
  const set = (key, value) => key === "band" ? adjust("cloudBand", value) : act(key, value);
  const topic = topicFor(id);
  return <div className="wr-work" data-stage={stage}>
    <header className="wr-intro">
      <p className="wr-kicker">Jak czytać Windy <span>{progressTitle}</span></p>
      <h1 tabIndex="-1">{free ? topic.name : task.title}</h1>
      {prompt && <p className="wr-prompt">{prompt}</p>}
    </header>
    <ReaderMap id={id} scene={scene} stage={stage} task={task} point={selection} choose={select}
      change={change} inspect={place => set("place", place)} />
    <div className="wr-controls">
      {free ? <FreeMap id={id} scene={scene} set={set} height={height.free}
        updateHeight={(key, value) => adjust("free", { type:"set", key, value })} /> :
        <Response task={task} row={row} stage={stage} selection={selection} select={select} open={open}
          submit={() => { act(stage === "reason" ? "justify" : "decide", selection); move(); }}
          next={() => index === missions[id].length - 1 ? pick(nextTopic(id).id) : open(index + 1)}
          repeat={() => { act("repeat"); move(); }} />}
      {stage === "change" && retry && <p role="status" className="ws-feedback">To nie ta zmiana. {task.action}</p>}
      {mode === "test" && <Options title="Zadanie" options={[[1,"Miejsce"],[2,"Wniosek"],[3,"Skala"]]} value={index} set={open} className="wr-tests" />}
    </div>
    {(free || stage === "result") && <div className="wr-conclusion">
      {free && <p aria-live="polite">{describeMap(id, scene)}</p>}
      <p><b><MapTrifold aria-hidden="true" /> W Windy</b>{windyTip(topic)}</p>
    </div>}
  </div>;
}

export default function Reader({ initialLayer, from, navigate, onSources, children }) {
  const [height, adjust, heightSaved] = useHeightPractice();
  const [book, dispatch, durable] = usePractice(readerKey, loadReader, saveReader, updateReader);
  const id = getWeatherLayer(initialLayer) ? initialLayer : height.reader.layerId;
  const topic = topicFor(id);
  const origin = from === topic.route ? from : null;
  const layer = book.layers[id];
  const index = layer.current;
  const mode = modeFor(index);
  const active = layer.trials[index]?.current;
  const stage = active ? phase(missions[id][index], active) : "free";
  const attempt = active?.decision ?? "-";
  const reveal = mode !== "test" || stage === "result";
  const [sheet, show] = useState(null);
  const [focus, requestFocus] = useState(0);
  const area = useRef(null);
  const move = () => requestFocus(n => n + 1);
  const act = (type, value) => dispatch(id, { type, value });
  useEffect(() => {
    if (height.reader.layerId !== id) adjust("layerId", id);
    show(null);
  }, [id]);
  useLayoutEffect(() => {
    if (!focus) return;
    const root = area.current;
    const compact = root.offsetWidth < 53 * parseFloat(getComputedStyle(root).fontSize);
    const feedback = root.querySelector(".wr-result");
    const target = feedback && compact ? feedback : root.querySelector(".wr-intro");
    (feedback || root.querySelector("h1")).focus({ preventScroll:true });
    if (target.getBoundingClientRect().top < 12 || target.getBoundingClientRect().bottom > innerHeight - 80)
      target.scrollIntoView({ behavior:"instant", block:"start" });
  }, [focus]);
  function pick(key) {
    show(null);
    if (key === id) return;
    if (active?.decision != null) act("help");
    navigate("layers/decoder/" + key, { replace:true });
    move();
  }
  function open(key) {
    act("open", key);
    move();
  }
  function panel(key) {
    if (key === "info" && mode !== "free") act("help");
    show(key);
  }
  const topicTitle = { topic:"Warstwy na mapie", more:"Pozostałe narzędzia", info:topic.name, help:"Zasady próby" };
  const summary = progress(id, layer);
  const task = missions[id][index];
  const scene = task ? {
    ...task.scene,
    ...(active.observed ? { [task.field]:task.target } : {}),
    ...(!task.choices && active.decision !== null && {
      place:stage === "result" ? task.decision : active.decision,
    }),
  }
    : { ...book.free, band:height.reader.cloudBand, terrain:height.free.terrain, level:book.free.surface ? "surface" : pressureLevels[height.free.level] };
  return <main className="page ws ws-app wr" data-current={id} ref={area}
    onClick={event => { if (active?.decision != null && event.target.closest("a")) act("help"); }}>
    <LayerBar reader topic={topic} from={origin} show={panel} reveal={reveal} modes={modes} mode={mode}
      setMode={value => open(value === "free" ? value : value === "test" ? layer.test : 0)} />
    {(!durable || !heightSaved) && <p className="ws-meta" role="status">{unsavedPractice}</p>}
    <Exercise key={id + ":" + index + ":" + stage + ":" + attempt} {...{ id, book, act, open, pick, height, adjust, move, scene }} />
    <nav className="ws-else" aria-label="Materiały do ćwiczenia">
      <button type="button" className="ws-link" onClick={() => panel("topic")}>
        <MapTrifold aria-hidden="true" />Próby: {summary.answered}/4 · {topic.name}
      </button>
      {summary.review.length > 0 && <button type="button" className="ws-link" onClick={() => {
        open(summary.review[0]);
        act("repeat");
      }}><ArrowCounterClockwise aria-hidden="true" />Do powtórki: {summary.review.length}</button>}
      {reveal && <button type="button" className="ws-link" onClick={() => {
        if (mode === "guide") act("help");
        onSources(getWeatherLayer(id).sourceIds);
      }}><Info aria-hidden="true" />Źródła</button>}
      <a href={"#/learn/" + topic.route + "/czytaj"}><BookOpen aria-hidden="true" />{origin ? "Wróć do lekcji" : "Powiązana lekcja"}</a>
    </nav>
    {children}
    {sheet && <Sheet name={topicTitle[sheet]} onClose={() => show(null)}>
      {sheet === "topic" && <LayerList picked={id} choose={pick} describe={t => {
        const s = progress(t.id, book.layers[t.id]);
        return <><small>{missions[t.id][0].title}</small>
          {s.answered > 0 && <small>Próby: {s.answered}/4 · trafnie bez pomocy za pierwszym razem: {s.independent}</small>}</>;
      }}><p>Każda warstwa ma jedną próbę z przewodnikiem i trzy zadania na innych danych.</p></LayerList>}
      {sheet === "info" && <Footnotes topic={topic} scene={scene} />}
      {sheet === "help" && <div className="ws-text">
        <p>Wskaż miejsce na mapie albo wybierz odpowiedź. Zatwierdź wybór, a potem go uzasadnij. Wynik zobaczysz po obu krokach.</p>
        <p>Otwarcie objaśnień oznacza próbę z pomocą. Powtórzenie nie nadpisze pierwszej odpowiedzi.</p>
        <button type="button" className="ws-primary" onClick={() => panel("info")}>Pokaż objaśnienia</button>
      </div>}
      {sheet === "more" && <>
        <Toolbox reader topic={topic} />
        <div className="ws-text">
          <h3>Ćwiczenia z przewodnikiem</h3>
          {weatherLessonLinks(topic.route, import.meta.env.BASE_URL).map(item =>
            <p key={item.href}><a href={item.href}>{item.title}</a></p>)}
          <p><a href={weatherWorkshopCatalog(import.meta.env.BASE_URL)}>Wszystkie doświadczenia i ćwiczenia</a></p>
          <p><Outside url="https://www.windy.com/">Otwórz Windy w przeglądarce</Outside></p>
        </div>
      </>}
    </Sheet>}
  </main>;
}
