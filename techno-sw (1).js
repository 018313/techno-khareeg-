/* Techno Khareeg service worker - push + in-page message bridge */
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

function show(title, body, data) {
  return self.registration.showNotification(title || 'تكنو خريج', {
    body: body || 'عندك رسالة جديدة',
    dir: 'rtl', lang: 'ar',
    tag: (data && data.tag) || 'techno-message',
    renotify: true,
    vibrate: [200, 100, 200],
    data: data || {}
  });
}

self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type === 'SHOW_MSG_NOTIFICATION') {
    e.waitUntil(show(d.title || ('رسالة جديدة من ' + (d.fromName || '')), d.text || d.body || 'عندك رسالة جديدة', d));
  }
  if (d.type === 'SHOW_CALL_NOTIFICATION') {
    e.waitUntil(show('مكالمة واردة', (d.fromName || '') + ' يتصل بك', d));
  }
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(show(d.title, d.body, d.data || d));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of list) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});
