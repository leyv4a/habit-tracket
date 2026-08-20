const CACHE_VERSION = "habito-v1";
const STATIC_CACHE = `${CACHE_VERSION}-static`;
const PAGES_CACHE = `${CACHE_VERSION}-pages`;

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k.startsWith("habito-") && k !== STATIC_CACHE && k !== PAGES_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return; // mutations go through the offline queue, not SW caching

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache API responses or PIN-gated auth state — those must always
  // reflect the real server, not a stale snapshot.
  if (url.pathname.startsWith("/api/")) return;

  // Static build assets: cache-first, they're content-hashed and immutable.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.open(STATIC_CACHE).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;
        const res = await fetch(request);
        if (res.ok) cache.put(request, res.clone());
        return res;
      })
    );
    return;
  }

  // Page navigations: network-first, falling back to the last cached copy
  // when offline. This is what lets a previously-opened page (e.g. Jornada)
  // still render its shell with no connection.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES_CACHE).then((cache) => cache.put(request, copy));
          }
          return res;
        })
        .catch(() => caches.open(PAGES_CACHE).then((cache) => cache.match(request)))
    );
  }
});
