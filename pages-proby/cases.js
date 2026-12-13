export const root = "/chmurnik/proby/";
export const screens = {
  atlas: {
    name: "Atlas chmur",
    short: "Wskaż kowadło na zdjęciu",
    task: "Znajdź kowadło na ilustracji, a potem wskaż je na zdjęciu.",
    first: "album",
    route: "atlas/plansza/incus",
  },
  balon: {
    name: "Balon i klif",
    short: "Zmień wysokość terenu",
    task: "Zostaw 850 hPa. Podnieś klif do 1800 m. Gdzie teraz wypada linia?",
    first: "pracownia",
    route: "layers/lab",
  },
  metar: {
    name: "Stacja METAR",
    short: "Popraw błąd w depeszy",
    task: "Znajdź kod, który nie pasuje do notatki. Popraw go i sprawdź wynik.",
    first: "kroki",
    route: "laboratorium/metar/tropiciel",
  },
  kadr: {
    name: "Wynik ze zdjęcia",
    short: "Porównaj dwie chmury",
    task: "Porównaj dwie propozycje. Co widać na szczycie chmury?",
    first: "pracownia",
    route: "atlas/compare/cumulus,cumulonimbus",
  },
};
export const views = {
  przed: "Przed",
  album: "Album",
  kroki: "Kroki",
  pracownia: "Pracownia",
};
export const preferences = { ...views, remis: "Bez różnicy" };

export function link(id, view = screens[id].first, split) {
  const values = new URLSearchParams({ widok: view });
  if (split != null) values.set("obok", split ? "1" : "0");
  return root + id + "/?" + values;
}

export function selection(id, query) {
  const params = new URLSearchParams(query);
  const view = Object.hasOwn(views, params.get("widok")) ? params.get("widok") : screens[id].first;
  const panel = Object.hasOwn(views, params.get("panel")) ? params.get("panel") : null;
  return { view, panel, compare: params.get("obok") !== "0" && view !== "przed" };
}

export function readPicks() {
  try {
    const data = JSON.parse(sessionStorage.getItem("proby.chmurnik.picks.v1"));
    return Object.fromEntries(Object.keys(screens).filter(id => Object.hasOwn(preferences, data?.[id]))
      .map(id => [id, data[id]]));
  } catch { return {}; }
}

export function savePicks(picks) {
  try {
    sessionStorage.setItem("proby.chmurnik.picks.v1", JSON.stringify(picks));
    return true;
  } catch { return false; }
}

export function summary(picks) {
  return Object.keys(screens).filter(id => picks[id])
    .map(id => screens[id].name + ": " + preferences[picks[id]]).join("\n");
}
