import { observationDraftFields } from "./observations.js";

const KEYS = {
  profile: "cloud-recognition:profile",
  progress: "cloud-recognition:progress",
  journal: "cloud-recognition:journal",
  recognition: "cloud-recognition:recognition",
  observationDraft: "cloud-recognition:observation-draft",
  lessonPositions: "cloud-recognition:lesson-positions",
  readingOrder: "chmurnik:reading-order:v1",
  aviationReview: "cloud-recognition:aviation-review",
  photoFeedback: "cloud-recognition:photo-feedback",
  onboarding: "chmurnik:onboarding:v1",
};

function read(key, fallback) {
  try {
    const value = window.localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function write(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadProfile() {
  const profile = read(KEYS.profile, null);
  return typeof profile?.title === "string" && typeof profile.message === "string"
    && typeof profile.moduleId === "string" ? profile : null;
}

export function saveProfile(profile) {
  return write(KEYS.profile, profile);
}

export function loadProgress() {
  return read(KEYS.progress, []);
}

export function saveProgress(progress) {
  return write(KEYS.progress, progress);
}

export function loadLessonPositions() {
  const positions = read(KEYS.lessonPositions, {});
  return positions && typeof positions === "object" && !Array.isArray(positions) ? positions : {};
}

export function loadLessonPosition(lessonId) {
  const index = loadLessonPositions()[lessonId];
  return Number.isInteger(index) && index >= 0 ? index : 0;
}

export function saveLessonPosition(lessonId, chapterIndex) {
  const positions = loadLessonPositions();
  return write(KEYS.lessonPositions, { ...positions, [lessonId]: chapterIndex });
}

export function loadReadingOrder() {
  return read(KEYS.readingOrder, []);
}

export function saveReadingOrder(order) {
  return write(KEYS.readingOrder, order);
}

function watchKeys(keys, listener) {
  const onStorage = event => {
    if (event.key === null || keys.includes(event.key)) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => window.removeEventListener("storage", onStorage);
}

export function watchReading(listener) {
  return watchKeys([KEYS.lessonPositions, KEYS.readingOrder, KEYS.progress], listener);
}

export function watchObservationDraft(listener) {
  return watchKeys([KEYS.observationDraft], listener);
}

export function watchRecognition(listener) {
  return watchKeys([KEYS.recognition], listener);
}

export function loadJournal() {
  return read(KEYS.journal, []);
}

export function loadJournalForMigration() {
  const value = window.localStorage.getItem(KEYS.journal);
  if (value == null) return [];
  const entries = JSON.parse(value);
  if (!Array.isArray(entries)) throw new TypeError("Nie można odczytać starego dziennika. Oryginalna kopia pozostała bez zmian.");
  return entries;
}

export function saveJournal(entries) {
  return write(KEYS.journal, entries);
}

export function loadRecognitionStats(knownIds) {
  const data = read(KEYS.recognition, {});
  if (!data || typeof data !== "object" || Array.isArray(data)) return {};
  return Object.fromEntries(Object.entries(data).filter(([id, record]) =>
    (!knownIds || knownIds.includes(id)) &&
    [record?.correct, record?.wrong].every(n => Number.isSafeInteger(n) && n >= 0)));
}

export function saveRecognitionStats(stats) {
  return write(KEYS.recognition, stats);
}

export function loadObservationDraft() {
  return observationDraftFields(read(KEYS.observationDraft, null));
}

export function saveObservationDraft(draft) {
  const fields = observationDraftFields(draft);
  return fields ? write(KEYS.observationDraft, fields) : clearObservationDraft();
}

export function clearObservationDraft() {
  try {
    window.localStorage.removeItem(KEYS.observationDraft);
    return true;
  } catch {
    return false;
  }
}

export function loadAviationReview() {
  const saved = read(KEYS.aviationReview, {});
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([key, record]) => (
    record?.key === key && ["metar", "taf", "briefing"].includes(record.kind)
    && typeof record.topic === "string" && typeof record.title === "string"
    && [record.correct, record.wrong, record.streak].every(value => Number.isSafeInteger(value) && value >= 0)
    && (record.difficulty == null || Number.isFinite(record.difficulty))
    && Number.isSafeInteger(record.dueAt) && Number.isFinite(new Date(record.dueAt).getTime())
  )));
}

export function saveAviationReview(records) {
  return write(KEYS.aviationReview, records);
}

export function clearAviationReview() {
  try {
    window.localStorage.removeItem(KEYS.aviationReview);
    return true;
  } catch {
    return false;
  }
}

export function loadPhotoFeedback() {
  return read(KEYS.photoFeedback, []);
}

export function savePhotoFeedback(records) {
  return write(KEYS.photoFeedback, records.slice(0, 50));
}

export function clearPhotoFeedback() {
  try {
    window.localStorage.removeItem(KEYS.photoFeedback);
    return true;
  } catch {
    return false;
  }
}

export function loadOnboarding() {
  const saved = read(KEYS.onboarding, null);
  return typeof saved?.completed === "boolean" ? saved : { completed: false };
}

export function saveOnboarding(value) {
  return write(KEYS.onboarding, value);
}
