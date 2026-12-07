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
    no: "Nad lotniskiem była warstwa chmur z podstawą na 900 ft.",
    open: "Wysoko nad lotniskiem widać było cienkie chmury pierzaste.",
    why: "NSC wyklucza chmury istotne według kryteriów meldunku, w tym warstwę tak niską jak 900 ft. Nie mówi, czy wysoko na niebie były chmury pierzaste.",
  },
  {
    code: "EPPO 190930Z VRB02KT 9000 SCT018 12/09 Q1018", token: "VRB02KT",
    yes: "Raport opisuje zmienny kierunek wiatru.",
    no: "Średnia prędkość wiatru wynosiła 12 kt.",
    open: "W ostatniej sekundzie pomiaru wiatr wiał z zachodu.",
    why: "VRB to zmienny kierunek, 02KT to średnio 2 węzły. Grupa nie podaje kierunku w wybranej sekundzie.",
  },
  {
    code: "EPWR 200630Z 00000KT 7000 FEW020 08/04 Q1019", token: "00000KT",
    yes: "W meldunku zakodowano ciszę.",
    no: "Średnia prędkość wiatru wynosiła 5 kt.",
    open: "Średnia prędkość wiatru wynosiła dokładnie 0,0 kt.",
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
    yes: "Pionowo w górę podano widzialność 500 ft.",
    no: "Widzialność pionową podano jako 5000 ft.",
    open: "Podstawa chmury znajdowała się dokładnie 500 ft nad lotniskiem.",
    why: "VV oznacza widzialność pionową przy zasłoniętym niebie. 005 to pięć setek stóp, czyli 500 ft. Nie jest to pomiar podstawy chmury.",
  },
  {
    code: "EPKT 191230Z 15006KT 9000 FEW009 18/12 Q1021", token: "FEW009",
    yes: "Wysokość podstawy podano jako 900 ft nad lotniskiem.",
    no: "Wskazana warstwa zasłaniała ponad połowę nieba.",
    open: "Ta warstwa zasłaniała dokładnie dwie ósme nieba.",
    why: "FEW to jedna lub dwie ósme nieba. Nie rozróżnisz ich w tym zapisie. Liczba 009 opisuje podstawę na 900 ft, nie ilość chmur.",
  },
  {
    code: "EPGD 091100Z 32007KT 9999 BKN026 13/04 Q1020", token: "BKN026",
    yes: "Podana warstwa zasłaniała ponad połowę nieba.",
    no: "Podana warstwa zasłaniała całe niebo.",
    open: "Podana warstwa zasłaniała dokładnie sześć ósmych nieba.",
    why: "BKN opisuje od pięciu do siedmiu ósmych nieba. Pełne osiem ósmych oznaczylibyśmy OVC. Liczba 026 odnosi się do wysokości podstawy.",
  },
  {
    code: "EPPO 051130Z 26016G28KT 8000 SCT030 20/11 Q1014", token: "26016G28KT",
    yes: "Średnia prędkość wiatru wynosiła 16 kt.",
    no: "Meldunek podaje poryw o prędkości 16 kt.",
    open: "Podczas najsilniejszego porywu wiatr wiał dokładnie z 260°.",
    why: "260 to średni kierunek, 16 to średnia prędkość w węzłach. G28 podaje prędkość porywu, lecz nie jego osobny kierunek.",
  },
];

export const packSize = reports.length / 2;
const offset = [2, 0, 1, 1, 0, 2, 2, 0, 0, 1];
function card(id, mark) {
  const { code, token, why } = reports[id];
  return { id, groups: code.split(" "), token, claim: reports[id][mark], mark, why };
}

// Two adjacent sets cover all ten groups. Six sets cover all thirty claims.
// Balance the three possible verdicts before shuffling the cards.
export function deal(series) {
  const cards = Array.from({ length: packSize }, (_, i) => {
    const id = i * 2 + series % 2;
    return card(id, marks[(offset[id] + Math.floor(series / 2)) % marks.length]);
  });
  return shuffle(cards, seeded(series + 71));
}

export function checkStamp(task, entry) {
  const verdict = task.mark === entry.mark;
  const evidence = task.token === entry.token;
  return { verdict, evidence, right: verdict && evidence };
}

export function retryPack(series, entries) {
  return deal(series).flatMap((task, i) => {
    if (!entries[i] || checkStamp(task, entries[i]).right) return [];
    const other = (marks.indexOf(task.mark) + 1 + (series + i) % 2) % marks.length;
    return [card(task.id, marks[other])];
  });
}

const emptyPair = () => ({ mark: null, token: null });
const packet = () => ({ index: 0, entries: [], draft: emptyPair() });
export const newStamps = (series = 0) => ({ series, first: packet(), retry: null });
export const activeCards = ({ series, first, retry }) => retry ? retryPack(series, first.entries) : deal(series);
const hasMark = mark => marks.includes(mark);

export function stampUpdate(book, { type, value }) {
  const key = book.retry ? "retry" : "first";
  const { index, entries, draft } = book[key];
  const task = activeCards(book)[index];
  if (!task) {
    if (type === "again") return newStamps(book.series + 1);
    if (type === "retry" && !book.retry && retryPack(book.series, entries).length) return { ...book, retry: packet() };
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
  const book = newStamps(saved.series);
  book.first = restorePacket(saved.first, deal(book.series));
  if (saved.retry && book.first.index === packSize) {
    const cards = retryPack(book.series, book.first.entries);
    if (cards.length) book.retry = restorePacket(saved.retry, cards);
  }
  return book;
}

export const getStamps = () => readProgress(stampKey, restoreStamps);
export const keepStamps = book => writeProgress(stampKey, book);
