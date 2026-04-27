# 📚 Documentación del Proyecto — PWA Reportes Ciudadanos Quito

## ¿Qué es esto?
Esta carpeta contiene toda la documentación del proyecto organizada en 3 áreas. Su propósito es servir como **fuente única de verdad** para el desarrollo, tanto para humanos como para agentes de IA.

> 📖 **¿Primera vez?** Lee este README y luego abre [WORKFLOW.md](./WORKFLOW.md) para el flujo de trabajo detallado paso a paso.

---

## 📂 Estructura

### `analisis/` — Especificación del Proyecto
Los 12 archivos que describen **qué** se va a construir, extraídos del análisis original (`Analisis.pdf`).

| Archivo | Contenido |
|---------|-----------|
| `00_VISION_GENERAL.md` | Contexto del proyecto, módulos, actores, stack |
| `01_ARQUITECTURA.md` | Diagrama de arquitectura, endpoints, variables de entorno |
| `02_MODELO_DATOS.md` | ER, tablas PostGIS, índices, queries espaciales |
| `03_MOD1_IDENTIDAD.md` | Auth, JWT, SSO, RBAC (RF-1.1 a RF-1.7) |
| `04_MOD2_GEOESPACIAL.md` | Mapa, GPS, geofencing, clustering (RF-2.1 a RF-2.7) |
| `05_MOD3_REPORTES.md` | CRUD reportes, fotos, validación (RF-3.1 a RF-3.6) |
| `06_MOD4_VISUALIZACION.md` | Bounding box, filtros, heatmap (RF-4.1 a RF-4.6) |
| `07_MOD5_PWA_OFFLINE.md` | Service Worker, IndexedDB, sync (RF-5.1 a RF-5.5) |
| `08_REQUISITOS_NO_FUNCIONALES.md` | Seguridad, rendimiento, usabilidad, calidad |
| `09_HISTORIAS_USUARIO.md` | 17 HUs con criterios de aceptación |
| `10_DIAGRAMAS_SECUENCIA.md` | 3 flujos en mermaid |
| `11_CONVENCIONES_DESARROLLO.md` | Carpetas, estilos, naming, commits, setup |

### `gestion/` — Seguimiento Incremental
Archivos para rastrear **cómo** se está construyendo, siguiendo metodología incremental.

| Archivo | Contenido |
|---------|-----------|
| `ROADMAP.md` | Plan de 6 incrementos con dependencias |
| `CHANGELOG.md` | Log cronológico de cambios |
| `DECISIONES.md` | ADR (Architecture Decision Records) |
| `incrementos/I1-I6` | Detalle + checklist por incremento |

### `ai/` — Contexto para IA
Archivos optimizados para que agentes de IA puedan trabajar eficientemente.

| Archivo | Contenido |
|---------|-----------|
| `CONTEXTO_GLOBAL.md` | Resumen ejecutivo — **leelo primero** |
| `prompts/prompt_*.md` | 5 prompts reutilizables (uno por módulo) |

---

## 🔄 Flujo de Trabajo (Metodología Incremental)

```mermaid
graph TD
    A["1. Leer incremento<br/>gestion/incrementos/IX.md"] --> B["2. Leer specs de analisis/<br/>(archivos referenciados)"]
    B --> C["3. Implementar tareas<br/>(marcar checkboxes ✅)"]
    C --> D["4. Verificar criterios<br/>de aceptación"]
    D --> E["5. Actualizar<br/>gestion/CHANGELOG.md"]
    E --> F["6. Registrar decisiones<br/>gestion/DECISIONES.md"]
    F --> G{"¿Todas las<br/>tareas hechas?"}
    G -->|No| C
    G -->|Sí| H["7. Marcar incremento<br/>como ✅ en ROADMAP.md"]
    H --> I["8. Siguiente<br/>incremento"]
    I --> A
```

### Paso a paso

1. **Consulta** `ROADMAP.md` para ver qué incremento toca
2. **Abre** el archivo del incremento activo (ej: `incrementos/I2_IDENTIDAD.md`)
3. **Lee** los archivos de `analisis/` referenciados en el incremento
4. **Implementa** las tareas, marcando `[x]` conforme avanzas
5. **Verifica** los criterios de aceptación del incremento
6. **Registra** en `CHANGELOG.md` lo que hiciste (fecha + descripción)
7. Si tomaste una decisión técnica importante → regístrala en `DECISIONES.md`
8. Cuando termines todas las tareas → marca el incremento como ✅ en `ROADMAP.md`

---

## 🤖 Cómo Usar con Agentes de IA

### Para dar contexto a un nuevo agente
1. Darle `docs/ai/CONTEXTO_GLOBAL.md` (siempre primero)
2. Darle el prompt del módulo correspondiente: `docs/ai/prompts/prompt_*.md`
3. El prompt ya indica qué archivos de `analisis/` debe leer

### Para continuar trabajo con un agente
1. Darle `CONTEXTO_GLOBAL.md` + el archivo del incremento activo
2. El incremento tiene los checkboxes actualizados con el progreso

### Para decisiones de diseño
- Antes de decidir → consultar `DECISIONES.md` para no repetir discusiones
- Después de decidir → registrar la nueva decisión

---

## 📋 Convenciones para Mantener esta Documentación

- **CHANGELOG**: Actualizar tras cada sesión de trabajo productiva
- **Incrementos**: Marcar `[x]` en checkboxes conforme se completan tareas
- **ROADMAP**: Actualizar el estado del incremento (⚪→🔵→✅)
- **DECISIONES**: Registrar solo decisiones que afecten arquitectura o stack
- **analisis/**: No modificar (son la especificación original)
- **ai/CONTEXTO_GLOBAL**: Actualizar el "Estado Actual del Desarrollo" al cambiar de incremento
