// ───────────────────────────────────────────────────────────────────────────
// Service Worker AUTODESTRUCTIVO (kill-switch)
//
// Su única función es limpiar instalaciones previas del SW que cacheaban código
// viejo y rompían los fetch() en desarrollo. El navegador detecta este sw.js
// nuevo automáticamente; al activarse borra todas las cachés, se desregistra y
// recarga las pestañas abiertas. Resultado: con solo reabrir la URL una vez en
// cada dispositivo (PC o celular) queda limpio, sin pasos manuales.
//
// El Service Worker REAL (Workbox, para la PWA en producción) está guardado en
// `sw.production.js`. Cuando se prepare la PWA definitiva se restaura desde ahí
// (idealmente migrando a vite-plugin-pwa, que gestiona todo esto solo).
// ───────────────────────────────────────────────────────────────────────────

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 1. Borrar todas las cachés (incluidas las uio-*-v1/v2 antiguas)
      const claves = await caches.keys();
      await Promise.all(claves.map((c) => caches.delete(c)));

      // 2. Desregistrar este Service Worker
      await self.registration.unregister();

      // 3. Recargar todas las pestañas controladas para que carguen sin SW
      const clientes = await self.clients.matchAll({ type: 'window' });
      clientes.forEach((cliente) => cliente.navigate(cliente.url));
    })()
  );
});
