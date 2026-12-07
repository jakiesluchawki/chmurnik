import { defaults } from "./model.js";

function experiment(id, initial, key, target, task) {
  const before = { ...defaults[id], ...initial };
  return { ...task, before, key, target, after: { ...before, [key]: target } };
}

export const trials = {
  tecza: {
    guide: [
      experiment("tecza", {}, "sun", 32, {
        name: "Ruch Słońca",
        setup: "Deszcz zostaje przed tobą. Słońce za plecami wzniesie się z 12° do 32°.",
        question: "Co zrobi szczyt tęczy?",
        answers: ["Podniesie się", "Obniży się", "Zostanie na miejscu"], correct: 1,
        instruction: "Przeciągnij łuk w dół lub podnieś Słońce do 32°. Obserwuj odległość od horyzontu.",
        action: "Ustaw 32°",
        evidence: "Słońce podniosło się o 20°. Co widać w odczycie?",
        reasons: ["Łuk zszedł z 30° do 10°", "Łuk przesunął się z 12° na 32°", "Łuk pozostał na 42°"], reason: 0,
        why: "Środek tęczy jest po przeciwnej stronie nieba niż Słońce. Podniesienie Słońca przesuwa ten środek w dół. Nad jeziorem zostaje 42° − 32° = 10°.",
      }),
      experiment("tecza", { sun: 7 }, "second", 1, {
        name: "Drugie odbicie",
        setup: "W niektórych kroplach promień odbije się dwa razy. Do pierwszego łuku dołączy słabszy.",
        question: "Gdzie w drugim łuku będzie czerwień?",
        answers: ["Na zewnętrznym brzegu", "Pośrodku pasma", "Na wewnętrznym brzegu"], correct: 2,
        instruction: "Wybierz oba łuki. Porównaj ich czerwone brzegi po obu stronach przerwy.",
        action: "Pokaż oba łuki",
        evidence: "Które brzegi są najbliżej przerwy?",
        reasons: ["Oba fioletowe", "Oba czerwone", "Czerwony i fioletowy"], reason: 1,
        why: "Drugie odbicie w kropli odwraca kolejność barw. W pierwszej tęczy czerwień jest na zewnątrz, a w drugiej od środka. Dlatego oba czerwone brzegi są zwrócone ku sobie.",
      }),
    ],
    test: [
      {
        name: "Po południu nad łąką", setup: "Słońce świeci zza pleców, 25° nad horyzontem. Oświetla krople deszczu przed tobą. Teren jest płaski.",
        question: "Jak wysoko zobaczysz szczyt czerwonego brzegu głównej tęczy?",
        answers: ["Około 25°", "Około 42°", "Około 17°", "Około 67°"], correct: 2,
        evidence: "Która zasada prowadzi do wyniku?",
        reasons: ["Środek łuku jest stale na horyzoncie.", "Od promienia łuku odejmuję wysokość Słońca.", "Do promienia łuku dodaję wysokość Słońca."], reason: 1,
        why: "Od środka tęczy do czerwonego brzegu jest około 42°. Środek wypada 25° poniżej horyzontu, więc szczyt widzisz około 17° nad nim.",
      },
      {
        name: "Deszcz w południe", setup: "Stoisz na płaskiej równinie. Słońce świeci zza pleców pod kątem 47° nad horyzontem. Deszcz przed tobą jest oświetlony.",
        question: "Gdzie wypada szczyt głównego łuku?",
        answers: ["5° pod horyzontem", "5° nad horyzontem", "Na horyzoncie", "42° nad horyzontem"], correct: 0,
        evidence: "Dlaczego?",
        reasons: ["Tęcza zaczyna się na granicy lądu i nieba.", "Przy deszczu wysokość Słońca nie ma znaczenia.", "Środek leży niżej, niż sięga promień łuku."], reason: 2,
        why: "42° − 47° = −5°. Z równiny nie zobaczysz tego łuku nad ziemią. Z wysokości, przy kroplach poniżej obserwatora, sytuacja mogłaby wyglądać inaczej.",
      },
    ],
  },
  virga: {
    guide: [
      experiment("virga", { life: 160, wind: 0 }, "life", 60, {
        name: "Sucha warstwa",
        setup: "Krople spadają z 600 m po 5 m w każdej sekundzie. W suchszym powietrzu wyparują już po 60 s.",
        question: "Gdzie skończy się smuga?",
        answers: ["W połowie drogi do ziemi", "Na powierzchni", "Tuż przy chmurze"], correct: 0,
        instruction: "Skróć czas parowania do 60 s. Sprawdź, ile miejsca zostanie między smugą a polem.",
        action: "Ustaw 60 s",
        evidence: "Który odczyt wyjaśnia przerwę?",
        reasons: ["Podstawa chmury opadła o 300 m.", "Po 60 s woda dotarła do gruntu.", "Po 60 s do ziemi zabrakło 300 m."], reason: 2,
        why: "W ciągu 60 s krople pokonały 300 z 600 m i wyparowały. To virga: smuga opadu kończy się w powietrzu, a nie na ziemi.",
      }),
      experiment("virga", { life: 80, wind: 0 }, "wind", 3, {
        name: "Odchylona smuga",
        setup: "Teraz krople wyparują po 80 s. Wiatr zacznie je znosić w prawo z prędkością 3 m/s. W pionie nadal pokonują 5 m/s.",
        question: "Co zmieni się w smudze?",
        answers: ["Sięgnie niżej", "Odchyli się w bok", "Skończy się wyżej"], correct: 1,
        instruction: "Przeciągnij smugę w prawo do 3 m/s. Porównaj jej koniec z poprzednim położeniem.",
        action: "Ustaw 3 m/s w prawo",
        evidence: "Co pozostało takie samo?",
        reasons: ["Wysokość końca smugi", "Odległość w poziomie", "Nachylenie smugi"], reason: 0,
        why: "W obu próbach krople zniknęły 200 m nad gruntem. Wiatr przesunął je w bok o 3 × 80 = 240 m. Samo nachylenie smugi nie mówi, czy zmokniesz.",
      }),
    ],
    test: [
      {
        name: "Niższa podstawa", setup: "Chmura wisi 400 m nad polem. Krople opadają z prędkością 4 m/s i całkowicie parują po 110 s. Wiatr jest słaby.",
        question: "Co dzieje się z kroplami?",
        answers: ["Znikają 40 m nad polem", "Znikają 100 m nad polem", "Znikają dokładnie przy gruncie", "Docierają do pola w postaci wody"], correct: 3,
        evidence: "Które porównanie o tym decyduje?",
        reasons: ["Na opadnięcie wystarczy 100 s, a parowanie trwa dłużej.", "Na opadnięcie potrzeba 110 s, parowanie trwa krócej.", "Słaby wiatr oznacza, że woda wcale nie paruje."], reason: 0,
        why: "400 m podzielone przez 4 m/s to 100 s. Woda nie zdąży w całości wyparować przed kontaktem z ziemią.",
      },
      {
        name: "Dwa zbocza doliny", setup: "Z obu chmur krople spadają z 720 m z prędkością 6 m/s i parują po 70 s. Na zachodzie nie ma wiatru, na wschodzie wieje poziomo z prędkością 4 m/s.",
        question: "Gdzie powstanie virga?",
        answers: ["Tylko na zachodzie", "Po obu stronach", "Tylko na wschodzie", "Po żadnej stronie"], correct: 1,
        evidence: "Co wynika z danych?",
        reasons: ["Krople szybciej opadają w obszarze wiatru.", "Poziomy wiatr zatrzymuje parowanie.", "Po obu stronach krople spadną tylko o 420 m."], reason: 2,
        why: "W 70 s krople opadną o 420 m. W obu miejscach znikną 300 m nad ziemią. Na wschodzie dodatkowo przesuną się o 280 m w bok.",
      },
    ],
  },
  opad: {
    guide: [
      experiment("opad", { middle: 0 }, "middle", 1, {
        name: "Ciepło po drodze",
        setup: "Płatek wpadnie w warstwę tak ciepłą, że cały stopnieje. Przy ziemi jest krótki odcinek mrozu, a podłoże jest zimne.",
        question: "W jakiej postaci opad dotknie gruntu?",
        answers: ["Jako suche płatki", "Jako ziarna lodu", "Jako ciekłe krople"], correct: 2,
        instruction: "Włącz ciepłą warstwę. Prześledź zmianę płatka i sprawdź, gdzie pojawia się lód.",
        action: "Włącz ciepłą warstwę",
        evidence: "W którym miejscu woda zamarza?",
        reasons: ["W ciepłej warstwie", "Na zimnym podłożu", "Zaraz pod chmurą"], reason: 1,
        why: "Płatek stopniał. W krótkiej mroźnej warstwie kropla zdążyła się przechłodzić, ale pozostała płynna. To marznący deszcz. Na zimnej powierzchni tworzy gołoledź.",
      }),
      experiment("opad", {}, "bottom", 2, {
        name: "Dłużej na mrozie",
        setup: "Śnieg znów topnieje całkowicie. Tym razem pod ciepłą warstwą kropla spędzi znacznie więcej czasu na mrozie.",
        question: "Co może spaść na ziemię?",
        answers: ["Ziarna lodu", "Ciepłe krople", "Niestopione płatki"], correct: 0,
        instruction: "Wybierz „Długo na mrozie”. Zobacz, co dzieje się przed końcem drogi.",
        action: "Wydłuż drogę przez mróz",
        evidence: "Co odróżnia ten przypadek od poprzedniego?",
        reasons: ["Płatek nie przechodzi przez ciepłą warstwę.", "Kropla pozostaje ciekła do zetknięcia z ziemią.", "Kropla zamarza jeszcze w powietrzu."], reason: 2,
        why: "Tym razem kropla ma czas zamarznąć w powietrzu. Na ziemię spada ziarno lodu. To deszcz lodowy, a nie marznący deszcz.",
      }),
    ],
    test: [
      {
        name: "Na gałęziach", setup: "Płatki stopniały wysoko nad sadem. Termometr przy ziemi wskazuje −2°C. Krople rozpływają się na gałązkach i pokrywają je szklistą warstwą lodu.",
        question: "Co zaobserwowano?",
        answers: ["Deszcz lodowy", "Marznący deszcz", "Śnieg", "Grad"], correct: 1,
        evidence: "Która wskazówka jest rozstrzygająca?",
        reasons: ["Krople docierają jako ciecz i zamarzają na gałązkach.", "Zimą każdy opad powstaje jako płatek śniegu.", "Sama ujemna temperatura wyznacza rodzaj opadu."], reason: 0,
        why: "Najważniejsze jest miejsce zamarzania. Tu woda zamarzła dopiero na gałęziach, a nie podczas spadania. Szklisty osad to gołoledź.",
      },
      {
        name: "Dwa termometry", setup: "W obu dolinach przy gruncie jest −3°C. Nad pierwszą mróz panuje na całej drodze płatka. Nad drugą płatek topnieje, a kropla zdąży zamarznąć w powietrzu.",
        question: "Co spadnie kolejno w obu dolinach?",
        answers: ["Śnieg i marznący deszcz", "Dwa razy śnieg", "Deszcz lodowy i śnieg", "Śnieg i deszcz lodowy"], correct: 3,
        evidence: "Co tłumaczy różnicę między dolinami?",
        reasons: ["Różna temperatura przy gruncie w każdej dolinie.", "Tylko w drugiej dochodzi do stopienia i ponownego zamarznięcia.", "Tylko w pierwszej woda pozostaje ciekła do gruntu."], reason: 1,
        why: "W pierwszej dolinie płatek przetrwał. W drugiej na ziemię dotarło ziarno lodu. Sam termometr przy ziemi nie odtworzy tej drogi.",
      },
    ],
  },
  halo: {
    guide: [
      experiment("halo", {}, "medium", 2, {
        name: "Inna chmura",
        setup: "Zamiast kryształków lodu przed Księżycem pojawią się drobne, podobnej wielkości kropelki.",
        question: "Gdzie zobaczysz jasny pierścień?",
        answers: ["Bliżej Księżyca", "W tej samej odległości", "Dalej od Księżyca"], correct: 0,
        instruction: "Zamień kryształki na krople. Porównaj pierścień z linią pokazującą promień halo.",
        action: "Wybierz kropelki",
        evidence: "Która zmiana jest widoczna?",
        reasons: ["Promień wzrósł do 44°.", "Promień pozostał równy 22°.", "Promień zmalał z 22° do 2°."], reason: 2,
        why: "W lodowych kryształkach światło się załamuje i może tworzyć halo 22°. Na drobnych kroplach światło się ugina. Powstaje znacznie mniejszy wieniec.",
      }),
      experiment("halo", { medium: 2, size: 7 }, "size", 1, {
        name: "Drobniejsze kropelki",
        setup: "Nadciąga chmura z mniejszymi kropelkami. Tak jak wcześniej są do siebie podobne.",
        question: "Jak zmieni się wieniec?",
        answers: ["Skurczy się", "Rozszerzy się", "Zmieni się w halo 22°"], correct: 1,
        instruction: "Ustaw najmniejsze krople. Spójrz na czerwonawą obwódkę w powiększeniu.",
        action: "Wybierz najmniejsze",
        evidence: "Jak zmienia się odległość obwódki od środka?",
        reasons: ["Rośnie z 1° do 2,5°.", "Maleje z 2,5° do 1°.", "Pozostaje równa 1°."], reason: 0,
        why: "Drobniejsze krople dają szerszy wieniec. W tym przykładzie jego pierwsza obwódka ma teraz promień 2,5°, czyli średnicę 5°. To wciąż daleko do halo.",
      }),
    ],
    test: [
      {
        name: "Notatka z nocnego spaceru", setup: "W zapiskach jest niemal biały krąg o średnicy około 44°. Księżyc jest pośrodku, a wewnętrzny brzeg kręgu wygląda lekko czerwonawo.",
        question: "Co najlepiej pasuje do opisu?",
        answers: ["Wieniec o promieniu 44°", "Wieniec o promieniu 22°", "Halo o promieniu 44°", "Halo o promieniu 22°"], correct: 3,
        evidence: "Która zasada to potwierdza?",
        reasons: ["Promień jest dwa razy większy od średnicy.", "Połowa średnicy daje promień typowego halo.", "Dowolny krąg wokół Księżyca jest wieńcem."], reason: 1,
        why: "Od środka do brzegu jest połowa z 44°, czyli 22°. Zgadza się też czerwonawa obwódka od wewnątrz. Pierwszy pierścień wieńca byłby dużo bliżej tarczy.",
      },
      {
        name: "Dwie nocne obserwacje", setup: "Pierwsza obwódka wieńca miała średnicę 4,5°. Później w tej samej skali miała 2,5°. W obu chmurach zakładamy krople wody o wyrównanej wielkości.",
        question: "Jakie były krople w drugiej chmurze?",
        answers: ["Większe", "Mniejsze", "Takie same", "Na pewno zamarznięte"], correct: 0,
        evidence: "Jak porównujesz oba pomiary?",
        reasons: ["Małe obwódki powstają tylko w kryształkach.", "Wielkość kropli zmienia jasność, nie promień.", "Mniejszy wieniec przy tym samym świetle pasuje do większych kropli."], reason: 2,
        why: "Wieniec się skurczył. Przy tych założeniach wskazuje to na większe krople. Z samych dwóch średnic nie określisz jednak rodzaju chmury.",
      },
    ],
  },
};
