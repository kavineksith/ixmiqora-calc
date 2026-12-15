// sw.js — Ixmiqora v2.2.1 service worker.
//
// v2.x is a fully static PWA: there is no server and no /api/* to skip.
// Everything the app needs — vendor libs (incl. the sql.js WASM binary),
// compiled SASS/JS bundles, icons and legal docs — is same-origin and
// precached at install, so the ENTIRE application (calculator, history,
// themes, settings, backgrounds) works with zero network access.
//
// INT-07 fixes carried over:
//   - versioned cache name (bump on every release so returning offline
//     clients cannot be served stale chunks forever);
//   - only same-origin requests are intercepted — cross-origin subresources
//     pass through untouched (there are none by design, but the guard stays).

const APP_VERSION = "2.2.1";
const CACHE_NAME = `ixmiqora-${APP_VERSION}`;

// The full app shell (all runtime dependencies are vendored offline).
const PRECACHE_URLS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/assets/css/main.css",
  "/assets/js/app.js",
  "/assets/js/boot-theme.js",
  "/vendor/bootstrap-icons/bootstrap-icons.min.css",
  "/vendor/bootstrap-icons/fonts/bootstrap-icons.woff2",
  "/vendor/bootstrap-icons/fonts/bootstrap-icons.woff",
  "/vendor/animate-css/animate.min.css",
  "/vendor/anime-js/anime.min.js",
  "/vendor/jquery/jquery.min.js",
  "/vendor/sql.js/sql-wasm.js",
  "/vendor/sql.js/sql-wasm.wasm",
  "/favicon.ico",
  "/icons/icon-16.png",
  "/icons/icon-32.png",
  "/icons/icon-48.png",
  "/icons/icon-64.png",
  "/icons/icon-96.png",
  "/icons/icon-128.png",
  "/icons/icon-180.png",
  "/icons/icon-192.png",
  "/icons/icon-256.png",
  "/icons/icon-512.png",
  "/icons/icon-1024.png",
  "/icons/maskable-512.png",
  "/icons/maskable-1024.png",
  "/legal/LICENSE",
  "/legal/PRIVACY.md",
  "/legal/COMPLIANCE.md",
  "/legal/THIRD_PARTY_NOTICES.md",
  "/legal/TERMS.md",
  "/legal/ACCESSIBILITY.md",
  "/legal/SECURITY.md",
  "/legal/CHANGELOG.md",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(new Request(url, { cache: "reload" })),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  // Only handle GET requests.
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // INT-07: cross-origin requests are never intercepted.
  if (url.origin !== self.location.origin) return;

  // Navigations: cache-first for the app shell (the app is fully offline —
  // the network adds nothing; a stale-online page would only risk showing
  // an older version than the cached one).
  if (req.mode === "navigate") {
    event.respondWith(
      caches
        .match(req)
        .then((cached) => cached || caches.match("/index.html"))
        .then(
          (cached) =>
            cached ||
            fetch(req).then((res) => {
              const copy = res.clone();
              caches.open(CACHE_NAME).then((c) => c.put("/index.html", copy));
              return res;
            }),
        ),
    );
    return;
  }

  // Static assets: cache-first, then network (and cache the response).
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((res) => {
          if (res.ok && res.type === "basic") {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(
          () =>
            // Cache miss AND network failure: a valid error Response (never
            // undefined — respondWith(undefined) throws a TypeError).
            new Response("Offline and not cached", {
              status: 503,
              headers: { "Content-Type": "text/plain; charset=utf-8" },
            }),
        );
    }),
  );
});

// Allow the page to trigger immediate activation of a new worker.
self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
