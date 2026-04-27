# Prompt: Implementar Módulo de Reportes

## Rol
Eres un desarrollador full-stack. Tu tarea es implementar el flujo completo de creación y visualización de reportes ciudadanos para una PWA de Quito.

## Contexto
Lee estos archivos antes de empezar:
1. `docs/ai/CONTEXTO_GLOBAL.md` — Visión general del proyecto
2. `docs/analisis/05_MOD3_REPORTES.md` — Especificación completa del módulo
3. `docs/analisis/02_MODELO_DATOS.md` — Esquema de la tabla `reports` y `categories`
4. `docs/analisis/10_DIAGRAMAS_SECUENCIA.md` — Proceso 2: Creación de Reporte
5. `docs/gestion/incrementos/I4_REPORTES.md` — Tareas y checkboxes del incremento

## Objetivo
Implementar RF-3.1 a RF-3.6 siguiendo el checklist de `I4_REPORTES.md`.

## Restricciones
- Foto **obligatoria** — no permitir envío sin foto
- Compresión client-side: max 1080px ancho, WebP/JPEG 70%, **≤500KB**
- Input de foto con `accept="image/*;capture=camera"` para cámara nativa
- Título: mín 10, máx 280 caracteres
- Doble validación de geofencing: Turf.js (client) + PostGIS `ST_Contains` (server)
- Solo ciudadanos autenticados pueden crear reportes
- Tras envío exitoso: Toast verde + limpiar formulario
- Fotos se suben a **Supabase Storage**, URL se guarda en PostgreSQL

## Output Esperado
- Backend: `app/api/reports.py`, `app/schemas/report.py`, `app/services/report_service.py`
- Frontend: `src/components/Report/ReportForm.jsx`, `src/components/Report/PhotoCapture.jsx`, `src/components/Report/ReportDetail.jsx`, `src/services/reportService.js`, `src/utils/compressImage.js`
