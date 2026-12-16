// MET.TR.205(d) + FAA-H-8083-28B 24.4.3.8. Decode only known groups.
// A descriptor alone is not generally a weather observation. VC refers
// to the vicinity, and RE must never be merged into present weather.
const simple = {
  BR: ["zamglenie", "mist"], FG: ["mgła", "fog"],
  MIFG: ["płytka mgła", "shallow fog"], BCFG: ["mgła w płatach", "patches of fog"],
  PRFG: ["mgła nad częścią lotniska", "fog covering part of the aerodrome"],
  FZFG: ["mgła marznąca", "freezing fog"],
  TS: ["burza", "thunderstorm"],
  FU: ["dym", "smoke"], VA: ["popiół wulkaniczny", "volcanic ash"],
  DU: ["pył w powietrzu", "widespread dust"], SA: ["piasek", "sand"], HZ: ["zmętnienie", "haze"],
  BLPY: ["rozpylona woda unoszona przez wiatr", "blowing spray"],
  PO: ["wiry pyłowe lub piaskowe", "dust or sand whirls"], SQ: ["szkwał", "squall"],
  FC: ["chmura lejkowata (sprawdź też informację o trąbie powietrznej lub wodnej)", "funnel cloud (check for a tornado or waterspout report)"],
  "+FC": ["trąba powietrzna lub wodna (zapis amerykański)", "tornado or waterspout (US coding)"],
  DS: ["burza pyłowa", "dust storm"], SS: ["burza piaskowa", "sandstorm"],
  "+DS": ["silna burza pyłowa", "heavy dust storm"], "+SS": ["silna burza piaskowa", "heavy sandstorm"],
  BLSN: ["wysoka zamieć śnieżna", "blowing snow"], DRSN: ["niska zamieć śnieżna", "low drifting snow"],
  BLDU: ["wysoka zamieć pyłowa", "blowing dust"], DRDU: ["niska zamieć pyłowa", "low drifting dust"],
  BLSA: ["wysoka zamieć piaskowa", "blowing sand"], DRSA: ["niska zamieć piaskowa", "low drifting sand"],
  IC: ["kryształki lodu", "ice crystals"],
};

// Polish case and gender change with both the type and the intensity.
const precipitation = {
  DZ: ["mżawka", "drizzle", "a"], RA: ["deszcz", "rain", "y"], SN: ["śnieg", "snow", "y"],
  SG: ["śnieg ziarnisty", "snow grains", "y"], PL: ["ziarna lodowe", "ice pellets", "e"],
  GR: ["grad", "hail", "y"], GS: ["drobny grad lub krupa śnieżna", "small hail or snow pellets", "y"],
  UP: ["opad nieokreślonego rodzaju", "unidentified precipitation", "y"],
  FZRA: ["marznący deszcz", "freezing rain", "y"], FZDZ: ["marznąca mżawka", "freezing drizzle", "a"],
  FZUP: ["marznący opad nieokreślonego rodzaju", "unidentified freezing precipitation", "y"],
};
const vicinity = new Set(["TS", "SH", "FG", "FC", "PO", "VA", "BLSN", "BLDU", "BLSA", "SS", "DS"]);
const recent = /^(?:FZ(?:RA|DZ|UP)|(?:SH|TS)?(?:RA|SN|PL|GS|GR|UP){1,2}|DZ|TS|BLSN|FC|VA|SS|DS)$/;
const join = (list, english) => list.length === 1 ? list[0]
  : list.slice(0, -1).join(", ") + (english ? " and " : " i ") + list.at(-1);

export function weatherText(token, english = false) {
  const language = english ? 1 : 0;
  if (Object.hasOwn(simple, token)) return simple[token][language];
  if (token.startsWith("VC")) {
    const code = token.slice(2);
    if (!vicinity.has(code)) return null;
    const label = code === "SH" ? (english ? "showers" : "opady przelotne") : simple[code][language];
    return label + (english ? " in the vicinity" : " w pobliżu lotniska");
  }
  const match = token.match(/^([-+]?)(SH|TS)?((?:RA|SN|PL|GS|GR|UP|SG|DZ){1,3}|FZ(?:RA|DZ|UP))$/);
  if (!match) return null;
  const [, sign, descriptor, body] = match;
  const codes = body.startsWith("FZ") ? [body] : body.match(/../g);
  if (new Set(codes).size !== codes.length ||
      (descriptor && codes.some(c => /^(?:DZ|SG|FZ)/.test(c))) ||
      (codes.length > 1 && codes.includes("UP"))) return null;
  const names = codes.map(c => precipitation[c][language]);
  const wet = join(names, english);
  const shower = descriptor === "SH", thunder = descriptor === "TS";
  const multiple = codes.length > 1;
  if (english) {
    const intensity = !sign ? "" : sign === "-" ? "light " : "heavy ";
    const prefix = thunder ? "thunderstorm with " : "";
    const text = shower ? (multiple ? "showers of " + wet : wet + " showers") : wet;
    return multiple && sign ? prefix + text + " (" + intensity + "precipitation overall)" : prefix + intensity + text;
  }
  const intensity = !sign ? "" : sign === "-" ? "słab" : "siln";
  const suffix = precipitation[codes[0]][2];
  const text = (shower && !multiple ? "przelotn" + suffix + " " : "") + wet;
  const qualifier = multiple && shower ? " (opad przelotny)" : "";
  if (thunder && (body === "RA" || body === "SN")) {
    const withRain = sign === "-" ? "ze słabym " : sign === "+" ? "z silnym " : body === "RA" ? "z " : "ze ";
    return "burza " + withRain + (body === "RA" ? "deszczem" : "śniegiem");
  }
  if (thunder || multiple)
    return (thunder ? "burza · " : "") + text + qualifier + (intensity ? " (łączne natężenie opadu " + intensity + "e)" : "");
  return (intensity ? intensity + suffix + " " : "") + text;
}

export function recentWeather(token, english = false) {
  const body = token.slice(2);
  if (!token.startsWith("RE") || !recent.test(body)) return null;
  const value = weatherText(body, english);
  // WMO No. 782, p. 25. RERA can also accompany ongoing, weaker rain.
  if (!value) return null;
  const wet = /(?:DZ|RA|SN|PL|GS|GR|UP)$/.test(body) && body !== "BLSN";
  return value + (english
    ? " · observed earlier. Check present weather separately." + (wet ? " Precipitation may have eased or stopped." : "")
    : " · zjawisko obserwowane wcześniej. Sprawdź osobno aktualne zjawiska." + (wet ? " Opad mógł osłabnąć lub ustać." : ""));
}

// NDV specifies a limitation of a fully automatic observation. It is not
// evidence that visibility is the same in every direction.
export function metricVisibility(token, automatic, english) {
  const parsed = token.match(/^(\d{4})(NDV)?$/);
  if (!parsed || (parsed[2] && !automatic)) return null;
  const meters = Number(parsed[1]);
  const reading = meters === 9999
    ? { meters: 10000, qualifier: "at-least", text: english ? "at least 10 km" : "co najmniej 10 km" }
    : meters === 0
      ? { meters: 50, qualifier: "less-than", text: english ? "less than 50 m" : "poniżej 50 m" }
      : { meters, qualifier: "reported", text: meters + " m" };
  if (parsed[2]) reading.text += english
    ? " · no information on variation by direction"
    : " · brak danych o różnicach między kierunkami";
  return reading;
}

// A directional minimum, such as 1400SW after 4000, is separate from
// prevailing visibility. Only recognise this bounded METAR/SPECI form.
export function directionalVisibility(token, previous, english) {
  const found = token.match(/^(\d{4})(N|NE|E|SE|S|SW|W|NW)$/);
  if (!found || !/^\d{4}$/.test(previous)) return null;
  const reading = metricVisibility(found[1], false, english);
  const main = metricVisibility(previous, false, english);
  if (reading.meters >= main.meters) return null;
  const direction = found[2];
  return { ...reading, direction, text: reading.text + (english ? " towards " : " w kierunku ") + direction };
}

export function resolveAmbiguities(report, english) {
  // A second visibility group or CAVOK must not silently overwrite a number
  // in the summary. Ignore trends and remarks, already split by the reader.
  const isVisibility = code => /^(?:CAVOK|\d{4}(?:NDV)?|(?:\d+ )?[MP]?\d+(?:\/\d+)?SM)$/.test(code);
  if (report.groups.filter(group => isVisibility(group.code)).length > 1 ||
    (report.visibility && report.unsupported.some(isVisibility))) {
    report.visibility = null;
    report.minimumVisibility = null;
    report.warnings.push(english ? "More than one visibility group. Check the original report." :
      "Depesza zawiera kilka grup widzialności. Sprawdź oryginał.");
  }
  // A second candidate means that passing the first one to the runway
  // calculator would make an arbitrary choice. Shear and trends are separate.
  const wind = /^(?:(?:\d{3}|VRB|\/{3}).*(?:KT|MPS|KMH)|\d{3}V\d{3})$/;
  if (report.wind && report.unsupported.some(code => wind.test(code))) {
    report.wind = null;
    report.warnings.push(english ? "Ambiguous wind groups. Check the original before calculating wind components." :
      "Niejednoznaczne grupy wiatru. Przed obliczeniem składowych sprawdź oryginał.");
  }
  if (report.pressure && report.unsupported.some(code => /^(?:Q|A)\d{4}$/.test(code))) {
    report.pressure = null;
    report.warnings.push(english ? "More than one altimeter setting. Check the original." :
      "Kilka nastaw wysokościomierza. Sprawdź oryginał.");
  }
  if (report.groups.filter(({ code }) => /^(?:M?\d{2}|\/\/)\/(?:M?\d{2}|\/\/)?$/.test(code)).length > 1) {
    report.temperature = report.dewpoint = null;
    report.warnings.push(english ? "More than one temperature group. Check the original." :
      "Kilka grup temperatury. Sprawdź oryginał.");
  }
}
