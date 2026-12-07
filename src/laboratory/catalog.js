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
