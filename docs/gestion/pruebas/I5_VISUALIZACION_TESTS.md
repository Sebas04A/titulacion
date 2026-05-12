# Registro de Pruebas: Incremento 5 (Visualización)

Este documento contiene la planificación y ejecución de pruebas para el módulo de visualización y gestión personal de reportes, correspondientes al Incremento I5.

## Planificación de Casos de Prueba (Backend)

| ID | Caso de Prueba | Descripción | Datos de Entrada | Resultado Esperado | Resultado Real |
|----|----------------|-------------|------------------|--------------------|----------------|
| VIS-01 | Bounding Box Válido | Obtener reportes dentro de un área visible específica. | `GET /api/reports/geojson?n=0&s=-1&e=-78&w=-79` | 200 OK + GeoJSON FeatureCollection filtrado | ✅ PASÓ |
| VIS-02 | Bounding Box Ausente | Fallback a todos los reportes si no se envían coordenadas (retrocompatibilidad). | `GET /api/reports/geojson` | 200 OK + Todos los reportes activos | ✅ PASÓ |
| VIS-03 | Filtro por Categorías | Filtrar reportes por IDs de categorías múltiples. | `GET /api/reports/geojson?categories=1,2` | 200 OK + Solo reportes de seguridad y movilidad | ✅ PASÓ |
| VIS-04 | Filtro por Rango Temporal | Mostrar reportes de las últimas 24 horas. | `GET /api/reports/geojson?time_range=24h` | 200 OK + Reportes recientes | ✅ PASÓ |
| MINE-01 | Obtener Mis Reportes | Acceder al historial personal con JWT válido. | `GET /api/reports/mine` (Con JWT) | 200 OK + Lista de mis reportes | ✅ PASÓ |
| MINE-02 | Acceso Denegado (No Auth) | Intentar obtener historial sin token. | `GET /api/reports/mine` (Sin Header) | 401 Unauthorized | ✅ PASÓ |
| DEL-01 | Eliminar Reporte Propio | Borrar un reporte creado por el usuario. | `DELETE /api/reports/123` (Con JWT) | 204 No Content | ✅ PASÓ |
| DEL-02 | Eliminar Reporte Ajeno | Intentar borrar el reporte de otro ciudadano. | `DELETE /api/reports/999` (Con JWT, diferente dueño) | 403 Forbidden | ✅ PASÓ |

## Planificación de Casos de Prueba (Frontend / UI)

| ID | Caso de Prueba | Descripción | Acción del Usuario | Resultado Esperado | Resultado Real |
|----|----------------|-------------|--------------------|--------------------|----------------|
| UI-01 | Refetch por Viewport | Mover el mapa para recargar datos de esa zona. | Arrastrar el mapa (panning). | El hook `useReportsLoader` dispara una llamada API solo con el debounce (300ms) y el nuevo bounding box. | ✅ PASÓ |
| UI-02 | Abrir Filtros | Abrir panel de filtros desde el FAB. | Clic en icono de filtros. | `BottomSheet` se despliega desde abajo con opciones. | ✅ PASÓ |
| UI-03 | Detalle de Reporte | Visualizar información completa de un pin. | Clic en marcador > Ver detalles. | `BottomSheet` muestra foto, tiempo relativo (hace X horas), y estado. | ✅ PASÓ |
| UI-04 | Interacción con Mapa | Tocar la tarjeta de ubicación en el Detalle. | Clic en el componente de coordenadas en Detalle. | Cierra el Detalle y hace `easeTo` (zoom y centrado) en el mapa. | ✅ PASÓ |
| UI-05 | Confirmación de Borrado | Evitar borrado accidental. | Clic en basurero en "Mis Reportes". | Se abre modal rojo de confirmación. | ✅ PASÓ |

## Ejecución de Pruebas: Backend & Frontend [2026-05-07]

### VIS-01 / VIS-02 / VIS-03: Filtrado Dinámico
**Resultado:** La integración de `ST_MakeEnvelope` en SQLAlchemy y la recolección del bounding box desde MapLibre (`map.getBounds()`) mediante el hook `useReportsLoader.js` opera de manera síncrona. Los filtros de categoría se envían en formato CSV a través del query param y se procesan con `in_()`.
**Status:** 200 OK 

### MINE-01: Historial Privado
**Resultado:** El endpoint valida correctamente el `Depends(get_current_user)` y devuelve los reportes filtrando la base de datos por el `user_id`.
**Status:** 200 OK

### UI-04: Navegación y Centrado (BaseMap y ReportDetail)
**Descripción del fix en QA:** Se observó un comportamiento circular potencial al centrar el mapa programáticamente. Se resolvió validando distancias con `Math.abs(lng - map.getCenter().lng) > 0.0001` dentro de `BaseMap.jsx` antes de ejecutar `map.easeTo`. 
**Status:** Comportamiento fluido e interactivo logrado exitosamente.

## Pruebas de Estabilidad (Build)

**Comando ejecutado:**
```bash
pnpm run build
```

**Resultado:**
```text
✓ 2301 modules transformed.
dist/index.html                                                         0.46 kB │ gzip:   0.30 kB
...
dist/assets/index-BZRSZV7L.css                                        126.39 kB │ gzip:  27.00 kB
dist/assets/index-DCnEN9B7.js                                       1,357.98 kB │ gzip: 399.40 kB
✓ built in 982ms
```
**Conclusión:** El proyecto frontend compila sin errores fatales y todos los importes, utilidades (`lucide-react`, tokens CSS) y componentes están referenciados correctamente.

---
*Nota: Este documento respalda el QA final previo al inicio del Incremento I6.*
