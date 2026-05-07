# Módulo 4: Visualización y Exploración de Datos

## Alcance
Gestiona la recuperación eficiente de datos desde el backend y su representación interactiva en la PWA. Incluye carga por bounding box, detalle expandido, filtrado multicriterio, heatmap, compartición social y dashboard personal.

---

## RF-4.1: Recuperación Dinámica por Área (Bounding Box)

### Especificación Técnica
- Cada vez que el usuario mueva el mapa o cambie el zoom (evento `moveend` de MapLibre GL JS, expuesto por react-map-gl), la PWA envía las coordenadas de las 4 esquinas al backend.
- Las coordenadas se obtienen vía `map.getBounds()` que devuelve un `LngLatBounds` con `getNorth()`, `getSouth()`, `getEast()`, `getWest()`.
- Backend ejecuta consulta espacial:

```sql
SELECT * FROM reports
WHERE location && ST_MakeEnvelope(:west, :south, :east, :north, 4326)
  AND estado = 'activo';
```

### Criterio de Aceptación
- Tiempo de respuesta del endpoint: **≤2 segundos** en conexiones 4G

---

## RF-4.2: Visualización de Detalle Expandido (Modal Interactivo)

### Componentes de Interfaz

| Sección | Contenido |
|---------|-----------|
| **Header** | Ícono de categoría + tiempo transcurrido (ej: "Hace 2 horas") |
| **Cuerpo** | Fotografía a pantalla completa (zoom táctil) + descripción |
| **Footer** | Dirección geocodificada + botón compartir |

### Diseño Responsivo
- **Mobile**: Bottom Sheet, 80% de la pantalla
- **Desktop**: Sidebar lateral
- El usuario no debe salir del contexto del mapa al ver el detalle

---

## RF-4.3: Sistema de Filtrado Multicriterio

### Parámetros de Filtrado

| Filtro | Opciones |
|--------|----------|
| **Por Categoría** | Selección múltiple de categorías (RF-3.2) |
| **Por Temporalidad** | "Últimas 24 horas", "Última semana", "Histórico" |
| **Por Tipo de Impacto** | "Incidencias Negativas" vs "Eventos Positivos" |

### Post-condición
- Al aplicar filtro → marcadores se actualizan con transición visual suave (fade-in/fade-out)
- Sin recarga de página

---

## RF-4.4: Visualización de Densidad (Heatmap)

> **Nota**: Recomendado para el análisis de la tesis. Opcional para MVP.

### Utilidad
- Vista alternativa: "zonas calientes" en lugar de puntos individuales
- Identifica visualmente qué sectores de Quito tienen mayor concentración de incidencias

### Especificación
- Implementar con la capa **`heatmap` nativa de MapLibre GL JS** (renderizado GLSL en GPU). No se requieren plugins externos.
- Configuración mediante propiedades del Style Spec: `heatmap-weight`, `heatmap-intensity`, `heatmap-radius` y `heatmap-opacity`, todas como expressions interpoladas por nivel de zoom.
- Densidad calculada según nivel de zoom (zoom bajo → radio mayor; zoom alto → radio menor para que individuos no se fundan).
- Toggle para alternar entre la capa de marcadores/clusters y la capa heatmap (control de visibilidad: `setLayoutProperty(layerId, 'visibility', 'visible' | 'none')`).

---

## RF-4.5: Compartición Social y Deep Linking

### Funcionalidad
- Botón "Compartir" que abre el menú nativo del celular (**Web Share API**)
- Enlace generado contiene el ID del reporte
- Al abrir el enlace → la PWA carga directamente ese marcador y su detalle

### Ejemplo de URL
```
https://app.ejemplo.com/report/550e8400-e29b-41d4-a716-446655440000
```

---

## RF-4.6: Dashboard Personal (Mis Reportes)

### Criterios de Aceptación
- Listado cronológico de todos los reportes creados por el ciudadano
- Indicador visual del estado: `Activo` (verde) o `Archivado` (gris)
- Opción de **eliminar** reportes propios (LOPDP)
- Accesible desde la vista "Mi Perfil"

---

## Historias de Usuario Relacionadas
- **HU-11**: Carga Dinámica por Bounding Box
- **HU-12**: Ficha Detallada del Reporte
- **HU-13**: Filtrado Interactivo por Categoría
- **HU-14**: Mi Historial de Aportes
