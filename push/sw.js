// Réception des notifications ATHLY (Web Push).
// Portée limitée au dossier /push/ : il ne gère QUE les notifications,
// jamais le chargement de l'appli (pas de cache, pas d'interception).

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (_) {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'ATHLY';
  const options = {
    body: data.body || 'Nouveau message',
    tag: data.tag || 'athly',
    renotify: true,
    icon: '../icons/Icon-192.png',
    badge: '../icons/Icon-192.png',
    data: { url: new URL('../', self.registration.scope).href },
  };
  event.waitUntil((async () => {
    await self.registration.showNotification(title, options);
    // Pastille sur l'icône de l'appli (si le téléphone le permet)
    try {
      if (self.navigator && self.navigator.setAppBadge) await self.navigator.setAppBadge();
    } catch (_) {}
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || new URL('../', self.registration.scope).href;
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (c.url.startsWith(url) && 'focus' in c) return c.focus();
    }
    return self.clients.openWindow(url);
  })());
});
