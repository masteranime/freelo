const C = 'freelo-v11';
const CORE = ['/', '/index.html', '/app.js?v=11', '/style.css?v=11', '/lang.js?v=11', '/vendor/supabase.js', '/icon.svg', '/icon-192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(CORE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
 const u = new URL(e.request.url);
 if (e.request.method !== 'GET' || u.origin !== location.origin || (u.search && u.search !== '?v=11')) return;
 e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('/'))));
});
self.addEventListener('push', e => {
 let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
 const url = typeof d.url === 'string' && /^\/#\/[a-z]+(\/\d+)?$/.test(d.url) ? d.url : '/';
 e.waitUntil(self.registration.showNotification(String(d.title || 'Freelo').slice(0, 80), { body: String(d.body || '').slice(0, 140), icon: '/icon-192.png', badge: '/icon-192.png', tag: url, data: { url } }));
});
self.addEventListener('notificationclick', e => {
 e.notification.close();
 const url = (e.notification.data && e.notification.data.url) || '/';
 e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
  for (const c of list) if (new URL(c.url).origin === location.origin) { c.navigate(url).catch(() => {}); return c.focus(); }
  return self.clients.openWindow(url);
 }));
});
