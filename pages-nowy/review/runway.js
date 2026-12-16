// METAR and SPECI, WMO-No. 782 §§4 and 9, EASA MET.TR.205(c),
// FAA-H-8083-28B §24.4.3.7. Preserve the reported units and inequality.
// Do not treat runway state, a TAF wind profile or remarks as observations.
const designator = /^(?:0[1-9]|[12]\d|3[0-6])(?:L|C|R|LL|RR)?$/;
const metric = n => n >= 50 && n <= 2000 && n % (n < 400 ? 25 : n <= 800 ? 50 : 100) === 0;
const imperial = n => n >= 100 && n <= 6000 && n % (n < 1000 ? 100 : n <= 3000 ? 200 : 500) === 0;

export function runwayRange(code, en = false) {
  const match = /^R(\d{2}[LCR]{0,2})\/(.+)$/.exec(code);
  if (!match || !designator.test(match[1])) return null;
  const [, runway, value] = match;
  const tr = (pl, uk) => en ? uk : pl;
  const label = tr("Zasięg widzialności wzdłuż drogi startowej", "Runway visual range");
  const heading = tr("Droga startowa ", "Runway ") + runway + " · RVR ";
  const result = { runway, code, label, unit:null, qualifier:null, low:null, high:null, tendency:null };
  if (value === "////") return {...result, detail:heading + tr("nieznany.", "unavailable.")};
  // US reports end in FT. The variability range V is different from the
  // European tendency U, D or N. Unknown formats must remain unparsed.
  const feet = value.endsWith("FT");
  const reading = feet ? /^([PM]?)(\d{4})(?:V(\d{4}))?FT$/.exec(value)
    : /^([PM]?)(\d{4})([UDN]?)$/.exec(value);
  if (!reading) return null;
  const [, qualifier, number, tail] = reading;
  const low = Number(number);
  const high = feet && tail ? Number(tail) : null;
  const tendency = !feet && tail || null;
  if (!(feet ? imperial(low) : metric(low))) return null;
  if (high !== null && (qualifier || !imperial(high) || high <= low)) return null;
  const sign = qualifier === "M" ? tr("poniżej ", "less than ")
    : qualifier === "P" ? tr("powyżej ", "more than ") : "";
  const unit = feet ? "ft" : "m";
  const range = high === null ? low : tr("od ", "varied from ") + low + tr(" do ", " to ") + high;
  const change = {
    U: tr("tendencja rosnąca", "increasing trend"),
    D: tr("tendencja malejąca", "decreasing trend"),
    N: tr("brak wyraźnej tendencji", "no clear trend"),
  };
  return {...result, unit, qualifier:qualifier || null, low, high, tendency,
    detail:heading + sign + range + " " + unit + (tendency ? " · " + change[tendency] : "") + "." };
}

export function shearGroup(tokens, index, en = false) {
  if (tokens[index] !== "WS") return null;
  const part=tokens[index+1];
  const all=part==="ALL" && tokens[index+2]==="RWY";
  if (!all && !(part?.startsWith("R") && designator.test(part.slice(1)))) return null;
  const runway=all ? null : part.slice(1);
  const length=all ? 3 : 2;
  const detail=all
    ? (en ? "Wind shear reported for all runways." : "Zgłoszono uskok wiatru dla wszystkich dróg startowych.")
    : (en ? "Wind shear reported in the take-off or landing area of runway " + runway + " or in both areas."
      : "Droga startowa " + runway + ". Zgłoszono uskok wiatru w strefie startu lub lądowania albo w obu strefach.");
  return {code:tokens.slice(index,index+length).join(" "), label:en?"Wind shear":"Uskok wiatru",
    detail, length, runway};
}

// Never advise the reader to rely on the first of two values for the same
// runway. Keep the original groups visible in the undecoded section.
export function resolveRunways(report,en = false) {
  const seen = new Set(), duplicates = new Set();
  for (const {runway} of report.runwayRanges) {
    if (seen.has(runway)) duplicates.add(runway);
    seen.add(runway);
  }
  if (!duplicates.size && seen.size <= 4) return;
  const ignored = new Set();
  const kept = [];
  for (const item of report.runwayRanges) {
    if (duplicates.has(item.runway) || kept.length >= 4) {
      ignored.add(item.code);
      report.unsupported.push(item.code);
    } else kept.push(item);
  }
  report.runwayRanges = kept;
  report.groups = report.groups.filter(group => !ignored.has(group.code));
  report.warnings.push(en ? "Repeated runway or more than four RVR groups. Check the original report."
    : "Powtórzony numer drogi startowej lub ponad cztery grupy RVR. Sprawdź oryginał depeszy.");
}

// Keep recent weather separate from the present even in a pasted report
// that shares a recent-weather code with one of the worked examples.
export function recentContext(groups) {
  const has = (code,recent=false) => groups.some(group=>group.code===code && !!group.recent===recent);
  if (has("RERA",true) && has("RA")) return "continued";
  if (has("RETSRA",true) && has("-RA")) return "eased";
  return groups.some(g=>g.recent===true) ? "previous" : null;
}
