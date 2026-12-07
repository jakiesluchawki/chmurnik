const CACHE_PREFIX = "chmurnik-";
const BUILD_VERSION = "__CHMURNIK_BUILD_VERSION__";
const VERSION = `${CACHE_PREFIX}${BUILD_VERSION.includes("__CHMURNIK") ? "development" : BUILD_VERSION}`;
const BASE = new URL("./", self.location.href).pathname;
const RUNTIME_ASSETS = /* __CHMURNIK_RUNTIME_ASSETS__ */ [];
const ENTRY_INTEGRITY = /* __CHMURNIK_ENTRY_INTEGRITY__ */ {};
const ATLAS_HASHES = /* __CHMURNIK_ATLAS_HASHES__ */ {};
const ATLAS_ALIASES = /* __CHMURNIK_ATLAS_ALIASES__ */ {};
const CLOUD_PHOTOS = [
  "altocumulus-lenticularis-nyons.jpg",
  "altocumulus-mackerel.jpg",
  "altocumulus.jpg",
  "altostratus-sterling.jpg",
  "altostratus-undulatus-dulles.jpg",
  "altostratus.jpg",
  "cirrocumulus-bergsfjorden.jpg",
  "cirrocumulus-tallinn.jpg",
  "cirrocumulus.jpg",
  "cirrostratus-elko.jpg",
  "cirrostratus-faint-halo.jpg",
  "cirrostratus.jpg",
  "cirrus-elko.jpg",
  "cirrus-uncinus-new-jersey.jpg",
  "cirrus.jpg",
  "cumulonimbus-calvus.jpg",
  "cumulonimbus-incus-krakow.jpg",
  "cumulonimbus.jpg",
  "cumulus-humilis-schwarzwald.jpg",
  "cumulus-mediocris.jpg",
  "cumulus.jpg",
  "nimbostratus-hockenheim-1.jpg",
  "nimbostratus-hockenheim-2.jpg",
  "nimbostratus.jpg",
  "stratocumulus-ewing.jpg",
  "stratocumulus-jastrzebie.jpg",
  "stratocumulus.jpg",
  "stratus-sterling.jpg",
  "stratus-virga-elko.jpg",
  "stratus.jpg",
];
const APP_SHELL = [
  BASE,
  `${BASE}manifest.webmanifest`,
  `${BASE}assets/atmosphere-still-life-960.avif`,
  `${BASE}assets/atmosphere-still-life-960.webp`,
  `${BASE}assets/atmosphere-still-life-1536.avif`,
  `${BASE}assets/atmosphere-still-life-1536.webp`,
  `${BASE}assets/observer-guide-still-life-720.avif`,
  `${BASE}assets/observer-guide-still-life-720.webp`,
  ...["convection-still-life", "wind-profile-still-life", "upper-atmosphere/noctilucent-clouds-laboe"]
    .flatMap(name => ["720.avif", "720.webp", "1280.avif", "1280.webp"]
      .map(size => `${BASE}assets/${name}-${size}`)),
  `${BASE}fonts/Roobert-Regular.woff2`,
  `${BASE}fonts/Roobert-Bold.woff2`,
  `${BASE}fonts/Roobert-RegularItalic.woff2`,
  `${BASE}fonts/Romie-Regular.woff2`,
  `${BASE}brand/chmurnik-wordmark.png`,
  `${BASE}icons/icon-192.png`,
  ...RUNTIME_ASSETS.map((file) => `${BASE}${file}`),
];
const shellPaths = new Set(APP_SHELL);

self.addEventListener("install", (event) => {
  // A new release may arrive before the previous HTML expires in the HTTP
  // cache. Keep addAll atomic and reject mixed releases during CDN propagation.
  const requests = APP_SHELL.map(path => {
    const file = path === BASE ? "index.html" : path.slice(BASE.length);
    if (!Object.hasOwn(ENTRY_INTEGRITY, file)) return path;
    return new Request(new URL(path, self.location.href), { cache: "reload", integrity: ENTRY_INTEGRITY[file] });
  });
  event.waitUntil(caches.open(VERSION).then(cache => cache.addAll(requests)));
});

async function activateVersion() {
  const previous = [];
  for (const key of await caches.keys()) {
    if (!key.startsWith(CACHE_PREFIX) || key === VERSION) continue;
    const cache = await caches.open(key);
    if (await cache.match(BASE)) previous.push({ key, cache });
  }
  const current = await caches.open(VERSION);
  // Retain downloaded atlas photos only when their bytes match this release.
  // Complete every copy before deleting old caches, including on quota failure.
  for (const file of CLOUD_PHOTOS) {
    if (!ATLAS_HASHES[file] || ATLAS_ALIASES[file]) continue;
    const url = `${BASE}assets/clouds/${file}`;
    for (const { cache } of previous) {
      const response = await cache.match(url);
      if (!response?.ok) continue;
      const digest = await crypto.subtle.digest("SHA-256", await response.clone().arrayBuffer());
      const hash = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, "0")).join("");
      if (hash !== ATLAS_HASHES[file]) continue;
      await current.put(url, response);
      break;
    }
  }
  await Promise.all(previous.map(({ key }) => caches.delete(key)));
  await self.clients.claim();
}

self.addEventListener("activate", (event) => {
  event.waitUntil(activateVersion());
});

async function updateAtlas(source, download) {
  const cache = await caches.open(VERSION);
  const known = new Set((await cache.keys()).map(request => request.url));
  // Some full-size photographs are already in the workshop shell. Count
  // these aliases once, without fetching or decoding any images on a visit.
  const missing = CLOUD_PHOTOS.map(file => BASE + (ATLAS_ALIASES[file] || "assets/clouds/" + file))
    .filter(path => !known.has(new URL(path, self.location.href).href));
  if (!download) {
    source?.postMessage({ type: "CHMURNIK_ATLAS_STATUS", count: CLOUD_PHOTOS.length - missing.length });
    return;
  }
  if (missing.length) await cache.addAll(missing);
  source?.postMessage({ type: "CHMURNIK_ATLAS_CACHED" });
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }
  const download = event.data?.type === "CACHE_ATLAS";
  if (!download && event.data?.type !== "ATLAS_STATUS") return;
  event.waitUntil(updateAtlas(event.source, download).catch(() => {
    if (download) event.source?.postMessage({ type: "CHMURNIK_ATLAS_CACHE_FAILED" });
  }));
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) {
    return;
  }

  if (event.request.mode === "navigate") {
    const workshop = `${BASE}pogoda-preview/index.html`;
    const useWorkshop = shellPaths.has(workshop)
      && (url.pathname === workshop || url.pathname === `${BASE}pogoda-preview/`);
    event.respondWith(fetch(event.request, { cache: "no-cache" }).catch(async () => {
      const cache = await caches.open(VERSION);
      return cache.match(useWorkshop ? workshop : BASE);
    }));
    return;
  }

  const path = url.pathname;
  const prefix = `${BASE}assets/clouds/`;
  const alias = path.startsWith(prefix) && Object.hasOwn(ATLAS_ALIASES, path.slice(prefix.length))
    ? ATLAS_ALIASES[path.slice(prefix.length)] : null;
  // Match only the static shell using the same bare keys as cache.addAll.
  // Module and preload requests can otherwise miss the cache on Vary: Origin.
  const key = alias ? `${BASE}${alias}` : !url.search && shellPaths.has(path) ? path : event.request;
  const match = caches.open(VERSION).then(cache => cache.match(key));
  event.respondWith(match.then((cached) => {
    if (cached) return cached;
    return fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          event.waitUntil(caches.open(VERSION).then((cache) => cache.put(event.request, copy)));
        }
        return response;
      })
      .catch(() => Response.error());
  }));
});
