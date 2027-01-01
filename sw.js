// Service worker: keeps the app shell for weak connections and shows phone alerts.
// Change VERSION here, in index.html, lang.js and js/data.js whenever a script or style changes.
const VERSION = '35';
const CACHE = 'freelo-v' + VERSION;
const SCRIPTS = [
  'data',
  'icons',
  'utils',
  'world',
  'art',
  'ui',
  'account',
  'search',
  'home',
  'found',
  'photos',
  'item',
  'give',
  'hidden',
  'kind',
  'matches',
  'mine',
  'needs',
  'chat',
  'profile',
  'admin',
  'pages',
  'points',
  'visits',
  'main',
];
const SHELL = [
  '/',
  '/index.html',
  `/style.css?v=${VERSION}`,
  `/lang.js?v=${VERSION}`,
  ...SCRIPTS.map(name => `/js/${name}.js?v=${VERSION}`),
  '/vendor/supabase.js',
  '/fonts/hind-400.woff2',
  '/icon.svg',
  '/icon-192.png',
];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)));
});

self.addEventListener('activate', e => {
  const dropOld = caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))));
  e.waitUntil(dropOld.then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  const versioned = url.search === '?v=' + VERSION;
  if (
    e.request.method !== 'GET' ||
    url.origin !== location.origin ||
    url.pathname.startsWith('/api/') ||
    (url.search && !versioned)
  )
    return;
  const fromNetwork = () =>
    fetch(e.request).then(res => {
      if (res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    });
  // files with a version never change, so the saved copy is safe to use first
  // the home page opens from the saved copy at once, and a fresh copy is saved for next time
  if (e.request.mode === 'navigate' && url.pathname === '/') {
    const fresh = fromNetwork();
    e.waitUntil(fresh.catch(() => {}));
    e.respondWith(
      caches
        .open(CACHE)
        .then(c => c.match('/'))
        .then(hit => hit || fresh),
    );
  } else if (versioned) e.respondWith(caches.match(e.request).then(hit => hit || fromNetwork()));
  else e.respondWith(fromNetwork().catch(() => caches.match(e.request).then(hit => hit || caches.match('/'))));
});

self.addEventListener('push', e => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data && e.data.text() };
  }
  const url = typeof d.url === 'string' && /^\/#\/[a-z]+(\/\d+)?$/.test(d.url) ? d.url : '/';
  // the important ones stay on the screen until the person looks at them
  const big = /chosen|said yes|reserved|what you need|did you g/i.test(String(d.title || ''));
  e.waitUntil(
    self.registration.showNotification(String(d.title || 'Freelo').slice(0, 80), {
      body: String(d.body || '').slice(0, 140),
      icon: '/icon-192.png',
      badge: '/icon-192.png',
      tag: url,
      renotify: true, // ring again when a newer alert replaces an old one
      silent: false,
      requireInteraction: big,
      vibrate: big ? [300, 120, 300, 120, 500] : [200, 100, 200],
      data: { url },
    }),
  );
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list)
        if (new URL(c.url).origin === location.origin) {
          c.navigate(url).catch(() => {});
          return c.focus();
        }
      return self.clients.openWindow(url);
    }),
  );
});
