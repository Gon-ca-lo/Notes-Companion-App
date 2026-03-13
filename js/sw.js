const CACHE_NAME = "indent-tree-v1";

const APP_FILES = [
"/",
"/index.html",

"/css/styles1.css",
"/css/styles2.css",
"/css/styles3.css",
"/css/styles4.css",
"/css/styles5.css",

"/js/convertToJson.js",
"/js/jsonModal.js",
"/js/main.js",
"/js/move.js",
"/js/nodes.js",
"/js/pwa.js",
"/js/render-tree.js",
"/js/render-windows.js",
"/js/sw.js",
"/js/ui-events.js",
"/js/windows.js"
];

// INSTALL
self.addEventListener("install", event => {
  console.log("[SW] Installing");

  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log("[SW] Caching app files");
      return cache.addAll(APP_FILES);
    })
  );

  self.skipWaiting();
});

// ACTIVATE
self.addEventListener("activate", event => {
  console.log("[SW] Activating");

  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.map(key => {
          if (key !== CACHE_NAME) {
            console.log("[SW] Deleting old cache:", key);
            return caches.delete(key);
          }
        })
      )
    )
  );

  self.clients.claim();
});

// FETCH
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then(cached => {

      if (cached) return cached;

      return fetch(event.request).then(networkRes => {

        const copy = networkRes.clone();

        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, copy);
        });

        return networkRes;
      });

    })
  );

});