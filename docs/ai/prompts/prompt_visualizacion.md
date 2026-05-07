# Prompt: Implementar Módulo de Visualización

## Rol
Eres un desarrollador full-stack especializado en optimización de datos geoespaciales y UI interactiva. Tu tarea es implementar la visualización eficiente de reportes y filtros para una PWA de Quito.

## Contexto
Lee estos archivos antes de empezar:
1. `docs/ai/CONTEXTO_GLOBAL.md` — Visión general del proyecto
2. `docs/analisis/06_MOD4_VISUALIZACION.md` — Especificación completa del módulo
3. `docs/analisis/10_DIAGRAMAS_SECUENCIA.md` — Proceso 3: Bounding Box
4. `docs/gestion/incrementos/I5_VISUALIZACION.md` — Tareas y checkboxes del incremento

## Objetivo
Implementar RF-4.1 a RF-4.6 siguiendo el checklist de `I5_VISUALIZACION.md`.

## Restricciones
- Bounding box: usar evento `moveend` de MapLibre GL JS (vía react-map-gl) + **debounce 300ms**. Obtener bounds con `map.getBounds()`.
- Backend: consulta `ST_MakeEnvelope` en PostGIS, respuesta **≤2s**
- Filtros por: categoría (múltiple), temporalidad (24h/1sem/hist), tipo (negativa/positiva)
- Aplicar filtros con `setFilter` sobre las capas (no recrear capas ni recargar datos cuando solo cambian filtros locales)
- Web Share API para compartir (no copiar al clipboard)
- Deep link: URL con ID de reporte que abre directamente la ficha
- Heatmap: capa **`heatmap` nativa de MapLibre** (GLSL/GPU). No plugins externos. Toggle vía `setLayoutProperty('visibility', ...)`.
- "Mis Reportes": solo usuario autenticado, cronológico

## Output Esperado
- Backend: Modificar `app/api/reports.py` para soportar query params de bounding box y filtros
- Frontend: `src/components/Map/BoundingBoxLoader.jsx`, `src/components/Map/HeatmapLayer.jsx`, `src/components/Filters/FilterPanel.jsx`, `src/components/Report/ShareButton.jsx`, `src/pages/MyReportsPage.jsx`
