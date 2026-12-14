import { getCloud } from "../src/data/clouds.js";
import { activeTrial } from "../src/laboratory/session.js";

// A photo-day entry names an exact frame. A review names only a genus, so
// keep the latter shuffled with its neighbours instead of giving it away.
export function startWithPhoto(series, cloudId, imageId) {
  if (!imageId || !getCloud(cloudId)?.images.some(image => image.id === imageId)) return series;
  const start = series.find(row => row.cloudId === cloudId);
  if (!start) return series;
  return [{ ...start, imageId }, ...series.filter(row => row !== start)];
}

export function dutyAction({ guide, solo, active }) {
  const open = run => run && (run.index < run.order.length || run.repair?.open);
  if (open(guide) || open(solo)) return "Wróć na dyżur";
  return active ? "Wynik dyżuru" : "Otwórz dyżur";
}

export function experimentStep(session) {
  const trial = activeTrial(session);
  if (!trial) return "Swobodnie · wróć do ustawień";
  const { phase, index, total, repeated } = trial;
  const untouched = phase === "predict" && !repeated && index === 0;
  if (untouched && session.mode === "guide" && !session.test.steps.some(step => step.first)) return null;
  const mode = session.mode === "guide" ? "Z przewodnikiem" : "Sprawdź się";
  const action = { predict: "przewiduj", change: "zmień ustawienie", reason: "uzasadnij wybór", complete: "zobacz wynik" };
  return mode + " " + (index + 1) + "/" + total + " · " + action[phase];
}
