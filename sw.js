/* Offline shell. Reviews work with no connection; lookups need one. */
const CACHE = "vocario-v35";
const SHELL = ["./", "./index.html", "./privacy.html", "./manifest.webmanifest", "./signature.css?v=31", "./fonts.css?v=31", "./bungee.ttf", "./pixelify.ttf", "./jersey.ttf", "./rubik.ttf", "./sparks.js?v=31", "./vocario_share.js?v=31", "./app-192.png", "./tab-32.png", "./tab.svg", "./mascot/wave.png", "./mascot/read.png", "./mascot/think.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if(e.request.method !== "GET") return;
  // Never cache dictionary responses.
  if(/dictionaryapi\.dev|datamuse\.com|wiktionary\.org/.test(url.hostname)) return;

  if(e.request.mode === "navigate"){
    e.respondWith(fetch(e.request).catch(() => caches.match("./index.html")));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
      if(res.ok && url.origin === location.origin){
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => hit))
  );
});
