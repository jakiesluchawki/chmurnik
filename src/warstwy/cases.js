// Authoring convention: the first item in each list is the supported claim.
// Only the permuted lists are rendered. A committed choice survives a reload.
const examples = {
  "cloud-base": [
    [
      "Schronisko leży na 1120 m n.p.m. Ciągła chmura nad nim zaczyna się na 1480 m, a kończy na 1810 m n.p.m.",
      "Ile jest od schroniska do spodu chmury w pionie?",
      ["360 m", "330 m", "690 m", "1480 m"],
      ["Od podstawy odejmuję wysokość schroniska.", "Od wierzchu odejmuję wysokość podstawy.", "Od wierzchu odejmuję wysokość schroniska.", "Wysokość nad morzem jest gotowym odstępem."],
      "1480 − 1120 = 360 m. Różnica 330 m jest grubością samej chmury. 690 m prowadziłoby aż do jej wierzchu.",
    ],
    [
      "Znak na szlaku: 1270 m n.p.m. Ten punkt leży w zasięgu ciągłej warstwy od 980 do 1450 m n.p.m. Nie ma pomiaru widzialności.",
      "Co można stwierdzić o tym miejscu?",
      ["Jest wewnątrz chmury.", "Zostało 290 m pod chmurą.", "Jest 180 m ponad chmurą.", "Widzialność wynosi 180 m."],
      ["Wysokość miejsca mieści się między granicami.", "O położeniu decyduje sama odległość od spodu.", "Do oceny wystarcza odległość od wierzchu.", "Widzialność wyznacza najbliższa krawędź chmury."],
      "980 < 1270 < 1450. Jesteś w warstwie. 180 m to odcinek w pionie do jej wierzchu, a nie odległość, na jaką widać przed siebie.",
    ],
    [
      "Na mapie podstawa wynosi 640 m nad gruntem modelu. Model podaje teren na 580 m n.p.m. Rzeczywisty punkt widokowy jest na 730 m n.p.m.",
      "Na jakiej wysokości nad morzem model umieszcza podstawę?",
      ["1220 m n.p.m.", "1370 m n.p.m.", "490 m n.p.m.", "640 m n.p.m."],
      ["Dodaję poziom gruntu modelu do wysokości z mapy.", "Dodaję wysokość punktu widokowego do odczytu.", "Odejmuję od odczytu różnicę wzniesień.", "Mapa podaje już wysokość względem morza."],
      "580 + 640 = 1220 m n.p.m. Wysokość rzeczywistego punktu nie zmienia zera w modelu. To położenie prognozowane, nie zmierzony odstęp.",
    ],
    [
      "Grupa stoi na wysokości 2180 m n.p.m. W dolinie ciągła warstwa rozciąga się od 1040 do 1720 m n.p.m. Wyżej nie ma innych chmur.",
      "Gdzie jest grupa względem chmury?",
      ["460 m nad wierzchem", "1140 m nad wierzchem", "680 m nad wierzchem", "460 m pod podstawą"],
      ["Porównuję wysokość grupy z górną granicą.", "Wystarczy odjąć wysokość podstawy od wysokości grupy.", "Położenie wyznacza grubość całej warstwy.", "Najbliższa granica chmury zawsze jest podstawą."],
      "Grupa jest wyżej niż 1720 m. Do górnej krawędzi ma 2180 − 1720 = 460 m w dół. To różnica wysokości, nie pomiar wzdłuż stoku.",
    ],
  ],
  wind: [
    [
      "Szczyt ma 1730 m n.p.m. Na profilu 850 hPa wypada na 1520 m, a 700 hPa na 3120 m n.p.m.",
      "Z którego poziomu jest tu odczyt w powietrzu?",
      ["Tylko z 700 hPa", "Tylko z 850 hPa", "Z obu poziomów", "Z żadnego poziomu"],
      ["Tylko jedna z podanych wysokości przewyższa szczyt.", "Wybieram wyższą wartość ciśnienia.", "Oba ciśnienia oznaczają stałą wysokość nad ziemią.", "Obie liczby w hPa są mniejsze od wysokości szczytu."],
      "1520 m wypadałoby w stoku. 3120 m to 1390 m nad szczytem. Hektopaskali nie porównujemy bezpośrednio z metrami.",
    ],
    [
      "Na wzgórzu na 680 m n.p.m. wczoraj 925 hPa wypadało na 630 m n.p.m. Dzisiaj wypada na 810 m n.p.m. Wczoraj pole było puste, dzisiaj jest 12 kt.",
      "Co wynika z porównania?",
      ["Dziś poziom jest 130 m nad wzgórzem.", "Przy ziemi wiatr wzrósł o 12 kt.", "Cały czas mierzymy 10 m nad ziemią.", "Dziś poziom jest 180 m nad wzgórzem."],
      ["Porównuję dzisiejszą wysokość poziomu z terenem.", "Puste pole z wczoraj oznacza zero węzłów.", "Stałe ciśnienie oznacza stałą odległość od ziemi.", "Odejmuję od siebie wysokości z dwóch dni."],
      "810 − 680 = 130 m. Poziom przemieścił się o 180 m. Wczoraj był pod ziemią, nie mamy dwóch prędkości do porównania.",
    ],
    [
      "O 14:00 w tym samym punkcie model podaje 9 kt na 10 m nad gruntem i 27 kt na 850 hPa. Ten poziom jest 1100 m nad gruntem.",
      "Co opisuje liczba 18 kt?",
      ["Różnicę prędkości na dwóch wysokościach", "Przyrost prędkości do godziny 14:00", "Poryw przy gruncie", "Prędkość dokładnie w połowie wysokości"],
      ["Czas i punkt są wspólne, wysokości inne.", "Oba odczyty pochodzą z kolejnych godzin.", "Prędkość wyżej jest zarazem siłą porywu przy ziemi.", "Prędkość musi rosnąć liniowo między poziomami."],
      "27 − 9 = 18 kt. To porównanie dwóch prędkości, nie pełnych wektorów. Nie znamy kierunku, porywów ani przebiegu zmian pomiędzy poziomami.",
    ],
    [
      "Teren: 540 m n.p.m. Poziomy ciśnienia dziś: 925 hPa na 820 m, 850 hPa na 1580 m i 700 hPa na 3150 m n.p.m. Jest też odczyt na 10 m nad gruntem.",
      "Który poziom ciśnienia jest najbliżej nad ziemią?",
      ["925 hPa", "850 hPa", "700 hPa", "10 m"],
      ["Szukam najmniejszego dodatniego odstępu wśród poziomów w hPa.", "Wybieram wartość środkową spośród ciśnień.", "Najmniejsza liczba w hPa leży najniżej.", "Każda wysokość w metrach jest poziomem ciśnienia."],
      "925 hPa leży 280 m nad ziemią. Odczyt na 10 m jest bliżej, ale to osobna warstwa powierzchniowa, a nie jeden z trzech wskazanych poziomów ciśnienia.",
    ],
  ],
  "cloud-tops": [
    [
      "Teren ma 450 m n.p.m. W tym samym pionie spód jednej ciągłej chmury leży 550 m nad ziemią, a wierzch na 1820 m n.p.m.",
      "Jaka jest grubość chmury?",
      ["820 m", "1270 m", "1370 m", "1000 m"],
      ["Przeliczam spód względem morza, potem odejmuję go od wierzchu.", "Odejmuję od wierzchu liczbę podaną nad ziemią.", "Odejmuję tylko wysokość terenu.", "Dodaję teren do wysokości spodu i na tym kończę."],
      "Najpierw 450 + 550 = 1000 m n.p.m. Potem 1820 − 1000 = 820 m. Bez wspólnego zera wynik byłby zawyżony.",
    ],
    [
      "W jednym pionie chmury zajmują dwa osobne przedziały: 800–1100 m i 1900–2400 m n.p.m.",
      "Ile metrów pionowej miarki znajduje się w chmurach łącznie?",
      ["800 m", "1600 m", "500 m", "1100 m"],
      ["Dodaję długości dwóch osobnych odcinków.", "Odejmuję najniższą granicę od najwyższej.", "Wystarczy grubość szerszej z warstw.", "Odejmuję tylko górny przedział od całości."],
      "Dolna warstwa ma 300 m, górna 500 m. Razem 800 m. Zewnętrzny przedział 1600 m obejmuje też 800 m bez chmur.",
    ],
    [
      "Mapa pokazuje podstawę niskiej rozległej warstwy i wierzch chmury konwekcyjnej. Obie wysokości odniesiono już do morza. Nie ma profilu pionowego.",
      "Czy różnica da grubość niskiej warstwy?",
      ["Nie ma wystarczających danych.", "Tak, bo zero jest wspólne.", "Tak, o ile obie liczby są w metrach.", "Tak, jeśli mapa jest z jednej godziny."],
      ["Nie potwierdzono, że obie granice należą do jednej warstwy.", "Ten sam poziom odniesienia gwarantuje ciągłość.", "Zgodność jednostek dowodzi, że nie ma przerwy.", "Wspólny czas wyklucza drugie piętro chmur."],
      "Jednostka, czas i zero to za mało. Brakuje wierzchu tej konkretnej warstwy. W drugą stronę brakuje podstawy tej konkretnej chmury konwekcyjnej.",
    ],
    [
      "Nad plażą podstawa pojedynczej ciągłej chmury jest 900 stóp nad ziemią. Wierzch tej chmury jest 2700 stóp nad tą samą ziemią. Teren leży 50 stóp nad morzem.",
      "Ile stóp wynosi grubość?",
      ["1800 stóp", "1750 stóp", "1850 stóp", "2750 stóp"],
      ["Obie granice mają już wspólne zero i jednostkę.", "Koryguję tylko spód o poziom plaży.", "Koryguję tylko wierzch o poziom plaży.", "Potrzebna jest wyłącznie wysokość wierzchu nad morzem."],
      "2700 − 900 = 1800 stóp. Po dodaniu 50 stóp do obu liczb różnica pozostałaby taka sama.",
    ],
  ],
  "cloud-bands": [
    [
      "Wysokie chmury zajmują 40% pola widzenia, niskie 30%. Wspólna część odpowiada 10% całego pola.",
      "Ile pola widzenia pokrywają łącznie?",
      ["60%", "70%", "50%", "40%"],
      ["Część wspólną odejmuję od sumy raz.", "Dodaję obie wartości bez korekty.", "Część wspólną odejmuję od każdego pasma.", "Biorę tylko większą z dwóch wartości."],
      "40 + 30 − 10 = 60%. W sumie obu pól wspólny fragment występował dwa razy, a powinien tylko raz.",
    ],
    [
      "Niskie chmury zajmują 70% nieba. Wysokie pokrywają 20%. Wszystkie wysokie leżą za niskimi z punktu widzenia obserwatora.",
      "Ile nieba pozostaje bez chmur?",
      ["30%", "10%", "50%", "20%"],
      ["Wyższe pasmo nie zasłania dodatkowego obszaru.", "Oba pasma zasłaniają rozłączne pola.", "Wysokie pasmo usuwa tyle samo niskich chmur.", "Wolny obszar odpowiada udziałowi wyższego pasma."],
      "Pokrycie pozostaje na poziomie 70%. Pytanie dotyczy prześwitów: 100 − 70 = 30%.",
    ],
    [
      "Znasz tylko dwa udziały w jednym polu widzenia: 60% niskich i 60% wysokich chmur. Nie znasz ich wzajemnego położenia.",
      "Jaki zakres łącznego pokrycia jest możliwy?",
      ["Od 60 do 100%", "Od 0 do 60%", "Od 60 do 120%", "Dokładnie 100%"],
      ["Możliwe jest pełne pokrycie jednego pasma przez drugie lub całego nieba przez oba.", "Jedna warstwa zawsze usuwa drugą z wyniku.", "Dwie warstwy pozwalają przekroczyć pełne niebo.", "Suma powyżej stu dowodzi, że nie ma prześwitów."],
      "Gdy oba pasma zajmą dokładnie te same miejsca, pokryją 60%. Przy 20% pola wspólnego zajmą całe niebo. Nie wiemy, jaki jest faktyczny układ.",
    ],
    [
      "Niskie chmury zajmują 30% nieba, wysokie 40%, a z obu pięter razem widzisz chmury na 50% nieba.",
      "Jaka część całego pola jest wspólna?",
      ["20%", "10%", "30%", "70%"],
      ["Porównuję sumę udziałów z łącznym pokryciem.", "Wystarczy różnica między piętrami.", "Całe niższe piętro musi być wspólne.", "Suma udziałów oznacza ich część wspólną."],
      "Z 30 + 40 = 70 punktów procentowych pozostaje 50. Podwójnie policzony obszar stanowił 20% nieba.",
    ],
  ],
  temperature: [
    [
      "Sonda nad jedną stacją: na 100 m jest 6 °C, na 400 m jest 4 °C, na 700 m jest 8 °C, na 1000 m jest 6 °C. Między punktami przebieg jest liniowy.",
      "W którym przedziale jest inwersja?",
      ["400–700 m", "100–400 m", "700–1000 m", "W całym profilu"],
      ["W tym przedziale im wyżej, tym cieplej.", "Wybieram przedział kończący się najniższą temperaturą.", "Powyżej maksimum temperatura spada.", "Skrajne temperatury całego profilu są równe."],
      "Wzrost z 4 do 8 °C między 400 a 700 m to inwersja. W obu pozostałych odcinkach temperatura spada.",
    ],
    [
      "Na mapie o 6:00 przy ziemi jest 1 °C. O 9:00 sonda na 500 m nad ziemią pokazuje 6 °C. Nie masz innych odczytów.",
      "Czy te dane potwierdzają inwersję o 6:00?",
      ["Nie da się rozstrzygnąć.", "Tak, wzrost wynosi 5 °C.", "Nie, na obu poziomach jest powyżej zera.", "Tak, bo przy gruncie było chłodno."],
      ["Pomiary pochodzą z różnych godzin i wysokości.", "Wszystkie różnice temperatur są różnicami w pionie.", "Inwersja wymaga mrozu.", "Niska temperatura sama wystarcza do rozpoznania."],
      "Trzeba porównać wysokości w jednym profilu z tej samej pory, w tym samym miejscu. Zmiana między 6:00 a 9:00 może też wynikać z upływu czasu.",
    ],
    [
      "Nad miastem na 250 m jest −4 °C. Na 550 m temperatura wynosi −1 °C.",
      "Jak zmieniła się temperatura w górę?",
      ["Wzrosła o 3 °C.", "Spadła o 3 °C.", "Wzrosła o 5 °C.", "Nie zmieniła się."],
      ["Bliżej zera od strony ujemnej oznacza cieplej.", "Mniejsza wartość bez znaku zawsze oznacza chłodniej.", "Dodaję odległości obu odczytów od zera.", "Oba wyniki są ujemne."],
      "−1 − (−4) = 3 °C. Inwersja może występować również wtedy, gdy oba odczyty są poniżej zera.",
    ],
    [
      "Profil nad łąką: od 200 do 500 m temperatura utrzymuje się na 11 °C. Wyżej, do 800 m, obniża się do 8 °C.",
      "Jak opisać odcinek 200–500 m?",
      ["Temperatura jest stała.", "To inwersja.", "Temperatura spada o 3 °C.", "Temperatura rośnie o 3 °C."],
      ["Na całym wskazanym odcinku odczyt jest ten sam.", "Brak spadku to zawsze wzrost.", "Do oceny biorę też odcinek powyżej 500 m.", "Porównuję profil od góry do dołu."],
      "Stała temperatura nie jest wzrostem. To odcinek izotermiczny. Spadek zaczyna się dopiero powyżej 500 m.",
    ],
  ],
  humidity: [
    [
      "Powietrze ma 17 °C. Punkt rosy wynosi 11 °C. Ciśnienie i zawartość pary pozostają stałe.",
      "O ile trzeba ochłodzić próbkę do nasycenia?",
      ["O 6 °C", "O 11 °C", "O 17 °C", "O 28 °C"],
      ["Odejmuję punkt rosy od bieżącej temperatury.", "Punkt rosy mówi, o ile ochłodzić próbkę.", "Nasycenie zaczyna się przy zerze stopni.", "Dodaję temperaturę i punkt rosy."],
      "17 − 11 = 6 °C. Temperatura końcowa to 11 °C, a zmiana temperatury to 6 °C.",
    ],
    [
      "Próbka ma 13 °C i punkt rosy 9 °C. Ogrzewasz ją do 19 °C, przy stałym ciśnieniu i bez wymiany pary wodnej.",
      "Jak zmieni się wilgotność względna?",
      ["Zmaleje.", "Wzrośnie.", "Nie zmieni się.", "Osiągnie 100%."],
      ["Wzrasta prężność pary potrzebna do nasycenia.", "Ogrzanie samo wprowadza dodatkową parę.", "Ilość pary i jej wilgotność względna to to samo.", "Przy wyższej temperaturze próbka zbliża się do punktu rosy."],
      "Punkt rosy pozostaje równy 9 °C. Różnica rośnie z 4 do 10 °C. Przy tej samej ilości pary jest dalej do nasycenia.",
    ],
    [
      "Dwa miejsca mają po 14 °C. Nad łąką punkt rosy wynosi 12 °C, nad rynkiem 6 °C.",
      "Gdzie wilgotność względna jest większa?",
      ["Nad łąką", "Nad rynkiem", "W obu jest taka sama.", "Nie wiadomo bez danych o wietrze."],
      ["Przy tej samej temperaturze o nasyceniu decyduje też punkt rosy.", "Niższy punkt rosy oznacza więcej pary przy tej samej temperaturze.", "Do porównania wystarcza sama temperatura.", "Bez prędkości wiatru nie porównam tych próbek."],
      "Do punktu rosy brakuje odpowiednio 2 °C i 8 °C. Przy tej samej temperaturze łąka ma wyższy punkt rosy, a więc także wyższą wilgotność względną.",
    ],
    [
      "Na wysokości czujnika temperatura i punkt rosy wynoszą po 7 °C. Nie masz innych obserwacji.",
      "Co wynika z tych odczytów?",
      ["Próbka jest nasycona względem wody.", "Na pewno pada.", "Widzialność spadła poniżej kilometra.", "Cała dolina jest w chmurze."],
      ["Równość obu temperatur opisuje stan próbki.", "Nasycenie jest pomiarem natężenia opadu.", "Zgodność temperatur wyznacza widzialność.", "Jeden czujnik reprezentuje wszystkie wysokości."],
      "To informacja o wilgotności w punkcie. Widzialność, opad i zasięg warstwy wymagają innych danych.",
    ],
  ],
  "rain-thunder": [
    [
      "Opad w kolejnych godzinach: 13–14: 0,7 mm, 14–15: 1,4 mm, 15–16: 0,2 mm, 16–17: 0,6 mm.",
      "Ile wynosi suma za trzy godziny kończące się o 17:00?",
      ["2,2 mm", "2,3 mm", "2,9 mm", "0,6 mm"],
      ["Dodaję wartości od 14:00 do 17:00.", "Biorę pierwsze trzy słupki.", "Dodaję wszystkie cztery liczby.", "Odczytuję tylko ostatnią godzinę."],
      "1,4 + 0,2 + 0,6 = 2,2 mm. Godzina 13–14 leży już poza oknem.",
    ],
    [
      "Widzisz pole prognozy: 4,5 mm za trzy godziny kończące się o 21:00. Nie masz zapisu z czujnika.",
      "Czy o 21:00 faktycznie padało?",
      ["Nie wiadomo.", "Tak, w tempie 4,5 mm/h.", "Tak, w tempie 1,5 mm/h.", "Nie, deszcz ustał wcześniej."],
      ["Prognozowana suma nie zastępuje obserwacji w konkretnej chwili.", "Suma jest natężeniem na końcu okna.", "Średnie natężenie było takie samo w każdej minucie.", "Koniec okna oznacza koniec opadu."],
      "Nie potwierdzono nawet tego, czy prognozowana suma się sprawdziła. Nie znamy też rozkładu opadu w czasie.",
    ],
    [
      "Między 6:00 a 9:00 zmierzono 9 mm opadu. O 9:00 czujnik pokazuje brak deszczu.",
      "Który opis zgadza się z oboma odczytami?",
      ["Średnio 3 mm/h, na końcu nie padało.", "Średnio 9 mm/h, na końcu nie padało.", "Przez trzy godziny stale 3 mm/h.", "Czujnik wyklucza wcześniejszy opad."],
      ["Dzielę sumę przez czas, a ostatnią chwilę odczytuję osobno.", "Nie trzeba dzielić sumy przez długość okna.", "Średnia opisuje każdą chwilę.", "Pomiar na końcu zastępuje pomiar za cały okres."],
      "9 mm w trzy godziny to średnio 3 mm/h. Średnia nie oznacza stałego tempa. Deszcz mógł ustać przed 9:00.",
    ],
    [
      "Od 10:00 do 13:00 spadły 4 mm. Od 11:00 do 14:00 spadło 5 mm. Obie sumy obejmują 3 mm z części wspólnej.",
      "Ile spadło od 10:00 do 14:00?",
      ["6 mm", "9 mm", "3 mm", "1 mm"],
      ["Wspólne dwie godziny uwzględniam tylko raz.", "Dodaję sumy z obu okien bez zmiany.", "Zostawiam tylko część wspólną.", "Porównuję wysokość dwóch sum zamiast je połączyć."],
      "4 + 5 − 3 = 6 mm. Dwa trzygodzinne okna nachodzą na siebie. Nie są sześcioma osobnymi godzinami.",
    ],
  ],
  cape: [
    [
      "Dolina A i B: podobna wilgotność, po 1200 J/kg energii dostępnej dla konwekcji. A: silne unoszenie i bariera −12 J/kg. B: słabe unoszenie i bariera −95 J/kg.",
      "Gdzie warunki do rozpoczęcia wznoszenia wyglądają korzystniej?",
      ["W A, bez gwarancji burzy.", "W B, bez gwarancji burzy.", "Jednakowo w obu.", "Na pewno burza w obu."],
      ["Silniejszy impuls spotyka się ze słabszym hamowaniem.", "Bardziej ujemna bariera dodaje energii.", "Przy równej energii reszta jest bez znaczenia.", "Dodatnia energia potwierdza wyładowania."],
      "W A bariera jest bliżej zera i jest silniejszy impuls. To porównanie przykładowych warunków, nie potwierdzenie rozwoju burzy.",
    ],
    [
      "W całej okolicy model podaje 2100 J/kg CAPE. Nie ma żadnych danych z ostatniej godziny poza prognozą.",
      "Co opisuje ta liczba?",
      ["Potencjał energetyczny konwekcji", "Liczbę wyładowań", "Szansę burzy w procentach", "Prędkość pionową w metrach na sekundę"],
      ["Jednostką jest energia przypadająca na masę.", "Model CAPE zlicza zaobserwowane błyski.", "CAPE to prognoza prawdopodobieństwa.", "Wartość jest bezpośrednim pomiarem ruchu powietrza."],
      "J/kg oznacza dżule na kilogram. Energia nie jest ani prawdopodobieństwem, ani pomiarem w konkretnej chmurze.",
    ],
    [
      "Z dwóch profili tej samej porcji startowej otrzymano CIN −35 J/kg oraz −140 J/kg. W obu użyto ujemnego zapisu hamowania.",
      "Gdzie bariera jest silniejsza?",
      ["W drugim profilu.", "W pierwszym profilu.", "Jest jednakowa.", "W żadnym nie ma bariery."],
      ["W tym zapisie liczy się odległość od zera.", "Wyższa liczba ze znakiem zawsze oznacza większe hamowanie.", "Ten sam znak oznacza tę samą barierę.", "Tylko dodatni wynik może oznaczać hamowanie."],
      "W tej konwencji −140 opisuje większe hamowanie niż −35. Sama bariera nie rozstrzyga, czy dojdzie do konwekcji.",
    ],
    [
      "Są dwa miejsca z podobną wilgotnością. Nad lasem model pokazuje 2400 J/kg CAPE, ale nie ma obserwacji. Nad miastem 850 J/kg CAPE, a obserwator słyszał grzmot.",
      "Gdzie masz bezpośrednią oznakę burzy?",
      ["Nad miastem lub w jego okolicy", "Tylko nad lasem", "W obu miejscach na pewno", "W żadnym miejscu"],
      ["Zarejestrowano zjawisko, nie tylko sprzyjające warunki.", "Wybieram większą energię zamiast obserwacji.", "Obie wartości CAPE są dodatnie.", "Niższa energia unieważnia obserwację."],
      "Grzmot jest obserwacją. CAPE nad lasem opisuje warunki, ale nie potwierdza burzy i nie dowodzi też jej braku.",
    ],
  ],
};

function assemble(entry, id, index) {
  const [data, question, decisions, reasons, explanation] = entry;
  const key = id + ":" + index;
  let seed = 160;
  for (const letter of key) seed = (Math.imul(seed, 33) ^ letter.charCodeAt(0)) >>> 0;
  function arrange(options) {
    const order = options.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      // Mix even adjacent case numbers before drawing each slot.
      seed = (seed + 0x9e3779b9) >>> 0;
      let bits = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
      bits = Math.imul(bits ^ (bits >>> 15), 0x735a2d97);
      const j = ((bits ^ (bits >>> 15)) >>> 0) % (i + 1);
      [order[i], order[j]] = [order[j], order[i]];
    }
    return { choices: order.map(i => options[i]), solution: order.indexOf(0) };
  }
  return { key, data, question, decision: arrange(decisions), reason: arrange(reasons), explanation };
}

export const exercises = Object.fromEntries(Object.entries(examples).map(([id, entries]) =>
  [id, entries.map((entry, index) => assemble(entry, id, index))]));

export function grade(example, attempt) {
  const choice = example.decision.solution === attempt.decision;
  const why = example.reason.solution === attempt.reason;
  return { choice, why, correct: choice && why };
}
