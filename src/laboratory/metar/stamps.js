import { shuffle } from "../../lib/recognition.js";
import { readProgress, writeProgress } from "../progress.js";
import { seeded } from "./seeded.js";

export const stampKey = "chmurnik:pieczecie-metar:v1";
export const verdicts = { yes: "Tak", no: "Nie", open: "Nie wiadomo" };
const marks = Object.keys(verdicts);

// Each question is about one group, not a forecast or a decision to fly.
// A new statement about the same group is used in the correction round.
export const reports = [
  {
    code: "EPWA 041130Z 27008KT CAVOK 16/06 Q1022", token: "CAVOK",
    yes: "Widzialność wynosiła co najmniej 10 km.",
    no: "Widzialność wynosiła 6 km.",
    open: "Na niebie nie było ani jednej chmury.",
    why: "CAVOK oznacza m.in. widzialność co najmniej 10 km i brak chmur istotnych dla lotnictwa. Wysokie, nieistotne dla tego zapisu chmury nadal są możliwe.",
  },
  {
    code: "EPGD 122000Z 31004KT 8000 NSC 07/03 Q1012", token: "NSC",
    yes: "Nie zaobserwowano chmur istotnych dla lotnictwa.",
    no: "Chmury zaczynały się 900 stóp (ft) nad lotniskiem.",
    open: "Wysoko nad lotniskiem widać było cienkie chmury pierzaste.",
    why: "NSC wyklucza chmury istotne według kryteriów meldunku, w tym warstwę tak niską jak 900 ft. Nie mówi, czy wysoko na niebie były chmury pierzaste.",
  },
  {
    code: "EPPO 190930Z VRB02KT 9000 SCT018 12/09 Q1018", token: "VRB02KT",
    yes: "Raport opisuje zmienny kierunek wiatru.",
    no: "Wiatr wiał średnio z prędkością 12 węzłów (kt).",
    open: "W ostatniej sekundzie pomiaru wiatr wiał z zachodu.",
    why: "VRB to zmienny kierunek, 02KT to średnio 2 węzły. Grupa nie podaje kierunku w wybranej sekundzie.",
  },
  {
    code: "EPWR 200630Z 00000KT 7000 FEW020 08/04 Q1019", token: "00000KT",
    yes: "W raporcie podano ciszę: wiatr był bardzo słaby albo wcale nie wiał.",
    no: "Wiatr wiał średnio z prędkością 5 węzłów (kt).",
    open: "Średnia prędkość wiatru była równa dokładnie zero.",
    why: "Ciszę zapisuje się jako 00000KT, gdy średnia prędkość jest mniejsza niż jeden węzeł. Zera nie pozwalają odczytać dziesiątych części węzła.",
  },
  {
    code: "EPKK 171400Z 22010KT 9999 BKN035 11/05 Q1016", token: "9999",
    yes: "Widzialność przeważająca sięgała co najmniej 10 km.",
    no: "Widzialność przeważająca wynosiła 9 km.",
    open: "Widzialność przeważająca wynosiła dokładnie 14 km.",
    why: "9999 oznacza 10 km lub więcej. Zarówno 10, jak i 14 km mieści się w tym zapisie, ale 9 km już nie.",
  },
  {
    code: "EPLL 151630Z AUTO 24011KT 9999 NCD 09/M01 Q1023", token: "NCD",
    yes: "System automatyczny nie wykrył chmur.",
    no: "Automat wykrył warstwę chmur.",
    open: "Całe niebo nad lotniskiem było bezchmurne.",
    why: "NCD oznacza brak wykrytych chmur w zasięgu pomiaru. AUTO mówi tylko, kto wykonał obserwację. Żaden z tych zapisów nie opisuje każdego skrawka nieba.",
  },
  {
    code: "EPWA 170400Z 02003KT 2000 SN VV005 M03/M04 Q1009", token: "VV005",
    yes: "Patrząc prosto w górę, widać było na 500 stóp (ft).",
    no: "Patrząc prosto w górę, widać było na 5000 stóp (ft).",
    open: "Spód chmury był dokładnie 500 stóp (ft) nad lotniskiem.",
    why: "VV oznacza widzialność pionową przy zasłoniętym niebie. 005 to pięć setek stóp, czyli 500 ft. Nie jest to pomiar podstawy chmury.",
  },
  {
    code: "EPKT 191230Z 15006KT 9000 FEW009 18/12 Q1021", token: "FEW009",
    yes: "Spód chmur był 900 stóp (ft) nad lotniskiem.",
    no: "Wskazana warstwa zasłaniała ponad połowę nieba.",
    open: "Chmury zakrywały dokładnie 2 z 8 części nieba.",
    why: "FEW to jedna lub dwie ósme nieba. Nie rozróżnisz ich w tym zapisie. Liczba 009 opisuje podstawę na 900 ft, nie ilość chmur.",
  },
  {
    code: "EPGD 091100Z 32007KT 9999 BKN026 13/04 Q1020", token: "BKN026",
    yes: "Podana warstwa zasłaniała ponad połowę nieba.",
    no: "Podana warstwa zasłaniała całe niebo.",
    open: "Chmury zakrywały dokładnie 6 z 8 części nieba.",
    why: "BKN opisuje od pięciu do siedmiu ósmych nieba. Pełne osiem ósmych oznaczylibyśmy OVC. Liczba 026 odnosi się do wysokości podstawy.",
  },
  {
    code: "EPPO 051130Z 26016G28KT 8000 SCT030 20/11 Q1014", token: "26016G28KT",
    yes: "Wiatr wiał średnio z prędkością 16 węzłów (kt).",
    no: "Według raportu w porywie wiało z prędkością 16 węzłów (kt).",
    open: "Podczas najsilniejszego porywu wiatr wiał dokładnie z 260°.",
    why: "260 to średni kierunek, 16 to średnia prędkość w węzłach. G28 podaje prędkość porywu, lecz nie jego osobny kierunek.",
  },
  {
    code: "EPKK 070730Z 08005KT 9999 SCT022 M03/M08 Q1018", token: "M03/M08",
    yes: "Punkt rosy podano jako −8°C.",
    no: "Temperaturę powietrza podano jako 3°C powyżej zera.",
    open: "Temperatura gruntu wynosiła −3°C.",
    why: "M oznacza minus. Przed ukośnikiem jest temperatura powietrza (−3°C), po nim punkt rosy (−8°C). Brakuje temperatury gruntu.",
  },
  {
    code: "EPWA 181000Z 19012KT 7000 -RA BKN014 11/09 Q0995", token: "Q0995",
    yes: "Ciśnienie (QNH) wynosiło 995 hPa.",
    no: "Ciśnienie (QNH) przekraczało 1000 hPa.",
    open: "Ciśnienie (QNH) spadło o 2 hPa w ciągu ostatniej godziny.",
    why: "Cztery cyfry po Q to QNH w hektopaskalach. Zero na początku uzupełnia zapis 995. Do porównania brakuje wcześniejszej wartości.",
  },
  {
    code: "EPGD 270030Z 33007KT 9999 BKN027 09/03 Q1024", token: "270030Z",
    yes: "Obserwację wykonano 27. dnia miesiąca o 00:30 UTC.",
    no: "Obserwację wykonano o 03:00 UTC.",
    open: "Był to 27 grudnia.",
    why: "27 to dzień, 00 to godzina, a 30 to minuty. Z wskazuje czas UTC. Z tej grupy nie odczytasz miesiąca ani roku.",
  },
  {
    code: "EPPO 161200Z 14006KT 6000 -RA SCT009 OVC017 12/10 Q1010", token: "-RA",
    yes: "Odnotowano słaby deszcz.",
    no: "W meldunku podano silny deszcz.",
    open: "W ciągu godziny spadły dokładnie 2 mm deszczu.",
    why: "RA to deszcz. Minus przed RA oznacza słabe natężenie, a nie ujemną temperaturę. To nie jest suma opadu za godzinę.",
  },
  {
    code: "EPKT 141400Z 33012KT 9999 FEW024 16/09 Q1014", token: "33012KT",
    yes: "Wiatr wiał z kierunku 330°.",
    no: "Wiatr wiał z kierunku 150°.",
    open: "Pięć minut wcześniej kierunek wynosił dokładnie 330°.",
    why: "330 oznacza kierunek, z którego wieje, nie kierunek przeciwny. Średnia nie mówi, skąd wiało w jednej konkretnej chwili.",
  },
  {
    code: "EPWR 090600Z 05004KT 8000 OVC012 04/02 Q1021", token: "OVC012",
    yes: "Zgłoszona warstwa pokrywała całe niebo.",
    no: "Spód chmur był 120 stóp (ft) nad lotniskiem.",
    open: "Szczyty chmur sięgały 3000 stóp (ft) nad lotniskiem.",
    why: "OVC oznacza 8/8 nieba. 012 to podstawa na 1200 ft nad lotniskiem, nie wysokość wierzchołków ani grubość warstwy.",
  },
  {
    code: "EPLL 110900Z 12004KT 4500 BR OVC010 06/05 Q1017", token: "4500",
    yes: "Podana widzialność przeważająca to 4,5 km.",
    no: "Widzialność przeważająca wynosiła co najmniej 10 km.",
    open: "Dokładnie na zachód było widać na 4500 m.",
    why: "4500 metrów to 4,5 kilometra. To widzialność przeważająca, nie oddzielny pomiar dla każdego kierunku patrzenia.",
  },
  {
    code: "EPGD 221530Z 24009KT 9999 SCT018 15/09 Q1020", token: "SCT018",
    yes: "Spód chmur był 1800 stóp (ft) nad lotniskiem.",
    no: "Warstwa zakrywała więcej niż połowę nieba.",
    open: "Warstwa zakrywała dokładnie połowę nieba.",
    why: "SCT to trzy lub cztery ósme nieba. Połowa jest możliwa, ale nie jest pewna. 018 podaje wysokość, nie pokrycie.",
  },
  {
    code: "EPWA 080830Z 04007KT 3500 -SN BKN008 M02/M04 Q1010", token: "-SN",
    yes: "Zgłoszono słaby opad śniegu.",
    no: "Zgłoszono silny opad śniegu.",
    open: "Na ziemi leżało pięć centymetrów śniegu.",
    why: "SN to śnieg, a minus opisuje słabe natężenie opadu. Grupa nie podaje grubości pokrywy śnieżnej na ziemi.",
  },
  {
    code: "EPKK 251330Z 20010KT 9999 SCT025TCU 23/15 Q1011", token: "SCT025TCU",
    yes: "Widać było chmury kłębiaste silnie wypiętrzone w górę.",
    no: "W raporcie podano chmury burzowe (Cumulonimbus).",
    open: "Za pół godziny te chmury zmienią się w chmury burzowe.",
    why: "TCU oznacza silnie wypiętrzone chmury kłębiaste. CB ma osobny kod. Obserwacja nie przesądza, co stanie się z chmurami później.",
  },
  {
    code: "EPPO 081600Z 27014KT 9999 FEW018CB 21/16 Q1007", token: "FEW018CB",
    yes: "Spód chmury burzowej był na wysokości 1800 stóp (ft).",
    no: "Chmury burzowe zasłaniały ponad połowę nieba.",
    open: "Szczyt chmury burzowej był na wysokości 30 000 stóp (ft).",
    why: "FEW to jedna lub dwie ósme nieba, 018 oznacza podstawę na 1800 ft, a końcówka CB określa rodzaj chmury. Wysokości wierzchołka tu nie ma.",
  },
  {
    code: "EPKT 031130Z 08005KT 4000 -DZ OVC006 07/06 Q1013", token: "-DZ",
    yes: "Zaobserwowano słabą mżawkę.",
    no: "W meldunku zamiast mżawki podano słaby deszcz.",
    open: "Mżawka zaczęła się dokładnie o 11:15 UTC.",
    why: "DZ oznacza mżawkę, RA to deszcz. Minus opisuje natężenie. W tej grupie nie podano godziny rozpoczęcia opadu.",
  },
  {
    code: "EPWR 120530Z 21006KT 9000 BKN016 02/M04 Q1022", token: "02/M04",
    yes: "Podane wartości temperatury i punktu rosy różniły się o 6°C.",
    no: "Punkt rosy wynosił 4°C powyżej zera.",
    open: "Godzinę wcześniej punkt rosy też wynosił −4°C.",
    why: "Znak M dotyczy tylko liczby po ukośniku. Od 2°C do −4°C jest sześć stopni różnicy. To jeden odczyt, nie historia zmian.",
  },
  {
    code: "EPWA 102230Z 36005KT 9999 FEW030 12/06 Q1025", token: "36005KT",
    yes: "Zakodowano wiatr z północy.",
    no: "Zakodowano ciszę na lotnisku.",
    open: "W ostatniej chwili pomiaru wiatr wiał z prędkością 5 węzłów (kt).",
    why: "360 to kierunek północny. 05KT oznacza średnio pięć węzłów, nie pojedynczy pomiar. Ciszę zapisuje się jako 00000KT.",
  },
  {
    code: "EPGD 211900Z 32003KT 8000 SCT014 14/08 Q1024", token: "Q1024",
    yes: "Ciśnienie (QNH) przekraczało 1020 hPa.",
    no: "Podane ciśnienie (QNH) to 102,4 hPa.",
    open: "Na sąsiedniej stacji ciśnienie (QNH) było takie samo.",
    why: "Po Q czytasz liczbę całkowitą w hPa: 1024, bez wstawiania przecinka. Nie dostajesz odczytu z innego lotniska.",
  },
  {
    code: "EPLL 191630Z 28018G33KT 9999 BKN025 13/07 Q1002", token: "28018G33KT",
    yes: "W porywie wiatr był o 15 węzłów (kt) szybszy niż średnio.",
    no: "Wiatr wiał średnio z prędkością 33 węzłów (kt).",
    open: "Podczas obserwacji wystąpiły dokładnie trzy porywy.",
    why: "Średnia to 18 kt, poryw 33 kt. Różnica wynosi 33 − 18 = 15 kt. G33 nie jest licznikiem porywów.",
  },
  {
    code: "EPPO 010000Z 05003KT 9999 FEW020 11/07 Q1017", token: "010000Z",
    yes: "Jest północ UTC na początku pierwszego dnia miesiąca.",
    no: "Depesza dotyczy godziny 01:00 UTC.",
    open: "Była to pierwsza obserwacja tej stacji w nowym roku.",
    why: "Pierwsze 01 oznacza dzień miesiąca. Dalej 0000 to północ UTC. Kod nie podaje miesiąca ani tego, czy stacja prowadziła wcześniej inne obserwacje.",
  },
  {
    code: "EPKK 131830Z AUTO 10005KT 9999 SCT029 13/02 Q1019", token: "AUTO",
    yes: "Pogodę sprawdziły automatyczne czujniki.",
    no: "Według raportu pogodę sprawdził człowiek, a nie automat.",
    open: "Stacja korzysta z dokładnie dwóch czujników wiatru.",
    why: "AUTO oznacza raport automatyczny. Nie określa marki, rozmieszczenia ani liczby przyrządów na stacji.",
  },
  {
    code: "EPWR 121030Z 24009KT 210V280 9999 FEW021 17/11 Q1014", token: "210V280",
    yes: "Podano zmienność kierunku od 210° do 280°.",
    no: "Skrajne kierunki różniły się o 20°.",
    open: "Kierunek 280° wystąpił później niż 210°.",
    why: "V rozdziela kierunki skrajne, nie kolejne obserwacje. Rozpiętość tego zakresu to 280° − 210° = 70°. Nie znamy kolejności w czasie.",
  },
  {
    code: "EPKT 200600Z 11004KT 3000 BR BKN007 06/05 Q1016", token: "BR",
    yes: "Wśród zjawisk podano zamglenie.",
    no: "Kod zjawiska oznacza mżawkę.",
    open: "Zamglenie utrzyma się jeszcze przez godzinę.",
    why: "BR oznacza zamglenie. Mżawka miałaby kod DZ. Ten opis dotyczy obserwacji, a nie czasu ustąpienia zjawiska.",
  },
];

export const packSize = 5;
const offset = [2, 0, 1, 1, 0, 2, 2, 0, 0, 1];
function card(id, mark) {
  const { code, token, why } = reports[id];
  return { id, groups: code.split(" "), token, claim: reports[id][mark], mark, why };
}

// A learner can finish a saved v1 hand (including its retry) unchanged.
// In v2 every group appears once in six hands, with a new claim on each pass.
export function deal(series, deck = 2) {
  const hands = deck === 2 ? reports.length / packSize : 2;
  const start = Math.floor(series % hands / 2) * 10;
  const cards = Array.from({ length: packSize }, (_, i) => {
    const id = start + i * 2 + series % 2;
    return card(id, marks[(offset[id % 10] + Math.floor(series / hands) + start / 10) % marks.length]);
  });
  return shuffle(cards, seeded(series + 71));
}

export function checkStamp(task, entry) {
  const verdict = task.mark === entry.mark;
  const evidence = task.token === entry.token;
  return { verdict, evidence, right: verdict && evidence };
}

export function retryPack(series, entries, deck) {
  return deal(series, deck).flatMap((task, i) => {
    if (!entries[i] || checkStamp(task, entries[i]).right) return [];
    const other = (marks.indexOf(task.mark) + 1 + (series + i) % 2) % marks.length;
    return [card(task.id, marks[other])];
  });
}

const emptyPair = () => ({ mark: null, token: null });
const packet = () => ({ index: 0, entries: [], draft: emptyPair() });
export const newStamps = (series = 0, deck = 2) => ({ series, deck, first: packet(), retry: null });
export const activeCards = ({ series, first, retry, deck }) => retry ? retryPack(series, first.entries, deck) : deal(series, deck);
const hasMark = mark => marks.includes(mark);

export function stampUpdate(book, { type, value }) {
  const key = book.retry ? "retry" : "first";
  const { index, entries, draft } = book[key];
  const task = activeCards(book)[index];
  if (!task) {
    if (type === "again") return newStamps(book.series + 1);
    if (type === "retry" && !book.retry && retryPack(book.series, entries, book.deck).length) return { ...book, retry: packet() };
    return book;
  }
  const edit = changes => ({ ...book, [key]: { ...book[key], ...changes } });
  if (entries[index]) return type === "next" ? edit({ index: index + 1 }) : book;
  if (type === "stamp" && hasMark(value) && value !== draft.mark) return edit({ draft: { ...draft, mark: value } });
  if (type === "mark" && task.groups.includes(value) && value !== draft.token) return edit({ draft: { ...draft, token: value } });
  if (type === "commit" && draft.mark && draft.token) return edit({ entries: [...entries, draft], draft: emptyPair() });
  return book;
}

function restorePacket(saved, cards) {
  if (!Array.isArray(saved?.entries) || !Number.isInteger(saved.index)
    || saved.index < 0 || saved.index > cards.length || saved.entries.length > cards.length
    || ![saved.index, saved.index + 1].includes(saved.entries.length)) return packet();
  const read = (pair, i) => ({
    mark: hasMark(pair?.mark) ? pair.mark : null,
    token: cards[i].groups.includes(pair?.token) ? pair.token : null,
  });
  const entries = [];
  for (const pair of saved.entries) {
    const clean = read(pair, entries.length);
    if (!clean.mark || !clean.token) break;
    entries.push(clean);
  }
  const index = Math.min(saved.index, entries.length);
  const draft = index === entries.length && index < cards.length && index === saved.entries.length
    ? read(saved.draft, index) : emptyPair();
  return { index, entries, draft };
}

export function restoreStamps(saved) {
  if (!Number.isInteger(saved?.series) || saved.series < 0 || saved.series > 10000000) return newStamps();
  const book = newStamps(saved.series, saved.deck === 2 ? 2 : 1);
  book.first = restorePacket(saved.first, deal(book.series, book.deck));
  if (saved.retry && book.first.index === packSize) {
    const cards = retryPack(book.series, book.first.entries, book.deck);
    if (cards.length) book.retry = restorePacket(saved.retry, cards);
  }
  return book;
}

export const getStamps = () => readProgress(stampKey, restoreStamps);
export const keepStamps = book => writeProgress(stampKey, book);
