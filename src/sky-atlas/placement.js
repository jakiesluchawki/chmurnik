// The same five skills and scoring scale as the original entry survey.
// Illustrations are examples, not evidence for judging angular size on screen.
export const illustratedPlacement = [
  {
    id: "visual",
    prompt: "Co odróżnia te ławice chmur?",
    pair: [["cc", "Białe ziarenka w cienkich rzędach"], ["ac", "Jasne kłębki z szarym spodem"]],
    answers: [
      { label: "Powierzchnia całej ławicy", score: 0 },
      { label: "Rozmiar i cień kłębków", score: 2 },
      { label: "Położenie na niebie", score: 0 },
    ],
  },
  {
    id: "codes",
    prompt: "W depeszy METAR widzisz BKN018. Jaką część nieba zajmuje ta warstwa?",
    answers: [
      { label: "Od 5 do 7 ósmych", score: 2 },
      { label: "Od 3 do 4 ósmych", score: 0 },
      { label: "Całe niebo", score: 0 },
    ],
  },
  {
    id: "height",
    prompt: "Patrzysz na mapę wiatru na poziomie 850 hPa. Co jest takie samo w każdym punkcie tej powierzchni?",
    answers: [
      { label: "Wysokość nad poziomem morza", score: 0 },
      { label: "Wysokość nad powierzchnią ziemi", score: 0 },
      { label: "Ciśnienie atmosferyczne", score: 2 },
    ],
  },
  {
    id: "taxonomy",
    prompt: "Co odróżnia Cumulus congestus od Cumulonimbus calvus?",
    pair: [["congestus", "Wysoka wieża z małymi wypukłościami"], ["calvus", "Wieża z wygładzoną górą"]],
    answers: [
      { label: "Odcień szarości podstawy", score: 0 },
      { label: "Ostrość zarysu szczytu", score: 2 },
      { label: "Opad pod chmurą", score: 0 },
    ],
  },
  {
    id: "uncertainty",
    prompt: "Dwie osoby inaczej nazwały tę samą chmurę. Co warto porównać?",
    answers: [
      { label: "Widoczne cechy, miejsce i czas obserwacji", score: 2 },
      { label: "Temperaturę i ciśnienie z obu miejsc obserwacji", score: 0 },
      { label: "Prognozy zachmurzenia z dwóch różnych modeli", score: 0 },
    ],
  },
];
