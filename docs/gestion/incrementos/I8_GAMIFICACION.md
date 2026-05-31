# Incremento 8: Gamificación y Confianza

## Objetivo
Consolidar la reputación y confianza de los ciudadanos mediante un perfil de confianza transparente y un motor de logros e insignias que motiven la participación de calidad.

## Módulo
Módulo 7 — Gamificación y Confianza Ciudadana

## RFs Cubiertos
RF-7.1 | RF-7.2 | RF-7.3

## HUs Satisfechas
HU-22 | HU-23

## Dependencias
- **I7 (Geocolaboración)**: la tabla `confirmations` es la fuente de la reputación y el contrapeso del incentivo de volumen
- **I2 (Identidad)**: `users.created_at` para antigüedad

> **Por qué I8 depende de I7**: la gamificación incentiva volumen; sin la validación entre pares (confirmaciones) como contrapeso, premiaría también reportes falsos. La reputación se deriva de las confirmaciones de la comunidad, no de una calificación inventada.

## Tareas Técnicas

### Perfil de confianza avanzado (RF-7.1)
- [ ] **Estadísticas de confianza backend**: endpoint `GET /api/users/profile-stats` que calcule en caliente:
  - Antigüedad del usuario (derivada de `users.created_at`, en meses/días).
  - Total de reportes creados que siguen activos (no borrados, `deleted_at IS NULL`).
  - Total de confirmaciones que el usuario ha emitido sobre reportes de otros (tabla `confirmations`).
  - "Reputación" = total de **confirmaciones recibidas** en los reportes propios (no existe sistema de rating aparte; se deriva de las confirmaciones de la comunidad).
- [ ] **UI del perfil de confianza**: rediseñar `ProfilePage.jsx` para mostrar de forma elegante y transparente estas métricas, aumentando el engagement.

### Motor de logros e insignias (RF-7.2)
- [ ] **BD / Alembic**: crear tablas `badges` (`id`, `nombre`, `descripcion`, `requisito_tipo`, `requisito_cantidad`, `icono_url`) y `user_badges` (relación muchos a muchos con fecha de obtención).
- [ ] **Lógica de asignación automática (por evento)**: servicio que evalúe hitos del usuario. Disparador **por evento** (al crear un reporte o al emitir una confirmación, recalcular los badges de ese usuario) en vez de un batch periódico — más simple y suficiente a esta escala. Ej: tras 10 confirmaciones emitidas, otorgar *"Guardián del Barrio"*.

### Catálogo de logros (RF-7.3)
- [ ] **Catálogo en UI**: vitrina de logros e insignias ganadas en el panel de perfil del usuario.

## Criterios de Aceptación
- [ ] El perfil muestra antigüedad, reportes activos, confirmaciones emitidas y reputación (confirmaciones recibidas).
- [ ] La reputación se calcula solo a partir de confirmaciones reales de la comunidad.
- [ ] Al alcanzar un hito (ej. 10 confirmaciones emitidas) se otorga la insignia correspondiente automáticamente.
- [ ] El usuario ve sus insignias ganadas en una vitrina dentro del perfil.

## Notas de Implementación
- La asignación por evento evita un cron/batch y mantiene el código simple a esta escala.
- Toda métrica de confianza se deriva de datos reales (confirmaciones, antigüedad, reportes activos); no inventar ratings ni puntajes arbitrarios para mantener la honestidad académica.
