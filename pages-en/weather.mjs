// Localise this domain by code. A word like "deszcz" also occurs as a
// route segment, so an application-wide substitution would break links.
const labels = {
  MI:"shallow", PR:"partial", BC:"patches of", DR:"low drifting", BL:"blowing",
  SH:"showers", TS:"thunderstorm", FZ:"freezing", DZ:"drizzle", RA:"rain",
  SN:"snow", SG:"snow grains", IC:"ice crystals", PL:"ice pellets", GR:"hail",
  GS:"small hail or snow pellets", UP:"unknown precipitation", BR:"mist", FG:"fog",
  FU:"smoke", VA:"volcanic ash", DU:"dust", SA:"sand", HZ:"haze", PY:"spray",
  PO:"dust or sand whirls", SQ:"squall", FC:"funnel cloud / tornado / waterspout",
  SS:"sandstorm", DS:"duststorm",
};
export function weatherReader(source) {
  const block = source.match(/const WEATHER = \{[^}]+\};/)[0];
  const keys = Array.from(block.matchAll(/^  (\w+):/gm), m => m[1]);
  if (keys.join() !== Object.keys(labels).join()) throw new Error("Review METAR terms");
  return source.replace(block, "const WEATHER = " + JSON.stringify(labels) + ";")
    .replace('"8/8 nieba"', '"8/8 of the sky"')
    .replace('"słabe: "', '"light "').replace('"silne: "', '"heavy "')
    .replace('"słabe" : "silne"', '"light" : "heavy"')
    .replace("natężenie opadu: ", "precipitation intensity: ")
    .replace('const qualifier =','if (codes[0] === "SH" && codes.length>1) codes.push(codes.shift());\n  const qualifier =')
    .replace('return qualifier + codes.map((code) => WEATHER[code]).join(" · ");',
      'return qualifier + codes.map((code) => WEATHER[code]).join(" ");');
}
