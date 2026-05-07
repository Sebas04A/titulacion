# Módulo 5: Comportamiento PWA y Experiencia Offline

## Alcance
Garantiza que la aplicación sea instalable, rápida y funcional incluso en condiciones de red limitadas o nulas. Es el elemento diferenciador de la arquitectura técnica de la tesis.

---

## RF-5.1: Instalabilidad y Manifiesto de Aplicación Web

### Especificación Técnica

Archivo `manifest.json`:
```json
{
  "name": "Reportes Ciudadanos Quito",
  "short_name": "Reportes UIO",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2B6CB0",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

### Criterio de Aceptación
- Navegador muestra banner "Instalar aplicación" (A2HS) tras criterios de compromiso
- App instalada tiene icono propio en cajón de aplicaciones
- Se abre sin barra de navegador (modo `standalone`)

---

## RF-5.2: Service Worker y Caché Crítica

### Estrategias de Caché

| Tipo de recurso | Estrategia | Descripción |
|-----------------|-----------|-------------|
| **PMTiles del DMQ** (`quito.pmtiles`) | **Precache (install event)** | El archivo único de teselas vectoriales se descarga íntegro al instalar la PWA con `precacheAndRoute` de Workbox. Reemplaza la necesidad de cachear miles de teselas raster bajo demanda. |
| HTML, CSS, JS, íconos | **Cache First** | Siempre desde caché, actualizar en background |
| Reportes y datos del mapa | **Stale-while-revalidate** | Mostrar datos antiguos mientras se descargan nuevos |
| Fotos de reportes | **Network First** | Intentar red primero, fallback a caché |

### Post-condición
- **App Shell** carga en **<2 segundos** incluso en conexiones 3G
- El Service Worker debe registrarse en el archivo principal de la PWA

---

## RF-5.3: Soporte para Visualización Offline (Modo Consulta)

### Especificación Técnica
- Usar **IndexedDB** para almacenar los últimos **50-100 reportes** consultados
- Detectar estado de conexión: `navigator.onLine`
- Indicador visual discreto: `"Modo fuera de línea — Mostrando datos guardados"`

### Comportamiento
- El mapa muestra reportes de IndexedDB cuando no hay red.
- **El archivo PMTiles del DMQ se precachea íntegro en el evento `install` del Service Worker**, garantizando renderizado offline completo del mapa base sin descargas adicionales (ver ADR-008). Esto es funcionalmente superior al esquema raster, donde habría que cachear cientos de imágenes z/x/y bajo demanda.
- Las interacciones de lectura (pan, zoom, filtros, detalle) funcionan sin conexión.

---

## RF-5.4: Registro Offline y Background Sync

### Proceso de Sincronización

```mermaid
sequenceDiagram
    participant U as Usuario
    participant PWA as PWA
    participant IDB as IndexedDB
    participant SW as Service Worker
    participant API as FastAPI

    U->>PWA: Completa formulario de reporte
    PWA->>PWA: Detecta falta de red
    PWA->>IDB: Guarda JSON + imagen (Base64)
    PWA->>U: "Guardado localmente. Pendiente de conexión" (ámbar)
    Note over SW: Espera evento 'sync' o navigator.onLine
    SW->>IDB: Lee reportes pendientes
    SW->>API: Envía reporte al servidor
    API-->>SW: 201 Created
    SW->>IDB: Vacía cola local
    SW->>U: Notificación local: "Reporte subido exitosamente"
```

### Criterio de Aceptación
- El usuario recibe **notificación local** cuando el reporte pendiente se suba exitosamente
- La UI muestra indicador ámbar: `"Guardado localmente. Pendiente de conexión"`

---

## RF-5.5: Optimización Adaptativa de Recursos

### Reglas de Negocio

| Condición de red | Comportamiento |
|------------------|---------------|
| Conexión lenta (API Network Information) | No cargar imágenes automáticamente, solo descripción |
| Sin conexión | Mostrar datos de IndexedDB + indicador offline |
| Conexión normal | Carga completa con imágenes |

### Prioridad de Carga (sin importar red)
1. **PMTiles del DMQ** (`quito.pmtiles`, ~30–40 MB) — precacheado en `install` para que el mapa base esté disponible incluso en la primera apertura offline tras instalar la PWA.
2. Polígono GeoJSON del DMQ (geofencing debe funcionar localmente)
3. App Shell (HTML, CSS, JS) y bundle de MapLibre GL JS
4. Datos de reportes
5. Imágenes de reportes

---

## Historias de Usuario Relacionadas
- **HU-15**: Instalación de PWA (Add to Home Screen)
- **HU-16**: Guardado de Reporte Offline
- **HU-17**: Background Sync (Sincronización Automática)
