import React from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { cueFor, overlap } from "./field.js";
const en=__SPECIES_EN__;
const lang=en ? 1 : 0;
const levels = {
  Ci:["Wysoko, często z włóknistymi smugami.","High cloud, often with fibrous trails."],
  Cc:["Wysoko, drobne elementy zwykle bez cieniowania.","High cloud with tiny elements, usually without shading."],
  Ac:["Średnie piętro. Kłębki często mają własne cienie.","Middle level. Individual elements often show shading."],
  Sc:["Niskie piętro. Zwykle duże, wyraźnie cieniowane kłęby.","Low level. Look for large, shaded elements."],
  Cs:["Wysoka, rozległa zasłona, czasem z halo.","A high, extensive veil, sometimes with a halo."],
  St:["Niska warstwa, czasem porozrywana.","Low sheet, sometimes broken into shreds."],
  Cu:["Oddzielne kłęby, często z płaską podstawą.","Separate heaps, often with flat bases."],
};
export function Contrast({a,b}) {
  const same=a.species===b.species && a.species!=="fractus";
  return <section className="sp-field">
    <strong>{en?"What to look for":"Na co spojrzeć"}</strong>
    <p>{overlap(a,b)[lang]}</p>
    <div>{[a,b].map(x=><p key={x.number}><b>{x.code}</b> {same ? levels[x.cloud.code][lang] : cueFor(x)[lang]}</p>)}</div>
    <small>{en?"If the key feature is hidden, leave the identification at the level you can confirm.":"Jeśli nie widać cechy rozstrzygającej, zapisz tylko to, co rozpoznajesz."}</small>
  </section>;
}
export const originHref="#/atlas/gatunki/pochodzenie";
export const originLabel=en?"How did this cloud form?":"Jak powstała ta chmura?";
export function OriginLink() {
  return <a className="sp-link" href={originHref}>{originLabel} · Nimbostratus <ArrowRight size={17}/></a>;
}

const histories = [
  ["", "Nie widzę początku", "I missed the start",
    "Sam Nimbostratus wystarczy. Ciemna warstwa i opad nie zdradzają, z czego powstała.",
    "Nimbostratus is enough. A dark layer and rain cannot tell you what came before."],
  ["altostratomutatus","Grubiał Altostratus","Altostratus thickened",
    "Najczęstsza droga. Cała warstwa lub jej znaczna część zmieniła rodzaj. To właśnie oznacza końcówka -mutatus.",
    "The most common route. The layer or a large part of it changed genus. That is what -mutatus means."],
  ["altocumulomutatus","Grubiał Altocumulus","Altocumulus thickened",
    "Rzadszy przypadek. Ławica zgrubiała i przekształciła się w warstwę deszczową. Sama obecność kłębków obok nie wystarcza.",
    "A rarer case. The patch thickened and changed into a rain layer. Nearby cloudlets alone are not evidence of this change."],
  ["cumulogenitus","Rozrastał się deszczowy Cumulus congestus","Raining Cumulus congestus spread out",
    "Bardzo rzadki przypadek. Nowa chmura rozwinęła się z części poprzedniej. To oznacza -genitus. Samo zbliżenie się kilku kłębów nie potwierdza takiego pochodzenia.",
    "A very rare case. The new cloud grew from part of the original cloud. That is what -genitus means. Several heaps moving closer together do not establish this origin."],
];
export function Origin({image}) {
  const [index,choose]=React.useState(0);
  const selected=histories[index];
  return <article className="sp-lesson">
    <h1>Nimbostratus</h1>
    <p>{en?"A thick layer hides the Sun across the sky. Steady rain blurs its base. The genus alone can be a complete name.":"Gruba warstwa na całym niebie zasłania Słońce. Długotrwały deszcz rozmywa jej podstawę. Sam rodzaj może być pełną nazwą."}</p>
    <div className="sp-duo">
      <div><div className="sp-pic"><img src={image} alt={en?"Rain obscures the underside of a grey cloud layer over the lake.":"Deszcz rozmywa spód szarej warstwy nad jeziorem."}/></div>
        <a className="sp-link" href="#/atlas/zestaw/ns,as">{en?"Compare with Altostratus":"Porównaj z Altostratus"} <ArrowRight size={17}/></a>
      </div>
      <section><strong>{en?"What did you see beforehand?":"Co było widać wcześniej?"}</strong>
        <div className="sp-points">{histories.map((h,i)=><button key={i} aria-pressed={i===index} onClick={()=>choose(i)}>{h[1+lang]}</button>)}</div>
        <div className="sp-field" role="status"><strong>Nimbostratus{selected[0] && " "+selected[0]}</strong><p>{selected[3+lang]}</p></div>
      </section>
    </div>
    <p>{en?"These are three possible histories. Add an origin only if you saw the change. It describes the past, not another species or variety.":"To trzy przykładowe drogi powstania. Pochodzenie dopisz tylko wtedy, gdy udało się prześledzić zmianę. Opisuje historię chmury, a nie kolejny gatunek czy odmianę."}</p>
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
