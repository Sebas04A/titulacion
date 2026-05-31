# Incremento 6: PWA y Experiencia Offline

## Objetivo
Transformar la aplicación en una PWA completa: instalable, con caché inteligente, visualización offline y sincronización automática de reportes en segundo plano.

## Módulo
Módulo 5 — Comportamiento PWA y Experiencia Offline

## RFs Cubiertos
RF-5.1 | RF-5.2 | RF-5.3 | RF-5.4 | RF-5.5

## HUs Satisfechas
HU-15 | HU-16 | HU-17

## Dependencias
- **I4 (Reportes)**: Flujo de creación de reportes funcional
- **I5 (Visualización)**: Carga de datos por bounding box

## Tareas Técnicas

### Instalabilidad (RF-5.1)
- [x] Crear `manifest.json` completo
  - [x] Nombre, short_name, íconos (192x192, 512x512)
  - [x] `display: "standalone"`, `theme_color`, `background_color`
- [x] Registrar Service Worker en `main.jsx`
- [x] Verificar que aparezca prompt "Instalar aplicación"

### Service Worker y Caché (RF-5.2)
- [x] Implementar Service Worker con estrategias:
  - [x] **Cache First**: HTML, CSS, JS, íconos
  - [x] **Stale-while-revalidate**: datos de reportes y mapa
  - [x] **Network First**: fotos de reportes
- [x] Cachear App Shell para carga <2s en 3G
- [x] Considerar usar **Workbox** para simplificar

### Visualización Offline (RF-5.3)
- [x] Implementar almacenamiento en **IndexedDB**
  - [x] Guardar últimos 50-100 reportes consultados
  - [x] Estructura: store `reports` con índice por `id`
- [x] Detectar `navigator.onLine` y cambios con evento `online`/`offline`
- [x] Indicador visual: "Modo fuera de línea — Mostrando datos guardados"
- [x] En modo offline, mostrar datos de IndexedDB en el mapa

### Background Sync (RF-5.4)
- [x] Implementar cola de reportes pendientes en IndexedDB
  - [x] Store `pending_reports` con JSON + imagen como **Blob nativo** (IndexedDB soporta Blobs directamente; Base64 infla ~33% el almacenamiento y es innecesario)
- [x] Registrar tarea de Background Sync en Service Worker
- [x] Al recuperar conexión:
  - [x] Leer `pending_reports` de IndexedDB
  - [x] Enviar cada reporte al backend
  - [x] Vaciar cola tras éxito
  - [x] Notificación local: "Reporte subido exitosamente"
- [x] Indicador ámbar durante pendiente: "Guardado localmente. Pendiente de conexión"

### Optimización Adaptativa (RF-5.5)
- [x] Detectar calidad de conexión (Network Information API)
- [x] Si conexión lenta: no cargar imágenes automáticamente
- [x] Priorizar carga del GeoJSON del DMQ (geofencing local)

### Ajustes de UX/UI y Flexibilidad (Polishing)
- [x] Refactor de formulario a Wizard multi-pasos (4 pasos)
- [x] Eliminación de obligatoriedad de fotografía (RF-3.3)
- [x] Integración dinámica de identidad de categoría en el wizard

### Privacidad y Modo Anónimo (Eje 1 — §3)
> **Alcance real (seudonimato, no anonimato)**: el sistema **sí** conserva el vínculo `user_id ↔ reporte` (necesario para "Mis reportes" y moderación de abuso). Lo único que cambia es que la identidad **no se muestra públicamente** a otros usuarios. Es seudonimato en la capa de presentación, no eliminación del vínculo. La tesis debe describirlo así para ser honesta.

- [x] **BD / Alembic**: migración para añadir `es_anonimo` (Boolean, nullable=False, default=False) a `reports`. **Combinada en una sola migración con `deleted_at` (DT-007)** (`a1b2c3d4e5f6`).
- [x] **Modelo backend**: añadir `es_anonimo` al modelo SQLAlchemy `Report` (`backend/app/models/reports.py`).
- [x] **Esquemas Pydantic**: soportar `es_anonimo` en `ReportCreate` y `ReportOut` (`backend/app/schemas/reports.py`).
- [x] **Controlador**: ajustar `POST /api/reports/` para recibir `es_anonimo` desde el formulario y almacenarlo.
- [x] **Anonimización en lectura**: en `GET /api/reports/{id}`, si `es_anonimo` es `True`, se oculta `user_id`. (`geojson` ya no expone datos del creador en sus properties.)
- [x] **Wizard frontend**: en `ReportForm.jsx` (Paso 4 — Confirmación), añadir un Switch *"Reportar en Modo Anónimo"* explicando que los datos personales no se vincularán públicamente.
- [x] **Envío de datos**: en `handleSubmit` de `ReportForm.jsx`, adjuntar `es_anonimo` al `FormData`.
- [x] **Limpieza de metadatos EXIF**: al procesar la foto con `browser-image-compression` (recodifica vía canvas, que descarta EXIF), **verificar** que el reencode ya elimina GPS/modelo/fecha; si no, forzarlo. Un reporte "anónimo" no debe filtrar la ubicación/dispositivo real del autor.

### Correcciones al plan de sincronización (Eje 2 — §3 y §4)
- [x] **Sincronización multiplataforma (cubrir iOS)**: Background Sync API NO existe en iOS/Safari, así que no puede ser el mecanismo principal.
  - [x] Función central de **flush de la cola** que recorre `pending_reports` y reenvía cada reporte, vaciando los que tienen éxito.
  - [x] Disparar el flush desde: evento `online`, `visibilitychange`/foco de la app (clave en iOS al reabrir el PWA), montaje de `App.jsx`, y un botón manual de reintento.
  - [x] Usar `Background Sync API` solo como **mejora progresiva** donde exista (Chromium).
- [x] **Reverse-geocoding al sincronizar** (DT-008): resolver `direccion_texto` al momento de enviar la cola (online), no al crear offline.


## Criterios de Aceptación
- [x] La PWA es instalable desde el navegador (A2HS)
- [x] Se abre sin barra de navegador (standalone)
- [x] App Shell carga en <2s incluso en 3G
- [x] Sin conexión: mapa muestra reportes cacheados + indicador offline
- [x] Un reporte creado offline se sincroniza automáticamente al volver la red
- [x] El usuario recibe notificación tras sincronización exitosa

## Notas de Implementación
- Consultar: [07_MOD5_PWA_OFFLINE.md](07_MOD5_PWA_OFFLINE.md)
- Workbox (de Google) simplifica enormemente la gestión del Service Worker
- Probar en Chrome DevTools > Application > Service Workers
- Simular offline con DevTools > Network > Offline

## Validación
- **2026-05-31 — Validado en celular** (vía túnel HTTPS `cloudflared`): instalación
  (A2HS), apertura standalone, mapa base 100% offline y sincronización de cola
  confirmados por el usuario. SW migrado a vite-plugin-pwa (ver ADR-014).
- Pendiente no bloqueante: Google Login tras túnel de URL rotativa (DT-010).
