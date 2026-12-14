import { lazy, Suspense, useState, useEffect, useRef, Component } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ArrowsOut, BookmarkSimple, CaretDown, Check,
  Columns, Compass, Copy, Info, ArrowCounterClockwise, X,
} from "@phosphor-icons/react";
import { link, root, screens, selection, views, preferences, readPicks, savePicks, summary } from "./cases.js";
import atlas from "../src/sky-atlas/art/lab-plate-incus.webp";
import balon from "../src/laboratory/art/lab-wysokosc.webp";
import metar from "../src/laboratory/art/lab-stacja.webp";
import kadr from "../src/sky-trials/lab-kadr.webp";
import windowArt from "../src/sky-trials/lab-okno.webp";
import "./desk.css";

const art = { atlas, balon, metar, kadr };
const ids = Object.keys(screens);
const id = location.pathname.slice(root.length).split("/")[0];
const active = Object.hasOwn(screens, id) ? screens[id] : null;
const settings = active && selection(id, location.search);
const embedded = window.parent !== window && settings?.panel;
const Panel = lazy(() => import("./Panel.jsx"));
const wide = window.matchMedia("(min-width: 930px)");
const app = "/chmurnik/";

class Failure extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    return this.state.broken ?
      <p className="try-error" role="alert">Nie udało się otworzyć próby. <button onClick={() => location.reload()}>Wczytaj ponownie</button></p>
      : this.props.children;
  }
}

function About() {
  return <div className="try-about">
    <p>W każdym zadaniu dostajesz ten sam materiał. Porównaj, gdzie szybciej wiesz, co zrobić i dlaczego.</p>
    <dl>
      <dt>Przed</dt><dd>Oryginalny element Chmurnika 1.6 w ramce testowej, bez nawigacji całej aplikacji.</dd>
      <dt>Album</dt><dd>Obraz i objaśnienia leżą obok siebie. Możesz czytać i porównywać w dowolnej kolejności.</dd>
      <dt>Kroki</dt><dd>Jedna decyzja na raz. Kolejny krok odsłania się po Twoim wyborze.</dd>
      <dt>Pracownia</dt><dd>Pracujesz na samym materiale. Przesuwasz klif, wskazujesz szczegół albo wymieniasz kod w depeszy.</dd>
    </dl>
    <p>Każdy widok zachowuje własną próbę przy przełączaniu. „Od nowa” zeruje wszystkie cztery wersje bieżącego zadania. Na dużym ekranie możesz otworzyć dwie obok siebie.</p>
    <details>
      <summary>Z jakich skilli korzystałem?</summary>
      <p>To trzy projekty według różnych instrukcji, a nie automatyczny pomiar skuteczności skilli.</p>
      <ul>
        <li>Album: <a href="https://github.com/anthropics/skills/blob/c82f95bc9d46711013adb11f692bcd915f559ce0/skills/frontend-design/SKILL.md" target="_blank" rel="noreferrer">Anthropic · frontend-design</a></li>
        <li>Kroki: <a href="https://github.com/pbakaus/impeccable/blob/ddd7655cbc39e6d71925c083991369ffdd417c95/.agents/skills/impeccable/reference/distill.md" target="_blank" rel="noreferrer">Impeccable · distill</a></li>
        <li>Pracownia: <a href="https://github.com/wshobson/agents/blob/36715e2bc3094d584612ec4cf91d290bfb526ac8/plugins/ui-design/skills/interaction-design/SKILL.md" target="_blank" rel="noreferrer">wshobson · interaction-design</a></li>
      </ul>
    </details>
    <p>To osobne próby na GitHub Pages. Wynik ze zdjęcia to stały przykład z testów interfejsu. Nie ma tu aparatu ani zapisu do dziennika. Ćwiczenia nie zmieniają postępów w Chmurniku.</p>
  </div>;
}

function Picks({ picks, pick, durable }) {
  const [copied, copy] = useState(false);
  const text = summary(picks);
  const next = ids[ids.indexOf(id) + 1];
  async function toClipboard() {
    try { await navigator.clipboard.writeText(text); copy(true); }
    catch { copy("manual"); }
  }
  return <div className="try-picks">
    <p>Która wersja pomaga w tym zadaniu? Wybory zostają w tej karcie. Niczego nie wysyłamy.</p>
    {(active ? [id] : ids).map(key => <fieldset key={key}>
      <legend>{screens[key].name}</legend>
      <div>{Object.keys(preferences).map(v =>
        <button key={v} aria-pressed={picks[key] === v} onClick={() => { pick(key, v); copy(false); }}>
          {picks[key] === v && <Check size={17} />}{preferences[v]}
        </button>)}</div>
    </fieldset>)}
    {!durable && <p role="status">Przeglądarka nie zapisała wyborów. Skopiuj je przed zmianą strony.</p>}
    {text && <>
      <h3>Moje wybory</h3>
      <pre>{text}</pre>
      <button className="try-copy" onClick={toClipboard}>
        <Copy size={18}/>{copied === true ? "Skopiowano" : "Kopiuj wybory"}
      </button>
      {copied === "manual" && <p role="status">Zaznacz tekst powyżej, żeby skopiować go ręcznie.</p>}
    </>}
    {active && <a className="try-next" href={next ? link(next) : root}>{next ? "Dalej: " + screens[next].name : "Wszystkie próby"}<ArrowRight /></a>}
  </div>;
}

function Home({ show, picks }) {
  const [hover, setHover] = useState("");
  return <div className="try-home">
    <header>
      <a href={app} className="try-logo" aria-label="Strona główna Chmurnika" />
      <a className="try-trips" href={app + "nowy/"}><Compass size={21} />Nowy Chmurnik <ArrowRight size={19} /></a>
      <button onClick={() => show("picks")}><BookmarkSimple weight={Object.keys(picks).length ? "fill" : "regular"} size={20} />Moje wybory</button>
    </header>
    <main>
      <section>
        <h1>Przed i po</h1>
        <p>Wybierz zadanie. Porównaj Chmurnika 1.6 z trzema pomysłami na to, jak się uczyć.</p>
        <nav aria-label="Wybierz zadanie" onMouseLeave={() => setHover("")} onBlur={() => setHover("")}>
          {ids.map(key => <a key={key} href={link(key)} onFocus={() => setHover(key)} onMouseEnter={() => setHover(key)}>
            <img src={art[key]} alt=""/>
            <span><strong>{screens[key].name}</strong>
              {picks[key] ? <small><BookmarkSimple weight="fill" />{preferences[picks[key]]}</small>
                : <span className="try-prompt">{screens[key].short}</span>}
            </span>
            <ArrowRight size={26}/>
          </a>)}
        </nav>
      </section>
      <figure>
        <img src={art[hover] || windowArt} alt="" />
        <figcaption>{hover ? screens[hover].task : "Przełączaj widoki. Sprawdź, w którym najłatwiej dojść do odpowiedzi."}</figcaption>
      </figure>
    </main>
    <footer>
      <button onClick={() => show("about")}><Info size={20}/>Czym różnią się widoki?</button>
      <a href={root + "teren/"}>Makieta 02: Wyprawy <ArrowRight size={18}/></a>
      <a href={app}>Chmurnik 1.6 <ArrowUpRight size={18}/></a>
    </footer>
  </div>;
}

function Workspace({ show, picks }) {
  const [view, setView] = useState(settings.view);
  const [compare, setCompare] = useState(settings.compare);
  const [desktop, setDesktop] = useState(wide.matches);
  const [restart, setRestart] = useState(0);
  const split = desktop && compare && view !== "przed";
  const [visited, setVisited] = useState(() => new Set([view]));
  useEffect(() => {
    const resize = () => setDesktop(wide.matches);
    wide.addEventListener("change", resize);
    return () => wide.removeEventListener("change", resize);
  }, []);
  useEffect(() => {
    history.replaceState(null, "", link(id, view, compare));
    setVisited(previous => new Set([...previous, view, ...(split ? ["przed"] : [])]));
    document.title = active.name + " · " + (split ? "Przed i " : "") + views[view] + " · Chmurnik";
  }, [view, split, compare]);
  function layout() {
    if (view === "przed") setView(active.first);
    setCompare(!split);
  }
  return <main className="try-desk" data-split={split}>
    <header>
      <div className="try-switch">
        <a href={root} aria-label="Wszystkie próby" title="Wszystkie próby"><ArrowLeft size={22} /></a>
        <label><span>{active.name}</span><CaretDown size={16} weight="bold"/>
          <select aria-label="Zmień zadanie" value={id} onChange={event => location.assign(link(event.target.value, view, compare))}>
            {ids.map(key => <option key={key} value={key}>{screens[key].name}</option>)}
          </select>
        </label>
      </div>
      <nav aria-label="Widok">
        {Object.keys(views).map(key => <button key={key} aria-pressed={view === key} onClick={() => setView(key)}>{views[key]}</button>)}
      </nav>
      <div className="try-tools">
        {desktop && <button className="try-layout" onClick={layout} title={split ? "Pokaż tylko wybrany widok" : "Porównaj z wersją przed"}>
          {split ? <ArrowsOut size={18}/> : <Columns size={18}/>} {split ? "Jeden widok" : "Obok siebie"}
        </button>}
        <button title="Od nowa we wszystkich widokach" aria-label="Od nowa we wszystkich widokach"
          onClick={() => { setRestart(n => n + 1); setVisited(new Set([view])); }}><ArrowCounterClockwise size={21}/></button>
        <button aria-label="Czym różnią się widoki?" title="Czym różnią się widoki?" onClick={() => show("about")}><Info size={22}/></button>
        <button className="try-choose" onClick={() => show("picks")}><BookmarkSimple size={19} weight={picks[id] ? "fill" : "regular"}/>Wybór</button>
      </div>
    </header>
    <div className="try-task">{active.task}</div>
    <div className="try-panels">
      {Object.keys(views).map(key => {
        const visible = view === key || (split && key === "przed");
        if (!visible && !visited.has(key)) return null;
        return <section key={key} hidden={!visible} aria-label={views[key]}>
          {split && <b>{views[key]}</b>}
          <iframe key={restart} src={root + id + "/?panel=" + key}
            title={active.name + ": " + views[key]} allow="camera 'none'; microphone 'none'; geolocation 'none'" />
        </section>;
      })}
    </div>
  </main>;
}

function Desk() {
  const [modal, show] = useState("");
  const ref = useRef(null);
  const [picks, setPicks] = useState(readPicks);
  const [durable, setDurable] = useState(true);
  function pick(key, value) {
    const next = { ...picks, [key]: value };
    if (picks[key] === value) delete next[key];
    setPicks(next);
    setDurable(savePicks(next));
  }
  useEffect(() => {
    function restored(event) {
      if (event.persisted) setPicks(readPicks());
    }
    window.addEventListener("pageshow", restored);
    return () => window.removeEventListener("pageshow", restored);
  }, []);
  useEffect(() => {
    if (modal) {
      ref.current.showModal();
      ref.current.scrollTop = 0;
    }
  }, [modal]);
  return <>{active ? <Workspace show={show} picks={picks}/> : <Home show={show} picks={picks}/>}
    <dialog className="try-dialog" ref={ref} aria-labelledby="modal-heading" onClose={() => show("")}
      onClick={e => { if (e.target === e.currentTarget) ref.current.close(); }}>
      <div>
        <header><h2 id="modal-heading">{modal === "picks" ? "Twój wybór" : "Jak porównywać?"}</h2>
          <button aria-label="Zamknij" onClick={() => ref.current.close()}><X size={25}/></button>
        </header>
        {modal === "picks" ? <Picks {...{ picks, pick, durable }}/> : <About/>}
      </div>
    </dialog>
  </>;
}

createRoot(document.getElementById("proby")).render(<Failure>{embedded ?
  <Suspense fallback={<p className="try-error" role="status">Otwieram zadanie…</p>}>
    <Panel id={id} view={settings.panel}/>
  </Suspense> : <Desk/>}</Failure>);
