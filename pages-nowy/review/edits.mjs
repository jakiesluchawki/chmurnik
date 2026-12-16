// Exact copy overrides for the bilingual review. The build verifies every original.
export const copy = {
  "src/data/lessons.js": {
    "Pułap nie jest najniższą dowolną chmurą": [
      "Kiedy najniższa podstawa wyznacza pułap?",
      "When does the lowest cloud base set the ceiling?"
    ],
    "W praktyce lotniczej pułap tworzy najniższa warstwa BKN lub OVC albo widzialność pionowa VV w sytuacji zasłoniętego nieba. FEW i SCT mogą być meteorologicznie oraz operacyjnie ważne, ale nie tworzą ceiling w tym technicznym znaczeniu.": [
      "Według europejskich przepisów SERA pułap to wysokość nad ziemią lub wodą podstawy najniższej warstwy chmur poniżej 6000 m (20 000 ft), która pokrywa ponad połowę nieba. W depeszy szukaj BKN lub OVC. Nawet bardzo niska warstwa FEW albo SCT sama nie wyznacza pułapu.",
      "Under the European rules (SERA), the ceiling is the height above ground or water of the base of the lowest cloud layer below 6,000 m (20,000 ft) covering more than half the sky. Look for BKN or OVC. Even a very low FEW or SCT layer does not set the ceiling."
    ],
    "Jeżeli raport zawiera SCT015 BKN035 OVC080, najniższa podstawa chmur to 1500 ft AGL, lecz pułap wynosi 3500 ft AGL. To rozróżnienie jest jednym z najczęstszych błędów osób uczących się kodu.": [
      "W zapisie SCT015 BKN035 OVC080 najniższa podstawa jest na 1500 ft AGL. Pułap wynosi 3500 ft AGL, bo dopiero druga warstwa zasłania ponad połowę nieba.",
      "In SCT015 BKN035 OVC080, the lowest base is at 1,500 ft AGL. The ceiling is 3,500 ft AGL because the second layer is the first to cover more than half the sky."
    ],
    "VV oznacza widzialność pionową, gdy niebo jest zasłonięte i podstawy warstw nie da się wyznaczyć w zwykły sposób. VV002 oznacza widzialność pionową około 200 ft i tworzy pułap. Znaczenie operacyjne zawsze należy odnieść do pełnych procedur i aktualnych danych.": [
      "Gdy nieba nie da się ocenić, VV podaje widzialność pionową. VV002 oznacza, że w górę widać na 200 ft. W VV/// brakuje wartości. W USA liczbową widzialność pionową przy całkowicie zasłoniętym niebie traktuje się jako tzw. indefinite ceiling. Z samego VV nie poznasz podstawy chmur.",
      "When the sky is obscured, VV gives the vertical visibility. VV002 means you can see 200 ft upwards. VV/// means the value is unknown. US reports use a numerical VV as an indefinite ceiling when the sky is completely obscured. VV alone cannot tell you the cloud base."
    ],
    "pułap tworzy najniższe BKN, OVC lub VV": [
      "szukaj najniższej warstwy BKN lub OVC poniżej 20 000 ft, a VV odczytaj osobno",
      "look for the lowest BKN or OVC layer below 20,000 ft and read VV separately"
    ],
    "Co oznacza VV002 i dlaczego ta grupa tworzy pułap?": [
      "Co mówi VV002? Czy znasz wysokość podstawy chmur?",
      "What does VV002 tell you? Do you know the cloud base?"
    ],
    "Niebo jest zasłonięte, a widzialność pionowa wynosi około 200 ft. VV zastępuje możliwą do określenia podstawę i wchodzi do technicznej definicji pułapu.": [
      "Przy zasłoniętym niebie widać w górę na 200 ft. To widzialność pionowa. Wysokości podstawy chmur nie znamy.",
      "The sky is obscured. You can see 200 ft upwards. That is the vertical visibility. The cloud base is unknown."
    ],
    "Chmura może zawierać krople ciekłe, krople przechłodzone, kryształki lodu albo mieszaninę faz. Wysokie Cirrus są zwykle lodowe, ale wysokość nie jest jedynym kryterium fazy. W silnych prądach wstępujących duże ilości przechłodzonej wody mogą występować znacznie poniżej wierzchołka burzy.": [
      "W chmurze mogą być krople wody, kryształki lodu albo jedno i drugie. Krople przechłodzone są ciekłe mimo temperatury poniżej 0°C. Cirrus składa się głównie z lodu. W chmurach burzowych silne prądy wstępujące mogą utrzymać dużo przechłodzonej wody znacznie poniżej wierzchołka.",
      "Clouds can contain water droplets, ice crystals or both. Supercooled droplets stay liquid below 0°C. Cirrus consists mainly of ice. In a storm cloud strong updraughts can sustain large amounts of supercooled water well below the top."
    ],
    "Zasłona wysokich chmur systematycznie obejmuje większą część nieba, tarcza Słońca stopniowo blednie, ciśnienie spada, a niższe warstwy pojawiają się w tym samym kierunku napływu.": [
      "Coraz większą część nieba zajmuje zasłona wysokich chmur. Światło słabnie, ciśnienie spada, a z tego samego kierunku napływają niższe warstwy.",
      "A veil of high cloud covers more and more of the sky. Sunlight fades, pressure falls and lower layers approach from the same direction."
    ],
    "Grupy zachmurzenia opisują część nieba zajętą przez warstwę. Oktant to jedna ósma nieba: FEW oznacza 1–2 oktanty, SCT 3–4, BKN 5–7, a OVC 8 oktantów. SKC lub CLR w odpowiednim systemie wskazują brak raportowanego zachmurzenia według reguł danej depeszy.": [
      "Jedna ósma nieba to jeden oktant. FEW oznacza 1–2 oktanty, SCT 3–4, BKN 5–7, a OVC wszystkie 8. W USA SKC oznacza, że obserwator nie widzi chmur. CLR oznacza, że automat nie wykrył warstw do 12 000 ft włącznie. Wyżej mogą być chmury.",
      "One okta is one eighth of the sky. FEW means 1–2 oktas, SCT 3–4, BKN 5–7 and OVC all 8. In the US, SKC means an observer sees no clouds. CLR means an automated station has detected no layers at or below 12,000 ft. There may be cloud higher up."
    ],
    "Ciśnienie maleje z wysokością, ale tempo zależy od temperatury i rozkładu masy powietrza. Powierzchnia 850 hPa nie leży wszędzie na tej samej wysokości. Jej geopotencjał rośnie w cieplejszej, grubszej kolumnie i zmienia się wraz z układem barycznym.": [
      "Ciśnienie spada z wysokością. W cieplejszym powietrzu odległość w pionie między tymi samymi dwiema powierzchniami ciśnienia jest większa. Poziom 850 hPa zmienia wysokość także wraz ze zmianami ciśnienia przy powierzchni.",
      "Pressure falls with height. In warmer air the same two pressure surfaces are farther apart vertically. The height of the 850 hPa level also varies with surface pressure."
    ],
    "Oblodzenie wymaga wody ciekłej i ujemnej temperatury": [
      "Jak przechłodzone krople tworzą lód na płatowcu",
      "How supercooled droplets form ice on an airframe"
    ],
    "Oblodzenie strukturalne powstaje, gdy przechłodzone krople uderzają w powierzchnię statku powietrznego i zamarzają. Sama temperatura poniżej zera nie wystarcza: chmura złożona głównie z kryształków lodu może mieć inną charakterystykę niż warstwa bogata w przechłodzoną wodę.": [
      "Krople mogą pozostać ciekłe poniżej zera i zamarznąć po uderzeniu w odpowiednio zimną powierzchnię płatowca. Sama ujemna temperatura powietrza nie wystarcza do oceny tego ryzyka. Kryształki lodu wiążą się z innymi zagrożeniami, między innymi dla silników.",
      "Droplets can remain liquid below freezing and freeze on impact with a sufficiently cold airframe. Air temperature alone cannot tell you how much ice will form. Ice crystals pose other hazards, including hazards to engines."
    ],
    "Rozmiar kropli, zawartość wody, temperatura, prędkość przepływu i czas przebywania w tych warunkach wpływają na tempo narastania lodu. Narastanie to określa się jako akrecję. Silne prądy wstępujące mogą podtrzymywać duże krople, dlatego konwekcja wymaga szczególnej ostrożności.": [
      "Na tempo narastania lodu, czyli akrecji, wpływają między innymi rozmiar kropli, zawartość ciekłej wody, temperatura i prędkość przepływu. Ilość nagromadzonego lodu zależy też od czasu ekspozycji. Silne prądy wstępujące mogą utrzymywać duże krople w powietrzu.",
      "Droplet size, liquid water content, temperature and airflow speed affect how fast ice builds up. This build-up is called accretion. The total amount also depends on exposure time. Strong updraughts can keep large drops aloft."
    ],
    "oblodzenie wymaga przechłodzonej wody i ekspozycji": [
      "przy oblodzeniu płatowca przez krople liczą się przechłodzona woda, temperatura powierzchni i czas ekspozycji",
      "for airframe icing by droplets, consider supercooled water, surface temperature and exposure time"
    ],
    "CAPE wymaga wilgoci, inicjacji i oceny hamowania": [
      "razem z CAPE sprawdź wilgoć, mechanizm unoszenia i hamowanie konwekcji",
      "interpret CAPE alongside moisture, lift and convective inhibition"
    ],
    "Pełna klasyfikacja zaczyna się od jednego z dziesięciu rodzajów. Gatunek opisuje kształt lub strukturę i zwykle wybiera się jeden. Odmiany opisują układ elementów lub przejrzystość; niektóre mogą współwystępować. Cechy dodatkowe i chmury towarzyszące nazywają części lub obiekty związane z chmurą główną.": [
      "Zacznij od jednego z dziesięciu rodzajów. Gatunek opisuje kształt lub budowę. Jeśli pasuje, wybierz najwyżej jeden. Odmiana opisuje układ elementów albo przepuszczanie światła. Kilka odmian może występować równocześnie. Osobno opisz cechy dodatkowe i chmury towarzyszące.",
      "Start with one of the ten genera. A species describes shape or structure. Choose at most one if it fits. A variety describes the arrangement of the elements or how the cloud lets light through. Several varieties can coexist. Record supplementary features and accessory clouds separately."
    ],
    "Wielkość wieży nie rozstrzyga. Dowodem przejścia jest wygładzanie i utrata ostrych konturów w górnej części związana z fazą lodową.": [
      "Wysokość wieży nie rozstrzyga. W górnej części niektóre wypukłości zaczynają tracić ostre kontury, a włókien jeszcze nie widać. To charakterystyczne dla calvus.",
      "Height alone cannot tell you. Look for some of the upper bulges losing their sharp outlines before any fibres are visible. This is characteristic of calvus."
    ],
    "Undulatus opisuje fale, radiatus pozorne zbieganie równoległych pasm, duplicatus wielowarstwowość tego samego rodzaju, a translucidus, perlucidus i opacus różne własności przejrzystości. Odmiana nie zmienia rodzaju.": [
      "Undulatus opisuje fale, radiatus pozorną zbieżność pasm, a duplicatus nakładające się warstwy tego samego rodzaju. Perlucidus oznacza prześwity między elementami. Translucidus i opacus mówią o tym, ile światła przenika przez samą warstwę.",
      "Undulatus describes waves, radiatus bands that appear to converge and duplicatus overlapping layers of the same genus. Perlucidus means gaps between elements. Translucidus and opacus describe how much light passes through the layer itself."
    ],
    "Niektóre odmiany są wzajemnie wykluczające, a inne mogą wystąpić razem. Dlatego składnię należy sprawdzać w tabeli klasyfikacji, a nie budować przez swobodne łączenie łacińskich nazw.": [
      "Fale mogą występować razem z prześwitami. Natomiast translucidus i opacus wzajemnie się wykluczają. W tabeli WMO sprawdź, które odmiany pasują do danego rodzaju.",
      "Waves and gaps can occur together. Translucidus and opacus are mutually exclusive. Check the WMO table to see which varieties can occur with a given genus."
    ],
    "Genitus stosuje się, gdy chmura rozwija się z innej chmury, ale ta macierzysta nadal istnieje. Mutatus opisuje sytuację, w której cała lub znaczna część chmury macierzystej przekształciła się w inny rodzaj. Oba człony wymagają obserwacji procesu, nie tylko podobieństwa wyglądu.": [
      "Jeśli z części chmury wyrasta chmura innego rodzaju, użyj końcówki -genitus. Może pozostać połączona z chmurą macierzystą albo się oddzielić. Jeśli cała chmura lub duża jej część zmienia rodzaj, użyj -mutatus. Bez obserwacji rozwoju pomiń oba określenia.",
      "Use -genitus when a cloud of another genus grows from part of the parent cloud. It may stay attached or break away. Use -mutatus when all or much of the original cloud changes genus. If you did not observe the development, leave out both suffixes."
    ],
    "Smuga kondensacyjna może rozwinąć się w Cirrus homogenitus, a następnie ulec dalszej przemianie. Pochodzenie antropogeniczne nie usuwa jej z klasyfikacji chmur; dodaje informację o genezie.": [
      "Jeśli smuga za samolotem utrzymuje się co najmniej 10 minut, WMO nazywa ją Cirrus homogenitus. Na tym etapie nie dodawaj gatunku ani odmiany. Gdy obserwujesz dalszą przemianę smugi w chmurę przypominającą naturalne chmury wysokie, możesz użyć określenia homomutatus.",
      "If an aircraft contrail lasts at least 10 minutes, the WMO calls it Cirrus homogenitus. At this stage do not add a species or variety. If you later see it spread and change to resemble natural high cloud, you can use homomutatus."
    ],
    "Systematyczne gęstnienie zasłony, blednięcie tarczy Słońca, spadek ciśnienia oraz zgodny kierunek napływu kolejnych, niższych warstw.": [
      "Wysoka zasłona gęstnieje, światło słabnie, ciśnienie spada, a z tego samego kierunku napływają kolejne, coraz niższe warstwy.",
      "The high veil thickens, sunlight fades and pressure falls. Progressively lower layers arrive from the same direction."
    ],
    "Jakie dwa podstawowe warunki muszą współistnieć, aby możliwe było oblodzenie strukturalne?": [
      "Kiedy przechłodzone krople mogą tworzyć lód na płatowcu?",
      "When can supercooled droplets form ice on an airframe?"
    ],
    "Potrzebne są przechłodzone krople ciekłe oraz ujemna temperatura powierzchni, na którą uderzają. Kryształki lodu same w sobie nie tworzą identycznego mechanizmu akrecji.": [
      "Przechłodzone krople muszą dotrzeć do powierzchni odpowiednio zimnej, by mogły na niej zamarzać. Same kryształki lodu nie powodują tego samego rodzaju akrecji.",
      "Supercooled liquid droplets must strike a surface cold enough for them to freeze. Ice crystals alone do not produce this form of accretion."
    ],
    "Oba człony opisują historię przemiany. Trzeba obserwować chmurę macierzystą i wiedzieć, czy nadal istnieje, czy została w znacznym stopniu przekształcona.": [
      "Liczy się przebieg zmiany. Przy -genitus z części chmury rozwija się inny rodzaj. Przy -mutatus zmienia się całość lub duża część chmury macierzystej. Pojedynczy kadr zwykle nie pokazuje tej historii.",
      "You need the sequence of events. With -genitus a new genus develops from part of a cloud. With -mutatus all or much of the parent cloud changes genus. A single frame rarely shows that history."
    ],
    "Drobne białe ziarenka, prawie bez cienia, tworzą regularne fale wysoko na niebie. Taki zestaw wspiera Cirrocumulus mocniej niż sama etykieta „rybia łuska”.": [
      "Drobne białe ziarna bez cieniowania tworzą regularne fale wysoko na niebie. Wszystkie trzy cechy przemawiają za Cirrocumulus. Samo określenie „rybia łuska” nie wystarcza.",
      "Tiny white grains with no shading form regular ripples high in the sky. All three clues point to Cirrocumulus. The term “mackerel sky” alone tells you less."
    ]
  },
  "src/data/learning.js": {
    "Które zachmurzenie w METAR tworzy pułap lotniczy?": [
      "Która warstwa chmur wyznacza pułap według SERA?",
      "Which cloud layer sets the ceiling under SERA?"
    ],
    "Najniższe BKN lub OVC": [
      "Najniższa warstwa BKN lub OVC poniżej 20 000 ft",
      "The lowest BKN or OVC layer below 20,000 ft"
    ],
    "W uproszczeniu ceiling odnosi się do najniższej warstwy BKN/OVC albo widzialności pionowej.": [
      "Szukaj najniższej warstwy poniżej 20 000 ft, która zasłania ponad połowę nieba. Litery CB opisują rodzaj chmury. VV podaje widzialność pionową.",
      "Look for the lowest layer below 20,000 ft covering more than half the sky. CB identifies the cloud genus. VV gives the vertical visibility."
    ],
    "W tym przykładzie pułap wynosi 6000 ft AGL; SCT020 jest ważną warstwą, ale nie tworzy ceiling.": [
      "W tym przykładzie pułap wynosi 6000 ft AGL. SCT020 leży niżej, ale zasłania najwyżej połowę nieba.",
      "Here the ceiling is 6,000 ft AGL. SCT020 is lower but covers at most half the sky."
    ],
    "Pułap tworzy najniższa warstwa BKN lub OVC albo widzialność pionowa. FEW i SCT nie tworzą ceiling w tym znaczeniu.": [
      "Z podanych warstw tylko BKN045 zasłania ponad połowę nieba. Jej podstawa leży poniżej 20 000 ft. FEW i SCT nie spełniają warunku pokrycia.",
      "Of these layers, only BKN045 covers more than half the sky. Its base is below 20,000 ft. FEW and SCT cover too little of the sky."
    ],
    "Nie rozstrzygaj po jednym kłębku. Oceń dominującą wielkość kątową, obecność cieniowania oraz ciągłość z innymi warstwami. Przejście może być rzeczywiste.": [
      "Porównaj wiele kłębków wysoko na niebie. Białe ziarenka bez cieniowania, zwykle węższe niż 1°, sugerują Cirrocumulus. Przy szerokości 1–5° i własnych cieniach rozważ Altocumulus. Sprawdź, czy patrzysz na tę samą warstwę.",
      "Compare several elements high in the sky. White grains with no shading, mostly less than 1° across, suggest Cirrocumulus. If most are 1–5° across and show shading, consider Altocumulus. Check that they belong to the same layer."
    ],
    "Relacja do powierzchni jest lokalna. Dla obserwatora w dolinie może to być Stratus, podczas gdy na zboczu ta sama kropla chmurowa tworzy mgłę.": [
      "Znaczenie ma miejsce obserwacji. Z doliny widzisz nad sobą Stratus. Na zboczu możesz wejść w tę samą chmurę. Jeśli krople ograniczają tam widzialność poziomą do mniej niż 1 km, stoisz we mgle.",
      "Your position matters. From the valley you may see Stratus overhead. On the slope you can walk into that same cloud. If droplets reduce horizontal visibility there to less than 1 km, you are in fog."
    ],
    "Wielkość nie wystarcza. Szukaj utraty kalafiorowej ostrości i gładkawego, zlodzonego wierzchołka. Calvus nie wymaga jeszcze incus.": [
      "Spójrz na górną krawędź. U Cumulus congestus wypukłości wciąż przypominają ostro zarysowany kalafior. U Cumulonimbus calvus część z nich traci ostre kontury, ale nie widać jeszcze włókien. Do rozpoznania nie potrzebujesz kowadła (incus).",
      "Look at the top. Cumulus congestus has crisp, cauliflower-like bulges. On Cumulonimbus calvus some of the bulges are losing their sharp outlines, but there are no visible fibres yet. You do not need to see an anvil (incus)."
    ],
    "Sprawdź sposób przechodzenia światła. Halo i ostra tarcza wspierają Cirrostratus; tarcza podobna do matowego szkła, bez halo, wspiera Altostratus. Brak halo sam nie rozstrzyga.": [
      "Nigdy nie patrz bezpośrednio w Słońce. Gdy jest wysoko, sprawdź cienie na ziemi. Wyraźny cień pod cienką zasłoną i halo na niebie przemawiają za Cirrostratus. Jeśli cienie zanikają, rozważ Altostratus. Sam brak halo nie wystarcza.",
      "Never look directly at the Sun. When it is high in the sky, check the shadows on the ground. Distinct shadows beneath a thin veil and a halo in the sky suggest Cirrostratus. If shadows fade, consider Altostratus. The absence of a halo alone proves little."
    ],
    "Granica opiera się na całym systemie. Rozległy, ciągły opad docierający do powierzchni, całkowicie zasłonięte Słońce i niskie pannus wspierają Nimbostratus. Virga lub początek opadu mogą nadal należeć do Altostratus.": [
      "Sprawdź, czy opad dociera do ziemi na większym obszarze i utrzymuje się. Taki opad pod grubą, ciemną warstwą, często z niskimi strzępami pannus, sugeruje Nimbostratus. Smugi virga albo pierwsze krople mogą jeszcze pochodzić z Altostratus.",
      "Check whether precipitation reaches the ground over a wide area and persists. This, together with a thick dark layer and often low shreds of pannus, suggests Nimbostratus. Streaks of virga or the first drops of rain can still come from Altostratus."
    ],
    "Porównuj elementy możliwie wysoko nad głową. Stratocumulus ma zwykle większe wały, niższą podstawę i mocniejszą fakturę; Altocumulus zachowuje mniejszą skalę i częściej występuje jako odrębne ławice średnie.": [
      "Porównuj mniejsze, regularnie ułożone elementy wysoko na niebie. Jeśli większość ma ponad 5° szerokości, rozważ Stratocumulus. Przy 1–5° bardziej prawdopodobny jest Altocumulus. Blisko horyzontu perspektywa zniekształca rozmiary.",
      "Compare the smaller, regularly spaced elements high in the sky. If most are wider than 5°, consider Stratocumulus. A width of 1–5° favours Altocumulus. Perspective distorts the apparent size near the horizon."
    ],
    "Szukaj dominującej organizacji. Wyraźne duże człony, przerwy i wały wspierają Stratocumulus; prawie jednolita pokrywa bez członów, szczególnie z mżawką, wspiera Stratus.": [
      "Wypatruj powtarzających się dużych kłębów lub wałów. Jeśli tworzą większą część warstwy, przemawia to za Stratocumulus. Gdy spód jest prawie gładki, rozważ Stratus. Mżawka może wystąpić w obu przypadkach.",
      "Look for repeated large rolls or rounded masses. If they dominate the layer, they suggest Stratocumulus. A nearly featureless base suggests Stratus. Both can produce drizzle."
    ],
    "Klasyfikuj dominujący stan i zanotuj przemianę. Oddzielne włókna prowadzą do Cirrus; ciągła cienka zasłona obejmująca znaczną część nieba prowadzi do Cirrostratus. Granica może przesuwać się podczas obserwacji.": [
      "Najpierw opisz to, co przeważa. Oddzielne włókna wskazują na Cirrus, a rozległa, cienka zasłona na Cirrostratus. Jeśli jedno przechodzi w drugie, zapisz zmianę i godzinę kolejnej obserwacji.",
      "Describe what dominates. Separate fibres suggest Cirrus. A continuous thin veil over much of the sky suggests Cirrostratus. If one is changing into the other, note the change and the time of your next observation."
    ],
    "Sprawdź halo, prześwity, opad oraz relację podstawy do horyzontu.": [
      "Sprawdź prześwity, opad i położenie podstawy względem horyzontu. Jeśli szukasz halo, zasłoń Słońce nieprzezroczystą przeszkodą. Nigdy nie patrz w jego tarczę.",
      "Check for gaps, precipitation and the position of the base relative to the horizon. If you look for a halo, block the Sun with an opaque object. Never look directly at the Sun."
    ],
    "Oceń, gdzie poziom 850 hPa leży w swobodnej atmosferze, a gdzie bardzo blisko modelowego gruntu.": [
      "Ustal, w którym miejscu poziom 850 hPa leży bliżej modelowego gruntu. Czy sama odległość wystarczy, żeby wskazać górną granicę warstwy granicznej?",
      "Where is the 850 hPa level closer to the model terrain? Can that distance alone tell you where the boundary layer ends?"
    ],
    "Otrzymasz około 1300 m AGL nad niziną i tylko 200 m AGL nad przełęczą. Ta sama warstwa mapy nie oznacza tej samej wysokości nad człowiekiem.": [
      "Nad niziną otrzymasz około 1300 m AGL, a nad przełęczą tylko 200 m AGL. Wysokość warstwy granicznej zależy też od warunków w atmosferze, więc z samego odejmowania jej nie poznasz.",
      "You get about 1300 m AGL over the lowland and only 200 m AGL over the pass. The boundary layer depth also depends on atmospheric conditions. Subtraction alone cannot tell you where it ends."
    ]
  },
  "src/data/field-practice.js": {
    "Jak zapisać wysokość pułapu?": [
      "Ile wynosi widzialność pionowa?",
      "What is the vertical visibility?"
    ],
    "Nieznana; VV nie została określona": [
      "Brak wartości liczbowej w grupie VV",
      "The VV group gives no numerical value"
    ],
    "Ukośniki oznaczają brak określonej wartości. 0300 to widzialność pozioma 300 m, a nie wysokość. Braku danych nie wolno zamieniać w dobrą pogodę ani liczbę zero.": [
      "Ukośniki w VV/// oznaczają, że widzialności pionowej nie określono. 0300 mówi o widzialności poziomej 300 m. Nie znamy podstawy chmur.",
      "The slashes in VV/// mean the vertical visibility is unknown. 0300 gives the horizontal visibility of 300 m. We do not know the cloud base."
    ]
  },
  "src/data/metar-training.js": {
    "Każda grupa opisuje ilość chmur i wysokość podstawy w setkach stóp nad poziomem lotniska. Warstwy zapisuje się od najniższej.": [
      "Grupa chmur podaje pokrycie nieba i wysokość podstawy w setkach stóp nad lotniskiem. Warstwy zapisuje się od najniższej. Przy zasłoniętym niebie możesz zobaczyć grupę VV.",
      "A cloud group gives the sky cover and the base in hundreds of feet above the aerodrome. Layers are listed from lowest to highest. If the sky is obscured, you may see a VV group instead."
    ],
    "Pułap tworzy najniższa grupa BKN, OVC albo VV. Niższa warstwa FEW lub SCT nie staje się pułapem.": [
      "Według SERA szukaj najniższej warstwy BKN lub OVC poniżej 20 000 ft. FEW i SCT zasłaniają najwyżej połowę nieba. VV oznacza widzialność pionową.",
      "Under SERA, look for the lowest BKN or OVC layer below 20,000 ft. FEW and SCT cover at most half the sky. VV means vertical visibility."
    ],
    "Pułap tworzy najniższa warstwa BKN, OVC albo widzialność pionowa VV. Tutaj pierwsza jest BKN018.": [
      "BKN018CB to najniższa warstwa, która zasłania ponad połowę nieba. Jest poniżej 20 000 ft i to ona wyznacza pułap.",
      "BKN018CB is the lowest layer covering more than half the sky. It is below 20,000 ft, so it sets the ceiling."
    ],
    "Niebo jest zasłonięte; widzialność pionowa wynosi 200 ft.": [
      "Niebo jest zasłonięte. W górę widać na 200 ft. Wysokości podstawy chmur nie znamy.",
      "The sky is obscured. You can see 200 ft upwards. The cloud base is unknown."
    ],
    "Jak potraktować VV002 przy wyznaczaniu pułapu?": [
      "Jak odczytać grupę VV002?",
      "How do you read VV002?"
    ],
    "Jako widzialność pionową 200 ft i pułap 200 ft": [
      "Jako widzialność pionową 200 ft przy zasłoniętym niebie",
      "As 200 ft of vertical visibility with the sky obscured"
    ],
    "Pominąć, bo tylko BKN i OVC tworzą pułap": [
      "Jako podstawę warstwy OVC na 200 ft",
      "As the base of an OVC layer at 200 ft"
    ],
    "Gdy niebo jest zasłonięte, raport może podać VV. Znana widzialność pionowa jest traktowana jako pułap.": [
      "VV zastępuje grupy chmur, gdy niebo jest zasłonięte. Liczba mówi, jak daleko widać w górę. Nie określa wysokości podstawy chmur.",
      "VV replaces the cloud groups when the sky is obscured. The number tells you how far you can see upwards. The cloud base is unknown."
    ],
    "TCU mówi o gatunku konwekcyjnym, ale SCT nadal nie tworzy pułapu.": [
      "TCU oznacza silnie wypiętrzony Cumulus. SCT mówi o pokryciu najwyżej połowy nieba, więc ta warstwa nie wyznacza pułapu.",
      "TCU stands for towering Cumulus. SCT means the layer covers at most half the sky, so it does not set the ceiling."
    ],
    "Najniższa warstwa tworząca pułap to BKN035. Niższe SCT018TCU pozostaje ważne konwekcyjnie, ale nie jest ceiling.": [
      "Pułap wyznacza BKN035. Niższa warstwa SCT018TCU wskazuje na konwekcję, ale zasłania za mało nieba, by wyznaczyć pułap.",
      "BKN035 sets the ceiling. The lower SCT018TCU layer indicates convection but covers too little of the sky to set the ceiling."
    ],
    "Która stacja raportuje najniższy pułap?": [
      "Która stacja podaje widzialność pionową zamiast podstawy chmur?",
      "Which station reports vertical visibility in place of a cloud base?"
    ],
    "Wszystkie raportują ten sam pułap": [
      "Wszystkie trzy stacje",
      "All three stations"
    ],
    "EPGD podaje VV002, czyli widzialność pionową 200 ft. EPWR ma OVC008, czyli 800 ft, a CAVOK w EPPO nie raportuje warstwy tworzącej pułap.": [
      "W EPGD grupa VV002 oznacza widzialność pionową 200 ft. W EPWR grupa OVC008 podaje podstawę chmur na 800 ft. W EPPO podano CAVOK.",
      "At EPGD, VV002 gives a vertical visibility of 200 ft. At EPWR, OVC008 gives a cloud base of 800 ft. EPPO reports CAVOK."
    ],
    "Pułap: BKN, OVC i VV": [
      "Pułap a widzialność pionowa",
      "Ceiling and vertical visibility"
    ],
    "Który raport wymaga największej uwagi ze względu na jednocześnie niski pułap i widzialność?": [
      "Która stacja podaje jednocześnie ograniczoną widzialność poziomą i pionową?",
      "Which station reports both reduced horizontal visibility and limited vertical visibility?"
    ],
    "Która z dwóch stacji z raportowanym pułapem ma niższy ceiling?": [
      "Na którym z dwóch lotnisk z podanym pułapem jest on niższy?",
      "Of the two aerodromes reporting a ceiling, which has the lower one?"
    ],
    "Okno przelotnych burz": [
      "Przelotny deszcz i chmury CB",
      "Rain showers and CB"
    ],
    "Prognoza bazowa, czasowe pogorszenie i zdecydowana zmiana od konkretnej godziny.": [
      "Prognoza przewiduje okresowe pogorszenie i późniejszą zmianę warunków. SHRA oznacza przelotny deszcz. Dopisek CB wskazuje na Cumulonimbus. Sama depesza nie zawiera kodu burzy TS.",
      "The forecast includes temporary deterioration and a later change in prevailing conditions. SHRA means rain showers. CB identifies Cumulonimbus. This forecast does not include the thunderstorm code TS."
    ],
    "Zmiana stopniowa, czasowy wariant gęstej mgły i późniejszy nowy zestaw warunków.": [
      "Najpierw pojawia się zamglenie BR, później okresami mgła FG. Od grupy FM obowiązuje nowy zestaw warunków.",
      "Mist (BR) is expected first, followed by temporary fog (FG). The FM group introduces new prevailing conditions."
    ],
    "zestaw dobrych kryteriów zastępujący widzialność, pogodę i część chmurową": [
      "skrót zastępujący grupy widzialności, zjawisk i chmur po spełnieniu określonych kryteriów",
      "shorthand replacing the visibility, weather and cloud groups when all criteria are met"
    ],
    "Widzialność wynosi co najmniej 10 km, nie ma istotnych zjawisk pogody, nie ma CB ani TCU, a poniżej 5000 ft lub wyższego minimum sektorowego nie ma chmur istotnych.": [
      "Widzialność wynosi co najmniej 10 km. Nie ma istotnych zjawisk pogody ani chmur CB i TCU na żadnej wysokości. Inne chmury nie występują poniżej 5000 ft lub najwyższej minimalnej wysokości sektorowej, jeśli jest wyższa.",
      "Visibility is at least 10 km. There is no significant weather and no CB or TCU at any height. No cloud is present below 5,000 ft or the highest minimum sector altitude, whichever is higher."
    ],
    "Temperatura, punkt rosy i ciśnienie potrzebne m.in. do ustawienia wysokościomierza.": [
      "Temperatura i punkt rosy mówią o wilgotności powietrza. Grupa ciśnienia podaje nastawę wysokościomierza.",
      "Temperature and dew point give clues to the humidity. The pressure group gives the altimeter setting."
    ],
    "Trzeba połączyć trzy osobne grupy: 9999, BKN018CB i zasadę najniższej warstwy tworzącej pułap.": [
      "Odczytaj 9999 jako widzialność co najmniej 10 km. Warstwa BKN018CB wyznacza pułap i zawiera Cumulonimbus.",
      "Read 9999 as visibility of at least 10 km. The BKN018CB layer sets the ceiling and contains Cumulonimbus."
    ]
  },
  "src/laboratory/metar/examples.js": {
    "Pułap to wysokość, na której zaczyna się najniższa warstwa chmur zasłaniająca ponad pół nieba.": [
      "Według SERA pułap wyznacza podstawa najniższej warstwy poniżej 20 000 ft zasłaniającej ponad połowę nieba.",
      "Under SERA, the ceiling is at the base of the lowest layer below 20,000 ft covering more than half the sky."
    ],
    "Punkt rosy to temperatura, do której trzeba schłodzić powietrze, żeby para wodna mogła się skraplać.": [
      "Punkt rosy to temperatura, do której trzeba schłodzić powietrze przy stałym ciśnieniu i bez zmiany zawartości pary wodnej, żeby osiągnęło nasycenie względem wody.",
      "The dew point is the temperature at which air would become saturated with respect to liquid water if cooled at constant pressure without changing its water vapour content."
    ]
  },
  "src/laboratory/metar/Codebook.jsx": {
    "VV zamiast chmur mówi, jak daleko widać pionowo w górę. Dopisz dwa zera do liczby po VV, żeby dostać wynik w stopach (ft).": [
      "VV oznacza widzialność pionową przy zasłoniętym niebie. Trzy cyfry po VV to setki stóp (ft). VV/// oznacza, że tej wartości nie znamy.",
      "VV gives the vertical visibility when the sky is obscured. The three digits after VV give hundreds of feet (ft). VV/// means the value is unknown."
    ],
    "Gdy niebo jest zasłonięte, zamiast wysokości chmur możesz zobaczyć VV. Skrót mówi, jak daleko widać w górę, w setkach stóp.": [
      "Gdy nieba nie da się ocenić, VV podaje widzialność pionową w setkach stóp. VV/// oznacza brak wartości. Z samego VV nie odczytasz podstawy chmur.",
      "When the sky is obscured, VV gives the vertical visibility in hundreds of feet. VV/// means the value is unknown. VV alone cannot tell you the cloud base."
    ],
    " Szukaj pierwszego BKN lub OVC.": [
      "Szukaj najniższej warstwy BKN lub OVC poniżej tej granicy.",
      "Look for the lowest BKN or OVC layer below that limit."
    ],
    "NSC: nie zaobserwowano chmur istotnych dla lotnictwa. Niskie chmury (poniżej 5000 ft) są zawsze istotne.": [
      "NSC oznacza brak chmur istotnych dla lotnictwa. Zaliczamy do nich CB i TCU na każdej wysokości oraz chmury o podstawie poniżej 5000 ft lub najwyższej minimalnej wysokości sektorowej, jeśli jest wyższa.",
      "NSC means no cloud of operational significance. CB and TCU count at any height. Other clouds count if their bases are below 5,000 ft or the highest minimum sector altitude, whichever is higher."
    ],
    "CAVOK: widać na co najmniej 10 km, nie ma chmur ani zjawisk istotnych dla lotnictwa. Wysokie chmury mogą być widoczne.": [
      "CAVOK oznacza widzialność co najmniej 10 km, brak istotnych zjawisk pogody i chmur istotnych dla lotnictwa. Możesz nadal widzieć wysoko położone chmury.",
      "CAVOK means visibility of at least 10 km, no significant weather and no cloud of operational significance. You may still see high clouds."
    ],
    "Plus oznacza silny opad. BR to zamglenie, a nie opad. Raport opisuje pogodę podczas obserwacji, nie prognozę.": [
      "W +TSRA plus oznacza silny deszcz podczas burzy. W -RA minus oznacza słaby deszcz. BR to zamglenie. VCSH wskazuje na opady przelotne w pobliżu lotniska.",
      "In +TSRA, the plus sign tells you the rain is heavy during a thunderstorm. In -RA, the minus sign means the rain is light. BR means mist. VCSH indicates showers in the vicinity of the aerodrome."
    ]
  },
  "src/laboratory/metar/comparisons.js": {
    "Przy 9999 znamy tylko dolną granicę różnicy. Odległość od celu może być taka jak w drugim raporcie albo większa.": [
      "Przy kodzie 9999 znamy tylko najmniejszą możliwą różnicę. Rzeczywista różnica może być równa tej z drugiego raportu lub od niej odbiegać.",
      "With 9999 we only know the smallest possible difference. The actual difference could match the other report’s or differ from it."
    ]
  },
  "src/data/encyclopedia.js": {
    "Nowy rodzaj rozwija się z części chmury macierzystej, która nadal istnieje. Nazwa źródłowego rodzaju otrzymuje końcówkę -genitus.": [
      "Z części chmury macierzystej rozwija się chmura innego rodzaju. Może się oddzielić. Do nazwy rodzaju macierzystego dodajemy końcówkę -genitus.",
      "A cloud of another genus grows from part of the parent cloud. It may break away. The suffix -genitus is added to the name of the parent genus."
    ],
    "Jeśli chmura później upodobni się do naturalnego rodzaju, jej dalszą historię może opisywać termin homomutatus.": [
      "Jeśli obserwujesz, jak trwała smuga po samolocie rozrasta się i zmienia budowę, aż zaczyna przypominać naturalne chmury wysokie, jej dalszy rozwój opisuje homomutatus.",
      "If you see a persistent aircraft contrail spread out and change to resemble natural high cloud, use homomutatus to describe what it has become."
    ],
    "Chmura z szeregiem pionowych wypukłości przypominających blanki, wyrastających ze wspólnej poziomej podstawy.": [
      "Z jednej podstawy wyrasta rząd wieżyczek jak blanki zamku. Przynajmniej niektóre wieżyczki są wyższe niż szersze. Najłatwiej to dostrzec z boku.",
      "A row of turrets rises from a common base like the battlements of a castle. At least some turrets are taller than they are wide. The pattern is easiest to see from the side."
    ],
    "Cumulus o umiarkowanym rozwoju pionowym, którego wysokość jest zbliżona do szerokości.": [
      "Cumulus o umiarkowanej rozciągłości pionowej i drobnych wypukłościach u góry. Wysokość i szerokość często są zbliżone.",
      "A Cumulus cloud of moderate vertical extent with small bulges on top. Its height and width are often similar."
    ],
    "Silnie rozwinięty Cumulus z ostrymi, kalafiorowymi wieżami i wysokością znacznie większą od szerokości podstawy.": [
      "Silnie rozbudowany Cumulus. Szybko rosnące wieże mają zwykle ostre, kalafiorowe kontury. Wysokość może być znacznie większa od szerokości podstawy.",
      "A strongly growing Cumulus. Its towers usually have crisp, cauliflower-like outlines and can rise much higher than the width of the base."
    ],
    "Warstwa jest na tyle cienka, że położenie Słońca lub Księżyca można wyraźnie rozpoznać.": [
      "Warstwa przepuszcza tyle światła, że można określić położenie Słońca lub Księżyca. Nigdy nie patrz bezpośrednio w Słońce.",
      "The layer lets through enough light to reveal the position of the Sun or Moon. Never look directly at the Sun."
    ],
    "Między elementami ławicy pozostają wyraźne szczeliny, przez które widać niebo, Słońce, Księżyc lub wyższą warstwę.": [
      "Przez wyraźne przerwy między elementami widać niebo, wyższą warstwę lub Księżyc. Przez lukę może też świecić Słońce. Nigdy nie patrz bezpośrednio w Słońce.",
      "Gaps between the elements reveal the sky, a higher cloud layer or the Moon. Sunlight may also shine through. Never look directly at the Sun."
    ],
    "Jest powiązany z układem burzowym, ale nie łączy się z murus w taki sposób jak cauda.": [
      "Flumen biegnie ku podstawie prądu wstępującego. Jeśli widać chmurę ścienną (murus), jego podstawa leży wyżej i się z nią nie łączy. Cauda łączy się z murus.",
      "Flumen leads towards the updraught base. If a wall cloud (murus) is present, flumen has a higher base and does not join it. Cauda attaches to the murus."
    ],
    "Silny uskok rozciąga włókna i może tworzyć radiatus, vertebratus lub fluctus.": [
      "Uskok wiatru może rozciągać włókna. W radiatus równoległe pasma pozornie się zbiegają, w vertebratus układają się jak ości ryby, a przy fluctus widać załamujące się fale.",
      "Wind shear can stretch the fibres. In radiatus, parallel bands seem to converge. In vertebratus, the strands form a fishbone pattern. In fluctus, look for waves curling over."
    ],
    "szukaj halo oraz niższych warstw na horyzoncie": [
      "szukaj niższych warstw przy horyzoncie. Gdy szukasz halo, zasłoń Słońce nieprzezroczystą przeszkodą. Nigdy nie patrz bezpośrednio w Słońce",
      "check for lower layers near the horizon. If you look for a halo, block the Sun with an opaque object. Never look directly at the Sun"
    ],
    "Halo i ostrzejsza tarcza Słońca wspierają Cs; As daje bardziej matowe, szare światło.": [
      "Halo i wyraźne cienie na ziemi sugerują Cirrostratus (Cs). Pod Altostratus (As) światło jest bardziej rozproszone, szarawe. Nigdy nie patrz bezpośrednio w Słońce.",
      "A halo and distinct shadows on the ground suggest Cirrostratus (Cs). Under Altostratus (As) the light is more diffuse and grey. Never look directly at the Sun."
    ],
    "zanotuj, czy położenie Słońca jest rozpoznawalne": [
      "sprawdź, czy przez zasłonę przebija rozproszone światło. Nigdy nie patrz bezpośrednio w Słońce",
      "check for diffuse light coming through the veil. Never look directly at the Sun"
    ],
    "sprawdź radar i wyładowania pod kątem wbudowanej konwekcji": [
      "porównaj kolejne obrazy radaru z danymi o wyładowaniach. Wyraźne lokalne nasilenie echa w rozległym opadzie może wskazywać na wbudowaną konwekcję. Samo echo nie rozstrzyga o rodzaju chmury",
      "compare successive radar images with lightning data. A local increase in echo intensity within widespread precipitation may suggest embedded convection. The echo alone cannot identify the cloud genus"
    ],
    "Może tworzyć niski pułap i warunki IMC, czyli warunki meteorologiczne niespełniające minimów dla lotu z widocznością.": [
      "Niska warstwa może wyznaczać pułap. Przy ocenie, czy warunki są gorsze od minimów dla VMC, znaczenie mają widzialność, odległość od chmur i pułap. Sama nazwa chmury nie rozstrzyga o IMC.",
      "A low layer can set the ceiling. Visibility, distance from cloud and ceiling matter when comparing conditions with the applicable visual meteorological conditions (VMC) minima. The cloud genus alone cannot establish instrument meteorological conditions (IMC)."
    ],
    "Radar pokładowy ma ograniczenia geometrii, tłumienia i interpretacji; atlas nie zastępuje procedur operacyjnych.": [
      "Radar pogodowy w samolocie pokazuje echa opadu. Silny opad może osłabić sygnał i ukryć dalsze echa. Pusty obszar za silnym echem nie dowodzi braku zagrożeń. Stosuj aktualne informacje i procedury.",
      "Airborne weather radar shows precipitation echoes. Heavy precipitation can weaken the signal and hide echoes farther away. A blank area behind a strong echo cannot establish that the air is safe. Use current information and applicable procedures."
    ],
    "Wyładowania, szybkie zmiany i silne echa radarowe wskazują Cb ukryty w rozległej warstwie.": [
      "Wyładowania i szybkie zmiany na tle rozległego opadu mogą sygnalizować ukryty Cumulonimbus (Cb). Sprawdź kolejne obrazy radaru. Po samym kolorze echa nie rozpoznasz rodzaju chmury.",
      "Lightning and rapid changes within widespread precipitation can suggest an embedded Cumulonimbus (Cb). Check successive radar images. Echo colour alone cannot tell you the cloud genus."
    ],
    "Cc ma drobniejsze elementy i zwykle nie wykazuje własnego szarego cienia; sama reguła palca nie wystarcza.": [
      "Cirrocumulus ma drobniejsze, białe elementy bez cieniowania. Porównaj wielkość wielu z nich i sprawdź, czy widać na nich cień.",
      "Cirrocumulus has smaller, white elements with no shading. Compare the sizes of several elements and check each for shading."
    ],
    "sprawdź własne cieniowanie i regularność fal": [
      "sprawdź, czy ziarna są białe i bez cieniowania, a fale regularne",
      "check for white grains without shading and a regular pattern of ripples"
    ]
  },
  "src/data/clouds.js": {
    "drobne elementy wysoko nad horyzontem, zwykle mniejsze niż mały palec przy wyprostowanej ręce": [
      "ponad 30° nad horyzontem większość ziarenek ma mniej niż 1° szerokości. Dla porównania tyle mniej więcej zajmuje mały palec na wyciągniętej ręce",
      "more than 30° above the horizon, most grains are less than 1° across. Your little finger at arm’s length spans about that angle"
    ],
    "Słońce nadal rzuca cienie": [
      "gdy Słońce jest wysoko, przedmioty na ziemi wciąż rzucają cienie",
      "when the Sun is high, objects on the ground still cast shadows"
    ],
    "Altostratus silniej tłumi tarczę Słońca i zwykle nie daje halo. Cienki Cirrus fibratus może natomiast wyglądać jak fragment zasłony.": [
      "Nigdy nie patrz bezpośrednio w Słońce. Sprawdź cienie na ziemi. Altostratus tłumi światło mocniej i sam nie daje halo. Cienki Cirrus fibratus może wyglądać jak fragment zasłony.",
      "Never look directly at the Sun. Check the shadows on the ground. Altostratus dims the light more and does not itself produce a halo. Thin Cirrus fibratus can look like part of a veil."
    ],
    "elementy wysoko nad horyzontem, pozornie szerokości około 1–3 palców przy wyprostowanej ręce": [
      "ponad 30° nad horyzontem większość regularnych elementów ma 1–5° szerokości, od małego palca do trzech złączonych palców na wyciągniętej ręce",
      "more than 30° above the horizon, most regularly spaced elements are 1–5° across, roughly the width of your little finger to three fingers held together at arm’s length"
    ],
    "Słońce wygląda jak przez matowe szkło albo znika": [
      "światło jest rozproszone jak przez matowe szkło, miejscami warstwa może być nieprzezroczysta",
      "the light is diffuse, as through frosted glass, and some parts can be opaque"
    ],
    "Jeśli Słońce jest ostre i pojawia się halo, rozważ Cirrostratus. Jeśli opad stał się ciągły i podstawa całkiem nieczytelna, rozważ Nimbostratus.": [
      "Nigdy nie patrz bezpośrednio w Słońce. Jeśli widzisz halo i wyraźne cienie na ziemi, rozważ Cirrostratus. Jeśli pada bez przerwy, a spód warstwy jest rozmyty, rozważ Nimbostratus.",
      "Never look directly at the Sun. A halo and distinct shadows on the ground suggest Cirrostratus. Steady precipitation from a layer with a diffuse base suggests Nimbostratus."
    ],
    "duże elementy wysoko nad horyzontem, często szersze niż trzy palce przy wyprostowanej ręce": [
      "ponad 30° nad horyzontem większość regularnych elementów ma ponad 5° szerokości. To więcej niż w przybliżeniu zajmują trzy złączone palce na wyciągniętej ręce",
      "more than 30° above the horizon, most regularly spaced elements are wider than 5°. Three fingers held together at arm’s length span about that angle"
    ],
    "Mgła i Stratus to podobny proces, ale inna relacja do obserwatora: mgła styka się z gruntem w miejscu obserwacji.": [
      "Z doliny widzisz nisko zawieszony Stratus. Na zboczu ta sama chmura może otaczać obserwatora. Gdy krople zmniejszają tam widzialność poziomą poniżej 1 km, obserwator jest we mgle.",
      "From a valley you may see low Stratus. On a slope, the same cloud can surround an observer. Where the droplets reduce horizontal visibility to less than 1 km, the observer is in fog."
    ],
    "Ogromna głębokość i rozlewające się kowadło pokazują, że prąd wstępujący dotarł do górnej troposfery.": [
      "Rozległe kowadło nad wysoką wieżą sugeruje, że prąd wstępujący dotarł do stabilnej warstwy i powietrze rozpływa się na boki.",
      "The broad anvil above the tall tower suggests that the updraught has reached a stable layer and the air is spreading sideways."
    ],
    "Bardzo drobne ziarenka i fale bez wyraźnego cienia.": [
      "Drobne białe ziarna lub fale bez cieniowania.",
      "Tiny white grains or ripples with no shading."
    ],
    "elementy prawie bez szarego cieniowania": [
      "białe ziarna bez cieniowania",
      "white grains with no shading"
    ],
    "Bardzo małe elementy tworzą ławicę i niemal nie pokazują własnego szarego cienia.": [
      "Spójrz na ławicę bardzo drobnych białych ziaren. Na samych ziarnach nie widać cieniowania. W prześwitach widać błękit.",
      "Look at the patch of tiny white grains. The grains have no shading. Blue sky shows through the gaps."
    ],
    "Porównaj wielkość drobnych kłębków i ich słabe cieniowanie; samo określenie „baranki” nie odróżnia rodzajów chmur.": [
      "Przyjrzyj się pojedynczym ziarnom. Są białe, bez cieniowania. Ciemniejsze pasma między nimi to tło. Określenie „baranki” pasuje do kilku rodzajów chmur.",
      "Look at individual grains. They are white with no shading. The darker bands between them are the background. The term “mackerel sky” can describe several cloud genera."
    ],
    "Główne pole to Cirrocumulus; niżej po lewej współwystępuje Altocumulus lenticularis.": [
      "Nad Bergsfjorden widać Cirrocumulus, a u dołu po lewej także soczewkę Altocumulus lenticularis.",
      "Cirrocumulus over Bergsfjorden, with a lens of Altocumulus lenticularis at the lower left."
    ],
    "Oddziel drobne, wysokie ziarna od większej soczewki niżej: jeden kadr może zawierać kilka rodzajów.": [
      "Poszukaj drobnych ziaren tuż nad gładką soczewką po lewej. W jednym kadrze widać kilka rodzajów chmur.",
      "Look for the tiny grains just above the smooth lens on the left. Several cloud genera can appear in one photo."
    ],
    "Przejrzysta zasłona i zjawisko optyczne wskazują na kryształki lodu, choć halo nie jest obowiązkowe.": [
      "Na zdjęciu widać cienką zasłonę i małą jasną plamkę na prawo od najsilniejszego blasku. Nigdy nie patrz wprost w Słońce.",
      "The photo shows a thin veil with a small bright spot to the right of the strongest glare. Never look directly at the Sun."
    ],
    "Niska, opadowa sytuacja o słabo czytelnej podstawie.": [
      "Przez opad trudno dostrzec, gdzie zaczyna się podstawa Nimbostratus.",
      "Precipitation makes it hard to see where the base of the Nimbostratus layer begins."
    ],
    "Rozległa ciemna warstwa i zasłonięta podstawa są ważniejsze niż pojedyncze postrzępione fragmenty pod opadem.": [
      "Porównaj kontury pobliskich drzew z zamglonym w oddali krajobrazem. Nad nim widać rozmyty spód warstwy i niżej strzępy chmur.",
      "Compare the outlines of the nearby trees with the hazy landscape in the distance. Above it, look for the diffuse base of the layer and lower shreds of cloud."
    ]
  },
  "src/data/field-guide.js": {
    "Patrz bezpiecznie w pobliże Słońca, nigdy bezpośrednio w jego tarczę. Halo i sposób tłumienia światła bywają rozstrzygające.": [
      "Nigdy nie patrz bezpośrednio w Słońce. W terenie porównaj cienie na ziemi. Jeśli szukasz halo, zasłoń Słońce nieprzezroczystą przeszkodą. Zarys tarczy oceniaj tylko na gotowym zdjęciu.",
      "Never look directly at the Sun. Compare shadows on the ground. To look for a halo, block the Sun with an opaque object. Judge the outline of the solar disc only in an existing photo."
    ],
    "Halo lub ostra tarcza przez zasłonę": [
      "Halo na niebie lub wyraźny zarys Słońca na zdjęciu",
      "Halo in the sky or a sharp solar disc in a photo"
    ],
    "Wysoka, lodowa warstwa pozostaje optycznie cienka.": [
      "Sprawdź, czy cienka zasłona pokrywa dużą część nieba.",
      "Check how far the thin veil extends across the sky."
    ],
    "występuje halo albo ostra tarcza przez cienką zasłonę": [
      "widać halo lub na zdjęciu przez zasłonę przebija wyraźny zarys Słońca",
      "there is a halo or a photo shows a sharply defined Sun behind a veil"
    ],
    "Wyciągnij rękę: dominujące elementy Cirrocumulus są zwykle mniejsze od małego palca i prawie bez cienia; Altocumulus ma większe, częściej cieniowane człony.": [
      "Na wysokości ponad 30° nad horyzontem porównaj większość dobrze zarysowanych elementów z końcem małego palca wyciągniętej ręki. W Cirrocumulus są zwykle węższe i bez własnych cieni. W Altocumulus są większe i często cieniowane.",
      "More than 30° above the horizon, compare most of the well-defined elements with the tip of your little finger at arm’s length. In Cirrocumulus they are usually narrower and have no shading. In Altocumulus they are larger and often shaded."
    ],
    "Porównaj skalę elementów wysoko nad głową, nie przy horyzoncie. Duże wały szersze niż trzy palce wspierają Stratocumulus; mniejsze, wyraźnie oddzielone płaty częściej Altocumulus.": [
      "Powyżej 30° nad horyzontem porównaj większość regularnych elementów z szerokością trzech złączonych palców wyciągniętej ręki. Szersze wały przemawiają za Stratocumulus, węższe, cieniowane płaty za Altocumulus. To przybliżenie.",
      "More than 30° above the horizon, compare most of the regular elements with three fingers held together at arm’s length. Wider rolls suggest Stratocumulus. Narrower, shaded patches suggest Altocumulus. This is a rough guide."
    ],
    "Sprawdź światło: halo i ostra tarcza wspierają Cirrostratus. Tarcza podobna do matowego szkła, bez halo, wspiera Altostratus.": [
      "Nigdy nie patrz bezpośrednio w Słońce. Gdy jest wysoko, sprawdź cienie na ziemi. Wyraźne cienie i halo na cienkiej zasłonie sugerują Cirrostratus. Altostratus tłumi światło mocniej i sam nie daje halo.",
      "Never look directly at the Sun. When it is high in the sky, check the shadows on the ground. Sharp shadows and a halo in a thin veil suggest Cirrostratus. Altostratus dims the light more and produces no halo of its own."
    ],
    "Obserwuj opad i tarczę Słońca. Długotrwały opad przy całkowicie ukrytym Słońcu wspiera Nimbostratus; widoczna rozmyta tarcza częściej Altostratus.": [
      "Długotrwały opad z grubej, rozległej warstwy całkowicie zasłaniającej Słońce sugeruje Nimbostratus. Jeśli na zdjęciu widać rozmyty zarys Słońca, rozważ Altostratus. Nigdy nie patrz bezpośrednio w Słońce.",
      "Steady precipitation from a thick, widespread layer that hides the Sun suggests Nimbostratus. A blurred solar disc in a photo suggests Altostratus. Never look directly at the Sun."
    ],
    "Patrz na najwyższy wierzchołek przez kilka minut. Gładzenie, włóknienie lub kowadło oznacza zlodzenie i wspiera Cumulonimbus; ostre kalafiorowe kopuły wspierają Cumulus.": [
      "Z bezpiecznego miejsca obserwuj najwyższe kopuły. Jeśli tracą wyraźny kalafiorowy zarys, pojawiają się włókna lub kowadło, rozważ Cumulonimbus. Wyraźnie odcięte kopuły aż po sam szczyt przemawiają za Cumulus.",
      "From a safe location, watch the highest domes. If their cauliflower outlines blur, fibres appear or an anvil forms, consider Cumulonimbus. Sharp domes right up to the summit suggest Cumulus."
    ],
    "Jak duże są powtarzalne elementy przy wyciągniętej ręce?": [
      "Jak szerokie są powtarzające się elementy chmury?",
      "How wide do the repeating cloud elements look?"
    ],
    "Wyciągnij rękę i porównaj wielkość kłębków z szerokością palców, patrząc wysoko nad horyzont. Jeśli masz tylko zdjęcie, bez znajomości jego pola widzenia wybierz „Nie umiem ocenić”.": [
      "Wyciągnij rękę. Porównaj szerokość większości regularnych elementów ponad 30° nad horyzontem z końcem małego palca i z trzema złączonymi palcami. To przybliżenie. Na zdjęciu bez znanego pola widzenia wybierz „Nie umiem ocenić”.",
      "Stretch out your arm. More than 30° above the horizon, compare most of the regular elements with the tip of your little finger and with three fingers held together. This is a rough guide. If you only have a photo with an unknown field of view, choose “I can’t tell”."
    ],
    "Mniejsze niż mały palec": [
      "Węższe od końca małego palca",
      "Narrower than my little fingertip"
    ],
    "Około 1–3 palców": [
      "Od małego palca do trzech złączonych palców",
      "Between a little fingertip and three fingers"
    ],
    "Człony mają czytelną jasną i ciemną stronę.": [
      "Zwykle około 1–5° szerokości. Często widać jasną i zacienioną część.",
      "Usually about 1–5° wide. You can often see both bright and shaded areas."
    ],
    "elementy mają średnią skalę i własne cieniowanie": [
      "elementy mają pośrednią szerokość",
      "the elements fall in the middle size range"
    ],
    "Większe niż trzy palce": [
      "Szersze niż trzy złączone palce",
      "Wider than three fingers held together"
    ],
    "elementy są duże i wyraźnie modelowane światłem": [
      "elementy są szerokie",
      "the elements are broad"
    ],
    "Oddziel smugi, które wyparowują przed ziemią, od opadu ciągłego i przelotnego.": [
      "Czy smugi zanikają w powietrzu? Gdy opad dociera do powierzchni, porównaj jego zasięg i zmiany w czasie. Na pojedynczym zdjęciu nie zawsze to widać.",
      "Do the streaks fade in mid-air? If precipitation reaches the surface, check how far it extends and how it changes over time. One photo may leave this open."
    ],
    "nie widać opadu ani virg": [
      "nie widać smug ani kurtyn opadu",
      "no streaks or curtains of precipitation are visible"
    ],
    "Bardzo drobne elementy, zwykle bez wyraźnego szarego cienia.": [
      "Bardzo drobne elementy. Sprawdź też, czy widać na nich cieniowanie.",
      "Very small elements. Check each one for shading as well."
    ],
    "elementy są bardzo drobne i prawie bez cienia": [
      "elementy są bardzo drobne",
      "the elements are very small"
    ],
    "Białe elementy prawie bez cienia": [
      "Białe elementy bez cieniowania",
      "White elements with no shading"
    ],
    "elementy są jasne i prawie bez własnego cienia": [
      "elementy są jasne i bez cieniowania",
      "the elements are bright and show no shading"
    ]
  },
  "src/sky-atlas/cechy/examples.js": {
    "Wskaż jasny fragment pokrywy. Czy da się w nim rozpoznać tarczę Słońca?": [
      "Na zdjęciu wskaż jasny fragment pokrywy. Czy da się w nim rozpoznać tarczę Słońca?",
      "Mark a bright part of the cloud in the photo. Can you make out the Sun’s disc there?"
    ],
    "Popatrz wzdłuż górnej krawędzi. Chmura przestaje rosnąć pionowo i rozszerza się na boki.": [
      "Popatrz wzdłuż górnej krawędzi. Wierzch chmury rozpościera się na boki ponad wieżą.",
      "Follow the top edge. The cloud spreads out sideways above the tower."
    ],
    "Grunt jest w cieniu, a bardzo wysoko położone kryształki lodu nadal odbijają światło Słońca.": [
      "Grunt jest w cieniu, a wysoko położone kryształki lodu nadal rozpraszają światło Słońca.",
      "The ground is in shadow, but ice crystals high above still scatter sunlight."
    ],
    "Nad drzewami i wzgórzami rozciąga się rozległa ławica Altocumulus.": [
      "Rozległa ławica Altocumulus rozciąga się nad drzewami i dachami.",
      "A broad bank of Altocumulus stretches above the trees and rooftops."
    ],
    "Spójrz tuż na lewo od środka, nad najwyższą jasną flagą. Ze spodu chmury schodzi krótki ciemny stożek.": [
      "Spójrz tuż na lewo od środka, nad jasną flagę w porcie. Z podstawy chmury zwisa krótki ciemny lejek.",
      "Just left of centre, look above the pale flag in the harbour for a short dark funnel descending from the cloud base."
    ],
    "Ciemny czubek zanika powyżej masztów. Cienkie proste linie po bokach to olinowanie.": [
      "Ciemny koniec lejka zanika nad jasną flagą pośrodku kadru. Cienkie proste linie po bokach to olinowanie.",
      "The dark tip of the funnel fades out above the pale flag in the middle of the photo. The thin straight lines on either side are rigging."
    ],
    "Przesuń wzrok w lewo do nasady klina. Pas dochodzi do podstawy burzy. Z jednego kadru nie odczytasz kierunku przepływu.": [
      "Spójrz w lewo. Pas zwęża się i dochodzi do podstawy burzy. Z jednego kadru nie odczytasz kierunku przepływu.",
      "Follow the wedge to the left, where it narrows and meets the storm base. One photo cannot tell you the direction of airflow."
    ],
    "Za łąką rozciąga się brunatna warstwa dymu. Źródło ciepła znamy z opisu pożaru.": [
      "Nad łąką rozciąga się brunatna warstwa dymu. Źródło ciepła znamy z opisu pożaru.",
      "A brownish layer of smoke stretches across the sky above the meadow. The account of the fire identifies the heat source."
    ],
    "Cienkie świeże ślady przecinają niebo nad Limburgiem. Obok rozchodzą się szersze smugi.": [
      "Wąskie smugi kondensacyjne przecinają niebo nad Limburgiem. Obok widać szersze pasma.",
      "Narrow contrails cross the sky over Limburg alongside broader streaks."
    ],
    "U góry z prawej biegnie wąska linia. Świeższe smugi są tu znacznie węższe od starszych.": [
      "U góry po prawej widać wąską linię. Porównaj ją z szerszymi smugami. Sama szerokość nie wystarczy do oceny ich wieku.",
      "Look for a narrow line at the top right and compare it with the broader trails. Width alone cannot tell you how old a contrail is."
    ],
    "Dwa poziomy podobnych kłębków zachodzą na siebie, między nimi zostaje pas błękitu.": [
      "Widać dwie ławice podobnych kłębków na różnych poziomach. Pomiędzy nimi prześwituje błękit.",
      "Two banks of similar puffs lie at different levels. A strip of blue sky shows between them."
    ],
    "Brunatny słup dymu unosi się nad lasem. Wyżej pojawia się jasna kłębiasta chmura.": [
      "Nad lasem unosi się brunatnoszary słup dymu. Wyżej pojawia się jasna kłębiasta chmura.",
      "A column of brownish-grey smoke rises above the forest. A bright, puffy cloud forms higher up."
    ]
  },
  "src/lib/nomenclature.js": {
    "translucidus i opacus wzajemnie się wykluczają: warstwa nie może jednocześnie odsłaniać i całkowicie zasłaniać tarczy Słońca lub Księżyca.": [
      "Odmiany translucidus i opacus wykluczają się. Oceniasz większą część tej samej warstwy. W pierwszej odmianie można określić położenie Słońca lub Księżyca, w drugiej pozostaje ono ukryte. Nigdy nie patrz bezpośrednio w Słońce.",
      "The varieties translucidus and opacus are mutually exclusive. Judge most of the same layer. In the first case you can tell the position of the Sun or Moon through it. In the second the position is hidden. Never look directly at the Sun."
    ],
    "Świeża trwała smuga kondensacyjna otrzymuje wyłącznie nazwę Cirrus homogenitus, bez gatunku, odmiany i cech dodatkowych.": [
      "Smuga kondensacyjna, która utrzymuje się co najmniej 10 minut i zachowuje postać świeżej smugi, to Cirrus homogenitus. Na tym etapie nie dodawaj gatunku, odmiany ani cech dodatkowych.",
      "A contrail lasting at least 10 minutes that still looks like a fresh trail is Cirrus homogenitus. At this stage leave out the species, varieties and supplementary features."
    ]
  },
  "src/lib/field-guide.js": {
    "Obserwuj całe niebo przez kolejne 10–15 minut. Porównaj skalę elementów wysoko nad głową, sposób tłumienia Słońca, rodzaj opadu i kierunek przemiany.": [
      "Z bezpiecznego miejsca obserwuj całe niebo przez kolejne 10–15 minut. Porównaj wielkość elementów wysoko nad głową, cienie na ziemi, rodzaj opadu i kierunek zmian. Nigdy nie patrz bezpośrednio w Słońce.",
      "From a safe location, watch the sky for another 10–15 minutes. Compare the size of elements high overhead, the shadows on the ground, the type of precipitation and how the sky changes. Never look directly at the Sun."
    ]
  },
  "src/data/app-information.js": {
    "Moje niebo przechowuje zdjęcia, notatki i rozpoznania na tym urządzeniu. W sekcji Prywatność i kopia użyj Eksportuj kopię. Zachowaj wszystkie części eksportu; Importuj kopię pozwala je odtworzyć.": [
      "Zdjęcia, notatki i rozpoznania znajdziesz w Dzienniku obserwacji. Rozwiń „Prywatność i kopie kolekcji” i wybierz „Eksportuj kopię”. Zachowaj wszystkie części. Odtworzysz je przez „Importuj kopię”.",
      "Open the observation journal for your photos, notes and identifications. Expand “Privacy and backups” and choose “Export backup”. Keep every part. Choose “Import backup” to restore them."
    ],
    "Pracownie wiatru i map mają tryb Narzędzie oraz Trening. Odsyłacze do Windy otwierają zewnętrzny serwis. CHMURNIK nie zastępuje oficjalnego briefingu, ostrzeżeń ani ograniczeń statku powietrznego, jachtu i załogi.": [
      "W ćwiczeniach zmieniasz warunki i porównujesz odczyty. Linki do Windy otwierają zewnętrzny serwis. Korzystaj z oficjalnych odpraw i ostrzeżeń. Uwzględnij ograniczenia statku powietrznego lub jachtu i załogi.",
      "In these exercises you change the conditions and compare readings. Windy links open an external service. Use official briefings and warnings. Respect the limits of the aircraft or boat and its crew."
    ]
  },
  "src/data/soundings.js": {
    "płytka warstwa nasycona": [
      "możliwa niska chmura",
      "possible low cloud"
    ],
    "Porcja chłodzi się szybciej niż otoczenie w warstwie inwersji, pozostaje więc ujemnie wyporna. Nie ma LFC.": [
      "W inwersji temperatura otoczenia rośnie z wysokością, a unoszona porcja się chłodzi i pozostaje chłodniejsza niż otoczenie. W tym przykładzie nie ma LFC.",
      "Within the inversion, the surrounding air gets warmer with height. The rising parcel cools and stays colder than its surroundings. There is no LFC in this example."
    ],
    "Mały odstęp T–Td od powierzchni do około 900 hPa wspiera niski Stratus, mgłę lub Stratocumulus.": [
      "Mała różnica T–Td od powierzchni do około 900 hPa sugeruje wilgotną warstwę. Mogą pojawić się niski Stratus, mgła lub Stratocumulus. Sam profil ich nie potwierdza.",
      "The small T–Td spread from the surface to about 900 hPa suggests a moist layer. Low Stratus, fog or Stratocumulus are possible. The profile alone cannot confirm them."
    ],
    "Najważniejsze mogą być niski pułap, widzialność i możliwe oblodzenie w przechłodzonej warstwie, a nie konwekcja.": [
      "Sprawdź pułap i widzialność w obserwacjach. W tym profilu dolna wilgotna warstwa ma temperaturę dodatnią. Do oceny oblodzenia potrzebne są dane o przechłodzonej wodzie.",
      "Check observations for ceiling and visibility. In this profile the moist low layer is above freezing. Assessing icing requires evidence of supercooled water."
    ],
    "Bliskość T i Td wskazuje nasycenie, ale inwersja i chłodniejsza od otoczenia parcela hamują pionowy rozwój. To środowisko niskiej warstwy, nie swobodnej głębokiej konwekcji.": [
      "Mała różnica T–Td wskazuje dużą wilgotność. Do nasycenia przy ziemi brakuje 1°C ochłodzenia przy stałym ciśnieniu i zawartości pary. Inwersja i niższa temperatura porcji ograniczają rozwój w pionie.",
      "A small T–Td spread suggests high humidity. At the surface, another 1°C of cooling at constant pressure and water vapour content would bring the air to saturation. The inversion and the colder rising parcel limit vertical growth."
    ],
    "Po osiągnięciu LCL unoszona porcja powietrza pozostaje wyraźnie chłodniejsza od warstwy około 800 hPa. Dopiero wyżej staje się cieplejsza od otoczenia. W pokazanym zakresie nie osiąga jeszcze górnego poziomu równowagi EL.": [
      "W pobliżu 800 hPa porcja jest chłodniejsza od otoczenia, mimo że osiągnęła już LCL. Na 600 hPa temperatury się zrównują. Wyżej porcja jest cieplejsza aż do końca wykresu. Nie da się tu wyznaczyć EL.",
      "Near 800 hPa the parcel is still colder than its surroundings even after reaching the LCL. At 600 hPa the temperatures are equal. Above that the parcel stays warmer to the top of the chart, so the EL is unknown."
    ],
    "Wilgoć jest duża nisko, ale powyżej 800 hPa odstęp T–Td rośnie. Sama wilgotna powierzchnia nie dowodzi głębokiej chmury.": [
      "Porównaj wilgotniejsze powietrze na dole z większym odstępem T–Td przy 800 hPa. Sama wilgoć przy ziemi nie przesądza o powstaniu głębokiej chmury.",
      "Compare the moist air near the ground with the wider T–Td spread at 800 hPa. Moist air at the surface alone cannot establish that a deep cloud will form."
    ],
    "Powyżej LFC unoszona porcja powietrza jest cieplejsza od otoczenia aż do górnej granicy wykresu. Profil nie sięga do górnego poziomu równowagi EL, więc nie podajemy jego wysokości.": [
      "W tym przykładzie porcja staje się cieplejsza od otoczenia jeszcze przed nasyceniem. Przyjmujemy LFC na poziomie LCL. Ponieważ u góry wykresu porcja nadal jest cieplejsza, nie znamy EL.",
      "Here the parcel becomes warmer than the surrounding air before reaching saturation. We place the LFC at the LCL. The parcel is still warmer at the top of the chart, so the EL is unknown."
    ],
    "Niski poziom ma mały odstęp T–Td. Suchsze powietrze średnie może wzmacniać parowanie i prądy zstępujące, ale nie unieważnia potencjału konwekcji.": [
      "Przy ziemi T wynosi 30°C, a Td 22°C. Powietrze zawiera sporo pary wodnej, ale nie jest nasycone. Suchsze powietrze wyżej może sprzyjać parowaniu opadu i prądom zstępującym.",
      "At the surface T is 30°C and Td is 22°C. The air contains plenty of water vapour but is unsaturated. Drier air aloft can favour evaporation of precipitation and downdraughts."
    ],
    "T i Td zbliżają się nad inwersją, a nie przy powierzchni. To zmienia poziom podstawy i źródło powietrza dla chmury.": [
      "Najmniejszy odstęp T–Td jest na 800 hPa, nad inwersją. Porcja w tym przykładzie startuje z wilgotnej warstwy na 850 hPa. Wybór poziomu startu zmienia oszacowanie podstawy chmury.",
      "The T–Td spread is smallest at 800 hPa, above the inversion. This parcel starts in the moist layer at 850 hPa. The choice of starting level affects the estimated cloud base."
    ]
  },
  "src/data/weather-layers.js": {
    "Około 80% prognozowanego pokrycia dotyczy niskiego pasma; nie znamy z tego dokładnej podstawy.": [
      "Model przewiduje, że chmury niskie przykryją około 80% obszaru. Nie znamy z tego dokładnej wysokości ich podstawy.",
      "Low cloud is forecast to cover about 80% of the area. Its exact base is unknown."
    ],
    "m, ft lub FL zgodnie z legendą; w Windy pole podstawy jest odnoszone do gruntu (AGL)": [
      "Sprawdź jednostkę w legendzie, np. m lub ft. Wysokość podstawy w opisie Windy liczymy od modelowego gruntu (AGL).",
      "Check the units in the legend, for example m or ft. Windy describes cloud base height above the model ground (AGL)."
    ],
    "Jak wysoko nad modelowym terenem znajduje się najniższa prognozowana podstawa chmur?": [
      "Jak wysoko nad modelowym gruntem wypada podstawa warstwy wybranej przez ten produkt?",
      "How high above the model ground is the base of the layer selected by this product?"
    ],
    "AGL oznacza wysokość nad terenem reprezentowanym przez siatkę modelu. Wąska dolina lub szczyt mogą być w tej siatce wygładzone.": [
      "AGL odnosi się do terenu w siatce modelu. Doliny i szczyty bywają w niej wygładzone. Sprawdź też, jakie pokrycie chmurami uwzględnia dany produkt. Niski pojedynczy kłąb nie zawsze decyduje o wyniku.",
      "AGL refers to the model terrain. Valleys and peaks can be smoothed out. Check the cloud cover threshold used by the product too. An isolated low puff may have no effect on the value."
    ],
    "Pole wierzchołków ma inną definicję i odniesienie niż pole podstawy. Nie wolno traktować obu map jak dwóch końców jednej, identycznej chmury.": [
      "Podstawa i wierzch mogą mieć inne definicje i punkty odniesienia. W przykładzie opisanym przez zespół Windy wierzch dotyczy chmur konwekcyjnych, a podstawa najniższej warstwy zasłaniającej większą część nieba. Sprawdź legendę i model.",
      "The base and top fields can use different definitions and height references. In the example described by the Windy team, tops refer to convective clouds, while the base belongs to the lowest layer covering most of the sky. Check the legend and model."
    ]
  },
  "src/laboratory/notebook.js": {
    "Dwa rodzaje deszczu, dwa miejsca zamarzania": [
      "Gdzie zamarza kropla?",
      "Where does the drop freeze?"
    ],
    "Krople rozlewają się i zamarzają na gałęziach: to marznący deszcz i powstająca gołoledź. Gotowe ziarna lodu odbijają się od chodnika: to deszcz lodowy.": [
      "Marznący deszcz dociera do gałęzi w postaci kropel i zamarza na nich, tworząc gołoledź. W deszczu lodowym ziarna lodu są już zamarznięte, gdy uderzają o chodnik. Często słychać, jak się odbijają.",
      "Freezing rain reaches the branches as drops and freezes on contact, coating them in glaze. Ice pellets are already frozen when they strike the pavement. You can often hear them bounce."
    ],
    "Cztery uproszczone drogi, bez opadu mieszanego. Ciepła warstwa w przykładzie wystarcza do stopienia płatka, głęboka mroźna do ponownego zamarznięcia. Temperatura podłoża ma ten sam znak co temperatura przy ziemi. W naturze sam układ warstw nie przesądza wyniku.": [
      "Pokazujemy cztery uproszczone drogi bez opadów mieszanych. Przyjmujemy, że ciepła warstwa wystarcza do stopienia płatka, a głęboka warstwa mrozu do ponownego zamarznięcia kropli. W przykładach grunt i powietrze tuż nad nim są po tej samej stronie zera. W naturze sama kolejność warstw nie przesądza o rodzaju opadu.",
      "We show four simplified paths and leave out mixed precipitation. Here the warm layer melts the snowflake completely and the deep cold layer freezes the drop again. The ground and the air next to it are both above or both below freezing. In nature, the order of the layers alone cannot tell you what will fall."
    ]
  },
  "src/laboratory/model.js": {
    "Ziarno lodu powstaje już w powietrzu.": [
      "Kropla zamarza w powietrzu. Na ziemię spada ziarno lodu.",
      "The drop freezes in mid-air and reaches the ground as an ice pellet."
    ]
  },
  "src/laboratory/photo-pairs.js": {
    "Przyjrzyj się cieniom między kłębkami. Altocumulus często ma ciemniejszy spód. Cirrocumulus przypomina drobne białe ziarna bez własnego cienia. Zoom może zmylić przy ocenie rozmiaru.": [
      "Przyjrzyj się każdemu kłębkowi z osobna. W Altocumulus często widać ciemniejszy spód. Cirrocumulus przypomina drobne białe ziarna bez własnego cienia. Powiększenie zdjęcia może zmylić przy ocenie rozmiaru.",
      "Look for shading on each puff. Altocumulus often has a darker underside. Cirrocumulus looks like tiny white grains with no shading of their own. Zooming in can give a false sense of scale."
    ],
    "Stratocumulus często ma masywniejsze wały z ciemnym spodem, Altocumulus drobniejsze płaty. Bez informacji o ogniskowej i położeniu nad horyzontem sama wielkość na zdjęciu nie rozstrzyga.": [
      "Stratocumulus często ma masywniejsze wały z ciemnym spodem, Altocumulus drobniejsze płaty. Bez znajomości pola widzenia aparatu i położenia chmury nad horyzontem sama wielkość na zdjęciu nie rozstrzyga.",
      "Stratocumulus often has bulkier rolls with dark undersides. Altocumulus tends to have smaller patches. Size in a photo means little without the camera’s field of view and the cloud’s elevation above the horizon."
    ],
    "Szukaj połączenia rozpostartej góry z pionową wieżą Cumulonimbus. Altostratus rozciąga się warstwą. Sam wycinek szarego spodu może nie pokazać tej różnicy.": [
      "Sprawdź, czy rozłożysty wierzchołek łączy się z wysoką wieżą Cumulonimbus. Altostratus rozciąga się warstwą. Sam wycinek szarego spodu może nie pokazać tej różnicy.",
      "Look for a spreading top joined to a tall Cumulonimbus tower. Altostratus extends across the sky as a layer. A close-up of the grey underside alone may hide the difference."
    ],
    "Szukaj własnego cienia. Ciemniejsze spody masywnych wałów przemawiają za Stratocumulus. Cirrocumulus przypomina drobne białe fale bez cienia. Wielkość na ekranie zależy od powiększenia.": [
      "Sprawdź, czy na każdym elemencie widać światło i cień. Ciemniejsze spody masywnych wałów przemawiają za Stratocumulus. Cirrocumulus przypomina drobne białe fale bez własnego cienia. Wielkość na ekranie zależy od powiększenia.",
      "Look for shading within each cloud element. Large rolls with darker undersides suggest Stratocumulus. Cirrocumulus looks like tiny white ripples with no shading. Size on screen depends on the zoom level."
    ]
  },
  "src/warstwy/cases.js": {
    "Ile metrów pionowej miarki znajduje się w chmurach łącznie?": [
      "Jaka jest łączna grubość obu warstw chmur bez prześwitu między nimi?",
      "What is the combined thickness of the two cloud layers, excluding the gap?"
    ],
    "Jednostka, czas i zero to za mało. Brakuje wierzchu tej konkretnej warstwy. W drugą stronę brakuje podstawy tej konkretnej chmury konwekcyjnej.": [
      "Wspólne jednostki, czas i poziom odniesienia nie wystarczą. Znamy tylko spód niskiej warstwy i tylko wierzch chmury konwekcyjnej. Do obliczenia grubości trzeba znać obie granice tej samej chmury.",
      "Matching units, times and reference levels are not enough. We know only the base of the low layer and the top of the convective cloud. To find the thickness we need both boundaries of the same cloud."
    ],
    "Przy tej samej temperaturze o nasyceniu decyduje też punkt rosy.": [
      "Przy tej samej temperaturze wyższy punkt rosy oznacza, że powietrze jest bliższe nasycenia.",
      "At the same air temperature, a higher dew point means the air is closer to saturation."
    ],
    "Dolina A i B: podobna wilgotność, po 1200 J/kg energii dostępnej dla konwekcji. A: silne unoszenie i bariera −12 J/kg. B: słabe unoszenie i bariera −95 J/kg.": [
      "Obie doliny mają podobną wilgotność i po 1200 J/kg energii dostępnej dla konwekcji. W dolinie A powietrze jest silnie unoszone, a hamowanie wynosi −12 J/kg. W dolinie B unoszenie jest słabe, a hamowanie wynosi −95 J/kg.",
      "Valleys A and B have similar humidity and each has 1200 J/kg of energy available for convection. In A, lift is strong and inhibition is −12 J/kg. In B, lift is weak and inhibition is −95 J/kg."
    ],
    "Gdzie warunki do rozpoczęcia wznoszenia wyglądają korzystniej?": [
      "W której dolinie łatwiej może rozpocząć się swobodna konwekcja?",
      "Where are conditions more favourable for free convection to begin?"
    ]
  },
  "src/warstwy/chapters.js": {
    "Z lotniska widzisz szary sufit. Idąc w górę, wchodzisz w mleczną biel. Na grani możesz zobaczyć oświetlony wierzch. Wystarczyła jedna rozległa warstwa i zmiana miejsca obserwacji.": [
      "Z lotniska widzisz szary spód chmury. Idąc w górę, wchodzisz w mleczną biel. Na grani możesz zobaczyć oświetlony wierzch. Wystarczyła jedna rozległa warstwa i zmiana miejsca obserwacji.",
      "From the airport you see a grey cloud base. Climb into the hills and everything turns milky white. On the ridge you can see a sunlit cloud top. All three views come from one extensive layer."
    ],
    "Podstawa to spód chmury. W przykładzie leży na 720 m nad poziomem morza (n.p.m.). Lotnisko jest na 300 m, więc do chmury zostaje 420 m w pionie. Na przełęczy podstawa przecina zbocze. Ujemna różnica nie opisuje chmury wiszącej pod ziemią.": [
      "Podstawa to spód chmury. Tutaj leży na 720 m nad poziomem morza (n.p.m.). Lotnisko jest na 300 m, więc do chmury zostaje 420 m w pionie. W drodze na przełęcz podstawa przecina zbocze. Ujemna różnica nie opisuje chmury pod ziemią.",
      "The base is the underside of the cloud. Here it is 720 m above mean sea level (MSL). The airport is at 300 m, leaving a vertical gap of 420 m. On the way up to the pass the base meets the slope. A negative difference does not put cloud underground."
    ],
    "Wysokość nad gruntem to AGL, nad średnim poziomem morza to MSL. Upewnij się, względem czego podano wysokość. Widzialność i pułap to odrębne informacje.": [
      "AGL oznacza wysokość nad gruntem, MSL to średni poziom morza. Sprawdź, względem czego podano wysokość. Widzialność i pułap to odrębne informacje.",
      "AGL means above ground level. MSL stands for mean sea level. Check the reference level for each height. Visibility and ceiling are separate quantities."
    ],
    "Wybierz „Podstawę chmur”. Zespół Windy opisuje wysokość nad gruntem modelu, a nie nad morzem. W tej scenie za to obracamy się wokół wspólnego poziomu morza. Nie przenoś jednej liczby bez sprawdzenia odniesienia.": [
      "Wybierz „Podstawę chmur”. W opisie Windy wysokość jest liczona od gruntu modelu. W tym ćwiczeniu wspólnym punktem odniesienia jest poziom morza. Zanim porównasz liczby, sprawdź, skąd liczy się każdą z nich.",
      "Choose Cloud base. Windy describes this as height above the model terrain. This exercise uses a shared sea-level reference. Check the reference level before carrying a reading across."
    ],
    "AGL oznacza wysokość nad gruntem, MSL nad średnim poziomem morza. Przed obliczeniem sprowadź wysokości do wspólnego zera i jednostki.": [
      "AGL oznacza wysokość nad gruntem, MSL to średni poziom morza. Przed obliczeniem wyraź obie wysokości w tych samych jednostkach i względem tego samego poziomu.",
      "AGL means above ground level. MSL stands for mean sea level. Before calculating, put both heights in the same units and use a common reference level."
    ]
  },
  "src/warstwy/guided.js": {
    "W dolnej warstwie jest 360 m, w górnej 660 m. Razem 1020 m chmury. Pomiędzy nimi jest ": [
      "Dolna warstwa ma 360 m grubości, górna 660 m. Razem to 1020 m chmury. Pomiędzy nimi jest",
      "The lower layer is 360 m thick and the upper layer is 660 m thick. That gives 1020 m of cloud. Between the layers there is"
    ]
  },
  "weather-preview/learning/catalog.mjs": {
    "Zbuduj prosty szkoleniowy raport. Zobacz różnicę między podstawą najniższej chmury a pułapem, a potem przejdź do czasu w TAF.": [
      "Zbuduj ćwiczebny METAR. Porównaj najniższą podstawę z pułapem według SERA, potem odczytaj czas w TAF. Kody lotnisk służą tu nauce. Warstwy są umowne i nie odwzorowują lokalnych zasad raportowania.",
      "Build a practice METAR. Compare the lowest base with the ceiling under SERA, then read the times in a TAF. Aerodrome codes are for practice. The invented layers do not reproduce local reporting procedures."
    ],
    "BKN tworzy pułap. W SCT020 BKN060 pułap wynosił 6000 ft; po zmianie na BKN020 wynosi 2000 ft.": [
      "W tym przykładzie pułap wyznacza najniższa warstwa BKN. W SCT020 BKN060 jest to 6000 ft. Po zmianie na BKN020 pułap spada do 2000 ft.",
      "In this example the lowest BKN layer sets the ceiling. With SCT020 BKN060 it is 6000 ft. Changing the lower layer to BKN020 brings the ceiling down to 2000 ft."
    ],
    "W tym raporcie najniższą warstwą tworzącą pułap jest BKN050: 5000 ft AGL. Niższe FEW i SCT nie tworzą ceiling.": [
      "W tej depeszy pułap wyznacza BKN050, czyli 5000 ft AGL. Niższe warstwy FEW i SCT zasłaniają za mało nieba, by wyznaczyć pułap.",
      "Here BKN050 sets the ceiling at 5000 ft AGL. The lower FEW and SCT layers cover too little sky to set the ceiling."
    ],
    "Nierówne nagrzewanie może wywoływać prądy konwekcyjne. Wilgotność decyduje, czy część takiego unoszenia stanie się widoczna jako chmura.": [
      "Nierówne nagrzewanie może wywołać prądy konwekcyjne. Wznoszące się powietrze może stać się widoczne jako chmura, jeśli ochłodzi się do nasycenia.",
      "Uneven heating can drive convection. If the rising air cools to saturation, cloud may form and reveal the updraught."
    ]
  },
  "weather-preview/learning/transfer-cases.mjs": {
    "Najniższa podstawa to 1500 ft AGL, lecz pułap tworzy BKN060 na 6000 ft. FEW nie tworzy ceiling. O 15 UTC wygasa okno TEMPO 13–15; pozostaje wcześniejsza baza. Od 16 UTC FM wprowadza SCT030. To odczyt prognozy, nie późniejszy pomiar nieba.": [
      "Najniższa podstawa jest na 1500 ft AGL. Pułap wyznacza BKN060 na 6000 ft. FEW zasłania za mało nieba. O 15 UTC kończy się okno TEMPO 13–15. Do zmiany nadal obowiązują wcześniejsze warunki przeważające. Od 16 UTC FM wprowadza SCT030. Czytamy prognozę.",
      "The lowest base is at 1500 ft AGL. BKN060 sets the ceiling at 6000 ft. FEW covers too little sky. At 15 UTC the TEMPO window of 13–15 ends. The earlier prevailing conditions still apply. From 16 UTC the FM group introduces SCT030. These are forecast conditions."
    ],
    "OVC035 ma podstawę i tworzy pułap na 3500 ft AGL. O 17 obowiązuje FM z SCT030 bez TEMPO; brak warstwy tworzącej pułap w tej grupie nie oznacza 0 ft. O 18 kończy się ważność TAF, nie „zaczyna się bezchmurne niebo”. METAR zakończony na OVC nie wyklucza chmur wyżej.": [
      "OVC035 podaje najniższą podstawę i wyznacza pułap na 3500 ft AGL. O 17 UTC w TAF obowiązuje grupa FM z SCT030. Brak podanej warstwy pułapu nie oznacza 0 ft. O 18 UTC kończy się ważność tej prognozy. Nie wiemy, jakie będzie wtedy niebo. W METAR nad warstwą OVC mogą być jeszcze inne chmury.",
      "OVC035 gives the lowest base and sets the ceiling at 3500 ft AGL. At 17 UTC the FM group with SCT030 applies. No ceiling layer in that group does not mean 0 ft. At 18 UTC the forecast expires. It tells us nothing beyond that time. In the METAR there could be more clouds above OVC."
    ],
    "Dwie niezależne próby wymuszonego uniesienia bez mieszania. Do rachunku użyj LCL ≈ 125 × (T − Td) m; tempo chłodzenia porcji: 9,8°C/km przed LCL i umowne 6°C/km powyżej. Liczby opisują model szkoleniowy, nie prognozę.": [
      "Dwie próby wymuszonego unoszenia bez mieszania z otoczeniem. Oszacuj LCL ≈ 125 × (T − Td) m. Porcja ochładza się o 9,8°C/km do LCL i umownie o 6°C/km powyżej. Punkt rosy na ekranie jest zaokrąglony, więc wynik może się różnić od obliczeń modelu o kilka metrów.",
      "Two trials with forced ascent and no mixing. Estimate LCL ≈ 125 × (T − Td) m. The parcel cools at 9.8 °C/km up to the LCL and at an assumed 6 °C/km above it. The displayed dew point is rounded, so your estimate may differ from the model by a few metres."
    ],
    "LCL wynosi około 847 m. Na 600 m porcja jest jeszcze nienasycona i ma około 14,1°C; na 1200 m jest nasycona i ma około 9,6°C. Chłodzenie trwa także powyżej LCL. Nie wyliczamy opadu ani wierzchołka chmury.": [
      "Z widocznych liczb otrzymasz około 850 m. Model liczy przed zaokrągleniem punktu rosy i podaje LCL około 847 m. Na 600 m porcja jest nienasycona i ma około 14,1°C. Na 1200 m jest nasycona i ma około 9,6°C. Powyżej LCL nadal się ochładza. Nie znamy wierzchołka chmury ani opadu.",
      "The figures on screen give about 850 m. The model uses the unrounded dew point and gives an LCL of about 847 m. At 600 m the parcel is unsaturated at about 14.1 °C. At 1200 m it is saturated at about 9.6 °C. Cooling continues above the LCL. We cannot infer the cloud top or precipitation."
    ],
    "LCL to około 2433 m: próba A jest poniżej, a B powyżej progu. Temperatura porcji wynosi odpowiednio około 12,4°C i 4,0°C. Sama duża wysokość nie wystarcza do nasycenia; jego początek nie rozstrzyga o opadzie ani wierzchołku chmury.": [
      "Z widocznych liczb otrzymasz około 2438 m. Model przed zaokrągleniem punktu rosy daje LCL około 2433 m. W próbie A porcja jest poniżej tego poziomu i ma około 12,4°C. W próbie B jest powyżej i ma około 4,0°C. Samo nasycenie nie przesądza o opadzie ani wierzchołku chmury.",
      "The figures on screen give about 2438 m. Using the unrounded dew point, the model gives an LCL of about 2433 m. In trial A the parcel is below it at about 12.4 °C. In trial B it is above it at about 4.0 °C. Saturation alone tells us neither the cloud top nor whether precipitation will fall."
    ],
    "Potrzeba około 3,61°C ochłodzenia. Po spadku o 2°C końcowe T to 20°C, a RH około 90,5%; po spadku o 5°C T to 17°C i model osiąga nasycenie. RH może rosnąć bez dodawania pary. Nie rozstrzygamy, czy w rzeczywistości powstanie mgła, czy rosa.": [
      "Przy zaokrąglonym punkcie rosy różnica wynosi 3,6°C. Z dokładniejszych danych modelu wychodzi około 3,61°C. Po ochłodzeniu o 2°C temperatura T spada do 20°C, a RH rośnie do około 90,5%. Po ochłodzeniu o 5°C temperatura T wynosi 17°C i porcja jest nasycona. Nie wiemy, czy powstanie mgła lub rosa.",
      "With the displayed dew point the gap is 3.6 °C. The model uses more digits and gives about 3.61 °C. After 2 °C of cooling, T is 20 °C and RH rises to about 90.5%. After 5 °C of cooling, T is 17 °C and the parcel is saturated. We cannot tell whether fog or dew will form."
    ],
    "Próg to około 11,22°C ochłodzenia, poza zakresem 10°C. Ani 5°C, ani 9°C nie wystarcza. Po spadku o 9°C temperatura wynosi 17°C, a RH około 86,8%: wzrosła, ale nie osiągnęła 100%. Brak nasycenia tej porcji nie jest prognozą widzialności.": [
      "Potrzeba około 11,22°C ochłodzenia. Model liczy przed zaokrągleniem punktu rosy. To więcej niż dostępne 10°C. Nie wystarczy więc ani 5°C, ani 9°C. Po ochłodzeniu o 9°C temperatura wynosi 17°C, a RH rośnie do około 86,8%. To wciąż mniej niż 100%. Nie wyznaczamy z tego widzialności.",
      "The model uses the unrounded dew point and needs about 11.22 °C of cooling. This exceeds the available 10 °C. Neither 5 °C nor 9 °C is enough. After 9 °C of cooling the temperature is 17 °C and RH has risen to about 86.8%, still below 100%. This tells us no exact visibility."
    ],
    "LCL≈458 m, więc na 880 m porcja jest nasycona. Ma około 17,0°C, a otoczenie 20,5°C: pozostaje chłodniejsza mimo kondensacji. Unoszenie wymusza front. Stabilne otoczenie nie wyklucza chmury przy wymuszeniu; nie przewidujemy burzy.": [
      "Z zaokrąglonego punktu rosy otrzymasz około 463 m. Model daje LCL około 458 m, więc na 880 m porcja jest nasycona. Ma około 17,0°C, a otoczenie 20,5°C. Choć porcja jest chłodniejsza, front wymusza jej unoszenie i chmura może powstać. To za mało, by przewidzieć burzę.",
      "The rounded dew point gives about 463 m. The model gives an LCL of about 458 m, so the parcel is saturated at 880 m. It is at about 17.0 °C and the surrounding air at 20.5 °C. The front forces the cooler parcel up, allowing cloud to form. This alone cannot predict a thunderstorm."
    ],
    "LCL≈2655 m przekracza zakres 2200 m. Na 1980 m porcja ma około 4,6°C, otoczenie 6,2°C; porcja jest chłodniejsza. Gradient otoczenia 9°C/km nie gwarantuje cieplejszej suchej porcji. Ruch nadal wymusza zbocze; nie diagnozujemy naturalnej głębokiej konwekcji.": [
      "Z zaokrąglonego punktu rosy otrzymasz około 2650 m. W modelu LCL to około 2655 m, powyżej zakresu 2200 m. Na 1980 m porcja ma około 4,6°C, a otoczenie 6,2°C. Nawet przy spadku temperatury otoczenia o 9°C/km suchsza porcja jest chłodniejsza. Unoszenie wymusza zbocze.",
      "The rounded dew point gives about 2650 m. The model gives an LCL of about 2655 m, beyond the limit of 2200 m. At 1980 m the parcel is at about 4.6 °C and the surrounding air at 6.2 °C. Even with an environmental lapse rate of 9 °C/km the drier parcel is cooler. The slope forces the ascent."
    ],
    "FEW015 podaje podstawę 15 setek stóp nad lotniskiem.": [
      "W FEW015 podstawa to 15 × 100 ft, czyli 1500 ft nad lotniskiem.",
      "In FEW015, multiply 15 × 100 ft to get a base 1500 ft above the aerodrome."
    ],
    "035 oznacza 35 setek stóp.": [
      "Grupa 035 oznacza 35 × 100 ft, czyli 3500 ft.",
      "The digits 035 mean 35 × 100 ft, giving 3500 ft."
    ],
    "MSL oznacza wysokość względem średniego poziomu morza, a AGL względem lokalnego gruntu. Rozpatruj stały poziom geometryczny, nie powierzchnię stałego ciśnienia.": [
      "MSL to średni poziom morza, a AGL oznacza wysokość nad miejscowym gruntem. W zadaniu porównujesz teren ze stałym poziomem geometrycznym. Ciśnienie nie wchodzi do tego rachunku.",
      "MSL stands for mean sea level. AGL means above local ground level. Compare the terrain with a fixed altitude. This calculation does not use pressure."
    ]
  },
  "weather-preview/learning/Scenes.jsx": {
    "Możliwy rozwój: dominuje unoszenie": [
      "Rozwój komórki · przeważa prąd wstępujący",
      "Developing stage · the updraught dominates"
    ],
    "Stadium dojrzałe: unoszenie i opadanie": [
      "Stadium dojrzałe · prąd wstępujący i zstępujący",
      "Mature stage · updraught and downdraught"
    ],
    "Zanik: dominuje opadanie": [
      "Zanik komórki · przeważa prąd zstępujący",
      "Dissipating stage · the downdraught dominates"
    ],
    "Napływająca woda": [
      "Woda w strumieniu powietrza",
      "Water in the airflow"
    ],
    "Widoczny symbol osadu na krawędzi.": [
      "Symbol na krawędzi natarcia pokazuje lód.",
      "A symbol shows ice on the leading edge."
    ],
    "Ten wariant nie spełnia warunków pokazanego mechanizmu akrecji.": [
      "W tej próbie brakuje warunków do narastania lodu w pokazany sposób.",
      "The conditions needed for ice to build up in this way are missing."
    ],
    "Brak akrecji z kropli w tej próbie.": [
      "W tej próbie krople nie osadzają się jako lód.",
      "No ice builds up from droplets in this trial."
    ]
  },
  "weather-preview/learning/storm-model.mjs": {
    "Daj tej samej porcji mocniejszy impuls": [
      "Unieś tę samą porcję wyżej",
      "Lift the same parcel higher"
    ]
  },
  "src/components/FieldPractice.jsx": {
    "Wiatr z wklejonej depeszy": [
      "Wiatr z depeszy",
      "Wind from the report"
    ],
    "Wiatr pochodzi z wklejonej depeszy. Ustaw geograficzny kierunek drogi startowej, żeby obliczyć składową boczną oraz czołową lub tylną. Nie są to dopuszczalne limity dla samolotu.": [
      "Ustaw kierunek geograficzny drogi startowej. Z wiatru podanego w depeszy wyliczymy składową boczną oraz czołową lub tylną. Limity zależą od konkretnego samolotu.",
      "Set the true runway heading to see the crosswind and headwind or tailwind components of the reported wind. Limits vary by aircraft."
    ],
    "Poniżej odczyt pomiaru. Ewentualny trend pokazujemy osobno i nie podmieniamy nim obserwacji.": [
      "Poniżej znajdziesz opis obserwacji. Jeżeli depesza zawiera prognozę zmian, pokazujemy ją osobno.",
      "The conditions below are observations. If the report includes a trend forecast, you’ll see it separately."
    ],
    "Rozpoznano TAF · prognoza, nie obserwacja": [
      "TAF · prognoza dla lotniska",
      "TAF · aerodrome forecast"
    ],
    "Dane wymyślone do ćwiczeń, nie opisują obecnej pogody.": [
      "Przykład fikcyjny. Do sprawdzenia aktualnej pogody potrzebujesz bieżącej depeszy.",
      "Fictional example. Use a current report or forecast to check the actual weather."
    ],
    "Rozczytaj METAR i TAF": [
      "Odczytaj METAR i TAF",
      "Decode METAR and TAF"
    ],
    "Rozczytaj depeszę": [
      "Odczytaj depeszę",
      "Decode a report"
    ]
  },
  "src/lib/taf-reader.js": {
    "Baza prognozy": [
      "Początkowe warunki",
      "Initial conditions"
    ],
    "Warunki przewidywane na początek okresu ważności. To prognoza, nie pomiar wykonany przy wydaniu raportu.": [
      "To warunki przewidywane na początek okresu ważności prognozy. Czas wydania depeszy może być wcześniejszy.",
      "These conditions are forecast for the start of the validity period. The forecast may have been issued earlier."
    ],
    "Nowa baza · FM": [
      "Nowe warunki · FM",
      "New prevailing conditions · FM"
    ],
    "Od wskazanej chwili zaczyna się nowy zestaw warunków bazowych. FM zastępuje poprzednią bazę; brakującej wartości nie dopisujemy z wcześniejszej grupy.": [
      "Od podanej chwili obowiązuje nowy zestaw warunków. Grupa FM zastępuje poprzednią prognozę podstawową. Czytnik nie dopisuje brakujących wartości z wcześniejszych grup.",
      "From the stated time, the FM group replaces the previous prevailing forecast. The reader does not fill in missing values from earlier groups."
    ],
    "Stopniowa zmiana · BECMG": [
      "Okno zmiany · BECMG",
      "Change window · BECMG"
    ],
    "Zmiana nastąpi w podanym przedziale, niekoniecznie na jego początku. Po jego końcu zmienione elementy należą do bazy. Niewymienione elementy pozostają z tła prognozy.": [
      "Zmiana jest przewidywana w podanym przedziale. Jej tempo może być nierówne. Do końca przedziału wymienione warunki mają się ustalić. Pozostałe odczytaj z prognozy podstawowej.",
      "The change is expected during this interval and may be uneven. The new conditions should be established by the end of the interval. Use the prevailing forecast for any elements omitted here."
    ],
    "Krótkie epizody w podanym oknie: każdy krótszy niż godzina, łącznie krócej niż połowa okna. Nie zastępują na stałe bazy. Niewymienione elementy pozostają z tła prognozy.": [
      "W europejskiej prognozie TAF każdy epizod trwa krócej niż godzinę, a razem zajmują mniej niż połowę podanego przedziału. Poza nimi obowiązuje prognoza podstawowa.",
      "In a European TAF, each episode lasts less than an hour. Together they occupy less than half the stated period. The prevailing forecast applies between episodes."
    ],
    "Osobny wariant z zakodowanym prawdopodobieństwem 30% lub 40%. Procent nie opisuje części czasu. Nie zastępuje prognozy bazowej.": [
      "PROB30 i PROB40 podają szansę wystąpienia opisanych warunków w tym okresie. Liczba wyraża procent prawdopodobieństwa. Nie wynika z niej czas trwania zjawiska.",
      "PROB30 and PROB40 give the chance of these conditions occurring within the period. The number is a percentage probability. It tells you nothing about duration."
    ]
  },
  "pages-proby/teren/routes.js": {
    "Ponad latarnią widać rzędy jasnych wypukłości z szarymi partiami. Tu cieniowanie i budowa ławicy razem przemawiają za Altocumulus.": [
      "Spójrz w górę i trochę w prawo od ulicznej lampy. Widać rzędy jasnych kłębków o szarych spodach. Cieniowanie i układ kłębków razem przemawiają za Altocumulus.",
      "Look above and a little to the right of the street lamp. Rows of bright puffs have grey undersides. The shading and the pattern together suggest Altocumulus."
    ],
    "Drobne jasne ziarna nie mają wyraźnego własnego cienia.": [
      "Drobne białe ziarna nie mają własnego cienia.",
      "The tiny white grains show no shading."
    ],
    "Nad Tallinnem widać gęsty, drobny wzór. Ciemniejsze pasma między ziarnami to głównie tło, nie rozbudowane cienie na spodach.": [
      "Nad Tallinnem widać gęsty wzór z białych ziaren. Ciemniejsze pasma między nimi to tło. Na samych ziarnach nie widać cieniowania.",
      "A dense pattern of white grains covers the sky over Tallinn. The darker bands between them are the background. The grains themselves show no shading."
    ]
  },
  "src/laboratory/photo-clues.js": {
    "Między drobnymi jasnymi elementami prześwituje błękit. Porównaj ich podobne rozmiary i słabe cieniowanie.": [
      "Przez szczeliny widać błękit. Drobne białe ziarna są podobnej wielkości i nie widać na nich cieniowania.",
      "Blue sky shows through the gaps. The tiny white grains are similar in size and show no shading."
    ],
    "Małe kłębki układają się w drobne zmarszczki. Nie widać na nich mocno zacienionych spodów.": [
      "Białe ziarna układają się w zmarszczki. Na samych ziarnach nie widać cieniowania.",
      "The white grains form ripples. There is no shading on the grains themselves."
    ]
  },
  "src/sky-atlas/observations.js": {
    "Porównaj jednolitą warstwę z linią terenu. Gdzie kończy się widoczny krajobraz?": [
      "Porównaj gładki spód warstwy z linią drzew. Czy rozpoznajesz pojedyncze kłęby?",
      "Compare the smooth underside of the layer with the line of trees. Can you pick out individual puffs?"
    ]
  },
  "src/sky-atlas/cechy/onLocation.js": {
    "Odszukaj pojedyncze ziarna bez wyraźnego cienia.": [
      "Odszukaj pojedyncze białe ziarna bez cieniowania.",
      "Find individual white grains with no shading."
    ]
  }
};
