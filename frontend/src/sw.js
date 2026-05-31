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

// URL del mapa base local (PMTiles). Se cachea ENTERO en el install para que
// el mapa funcione 100% offline; las peticiones por rango (206) se sirven luego
// desde este archivo completo vía RangeRequestsPlugin.
const PMTILES_URL = '/tiles/quito.pmtiles';

// 1. Precache del app shell + assets con hash (inyectado por vite-plugin-pwa).
//    El pmtiles de 21 MB se gestiona aparte (abajo), no aquí.
precacheAndRoute(self.__WB_MANIFEST);

// 1b. Descargar el PMTiles COMPLETO (sin Range → respuesta 200) y guardarlo,
//     para poder servir los rangos offline. Es ~21 MB: se baja una sola vez.
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE_TILES);
        const existe = await cache.match(PMTILES_URL);
        if (!existe) {
          const respuesta = await fetch(PMTILES_URL, { cache: 'no-store' });
          if (respuesta.ok && respuesta.status === 200) {
            await cache.put(PMTILES_URL, respuesta.clone());
          }
        }
      } catch (e) {
        // Sin conexión o fallo de red: se reintentará bajo demanda en runtime.
        console.warn('No se pudo precachear el mapa base offline:', e);
      }
    })()
  );
});

// 2. Fallback de navegación SPA → index.html (permite abrir la app offline).
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')));

// 3. PMTiles del mapa base: CacheFirst con soporte de Range Requests.
//    Se cachea bajo demanda al usarse (no satura la instalación).
registerRoute(
  ({ url }) => url.pathname.endsWith('.pmtiles') || url.pathname.includes('/tiles/'),
  new CacheFirst({
    cacheName: CACHE_TILES,
    plugins: [
      // Solo cacheamos respuestas completas (200). Las 206 NO se cachean
      // (la Cache API las rechaza); los rangos se sirven desde el 200 completo.
      new CacheableResponsePlugin({ statuses: [200] }),
      new RangeRequestsPlugin(),
    ],
  })
);

// Plugin: si no hay red NI caché para una petición de datos, responde un 503
// controlado (FeatureCollection vacío) en lugar de dejar una promesa rechazada
// ("Uncaught no-response") visible en consola. El cliente (axios) recibe el 503,
// lo trata como error y cae a su propia caché de IndexedDB (offlineService).
const offlineDataFallbackPlugin = {
  handlerDidError: async () =>
    new Response(JSON.stringify({ type: 'FeatureCollection', features: [] }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }),
};

// 4. Datos JSON de reportes/categorías: Stale-While-Revalidate.
registerRoute(
  ({ url }) => url.pathname.includes('/api/reports') && !url.pathname.includes('/foto'),
  new StaleWhileRevalidate({
    cacheName: CACHE_REPORTS,
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      offlineDataFallbackPlugin,
    ],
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
