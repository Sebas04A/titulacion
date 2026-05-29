// ───────────────────────────────────────────────────────────────────────────
// Service Worker (fuente) para vite-plugin-pwa en modo injectManifest.
//
// vite-plugin-pwa inyecta aquí `self.__WB_MANIFEST` (el listado de assets con
// hash del build) y empaqueta este archivo a dist/sw.js. La registración la
// maneja el plugin SOLO en producción; en dev no se registra ningún SW.
//
// Mantiene la estrategia de caché original del proyecto:
//   - Precache del app shell + assets (inyectado, sin el pmtiles de 21 MB)
//   - PMTiles: CacheFirst con Range Requests (se cachea al usarse, no en install)
//   - /api/reports: Stale-While-Revalidate
//   - Fotos de reportes: Network First con fallback offline
// ───────────────────────────────────────────────────────────────────────────
import { clientsClaim } from 'workbox-core';
import {
  precacheAndRoute,
  createHandlerBoundToURL,
} from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';
import {
  CacheFirst,
  StaleWhileRevalidate,
  NetworkFirst,
} from 'workbox-strategies';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { RangeRequestsPlugin } from 'workbox-range-requests';

self.skipWaiting();
clientsClaim();

const CACHE_REPORTS = 'uio-reports';
const CACHE_IMAGES = 'uio-images';
const CACHE_TILES = 'uio-tiles';

// 1. Precache del app shell + assets con hash (inyectado por vite-plugin-pwa).
//    El pmtiles de 21 MB queda excluido por maximumFileSizeToCacheInBytes.
precacheAndRoute(self.__WB_MANIFEST);

// 2. Fallback de navegación SPA → index.html (permite abrir la app offline).
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

// 3. PMTiles del mapa base: CacheFirst con soporte de Range Requests.
//    Se cachea bajo demanda al usarse (no satura la instalación).
registerRoute(
  ({ url }) => url.pathname.endsWith('.pmtiles') || url.pathname.includes('/tiles/'),
  new CacheFirst({
    cacheName: CACHE_TILES,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200, 206] }),
      new RangeRequestsPlugin(),
    ],
  })
);

// 4. Datos JSON de reportes/categorías: Stale-While-Revalidate.
registerRoute(
  ({ url }) => url.pathname.includes('/api/reports') && !url.pathname.includes('/foto'),
  new StaleWhileRevalidate({
    cacheName: CACHE_REPORTS,
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);

// 5. Fotos de reportes (storage/supabase): Network First con fallback offline.
registerRoute(
  ({ url, request }) =>
    request.destination === 'image' &&
    (url.href.includes('storage') ||
      url.pathname.includes('/storage/') ||
      url.href.includes('supabase')),
  new NetworkFirst({
    cacheName: CACHE_IMAGES,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 7 * 24 * 60 * 60 }),
    ],
  })
);
