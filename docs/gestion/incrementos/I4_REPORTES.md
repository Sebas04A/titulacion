# Incremento 4: Reportes Ciudadanos

## Objetivo
Implementar el flujo completo de creación de reportes: formulario dinámico, captura y compresión de fotos, validación espacial doble (client + server), almacenamiento en PostGIS + Supabase Storage, y ficha de detalle.

## Módulo
Módulo 3 — Gestión de Reportes Ciudadanos

## RFs Cubiertos
RF-3.1 | RF-3.2 | RF-3.3 | RF-3.4 | RF-3.5 | RF-3.6

## HUs Satisfechas
HU-08 | HU-09 | HU-10

## Dependencias
- **I2 (Identidad)**: JWT y autenticación (solo ciudadanos pueden crear)
- **I3 (Mapa Core)**: Coordenadas del mapa, geofencing, geocodificación

## Tareas Técnicas

### Backend
- [x] Implementar endpoint `POST /api/reports` (RF-3.1, RF-3.4, RF-3.5)
  - [x] Requiere JWT (ciudadano autenticado)
  - [x] Recibir: categoría, título, descripción, coordenadas, foto
  - [x] Validar geofencing server-side con PostGIS `ST_Contains`
  - [x] Subir foto a Supabase Storage
  - [x] Insertar en tabla `reports` con `GEOMETRY(POINT, 4326)`
  - [x] Retornar reporte creado con 201
- [x] Implementar endpoint `GET /api/reports/geojson` (RF-3.5)
- [ ] Implementar endpoint `GET /api/reports/{id}` (RF-3.6 - Diferido a I5 para vista de detalle completa)
- [ ] Implementar endpoint `DELETE /api/reports/{id}` (Diferido a mantenimiento)
- [x] Validación de esquemas Pydantic
  - [x] `titulo`: min 10, max 280 chars
  - [x] `category_id`: debe existir en la tabla
  - [x] `location`: coordenadas válidas

### Frontend
- [x] Crear componente de formulario de reporte (RF-3.1)
  - [x] Selector de categoría con chips/dropdown (coloreados)
  - [x] Campo de título/descripción (280 chars, contador)
  - [x] Integrar coordenadas del mapa (automático)
- [x] Implementar captura de foto (RF-3.3)
  - [x] Input con `accept="image/*;capture=camera"`
  - [x] Compresión client-side: max 1080px ancho, WebP/JPEG 70%, ≤500KB
  - [x] Preview de la imagen antes de enviar
- [x] Validación de geofencing antes de enviar (RF-3.4)
  - [x] Usar Turf.js (ya implementado en I3)
  - [x] Si fuera del DMQ → alerta roja, botón desactivado
- [x] Post-envío
  - [x] Toast verde: "Reporte enviado exitosamente"
  - [x] Limpiar formulario
  - [x] Nuevo marcador aparece en el mapa
- [x] Implementar ficha de detalle del reporte (RF-3.6)
  - [x] Popup premium integrado en el mapa (Popup.jsx)
  - [x] Cabecera: ícono categoría + título
  - [x] Falso botón de acción para ver detalle (preparando para I5)

## Criterios de Aceptación
- [x] Un ciudadano puede crear un reporte completo (categoría + foto + ubicación)
- [x] La foto se comprime a ≤500KB antes de subir
- [x] Reportes fuera del DMQ son rechazados (client + server)
- [x] El reporte aparece en el mapa inmediatamente después de crear
- [x] Al tocar un marcador se abre la ficha de detalle (Popup)
- [x] Un invitado no puede acceder al formulario (redirige a login)

## Notas de Implementación
- Consultar: [05_MOD3_REPORTES.md](05_MOD3_REPORTES.md)
- La compresión de imagen es **crítica** para usabilidad en redes móviles ecuatorianas
- Doble validación de geofencing (client + server) es de seguridad
