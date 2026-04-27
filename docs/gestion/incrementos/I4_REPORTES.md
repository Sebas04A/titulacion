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
- [ ] Implementar endpoint `POST /api/reports` (RF-3.1, RF-3.4, RF-3.5)
  - [ ] Requiere JWT (ciudadano autenticado)
  - [ ] Recibir: categoría, título, descripción, coordenadas, foto
  - [ ] Validar geofencing server-side con PostGIS `ST_Contains`
  - [ ] Subir foto a Supabase Storage
  - [ ] Insertar en tabla `reports` con `GEOMETRY(POINT, 4326)`
  - [ ] Retornar reporte creado con 201
- [ ] Implementar endpoint `GET /api/reports/{id}` (RF-3.6)
  - [ ] Retornar reporte completo con categoría y URL de foto
- [ ] Implementar endpoint `DELETE /api/reports/{id}`
  - [ ] Solo el autor puede eliminar su propio reporte
- [ ] Validación de esquemas Pydantic
  - [ ] `titulo`: min 10, max 280 chars
  - [ ] `category_id`: debe existir en la tabla
  - [ ] `location`: coordenadas válidas

### Frontend
- [ ] Crear componente de formulario de reporte (RF-3.1)
  - [ ] Selector de categoría con chips/dropdown (coloreados)
  - [ ] Campo de título/descripción (280 chars, contador)
  - [ ] Integrar coordenadas del mapa (automático)
- [ ] Implementar captura de foto (RF-3.3)
  - [ ] Input con `accept="image/*;capture=camera"`
  - [ ] Compresión client-side: max 1080px ancho, WebP/JPEG 70%, ≤500KB
  - [ ] Preview de la imagen antes de enviar
- [ ] Validación de geofencing antes de enviar (RF-3.4)
  - [ ] Usar Turf.js (ya implementado en I3)
  - [ ] Si fuera del DMQ → alerta roja, botón desactivado
- [ ] Post-envío
  - [ ] Toast verde: "Reporte enviado exitosamente"
  - [ ] Limpiar formulario
  - [ ] Nuevo marcador aparece en el mapa
- [ ] Implementar ficha de detalle del reporte (RF-3.6)
  - [ ] Bottom Sheet (mobile) o sidebar (desktop)
  - [ ] Cabecera: ícono categoría + tiempo transcurrido
  - [ ] Cuerpo: foto + descripción
  - [ ] Footer: dirección + botón compartir

## Criterios de Aceptación
- [ ] Un ciudadano puede crear un reporte completo (categoría + foto + ubicación)
- [ ] La foto se comprime a ≤500KB antes de subir
- [ ] Reportes fuera del DMQ son rechazados (client + server)
- [ ] El reporte aparece en el mapa inmediatamente después de crear
- [ ] Al tocar un marcador se abre la ficha de detalle
- [ ] Un invitado no puede acceder al formulario (redirige a login)

## Notas de Implementación
- Consultar: [05_MOD3_REPORTES.md](../../analisis/05_MOD3_REPORTES.md)
- La compresión de imagen es **crítica** para usabilidad en redes móviles ecuatorianas
- Doble validación de geofencing (client + server) es de seguridad
