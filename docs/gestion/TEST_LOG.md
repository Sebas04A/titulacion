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
