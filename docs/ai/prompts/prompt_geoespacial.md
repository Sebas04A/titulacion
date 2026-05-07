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
- Motor de mapas: **MapLibre GL JS** vía wrapper `react-map-gl/maplibre` (no Leaflet, no Google Maps, no Mapbox propietario). Decisión registrada en **ADR-008**.
- Teselas: **Protomaps PMTiles auto-hospedadas** (formato MVT) servidas desde `frontend/public/tiles/quito.pmtiles`. Registrar el protocolo `pmtiles://` con `pmtiles@4` antes de instanciar el `<Map>`.
- Estilo del mapa: `protomaps-themes-base` con variantes `light`/`dark` enlazadas al hook `useTheme` (ADR-006).
- Geofencing client-side: paquetes Turf modulares (`@turf/boolean-point-in-polygon`, `@turf/helpers`) — no el bundle completo.
- Geocodificación inversa: **Nominatim** (rate limit: 1 req/s, debounce 800–1000 ms, `User-Agent: ReportesQuito/1.0 (tesis-uce)`)
- Clustering: **nativo de MapLibre** (`GeoJSONSource` con `cluster: true`) renderizado como `CircleLayer` + `SymbolLayer`. No usar plugins externos.
- GPS: `GeolocateControl` nativo de MapLibre con `trackUserLocation: true` (modo follow tipo Waze, auto-arranque al montar).
- Zoom restringido: 10–18
- Centro inicial: `[-78.4678, -0.1807]` (orden MapLibre: `[lng, lat]`)
- El polígono GeoJSON del DMQ debe estar en `public/data/dmq.geojson`

## Output Esperado
- Frontend: `src/components/Map/BaseMap.jsx`, `src/components/Map/DmqLayer.jsx`, `src/components/Map/MarkersLayer.jsx`, `src/components/Map/PinDropMarker.jsx`, `src/components/Map/CategoryFilterPanel.jsx`, `src/components/Map/AddressDisplay.jsx`, `src/components/Map/ReportFab.jsx`, `src/hooks/useGeolocation.js`, `src/utils/geofence.js`, `src/services/geocodingService.js`, `src/context/MapContext.jsx`
- Recursos: `public/tiles/quito.pmtiles`, `public/data/dmq.geojson`
- Backend: migración Alembic `dmq_boundary`, `app/services/geofence_service.py`, endpoint `GET /api/geo/validate`
