// A failed first install leaves serviceWorker.ready pending even on the next
// click. Ask for the same script again only when our page has no controller.
export async function downloadAtlas(container, scriptURL, signal) {
  if (signal.aborted) return;
  let worker = container.controller;
  if (worker?.scriptURL !== scriptURL) {
    const registration = await container.register(scriptURL);
    worker = registration.active || registration.waiting || registration.installing;
  }
  if (signal.aborted) return;
  if (worker?.scriptURL !== scriptURL) throw new Error("Missing atlas worker");

  if (worker.state !== "activated") {
    await new Promise(resolve => {
      const check = () => {
        if (!signal.aborted && worker.state !== "activated" && worker.state !== "redundant") return;
        worker.removeEventListener("statechange", check);
        signal.removeEventListener("abort", check);
        resolve();
      };
      worker.addEventListener("statechange", check);
      signal.addEventListener("abort", check);
      check();
    });
  }
  if (signal.aborted) return;
  if (worker.state !== "activated") throw new Error("Offline installation failed");
  worker.postMessage({ type: "CACHE_ATLAS" });
}
