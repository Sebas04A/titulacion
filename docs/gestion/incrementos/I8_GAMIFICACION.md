# Incremento 8: Gamificación y Confianza

## Objetivo
Consolidar la reputación y confianza de los ciudadanos mediante un perfil de confianza transparente y un motor de logros e insignias que motiven la participación de calidad.

## Módulo
Módulo 7 — Gamificación y Confianza Ciudadana

## RFs Cubiertos
RF-7.1 | RF-7.2 | RF-7.3 | RF-7.4

## HUs Satisfechas
HU-22 | HU-23 | HU-24

## Dependencias
- **I7 (Geocolaboración)**: la tabla `confirmations` es la fuente de la reputación y el contrapeso del incentivo de volumen
- **I2 (Identidad)**: `users.created_at` para antigüedad

> **Por qué I8 depende de I7**: la gamificación incentiva volumen; sin la validación entre pares (confirmaciones) como contrapeso, premiaría también reportes falsos. La reputación se deriva de las confirmaciones de la comunidad, no de una calificación inventada.

## Tareas Técnicas

### Perfil de confianza avanzado (RF-7.1)
- [x] **Router nuevo de usuarios**: NO existe `backend/app/api/users.py`. Crearlo con `router = APIRouter(prefix="/users", tags=["users"])` y **registrarlo en `backend/app/main.py`** junto a los demás (`app.include_router(users.router, prefix="/api")`, mismo patrón que `auth/geo/reports`). Crear también `backend/app/schemas/users.py` con el schema `ProfileStatsOut`.
- [x] **Estadísticas de confianza backend**: endpoint `GET /api/users/profile-stats` (protegido, `current_user = Depends(get_current_user)`) que calcule en caliente para el usuario autenticado:
  - Antigüedad del usuario (derivada de `users.created_at`, en meses/días).
  - Total de reportes creados que siguen activos (`Report.user_id == user.id AND deleted_at IS NULL`).
  - **Confirmaciones emitidas** = `COUNT(*) FROM confirmations WHERE user_id == user.id AND voto == 'confirmado'`. ⚠️ La tabla `confirmations` guarda también votos `'disputado'`: **NO contarlos**. Solo `voto='confirmado'`.
  - **Reputación** = **confirmaciones recibidas** = `COUNT(*) FROM confirmations c JOIN reports r ON c.report_id == r.id WHERE r.user_id == user.id AND r.deleted_at IS NULL AND c.voto == 'confirmado'`. No existe rating aparte; se deriva solo de confirmaciones reales (excluye disputas y reportes borrados). Las confirmaciones en reportes propios marcados `es_anonimo` SÍ cuentan (el vínculo `user_id` persiste en BD; el seudonimato es solo de lectura pública).
- [x] **UI del perfil de confianza**: rediseñar `ProfilePage.jsx` (`frontend/src/pages/Auth/ProfilePage.jsx`) para mostrar de forma elegante y transparente estas métricas. ⚠️ El archivo actual tiene **estilos inline con literales** (líneas ~113-172): al rediseñar, mover esos estilos a CSS (`auth.css` o un `profile.css`), NO clonar ese patrón. Crear método de fetch en un servicio (`authService.js` o nuevo `userService.js`); no llamar `fetch` crudo desde el componente.

### Motor de logros e insignias (RF-7.2)
- [x] **BD / Alembic**: crear tablas `badges` (`id`, `nombre`, `descripcion`, `requisito_tipo`, `requisito_cantidad`, `icono_url`) y `user_badges` (relación muchos a muchos con fecha de obtención). ⚠️ **Encadenar la migración correctamente**: el head actual de Alembic es `752c63b5e024` → la nueva migración debe llevar `down_revision = '752c63b5e024'`. Migraciones en `backend/migrations/versions/` (NO `alembic/versions/`). Añadir también los modelos SQLAlchemy `Badge` and `UserBadge` en `app/models/` e importarlos en `app/models/__init__.py` (registro en `__all__`). → Migración `b7f4a9c1d2e3`; modelos en `app/models/badges.py`. `user_badges` con PK compuesta `(user_id, badge_id)` para idempotencia en BD.
- [x] **`icono_url` = emoji** (decisión): la columna guarda el carácter emoji directamente (ej. `'🏅'`, `'🗺️'`, `'🛡️'`). Cero archivos, cero red, 100% offline-first. NO crear archivos en `public/badges/` ni rutas a SVG.
- [x] **Lógica de asignación automática (por evento)**: crear `backend/app/services/badge_service.py` (no existe) con una función `recalcular_badges(user_id, db)` que compare los hitos del usuario contra el catálogo y haga `INSERT` en `user_badges` los que falten (idempotente: no duplicar). Mapear los tres `requisito_tipo` a sus consultas: `reportes_activos`, `confirmaciones_emitidas` (solo `voto='confirmado'`), `confirmaciones_recibidas` (solo `voto='confirmado'`, en reportes propios no borrados). **Engancharla por evento** llamándola tras `db.commit()` en: `POST /api/reports/` (crear reporte) y `POST /api/reports/{id}/confirm`. ⚠️ NO llamarla desde `POST /{id}/dispute` (una disputa no es confirmación y no otorga badges de confirmación). Pasar el `current_user.id` correcto en cada caso.
- [x] **Catálogo inicial de badges (ADR-015)** — seed en la migración o `seed`: → 7 badges sembrados en la migración `b7f4a9c1d2e3` vía `op.bulk_insert`, con emoji en `icono_url` y `descripcion` en voz vecinal.

  | Nombre | requisito_tipo | requisito_cantidad |
  |---|---|---|
  | Primer Reporte | `reportes_activos` | 1 |
  | Vecino Activo | `reportes_activos` | 10 |
  | Cartógrafo del Barrio | `reportes_activos` | 50 |
  | Primer Voto | `confirmaciones_emitidas` | 1 |
  | Guardián del Barrio | `confirmaciones_emitidas` | 10 |
  | Validador Confiable | `confirmaciones_emitidas` | 50 |
  | Voz de la Comunidad | `confirmaciones_recibidas` | 25 |

  `icono_url`: emojis o SVGs locales en `frontend/public/badges/` (sin servicio externo, coherente con offline-first).

### Catálogo de logros (RF-7.3)
- [x] **Catálogo en UI**: vitrina de logros e insignias ganadas en el panel de perfil del usuario.

### Estadísticas de impacto del reporte (RF-7.4)
- [x] **BD / Alembic**: añadir `reports.vistas` (INT, `server_default='0'`, NOT NULL) en la **misma migración** de badges (down_revision `752c63b5e024`). Añadir la columna también al modelo `Report` en `app/models/reports.py`. → Hecho en `b7f4a9c1d2e3`; columna añadida al modelo `Report`.
- [x] **Contador de visualizaciones**: en `GET /api/reports/{id}` (ya existe, `reports.py:234`), incrementar `report.vistas += 1` y hacer `db.commit()` antes de responder (es una escritura dentro de un GET; el endpoint ya filtra `deleted_at IS NULL`, así que no cuenta borrados). Contador simple por apertura; vistas únicas por usuario quedan como mejora opcional, no requeridas para el MVP.
- [x] **Exponer en schema**: añadir `vistas: int` a `ReportOut` (`app/schemas/reports.py`). Decisión: `vistas` es **visible para todos** (no se oculta con la validación ciega, a diferencia de `confirmations_count`). Las confirmaciones recibidas siguen su lógica ciega actual: el autor ya las ve por la rama `is_author` del endpoint.
- [x] **UI de impacto**: mostrar el número de visualizaciones en la ficha del reporte (`ReportDetail.jsx`), y al autor además las confirmaciones recibidas (ya disponibles para el autor en la respuesta).

## Criterios de Aceptación
- [x] El perfil muestra antigüedad, reportes activos, confirmaciones emitidas y reputación (confirmaciones recibidas).
- [x] La reputación se calcula solo a partir de confirmaciones reales de la comunidad.
- [x] Al alcanzar un hito (ej. 10 confirmaciones emitidas) se otorga la insignia correspondiente automáticamente.
- [x] El usuario ve sus insignias ganadas en una vitrina dentro del perfil.
- [x] El creador de un reporte ve cuántas visualizaciones y confirmaciones ha recibido.


## Notas de Implementación
- La asignación por evento evita un cron/batch y mantiene el código simple a esta escala.
- Toda métrica de confianza se deriva de datos reales (confirmaciones, antigüedad, reportes activos); no inventar ratings ni puntajes arbitrarios para mantener la honestidad académica.
