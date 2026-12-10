// The owner accepted the atlas / airport opening and delegated a warmer final pass.
export const copyStatus = 'owner-approved-direction-with-delegated-polish';
export const stories = [
  {
    id: '01-chmurnik',
    title: 'Miał być atlas chmur. Dorobiłem lotnisko.',
    text: 'Dawno nie pokazywałem tu Chmurnika. Wciąż robię go z tej samej ciekawości, która każe mi zadzierać głowę. A pomysłów przybywa. Na chmurnik.cloud właśnie wylądowała duża aktualizacja.',
    label: 'Zobacz, co nowego',
    url: 'https://chmurnik.cloud/#/laboratorium',
    alt: 'Z kart otwartego atlasu wyrasta lotnisko. Nad wieżą przelatuje biały szybowiec.',
  },
  {
    id: '02-metar',
    title: 'Na tym lotnisku czyta się pogodę.',
    text: 'METAR to lotniskowy meldunek o pogodzie. Czyta się go trochę jak nuty. Zasady są proste, ale trzeba poćwiczyć, zanim z jednej linijki wyłoni się niebo nad pasem.',
    label: 'Poznaj METAR',
    url: 'https://chmurnik.cloud/#/laboratorium/metar',
    alt: 'Nad pasem startowym złote linie pięciolinii łączą chmury w kształcie nut.',
  },
  {
    id: '03-wiatr',
    title: '24012G26KT',
    text: 'Dziesięć znaków i niemal słychać wiatr. Wieje z kierunku 240°, średnio 12 węzłów. Za literą G kryją się porywy do 26 węzłów. Ponad dwa razy tyle.',
    label: 'Poćwicz odczyty',
    url: 'https://chmurnik.cloud/#/laboratorium/metar',
    alt: 'Wiatr nadyma czerwono-kremowy rękaw lotniskowy. W tle widać światła pasa.',
  },
  {
    id: '04-dyzur',
    title: 'Jeden dyżur i ochota na kolejny.',
    text: 'Tak wyobrażałem sobie nową Stację METAR. Pierwszy dyżur możesz przejść z przewodnikiem. Za siedem trafnych odczytów bez pomocy dostajesz naszywkę. Jeśli coś umknie, wróci w innej depeszy.',
    label: 'Zacznij dyżur',
    url: 'https://chmurnik.cloud/#/laboratorium/metar',
    alt: 'Na rękawie kurtki jest wyszyta naszywka ze złotą gwiazdą, chmurą, wieżą i rękawem.',
  },
  {
    id: '05-depesze-dnia',
    title: 'Trzy zadania na dziś.',
    text: 'Przy najbliższej kawie zapraszam na chmurnik.cloud. W „Depeszach dnia” porównasz dwa meldunki i wskażesz, z czego wynika odpowiedź. Jutro nowy zestaw. Bezpłatnie, bez logowania.',
    label: 'Depesze dnia',
    url: 'https://chmurnik.cloud/#/laboratorium/metar/dzis',
    alt: 'Para nad żółtą filiżanką kawy układa się w chmurę. Za oknem wschodzi słońce nad lotniskiem.',
  },
];
export const title = 'Stacja METAR';
export const sources = [
  [
    'Aviation Weather Center · METAR, Wind, Wind gust',
    'https://aviationweather.gov/help/data/'
  ],
  [
    'Stacja METAR · trening',
    'https://chmurnik.cloud/#/laboratorium/metar'
  ],
  [
    'Depesze dnia · trzy porównania',
    'https://chmurnik.cloud/#/laboratorium/metar/dzis'
  ]
];
export const sticker = { x: 200, y: 1510, width: 680, height: 130 };
