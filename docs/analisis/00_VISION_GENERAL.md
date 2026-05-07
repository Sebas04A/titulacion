# Visión General del Proyecto

## Nombre
**PWA de Reportes Ciudadanos para el Distrito Metropolitano de Quito (DMQ)**

## Contexto de la Tesis
Sistema web progresivo (PWA) que permite a los ciudadanos de Quito reportar incidencias urbanas (robos, baches, eventos comunitarios, infraestructura dañada) geolocalizándolas en un mapa interactivo. El objetivo principal es promover la participación ciudadana activa mediante una herramienta accesible, rápida y funcional incluso sin conexión a internet.

## Problema que Resuelve
Quito carece de una plataforma unificada y accesible donde los ciudadanos puedan reportar y visualizar incidencias urbanas en tiempo real. Las denuncias actuales se dispersan en redes sociales, llamadas telefónicas y formularios gubernamentales desconectados entre sí.

## Los 5 Módulos del Sistema

| # | Módulo | Descripción |
|---|--------|-------------|
| 1 | **Identidad y Acceso** | Registro, login (tradicional + Google SSO), JWT, RBAC, perfil de usuario |
| 2 | **Core Geoespacial** | Mapa interactivo con teselas vectoriales (MapLibre GL JS + Protomaps PMTiles), GPS, geofencing DMQ, geocodificación inversa, clustering |
| 3 | **Reportes Ciudadanos** | Formulario de incidencias, captura de foto, validación espacial, ciclo de vida del reporte |
| 4 | **Visualización de Datos** | Carga por bounding box, filtros multicriterio, heatmap, detalle expandido, dashboard personal |
| 5 | **PWA y Resiliencia** | manifest.json, Service Worker, IndexedDB, Background Sync, optimización adaptativa |

## Alcance
- **Geográfico**: Solo el Distrito Metropolitano de Quito (DMQ) — validado por geofencing
- **Tipo de producto**: MVP funcional como trabajo de tesis
- **Plataforma**: PWA mobile-first, instalable sin tiendas de apps
- **Usuarios objetivo**: Ciudadanos de Quito con smartphone y navegador moderno

## Actores del Sistema

| Actor | Permisos |
|-------|----------|
| **Invitado** (no logueado) | Ver mapa, filtrar categorías, ver detalle de reportes |
| **Ciudadano** (autenticado) | Todo lo anterior + crear reportes, subir fotos, ver perfil/historial |

## Stack Tecnológico (Resumen)
- **Frontend**: React + Vite (PWA) + MapLibre GL JS (teselas vectoriales)
- **Teselas base**: Protomaps PMTiles auto-hospedadas (formato MVT)
- **Backend**: FastAPI (Python)
- **Base de datos**: PostgreSQL + PostGIS
- **Almacenamiento**: Supabase Storage (fotos)
- **Autenticación**: Supabase Auth + Google OAuth 2.0

> Para detalles técnicos completos, ver [01_ARQUITECTURA.md](01_ARQUITECTURA.md).

## Legislación Aplicable
- **LOPDP** (Ley Orgánica de Protección de Datos Personales de Ecuador): Consentimiento explícito, derecho al olvido, tratamiento confidencial de datos personales.
