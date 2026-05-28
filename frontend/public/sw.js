importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.4.1/workbox-sw.js');

if (workbox) {
  console.log('🚀 Workbox cargado correctamente.');

  // Permitir a la versión activa tomar el control de inmediato
  workbox.core.clientsClaim();
  self.skipWaiting();

  // Nombres de caché semánticos
  const CACHE_NAME_STATIC = 'uio-static-v2';
  const CACHE_NAME_REPORTS = 'uio-reports-v2';
  const CACHE_NAME_IMAGES = 'uio-images-v2';

  // Limpiar cachés de versiones anteriores al activar el nuevo SW
  self.addEventListener('activate', (event) => {
    const vigentes = [CACHE_NAME_STATIC, CACHE_NAME_REPORTS, CACHE_NAME_IMAGES];
    event.waitUntil(
      caches.keys().then((claves) =>
        Promise.all(
          claves.filter((c) => !vigentes.includes(c)).map((c) => caches.delete(c))
        )
      )
    );
  });

  // 1. Precache de elementos críticos en install event (App Shell + Mapa base + Geofence)
  self.addEventListener('install', (event) => {
    event.waitUntil(
      caches.open(CACHE_NAME_STATIC).then((cache) => {
        return cache.addAll([
          '/',
          '/index.html',
          '/favicon.svg',
          '/manifest.json',
          '/icons/icon-192.png',
          '/icons/icon-512.png',
          '/data/dmq.geojson',
          '/tiles/quito.pmtiles'
        ]).catch(err => {
          console.error('Error durante el precache del SW:', err);
        });
      })
    );
  });

  // 2. Cache First para archivos estáticos de la aplicación (Assets compilados, fuentes, etc.)
  workbox.routing.registerRoute(
    ({ request }) => 
      request.destination === 'style' || 
      request.destination === 'script' || 
      request.destination === 'font' ||
      request.destination === 'document' ||
      (request.destination === 'image' && request.url.includes('/icons/')),
    new workbox.strategies.CacheFirst({
      cacheName: CACHE_NAME_STATIC,
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200],
        }),
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 100,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 días
        }),
      ],
    })
  );

  // Soporte para solicitudes parciales (Range Requests) para el archivo PMTiles
  workbox.routing.registerRoute(
    ({ url }) => url.pathname.endsWith('.pmtiles') || url.pathname.includes('/tiles/'),
    new workbox.strategies.CacheFirst({
      cacheName: CACHE_NAME_STATIC,
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200, 206],
        }),
        new workbox.rangeRequests.RangeRequestsPlugin(),
      ],
    })
  );

  // 3. Stale-While-Revalidate: Datos JSON de la API (reportes, categorías, filtros)
  workbox.routing.registerRoute(
    ({ url }) => url.pathname.includes('/api/reports') && !url.pathname.includes('/foto'),
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: CACHE_NAME_REPORTS,
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200],
        }),
      ],
    })
  );

  // 4. Network First: Fotos de reportes para que carguen frescas de red y tengan offline fallback
  workbox.routing.registerRoute(
    ({ url, request }) => 
      request.destination === 'image' && 
      (url.href.includes('storage') || url.pathname.includes('/storage/') || url.href.includes('supabase')),
    new workbox.strategies.NetworkFirst({
      cacheName: CACHE_NAME_IMAGES,
      plugins: [
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200],
        }),
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 50,
          maxAgeSeconds: 7 * 24 * 60 * 60, // 7 días
        }),
      ],
    })
  );

} else {
  console.error('❌ Workbox falló al cargar en el Service Worker.');
}
