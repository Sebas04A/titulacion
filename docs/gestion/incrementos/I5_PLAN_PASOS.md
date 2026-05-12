# I5 — Plan de Pasos: Visualización y Exploración

## Contexto

Incremento activo: **I5 — Visualización**. Los incrementos I1–I4 están completos.

**Lo que ya existe:**
- Backend: `GET /reports/geojson` retorna TODOS los reportes activos (sin bbox ni filtros)
- Backend: Modelo `Report` (PostGIS POINT, `estado`, `category_id`, `fecha_reporte`), Modelo `Category` (`tipo`: negativa/positiva)
- Frontend: `ReportsLayer.jsx` con clustering SVG, `CategoryFilter.jsx` (chips inline), `reportService.js`, `MapContext.jsx`
- UI primitivos: `BottomSheet`, `Chip`, `Button`, `Card`, `EmptyState`, `Skeleton`, `Modal`

**Excluidos (diferidos a post-MVP):**
- ~~RF-4.4 Heatmap~~
- ~~DT-005 Long Press~~

**Specs de referencia:** `docs/analisis/06_MOD4_VISUALIZACION.md`

---

## Bloque 1 — Bounding Box Backend (RF-4.1) [x]

Modificar `GET /reports/geojson` para aceptar query params opcionales `n`, `s`, `e`, `w` (float). Si los 4 están presentes, filtrar con `ST_MakeEnvelope(w, s, e, n, 4326)`. Si faltan, retornar todos (retrocompatible).

**Verificar:** curl con y sin bbox, verificar que filtra correctamente.

---

## Bloque 2 — Filtros Backend (RF-4.3 + RF-4.6) [x]

Añadir query params al mismo endpoint `GET /reports/geojson`:
- `categories` (str, IDs separados por coma) → `Report.category_id.in_([lista])`
- `time_range` (str: `24h`, `7d`, `all`) → filtro temporal sobre `fecha_reporte`
- `impact_type` (str: `negativa`, `positiva`) → JOIN con `Category.tipo`

Crear `GET /reports/mine` — protegido con JWT, retorna reportes del usuario ordenados por fecha DESC.

Crear `DELETE /reports/{id}` — protegido, solo si `report.user_id == current_user.id`. Retorna 204.

**Verificar:** curl con combinaciones de filtros, curl con JWT para /mine y DELETE.

---

## Bloque 3 — Bounding Box Frontend (RF-4.1) [x]

1. Actualizar `reportService.js`: que `getReportsGeoJSON()` acepte `{ bounds, filters }` y construya los query params.
2. Crear hook `useReportsLoader.js`: escucha `moveend` del mapa con debounce 300ms, extrae bounds con `map.getBounds()`, llama al service, expone `{ reportsData, isLoading, refresh }`. También escucha `report:created`.
3. Integrar en `ReportsLayer.jsx`: reemplazar el fetch actual por `useReportsLoader`.

**Verificar:** mover el mapa y ver en Network tab que solo se cargan reportes del viewport visible, con debounce.

---

## Bloque 4 — Filtros UI como BottomSheet (RF-4.3) [x]

> Los filtros se componen de **componentes atómicos independientes** para poder cambiar el contenedor (BottomSheet → sidebar, etc.) sin reescribir lógica.

1. **`FilterChipGroup`** — componente atómico: recibe `items`, `selected`, `onChange`. Fila scrollable de Chips con multi-select.
2. **`FilterTimeRange`** — componente atómico: grupo de botones segmentados para "24h", "Semana", "Todo" (`role="radiogroup"`).
3. **`FilterImpactType`** — componente atómico: grupo de botones segmentados para "Todas", "Incidencias", "Eventos positivos" (`role="radiogroup"`).
4. Añadir estado `filters` al `MapContext` (`categories`, `timeRange`, `impactType`). Migrar `activeCategories` a `filters.categories`.
5. **`FiltersPanel`** — compone los 3 atómicos + botones "Limpiar" y "Aplicar". Lee/escribe en MapContext.
6. En `MapPage`: añadir botón FAB de filtros (icono `SlidersHorizontal`) que abre `<BottomSheet><FiltersPanel /></BottomSheet>`. Badge si hay filtros activos. Retirar `CategoryFilter` inline.
7. Conectar filtros con `useReportsLoader` para que al cambiar filtros se haga refetch.

**Verificar:** abrir BottomSheet, aplicar filtros, verificar que el mapa actualiza los marcadores. Probar keyboard nav (Tab, Esc). Probar en 320px y 414px.

---

## Bloque 5 — Detalle Expandido (RF-4.2) [x]

1. Backend: crear `GET /reports/{id}` — público, retorna ReportOut con JOIN a Category.
2. Crear utilidad `timeAgo.js`: función pura que convierte fecha a "Hace 2 horas", "Hace 3 días", etc.
3. Crear `ReportDetail.jsx`: ficha completa según spec (header: icono + tiempo transcurrido, body: foto con zoom + descripción, footer: dirección + botón compartir placeholder).
4. Conectar popup "Ver detalles" → abre BottomSheet con `<ReportDetail>`. Esto resuelve **DT-003**.

**Verificar:** click marcador → popup → "Ver detalles" → BottomSheet con ficha completa. Foto visible, tiempo transcurrido correcto.

---

## Bloque 6 — Compartir (RF-4.5) [x]

1. Añadir ruta `/reporte/:id` en `App.jsx` → página `ReportDeepLink.jsx` que carga el reporte y navega al mapa centrado + abre detalle.
2. En `ReportDetail.jsx`: botón "Compartir" usa `navigator.share()` (Web Share API). Fallback: copiar URL al clipboard con toast.

**Verificar:** en móvil abre menú nativo, en desktop copia URL. Abrir URL copiada carga el reporte.

---

## Bloque 7 — Mis Reportes (RF-4.6) [x]

1. Añadir `getMyReports()` y `deleteReport(id)` a `reportService.js`.
2. Crear `ReportListItem.jsx`: tarjeta compacta (miniatura, título, categoría, estado badge, fecha). Botón eliminar con confirmación vía Modal.
3. Crear `MyReportsPage.jsx`: lista cronológica, estados loading/vacío/datos.
4. Ruta protegida `/mis-reportes` en `App.jsx`. Enlace desde `ProfilePage`.

**Verificar:** usuario logueado ve sus reportes, puede eliminar con confirmación. Sin reportes muestra EmptyState. Sin login redirige.
