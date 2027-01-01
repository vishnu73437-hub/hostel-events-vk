const CACHE_PREFIX = "eventhub-shell-";
const CACHE = CACHE_PREFIX + "v36";
const SHELL = [
  "/",
  "/index.html",
  "/ru/",
  "/events/",
  "/ru/events/",
  "/assets/hostel5.css",
  "/assets/hostel5-startup.css",
  "/assets/hostel5-startup.js",
  "/assets/hostel5.js",
  "/assets/hostel5-workspace.css",
  "/assets/hostel5-workspace.js",
  "/assets/hostel5-door.js",
  "/assets/frame-guard.js",
  "/assets/hostel5-boot.js",
  "/assets/font-loader.js",
  "/assets/vk-mini-app.js",
  "/assets/qrcode.mjs",
  "/assets/hostel5-mark.svg",
  "/assets/hostel5-background.webp",
  "/assets/hostel5-building.webp",
  "/assets/hostel5-brand.webp",
  "/assets/pwa-icon-180.png",
  "/assets/pwa-icon-192.png",
  "/assets/pwa-icon-512.png",
  "/site.webmanifest",
  "/offline.html"
];

async function precacheShell() {
  const cache = await caches.open(CACHE);
  await Promise.all(SHELL.map(async path => {
    try {
      const request = new Request(path, { cache: "reload" });
      const response = await fetch(request);
      if (!response.ok) return;
      await cache.put(request, response);
    } catch {}
  }));
}

// Do not call skipWaiting() here. A new worker waits until the page posts
// SKIP_WAITING from the update-ready prompt, so a deploy never swaps the
// running app silently under the user.
self.addEventListener("install", event => {
  event.waitUntil(precacheShell());
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

async function offlineResponse() {
  const cache = await caches.open(CACHE);
  const offlinePage = await cache.match("/offline.html");
  if (offlinePage) return offlinePage;
  return new Response("EventHub is offline and this resource is not cached.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
  });
}

async function networkFirst(request, fallbackPath) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, { cache: "no-store" });
    if (response.ok && response.type !== "opaque") {
      try { await cache.put(request, response.clone()); } catch {}
      return response;
    }
    const cachedResponse = await cache.match(request, { ignoreSearch: true });
    if (cachedResponse) return cachedResponse;
    if (fallbackPath) {
      const fallback = await cache.match(fallbackPath);
      if (fallback) return fallback;
    }
    return response;
  } catch {
    // Match without the query string so versioned URLs can use the
    // unversioned assets included in the install-time shell cache.
    const cachedResponse = await cache.match(request, { ignoreSearch: true });
    if (cachedResponse) return cachedResponse;
    if (fallbackPath) {
      const fallback = await cache.match(fallbackPath);
      if (fallback) return fallback;
    }
    const offlinePage = await cache.match("/offline.html");
    if (offlinePage) return offlinePage;
    return new Response("EventHub is offline and this resource is not cached.", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" }
    });
  }
}

// OAuth callbacks and VK launch links can carry temporary parameters in the
// query string. Those requests stay network-only and are never stored, but
// they still fall back to the cached shell when the device is offline.
async function networkOnlyNavigation(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, { cache: "no-store" });
    if (response.ok) return response;
    const fallback = await cache.match("/index.html");
    return fallback || response;
  } catch {
    const cachedResponse = await cache.match(request, { ignoreSearch: true });
    if (cachedResponse) return cachedResponse;
    const fallback = await cache.match("/index.html");
    if (fallback) return fallback;
    return offlineResponse();
  }
}

async function staleWhileRevalidate(event, request) {
  const cache = await caches.open(CACHE);
  const cached = (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true }));
  const requestUrl = new URL(request.url);
  const refresh = fetch(request).then(response => {
    if (response.ok && response.type !== "opaque") {
      const stored = (async () => {
        await cache.put(request, response.clone());
        // Keep one cached copy per asset path so an older versioned URL can
        // never answer an offline request after a deploy.
        try {
          const keys = await cache.keys();
          await Promise.all(keys.map(key => {
            const keyUrl = new URL(key.url);
            if (keyUrl.pathname === requestUrl.pathname && keyUrl.search !== requestUrl.search) return cache.delete(key);
          }));
        } catch {}
      })().catch(() => {});
      if (event.waitUntil) event.waitUntil(stored);
    }
    return response;
  }).catch(() => null);
  if (cached) return cached;
  const response = await refresh;
  if (response) return response;
  return offlineResponse();
}

self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("sync", event => {
  if (event.tag !== "eventhub-scan-sync") return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true })
      .then(clients => clients.forEach(client => client.postMessage({ type: "eventhub-sync-scans" })))
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // API and authentication traffic is always network-only.
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/auth/")) return;
  if (request.headers.has("Authorization")) return;

  if (request.mode === "navigate" && url.search) {
    // OAuth callbacks and other temporary auth hand-offs may carry codes,
    // state values or pending tokens. Never persist those request URLs.
    event.respondWith(networkOnlyNavigation(request));
    return;
  }

  if (request.mode === "navigate" || url.pathname === "/" || url.pathname === "/index.html") {
    event.respondWith(networkFirst(request, "/index.html"));
    return;
  }

  const staticAsset = url.pathname === "/site.webmanifest" ||
    (url.pathname.startsWith("/assets/") && /\.(?:css|js|mjs|svg|png|webp|webmanifest|woff2?)$/i.test(url.pathname));

  if (staticAsset) event.respondWith(staleWhileRevalidate(event, request));
});
