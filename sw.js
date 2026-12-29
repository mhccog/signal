/* Bump CACHE on every deploy so the next visit refreshes offline files. */
const CACHE = "signal-v10";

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
  "./js/charts.js",
  "./data/drills.json",
  "./data/pages.json",
  "./data/progress.json",
  "./manifest.webmanifest",
  "./favicon.png",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./media/spt-01.webp",
  "./media/spt-02.webp",
  "./media/spt-03.webp",
  "./media/spt-04.webp",
  "./media/spt-05.webp",
  "./media/spt-06.webp",
  "./media/spt-07.webp",
  "./media/spt-08.webp",
  "./media/spt-09.webp",
  "./media/spt-10.webp",
  "./media/spt-11.webp",
  "./media/spt-12.webp",
  "./media/spt-13.webp",
  "./media/spt-14.webp",
  "./media/spt-15.webp",
  "./media/spt-16.webp",
  "./media/spt-17.webp",
  "./media/spt-18.webp",
  "./media/spt-19.webp",
  "./media/spt-20.webp",
  "./media/extra-home-hardware.webp",
  "./media/extra-drills-ironmonger.webp",
  "./media/extra-plan-shoe-repairs.webp",
  "./media/extra-courses-bookshop.webp",
  "./media/extra-social-yard.webp",
  "./media/extra-sig-04-cobbler-shop.webp",
  "./media/extra-sig-04-cobbler-bench.webp",
  "./media/extra-sig-05-framing.webp",
  "./media/extra-sig-06-bookshop.webp",
  "./media/extra-evd-06-cafe.webp",
  "./media/ppl-01.webp",
  "./media/ppl-04.webp",
  "./media/ppl-05.webp",
  "./media/ppl-06.webp",
  "./media/ppl-07.webp",
  "./media/ppl-08.webp",
  "./media/evd-01.webp",
  "./media/evd-02.webp",
  "./media/evd-03.webp",
  "./media/evd-06.webp",
  "./media/evd-07.webp",
  "./media/sig-01.webp",
  "./media/sig-03.webp",
  "./media/sig-04-junk-shop-closed.webp",
  "./media/sig-08.webp",
  "./media/sys-07.webp",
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
