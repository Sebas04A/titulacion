# 📋 Plan de Enmienda — Eje 1 & Eje 2

Este documento recoge las tareas del **Eje 1** y el **Eje 2** que estaban fuera de la planificación original, ya **clasificadas y reubicadas** en su lugar definitivo. Es un documento de trazabilidad: explica *qué faltaba*, *qué se decidió* y *dónde vive ahora* cada tarea.

> ⚠️ **Aclaración sobre el estado de I6**: el archivo `I6_PWA_OFFLINE.md` tiene las tareas de PWA **documentadas pero NO implementadas**. En el código no existe `vite-plugin-pwa`, Service Worker, `manifest.json` ni IndexedDB. Por tanto las "correcciones al plan PWA" no corrigen algo existente: son parte del trabajo base de I6 que aún no arranca, e integradas ya en su archivo.

---

## Resumen de reubicación

| Tarea | Origen | Reubicada en |
|-------|--------|--------------|
| Modo Anónimo / seudonimato (`es_anonimo`) | Eje 1 §3 | [I6_PWA_OFFLINE.md](incrementos/I6_PWA_OFFLINE.md) → *Privacidad y Modo Anónimo* |
| Limpieza EXIF de fotos | Eje 1 §3 | [I6_PWA_OFFLINE.md](incrementos/I6_PWA_OFFLINE.md) → *Privacidad y Modo Anónimo* |
| Imagen como Blob (no Base64) | Eje 2 §3 | [I6_PWA_OFFLINE.md](incrementos/I6_PWA_OFFLINE.md) → *Background Sync* |
| Flush multiplataforma (iOS) | Eje 2 §4 | [I6_PWA_OFFLINE.md](incrementos/I6_PWA_OFFLINE.md) → *Correcciones de sincronización* |
| Soft-delete (`deleted_at`) | Eje 2 §1 (corrige I4) | [DEUDA_TECNICA.md](DEUDA_TECNICA.md) → **DT-007** |
| Reverse-geocoding offline | corrige I3/I4 | [DEUDA_TECNICA.md](DEUDA_TECNICA.md) → **DT-008** |
| Escala gráfica (`<ScaleControl />`) | Eje 2 §2 (corrige I3) | [DEUDA_TECNICA.md](DEUDA_TECNICA.md) → **DT-009** |
| Detección de proximidad | Eje 2 | [I7_GEOCOLABORACION.md](incrementos/I7_GEOCOLABORACION.md) |
| Confirmaciones ciegas | Eje 1/2 | [I7_GEOCOLABORACION.md](incrementos/I7_GEOCOLABORACION.md) |
| Comentarios comunitarios | Eje 1 | [I7_GEOCOLABORACION.md](incrementos/I7_GEOCOLABORACION.md) |
| Linaje del dato | Eje 2 | [I7_GEOCOLABORACION.md](incrementos/I7_GEOCOLABORACION.md) |
| Perfil de confianza | Eje 1 §3 | [I8_GAMIFICACION.md](incrementos/I8_GAMIFICACION.md) |
| Motor de logros e insignias | Eje 1 | [I8_GAMIFICACION.md](incrementos/I8_GAMIFICACION.md) |

---

## 1. Integradas en el Incremento 6 (PWA, Offline y Privacidad)

Aprovechando que I6 trabaja sobre Service Worker, IndexedDB y el Wizard, se integraron en su archivo:

- **Modo Anónimo (seudonimato)** — `es_anonimo` en backend (modelo, schema, endpoints de creación y lectura) + Switch en el Paso 4 del wizard. Su migración se **combina con la de `deleted_at`** (DT-007) por ser ambas `ALTER TABLE reports`.
- **Limpieza EXIF** — verificar que el reencode de `browser-image-compression` descarta GPS/dispositivo; forzarlo si no.
- **Correcciones de sincronización** — imagen como Blob nativo (no Base64), y flush de cola multiplataforma que cubra iOS (Background Sync solo como mejora progresiva en Chromium).

➡️ Detalle completo: [I6_PWA_OFFLINE.md](incrementos/I6_PWA_OFFLINE.md)

---

## 2. Correcciones de incrementos pasados → Deuda Técnica

Estas eran "hotfixes" que en realidad corrigen incrementos ya cerrados, por lo que se registraron formalmente como deuda técnica para mantener trazabilidad:

- **DT-007** — Borrado lógico (`deleted_at`); hoy el `DELETE` es físico (corrige I4). Incluye filtrar `deleted_at IS NULL` en **todos** los lectores.
- **DT-008** — Reverse-geocoding en creación offline; resolver la dirección al sincronizar (corrige I3/I4, depende de I6).
- **DT-009** — Escala gráfica dinámica con `<ScaleControl />` de `react-map-gl/maplibre` (corrige I3).

➡️ Detalle completo: [DEUDA_TECNICA.md](DEUDA_TECNICA.md)

---

## 3. Nuevos incrementos

Las tareas de mayor alcance se estructuraron como dos incrementos formales, con el mismo formato que I1–I6:

- **[I7 — Geocolaboración y Calidad](incrementos/I7_GEOCOLABORACION.md)**: detección de proximidad (asistente, no deduplicador), confirmaciones ciegas, comentarios comunitarios y linaje del dato. Orden interno: primero `confirmations` (de ella dependen el linaje y todo I8), luego proximidad, comentarios y linaje.
- **[I8 — Gamificación y Confianza](incrementos/I8_GAMIFICACION.md)**: perfil de confianza transparente y motor de logros. Depende de las confirmaciones de I7 como contrapeso al incentivo de volumen.
