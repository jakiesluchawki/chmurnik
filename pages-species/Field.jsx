import React from "react";
import { histories, originHref } from "./origins.js";
import { ArrowRight } from "@phosphor-icons/react";
import { cueFor, overlap } from "./field.js";
const en=__SPECIES_EN__;
const lang=en ? 1 : 0;
const levels = {
  Ci:["Wysoko, często z włóknistymi smugami.","High cloud, often with fibrous trails."],
  Cc:["Wysoko, bardzo drobne białe elementy bez cieniowania.","High cloud with tiny white elements and no shading."],
  Ac:["Średnie piętro. Kłębki często mają własne cienie.","Middle level. Individual elements often show shading."],
  Sc:["Niskie piętro. Zwykle duże, wyraźnie cieniowane kłęby.","Low level. Look for large, shaded elements."],
  Cs:["Wysoka, rozległa zasłona, czasem z halo.","A high, extensive veil, sometimes with a halo."],
  St:["Niska warstwa, czasem porozrywana.","Low sheet, sometimes broken into shreds."],
  Cu:["Oddzielne kłęby, często z płaską podstawą.","Separate heaps, often with flat bases."],
};
export function Contrast({a,b}) {
  const same=a.species===b.species && a.species!=="fractus";
  const scale=same && [a,b].every(p=>["Cc","Ac","Sc"].includes(p.cloud.code)) &&
    ["stratiformis","castellanus","floccus"].includes(a.species);
  return <section className="sp-field">
    <strong>{en?"What to look for":"Na co spojrzeć"}</strong>
    <p>{overlap(a,b)[lang]}</p>
    <div>{[a,b].map(x=><p key={x.number}><b>{x.code}</b> {same ? levels[x.cloud.code][lang] : cueFor(x)[lang]}</p>)}</div>
    <small>{en?"If the key feature is hidden, leave the identification at the level you can confirm.":"Jeśli nie widać cechy rozstrzygającej, zapisz tylko to, co rozpoznajesz."}</small>
    {scale && <details className="sp-measure">
      <summary>{en?"How large do the elements look in the sky?":"Jak porównać wielkość kłębków na niebie?"}</summary>
      <p>{en?"In the field, pick a patch more than 30° above the horizon, well away from the Sun. Stretch out your arm. The width of your little finger is roughly 1°, and three fingers together span about 5°. Never look directly at the Sun.":
        "W terenie wybierz fragment nieba ponad 30° nad horyzontem, z dala od Słońca. Wyciągnij rękę. Mały palec ma pozorną szerokość około 1°, trzy złączone palce około 5°. Nigdy nie patrz bezpośrednio na Słońce."}</p>
      <p>{en?"Compare the width of most regularly spaced elements in the patch. Below 1° suggests Cc, 1–5° suggests Ac and over 5° suggests Sc. These are guides. If the elements merge, or you only see a single tower, look for other clues. The drawings have no common angular scale.":
        "Oceń szerokość większości regularnie ułożonych elementów. Poniżej 1° pasuje do Cc, 1–5° do Ac, a ponad 5° do Sc. To wskazówka. Jeśli kłęby zlewają się lub widzisz jedną wieżę, poszukaj innych cech. Rysunki nie mają wspólnej skali kątowej."}</p>
      <div className="sp-points">{[["Cc / Ac","cc-compared-with-ac"],["Ac / Sc","ac-compared-with-sc"],[en?"Scale":"Skala","tabular-guide-genus"]].map(([label,url])=>
        <a key={url} className="sp-link" href={"https://cloudatlas.wmo.int/en/"+url+".html"} target="_blank" rel="noreferrer">WMO · {label} ↗</a>)}</div>
    </details>}
  </section>;
}
export const originLabel=en?"How did this cloud form?":"Jak powstała ta chmura?";
export function OriginLink({ result }) {
  return <a className="sp-link" href={result?.href || originHref}>{originLabel} · {result?.name || "Nimbostratus"} <ArrowRight size={17}/></a>;
}

export function Origin({image,historyId,navigate}) {
  const index=Math.max(0,histories.findIndex(h=>h[0]===historyId));
  const selected=histories[index];
  return <article className="sp-lesson">
    <h1>Nimbostratus</h1>
    <p>{en?"In this drawing, steady rain blurs the base of a thick layer that hides the Sun. The genus alone can be a complete name.":"Na rysunku gruba warstwa zasłania Słońce, a ciągły deszcz rozmywa jej podstawę. Sam rodzaj może być pełną nazwą."}</p>
    <div className="sp-duo">
      <div><div className="sp-pic"><img src={image} alt={en?"Rain obscures the underside of a grey cloud layer over the lake.":"Deszcz rozmywa spód szarej warstwy nad jeziorem."}/></div>
        <a className="sp-link" href="#/atlas/zestaw/ns,as">{en?"Compare with Altostratus":"Porównaj z Altostratus"} <ArrowRight size={17}/></a>
      </div>
      <section><strong>{en?"What did you see beforehand?":"Co było widać wcześniej?"}</strong>
        <div className="sp-points">{histories.map(([id,pl,english],i)=><button key={id} aria-pressed={i===index}
          onClick={()=>navigate(originHref.slice(2)+(id?"/"+id:""), {replace:true})}>{en?english:pl}</button>)}</div>
        <div className="sp-field" role="status"><strong>Nimbostratus{selected[0] && " "+selected[0]}</strong><p>{selected[3+lang]}</p></div>
      </section>
    </div>
    <p>{en?"These are the five ways the WMO atlas describes. Add an origin only if you could follow the change. It describes the cloud’s history.":"Atlas WMO wymienia pięć takich przemian. Pochodzenie dopisz tylko wtedy, gdy udało się prześledzić zmianę. Ten dopisek opisuje historię chmury."}</p>
    <details className="sp-more"><summary>{en?"Can radar settle it?":"Czy radar to rozstrzygnie?"}</summary>
      <p>{en?"A sequence of precipitation radar images can show where echoes persist or move. Rain can evaporate before reaching the ground. Radar alone cannot identify a cloud’s species or its parent cloud.":"Na kolejnych obrazach radaru opadów sprawdzisz, gdzie echo się utrzymuje i jak się przesuwa. Opad może wyparować przed dotarciem do ziemi. Sam radar nie rozpozna gatunku ani pochodzenia chmury."}</p>
      <a className="sp-link" href="#/atlas/trening/radar">{en?"Try three radar frames":"Porównaj trzy obrazy radaru"} <ArrowRight size={17}/></a>
    </details>
    <GuideLinkLocal/>
    <div className="sp-points">
      <a className="sp-link" href="https://cloudatlas.wmo.int/en/nimbostratus-may-form.html" target="_blank" rel="noreferrer">WMO · Nimbostratus</a>
      <a className="sp-link" href="https://cloudatlas.wmo.int/en/principles-of-cloud-classification-mother-clouds.html" target="_blank" rel="noreferrer">WMO · genitus / mutatus</a>
    </div>
  </article>;
}
function GuideLinkLocal(){
  return <a className="sp-link" href="#/atlas/gatunki/abc">{en?"Species or variety?":"Gatunek czy odmiana?"} <ArrowRight size={17}/></a>;
}
