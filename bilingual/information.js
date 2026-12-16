// The same language and data notice is available in the app, the domain
// reader and the accessible HTML documents linked from the App Store.
export function releaseInformation(original, english, web = false) {
  const local = (pl, en) => english ? en : pl;
  const { support, privacy } = original.pages;
  const language = {
    title: local("Język i zapis postępów", "Language and progress"),
    paragraphs: [
      local("Wybierz PL / EN u góry ekranu, a potem Polski, English albo Automatycznie. W trybie automatycznym Chmurnik korzysta z pierwszego obsługiwanego języka urządzenia lub przeglądarki. Gdy nie znajdzie polskiego ani angielskiego, otwiera się po angielsku.",
        "Select PL / EN at the top, then Polski, English or Automatic. Automatic follows the first supported language on your device or in your browser. If neither language is listed, Chmurnik opens in English."),
      local("Po zmianie języka na tym samym urządzeniu w tej samej aplikacji lub przeglądarce zachowasz zdjęcia, wpisy, zakładki i postępy. Zapisz otwarte notatki przed zmianą. Zapis ćwiczeń oznaczonych „w tej sesji” jest tymczasowy. Język nie zmienia jednostek ani zasad odczytu depesz.",
        "When you switch languages in the same app or browser on the same device, you keep your photos, entries, bookmarks and progress. Save open notes before switching. Results marked “this session” are temporary. Language does not change units or how weather reports are interpreted."),
      local("Wpisz „Sc cas” w wyszukiwarce, aby zobaczyć Stratocumulus castellanus. W Atlasie wybierz „Pogoda dla pilotów i żeglarzy”, żeby przećwiczyć odczytywanie danych. To przykłady szkoleniowe. Przed lotem lub rejsem sprawdź oficjalne prognozy i ostrzeżenia.",
        "Search for “Sc cas” to see Stratocumulus castellanus. In the atlas, open “Weather for pilots and sailors” to practise interpreting weather data. These are training examples. Check official forecasts and warnings before a flight or sailing trip."),
    ],
  };
  const saved = {
    title: local("Język i otwarta depesza", "Language and the open report"),
    paragraphs: [
      local("Chmurnik zapamiętuje język lokalnie. Podczas zmiany języka w czytniku tymczasowo zapisuje w pamięci sesji tekst depeszy i miejsce odczytu. Po otwarciu usuwa ten zapis. Nie odtwarza go po upływie 90 sekund. Treść depeszy nie trafia do adresu strony ani na serwer.",
        "Chmurnik stores your language preference locally. When you switch languages in the reader, your report and reading position pass through local session storage. Chmurnik removes this entry on opening and ignores it after 90 seconds. The report stays out of the web address and is never sent to a server."),
      local("Wersje próbne na GitHub Pages mają osobne zapisy. Wpisy i zdjęcia nie przechodzą automatycznie między stroną i aplikacjami.",
        "The previews on GitHub Pages have separate storage. Entries and photos do not sync automatically between the website and the apps."),
    ],
  };
  return {
    ...original,
    updated: (web ? "WWW · " : "") + local("16 grudnia 2026", "16 December 2026"),
    pages: {
      support: { ...support, sections: [language, ...support.sections] },
      privacy: { ...privacy, sections: [saved, ...privacy.sections] },
    },
  };
}
