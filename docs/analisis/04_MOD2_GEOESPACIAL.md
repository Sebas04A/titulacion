# Módulo 2: Geolocalización y Mapa Interactivo

## Alcance
Núcleo de visualización geográfica. Garantiza que la información recolectada tenga validez territorial dentro del DMQ. Incluye renderizado de mapa con teselas vectoriales, GPS continuo (modo follow tipo Waze), geofencing, pin drop, geocodificación inversa, clustering nativo y filtrado por categoría.

---

## RF-2.1: Renderizado de Capas Base con Teselas Vectoriales

### Especificación Técnica
| Parámetro | Valor |
|-----------|-------|
| **Motor de render** | MapLibre GL JS (FOSS, fork open-source de Mapbox GL JS) |
| **Wrapper React** | react-map-gl/maplibre |
| **Formato de teselas** | Mapbox Vector Tile spec (MVT) |
| **Proveedor / contenedor** | Protomaps PMTiles auto-hospedadas (un único archivo) |
| **Origen de los datos** | Build público de Protomaps basado en OpenStreetMap, recortado al DMQ con `pmtiles extract` |
| **Ruta del archivo** | `frontend/public/tiles/quito.pmtiles` (≈30–40 MB) |
| **Estilo visual** | `protomaps-themes-base` (variantes `light` y `dark`) acoplado al hook `useTheme` (ADR-006) |
| **Aceleración** | GPU/WebGL (no canvas/SVG) |
| **Zoom mínimo** | 10 (vista general del DMQ) |
| **Zoom máximo** | 18 (vista de calle detallada) |
| **Capa por defecto** | Estilo "calles" en variante según tema activo |

### Regla de Negocio
- El mapa carga por defecto la variante de estilo coherente con el tema actual (`light` por defecto en uso de calle, `dark` si el sistema/usuario lo prefiere).
- El protocolo `pmtiles://` debe registrarse una sola vez al inicializar la PWA mediante la librería `pmtiles@4`, antes de instanciar `<Map>` de react-map-gl.
- No se permiten peticiones a CDNs de teselas externas en runtime: el archivo PMTiles vive en el propio dominio. Esto refuerza el cumplimiento LOPDP (sin fuga de IPs por cada zoom).

### Justificación
La adopción de teselas vectoriales sobre el formato PMTiles está fundamentada en **ADR-008** y persigue tres objetivos: (1) habilitar precaching íntegro del mapa base en el Service Worker como un único archivo binario, (2) renderizar en GPU para garantizar fluidez en dispositivos de gama media-baja, y (3) acoplar el tema visual del mapa al sistema de diseño de la PWA sin filtros CSS sobre imágenes raster.

---

## RF-2.2: Adquisición Continua de Coordenadas (GPS, modo follow)

### Proceso
1. Al montar la vista del mapa, la PWA solicita automáticamente acceso a `navigator.geolocation` (no espera un click del usuario).
2. Se utiliza el control nativo `GeolocateControl` de MapLibre con `trackUserLocation: true`, `showAccuracyCircle: true` y `positionOptions.enableHighAccuracy: true`. Esto provee:
   - Marcador animado con la posición actual (similar a Google Maps / Waze).
   - Círculo de precisión semi-transparente alrededor del marcador.
   - **Modo follow**: el mapa se recentra automáticamente en cada nuevo fix de posición.
   - Salida automática del modo follow si el usuario hace pan manual del mapa (el marcador sigue actualizándose, pero el mapa no se recentra).
   - Reactivación del modo follow al pulsar de nuevo el control de localización.
3. El watcher de posición permanece activo durante toda la vida de la vista del mapa y se libera (`clearWatch`) al desmontar.

### Manejo de Errores
- Si GPS desactivado o permiso denegado → banner persistente: "Activa la ubicación o coloca el pin manualmente". El mapa permanece centrado en Quito con zoom 12.
- Si el primer fix tarda más de 15 s → spinner sustituido por mensaje "No fue posible obtener tu ubicación. Puedes seguir usando el mapa manualmente".

### Privacidad (LOPDP)
- La ubicación nunca se transmite al backend en este módulo. Solo se utiliza client-side para centrar el mapa y, posteriormente, como input opcional al formulario de reporte (RF-3.x).

---

## RF-2.3: Validación Espacial (Geofencing Estricto)

### Especificación Técnica
- Cargar archivo **GeoJSON** con el polígono oficial de los límites del DMQ
- Algoritmo: **Point-in-Polygon** con la librería **Turf.js** (client-side)

### Regla de Negocio
- Si `coord_usuario` está fuera del polígono:
  - Se bloquea el botón "Enviar"
  - Mensaje: `"Ubicación fuera de los límites de Quito. Solo se permiten reportes dentro del DMQ"`
- **Doble validación**: Esta validación debe repetirse en el **Backend** (PostGIS) para evitar inyecciones vía API

---

## RF-2.4: Selección de Ubicación Manual (Pin Drop)

### Comportamiento
1. Usuario puede mantener presionado el mapa o mover un marcador central
2. Sistema actualiza coordenadas (`Lat/Lon`) en tiempo real en los metadatos del reporte

### Restricción
- El marcador manual **no puede** ser desplazado fuera de los límites del DMQ (RF-2.3)

---

## RF-2.5: Geocodificación Inversa (Reverse Geocoding)

### Especificación
- Al fijar un punto en el mapa → consultar API **Nominatim** (OSM)
- Resultado (ej: "Av. Amazonas y NNUU") se almacena junto con las coordenadas

### Post-condición
- El campo de dirección debe ser **editable** por el usuario si la API no devuelve un nombre de calle exacto

---

## RF-2.6: Visualización Agrupada (Clustering)

### Criterio de Aceptación
- A niveles de zoom bajos → reportes cercanos como **círculo con número de incidencias**
- Al hacer clic en el cluster → zoom automático para mostrar reportes individuales
- Implementar con el clustering **nativo de MapLibre GL JS** vía `GeoJSONSource` con `cluster: true`, `clusterRadius: 50` y `clusterMaxZoom: 14`. Renderizar dos capas:
  - `CircleLayer` filtrada por `["has", "point_count"]` para los clusters (color y radio basados en `point_count` mediante expressions del Style Spec).
  - `SymbolLayer` para los marcadores individuales con icono según categoría (RF-3.2).
- No se requieren plugins externos.

---

## RF-2.7: Capas de Filtrado por Categoría

### Interfaz
Panel flotante con **Chips** o **Checkboxes** de categorías:
- 🔴 Seguridad (Incidencias negativas)
- 🟠 Movilidad / Tráfico
- 🟢 Eventos Comunitarios (Positivos)
- ⚪ Infraestructura Dañada

### Funcionamiento
- Al marcar/desmarcar → filtrar array de datos en el **cliente**
- Actualizar marcadores visibles **sin recargar la página**

---

## Coordenadas de Referencia (DMQ)

| Referencia | Latitud | Longitud |
|------------|---------|----------|
| Centro de Quito | -0.1807 | -78.4678 |
| Zoom inicial sugerido | 12 | — |

---

## Historias de Usuario Relacionadas
- **HU-05**: Renderizado del Mapa del DMQ
- **HU-06**: Localización GPS en Tiempo Real
- **HU-07**: Selección Manual de Coordenadas (Pin Drop)
