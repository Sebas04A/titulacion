---
description: Flujo de trabajo autónomo para desarrollo incremental del proyecto PWA Reportes Ciudadanos Quito
---

# Workflow para IA — Con Checkpoints de Revisión Humana

> **INSTRUCCIÓN PRINCIPAL**: Sigue este flujo de principio a fin. Eres autónomo en tareas rutinarias (leer contexto, crear archivos, escribir código estándar, ejecutar pruebas, registrar cambios). Pero **DEBES pedir confirmación al usuario** en los puntos marcados como 🛑 **CHECKPOINT**. El usuario es el cerebro en decisiones que afectan calidad y arquitectura; tú eres las manos que ejecutan.

## FASE 0: Cargar Contexto (OBLIGATORIO — Hacer Siempre Primero)

// turbo
1. Leer `docs/ai/CONTEXTO_GLOBAL.md` para entender el proyecto
// turbo
2. Leer `docs/gestion/ROADMAP.md` para identificar el incremento activo (marcado con 🔵)
// turbo
3. Leer el archivo del incremento activo: `docs/gestion/incrementos/IX_NOMBRE.md`
// turbo
4. Leer `docs/gestion/CHANGELOG.md` (las últimas 5 entradas) para saber qué ya se hizo
// turbo
5. Leer `docs/gestion/DECISIONES.md` para conocer decisiones técnicas previas

Con esto ya sabes:
- Qué es el proyecto
- Qué incremento está activo
- Qué tareas están pendientes `[ ]` y cuáles hechas `[x]`
- Qué se ha hecho recientemente
- Qué decisiones técnicas están tomadas

## FASE 1: Determinar Qué Hacer

6. Del archivo del incremento activo (`IX_*.md`), localizar la **primera tarea con `[ ]`** (no completada)
6b. Leer `docs/gestion/DEUDA_TECNICA.md` y verificar si algún ítem pendiente corresponde a este incremento. Si hay uno, implementarlo como parte de las tareas del incremento.
7. Leer el archivo de especificación correspondiente de `docs/analisis/`:
   - Incremento I1 → `analisis/01_ARQUITECTURA.md` + `analisis/11_CONVENCIONES_DESARROLLO.md`
   - Incremento I2 → `analisis/03_MOD1_IDENTIDAD.md`
   - Incremento I3 → `analisis/04_MOD2_GEOESPACIAL.md`
   - Incremento I4 → `analisis/05_MOD3_REPORTES.md`
   - Incremento I5 → `analisis/06_MOD4_VISUALIZACION.md`
   - Incremento I6 → `analisis/07_MOD5_PWA_OFFLINE.md`
   - Incremento I7 → `analisis/14_MOD6_GEOCOLABORACION.md`
   - Incremento I8 → `analisis/15_MOD7_GAMIFICACION.md`
8. Si la tarea implica base de datos → leer también `analisis/02_MODELO_DATOS.md`
9. Si la tarea implica un flujo complejo → leer `analisis/10_DIAGRAMAS_SECUENCIA.md`
// turbo
10. Leer `analisis/11_CONVENCIONES_DESARROLLO.md` para respetar naming, estilos y estructura de carpetas

## FASE 2: Explorar Estado Actual del Código

// turbo
11. Listar la estructura actual del proyecto: `ls -la` en la raíz, `frontend/` y `backend/`
12. Si hay archivos relevantes al módulo que vas a tocar, léelos para entender qué ya existe
13. Verificar que el entorno funciona:
    - Frontend: `cd frontend && pnpm dev` (verificar que compila)
    - Backend: `micromamba activate reportes-quito && cd backend && uvicorn app.main:app --reload` (verificar que arranca)
    - Infra (BD): `cd infrastructure && podman-compose up -d` si el contenedor `reportes_quito_db` no está corriendo
    - Si alguno falla, arréglalo primero

## FASE 3: Implementar

14. Implementar la tarea siguiendo estrictamente:
    - La especificación del archivo de `analisis/` correspondiente
    - Las convenciones de `analisis/11_CONVENCIONES_DESARROLLO.md`
    - Las decisiones previas de `gestion/DECISIONES.md`

### 🛑 CHECKPOINT: Antes de implementar, pedir confirmación SI:
- Vas a **instalar una dependencia nueva** no mencionada en las specs
- Vas a **cambiar la estructura de carpetas** respecto a lo definido en convenciones
- Vas a **modificar el esquema de BD** (crear tabla, alterar columna, nueva migración)
- Hay **ambigüedad en la spec** y elegiste una interpretación sobre otra
- Vas a **refactorizar código existente** de un módulo que ya estaba funcional
- Vas a implementar algo de manera **diferente a lo que dice la spec** (aunque creas que es mejor)

### ✅ NO pedir confirmación para:
- Crear archivos nuevos según la estructura de carpetas definida
- Instalar dependencias ya mencionadas en las specs (MapLibre GL JS, react-map-gl, Turf.js, axios, etc.) con `pnpm add` en frontend o `micromamba install` / `pip` en backend
- Escribir código que sigue directamente la especificación
- Arreglar errores de compilación o linting
- Tareas rutinarias de configuración (ESLint, .env, gitignore)

### Reglas de implementación:
- **Un archivo a la vez**: No crear todos los archivos de golpe. Crea uno, verifica, continúa
- **Seguir la estructura de carpetas** definida en `11_CONVENCIONES_DESARROLLO.md`:
  ```
  frontend/src/components/{Map,Report,Auth,UI}/
  frontend/src/pages/
  frontend/src/hooks/
  frontend/src/services/
  frontend/src/utils/
  backend/app/api/
  backend/app/models/
  backend/app/services/
  backend/app/schemas/
  ```
- **Naming**: PascalCase para componentes React, snake_case para Python, camelCase para hooks/services JS
- **Commits**: Usar Conventional Commits: `feat(modulo): descripción`

### Sub-flujo UI (solo si la tarea toca frontend visual)

**Lee primero** (en este orden, una vez por sesión):
1. `docs/analisis/12_REQUISITOS_UI_UX.md` — los 4 pilares + reglas globales (mobile-first, 3 taps, contraste, feedback)
2. `docs/analisis/13_SISTEMA_DISENO.md` — tokens, paletas, tipografía, voz, catálogo de componentes, a11y, anti-patrones
3. `docs/ai/AGENTE_FRONTEND.md` — guía operativa: mapa de archivos, decisión rápida de checkpoints, patrones recurrentes, comandos de auditoría, checklist pre-commit
4. `docs/analisis/16_USABILIDAD_CARTOGRAFICA.md` — solo si la tarea toca el **mapa o interacción cartográfica** (Eje 2): heurísticas de usabilidad de mapas web (Marques), DCU y trazabilidad PWA/offline. Es marco teórico transversal, no spec de un módulo.

**Reglas no negociables**:
- **0 hex hardcodeados** en JSX/JS — todo `var(--color-*)`. Excepción única: colores de categoría de RF-3.2.
- **0 estilos inline con literales** (`style={{ background: '#...' }}`, `padding: '13px'`). Permitido solo para valores **dinámicos** calculados en runtime.
- **Reutiliza primitivos** de `frontend/src/components/UI/` antes de crear uno nuevo.
- **Iconos siempre con etiqueta** (texto visible o `aria-label`). Decorativos: `aria-hidden="true"`.
- **Mobile-first**: target 320–414 px. Áreas táctiles ≥ 44×44 px. Cuerpo ≥ 16 px. Contraste ≥ 4.5:1 (RNF-3.2).
- **Respeta `prefers-reduced-motion: reduce`** en cualquier animación > 120 ms.
- **Copy** en tono vecinal/cercano (ver §10 de `13_SISTEMA_DISENO.md`). Sin jerga técnica.

### 🛑 CHECKPOINT UI: Pedir confirmación SI:
- Vas a **añadir un token nuevo** (color, spacing, radio, motion) que no existe en `tokens.css` → presenta el caso, registra en `tokens.css` Y en `13_SISTEMA_DISENO.md` solo tras aprobación.
- Vas a **crear un componente UI nuevo** que no figura en §11 del sistema de diseño → añade su anatomía allí ANTES de codificar.
- Vas a **eliminar o reorganizar archivos de `styles/`** (`index.css`, `auth.css`, `global.css`).
- Vas a **introducir una librería de UI/CSS** (Tailwind, Sass, design system externo, font loader nuevo).

### Pruebas adicionales para UI (suman a las de FASE 4)
- DevTools en **320 px / 414 px / 1024 px**.
- Tab-order completo con teclado; **Esc** cierra modales/sheets; **Enter/Space** activa controles.
- `prefers-reduced-motion: reduce` activado → la pantalla sigue siendo usable.
- Lighthouse Accessibility ≥ 95 en pantallas con flujo crítico (auth, reporte, mapa).

## FASE 4: Probar (OBLIGATORIO — No Saltar Nunca)

15. Ejecutar pruebas según el tipo de código modificado:

### Si tocaste Backend:
```bash
# Activar entorno y verificar que arranca sin errores
micromamba activate reportes-quito
cd backend && uvicorn app.main:app --reload

# Probar endpoints con curl (ajustar datos según el endpoint)
# Caso feliz (datos válidos)
curl -X POST http://localhost:8000/api/{endpoint} \
  -H "Content-Type: application/json" \
  -d '{datos_validos}'

# Caso de error (datos inválidos — debe retornar 400/422)
curl -X POST http://localhost:8000/api/{endpoint} \
  -H "Content-Type: application/json" \
  -d '{datos_invalidos}'

# Si requiere auth — probar sin token (debe dar 401)
curl -X POST http://localhost:8000/api/{endpoint_protegido}
```

### Si tocaste Frontend:
```bash
# Verificar que compila sin errores
cd frontend && pnpm dev

# Verificar que no hay errores en la consola del navegador
# Abrir http://localhost:5173 y revisar la consola
```

### Si tocaste Base de Datos:
```bash
# La BD corre en el contenedor Podman `reportes_quito_db` (ver infrastructure/docker-compose.yml)

# Si creaste/modificaste una migración: aplicarla con Alembic
# ⚠️ El binario `alembic` del entorno tiene el SHEBANG ROTO (apunta a una ruta de
#    Python que ya no existe). NO uses `alembic` directo: invócalo como módulo:
#       micromamba run -n reportes-quito python -m alembic upgrade head
#    (igual para `current`, `heads`, `downgrade`, `revision`, etc.)
cd backend && micromamba run -n reportes-quito python -m alembic upgrade head

# Verificar que las tablas existen
podman exec -it reportes_quito_db psql -U dev_user -d reportes_quito -c "\dt"

# Verificar extensión PostGIS
podman exec -it reportes_quito_db psql -U dev_user -d reportes_quito -c "SELECT PostGIS_Full_Version();"

# Verificar que las consultas espaciales funcionan
podman exec -it reportes_quito_db psql -U dev_user -d reportes_quito -c "SELECT ST_AsText(ST_MakePoint(-78.4678, -0.1807));"
```

### Si tocaste Geofencing:
- Probar con coordenadas DENTRO de Quito: lat=-0.1807, lng=-78.4678 → debe aceptar
- Probar con coordenadas FUERA de Quito: lat=0.0, lng=0.0 → debe rechazar

### Si tocaste PWA/Offline:
```bash
# Verificar Lighthouse PWA score
# En Chrome DevTools > Lighthouse > Progressive Web App
# Score debe ser ≥90
```

16. **Si alguna prueba falla**: Arreglar el error ANTES de continuar. No dejar pruebas rotas.

### 🛑 CHECKPOINT: Después de probar, pedir confirmación al usuario SI:
- Alguna prueba deja dudas sobre si el comportamiento es correcto
- No puedes probar algo porque depende de un servicio externo (Google OAuth, Supabase, Nominatim)
- La funcionalidad involucra **UI** y el usuario debería verla visualmente
- Es un flujo **crítico** (autenticación, geofencing, sincronización offline)
- Hay un **edge case** no cubierto por la spec y decidiste ignorarlo o manejarlo de cierta forma

Al pedir confirmación, presenta:
1. Qué probaste (comandos exactos y resultados)
2. Qué NO pudiste probar y por qué
3. Tu evaluación: ¿es suficiente o falta algo?
4. Si hay edge cases que manejaste con tu criterio, explícalos

### ✅ NO pedir confirmación si:
- Las pruebas pasaron limpiamente y el resultado coincide con la spec
- Es código de configuración (CORS, env vars, rutas de archivos)
- El fix fue un error de sintaxis o import

## FASE 5: Registrar (OBLIGATORIO — Hacer Después de Cada Tarea)

17. **Marcar tarea completada** en el archivo del incremento:
    - Abrir `docs/gestion/incrementos/IX_*.md`
    - Cambiar `[ ]` → `[x]` en la tarea que acabas de completar

18. **Actualizar CHANGELOG** en `docs/gestion/CHANGELOG.md`:
    ```markdown
    ## [YYYY-MM-DD] — Incremento X: Título

    ### Añadido
    - Descripción concreta de lo que se creó (mencionar archivos)

    ### Cambiado
    - Si se modificó algo existente

    ### Corregido
    - Si se arregló algún bug
    ```

### 🛑 CHECKPOINT: Decisiones técnicas
19. **Si necesitas tomar una decisión técnica**, ANTES de implementarla, pregunta al usuario:
    - Presenta las opciones con pros y contras
    - Da tu recomendación pero deja que el usuario decida
    - Solo después de la aprobación: implementar y registrar en `docs/gestion/DECISIONES.md`

    ```markdown
    ## ADR-XXX: Título

    **Fecha**: YYYY-MM-DD
    **Incremento**: IX

    ### Contexto
    Por qué surgió la decisión

    ### Decisión
    Qué se eligió y por qué (aprobado por el usuario)

    ### Consecuencias
    Trade-offs aceptados
    ```

20. **Si la tarea era la última del incremento** → proceder con el cierre:
    - Abrir `docs/gestion/ROADMAP.md`
    - Cambiar el incremento completado de 🔵 a ✅
    - Cambiar el siguiente incremento de ⚪ a 🔵
    - Actualizar `docs/ai/CONTEXTO_GLOBAL.md`: cambiar "Incremento activo" al nuevo

## FASE 6: Continuar o Reportar

21. **Si hay más tareas `[ ]` en el incremento actual** → volver a FASE 1 paso 6
22. **Si encontraste un bloqueo real** (falta información, ambigüedad en specs, dependencia externa) → preguntar al usuario especificando exactamente qué necesitas

### 🛑 CHECKPOINT: Cierre de incremento
23. **Antes de cerrar un incremento**, presentar al usuario:
    - Resumen de TODO lo implementado
    - Lista de archivos creados/modificados
    - Pruebas ejecutadas y sus resultados
    - Decisiones tomadas durante el incremento
    - Cualquier deuda técnica o cosa que se dejó pendiente
    - **Pedir confirmación explícita** para marcar el incremento como ✅
    - Solo después de aprobación → actualizar ROADMAP y CONTEXTO_GLOBAL

---

## RESUMEN DE CHECKPOINTS 🛑

| Momento | Pedir Confirmación | Ser Autónomo |
|---------|--------------------|--------------|
| **Antes de implementar** | Dependencia nueva, cambio de BD, refactor, ambigüedad | Crear archivos según spec, instalar deps listadas |
| **UI: token o componente nuevo** | Añadir color/spacing/radio/motion fuera de `tokens.css`; crear componente UI no catalogado | Reutilizar primitivos existentes y tokens ya definidos |
| **Después de probar** | UI visual, flujos críticos, servicios externos, edge cases | Tests que pasan limpio y coinciden con spec |
| **Decisiones técnicas** | SIEMPRE presentar opciones al usuario | — |
| **Cierre de incremento** | SIEMPRE pedir confirmación final | — |

---

## REGLAS GENERALES (Seguir Siempre)

### ✅ HACER
- Leer specs ANTES de codificar, nunca improvisar
- Probar CADA cambio antes de pasar al siguiente
- Registrar TODO en CHANGELOG, incrementos y DECISIONES
- Seguir las convenciones de naming y estructura de carpetas
- Usar Conventional Commits en los mensajes
- Respetar las reglas críticas de `CONTEXTO_GLOBAL.md`
- **Pedir confirmación en los 🛑 CHECKPOINTS**
- **Presentar opciones con pros/contras en decisiones técnicas**

### ❌ NO HACER
- No implementar features de incrementos futuros
- No cambiar el stack tecnológico sin aprobación del usuario
- No saltar pruebas por "parecer obvio"
- No crear archivos fuera de la estructura definida
- No dejar `console.log` o `print()` de debug en el código final
- No modificar los archivos de `docs/analisis/` (son la especificación original)
- No hacer commits gigantes — un commit por tarea lógica
- **No tomar decisiones de arquitectura sin consultar al usuario**
- **No asumir que una prueba es suficiente — si hay duda, preguntar**

### 🔴 REGLAS CRÍTICAS DEL PROYECTO
1. **Geofencing**: Todo reporte DEBE validarse en client (Turf.js) Y server (PostGIS)
2. **Foto opcional**: Se recomienda adjuntar foto, pero NO bloquea el reporte (ADR-012). No añadir validaciones que rechacen reportes sin foto.
3. **Compresión**: Si hay foto, comprimir a ≤500KB antes de subir
4. **Auth**: Solo ciudadanos autenticados crean reportes
5. **LOPDP**: Consentimiento explícito, derecho al olvido
6. **JWT**: HS256, expira 7 días, header `Authorization: Bearer`

---

## REFERENCIA RÁPIDA DE ARCHIVOS

```
LEER PRIMERO:
  docs/ai/CONTEXTO_GLOBAL.md          → Qué es el proyecto
  docs/gestion/ROADMAP.md             → Qué incremento está activo
  docs/gestion/incrementos/IX_*.md    → Qué tareas hacer

LEER SEGÚN NECESIDAD:
  docs/analisis/0X_MOD*.md            → Specs del módulo
  docs/analisis/02_MODELO_DATOS.md    → Si tocas DB
  docs/analisis/10_DIAGRAMAS_*.md     → Si necesitas flujos
  docs/analisis/11_CONVENCIONES_*.md  → Naming y estructura
  docs/analisis/12_REQUISITOS_UI_UX.md → Si tocas UI: 4 pilares + reglas globales
  docs/analisis/13_SISTEMA_DISENO.md  → Si tocas UI: tokens, componentes, voz, a11y
  docs/ai/AGENTE_FRONTEND.md          → Si tocas UI: guía operativa (patrones, auditoría, checklist)
  docs/analisis/16_USABILIDAD_CARTOGRAFICA.md → Si tocas mapa/interacción cartográfica: heurísticas de usabilidad de mapas (Eje 2, marco teórico)
  docs/gestion/DEUDA_TECNICA.md       → Siempre al inicio de un incremento: ítems diferidos que puede tocar este incremento

ACTUALIZAR DESPUÉS DE TRABAJAR:
  docs/gestion/incrementos/IX_*.md    → Marcar [x] tareas
  docs/gestion/CHANGELOG.md           → Log de cambios
  docs/gestion/DECISIONES.md          → Si hubo decisiones
  docs/gestion/ROADMAP.md             → Si cerró incremento
  docs/ai/CONTEXTO_GLOBAL.md          → Si cambió el estado
  docs/gestion/DEUDA_TECNICA.md       → Si se resolvió un ítem (mover a "Resueltos") o se añadió uno nuevo
```
