// Compare visible traits in a single frame, without assuming the camera's field of view.
export const genusSource = id => "https://cloudatlas.wmo.int/en/clouds-genera-" + id + ".html";

const contrasts = {
  "altocumulus|altostratus": "Szukaj granic pojedynczych płatów. Altocumulus często daje się podzielić na kłębki z własnym cieniem. Altostratus przypomina jedną szarawą płachtę, czasem poprzecinaną smugami.",
  "altocumulus|cirrocumulus": "Przyjrzyj się cieniom między kłębkami. Altocumulus często ma ciemniejszy spód. Cirrocumulus przypomina drobne białe ziarna bez własnego cienia. Zoom może zmylić przy ocenie rozmiaru.",
  "altocumulus|cirrostratus": "Altocumulus może tworzyć wiele oddzielnych płatów lub gładką soczewkę o wyraźnym brzegu. Cirrostratus rozpościera się jak przezroczysta zasłona, czasem z halo.",
  "altocumulus|cirrus": "Porównaj fakturę przy brzegu. Altocumulus często ma zaokrąglone płaty z cieniem, a Cirrus przypomina wiązkę włókien lub jedwabistą smugę.",
  "altocumulus|cumulonimbus": "Czy widać jedną potężną wieżę, która u góry rozlewa się na boki? To trop dla Cumulonimbus. Altocumulus może też mieć wieżyczki, ale zwykle jest ich kilka na wspólnej warstwie.",
  "altocumulus|cumulus": "Popatrz pod kopuły. Oddzielny, wyraźnie wypiętrzony kłąb z własną płaską podstawą pasuje do Cumulus. Dla Altocumulus częste są całe ławice drobniejszych płatów.",
  "altocumulus|nimbostratus": "Altocumulus często zachowuje kształty poszczególnych kłębków. Nimbostratus tworzy grubą zasłonę z zatartym spodem. Niskie strzępy pod nią mogą należeć do innej chmury.",
  "altocumulus|stratocumulus": "Stratocumulus często ma masywniejsze wały z ciemnym spodem, Altocumulus drobniejsze płaty. Bez informacji o ogniskowej i położeniu nad horyzontem sama wielkość na zdjęciu nie rozstrzyga.",
  "altocumulus|stratus": "Dla Altocumulus szukaj osobnych kłębków, pasm lub soczewek. Stratus ma zwykle dość równą szarą podstawę, czasem rozpada się na nieregularne strzępy.",

  "altostratus|cirrocumulus": "Cirrocumulus tworzy drobny biały wzór jak zmarszczki na wodzie. W Altostratus pasma zlewają się w rozległą szarą lub niebieskawą warstwę.",
  "altostratus|cirrostratus": "Na fotografii z halo szukaj cienkiego Cirrostratus. Jeśli tarcza Słońca jest rozmyta jak za matową szybą, lepiej pasuje Altostratus. Sam brak halo nie wystarcza.",
  "altostratus|cirrus": "Prześledź pasma aż do ich końców. Cirrus często rozdziela się na osobne smugi z prześwitami błękitu. Altostratus może mieć włókna, ale tworzą część większej zasłony.",
  "altostratus|cumulonimbus": "Szukaj połączenia rozpostartej góry z pionową wieżą Cumulonimbus. Altostratus rozciąga się warstwą. Sam wycinek szarego spodu może nie pokazać tej różnicy.",
  "altostratus|cumulus": "Cumulus zwykle ma kopulastą górę i niemal poziomą podstawę. Altostratus to rozciągła warstwa, przez którą światło może prześwitywać jak przez matowe szkło.",
  "altostratus|nimbostratus": "Jeżeli na zdjęciu przez warstwę prześwituje rozmyta tarcza Słońca, przemawia to za Altostratus. Nimbostratus całkiem ją przesłania. Bez tarczy i informacji o opadzie rozpoznanie bywa niepewne.",
  "altostratus|stratocumulus": "Stratocumulus można zwykle rozłożyć na duże wały i zaokrąglone człony. Altostratus ma bardziej ciągłe tło. Smugi nie muszą oznaczać osobnych kłębów.",
  "altostratus|stratus": "Porównaj zarys tarczy Słońca, jeśli jest na zdjęciu. Za Stratus może zachować ostry brzeg, za Altostratus zwykle wygląda jak za matową szybą. Bez tego szczegółu szary kadr bywa niejednoznaczny.",

  "cirrocumulus|cirrostratus": "W Cirrocumulus da się rozpoznać drobne białe ziarna lub zmarszczki. Cirrostratus wygląda jak przezroczysta zasłona, gładka lub włóknista.",
  "cirrocumulus|cirrus": "Czy wzór składa się z drobnych ziaren, czy z długich nitek? Regularne białe zmarszczki wskazują na Cirrocumulus, jedwabiste włókna na Cirrus.",
  "cirrocumulus|cumulonimbus": "Cirrocumulus to drobna, zwykle regularna faktura bez cienia. W Cumulonimbus wypatruj olbrzymiej wieży lub rozpostartego kowadła połączonego z jej wierzchołkiem.",
  "cirrocumulus|cumulus": "Cumulus ma zwykle wyraźne kopuły i ciemniejszą podstawę. Cirrocumulus to cienki wzór drobnych jasnych elementów bez takiego cieniowania.",
  "cirrocumulus|nimbostratus": "Cirrocumulus zachowuje delikatny, biały wzór. Nimbostratus to gruba szara warstwa z rozmytym spodem, nierzadko ze strzępami niższych chmur.",
  "cirrocumulus|stratocumulus": "Szukaj własnego cienia. Ciemniejsze spody masywnych wałów przemawiają za Stratocumulus. Cirrocumulus przypomina drobne białe fale bez cienia. Wielkość na ekranie zależy od powiększenia.",
  "cirrocumulus|stratus": "Porównaj ciągłość. Cirrocumulus tworzy zauważalny rytm drobnych białych elementów. Stratus częściej przypomina jednolitą szarą pokrywę.",

  "cirrostratus|cirrus": "Cirrus często zostawia błękit między oddzielnymi włóknami. W Cirrostratus włókna mogą być widoczne na tle szerszej, półprzezroczystej zasłony. Sprawdź również obrzeża kadru.",
  "cirrostratus|cumulonimbus": "Cienki Cirrostratus może tworzyć halo na rozległej zasłonie. Włóknista góra Cumulonimbus wyrasta z masywnej wieży. Gdy widać tylko fragment tej góry, potrzebny jest szerszy kadr.",
  "cirrostratus|cumulus": "Cirrostratus przepuszcza światło jak cienka zasłona. Cumulus ma zwykle wypukły, ostro obrysowany wierzchołek i zacieniony spód. Oba rodzaje mogą być widoczne naraz.",
  "cirrostratus|nimbostratus": "Cirrostratus jest przezroczysty i może dać halo. Nimbostratus całkiem zakrywa Słońce, a jego dolną granicę często rozmywa opad.",
  "cirrostratus|stratocumulus": "Cirrostratus tworzy cienką zasłonę. Stratocumulus daje rozpoznawalne wały lub płaty o własnych cieniach. Zwróć uwagę, czy za nimi nie ma jeszcze innej warstwy.",
  "cirrostratus|stratus": "Cirrostratus zwykle ma białawą, przezroczystą strukturę, czasem z halo. Stratus częściej wygląda jak niska szara pokrywa. Fotografię bez punktu odniesienia trudno ocenić po jasności.",

  "cirrus|cumulonimbus": "Włókna mogą należeć do obu rodzajów. W Cumulonimbus poszukaj ich połączenia z potężną wieżą. Samotne, jedwabiste pasma bardziej pasują do Cirrus.",
  "cirrus|cumulus": "Porównaj kontur. W Cirrus krawędź często rozszczepia się na włókna. Cumulus układa się w wypukłe kopuły o wyraźnym obrysie.",
  "cirrus|nimbostratus": "W Cirrus szukaj oddzielnych, delikatnych smug. Nimbostratus tworzy grubą warstwę z rozmytą podstawą. Smugi opadu pod nią to nie to samo co włókna Cirrus.",
  "cirrus|stratocumulus": "Cirrus przypomina jedwabiste nitki lub smugi. W Stratocumulus szukaj masywnych, zaokrąglonych wałów z ciemniejszą częścią.",
  "cirrus|stratus": "Cirrus często daje oddzielne jasne włókna. Stratus to raczej jednolity szary spód albo nieregularne strzępy blisko terenu.",

  "cumulonimbus|cumulus": "Odszukaj szczyt. W Cumulus nawet wysokie kopuły zachowują ostry, kalafiorowaty obrys. W Cumulonimbus góra często się wygładza, staje się włóknista lub rozpłaszcza w kowadło.",
  "cumulonimbus|nimbostratus": "Ciemna podstawa i opad pasują do obu. Wieża z rozpostartym wierzchołkiem przemawia za Cumulonimbus, szeroka warstwa z rozmytym spodem za Nimbostratus. Z samego dołu nie zawsze da się je rozróżnić.",
  "cumulonimbus|stratocumulus": "Stratocumulus rozkłada się w wały i płaty. W Cumulonimbus szukaj wyraźnego rozwoju w pionie, z masywną wieżą i często spłaszczonym szczytem.",
  "cumulonimbus|stratus": "Stratus zwykle ma równą, niską podstawę. Pełny profil Cumulonimbus pokazuje potężną wieżę. Gdy widać tylko ciemny spód, sama barwa nie pozwala wybrać.",
  "cumulus|nimbostratus": "Ostre, osobne kopuły z płaskim spodem są typowe dla Cumulus. Nimbostratus wygląda jak rozległa, gruba zasłona. Niskie strzępy pod nią mogą mylić.",
  "cumulus|stratocumulus": "Sprawdź, co łączy wypukłości. Pojedyncze kopuły z własnymi podstawami pasują do Cumulus. Duże człony połączone w rozległe wały częściej tworzą Stratocumulus.",
  "cumulus|stratus": "Cumulus zwykle wyrasta w wypukłe, ostro obrysowane kopuły. Stratus tworzy raczej jednolitą warstwę. Same postrzępione fragmenty mogą nie wystarczyć do rozpoznania.",
  "nimbostratus|stratocumulus": "Czy widać wyraźne wały i ciemniejsze części poszczególnych kłębów? To trop dla Stratocumulus. W Nimbostratus granice rozległej warstwy często zaciera opad.",
  "nimbostratus|stratus": "Nimbostratus to gruba zasłona, której spód często rozmywa deszcz lub śnieg. Stratus zwykle jest niski i równiejszy, może dawać mżawkę. Bez danych o opadzie niektóre zdjęcia nie wystarczą.",
  "stratocumulus|stratus": "Odszukaj powtarzalne, zaokrąglone człony. Wyraźne wały i płaty pasują do Stratocumulus. W Stratus częściej widać dość równy spód lub nieregularne strzępy.",
};

export function photoContrast(left, right) {
  return contrasts[[left, right].sort().join("|")];
}
