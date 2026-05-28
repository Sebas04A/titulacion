import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/reset.css'
import './styles/base.css'
import './styles/utilities.css'
import App from './App.jsx'

import { AuthProvider } from './context/AuthContext.jsx'
import { MapProvider } from './context/MapContext.jsx'

import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { Protocol } from 'pmtiles'

let protocol = new Protocol()
maplibregl.addProtocol('pmtiles', protocol.tile)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <MapProvider>
        <App />
      </MapProvider>
    </AuthProvider>
  </StrictMode>,
)

// Registrar Service Worker para PWA SOLO en build de producción.
// En desarrollo (pnpm dev) el SW con CacheFirst interfiere: sirve bundles
// viejos y satura el túnel al precachear, rompiendo fetch() (geofence, reportes).
// La PWA se prueba con `pnpm build && pnpm preview`.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('✅ Service Worker registrado con éxito:', registration.scope);
      })
      .catch((error) => {
        console.error('❌ Error al registrar el Service Worker:', error);
      });
  });
} else if ('serviceWorker' in navigator) {
  // En desarrollo: desregistrar cualquier SW previo y limpiar cachés para no
  // seguir sirviendo código viejo desde una instalación anterior.
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((reg) => reg.unregister());
  });
  if (window.caches) {
    caches.keys().then((claves) => claves.forEach((c) => caches.delete(c)));
  }
}

