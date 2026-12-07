import { validatePhotoRegion } from "./photo-frame.js";
import { clouds } from "../data/clouds.js";
import { normalizeDate, normalizeJournalEntry, parseJournalBackup } from "./journal.js";
import { localDateKey } from "./daily-cloud.js";
import { cloudComparisonCandidates } from "./photo-recognition.js";

export const OBSERVATION_BACKUP_VERSION = 2;
export const MAX_OBSERVATIONS = 500;
export const MAX_BACKUP_BYTES = 50_000_000;
const ids = new Set(clouds.map((cloud) => cloud.id));

// A draft may come from the field guide or an older form. Never restore an
// entry ID, an attachment, or model output into a new observation.
export function observationDraftFields(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const fields = {};
  if (typeof value.evidence === "string" && value.evidence.trim() && value.evidence.length <= 4000)
    fields.evidence = value.evidence;
  if (typeof value.location === "string" && value.location.trim() && value.location.length <= 160)
    fields.location = value.location;
  if (ids.has(value.confirmedCloudId)) fields.confirmedCloudId = value.confirmedCloudId;
  if (clouds.some(cloud => cloud.name === value.cloud)) fields.cloud = value.cloud;
  if (!Object.keys(fields).length) return null;
  if (["niska", "średnia", "wysoka"].includes(value.confidence))
    fields.confidence = value.confidence;
  if (value.date) {
    try { fields.date = normalizeDate(value.date); }
    catch { /* Keep the editable notes and let the form supply today's date. */ }
  }
  return fields;
}

function limitedText(value, length) {
  if (value == null) return "";
  if (typeof value !== "string" || value.length > length)
    throw new TypeError("Invalid observation text");
  return value.trim();
}

export function normalizeObservation(entry) {
  const normalized = normalizeJournalEntry({
    ...entry,
    location: entry.location || "Nie podano",
    cloud: entry.cloud || "Nierozpoznana",
    evidence: entry.evidence || "Brak notatki.",
    photo: entry.photo || null,
  });
  const confirmedCloudId = entry.confirmedCloudId || null;
  if (confirmedCloudId && !ids.has(confirmedCloudId))
    throw new TypeError("Invalid confirmed cloud");
  let frame;
  if (entry.frame != null) {
    const { x, y, width, height } = validatePhotoRegion(entry.frame);
    frame = { x, y, width, height };
  }
  let hypothesis = null;
  if (entry.hypothesis != null) {
    const value = entry.hypothesis;
    if (!Array.isArray(value.candidates) || value.candidates.length > 3)
      throw new TypeError("Invalid hypothesis");
    hypothesis = {
      modelVersion: limitedText(value.modelVersion, 80),
      family: limitedText(value.family, 120),
      state: limitedText(value.state, 40),
      candidates: value.candidates.map((candidate) => {
        if (
          !ids.has(candidate.id) ||
          !Number.isFinite(candidate.probability) ||
          candidate.probability < 0 ||
          candidate.probability > 1
        )
          throw new TypeError("Invalid hypothesis candidate");
        return { id: candidate.id, probability: candidate.probability };
      }),
    };
  }
  return {
    ...normalized,
    ...(frame && { frame }),
    location: limitedText(entry.location, 160),
    evidence: limitedText(entry.evidence, 4000),
    confirmedCloudId,
    hypothesis,
    favorite: entry.favorite === true,
  };
}

export function observationFromRecognition(
  result,
  now = new Date(),
  id = crypto.randomUUID(),
) {
  return normalizeObservation({
    id,
    date: localDateKey(now),
    createdAt: now.getTime(),
    location: "",
    cloud: "Nierozpoznana",
    confidence: "niska",
    evidence: "",
    photo: null,
    confirmedCloudId: null,
    hypothesis: result
      ? {
          modelVersion: result.modelVersion || "nieznana",
          family: result.state === "clear" ? "Bez wyraźnych chmur"
            : result.state === "hypothesis" ? result.leadingFamily?.label || "Hipoteza do sprawdzenia"
              : "Rodzaj chmury nierozstrzygnięty",
          state: result.state,
          candidates: cloudComparisonCandidates(result)
            .map(({ id: cloudId, probability }) => ({
              id: cloudId,
              probability,
            })),
        }
      : null,
  });
}

export function observationTitle(entry) {
  if (entry.confirmedCloudId)
    return clouds.find((cloud) => cloud.id === entry.confirmedCloudId).name;
  if (entry.hypothesis) {
    if (entry.hypothesis.state === "clear") return "Bez wyraźnych chmur";
    if (entry.hypothesis.state === "hypothesis") return entry.hypothesis.family || "Podpowiedź do sprawdzenia";
    return "Obserwacja bez rozpoznania";
  }
  return entry.cloud && entry.cloud !== "Nierozpoznana" ? entry.cloud : "Moja obserwacja";
}

export function savedHypothesisMessage(hypothesis) {
  if (hypothesis.state === "clear")
    return "Model wskazał głównie niebo bez chmur. Nie wyklucza to cienkich pasm lub chmur słabo widocznych na zdjęciu.";
  if (!hypothesis.candidates.length)
    return "Model nie podał rodzaju chmury do porównania. Zdjęcie możesz zachować bez nazwy i uzupełnić własne rozpoznanie później.";
  if (hypothesis.state === "hypothesis")
    return "Model zaproponował rodzaj chmury. To podpowiedź, nie potwierdzone rozpoznanie; sprawdź jej cechy w atlasie.";
  return "Model nie rozstrzygnął, jaki to rodzaj chmury. Poniższe nazwy służą do porównania z atlasem, a nie jako potwierdzony wynik.";
}

export function confirmedGenera(entries) {
  return [
    ...new Set(
      entries
        .map((entry) => entry.confirmedCloudId)
        .filter((id) => ids.has(id)),
    ),
  ];
}

export function parseObservationBackup(contents) {
  if (typeof contents !== "string" || contents.length > MAX_BACKUP_BYTES)
    throw new Error("Kopia jest zbyt duża (maks. 50 MB na część).");
  const backup = JSON.parse(contents);
  if (backup.kind === "chmurnik-journal" && backup.version === 1)
    return parseJournalBackup(contents).map(normalizeObservation);
  if (
    backup.kind !== "chmurnik-observations" ||
    backup.version !== OBSERVATION_BACKUP_VERSION ||
    !Array.isArray(backup.entries) ||
    backup.entries.length > MAX_OBSERVATIONS
  )
    throw new Error("Nieznany format kopii.");
  const entries = backup.entries.map(normalizeObservation);
  if (new Set(entries.map((entry) => entry.id)).size !== entries.length)
    throw new Error("Kopia zawiera powtórzone identyfikatory.");
  return entries;
}

export function serializeObservationBackup(entries) {
  if (!Array.isArray(entries) || entries.length > MAX_OBSERVATIONS)
    throw new Error("Za dużo obserwacji.");
  const contents = JSON.stringify({
    kind: "chmurnik-observations",
    version: OBSERVATION_BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    entries: entries.map(normalizeObservation),
  });
  if (contents.length > MAX_BACKUP_BYTES)
    throw new Error("Kopia jest zbyt duża; eksportuj ją w częściach.");
  return contents;
}

export function postcardCaption(entry) {
  return {
    title: observationTitle(entry),
    status: entry.confirmedCloudId
      ? "Rozpoznanie autora obserwacji"
      : entry.hypothesis
        ? "Hipoteza do sprawdzenia"
        : "Własna obserwacja",
    date: entry.date,
  };
}
