# Registro de Pruebas (Test Log) - Incremento I3

## Fase B: Setup MapLibre + PMTiles
**Fecha**: 2026-05-06
**Responsable**: Antigravity (IA) + Usuario (Manual)

| ID | Prueba | Resultado | Notas |
|----|--------|-----------|-------|
| B.1 | Renderizado inicial en `/mapa` | ✅ OK | Se corrigió error de altura en CSS. |
| B.2 | Carga de PMTiles (Peticiones 206) | ✅ OK | Verificado vía Network tab. |
| B.3 | Capas de Calles y Parques | ✅ OK | Se descartó `protomaps-themes-base` por incompatibilidad con MapLibre 4 y se implementó `mapStyles.js`. |
| B.4 | Modo Oscuro / Claro | ✅ OK | Sincronizado con `useTheme`. |
| B.5 | Límite del DMQ (GeoJSON) | ✅ OK | Visible como borde azul sutil. |
| B.6 | Performance | ✅ OK | Carga instantánea de teselas locales. |

### Incidencias Encontradas
- **Error MapLibre 4**: Rechazo de valores `undefined` y `null` en expresiones de estilo provenientes de `protomaps-themes-base`.
  - *Solución*: Implementación de `getMapStyle()` en `mapStyles.js` con esquema simplificado y robusto.
- **Layout**: Colapso de altura en contenedores Flexbox.
  - *Solución*: Aplicación de `flex: 1` y `min-height: 0` en la cadena `AppShell` -> `MapPage` -> `BaseMap`.
- **Visibilidad**: Bajo contraste en capas de parques y calles en modo oscuro.
  - *Solución*: Ajuste de colores semánticos en el generador de estilos.

## Fases C a J: Funcionalidad Avanzada y UI
**Fecha**: 2026-05-07
**Responsable**: Antigravity (IA) + Usuario (Manual)

| ID | Prueba | Resultado | Notas |
|----|--------|-----------|-------|
| C.1 | GPS Auto-trigger | ✅ OK | El navegador solicita permiso al cargar. |
| C.2 | Modo Follow (Waze) | ✅ OK | Recentrado automático; se desactiva al panear manual. |
| D.1 | Geofencing (Client) | ✅ OK | Indicador visual cambia verde/rojo según ubicación. |
| E.1 | Pin Drop Restriction | ✅ OK | Mapa rebota al intentar salir del DMQ (bounce-back logic). |
| F.1 | Geocoding Inverso | ✅ OK | Dirección se actualiza con Nominatim tras 1s de pausa. |
| F.2 | Caché de Direcciones | ✅ OK | Re-peticiones omitidas para coordenadas idénticas. |
| G.1 | Clustering Pie Chart | ✅ OK | SVGs dinámicos muestran segmentos de color por categoría. |
| G.2 | Click Interaction | ✅ OK | Zoom suave `easeTo` con curva personalizada funciona. |
| H.1 | Filtrado dinámico | ✅ OK | Chips ocultan/muestran marcadores instantáneamente. |
| I.1 | Backend Validation | ✅ OK | Endpoint `/api/geo/validate` confirma ubicación PostGIS. |
| J.1 | Auth Guard FAB | ✅ OK | Invitado ve BottomSheet de login; usuario ve placeholder I4. |

### Incidencias Encontradas y Resueltas
- **Event Recycling**: MapLibre/React reciclaba el objeto de evento antes de procesar el zoom.
  - *Solución*: Se movió la lógica de zoom directamente al marcador/componente de origen.
- **Duplicate Keys**: Clusters en bordes de tiles devolvían IDs duplicados.
  - *Solución*: Implementado filtro de unicidad en el estado `renderedClusters`.
- **Visibilidad Cluster**: Números pequeños y poco contraste.
  - *Solución*: Rediseño total a 60px con fuente 800 y eliminación de texto secundario.

## Fase: Pulido de Módulo 1 (Identidad)
**Fecha**: 2026-05-08
**Responsable**: Antigravity (IA)

| ID | Prueba | Resultado | Notas |
|----|--------|-----------|-------|
| P1.1 | Serialización de `UserOut` con `sector_residencia` | ✅ OK | El campo se incluye correctamente en la salida JSON. |
| P1.2 | `UserOut` sin `sector_residencia` | ✅ OK | El esquema es opcional, no rompe compatibilidad. |
| P1.3 | Renderizado de sector en `ProfilePage` | ✅ OK | Se muestra correctamente con icono de pin azul. |
| P1.4 | Perfil sin sector (Google/Cuentas antiguas) | ✅ OK | La UI maneja la ausencia del campo sin errores visuales. |

### Incidencias Encontradas y Resueltas
- **Omissión en Schema**: El backend enviaba el objeto de usuario completo pero el esquema `UserOut` lo filtraba.
  - *Solución*: Se añadió `sector_residencia` al esquema Pydantic.
- **Espaciado en Perfil**: El sector quedaba muy pegado al correo.
  - *Solución*: Se añadió `margin-top: var(--space-1)` en el CSS de `.profile-sector`.

## Módulo: Geocolaboración y Calidad (Incremento 7)
**Fecha**: 2026-06-01
**Responsable**: Antigravity (IA) + Usuario (Manual)

### 1. Pruebas de Integración Automatizadas (Backend)

| ID | Prueba / Caso de Uso | Estado | Notas |
|----|----------------------|--------|-------|
| I7.1 | Peer Validation (`test_peer_validation.py`) | ✅ OK | Valida bloqueo de autovoto, blind check (conteos ocultos hasta votar) y unificación de confirmaciones. |
| I7.2 | Proximity Check (`test_proximity_check.py`) | ✅ OK | Valida PostGIS + pg_trgm con radios de categoría y clasificación de confianza alta/baja. |
| I7.3 | Comments CRUD (`test_comments.py`) | ✅ OK | Valida endpoints POST y GET con ordenación cronológica inversa y paginación. |
| I7.4 | Censorship Slang (`test_moderation.py`) | ✅ OK | Censura de jerga ecuatoriana con normalización de acentos, límites de palabra y preservación de espacios. |
| I7.5 | Auto-Moderación (`test_increment_7_exhaustive.py`) | ✅ OK | Cambio de estado de reporte a `'revision'` al acumular >= 3 disputas (siendo disputas > confirmaciones). |
| I7.6 | Linaje y Exclusión (`test_increment_7_exhaustive.py`) | ✅ OK | Exclusión correcta de reportes borrados lógicamente (soft-delete) y exposición de fechas creadas/actualizadas. |

### 2. Pruebas de Aceptación Manuales (Frontend & UI)

| ID | Prueba / Flujo de Usuario | Estado | Notas |
|----|---------------------------|--------|-------|
| M7.1 | Wizard Alta Confianza (Paso 4) | ✅ OK | Alerta compacta antiduplicados `.rd-proximity-suggestion` con framings duales "Sí, es el mismo" o "No, es otro". |
| M7.2 | Acordeón Cercanos Baja Confianza | ✅ OK | Widget `.rd-nearby-widget` tipo acordeón con cabecera interactiva y chevron rotativo de transiciones fluidas. |
| M7.3 | Tarjetas Expandibles de Proximidad | ✅ OK | Expansión deslizante de `.rd-nearby-card` revelando descripción, dirección, fecha formateada, foto y botón de me sumo verde. |
| M7.4 | Bloqueo de Voto Propio y Blind UI | ✅ OK | Si es autor, se muestra nota y no botones. Si es tercero, totales ocultos hasta enviar valoración reactiva. |
| M7.5 | BottomSheet de Comentarios | ✅ OK | Lazy-loading expandible del listado de comentarios y formulario con máscara automática instantánea de jergas vulgares. |
| M7.6 | Modal Desplazable de Linaje del Dato | ✅ OK | Tarjeta de gatillo `.rd-linaje-trigger-card` en ficha de detalle que abre modal con desenfoque de fondo y animación slide-up. |
| M7.7 | Resolución Dinámica de Reportero | ✅ OK | Renderizado reactivo del nombre del creador real o visualización de `"Ciudadano Anónimo"` para reportes marcados anónimos. |

### Incidencias Encontradas y Resueltas (Incremento 7)
- **Accents Bypass**: Palabras vulgares escritas con tildes burlaban la censura.
  - *Solución*: Implementada normalización NFKD para remover tildes y diacríticos en `moderation.py` antes del chequeo de jerga.
- **Acceso Directo a Linaje**: La sección de linaje del dato en la pantalla de detalle de reporte saturaba la interfaz principal.
  - *Solución*: Rediseñado por completo para abrirse dentro de un modal superpuesto (`.rd-modal-overlay`) con desenfoque de fondo premium.
- **Autor Hardcoded**: El nombre del ciudadano que reportaba salía quemado de forma estática en la UI.
  - *Solución*: Modificado el esquema del backend `ReportOut` para retornar `user_nombre`, poblándolo reactivamente en la API (usando `"Ciudadano Anónimo"` para reportes anónimos).

