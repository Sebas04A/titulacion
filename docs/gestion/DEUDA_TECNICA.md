# Deuda Técnica

Registro de decisiones implementadas de forma incompleta o simplificada, y features diferidos explícitamente a incrementos posteriores.

Cada ítem tiene: de dónde viene, para cuándo está previsto, y qué hay que hacer exactamente.

---

## Pendientes

| ID | Descripción | Diferido desde | Para | Archivo(s) afectado(s) |
|----|-------------|---------------|------|------------------------|
| DT-002 | Envío real de emails en recuperación de contraseña (SendGrid / AWS SES / Resend) | I2 | Post-MVP / producción | `backend/app/api/auth.py` — función `forgot_password`, líneas 172-178 |
| DT-003 | Conectar botón "Ver detalles" del popup del mapa | I3 | I4 | `frontend/src/components/Map/ReportsLayer.jsx` |
| DT-004 | Mejoras generales de UI/UX en el mapa base | I3 | Post-MVP | Varios (tokens, sombras, contrastes, etc.) |
| DT-006 | Estandarización y definición final de categorías | I3 | I4 | Varios (mocks, backend, iconos) |
| DT-010 | Google Login no funciona tras túnel de URL rotativa | I6 | Antes de la defensa | Google Cloud Console (orígenes autorizados) + named tunnel |

---

## Detalle

### DT-010 — Google Login tras túnel HTTPS

**Origen**: I6 (pruebas de la PWA en celular). **Para**: antes de la defensa.

Al probar la PWA en el celular vía `cloudflared tunnel`, Google Login falla con
`GSI_LOGGER: origin not allowed`: el dominio `*.trycloudflare.com` no está
autorizado en Google Cloud Console y, además, los túneles rápidos rotan de URL
en cada reconexión. El resto de la app funciona offline y online sin problema.

**Qué hay que hacer**: montar un **Cloudflare named tunnel** con dominio fijo y
**autorizar ese origen** en Google Cloud Console (OAuth → orígenes de JavaScript
autorizados). No es un bug de código: es configuración de despliegue/credenciales.

**Contexto**: El mapa no muestra una escala gráfica (barra de distancia), elemento estándar de usabilidad cartográfica.

**Por qué se difirió**: En I3 el foco fue el core del mapa (GPS, geofencing, clustering); los controles secundarios quedaron fuera.

**Qué hacer**: Usar el componente declarativo de `react-map-gl/maplibre`, **no** la API cruda `new maplibregl.ScaleControl`. `BaseMap.jsx` ya usa `react-map-gl/maplibre`, que expone `<ScaleControl />` como componente. Montarlo dentro de `<Map>`:
```jsx
import { ScaleControl } from 'react-map-gl/maplibre';
// dentro de <Map> ...
<ScaleControl maxWidth={80} unit="metric" position="bottom-left" />
```

---

### DT-008 — Reverse-geocoding en creación offline

**Contexto**: La geocodificación inversa (resolver `direccion_texto` a partir de coordenadas) introducida en I3/I4 requiere red. Un reporte creado **sin conexión** no puede resolver la dirección en el momento.

**Por qué se difirió**: La creación offline no existe hasta I6 (cola `pending_reports`). Antes de I6 no había escenario offline que corregir.

**Qué hacer en I6**: Al crear un reporte sin conexión, guardar solo las coordenadas en `pending_reports`. Resolver `direccion_texto` **al momento de sincronizar** (online), antes o durante el envío al backend.

---

### DT-007 — Borrado lógico (soft-delete) de reportes

**Contexto**: `delete_report` en `backend/app/api/reports.py` (línea ~170) hace una eliminación física (`db.delete(report)`). Esto destruye el registro y rompe el linaje del dato y cualquier auditoría futura.

**Por qué se difirió**: En I4 el objetivo era el CRUD funcional; el borrado físico fue la vía simple. El borrado lógico se vuelve necesario al introducir confirmaciones/linaje en I7.

**Criterio único de verdad**: `deleted_at` es el ÚNICO indicador de borrado. NO usar también `estado="eliminado"` — mantener dos campos para el mismo hecho los desincroniza. El campo `estado` queda para el ciclo de vida del incidente (activo/resuelto/etc.), no para el borrado.

**Qué hacer en I6** (junto con la migración de Modo Anónimo, ver `I6_PWA_OFFLINE.md`):
- Migración Alembic: añadir `deleted_at` (DateTime con zona horaria, nullable=True, default NULL) a `reports`.
- Modelo SQLAlchemy `Report`: incluir la columna `deleted_at`.
- `delete_report`: reemplazar `db.delete(report)` por `report.deleted_at = func.now()`.
- **Filtrar `deleted_at IS NULL` en TODOS los lectores**: `GET /api/reports/geojson`, `GET /api/reports/{id}`, `GET /api/reports/mine`, y el nuevo `proximity-check` de I7. Es fácil olvidar uno — revisar la lista completa.

---

### DT-006 — Estandarización y definición final de categorías

**Contexto**: Se han usado categorías variadas en mocks y tokens (seguridad, movilidad, infraestructura, eventos, ferias, limpieza). Es necesario definir el catálogo oficial y unificarlo.

**Por qué se difirió**: En I3 el objetivo era probar la visualización; el CRUD de categorías formales se maneja desde I4 (Backend) y administración.

**Qué hacer en I4**: Crear el catálogo definitivo en la base de datos y asegurarse de que el frontend y los SVGs correspondan a esa lista exacta.

---

### DT-005 — Interacción "Mantener presionado" para marcar posición

**Contexto**: Actualmente la posición se marca con una cruz fija en el centro de la pantalla al mover el mapa. Una interacción más nativa en dispositivos móviles es mantener el dedo presionado (Long Press / contextmenu) para que aparezca un marcador en ese lugar exacto.

**Por qué se difirió**: El requerimiento de `I3_MAPA_CORE.md` pedía priorizar un centro fijo por simplicidad. 

**Qué hacer**: Escuchar el evento `contextmenu` o touch prolongado en MapLibre y actualizar `selectedCoords` con esas coordenadas.

---

### DT-004 — Mejoras generales de UI

**Contexto**: Continuar refinando el aspecto visual, micro-interacciones, animaciones y consistencia del mapa con el sistema de diseño.

**Por qué se difirió**: Las funcionalidades core (GPS, Geofencing, Clustering) tomaron precedencia en I3.

**Qué hacer**: Revisión heurística y ajustes finos (espaciados, tamaños de fuente adicionales, bordes).

---

### DT-003 — Conectar botón "Ver detalles" del popup

**Contexto**: El popup de los marcadores individuales tiene un botón visual "Ver detalles", pero no realiza ninguna acción.

**Por qué se difirió**: La pantalla de detalle completo del reporte no existe hasta el Incremento 4.

**Qué hacer en I4**: Enlazar el botón a la ruta `/reporte/:id` para ver el detalle completo con foto, comentarios y estado.

---

### DT-001 — Modal "Inicia sesión" al intentar crear reporte

**Contexto**: El modo invitado (RF-1.6) permite ver el mapa sin JWT. Si un invitado pulsa el botón de crear reporte, debe aparecer un modal/bottom-sheet pidiéndole que inicie sesión, en lugar de redirigirlo o fallar silenciosamente.

**Por qué se difirió**: El botón FAB de crear reporte no existe hasta I3 (Mapa Core). Implementar el modal antes no tiene sentido.

**Qué hacer en I3**: Al añadir el FAB en `MapPage`, envolver el handler con:
```jsx
if (!user) {
  // abrir modal/bottom-sheet de "Inicia sesión para reportar"
  return;
}
// continuar con el flujo de creación
```

---

### DT-002 — Envío real de emails (recuperación de contraseña)

**Contexto**: El endpoint `POST /api/auth/forgot-password` genera un token JWT stateless válido y lo imprime en la consola del servidor como simulación. El flujo completo funciona y está probado.

**Por qué se difirió**: La tesis no requiere infraestructura de email real. El mecanismo de reset (generación del token, validación del hash, invalidación por uso) es lo relevante académicamente.

**Qué hacer en producción**: Reemplazar el bloque `print(...)` en `backend/app/api/auth.py` (líneas 172-178) por una llamada a un proveedor de email transaccional. Opciones recomendadas: Resend (más simple), SendGrid, AWS SES.

---

## Resueltos

| ID | Fecha | Incremento | Descripción |
|----|-------|------------|-------------|
| DT-001 | 2026-05-07 | I3 | Implementado `LoginPrompt` y guard en el FAB de `MapPage`. |
| DT-005 | 2026-05-08 | I3 | Implementada interacción de pulsación larga (Long Press) para marcar posición. |
| DT-007 | 2026-05-28 | I6 | Borrado lógico con `deleted_at` (migración `a1b2c3d4e5f6`); `delete_report` usa `func.now()` y los lectores filtran `deleted_at IS NULL`. |
| DT-008 | 2026-05-28 | I6 | Geocodificación inversa resuelta dinámicamente en el bucle de sincronización en línea. |
| DT-009 | 2026-05-28 | I6 | Añadido control dinámico `<ScaleControl />` al mapa base. |
