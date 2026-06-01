# Changelog

Todos los cambios notables del proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/).

## [2026-06-01] — Incremento 8: Gamificación y Confianza

### Añadido
- **Tablas `badges` y `user_badges`** (motor de logros, RF-7.2/7.3): migración `b7f4a9c1d2e3` (encadenada sobre `752c63b5e024`). `badges` con PK entera y catálogo estático; `user_badges` con **PK compuesta `(user_id, badge_id)`** que garantiza idempotencia en BD (un usuario no gana el mismo badge dos veces) + `obtenido_at` e índice `idx_user_badges_user`. Modelos SQLAlchemy en `backend/app/models/badges.py`, registrados en `models/__init__.py`.
- **Seed del catálogo de 7 insignias (ADR-015)** vía `op.bulk_insert` en la misma migración, con `icono_url` = emoji y `descripcion` en voz vecinal.
- **Columna `reports.vistas`** (INT, `server_default='0'`, NOT NULL) para el contador de impacto del reporte (RF-7.4). Añadida al modelo `Report`.
- **Nuevo Router y Endpoint de Usuarios**: Creado `backend/app/api/users.py` y registrado en `main.py` con el endpoint protegido `GET /api/users/profile-stats` para calcular en tiempo real la antigüedad, los reportes activos, confirmaciones emitidas, reputación e insignias obtenidas.
- **Lógica de Asignación por Evento**: Diseñado `backend/app/services/badge_service.py` con `recalcular_badges(user_id, db)` para evaluar hitos y otorgar insignias de manera idempotente tras crear un reporte (`POST /api/reports/`) o votar en uno (`POST /api/reports/{id}/confirm`).
- **Servicio y Vistas en el Frontend**: Creado `frontend/src/services/userService.js` para consumir la API de estadísticas. Rediseñada `ProfilePage.jsx` integrando la vitrina de logros y el nivel de confianza, removiendo completamente los estilos inline por clases robustas en `auth-card.css`.
- **Estadísticas de Impacto de Reporte**: Integrada la visualización del contador de visitas en la Metadata Bar de `ReportDetail.jsx` y un panel de autor interactivo (`rd-author-panel`) con métricas detalladas (vistas, confirmaciones, disputas) en `ReportDetail.jsx` y `ReportDetail.css`.


## [2026-06-01] — Incremento 7: Geocolaboración y Calidad

### Añadido
- **Control de Completitud e Interfaz Proximidad**: En `ReportForm.jsx`, integración de sugerencias no bloqueantes cuando se detecta un reporte de alta confianza cercano. Si el usuario confirma que es el mismo incidente, se registra su voto positivo de inmediato (`confirmReport`) y se cierra el formulario con un Toast de agradecimiento, previniendo duplicados de manera activa.
- **Acordeón Interactivo de Reportes Cercanos**: Rediseñado el listado `.rd-nearby-widget` en Paso 4 para reportes de baja/mediana confianza, dotándolo de cabeceras colapsables de transiciones suaves, tarjetas interactivas `.rd-nearby-card` expandibles con acordéon React (`expandedCandId`), fecha formateada localmente y botones verdes de participación directa "Sí, es el mismo (Me sumo)".
- **Servicio de Moderación de Comentarios**: Creado `backend/app/services/moderation.py` para normalizar cadenas y censurar palabras vetadas en español general e insultos ecuatorianos. El sistema detecta y enmascara insultos de manera inteligente mediante coincidencias con límites de palabra (`regex`) y ordenación por longitud para evitar solapamientos.
- **Endpoints de Comentarios**: Creados `POST /api/reports/{id}/comments` y `GET /api/reports/{id}/comments` en el backend, soportando control de autenticación JWT y paginación con `skip` y `limit`.
- **Sección de Comentarios en Frontend**: Incorporado BottomSheet expandible en `ReportDetail.jsx` para listar comentarios vecinales y publicar nuevos comentarios de forma fluida.
- **Modal de Linaje e Historial**: Diseñado y renderizado un panel modal superpuesto interactivo `.rd-modal-overlay` con desenfoque de fondo en `ReportDetail.jsx` que expone la fecha exacta de creación, fecha de última edición y total de confirmaciones ciudadanas reales, activado cómodamente por un gatillo `.rd-linaje-trigger-card`.

### Cambiado
- **Resolución Dinámica de Autor**: Actualizada la API de detalle y listado de reportes en el backend para retornar el nombre del creador `user_nombre`, resolviendo a `"Ciudadano Anónimo"` para reportes marcados anónimos de conformidad con la LOPDP ecuatoriana. Adaptado `ReportDetail.jsx` para renderizarlo dinámicamente.
- **Schema Pydantic `ReportOut`**: Añadidos los campos `updated_at` y `user_nombre` para exponer historial de cambios e identidad.
- **reportService.js**: Incorporados los métodos `getComments` y `createComment` para interactuar con la API de comentarios.

## [2026-05-31] — PWA: migración a vite-plugin-pwa y mapa base 100% offline (refinamiento de I6)

### Añadido
- **Mapa base 100% offline**: el Service Worker descarga el PMTiles **completo** (`/tiles/quito.pmtiles`, ~21 MB) al caché `uio-tiles` en el evento `install`, sirviendo luego los rangos (`206`) desde ese archivo. El mapa de Quito funciona sin conexión.
- **Pruebas en celular vía túnel HTTPS**: rutas de API relativas (`/api`) apoyadas en el proxy de Vite (activo también en `vite preview`), de modo que un único túnel (`cloudflared`) expone frontend + API. `vite.config.js` permite `*.trycloudflare.com`.

### Cambiado
- **Migración del Service Worker a `vite-plugin-pwa` (modo `injectManifest`)**: el SW se escribe en `frontend/src/sw.js` y el plugin inyecta el precache (`self.__WB_MANIFEST`) generando `dist/sw.js`. Eliminados `frontend/public/sw.js` y `sw.production.js`. (Ver ADR-014.)
- **SW solo en producción**: se registra vía `virtual:pwa-register` únicamente bajo `import.meta.env.PROD`; en dev (`pnpm dev`) se desregistran SW previos y se limpian cachés. La PWA se prueba solo en build de preview.
- **`POST /api/reports/`**: ahora persiste `direccion_texto` cuando se resuelve online (antes quedaba como TODO).

### Corregido
- **Validación de geocerca** usaba `http://localhost:8000` hardcodeado (rompía en el celular); ahora usa ruta relativa `/api/geo/validate`.
- **Error `206` al cachear PMTiles**: la Cache API rechaza respuestas parciales; se cachea el archivo completo (`200`) y los rangos se sirven desde él (`CacheableResponsePlugin({ statuses: [200] })` + `RangeRequestsPlugin`).
- **Ruido de consola en modo offline**: el SW responde un `503` controlado (en vez de dejar una promesa `no-response` sin atrapar) para `/api/reports` sin red ni caché; los fallbacks esperados de `useReportsLoader` y `useReverseGeocode` se loguean como `info` y no como `error`.

## [2026-05-28] — Refactor de Responsividad y UI para Computadoras (Desktop)

### Añadido
- **Botón de Cierre en BottomSheet**: Incorporado un botón de tipo "X" clásico en la cabecera del `BottomSheet.jsx` usando `lucide-react` para permitir un cierre cómodo con mouse en desktop y mejorar la accesibilidad general.

### Cambiado
- **Layout de BottomSheet Responsivo**: Redefinido `bottom-sheet.css` mediante Media Queries (`min-width: 768px`) para adaptar el panel según el layout de AppShell:
  - En la vista de mapa (`.layout-map`): Pasa a ser un **Panel Lateral Flotante** a la izquierda (`width: 380px`, altura completa, superpuesto elegantemente).
  - En vistas de contenedor (`.layout-container`): Pasa a ser un **Diálogo Modal Centrado** en la pantalla (`width: 460px`, centrado mediante Flexbox del overlay).
- **Botonera Flotante Responsiva (FAB Group)**: Reubicado el `.fab-group` del centro inferior a la esquina superior derecha (`top: var(--space-4)`, `right: var(--space-4)`) en pantallas de computadoras, transformándose en una barra de herramientas vertical estilizada. Homogeneizado el botón principal de reporte a `50px` para un equilibrio visual perfecto en escritorio.

### Corregido
- **Bug de Importación**: Corregida la falta de importación de `AlertTriangle` en `MyReportsPage.jsx` desde `lucide-react` que generaba un fallo al abrir el modal de confirmación.

## [2026-05-28] — Incremento 6: PWA, Modo Consulta Offline, Sincronización y Modo Anónimo Frontend

### Añadido
- **Manifiesto y Service Worker**: Creado `manifest.json` y generados iconos PNG redimensionados con ImageMagick. Registrado Service Worker (`sw.js`) usando Workbox CDN con estrategias Cache First (App Shell + PMTiles), Stale-while-revalidate (datos API) y Network First (fotos), incluyendo soporte para Range Requests (PMTiles).
- **Manejador de Conexión y Cola**: Diseñado `ConnectionContext.jsx` para monitorear `navigator.onLine` y disparar la sincronización masiva en línea (visibilitychange, online y botón manual).
- **Persistencia en IndexedDB**: Creado wrapper `offlineService.js` con soporte para almacenar caché de lectura (últimos 100 reportes) y cola de reportes creados offline (con imágenes en Blob nativo).
- **Buzón Adaptativo y Filtros**: Actualizado `useReportsLoader.js` para servir datos locales filtrados espacialmente (viewport) y por atributos cuando la conexión no esté disponible.
- **Wizard de Privacidad (Modo Anónimo)**: Incorporado Switch "Reportar en Modo Anónimo" en Paso 4 del `ReportForm.jsx`, que elimina los metadatos EXIF mediante recodificación canvas en `browser-image-compression` y envía `es_anonimo` al backend.
- **Acceso a Dirección en Backend**: Actualizado el endpoint `POST /api/reports/` en el backend para almacenar opcionalmente el campo `direccion_texto` resuelto online.

### Cambiado
- **Borrado lógico (DT-007)**: `DELETE /api/reports/{id}` ahora marca `deleted_at = now()` en lugar de eliminar físicamente, preservando el linaje del dato.
- **Lectores filtran `deleted_at IS NULL`**: `GET /api/reports/geojson`, `GET /api/reports/{id}` y `GET /api/reports/mine` excluyen reportes borrados.
- **Banner Offline Enriquecido**: Rediseñado `OfflineBanner.jsx` para mostrar indicador ámbar cuando hay elementos en la cola y botón manual de sincronización.

## [2026-05-13] — Mejora de Interfaz de Detalle de Reporte

### Añadido
- **Animaciones de entrada**: Integración de `framer-motion` en `ReportDetail.jsx` para una transición de aparición suave (`slide up` + `fade in`).
- **Barra de Metadata Horizontal**: Nuevo componente visual `.rd-metadata-bar` que consolida el tiempo transcurrido y la ubicación en una sola línea compacta con estilo premium (fondo suave y separadores minimalistas).

### Cambiado
- **Limpieza de Hero Section**: Se eliminó el badge de estado ("Activo", "Resuelto", etc.) para reducir la carga cognitiva y centrar la atención en la imagen y categoría.
- **Jerarquía Visual**: Refactor de estilos en `ReportDetail.css` para mejorar el peso visual del título, optimizar el interlineado de la descripción y añadir bordes redondeados de alto radio (`--radius-xl`) al contenedor principal.
- **Mini-mapa**: Ajuste de elevación y bordes para integrarlo mejor en el flujo del layout.
- **Acciones**: Estados interactivos mejorados en los botones de "Confirmar" y "Compartir".

## [2026-05-12] — Rediseño de Pines y Popup del Mapa

### Añadido
- **Pines HTML individuales**: Los reportes en el mapa ahora se muestran como pines tipo gota (`ReportsLayer.jsx`) con color por categoría, sombra CSS y animación de caída al aparecer. Reemplaza los iconos SVG planos cargados como capa `symbol` GL.
- **`PinMarker` memoizado**: Componente definido a nivel de módulo con `React.memo` para evitar re-renders innecesarios al panear el mapa. Usa props primitivos (`id`, `category`, `onClick`) para que la comparación superficial sea efectiva.
- **`syncPins()` con capa `unclustered-query`**: Nueva capa GL invisible (circle, opacity 0) que permite consultar los pines visibles con `queryRenderedFeatures`, siguiendo el mismo patrón que los clusters.
- **Popup enriquecido**: Añade barra de acento coloreada por categoría, descripción truncada a 2 líneas y timestamp relativo (ej. "Hace 3 días") usando `formatRelativeDate` sin librerías.
- **Botón de cierre con `IconButton`** del sistema de diseño.

### Cambiado
- Capa `unclustered-point` ahora tiene `icon-opacity: 0` (invisible pero mantenida para compatibilidad con `BaseMap.jsx` — `interactiveLayerIds`).
- Popup: badge de categoría ahora usa clases CSS modificadoras (`popup-category-badge--{category}`) con `color-mix()` para el fondo, eliminando inline styles con sufijos hex.
- `reports-map.css`: corregidos todos los tokens CSS incorrectos (`--motion-duration-fast` → `--motion-fast`, `--spacing-md` → `--space-4`, `--font-family-base` → `--font-sans`, `--color-text-soft` → `--color-text-muted`, etc.).

## [2026-05-08] — Refactor Wizard de Reportes
- **Nuevo Flujo Multi-Pasos (Wizard)**: Refactorizado `ReportForm.jsx` en 4 etapas (Categoría, Evidencia, Detalles, Confirmación) para reducir la carga cognitiva y mejorar la velocidad de uso.
- **Flexibilidad en Evidencia**: Se eliminó la obligatoriedad de la fotografía (RF-3.3). Ahora es opcional, permitiendo reportar situaciones urgentes de forma instantánea.
- **Backend**: Actualizado el modelo de datos y el endpoint de creación de reportes para soportar `foto_url` nulo.
- **UX/UI**: Añadido indicador de progreso visual (dots) y navegación fluida con validaciones por paso.


### Añadido / Mejorado
- **Reposicionamiento de Notificaciones (Toasts)**: Movidos de la base a la parte superior (bajo el TopBar) con animación `slideDown`, liberando espacio para la barra de acciones inferior y mejorando la visibilidad del feedback.
- **Rediseño de Panel de Filtros**: 
    - Interfaz enriquecida con emojis y categorías en grid de 2 columnas.
    - Header dinámico con badge de conteo de filtros activos y botón "Limpiar" inteligente.
    - Chips de categoría con identidad visual (colores de marca por tipo de reporte).
- **Gesto de Cierre Avanzado (Swipe-to-dismiss)**: Refactor del `BottomSheet` usando listeners táctiles nativos (passive: false) para permitir el cierre por deslizamiento desde cualquier punto del modal, con detección inteligente de scroll para no interferir con el contenido interno.
- **Estética de Controles de Mapa**: 
    - Sobrescritura de estilos nativos de MapLibre (Zoom y Geolocalización) con glassmorphism y elevación adaptada al nuevo layout.
    - Atribución de OSM reubicada de forma discreta y compacta en la esquina inferior izquierda.
- **Grupo de Acciones Inferior (FAB Group)**: Estabilización visual del trío de botones (Capas · **+** · Filtros) con contenedor de vidrio unificado y jerarquía de tamaños clara.
- **Refinamiento de Perfil de Usuario**: Se añadió la visualización del **Sector de Residencia** en la página de perfil y se actualizó el esquema de la API (`UserOut`) para incluir este campo, cumpliendo plenamente con el RF-1.5.

### Cambiado
- **Arquitectura de Estado**: Migración de `is3D`, `toggle3D` y gestión de tema dinámico del mapa al `MapContext` para permitir control unificado desde el panel de opciones.
- **Animaciones**: Ajuste de curvas de salida (`exit`) en modales para evitar saltos visuales durante el gesto de cierre.

### Corregido
- **Bug de Selección en Clusters (Marker vs Map)**: Corregido el conflicto donde al tocar un cluster (renderizado como marcador HTML) el evento se propagaba al mapa base, activando la colocación del pin. Se implementó `e.stopPropagation()` en los marcadores de cluster.
- **Bug de Animación**: Eliminado el flash visual y el "salto" del modal al cerrarse mediante gesto táctil.
- **Interferencias de Scroll**: Resuelto el conflicto donde el drag del modal bloqueaba el scroll de listas largas (y viceversa).

## [2026-05-08] — Ajustes Post-Incremento 5
- **Interacción y UI (DT-005)**: Refactor completo de la selección de ubicación. Se eliminó el pin central fijo y se implementó un `Marker` dinámico y arrastrable que se posiciona mediante pulsación larga (Long Press) o clic derecho, permitiendo la exploración libre del mapa sin afectar la ubicación seleccionada.

## [2026-05-07] — Incremento 5: Visualización — Finalizado

### Añadido
- **Carga Dinámica por Viewport (RF-4.1)**: Implementado `useReportsLoader` que filtra reportes por bounding box al mover el mapa.
- **Filtros Avanzados (RF-4.3)**: Implementado Panel de Filtros en `BottomSheet` con selección multi-categoría, rango temporal (24h, 7d) y tipo de impacto.
- **Ficha de Detalle (RF-4.2)**: Creado `ReportDetail.jsx` con visualización completa de datos, foto y tiempo transcurrido (`timeAgo.js`).
- **Deep Linking y Compartir (RF-4.5)**: Implementado `ReportDeepLink.jsx` y uso de Web Share API para compartir reportes individuales.
- **Gestión de Usuario (RF-4.6)**: Nueva página "Mis Reportes" para ver y eliminar reportes propios con confirmación.

### Cambiado
- **Backend API**: Endpoints de reportes actualizados para soportar filtrado espacial (PostGIS `ST_MakeEnvelope`) y multi-criterio.
- **Map Context**: Centralización de filtros en el estado global para sincronización entre componentes.

### Corregido
- **DT-003**: Conectado el botón "Ver detalles" del popup del mapa a la ficha completa.

---

## [2026-05-07] — Incremento 4: Reportes — Finalizado

### Añadido
- **Módulo de Creación (RF-3.1)**: Implementado `ReportForm.jsx` con captura de fotos, compresión local y previsualización.
- **Compresión de Imágenes (RF-3.3)**: Integración de `browser-image-compression` (máx 500KB) para optimización de subida.
- **Persistencia en Supabase (ADR-011)**: Integrado `StorageService` en el backend para subida de fotos al bucket `Reportes` usando `service_role`.
- **Visualización Geoespacial (RF-3.5)**: Creado endpoint `GET /api/reports/geojson` con mapeo dinámico de categorías (ADR-010).
- **Capa de Mapas (RF-3.6)**: Implementado `ReportsLayer.jsx` con clustering premium (Pie Charts SVG), iconos dinámicos y popups accesibles.
- **Refresco en Tiempo Real**: Sistema de eventos globales (`report:created`) para actualizar el mapa sin recargar.

### Cambiado
- **Refactor UI**: Migración de estilos inline a `reports-map.css` usando tokens de diseño y variables CSS.
- **Estándares A11y**: Mejora de etiquetas ARIA en marcadores de mapa y áreas táctiles de 44x44px.

### Corregido
- **Bug de Categorías**: Resuelto el error de mapeo que impedía visualizar iconos en el mapa debido a discrepancias entre DB y Frontend.
- **Dependencias**: Instalación correcta de `shapely` y `numpy` en el entorno Micromamba.
- **Validación Pydantic**: Corregidos errores de validación 422/500 en el endpoint POST por cambios en Pydantic v2.

---

## [2026-05-07] — Incremento 4: Reportes — Inicio Backend

### Añadido
- Esquemas Pydantic (RF-3.1): Creado `reports.py` con validaciones para creación y salida de reportes y categorías.
- Endpoints de Reportes (Backend): Implementados `GET /api/reports/categories` y el esqueleto de `POST /api/reports/`.
- Validación de Geofencing (Servidor): Integrada la doble validación usando PostGIS `ST_Contains` en el endpoint de creación.
- Seguridad: Implementado guard de autenticación JWT en la creación de reportes.

### Probado
- `GET /api/reports/categories`: Retorna la lista dinámica de la base de datos (OK).
- `POST /api/reports/` (Seguridad): Retorna 401 Unauthorized si se intenta acceder sin token (OK).

---

## [2026-05-07] — Incremento 3: Mapa Core — Finalizado

### Añadido
- Marcadores y Clustering (RF-2.6): Implementado clustering nativo de MapLibre con interpolación de color/radio y popups de información.
- Fixture de reportes: Creado `reports.fixture.json` con 30 puntos para validación visual.
- Filtrado por categoría (RF-2.7): Creado `CategoryFilter` con chips multi-select sincronizados con `MapContext`.
- Backend PostGIS: Creada tabla `dmq_boundary` y cargado polígono oficial mediante script `load_dmq_boundary.py`.
- Validación Servidor: Implementado `geofence_service.py` y endpoint `GET /api/geo/validate` para doble validación.
- Deuda Técnica (DT-001): Implementado `LoginPrompt` (BottomSheet) y guard de autenticación en el FAB de creación de reportes.

### Cambiado
- `MapPage.jsx`: Integrada lógica de doble validación (cliente + servidor) al intentar continuar un reporte.
- `BaseMap.jsx`: Limpieza de overlays para centralizar la gestión de UI en la página.

---

## [2026-05-06] — Incremento 3: Mapa Core — Recursos Previos

### Añadido
- Generación de teselas vectoriales: Descarga y recorte del mapa base de Quito usando `pmtiles extract` guardado en `frontend/public/tiles/quito.pmtiles`.
- Archivo GeoJSON del polígono oficial del DMQ simplificado y guardado en `frontend/public/data/dmq.geojson`.
- Íconos SVG por categoría (Seguridad, Movilidad, Eventos, Infraestructura) creados en `frontend/src/components/Map/icons/`.
- Documentación del procedimiento de generación de PMTiles en `infrastructure/README.md`.
- Instalación de dependencias base de MapLibre y PMTiles (`maplibre-gl`, `react-map-gl`, `pmtiles`, `protomaps-themes-base`), retirando la antigua dependencia de `leaflet`.
- CSS global de MapLibre importado y protocolo `pmtiles://` registrado exitosamente en el bootstrap de la app (`main.jsx`).
- Implementación de `BaseMap.jsx` con integración nativa de MapLibre + PMTiles.
- Refactor de `MapPage.jsx` para servir el mapa en pantalla completa.
- Configuración de tema dinámico `light`/`dark` para el mapa base sincronizado con `useTheme`.
- Añadida capa visual del límite del DMQ mediante `GeoJSONSource` y capas de relleno/línea.
- Implementada adquisición continua de coordenadas (GPS) con `GeolocateControl`.
- Añadido modo follow automático al cargar el mapa (auto-trigger).
- Manejo de errores de geolocalización con banner de advertencia (`Banner` UI component).
- Implementado geofencing client-side con Turf.js y utilidad `isInsideDMQ`.
- Creado `MapContext` para gestión global de estado geoespacial y validación de límites.
- Añadido indicador visual de validación de zona ("Dentro de Quito" / "Fuera del DMQ").
- Implementada estrategia de "pin central fijo" con seguimiento automático de coordenadas.
- Restricción de movimiento: el mapa revierte automáticamente su posición si el usuario intenta centrarlo fuera del DMQ, con feedback vía Toast.
- Añadido botón de acción placeholder bloqueado dinámicamente según la ubicación.
- Geocodificación inversa (RF-2.5): Implementado `geocodingService.js` con Nominatim, incluyendo política de User-Agent y caché LRU (100 entradas).
- Hook `useReverseGeocode` con debounce de 1 segundo para optimizar peticiones a la API.
- Creado componente `AddressDisplay` con edición manual de dirección para corrección de precisión.
- Gestión del entorno: Creado script `dev.sh` para orquestar de forma segura el ciclo de vida de la DB (Podman), Backend (Micromamba) y Frontend (pnpm), facilitando las pruebas de red y port forwarding.

---

## [2026-04-29] — Incremento 3 (preparación): Migración a Teselas Vectoriales

### Cambiado
- **ADR-008** registrado en `docs/gestion/DECISIONES.md`: adopción de **MapLibre GL JS + Protomaps PMTiles** auto-hospedadas en reemplazo del par "Leaflet.js + tiles raster de OpenStreetMap" originalmente especificado. Justificación: PWA offline-first cuantificable (precache de un solo archivo `quito.pmtiles` vs N teselas raster), render GPU/WebGL para dispositivos de gama media-baja, cumplimiento LOPDP reforzado (sin CDNs externas), y coherencia con el sistema de diseño (estilo `light`/`dark` enlazado a `useTheme`).
- Documentación de análisis alineada con ADR-008:
  - `00_VISION_GENERAL.md`: stack actualizado a MapLibre + PMTiles.
  - `01_ARQUITECTURA.md`: tabla de stack, diagrama Mermaid y flujo de datos reescritos.
  - `04_MOD2_GEOESPACIAL.md`: RF-2.1 reescrito con motor MapLibre, formato MVT, Protomaps PMTiles, estilo `protomaps-themes-base` y registro del protocolo `pmtiles://`. RF-2.2 redefinido como GPS continuo modo follow tipo Waze (`GeolocateControl` con `trackUserLocation: true`). RF-2.6 migrado a clustering nativo de MapLibre (`GeoJSONSource` con `cluster: true`).
  - `06_MOD4_VISUALIZACION.md`: bounding box vía `moveend`/`getBounds()` de MapLibre; heatmap migrado a la capa `heatmap` nativa GLSL.
  - `07_MOD5_PWA_OFFLINE.md`: precache íntegro de `quito.pmtiles` añadido a las estrategias de caché y a la prioridad de carga.
  - `09_HISTORIAS_USUARIO.md`: HU-05 actualizada (teselas vectoriales) y HU-06 reformulada como "Localización GPS Continua (modo follow tipo Waze)".
  - `10_DIAGRAMAS_SECUENCIA.md`: Proceso 3 reescrito en términos de MapLibre y `GeoJSONSource`.
  - `12_REQUISITOS_UI_UX.md`: módulo 2 alineado con MapLibre + tema dinámico + GPS continuo.
  - `13_SISTEMA_DISENO.md`: nota sobre estilo del mapa enlazado al hook `useTheme`; descripción de `MapPin` actualizada a capas MapLibre.
- Documentación de gestión:
  - `incrementos/I1_FUNDACION.md`: nota sobre obsolescencia de la dependencia `leaflet` instalada en I1.
  - `incrementos/I3_MAPA_CORE.md`: reescritura completa de tareas técnicas, recursos previos (incluyendo generación de `quito.pmtiles`), criterios de aceptación, y resolución de DT-001 incorporada.
  - `incrementos/I5_VISUALIZACION.md`: bounding box y heatmap reescritos con la API de MapLibre.
- Documentación de agentes IA:
  - `ai/CONTEXTO_GLOBAL.md`: stack actualizado.
  - `ai/prompts/prompt_geoespacial.md`: restricciones y outputs reescritos para MapLibre + PMTiles.
  - `ai/prompts/prompt_visualizacion.md`: heatmap migrado a la capa nativa de MapLibre.
- Workflow y presentación:
  - `WORKFLOW.md`: checklist geoespacial y troubleshooting actualizados.
  - `PRESENTACION_AVANCES.md`: sección de stack y sección de I3 alineadas con la nueva decisión.

### Notas
- No se ha tocado código fuente todavía: la implementación se realizará en I3 sobre la base aquí documentada.
- La dependencia `leaflet` queda en `package.json` como obsoleta; se retirará al iniciar I3.

---

## [2026-04-28] — Incremento 2: QA Post-Cierre — Bugs de Auth y UX

### Corregido
- `authService.js`: Interceptor de Axios trataba cualquier 401 como "Sesión Expirada", incluyendo el de credenciales incorrectas en `/login`. Ahora excluye los endpoints de auth (`/login`, `/register`, `/google`) del evento `auth:unauthorized`.
- `authService.js`: Errores 422 de Pydantic llegaban como array de objetos y se mostraban como `[object Object]`. Nueva función `parseDetail` convierte el array a string legible y traduce los mensajes de Pydantic del inglés al español.
- `auth_service.py`: Token de recuperación de contraseña expiraba en 15 minutos, demasiado corto para uso manual. Ampliado a 1 hora. `verify_password_reset_token` ahora distingue `ExpiredSignatureError` de otros errores JWT para dar mensajes diferenciados.
- `auth.py`: Mensajes de backend exponían información técnica ("Usuario no encontrado", "Token inválido o expirado"). Unificados a mensajes amigables que no revelan estado interno.
- `auth.py`: "Credenciales incorrectas" → "El correo o la contraseña no son correctos."
- `LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`: Todos los `catch` migrados a `err.friendlyMessage` (centralizado en el interceptor). Títulos de toast genéricos "Error" reemplazados por descripciones accionables. Typo "Fallo" → "Falló".
- `LoginPage.jsx`: Enlace "¿Olvidaste tu contraseña?" recibe `tabIndex={-1}` para que Tab salte directamente del email a la contraseña.
- `LoginPage.jsx`: Eliminado placeholder `••••••••` del campo contraseña cuando está vacío.

### Añadido
- `ProfilePage.jsx`: Botón temporal de cambio de tema (claro/oscuro) usando el hook `useTheme` existente. Se moverá a su ubicación definitiva en una iteración posterior.

---

## [2026-04-28] — Incremento 2: QA y Cierre — Recuperación de Contraseña

### Corregido
- Backend (`backend/app/api/auth.py`): Bug BUG-001 — `reset-password` lanzaba HTTP 500 por intentar convertir un UUID a `int`. Corregido usando `UUID(user_id)` con manejo de `ValueError` (ver `docs/gestion/pruebas/I2_IDENTIDAD_TESTS.md`).

### Añadido
- Pruebas: Sección de QA completo para recuperación de contraseña (REC-01 a REC-07) en `docs/gestion/pruebas/I2_IDENTIDAD_TESTS.md`, incluyendo casos de anti-enumeración, token inválido, contraseña débil y verificación post-reset.
- Documentación: Registro formal del BUG-001 con causa raíz, fix y evidencia de corrección.

---

## [2026-04-28] — Coherencia Frontend (Fases 6-10)

### Añadido
- **Marco Estructural**: Creado `AppShell` para unificar la navegación y el estilo global de la aplicación (ADR-006).
- **Gestión de Temas**: Hook `useTheme` con persistencia en `localStorage` y soporte para preferencias del sistema.
- **Safe Areas**: Implementado soporte para dispositivos con notch (iPhone) en el `TopBar`.
- **Layouts**: Implementado sistema de layouts dinámicos (Mapa full-bleed vs Contenedor centrado).
- **Feedback Global**: Implementado `CustomEvent` en `ToastProvider` para reusabilidad desde Axios.
- **Modo Offline**: Creado `OfflineBanner` que detecta la pérdida de conexión.
- **Accesibilidad y Motion**: `Modal`, `BottomSheet` y `Toast` ahora respetan `prefers-reduced-motion` (ADR-007). Eliminación de literales hardcodeados en JSX mediante la nueva utilidad `motion.js` que lee directamente de los tokens CSS.
- **Focus Trap**: El foco ahora se mantiene dentro de los componentes superpuestos y soportan cierre con `Esc`.
- **Contraste A11y**: Creados tokens `--color-*-strong` para asegurar que el texto/iconos superen el ratio de 4.5:1.

---

## [2026-04-28] — Coherencia Frontend (Fases 1-5)

### Añadido
- **Sistema de Diseño**: Creado `tokens.css` y estandarizados colores, tipografía (Plus Jakarta Sans) y sombras.
- **Primitivos UI**: Implementados componentes base `Button`, `IconButton`, `Input`, `Select`, `FormField`, `Modal`, `BottomSheet`, `Chip`, `Card`, `Avatar`, `EmptyState`, `Skeleton`, `Spinner`, `Toast`.
- **Accesibilidad**: Se implementaron atributos `aria-*` y navegación por teclado en todos los modales y formularios.

### Cambiado
- **Refactor de Pantallas**: `LoginPage`, `RegisterPage`, `ProfilePage`, `ForgotPasswordPage`, `ResetPasswordPage` y `MapPage` actualizados para consumir los nuevos primitivos y eliminar `auth.css`.
- **Estructura CSS**: Eliminación de estilos inline estáticos y clases globales no semánticas.

---

## [2026-04-27] — Incremento 2: Identidad y Acceso — Backend & Frontend completo

### Añadido
- Backend: Endpoint `POST /api/auth/register` con validación de LOPDP y seguridad BCrypt.
- Backend: Endpoint `POST /api/auth/login` con rate limiting (slowapi) y generación de JWT.
- Backend: Endpoint `POST /api/auth/google` para autenticación federada.
- Backend: Middleware `get_current_user` para validación de JWT en rutas protegidas.
- Backend: Endpoints `/me` (GET/DELETE) para gestión de perfil y "Derecho al Olvido".
- Frontend: `AuthContext` para gestión de sesión global.
- Frontend: Páginas `LoginPage`, `RegisterPage` y `ProfilePage` con diseño premium Vanilla CSS.
- Frontend: Rutas protegidas (`ProtectedRoute`) y persistencia de token en LocalStorage.
- Documentación: Plan de pruebas completo y registro de evidencias para la tesis en `docs/gestion/pruebas/I2_IDENTIDAD_TESTS.md`.

### Cambiado
- Backend: Setup de `requirements.txt` fijando `bcrypt<4.0.0` y añadiendo `google-auth` + `slowapi`.
- Frontend: Integración de `axios`, `lucide-react` y `framer-motion`.

### Corregido (Post-QA)
- Backend: Prevención de DoS limitando la longitud máxima de `password` a 50 caracteres (ADR-003).
- Frontend: Interceptores de Axios añadidos para manejar silenciosamente la desconexión del backend y prevenir "Sesiones Fantasmas" con JWT expirados (ADR-004).

---

## [2026-04-27] — Incremento 1: Fundación — Setup del Proyecto

### Añadido
- Frontend: React + Vite inicializado con pnpm (`frontend/`)
- Backend: FastAPI con estructura modular (`backend/app/`)
- Backend: Endpoint `GET /api/health` funcional
- Backend: `config.py` con Pydantic Settings
- Infraestructura: `docker-compose.yml` para PostgreSQL 16 + PostGIS 3.4 (Podman)
- Entorno Python: Micromamba env `reportes-quito` con todas las dependencias
- `.gitignore`, `.env.example` (backend y frontend)
- Repositorio Git inicializado

---

## [2026-04-27] — Setup Inicial: Documentación

### Añadido
- Estructura de documentación completa en `docs/`
- 12 archivos de análisis en `docs/analisis/`
- Sistema de gestión incremental en `docs/gestion/`
- Contexto y prompts para IA en `docs/ai/`
