import {
  initialModels, cloudReading, windReading, topsReading, temperatureReading,
  humidityReading, rainReading, storms, covered, standardBase, kt, m, mm,
  celsius, pressureName, pc, hour,
} from "./model.js";

export function startStep(id, step) {
  const model = { ...initialModels[id] };
  switch (id) {
    case "cloud-base":
      if (step === 1) return { ...model, place: 1, camera: false };
      if (step === 2) return { ...model, place: 1 };
      break;
    case "wind":
      if (step > 0) return { ...model, place: 2, level: step === 1 ? "850" : "700" };
      break;
    case "cloud-tops":
      if (step > 0) return { ...model, datum: "same", pair: step === 2, roof: step === 2 ? 2700 : 2340 };
      break;
    case "cloud-bands":
      if (step === 1) return { ...model, offset: 7 };
      if (step === 2) return { ...model, offset: 0 };
      break;
    case "temperature":
      if (step === 1) return { ...model, altitude: 600 };
      if (step === 2) return { ...model, altitude: 900 };
      break;
    case "humidity":
      if (step === 1) return { ...model, temperature: 10 };
      if (step === 2) return { ...model, temperature: 8 };
      break;
    case "rain-thunder":
      if (step === 1) return { ...model, gauge: true };
      if (step === 2) return { ...model, storm: 1, gauge: true };
      break;
    case "cape":
      if (step === 1) return { ...model, place: 1 };
      if (step === 2) return { ...model, place: 2 };
      break;
  }
  return model;
}

function goal(title, task, action, ok, answer, retry) {
  return { title, task, action, ok, feedback: ok ? answer : retry };
}

function bottom(step, state) {
  const { side, clearance } = cloudReading(state);
  if (step === 0) return goal(
    "Gdzie znika widok?",
    "Ta sama chmura, trzy miejsca. Wybierz to, w którym chmura Cię otoczy.",
    "Sprawdź miejsce", side === "within",
    "Przełęcz leży między 720 a 1260 m n.p.m. Obserwator jest w chmurze. Jak daleko widzi? Do tego potrzebny jest osobny pomiar.",
    side === "below" ? "Na lotnisku widać spód chmury. Wejdź wyżej, do środka jasnego pasa." :
      "Stąd widać górę chmury. Zejdź do miejsca w jasnym pasie.");
  if (step === 1) return goal(
    "Okno nad przełęczą",
    "Podnieś chmurę tak, by pod jej spodem zostało dokładnie 200 m nad przełęczą.",
    "Sprawdź odstęp", side === "below" && clearance === 200,
    "Przełęcz: 900 m. Podstawa: 1100 m. Różnica to 200 m nad gruntem. To nie jest miara widzialności.",
    side !== "below" ? "Spód jeszcze nie jest nad przełęczą. Przesuń go powyżej 900 m n.p.m." :
      "Odstęp to " + m(clearance) + ". " + (clearance < 200 ? "Podnieś" : "Opuść") + " podstawę o " + m(Math.abs(clearance - 200)) + ".");
  return goal(
    "Ponad chmurami",
    "Chmura wróciła na dawną wysokość. Skąd można spojrzeć na jej górną powierzchnię?",
    "Sprawdź widok", side === "above",
    "Na grani jesteś 1140 m nad wierzchem tej warstwy. W dole może być szaro nawet wtedy, gdy tu świeci słońce.",
    "Wierzch jest na 1260 m n.p.m. Poszukaj miejsca położonego jeszcze wyżej.");
}

function breeze(step, state) {
  const { spot, gap, surface, firstFree, speed } = windReading(state);
  if (step === 0) {
    if (surface) return goal(
      "Wiatr przy ziemi", "Porównaj trzy miejsca. Gdzie 10 m nad gruntem wieje najsilniej?",
      "Sprawdź miejsce", speed === 20,
      "Na grani: 20 kt. Każdy odczyt dotyczy 10 m nad miejscowym gruntem.",
      "Tu jest " + kt(speed) + ". Sprawdź również wyższe punkty.");
    if (state.level !== "850") {
      const lowest = [0,1,2].map(place => windReading({ ...state, place }).gap).filter(g => g > 0);
      return goal("Tuż nad ziemią", "Gdzie poziom " + pressureName(state.level) + " jest nad terenem, ale najbliżej niego?",
        "Sprawdź miejsce", gap === Math.min(...lowest),
        "Między poziomem a ziemią zostaje tu " + m(gap) + ". Nigdzie indziej nad gruntem nie jest tak blisko.",
        gap < 0 ? "Poziom jest tu w skale. Wskaż niższy teren." : "Odstęp to " + m(gap) + ". Poszukaj krótszej miarki nad ziemią.");
    }
    return goal(
      "Gdzie znika odczyt?", "Wskaż miejsce, w którym linia 850 hPa chowa się pod ziemią.",
      "Sprawdź miejsce", gap < 0,
      "Grań ma 2400 m n.p.m. Linia wypada 940 m niżej, w skale. Brak odczytu nie oznacza, że nie wieje.",
      "Między ziemią a linią wciąż jest " + m(gap) + ". Poszukaj wyższego terenu.");
  }
  if (step === 1) return goal(
    "Który poziom?", "Wybierz najniżej położony z trzech poziomów ciśnienia nad granią. Szukaj jednostki hPa.",
    "Sprawdź poziom", state.level === firstFree,
    "Na grani 700 hPa wypada 610 m nad ziemią. Wiatr na tym poziomie ma prędkość 48 węzłów (kt).",
    surface ? "10 m mierzymy od ziemi. Wybierz teraz poziom ciśnienia." :
      "Tu poziom wypada " + m(-gap) + " poniżej szczytu. Niższe ciśnienie znajdziesz wyżej.");
  return goal(
    "A przy ziemi?", "Nad granią na 700 hPa było 48 kt. Sprawdź wiatr 10 m nad ziemią w tym samym miejscu.",
    "Porównaj odczyty", surface && state.place === 2,
    "20 kt przy ziemi i 48 kt wyżej. Zmieniła się wysokość, nie punkt na mapie ani godzina.",
    state.place !== 2 ? "Jesteś " + spot.at + ". Wróć na grań, żeby porównać ten sam punkt." :
      "To jeszcze poziom ciśnienia. Poszukaj przycisku z odległością od gruntu.");
}

function tops(step, state) {
  const { depth, lower, missing } = topsReading(state);
  if (step === 0) return goal(
    "Od którego zera?",
    "Spód liczysz od lotniska, wierzch od morza. Ustaw obie wysokości względem morza.",
    "Sprawdź odniesienie", state.datum === "same",
    "Lotnisko leży 300 m n.p.m. Dodaj do tego 600 m nad ziemią: spód to 900 m n.p.m. Chmura się nie przesunęła.",
    "Porównaj podpisy przy liczbach. Jedna wciąż odnosi się do ziemi. Wybierz wspólne zero.");
  if (step === 1) return goal(
    "Jaka gruba chmura?", "Podstawa jest na " + m(lower) + " n.p.m. Ustaw wierzch tak, by warstwa miała dokładnie 1800 m grubości.",
    "Sprawdź grubość", depth === 1800,
    "2700 m − 900 m = 1800 m. To ma sens, bo znamy obie granice tej samej ciągłej chmury w jednym miejscu.",
    "Teraz jest " + m(depth) + ". " + (depth > 1800 ? "Opuść" : "Podnieś") + " wierzch o " + m(Math.abs(depth - 1800)) + ".");
  return goal(
    "Skąd ten prześwit?", "Widać dwa osobne piętra. Wskaż na przekroju, co trzeba pominąć przy liczeniu łącznej grubości chmur.",
    "Sprawdź fragment", state.selection === "gap",
    "W dolnej warstwie jest 360 m, w górnej 660 m. Razem 1020 m chmury. Pomiędzy nimi jest " + m(missing) + " bez chmur.",
    state.selection ? "Ten pas zawiera kropelki lub kryształki. Wskaż obszar między obiema warstwami." :
    "Wybierz jeden z trzech pasów pod ilustracją. Szukasz miejsca, w którym nie ma chmury.");
}

function bands(step, state) {
  const { total, common } = covered(state);
  const title = ["Czy zawsze 80%?", "Schowane za chmurą", "Wspólny fragment"][step];
  const tasks = [
    "Niskie chmury zajmują 5 pól, wysokie 3. Przesuń wysokie tak, by łącznie zajęły aż 8 pól.",
    "Przesuń wysokie pasmo tak, by z dołu całkowicie zasłoniły je niskie chmury.",
    "Zostaw dokładnie dwa pola, w których jedna chmura kryje się za drugą.",
  ];
  const target = [0,3,2][step];
  return goal(title, tasks[step], "Sprawdź ułożenie", common === target,
    [
      "Wspólnych pól nie ma. Tylko dlatego 50% i 30% dają w tej próbie 80%.",
      "Niskie chmury zasłaniają całe wysokie pasmo. Łącznie to nadal 5 z 10 pól, czyli 50%.",
      "Dwa pola leżą jedno za drugim. Liczymy je raz: 5 + 3 − 2 = 6 pól, czyli 60% nieba.",
    ][step],
    "Wspólne pola: " + common + ". Razem " + pc(total * 10) + ". Przesuń wysokie pasmo " +
      (common < target ? "w lewo, bliżej niskiego." : "w prawo, dalej od niskiego."));
}

function temperature(step, state) {
  const { temp, difference } = temperatureReading(state);
  if (step === 0) return goal(
    "Gdzie jest najcieplej?", "Rano przy gruncie są 3 °C. Podnieś sondę do najcieplejszego miejsca w tym profilu.",
    "Sprawdź wysokość", temp === 9,
    "Na 600 m nad lotniskiem jest o 6 °C cieplej niż u dołu. Temperatura rośnie z wysokością. To inwersja.",
    "Sonda pokazuje " + celsius(temp) + ". " + (state.altitude < 600 ? "Spróbuj wyżej." : "Wróć niżej, do załamania linii."));
  if (step === 1) return goal(
    "Co jest wyżej?", "Przenieś sondę 300 m ponad najcieplejszy punkt. Porównaj odczyt z 9 °C.",
    "Sprawdź różnicę", state.altitude === 900,
    "Na 900 m jest 7 °C. W tej części profilu temperatura już spada. Inwersja nie sięga przez całą warstwę.",
    "Zacznij na 600 m. Przejdź o jeden zaznaczony odcinek w górę.");
  return goal(
    "Czy wciąż jest cieplej?", "Zostaw sondę na 900 m. Sprawdź, co pokazuje profil w południe.",
    "Porównaj z gruntem", state.period === 1 && state.altitude === 900,
    "W południe na 900 m jest 10 °C. Przy gruncie jest o " + celsius(-difference) + " cieplej. W pokazanym profilu nie ma już inwersji.",
    "Zachowaj wysokość sondy. Zmień tylko porę dnia.");
}

function humidity(step, state) {
  const { rh, diff, saturated } = humidityReading(state);
  if (step === 0) return goal(
    "Bez kropli więcej", "Punkt rosy to 8 °C. Ochłodź powietrze do 10 °C. Nie dodajemy pary wodnej.",
    "Sprawdź zmianę", state.temperature === 10,
    "Wilgotność wzrosła z około 52% do " + pc(rh) + ", choć pary nie przybyło. Przy niższej temperaturze bliżej do nasycenia.",
    "Odczyt: " + celsius(state.temperature) + ". " + (state.temperature < 10 ? "Ogrzej" : "Ochłodź") + " próbkę do 10 °C.");
  if (step === 1) return goal(
    "Kiedy będzie 100%?", "Bez zmiany ciśnienia schłodź próbkę do punktu rosy. Zatrzymaj się na granicy nasycenia.",
    "Sprawdź nasycenie", saturated,
    "Temperatura zrównała się z punktem rosy. To 100% względem wody. Nie wynika z tego, że pada deszcz.",
    "Jeszcze " + celsius(diff) + " do punktu rosy. Zmniejsz temperaturę.");
  return goal(
    "I z powrotem", "Teraz ogrzej tę samą próbkę o 4 °C. Sprawdź, czy wilgotność względna nadal wynosi 100%.",
    "Porównaj wyniki", state.temperature === state.dew + 4,
    "Teraz jest " + pc(rh) + ". Powietrze ma tyle samo pary co wcześniej. Zmieniła się temperatura i to, ile dzieli je od nasycenia.",
    "Od punktu rosy dzieli Cię " + celsius(diff) + ". Ustaw różnicę 4 °C.");
}

function rain(step, state) {
  const { sum, from } = rainReading(state);
  if (step === 0) return goal(
    "Pada w tej chwili?", "Od 9:00 do 12:00 spadły 3 mm deszczu. Jak sprawdzisz, czy o 12:00 nadal pada?",
    "Sprawdź odczyt", state.gauge === true,
    "Czujnik o 12:00 nie rejestruje deszczu. 3 mm to ilość wody z całego przedziału, nie stan o godzinie 12:00.",
    "Suma opisuje trzy godziny. Wybierz osobny odczyt z końca przedziału.");
  if (step === 1) return goal(
    "Tyle samo deszczu", "Zostań przy 12:00 i sprawdź drugi dzień. Czy czujnik wskazuje to samo?",
    "Porównaj dni", state.storm === 1,
    "W drugim dniu o 12:00 pada. Ta sama suma 3 mm, ale deszcz przypadł na koniec przedziału.",
    "To nadal pierwszy dzień. Wybierz drugi przy tej samej godzinie.");
  return goal(
    "Suma wędruje", "Drugiego dnia przesuń koniec okna tak, by suma za ostatnie trzy godziny wyniosła 1,2 mm.",
    "Sprawdź przedział", sum === 1.2,
    "Od " + hour(from) + " do " + hour(state.end) + " zebrało się " + mm(sum) + ". Wcześniejsze 3 mm wypadły z okna.",
    "W tym oknie jest " + mm(sum) + ". Przesuń czas tak, by opad sprzed południa został po lewej stronie.");
}

function cape(step, state) {
  const item = storms[state.place];
  if (step === 0) return goal(
    "Czy energia wystarczy?", "Obie doliny mają tyle samo energii. W której z nich powietrze wyraźnie unosi się na stoku?",
    "Sprawdź dolinę", state.place === 1,
    "Na wschodzie powietrze napływa na stok. Przy podobnej wilgotności i słabszej barierze łatwiej mu zacząć się wznosić.",
    "Na zachodzie brakuje wyraźnego unoszenia. Porównaj opisy ruchu powietrza.");
  if (step === 1) return goal(
    "Gdzie trudniej ruszyć?", "Porównaj obie doliny. Wybierz silniejszą barierę. Im dalej od zera jest ujemna liczba, tym silniej hamuje ruch.",
    "Porównaj bariery", state.place === 0,
    "−110 J/kg to większe hamowanie niż −15 J/kg. Tę barierę nazywamy CIN. Energia dostępna wyżej nie usuwa jej automatycznie.",
    "Tu bariera to " + item.cin + " J/kg. Poszukaj wartości dalej od zera.");
  return goal(
    "A największa energia?", "Na północy energii jest więcej. Sprawdź osobną obserwację z tej doliny.",
    "Porównaj z prognozą", state.revealed,
    "Mimo 2600 J/kg stacja nie wykryła wyładowań. W tym przykładzie unoszenie było słabe, a bariera duża. Sama energia nie wystarcza do rozpoznania burzy.",
    "Energia i bariera to dane modelu. Odsłoń późniejszą obserwację z tej doliny.");
}

const guides = {
  "cloud-base": bottom, wind: breeze, "cloud-tops": tops, "cloud-bands": bands,
  temperature, humidity, "rain-thunder": rain, cape,
};

export function instruction(id, step, state) {
  if (id === "cloud-base" && step !== 1 && state.base !== standardBase)
    throw new RangeError("Widoki terenowe wymagają chmury z przykładu.");
  return guides[id](step, state);
}
