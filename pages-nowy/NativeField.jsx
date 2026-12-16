import { useEffect, useLayoutEffect, useState } from "react";
import {
  ArrowRight, Binoculars, BookOpen, CaretDown, Eye, Flask, Info, MagnifyingGlass,
  Notebook, Radio, ShieldCheck,
} from "@phosphor-icons/react";
import { FieldCapture } from "../src/components/FieldHome.jsx";
import { workspaceRoutes } from "../src/lib/native-workspace.js";
import { Back, Modal } from "../pages-proby/teren/Shared.jsx";
import { nextTrip } from "../pages-proby/teren/notes.js";
import { FieldBook, landscapes } from "./FieldBook.jsx";
import { useFieldRoutes } from "./FieldRoutes.jsx";
import { Search } from "./Navigation.jsx";
import { Language } from "./review/Language.jsx";
import { SpeciesPage } from "../pages-species/Species.jsx";
import { Training } from "../pages-species/Training.jsx";
import { journeys, tripFor } from "./journeys.js";
import "../pages-proby/panels.css";
import "../pages-proby/teren/teren.css";
import "./edition.css";
import "./photos.css";
import "./native.css";

const extra = [
  { id: "pracownia", label: "Pracownia", icon: Binoculars },
  { id: "metar", label: "Stacja METAR", icon: Radio },
  { id: "notes", label: "Notes", icon: Notebook },
  { id: "laboratorium", label: "Laboratorium", icon: Flask },
  { id: "sources", label: "Źródła", icon: BookOpen },
  { id: "support", label: "Pomoc", icon: Info },
  { id: "privacy", label: "Prywatność", icon: ShieldCheck },
  { id: "quiz", label: "Quiz zdjęciowy", icon: Eye },
];
const groups = [
  ["Obserwacje", ["home", "journal", "wyprawy", "atlas"]],
  ["Nauka", ["learn", "pracownia", "notes", "quiz", "laboratorium"]],
  ["Pogoda", ["metar", "practice/metar", "practice/wind", "layers"]],
  ["Informacje", ["sources", "support", "privacy"]],
];
const more = ["pracownia", "learn", "metar", "notes", "quiz", "practice/metar", "practice/wind",
  "laboratorium", "sources", "support", "privacy"];

function Navigation({ route, navigate, workspaceItems, nativeNavigation, recognize, dialog, open }) {
  const items = [...workspaceItems, ...nativeNavigation, ...extra];
  const close = () => open(null);
  const current = route.startsWith("wyprawa/") ? "wyprawy" : route;
  const inMore = !current.startsWith("practice/") && more.some(id => current === id || current.startsWith(id + "/"));
  function button(id) {
    const { label, icon: Icon } = items.find(row => row.id === id);
    const shortcut = workspaceRoutes.indexOf(id) + 1;
    const active = current === id || current.startsWith(id + "/") || (id === "layers" && current === "practice/maps");
    return <button key={id} type="button" aria-label={label} aria-current={active ? "page" : undefined}
      aria-keyshortcuts={shortcut ? "Meta+" + shortcut : undefined}
      onClick={() => { close(); if (id === "quiz") recognize(); else navigate(id); }}>
      <Icon size={21} aria-hidden="true"/><span>{label}</span>
      {shortcut > 0 && <kbd aria-hidden="true">⌘{shortcut}</kbd>}
      <ArrowRight className="apple-go" size={18} aria-hidden="true"/>
    </button>;
  }
  useEffect(() => {
    if (dialog !== "search" || !window.visualViewport) return;
    const viewport = window.visualViewport;
    const update = () => document.documentElement.style.setProperty("--search-height", viewport.height + "px");
    update();
    viewport.addEventListener("resize", update);
    return () => {
      viewport.removeEventListener("resize", update);
      document.documentElement.style.removeProperty("--search-height");
    };
  }, [dialog]);
  return <>
    <header className="app-header apple-header">
      <button className="brand" type="button" aria-label="Chmurnik, strona główna" onClick={() => navigate("home")}>
        <span className="brand-wordmark-mark" aria-hidden="true"/>
      </button>
      <button type="button" className="apple-search" onClick={() => open("search")} aria-label="Szukaj w Chmurniku"
        aria-haspopup="dialog" aria-keyshortcuts="Meta+k" title="Szukaj w Chmurniku (⌘ K)">
        <MagnifyingGlass size={22} aria-hidden="true"/><span>Szukaj</span><kbd aria-hidden="true">⌘K</kbd>
      </button>
      <Language/>
      <button type="button" className="apple-more" onClick={() => open("more")} aria-haspopup="dialog"
        aria-expanded={dialog === "more"} data-selected={inMore}>Więcej <CaretDown size={16} aria-hidden="true"/></button>
    </header>
    <aside className="native-workspace-sidebar" aria-label="Działy Chmurnika">
      {groups.map(([name, ids]) => <section key={name}>
        <h2 className="eyebrow">{name}</h2><nav aria-label={name}>{ids.map(button)}</nav>
      </section>)}
    </aside>
    {dialog === "more" && <Modal title="Więcej" className="apple-menu" close={close}>
      <nav aria-label="Pozostałe działy">{more.map(button)}</nav>
    </Modal>}
    {dialog === "search" && <Search close={close} recognize={recognize}/>}
  </>;
}

function Expedition({ journal }) {
  const selected = tripFor(journal.active) || journeys[0];
  const trip = journal.trips[selected.id]?.stage === 4 ? nextTrip(selected, journal.trips, journeys) : selected;
  const state = trip && journal.trips[trip.id];
  return <a className="apple-expedition" href={trip ? "#/wyprawa/" + trip.id : "#/wyprawy"}>
    <img alt="" src={landscapes[(trip || selected).id]}/>
    <span>
      <small>{state ? "Wznów wyprawę" : trip ? "Rozpocznij wyprawę" : "Wszystkie wyprawy ukończone"}</small>
      <strong>{trip ? trip.title : "Wróć do zdjęć"}</strong>
      {trip && <span>{trip.place}{state ? " · Etap " + (state.stage + 1) + " z 4" : ""}</span>}
    </span>
    <ArrowRight size={22} aria-hidden="true"/>
  </a>;
}

function Photo(props) {
  return <section className="apple-photo">
    <Back to="pracownia">Pracownia</Back>
    <h1 className="tr-title">Twoja obserwacja</h1>
    <FieldCapture {...props}/>
    <p>Analiza odbywa się na tym urządzeniu. Wynik to podpowiedź, nie pewne rozpoznanie.</p>
    <a className="tr-link" href="#/atlas/observer">Opisz chmurę bez zdjęcia <ArrowRight size={18}/></a>
  </section>;
}

export default function NativeField({ Reader, route, navigate }) {
  const field = useFieldRoutes(route);
  const [dialog, open] = useState(null);
  const [section, view, id, frame, detail] = field.parts;
  const page = props => {
    if (section === "atlas" && view === "gatunki")
      return <SpeciesPage ids={id} frame={frame} caseNumber={detail} navigate={navigate}/>;
    if (section === "atlas" && view === "trening")
      return <Training id={id} assessment={frame === "sprawdz"} caseNumber={detail}
        settings={frame === "ustaw" ? detail : undefined} navigate={navigate}/>;
    return field.page(props);
  };
  const area = (field.trip || ["wyprawy", "pracownia", "notes", "metar"].includes(section)) ? section : null;
  useLayoutEffect(() => { open(null); }, [route]);
  return <div id="teren">
    <FieldBook.Provider value={field.book}>
      <Reader route={route} navigate={navigate} field={{ ...field, area, page, Navigation, Photo, Expedition, Language, dialog, open }}/>
    </FieldBook.Provider>
  </div>;
}
