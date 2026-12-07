import { controls, defaults, sameScene, validInputs, validSetting } from "./model.js";
import { trials } from "./trials.js";
import { readProgress, writeProgress } from "./progress.js";
import { getWeatherLayer, cloudBands } from "../data/weather-layers.js";

export const sessionKey = id => "chmurnik:laboratorium:v1:" + id;
const newAttempt = task => ({
  answer: null, reason: null, helped: false, answerHelped: false,
  value: task.before?.[task.key] ?? null, observed: false,
});
const newTrack = tasks => ({
  index: 0,
  steps: tasks.map(task => ({ first: null, current: newAttempt(task), repeated: false })),
});

export function start(id) {
  return {
    version: 1, id, mode: "guide", paused: false,
    ...(id === "wysokosc" ? { reader: { layerId: "wind", cloudBand: "low" } } : {}),
    guide: newTrack(trials[id].guide), test: newTrack(trials[id].test),
    free: { ...defaults[id] }, samples: [null, null],
  };
}

export function activeTrial(state) {
  const { id, mode } = state;
  if (mode === "free") return null;
  const { index, steps } = state[mode];
  const task = trials[id][mode][index];
  const step = steps[index];
  const attempt = step.current;
  const phase = attempt.answer === null ? "predict" : attempt.reason !== null ? "complete"
    : mode === "guide" && !attempt.observed ? "change" : "reason";
  const input = task.before && { ...task.before, [task.key]: attempt.value };
  return { task, index, attempt, first: step.first, repeated: step.repeated, phase, input, total: steps.length };
}

const option = (choices, n) => Number.isInteger(n) && n >= 0 && n < choices.length;

function replaceStep(state, step) {
  const track = state[state.mode];
  return { ...state, [state.mode]: {
    ...track, steps: track.steps.map((existing, i) => i === track.index ? step : existing),
  } };
}

export function update(state, event) {
  const { id, mode } = state;
  const { type, value } = event;
  if (type === "mode" && ["guide", "test", "free"].includes(value) && value !== mode) {
    return { ...update(state, { type: "help" }), mode: value };
  }
  if (type === "pause") return { ...state, paused: !state.paused };
  if (mode === "free") {
    if (type === "set" && Object.hasOwn(controls[id], event.key) && validSetting(controls[id][event.key], value)) {
      return { ...state, free: { ...state.free, [event.key]: value } };
    }
    if (type === "reset") return { ...state, free: { ...defaults[id] } };
    if (value !== 0 && value !== 1) return state;
    if (type === "save" && !state.samples.some(item => sameScene(id, item, state.free))) {
      return { ...state, samples: state.samples.map((item, i) => i === value ? { ...state.free } : item) };
    }
    if (type === "restore" && state.samples[value]) return { ...state, free: { ...state.samples[value] } };
    return state;
  }
  const { task, attempt, index, phase, first, total } = activeTrial(state);
  if (type === "move" && phase === "complete" && Number.isInteger(value) && value >= 0 && value < total) {
    return { ...state, [mode]: { ...state[mode], index: value } };
  }
  if (type === "repeat" && phase === "complete") return replaceStep(state, { first, current: newAttempt(task), repeated: true });
  let current;
  if (type === "help" && phase !== "complete" && !attempt.helped) {
    current = { ...attempt, helped: true };
  } else if (type === "answer" && phase === "predict" && option(task.answers, value)) {
    current = { ...attempt, answer: value, answerHelped: attempt.helped };
  } else if (type === "set" && phase === "change" && event.key === task.key && validSetting(controls[id][task.key], value)) {
    current = { ...attempt, value };
  } else if (type === "observe" && phase === "change" && attempt.value === task.target) {
    current = { ...attempt, observed: true };
  } else if (type === "reason" && phase === "reason" && option(task.reasons, value)) {
    current = { ...attempt, reason: value };
  } else return state;

  // Commit the prediction immediately. Later help only annotates the explanation.
  const recorded = current.answer !== null && first?.reason == null ? current : first;
  return replaceStep(state, { first: recorded, current, repeated: state[mode].steps[index].repeated });
}

function isAttempt(id, task, attempt) {
  if (!attempt || typeof attempt.helped !== "boolean" || typeof attempt.answerHelped !== "boolean"
    || typeof attempt.observed !== "boolean" || (attempt.answerHelped && !attempt.helped)) return false;
  if (attempt.answer !== null && !option(task.answers, attempt.answer)) return false;
  if (attempt.reason !== null && (attempt.answer === null || !option(task.reasons, attempt.reason))) return false;
  if (attempt.answer === null && (attempt.answerHelped || attempt.observed)) return false;
  if (!task.before) return attempt.value === null && !attempt.observed;
  return validSetting(controls[id][task.key], attempt.value)
    && (attempt.answer !== null || attempt.value === task.before[task.key])
    && (!attempt.observed || attempt.value === task.target)
    && (attempt.reason === null || attempt.observed);
}

export function restore(id, data) {
  const session = start(id);
  if (data?.version !== 1 || data.id !== id) return session;
  if (["guide", "test", "free"].includes(data.mode)) session.mode = data.mode;
  session.paused = data.paused === true;
  if (session.reader) {
    if (getWeatherLayer(data.reader?.layerId)) session.reader.layerId = data.reader.layerId;
    if (typeof data.reader?.cloudBand === "string" && Object.hasOwn(cloudBands, data.reader.cloudBand)) {
      session.reader.cloudBand = data.reader.cloudBand;
    }
  }
  if (validInputs(id, data.free)) session.free = data.free;
  session.samples = session.samples.map((_, i) => validInputs(id, data.samples?.[i]) ? data.samples[i] : null);
  for (const mode of ["guide", "test"]) {
    const track = session[mode];
    const stored = data[mode];
    track.steps = track.steps.map((empty, i) => {
      const task = trials[id][mode][i];
      const step = stored?.steps?.[i];
      const first = isAttempt(id, task, step?.first) && step.first.answer !== null ? step.first : null;
      if (first && (first.reason === null || step.repeated !== true || !isAttempt(id, task, step.current))) {
        return { first, current: first, repeated: false };
      }
      if (!isAttempt(id, task, step?.current)) return empty;
      return { first: first ?? (step.current.answer === null ? null : step.current),
        current: step.current, repeated: !!first && step.repeated === true };
    });
    if (option(track.steps, stored?.index)) track.index = stored.index;
  }
  return session;
}

// Warstwy uses only the free bench. Never replace a prediction or its
// current task when adjusting the same pressure surface on the map reader.
export function updateWorkspace(state, { type, value }) {
  if (type === "layerId" && getWeatherLayer(value)
    || type === "cloudBand" && typeof value === "string" && Object.hasOwn(cloudBands, value)) {
    return { ...state, reader: { ...state.reader, [type]: value } };
  }
  if (type === "guide") return update(state, { type: "mode", value: "guide" });
  if (type !== "free" || !["set", "save", "restore", "reset"].includes(value?.type)) return state;
  const free = { ...state, mode: "free" };
  const next = update(free, value);
  return next === free ? state : { ...next, mode: state.mode };
}

export function loadSession(id) {
  return readProgress(sessionKey(id), data => restore(id, data));
}

export function saveSession(session) {
  return writeProgress(sessionKey(session.id), session);
}
