# Changelog

Todos los cambios notables del proyecto se documentan aquí.
Formato basado en [Keep a Changelog](https://keepachangelog.com/).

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

### Cambiado
- Setup local migrado de venv→Micromamba, npm→pnpm, PostgreSQL nativo→Podman Compose
- `11_CONVENCIONES_DESARROLLO.md`: Instrucciones de setup actualizadas

### Corregido
- Bug en `config.py`: `CORS_ORIGINS` de `list[str]` a `str` para compatibilidad con `.env`

---

## [2026-04-27] — Setup Inicial: Documentación

### Añadido
- Estructura de documentación completa en `docs/`
- 12 archivos de análisis en `docs/analisis/`
- Sistema de gestión incremental en `docs/gestion/`
- Contexto y prompts para IA en `docs/ai/`

---

<!--
PLANTILLA PARA NUEVAS ENTRADAS:

## [YYYY-MM-DD] — Incremento X: Título

### Añadido
- Nuevas funcionalidades o archivos creados

### Cambiado
- Modificaciones a funcionalidades existentes

### Corregido
- Bugs o issues arreglados

### Eliminado
- Funcionalidades o archivos removidos

### Notas
- Observaciones importantes o contexto adicional
-->
