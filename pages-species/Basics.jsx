import React, { useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { OriginLink } from "./Field.jsx";
import { Thumbnail } from "../src/sky-atlas/cechy/Picture.jsx";

const en = __SPECIES_EN__;
export const guideTitle = en ? "Species or variety?" : "Gatunek czy odmiana?";
export const guideHref = "#/atlas/gatunki/abc";

export function GuideLink() {
  return <a className="sp-link sp-guide" href={guideHref}>{guideTitle} <ArrowRight size={18}/></a>;
}

const rows = [
  ["undulatus", "Fale powtarzają się w regularnych odstępach.", "Waves repeat across the cloud layer."],
  ["radiatus", "Równoległe pasma zdają się zbiegać w oddali.", "Parallel bands appear to meet in the distance."],
  ["translucidus", "Przez cienką warstwę można określić położenie Słońca lub Księżyca.", "The layer is thin enough to tell where the Sun or Moon is behind it."],
  ["opacus", "Większość warstwy jest tak gęsta, że zasłania Słońce lub Księżyc.", "Most of the layer is thick enough to hide the Sun or Moon."],
  ["perlucidus", "Niebo lub wyższe chmury widać przez szczeliny między kłębami.", "Gaps between cloud elements reveal the sky or higher clouds."],
];
const answers = en ? [
  ["Genus", "The genus is Stratocumulus. Look at what the last word tells you about the pattern."],
  ["Species", "The species is stratiformis. It tells you the cloud forms a layer. What do the waves describe?"],
  ["Variety", "Yes. The layer is still stratiformis. The waves describe its pattern, so undulatus is a variety."],
] : [
  ["Rodzaj", "Rodzaj to Stratocumulus. Zwróć uwagę, co ostatnie słowo mówi o układzie kłębów."],
  ["Gatunek", "Gatunek to stratiformis. Mówi, że kłęby tworzą warstwę. A co opisują fale?"],
  ["Odmiana", "Tak. Kłęby wciąż tworzą warstwę, czyli stratiformis. Fale opisują jej układ, więc undulatus to odmiana."],
];
function Examples({list}) {
  return <div className="sp-examples">{list.map(([id,pl,english])=>
    <a key={id} href={"#/atlas/encyclopedia/"+id+"/pokaz"}>
      <Thumbnail id={id}/><strong>{id} <ArrowRight size={17}/></strong>{en?english:pl}
    </a>)}</div>;
}

export function Basics({layer, towers}) {
  const [answer,setAnswer] = useState(null);
  return <article className="sp-lesson">
    <h1>{guideTitle}</h1>
    <p>{en ? <>The <b>species</b> describes the cloud’s shape or structure. A <b>variety</b> describes a pattern or how much light gets through.</> :
      <><b>Gatunek</b> opisuje kształt lub budowę chmury. <b>Odmiana</b> mówi, jak układają się jej elementy albo jak chmura przepuszcza światło.</>}</p>
    <div className="sp-name">{["Stratocumulus","stratiformis","undulatus"].map((word,i)=>
      <span key={word}><small>{answers[i][0]}</small><b>{word}</b></span>)}</div>
    <h2>{en?"One genus, two species":"Jeden rodzaj, dwa gatunki"}</h2>
    <p>{en?"Both drawings show Stratocumulus, a low cloud with large, rounded masses. Compare their upper edges.":"Na obu rysunkach widzisz Stratocumulus, niską chmurę z dużymi, zaokrąglonymi kłębami. Porównaj górne krawędzie."}</p>
    <div className="sp-examples">
      <a href="#/atlas/gatunki/sc-str"><img alt="" src={layer}/><strong>stratiformis <ArrowRight size={17}/></strong>
        {en?"The masses spread out in a broad layer.":"Kłęby rozciągają się na boki, tworząc rozległą warstwę."}</a>
      <a href="#/atlas/gatunki/sc-cas"><img alt="" src={towers}/><strong>castellanus <ArrowRight size={17}/></strong>
        {en?"Turrets rise from a common base like the battlements of a castle.":"Ze wspólnej podstawy wyrastają wieżyczki jak na murze zamku."}</a>
    </div>
    <h2>{en?"Varieties that describe a pattern":"Odmiany, które opisują układ"}</h2>
    <p>{en?"Grouping alone is not enough. Look for a distinct pattern, such as waves or bands.":"Samo grupowanie się kłębów nie wystarczy. Szukaj wyraźnego wzoru, na przykład fal lub pasm."}</p>
    <Examples list={rows.slice(0,2)}/>
    <h2>{en?"Through the cloud or between its parts?":"Przez chmurę czy między kłębami?"}</h2>
    <p>{en?"The first two examples show Altostratus. The last shows gaps in Altocumulus. Never look directly at the Sun.":"Pierwsze dwa przykłady pokazują Altostratus, ostatni pokazuje prześwity w Altocumulus. Nigdy nie patrz bezpośrednio na Słońce."}</p>
    <Examples list={rows.slice(2)}/>
    <p>{en?"A cloud belongs to one genus and has at most one species. It can have no variety, one or several. For instance, a wavy layer may also have gaps. Translucidus and opacus exclude each other.":"Chmura ma jeden rodzaj i najwyżej jeden gatunek. Może nie mieć odmiany, mieć jedną albo kilka. Na przykład w pofalowanej warstwie mogą też być prześwity. Odmiany translucidus i opacus wykluczają się."}</p>
    <p>{en?"Altostratus and Nimbostratus have no species. If you can only identify the genus, stop there.":"Altostratus i Nimbostratus nie mają gatunków. Jeśli rozpoznajesz tylko rodzaj, na nim możesz poprzestać."}</p>
    <section className="sp-quiz">
      <h2>{en?"Try it":"Sprawdź się"}</h2>
      <p>{en?<>A layer of <i>Stratocumulus stratiformis</i> forms waves. What does <b>undulatus</b> add to its name?</>:
        <>Warstwa <i>Stratocumulus stratiformis</i> układa się w fale. Czym w jej nazwie jest <b>undulatus</b>?</>}</p>
      <div className="sp-points">{answers.map(([label],i)=><button key={i} aria-pressed={i===answer} onClick={()=>setAnswer(i)}>{label}</button>)}</div>
      <p role="status">{answers[answer]?.[1]}</p>
    </section>
    <details className="sp-more"><summary>{en?"How much of the name do I need?":"Ile słów potrzeba do opisania chmury?"}</summary>
      <p>{en?"Start with the genus. Add a species or variety if it helps someone see what you saw. A separate note can describe how the cloud formed.":"Zacznij od rodzaju. Dodaj gatunek lub odmianę, jeśli dzięki temu ktoś lepiej wyobrazi sobie tę chmurę. Historię jej powstania możesz opisać osobno."}</p>
      <OriginLink/>
    </details>
    <a href="https://cloudatlas.wmo.int/en/cloud-classification-summary.html" className="sp-link" target="_blank" rel="noreferrer">{en?"WMO classification table":"Tabela klasyfikacji WMO"} <ArrowRight size={18}/></a>
  </article>;
}
