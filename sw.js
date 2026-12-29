const CACHE_NAME = "gbk-shell-v5";
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/portal/",
  "/portal/index.html",
  "/academy/index.html",
  "/academy/masterclass.html",
  "/pricing.html",
  "/shop.html",
  "/manifest.webmanifest",
  "/logo.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(STATIC_ASSETS).catch(() => {})
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Never cache cross-origin APIs, server API routes, or runtime config
  if (
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.endsWith("gbk-config.js")
  ) {
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        const isCacheable =
          res.ok &&
          res.headers.get("cache-control")?.includes("no-store") !== true &&
          (req.destination === "document" ||
            req.destination === "style" ||
            req.destination === "script" ||
            req.destination === "image");

        if (isCacheable) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req);
        if (cached) return cached;
        if (req.mode === "navigate") {
          return (await caches.match("/shop.html")) || (await caches.match("/index.html"));
        }
        return Response.error();
      })
  );
});

