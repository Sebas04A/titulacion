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
