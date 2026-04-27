# Módulo 2: Geolocalización y Mapa Interactivo

## Alcance
Núcleo de visualización geográfica. Garantiza que la información recolectada tenga validez territorial dentro del DMQ. Incluye renderizado de mapa, GPS, geofencing, pin drop, geocodificación inversa, clustering y filtrado por categoría.

---

## RF-2.1: Renderizado de Capas Base y Teselas

### Especificación Técnica
| Parámetro | Valor |
|-----------|-------|
| **Motor** | Leaflet.js |
| **Proveedor de capas** | OpenStreetMap (estándar abierto) |
| **Zoom mínimo** | 10 (vista general del DMQ) |
| **Zoom máximo** | 18 (vista de calle detallada) |
| **Capa por defecto** | Calles |
| **Capa alternativa** | Satélite (opcional, para zonas rurales) |

### Regla de Negocio
- El mapa debe cargar por defecto una capa de "Calles" para facilitar la ubicación de incidentes

---

## RF-2.2: Adquisición de Coordenadas (GPS)

### Proceso
1. La PWA solicita acceso a `navigator.geolocation`
2. Configurar `enableHighAccuracy: true` para precisión de metros
3. Mostrar marcador de "Precisión" (círculo de radio sombreado) alrededor de la ubicación

### Manejo de Errores
- Si GPS desactivado → alerta UI sugiriendo activación o "Modo de Selección Manual"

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
- Implementar con plugin **Leaflet.markercluster** (MarkerClusterGroup)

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
