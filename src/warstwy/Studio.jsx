import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { isTemporary, writeProgress } from "../laboratory/progress.js";
import {
  ArrowRight, ArrowCounterClockwise, BookOpen, CaretDown, CaretRight,
  Check, Info, Images, SquaresFour, Stack,
} from "@phosphor-icons/react";
import { initialModels } from "./model.js";
import { changeTrial, loadBook, storageKey, score, switchMode, practiceSummary, revisit } from "./progress.js";
import { topics, nextTopic, topicFor } from "./chapters.js";
import { instruction, startStep } from "./guided.js";
import { Sheet, Explanation, PhotoLab, Test, LessonLink } from "./Study.jsx";
import { Options } from "./Instruments.jsx";
import { CloudBase, Wind, Tops } from "./Valley.jsx";
import { Bands, Humidity, Temperature, Rain, Energy } from "./Experiments.jsx";
import { clouds } from "../data/clouds.js";
import { art } from "./art.js";
import "./studio.css";

const layers = {
  "cloud-base": [CloudBase, "warstwy-spojrzenia"], wind: [Wind, "warstwy-dolina"],
  "cloud-tops": [Tops, "warstwy-przekroj"], "cloud-bands": [Bands, "plate-sc"],
  temperature: [Temperature, "balon"], humidity: [Humidity, "okno"],
  "rain-thunder": [Rain, "deszcz"], cape: [Energy, "plate-incus"],
};
const modes = [["guide", "Krok po kroku"], ["play", "Eksperyment"], ["test", "Sprawdź się"]];
const links = [
  ["layers/decoder","Czytnik Windy"], ["layers/lab","Balon i klif"],
  ["layers/wind","Wiatr z nieba"], ["layers/metar","METAR / TAF"],
  ["layers/hazards","Zagrożenia"], ["layers/sounding","Sondaż i Skew-T"],
  ["learn","Pełne lekcje"], ["laboratorium","Laboratorium pogody"],
];
const ids = topics.map(t => t.id);
const keys = ids.map(storageKey);
const readBook = () => loadBook(ids, () => window.localStorage);

function Index({ picked, choose, book, review }) {
  const summary = practiceSummary(book, ids);
  const first = summary.review[0];
  return <div className="ws-index">
    {summary.answered ? <div className="ws-overview">
      <b>Zadania: {summary.answered} z {summary.total}</b>
      <p>Trafnie za pierwszym razem bez wskazówki: {summary.independent}.</p>
      {first && <button className="ws-review" type="button" onClick={() => review(first)}>
        <ArrowCounterClockwise aria-hidden="true" />
        <span>Do powtórki: {summary.review.length}<small>{topicFor(first.id).name} · przypadek {first.index + 1}</small></span>
        <ArrowRight aria-hidden="true" />
      </button>}
    </div> : <p>W każdej warstwie masz trzy kroki z przewodnikiem, swobodny eksperyment i cztery zadania na innych danych.</p>}
    {topics.map(topic => {
      const [, cover] = layers[topic.id];
      const record = book[topic.id];
      const result = score(record);
      return <button type="button" key={topic.id} onClick={() => choose(topic.id)}
        aria-current={picked === topic.id ? "page" : undefined} data-layer-id={topic.id}>
        <span className="ws-swatch" aria-hidden="true"><img src={art[cover]} alt="" /></span>
        <span><b>{topic.name}</b><small>{topic.line}</small>
          {(record.completed > 0 || result.answered > 0) &&
            <small>Kroki: {record.completed}/3 · Zadania: {result.answered}/4</small>}
        </span>
        <CaretRight aria-hidden="true" />
      </button>;
    })}
  </div>;
}

function Toolbox({ inline, route }) {
  return <div className="ws-index ws-links">
    {!inline && <p>Ćwiczenia w tym pliku działają bez sieci. Te odnośniki otworzą publiczną wersję Chmurnika w internecie.</p>}
    <LessonLink inline={inline} path={"learn/" + route + "/czytaj"}>Lekcja do tej warstwy</LessonLink>
    {links.map(([path,label]) => <LessonLink key={path} inline={inline} path={path}>{label}</LessonLink>)}
  </div>;
}

function Workshop({ record, topic, change, move, photo, next, mode, verdict, setVerdict }) {
  const { id, step } = record;
  const [Scene] = layers[id];
  const free = record.mode === "play";
  const values = record[record.mode];
  const task = free ? null : instruction(id, step, values);
  const completed = !free && record.checked && task.ok;
  function update(patch) {
    if (Object.entries(patch).every(([k,v]) => values[k] === v)) return;
    setVerdict(false);
    change({ ...record, [record.mode]: { ...values, ...patch }, checked: free && record.checked });
  }
  function primary() {
    if (free) return mode("test");
    if (completed) {
      if (step === 2) return mode("test");
      change({ ...record, checked: false, step: step + 1, guide: startStep(id, step + 1) });
      setVerdict(false);
      move("question");
      return;
    }
    if (task.ok) change({ ...record, checked: true, completed: Math.max(step + 1, record.completed) });
    setVerdict(true);
    move("answer");
  }
  function rewind() {
    change(free ? { ...record, play: { ...initialModels[id] } } :
      { ...record, checked: false, step: 0, guide: startStep(id, 0) });
    setVerdict(false);
    move("question");
  }
  const action = free ? "Sprawdź się na innych danych" :
    completed ? step === 2 ? "Przejdź do zadań" : "Następny krok" :
      verdict ? "Sprawdź ponownie" : task.action;

  return <div className={"ws-work ws-" + id + (free ? " ws-play" : "")} data-step={free ? "free" : step}>
    <div className="ws-question">
      <div className="ws-progress">
        {!free && <span className="ws-stitches" aria-hidden="true">
          {[0,1,2].map(n => <i key={n} data-now={n <= step} />)}
        </span>}
        {free ? "Swobodna próba" : "Z przewodnikiem"}
        <button type="button" className="ws-round ws-rewind" onClick={rewind}
          title={free ? "Przywróć ustawienia" : "Powtórz od początku"}
          aria-label={free ? "Przywróć ustawienia" : "Powtórz od początku"}>
          <ArrowCounterClockwise aria-hidden="true" /></button>
      </div>
      <h1 tabIndex="-1" data-target="question">{free ? topic.line : task.title}</h1>
      <p>{free ? topic.play : task.task}</p>
    </div>
    <Scene s={values} update={update} step={step} free={free} />
    <div className="ws-result">
      <div className="ws-response-box" role="status" aria-atomic="true">
        {(verdict || completed) && !free && <p data-target="answer" tabIndex="-1" className="ws-feedback" data-ok={task.ok}>
          {task.ok && <Check aria-label="Dobrze" weight="bold" />}{task.feedback}</p>}
      </div>
      {completed && id === "cloud-base" && step === 2 && <button className="ws-photo-tap" type="button" onClick={photo}>
        <Images aria-hidden="true" />Porównaj z fotografiami</button>}
      <button className="ws-primary" data-primary type="button" onClick={primary}>
        {action}<ArrowRight aria-hidden="true" /></button>
      {completed && step === 2 && <div className="ws-final-step">
        <button type="button" className="ws-link" onClick={() => mode("play")}>Eksperymentuj</button>
        <button type="button" className="ws-link" onClick={next}>Następna warstwa</button>
      </div>}
      <p className="ws-warning">Dane ćwiczeniowe, nie prognoza.</p>
      <button type="button" className="ws-link ws-again" onClick={rewind}>
        <ArrowCounterClockwise aria-hidden="true" />{free ? "Przywróć ustawienia" : "Powtórz od początku"}
      </button>
    </div>
  </div>;
}

function jump(area, target) {
  const focus = area?.querySelector('[data-target="' + target + '"]');
  if (!focus) return;
  const viewport = window.visualViewport?.height || window.innerHeight;
  const bottom = document.querySelector(".bottom-nav")?.getBoundingClientRect();
  const top = document.querySelector(".app-header")?.getBoundingClientRect();
  const edge = top && top.top <= 1 ? Math.max(10, top.bottom + 10) : 10;
  const floor = bottom && bottom.width > 0 ? Math.min(viewport, bottom.top) - 12 : viewport - 12;
  const rect = focus.getBoundingClientRect();
  // Keep the experiment in sight. Include the next button, and the optional
  // photo comparison above it, without scrolling a short answer to mid-screen.
  const next = target === "answer" && area.querySelector("[data-primary]")?.getBoundingClientRect();
  const end = next ? Math.min(next.bottom, rect.top + floor - edge) : rect.bottom;
  focus.focus({ preventScroll: true });
  if (rect.top < edge || end > floor) {
    const distance = next && rect.top >= edge ? end - floor : rect.top - edge;
    window.scrollBy({ top: distance, behavior: "instant" });
  }
}

export default function Studio({ initialLayer, onPick, offline, from }) {
  const inline = !offline;
  const [model, setModel] = useState(readBook);
  const [sheet, show] = useState(null);
  const [verdict, setVerdict] = useState(false);
  const [pending, setPending] = useState(null);
  const area = useRef(null);
  const topic = topicFor(initialLayer);
  const id = topic.id;
  const record = model.book[id];
  const test = record.mode === "test";
  const reveal = !test || record.trials[record.current].done;
  const prior = useRef(id);
  const origin = from === topic.route ? from : null;
  const photos = clouds.find(c => c.id === "stratus").images.slice(0, 2).map((photo, i) => ({
    ...photo, src: offline ? offline.photos[i] : import.meta.env.BASE_URL + photo.src,
  }));
  function save(changed) {
    writeProgress(storageKey(changed.id), changed);
    const temporary = keys.some(isTemporary);
    setModel(prev => ({ book: { ...prev.book, [changed.id]: changed }, temporary }));
  }
  useEffect(() => {
    function receive(event) {
      if (event.type === "pageshow" && !event.persisted) return;
      if (event.key != null && !keys.includes(event.key)) return;
      // A suspended tab may receive several events together. Read the newest
      // state, not the intermediate value attached to an older event.
      setModel(readBook());
      if (event.key == null || event.key === storageKey(id)) {
        setVerdict(false);
        show(s => s === "topic" || s === "more" ? s : null);
      }
    }
    window.addEventListener("storage", receive);
    window.addEventListener("pageshow", receive);
    return () => {
      window.removeEventListener("storage", receive);
      window.removeEventListener("pageshow", receive);
    };
  }, [id]);
  function move(target) { setPending({target}); }
  useLayoutEffect(() => {
    if (prior.current !== id) {
      prior.current = id;
      setVerdict(false);
      show(null);
      window.scrollTo({ top: 0, behavior: "instant" });
      area.current?.querySelector("h1")?.focus({ preventScroll: true });
    }
  }, [id]);
  useLayoutEffect(() => {
    if (!pending) return;
    jump(area.current, pending.target);
    setPending(null);
  }, [pending]);
  function pick(next) {
    show(null);
    if (next !== id) {
      setVerdict(false);
      onPick(next);
    }
  }
  function review({id:nextId, index}) {
    save(revisit(model.book[nextId], index));
    pick(nextId);
    if (nextId === id) move("question");
  }
  function mode(name) {
    if (name === record.mode) return;
    save(switchMode(record, name));
    setVerdict(false);
    move("question");
  }
  const close = () => show(null);
  const seePhoto = () => show("photo");
  const next = () => pick(nextTopic(id).id);
  const name = {
    topic: "Osiem warstw", more: "Pozostałe narzędzia", photo: "Stratus z dwóch stron",
    info: topic.name, help: "Wskazówka",
  }[sheet];
  function hint() {
    save(changeTrial(record, "help"));
    show("info");
  }
  return <main className={"ws " + (inline ? "page ws-app" : "ws-file")} ref={area} data-current={id}>
    <div className="ws-bar"><div className="ws-top">
      {!inline && <img className="ws-word" alt="CHMURNIK" src={offline.brand} />}
      <button type="button" className="ws-pick" aria-label={"Wybierz warstwę. Teraz: " + topic.name}
        aria-haspopup="dialog" onClick={() => show("topic")}>
        <Stack aria-hidden="true" /><span>{topic.name}</span><CaretDown aria-hidden="true" /></button>
      <button type="button" className="ws-round ws-info" aria-haspopup="dialog"
        aria-label={reveal ? "Objaśnienia i źródła" : "Zasady próby i pomoc"} onClick={() => show(reveal ? "info" : "help")}>
        <Info aria-hidden="true" /><span>{reveal ? "Objaśnienia" : "Zasady"}</span></button>
      <button type="button" className="ws-round ws-menu" aria-label="Pozostałe narzędzia" aria-haspopup="dialog"
        onClick={() => show("more")}><SquaresFour aria-hidden="true" /><span>Narzędzia</span></button>
    </div>
    <Options title="Jak ćwiczyć?" value={record.mode}
      options={record.mode === "guide" ? [["guide", "Krok " + (record.step + 1) + " z 3"], ...modes.slice(1)] : modes}
      set={mode} className="ws-path" /></div>
    {model.temporary && <p className="ws-meta" role="status">Zapis lokalny jest niedostępny. Odświeżenie lub zamknięcie karty może usunąć ostatnie odpowiedzi.</p>}
    {test ? <Test key={id} {...{ topic, record, change:save, move, next }} openHelp={hint} /> :
      <Workshop key={id} {...{ topic, record, change:save, move, photo:seePhoto, next, mode, verdict, setVerdict }} />}
    <nav className="ws-else" aria-label="Dalsza nauka">
      {reveal && id === "cloud-base" && <button type="button" className="ws-link" onClick={seePhoto}>
        <Images aria-hidden="true" />Prawdziwe zdjęcia</button>}
      {reveal && <button type="button" className="ws-link" onClick={() => show("info")}>
        <BookOpen aria-hidden="true" />Jak czytać Windy? Źródła</button>}
      {reveal && <LessonLink inline={inline} path={"learn/" + (origin || topic.route) + "/czytaj"}>
        {origin ? "Wróć do lekcji" : "Powiązana lekcja"}</LessonLink>}
      <button type="button" className="ws-link" onClick={() => show("topic")}><Stack aria-hidden="true" />Wszystkie warstwy</button>
      {!inline && <button type="button" className="ws-link ws-file-menu" onClick={() => show("more")}>
        <SquaresFour aria-hidden="true" />Inne narzędzia</button>}
    </nav>
    {!inline && <p className="ws-private">Prywatny szkic 1.6 · Wyniki zostają w tej przeglądarce.</p>}
    {sheet && <Sheet name={name} onClose={close}>
      {sheet === "topic" && <Index picked={id} choose={pick} book={model.book} review={review} />}
      {sheet === "more" && <Toolbox inline={inline} route={topic.route} />}
      {sheet === "info" && <Explanation topic={topic} inline={inline} />}
      {sheet === "photo" && <PhotoLab inline={inline} photos={photos} />}
      {sheet === "help" && <div className="ws-text">
        <p>Najpierw wybierz jedną odpowiedź i ją zatwierdź. Potem uzasadnij swój wybór. Wynik poznasz po obu krokach. Powtórki nie zmieniają pierwszej próby.</p>
        <p>Skorzystanie z wyjaśnień w trakcie tej próby oznaczy ją jako wspomaganą. Tak samo działa powrót do ćwiczenia po zatwierdzeniu decyzji.</p>
        <button type="button" className="ws-primary" onClick={hint}>Pokaż objaśnienia</button>
      </div>}
    </Sheet>}
  </main>;
}
