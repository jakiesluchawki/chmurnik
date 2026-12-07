export const notebook = {
  wysokosc: {
    heading: "Dwa punkty odniesienia",
    explanation: "MSL to średni poziom morza. AGL oznacza wysokość nad miejscowym gruntem. Czujnik pod balonem wyznacza linię ciśnienia. Prześledź ją w prawo do miejsca pomiaru nad klifem.",
    rule: "Od wysokości linii nad poziomem morza odejmij wysokość terenu nad morzem. Gdy linia przecina grunt, kolor na mapie nie opisuje swobodnego powietrza nad tym miejscem.",
    example: "Dla 850 hPa przyjmujemy około 1460 m n.p.m. Nad brzegiem na 300 m n.p.m. pozostaje 1160 m. Podnieś brzeg o 100 m, a odległość zmaleje o 100 m.",
    limits: "Wysokości pochodzą z atmosfery standardowej, zaokrąglone do 10 m. W przyrodzie ta sama wartość ciśnienia wypada na różnych wysokościach zależnie od pogody, miejsca i czasu. Linia jest tu pozioma, a balon i klif nie zachowują rzeczywistych proporcji. To schemat, nie pomiar ani prognoza.",
    sources: [
      ["NWS · Atmosfera standardowa (PDF)", "https://www.weather.gov/media/zhu/ZHU_Training_Page/Met_Tutorials/Meteorological_Techniques.pdf#page=108"],
      ["NWS · Mapy stałego ciśnienia (PDF)", "https://www.weather.gov/media/zhu/ZHU_Training_Page/Met_Tutorials/AF-Trainee.pdf#page=39"],
      ["ECMWF · Dane poniżej gruntu", "https://forum.ecmwf.int/t/atmospheric-variables-below-model-terrain/1225"],
    ],
  },
  tecza: {
    heading: "Dlaczego łuk się obniża?",
    explanation: "Słońce masz za plecami. Przed tobą światło załamuje się w kroplach deszczu, odbija wewnątrz i ponownie załamuje przy wyjściu. Różne barwy opuszczają kroplę pod nieco innymi kątami.",
    rule: "Środek tęczy leży naprzeciw Słońca. Kiedy Słońce wznosi się o 10°, ten środek schodzi o 10° pod horyzont. Odejmij wysokość Słońca od 42°, żeby oszacować wysokość czerwonego brzegu pierwszego łuku.",
    example: "Słońce 15° nad horyzontem: 42° − 15° = 27°. Podwójne odbicie może dać wyżej drugi, bledszy łuk. W nim czerwień jest od środka, a fiolet na zewnątrz.",
    limits: "Schemat kątowy, nie widok z aparatu. Liczymy górną krawędź nad płaskim horyzontem, przy oświetlonych kroplach. Pomijamy przeszkody i krople poniżej obserwatora. Promienie obu łuków to w przybliżeniu 40–42° i 51–54°. Drugi łuk nie zawsze jest widoczny.",
    sources: [
      ["WMO · Tęcza główna", "https://cloudatlas.wmo.int/en/primary-rainbow.html"],
      ["WMO · Łuk wtórny", "https://cloudatlas.wmo.int/en/secondary-bow.html"],
      ["NWS · Droga światła w kropli", "https://www.weather.gov/fgz/Rainbow"],
    ],
  },
  virga: {
    heading: "Deszcz, który nie moczy ziemi",
    explanation: "Virga to smugi opadu, które urywają się nad powierzchnią. Gdy krople wpadają w suche powietrze, mogą w całości wyparować. Cząstki lodu mogą z kolei przejść prosto w parę wodną.",
    rule: "Porównaj czas potrzebny na opadnięcie z czasem do wyparowania. Wiatr przesuwa krople w bok. W tym modelu nie zmienia ich prędkości w pionie, więc sam nie skraca drogi do ziemi.",
    example: "Podstawa chmury jest 600 m nad gruntem. Przy prędkości opadania 5 m/s potrzeba 120 s. Jeżeli kropla wyparuje po 90 s, spadnie o 450 m i zniknie 150 m nad ziemią.",
    limits: "Przykład z ciekłą wodą. Czas parowania wybierasz, nie obliczamy go z wilgotności. Prędkości są stałe, krople jednakowe. W naturze ich rozmiary, wilgotność i ruchy powietrza się zmieniają. Ruch na ekranie jest przyspieszony.",
    sources: [
      ["WMO · Virga", "https://cloudatlas.wmo.int/en/clouds-supplementary-features-virga.html"],
      ["NWS · Parowanie opadu pod chmurą", "https://www.weather.gov/spotterguide/downbursts"],
    ],
  },
  opad: {
    heading: "Dwa rodzaje deszczu, dwa miejsca zamarzania",
    explanation: "W naszych przykładach z chmury wylatuje płatek śniegu. Jeśli przez całą drogę panuje mróz, pozostaje płatkiem. Dostatecznie długa droga przez ciepłe powietrze pozwala mu stopnieć w kroplę.",
    rule: "Kropla może ochłodzić się poniżej 0°C i nadal być cieczą. To przechłodzenie. Po krótkiej drodze przez mróz taka kropla może zamarznąć dopiero na zimnej powierzchni. Przy dłuższym chłodzeniu może zamarznąć jeszcze w powietrzu.",
    example: "Krople rozlewają się i zamarzają na gałęziach: to marznący deszcz i powstająca gołoledź. Gotowe ziarna lodu odbijają się od chodnika: to deszcz lodowy.",
    limits: "Cztery uproszczone drogi, bez opadu mieszanego. Ciepła warstwa w przykładzie wystarcza do stopienia płatka, głęboka mroźna do ponownego zamarznięcia. Temperatura podłoża ma ten sam znak co temperatura przy ziemi. W naturze sam układ warstw nie przesądza wyniku.",
    sources: [
      ["NWS · Śnieg i marznący deszcz", "https://www.weather.gov/iwx/sleetvsfreezingrain"],
      ["WMO · Ziarna lodu", "https://cloudatlas.wmo.int/en/ice-pellets.html"],
      ["IMGW · Słownik prognoz (PDF, s. 6)", "https://www.imgw.pl/sites/default/files/inline-files/slownik-dla-mediow_cmok_0.pdf#page=7"],
    ],
  },
  halo: {
    heading: "Pierścień bliski czy daleki?",
    explanation: "Światło Księżyca załamuje się w sześciokątnych kryształkach lodu. Przy odpowiednim ułożeniu wielu kryształków widzimy szerokie halo. W najczęstszym wariancie jego promień kątowy wynosi około 22°.",
    rule: "Wieniec jest znacznie bliżej tarczy. Światło ugina się na drobnych cząstkach. Gdy kropelki mają podobne rozmiary, łatwiej zobaczyć barwy. Im mniejsze kropelki, tym większy pierścień.",
    example: "Od środka tarczy do czerwonej obwódki jest 2°. To promień. Cała średnica ma 4°, co pasuje do pierwszej obwódki wieńca, a nie do halo 22°.",
    limits: "Porównujemy halo 22° z pierwszą obwódką wieńca na kroplach. Przykładowe promienie wieńca nie są pomiarem wielkości kropel. Wieniec może też powstać na innych drobnych cząstkach, w tym na kryształkach lodu. Sam pierścień nie przesądza o rodzaju chmury.",
    sources: [
      ["WMO · Halo 22°", "https://cloudatlas.wmo.int/en/22-halo.html"],
      ["WMO · Wieniec", "https://cloudatlas.wmo.int/en/corona.html"],
      ["Met Office · Zjawiska optyczne", "https://weather.metoffice.gov.uk/learn-about/weather/optical-effects"],
    ],
  },
};
