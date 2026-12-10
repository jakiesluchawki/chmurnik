import { normalizeCloudSearch } from "../lib/cloud-search.js";

// Keep optional exercises outside the WMO genus and term counts.
const topics = [
  ["noc/nlc", "Obłoki srebrzyste", "srebrzyste srebrzysty noc noctilucent nlc mezosfera"],
  ["noc/aurora", "Zorza polarna", "zorze zorzy aurora borealis australis noc"],
  ["noc/nacre", "Chmury perłowe", "obłoki perłowy stratosfera nacreous noc"],
  ["loty/spl", "SPL · Szybowiec", "pilot lotnictwo szybowce termika noszenie fala rotor"],
  ["loty/ppl", "PPL · Depesze z lotniska", "pilot lotnictwo metar pułap lotnisko tcu"],
  ["loty/atpl", "ATPL · Pogoda na trasie", "pilot lotnictwo swx sigmet taf pogoda kosmiczna"],
  ["rysuj", "Narysuj chmurę", "rysowanie szkic rysuj"],
];

export function matchingTopics(query) {
  const q = normalizeCloudSearch(query);
  if (q.length < 3) return [];
  return topics.filter(([, name, keywords]) => {
    const index = normalizeCloudSearch(name + " " + keywords);
    return q.split(/\s+/).every(word => index.includes(word));
  });
}
