import React, { useLayoutEffect, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle } from "@phosphor-icons/react";
import { imageFor } from "../src/sky-atlas/Illustration.jsx";
import { landscapes } from "../pages-nowy/FieldBook.jsx";
import { session } from "../pages-nowy/vault.js";
import { sera, faa } from "../pages-nowy/review/links.js";
import { feet } from "../pages-nowy/review/sky.js";
import { Language } from "../pages-nowy/review/Language.jsx";
import { offerExercise } from "../pages-nowy/review/handoff.js";
import { Check, CheckTotals } from "./Check.jsx";
import { readProgress, complete, tracks, home, address, exercises, exerciseResult, covers, gusts,
  radarFrames, radarPositions, choicesByTopic, initialConditions, sceneAddress } from "./training.js";
import "./training.css";

const en=__SPECIES_EN__;
const tr=(a,b)=>en?b:a;
const name=id=>exercises[id][en?1:0];
const role=id=>id==="sail"?tr("Żeglarstwo","Sailing"):id.toUpperCase();
const profile=id=>tracks.find(row=>row.slice(1).includes(id));
const decimal=n=>Number(n.toFixed(1)).toLocaleString(en?"en-GB":"pl-PL");
const time=v=>String(v).padStart(2,"0")+":00";
const bearing=v=>String(Math.round(v)%360).padStart(3,"0")+"°T";
const title=tr("Pogoda dla pilotów i żeglarzy","Weather for pilots and sailors");
const refs={
  growth:["FAA · Glider Flying Handbook","https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook/gfh_chapter_9.pdf"],
  drift:["FAA · Glider Flying Handbook","https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/glider_handbook"],
  layers:["EASA · SERA 2(50)",sera],
  runway:["Met Office · METAR","https://docs.mavis.metoffice.gov.uk/guidance/metar-decode/"],
  taf:["Met Office · TAF","https://docs.mavis.metoffice.gov.uk/guidance/taf-decode/"],
  radar:["NWS · Radar","https://www.weather.gov/bmx/radar_aboutnwsradar_shortcomings"],
  wind:["MIT · Physics of Sailing","https://web.mit.edu/blossoms/sites/default/files/video/transcript/Physics-of-Sailing-transcript.pdf#page=3"],
  gust:["NWS · Marine weather","https://www.weather.gov/safety/safeboating-during"],
};
const extraRefs = {
  growth:["WMO · Cumulus","https://cloudatlas.wmo.int/en/clouds-genera-cumulus.html"],
  layers:["FAA / ICAO · Ceiling",faa],
  radar:["FAA · 3.2.2 · Product latency","https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf#page=25"],
  gust:["Met Office · How we measure wind","https://weather.metoffice.gov.uk/guides/observations/how-we-measure-wind"],
};
function References({id}) {
  const links = [refs[id],extraRefs[id],id==="radar" && ["WMO · Virga","https://cloudatlas.wmo.int/en/clouds-supplementary-features-virga.html"]];
  return <div className="wx-references">{links.filter(Boolean).map(([label,url]) =>
    <a key={url} className="sp-link" href={url} target="_blank" rel="noreferrer">{label} ↗</a>)}</div>;
}
export function TrainingMenu({deck}) {
  const visited=readProgress(session);
  if (deck) return <a className="sp-link" href={address(profileByRole(deck)[1])}>{tr("Otwórz dwa ćwiczenia","Open two exercises")} <ArrowRight size={17}/></a>;
  return <section className="wx-menu">
    <nav className="wx-languages"><b>{tr("Przećwiczone w tej sesji","Practised this session")} · {visited.size}/8</b>
      <Language/>
    </nav>
    <p>{tr("Wybierz ćwiczenie. Najpierw zmieniaj warunki i obserwuj wynik. Potem sprawdź się w dwóch nowych sytuacjach.","Choose an exercise. Explore how the conditions affect the outcome, then test yourself on two new cases.")}</p>
    <CheckTotals/>
    <div>{tracks.map(([key,a,b],i)=><section key={key}>
      <img alt="" src={i===3?landscapes.zatoka:imageFor(["sail","piston","jet"][i])}/>
      <h2>{role(key)}</h2>
      {[a,b].map(id=><a key={id} href={address(id)}>{name(id)} {visited.has(id)?<CheckCircle size={19} aria-label={tr("Ukończone","Completed")}/>:<ArrowRight size={16}/>}</a>)}
      {i===3&&<a href={address("radar")}>{tr("Radar opadów","Precipitation radar")} <ArrowRight size={16}/></a>}
    </section>)}</div>
    <h2>{tr("Przypadki lotnicze","Aviation case studies")}</h2>
  </section>;
}
const profileByRole=key=>tracks.find(row=>row[0]===key);
export function trainingResults(query) {
  const q=query.toLowerCase().trim();
  if(!q) return [];
  const group=tracks.find(row=>row[0]===q || (row[0]==="sail" && /^(żegl|zegl|jacht|sail(ing|or)|boat)/.test(q)) ||
    (row[0]==="spl" && /^(gliding|glider|soaring|sailplane|szybow)/.test(q)));
  const ids = group ? group.slice(1) : /radar/.test(q)?["radar"] :
    /^(wiatr (pozorny|rzeczywisty)|apparent wind|true wind)/.test(q)?["wind"] :
    /^(poryw|gust)/.test(q)?["gust"] :
    /^(cloud ceiling|ceiling|pu[łl]ap|vertical visibility|widzialno[śs][ćc] pionowa)/.test(q)?["layers"] :
    /^(wiatr (boczny|czo[łl]owy|tylny)|crosswind|headwind|tailwind|runway)/.test(q)?["runway"] :
    /^(dryf|drift|air parcel drift)/.test(q)?["drift"] :
    /^(rozw[oó]j k[łl][eę]bu|cloud growth)/.test(q)?["growth"]:[];
  return ids.map(id=>({title:name(id),href:address(id),kind:role(profile(id)[0])+" · "+tr("Ćwiczenie","Exercise")}));
}

function windNote(speed,from) {
  if (!speed) return tr("Jacht stoi. Oba wiatry są takie same.","The boat is stationary. True and apparent wind are the same.");
  if (from===0) return tr("Wiatr wieje od dziobu. Prędkości sumują się.","Wind comes from ahead. The two speeds add up.");
  if (from===180) {
    if (speed===10) return tr("Jacht porusza się razem z powietrzem, więc na pokładzie panuje cisza.","The boat moves with the air, so the apparent wind is zero.");
    return speed<10 ? tr("Wiatr wieje od rufy. Od 10 kt odejmij prędkość jachtu.","Wind comes from astern. Subtract boat speed from 10 kt.") :
      tr("Jacht wyprzedza powietrze. Wiatr pozorny wieje teraz od dziobu.","The boat overtakes the air. Apparent wind now comes from ahead.");
  }
  return tr("Gdy wiatr rzeczywisty wieje z boku, ruch jachtu zwiększa prędkość wiatru pozornego i przesuwa jego kierunek ku dziobowi.","With true wind on the beam, moving forward increases apparent wind speed and shifts its source towards the bow.");
}
function question(id,v,o,r) {
  switch(id) {
    case "growth": return [
      tr("Trzy rysunki pokazują możliwy rozwój kłębu. Porównaj zarys i proporcje.","Three drawings illustrate how a cloud might grow. Compare its outline and proportions."),
      tr("Który gatunek najlepiej pasuje do wybranej chwili?","Which species best matches this frame?"),
      ["Cumulus humilis","Cumulus mediocris","Cumulus congestus"],
      [tr("Szeroka, niska bryła. Wierzch jest prawie płaski.","A wide, low heap with a nearly flat top."),tr("Widać wyraźne kopuły i umiarkowany rozwój pionowy.","Distinct bulges show moderate vertical growth."),tr("Wysokie wieże zachowują ostre, kalafiorowate kontury.","Tall towers still have crisp cauliflower-like contours.")][v]+" "+tr("Rozwój może wskazywać na ruch wstępujący. Z rysunku nie odczytasz siły noszenia.","Growth may suggest rising air. A drawing cannot tell you the strength of the lift."),
    ];
    case "drift": return [
      tr("Wiatr z zachodu jest stały na całej wysokości. Śledzisz porcję powietrza, nie kształt chmury.","A steady westerly blows at all levels. Track a parcel of air, not the shape of the cloud."),
      tr("Jak daleko na wschód przemieści się porcja powietrza?","How far east will the parcel travel?"),
      ["< 3 NM","3 NM","> 3 NM"],
      o+" kt × "+v+"/60 h = "+decimal(r.distance)+" NM. "+tr("Węzeł to mila morska na godzinę. W rzeczywistości wiatr może zmieniać się z wysokością. Chmura może powstawać i zanikać w miejscu.","A knot is one nautical mile per hour. Real wind can vary with height. A cloud may form and dissipate in place."),
    ];
    case "layers": return [
      tr("Wybierz, ile nieba zakrywa dolna warstwa i jak wysoko jest podstawa górnej. To schemat do nauki definicji SERA. Obie wysokości podajemy nad lotniskiem.",
        "Set the cloud cover in the lower layer and the height of the upper cloud base. This diagram illustrates the SERA definition. Both heights are above the aerodrome."),
      tr("Która wysokość wyznacza pułap chmur?","Which height gives the ceiling?"),
      [feet(1000,en),feet(r.upper,en),tr("Żadna z tych warstw","Neither layer qualifies")],
      r.cover+" = "+["1–2","3–4","5–7"][v]+"/8. "+(r.answer===0?
        tr("Dolna warstwa zakrywa ponad połowę nieba i leży poniżej 20 000 ft. Wyższa warstwa nie zmienia pułapu.",
          "The lower layer covers more than half the sky and lies below 20,000 ft. The higher layer makes no difference to the ceiling."):
        r.answer===1?
          tr("Dolna warstwa zakrywa najwyżej połowę nieba. Dopiero ","The lower layer covers at most half the sky. ")+r.upperCode+
          tr(" spełnia oba warunki. Zakrywa ponad połowę nieba i leży poniżej 20 000 ft.",
            " is the first layer that covers more than half the sky and lies below 20,000 ft."):
          tr("Dolna warstwa zakrywa najwyżej połowę nieba. BKN200 jest dokładnie na 20 000 ft. Według SERA liczą się tylko warstwy poniżej tej granicy.",
            "The lower layer covers at most half the sky. BKN200 is exactly at 20,000 ft. Only layers below that height qualify under SERA.")),
    ];
    case "runway": return [
      tr("Patrzysz wzdłuż pasa na zachód (270°). Zmieniaj kierunek, z którego wieje. Wszystkie kąty mierzymy od północy geograficznej (T).","You face west along the runway (270°). Change the wind direction. All bearings are relative to true north (T)."),
      tr("Z której strony wieje składowa boczna?","Which side is the crosswind from?"),
      [tr("Z lewej","Left"),tr("Brak składowej bocznej","No crosswind"),tr("Z prawej","Right")],
      tr("Boczna ","Crosswind ")+decimal(Math.abs(r.crosswind))+" kt · "+(r.headwind<0?tr("tylna ","tailwind "):tr("czołowa ","headwind "))+decimal(Math.abs(r.headwind))+" kt. "+tr("Podwojenie prędkości wiatru podwaja obie składowe. To model geometryczny bez limitów samolotu.","Doubling wind speed doubles both components. The geometry does not include aircraft limits."),
    ];
    case "taf": return [
      tr("Fragment fikcyjnej prognozy TAF. Na osi czasu wybierz godzinę UTC w dniu 26. Po odpowiedzi zobaczysz, które okna obejmują tę godzinę.","An extract from a fictional TAF. Pick a UTC time on day 26. After you answer, the relevant windows will be highlighted."),
      tr("Które grupy zmian obejmują tę godzinę?","Which change groups cover this time?"),
      [tr("Żadna z tych dwóch","Neither group"),tr("Tylko TEMPO 2618/2622","Only TEMPO 2618/2622"),tr("Obie grupy","Both groups")],
      tr("Pierwsze okno trwa od 18 do 22 UTC, drugie od 20 do 22 UTC. O 22 oba się kończą. PROB40 TEMPO oznacza 40% prawdopodobieństwa przejściowych warunków w okresie, nie 40% czasu.","The first window runs from 18 to 22 UTC and the second from 20 to 22 UTC. Both end at 22. PROB40 TEMPO means a 40% probability of temporary conditions within the period, not 40% of its duration."),
    ];
    case "radar": return [
      tr("Schemat trzech obrazów radaru opadów. Północ jest u góry. Porównaj położenie środka echa z punktem A.","Three schematic precipitation radar frames. North is up. Compare the centre of the echo with point A."),
      tr("Gdzie jest środek echa względem A w tej chwili?","Where is the echo centre relative to A now?"),
      [tr("Na południowy zachód","Southwest"),tr("Nad punktem A","Over A"),tr("Na północny wschód","Northeast")],
      tr("Od 14:00 do 14:10 środek echa przesunął się na północny wschód. Na podstawie tych trzech chwil nie przewidzisz jego dalszej drogi z pewnością.","Between 14:00 and 14:10 the centre moved northeast. Three frames cannot establish its future track with certainty."),
    ];
    case "wind": return [
      tr("Jacht płynie na północ. Wiatr rzeczywisty ma 10 kt. Zmieniaj prędkość jachtu i kierunek wiatru. Pomijamy prąd i dryf.","The boat heads north in 10 kt of true wind. Change boat speed and wind direction. Current and leeway are excluded."),
      tr("Jak silny jest wiatr pozorny w porównaniu z rzeczywistym?","How strong is the apparent wind compared with the true wind?"),
      [tr("Słabszy","Weaker"),tr("Taki sam","The same"),tr("Silniejszy","Stronger")],
      decimal(r.speed)+" kt · "+(r.from===null?tr("cisza, bez kierunku","calm, no direction"):tr("z ","from ")+bearing(r.from))+". "+windNote(v,o),
    ];
    case "gust": return [
      tr("Cztery odczyty ze stacji nad zatoką. W każdym dziesięciominutowym przedziale porównaj średnią prędkość z najsilniejszym porywem.","Four readings from a station by the bay. Compare the mean speed with the peak gust in each ten-minute interval."),
      tr("O ile poryw przekracza średnią w wybranym przedziale?","How much does the gust exceed the mean in this interval?"),
      ["< 8 kt","8 kt","> 8 kt"],
      r.gust+" − "+r.mean+" = "+(r.gust-r.mean)+" kt. "+tr("Średnia ukrywa krótkie skoki. 8 kt to liczba do ćwiczenia, bez znaczenia jako limit. Stacja na brzegu nie mierzy warunków na całym akwenie.","A mean hides brief peaks. The 8 kt comparison is for arithmetic only. A shore station cannot represent conditions across the bay."),
    ];
  }
}

function Compass({sail,from,result,show,axis=270}) {
  const arrow=(direction,color,offset)=> <g transform={"translate(150 112) rotate("+direction+")"}>
    <path d={"M"+offset+" -80v54"} stroke={color} strokeWidth="6" strokeLinecap="round"/>
    <path d={"M"+(offset-10)+" -32l10 15 10-15Z"} fill={color}/>
  </g>;
  return <svg viewBox="0 0 300 225" aria-hidden="true">
    <circle cx="150" cy="112" r="87" fill="#fff9ee" stroke="#ad9698" strokeWidth="1.5"/>
    <path d="M150 25V199M63 112H237" stroke="#aa909d" strokeDasharray="3 4"/>
    {sail?<path d="M150 90Q171 113 158 132H142Q129 113 150 90Z" fill="#544829"/>:<g transform={"rotate("+(axis-270)+" 150 112)"}>
      <rect x="80" y="101" width="140" height="22" rx="4" fill="#544829"/>
      <path d="M207 112H94l7 -6m-7 6 7 6" stroke="#fff9ee" fill="none" strokeWidth="2"/>
    </g>}
    {arrow(from,"#6029b3",sail?-5:0)}
    {sail && show && result.from!==null && arrow(result.from,"#007167",5)}
    <g textAnchor="middle"><text x="150" y="18">N</text><text x="150" y="218">S</text><text x="45" y="118">W</text><text x="255" y="118">E</text></g>
  </svg>;
}
function Radar({v}) {
  const [x,y]=radarPositions[v];
  return <svg viewBox="0 0 300 210" role="img" aria-label={[tr("Echo na lewo i poniżej A","Echo left of and below A"),tr("Środek echa pokrywa się z A","Echo centred on A"),tr("Echo na prawo i powyżej A","Echo right of and above A")][v]}>
    <rect width="300" height="210" rx="16" fill="#e1edee"/>
    <path d="M0 24L61 48 94 32 148 55 206 23 254 62 300 40V0H0Z M0 167L49 182 96 146 160 185 223 160 254 173 300 168V210H0Z" fill="#d1d5ac"/>
    <g stroke="#827887" opacity=".28">{[50,100,150,200,250].map(n=><path key={n} d={"M"+n+" 0V210M0 "+n+"H300"}/>)}</g>
    <g transform={"translate("+x+" "+y+") rotate(-22)"}>
      <path d="M-56 -2Q-53 -29 -19 -24Q-2 -41 18 -25Q68 -31 52 -1Q71 23 24 31Q-52 40 -56 -2" fill="#92cfc6"/>
      <ellipse rx="39" ry="22" fill="#338678"/><ellipse rx="17" ry="12" fill="#f3c261"/>
    </g>
    <path d="M142 96V110M135 103H149" stroke="#30134f" strokeWidth="3"/>
    <text x="153" y="103" stroke="white" paintOrder="stroke" strokeWidth="3">A</text>
    <text x="251" y="24">N ↑</text><text x="12" y="199">{radarFrames[v]} UTC</text>
  </svg>;
}
function Graphic({id,v,o,r,show}) {
  switch(id) {
    case "growth": return <img src={imageFor(r.plate)} alt={question(id,v,o,r)[3].split(". ")[0]}/>;
    case "drift": return <svg viewBox="0 0 300 148" role="img" aria-label={tr("Porcja powietrza porusza się w prawo na tle skali od 0 do 12 mil morskich.","Air parcel moving right on a scale from 0 to 12 nautical miles.")}>
      <path d="M22 96H278M270 89l8 7-8 7" fill="none" stroke="#544829" strokeWidth="2"/>
      {[0,3,6,9,12].map(n=><g key={n} transform={"translate("+(22+21*n)+" 0)"}><path d="M0 56V102" stroke="#816878" strokeDasharray="4 3"/><text y="120" textAnchor="middle">{n}</text></g>)}
      <text x="18" y="27">W</text><text x="240" y="27">E →</text><text x="140" y="141">NM</text>
      {show && <circle cx={22+21*r.distance} cy="64" r="10" fill="#5b27ab"/>}
      {!show && <text x="150" y="67" textAnchor="middle" fill="#5b27ab">?</text>}
    </svg>;
    case "layers": return <div className="wx-layers">
      {[[7,r.upperCode,feet(r.upper,en)],[[2,4,6][v],r.cover+"010",feet(1000,en)]].map(([n,label,height])=>
        <div key={label}><b>{label}</b> · {height}
          <div className="wx-okta" aria-label={n+"/8"}>{Array.from({length:8},(_,i)=><i key={i} data-on={i<n}/>)}</div>{n}/8</div>)}
      <small>{tr("Przykładowe pokrycie każdej warstwy osobno. To nie jest pełna depesza METAR.",
        "The circles show an example for each layer separately. This is a diagram, not a complete METAR.")}</small>
    </div>;
    case "runway": case "wind": return <>
      <Compass sail={id==="wind"} from={id==="wind"?o:v} result={r} show={show}/>
      <div className="wx-legend">{tr("Fioletowa strzałka pokazuje, dokąd płynie powietrze.","The purple arrow shows where the air is going.")}
        {id==="wind"&&show&&r.from!==null&&tr(" Zielona pokazuje przepływ względem jachtu."," Green shows airflow relative to the boat.")}</div>
    </>;
    case "taf": return <div className="wx-taf">
      <code>2612/2712 24010KT 9999 SCT030</code>
      <code data-on={show && r.answer>0}>TEMPO 2618/2622 25018G28KT 3000 RA BKN010</code>
      <code data-on={show && r.answer===2}>PROB40 TEMPO 2620/2622 1500 TSRA BKN008CB</code>
      <svg viewBox="0 0 300 94" aria-hidden="true">
        {show && <><rect x="94" y="8" width="152" height="18" rx="6" fill="#5e2bb8"/><rect x="170" y="32" width="76" height="18" rx="6" fill="#007167"/></>}
        <path d="M18 54H284" stroke="#504829" strokeWidth="1.5"/>
        {[16,17,18,19,20,21,22,23].map((h,i)=><text key={h} x={18+i*38} y="78" textAnchor="middle">{h}</text>)}
        <path d={"M"+(18+(v-16)*38)+" 1v56"} stroke="#ab3f11" strokeWidth="4"/>
      </svg></div>;
    case "radar": return <Radar v={v}/>;
    case "gust": return <div className="wx-gust">
      {gusts.map(([mean,gust],i)=><div key={i} data-on={v===i}>
        <b>{radarTime(i)}</b>
        {[mean,gust].map((n,j)=><span key={j} style={{width:Math.round(n/30*100)+"%"}}>{n}</span>)}</div>)}
      <small>{tr("Średnia u góry, poryw poniżej · kt","Mean above, gust below · kt")}</small>
    </div>;
  }
}
const radarTime=i=>"15:"+String(i*10).padStart(2,"0");
const otherText=(id,n)=>id==="wind"?bearing(n):id==="layers"?"BKN"+String(n/100).padStart(3,"0")+" · "+feet(n,en):n+" kt";
function controls(id,v) {
  switch(id) {
    case "growth": return [tr("Godzina","Time"),["13:10","13:18","13:32"][v]];
    case "drift": return [tr("Czas","Elapsed time"),v+" min",choicesByTopic[id],tr("Wiatr z zachodu","Wind from the west")];
    case "layers": return [tr("Dolna warstwa","Lower layer"),covers[v]+"010",choicesByTopic[id],tr("Podstawa górnej warstwy","Upper cloud base")];
    case "runway": return [tr("Wiatr z kierunku","Wind from"),bearing(v),choicesByTopic[id],tr("Prędkość wiatru","Wind speed")];
    case "taf": return [tr("Godzina","Time"),time(v)+" UTC"];
    case "radar": return [tr("Obraz","Frame"),radarFrames[v]+" UTC"];
    case "wind": return [tr("Prędkość jachtu","Boat speed"),v+" kt",choicesByTopic[id],tr("Wiatr rzeczywisty z kierunku","True wind from")];
    case "gust": return [tr("Odczyt","Reading"),radarTime(v)+" UTC"];
  }
}
function RadarCheck({picked,choose}) {
  const responses=[
    [tr("Na pewno pada na ziemi","Rain is reaching the ground"),tr("Na wysokości wiązki widać echo. Opad może wyparować niżej.","There is an echo at beam height. Precipitation may evaporate lower down.")],
    [tr("Potrzebna jest obserwacja z ziemi","A surface observation is needed"),tr("Tak. Na przykład deszczomierz przy A pomoże sprawdzić, czy deszcz dociera do ziemi.","Yes. A rain gauge at A can help confirm whether rain reaches the ground.")],
    [tr("To na pewno Nimbostratus","The cloud must be Nimbostratus"),tr("Podobne echa mogą dawać różne chmury. Porównaj obraz nieba i przebieg opadu.","Different clouds can produce similar echoes. Compare the sky and how the precipitation evolves.")],
  ];
  return <section className="wx-follow">
    <h2>{tr("O 14:05 echo jest nad A. Czy na ziemi pada?","At 14:05 the echo is over A. Is it raining on the ground?")}</h2>
    <div className="sp-points">{responses.map(([label],i)=><button key={i} aria-pressed={i===picked} onClick={()=>choose(i)}>{label}</button>)}</div>
    <p role="status">{responses[picked]?.[1]}</p>
  </section>;
}
function Exercise({id,next,visited,onPass,settings}) {
  const [,,min,max,step]=exercises[id];
  const [start]=useState(()=>initialConditions(id,settings));
  const [v,setV]=useState(start.setting);
  const [o,setO]=useState(start.other);
  useLayoutEffect(()=>offerExercise(location.hash,sceneAddress(id,v,o)),[id,v,o]);
  const [answer,select]=useState(null);
  const r=exerciseResult(id,v,o);
  const [intro,ask,options,why]=question(id,v,o,r);
  const [label,output,secondary,otherLabel]=controls(id,v);
  const [surface,pickSurface]=useState(null);
  const correct=answer===r.answer;
  const solved=correct && (id!=="radar" || surface===1);
  function change(set,value) { set(value);select(null);pickSurface(null); }
  return <>
    <p>{intro}</p>
    <div className="wx-layout">
      <section>
        <div className="wx-screen"><Graphic {...{id,v,o,r}} show={answer!==null}/></div>
        <label className="wx-slider">{label} <strong>{output}</strong>
          <input type="range" min={min} max={max} step={step} value={v} aria-label={label} aria-valuetext={output}
            onChange={event=>change(setV,Number(event.target.value))}/>
        </label>
        {max-min<=3 && <div className="sp-points">{Array.from({length:max-min+1},(_,i)=><button key={i} aria-pressed={i===v} onClick={()=>change(setV,i)}>{controls(id,i)[1]}</button>)}</div>}
        {secondary && <div className="wx-tools"><span>{otherLabel}</span><div className="sp-points" role="group" aria-label={otherLabel}>
          {secondary.map(n=><button key={n} aria-pressed={n===o} onClick={()=>change(setO,n)}>{otherText(id,n)}</button>)}
        </div></div>}
      </section>
      <section className="wx-question">
        <h2>{ask}</h2>
        <div className="sp-points" role="group" aria-label={ask}>{options.map((text,i)=><button key={i} aria-pressed={answer===i} onClick={()=>{
          if (i!==answer) pickSurface(null);
          select(i); if(i===r.answer && id!=="radar")onPass(id);
        }}>{text}</button>)}</div>
        <div role="status">{answer!==null && <p><b>{correct?tr("Trafnie. ","Correct. "):tr("Sprawdź jeszcze raz. ","Try again. ")}</b>{why}</p>}</div>
        {answer===null && <p>{id==="layers"?tr("Wybierz SCT010 i porównaj oba wyniki dla 19 000 i 20 000 ft. Potem zmień dolną warstwę na BKN010.",
          "Choose SCT010 and compare the results for 19,000 and 20,000 ft. Then change the lower layer to BKN010."):
          tr("Przesuń suwak lub wybierz odpowiedź. Po zmianie warunków możesz spróbować ponownie.","Move the slider or choose an answer. Change the conditions to try again.")}</p>}
        {id==="radar" && correct && <RadarCheck picked={surface} choose={choice=>{
          pickSurface(choice);
          if(choice===1)onPass(id);
        }}/>}
        {solved && <a className="sp-compare" href={visited.has(next)?home:address(next)}>{visited.has(next)?tr("Wróć do ścieżek","Back to tracks"):name(next)} <ArrowRight size={17}/></a>}
        {answer!==null && <a className="sp-link" href={address(id)+"/sprawdz"}>{tr("Sprawdź się na innych danych","Test yourself on new cases")} <ArrowRight size={17}/></a>}
        <References id={id}/>
      </section>
    </div>
  </>;
}
export function Training({id, assessment=false, caseNumber, settings, navigate}) {
  const [visited,record]=useState(()=>readProgress(session));
  const track=profile(id);
  if (!track) return <main className="sp-page"><a className="sp-link" href={home}>{title}</a></main>;
  const [key,a,b]=track;
  return <main className="sp-page wx-lab">
    <nav className="wx-track"><a className="sp-link" href={home} aria-label={title}><ArrowLeft size={17}/>{tr("Wszystkie ścieżki","All tracks")}</a>
      <strong>{role(key)} · {[a,b].filter(x=>visited.has(x)).length}/2</strong></nav>
    <h1>{name(id)}</h1>
    <nav className="wx-mode">
      <a href={address(id)} aria-current={!assessment?"page":undefined}>{tr("Poćwicz","Explore")}</a>
      <a href={address(id)+"/sprawdz"} aria-current={assessment?"page":undefined}>{tr("Sprawdź się","Test yourself")}</a>
    </nav>
    <p className="wx-warning">{tr("Dane fikcyjne. W locie i na wodzie korzystaj z aktualnych oficjalnych informacji.","Fictional data. Use current official information for flying and sailing.")}</p>
    {assessment ? <Check key={id} id={id} caseNumber={caseNumber} navigate={navigate}
      exit={{href:home, label:tr("Wróć do ścieżek", "Back to tracks")}} onSolve={x=>record(complete(session,visited,x))}
      renderImage={({axis,from})=><><Compass axis={axis} from={from}/><small>{tr("Biała strzałka wyznacza kierunek patrzenia, fioletowa pokazuje ruch powietrza.","White shows the direction you are facing. Purple shows airflow.")}</small></>}>
      <References id={id}/>
    </Check> : <Exercise id={id} key={id+"/"+(settings||"")} settings={settings} next={id===a?b:a} visited={visited} onPass={x=>record(complete(session,visited,x))}/>}
    {!assessment && <div className="sp-points">
      {key!=="sail" && <a className="sp-link" href={home+"/"+key}>{tr("Cztery przypadki","Four case studies")} · {role(key)} <ArrowRight size={17}/></a>}
      {key==="sail" && <a className="sp-link" href={address("radar")}>{tr("Radar opadów","Precipitation radar")} <ArrowRight size={17}/></a>}
      {id==="radar" && <a className="sp-link" href="#/atlas/gatunki/pochodzenie">Nimbostratus <ArrowRight size={17}/></a>}
      {["layers","taf"].includes(id) && <a className="sp-link" href="#/practice/metar">{tr("Czytnik depesz","METAR and TAF reader")} <ArrowRight size={17}/></a>}
      {key==="spl" && <a className="sp-link" href="#/atlas/gatunki/cu-hum/cu-con">Cumulus <ArrowRight size={17}/></a>}
      {["sail","ppl"].includes(key)&&<a className="sp-link" href="#/practice/wind">{tr("Kalkulator wiatru","Wind calculator")} <ArrowRight size={17}/></a>}
    </div>}
    <nav className="wx-switch" aria-label={tr("Ćwiczenia w tej ścieżce","Exercises in this track")}>
      {[a,b].map(x=><a key={x} className="sp-link" href={address(x)} aria-current={x===id&&!assessment?"page":undefined}>
        {visited.has(x)&&<CheckCircle size={19} aria-label={tr("Przećwiczone","Practised")}/>}{name(x)}</a>)}
    </nav>
  </main>;
}
