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
