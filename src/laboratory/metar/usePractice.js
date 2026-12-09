import { useEffect, useRef, useState } from "react";
import { isTemporary } from "../progress.js";

export const unsavedPractice = "Zapis jest niedostępny. Po ponownym otwarciu Chmurnika możesz stracić ostatnie odpowiedzi.";

// Save each committed move before a route change. Keep rapid dial movements
// and storage events in sync without performing writes inside a state updater.
export function usePractice(key, load, save, update) {
  const [book, setBook] = useState(load);
  const [durable, setDurable] = useState(() => !isTemporary(key));
  const live = useRef(book);
  function dispatch(type, value) {
    const next = update(live.current, { type, value });
    if (next === live.current) return;
    live.current = next;
    setDurable(save(next));
    setBook(next);
  }
  useEffect(() => {
    const receive = event => {
      if (event.key !== key && event.key !== null) return;
      live.current = load();
      setBook(live.current);
    };
    window.addEventListener("storage", receive);
    return () => window.removeEventListener("storage", receive);
  }, [key, load]);
  return [book, dispatch, durable];
}
