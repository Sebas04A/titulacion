# Contexto Global del Proyecto

> **Lee este archivo primero** si eres un agente de IA trabajando en este proyecto.

## ¿Qué es este proyecto?
Una **Progressive Web App (PWA)** que permite a los ciudadanos de Quito reportar incidencias urbanas (robos, baches, eventos comunitarios, infraestructura dañada) geolocalizándolas en un mapa interactivo. Los reportes incluyen categoría, descripción, foto y ubicación exacta, validada dentro de los límites del Distrito Metropolitano de Quito (DMQ).

La app funciona **offline** (guarda reportes sin conexión y los sincroniza automáticamente), es **instalable** como app nativa y está diseñada **mobile-first** para uso en la calle.

## Stack Técnico
| Capa | Tecnología |
|------|-----------|
| Frontend | React + Vite (PWA) |
| Mapas | MapLibre GL JS + react-map-gl (render GPU/WebGL) |
| Teselas base | Protomaps PMTiles auto-hospedadas (formato MVT, archivo único) — ver ADR-008 |
| Geofencing | Turf.js client-side + PostGIS server-side (doble validación) |
| Backend | FastAPI (Python) |
| Base de datos | PostgreSQL + PostGIS |
| Storage | Supabase Storage (fotos) |
| Auth | Supabase Auth + Google OAuth 2.0 |
| Geocoding | Nominatim (OSM) |
| Entornos Python | Micromamba |
| Paquetes JS | pnpm |
| Infraestructura | Podman Compose |

## Estructura del Código Fuente
```
proyecto/
├── frontend/          # React + Vite
│   └── src/
│       ├── components/  # Map/, Report/, Auth/, UI/
│       ├── pages/
│       ├── hooks/       # useAuth, useGeolocation
│       ├── services/    # reportService, authService
│       ├── utils/       # compressImage, geofence
│       └── context/     # AuthContext, MapContext
├── backend/           # FastAPI
│   └── app/
│       ├── api/         # auth.py, reports.py, categories.py
│       ├── models/
│       ├── services/
│       ├── schemas/
│       └── middleware/
└── docs/              # Documentación (esta carpeta)
```

## Estado Actual del Desarrollo
**Estado actual**: Todos los incrementos del Roadmap han sido completados con éxito (I1 a I8).
Ver [ROADMAP.md](ROADMAP.md) para el plan completo.

## Reglas Críticas (¡NO ignorar!)
1. **Geofencing**: Todo reporte DEBE estar dentro del polígono del DMQ. Validar en client (Turf.js) Y en server (PostGIS)
2. **Foto opcional**: Se recomienda adjuntar foto, pero no bloquea el reporte.
3. **Compresión**: Fotos DEBEN comprimirse a ≤500KB antes de subir
4. **Auth**: Solo ciudadanos autenticados pueden crear reportes. Invitados solo ven
5. **LOPDP**: Consentimiento explícito, derecho al olvido
6. **JWT**: HS256, expira en 7 días, enviar como `Bearer` token

## Dónde Encontrar Más Contexto
| Necesitas... | Lee este archivo |
|-------------|-----------------|
| Visión completa | `analisis/00_VISION_GENERAL.md` |
| Stack y arquitectura | `analisis/01_ARQUITECTURA.md` |
| Esquema de DB | `analisis/02_MODELO_DATOS.md` |
| Módulo específico | `analisis/03-07_MODx_*.md` |
| Requisitos de calidad | `analisis/08_REQUISITOS_NO_FUNCIONALES.md` |
| Historias de usuario | `analisis/09_HISTORIAS_USUARIO.md` |
| Flujos de secuencia | `analisis/10_DIAGRAMAS_SECUENCIA.md` |
| Convenciones de código | `analisis/11_CONVENCIONES_DESARROLLO.md` |
