// Shows Abide reminders. It does not store pages or touch the other apps on this site.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'Abide', { body: m.body || 'It’s time to read.', icon: 'abide-icon-192.png', tag: 'abide' }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const w = l.find(c => new URL(c.url).pathname.endsWith('/abide.html'));
    return w ? w.focus() : self.clients.openWindow('abide.html');
  }));
});
