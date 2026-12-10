import { getTaxonomyTerm } from "../data/encyclopedia.js";
import { shuffle } from "../lib/recognition.js";

// The polar lights are an emission, not a genus in the cloud index.
const learnIce = "https://cloudatlas.wmo.int/en/";
export const nightScenes = [
  {
    key: "nlc", title: "Obłoki srebrzyste",
    view: "Srebrnobłękitne zmarszczki nad ciemnymi chmurami i jasną linią horyzontu.",
    time: "Letni zmierzch · północne niebo",
    why: "Na brzegu jeziora zapada noc. Około 80–85 km nad ziemią Słońce wciąż oświetla maleńkie kryształki lodu. Rozpraszają jego światło i dlatego widzisz te jasne fale.",
    field: "W Polsce wypatruj ich od połowy maja do połowy sierpnia, nisko nad północnym horyzontem. Dobrze widać je zwykle przy Słońcu 6–16° pod horyzontem. To wskazówka, nie gwarancja.",
    mistake: "Po zachodzie zwykły Cirrus też może być jasny. Poczekaj, aż niebo pociemnieje. Czy srebrzyste włókna nadal są jaśniejsze od tła?",
    clues: [
      { title: "Jasne fale", x: 194, y: 80, line: "M105 110 Q152 118 216 103 T280 104",
        text: "Poprowadź wzrokiem jedną srebrną falę. Drobne zmarszczki przecinają dłuższe pasma." },
      { title: "Ciemna chmura", x: 98, y: 138, line: "M47 161 Q65 153 89 161",
        text: "Mały szary strzęp jest już w cieniu Ziemi. Ciemna sylwetka na jaśniejszym tle nie jest obłokiem srebrzystym." },
    ],
    photo: getTaxonomyTerm("noctilucent").image, place: "Laboe, Niemcy",
    description: "Jasne, drobno pofalowane pasma na ciemnoniebieskim niebie. Przy horyzoncie wąski pomarańczowy pas.",
    evidence: "Srebrne fale jaśniejsze od nieba o zmierzchu",
    transfer: "Jasna siatka nad wodą sięga tu niemal górnego brzegu zdjęcia. Szukaj drobnych fal w samym niebie, nie w jego odbiciu.",
    sources: [["WMO: wygląd", learnIce + "noctilucent-clouds-appearance-a.html"],
      ["WMO: pora obserwacji", learnIce + "explanatory-remarks-noctilucent-clouds.html"],
      ["NASA: lód w mezosferze", "https://science.nasa.gov/earth/earth-observatory/polar-mesospheric-clouds-south-pacific-ocean-80217/"]],
  },
  {
    key: "aurora", title: "Zorza polarna",
    view: "Zielony łuk z pionowymi promieniami na tle ciemnego, gwiaździstego nieba.",
    time: "Ciemna noc · wysokie szerokości geograficzne",
    why: "To nie jest chmura. Gdy rozpędzone cząstki zderzają się z atomami i cząsteczkami wysoko w atmosferze, przekazują im energię. Te oddają ją w postaci światła.",
    field: "Poszukaj ciemnego miejsca z odsłoniętym horyzontem. Zorza może być nieruchomym łukiem, rozlanym blaskiem albo falującą kurtyną. Obserwuj, jak zmienia się jej kształt.",
    mistake: "Sam zielony kolor nie wystarczy. Na zdjęciu łuna nad miastem też może mieć barwę. Sprawdź, czy blask układa się w łuki i promienie.",
    clues: [
      { title: "Dolna krawędź", x: 106, y: 112, line: "M12 101 Q44 84 94 105 T184 114 Q207 100 226 91",
        text: "Spójrz na wygiętą dolną krawędź. Zieleń często pochodzi od wzbudzonych atomów tlenu na wysokości około 100–200 km." },
      { title: "Promienie", x: 233, y: 61, line: "M215 96 L225 47 M229 84 L239 34 M246 78 L255 36",
        text: "Wstęga ma delikatne pionowe smugi. Czerwień wyżej też może pochodzić od tlenu. Kolor nie jest wysokościomierzem." },
    ],
    photo: { file: "jonatan-pie", author: "Jonatan Pie", license: "CC0 1.0", width: 1280, height: 854,
      page: "https://commons.wikimedia.org/wiki/File:Reflecting_the_sky_(Unsplash).jpg",
      alt: "Zorza nad wzgórzami Islandii i jej odbicie w wodzie" },
    place: "Þórsmörk, Islandia",
    description: "Nad ciemnymi wzgórzami widać rozległy zielony łuk. Nieco wyżej prześwitują gwiazdy. Po lewej pomarańczowy blask.",
    evidence: "Rozlany łuk na tle gwiazd ponad grzbietem",
    transfer: "Zamiast wyraźnej kurtyny widać niski, szeroki łuk. Po lewej jest też inny blask. Jedno zdjęcie nie pokazuje ruchu ani siły zaburzeń.",
    sources: [["NASA: światło zorzy", "https://science.nasa.gov/sun/auroras/"]],
  },
  {
    key: "nacre", title: "Chmury perłowe",
    view: "Pastelowe barwy układają się w gładki, soczewkowaty płat nad ciemnymi, niskimi strzępami.",
    time: "Zimowy zmierzch · w pobliżu bieguna",
    why: "To lodowe chmury polarnej stratosfery, zwykle około 20–30 km nad ziemią. Światło słoneczne ugina się na drobnych, podobnej wielkości kryształkach. Fale nakładają się i pojawiają się barwy masy perłowej.",
    field: "Najlepszy moment to zmierzch lub świt, gdy Słońce znajduje się kilka stopni pod horyzontem. Niższe chmury mogą być już szare, gdy wysoko nadal widać kolory.",
    mistake: "Barwy na brzegu zwykłej chmury też są możliwe. Spójrz, jak rozległy jest kolor, i uwzględnij miejsce, porę roku oraz oświetlenie. Ze zdjęcia nie zmierzysz wysokości.",
    clues: [
      { title: "Pastelowe pasma", x: 125, y: 82, line: "M45 92 Q148 41 259 77",
        text: "Barwa zajmuje dużą część płata, a nie tylko jego obrzeże. Kształt może przypominać soczewkę." },
      { title: "Cień poniżej", x: 171, y: 142, line: "M137 163 Q161 155 201 161",
        text: "Na tle pomarańczowego nieba widać ciemniejszy pas. Światło Słońca przestało już docierać do niższych chmur." },
    ],
    photo: getTaxonomyTerm("nacreous").image, place: "McMurdo, Antarktyda",
    description: "Nad ciemnym wzgórzem szerokie gładkie pasma. W ich wnętrzu widać delikatne odcienie różu, błękitu i złota.",
    evidence: "Pastelowe kolory wewnątrz gładkich płatów",
    transfer: "Widać kilka długich płatów, a nie jedną soczewkę. Ich barwy subtelnie przechodzą jedna w drugą. To iryzacja.",
    sources: [["WMO: chmury perłowe", learnIce + "nacreous-clouds.html"],
      ["WMO: górna atmosfera", "https://cloudatlas.wmo.int/upper-atmospheric-clouds.html"]],
  },
];

export const dusk = {
  key: "dusk", name: "Chmury o zmierzchu",
  view: "Ciemne pasma zwykłych chmur odcinają się od jasnego nieba nad horyzontem.",
};

export function eveningRound(random = Math.random) {
  return shuffle(nightScenes, random).map(scene => ({
    scene, names: shuffle(nightScenes, random), evidence: shuffle(nightScenes, random),
  }));
}
