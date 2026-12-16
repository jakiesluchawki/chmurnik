import { normalizeCloudSearch } from "../src/lib/cloud-search.js";

// International Cloud Atlas, Clouds from which Nimbostratus may form.
// https://cloudatlas.wmo.int/en/nimbostratus-may-form.html
export const originHref = "#/atlas/gatunki/pochodzenie";
export const histories = [
  ["", "Brak wcześniejszej obserwacji", "I missed the start",
    "Wystarczy Nimbostratus. Gruba szara warstwa i opad nie wystarczą do ustalenia, z jakiej chmury powstała.",
    "Nimbostratus is enough. A thick grey layer and precipitation alone cannot tell you what came before."],
  ["altostratomutatus", "Grubiał Altostratus", "Altostratus thickened",
    "To najczęstszy przebieg. Cała warstwa lub jej znaczna część przekształciła się w inny rodzaj chmury. Taką przemianę opisuje końcówka -mutatus.",
    "This is the most common way Nimbostratus forms. The whole layer or a large part of it changed genus. The suffix -mutatus describes that change."],
  ["altocumulomutatus", "Grubiał Altocumulus", "Altocumulus thickened",
    "Rzadka przemiana. Ławica zgrubiała i zmieniła się w warstwę dającą ciągły opad. Same kłębki widoczne obok nie wystarczą do ustalenia pochodzenia.",
    "A rare change. The patch thickened into a layer producing continuous precipitation. Cloudlets nearby are insufficient evidence of this change."],
  ["stratocumulomutatus", "Grubiał Stratocumulus", "Stratocumulus thickened",
    "To także rzadki przypadek. Trzeba prześledzić przemianę warstwy Stratocumulus. Dwie chmury widoczne jedna nad drugą mogą po prostu znajdować się na różnych piętrach.",
    "This is also rare. Look for an actual transformation of the Stratocumulus layer. Two clouds seen one above the other may simply be at different levels."],
  ["cumulonimbogenitus", "Rozrastał się Cumulonimbus", "Cumulonimbus spread out",
    "Zdarza się, że z rozrastającej się części Cumulonimbus powstaje rozległa warstwa Nimbostratus. Końcówka -genitus wskazuje, że nowa chmura rozwinęła się z części poprzedniej.",
    "Sometimes an extension of a Cumulonimbus spreads into a broad Nimbostratus layer. The suffix -genitus means that the new cloud grew from part of the parent cloud."],
  ["cumulogenitus", "Rozrastał się deszczowy Cumulus congestus", "A rain-producing Cumulus congestus spread out",
    "Bardzo rzadki przypadek. Nowa chmura rozwinęła się z części poprzedniej. To oznacza -genitus. Samo zbliżenie się kilku kłębów nie potwierdza takiego pochodzenia.",
    "This is very rare. The new cloud grew from part of the original cloud, hence -genitus. Several heaps moving closer together do not establish this origin."],
];
export function originResult(query) {
  const name = normalizeCloudSearch(query).replace(/\s+/g," ").trim();
  const id = name.replace(/^(?:nimbostratus|ns) /,"").replace(/^-/,"");
  if (/^(?:nimbostratus|ns|genitus|mutatus|pochodzenie|chmura macierzysta|mother[ -]cloud|parent cloud|origin)$/.test(id))
    return {name:"Nimbostratus",href:originHref};
  if (!id || !histories.some(h=>h[0]===id)) return null;
  return {name:"Nimbostratus "+id,href:originHref+"/"+id};
}
