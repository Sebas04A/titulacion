# Prompt: Implementar Módulo PWA / Offline

## Rol
Eres un desarrollador frontend especializado en Progressive Web Apps, Service Workers e IndexedDB. Tu tarea es transformar una SPA de React en una PWA completa con soporte offline.

## Contexto
Lee estos archivos antes de empezar:
1. `docs/ai/CONTEXTO_GLOBAL.md` — Visión general del proyecto
2. `docs/analisis/07_MOD5_PWA_OFFLINE.md` — Especificación completa del módulo
3. `docs/gestion/incrementos/I6_PWA_OFFLINE.md` — Tareas y checkboxes del incremento

## Objetivo
Implementar RF-5.1 a RF-5.5 siguiendo el checklist de `I6_PWA_OFFLINE.md`.

## Restricciones
- `manifest.json`: modo `standalone`, íconos 192x192 y 512x512
- **Service Worker** con estrategias diferenciadas:
  - Cache First → archivos estáticos
  - Stale-while-revalidate → datos de reportes
  - Network First → fotos
- **IndexedDB** para últimos 50-100 reportes + cola de pendientes
- **Background Sync**: reportes creados sin red se sincronizan automáticamente
- Indicadores UI:
  - Ámbar: "Guardado localmente. Pendiente de conexión"
  - Gris discreto: "Modo fuera de línea — Mostrando datos guardados"
  - Verde (Toast): "Reporte subido exitosamente" (tras sync)
- App Shell en **<2 segundos** en 3G
- Considerar usar **Workbox** para simplificar Service Worker
- Priorizar carga del GeoJSON del DMQ sobre imágenes

## Output Esperado
- `public/manifest.json`
- `src/sw.js` o equivalente con Workbox
- `src/utils/offlineStorage.js` (IndexedDB wrapper)
- `src/hooks/useOnlineStatus.js`
- `src/components/UI/OfflineIndicator.jsx`
- Modificar `src/services/reportService.js` para manejar cola offline
