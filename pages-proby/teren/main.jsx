import { Component, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { ArrowRight, ArrowUpRight, Binoculars, BookOpen, Compass, Info, Notebook as JournalIcon, Radio } from "@phosphor-icons/react";
import "../../src/styles.css";
import "../../src/zgrywa.css";
import "../../src/field.css";
import "../../src/recognition.css";
import "../../src/laboratory/legibility.css";
import "../../src/laboratory/style.css";
import "../../src/laboratory/metar/station.css";
import "../../src/sky-atlas/atlas.css";
import "../../src/sky-atlas/fieldwork.css";
import "../../src/sky-atlas/cechy/study.css";
import "../panels.css";
import { findTrip } from "./routes.js";
import { readJournal, saveJournal, tripState } from "./notes.js";
import { Modal } from "./Shared.jsx";
import Home from "./Home.jsx";
import Journey from "./Journey.jsx";
import Atlas from "./Atlas.jsx";
import { Workshop, Weather, Experiment } from "./Workshop.jsx";
import Photo from "../Photo.jsx";
import Notebook from "./Notebook.jsx";
import "./teren.css";

const destinations = [
  ["wyprawy", "Wyprawy", Compass], ["atlas", "Atlas", BookOpen], ["pracownia", "Pracownia", Binoculars],
  ["metar", "METAR", Radio], ["notes", "Notes", JournalIcon],
];
const aliases = { "layers/lab": "pracownia/balon", "laboratorium/metar": "metar", laboratorium: "pracownia" };
const external = ["learn/lotnictwo", "learn/lotnictwo/czytaj/03"];
const pathFor = route => Object.hasOwn(aliases, route) ? aliases[route] : route.replace(/^laboratorium\/metar\//, "metar/");
const current = () => pathFor(location.hash.slice(2) || "wyprawy");

function Header({ active, about }) {
  return <header className="tr-top">
    <a className="tr-logo" href="#/wyprawy" aria-label="Chmurnik · strona główna"/>
    <nav aria-label="Chmurnik">
      {destinations.map(([id, name, Icon]) => <a key={id} href={"#/" + id} aria-current={active === id ? "page" : undefined}>
        <Icon size={23} weight={active === id ? "fill" : "regular"}/><span>{name}</span>
      </a>)}
    </nav>
    <button className="tr-about" onClick={about} aria-haspopup="dialog"><Info size={19}/>Makieta 02</button>
  </header>;
}

function About({ close }) {
  return <Modal title="Wyprawy · makieta 02" close={close}>
    <div className="tr-confirm">
      <h2 className="tr-caption">Czego szukasz na niebie?</h2>
      <p>Zacznij nad jeziorem. Obejrzyj dwa rysunki, odszukaj szczegół na zdjęciu i sprawdź, czy poznasz kształt w innych warunkach.</p>
      <p>Możesz też przeglądać Atlas samodzielnie. Filcowe ilustracje pomagają zobaczyć różnicę. Rzeczywiste fotografie mają podpisy i źródła.</p>
      <p>To osobna próba na GitHub Pages. Notes zostaje w tej karcie. Nie ma połączenia z dziennikiem ani aparatem. Dane pogodowe służą wyłącznie do nauki.</p>
      <div className="tr-actions">
        <a className="tr-link" href="../../nowy/">Nowy Chmurnik <ArrowRight size={17}/></a>
        <a className="tr-link" href="../" target="_blank" rel="noreferrer">Poprzednie próby <ArrowUpRight size={17}/></a>
        <a className="tr-link" href="https://chmurnik.cloud/#/atlas" target="_blank" rel="noreferrer">Wydany Atlas <ArrowUpRight size={17}/></a>
      </div>
    </div>
  </Modal>;
}

function Shell() {
  const [route, setRoute] = useState(current);
  const [journal, update] = useState(readJournal);
  const [durable, status] = useState(true);
  const [sketchbook, onSign] = useState({ book: [], first: {} });
  const [query, search] = useState("");
  const [about, explain] = useState(false);
  const [outside, ask] = useState("");
  const [visited, store] = useState([]);
  const content = useRef(null);
  const keepScroll = useRef(false);
  const parts = route.split("/");
  const [area, view] = parts;
  const trip = area === "wyprawa" && findTrip(view);
  const active = trip ? "wyprawy" : area;
  const experiment = area === "pracownia" && ["balon", "kadr"].includes(view) ? view : "";
  const hasMain = experiment || (area === "atlas" && ["noc", "rysuj", "loty"].includes(view)) ||
    (area === "metar" && ["korekta", "na-probe", "dzis", "pulap", "stemple", "maszyna"].includes(view));
  const navigate = (link, { replace = false } = {}) => {
    if (external.includes(link)) return ask(link);
    const path = pathFor(link);
    if (replace) {
      keepScroll.current = path !== route && path.startsWith(area + "/" + view + "/");
      history.replaceState(null, "", "#/" + path);
    } else location.hash = "#/" + path;
    setRoute(path);
  };
  useEffect(() => {
    const changed = () => {
      explain(false);
      ask("");
      setRoute(current());
    };
    window.addEventListener("hashchange", changed);
    return () => window.removeEventListener("hashchange", changed);
  }, []);
  useEffect(() => status(saveJournal(journal)), [journal]);
  useLayoutEffect(() => {
    if (trip) update(prev => prev.active === trip.id && prev.trips[trip.id] ? prev : {
      ...prev, active: trip.id, trips: { ...prev.trips, [trip.id]: prev.trips[trip.id] || tripState(trip) },
    });
    if (experiment) store(prev => prev.includes(experiment) ? prev : [...prev, experiment]);
    document.title = (trip ? trip.place : destinations.find(([id]) => id === active)?.[1] || "Wyprawy") + " · Chmurnik · Makieta 02";
    if (keepScroll.current) {
      keepScroll.current = false;
      return;
    }
    if (!content.current.contains(document.activeElement)) content.current.focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [route, trip, active, experiment]);
  const props = { journal, update, navigate, parts };
  function page() {
    if (trip) return <Journey key={trip.id} trip={trip} {...props}/>;
    if (area === "wyprawy") return <Home {...props}/>;
    if (area === "atlas") return <Atlas {...props} {...{ sketchbook, onSign, query, search }}/>;
    if (area === "notes") return <Notebook {...props} {...{ durable, sketchbook }}/>;
    if (area === "metar") return <Weather {...props}/>;
    if (area === "pracownia") return experiment ? null : <Workshop/>;
    return <p className="tr-error">Tej strony nie ma w makiecie. <a className="tr-link" href="#/wyprawy">Wyprawy <ArrowRight/></a></p>;
  }
  return <div data-pages="" className="tr-page" data-area={area}>
    <a className="tr-skip" href="#tr-body" onClick={e => { e.preventDefault(); content.current.focus(); }}>Przejdź do treści</a>
    <Header active={active} about={() => explain(true)}/>
    {!durable && <p role="status" className="tr-hint">Ta karta nie zapisze postępów po odświeżeniu.</p>}
    <div id="tr-body" ref={content} role={hasMain ? undefined : "main"} tabIndex={-1}
      onClick={event => {
        const path = event.target.closest("a")?.getAttribute("href")?.slice(2);
        if (external.includes(path)) { event.preventDefault(); ask(path); }
      }}>
      {page()}
      {["balon", "kadr"].filter(name => experiment === name || visited.includes(name)).map(name =>
        <div hidden={experiment !== name} key={name}><Experiment name={name}><Photo view="pracownia" integrated/></Experiment></div>)}
    </div>
    {about && <About close={() => explain(false)}/>}
    {outside && <Modal title="Pełna lekcja Chmurnika" close={() => ask("")}>
      <div className="tr-confirm">
        <p>Ta lekcja otworzy się w osobnej karcie, poza makietą. Twoje miejsce w ćwiczeniu zostanie tutaj.</p>
        <a className="tr-btn" href={"/chmurnik/#/" + outside} target="_blank" rel="noreferrer" onClick={() => ask("")}>Przejdź do lekcji <ArrowUpRight size={17}/></a>
      </div>
    </Modal>}
  </div>;
}

class Failure extends Component {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return <p className="tr-error" role="alert">Nie udało się otworzyć tego widoku.
      <button className="tr-btn" onClick={() => location.reload()}>Odśwież makietę</button>
      <a className="tr-link" href="../">Poprzednie próby</a>
    </p>;
  }
}

createRoot(document.getElementById("teren")).render(<Failure><Shell/></Failure>);
