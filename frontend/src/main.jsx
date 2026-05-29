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

// Service Worker / PWA gestionado por vite-plugin-pwa.
// Solo se registra en build de producción (autoUpdate: se actualiza solo).
if (import.meta.env.PROD) {
  import('virtual:pwa-register').then(({ registerSW }) => {
    registerSW({ immediate: true });
  });
} else if ('serviceWorker' in navigator) {
  // En desarrollo: desregistrar cualquier SW previo y limpiar cachés para no
  // arrastrar código viejo de instalaciones anteriores.
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((reg) => reg.unregister());
  });
  if (window.caches) {
    caches.keys().then((claves) => claves.forEach((c) => caches.delete(c)));
  }
}

