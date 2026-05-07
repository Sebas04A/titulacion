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
