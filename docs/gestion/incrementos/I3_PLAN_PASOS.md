# I3 — Plan de Pasos Cortos para Agentes

> **Propósito**: Dividir las tareas de `I3_MAPA_CORE.md` en pasos atómicos. Cada paso es **una entrega chica, probable visualmente y commiteable**. El agente NO avanza al siguiente paso hasta que el actual pase su criterio de prueba.
>
> **Cómo se usa**:
> 1. Lee `docs/ai/CONTEXTO_GLOBAL.md`, `docs/analisis/04_MOD2_GEOESPACIAL.md`, `docs/gestion/DECISIONES.md` (ADR-008) y `docs/gestion/incrementos/I3_MAPA_CORE.md` antes de empezar.
> 2. Trabaja **un solo paso** a la vez. Sigue el orden — cada paso depende del anterior.
> 3. Al terminar cada paso: marcar `[x]` en `I3_MAPA_CORE.md`, commit con Conventional Commits, anotar en `CHANGELOG.md` cuando cierres una fase.
> 4. Si algún paso requiere instalar dependencias nuevas no listadas, modificar BD, o hay ambigüedad → 🛑 **CHECKPOINT** con el usuario antes de continuar (ver `.agent/workflows/desarrollo.md`).
> 5. No saltar pasos "porque parecen obvios". El objetivo es probar cada pieza por separado para aislar errores rápido.

---

## Convenciones

- **Rama de trabajo**: `feature/I3-mapa-core` (una sola rama para todo el incremento, commits granulares).
- **Commit por paso**: `feat(map): <descripción>` o `chore(infra): <descripción>` según corresponda.
- **Probar antes de commitear**. Si la prueba falla → arreglar antes de avanzar.
- **No tocar especificaciones** (`docs/analisis/*`). Solo se modifica gestión, código y `CONTEXTO_GLOBAL.md`.

---

## FASE A — Recursos previos (sin código todavía)

### Paso A1 — Generar `quito.pmtiles` [x]
- **Qué**: descargar el build público de Protomaps y recortarlo al bounding box del DMQ con `pmtiles extract`.
- **Salida**: `frontend/public/tiles/quito.pmtiles` (≈30–40 MB).
- **Documentar**: añadir sección "Generación de PMTiles" en `infrastructure/README.md` con el comando exacto y el bbox usado.
- **Prueba**:
  - `ls -lh frontend/public/tiles/quito.pmtiles` muestra tamaño razonable (10–80 MB).
  - Inspección rápida con `pmtiles show frontend/public/tiles/quito.pmtiles`: muestra metadata y bbox dentro de Quito.
- **Commit**: `chore(infra): add quito pmtiles tileset and generation docs`.

### Paso A2 — Polígono GeoJSON del DMQ [x]
- **Qué**: obtener polígono oficial del DMQ, simplificarlo con `mapshaper` a < 80 KB.
- **Salida**: `frontend/public/data/dmq.geojson`.
- **Prueba**:
  - `wc -c frontend/public/data/dmq.geojson` < 80000.
  - Validar JSON: `python -m json.tool frontend/public/data/dmq.geojson > /dev/null`.
  - Verificar que el FeatureCollection tiene al menos un MultiPolygon.
- **Commit**: `chore(infra): add DMQ boundary geojson`.

### Paso A3 — Íconos SVG por categoría [x]
- **Qué**: 4 íconos SVG (Seguridad, Movilidad, Eventos, Infraestructura) — ver paleta congelada en RF-3.2.
- **Salida**: `frontend/src/components/Map/icons/{seguridad,movilidad,eventos,infraestructura}.svg`.
- **Prueba**: cada SVG abre en el navegador, viewBox cuadrado, color sólido legible.
- **Commit**: `feat(map): add category marker icons`.

---

## FASE B — Setup MapLibre + PMTiles (sin features aún)

### Paso B1 — Instalar dependencias del mapa [x]
- **Qué**: `cd frontend && pnpm add maplibre-gl@4 react-map-gl@7 pmtiles@4 protomaps-themes-base`.
- **Prueba**: `pnpm dev` arranca sin errores; `package.json` lista las 4 deps.
- **Commit**: `chore(deps): add maplibre, react-map-gl, pmtiles, protomaps-themes-base`.

### Paso B2 — Retirar `leaflet` [x]
- **Qué**: `pnpm remove leaflet @types/leaflet` (lo que aplique). Eliminar imports residuales.
- **Prueba**: `grep -r "leaflet" frontend/src` → 0 resultados; `pnpm dev` compila.
- **Commit**: `chore(deps): drop leaflet (replaced by maplibre per ADR-008)`.

### Paso B3 — Importar CSS de MapLibre y registrar protocolo `pmtiles://` [x]
- **Qué**: en `main.jsx`, importar `maplibre-gl/dist/maplibre-gl.css` y registrar el protocolo:
  ```js
  import maplibregl from 'maplibre-gl';
  import { Protocol } from 'pmtiles';
  const protocol = new Protocol();
  maplibregl.addProtocol('pmtiles', protocol.tile);
  ```
- **Prueba**: `pnpm dev` arranca; consola del navegador sin errores.
- **Commit**: `feat(map): bootstrap maplibre and pmtiles protocol`.

### Paso B4 — Página `/mapa` con `<BaseMap />` mínimo [x]
- **Qué**: crear `frontend/src/components/Map/BaseMap.jsx` que renderice `<Map>` apuntando a `pmtiles:///tiles/quito.pmtiles`, centrado en `[-78.4678, -0.1807]`, zoom 12, `minZoom: 10`, `maxZoom: 18`. `mapStyle` provisional con `protomaps-themes-base` variante `light`.
- **Salida**: ruta `/mapa` accesible, mapa visible.
- **Prueba**:
  - Navegar a `http://localhost:5173/mapa`.
  - Mapa renderiza calles de Quito, sin errores en consola.
  - Network: solicita `quito.pmtiles` con respuestas 206 (Range requests).
  - Pinch/scroll zoom respeta los límites 10–18.
- **Commit**: `feat(map): render base map with pmtiles in /mapa route`.

### Paso B5 — Tema dinámico `light`/`dark` [x]
- **Qué**: `mapStyle` derivado del hook `useTheme` (existe desde I2). Cambia entre las variantes `light`/`dark` de `protomaps-themes-base` sin recargar.
- **Prueba**: alternar tema del sistema → mapa cambia en vivo. Sin reload. Sin parpadeo agresivo.
- **Commit**: `feat(map): bind map style to theme (light/dark)`.

### Paso B6 — Capa GeoJSON del DMQ [x]
- **Qué**: cargar `dmq.geojson` como `GeoJSONSource` y dibujar `LineLayer` (borde sutil) + `FillLayer` opcional con `fill-opacity: 0.05`.
- **Prueba**: el contorno del DMQ aparece sobre el mapa al cargar `/mapa`.
- **Commit**: `feat(map): overlay DMQ boundary geojson`.

### Paso B7 — Layout responsivo [x]
- **Qué**: el mapa ocupa el alto disponible en móvil (320–414 px). En desktop respeta el layout de la página.
- **Prueba**: DevTools → 320 / 414 / 1024 px sin scroll horizontal ni gaps.
- **Commit**: `feat(map): responsive full-height layout`.

---

## FASE C — GPS continuo modo follow tipo Waze (RF-2.2) [x]

### Paso C1 — `GeolocateControl` con auto-trigger [x]
- **Qué**: añadir `<GeolocateControl>` con `trackUserLocation: true`, `showAccuracyCircle: true`, `positionOptions.enableHighAccuracy: true`. Disparar automáticamente al montar (vía `ref.current.trigger()` en `onLoad`).
- **Prueba**:
  - Cargar `/mapa` → navegador pide permiso de ubicación.
  - Aceptar → marcador de usuario aparece y mapa se recentra.
  - Mover (en celular real o spoofing en DevTools) → marcador se actualiza solo.
- **Commit**: `feat(map): auto-trigger geolocate control with high accuracy`.

### Paso C2 — Modo follow tipo Waze [x]
- **Qué**: confirmar comportamiento nativo: pan manual del mapa → sale de follow (marcador sigue actualizándose). Click en el control → vuelve a follow.
- **Prueba**: replicar manualmente el ciclo follow → pan → no-follow → click control → follow.
- **Commit** (si requirió ajustes): `feat(map): tune follow mode behavior`.

### Paso C3 — Permiso denegado [x]
- **Qué**: detectar el evento `error` del control. Mostrar banner persistente "Activa la ubicación o coloca el pin manualmente". Mapa permanece centrado en Quito.
- **Prueba**: revocar permiso en Chrome → recargar → banner aparece, mapa visible.
- **Commit**: `feat(map): show banner when geolocation permission denied`.

### Paso C4 — Liberación del watcher al desmontar [x]
- **Qué**: verificar que al navegar fuera de `/mapa`, el watcher se libera. Si no, añadir `clearWatch` explícito en `useEffect cleanup`.
- **Prueba**: DevTools → Performance → no hay callbacks de geolocation tras desmontar.
- **Commit** (si requirió cambios): `fix(map): release geolocation watcher on unmount`.

---

## FASE D — Geofencing client-side (RF-2.3) [x]

### Paso D1 — Instalar Turf modular [x]
- **Qué**: `pnpm add @turf/boolean-point-in-polygon @turf/helpers`.
- **Prueba**: `package.json` lista las 2 deps; `pnpm dev` compila.
- **Commit**: `chore(deps): add turf modules for geofencing`.

### Paso D2 — Utilidad `geofence.js` [x]
- **Qué**: crear `frontend/src/utils/geofence.js` con `isInsideDMQ(lat, lng, geojson)`. Recibe el GeoJSON ya cargado (no fetch interno).
- **Prueba (manual rápida en consola del navegador)**:
  - `isInsideDMQ(-0.1807, -78.4678, dmq)` → `true`.
  - `isInsideDMQ(0, 0, dmq)` → `false`.
- **Commit**: `feat(geo): add isInsideDMQ utility (turf point-in-polygon)`.

### Paso D3 — `MapContext` con coords y estado de geofence [x]
- **Qué**: `MapContext` provee `selectedCoords`, `isInside`, `dmqGeojson`. Carga el GeoJSON una sola vez en el provider.
- **Prueba**: log de `isInside` cambia al mover una coord de prueba dentro/fuera.
- **Commit**: `feat(map): add MapContext with coords and geofence state`.

### Paso D4 — Indicador visual "Dentro / Fuera" [x]
- **Qué**: chip pequeño en la esquina superior con `Dentro de Quito` (verde) / `Fuera del DMQ` (rojo) según `isInside`.
- **Prueba**: arrastrar pin (placeholder) dentro/fuera → chip cambia.
- **Commit**: `feat(map): add inside/outside DMQ indicator`.

---

## FASE E — Pin drop con restricción al DMQ (RF-2.4) [x]

### Paso E1 — Estrategia "centro fijo + mover mapa" [x]
- **Qué**: crosshair fijo en el centro de la pantalla. `selectedCoords` = `map.getCenter()` en `moveend`.
- **Prueba**: panear el mapa → `selectedCoords` se actualiza.
- **Commit**: `feat(map): center-pin drop with moveend tracking`.

### Paso E2 — Reversión si sale del DMQ [x]
- **Qué**: en `moveend`, si `!isInsideDMQ` → `map.easeTo({ center: lastValid })` + Toast "Solo dentro del DMQ".
- **Prueba**: panear hacia las afueras → mapa se devuelve solo + toast.
- **Commit**: `feat(map): clamp pin drop inside DMQ with toast feedback`.

### Paso E3 — Botón "Enviar" bloqueado fuera del DMQ [x]
- **Qué**: aunque el botón final pertenece a I4, dejar listo un placeholder `<button disabled={!isInside}>` en la esquina inferior. Visual feedback (opacidad, cursor).
- **Prueba**: estado coherente con `isInside`.
- **Commit**: `feat(map): disable submit placeholder when outside DMQ`.

---

## FASE F — Geocodificación inversa (RF-2.5) [x]

### Paso F1 — `geocodingService.js` [x]
- **Qué**: cliente de Nominatim con headers `User-Agent: ReportesQuito/1.0 (tesis-uce)` y `accept-language=es`. Función `reverseGeocode(lat, lng)` → `{ display_name, ... }`.
- **Prueba**: llamada manual desde consola → respuesta válida con dirección de Quito.
- **Commit**: `feat(geo): add nominatim reverse geocoding service`.

### Paso F2 — Debounce 800–1000 ms [x]
- **Qué**: hook `useReverseGeocode(coords)` con debounce. Solo dispara si pasaron ≥800 ms sin cambio.
- **Prueba**: panear rápido → solo 1 request final (verificar en Network tab).
- **Commit**: `feat(geo): debounce reverse geocoding requests`.

### Paso F3 — Cache LRU en memoria [x]
- **Qué**: cache simple por `lat.toFixed(4),lng.toFixed(4)`, máx 100 entradas. Implementar con `Map` JS (orden de inserción) + eviction al pasar 100.
- **Prueba**: volver a una coord ya consultada → 0 requests nuevos.
- **Commit**: `feat(geo): add in-memory LRU cache for reverse geocoding`.

### Paso F4 — Componente `AddressDisplay` [x]
- **Qué**: muestra el `display_name`. Input editable. Si Nominatim falla → input vacío + label "Edita la dirección si no es exacta".
- **Prueba**: caso feliz, caso de error (forzar offline en DevTools).
- **Commit**: `feat(geo): add editable AddressDisplay component`.

---

## FASE G — Marcadores y clustering nativo (RF-2.6)

### Paso G1 — Fixture mock de reportes
- **Qué**: `frontend/src/mocks/reports.fixture.json` con ~30 puntos dentro del DMQ, distribuidos por categoría (4 paletas), cada uno con `{id, category, lat, lng, title}`.
- **Prueba**: validar JSON; verificar que todos los puntos están dentro del DMQ con `isInsideDMQ`.
- **Commit**: `chore(mocks): add reports fixture with 30 points inside DMQ`.

### Paso G2 — `GeoJSONSource` con `cluster: true`
- **Qué**: convertir el fixture a FeatureCollection en runtime. `cluster: true`, `clusterRadius: 50`, `clusterMaxZoom: 14`.
- **Prueba**: source registrada (revisar `map.getStyle().sources`).
- **Commit**: `feat(map): add reports source with native clustering`.

### Paso G3 — `CircleLayer` para clusters
- **Qué**: layer filtrada por `["has", "point_count"]`. Color y radio interpolados por `point_count` (Style Spec expressions).
- **Prueba**: zoom out → clusters visibles con número.
- **Commit**: `feat(map): render cluster circles with point_count interpolation`.

### Paso G4 — `SymbolLayer` para reportes individuales
### Paso G4 — `SymbolLayer` para reportes individuales [x]
- **Qué**: layer con icono según `category`. Cargar los SVG con `map.loadImage` o `addImage` previamente.
- **Prueba**: zoom in → marcadores individuales con su ícono.
- **Commit**: `feat(map): render individual report markers by category`.

### Paso G5 — Click en cluster: zoom in con `easeTo`/`flyTo` [x]
- **Qué**: handler que pide `getClusterExpansionZoom` y hace `flyTo` al cluster.
- **Prueba**: click sobre cluster → mapa se acerca y los puntos se separan.
- **Commit**: `feat(map): expand clusters on click with flyTo`.

### Paso G6 — Click en marcador individual: popup placeholder [x]
- **Qué**: popup con `title` + `category`. Sin detalle real (eso es I4).
- **Prueba**: click → popup correcto.
- **Commit**: `feat(map): show placeholder popup on marker click`.

---

## FASE H — Filtrado por categoría (RF-2.7)

### Paso H1 — Estado `activeCategories` en `MapContext` [x]
- **Qué**: array de categorías activas. Por defecto las 4.
- **Prueba**: log al cambiar.
- **Commit**: `feat(map): track active categories in MapContext`.

### Paso H2 — Panel flotante con `<Chip>` multi-select [x]
- **Qué**: 4 chips, uno por categoría. A11y: `role="group" aria-label="Filtrar por categoría"`, `aria-pressed`, navegable con Tab.
- **Prueba**: tab-order completo, Enter/Space activan chip.
- **Commit**: `feat(map): add category filter chips`.

### Paso H3 — `setFilter` sobre layers de marcadores [x]
- **Qué**: aplicar `setFilter(['in', ['get', 'category'], ['literal', activeCategories]])` sobre cluster + symbol layers.
- **Prueba**: desmarcar Seguridad → marcadores rojos desaparecen sin recarga.
- **Commit**: `feat(map): filter markers by active categories with setFilter`.

---

## FASE I — Backend: utilidad de geofencing PostGIS

### Paso I1 — Migración Alembic `dmq_boundary`
- **Qué**: tabla `dmq_boundary` con `id SERIAL PK`, `geom GEOMETRY(MULTIPOLYGON, 4326)` + índice GIST. Migración generada con `alembic revision -m "add dmq boundary"`.
- 🛑 **CHECKPOINT**: confirmar nombre de tabla y constraints con el usuario antes de aplicar.
- **Prueba**: `alembic upgrade head` ok; `\dt` muestra la tabla; `\d dmq_boundary` muestra el GIST.
- **Commit**: `feat(db): add dmq_boundary table with PostGIS multipolygon`.

### Paso I2 — Script `load_dmq_boundary.py`
- **Qué**: `backend/scripts/load_dmq_boundary.py` idempotente. Lee `frontend/public/data/dmq.geojson` (o copia en `backend/data/`), inserta o actualiza la fila única.
- **Prueba**:
  - `python backend/scripts/load_dmq_boundary.py` → ok.
  - Ejecutar dos veces → no duplica.
  - `SELECT ST_NPoints(geom) FROM dmq_boundary;` → > 0.
- **Commit**: `feat(db): add idempotent dmq boundary loader script`.

### Paso I3 — `geofence_service.is_inside_dmq`
- **Qué**: `backend/app/services/geofence_service.py` con `is_inside_dmq(session, lat, lng) -> bool` usando `ST_Contains`.
- **Prueba unit**: invocar con `(-0.1807, -78.4678)` → True; `(0, 0)` → False.
- **Commit**: `feat(geo): add postgis geofence service`.

### Paso I4 — Endpoint `GET /api/geo/validate`
- **Qué**: `backend/app/api/geo.py` con `GET /api/geo/validate?lat=&lng=` → `{"inside": bool}`. Sin auth.
- **Prueba**:
  ```bash
  curl 'http://localhost:8000/api/geo/validate?lat=-0.1807&lng=-78.4678'  # {"inside":true}
  curl 'http://localhost:8000/api/geo/validate?lat=0&lng=0'                # {"inside":false}
  curl 'http://localhost:8000/api/geo/validate?lat=abc'                    # 422
  ```
- **Commit**: `feat(api): add /api/geo/validate endpoint`.

### Paso I5 — Cliente front consume `/api/geo/validate` en envío
- **Qué**: el placeholder del botón "Enviar" (paso E3) hace una llamada final a `/api/geo/validate` antes de habilitarse permanentemente. Esto satisface el criterio "doble validación client + server".
- **Prueba**: panear dentro → server confirma `true`; manipular coords manualmente fuera → server responde `false` y bloquea.
- **Commit**: `feat(map): double-validate location with backend before submit`.

---

## FASE J — Deuda técnica DT-001: Modal "Inicia sesión" en FAB

### Paso J1 — BottomSheet/Modal "Inicia sesión"
- **Qué**: componente reutilizable. Mensaje claro, CTA "Iniciar sesión" → ruta `/login`, CTA secundaria "Cancelar".
- **Prueba**: visual en 320/414/1024; Esc cierra; Tab-order correcto; cumple a11y (focus trap).
- **Commit**: `feat(auth): add login prompt bottom sheet`.

### Paso J2 — FAB de crear reporte con guard
- **Qué**: FAB en `/mapa`. Si `!isAuthenticated` → abre el BottomSheet del paso J1. Si autenticado → placeholder "Crear reporte (próximamente en I4)".
- **Prueba**: flujo invitado y flujo autenticado funcionan.
- **Commit**: `feat(map): add report FAB with auth guard (resolves DT-001)`.

### Paso J3 — Mover DT-001 a "Resueltos"
- **Qué**: editar `docs/gestion/DEUDA_TECNICA.md`: mover el ítem DT-001 a la sección "Resueltos" con fecha y commit hash.
- **Commit**: `docs(debt): mark DT-001 as resolved`.

---

## FASE K — Cierre del incremento

### Paso K1 — Auditoría final
- **Pruebas finales** (replicar del checklist de `WORKFLOW.md` §3.1 y criterios de aceptación de `I3_MAPA_CORE.md`):
  - Mapa carga con teselas vectoriales.
  - Tema light/dark cambia sin recargar.
  - GPS auto-trigger + follow + recovery tras pan.
  - Pin drop bloqueado fuera del DMQ; backend confirma con `/api/geo/validate`.
  - Geocodificación inversa con debounce y cache.
  - Clustering visible/invisible según zoom.
  - Filtros por categoría funcionan sin recarga.
  - FAB de crear reporte: invitado ve modal; autenticado ve placeholder.
  - Lighthouse Accessibility ≥ 95 en `/`.
  - DevTools 320/414/1024 sin regresiones; `prefers-reduced-motion` respetado.

### Paso K2 — Documentación
- Marcar todas las tareas `[x]` en `I3_MAPA_CORE.md`.
- `docs/gestion/CHANGELOG.md`: bloque `## [YYYY-MM-DD] — Incremento 3: Mapa Core` con Añadido/Cambiado/Corregido.
- `docs/gestion/DECISIONES.md`: si hubo nuevos ADRs durante I3, registrarlos.
- `docs/ai/CONTEXTO_GLOBAL.md`: actualizar "Estado actual" e "Incremento activo" → I4.
- `docs/gestion/ROADMAP.md`: I3 → ✅, I4 → 🔵.

### Paso K3 — 🛑 CHECKPOINT final
- Presentar al usuario:
  - Resumen de todo lo implementado.
  - Archivos creados/modificados.
  - Pruebas ejecutadas y resultados.
  - Decisiones tomadas durante I3.
  - Cualquier deuda técnica nueva.
- **Solo tras aprobación explícita**: commit final `chore(docs): close increment I3 and transition to I4` y merge a `main`.

---

## Referencias rápidas

- Spec del módulo: `docs/analisis/04_MOD2_GEOESPACIAL.md`
- Decisión clave: `docs/gestion/DECISIONES.md` → ADR-008 (MapLibre + PMTiles)
- Convenciones: `docs/analisis/11_CONVENCIONES_DESARROLLO.md`
- UI/UX: `docs/analisis/12_REQUISITOS_UI_UX.md` + `docs/analisis/13_SISTEMA_DISENO.md`
- Workflow del agente: `.agent/workflows/desarrollo.md`
- Checklist de pruebas: `docs/WORKFLOW.md` §3.1 (sección Geoespacial y PWA)

---

## Resumen de fases

| Fase | Foco | Commits estimados |
|------|------|-------------------|
| A | Recursos previos (PMTiles, GeoJSON, íconos) | 3 |
| B | Setup MapLibre + render base + tema | 7 |
| C | GPS continuo + follow + permiso denegado | 4 |
| D | Geofencing client-side (Turf) | 4 |
| E | Pin drop restringido al DMQ | 3 |
| F | Geocodificación inversa (Nominatim) | 4 |
| G | Marcadores + clustering nativo | 6 |
| H | Filtrado por categoría | 3 |
| I | Backend PostGIS + endpoint `/api/geo/validate` | 5 |
| J | DT-001: modal de auth en FAB | 3 |
| K | Cierre + documentación | — |

**Total estimado**: ~42 commits granulares. Si un paso requiere más de 1 commit, dividirlo es válido — la regla es "cada paso prueba algo verificable".
