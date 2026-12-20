/* 泡泡听说 BubbleTalk Service Worker：离线可打开 + 秒开。
   策略：同源 GET 一律「先网络、失败回落缓存」——发新版后能立刻更新，断网照常用。
   注意：TTS 音色与语音识别走浏览器/系统能力，不经过本 SW，需联网的部分不受离线缓存影响。 */
const CACHE = 'bubbletalk-v5';
const QS = self.location.search || '';
const CORE = [
  './', './index.html', './data.js', './extra.js', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png'
].map(u => u + QS);

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
