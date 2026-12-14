import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Binoculars, BookOpen, Compass, Eye, GraduationCap, MagnifyingGlass, Notebook, Radio, Stack, X } from "@phosphor-icons/react";
import { Modal } from "../pages-proby/teren/Shared.jsx";
import { findMaterials } from "./catalog.js";
import { apple } from "./platform.js";

export const destinations = [
  ["wyprawy", "Wyprawy", Compass], ["learn", "Nauka", GraduationCap], ["atlas", "Atlas", BookOpen],
  ["layers", "Warstwy", Stack], ["pracownia", "Pracownia", Binoculars],
  ["metar", "METAR", Radio], ["notes", "Notes", Notebook],
];

function Section({ item: [id, label, Icon], active }) {
  return <a href={"#/" + id} aria-current={active === id ? "page" : undefined} aria-label={label}>
    <Icon size={22} weight={active === id ? "fill" : "regular"} aria-hidden="true"/>
    <span>{label}</span>
  </a>;
}

export function Header({ active, search, recognize }) {
  return <header className="nw-top tr-top">
    <a className="tr-logo" href="#/wyprawy" aria-label="Chmurnik · strona główna"/>
    <nav aria-label="Główna nawigacja">
      {destinations.slice(0, 5).map(item => <Section key={item[0]} item={item} active={active}/>)}
    </nav>
    <div className="nw-tools">
      {destinations.slice(5).map(item => <Section key={item[0]} item={item} active={active}/>)}
      <button className="tr-icon" onClick={search} title="Szukaj w Chmurniku (⌘ K lub Ctrl K)"
        aria-keyshortcuts="Meta+k Control+k" aria-label="Szukaj w Chmurniku" aria-haspopup="dialog">
        <MagnifyingGlass size={22}/>
      </button>
      <button className="tr-icon" onClick={() => recognize()} title="Quiz zdjęciowy"
        aria-label="Quiz zdjęciowy" aria-haspopup="dialog"><Eye size={22}/></button>
    </div>
  </header>;
}

const suggestions = ["Cirrus", "baranki", "METAR", "QNH", "wiatr", "tęcza", "oblodzenie"];
export function Search({ close, recognize }) {
  const box = useRef(null);
  const list = useRef(null);
  const [query, change] = useState("");
  const results = findMaterials(query);
  useEffect(() => { box.current?.focus(); }, []);
  function startQuiz() { close(); recognize(); }
  function move(event) {
    if (!["ArrowDown", "ArrowUp"].includes(event.key) || !list.current) return;
    const controls = [box.current, ...list.current.children];
    const position = controls.indexOf(event.target);
    if (position === -1) return;
    event.preventDefault();
    const step = event.key === "ArrowDown" ? 1 : -1;
    controls[(position + step + controls.length) % controls.length].focus();
  }
  return <Modal title="Szukaj w Chmurniku" className="nw-search" close={close}>
    <div className="nw-results" onKeyDown={move}>
      <form className="tr-search" role="search" onSubmit={event => {
        event.preventDefault();
        list.current?.firstElementChild?.click();
      }}>
        <MagnifyingGlass size={21}/>
        <input ref={box} type="search" value={query} aria-label="Szukaj w materiałach"
          placeholder="Chmura lub temat" maxLength={100}
          onChange={event => change(event.target.value)}/>
        {query && <button className="tr-icon" type="button" aria-label="Wyczyść" onClick={() => {
          change(""); box.current.focus();
        }}><X size={18}/></button>}
      </form>
      {query.trim() ? <>
        <p className="tr-hint" role="status">{results.length ? "Znaleziono: " + results.length :
          "Nie ma takiego hasła. Spróbuj np. „kowadło” lub „Cu”."}</p>
        <div className="nw-found" ref={list}>
          {results.map(({ title, href, kind }) => href ? <a key={href} href={href} onClick={close}>
            <span><small>{kind}</small>{title}</span> <ArrowRight size={18}/>
          </a> : <button key="quiz" onClick={startQuiz}><span><small>{kind}</small>{title}</span><Eye size={19}/></button>)}
        </div>
      </> : <>
        <p className="tr-hint">Przykładowe hasła</p>
        <div className="nw-suggestions">
          {suggestions.map(value => <button key={value} onClick={() => { change(value); box.current.focus(); }}>{value}</button>)}
        </div>
        <div className="nw-found">
          <button onClick={startQuiz}><span>Quiz zdjęciowy</span><Eye size={19}/></button>
          <a href="#/atlas/spis" onClick={close}>Spis ilustracji i indeks WMO <ArrowRight size={18}/></a>
          <a href="#/journal" onClick={close}>{apple ? "Moje niebo" : "Dziennik obserwacji"} <ArrowRight size={18}/></a>
        </div>
      </>}
    </div>
  </Modal>;
}

export function Footer({ recognize, search }) {
  const cloud = import.meta.env.MODE === "cloud";
  return <footer className="nw-foot">
    <div>
      <p><strong>Chmurnik</strong> · {cloud ? "Atlas chmur i atmosfery" : "Wersja próbna"}</p>
      <p className="tr-hint">{cloud ? "Bez konta i reklam. Postępy i wpisy zostają w tej przeglądarce."
        : "Postępy i wpisy zostają w tej przeglądarce, osobno od wydanego Chmurnika."}</p>
    </div>
    <nav aria-label="Na skróty">
      <button onClick={search}>Szukaj</button>
      <button onClick={() => recognize()}>Quiz zdjęciowy</button>
      <a href="#/sources">Źródła</a>
      <a href="#/support">Pomoc</a>
      <a href="#/privacy">Prywatność</a>
      {cloud ? <>
        <a href="https://apps.apple.com/pl/app/chmurnik/id6782159027" target="_blank" rel="noreferrer">App Store <ArrowUpRight size={15}/></a>
        <a href="https://github.com/jakiesluchawki/chmurnik" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15}/></a>
      </> : <>
        <a href="../proby/" target="_blank" rel="noreferrer">Próby <ArrowUpRight size={15}/></a>
        <a href="../" target="_blank" rel="noreferrer">Chmurnik 1.6 <ArrowUpRight size={15}/></a>
      </>}
    </nav>
  </footer>;
}
