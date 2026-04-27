# Incremento 3: Mapa Core

## Objetivo
Implementar el mapa interactivo con GPS, geofencing del DMQ, selección manual de coordenadas, geocodificación inversa, clustering de marcadores y filtrado por categoría.

## Módulo
Módulo 2 — Geolocalización y Mapa Interactivo

## RFs Cubiertos
RF-2.1 | RF-2.2 | RF-2.3 | RF-2.4 | RF-2.5 | RF-2.6 | RF-2.7

## HUs Satisfechas
HU-05 | HU-06 | HU-07

## Dependencias
- **I1 (Fundación)**: Proyecto base con Leaflet instalado

## Tareas Técnicas

### Frontend
- [ ] Renderizar mapa con Leaflet.js centrado en Quito (RF-2.1)
  - [ ] Tiles de OpenStreetMap
  - [ ] Zoom restringido: 10–18
  - [ ] Vista responsiva, alto total en móviles
- [ ] Implementar botón de localización GPS (RF-2.2)
  - [ ] `navigator.geolocation` con `enableHighAccuracy: true`
  - [ ] Marcador azul intermitente en posición actual
  - [ ] Círculo de precisión
  - [ ] Manejo de permiso denegado: "Puedes buscar tu ubicación manualmente"
- [ ] Implementar geofencing (RF-2.3)
  - [ ] Cargar GeoJSON del polígono oficial del DMQ
  - [ ] Validación Point-in-Polygon con **Turf.js**
  - [ ] Bloquear botón "Enviar" si fuera del DMQ
- [ ] Implementar Pin Drop (RF-2.4)
  - [ ] Tap sostenido o arrastrar marcador central
  - [ ] Actualizar coordenadas en tiempo real
  - [ ] No permitir salir del polígono DMQ
- [ ] Implementar geocodificación inversa (RF-2.5)
  - [ ] Consultar API Nominatim al fijar punto
  - [ ] Mostrar dirección aproximada en la UI
  - [ ] Campo editable si la API falla
- [ ] Implementar clustering (RF-2.6)
  - [ ] Plugin Leaflet.markercluster
  - [ ] Círculos con número de incidencias en zoom bajo
  - [ ] Clic en cluster → zoom a individuales
- [ ] Implementar filtrado por categoría (RF-2.7)
  - [ ] Panel flotante con chips/checkboxes
  - [ ] Filtrar array de datos client-side
  - [ ] Actualizar marcadores sin recargar

### Recursos Necesarios
- [ ] Obtener/crear archivo GeoJSON de los límites del DMQ
- [ ] Definir íconos por categoría para los marcadores

## Criterios de Aceptación
- [ ] Mapa carga centrado en Quito a zoom 12
- [ ] GPS funciona y muestra marcador con precisión
- [ ] Al intentar colocar un pin fuera del DMQ → se bloquea
- [ ] Geocodificación inversa muestra dirección legible
- [ ] Marcadores se agrupan en clusters a zoom bajo
- [ ] Filtrar categoría oculta/muestra marcadores sin recargar

## Notas de Implementación
- Consultar: [04_MOD2_GEOESPACIAL.md](../../analisis/04_MOD2_GEOESPACIAL.md)
- El GeoJSON del DMQ es crítico: sin él no hay geofencing
- Debounce en geocodificación inversa para evitar spam a Nominatim
