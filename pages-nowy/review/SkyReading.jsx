import { useState, useRef } from "react";
import { sera, met, faa, imgw } from "./links.js";
import { feet, usComparison } from "./sky.js";
import { recentContext } from "./runway.js";
import "./sky.css";

const tr = (pl, en) => __SPECIES_EN__ ? en : pl;

function Recent({context}) {
  if (!context) return null;
  return <details className="field-disclosure">
    <summary>{tr("Co działo się wcześniej?", "What happened earlier?")}</summary>
    <p>{tr("RE opisuje zjawisko zaobserwowane od poprzedniego rutynowego raportu, najwyżej godzinę wstecz. Porównaj tę grupę z zapisem bieżącej pogody.",
      "RE refers to weather observed since the last routine report or in the past hour, whichever period is shorter. Compare it with the present weather group.")}</p>
    {context==="continued" && <p>{tr("RA oznacza umiarkowany deszcz w chwili obserwacji. RERA może informować o wcześniejszym silniejszym deszczu. Nie wynika z tego, że przestało padać.",
      "RA means moderate rain at the time of observation. RERA can indicate heavier rain earlier. It does not mean the rain has stopped.")}</p>}
    {context==="eased" && <p>{tr("RETSRA oznacza wcześniejszą burzę z deszczem. W chwili obserwacji pada słaby deszcz (-RA). W zapisie +TSRA plus odnosi się do natężenia opadu.",
        "RETSRA indicates an earlier thunderstorm with rain. Light rain (-RA) is falling at the time of observation. In +TSRA the plus sign describes the intensity of the precipitation.")}</p>}
    <a href={imgw.replace("#page=24", "#page=31")} target="_blank" rel="noreferrer">WMO · RE (PDF)</a>
  </details>;
}

function CompareVisibility() {
  const [step, advance] = useState(0);
  const [picked, choose] = useState(null);
  const title = useRef(null);
  const readings = [
    { value:"400 m", code:"0400",
      question:tr("Jaka jest widzialność przeważająca na lotnisku?", "What is the prevailing visibility at the aerodrome?"),
      meaning:tr("Cztery cyfry bez liter podają tutaj widzialność przeważającą w metrach.",
        "Here the four digits without letters give prevailing visibility in metres."),
    },
    { value:"300 ft", code:"VV003",
      question:tr("Jak daleko widać w górę?", "How far can you see upwards?"),
      meaning:tr("VV podaje widzialność pionową w setkach stóp. Wysokości podstawy chmur nie znamy.",
        "VV gives vertical visibility in hundreds of feet. We still don’t know the cloud base."),
    },
    { value:"800 m", code:"R33/0800U",
      question:tr("Który odczyt dotyczy drogi startowej 33?", "Which reading is for runway 33?"),
      meaning:tr("R33 wskazuje drogę startową 33. U oznacza tendencję rosnącą w ostatnich 10 minutach. Nie wiadomo, czy poprawa się utrzyma.",
        "R33 identifies runway 33. U indicates an increasing trend over the previous 10 minutes. It cannot tell you whether the improvement will continue."),
    },
  ];
  const order = [2,0,1];
  const {question} = readings[order[step]];
  const right = picked === order[step];
  const last = step === order.length-1;
  const next = () => {
    advance(last ? 0 : step + 1);
    choose(null);
    title.current?.focus();
  };
  return <section className="sp-points" role="group" aria-label={question}>
    <code>0400 R33/0800U FG VV003</code>
    <strong ref={title} tabIndex={-1} aria-live="polite" style={{width:"100%"}}>{step+1}/3 · {question}</strong>
    {readings.map(({value},i)=><button type="button" key={value} aria-pressed={i===picked}
      disabled={right && i!==picked} onClick={()=>choose(i)}>{value}</button>)}
    <div role="status" style={{width:"100%"}}>
      {picked != null && <>
        <b>{right ? tr("Tak. ", "Correct. ") : tr("Spróbuj jeszcze raz. ", "Try again. ")}</b>
        <code>{readings[picked].code}</code>{" · "}{readings[picked].meaning}
        {right && last && <p>{tr("Wszystkie trzy odczyty dopasowane.", "You’ve matched all three readings.")}</p>}
      </>}
    </div>
    {right && <button type="button" onClick={next}>{last ? tr("Jeszcze raz", "Try again") :
      tr("Następny odczyt", "Next reading")}</button>}
  </section>;
}

export function ReadingExample({reading, synthetic}) {
  const {runwayRanges, windShear, verticalVisibility, visibility} = reading;
  const rvr = runwayRanges.length > 0;
  const isTrial = synthetic && runwayRanges.length===1 && runwayRanges[0].code==="R33/0800U" &&
    verticalVisibility?.code==="VV003" && visibility?.meters===400 && reading.groups.some(g=>g.code==="0400") &&
    !reading.unsupported.length;
  return <>
    {isTrial && <details className="field-disclosure">
      <summary>{tr("Porównaj trzy odczyty widzialności", "Compare three visibility readings")}</summary>
      <CompareVisibility/>
    </details>}
    {rvr && <details className="field-disclosure">
      <summary>{tr("Co mówi RVR?", "What does RVR tell you?")}</summary>
      <p>{tr("RVR to zasięg widzialności wzdłuż konkretnej drogi startowej. Ogólna widzialność na lotnisku i widzialność pionowa (VV) to osobne wielkości.",
        "Runway visual range (RVR) applies to a particular runway. Prevailing visibility at the aerodrome and vertical visibility (VV) are separate measurements.")}</p>
      {runwayRanges.map(row=><p key={row.code}><code>{row.code}</code>{" · "}{row.detail}</p>)}
      <p>{tr("M oznacza wartość poniżej podanej granicy, P powyżej niej. Bez końcówki FT zasięg jest w metrach, z FT w stopach.",
        "M means below the stated limit and P means above it. A group ending in FT reports feet. Otherwise the distance here is in metres.")}</p>
      {runwayRanges.some(row=>row.unit==="m") && <p>{tr("U wskazuje wzrost, D spadek, N brak wyraźnej tendencji w poprzednich 10 minutach. Brak litery nie oznacza stałej wartości.",
        "U indicates an increase, D a decrease and N no clear trend over the previous 10 minutes. A missing letter does not mean conditions were steady.")}</p>}
      {runwayRanges.some(row=>row.high!=null) && <p>{tr("V rozdziela dolną i górną wartość zmiennego zasięgu. Kolejność liczb nie wskazuje kierunku zmiany.",
        "V separates the lower and upper values of a variable range. Their order gives no direction of change.")}</p>}
      <p><a href={imgw.replace("#page=24","#page=17")} target="_blank" rel="noreferrer">WMO · RVR (PDF)</a>
        {" · "}<a href={met} target="_blank" rel="noreferrer">EASA · MET.TR.205(c)</a>
        {" · "}<a href="https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf#page=295" target="_blank" rel="noreferrer">FAA · RVR (PDF)</a></p>
    </details>}
    {windShear.length>0 && <div className="field-warnings">
      <strong>{tr("Zgłoszony uskok wiatru", "Reported wind shear")}</strong>
      {windShear.map((row,i)=><p key={i}><code>{row.code}</code>{" · "}{row.detail}</p>)}
      <p>{tr("Same składowe wiatru przy powierzchni nie opisują uskoku.", "Surface wind components alone do not describe the shear.")}</p>
      <a href={imgw.replace("#page=24","#page=32")} target="_blank" rel="noreferrer">WMO · WS (PDF)</a>
    </div>}
    <Recent context={recentContext(reading.groups)}/>
  </>;
}

export function SkyReading({ reading, forecast = false, fallback }) {
  const { skyState, ceiling, verticalVisibility, highLayer } = reading;
  let label = forecast ? tr("Pułap w tej grupie · SERA", "Ceiling in this group · SERA")
    : tr("Pułap chmur · SERA", "Cloud ceiling · SERA");
  let value;
  let note;
  switch (skyState) {
    case "sky-vertical":
      label = forecast ? tr("Prognozowana widzialność pionowa", "Forecast vertical visibility")
        : tr("Widzialność pionowa", "Vertical visibility");
      value = verticalVisibility.height == null ? tr("Nieznana · VV///", "Unknown · VV///")
        : verticalVisibility.height === 0 ? tr("VV000 · najniższy przedział", "VV000 · lowest reporting interval")
        : feet(verticalVisibility.height, __SPECIES_EN__) + " · " + verticalVisibility.code;
      note = tr("Niebo zasłonięte. VV nie podaje podstawy chmur.", "Sky obscured. VV gives no cloud base.");
      break;
    case "sky-ceiling":
      value = feet(ceiling.height, __SPECIES_EN__) + tr(" nad lotniskiem", " above the aerodrome");
      note = ceiling.code;
      break;
    case "sky-high":
      value = tr("Brak BKN lub OVC poniżej 20 000 ft", "No BKN or OVC below 20,000 ft");
      note = highLayer.code + " · " + feet(highLayer.height, __SPECIES_EN__);
      break;
    case "sky-zero":
      value = tr("Kod 000 · sprawdź oryginał", "Code 000 · check the original");
      note = tr("Sprawdź też uwagi RMK. 000 nie wyznacza dokładnej wysokości.", "Check any RMK section. 000 gives no exact height.");
      break;
    case "sky-incomplete":
      value = tr("Niepełne dane o niebie", "Incomplete sky information");
      break;
    case "sky-conflict":
      value = tr("Sprzeczne grupy nieba", "Conflicting sky groups");
      note = tr("Sprawdź oryginał.", "Check the original.");
      break;
    case "sky-no-layer":
      value = tr("Brak warstwy BKN lub OVC w kodzie", "No BKN or OVC layer given");
      break;
    default:
      value = fallback || tr("Brak danych o niebie", "No sky information");
  }
  return <><span>{label}</span><strong>{value}</strong>{note && <small>{note}</small>}</>;
}

export function SkyComparison({reading}) {
  const comparison = usComparison(reading, __SPECIES_EN__);
  return comparison && <small className="nw-sky-compare">{comparison}</small>;
}

export function SkyRule() {
  return <details className="field-disclosure">
    <summary>{tr("Jak odróżnić pułap od VV?", "How does VV differ from a cloud ceiling?")}</summary>
    <p>{tr("W europejskich przepisach SERA liczy się najniższa warstwa poniżej 20 000 ft, która zasłania ponad połowę nieba. W kodzie szukaj BKN lub OVC. Wysokość podstawy odczytaj w setkach stóp nad lotniskiem. Same FEW i SCT nie wystarczą.",
      "Under the European rules (SERA), look for the lowest layer below 20,000 ft that covers more than half the sky. Find BKN or OVC and read the base in hundreds of feet above the aerodrome. FEW and SCT alone do not qualify.")}</p>
    <p>{tr("Gdy niebo jest zasłonięte, VV mówi, jak daleko widać w górę. VV002 oznacza 200 ft widzialności pionowej. Przy VV/// tej wartości nie znamy. W USA taki liczbowy odczyt może pełnić rolę pułapu (indefinite ceiling). Nadal nie znamy wysokości podstawy chmur.",
      "When the sky is obscured, VV tells you how far you can see upwards. VV002 means 200 ft of vertical visibility. With VV/// the value is unknown. In US reporting a numerical VV can serve as an indefinite ceiling. The cloud base is still unknown.")}</p>
    <p>{tr("Porównaj FEW090 BKN200. Pierwsza warstwa zasłania za mało nieba. Druga zaczyna się dokładnie na 20 000 ft. Według SERA żadna z nich nie wyznacza pułapu. Według definicji FAA pułap w tym przykładzie wynosi 20 000 ft. Zmiana języka nie zmienia definicji.",
      "Compare FEW090 BKN200. The first layer covers too little of the sky. The second begins at exactly 20,000 ft. Neither sets a ceiling under SERA. The FAA definition gives a ceiling of 20,000 ft in this example. Switching languages does not change the rule.")}</p>
    <p>{tr("Depesza może pomijać część warstw. W europejskim METAR liczą się chmury istotne dla lotnictwa. Należą do nich CB i TCU na każdej wysokości oraz chmury o podstawie poniżej 5000 ft lub najwyższej minimalnej wysokości sektorowej, jeśli jest wyższa. To inne kryterium niż definicja pułapu.",
      "A report can omit layers. A European METAR reports clouds of operational significance. These include CB and TCU at any height and clouds with a base below 5,000 ft or the highest minimum sector altitude, whichever is higher. The ceiling has a separate definition.")}</p>
    <p><a href={sera} target="_blank" rel="noreferrer">{tr("SERA, art. 2 pkt 50 i 53", "SERA, Article 2(50) and (53)")}</a>
      {" · "}<a href={met} target="_blank" rel="noreferrer">Part-MET · MET.TR.205</a>
      {" · "}<a href={imgw} target="_blank" rel="noreferrer">WMO · METAR (PDF)</a>
      {" · "}<a href={faa} target="_blank" rel="noreferrer">FAA / ICAO · Ceiling</a>
      {" · "}<a href="https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf#page=301" target="_blank" rel="noreferrer">FAA · OVC250, VV001 (PDF)</a></p>
  </details>;
}
