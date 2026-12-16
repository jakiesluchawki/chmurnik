/** SERA Art. 2(50). Heights here are the coded values in feet. The FAA
 * also recognises an indefinite ceiling. A VV value is never a cloud base.
 * The exercise's language and the aerodrome prefix do not select a rule. */
export const layerCanSetCeiling = (cover, height) =>
  (cover === "BKN" || cover === "OVC") && height != null && height < 20000;

export const feet = (height, english) =>
  height.toLocaleString(english ? "en-GB" : "pl-PL") + " ft";

// FAA-H-8083-28B Tables 24-4/24-5 and the examples on pp. 24-16–17.
// Explain only the two cases in which the US convention can change
// the reading. Never invent a height for VV/// or an uncertain base.
export function usComparison(reading, english = false) {
  const { skyState, highLayer, verticalVisibility } = reading;
  if (skyState === "sky-high") {
    const height = feet(highLayer.height, english);
    return english ? "FAA · " + highLayer.code + " sets a ceiling of " + height +
      " in this example. The US definition has no 20,000 ft cut-off."
      : "FAA · " + highLayer.code + " wyznacza tu pułap na " + height +
        ". W definicji amerykańskiej nie ma granicy 20 000 ft.";
  }
  if (skyState === "sky-vertical" && verticalVisibility.height > 0) {
    const height = feet(verticalVisibility.height, english);
    return english ? "FAA · Indefinite ceiling " + height + ". This is a vertical visibility reading."
      : "FAA · Indefinite ceiling " + height + ". To odczyt widzialności pionowej.";
  }
  return "";
}

// The reader can demonstrate the arithmetic in a non-standard example.
// Flag out-of-scale observations without applying local rules to all TAFs.
export function observationScale({ clouds, verticalVisibility }, english = false) {
  const notes = [];
  const unusual = clouds.filter(c => c.height > 10000 && c.height % 1000 !== 0);
  if (unusual.length) notes.push(unusual.map(c => c.code).join(" ") + (english
    ? " · Check the original. European METAR and SPECI reports use 1,000 ft steps above 10,000 ft."
    : " · Sprawdź oryginał. W europejskich depeszach METAR i SPECI powyżej 10 000 ft podaje się podstawy co 1000 ft."));
  if (verticalVisibility?.height > 2000) notes.push(verticalVisibility.code + (english
    ? " · Check the original. European METAR and SPECI guidance gives a scale up to 2,000 ft for vertical visibility."
    : " · Sprawdź oryginał. Europejskie wytyczne dla METAR i SPECI podają skalę widzialności pionowej do 2000 ft."));
  return notes;
}

export function readSky({ clouds, groups, unsupported, skyReported, nil }) {
  const vertical = clouds.filter(c => c.cover === "VV");
  const clearCodes = groups.filter(g => /^(CAVOK|NSC|NCD|SKC|CLR)$/.test(g.code));
  const unknown = unsupported.some(token => /^(FEW|SCT|BKN|OVC|VV|CAVOK|NSC|NCD|SKC|CLR|\/\/\/)/.test(token));
  const mixed = (vertical.length > 0 && clouds.length !== 1) ||
    clearCodes.length > 1 || (clearCodes.length > 0 && clouds.length > 0);
  const empty = { ceiling: null, verticalVisibility: null, highLayer: null };
  if (mixed || unknown || nil && skyReported)
    return { ...empty, skyState: mixed ? "sky-conflict" : "sky-incomplete" };
  if (!skyReported) return { ...empty, skyState: "sky-missing" };
  if (vertical.length) {
    const { height, code } = vertical[0];
    return { ...empty, skyState: "sky-vertical", verticalVisibility: { height, code } };
  }
  const covering = clouds.filter(c => c.cover === "BKN" || c.cover === "OVC");
  if (covering.some(c => c.height == null || c.height === 0)) {
    // 000 can denote a very low base or an obscuration. Do not assign a
    // precise height. One unknown candidate also prevents ranking the rest.
    return { ...empty, skyState: covering.some(c => c.height == null) ? "sky-incomplete" : "sky-zero",
      ceiling: { height: null, uncertain: true } };
  }
  const first = covering.sort((a, b) => a.height - b.height)[0];
  if (!first) return { ...empty, skyState: "sky-no-layer" };
  if (!layerCanSetCeiling(first.cover, first.height)) {
    return { ...empty, skyState: "sky-high", highLayer: first };
  }
  return { ...empty, skyState: "sky-ceiling", ceiling: { height: first.height, code: first.code, uncertain: false } };
}

export function skyDetail([, cover, , suffix], height, description, english) {
  const local = (pl, en) => english ? en : pl;
  const type = suffix === "CB" ? " · Cumulonimbus" : suffix === "TCU"
    ? local(" · silnie wypiętrzony Cumulus", " · towering Cumulus") : suffix === "///"
    ? local(" · typ chmury nieznany", " · cloud type unknown") : "";
  if (cover === "VV") {
    const vv = height == null ? local("wartość nieznana", "value unknown") :
      height === 0 ? local("kod 000", "code 000") : feet(height, english);
    return local("Widzialność pionowa", "Vertical visibility") + " · " + vv + type
      + local(". Brak informacji o podstawie chmur.", ". No cloud base given.");
  }
  const base = height == null ? local("podstawa nieznana", "base unknown") :
    height === 0 ? local("kod 000, sprawdź oryginał i uwagi", "code 000, check the original and any remarks") :
    feet(height, english) + local(" nad lotniskiem", " above the aerodrome");
  return description + " · " + base + type + ".";
}
