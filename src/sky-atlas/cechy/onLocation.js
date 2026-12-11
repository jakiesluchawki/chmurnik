import { examples } from "./examples.js";

// Match the lines in plates.js to the photo, sharing a term's pair only when both clues agree.
// Drawing and photo each have independent percentage coordinates in the uncropped frame.
export const onLocation = {
  mediocris: {
    drawing: [[47, 18, 33, 23], [41, 56, 48, 9]],
    width: 1600, height: 1200,
    points: [
      { area: [33, 13, 20, 17], line: examples.mediocris.clues[0].photo.line,
        task: "Odszukaj zaokrąglony wierzchołek najwyższego kłębu.",
        text: "Wybierz duży kłąb z lewej. Jasne wypukłości widać szczególnie dobrze na tle błękitu." },
      { area: [29, 37, 35, 9, 7], line: "M 14 40 Q 28 41 44 40",
        task: "Gdzie u góry kadru biegnie spód jednego kłębu?",
        text: "Zejdź do dolnej krawędzi tego samego kłębu. W porównaniu ze szczytem jest prawie pozioma. Niżej widać już inne chmury." },
    ],
  },
  humilis: {
    drawing: [[47, 41, 33, 20], [78, 51, 22, 17]],
    width: 1600, height: 1066,
    points: [
      { area: [62, 42, 27, 24], line: examples.humilis.clues[0].photo.line,
        task: "Pokaż, jak niewysoka jest najwyższa kopuła szerokiego kłębu.",
        text: "Od najwyższego punktu środkowej chmury do jej spodu jest bliżej niż od lewego końca do prawego." },
      { area: [73, 59, 15, 28, 21], line: "M 65 34 Q 81 42 79 49 Q 72 64 68 69",
        task: "Wskaż koniec kłębu oddzielony błękitem od innych chmur.",
        text: "Prawa krawędź schodzi ku podstawie. Między nią a niższymi kłębami w tle pozostał błękit." },
    ],
  },
  congestus: {
    drawing: [[49, 13, 22, 22], [34, 42, 18, 32]],
    width: 1920, height: 1280,
    points: [
      { area: [70, 16, 19, 17, -12], line: "M 59 22 Q 59 8 68 10 Q 73 18 76 8 Q 83 0 84 2",
        task: "Wskaż wypukłość na wierzchołku najwyższej wieży.",
        text: "Na prawo od środka, tuż przy najwyższej wieży, widać kilka ostro obrysowanych wypukłości. Nie są jeszcze wygładzone." },
      { area: [45, 40, 44, 16, -32], line: "M 24 48 Q 25 43 29 44 Q 37 26 44 30 Q 51 20 57 29",
        task: "Gdzie kłęby piętrzą się jak stopnie prowadzące na szczyt?",
        text: "Prześledź stopnie po lewej stronie wieży. Wznoszą się jeden nad drugim. Delikatne włókna dalej w lewo należą do tła." },
    ],
  },
  incus: {
    drawing: [[66, 12, 56, 19], [52, 70, 44, 20]],
    width: 1600, height: 763,
    points: [
      { area: [39, 25, 48, 21], line: "M 63 24 Q 35 6 16 24",
        task: "Znajdź szerokie kowadło ponad wieżą chmury.",
        text: "Śledź górny brzeg od wieży w lewo. Szeroki, prawie płaski nawis wychodzi daleko poza nią." },
      { area: [55, 71, 35, 15, 5], task: "Wskaż ciemniejszy spód pod wieżą.",
        text: "Pod wieżą spód jest ciemniejszy. Mniejsze chmury z przodu przesłaniają jego część. Nie widać tak wyraźnej smugi opadu jak na planszy." },
    ],
  },
  calvus: {
    drawing: [[47, 9, 38, 16], [73, 45, 17, 28]],
    term: "calvus",
  },
  cc: {
    drawing: [[24, 24, 31, 16], [68, 39, 19, 17]],
    width: 1200, height: 1600,
    points: [
      { area: [23, 35, 34, 21, -8], task: "Znajdź skupisko drobnych, jasnych ziaren.",
        text: "Po lewej, w jasnej części ławicy, widać wiele drobnych ziaren. Bez znajomości pola widzenia zdjęcia nie zmierzysz ich wielkości kątowej." },
      { area: [53, 62, 27, 20], task: "Odszukaj pojedyncze ziarna bez wyraźnego cienia.",
        text: "Poszukaj białych ziaren na błękicie. Ciemniejsze miejsca to tutaj głównie odstępy. Nie widać wyraźnego cienia na spodzie ziaren." },
    ],
  },
  ac: {
    drawing: [[29, 26, 41, 22], [63, 39, 20, 13]],
    width: 1280, height: 851,
    points: [
      { area: [70, 21, 39, 24, -29], line: "M 52 41 Q 67 34 71 24 Q 77 17 89 6",
        task: "Gdzie kłębki układają się w ukośny rząd?",
        text: "Na prawo od środka prześledź rząd zaokrąglonych elementów. Jedne stykają się ze sobą, inne rozdzielają niewielkie przerwy." },
      { area: [29, 43, 21, 17], task: "Odszukaj kłębek, który ma jasną górę i szary spód.",
        text: "Spójrz na większy kłębek po lewej. Od jasnego wierzchu przechodzi w szary spód. Ciemny błękit obok to już niebo." },
    ],
  },
  lens: {
    drawing: [[46, 28, 40, 9], [79, 43, 22, 16]],
    width: 1600, height: 1200,
    points: [
      { area: [53, 52, 25, 8, -5], line: examples.lenticularis.clues[0].photo.line,
        task: "Prześledź gładki łuk soczewki i zaznacz jego wierzch.",
        text: "Szukaj małego jasnego łuku ponad zboczem, nie rozległej warstwy przy górnym brzegu kadru." },
      { area: [66, 54, 13, 8, 7], line: examples.lenticularis.clues[1].photo.line,
        task: "Wskaż jeden z końców, gdzie soczewka wyraźnie się zwęża.",
        text: "Z prawej soczewka cienieje i kończy się tuż nad linią stoku. Sama sylwetka nie przesądza o wysokości chmury." },
    ],
  },
  sc: {
    drawing: [[29, 29, 44, 16], [58, 54, 49, 12]],
    width: 1066, height: 1600,
    points: [
      { area: [68, 14, 46, 11, -7], task: "Znajdź szerokie, cieniowane wały.",
        text: "Szerokie, cieniowane człony widać w górze kadru. Przy horyzoncie perspektywa pozornie je ściska." },
      { area: [39, 35, 51, 9, 7], line: "M 10 29 Q 31 33 53 33 Q 60 33 69 37",
        task: "Pokaż, gdzie kilka członów łączy się w ciemny pas.",
        text: "Spójrz tuż ponad pole. Kilka części łączy się w ciemny pas, ale sąsiednie krawędzie nadal można rozróżnić." },
    ],
  },
  cs: {
    drawing: [[67, 37, 8, 24], [23, 61, 24, 12]],
    width: 1600, height: 1200,
    points: [
      { area: [27, 63, 10, 26, 19], task: "Odszukaj na zdjęciu słaby fragment halo. Nie patrz wprost na Słońce.",
        text: "Na lewo i nieco powyżej Słońca widać tylko słaby fragment łuku. Nie oczekuj pełnego, wyraźnego okręgu. Oglądaj zdjęcie, nie patrz prosto w Słońce." },
      { area: [63, 25, 38, 19], task: "Gdzie widać przygaszony błękit pod cienką warstwą?",
        text: "W górnej części kadru cienka warstwa przepuszcza światło, a błękit jest przygaszony. Nie ma tu szeregu osobnych kłębków." },
    ],
  },
  as: {
    drawing: [[47, 35, 18, 21], [70, 55, 34, 10]],
    term: "translucidus",
  },
  ns: {
    drawing: [[28, 24, 33, 16], [63, 65, 21, 32]],
    width: 1600, height: 1200,
    points: [
      { area: [36, 37, 46, 20], task: "Znajdź szeroki fragment pokrywy bez widocznych prześwitów.",
        text: "Odcienie szarości się zmieniają, ale w warstwie nie ma otworów, przez które byłoby widać błękit." },
      { area: [32, 79, 27, 20], task: "Odszukaj smugi opadu tuż ponad drzewami.",
        text: "Tuż ponad drzewami z lewej strony lampy widać pionowe smugi. Dolna krawędź jest rozmyta na szerokim odcinku. Czasu trwania opadu nie da się odczytać z kadru." },
    ],
  },
  st: {
    drawing: [[35, 79, 41, 7], [64, 30, 31, 15]],
    width: 1600, height: 1200,
    points: [
      { area: [30, 59, 38, 13], task: "Wskaż miejsce, gdzie szara pokrywa niemal sięga linii drzew.",
        text: "Nad drzewami szarość sięga niemal horyzontu. Opis zdjęcia potwierdza niski Stratus. Wysokości podstawy tutaj nie zmierzysz." },
      { area: [61, 31, 43, 28], task: "Gdzie przejścia między odcieniami są szczególnie łagodne?",
        text: "Na prawo od środka widać tylko łagodne przejścia między odcieniami. Nie ma krawędzi wałów ani kłębów." },
    ],
  },
  fractus: {
    drawing: [[15, 71, 24, 12], [70, 76, 15, 12]],
    width: 800, height: 503,
    points: [
      { area: [24, 60, 24, 13, 12], line: "M 10 60 L 16 59 L 22 62 L 28 60 L 36 65",
        task: "Znajdź strzęp o poszarpanej krawędzi nad drzewami.",
        text: "Nad drzewami z lewej strony brzegi ciemniejszych strzępów są nierówne. Spróbuj prześledzić jeden z nich." },
      { area: [64, 45, 19, 21], task: "Gdzie między fragmentami widać jaśniejsze tło?",
        text: "Między poszczególnymi szarymi fragmentami widać jaśniejsze tło. Nie jest to jedna zwarta warstwa." },
    ],
  },
  unc: {
    drawing: [[56, 27, 17, 19], [29, 44, 35, 11]],
    width: 1600, height: 1200,
    points: [
      { area: [56, 38, 16, 15], line: examples.uncinus.clues[0].photo.line,
        task: "Znajdź zagięcie na końcu jasnej smugi.",
        text: "Nieco na prawo od środka biała końcówka zagina się ku górze. Na zdjęciu haczyk jest mniej regularny niż na planszy." },
      { area: [74, 39, 24, 8, -9], line: examples.uncinus.clues[1].photo.line,
        task: "Pokaż, którędy od haczyka biegnie cienki ogon.",
        text: "Od jasnego zagięcia smuga biegnie w prawo i stopniowo blednie. Niżej widać kolejne podobne przykłady." },
    ],
  },
  fib: {
    drawing: [[32, 46, 41, 19], [76, 17, 29, 12]],
    term: "fibratus",
  },
};
