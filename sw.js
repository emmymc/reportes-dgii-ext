// Permite abrir la app sin internet. Siempre intenta primero la versión nueva.
const CACHE = 'dgii-v3';
const BASE = ['./', 'index.html', 'estilos.css', 'app.js', 'acceso.js', 'firebase-config.js', 'manifest.json', 'icon-192.png', 'icon.png', 'apple-touch-icon.png', 'logo-claro.png', 'logo-oscuro.png', 'privacidad.html', 'terminos.html',
  'lib/firebase-app-compat.js', 'lib/firebase-auth-compat.js', 'lib/firebase-firestore-compat.js', 'lib/pdf.min.js', 'lib/pdf.worker.min.js'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('dgii-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || (u.origin !== location.origin && !/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return; // los datos y las cuentas van directo a Firebase
  e.respondWith(fetch(r).then(x => {
    if ((x.ok || x.type === 'opaque') && !u.search.includes('oobCode')) { const c = x.clone(); e.waitUntil(caches.open(CACHE).then(k => k.put(r, c))); }
    return x;
  }).catch(async () => await caches.match(r, { ignoreSearch: u.origin === location.origin }) || (r.mode === 'navigate' ? caches.match('index.html') : Response.error())));
});
