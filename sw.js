/* Cuerda: funciona sin conexión después de la primera visita */
const CACHE = 'cuerda-ed7f1f2818';
const FILES = ['./', 'index.html', 'css/app.css', 'css/views.css', 'js/version.js', 'js/config.js', 'js/themes.js', 'js/taste.js', 'js/ai.js', 'js/voz.js', 'js/covers.js', 'js/scenes.js', 'js/views.js', 'js/music.js', 'js/course.js', 'js/ui.js', 'js/app.js', 'js/player.js', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (u.pathname.endsWith('version.json')) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
