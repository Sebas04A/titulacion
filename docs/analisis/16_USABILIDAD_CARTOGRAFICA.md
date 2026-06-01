# Usabilidad Cartográfica y Diseño de Interacción (Eje 2)

## Propósito
Documento de **trazabilidad académica** del Eje 2 (Interacción y Tecnología). Sistematiza el marco de **Diseño Centrado en el Usuario (DCU)**, las **dimensiones de usabilidad de Nielsen** y las **12 heurísticas para mapas web interactivos de Marques**, y mapea cada una a **dónde se cumple** en el sistema (RF, RNF, decisión de diseño o implementación). No introduce funcionalidad nueva: hace explícito y verificable lo que ya guía el diseño.

> **Fuente**: Eje 2 — *Aterrizar la idea Eje 2*. Referencia cartográfica: Roth, Ross & MacEachren (2015).

---

## 1. Diseño Centrado en el Usuario (DCU / UCD)

Metodología guía basada en las **"3 U"**: *Usuario, Utilidad y Usabilidad* aplicadas a cartografía interactiva.

### Axiomas de los usuarios objetivo

| Axioma | Requerimiento derivado | Dónde se cumple |
|--------|------------------------|-----------------|
| **A1 — Expertos ≠ usuarios típicos** | No mostrar coordenadas crudas ni herramientas avanzadas; interfaz para el ciudadano promedio con conocimientos digitales básicos | `12_UIUX §1` (pilar Inclusión Total), `RF-2.5` (dirección textual en vez de coordenadas) |
| **A2 — Traducción de necesidades** | Resolver obstáculos no evidentes: baja conectividad, escasez de tiempo, hardware limitado | I6 (offline-first), `RNF-3.3` (3 taps), `RNF-2.x` (rendimiento) |
| **A3 — Diversidad extrema** | Interfaz simple, catálogo de categorías amplio, alternativas ante la brecha digital | `12_UIUX §1`, `categories` (catálogo), `RF-7.4`/modos de mapa (offline/HD) |

### Principio de Utilidad
Cada componente e interacción debe cumplir un objetivo práctico inmediato, sin adornos superfluos.
→ Se cumple en `12_UIUX` (filosofía de diseño) y `13_SISTEMA_DISENO` (anti-patrones, catálogo de componentes con propósito).

---

## 2. Dimensiones de Usabilidad (Nielsen)

| Dimensión | Requerimiento | Dónde se cumple | Estado |
|-----------|---------------|-----------------|--------|
| **Learnability** (facilidad de aprendizaje) | Flujo de reporte intuitivo desde el primer uso, fricción ~0 | `RNF-3.3` (3 taps), `12_UIUX §1` | ✅ |
| **Efficiency** (eficiencia, alta prioridad) | Reporte en tiempo real con la **menor cantidad de taps** | `RNF-3.3`, `RNF-2.1` (FCP <1.5s), `RNF-2.2` (TTI <3s) | ✅ |
| **Memorability** (recordabilidad) | *Affordance* visual claro; controles consistentes | `13_SISTEMA_DISENO` (tokens, componentes), heurística M3 | ✅ |
| **Errors** (frecuencia y severidad) | BD **no destructiva** + confirmaciones de acciones de gran impacto | Soft-delete `deleted_at` (DT-007) ✅; bloqueo de envío fuera del DMQ (`RF-3.4`) ✅; pantalla de confirmación del reporte ✅ | ✅ (diálogos de confirmación para acciones destructivas: ampliables) |

---

## 3. Heurísticas para Mapas Web Interactivos (Marques) — Matriz de Trazabilidad

### Categoría A — Verificación del Mapa (Navegación Visual)

| ID | Heurística | Cómo se cumple | Estado |
|----|------------|----------------|--------|
| **M1** | Visibilidad en distintas escalas (zoom & clustering) | Clustering nativo de MapLibre (`cluster: true`, `clusterRadius: 50`, `clusterMaxZoom: 14`) con `CircleLayer` por `point_count` | ✅ `RF-2.6` |
| **M2** | Manipulación del mapa (pan fluido) | Paneo/zoom táctil de MapLibre GL JS (render GPU/WebGL) sobre teselas vectoriales | ✅ `RF-2.1` |
| **M3** | Permanencia/consistencia del diseño | Paleta fija, tipografía única y controles consistentes definidos en el sistema de diseño | ✅ `13_SISTEMA_DISENO` |
| **M4** | Escala gráfica dinámica | `<ScaleControl />` de `react-map-gl/maplibre`, recalculada por zoom | ✅ DT-009 |
| **M5** | Convenciones cartográficas y simbología | Paletas coherentes **Modo Claro / Modo Oscuro** para tierra, agua, calles, edificios (`mapStyles.js`, sincronizado con `useTheme`) | ✅ `RF-2.1` |

### Categoría B — Verificación de la Información (Lógica y Datos)

| ID | Heurística | Cómo se cumple | Estado |
|----|------------|----------------|--------|
| **M6** | Visibilidad de la leyenda | **Decisión de diseño**: se descarta panel de leyenda (espacio móvil); se usa combinación fija de **colores + emojis** por categoría, autoexplicativa | ✅ Decisión (`12_UIUX`, `categories`) |
| **M7** | Control y consistencia de capas + **toggle 3D** | Capas base y de reportes **fijas** (no ocultables, por simplicidad). Control de capas vía panel de opciones del mapa: **(a)** *Vista 3D/2D* — edificios `fill-extrusion` (`buildings-3d`) desde las pmtiles offline + toggle de `pitch` 45°↔0° (`toggle3D`); **(b)** *Mapa HD (online)/Mapa Offline* — `isHDMode` alterna a estilo OpenFreeMap más detallado (requiere red, opcional, off por defecto) | ✅ Implementado (ver §3.1) |
| **M8** | Búsqueda de ubicaciones | **Exclusión intencionada**: no hay geocoder/buscador. Creación depende del GPS; visualización limitada al entorno inmediato (privacidad + anti-estigmatización). Solo existe geocodificación **inversa** | ✅ Decisión (`RF-2.5`) |
| **M9** | Pop-ups contextuales limpios | Al tocar un reporte → ficha concisa (Bottom Sheet/Modal) con foto, tiempo transcurrido y estado | ✅ `RF-4.2`, `12_UIUX` |
| **M10** | Centrar ubicación | Control GPS prominente que recentra en la coordenada actual (modo follow tipo Waze) | ✅ `RF-2.2` |

### Categoría C — Verificación del Sistema (Rendimiento)

| ID | Heurística | Cómo se cumple | Estado |
|----|------------|----------------|--------|
| **M11** | Interactividad / carga fluida | Indicadores de carga (*spinners*) ante descargas de recursos del mapa; objetivos de rendimiento | ✅ Práctica UI + `RNF-2.1/2.2` |
| **M12** | Compatibilidad y adaptabilidad (responsivo) | Layout fluido desde 320px; navegadores modernos (Chrome/Safari) | ✅ `RNF-3.1`, `RNF-5.3` |

### 3.1 Detalle del 3D y modos de mapa (M7)
- **3D offline (base)**: capa `buildings-3d` de tipo `fill-extrusion` servida desde la fuente vectorial auto-hospedada `quito.pmtiles` (Protomaps). Altura uniforme (~6 m) y opacidad 0.85 — menos definida, pero **funciona sin conexión** porque el archivo PMTiles se precachea íntegro (ver `07_MOD5` y ADR-008).
- **3D/HD online (opcional)**: el modo `isHDMode` reemplaza el estilo base por uno hospedado de OpenFreeMap (`liberty` / `dark`), con mayor nivel de detalle. **Requiere conexión** y está **desactivado por defecto**, coherente con el Axioma A2 (no penalizar a quien tiene poca conectividad/hardware limitado).
- **Toggle**: ambos controles viven en el panel de opciones del mapa (`MapPage.jsx`), con estado en `MapContext` (`is3D`, `isHDMode`).

> Origen del 3D: las teselas vectoriales definidas desde el inicio del proyecto (capa `buildings` de las pmtiles) habilitan la extrusión sin recursos adicionales.

---

## 4. Características PWA (Eje 2 §4) — Trazabilidad

| Característica | Dónde se cumple | Estado |
|---------------|-----------------|--------|
| Progresiva (*progressive enhancement*) | `vite-plugin-pwa`, Service Worker (I6) | ✅ |
| Responsiva | `RNF-3.1` | ✅ |
| App-Like (sensación nativa) | `display: standalone` (`manifest.json`, `RF-5.1`) | ✅ |
| Instalable (A2HS) | `RF-5.1` | ✅ |
| Fresh (actualización silenciosa) | Ciclo de vida del Service Worker (I6) | ✅ |
| Segura (HTTPS) | `RNF-1.2` (TLS 1.3) | ✅ |
| **Linkeable (URL compartible)** | `RF-4.5` Deep Linking + Web Share API | ✅ (I5) |
| Independencia de red | Service Worker + offline-first (I6) | ✅ |
| **Notificaciones Push (Web Push API)** | — | ⏭️ **Trabajo Futuro (DT-011)** |

---

## 5. Arquitectura Offline-First (Eje 2 §5) — Trazabilidad

| Componente | Dónde se cumple | Estado |
|------------|-----------------|--------|
| Motor de almacenamiento local (IndexedDB) | I6 — cola `pending_reports` | ✅ |
| Estrategia *Store-and-Forward* (captura → IndexedDB → monitoreo → sync diferida) | I6 — `RF-5.4` Background Sync | ✅ |
| Service Workers y caché del App Shell | I6 — `RF-5.2` (Workbox, precache PMTiles) | ✅ |

---

## 6. Fuera de Alcance (Trabajo Futuro)
- **Notificaciones Web Push iniciadas por servidor** (Eje 2 §4): requiere VAPID, backend de push y gestión de suscripciones. Diferido del MVP — registrado como **DT-011**. (I6 implementó solo notificaciones **locales** de sincronización exitosa.)
- Diálogos de confirmación para acciones destructivas adicionales (más allá del bloqueo de geofencing y la confirmación de envío): ampliables según se añadan acciones de borrado en la UI.
