# Módulo 7: Gamificación y Confianza Ciudadana

## Alcance
Consolida la reputación y la confianza de los ciudadanos para fomentar la participación de calidad y la retención a largo plazo (especialmente del 1% de usuarios que genera contenido). Lo hace mediante un **perfil de confianza transparente**, un **motor de logros e insignias** y la **visualización del impacto** de cada aporte. Toda métrica se deriva de datos reales; **no se inventan ratings ni puntajes arbitrarios** (honestidad académica).

> **Fuente**: Eje 1 — §3 Indicadores de Calidad y Confianza, §5 Dinámicas de Motivación y Visualización de Impacto.
> **Dependencia**: la tabla `confirmations` del Módulo 6 es la fuente de la reputación y el contrapeso al incentivo de volumen — sin validación entre pares, la gamificación premiaría también reportes falsos.

---

## RF-7.1: Perfil de Confianza Transparente

Muestra cuantitativamente la participación histórica del ciudadano para dotar de credibilidad a sus aportes y aumentar el engagement.

### Especificación Técnica
- Endpoint `GET /api/users/profile-stats` que calcula en caliente:
  - **Antigüedad** del usuario (derivada de `users.created_at`, en meses/días).
  - **Reportes activos** creados (no borrados, `deleted_at IS NULL`).
  - **Confirmaciones emitidas** sobre reportes de otros (tabla `confirmations`).
  - **Reputación** = total de **confirmaciones recibidas** en los reportes propios. No existe sistema de rating aparte; se deriva exclusivamente de las confirmaciones reales de la comunidad.
- UI: `ProfilePage.jsx` muestra estas métricas de forma elegante y transparente.

### Criterio de Aceptación
- El perfil muestra antigüedad, reportes activos, confirmaciones emitidas y reputación (confirmaciones recibidas).
- La reputación se calcula **solo** a partir de confirmaciones reales de la comunidad.

---

## RF-7.2: Motor de Logros e Insignias

Incentiva de forma lúdica la participación de calidad mediante insignias basadas en reputación y generación de contenido.

### Especificación Técnica
- Tablas `badges` (`id`, `nombre`, `descripcion`, `requisito_tipo`, `requisito_cantidad`, `icono_url`) y `user_badges` (relación muchos-a-muchos con fecha de obtención).
- **Asignación automática por evento**: un servicio recalcula los badges del usuario al crear un reporte o al emitir una confirmación (disparador por evento, no batch periódico — más simple y suficiente a esta escala).
- Ejemplos de hitos: tras 10 confirmaciones emitidas → *"Guardián del Barrio"*; tras 50 reportes activos → insignia correspondiente.

### Criterio de Aceptación
- Al alcanzar un hito (ej. 10 confirmaciones emitidas) se otorga la insignia correspondiente **automáticamente**.

---

## RF-7.3: Catálogo y Vitrina de Logros

Hace visibles las insignias ganadas dentro del perfil del usuario.

### Especificación Técnica
- Vitrina de logros e insignias ganadas en el panel de perfil (`ProfilePage.jsx`).
- Las insignias son visibles para identificar a colaboradores validados por la comunidad.

### Criterio de Aceptación
- El usuario ve sus insignias ganadas en una vitrina dentro del perfil.

---

## RF-7.4: Estadísticas de Impacto del Reporte (Visualizaciones)

Refuerza la motivación del creador mostrándole el alcance real de su aporte (Eje 1 §5).

### Especificación Técnica
- **Contador de visualizaciones** por reporte: campo `reports.vistas` (entero, default 0) que se incrementa al abrir la ficha de detalle (`GET /api/reports/{id}`).
  - Enfoque MVP: contador simple por apertura. (La precisión de "vistas únicas por usuario" mediante una tabla `report_views` queda como mejora opcional; no se requiere para el MVP.)
- La ficha de detalle / panel del autor muestra al creador:
  - **Número de visualizaciones** totales del reporte.
  - **Número de confirmaciones recibidas** (de `confirmations`, RF-6.2).

### Criterio de Aceptación
- El creador puede ver cuántas visualizaciones y cuántas confirmaciones ha recibido su reporte.

---

## Reglas de Negocio Clave
1. **Toda métrica de confianza se deriva de datos reales** (confirmaciones, antigüedad, reportes activos, visualizaciones). No inventar ratings ni puntajes arbitrarios.
2. **La asignación de insignias es por evento**, evitando cron/batch y manteniendo el código simple a esta escala.
3. La gamificación depende del Módulo 6: sin confirmaciones entre pares como contrapeso, premiaría volumen sin calidad.

## Fuera de Alcance (Trabajo Futuro)
- **Tabla de clasificación / leaderboard** de usuarios (Eje 1 §5): se difiere para evitar tensión con el enfoque anti-arrastre y de privacidad; puede derivarse a futuro de las métricas existentes.
- **Calificaciones / ratings explícitos** acumulados (Eje 1 §3): descartados a favor de la reputación basada solo en confirmaciones reales.

---

## Historias de Usuario Relacionadas
- **HU-22**: Perfil de Confianza del Ciudadano
- **HU-23**: Obtención de Logros e Insignias
- **HU-24**: Visualización del Impacto de mis Reportes
