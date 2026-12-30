const CACHE = "sumo-beya-f2c0ae2c1595", FILES = ["./","fonts/OFL.txt","fonts/fonts.css","icons/180.png","icons/192.png","icons/512.png","js/arena.js","js/audio/notes.js","js/audio/sfx.js","js/audio/synth.js","js/big.js","js/bout.js","js/core.js","js/data.js","js/dom.js","js/face.js","js/facs.js","js/main.js","js/move.js","js/paint.js","js/rng.js","js/saves.js","js/scene.js","js/sprites.js","js/venue.js","manifest.webmanifest","offline.css","offline.js","style.css"];
// 機内用。ゲームの全ファイルを端末に入れ、通信なしで開けるようにする。
// CACHE と FILES は tools/offline.mjs が先頭に書き足す。中身が変わると CACHE の名前も変わる
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))))); // 1つでも取れなければ入れ替えない
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(names => Promise.all(names.filter(n => n.startsWith('sumo-beya-') && n !== CACHE).map(n => caches.delete(n))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(c => c.match(key, { ignoreSearch: true, ignoreVary: true })).then(r => r ?? fetch(e.request)));
});
