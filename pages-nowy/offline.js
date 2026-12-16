// Installed on request only. The scope, cache family and inventory are
// independent of the existing /chmurnik/ worker and all sibling sites.
const prefix = "nowy-chmurnik:";
const version = prefix + "__REVISION__";
const assets = /* PREVIEW_ASSETS */ {};
const home = new URL("./", self.location.href).pathname;
const photos = Object.keys(assets).filter(path => path.includes("/assets/clouds/") && path.endsWith(".jpg"));
const request = path => new Request(new URL(path, self.location.href), { cache: "reload", integrity: assets[path] });

self.addEventListener("install", event => {
  event.waitUntil(caches.open(version).then(cache => cache.addAll(Object.keys(assets).map(request))));
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("message", event => {
  // Answer a same-site language switch on a dedicated reply port. Do not
  // pass any URL, data or list of files out of this installation.
  if (event.data?.type === "CHMURNIK_CHECK_EDITION" && event.ports?.[0]) {
    const port = event.ports[0];
    event.waitUntil((async () => {
      const cache = await caches.open(version);
      const saved = new Set((await cache.keys()).map(item => new URL(item.url).pathname));
      const required = Object.keys(assets).filter(path => /\.(?:html|css|js)$/.test(path));
      port.postMessage(required.length > 0 && required.every(path => saved.has(path)));
    })().catch(() => port.postMessage(false)));
    return;
  }
  const download = event.data?.type === "CACHE_ATLAS";
  if (!download && event.data?.type !== "ATLAS_STATUS") return;
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    const saved = new Set((await cache.keys()).map(item => new URL(item.url).pathname));
    const missing = photos.filter(path => !saved.has(path));
    if (download && missing.length) await cache.addAll(missing.map(request));
    event.source?.postMessage(download ? { type: "CHMURNIK_ATLAS_CACHED" } :
      { type: "CHMURNIK_ATLAS_STATUS", count: photos.length - missing.length });
  })().catch(() => event.source?.postMessage({ type: "CHMURNIK_ATLAS_CACHE_FAILED" })));
});

self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  const path = url.pathname === home ? home + "index.html" : url.pathname;
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !Object.hasOwn(assets, path)) return;
  const cached = async () => (await caches.open(version)).match(path);
  if (event.request.mode === "navigate") {
    event.respondWith(fetch(event.request, { cache: "no-cache" }).catch(cached));
  } else {
    event.respondWith(cached().then(found => found || fetch(event.request)));
  }
});
