// 오늘 뭐하지? — 푸시 알림만 다루는 서비스 워커 (화면 파일을 저장해두지 않아서, 고친 내용은 바로 반영돼요)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', event => {
  let j = {};
  try { j = event.data ? event.data.json() : {}; } catch (e) { j = { notification: { body: event.data ? event.data.text() : '' } }; }
  const n = j.notification || (j.data && (j.data.title || j.data.body) ? j.data : null) || j;
  const title = n.title || '오늘 뭐하지?';
  const link = (j.fcmOptions && j.fcmOptions.link) || (j.data && j.data.link) || './';
  event.waitUntil(self.registration.showNotification(title, {
    body: n.body || '데이트 계획이 바뀌었어요',
    icon: n.icon || 'icons/icon-192.png',
    badge: 'icons/icon-192.png',
    tag: 'plan',
    renotify: true,
    data: { link }
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const url = new URL((event.notification.data && event.notification.data.link) || './', self.registration.scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if (c.url.startsWith(self.registration.scope)) { await c.focus(); return; } }
    await self.clients.openWindow(url);
  })());
});
