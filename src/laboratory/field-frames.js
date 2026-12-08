import { clouds, getCloud, getCloudImage } from "../data/clouds.js";
import { fieldQuestions } from "./observer-questions.js";
import { createObservationDraft, fieldHypotheses, observationVerdict, scoreFieldObservation } from "../lib/field-guide.js";

// Begin with a field view rather than a view from above or a dark optical effect.
const firstFrame = {
  cirrus: "cirrus-elko",
  cirrocumulus: "cirrocumulus-tallinn",
  cirrostratus: "cirrostratus-faint-halo",
  stratus: "stratus-sterling",
  stratocumulus: "stratocumulus-jastrzebie",
};

export function fieldFrame(cloudOrId, index = 0) {
  const cloud = typeof cloudOrId === "string" ? getCloud(cloudOrId) : cloudOrId;
  const start = getCloudImage(cloud, firstFrame[cloud.id]);
  return cloud.images[(cloud.images.indexOf(start) + index) % cloud.images.length];
}

export function fieldReading(answers) {
  // Keep the original observations in the journal. Neither drift nor lack
  // of visible rain should break a tie or turn one clue into two.
  const signals = { ...answers };
  if (signals.evolution === "steady") delete signals.evolution;
  if (signals.precipitation === "none") delete signals.precipitation;
  const ranked = scoreFieldObservation(clouds.map(cloud => cloud.id), signals, fieldQuestions);
  const candidates = ranked.filter(item => item.matches.length && item.score > 0);
  // Don't select an arbitrary genus just because its atlas entry happens
  // to come first at the three-candidate boundary.
  const tied = candidates.length > 3 && candidates[2].score === candidates[3].score;
  let results = tied ? candidates.filter(item => item.score > candidates[3].score) : fieldHypotheses(candidates);
  if (tied && results.length === 1 && observationVerdict(candidates).level === "close") results = [];
  const verdict = observationVerdict(results);
  if (tied && !results.length) {
    verdict.explanation = "Zbyt wiele rodzajów pasuje podobnie. Wybierz na niebie jedną warstwę i sprawdź jej cechy jeszcze raz.";
  }
  const partial = results.length && (results[0].matches.length < 2 || results[0].conflicts.length > 0);
  const uncertain = partial || verdict.level === "close";
  if (verdict.level === "close") {
    verdict.explanation = "Zaznaczone cechy pasują do kilku rodzajów. Same odpowiedzi nie wystarczają do wyboru jednej nazwy.";
  } else if (partial) {
    verdict.explanation = results[0].conflicts.length
      ? "Nie wszystkie cechy pasują do pierwszej propozycji. Sprawdź zwłaszcza te, które jej przeczą."
      : "Pierwszą propozycję wspiera tylko jedna wyraźna cecha. Sprawdź też inne cechy chmury.";
  }
  // The atlas order used for a stable sort isn't evidence for the first name.
  return { results, verdict, uncertain };
}

export function fieldDraft(answers, results, uncertain) {
  const draft = createObservationDraft(answers, results, id => getCloud(id).name, fieldQuestions);
  if (!draft || !uncertain) return draft;
  return { ...draft, cloudId: null, confidence: "niska" };
}
