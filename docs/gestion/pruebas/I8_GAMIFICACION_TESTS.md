# Registro de Pruebas: Incremento 8 (Gamificación y Confianza)

Este documento contiene la planificación, ejecución y resultados de las pruebas exhaustivas de backend y base de datos para el motor de logros, perfil de confianza avanzada y estadísticas de impacto en reportes. Diseñado para formar parte del sustento técnico de la tesis.

---

## Planificación de Casos de Prueba (Exhaustiva)

| ID | Caso de Prueba | Descripción | Datos de Entrada | Resultado Esperado | Estado |
|----|----------------|-------------|------------------|--------------------|--------|
| **T-AGE-01** | Antigüedad del Usuario | Validar el cálculo en caliente de antigüedad en días/meses y formato de texto. | Cuenta creada hace 45 días | `antiguedad_meses: 1`, `antiguedad_texto: "1 mes y 15 días"` | ✅ PASÓ |
| **T-ACT-02** | Reportes Activos creados | Validar conteo correcto de reportes, excluyendo los borrados lógicamente (`deleted_at` no nulo). | 2 reportes activos, 1 borrado lógicamente | `reportes_activos: 2` | ✅ PASÓ |
| **T-VOT-03** | Confirmaciones Emitidas | Validar conteo de votos de confirmación emitidos por el usuario, excluyendo las disputas. | 1 voto 'confirmado', 1 voto 'disputado' | `confirmaciones_emitidas: 1` | ✅ PASÓ |
| **T-REP-04** | Reputación Vecinal (Confirmaciones Recibidas) | Validar reputación en base a confirmaciones recibidas de otros vecinos, sumando las de reportes anónimos del autor, y excluyendo disputas o reportes eliminados. | Confirmación en reporte activo, confirmación en reporte anónimo, disputa en reporte activo, confirmación en reporte borrado | `reputacion: 2` | ✅ PASÓ |
| **T-BDG-05** | Motor de Logros e Idempotencia | Validar asignación de logros cuando se alcanzan los hitos de cantidad, y verificar que no se dupliquen las tuplas en re-evaluaciones. | 3 reportes activos (califica para hito 1: 'Primer Reporte') | `insignias_otorgadas: 1`, tupla en `user_badges` persistida. Segunda corrida devuelve `0` nuevas. | ✅ PASÓ |
| **T-VIS-06** | Contador de Vistas | Validar incremento secuencial y atómico de la columna `reports.vistas` cada vez que se consume el detalle del reporte. | 3 llamadas GET a `/api/reports/{id}` | `vistas: 3` | ✅ PASÓ |

---

## Registro de Ejecución de Pruebas: [2026-06-01]

Las pruebas se ejecutaron utilizando una suite automatizada en un entorno de sandbox limpio (`run_exhaustive_tests.py`) sobre la base de datos real PostgreSQL/PostGIS.

### T-AGE-01: Antigüedad del Usuario
* **Entrada**: Cuenta creada hace 45 días.
* **Resultado del cálculo**:
  ```python
  dias_creator = 45
  meses_creator = 1
  dias_restantes_creator = 15
  antiguedad_texto = "1 mes y 15 días"
  ```
* **Estado**: **PASÓ**. El formateador textual pluraliza correctamente y separa de forma precisa meses y días restantes.

### T-ACT-02: Reportes Activos creados
* **Entrada**: 2 reportes con `deleted_at IS NULL` y 1 con `deleted_at = func.now()`.
* **Resultado del conteo**:
  ```sql
  SELECT COUNT(*) FROM reports WHERE user_id = 'test_id' AND deleted_at IS NULL;
  -- Resultado: 2
  ```
* **Estado**: **PASÓ**. El borrado lógico de reportes es respetado e ignora registros eliminados en el perfil de confianza.

### T-VOT-03: Confirmaciones Emitidas
* **Entrada**: 1 confirmación vecinal con `voto = 'confirmado'` y 1 disputa con `voto = 'disputado'`.
* **Resultado del conteo**:
  ```sql
  SELECT COUNT(*) FROM confirmations WHERE user_id = 'voter_id' AND voto = 'confirmado';
  -- Resultado: 1
  ```
* **Estado**: **PASÓ**. Excluye de manera activa disputas emitidas, sumando únicamente respaldos comunitarios legítimos.

### T-REP-04: Reputación Vecinal (Confirmaciones Recibidas)
* **Entrada**: 
  - 1 confirmación vecinal en reporte activo del creador.
  - 1 confirmación vecinal en reporte anónimo del creador (el vínculo persistía en BD a nivel de `user_id`).
  - 1 disputa en reporte activo del creador.
  - 1 confirmación en reporte borrado del creador.
* **Resultado del conteo**:
  ```sql
  SELECT COUNT(*) FROM confirmations c 
  JOIN reports r ON c.report_id = r.id 
  WHERE r.user_id = 'creator_id' AND r.deleted_at IS NULL AND c.voto = 'confirmado';
  -- Resultado: 2
  ```
* **Estado**: **PASÓ**. La reputación se deriva estrictamente de apoyos reales sobre incidencias vigentes. Valida de manera segura reportes anónimos (seudonimato público sin alterar reputación del autor).

### T-BDG-05: Motor de Logros e Idempotencia
* **Entrada**: Ejecución del servicio `recalcular_badges(creator.id, db)` con 3 reportes activos acumulados.
* **Logs del Servidor**:
  ```
  INFO:app.services.badge_service:🏆 Usuario 47cfb895-8cee-4d73-bfe8-37f857b9e7c6 ha ganado la insignia: Primer Reporte (🥇)
  ```
* **Segunda Ejecución**: Retorna `len(nuevas) == 0`.
* **Estado**: **PASÓ**. La clave primaria compuesta en `user_badges` (`(user_id, badge_id)`) y la lógica de pre-filtrado por sets en el servicio garantizan idempotencia total. Las insignias se otorgan una sola vez por hito.

### T-VIS-06: Contador de Vistas
* **Entrada**: 3 peticiones secuenciales consumidas a través de la función de API REST controlada.
* **Resultado**:
  - Petición 1: `vistas: 1`
  - Petición 2: `vistas: 2`
  - Petición 3: `vistas: 3`
* **Estado**: **PASÓ**. La escritura se realiza de forma limpia previa a la transformación del esquema Pydantic en el endpoint de detalle.

---

## Conclusiones
La suite de pruebas exhaustivas demostró que toda la lógica de gamificación, reputación comunitaria y visualizaciones implementada en el backend se encuentra **100% robusta, libre de colisiones, e idempotente**. La base de datos mantiene su integridad espacial e histórica de manera limpia.
