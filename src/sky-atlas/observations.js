// A field example is not a measurement and need not be identical to its plate.
const originals = {
  congestus: {
    file: "ho-jj", author: "HO JJ", license: "CC0 1.0",
    page: "https://commons.wikimedia.org/wiki/File:Cumulus_congestus_clouds_(27075262952).jpg",
    note: "Wysokie kopuły Cumulus congestus. Po lewej w tle widać delikatne włókna innych chmur.",
  },
  fractus: {
    file: "kr-val", author: "Kr-val", license: "domena publiczna",
    page: "https://commons.wikimedia.org/wiki/File:Stratusfractusse.jpg",
    note: "Pojedyncze strzępy Stratus fractus na tle jaśniejszego nieba nad domami.",
  },
};

const prompts = {
  mediocris: "Na zdjęciu kłęby na siebie zachodzą. Wybierz jeden i prześledź jego brzeg od podstawy do kopuły.",
  humilis: "Odszukaj spód jednego kłębu. Porównaj jego długość z wysokością chmury nad nim.",
  congestus: "Prześledź prawą krawędź aż do góry. Drobne kopuły na niej należą do wieży. Włókna z lewej strony są w tle.",
  calvus: "Znajdź miejsce, gdzie wypukłości zaczynają się zacierać. Nie czekaj na klasyczne kowadło.",
  incus: "Poprowadź wzrokiem górną krawędź. Jak daleko wychodzi poza wieżę?",
  ac: "Na jasnym kłębku poszukaj szarej strony. Czy powtarza się na sąsiednich elementach?",
  cc: "Odszukaj drobne elementy w jasnej ławicy. Czy potrafisz wskazać wyraźny cień wewnątrz jednego z nich?",
  lens: "Prześledź długi, gładki brzeg. Nazwę rodzaju znamy z opisu przykładu. Sama soczewka nie rozstrzyga o piętrze.",
  sc: "Porównaj szerokość wałów z wąskimi szczelinami między nimi. Odszukaj ciemny spód.",
  cs: "Halo na zdjęciu bywa delikatniejsze niż na planszy. Szukaj zarysu pierścienia, nie samej jasności.",
  as: "Na zdjęciu jest więcej niż jeden rodzaj chmur. Pomiń niskie kłęby. Spójrz na warstwę za nimi.",
  ns: "Szukaj szerokiej strefy opadu. O tym, jak długo pada, pojedynczy kadr nie powie.",
  st: "Porównaj jednolitą warstwę z linią terenu. Gdzie kończy się widoczny krajobraz?",
  fractus: "Zauważ prześwity i postrzępione brzegi. To osobne strzępy, nie jednolita pokrywa.",
  unc: "Wybierz jedną smugę. Znajdź zagięcie na jej końcu, a potem następną podobną smugę.",
  fib: "Na jednym niebie możesz zobaczyć kilka postaci. Odszukaj długie włókna bez haczyka na końcu.",
};

export function fieldExample(plate) {
  const photo = originals[plate.key] || plate.cloud.images.find(image => image.id === plate.photo);
  return { ...photo, prompt: prompts[plate.key] };
}

export function licenseLink(license) {
  if (license.startsWith("CC0")) return "https://creativecommons.org/publicdomain/zero/1.0/";
  const match = /^CC (BY(?:-SA)?) ([\d.]+)$/.exec(license);
  return match ? "https://creativecommons.org/licenses/" + match[1].toLowerCase() + "/" + match[2] + "/" : null;
}
