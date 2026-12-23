/* 泡泡听说 BubbleTalk Service Worker：离线可打开 + 秒开。
   策略：同源 GET 一律「先网络、失败回落缓存」——发新版后能立刻更新，断网照常用。
   注意：TTS 音色与语音识别走浏览器/系统能力，不经过本 SW，需联网的部分不受离线缓存影响。 */
const CACHE = 'bubbletalk-v21';
const QS = self.location.search || '';
const CORE = [
  './', './index.html', './data.js?v=10', './extra.js?v=10', './ipa.js?v=10', './stage.js?v=11', './phonics.js?v=10', './manifest.webmanifest?v=8',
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
    /* cache:'no-store' 强制走网络、绕过浏览器 HTTP 启发式缓存：
       否则改版后服务器没设 Cache-Control，手机容易拿到旧 data.js 配上新 index.html，出现 undefined 分类。 */
    fetch(req, {cache:'no-store'})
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
