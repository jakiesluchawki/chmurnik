export const release = 'https://github.com/jakiesluchawki/chmurnik/releases/download/tapety-31-42-20261208/';
export const motifs = [
  ['31-balon', 'Wyżej niż wczoraj', 'Liliowy balon ze złocistym koszykiem mija wełnianą chmurę.'],
  ['32-gramofon', 'Płyta z deszczem', 'Z kielicha gramofonu wypływa mała chmura.'],
  ['33-szron', 'Mróz na szpilkach', 'Pod puszystą chmurą pada śnieg na miniaturowe świerki.'],
  ['34-rekaw', 'Skąd wieje', 'Wiatr napełnia rękaw w paski na niewielkim wzgórzu.'],
  ['35-oranzeria', 'Pogoda pod szkłem', 'Z chmury przez otwarty dach szklarni spada kropla na siewkę.'],
  ['36-pryzmat', 'Siedem barw', 'Szklany pryzmat rzuca barwną smugę obok oliwkowej kulki.'],
  ['37-mobil', 'Waga pogody', 'Chmura i fioletowa kropla wiszą na końcach mosiężnej wagi.'],
  ['38-kolejka', 'Nad przełęczą', 'Wagonik kolejki linowej unosi się nad szczytami z filcu.'],
  ['39-klepsydra', 'Czas opadu', 'W klepsydrze zamiast piasku spadają krople deszczu.'],
  ['40-filizana', 'Prognoza do śniadania', 'Nad filiżanką para układa się w chmurę.'],
  ['41-wiadukt', 'Osobowy do chmur', 'Z komina lokomotywy na liliowym wiadukcie unosi się obłok.'],
  ['42-szpulka', 'Nić chmury', 'Kremowa nić rozwija się ze szpulki i zmienia w chmurę.'],
];

export const editions = [
  ['phone', 'Telefon', 941, 1672, 2160, 3840],
  ['desktop', 'Komputer', 1672, 941, 3840, 2160],
];

export const bundles = [
  ['ORYGINALY', 'Oryginały', 'original'],
  ['4K', 'Oba formaty w 4K', 'enlarged'],
  ['TELEFON-4K', 'Telefon w 4K', 'enlarged', 'phone'],
  ['KOMPUTER-4K', 'Komputer w 4K', 'enlarged', 'desktop'],
].map(([suffix, title, kind, orientation]) => ({
  file: 'CHMURNIK-31-42-' + suffix + '.zip', title, kind, orientation,
}));
