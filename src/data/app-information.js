export const applicationInformation = {
  updated: "14 grudnia 2026",
  publisher: "Mieszko Mahboob",
  supportUrl: "https://github.com/jakiesluchawki/chmurnik/issues",
  supportLabel: "Zgłoś problem na GitHubie",
  pages: {
    support: {
      title: "Pomoc",
      intro:
        "Jak pracować ze zdjęciem, zachować obserwacje i korzystać z atlasu bez internetu.",
      sections: [
        {
          title: "Aparat i biblioteka",
          paragraphs: [
            "Na iPhonie i iPadzie w zakładce Dziś wybierz „Zrób zdjęcie” lub „Zdjęcie z biblioteki”. Na Macu „Wybierz zdjęcie nieba” otwiera okno wyboru pliku. Wybierz jedno zdjęcie do 30 MB. Dostęp do aparatu jest potrzebny tylko do fotografowania.",
            "Po odmowie nadal możesz wybrać zdjęcie z biblioteki. Zgodę na użycie aparatu możesz zmienić w Ustawieniach urządzenia → Aplikacje → CHMURNIK → Aparat. Jeżeli obraz się nie otwiera, sprawdź, czy jest pobrany na urządzenie. Nie usuwaj aplikacji przed wyeksportowaniem kolekcji.",
          ],
        },
        {
          title: "Podpowiedź, nie pewnik",
          paragraphs: [
            "Model analizuje zdjęcie na Twoim urządzeniu, bez wysyłania go do serwera. Może się mylić, szczególnie przy mieszanych chmurach, słabym świetle i szerokim horyzoncie. Wynik jest hipotezą, a nie potwierdzonym rozpoznaniem ani pomiarem pogody.",
            "Dotknij chmury na zdjęciu albo wybierz miniaturę. Przeciągnij ramkę, zmień jej rozmiar za róg lub dwoma palcami. Wybierz „Sprawdź zaznaczony fragment”. Jeśli nie widać całej chmury, sprawdź też szerszy kadr. Może zawierać inne chmury, więc wynik bywa inny.",
            "Podpowiedź porównaj z fotografiami z atlasu. Możesz zapisać obserwację bez nazwy. Własne rozpoznanie dodasz w Moim niebie, osobno od sugestii modelu.",
          ],
        },
        {
          title: "Wyprawy i wyszukiwanie",
          paragraphs: [
            "W zakładce Wyprawy wybierz miejsce i porównaj dwie chmury. Wskaż szczegół na zdjęciu, a potem sprawdź, czy rozpoznasz go na innym niebie. Do swoich odpowiedzi i zakładek wrócisz w Notesie. Znajdziesz go w menu Więcej lub na pasku bocznym.",
            "Wybierz lupę u góry ekranu lub użyj ⌘K na Macu. Wpisz nazwę chmury, skrót lub temat, np. „Cu”, „zorza” albo „QNH”. Wyszukiwarka obejmuje materiały Chmurnika, nie przeszukuje prywatnych wpisów.",
          ],
        },
        {
          title: "Kolekcja i kopie",
          paragraphs: [
            "Moje niebo przechowuje zdjęcia, notatki i rozpoznania na tym urządzeniu. W sekcji Prywatność i kopia użyj Eksportuj kopię. Zachowaj wszystkie części eksportu; Importuj kopię pozwala je odtworzyć.",
            "Pełna kopia zawiera również wpisane miejsca i prywatne notatki. Pocztówka ich nie zawiera. Nie ma konta ani automatycznej synchronizacji między aplikacją a przeglądarką. Usunięcie aplikacji lub danych witryny może usunąć kolekcję.",
          ],
        },
        {
          title: "METAR, TAF, wiatr i Windy",
          paragraphs: [
            "METAR i SPECI opisują obserwację, a TAF jest prognozą. Czytnik rozróżnia te typy, pokazuje grupy raportu i okresy zmian prognozy. Wklejony tekst nie jest raportem pobranym na żywo; zawsze sprawdź oryginał, źródło i aktualność.",
            "Pracownie wiatru i map mają tryb Narzędzie oraz Trening. Odsyłacze do Windy otwierają zewnętrzny serwis. CHMURNIK nie zastępuje oficjalnego briefingu, ostrzeżeń ani ograniczeń statku powietrznego, jachtu i załogi.",
          ],
        },
        {
          title: "Bez internetu",
          paragraphs: [
            "Aplikacje na iPhone’a, iPada i Maca zawierają atlas, lekcje, model i pracownie na urządzeniu. Linki do źródeł i zewnętrznych map wymagają internetu. Zdjęcie przechowywane wyłącznie w iCloud może najpierw wymagać pobrania przez system. Na WWW dostęp offline zależy od wcześniejszego załadowania zasobów i pamięci przeglądarki.",
          ],
        },
        {
          title: "Zgłoś problem",
          paragraphs: [
            "CHMURNIK rozwija Mieszko Mahboob. W zgłoszeniu podaj wersję aplikacji, model urządzenia, wersję systemu i kroki prowadzące do problemu. Na WWW dodaj nazwę przeglądarki i adres strony.",
            "Zgłoszenia na GitHubie są publiczne. Nie dołączaj prywatnych zdjęć, kopii kolekcji, haseł ani danych innych osób. Do samego korzystania z aplikacji nie potrzebujesz konta.",
          ],
        },
      ],
    },
    privacy: {
      title: "Prywatność",
      intro: "Twoje niebo jest Twoje. Bez kont, reklam i śledzenia.",
      sections: [
        {
          title: "Kto i czego dotyczy ta informacja",
          paragraphs: [
            "CHMURNIK jest aplikacją i witryną edukacyjną rozwijaną przez Mieszka Mahbooba. Ta informacja opisuje aplikacje na iPhone’a, iPada i Maca oraz strony chmurnik.cloud i jakiesluchawki.github.io/chmurnik.",
            "Aplikacja nie wysyła zdjęć, notatek, wyników modelu ani postępów do twórcy. Nie zawiera kont, reklam, analityki zachowania ani mechanizmów śledzenia reklamowego.",
          ],
        },
        {
          title: "Co zostaje na urządzeniu",
          paragraphs: [
            "Zapisane obserwacje mogą zawierać zdjęcie, datę, miejsce wpisane ręcznie, notatkę, ulubione, własne rozpoznanie i oddzielną hipotezę modelu. Postępy nauki i preferencje również są lokalne. CHMURNIK nie pobiera lokalizacji GPS i nie używa mikrofonu.",
            "Na iPhonie, iPadzie i Macu kolekcja jest zapisywana w plikach aplikacji, a postępy w jej lokalnej pamięci. Na WWW używamy IndexedDB i localStorage w danej przeglądarce. Dane nie synchronizują się automatycznie między urządzeniami.",
          ],
        },
        {
          title: "Zdjęcia i zgody",
          paragraphs: [
            "Zgodę na użycie aparatu możesz zmienić w ustawieniach urządzenia. Na iPhonie i iPadzie systemowy wybór zdjęcia przekazuje aplikacji tylko wskazany obraz. Nie wymaga dostępu do całej biblioteki ani do aparatu. W starszych wersjach iOS może pytać o dostęp do wybranych zdjęć lub całej biblioteki. Odmowa nie blokuje atlasu, lekcji ani pracowni.",
            "Na Macu wybierasz pojedynczy plik w systemowym oknie. Aplikacja przygotowuje lokalną kopię do analizy. Rozpoznawanie wykorzystuje model na urządzeniu. Zdjęcie nie trafia do zewnętrznej usługi AI ani do treningu modelu. W kopiach zdjęć zapisanych w kolekcji i na pocztówkach usuwamy źródłowe metadane EXIF i GPS. Plik może zachować techniczne informacje o rozmiarze i kolorze obrazu. Nie modyfikujemy oryginału w Twojej bibliotece ani wskazanego pliku.",
          ],
        },
        {
          title: "Eksport, udostępnianie i kopie systemowe",
          paragraphs: [
            "Dane opuszczają aplikację, gdy samodzielnie wyeksportujesz kopię lub udostępnisz pocztówkę do wybranej aplikacji bądź usługi. Pełny eksport obejmuje zdjęcia, miejsca i notatki. Pocztówka zawiera wybrany kadr, datę i opis rozpoznania, ale nie prywatną notatkę ani miejsce.",
            "Systemowe kopie urządzenia mogą obejmować dane aplikacji, zależnie od ustawień urządzenia, iCloud lub Time Machine. Pliki wyeksportowane do innych usług podlegają ich zasadom. CHMURNIK nie kontroluje tych kopii i nie usuwa ich zdalnie.",
          ],
        },
        {
          title: "Przechowywanie i usuwanie",
          paragraphs: [
            "Wpis można usunąć w Moje niebo → szczegóły obserwacji → Usuń obserwację. Usunięcie usuwa bieżący wpis i jego zdjęcie z kolekcji. Lokalna poprzednia wersja indeksu lub zachowana kopia dawnego dziennika może nadal zawierać dane odzyskiwania.",
            "Aby usunąć również lokalne kopie odzyskiwania i pliki tymczasowe, usuń aplikację wraz z jej danymi w ustawieniach iOS (nie wybieraj samego odinstalowania z zachowaniem dokumentów). Na WWW usuń dane tej witryny w przeglądarce. Najpierw wyeksportuj wszystko, co chcesz zachować.",
            "Na Macu samo przeniesienie aplikacji do Kosza nie usuwa jej kontenera danych. Po wykonaniu eksportu zamknij aplikację; usunięcie wszystkich jej danych wymaga również usunięcia kontenera cloud.chmurnik.app z Biblioteka/Containers użytkownika. Nie usuwaj kontenerów innych aplikacji.",
            "Oryginały w bibliotece Zdjęcia, wcześniej wyeksportowane pliki i kopie systemowe usuwa się osobno w odpowiedniej aplikacji lub ustawieniach. Nie mamy dostępu do Twojej lokalnej kolekcji ani możliwości jej odzyskania z serwera.",
          ],
        },
        {
          title: "Witryna i linki zewnętrzne",
          paragraphs: [
            "Odwiedzając WWW, łączysz się z hostingiem GitHub Pages lub cyber_Folks. Hosting może przetwarzać techniczne dane połączenia, takie jak adres IP i żądany zasób, w celu udostępnienia oraz zabezpieczenia strony. CHMURNIK nie dodaje reklamowych ciasteczek ani zewnętrznej analityki.",
            "Linki do źródeł, Windy i GitHuba otwierasz świadomie. Te serwisy stosują własne zasady prywatności. Dane przetwarzane przez Apple w App Store, TestFlight i funkcjach systemowych podlegają zasadom Apple.",
          ],
        },
        {
          title: "Kontakt i zmiany",
          paragraphs: [
            "Pytania o prywatność i problemy techniczne możesz zgłosić przez stronę Pomoc. Nie wysyłaj całej kolekcji ani prywatnych danych w publicznym zgłoszeniu. Treść, którą samodzielnie opublikujesz na GitHubie, jest przetwarzana zgodnie z zasadami tego serwisu.",
            "Jeśli sposób działania aplikacji się zmieni, zaktualizujemy tę informację. Data u góry pozwala sprawdzić jej wersję.",
          ],
        },
      ],
    },
  },
};
