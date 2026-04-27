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

