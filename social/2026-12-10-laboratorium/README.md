# CHMURNIK · Stacja METAR · 10 grudnia 2026

[Galeria mobilna](https://jakiesluchawki.github.io/chmurnik/premiera/stacja-metar/)
· [Biblioteka](https://jakiesluchawki.github.io/chmurnik/assetySM/)

Pięć statycznych plansz 1080 × 1920 na premierę aktualizacji WWW. Publikacja
na Instagramie jest ręczna. W ZIP-ie są tylko ponumerowane PNG. Na każdej
planszy pozostaje wolna przestrzeń na natywną naklejkę Link, pod tekstem
i nad trasą samolotu. Adresy i proponowane etykiety są w galerii oraz
w `site/TEKSTY-I-LINKI.txt`. Bezpieczny obszar sprawdza test pikseli.

## Odtworzenie galerii

Z katalogu głównego projektu po `npm ci`, z programami `zip` i `unzip`:

```sh
node social/2026-12-10-laboratorium/build.mjs
node social/library/build.mjs
node --test tests/social-metar.test.mjs
```

Dla pełnej biblioteki odtwórz też wcześniejsze archiwa w kolejności z
`.github/workflows/deploy-pages.yml`. Galeria używa fontów i znaku ze wspólnego
katalogu `/assetySM/assets/`. Trzymaj ją poza pakietem aplikacji.

## Skład

`copy.mjs` zawiera teksty, opisy ilustracji, cele naklejek i źródła. Przykład
`24012G26KT` pochodzi z pierwszego meldunku w treningu. Znaczenie grupy
wiatru: [Aviation Weather Center, METAR](https://aviationweather.gov/help/data/).
Meldunek jest przykładem edukacyjnym, nie bieżącą obserwacją.

`render.mjs` służy wyłącznie do lokalnego składu. Używa fontów Romie
i Roobert, znaku CHMURNIKA i pięciu oryginalnych ilustracji ImageGen.
Katalog z ilustracjami ma zawierać PNG nazwane jak pola `id` w `copy.mjs`.
`SOCIAL_TOOLS` wskazuje katalog z `fontkit@2.0.4` i `@resvg/resvg-js@2.6.2`
(domyślnie `.local/social-export-tools`). Te zależności nie trafiają do aplikacji.

```sh
node social/2026-12-10-laboratorium/render.mjs /path/to/illustrations
```

Po składzie obejrzyj plansze oraz `build/stories-metar/proof.png`, a potem
odtwórz galerię. Sumy kontrolne wejść i gotowych grafik są w `exports.json`.
CI korzysta z gotowych PNG i WebP. Nie potrzebuje oryginalnych ilustracji
ani narzędzi do składu.
