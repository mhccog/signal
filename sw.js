/* Bump CACHE on every deploy so the next visit refreshes offline files. */
const CACHE = "signal-v6";

const ASSETS = [
  "./",
  "./index.html",
  "./css/app.css",
  "./js/app.js",
  "./js/dom.js",
  "./js/player.js",
  "./js/progress.js",
  "./js/schedule.js",
  "./js/scenes.js",
  "./js/select.js",
  "./js/visuals.js",
  "./data/drills.json",
  "./data/pages.json",
  "./data/progress.json",
  "./manifest.webmanifest",
  "./favicon.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./media/desire-line.jpg",
  "./media/spar-to-let.jpg",
  "./media/bexhill-empty.jpg",
  "./media/walsham-empty.jpg",
  "./media/pickworth-steps.jpg",
  "./media/tivoli-menu.jpg",
].map((path) => new URL(path, self.location).href);

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith("/sw.js")) return;
  event.respondWith(fromCache(request));
});

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request, { ignoreSearch: true });
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response && response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    if (request.mode === "navigate") {
      return (await cache.match(new URL("./index.html", self.location).href))
        || (await cache.match(new URL("./", self.location).href));
    }
    throw error;
  }
}
