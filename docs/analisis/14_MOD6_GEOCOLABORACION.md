# Módulo 6: Geocolaboración y Calidad del Dato

## Alcance
Habilita la interacción vecinal y los algoritmos espaciales que aseguran la calidad de la Información Geográfica Voluntaria (VGI) generada por inteligencia colectiva: detección de proximidad para mitigar duplicados, validación entre pares mediante confirmaciones ciegas, comentarios comunitarios y linaje del dato. Es el módulo que dota de **credibilidad y trazabilidad** a la plataforma.

> **Fuente**: Eje 1 (VGI e Inteligencia Colectiva) — §2 Gestión de Calidad de Datos (ISO), §3 Indicadores de Calidad y Confianza, §4 Mitigación de Sesgos, §6 Privacidad y Mitigación de Estigmatización.

---

## RF-6.1: Detección de Proximidad (Control de Completitud)

Mitiga los errores de comisión (múltiples reportes sobre un mismo incidente) **sugiriendo** al usuario confirmar un reporte preexistente en lugar de duplicarlo. **No es un deduplicador automático**: es un asistente que sugiere candidatos y deja la decisión al humano.

### Especificación Técnica
- Endpoint `GET /api/reports/proximity-check?lat=&lng=&category_id=` que consulta con PostGIS `ST_DWithin` (sobre `geography`, índice GiST) los reportes **activos** (`deleted_at IS NULL`) de la misma categoría dentro del **radio definido para esa categoría**.
- **Radio variable por categoría** (`categories.radio_proximidad_m`): categorías **puntuales** (bache, luminaria, semáforo) → radio chico (~15–20 m); categorías **zonales** (inseguridad, inundación, basura acumulada) → radio mayor (~50–100 m). Un radio fijo de 50 m es la principal fuente de falsos positivos.
- **Ventana temporal**: limitar candidatos a reportes recientes (últimos N días). Un reporte activo de hace pocos días probablemente es el mismo problema en curso; uno de hace meses probablemente es otro evento.
- **Señal fuzzy de título** (`pg_trgm`, `similarity()`): se usa solo para **reordenar** (ranking) los candidatos ya filtrados por ubicación/categoría/tiempo. **Nunca** como filtro de exclusión — dos textos del mismo incidente pueden tener baja similitud de string ("bache enorme" vs "hueco en la vía").
- **Niveles de confianza** graduados por cercanía + recencia + similitud:
  - **Alta confianza** (muy cerca + reciente + título similar): mostrar la ficha del reporte existente como sugerencia destacada y descartable.
  - **Baja confianza** (en el borde del radio): aviso pasivo ("hay 2 reportes cerca") o no mostrar nada — nunca interrumpir.
- **Verificación no bloqueante**: en el wizard de creación, al fijar el pin, se llama al endpoint en segundo plano **sin bloquear** el flujo. El usuario puede continuar siempre con un solo toque.

### Criterio de Aceptación
- Al fijar el pin, el sistema sugiere reportes cercanos de la misma categoría **sin bloquear** el flujo del wizard.
- El radio de proximidad varía según el tipo de categoría (puntual vs zonal).
- Ante un candidato de alta confianza se muestra su **foto + ubicación** con un mensaje que invita a sumarse: *"Ya existe un reporte aquí. ¿Es el mismo? Confírmalo para darle más peso"*. Descartar ("No, es otro") cuesta un toque y continúa el flujo.

---

## RF-6.2: Validación entre Pares — Confirmaciones Ciegas

Permite la validación independiente entre ciudadanos mitigando el **sesgo de conformidad social** (efecto arrastre): el sistema **no** muestra las confirmaciones previas hasta que el usuario emite su propia valoración.

> Se construye primero dentro del incremento porque de la tabla `confirmations` dependen el Linaje (RF-6.4) y todo el Módulo 7 (gamificación).

### Especificación Técnica
- Tabla `confirmations` (`id`, `user_id` FK, `report_id` FK, `voto` [confirmado | disputado], `created_at`) con restricción **única `(user_id, report_id)`**: cada usuario vota una sola vez por reporte.
- Endpoints `POST /api/reports/{id}/confirm` y `POST /api/reports/{id}/dispute` bajo JWT. **El autor no puede votar su propio reporte.**
- **Validación ciega**: el backend **no expone** los conteos de confirmación/disputa en `GET /api/reports/{id}` salvo que el usuario actual ya haya votado. La UI mantiene los totales ocultos hasta que el usuario envía su voto.
- **Manejo de disputas (sin acción automática)**: el voto `disputado` se persiste pero **no** cambia el estado del reporte ni lo oculta según el conteo (evita el abuso coordinado donde unos pocos "entierran" un reporte legítimo). Las disputas quedan **ocultas al usuario** y se usan como señal interna: al superar un umbral (a definir) el reporte se marca para **revisión de moderación**, nunca para borrado automático.

### Criterio de Aceptación
- Un usuario solo puede confirmar/disputar **una vez** por reporte y **no** puede votar el suyo.
- Los conteos de confirmación/disputa permanecen **ocultos** hasta que el usuario emite su propio voto.
- Una disputa **nunca** borra ni oculta automáticamente un reporte.

---

## RF-6.3: Módulo de Comentarios Comunitarios

Integra una sección de comentarios en cada reporte para mitigar la **estigmatización territorial**: da voz a la comunidad para corregir, debatir, actualizar o desmentir información imprecisa, y avisar que un problema ya fue resuelto.

### Especificación Técnica
- Tabla `comments` (`id`, `report_id` FK, `user_id` FK, `contenido` [String máx. 500], `created_at`, `updated_at`).
- Endpoints CRUD: `POST /api/reports/{id}/comments` y `GET /api/reports/{id}/comments` con **paginación**.
- UI: sección expandible dentro de la ficha de detalle (BottomSheet) que permita a vecinos **autenticados** aportar detalles.

### Criterio de Aceptación
- Los vecinos autenticados pueden comentar un reporte.
- Los comentarios se listan paginados en la ficha de detalle.

---

## RF-6.4: Linaje del Dato (Auditoría y Trazabilidad)

Muestra la historia de cada reporte para construir confianza en la información (medida de calidad del Eje 1 §3).

> **Versión realista (sin tabla de auditoría)**: hoy NO existe endpoint de edición de reportes, así que no hay historial de cambios que mostrar. El linaje se arma con los datos que sí existen, sin construir una tabla de auditoría completa (alcance grande, no justificado aún).

### Especificación Técnica
Componente visual de **Linaje** en la ficha de detalle con:
- **Fecha de creación** (`created_at`).
- **Indicador "editado"** derivado de comparar `updated_at` vs `created_at`.
- **Total de confirmaciones ciudadanas reales** (de la tabla `confirmations`).

### Criterio de Aceptación
- La ficha de detalle muestra el linaje: creación, indicador de edición y confirmaciones reales.

---

## RF-6.5: Moderación de Contenido Comunitario

Protege la calidad conversacional de los comentarios (RF-6.3) frente a lenguaje ofensivo.

### Especificación Técnica
- **Filtro de palabras vetadas** que bloquee o censure lenguaje ofensivo antes de persistir un comentario.
- Características adicionales **a definir** (no bloqueantes para el MVP): rate limiting de comentarios, edición/borrado del propio comentario, reporte de comentarios abusivos.

### Criterio de Aceptación
- El lenguaje ofensivo en los comentarios es filtrado (bloqueado o censurado).

---

## Reglas de Negocio Clave
1. **`ST_DWithin` sobre `geography`** (no `geometry`) da distancias en metros reales; requiere índice GiST sobre `reports.location`.
2. **`pg_trgm` (`similarity`) es solo señal de ranking** — nunca filtro de exclusión.
3. **El soft-delete (`deleted_at`, DT-007) debe estar aplicado** antes de los filtros de proximidad: todo lector filtra `deleted_at IS NULL`.
4. **La validación ciega es la pieza de calidad clave**: el Módulo 7 (gamificación) depende de estas confirmaciones como contrapeso al incentivo de volumen.

## Fuera de Alcance (Trabajo Futuro)
- **Consolidación/fusión** de reportes duplicados en un único registro (Eje 1 §2): se reemplaza por el enfoque "sugerir, no fusionar" de RF-6.1.
- **Detección de spam y ataques coordinados** de desinformación (Eje 1 §7): análisis avanzado de legibilidad y simulación de patrones tipo *Waze* quedan como trabajo futuro.

---

## Historias de Usuario Relacionadas
- **HU-18**: Sugerencia de Reporte Cercano (anti-duplicado)
- **HU-19**: Confirmación Ciega entre Pares
- **HU-20**: Comentarios Comunitarios en un Reporte
- **HU-21**: Linaje del Dato en la Ficha de Detalle
