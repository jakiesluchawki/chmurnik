import React, { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowsLeftRight, ArrowSquareOut, MagnifyingGlass } from "@phosphor-icons/react";
import { imageFor } from "../src/sky-atlas/Illustration.jsx";
import { clouds } from "../src/data/clouds.js";
import { matchPairs, pairs, sheet, speciesLink } from "./pairs.js";
import { details } from "./details.js";
import { Basics, GuideLink, guideTitle, guideHref } from "./Basics.jsx";
import { Contrast, Origin, OriginLink, originHref, originLabel } from "./Field.jsx";
import { alternatives } from "./field.js";
import { trainingResults } from "./Training.jsx";
import "./species.css";

const art = import.meta.glob("./art/*.webp", {eager:true, import:"default", query:"?url"});
const en = __SPECIES_EN__;
const src = p => p.plate ? imageFor(p.plate.key) : art["./art/" + p.number + ".webp"];
const group = p => pairs.filter(other => other.cloud === p.cloud);
const family = p => pairs.filter(other => other.species === p.species);
const title = en ? "Cloud species" : "Gatunki chmur";
const codeName = en ? "Genus and species" : "Rodzaj i gatunek";

export const asksGuide = query => /^(?:rodzaj|gatun|odmian|genus|genera|specie|variet|klasyfikac|classific)/i.test(query?.trim() || "");
export function pairResults(query, regular) {
  if (/^(?:nimbostratus|ns|genitus|mutatus|pochodzenie|chmura macierzysta|mother cloud|parent cloud|origin|altostratomutatus|cumulogenitus|altocumulomutatus)$/i.test(query.trim()))
    return [{title:originLabel+" · Nimbostratus",href:originHref,kind:"Atlas"},...regular];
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
  const list = genus ? pairs.filter(p=>p.cloud.id===genus) : term ? pairs.filter(p=>p.species===term)
    : query?.trim() ? matchPairs(query) : [];
  if (!list.length && term) return clouds.some(c=>c.varieties.includes(term)) ? <GuideLink/> : null;
  if (!list.length && query?.trim() && !asksGuide(query)) return null;
  return <section className={list.length ? "sp-strip" : "sp-strip sp-intro"}>
    {!genus && <GuideLink/>}
    <a className="sp-link" href={speciesLink()}>{title} · 29 <ArrowRight size={18}/></a>
    {list.length>0 && <Tiles list={list}/>}
  </section>;
}

function PointImage({p}) {
  const [focus,set]=useState(null);
  const d=details[p.number];
  const clues = p.plate ? p.plate.clues.map(c=>[c.x/3,c.y/2,c.text])
    : [[d[0][0],d[0][1],d[en ? 3 : 1]],[d[0][2],d[0][3],d[en ? 4 : 2]]];
  const description=p.plate?.view || clues.map(c=>c[2]).join(" ");
  return <div className="sp-plate">
    <div className="sp-pic">
      <img src={src(p)} alt={description} width="1152" height="768"/>
      {focus!==null && <span className="sp-ring" aria-hidden="true"
        style={{left:clues[focus][0]+"%",top:clues[focus][1]+"%"}}/>}
    </div>
    <div className="sp-points" role="group" aria-label={en?"Inspect details":"Obejrzyj szczegóły"}>
      {clues.map(([,,text],i)=><button key={i} aria-pressed={i===focus}
        onClick={()=>set(i===focus?null:i)}>{(en?"Detail ":"Szczegół ")+(i+1)}</button>)}
      <a className="sp-link" href={p.url} target="_blank" rel="noreferrer" aria-label={"WMO · "+p.name}>WMO <ArrowSquareOut size={17}/></a>
    </div>
    <p aria-live="polite">{focus===null ? description : clues[focus][2]}</p>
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
  const list=query.trim()?matchPairs(query):pairs;
  return <>
    <h1>{title}</h1><GuideLink/>
    <p>{en?"15 species form 29 combinations with eight genera. Altostratus and Nimbostratus have no species.":"15 gatunków tworzy 29 połączeń z ośmioma rodzajami. Altostratus i Nimbostratus nie dzielą się na gatunki."}</p>
    <label className="sp-search"><MagnifyingGlass size={22}/>
      <input type="search" aria-label={title} value={query} placeholder={en?"Try Sc cas or castellanus":"Np. Sc cas lub castellanus"} onChange={e=>change(e.target.value)}/>
    </label>
    {!list.length && <p role="status">{en?"No match. Try a Latin name or a WMO code.":"Brak wyników. Wpisz łacińską nazwę lub kod WMO."}</p>}
    {clouds.map(c=>{
      const rows=list.filter(p=>p.cloud===c);
      return rows.length>0 && <section key={c.id}><h2>{c.name} · {c.code}</h2><Tiles list={rows}/></section>;
    })}
    <a className="sp-link" href="https://cloudatlas.wmo.int/en/cloud-classification-summary.html" target="_blank" rel="noreferrer">{en?"WMO classification table":"Tabela klasyfikacji WMO"} <ArrowSquareOut size={18}/></a>
  </>;
}

export function SpeciesPage({ids, frame}) {
  const p=sheet(ids);
  const other=sheet(frame);
  const comparing=p && other && p!==other;
  const mates=p && alternatives(p);
  const mate=mates && mates[0];
  return <main className="sp-page">
    <nav><a className="sp-link" href={comparing?speciesLink(p):"#/atlas"}><ArrowLeft size={18}/>{comparing?p.name:"Atlas"}</a>
      {(p || ids==="abc" || ids==="pochodzenie") && <a className="sp-link" href={speciesLink()}>{title} · 29 <ArrowRight size={18}/></a>}</nav>
    {ids==="pochodzenie" ? <Origin image={imageFor("ns")}/> : ids==="abc" ? <Basics layer={src(sheet("sc-str"))} towers={src(sheet("sc-cas"))}/> : !p ? <Overview/> : comparing ? <>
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
