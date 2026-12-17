const APP_CACHE = "talenary-app-v1"; 
const DICT_CACHE = "talenary-dict-v1";
const KEEP = [APP_CACHE, DICT_CACHE];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(["/", "/index.html"])));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => !KEEP.includes(k)).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const { request } = e;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return; // MyMemory etc. go straight to the network
  if (url.searchParams.has("check")) return; // update checks always hit the network

  // Dictionaries: cache-first, only store real JSON
  if (url.pathname.startsWith("/dict/")) {
    e.respondWith(cacheFirst(request, DICT_CACHE, isJson));
    return;
  }

  // Page loads: network-first, fall back to the cached SPA shell
  if (request.mode === "navigate") {
    e.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(APP_CACHE).then((c) => c.put("/index.html", copy));
          return res;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  // Everything else (hashed JS/CSS, icons): cache-first, saved on first use
  e.respondWith(cacheFirst(request, APP_CACHE));
});

async function cacheFirst(request, cacheName, isValid = () => true) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && isValid(res)) cache.put(request, res.clone());
  return res;
}

const isJson = (res) => (res.headers.get("content-type") || "").includes("json");