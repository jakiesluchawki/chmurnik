import { useEffect, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";

// Keep the root worker's existing SKIP_WAITING contract. Never reload
// another tab (which could contain an unfinished observation).
export function CloudUpdate() {
  const [update, setUpdate] = useState(null);
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const worker = navigator.serviceWorker;
    const events = new AbortController();
    const { signal } = events;
    async function register() {
      try {
        const registration = await worker.register("/service-worker.js");
        if (signal.aborted) return;
        const check = () => {
          if (worker.controller && registration.waiting) setUpdate(registration);
        };
        const watch = () => {
          registration.installing?.addEventListener("statechange", check, { signal });
          check();
        };
        registration.addEventListener("updatefound", watch, { signal });
        watch();
      } catch { /* The website still works online if offline storage is blocked. */ }
    }
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true, signal });
    return () => events.abort();
  }, []);

  if (!update) return null;
  function refresh() {
    if (!update.waiting) return location.reload();
    navigator.serviceWorker.addEventListener("controllerchange", () => location.reload(), { once: true });
    update.waiting.postMessage({ type: "SKIP_WAITING" });
  }
  return <aside className="app-update-notice" role="status">
    <span>Nowa wersja Chmurnika jest gotowa.</span>
    <button type="button" onClick={refresh}>Odśwież <ArrowRight size={16}/></button>
  </aside>;
}
