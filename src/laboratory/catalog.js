export const stations = [
  {
    id: "tecza", title: "Tęcza", question: "Jak wysoko sięga tęcza?",
    action: "Przesuń Słońce za swoimi plecami i śledź łuk nad jeziorem.",
    lessons: ["obserwacja", "procesy"],
  },
  {
    id: "virga", title: "Virga", question: "Gdzie znika deszcz?",
    action: "Zmień czas parowania i sprawdź, czy krople dotrą do ziemi.",
    lessons: ["procesy", "wiatr", "ekspert"],
  },
  {
    id: "opad", title: "Zimowy opad", question: "Co spadnie ze śnieżnej chmury?",
    action: "Poprowadź płatek przez ciepłe i zimne warstwy powietrza.",
    lessons: ["warstwy", "zagrozenia", "fronty"],
  },
  {
    id: "halo", title: "Halo i wieniec", question: "Co otacza Księżyc?",
    action: "Porównaj krąg światła w kryształkach lodu i w kropelkach wody.",
    lessons: ["rodziny", "obserwacja"],
  },
  {
    id: "wysokosc", title: "Balon i klif", question: "Jak wysoko jest balon?",
    action: "Przesuń balon lub klif i odczytaj wysokość na dwa sposoby.",
    lessons: ["warstwy"],
  },
];

export const metarStation = { id: "metar", title: "Stacja METAR", lessons: ["lotnictwo"] };
export const stationFor = id => id === metarStation.id ? metarStation : stations.find(station => station.id === id);
export const stationHref = (station, lesson) => "#/laboratorium/" + station.id
  + (station.lessons.includes(lesson) ? "/" + lesson : "");

// Keep the full menu at the start of a lesson, and offer just one relevant
// experiment alongside a passage. No solution or outcome in the caption.
const chapterStations = {
  "obserwacja/02": "tecza",
  "obserwacja/03": "halo",
  "rodziny/02": "halo",
  "procesy/05": "virga",
  "fronty/02": "opad",
  "wiatr/05": "virga",
  "lotnictwo/01": "metar",
  "warstwy/01": "wysokosc",
  "zagrozenia/02": "opad",
  "ekspert/04": "virga",
};

export function chapterExperiment(lesson, number) {
  if (lesson === "lotnictwo" && number === "03") {
    return { title: "O jedną ósmą", art: "lotnisko", href: "#/laboratorium/metar/pulap" };
  }
  const station = stationFor(chapterStations[lesson + "/" + number]);
  if (!station?.lessons.includes(lesson)) return null;
  return {
    title: station.title,
    art: station === metarStation ? "stacja" : station.id,
    href: stationHref(station, lesson),
  };
}
