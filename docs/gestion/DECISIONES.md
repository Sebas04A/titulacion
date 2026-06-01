# Registro de Decisiones Técnicas (ADR)

Formato simplificado de [Architecture Decision Records](https://adr.github.io/).

---

<!--
PLANTILLA:

## ADR-XXX: Título de la Decisión

**Fecha**: YYYY-MM-DD
**Estado**: Aceptada | Rechazada | Reemplazada por ADR-XXX
**Incremento**: IX

### Contexto
¿Por qué surgió esta decisión? ¿Qué problema resuelve?

### Opciones Evaluadas
1. **Opción A** — Descripción breve
   - ✅ Ventaja
   - ❌ Desventaja
2. **Opción B** — Descripción breve
   - ✅ Ventaja
   - ❌ Desventaja

### Decisión
Se eligió la **Opción X** porque...

### Consecuencias
- Trade-offs aceptados
- Impacto en el proyecto
-->

## ADR-001: Stack Tecnológico Principal

**Fecha**: 2026-04-27
**Estado**: Aceptada
**Incremento**: I1

### Contexto
Se necesita definir el stack tecnológico para una PWA de reportes ciudadanos con capacidades geoespaciales, offline y mobile-first.

### Opciones Evaluadas
1. **React + Vite + FastAPI + PostgreSQL/PostGIS**
   - ✅ React tiene ecosistema maduro para PWA (Workbox, etc.)
   - ✅ FastAPI es async y auto-documenta API (OpenAPI)
   - ✅ PostGIS es el estándar para consultas espaciales
   - ❌ Dos lenguajes (JS + Python)
2. **Next.js + tRPC + Prisma + PostgreSQL**
   - ✅ Full-stack JS
   - ❌ Prisma no soporta PostGIS nativamente
   - ❌ SSR no necesario para una PWA mobile
3. **Flutter Web + Firebase**
   - ✅ UI nativa-like
   - ❌ Firebase no tiene consultas espaciales nativas
   - ❌ Flutter Web aún inmaduro para PWA

### Decisión
Se eligió la **Opción 1** porque PostGIS es fundamental para las consultas espaciales (bounding box, geofencing) y FastAPI provee la velocidad de desarrollo necesaria para un MVP de tesis.

### Consecuencias
- Se deben manejar dos lenguajes
- El equipo (o agente IA) debe conocer tanto React como Python
- Supabase simplifica Auth y Storage, reduciendo el esfuerzo en infraestructura

---

## ADR-002: Infraestructura Local — Podman + Micromamba + pnpm

**Fecha**: 2026-04-27
**Estado**: Aceptada (aprobada por el usuario)
**Incremento**: I1

### Contexto
El sistema base (Fedora 43) debe mantenerse limpio: nada de demonios PostgreSQL ni librerías GIS (GEOS, GDAL, Proj) instaladas directamente. Se necesita un enfoque aislado y reproducible.

### Opciones Evaluadas
1. **Podman Compose** para PostgreSQL+PostGIS (containerizado)
   - ✅ 0 basura en el host, portable a la nube
   - ✅ Ya instalado en el sistema (Podman 5.8.1)
2. **Micromamba** para entorno Python (backend)
   - ✅ Aísla psycopg2 y libpq sin dnf5
   - ✅ Ya instalado en el sistema
3. **pnpm** para frontend
   - ✅ Más rápido y ocupa menos disco que npm
   - ✅ Ya instalado vía fnm

### Decisión
Se eligió el trío **Podman + Micromamba + pnpm** porque:
- El usuario ya los tiene instalados
- Mantiene Fedora 43 sin paquetes adicionales
- PostgreSQL + PostGIS corren en contenedor aislado
- El entorno Python no depende de librerías del sistema
- pnpm es estándar moderno para frontend

### Consecuencias
- Se requiere `podman-compose up -d` antes de trabajar con el backend
- Micromamba env se llama `reportes-quito` → activar con `micromamba activate reportes-quito`
- Los comandos del workflow usan `pnpm` en vez de `npm`

---

## ADR-003: Límite de Longitud para Contraseñas (Prevención DoS)

**Fecha**: 2026-04-27
**Estado**: Aceptada
**Incremento**: I2

### Contexto
Durante el análisis de vulnerabilidades del Incremento 2, se detectó que BCrypt, al ser un algoritmo de hashing intensivo, bloquea el hilo principal y puede ser explotado (DoS) si un atacante envía contraseñas ridículamente grandes.

### Decisión
Se decidió implementar una restricción estricta de `max_length=50` en todos los schemas (`UserCreate`, `UserLogin`) manejados por Pydantic.

### Consecuencias
- FastAPI rechazará de inmediato (422) cargas útiles masivas sin gastar ciclos de CPU en el hashing.
- Los usuarios legítimos no se ven afectados, pues una clave de 50 caracteres es vasta y suficiente.

---

## ADR-004: Interceptores Globales de Axios para Errores y Sesiones

**Fecha**: 2026-04-27
**Estado**: Aceptada
**Incremento**: I2

### Contexto
Se evaluó cómo manejar (1) caídas estrepitosas del servidor (Backend offline) y (2) "Sesiones Fantasma", cuando el JWT caduca luego de 7 días pero el frontend cree que el usuario sigue logueado.

### Opciones Evaluadas
1. **Manejo local en cada componente UI:** `try/catch` individual verificando el error.
   - ❌ Genera código copiado y repetitivo.
2. **Interceptor Global de Axios:**
   - ✅ Centraliza el capturador de errores de red.
   - ✅ Emite un evento global (`auth:unauthorized`) si llega un HTTP 401.

### Decisión
Se elige la **Opción 2**, configurando `apiClient` con interceptores en `authService.js` y un `GlobalAuthListener` en la capa base de React (`App.jsx`).

### Consecuencias
- Simplificación del código asíncrono en cualquier vista del proyecto.
- Si el servidor cae, cualquier componente recibe el `friendlyMessage` formateado ("No podemos conectar con los servidores en este momento").
- Si el JWT expira, la app expulsa automáticamente al usuario limpiando el `localStorage` de manera pasiva y segura.

## ADR-005: Identidad Visual Base (Primary, Tipografía, Nombre)

**Fecha**: 2026-04-28
**Estado**: Aceptada
**Incremento**: I2 / Handoff Frontend

### Contexto
Para establecer un sistema de diseño coherente y preparar los primitivos UI, necesitamos fijar el color de marca, la tipografía base y la forma de referirnos al producto, evitando inconsistencias visuales y refactors costosos a futuro.

### Decisión
Tras evaluación en el "CHECKPOINT 2" del flujo de coherencia:
1. **Color Primario**: Se elige `#1d4ed8` (Azul cobalto). Provee contraste AAA sobre blanco, es institucional pero moderno, y no colisiona con el color de la categoría "Ferias" (`#4299E1`).
2. **Tipografía**: Se elige `Plus Jakarta Sans` (vía `@fontsource`). Es moderna, legible en móviles, geométrica y da una apariencia limpia.
3. **Nombre del Producto**: Se usará **Cuenta Quito** como nombre inicial recomendado, pero se manejará siempre como una variable (ej. variable de entorno o token) ya que el nombre definitivo aún puede cambiar.

### Consecuencias
- Todo nuevo componente UI deberá utilizar las variables derivadas (`var(--color-primary)`, `var(--font-sans)`).
- La fuente será autohospedada mediante pnpm/vite en lugar de cargar de Google Fonts (mayor privacidad y offline-ready).

---

## ADR-006: AppShell Estructural y Gestión de Temas Persistente

**Fecha**: 2026-04-28
**Estado**: Aceptada
**Incremento**: I2 / Fase 6 UI

### Contexto
La aplicación se percibía como un conjunto de páginas aisladas. Se requería un marco estructural (Chrome) que unificara la experiencia, manejara las safe areas móviles (notch de iOS) y permitiera una transición fluida entre la vista de mapa (full-bleed) y vistas de contenido (formularios centrados). Además, se necesitaba una gestión de temas (Light/Dark) que fuera persistente y respetara las preferencias del sistema.

### Decisión
1. **AppShell Unificado**: Se implementó un componente contenedor global `AppShell` que inyecta un `TopBar` pegajoso y gestiona dos layouts mediante clases CSS dinámicas (`layout-map` y `layout-container`).
2. **Hook useTheme**: Se centralizó la lógica de temas en un hook custom que sincroniza el estado de React con el atributo `data-theme` del elemento raíz (`<html>`) y el `localStorage`.

### Consecuencias
- Mejora inmediata en la usabilidad móvil gracias al soporte de safe areas.
- Escalabilidad para futuras páginas, ya que el layout se adapta automáticamente según la ruta.
- Soporte nativo para modo oscuro coherente en toda la aplicación.
- Reducción de lógica repetida en las páginas individuales.

---

## ADR-007: Arquitectura de Accesibilidad Continua (a11y y Motion)

**Fecha**: 2026-04-28
**Estado**: Aceptada
**Incremento**: I2 / Fase 8-9 UI

### Contexto
Para garantizar la inclusión total (Pilar 2) y cumplir con la RNF-3.2 (WCAG 2.1 AA), la aplicación necesitaba adaptar sus animaciones complejas para usuarios con sensibilidad al movimiento y asegurar que todos los textos/iconos cumplieran un ratio de contraste mínimo de 4.5:1.

### Decisión
1. **Movimiento Reducido (`useReducedMotion`)**: Se incorporó el soporte nativo de Framer Motion en todos los componentes interactivos (`Modal`, `BottomSheet`, `Toast`, `Banner`). Si el sistema operativo solicita movimiento reducido, las animaciones espaciales (y/x, scale) colapsan a un fundido suave de opacidad.
2. **Tokens de Contraste Fuerte (`--color-*-strong`)**: Se añadieron variantes oscuras a la paleta funcional en `tokens.css` para resolver los problemas de contraste de los colores de advertencia y peligro sobre fondos claros, sin alterar la paleta base de la aplicación.
3. **Focus Trap Obligatorio**: Se estandarizó que componentes tipo superposición (`BottomSheet`, `Modal`) atrapen el foco del teclado y soporten la tecla `Esc` universalmente.

### Consecuencias
- La aplicación cumple estrictamente con el estándar WCAG AA de contraste para textos e iconos informativos.
- Se previenen problemas vestibulares en usuarios con sensibilidad visual al eliminar animaciones pesadas cuando es requerido.
- La experiencia con lectores de pantalla y navegación por teclado (Tab) se mantiene coherente y segura en todas las vistas.

---

## ADR-008: Adopción de Teselas Vectoriales (MapLibre GL JS + Protomaps PMTiles)

**Fecha**: 2026-04-29
**Estado**: Aceptada (aprobada por el usuario)
**Incremento**: I3 — Mapa Core
**Reemplaza**: la mención original de "Leaflet.js + tiles raster de OpenStreetMap" presente en `01_ARQUITECTURA.md`, `04_MOD2_GEOESPACIAL.md`, `07_MOD5_PWA_OFFLINE.md`, `09_HISTORIAS_USUARIO.md` y `10_DIAGRAMAS_SECUENCIA.md`.

### Contexto

La especificación inicial del módulo geoespacial (Módulo 2) y del módulo PWA (Módulo 5) adoptaba Leaflet.js con teselas raster servidas desde OpenStreetMap. Esa decisión es funcional pero presenta tres limitaciones relevantes para los objetivos académicos y técnicos de la tesis:

1. **Offline-first costoso**: cachear teselas raster en el Service Worker exige descargar cientos o miles de imágenes (una por cada combinación z/x/y dentro del DMQ y por cada nivel de zoom soportado). El consumo de almacenamiento es elevado y la estrategia de invalidación es frágil.
2. **Render CPU**: Leaflet renderiza con DOM/canvas/SVG. En dispositivos de gama media-baja —mayoritarios en el contexto socioeconómico ecuatoriano— produce jank perceptible al hacer pan/zoom con muchos marcadores.
3. **Customización visual limitada**: cambiar el tema del mapa (light/dark coherente con el sistema de diseño) requiere filtros CSS sobre las teselas raster, técnica frágil y de baja calidad visual.

### Opciones Evaluadas

1. **Mantener Leaflet + OSM raster (statu quo)**
   - ✅ Simplicidad, ecosistema maduro de plugins, ya instalado.
   - ❌ Las tres limitaciones descritas arriba.
   - ❌ Caché offline pesada y compleja.

2. **MapLibre GL JS + Protomaps PMTiles (auto-hospedadas)** ⭐ elegida
   - ✅ Teselas vectoriales (Mapbox Vector Tile spec, MVT) renderizadas en GPU vía WebGL.
   - ✅ Un único archivo `.pmtiles` (~30–40 MB recortado al DMQ) reemplaza miles de teselas raster: precaching trivial en el Service Worker (`precacheAndRoute`).
   - ✅ Cero peticiones a CDNs externos durante el uso del mapa → refuerza cumplimiento LOPDP (no se delata IP del usuario en cada zoom).
   - ✅ Estilos JSON intercambiables en runtime (`protomaps-themes-base` provee `light` y `dark` listos), lo que permite acoplar el tema del mapa al `useTheme` ya existente.
   - ✅ MapLibre es 100% FOSS (fork open-source de Mapbox GL JS pre-licencia propietaria, gobernanza independiente). Sin riesgo legal.
   - ❌ Bundle más pesado: MapLibre ≈ 200 KB gz vs Leaflet ≈ 40 KB gz. Mitigado al ser parte crítica de la app (no diferida).
   - ❌ API distinta: clustering nativo de MapLibre vía `GeoJSONSource` con expressions del Style Spec (curva de aprendizaje real de ~1 día).

3. **MapLibre GL JS + tiles vectoriales hospedados (OpenFreeMap / Stadia)**
   - ✅ Sin generar PMTiles propio, sin self-host.
   - ❌ Servicios jóvenes o con free-tier limitado; sin control de uptime.
   - ❌ Offline complicado (vuelve a depender de cachear z/x/y individuales, perdiendo la ventaja principal).

4. **Leaflet + `Leaflet.VectorGrid` (vector tiles dentro de Leaflet)**
   - ✅ Cambio mínimo al stack.
   - ❌ Render por canvas/SVG, no GPU → se pierde la mitad del beneficio académico.
   - ❌ Académicamente débil: "uso vector tiles pero en un motor raster".

### Decisión

Se adopta **MapLibre GL JS + Protomaps PMTiles auto-hospedadas (Opción 2)**.

El archivo `quito.pmtiles` se recorta del build diario público de Protomaps con `pmtiles extract` al bounding box de Pichincha/DMQ y se sirve estáticamente desde `frontend/public/tiles/quito.pmtiles`. La integración en MapLibre se realiza vía el wrapper `react-map-gl/maplibre` registrando el protocolo `pmtiles://` provisto por la librería `pmtiles@4`. Los estilos visuales se basan en `protomaps-themes-base` con variantes `light` y `dark` mapeadas al hook `useTheme` (ADR-006).

### Justificación Académica

Esta decisión refuerza tres pilares centrales del trabajo de tesis:

1. **PWA offline-first cuantificable**: un único archivo PMTiles sustituye descargas dinámicas de N teselas raster, permitiendo precaching íntegro del mapa base en el evento `install` del Service Worker. Esto es un argumento medible y defendible en el RF-5 (Módulo PWA).
2. **Privacidad y LOPDP**: al servir el mapa desde el propio dominio, se elimina la fuga de IPs del usuario hacia CDNs de teselas externas. Coherente con la postura LOPDP del proyecto.
3. **Estándares modernos referenciables**: el formato MVT (especificación pública desde 2014, mantenida por Mapbox/MapLibre) y el contenedor PMTiles (Brandon Liu, 2022) tienen literatura técnica citable, fortaleciendo el marco teórico.

### Consecuencias

- **Stack frontend**: se reemplazan `leaflet`, `leaflet.markercluster` y `leaflet.heat` por `maplibre-gl@4`, `react-map-gl@7`, `pmtiles@4` y `protomaps-themes-base`. Turf.js se mantiene (geofencing client-side independiente del motor).
- **Recursos**: se añade el archivo binario `frontend/public/tiles/quito.pmtiles` (~30–40 MB) al repositorio o, alternativamente, se documenta su procedimiento de generación en `infrastructure/`.
- **Implementación I3**: las tareas de mapa, marcadores, clustering y pin drop se reescriben en términos de la API de MapLibre (sources/layers, no Markers de Leaflet). El comportamiento "follow user location" tipo Waze se obtiene de forma nativa con `GeolocateControl({ trackUserLocation: true })`.
- **Implementación I5**: el heatmap se obtiene con `HeatmapLayer` nativo de MapLibre (GLSL, GPU) en lugar de `leaflet.heat`.
- **Implementación I6**: el Service Worker precachea `quito.pmtiles` con `precacheAndRoute`. Estrategia significativamente más simple que cachear teselas raster bajo demanda con runtime caching.
- **Backend**: sin cambios. Geofencing PostGIS (`ST_Contains`) y bounding box (`ST_MakeEnvelope`) son independientes del motor de render.
- Cronograma: se estima un costo neto de ~2.5 días extra en I3 que se amortiza con ~0.5–1 día de ahorro en I6.
- Documentación derivada: ver actualizaciones en `01_ARQUITECTURA.md`, `04_MOD2_GEOESPACIAL.md`, `06_MOD4_VISUALIZACION.md`, `07_MOD5_PWA_OFFLINE.md`, `09_HISTORIAS_USUARIO.md`, `10_DIAGRAMAS_SECUENCIA.md`, `12_REQUISITOS_UI_UX.md`, `13_SISTEMA_DISENO.md` e incrementos `I1`, `I3`, `I5`.

---

## ADR-009: Orquestación del Entorno con `dev.sh`

**Fecha**: 2026-05-06
**Estado**: Aceptada
**Incremento**: I3

### Contexto
El flujo de desarrollo requiere levantar simultáneamente tres servicios con dependencias cruzadas (PostGIS en Podman, Backend en Micromamba y Frontend en Vite). Hacerlo manualmente en terminales separadas es propenso a errores de configuración de puertos y variables de entorno, especialmente durante pruebas de red y Port Forwarding.

### Decisión
Se creó un script bash centralizado (`dev.sh`) que:
1.  Inicia la base de datos con `podman-compose`.
2.  Inicia el backend usando el ejecutable de `micromamba` sin necesidad de activación manual previa del shell.
3.  Inicia el frontend con el flag `--host` habilitado por defecto para facilitar pruebas en dispositivos móviles.
4.  Gestiona PIDs y ofrece comandos de limpieza (`stop`) y visualización de logs unificados.

### Consecuencias
- Estandarización del proceso de arranque: `./dev.sh start`.
- Eliminación de procesos "fantasma" que bloquean puertos (vía `kill_port` helper).
- Mejora en la experiencia de depuración móvil al automatizar la exposición de red local.

---

## ADR-010: Mapeo de Categorías en Backend para Compatibilidad Visual

**Fecha**: 2026-05-07
**Estado**: Aceptada
**Incremento**: I4

### Contexto
El sistema de diseño del mapa (MapLibre) requiere identificadores de categoría específicos para renderizar iconos SVG (`seguridad`, `movilidad`, `eventos`, `infraestructura`). Sin embargo, la base de datos permite nombres de categoría más granulares (ej. "Ferias Barriales").

### Decisión
Se implementó una capa de traducción en el endpoint `GET /api/reports/geojson`. El backend es responsable de mapear el `category_id` de la base de datos a una de las 4 categorías visuales del frontend antes de enviar el GeoJSON.

### Consecuencias
- El frontend se mantiene simple y solo se preocupa por la visualización.
- Si se añaden nuevas subcategorías en el futuro, solo se debe actualizar el mapeo en el backend.
- Se garantiza que siempre aparezca un icono válido en el mapa (fallback a `seguridad`).

---

## ADR-011: Uso de `service_role` key para Supabase Storage (Backend-side)

**Fecha**: 2026-05-07
**Estado**: Aceptada
**Incremento**: I4

### Contexto
La subida de evidencias fotográficas desde el backend fallaba con errores 401/403 debido a las políticas de Row Level Security (RLS) de Supabase, que están optimizadas para acceso desde el cliente.

### Decisión
Se decidió utilizar la `SUPABASE_SERVICE_ROLE_KEY` en el backend para gestionar las subidas al bucket `Reportes`. Esta llave salta las políticas RLS y permite al servidor tener control total sobre la persistencia.

### Consecuencias
- Se requiere extrema precaución para no exponer esta llave en el frontend (está protegida en `.env` del backend).
- Simplifica la lógica de subida, permitiendo validaciones adicionales en el backend (tamaño, tipo de archivo) antes de la persistencia final.

---

## ADR-012: Flexibilidad en el Reporte (Fotografía Opcional)

**Fecha**: 2026-05-08
**Estado**: Aceptada
**Incremento**: I6 (Polishing)

### Contexto
Originalmente, la fotografía era obligatoria (RF-3.3) para prevenir spam. Sin embargo, en situaciones de calle o urgencia, la obligatoriedad de capturar una imagen puede ralentizar el reporte o impedir que el ciudadano notifique algo importante si no tiene una buena visual en ese momento.

### Decisión
Se decidió hacer que la fotografía sea **opcional**. El backend ahora permite `foto_url` nulo y el frontend ofrece la posibilidad de saltar el paso de evidencia.

### Consecuencias
- **Velocidad**: Mayor rapidez al reportar.
- **Backend**: Migración de base de datos ejecutada para permitir nulos en `foto_url`.
- **Validación**: Se confía más en la ubicación GPS (validada por geofencing) como prueba de veracidad ante la falta de imagen.

---

## ADR-013: UI de Reporte Basada en Wizard (Multi-pasos)

**Fecha**: 2026-05-08
**Estado**: Aceptada
**Incremento**: I6 (Polishing)

### Contexto
El formulario único de reportes acumulaba mucha información en una sola pantalla (categoría, título, descripción, foto, mapa), lo que aumentaba la carga cognitiva del usuario, especialmente en dispositivos móviles.

### Decisión
Se refactorizó el formulario (`ReportForm.jsx`) a un flujo de **Wizard de 4 pasos**:
1. Categoría.
2. Evidencia (Opcional).
3. Detalles (Título y Descripción).
4. Confirmación y Resumen.

### Consecuencias
- **UX**: Interfaz más limpia y enfocada.
- **Identidad**: Integración dinámica del color y nombre de la categoría en el encabezado del wizard tras la selección.
- **Navegación**: Implementación de un indicador de progreso (dots) y botones de navegación con validación por etapa.

---

## ADR-014: Arquitectura PWA con vite-plugin-pwa (injectManifest) y mapa base 100% offline

**Fecha**: 2026-05-31
**Estado**: Aceptada
**Incremento**: I6 (refinamiento)

### Contexto
La primera implementación del Service Worker se hizo con un `sw.js` manual servido desde `public/` y Workbox vía CDN. Al probar la PWA en un celular real surgieron varios problemas: el SW corría también en `pnpm dev` con estrategia CacheFirst y servía el bundle viejo (los arreglos no se reflejaban); el precache atómico del PMTiles de ~21 MB saturaba el túnel y hacía fallar los `fetch()` concurrentes (`Failed to fetch`); la Cache API rechazaba las respuestas parciales `206` del PMTiles; y las URLs absolutas a `localhost:8000` rompían en el teléfono (localhost = el propio dispositivo).

### Decisión
Aprobada por el usuario. Se adoptan cinco medidas:
1. **Migrar a `vite-plugin-pwa` en modo `injectManifest`**: el SW se escribe en `frontend/src/sw.js` y el plugin inyecta el manifiesto de precache (`self.__WB_MANIFEST`) en el build (`dist/sw.js`). Config: `registerType: autoUpdate`, `injectRegister: false`, `manifest: false`, `devOptions.enabled: false`.
2. **SW solo en producción**: se registra vía `virtual:pwa-register` únicamente bajo `import.meta.env.PROD`; en dev se desregistran SW previos y se limpian cachés. La PWA se prueba SOLO en build de preview, nunca en `pnpm dev`.
3. **Estrategias de caché Workbox**: App Shell + `data/dmq.geojson` por `precacheAndRoute`; `/api/reports` StaleWhileRevalidate (con fallback `503` controlado offline); fotos NetworkFirst; fallback de navegación SPA a `index.html`.
4. **PMTiles offline completo**: en el evento `install` se descarga el archivo COMPLETO (respuesta `200`) al caché `uio-tiles`; en runtime se sirve por CacheFirst con `RangeRequestsPlugin` y `CacheableResponsePlugin({ statuses: [200] })`, de modo que los rangos `206` se resuelven desde el archivo completo cacheado y nunca se intenta cachear un `206`.
5. **Rutas de API relativas (`/api`) + proxy de Vite**: el frontend usa rutas relativas y se apoya en `server.proxy` (activo también en `vite preview`), permitiendo exponer frontend + API por un solo túnel HTTPS (`cloudflared`).

### Consecuencias
- **Mapa base 100% offline**, a costa de una descarga única de ~21 MB al instalar (aceptado explícitamente).
- El SW real ya NO vive en `public/`; se genera desde `src/sw.js` en cada build. No editar un `sw.js` en `public/`.
- La PWA es portable tras cualquier túnel HTTPS con un único endpoint; útil para demostrar en celular.
- **Limitación conocida**: Google Login no funciona tras un túnel de URL rotativa (`*.trycloudflare.com` no autorizado en Google Cloud Console). Para la defensa se recomienda un *named tunnel* con dominio fijo y autorizar el origen.

---

## ADR-015: Parámetros de Geocolaboración y Gamificación (I7 / I8)

**Fecha**: 2026-06-01
**Estado**: Aceptada
**Incremento**: I7 e I8

### Contexto
Las specs `14_MOD6` y `15_MOD7` dejaron varios parámetros marcados como "a definir" (radio de proximidad por categoría, ventana temporal, umbrales de confianza y de disputa, diccionario de moderación, catálogo de insignias). Hay que fijar valores concretos para poder implementar de forma autónoma sin frenar en cada checkpoint.

### Decisión
Aprobada por el usuario.

**I7 — Detección de proximidad (RF-6.1)**
1. **Todas las categorías son puntuales**: radio uniforme **50 m** (`categories.radio_proximidad_m` default `50`, coincide con el modelo de datos). La columna se mantiene por categoría para afinar casos concretos a futuro sin migración. (Se descartó el esquema puntual/zonal de radios variables.)
2. **Ventana temporal con extensión por confirmación**: la recencia se mide desde la **última actividad** = `max(reports.created_at, fecha de la última confirmación del reporte)`, no desde la creación. Mientras el reporte siga recibiendo confirmaciones, sigue siendo candidato de proximidad (no caduca a los 30 días). Base: **30 días** sin actividad → deja de sugerirse.
   - **Excepción futura**: ciertas categorías (a definir) usarán ventana **fija desde creación** (no extensible). Implica un flag futuro `categories.ventana_extensible` (BOOLEAN, default `true`); **no se crea aún** — pendiente hasta definir esas categorías.
3. **Niveles de confianza**:
   - **Alta**: dentro del **50% del radio** (≤25 m) **Y** última actividad **≤ 7 días** **Y** `similarity(título) ≥ 0.3`.
   - **Baja** (aviso pasivo): dentro del radio completo sin cumplir las tres. La similitud solo refuerza "alta", nunca excluye candidatos.

**I7 — Disputas y moderación**
4. **Umbral de revisión de moderación**: marcar un reporte para revisión interna cuando tenga **≥ 3 disputas Y disputas > confirmaciones**. Nunca borra ni oculta automáticamente (regla de negocio RF-6.2).
5. **Moderación de comentarios (RF-6.5)**: diccionario inicial de palabras vetadas (~30-40 términos, español ecuatoriano) en `backend/app/services/moderation.py`, match por palabra completa con normalización (minúsculas, sin tildes). Rate limiting y edición/borrado de comentarios quedan como sub-deuda post-MVP.

**I8 — Catálogo de insignias (RF-7.2)**
6. Catálogo inicial de 7 badges sobre 3 ejes de mérito:

   | Nombre | requisito_tipo | requisito_cantidad |
   |---|---|---|
   | Primer Reporte | `reportes_activos` | 1 |
   | Vecino Activo | `reportes_activos` | 10 |
   | Cartógrafo del Barrio | `reportes_activos` | 50 |
   | Primer Voto | `confirmaciones_emitidas` | 1 |
   | Guardián del Barrio | `confirmaciones_emitidas` | 10 |
   | Validador Confiable | `confirmaciones_emitidas` | 50 |
   | Voz de la Comunidad | `confirmaciones_recibidas` | 25 |

   `icono_url`: **emoji guardado directamente en la columna** (decisión final en I8, se descartó la opción de SVGs en `frontend/public/badges/`). Sin archivos ni rutas que mantener, 100% offline-first y sin riesgo de 404.

### Consecuencias
- Implementación de I7/I8 desbloqueada sin ambigüedad.
- Queda pendiente el flag `categories.ventana_extensible` y la definición de las categorías excepción (no extensibles); registrar como deuda cuando se aborde.
- El umbral de moderación y el diccionario son ajustables; los valores aquí son el punto de partida del MVP.
