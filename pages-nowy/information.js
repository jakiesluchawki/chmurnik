import { applicationInformation as published } from "../src/data/app-information.js";

const { support, privacy } = published.pages;
const cloud = import.meta.env?.MODE === "cloud";
export const applicationInformation = {
  ...published,
  updated: cloud ? "WWW · 16 grudnia 2026" : "WWW · wersja próbna",
  pages: {
    support: {
      title: "Pomoc",
      intro: "Jak wrócić do ćwiczenia, znaleźć chmurę i zachować obserwacje w tej przeglądarce.",
      sections: [
        {
          title: "Od rysunku do zdjęcia",
          paragraphs: [
            "Wybierz wyprawę. Obejrzyj obie chmury, zaznacz szczegół na fotografii, a potem na dwóch innych zdjęciach rozpoznaj rodzaj i cechę. W Notesie znajdziesz pierwsze wyniki i kadry do powtórki.",
            "W Atlasie zacznij od punktów na filcowej planszy. Przełącz widok na zdjęcie, żeby poszukać tych samych szczegółów na prawdziwym niebie. Obrazy w sekcji „Rozpoznanie ze zdjęcia” pokazują przykład. Strona nie uruchamia aparatu ani modelu rozpoznawania.",
          ],
        },
        {
          title: "Szukaj po nazwie lub skrócie",
          paragraphs: [
            "Otwórz lupę u góry strony albo użyj ⌘K na Macu lub Ctrl+K. Wypróbuj „Cu”, „zorza”, „QNH” albo tytuł rozdziału. Strzałkami w górę i w dół wybierzesz wynik, a klawiszem Enter go otworzysz.",
            "Wyszukiwarka obejmuje materiały Chmurnika. Nie przeszukuje treści prywatnych wpisów.",
          ],
        },
        {
          title: "Notes i dziennik",
          paragraphs: cloud ? [
            "Notes zbiera zakładki, wyniki i powtórki. W Dzienniku obserwacji znajdziesz też wpisy i zdjęcia zapisane wcześniej na chmurnik.cloud w tej samej przeglądarce.",
            "Dane nie przechodzą na inne urządzenia. Przed wyczyszczeniem danych witryny wyeksportuj obserwacje. W trybie prywatnym albo przy braku miejsca możesz je utracić.",
          ] : [
            "Notes zbiera zakładki, wyniki i powtórki. Otwórz w nim Dziennik obserwacji, żeby dodać własne zdjęcie lub notatkę. Wersja próbna nie wczytuje ani nie zmienia wpisów wydanego Chmurnika.",
            "Postępy nie przechodzą na inne urządzenia. W trybie prywatnym albo przy braku miejsca możesz je utracić. Przed wyczyszczeniem danych witryny wyeksportuj potrzebne obserwacje w każdej wersji osobno.",
          ],
        },
        ...support.sections.filter(s => ["Kolekcja i kopie", "METAR, TAF, wiatr i Windy"].includes(s.title)),
        {
          title: "Atlas bez internetu",
          paragraphs: [
            cloud
              ? "W przeglądarce obsługującej tryb offline lekcje i ilustracje zapisują się automatycznie. Żeby zachować też cały zestaw 30 fotografii, w Atlasie na liście rodzajów wybierz „Pobierz atlas”. Zaczekaj na napis „Gotowy offline”."
              : "W Atlasie na liście rodzajów wybierz „Pobierz atlas”. Zostaw stronę otwartą do pojawienia się napisu „Gotowy offline”. Potrzebujesz około 44 MB wolnego miejsca i przeglądarki obsługującej zapis offline.",
            "Zewnętrzne źródła i mapy nadal wymagają połączenia. Przeglądarka może usunąć zapisane materiały, jeśli zabraknie miejsca.",
          ],
        },
        ...support.sections.filter(s => s.title === "Zgłoś problem"),
      ],
    },
    privacy: {
      ...privacy,
      sections: [
        {
          title: cloud ? "Chmurnik w przeglądarce" : "Wersja próbna w przeglądarce",
          paragraphs: [
            cloud
              ? "Postępy, zakładki, wpisy i dodane do dziennika zdjęcia są zapisywane lokalnie w tej przeglądarce. Wyczyszczenie danych witryny może je usunąć. Przedtem wyeksportuj obserwacje z dziennika."
              : "Wpisy, postępy, zakładki i pobrane materiały tej wersji mają osobne miejsce w przeglądarce. Wyczyszczenie danych całej witryny może usunąć dane wszystkich wersji pod tym samym adresem witryny.",
            cloud ? "Na stronie rozpoznanie ze zdjęcia to demonstracja. Informacje o modelu i aparacie dotyczą aplikacji Apple."
              : "Na tej stronie rozpoznanie ze zdjęcia to wyłącznie demonstracja na przykładzie. Informacje o modelu i aparacie dotyczą aplikacji Apple. Poniżej znajdziesz wspólne zasady Chmurnika z dnia " + published.updated + ".",
          ],
        },
        ...privacy.sections,
      ],
    },
  },
};
