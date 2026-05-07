# Incremento 3: Mapa Core

## Objetivo
Implementar el mapa interactivo con teselas vectoriales (MapLibre GL JS + Protomaps PMTiles), GPS continuo en modo follow tipo Waze, geofencing del DMQ, selección manual de coordenadas, geocodificación inversa, clustering nativo de MapLibre y filtrado por categoría.

## Módulo
Módulo 2 — Geolocalización y Mapa Interactivo

## RFs Cubiertos
RF-2.1 | RF-2.2 | RF-2.3 | RF-2.4 | RF-2.5 | RF-2.6 | RF-2.7

## HUs Satisfechas
HU-05 | HU-06 | HU-07

## Dependencias
- **I1 (Fundación)**: Proyecto base. La dependencia `leaflet` instalada en I1 queda desplazada por MapLibre conforme ADR-008.

## Decisión técnica activa
- **ADR-008**: Adopción de teselas vectoriales (MapLibre GL JS + Protomaps PMTiles auto-hospedadas). Toda la implementación de este incremento debe alinearse con la decisión y su justificación.

## Tareas Técnicas

### Recursos previos
- [x] Generar/recortar el archivo `quito.pmtiles` desde el build público de Protomaps con `pmtiles extract` al bounding box del DMQ y guardarlo en `frontend/public/tiles/quito.pmtiles`. Documentar el procedimiento en `infrastructure/README.md`.
- [x] Obtener el archivo GeoJSON del polígono oficial del DMQ y guardarlo en `frontend/public/data/dmq.geojson` (simplificado a < 80 KB con `mapshaper`).
- [x] Definir íconos SVG por categoría para los marcadores (`frontend/src/components/Map/icons/`).

### Frontend — Setup MapLibre + PMTiles
- [x] Instalar dependencias: `pnpm add maplibre-gl@4 react-map-gl@7 pmtiles@4 protomaps-themes-base`
- [x] Retirar la dependencia `leaflet` y sus tipos del `package.json` (queda obsoleta por ADR-008)
- [x] Importar el CSS de MapLibre globalmente en `main.jsx`
- [x] Registrar el protocolo `pmtiles://` con `maplibregl.addProtocol(...)` en el bootstrap de la app

### Frontend — Renderizado del mapa (RF-2.1)
- [x] Componente `BaseMap` con `<Map>` de `react-map-gl/maplibre` apuntando a `pmtiles:///tiles/quito.pmtiles`
- [x] `mapStyle` derivado de `protomaps-themes-base` con variantes `light`/`dark` enlazadas al hook `useTheme`
- [x] Centro inicial `[-78.4678, -0.1807]` (lon, lat — orden MapLibre), zoom 12
- [x] `minZoom: 10`, `maxZoom: 18`
- [x] Capa GeoJSON del DMQ dibujada como `LineLayer` (borde sutil, fill opcional con baja opacidad)
- [x] Vista responsiva, alto total en móviles

### Frontend — GPS continuo modo follow tipo Waze (RF-2.2)
- [x] Integrar `GeolocateControl` nativo de MapLibre con `trackUserLocation: true`, `showAccuracyCircle: true`, `positionOptions.enableHighAccuracy: true`
- [x] Disparar el control automáticamente al montar la vista (auto-trigger), sin requerir click inicial del usuario
- [x] El marcador de usuario se actualiza en vivo (`watchPosition`)
- [x] Modo follow: el mapa se recentra en cada nuevo fix mientras el usuario no haga pan; al panear sale de follow; al pulsar el control vuelve
- [x] Manejo de permiso denegado: banner persistente "Activa la ubicación o coloca el pin manualmente"
- [x] Liberar el watcher (`clearWatch` implícito al desmontar el control) al salir de la vista

### Frontend — Geofencing client-side (RF-2.3)
- [x] Instalar paquetes Turf modulares: `pnpm add @turf/boolean-point-in-polygon @turf/helpers`
- [x] Utilidad `frontend/src/utils/geofence.js` con `isInsideDMQ(lat, lng, geojson)`
- [x] Indicador visual ("Dentro de Quito" / "Fuera del DMQ") alimentado desde `MapContext`
- [x] Bloquear botón "Enviar" si el pin queda fuera del polígono

### Frontend — Pin Drop con restricción al DMQ (RF-2.4)
- [x] Estrategia "centro fijo + mover mapa" (más usable en mobile) o `Marker` arrastrable de MapLibre
- [x] En `dragend` / `moveend`: validar `isInsideDMQ`; si false → revertir a la última coord válida + Toast
- [x] Coords actuales reflejadas en `MapContext.selectedCoords`

### Frontend — Geocodificación inversa (RF-2.5)
- [x] Servicio `geocodingService.js` que consulta Nominatim con `User-Agent: ReportesQuito/1.0 (tesis-uce)` y `accept-language=es`
- [x] Debounce de 800–1000 ms (cumplimiento de la política de uso de Nominatim)
- [x] Cache LRU en memoria (≈100 entradas) por `lat.toFixed(4),lng.toFixed(4)`
- [x] Componente `AddressDisplay` con campo editable; si la API falla → input vacío editable + label "Edita la dirección si no es exacta"

### Frontend — Marcadores y Clustering nativo (RF-2.6)
- [x] `GeoJSONSource` con `cluster: true`, `clusterRadius: 50`, `clusterMaxZoom: 14`
- [x] `CircleLayer` para clusters (radio y color interpolados por `point_count` con expressions del Style Spec)
- [x] `SymbolLayer` para reportes individuales (icono según categoría, paleta congelada de RF-3.2)
- [x] Click en cluster → zoom in con `easeTo`/`flyTo`
- [x] Click en marcador individual → popup con título + categoría (placeholder; el detalle real lo provee I4)
- [x] Mock fixture `frontend/src/mocks/reports.fixture.json` con ~30 puntos dentro del DMQ para validar visualmente

### Frontend — Filtrado por categoría (RF-2.7)
- [x] Panel flotante con `<Chip>` (uno por categoría, multi-select)
- [x] Filtrado vía `setFilter` de MapLibre sobre las capas de marcadores (sin recargar datos)
- [x] Estado en `MapContext.activeCategories`
- [x] A11y: `role="group" aria-label="Filtrar por categoría"`, cada chip `aria-pressed`, navegable con Tab

### Backend — utilidad de geofencing PostGIS reutilizable
- [x] Migración Alembic con tabla `dmq_boundary` (geom `GEOMETRY(MULTIPOLYGON, 4326)`) + índice GIST
- [x] Script idempotente `backend/scripts/load_dmq_boundary.py` que carga el GeoJSON
- [x] Servicio `geofence_service.is_inside_dmq(session, lat, lng)` con `ST_Contains`
- [x] Endpoint utilitario `GET /api/geo/validate?lat=&lng=` → `{inside: bool}` (sin auth, lectura geográfica)

### Deuda técnica a resolver en este incremento
- [x] **DT-001**: Modal/BottomSheet "Inicia sesión" al pulsar el FAB de crear reporte siendo invitado. Mover el ítem a "Resueltos" en `DEUDA_TECNICA.md` al finalizar.

## Criterios de Aceptación
- [x] El mapa se renderiza con teselas vectoriales servidas desde `pmtiles:///tiles/quito.pmtiles`
- [x] El estilo del mapa cambia entre `light` y `dark` siguiendo a `useTheme` sin recargar
- [x] Al abrir la app el GPS arranca solo y centra el mapa en la ubicación del usuario; el marcador se actualiza en vivo
- [x] Modo follow funciona como Waze: pan manual lo desactiva, pulsar GPS lo reactiva
- [x] Al intentar colocar un pin fuera del DMQ → se bloquea con feedback visual y backend confirma con `/api/geo/validate`
- [x] Geocodificación inversa muestra dirección legible respetando ≤1 req/s a Nominatim
- [x] Marcadores se agrupan en clusters a zoom bajo y se separan al acercarse (clustering nativo de MapLibre)
- [x] Filtrar categoría oculta/muestra marcadores sin recargar datos del backend
- [x] FAB de crear reporte: invitado ve BottomSheet "Inicia sesión"; autenticado abre el flujo (placeholder hasta I4)
- [x] Lighthouse Accessibility ≥ 95 en `/`
- [x] DevTools en 320 / 414 / 1024 px sin regresiones; respeta `prefers-reduced-motion`

## Notas de Implementación
- Consultar: [04_MOD2_GEOESPACIAL.md](04_MOD2_GEOESPACIAL.md) y [ADR-008 en DECISIONES.md](DECISIONES.md)
- El archivo `quito.pmtiles` es crítico: sin él no hay mapa base
- El GeoJSON del DMQ es crítico para geofencing tanto client (Turf.js) como server (PostGIS)
- Debounce en geocodificación inversa para cumplir la política de uso de Nominatim
- Coordenadas en MapLibre van como `[lng, lat]` (orden contrario al de Leaflet) — atención a no invertirlas en utilidades compartidas
