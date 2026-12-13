// 껍데기 파일만 저장해 두고, 포털 화면(구글)은 항상 새로 불러옵니다.
// 사진·아이콘은 저장해 둔 것을 바로 쓰고 뒤에서 새로 받아 둡니다(두 번째 방문부터 즉시 표시). 페이지 파일은 항상 새로 받습니다.
const CACHE = "tenantportal-v6";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "char-duo.png", "char-yong-wave.png", "char-bong-cheer.png", "yeosu-bridge-night.webp", "yeosu-bridge-night-sm.webp", "char-3d.webp"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || e.request.method !== "GET") return;
  if (/\.(webp|jpg|png)$/.test(url.pathname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
      if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
      return net;
    })));
    return;
  }
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
