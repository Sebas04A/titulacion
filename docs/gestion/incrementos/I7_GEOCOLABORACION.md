# Incremento 7: Geocolaboración y Calidad

## Objetivo
Habilitar la interacción vecinal y los algoritmos espaciales que aseguran la calidad de los datos: detección de proximidad para evitar duplicados, validación entre pares mediante confirmaciones ciegas, comentarios comunitarios y linaje del dato.

## Módulo
Módulo 6 — Geocolaboración y Calidad del Dato

## RFs Cubiertos
RF-6.1 | RF-6.2 | RF-6.3 | RF-6.4 | RF-6.5

## HUs Satisfechas
HU-18 | HU-19 | HU-20 | HU-21

## Dependencias
- **I4 (Reportes)**: CRUD y modelo `reports` en PostGIS
- **I6 (PWA / Offline)**: soft-delete `deleted_at` (DT-007) ya aplicado — los filtros de este incremento dependen de él
- **PostGIS / extensiones**: `pg_trgm` y geografía con índice GiST

## Tareas Técnicas

### Prerrequisitos de base de datos
- [x] Migración Alembic: habilitar la extensión `pg_trgm` (para similitud textual de títulos).
- [x] Migración Alembic: añadir a `categories` el campo `radio_proximidad_m` (INT, default `50`). **Decisión ADR-015**: todas las categorías son **puntuales** → radio uniforme **50 m**. La columna se mantiene por categoría para afinar casos concretos a futuro sin migración.
- [x] Asegurar índice GiST sobre `reports.location` (geography) para `ST_DWithin` eficiente.

### Validación entre pares — Confirmaciones ciegas (RF-6.2)
> Se construye primero porque de la tabla `confirmations` dependen el Linaje (RF-6.4) y todo el Incremento 8.

- [x] **BD / Alembic**: crear la tabla `confirmations` (`id`, `user_id` FK → `users.id`, `report_id` FK → `reports.id`, `voto` [confirmado/disputado], `created_at`). Restricción **única `(user_id, report_id)`** para que cada usuario vote una sola vez por reporte.
- [x] **Endpoints**: `POST /api/reports/{id}/confirm` Y `POST /api/reports/{id}/dispute` bajo JWT. Impedir que el autor vote su propio reporte.
- [x] **Validación ciega en UI**: en `ReportDetail.jsx`, el total de confirmaciones y disputas **debe mantenerse oculto** y mostrarse solo después de que el usuario envíe su propio voto, mitigando el arrastre social. El backend debe respetar esto: no exponer los conteos en `GET /api/reports/{id}` salvo que el usuario ya haya votado.
- [x] **Manejo de disputas (sin acción automática)**: persistir el voto `disputado` pero **no** cambiar el estado del reporte ni ocultarlo según el conteo (evita el abuso coordinado donde unos pocos "entierran" un reporte legítimo). Las disputas quedan **ocultas al usuario** y se usan como señal interna: al superar el umbral (**ADR-015: ≥ 3 disputas Y disputas > confirmaciones**) marcar el reporte para **revisión de moderación**, no para borrado automático.

### Control de completitud — Detección de proximidad (RF-6.1)
> **Enfoque de diseño**: NO es un deduplicador automático que decide por el usuario, sino un **asistente que sugiere candidatos y deja la decisión al humano**. La precisión semántica imperfecta (dos baches en la misma cuadra son cercanos y de la misma categoría, pero distintos) se mitiga haciendo que descartar una sugerencia cueste casi nada (hint no bloqueante) y que el usuario juzgue viendo la evidencia. Se defiende como *"sugerencia probabilística con decisión humana"*, no como deduplicación perfecta.

- [x] **Algoritmo de cercanía backend**: endpoint `GET /api/reports/proximity-check?lat=&lng=&category_id=` que consulte con PostGIS `ST_DWithin` (sobre `geography`, índice GiST) los reportes **activos** (`deleted_at IS NULL`) de la misma categoría dentro del radio definido para esa categoría.
- [x] **Filtro por ventana temporal (extensible por confirmación, ADR-015)**: la recencia se mide desde la **última actividad** = `max(reports.created_at, fecha de la última confirmación)`, **no** desde la creación. Base: **30 días** sin actividad → deja de sugerirse; mientras siga recibiendo confirmaciones, sigue vivo como candidato. *Excepción futura*: categorías con ventana fija desde creación (flag `categories.ventana_extensible`, **aún no creado** — pendiente hasta definir esas categorías).
- [x] **Señal fuzzy de título (ranking, no filtro)**: usar `similarity(titulo, :titulo)` de `pg_trgm` para **reordenar** los candidatos ya filtrados por ubicación/categoría/tiempo. Es solo señal de ranking, NO filtro de exclusión — dos textos del mismo incidente pueden tener baja similitud de string ("bache enorme" vs "hueco en la vía").
- [x] **Niveles de confianza (ADR-015)**: graduar la respuesta del endpoint según cercanía + recencia + similitud:
  - **Alta confianza**: dentro del **50% del radio** (≤25 m) **Y** última actividad **≤ 7 días** **Y** `similarity(título) ≥ 0.3` → mostrar la ficha del reporte existente como sugerencia destacada y descartable.
  - **Baja confianza** (dentro del radio completo sin cumplir las tres): aviso pasivo (ej. *"hay 2 reportes cerca"*) o no mostrar nada — nunca interrumpir. La similitud solo refuerza "alta", nunca excluye candidatos.
- [x] **Verificación no bloqueante en Wizard**: en `ReportForm.jsx` (al fijar el pin en el mapa), llamar al endpoint en segundo plano **sin bloquear** el flujo. El usuario puede continuar siempre con un solo toque.
- [x] **Sugerencia con evidencia + framing positivo**: si hay candidato de alta confianza, mostrar su **foto + ubicación** con un mensaje que invite a sumarse en vez de regañar: *"Ya existe un reporte aquí. ¿Es el mismo? Confírmalo para darle más peso"*. Descartar ("No, es otro") cuesta un toque y continúa el flujo.

### Módulo de comentarios comunitarios (RF-6.3)
- [x] **BD / Alembic**: crear la tabla `comments` (`id`, `report_id` FK, `user_id` FK, `contenido` [String max 500], `created_at`, `updated_at`).
- [x] **Endpoints CRUD**: `POST /api/reports/{id}/comments` y `GET /api/reports/{id}/comments` con paginación.
- [x] **UI de comentarios**: sección expandible dentro de `ReportDetail.jsx` (BottomSheet) que permita a vecinos autenticados aportar detalles o avisar que el problema ya fue resuelto.
- [x] **Moderación de contenido (ADR-015)**: filtro de **palabras vetadas** (~30-40 términos, español ecuatoriano) en `backend/app/services/moderation.py`, match por palabra completa con normalización (minúsculas, sin tildes), que bloquee o censure lenguaje ofensivo. Rate limiting y edición/borrado del propio comentario quedan como sub-deuda post-MVP.

### Auditoría e historial — Linaje del dato (RF-6.4)
> **Versión realista (sin tabla de auditoría)**: hoy NO existe endpoint de edición de reportes, así que no hay un historial de cambios que mostrar. El linaje se arma con los datos que sí existen, sin construir una tabla de auditoría completa (sería alcance grande y no se justifica aún).

- [x] Componente visual de **Linaje** en `ReportDetail.jsx` con: fecha de creación (`created_at`), indicador "editado" derivado de comparar `updated_at` vs `created_at`, y total de confirmaciones ciudadanas reales (de la tabla `confirmations`).

## Criterios de Aceptación
- [x] Al fijar el pin, el sistema sugiere reportes cercanos de la misma categoría sin bloquear el flujo del wizard.
- [x] El radio de proximidad varía según el tipo de categoría (puntual vs zonal).
- [x] Un usuario solo puede confirmar/disputar una vez por reporte y no puede votar el suyo.
- [x] Los conteos de confirmación/disputa permanecen ocultos hasta que el usuario emite su propio voto.
- [x] Una disputa nunca borra ni oculta automáticamente un reporte.
- [x] Los vecinos pueden comentar un reporte; el lenguaje ofensivo es filtrado.
- [x] La ficha de detalle muestra el linaje (creación, indicador de edición, confirmaciones reales).

## Notas de Implementación
- Las tareas de borrado lógico (`deleted_at`, DT-007) deben estar aplicadas antes de los filtros de proximidad.
- `ST_DWithin` sobre `geography` (no `geometry`) da distancias en metros reales; requiere índice GiST.
- `pg_trgm` es solo señal de ranking — nunca usar `similarity` como filtro de exclusión.
- La validación ciega es la pieza clave de calidad: I8 (gamificación) depende de estas confirmaciones como contrapeso al incentivo de volumen.
