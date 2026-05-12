# Incremento 5: Visualización y Exploración

## Objetivo
Optimizar la carga de datos con bounding box, implementar filtros multicriterio, heatmap de densidad, compartición social y dashboard personal "Mis Reportes".

## Módulo
Módulo 4 — Visualización y Exploración de Datos

## RFs Cubiertos
RF-4.1 | RF-4.2 | RF-4.3 | RF-4.4 | RF-4.5 | RF-4.6

## HUs Satisfechas
HU-11 | HU-12 | HU-13 | HU-14

## Dependencias
- **I4 (Reportes)**: Datos de reportes en PostGIS, ficha de detalle

## Tareas Técnicas

### Backend
- [x] Implementar endpoint `GET /api/reports` con bounding box (RF-4.1)
  - [x] Query params: `n`, `s`, `e`, `w` (coordenadas de esquinas)
  - [x] Consulta: `ST_MakeEnvelope` en PostGIS
  - [x] Respuesta en ≤2 segundos
- [x] Implementar filtros en el endpoint (RF-4.3)
  - [x] Filtro por categoría (múltiple)
  - [x] Filtro por temporalidad (24h, 1 semana, histórico)
  - [x] Filtro por tipo de impacto (negativa/positiva)
- [x] Implementar endpoint `GET /api/reports/mine` (RF-4.6)
  - [x] Listado cronológico del usuario autenticado
  - [x] Incluir estado del reporte

### Frontend
- [x] Implementar carga por bounding box (RF-4.1)
  - [x] Evento `moveend` de MapLibre GL JS → enviar bounds (`map.getBounds()`)
  - [x] Debounce de 300ms para evitar exceso de peticiones
  - [x] Actualizar el `GeoJSONSource` con el nuevo conjunto de reportes (sin recrear capas)
- [x] Mejorar modal de detalle expandido (RF-4.2)
  - [x] Zoom táctil en fotos
  - [x] Tiempo transcurrido dinámico ("Hace 2 horas")
- [x] Implementar panel de filtros multicriterio (RF-4.3)
  - [x] UI con chips/checkboxes
  - [x] Filtrado vía `setFilter` de MapLibre sobre las capas (transición suave)
- [x] Implementar vista heatmap (RF-4.4) — Opcional
  - [x] Capa `heatmap` nativa de MapLibre GL JS (GLSL/GPU)
  - [x] Configuración con expressions de `heatmap-weight`, `heatmap-intensity`, `heatmap-radius`, `heatmap-opacity`
  - [x] Toggle marcadores ↔ heatmap mediante `setLayoutProperty('visibility', ...)`
- [x] Implementar botón compartir (RF-4.5)
  - [x] Web Share API → menú nativo del celular
  - [x] URL con ID del reporte (deep link)
- [x] Implementar página "Mis Reportes" (RF-4.6)
  - [x] Lista cronológica con indicador de estado
  - [x] Opción de eliminar reportes propios

## Criterios de Aceptación
- [x] Solo se cargan reportes visibles en pantalla (no todos a la vez)
- [x] Filtros funcionan sin recargar la página
- [x] "Mis Reportes" muestra solo los del usuario autenticado
- [x] Botón compartir genera enlace funcional
- [x] Heatmap muestra zonas de mayor densidad (si implementado)

## Notas de Implementación
- Consultar: [06_MOD4_VISUALIZACION.md](06_MOD4_VISUALIZACION.md) y [ADR-008](DECISIONES.md)
- El debounce en `moveend` es crucial para no saturar el backend
- El heatmap es opcional para MVP pero recomendado para la tesis (capa nativa de MapLibre, sin plugins externos)
