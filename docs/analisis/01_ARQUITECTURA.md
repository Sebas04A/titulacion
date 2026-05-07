# Arquitectura del Sistema

## Stack Tecnológico

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| **Frontend** | React + Vite | SPA rápida, HMR, tree-shaking, soporte PWA nativo |
| **Mapas** | MapLibre GL JS + react-map-gl | Render GPU/WebGL, teselas vectoriales, clustering nativo, heatmap nativo, estilos JSON intercambiables (light/dark). FOSS al 100% (ADR-008) |
| **Teselas base** | Protomaps PMTiles (MVT) | Archivo único auto-hospedado (~30–40 MB recortado al DMQ); precache trivial en SW; sin dependencia de CDNs externos (LOPDP) |
| **Geofencing** | Turf.js | Point-in-Polygon client-side sin dependencia de servidor |
| **Backend** | FastAPI (Python) | Async, auto-documentación OpenAPI, rapidez de desarrollo |
| **Base de datos** | PostgreSQL + PostGIS | Consultas espaciales nativas (`ST_MakeEnvelope`, `ST_Contains`) |
| **Almacenamiento** | Supabase Storage | Bucket para fotos, URLs públicas, SDK integrado |
| **Autenticación** | Supabase Auth | Google OAuth 2.0, JWT, gestión de usuarios out-of-the-box |
| **Geocodificación** | Nominatim (OSM) | Gratuito, sin API key, geocodificación inversa |

## Diagrama de Arquitectura

```mermaid
graph TB
    subgraph Cliente["PWA (React + Vite)"]
        UI["UI Components"]
        SW["Service Worker"]
        IDB["IndexedDB"]
        ML["MapLibre GL JS"]
        TF["Turf.js"]
        PMT["Protomaps PMTiles<br/>(estático, auto-hospedado)"]
    end

    subgraph Servidor["Backend (FastAPI)"]
        API["API REST"]
        AUTH["Auth Middleware"]
        VAL["Validación Espacial"]
    end

    subgraph Datos["Persistencia"]
        PG["PostgreSQL + PostGIS"]
        SB_S["Supabase Storage"]
        SB_A["Supabase Auth"]
    end

    subgraph Externos["Servicios Externos"]
        NOM["Nominatim API"]
        GOO["Google OAuth 2.0"]
    end

    UI --> ML
    ML --> PMT
    SW --> PMT
    UI --> SW
    SW --> IDB
    UI --> API
    API --> AUTH
    AUTH --> SB_A
    API --> VAL
    VAL --> PG
    API --> SB_S
    UI --> NOM
    SB_A --> GOO
```

## Flujo de Datos General

1. **PWA** renderiza el mapa con **MapLibre GL JS** consumiendo teselas vectoriales (MVT) desde un archivo `quito.pmtiles` auto-hospedado en el propio dominio. El render se ejecuta en GPU vía WebGL.
2. El Service Worker precachea `quito.pmtiles` íntegro en el evento `install`, garantizando funcionamiento offline del mapa base sin descargas adicionales (ver RF-5.2).
3. Usuario interactúa → coordenadas validadas con **Turf.js** (geofencing client-side)
4. Reporte enviado a **FastAPI** con JWT en header `Authorization: Bearer <token>`
5. FastAPI valida nuevamente geofencing con **PostGIS** (`ST_Contains`)
6. Foto subida a **Supabase Storage**, URL almacenada en PostgreSQL
7. Consultas espaciales (`ST_MakeEnvelope`) devuelven reportes por bounding box

## Comunicación Frontend ↔ Backend

| Endpoint patrón | Método | Descripción |
|-----------------|--------|-------------|
| `/api/auth/register` | POST | Registro tradicional |
| `/api/auth/login` | POST | Login, retorna JWT |
| `/api/auth/google` | POST |Callback Google SSO |
| `/api/reports` | GET | Reportes por bounding box (query params) |
| `/api/reports` | POST | Crear reporte (auth required) |
| `/api/reports/{id}` | GET | Detalle de un reporte |
| `/api/reports/mine` | GET | Reportes del usuario autenticado |
| `/api/categories` | GET | Lista de categorías |

## Variables de Entorno Requeridas

```env
# Backend
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUz...
JWT_SECRET=clave-secreta-256-bits
JWT_EXPIRATION_DAYS=7
CORS_ORIGINS=http://localhost:5173

# Frontend
VITE_API_URL=http://localhost:8000/api
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUz...
VITE_MAP_CENTER_LAT=-0.1807
VITE_MAP_CENTER_LNG=-78.4678
```

## Estrategia de Despliegue (MVP)

- **Frontend**: Vercel o Netlify (build estático de Vite)
- **Backend**: Railway o Render (contenedor FastAPI)
- **Database**: Supabase (PostgreSQL + PostGIS incluido)
- **Storage**: Supabase Storage (mismo proyecto)
