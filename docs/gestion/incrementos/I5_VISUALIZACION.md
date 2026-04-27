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
- [ ] Implementar endpoint `GET /api/reports` con bounding box (RF-4.1)
  - [ ] Query params: `n`, `s`, `e`, `w` (coordenadas de esquinas)
  - [ ] Consulta: `ST_MakeEnvelope` en PostGIS
  - [ ] Respuesta en ≤2 segundos
- [ ] Implementar filtros en el endpoint (RF-4.3)
  - [ ] Filtro por categoría (múltiple)
  - [ ] Filtro por temporalidad (24h, 1 semana, histórico)
  - [ ] Filtro por tipo de impacto (negativa/positiva)
- [ ] Implementar endpoint `GET /api/reports/mine` (RF-4.6)
  - [ ] Listado cronológico del usuario autenticado
  - [ ] Incluir estado del reporte

### Frontend
- [ ] Implementar carga por bounding box (RF-4.1)
  - [ ] Evento `moveend` de Leaflet → enviar bounds
  - [ ] Debounce de 300ms para evitar exceso de peticiones
  - [ ] Limpiar marcadores previos y renderizar nuevos
- [ ] Mejorar modal de detalle expandido (RF-4.2)
  - [ ] Zoom táctil en fotos
  - [ ] Tiempo transcurrido dinámico ("Hace 2 horas")
- [ ] Implementar panel de filtros multicriterio (RF-4.3)
  - [ ] UI con chips/checkboxes
  - [ ] Transición suave fade-in/fade-out al filtrar
- [ ] Implementar vista heatmap (RF-4.4) — Opcional
  - [ ] Plugin Leaflet.heat
  - [ ] Toggle marcadores ↔ heatmap
- [ ] Implementar botón compartir (RF-4.5)
  - [ ] Web Share API → menú nativo del celular
  - [ ] URL con ID del reporte (deep link)
- [ ] Implementar página "Mis Reportes" (RF-4.6)
  - [ ] Lista cronológica con indicador de estado
  - [ ] Opción de eliminar reportes propios

## Criterios de Aceptación
- [ ] Solo se cargan reportes visibles en pantalla (no todos a la vez)
- [ ] Filtros funcionan sin recargar la página
- [ ] "Mis Reportes" muestra solo los del usuario autenticado
- [ ] Botón compartir genera enlace funcional
- [ ] Heatmap muestra zonas de mayor densidad (si implementado)

## Notas de Implementación
- Consultar: [06_MOD4_VISUALIZACION.md](../../analisis/06_MOD4_VISUALIZACION.md)
- El debounce en `moveend` es crucial para no saturar el backend
- El heatmap es opcional para MVP pero recomendado para la tesis
