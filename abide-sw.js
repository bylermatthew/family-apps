// Shows Abide reminders and keeps a copy of Abide so it opens without internet. It does not touch the other apps on this site.
const APP = 'abide-app', PAGE = 'abide.html';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(APP).then(c => c.add(new Request(PAGE, { cache: 'reload' }))).catch(() => {}));
});
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET') return;
  // Opening the app: always the newest from the internet, and the saved copy only if that fails or takes over 5 seconds.
  if (q.mode === 'navigate' && u.pathname.endsWith('/' + PAGE)) {
    const net = fetch(q).then(r => {
      if (r.ok && !r.redirected) { const k = r.clone(); e.waitUntil(caches.open(APP).then(c => c.put(PAGE, k)).catch(() => {})); return r; }
      return r.status >= 500 ? saved().then(s => s || r) : r;
    });
    const saved = () => caches.open(APP).then(c => c.match(PAGE)).catch(() => undefined);
    const slow = new Promise(ok => setTimeout(ok, 5000)).then(saved).then(s => s || net);
    e.respondWith(Promise.race([net, slow]).catch(() => saved().then(s => s || Response.error())));
    net.catch(() => {});
  } else if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(APP).then(c => c.match(q).then(s => s || fetch(q).then(r => { if (r.ok || r.type === 'opaque') c.put(q, r.clone()).catch(() => {}); return r; }))));
  }
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'Abide', { body: m.body || 'It’s time to read.', icon: 'abide-icon-192.png', tag: m.tag || 'abide' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const w = l.find(c => new URL(c.url).pathname.endsWith('/abide.html'));
    return w ? w.focus() : self.clients.openWindow('abide.html');
  }));
});
