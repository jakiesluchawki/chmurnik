import React, { useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, MagnifyingGlass, X } from "@phosphor-icons/react";
import { getTaxonomyTerm } from "../src/data/encyclopedia.js";
import { refreshSwitchLinks } from "../pages-nowy/review/handoff.js";
import { labels, readName, nameResults, nameNote, nameLink } from "./names.js";

const en = __SPECIES_EN__;
const tr = (pl,uk) => en ? uk : pl;
export const readTitle = tr("Jak czytać nazwę chmury?", "How do I read a cloud name?");
const nameRoot = "#/atlas/gatunki/nazwa";
const initial = "Sc str pe";
const examples = [initial, "Sc cas", "Sc cas str", "Ac str tr op", "Ns asmut", "Cb cap inc"];
export function NameLink() {
  return <a href={nameRoot} className="sp-link">{readTitle} <ArrowRight size={17}/></a>;
}

function WordClue({part:{id,parent},cloud,issue}) {
  const term = getTaxonomyTerm(id);
  if (!term) return null;
  const transition = parent && !issue && parent + " → " + cloud.name;
  return <div className="sp-clue">
    {parent && <strong>{transition || tr("Chmura macierzysta · ","Parent cloud · ") + parent}</strong>}
    <p>{term.definition}</p>
    {!parent && <p>{term.diagnostic}</p>}
  </div>;
}

export function WordKey({value, hints=false}) {
  const {cloud, parts, outside, warnings} = value;
  const line = (key, name, category, code, issue=false, part) =>
    <div key={key} className={issue ? "name-conflict" : undefined}>
      <dt>{labels[category][en?1:0]}</dt>
      <dd>{hints && part ? <details>
        <summary><b>{name}</b> <span>{code}</span></summary>
        <WordClue part={part} cloud={cloud} issue={issue}/>
      </details> : <><b>{name}</b> <span>{code}</span></>}</dd>
    </div>;
  const note = nameNote(value,en);
  return <div className="sp-key">
    <dl>{line(cloud.id,cloud.name,"genus",cloud.code)}
      {parts.map(t=>line(t.name,t.name,t.category,t.code,
        outside.includes(t) || (warnings.includes("species") && t.category==="species") ||
        (warnings.includes("opacity") && ["translucidus","opacus"].includes(t.id)) ||
        (warnings.includes("origin") && ["special","mother"].includes(t.category)), t))}</dl>
    {warnings.length>0 && <strong>{tr("Sprawdź połączenie", "Check the combination")}</strong>}
    {note && <p>{note}</p>}
  </div>;
}

export function NameMatches({value, compact=false, hidePair=false}) {
  return <div className="sp-lookup">
    <div role={compact?"status":undefined}>
      {!compact && <span className="sr-only" role="status">{value.code} {nameNote(value,en)}</span>}
      <WordKey key={value.code} value={value} hints={!compact}/>
    </div>
    <div className="sp-terms">
      {nameResults(value,en).filter(row=>!hidePair || row.title!==value.pair?.name).map(r=>
        <a key={r.href} className="sp-link" href={r.href}>{r.title} <ArrowRight size={16}/></a>)}
      {compact && <a className="sp-link" href={nameLink(value)}>{readTitle} <ArrowRight size={16}/></a>}
    </div>
  </div>;
}

export function NameLab({example,navigate}) {
  const start = example ? readName(example) : null;
  const [draft, setDraft] = useState(null);
  const query = draft && draft.slug===example ? draft.text : start?.code || initial;
  const input = useRef(null);
  const value = readName(query);
  function change(text) {
    // Keep literal keystrokes inside this component. Link only known
    // symbols, so reloading or switching languages restores the reading.
    const reading = readName(text);
    const link = reading ? nameLink(reading) : nameRoot;
    setDraft({text,slug:reading ? link.split("/").at(-1) : undefined});
    navigate(link.slice(2),{replace:true});
  }
  useLayoutEffect(refreshSwitchLinks,[example]);
  return <article className="sp-lesson sp-names">
    <h1>{readTitle}</h1>
    <p>{tr("Wpisz rodzaj i kolejne określenia po łacinie albo skrótami WMO. Wystarczy tyle słów, ile potrafisz uzasadnić obserwacją.",
      "Enter a genus and one or more terms in Latin or use WMO abbreviations. Use only the words you can justify from what you observed.")}</p>
    <div className="sp-search">
      <MagnifyingGlass size={22} aria-hidden="true"/>
      <input type="search" aria-label={tr("Nazwa chmury lub skróty WMO", "Cloud name or WMO abbreviations")} ref={input}
        maxLength={160} value={query} onChange={event=>change(event.target.value)} placeholder="Stratocumulus stratiformis perlucidus"/>
      {query && <button className="tr-icon" aria-label={tr("Wyczyść", "Clear")} onClick={()=>{change(""); input.current.focus();}}><X size={20}/></button>}
    </div>
    <div className="nw-suggestions" role="group" aria-label={tr("Przykłady nazw", "Sample names")}>
      {examples.map(item=><button key={item} aria-pressed={item===value?.code} onClick={()=>change(item)}>{item}</button>)}
    </div>
    {value ? <>
      <p>{tr("Rozwiń określenie, żeby sprawdzić, czego szukać na niebie.",
        "Expand a term to see what to look for in the sky.")}</p>
      <NameMatches value={value}/>
    </> : <p role="status">
      {tr("Wybierz przykład albo wpisz np. Sc cas. Jeśli znasz tylko jedno słowo, zajrzyj do indeksu.",
        "Choose an example or type Sc cas. If you only know one word, try the index.")}</p>}
    <div className="sp-terms">
      <a className="sp-link" href="#/atlas/gatunki/abc">{tr("Gatunek czy odmiana?", "Species or variety?")} <ArrowRight size={17}/></a>
      <a className="sp-link" href="#/atlas/spis">{tr("Indeks WMO", "WMO index")} <ArrowRight size={17}/></a>
    </div>
    <p className="sp-fine">{tr(
      "Porównujemy każde określenie z rodzajem chmury. Taka zgodność nie dowodzi, że wszystkie cechy występują razem. Nie sprawdzamy kolejności słów.",
      "Each term is checked against the genus. The table cannot tell you whether all the features occur together. Word order is not checked.")}</p>
    <div className="sp-terms">
      <a href="https://cloudatlas.wmo.int/en/cloud-abbreviations-and-symbols.html" className="sp-link" target="_blank" rel="noreferrer">{tr("Skróty WMO", "WMO abbreviations")} ↗</a>
      <a href="https://cloudatlas.wmo.int/en/cloud-classification-summary.html" className="sp-link" target="_blank" rel="noreferrer">{tr("Tabela klasyfikacji WMO", "WMO classification table")} ↗</a>
    </div>
  </article>;
}
