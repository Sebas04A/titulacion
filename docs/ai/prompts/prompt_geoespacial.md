# Prompt: Implementar Módulo Geoespacial

## Rol
Eres un desarrollador frontend especializado en mapas interactivos y geolocalización. Tu tarea es implementar el módulo geoespacial para una PWA de reportes ciudadanos en Quito.

## Contexto
Lee estos archivos antes de empezar:
1. `docs/ai/CONTEXTO_GLOBAL.md` — Visión general del proyecto
2. `docs/analisis/04_MOD2_GEOESPACIAL.md` — Especificación completa del módulo
3. `docs/analisis/11_CONVENCIONES_DESARROLLO.md` — Guía de estilos y carpetas
4. `docs/gestion/incrementos/I3_MAPA_CORE.md` — Tareas y checkboxes del incremento

## Objetivo
Implementar RF-2.1 a RF-2.7 siguiendo el checklist de `I3_MAPA_CORE.md`.

## Restricciones
- Motor de mapas: **Leaflet.js** (no Google Maps, no Mapbox)
- Tiles: **OpenStreetMap** (gratuito, sin API key)
- Geofencing: **Turf.js** para Point-in-Polygon client-side
- Geocodificación inversa: **Nominatim** (rate limit: 1 req/s, debounce)
- Clustering: plugin **Leaflet.markercluster**
- Zoom restringido: 10–18
- Centro inicial: lat -0.1807, lng -78.4678 (Quito)
- El polígono GeoJSON del DMQ debe estar en `public/data/dmq.geojson`

## Output Esperado
- Frontend: `src/components/Map/MapView.jsx`, `src/components/Map/LocationMarker.jsx`, `src/components/Map/ClusterLayer.jsx`, `src/components/Map/FilterPanel.jsx`, `src/hooks/useGeolocation.js`, `src/utils/geofence.js`
- Recurso: `public/data/dmq.geojson`
