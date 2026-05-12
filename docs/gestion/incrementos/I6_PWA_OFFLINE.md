# Incremento 6: PWA y Experiencia Offline

## Objetivo
Transformar la aplicación en una PWA completa: instalable, con caché inteligente, visualización offline y sincronización automática de reportes en segundo plano.

## Módulo
Módulo 5 — Comportamiento PWA y Experiencia Offline

## RFs Cubiertos
RF-5.1 | RF-5.2 | RF-5.3 | RF-5.4 | RF-5.5

## HUs Satisfechas
HU-15 | HU-16 | HU-17

## Dependencias
- **I4 (Reportes)**: Flujo de creación de reportes funcional
- **I5 (Visualización)**: Carga de datos por bounding box

## Tareas Técnicas

### Instalabilidad (RF-5.1)
- [ ] Crear `manifest.json` completo
  - [ ] Nombre, short_name, íconos (192x192, 512x512)
  - [ ] `display: "standalone"`, `theme_color`, `background_color`
- [ ] Registrar Service Worker en `main.jsx`
- [ ] Verificar que aparezca prompt "Instalar aplicación"

### Service Worker y Caché (RF-5.2)
- [ ] Implementar Service Worker con estrategias:
  - [ ] **Cache First**: HTML, CSS, JS, íconos
  - [ ] **Stale-while-revalidate**: datos de reportes y mapa
  - [ ] **Network First**: fotos de reportes
- [ ] Cachear App Shell para carga <2s en 3G
- [ ] Considerar usar **Workbox** para simplificar

### Visualización Offline (RF-5.3)
- [ ] Implementar almacenamiento en **IndexedDB**
  - [ ] Guardar últimos 50-100 reportes consultados
  - [ ] Estructura: store `reports` con índice por `id`
- [ ] Detectar `navigator.onLine` y cambios con evento `online`/`offline`
- [ ] Indicador visual: "Modo fuera de línea — Mostrando datos guardados"
- [ ] En modo offline, mostrar datos de IndexedDB en el mapa

### Background Sync (RF-5.4)
- [ ] Implementar cola de reportes pendientes en IndexedDB
  - [ ] Store `pending_reports` con JSON + imagen Base64
- [ ] Registrar tarea de Background Sync en Service Worker
- [ ] Al recuperar conexión:
  - [ ] Leer `pending_reports` de IndexedDB
  - [ ] Enviar cada reporte al backend
  - [ ] Vaciar cola tras éxito
  - [ ] Notificación local: "Reporte subido exitosamente"
- [ ] Indicador ámbar durante pendiente: "Guardado localmente. Pendiente de conexión"

### Optimización Adaptativa (RF-5.5)
- [ ] Detectar calidad de conexión (Network Information API)
- [ ] Si conexión lenta: no cargar imágenes automáticamente
- [ ] Priorizar carga del GeoJSON del DMQ (geofencing local)

### Ajustes de UX/UI y Flexibilidad (Polishing)
- [x] Refactor de formulario a Wizard multi-pasos (4 pasos)
- [x] Eliminación de obligatoriedad de fotografía (RF-3.3)
- [x] Integración dinámica de identidad de categoría en el wizard


## Criterios de Aceptación
- [ ] La PWA es instalable desde el navegador (A2HS)
- [ ] Se abre sin barra de navegador (standalone)
- [ ] App Shell carga en <2s incluso en 3G
- [ ] Sin conexión: mapa muestra reportes cacheados + indicador offline
- [ ] Un reporte creado offline se sincroniza automáticamente al volver la red
- [ ] El usuario recibe notificación tras sincronización exitosa

## Notas de Implementación
- Consultar: [07_MOD5_PWA_OFFLINE.md](07_MOD5_PWA_OFFLINE.md)
- Workbox (de Google) simplifica enormemente la gestión del Service Worker
- Probar en Chrome DevTools > Application > Service Workers
- Simular offline con DevTools > Network > Offline
