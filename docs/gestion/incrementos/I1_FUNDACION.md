# Incremento 1: Fundación

## Objetivo
Establecer la base técnica del proyecto: estructura de carpetas, configuración de tools, base de datos con PostGIS, y proyecto corriendo en local (frontend + backend) sin funcionalidad de negocio.

## Dependencias
- Ninguna (es el primer incremento)

## Tareas Técnicas

### Frontend
- [x] Inicializar proyecto React + Vite con `npx create-vite`
- [x] Configurar estructura de carpetas (`components/`, `pages/`, `hooks/`, `services/`, `utils/`, `context/`)
- [x] Instalar dependencias base: `react-router-dom`, `leaflet`, `axios` (via pnpm) — _nota: la dependencia `leaflet` queda obsoleta tras ADR-008 y será reemplazada por `maplibre-gl` + `react-map-gl` + `pmtiles` + `protomaps-themes-base` en I3._
- [x] Configurar `.env.example` con variables mínimas
- [x] Crear página placeholder (App Shell básico)
- [x] Verificar que `pnpm run dev` funcione

### Backend
- [x] Inicializar proyecto FastAPI con estructura modular
- [x] Configurar estructura de carpetas (`api/`, `models/`, `services/`, `schemas/`, `middleware/`, `utils/`)
- [x] Instalar dependencias (via micromamba + pip): `fastapi`, `uvicorn`, `sqlalchemy`, `psycopg2`, `geoalchemy2`, `python-jose`, `passlib`
- [x] Configurar `config.py` con Pydantic Settings
- [x] Configurar CORS middleware
- [x] Crear endpoint de health check: `GET /api/health`
- [x] Verificar que `uvicorn` corra sin errores

### Base de Datos
- [x] Configurar PostgreSQL con extensión PostGIS
- [x] Crear esquema inicial con tablas: `users`, `categories`, `reports`
- [x] Definir columna geoespacial `GEOMETRY(POINT, 4326)` en `reports`
- [x] Crear índice espacial GIST
- [x] Poblar tabla `categories` con datos semilla (6 categorías)
- [x] Configurar Alembic para migraciones

### Configuración General
- [x] Crear `.gitignore` (node_modules, venv, .env, __pycache__)
- [x] Inicializar repositorio Git
- [ ] Primer commit con estructura base completa

## Criterios de Aceptación
- [x] `pnpm run dev` levanta el frontend en `localhost:5173`
- [x] `uvicorn` levanta el backend en `localhost:8000`
- [x] `GET /api/health` retorna `200 OK`
- [x] PostGIS está habilitado (`SELECT PostGIS_Version()` funciona)
- [x] Las 3 tablas existen con sus columnas correctas

## Notas de Implementación
- No implementar lógica de negocio en este incremento
- Enfocarse en que todo compile y corra sin errores
- Verificar conectividad frontend → backend (CORS)
