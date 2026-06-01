# Historias de Usuario

## Epic 1: Gestión de Identidad y Acceso (Módulo 1)

### HU-01: Registro Tradicional de Ciudadano
- **Historia**: Como ciudadano nuevo, quiero registrarme usando mi correo y una contraseña, para crear mi identidad en la plataforma.
- **Criterios de Aceptación**:
  - [ ] El sistema valida formato de correo correcto
  - [ ] Contraseña mín. 8 caracteres (≥1 número + ≥1 mayúscula)
  - [ ] Checkbox obligatorio aceptando términos y condiciones (LOPDP)
- **RF**: RF-1.1

### HU-02: Autenticación Federada (Google SSO)
- **Historia**: Como usuario móvil, quiero iniciar sesión directamente con mi cuenta de Google, para evitar formularios largos y acceder rápidamente.
- **Criterios de Aceptación**:
  - [ ] Clic en "Continuar con Google" → flujo nativo OAuth 2.0
  - [ ] Backend extrae correo y nombre, genera JWT válido
  - [ ] Si correo ya existe por registro tradicional → vincular cuentas
- **RF**: RF-1.2

### HU-03: Navegación en Modo Invitado
- **Historia**: Como habitante curioso, quiero ver el mapa de Quito sin iniciar sesión, para evaluar si la plataforma me es útil antes de dar mis datos.
- **Criterios de Aceptación**:
  - [ ] Mapa base y marcadores cargan sin JWT
  - [ ] Clic en "Crear Reporte" → modal pidiendo iniciar sesión → redirigir a Auth
- **RF**: RF-1.6

### HU-04: Cierre de Sesión Seguro
- **Historia**: Como usuario autenticado, quiero poder cerrar mi sesión.
- **Criterios de Aceptación**:
  - [ ] Token JWT eliminado de LocalStorage/IndexedDB inmediatamente
  - [ ] Interfaz vuelve al "Modo Invitado"
- **RF**: RF-1.4

---

## Epic 2: Core Geoespacial y Geofencing (Módulo 2)

### HU-05: Renderizado del Mapa del DMQ
- **Historia**: Como usuario de la app, quiero ver un mapa centrado en Quito al abrir la plataforma, para ubicarme rápidamente en mi entorno.
- **Criterios de Aceptación**:
  - [ ] Mapa carga teselas vectoriales (Protomaps PMTiles auto-hospedadas) renderizadas por MapLibre GL JS a zoom inicial 12 (vista ciudad)
  - [ ] El estilo del mapa cambia automáticamente entre `light` y `dark` según el tema activo del sistema de diseño
  - [ ] Vista responsiva, alto total de pantalla en móviles
- **RF**: RF-2.1

### HU-06: Localización GPS Continua (modo follow tipo Waze)
- **Historia**: Como ciudadano en movimiento, quiero ver mi ubicación actualizándose en el mapa desde que abro la app, igual que en Google Maps o Waze, para entender dónde estoy sin pulsar nada.
- **Criterios de Aceptación**:
  - [ ] Al abrir el mapa, la app solicita automáticamente `navigator.geolocation` (no espera click del usuario)
  - [ ] Marcador animado indica la posición actual y se actualiza en vivo conforme el usuario se mueve (`watchPosition`)
  - [ ] Modo "follow": el mapa se recentra en cada nuevo fix mientras el usuario no haga pan manual; al panear sale de follow; al pulsar el control GPS regresa a follow
  - [ ] Si niega permiso → banner persistente: "Activa la ubicación o coloca el pin manualmente"
- **RF**: RF-2.2

### HU-07: Selección Manual de Coordenadas (Pin Drop)
- **Historia**: Como reportador, quiero arrastrar un marcador en el mapa para ajustar la ubicación exacta del incidente, por si el GPS tiene margen de error.
- **Criterios de Aceptación**:
  - [ ] Tap sostenido o arrastrar pin central → nuevas coordenadas
  - [ ] UI muestra dirección aproximada (geocodificación inversa)
- **RF**: RF-2.4, RF-2.5

---

## Epic 3: Generación de Reportes Ciudadanos (Módulo 3)

### HU-08: Formulario de Incidencias/Eventos
- **Historia**: Como ciudadano activo, quiero llenar un formulario con categoría y descripción de lo que veo, para clasificar correctamente mi aporte.
- **Criterios de Aceptación**:
  - [ ] Selector de categoría obligatorio (Seguridad, Movilidad, etc.)
  - [ ] Descripción: texto libre, máx. 280 caracteres
- **RF**: RF-3.1, RF-3.2

### HU-09: Captura y Optimización de Fotografía
- **Historia**: Como testigo de un problema, quiero tomar una foto con mi celular y adjuntarla, para dar evidencia real del suceso.
- **Criterios de Aceptación**:
  - [ ] Botón de foto abre cámara nativa (atributo `capture`)
  - [ ] Imagen redimensionada y comprimida (≤500KB) en el navegador antes de enviar
- **RF**: RF-3.3

### HU-10: Validación Estricta de Geofencing (DMQ)
- **Historia**: Como administrador, quiero bloquear reportes fuera de los límites de Quito, para mantener la validez de los datos.
- **Criterios de Aceptación**:
  - [ ] Al presionar "Enviar" → verificar coordenadas con polígono GeoJSON del DMQ
  - [ ] Fuera de Quito → botón desactivado + alerta roja: "Ubicación inválida. Solo DMQ"
- **RF**: RF-2.3, RF-3.4

---

## Epic 4: Visualización de Datos y Conciencia Ciudadana (Módulo 4)

### HU-11: Carga Dinámica por Bounding Box
- **Historia**: Como usuario con plan de datos limitado, quiero que el mapa solo descargue reportes de la zona que estoy mirando, para no consumir mis megas.
- **Criterios de Aceptación**:
  - [ ] Al mover mapa (`moveend`) → enviar 4 esquinas a FastAPI
  - [ ] FastAPI/PostGIS devuelve solo reportes dentro del cuadro espacial
- **RF**: RF-4.1

### HU-12: Ficha Detallada del Reporte
- **Historia**: Como habitante de un barrio, quiero tocar un marcador para ver foto, descripción y fecha del incidente, para saber qué pasó.
- **Criterios de Aceptación**:
  - [ ] Tap en pin → Bottom Sheet o Modal con info estructurada + imagen de Supabase
  - [ ] Incluir tiempo transcurrido (ej: "Hace 2 horas")
- **RF**: RF-4.2

### HU-13: Filtrado Interactivo por Categoría
- **Historia**: Como conductor, quiero ver solo reportes de "Movilidad" ocultando el resto, para planificar mi ruta.
- **Criterios de Aceptación**:
  - [ ] Menú "Filtros" con chips/checkboxes de categorías
  - [ ] Al aplicar → marcadores se actualizan instantáneamente sin recargar
- **RF**: RF-4.3

### HU-14: Mi Historial de Aportes
- **Historia**: Como ciudadano comprometido, quiero ver una lista de todos mis reportes, para llevar control de mi participación.
- **Criterios de Aceptación**:
  - [ ] Vista "Mi Perfil" lista historial, más reciente primero
  - [ ] Indicador de estado del reporte (Activo)
- **RF**: RF-4.6

---

## Epic 5: Resiliencia y PWA (Módulo 5)

### HU-15: Instalación de PWA (Add to Home Screen)
- **Historia**: Como usuario frecuente, quiero instalar la app sin pasar por Play Store, para abrirla como app nativa.
- **Criterios de Aceptación**:
  - [ ] Navegador muestra prompt de instalación
  - [ ] Icono propio en cajón de apps, sin barra de navegador (standalone)
- **RF**: RF-5.1

### HU-16: Guardado de Reporte Offline
- **Historia**: Como usuario en zona rural sin señal, quiero escribir mi reporte y que la app lo guarde, para no perder mi esfuerzo.
- **Criterios de Aceptación**:
  - [ ] Sin red → guardar JSON + imagen (Base64) en IndexedDB
  - [ ] Indicador ámbar: "Guardado localmente. Pendiente de conexión"
- **RF**: RF-5.4

### HU-17: Background Sync (Sincronización Automática)
- **Historia**: Como usuario que recuperó señal, quiero que mis reportes se suban solos en segundo plano, para no acordarme de enviarlos.
- **Criterios de Aceptación**:
  - [ ] Service Worker escucha evento `sync` o `navigator.onLine`
  - [ ] Lee IndexedDB, sube reportes pendientes, vacía cola, muestra Toast de éxito
- **RF**: RF-5.4

---

## Epic 6: Geocolaboración y Calidad del Dato (Módulo 6)

### HU-18: Sugerencia de Reporte Cercano (anti-duplicado)
- **Historia**: Como ciudadano que va a reportar, quiero que la app me avise si ya existe un reporte parecido cerca, para confirmarlo en vez de duplicarlo, sin que me frene.
- **Criterios de Aceptación**:
  - [ ] Al fijar el pin, el sistema consulta reportes activos de la misma categoría dentro del radio definido para esa categoría (sin bloquear el wizard)
  - [ ] Si hay candidato de alta confianza → mostrar su foto + ubicación con mensaje invitando a confirmarlo
  - [ ] Descartar la sugerencia ("No, es otro") cuesta un solo toque y continúa el flujo
- **RF**: RF-6.1

### HU-19: Confirmación Ciega entre Pares
- **Historia**: Como vecino, quiero confirmar o disputar un reporte sin ver antes los votos de otros, para que mi valoración sea independiente y no me deje llevar por la mayoría.
- **Criterios de Aceptación**:
  - [ ] Los conteos de confirmación/disputa permanecen ocultos hasta que emito mi propio voto
  - [ ] Solo puedo votar una vez por reporte y no puedo votar el mío
  - [ ] Una disputa nunca borra ni oculta automáticamente el reporte
- **RF**: RF-6.2

### HU-20: Comentarios Comunitarios en un Reporte
- **Historia**: Como habitante de un barrio estigmatizado, quiero comentar un reporte para aportar contexto, corregir o avisar que ya se resolvió, para que la comunidad tenga voz.
- **Criterios de Aceptación**:
  - [ ] Vecinos autenticados pueden escribir comentarios (máx. 500 caracteres) en la ficha de detalle
  - [ ] Los comentarios se listan paginados
  - [ ] El lenguaje ofensivo es filtrado (bloqueado o censurado)
- **RF**: RF-6.3, RF-6.5

### HU-21: Linaje del Dato en la Ficha de Detalle
- **Historia**: Como usuario que consulta un reporte, quiero ver su historia (creación, si fue editado, cuántas confirmaciones tiene), para confiar en la información.
- **Criterios de Aceptación**:
  - [ ] La ficha muestra fecha de creación e indicador "editado" (si `updated_at` > `created_at`)
  - [ ] La ficha muestra el total de confirmaciones ciudadanas reales
- **RF**: RF-6.4

---

## Epic 7: Gamificación y Confianza Ciudadana (Módulo 7)

### HU-22: Perfil de Confianza del Ciudadano
- **Historia**: Como ciudadano activo, quiero ver mi participación histórica (antigüedad, reportes activos, confirmaciones emitidas y recibidas), para entender mi reputación en la comunidad.
- **Criterios de Aceptación**:
  - [ ] El perfil muestra antigüedad, reportes activos, confirmaciones emitidas y reputación (confirmaciones recibidas)
  - [ ] La reputación se deriva solo de confirmaciones reales, sin ratings inventados
- **RF**: RF-7.1

### HU-23: Obtención de Logros e Insignias
- **Historia**: Como colaborador frecuente, quiero ganar insignias al alcanzar hitos, para sentirme reconocido y motivado a seguir aportando con calidad.
- **Criterios de Aceptación**:
  - [ ] Al alcanzar un hito (ej. 10 confirmaciones emitidas) se otorga la insignia automáticamente
  - [ ] Las insignias ganadas se muestran en una vitrina dentro del perfil
- **RF**: RF-7.2, RF-7.3

### HU-24: Visualización del Impacto de mis Reportes
- **Historia**: Como creador de un reporte, quiero ver cuántas personas lo han visto y cuántas lo han confirmado, para sentir que mi aporte tiene impacto real.
- **Criterios de Aceptación**:
  - [ ] El reporte muestra a su autor el número de visualizaciones totales
  - [ ] El reporte muestra el número de confirmaciones recibidas
- **RF**: RF-7.4
