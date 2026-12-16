// Do not leave a working exercise for an unavailable edition. The target's
// own worker can confirm its public files. Only check the two fixed entry
// documents online, never the current hash, query, report or journal.
export function checkSaved(folder, browser) {
  return new Promise(resolve => {
    let port, finished = false;
    const finish = ready => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      port?.close();
      resolve(ready);
    };
    const timer = setTimeout(() => finish(false), 1200);
    async function check() {
      const service = browser.navigator.serviceWorker;
      if (!service?.getRegistration || !browser.MessageChannel) return finish(false);
      const registration = await service.getRegistration(folder.href);
      const worker = registration?.active;
      if (finished || registration?.scope !== folder.href || worker?.state !== "activated" ||
        worker.scriptURL !== new URL("offline.js",folder).href) return finish(false);
      const {port1,port2} = new browser.MessageChannel();
      port = port1;
      port1.onmessage = ({ data }) => finish(data === true);
      port1.onmessageerror = () => finish(false);
      worker.postMessage({type:"CHMURNIK_CHECK_EDITION"},[port2]);
    }
    check().catch(() => finish(false));
  });
}

export async function canOpen(target, page, browser = globalThis) {
  if (target !== "pl" && target !== "en") return false;
  const folder = new URL(target === "pl" ? "../nowy/" : "../en/", page.href);
  if (await checkSaved(folder, browser)) return true;
  const entry = page.pathname.endsWith("/pogoda.html") ? "pogoda.html" : "index.html";
  const request = new AbortController();
  const timer = setTimeout(() => request.abort(), 6000);
  try {
    const response = await browser.fetch(new URL(entry,folder), {
      cache:"no-store", mode:"same-origin", redirect:"error", credentials:"omit",
      referrerPolicy:"no-referrer", signal:request.signal,
    });
    if (!response.ok) return false;
    const html = await response.text();
    return html.includes('<html lang="' + target + '">') && html.includes('src="' + folder.pathname + 'ui/');
  } catch {
    return false;
  } finally { clearTimeout(timer); }
}
