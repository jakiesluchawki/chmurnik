import { decodeAviationConditions } from "../../src/lib/metar-reader.js";
import { tafGroupMeaning } from "../../src/lib/taf-reader.js";
import { metarDecodeSections } from "../../src/data/metar-training.js";
import { fragments } from "../../pages-proby/teren/fragments.js";
import { metricVisibility } from "./weather.js";
import { shearGroup } from "./runway.js";
import { observationScale } from "./sky.js";

// These are lookups for one term. Never fabricate the rest of a report,
// send the query to a service, put it in a link, or change a reader draft.
const exact = new Map(metarDecodeSections.flatMap(s=>s.examples.map(e=>[e.code, e.meaning])));
const eighths = {FEW:"1–2", SCT:"3–4", BKN:"5–7", OVC:"8"};
const covers = {FEW:"Few", SCT:"Scattered", BKN:"Broken", OVC:"Overcast"};
const chapter = number => "#/learn/lotnictwo/czytaj/0"+number;
const compass = {
  N:[0, "północ", "north"], NE:[45, "północny wschód", "north-east"],
  E:[90, "wschód", "east"], SE:[135, "południowy wschód", "south-east"],
  S:[180, "południe", "south"], SW:[225, "południowy zachód", "south-west"],
  W:[270, "zachód", "west"], NW:[315, "północny zachód", "north-west"],
};

function gloss(code,en) {
  const tr = (pl,uk)=>en ? uk : pl;
  const entry = (detail, topic="reader", kind="METAR")=>({code,detail,topic,kind});
  if (Object.hasOwn(compass,code)) {
    const [bearing,pl,uk]=compass[code];
    return entry(tr(pl,uk)+" · "+(bearing===0?"000° / 360°":String(bearing).padStart(3,"0")+"°")+". "+
      tr("Przy wietrze kierunek mówi, skąd wieje. Przy widzialności wskazuje, w którą stronę patrzymy.",
        "A wind direction tells you where the wind comes from. A visibility direction tells you which way to look."),
    "direction",tr("Kierunek","Direction"));
  }
  const changes = code.match(/^(PROB(?:30|40)?|TEMPO|BECMG|FM)$/);
  if (changes) {
    const key = code.startsWith("PROB") ? "PROB" : code;
    const value = Number(code.slice(4));
    const text = value ? value + tr("% szans na podane warunki. To nie jest część czasu.",
      "% chance of the specified conditions. The percentage does not describe their duration.") : tafGroupMeaning[key].detail;
    return entry(text,"taf","TAF");
  }
  switch(code) {
    case "METAR": return entry(tr("Regularna obserwacja pogody na lotnisku.", "A routine weather observation at an aerodrome."),"metar");
    case "SPECI": return entry(tr("Specjalna obserwacja lotniskowa, np. po istotnej zmianie widzialności.",
      "A special aerodrome report, for example after a significant change in visibility."),"metar","SPECI");
    case "TAF": return entry(tr("Prognoza dla lotniska. Sprawdź okres ważności i grupy zmian.",
      "An aerodrome forecast. Check its validity period and change groups."),"taf","TAF");
    case "AMD": return entry(tr("Zmieniona prognoza dla lotniska.", "An amended aerodrome forecast."),"taf","TAF");
    case "CNL": return entry(tr("Prognoza odwołana.", "Forecast cancelled."),"taf","TAF");
    case "BR": return entry(tr("Zamglenie. Drobne krople w powietrzu ograniczają widzialność. Kod mgły to FG.",
      "Mist. Tiny airborne droplets reduce visibility. The code for fog is FG."),"visibility");
    case "FG": return entry(tr("Mgła. Porównaj z zamgleniem (BR).", "Fog. Compare with mist (BR)."),"visibility");
    case "VV": return entry(tr("Widzialność pionowa przy zasłoniętym niebie. VV002 oznacza 200 ft. VV/// oznacza, że wartość jest nieznana. Nie znamy podstawy chmur.",
      "Vertical visibility into an obscuration. VV002 means 200 ft. VV/// means the value is unknown. Neither gives a cloud base."),"vv");
    case "CB": return entry(tr("Cumulonimbus. Taki dopisek przy warstwie identyfikuje chmurę burzową.",
      "Cumulonimbus. This suffix identifies a thunderstorm cloud in the layer."),"cloud");
    case "TCU": return entry(tr("Silnie wypiętrzony Cumulus. Chmura rośnie w pionie, ale sam skrót nie oznacza burzy.",
      "Towering Cumulus. The cloud has strong vertical development. This code alone does not mean a thunderstorm."),"cloud");
    case "SH": return entry(tr("Opad przelotny. SHRA to przelotny deszcz, SHSN to przelotny śnieg.",
      "Showers. SHRA means rain showers and SHSN means snow showers."));
    case "FZ": return entry(tr("Zjawisko marznące, np. FZRA to marznący deszcz.",
      "Freezing. For example, FZRA means freezing rain."));
    case "RE": return entry(tr("Wcześniejsze zjawisko. W RERA chodzi o wcześniejszy deszcz. Sprawdź też bieżącą pogodę.",
      "Recent weather. RERA refers to earlier rain. Check the present weather separately."));
    case "VC": return entry(tr("W pobliżu lotniska. VCTS oznacza burzę w pobliżu.",
      "In the vicinity of the aerodrome. VCTS means a thunderstorm nearby."));
    case "NDV": return entry(tr("Pomiar automatyczny bez danych o zmianach widzialności zależnie od kierunku.",
      "Automatic observation with no information on how visibility varies by direction."),"visibility");
    case "RVR": return entry(tr("Zasięg widzialności wzdłuż drogi startowej. R11/0600U oznacza 600 m na drodze 11 z tendencją rosnącą. Widzialność przeważająca to osobny odczyt.",
      "Runway visual range. R11/0600U means 600 m on runway 11 with an increasing trend. Prevailing visibility is a separate reading."),"visibility");
    case "QNH": return entry(tr("Nastawa wysokościomierza. Po ustawieniu lokalnego QNH wysokościomierz na lotnisku wskazuje w przybliżeniu jego wysokość nad poziomem morza.",
      "An altimeter setting. On the ground at the aerodrome the altimeter should read approximately the aerodrome elevation above mean sea level."),"pressure");
    case "VRB": return entry(tr("Zmienny kierunek wiatru. VRB03KT oznacza wiatr o zmiennym kierunku i prędkości 3 węzłów.",
      "Variable wind direction. VRB03KT means wind from a variable direction at 3 knots."),"wind");
    case "LLWS": return entry(tr("Uskok wiatru na małej wysokości. W amerykańskim TAF grupa WS, np. WS020/24040KT, ostrzega przed uskokiem niezwiązanym z konwekcją.",
      "Low-level wind shear. In a US TAF, a WS group such as WS020/24040KT warns of non-convective wind shear."),"shear","TAF");
    case "AGL": return entry(tr("Wysokość nad gruntem. W METAR wysokości podstaw chmur odnoszą się do poziomu lotniska.",
      "Above ground level. METAR cloud base heights refer to the aerodrome elevation."),"height","AGL / MSL");
    case "MSL": return entry(tr("Średni poziom morza. Nie myl wysokości nad tym poziomem z wysokością nad gruntem (AGL).",
      "Mean sea level. Height above the local ground (AGL) uses a different reference."),"height","AGL / MSL");
    case "SERA": return entry(tr("Wspólne europejskie przepisy ruchu lotniczego. W definicji pułapu liczy się najniższa warstwa poniżej 20 000 ft, która zasłania ponad połowę nieba.",
      "Standardised European Rules of the Air. For the ceiling, look for the lowest layer below 20,000 ft covering more than half the sky."),"layers","SERA");
  }
  if (Object.hasOwn(eighths,code)) {
    const explanation = en ? covers[code]+" · "+eighths[code]+" oktas." : "Zachmurzenie "+eighths[code]+"/8.";
    return entry(explanation + ("BKN"===code || "OVC"===code ?
      tr(" Ta warstwa może wyznaczać pułap. Sprawdź wysokość i niższe warstwy.",
        " This layer can set the ceiling. Check its height and any layers below it.")
      : tr(" Ta warstwa nie wyznacza pułapu.", " This layer does not set the ceiling.")),"layers");
  }
  const minimum = code.match(/^(\d{4})(N|NE|E|SE|S|SW|W|NW)$/);
  if (minimum && minimum[1]!=="9999") {
    const reading = metricVisibility(minimum[1],false,en);
    const direction = compass[minimum[2]];
    return entry(tr("Po widzialności przeważającej ta grupa podaje minimum · ", "After prevailing visibility, this group gives the minimum · ")+
      reading.text+tr(" w kierunku ", " towards ")+minimum[2]+" ("+tr(direction[1],direction[2])+").","visibility");
  }
  if (code.startsWith("WS ")) {
    const group=shearGroup(code.split(" "),0,en);
    return group?.code===code ? entry(group.detail,"shear") : null;
  }
  const isForecast = code==="NSW";
  const parsed = decodeAviationConditions([code], {partial:true, forecast:isForecast});
  const group = parsed.groups.find(g=>g.code===code);
  if (group) {
    const cloud = parsed.clouds[0];
    const topic = parsed.verticalVisibility ? "vv" : cloud ? "layers" : parsed.wind ? "wind" :
      parsed.visibility || parsed.runwayRanges.length ? "visibility" : parsed.pressure ? "pressure" : isForecast ? "taf" : "reader";
    let detail = group.detail;
    if (cloud && parsed.highLayer) detail += tr(" Ta podstawa jest poza zakresem definicji pułapu SERA. W USA taka warstwa może wyznaczać pułap, jeśli niżej nie ma innej, która spełnia warunki.",
      " This base lies outside the height range for a SERA ceiling. In the US this layer can set the ceiling if no lower layer qualifies.");
    const notes = observationScale(parsed,en);
    if (notes.length) detail += " " + notes.join(" ");
    return entry(detail,topic,isForecast?"TAF":"METAR");
  }
  if (exact.has(code)) return entry(exact.get(code));
  return null;
}

export function codeResults(query,en) {
  const raw = query.trim().toUpperCase().replace(/\s+/g," ").replace(/^−/,"-");
  if (!raw || raw.length>20 || !/^[A-Z0-9+ /-]+$/.test(raw)) return null;
  if (raw.length===1 && query.trim()!==raw) return null;
  const value = gloss(raw,en);
  if (!value) return null;
  const tr = (pl,uk)=>en ? uk : pl;
  const results = [];
  const append = (href,title,kind="METAR")=>{
    if (!results.some(item=>item.href===href)) results.push({href,title,kind});
  };
  const {topic} = value;
  const sample = fragments.find(item=>item.code===raw || item.aliases.includes(raw));
  if (sample) append("#/metar/grupa/"+sample.id,sample.label+" · "+sample.code);
  if (topic==="metar") append("#/metar",tr("Stacja METAR","METAR station"));
  if (topic==="taf") append("#/atlas/trening/taf",tr("Przećwicz przedziały czasu","Practise TAF time windows"),"ATPL");
  if (topic==="vv" || topic==="cloud") append(chapter(4),tr("CB, TCU i widzialność pionowa","CB, TCU and vertical visibility"),tr("Rozdział 06.04","Chapter 06.04"));
  if (topic==="layers" || topic==="vv") append("#/atlas/trening/layers",tr("Sprawdź, co wyznacza pułap","Which layer sets the ceiling?"),"PPL");
  if (topic==="height") append("#/layers/lab",tr("Porównaj AGL i MSL","Compare AGL and MSL"),tr("Warstwy","Layers"));
  if (topic==="direction") append("#/layers/wind",tr("Wiatr z nieba","Wind from cloud motion"),tr("Warstwy","Layers"));
  if (topic==="wind" || topic==="direction") append("#/practice/wind",tr("Składowe wiatru","Wind components"),tr("Pracownia","Workshop"));
  append("#/practice/metar",tr("Otwórz czytnik depesz","Open the report reader"),"METAR / TAF");
  if (["wind","visibility","pressure"].includes(topic)) {
    const fragment = fragments.find(f=>f.id===topic);
    append("#/metar/grupa/"+topic,fragment.label+" · "+fragment.code);
  }
  if (topic==="shear") append("#/layers/sounding",tr("Sondaż i Skew-T","Sounding and Skew-T"),tr("Warstwy","Layers"));
  if (topic==="taf") append(chapter(5),tr("Zmiany w prognozie TAF","Changes in a TAF"),tr("Rozdział 06.05","Chapter 06.05"));
  return {...value,results};
}
