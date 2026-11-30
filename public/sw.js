/* NEW LEARN — lightweight installable PWA service worker */
const CACHE_NAME = "newlearn-shell-v3";
const PRECACHE = ["/icons/icon-192.png", "/icons/icon-512.png"];

const isDevPreviewHost =
  self.location.hostname === "localhost" ||
  self.location.hostname === "127.0.0.1" ||
  self.location.hostname.startsWith("ais-dev-");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => (key === CACHE_NAME && !isDevPreviewHost ? undefined : caches.delete(key))),
        ),
      )
      .then(() => {
        if (isDevPreviewHost) return undefined;
        return caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE));
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) =>
            !isDevPreviewHost && key === CACHE_NAME ? undefined : caches.delete(key),
          ),
        ),
      )
      .then(() => (isDevPreviewHost ? self.registration.unregister() : undefined))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (isDevPreviewHost) return;

  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/_next/")) {
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === "basic") {
            const clone = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request)),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.ok && response.type === "basic") {
          const ct = response.headers.get("content-type") || "";
          if (!ct.includes("text/html")) {
            const clone = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
        }
        return response;
      });
    }),
  );
});
