import { useCallback, useEffect, useRef, useState } from "react";
import { learningModules } from "../data/learning.js";
import { clouds } from "../data/clouds.js";
import { updateRecognitionStats } from "../lib/recognition.js";
import { loadLessonPositions, loadProgress, loadReadingOrder, saveLessonPosition,
  saveProgress, saveReadingOrder, watchReading, loadRecognitionStats, saveRecognitionStats,
  watchRecognition } from "../lib/storage.js";
import { chapterIndex, completions, lessonIds } from "./study-path.js";

function snapshot(local) {
  const saved = loadLessonPositions();
  const positions = Object.fromEntries(learningModules.map(({ id }) =>
    [id, chapterIndex(id, local.positions[id] ?? saved[id])]));
  return {
    completed: completions(loadProgress(), local.edits),
    order: local.order || lessonIds(loadReadingOrder()),
    positions,
    temporary: Boolean(local.order || Object.keys(local.positions).length || Object.keys(local.edits).length),
  };
}

export function useStudyTrail(enabled) {
  // Only override the changes that could not be written. Other tabs can
  // still update unrelated lessons without losing work in this one.
  const pending = useRef({ positions: {}, edits: {} });
  const [book, setBook] = useState(() => enabled ? snapshot(pending.current) :
    { completed: completions(loadProgress()) });

  useEffect(() => {
    if (enabled) return watchReading(() => setBook(snapshot(pending.current)));
  }, [enabled]);

  const remember = useCallback((id, chapter) => {
    const local = pending.current;
    const order = [id, ...(local.order || lessonIds(loadReadingOrder())).filter(item => item !== id)];
    if (saveLessonPosition(id, chapter)) delete local.positions[id];
    else local.positions[id] = chapter;
    local.order = saveReadingOrder(order) ? null : order;
    setBook(snapshot(local));
  }, []);

  function toggleCompleted(id) {
    const done = !book.completed.includes(id);
    if (!enabled) {
      const completed = done ? [...book.completed, id] : book.completed.filter(item => item !== id);
      setBook({ completed });
      saveProgress(completed);
      return;
    }
    const local = pending.current;
    local.edits[id] = done;
    if (saveProgress(completions(loadProgress(), local.edits))) local.edits = {};
    setBook(snapshot(local));
  }

  return { completed: book.completed, toggleCompleted, reading: enabled ? { ...book, remember } : null };
}

const cloudIds = clouds.map(cloud => cloud.id);

// Only add this tab's unsaved answers. Merging whole counters would either
// erase the other tab's work or count their shared starting score twice.
function latestPhotos(unsaved) {
  const stats = loadRecognitionStats(cloudIds);
  for (const [id, delta] of Object.entries(unsaved)) {
    stats[id] = {
      correct: (stats[id]?.correct ?? 0) + delta.correct,
      wrong: (stats[id]?.wrong ?? 0) + delta.wrong,
    };
  }
  return stats;
}

export function usePhotoProgress(sync) {
  const unsaved = useRef({});
  const [stats, setStats] = useState(() => loadRecognitionStats(cloudIds));
  const [recorded, setRecorded] = useState(true);
  useEffect(() => {
    if (sync) return watchRecognition(() => setStats(latestPhotos(unsaved.current)));
  }, [sync]);
  function record(id, correct) {
    if (sync) unsaved.current = updateRecognitionStats(unsaved.current, id, correct);
    const next = sync ? latestPhotos(unsaved.current) : updateRecognitionStats(stats, id, correct);
    const saved = saveRecognitionStats(next);
    if (saved) unsaved.current = {};
    setRecorded(saved);
    setStats(next);
  }
  return { stats, recorded, record };
}
