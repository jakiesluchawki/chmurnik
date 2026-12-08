import { learningModules } from "../data/learning.js";
import { lessons } from "../data/lessons.js";

const ids = learningModules.map(module => module.id);

export function lessonIds(value) {
  return Array.isArray(value) ? [...new Set(value.filter(id => ids.includes(id)))] : [];
}

export function chapterIndex(id, index) {
  return Number.isInteger(index) && index >= 0 ? Math.min(index, lessons[id].chapters.length - 1) : 0;
}

export function completions(saved, edits = {}) {
  const done = lessonIds(saved);
  return ids.filter(id => edits[id] ?? done.includes(id));
}

export function nextLesson(completed, after) {
  const start = ids.indexOf(after) + 1;
  return [...learningModules.slice(start), ...learningModules.slice(0, start)]
    .find(module => !completed.includes(module.id));
}

// Keep the bookmark separate from completion. Only explicit reading counts;
// opening the introduction or looking at a workshop link isn't a new bookmark.
export function studyPlan({ order, positions }, completed, placementId) {
  const previous = lessonIds(order);
  const unfinished = id => !completed.includes(id);
  const paused = previous.find(unfinished);
  // Older versions saved positions, but not their order. Don't invent recency.
  const legacy = ids.filter(id => unfinished(id) && positions[id] > 0);
  const bookmark = paused || (!previous.length && legacy.length === 1 ? legacy[0] : null);
  const resume = learningModules.find(module => module.id === bookmark);
  const suggested = learningModules.find(module => module.id === placementId && unfinished(module.id));
  const module = resume || suggested || nextLesson(completed, previous[0] || placementId);
  if (!module) return { finished: true, active: true };
  const chapter = chapterIndex(module.id, positions[module.id]);
  return {
    module, chapter, resume: Boolean(resume) || chapter > 0,
    active: Boolean(resume || suggested || completed.length || chapter > 0),
    finished: false,
  };
}
