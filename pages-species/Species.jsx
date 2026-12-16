import React, { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowsLeftRight, ArrowSquareOut, MagnifyingGlass } from "@phosphor-icons/react";
import { imageFor } from "../src/sky-atlas/Illustration.jsx";
import { clouds } from "../src/data/clouds.js";
import { matchPairs, pairs, sheet, speciesLink } from "./pairs.js";
import { speciesClues } from "./details.js";
import { Basics, GuideLink, guideTitle, guideHref } from "./Basics.jsx";
import { Contrast, Origin, OriginLink, originLabel } from "./Field.jsx";
import { originResult } from "./origins.js";
import { alternatives } from "./field.js";
import { trainingResults } from "./Training.jsx";
import { NameLab, NameLink, NameMatches, WordKey, readTitle } from "./Name.jsx";
import { readName, nameLink, nameResults } from "./names.js";
import { codeResults } from "../pages-nowy/review/search.js";
import "./species.css";

const art = import.meta.glob("./art/*.webp", {eager:true, import:"default", query:"?url"});
const en = __SPECIES_EN__;
const src = p => p.plate ? imageFor(p.plate.key) : art["./art/" + p.number + ".webp"];
const group = p => pairs.filter(other => other.cloud === p.cloud);
const family = p => pairs.filter(other => other.species === p.species);
const title = en ? "Cloud species" : "Gatunki chmur";
const codeName = en ? "Genus and species" : "Rodzaj i gatunek";
const allPairs = en ? "Genus and species · 29 pairs" : "Rodzaj i gatunek · 29 par";

const asksName = q=>/^(?:nazw[ay]|nazwa chmury|nazwy chmur|jak czyta[cć] nazw[eę]|cloud names?|nomenclature|[sś]kr[oó]ty wmo|wmo abbrev(?:iations?)?)$/i.test(q?.trim() || "");
export const asksGuide = query => Boolean(originResult(query) || readName(query)) || asksName(query) ||
  /^(?:rodzaj|gatun|odmian|genus|genera|species?\b|variet|klasyfikac|classific)/i.test(query?.trim() || "");
export function pairResults(query, regular) {
  const phrase = readName(query);
  if (phrase) {
    const results = nameResults(phrase,en);
    if (phrase.parts.length>1 || phrase.warnings.length || !phrase.pair)
      results.push({href:nameLink(phrase),title:readTitle,kind:"Atlas"});
    return {results, help:<WordKey value={phrase}/>};
  }
  const code = codeResults(query,en);
  if (code) {
    const other = code.code==="CB" ? atlasResults(query,regular) :
      ["METAR","TAF","AGL","MSL","QNH"].includes(code.code) ? regular : [];
    const links = code.code==="CB" ? [...other,...code.results] : [...code.results,...other];
    return {results:links.filter((r,i)=>links.findIndex(row=>row.href===r.href)===i),
      help:<div className="sp-key"><strong>{code.code}{code.code===code.kind?"":" · "+code.kind}</strong><p>{code.detail}</p></div>};
  }
  return {results:atlasResults(query,regular)};
}
function atlasResults(query, regular) {
  if (asksName(query)) return [{title:readTitle,href:"#/atlas/gatunki/nazwa",kind:"Atlas"},...regular];
  if (/^(?:(?:aircraft|airframe|structural) icing|oblodzenie (?:samolotu|płatowca|platowca|strukturalne))$/i.test(query.trim()))
    return [{title:en?"Aircraft icing":"Oblodzenie samolotu",kind:en?"Weather hazards":"Zagrożenia",href:"#/learn/zagrozenia/czytaj/02"},
      ...regular.filter(r=>r.href!=="#/learn/zagrozenia/czytaj/02")];
  if (/^(?:cloud (?:height|base height|base|bases)|wysoko[śs][ćc] (?:podstawy )?chmur|podstawa chmur)$/i.test(query.trim()))
    return [{title:en?"Cloud base height above the aerodrome":"Wysokość podstawy chmur nad lotniskiem",kind:"METAR · SCT003",href:"#/metar/grupa/layer"},
      ...regular.filter(r=>r.href!=="#/metar/grupa/layer")];
  const origin = originResult(query);
  if (origin) return [{title:originLabel+" · "+origin.name,href:origin.href,kind:"Atlas"},...regular];
  const training=trainingResults(query);
  if (training.length) return [...training,...regular];
  const matches = matchPairs(query);
  const added = matches.map(p => ({title:p.name, href:speciesLink(p), kind:codeName + " · " + p.code}));
  if (matches.length===1 && query.trim().split(/[.·\s-]+/).length>=2) return added;
  const codes = new Set(matches.map(p=>p.plate?.key).filter(Boolean));
  const rest = regular.filter(r=>!codes.has(r.href?.split("atlas/plansza/")[1]));
  if (asksGuide(query)) return [{title:guideTitle, href:guideHref, kind:"Atlas"}, ...rest];
  return [...added,...rest];
}

function Tiles({list, current}) {
  return <div className="sp-tiles">{list.map(p=>
    <a key={p.number} href={speciesLink(p)}
      aria-current={p===current ? "page" : undefined}>
      <img alt="" src={src(p)} loading="lazy" width="360" height="240"/>
      <span>{p.name}</span>
    </a>)}</div>;
}

export function SpeciesStrip({query, genus, term}) {
  if (genus==="nimbostratus" || genus==="altostratus" || ["genitus","mutatus"].includes(term)) return <OriginLink/>;
  const phrase = query && readName(query);
  if (phrase) return <section className="sp-strip">
    <NameMatches compact value={phrase} hidePair={!!phrase.pair}/>
    {phrase.pair && <Tiles list={[phrase.pair]}/>}
  </section>;
  const origin = query && originResult(query);
  if (origin) return <OriginLink result={origin}/>;
  const list = genus ? pairs.filter(p=>p.cloud.id===genus) : term ? pairs.filter(p=>p.species===term)
    : query?.trim() ? matchPairs(query) : [];
  if (!list.length && term) return clouds.some(c=>c.varieties.includes(term)) ? <GuideLink/> : null;
  if (!list.length && query?.trim() && !asksGuide(query)) return null;
  return <section className={list.length ? "sp-strip" : "sp-strip sp-intro"}>
    {!genus && <GuideLink/>}
    {!genus && !term && <NameLink/>}
    <a className="sp-link" href={speciesLink()}>{allPairs} <ArrowRight size={18}/></a>
    {list.length>0 && <Tiles list={list}/>}
  </section>;
}

function PointImage({p}) {
  const [focus,set]=useState(null);
  const clues=speciesClues(p,en);
  const active=clues[focus];
  const description=p.plate?.view || clues.map(c=>c.text).join(" ");
  return <div className="sp-plate">
    <div className="sp-pic">
      <img src={src(p)} alt={description} width="1152" height="768"/>
      {active && <svg key={focus} className="sp-trace" aria-hidden="true" viewBox="0 0 300 200" preserveAspectRatio="none">
        <path d={active.line} pathLength="1" vectorEffect="non-scaling-stroke"/>
        <path d={active.line} pathLength="1" vectorEffect="non-scaling-stroke"/>
      </svg>}
    </div>
    <div className="sp-points" role="group" aria-label={(en?"Inspect details · ":"Obejrzyj szczegóły · ")+p.name}>
      {clues.map(({title},i)=><button type="button" key={i} aria-pressed={i===focus}
        onClick={()=>set(i===focus?null:i)}>{title}</button>)}
      <a className="sp-link" href={p.url} target="_blank" rel="noreferrer" aria-label={"WMO · "+p.name}>WMO <ArrowSquareOut size={17}/></a>
    </div>
    <p aria-live="polite" aria-atomic="true">{active?.text || description}</p>
    {p.number==="cb-cap" && <p>{en?"This example also shows an anvil (incus).":"W tym przykładzie widać też kowadło (incus)."}</p>}
  </div>;
}

function Picker({chosen,other,first}) {
  return <label className="sp-picker">
    <span>{first ? (en?"First illustration":"Pierwsza ilustracja") : (en?"Second illustration":"Druga ilustracja")}</span>
    <select value={chosen.number} onChange={event=>{
      const next = sheet(event.target.value);
      location.hash=first ? speciesLink(next)+"/"+other.number : speciesLink(other)+"/"+next.number;
    }}>{pairs.map(p=><option key={p.number} value={p.number} disabled={p===other}>{p.name}</option>)}</select>
  </label>;
}

function Overview() {
  const [query,change]=useState("");
  const phrase=readName(query);
  const list=phrase ? (phrase.pair?[phrase.pair]:[]) : query.trim()?matchPairs(query):pairs;
  return <>
    <h1>{title}</h1><div className="sp-terms"><GuideLink/><NameLink/></div>
    <p>{en?"15 species form 29 combinations with eight genera. Altostratus and Nimbostratus have no species.":"15 gatunków tworzy 29 połączeń z ośmioma rodzajami. Altostratus i Nimbostratus nie dzielą się na gatunki."}</p>
    <label className="sp-search"><MagnifyingGlass size={22}/>
      <input type="search" aria-label={title} value={query} placeholder={en?"Try Sc cas or castellanus":"Np. Sc cas lub castellanus"} onChange={e=>change(e.target.value)}/>
    </label>
    {phrase ? <NameMatches compact value={phrase} hidePair/> : originResult(query) ? <OriginLink result={originResult(query)}/> : !list.length && <p role="status">{en?"No match. Try a Latin name or a WMO code.":"Brak wyników. Wpisz łacińską nazwę lub kod WMO."}</p>}
    {clouds.map(c=>{
      const rows=list.filter(p=>p.cloud===c);
      return rows.length>0 && <section key={c.id}><h2>{c.name} · {c.code}</h2><Tiles list={rows}/></section>;
    })}
    <a className="sp-link" href="https://cloudatlas.wmo.int/en/cloud-classification-summary.html" target="_blank" rel="noreferrer">{en?"WMO classification table":"Tabela klasyfikacji WMO"} <ArrowSquareOut size={18}/></a>
  </>;
}

export function SpeciesPage({ids, frame, caseNumber, navigate}) {
  const p=sheet(ids);
  const other=sheet(frame);
  const comparing=p && other && p!==other;
  const mates=p && alternatives(p);
  const mate=mates && mates[0];
  return <main className="sp-page">
    <nav><a className="sp-link" href={comparing?speciesLink(p):"#/atlas"}><ArrowLeft size={18}/>{comparing?p.name:"Atlas"}</a>
      {(p || ids==="abc" || ids==="pochodzenie" || ids==="nazwa") && <a className="sp-link" href={speciesLink()}>{allPairs} <ArrowRight size={18}/></a>}</nav>
    {ids==="nazwa" ? <NameLab example={frame} navigate={navigate}/> : ids==="pochodzenie" ? <Origin image={imageFor("ns")} historyId={frame} navigate={navigate}/> : ids==="abc" ?
      <Basics layer={src(sheet("sc-str"))} towers={src(sheet("sc-cas"))} assessment={frame==="sprawdz"}
        navigate={navigate} caseNumber={caseNumber} renderImage={key=>src(sheet(key))}/> :
      !p ? <Overview/> : comparing ? <>
      <h1>{en?"Compare species":"Porównaj gatunki"}</h1>
      <div className="sp-mini-pair" aria-hidden="true">{[p,other].map(x=>
        <span key={x.number}><img src={src(x)} alt=""/>{x.code} · {x.species}</span>)}</div>
      <Contrast a={p} b={other}/>
      <div className="sp-duo">{[p,other].map((x,i)=><section key={x.number}>
        <Picker chosen={x} other={i?p:other} first={!i}/><PointImage p={x}/>
        <a className="sp-link" href={speciesLink(x)}>{x.name} <ArrowRight size={18}/></a>
      </section>)}</div>
    </> : <>
      <h1>{p.name}</h1>
      <div className="sp-single">
        <PointImage key={p.number} p={p}/>
        <aside>
          <strong>{p.code} · {en?"WMO species":"Gatunek WMO"}</strong>
          <Contrast a={p} b={mate}/>
          <a className="sp-compare" href={speciesLink(p)+"/"+mate.number}><ArrowsLeftRight size={21}/>{(en?"Compare with ":mate.name.startsWith("St")?"Porównaj ze ":"Porównaj z ")+mate.name}</a>
          {mates.slice(1).map(x=><a key={x.number} className="sp-link" href={speciesLink(p)+"/"+x.number}><ArrowsLeftRight size={18}/>{x.name}</a>)}
          <GuideLink/>
          <a className="sp-link" href={"#/atlas/encyclopedia/"+p.species+"/pokaz"}>{(en?"Species":"Gatunek")+" · "+p.species} <ArrowRight size={18}/></a>
          <a className="sp-link" href={"#/atlas/plansza/"+(p.plate?.key || p.cloud.id)}>{(en?"Genus":"Rodzaj")+" · "+p.cloud.name} <ArrowRight size={18}/></a>
          <p>{en?"Illustration for study. In the field, check cloud height, apparent size and how the cloud changes.":"Rysunek do nauki. W terenie sprawdź wysokość, pozorną wielkość elementów i zmiany w czasie."}</p>
        </aside>
      </div>
      {family(p).length>1 && <section><h2>{en?"Same species":"Ten sam gatunek"} · {p.species}</h2><Tiles list={family(p)} current={p}/></section>}
      <section><h2>{en?"Same genus":"Ten sam rodzaj"} · {p.cloud.name}</h2><Tiles list={group(p)} current={p}/></section>
    </>}
    <p className="sp-fine">{en?"AI-assisted illustrations. The drawings do not share an angular scale.":"Ilustracje powstały z pomocą AI. Rysunki nie zachowują wspólnej skali kątowej."}</p>
  </main>;
}
