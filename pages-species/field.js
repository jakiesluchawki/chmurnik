import { sheet } from "./pairs.js";

// Neighbours are chosen for the feature that can mislead an observer.
// The pairs are symmetric except where a plate has two useful neighbours.
const neighbours = [
  ["ci-fib","ci-unc"],["ci-spi","ci-fib"],["ci-cas","ci-flo"],
  ["cs-fib","cs-neb"],["st-neb","st-fra"],["cu-fra","st-fra"],
  ["cu-hum","cu-med"],["cu-con","cu-med"],["cb-cal","cb-cap"],["cu-con","cb-cal"],
  ...["cc","ac","sc"].flatMap(c=>[[c+"-str",c+"-cas"],[c+"-flo",c+"-cas"],
    [c+"-len",c+"-str"],...(c==="cc"?[]:[[c+"-vol",c+"-len"]])]),
];
export function alternatives(p) {
  return neighbours.filter(row=>row.includes(p.number))
    .map(row=>sheet(row.find(key=>key!==p.number)));
}
const forms = {
  fib:["Długie włókna bez haczyka na końcu.","Long strands with no hook at the tip."],
  unc:["Koniec smugi zakręca w haczyk lub kończy się kępką.","The tip curls into a hook or ends in a tuft."],
  spi:["Gęsty płat, czasem szarawy. Na brzegu szukaj włókien.","Look for a dense, sometimes grey patch with fibrous edges."],
  cas:["Wieżyczki wyrastają ze wspólnej podstawy. Najłatwiej dostrzec je z boku.","Turrets rise from a common base. Look at the side profile."],
  flo:["Osobne kępki, często postrzępione od spodu.","Separate tufts, often ragged underneath."],
  str:["Rozległa ławica lub warstwa drobniejszych elementów.","Many elements spread out in a broad patch or layer."],
  len:["Soczewka lub migdał o wyraźnie zarysowanym brzegu.","A lens or almond shape with a well-defined edge."],
  vol:["Długi, oddzielony wał. Żeby dostrzec obrót, obserwuj go przez chwilę.","A long, detached tube. Watch over time for signs of rolling."],
  hum:["Niski, spłaszczony kłąb, wyraźnie szerszy niż wyższy.","A low, flattened heap, much wider than it is tall."],
  med:["Umiarkowana wysokość i niewielkie wypukłości u góry.","Moderate vertical growth with small bulges on top."],
  con:["Wysoka, silnie rozbudowana wieża z ostrymi kalafiorowatymi konturami.","A tall, strongly developed tower with crisp cauliflower-like outlines."],
  cal:["Górne wypukłości rozmywają się i spłaszczają. Nie widać jeszcze włókien.","The upper bulges soften and flatten. No fibres are visible yet."],
  cap:["Włókna lub prążki u góry. Kowadło może się pojawić, ale nie jest konieczne.","Look for fibres or streaks at the top. An anvil is optional."],
};
const special = {
  "cs-fib":["W jasnej zasłonie widać delikatne włókniste smugi.","Fine fibrous streaks run through the pale veil."],
  "cs-neb":["Gładki welon bez widocznych smug, czasem prawie niedostrzegalny.","A smooth veil without streaks, sometimes barely visible."],
  "st-neb":["Ciągła, dość jednolita warstwa bez wyraźnych detali.","A continuous, fairly uniform sheet with few visible details."],
  "st-fra":["Nieregularne strzępy, zwykle mniej wypukłe niż u Cumulus.","Irregular shreds, usually less rounded than Cumulus."],
  "cu-fra":["Poza strzępami szukaj zalążków wypukłych kopuł.","Look for small rounded domes taking shape among the ragged edges."],
};
export const cueFor = p => special[p.number] || forms[p.number.slice(3)];

const common = {
  "fib-unc":["Obie chmury mają smugi. Prześledź ich końce.","Both have streaks. Follow them to their tips."],
  "fib-spi":["W obu widać włókna. Porównaj gęstość całego płata.","Both show fibres. Compare the density of each patch."],
  "cas-str":["W obu widać połączone elementy. Sprawdź górny zarys ławicy.","Both have connected elements. Trace the upper edge of the bank."],
  "cas-flo":["Obie mają wypukłe kępki. Prześledź ich spód.","Both have rounded tufts. Trace their lower edges."],
  "len-str":["Obie mogą rozciągać się w poziomie. Sprawdź kształt całej ławicy.","Both can stretch sideways. Check the outline of the entire patch."],
  "len-vol":["Obie mogą być wydłużone. Sam kształt na jednym zdjęciu może nie wystarczyć.","Both can be elongated. One still image may leave the shape ambiguous."],
  "fib-neb":["W obu przypadkach widać zasłonę. Przyjrzyj się jej fakturze.","Both form a veil. Look at its texture."],
  "fra-neb":["Obie mogą wisieć nisko. Sprawdź ciągłość warstwy.","Both can hang low. Is the sheet continuous?"],
  "fra-fra":["Obie mają poszarpane brzegi. Sprawdź, czy tworzą się kopuły.","Both have ragged edges. Look for developing domes."],
  "hum-med":["Obie mają kłębiasty wierzch. Porównaj wysokość z szerokością.","Both have rounded tops. Compare height with width."],
  "con-med":["Obie rosną w górę. Sprawdź, jak silnie rozwinęły się wieże.","Both grow upwards. How pronounced are the towers?"],
  "cal-cap":["Obie są mocno wypiętrzone. Rozstrzyga wygląd wierzchołka.","Both tower upwards. The key is the texture at the top."],
  "cal-con":["Obie mają potężne wieże. Sprawdź, czy kontur u góry się rozmywa.","Both can tower high. Check whether the top is losing its crisp outline."],
};
export function overlap(p,q) {
  const key=[p,q].map(x=>x.number.slice(3)).sort().join("-");
  if (common[key] && (p.cloud===q.cloud || key==="fra-fra" || key==="cal-con")) return common[key];
  if (p.species===q.species) return ["Ten sam kształt występuje w różnych rodzajach. Sprawdź piętro i pozorną wielkość elementów w terenie.","The same form occurs in different genera. Check cloud level and apparent size in the field."];
  return p.cloud===q.cloud ? ["Rodzaj jest ten sam. Porównaj budowę chmur.","Same genus. Compare the cloud structures."] :
    ["Najpierw rozpoznaj rodzaj. Potem przyjrzyj się formie.","Identify the genus first, then examine the form."];
}
