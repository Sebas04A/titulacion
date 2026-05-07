# 🔄 Guía de Flujo de Trabajo

Guía paso a paso de cómo trabajar día a día en este proyecto usando metodología incremental con asistencia de IA.

---

## Flujo Completo de un Incremento

```mermaid
graph TD
    START["🔵 Inicio del Incremento"] --> PREP["1. Preparación"]
    PREP --> DEV["2. Desarrollo"]
    DEV --> TEST["3. Pruebas"]
    TEST --> ERROR{"¿Errores?"}
    ERROR -->|Sí| FIX["4. Debug + Fix"]
    FIX --> TEST
    ERROR -->|No| REG["5. Registro"]
    REG --> REVIEW{"¿Tareas<br/>pendientes?"}
    REVIEW -->|Sí| DEV
    REVIEW -->|No| CLOSE["6. Cierre del Incremento"]
    CLOSE --> NEXT["🔵 Siguiente Incremento"]

    style START fill:#4299E1,color:#fff
    style CLOSE fill:#48BB78,color:#fff
    style ERROR fill:#ED8936,color:#fff
    style FIX fill:#E53E3E,color:#fff
```

---

## 1. 📋 Preparación (Antes de Programar)

### 1.1 Identificar qué toca
```
1. Abrir docs/gestion/ROADMAP.md
2. Ver cuál incremento está 🔵 (en progreso)
3. Abrir docs/gestion/incrementos/IX_NOMBRE.md
4. Leer las tareas pendientes (las que tienen [ ])
```

### 1.2 Cargar contexto (tú o la IA)
```
Siempre leer en este orden:
  1. docs/ai/CONTEXTO_GLOBAL.md           ← Estado general del proyecto
  2. docs/gestion/incrementos/IX_*.md      ← Tareas del incremento actual
  3. docs/analisis/0X_MOD*.md              ← Specs del módulo que toca
  4. docs/gestion/DECISIONES.md            ← Decisiones previas (evitar repetir)
```

### 1.3 Elegir una tarea concreta
- Elige **una sola tarea** del checklist del incremento
- Márcala como en progreso mentalmente
- No intentes hacer todo de golpe

---

## 2. 💻 Desarrollo (Escribir Código)

### 2.1 Antes de implementar
- [ ] ¿La tarea tiene dependencias en otro incremento? Verifica que estén hechas
- [ ] ¿Hay una decisión técnica que tomar? Consulta `DECISIONES.md` primero
- [ ] ¿El agente de IA tiene suficiente contexto? Usa el prompt correspondiente de `docs/ai/prompts/`

### 2.2 Dar contexto al agente de IA
Cuando inicies una sesión con un agente de IA, **siempre** incluye:

```
📎 Archivos mínimos a proveer:
  1. docs/ai/CONTEXTO_GLOBAL.md
  2. docs/ai/prompts/prompt_[modulo].md
  3. El archivo del incremento activo

📎 Si es continuación de trabajo previo, también incluir:
  4. docs/gestion/CHANGELOG.md (últimas 3 entradas)
  5. Los archivos de código ya escritos del módulo
```

### 2.3 Al desarrollar una feature
```
1. Crear rama: git checkout -b feature/I{N}-{descripcion}
2. Implementar la tarea siguiendo las specs de analisis/
3. Hacer commits frecuentes con Conventional Commits:
   feat(auth): implementar registro con BCrypt
4. No continuar a la siguiente tarea hasta probar esta
```

---

## 3. 🧪 Pruebas (Siempre, Sin Excepción)

### 3.1 Checklist de pruebas por tarea

#### Backend (FastAPI)
- [ ] **Endpoint funciona**: Probar con `curl`, Postman o la docs de Swagger (`/docs`)
- [ ] **Validación de datos**: Enviar datos inválidos y verificar que retorna 400/422
- [ ] **Autenticación**: Probar sin JWT → debe dar 401. Con JWT inválido → 401
- [ ] **Caso feliz**: Datos correctos → respuesta esperada (200/201)
- [ ] **Caso borde**: Datos límite (ej: título de 280 chars exactos, imagen de 500KB exactos)

```bash
# Ejemplo: probar endpoint de reportes
# Sin auth (debe fallar)
curl -X POST http://localhost:8000/api/reports \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Test"}' 
# Esperado: 401 Unauthorized

# Con auth + datos válidos
curl -X POST http://localhost:8000/api/reports \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Bache en la Amazonas", "category_id": 2, ...}'
# Esperado: 201 Created
```

#### Frontend (React)
- [ ] **Renderiza sin errores**: Consola del navegador limpia (0 errores)
- [ ] **Responsive**: Probar en Chrome DevTools → 360px (móvil) y 1920px (desktop)
- [ ] **Interacciones**: Clicks, submits, modales funcionan como se espera
- [ ] **Validación de formularios**: Campos obligatorios, límites de caracteres
- [ ] **Estados de carga**: Spinner/skeleton mientras carga datos
- [ ] **Estados de error**: Mensaje amigable si la API falla

#### Geoespacial (Módulos 2-4)
- [ ] **Mapa carga**: Teselas vectoriales de `quito.pmtiles` visibles, centrado en Quito (MapLibre GL JS, ver ADR-008)
- [ ] **Tema del mapa**: alternar tema light/dark del sistema cambia el `mapStyle` sin recargar
- [ ] **GPS continuo**: al abrir el mapa el marcador aparece y se actualiza en vivo; modo follow funciona como Waze
- [ ] **Geofencing**: Probar punto dentro del DMQ ✅ y fuera ❌ (client Turf + server PostGIS)
- [ ] **Clustering**: Verificar con >50 marcadores cercanos (clustering nativo de MapLibre)

#### PWA (Módulo 5)
- [ ] **Offline**: Chrome DevTools → Network → Offline → app carga
- [ ] **Instalación**: Lighthouse audit → PWA score ≥90
- [ ] **Sync**: Crear reporte offline → reconectar → se sube automáticamente

### 3.2 Cómo probar rápidamente
```bash
# Backend: ver docs interactivas
open http://localhost:8000/docs

# Frontend: modo desarrollo
pnpm dev
# Abrir Chrome DevTools (F12)
# Console: verificar 0 errores rojos
# Network: verificar que las llamadas API funcionan
# Application > Service Workers (para PWA)

# Mobile: usar Chrome DevTools Device Mode
# Toggle device toolbar (Ctrl+Shift+M)
```

---

## 4. 🐛 Debug + Fix (Cuando Algo Falla)

### 4.1 Proceso de debug
```
1. Leer el error completo (no solo la primera línea)
2. Identificar si es frontend, backend o base de datos
3. Buscar en los logs:
   - Frontend: Console del navegador
   - Backend: Terminal donde corre uvicorn
   - DB: Logs de PostgreSQL
4. ¿Es un error conocido? Buscar en DECISIONES.md
5. Reproducir el error consistentemente
6. Arreglar y volver a probar
```

### 4.2 Errores comunes por módulo

| Módulo | Error Frecuente | Solución |
|--------|----------------|----------|
| Auth | `401 Unauthorized` inesperado | Verificar JWT no expirado, header correcto |
| Mapa | PMTiles no cargan | Verificar (1) protocolo `pmtiles://` registrado con `maplibregl.addProtocol`, (2) ruta `/tiles/quito.pmtiles` accesible vía `pnpm dev`, (3) tamaño del archivo razonable (>10 MB), (4) que `mapStyle` referencia `pmtiles:///tiles/quito.pmtiles` |
| Mapa | Coordenadas invertidas | MapLibre usa `[lng, lat]` (no `[lat, lng]` como Leaflet); revisar utilidades compartidas |
| Geofencing | Falso positivo/negativo | Verificar SRID 4326, orden lat/lng correcto en Turf vs orden lng/lat en MapLibre |
| Reportes | Foto muy grande | Verificar compresión client-side antes de enviar |
| PostGIS | `unknown SRID` | Ejecutar `SELECT PostGIS_Full_Version()`, verificar extensión |
| PWA | SW no se registra | HTTPS required en producción (OK en localhost) |
| PWA | PMTiles no se precachea | Verificar `precacheAndRoute` en el SW incluye `/tiles/quito.pmtiles`; revisar tamaño y cuota de Cache Storage |

### 4.3 Cuándo pedir ayuda a la IA
Dale al agente este contexto cuando debuggues:
```
📎 Para debug, proveer al agente:
  1. El mensaje de error completo
  2. El archivo de código donde ocurre
  3. El archivo de specs del módulo (de analisis/)
  4. Lo que ya intentaste
```

---

## 5. 📝 Registro (Qué Documentar)

### 5.1 Después de cada tarea completada

| ¿Qué pasó? | ¿Dónde registrar? |
|-------------|-------------------|
| Completé una tarea del checklist | `incrementos/IX.md` → marcar `[x]` |
| Hice cambios de código | `gestion/CHANGELOG.md` → nueva entrada |
| Tomé una decisión técnica | `gestion/DECISIONES.md` → nuevo ADR |
| Descubrí un bug o limitación | Nota en el incremento correspondiente |
| Cambié de incremento | `gestion/ROADMAP.md` → actualizar estado |
| El stack o estado cambió | `ai/CONTEXTO_GLOBAL.md` → actualizar "Estado Actual" |

### 5.2 Ejemplo de registro en CHANGELOG
```markdown
## [2026-04-28] — Incremento 2: Identidad

### Añadido
- Endpoint POST /api/auth/register con validación BCrypt
- Formulario de registro en el frontend (RegisterForm.jsx)
- AuthContext para manejar estado de sesión

### Corregido
- CORS no permitía peticiones desde localhost:5173 → añadido a CORS_ORIGINS
```

### 5.3 Ejemplo de registro en DECISIONES
```markdown
## ADR-002: Usar Workbox en vez de Service Worker manual

**Fecha**: 2026-05-10
**Incremento**: I6

### Contexto
Implementar estrategias de caché manualmente en el SW es propenso a errores.

### Opciones Evaluadas
1. SW manual — más control, más complejo
2. Workbox — abstracción de Google, más simple, battle-tested

### Decisión
Workbox, porque reduce el código del SW de ~200 líneas a ~40 y tiene precaching integrado.

### Consecuencias
- Dependencia adicional (workbox-webpack-plugin)
- Menos control sobre el ciclo de vida del SW
```

### 5.4 Cuándo actualizar el contexto de IA
Actualizar `ai/CONTEXTO_GLOBAL.md` cuando:
- ✅ Se completa un incremento (cambiar "Estado Actual")
- ✅ Se agrega un paquete/dependencia nueva al stack
- ✅ Se cambia la estructura de carpetas del código
- ✅ Se toma una decisión técnica que cambia algo fundamental

---

## 6. ✅ Cierre de Incremento

### Checklist de cierre
```
- [ ] Todas las tareas del incremento marcadas [x]
- [ ] Todos los criterios de aceptación verificados
- [ ] CHANGELOG actualizado con todo lo hecho
- [ ] Decisiones técnicas registradas en DECISIONES.md
- [ ] ROADMAP.md: cambiar estado del incremento ⚪ → ✅
- [ ] ROADMAP.md: cambiar siguiente incremento a 🔵
- [ ] CONTEXTO_GLOBAL.md: actualizar "Estado Actual"
- [ ] Commit final: git commit -m "feat: completar incremento IX"
- [ ] Merge a develop: git merge feature/IX-*
```

---

## 📅 Flujo de una Sesión Típica de Trabajo

```
┌─ Inicio de sesión (15 min) ────────────────────────────┐
│  1. git pull (sincronizar cambios)                      │
│  2. Revisar ROADMAP.md → ¿qué incremento toca?         │
│  3. Abrir incremento → ¿qué tarea sigue?               │
│  4. Leer specs relevantes de analisis/                  │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─ Desarrollo (1-3 horas) ───────────────────────────────┐
│  5. Implementar UNA tarea del checklist                 │
│  6. Probar (checklist de pruebas §3)                    │
│  7. Si errores → debug (§4) → fix → volver a probar    │
│  8. Marcar [x] en el incremento                        │
│  9. git commit -m "feat(...): ..."                      │
│  10. ¿Más tareas? → volver a paso 5                    │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─ Cierre de sesión (10 min) ────────────────────────────┐
│  11. Actualizar CHANGELOG.md                            │
│  12. Si hubo decisiones → DECISIONES.md                 │
│  13. git push                                           │
│  14. Si terminó incremento → cierre (§6)                │
└─────────────────────────────────────────────────────────┘
```

---

## 🤖 Resumen: Mantener a la IA con Buen Contexto

| Momento | Archivos a darle | Por qué |
|---------|-----------------|---------|
| **Empezar módulo nuevo** | CONTEXTO_GLOBAL + prompt del módulo + incremento | Orientación completa |
| **Continuar trabajo** | CONTEXTO_GLOBAL + incremento + código existente + últimas 3 entradas CHANGELOG | Sabe dónde quedaste |
| **Debuggear error** | Error completo + archivo con error + spec del módulo | Contexto del bug |
| **Decisión técnica** | DECISIONES.md + spec relevante | Evita repetir discusiones |
| **Cambio de incremento** | CONTEXTO_GLOBAL actualizado + nuevo incremento | Borrón y cuenta nueva |
