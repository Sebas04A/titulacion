---
description: Cómo un agente IA interactúa con el código frontend de este proyecto para mantenerlo coherente y de calidad
audience: agente IA
status: durable
---

# Guía del Agente — Frontend

> Léelo cada vez que vayas a tocar código bajo `frontend/src/` (cualquier `.jsx`, `.css`, `index.html`, `main.jsx`, `App.jsx`, etc.).
>
> Este documento solo contiene lo **práctico y recurrente**. La spec de tokens, paleta, tipografía y componentes vive en [`../analisis/13_SISTEMA_DISENO.md`](../analisis/13_SISTEMA_DISENO.md). No la dupliques aquí.

---

## 1. Lectura obligatoria por sesión

| Archivo | Para qué |
|---------|----------|
| [`../analisis/12_REQUISITOS_UI_UX.md`](../analisis/12_REQUISITOS_UI_UX.md) | 4 pilares (Empatía, Inclusión, Urgencia, Confiabilidad) y reglas globales (mobile-first, 3 taps, contraste, feedback ≥3 s) |
| [`../analisis/13_SISTEMA_DISENO.md`](../analisis/13_SISTEMA_DISENO.md) | **Fuente única** de tokens, paleta, tipografía, voz, catálogo de componentes, a11y, anti-patrones |
| [`../analisis/11_CONVENCIONES_DESARROLLO.md`](../analisis/11_CONVENCIONES_DESARROLLO.md) | Estructura de carpetas, naming, commits |
| [`../../.agent/workflows/desarrollo.md`](../../.agent/workflows/desarrollo.md) — sección "Sub-flujo UI" | Reglas no negociables y checkpoints |

Si están tibios en caché de la sesión, no los re-leas.

---

## 2. Mapa del frontend

```
frontend/src/
├── main.jsx                    # entry — importa tokens.css → reset.css → base.css → utilities.css en ese orden
├── App.jsx                     # router + providers globales
├── index.html (en frontend/)   # title, lang="es", favicon, theme-color
│
├── styles/
│   ├── tokens.css              # ⭐ ÚNICA fuente de variables CSS — todos los tokens viven aquí
│   ├── reset.css               # reset moderno
│   ├── base.css                # html/body/#root + tipografía base
│   ├── utilities.css           # .sr-only, .visually-hidden, .stack, .cluster
│   └── components/             # un .css por primitivo
│
├── components/
│   ├── UI/                     # ⭐ primitivos reutilizables (Button, Input, Toast, Modal, Sheet, ...)
│   ├── Auth/                   # composiciones específicas de auth
│   ├── Map/                    # composiciones de mapa (I3+)
│   └── Report/                 # composiciones de reporte (I4+)
│
├── pages/                      # vistas que enrutan (LoginPage, MapPage, ProfilePage...)
├── hooks/                      # useAuth, useTheme, useGeolocation...
├── services/                   # cliente Axios, llamadas API
├── context/                    # AuthContext, MapContext...
└── utils/                      # compressImage, geofence...
```

**Regla**: cada categoría tiene un destino único. Un componente UI genérico **nunca** vive en `pages/` o suelto en `components/`. Va en `components/UI/<Name>/<Name>.jsx`.

---

## 3. Decisión rápida — ¿esto requiere checkpoint?

| Acción | Checkpoint | Por qué |
|--------|:---------:|---------|
| Componer una pantalla con primitivos y tokens existentes | ❌ | Composición permitida |
| Ajustar copy dentro del tono ya definido (§10 de `13_*`) | ❌ | Dentro de la voz |
| Reutilizar un primitivo `components/UI/` | ❌ | Reuso es lo deseado |
| Arreglar bug visual sin tocar tokens | ❌ | Mantenimiento |
| Añadir un valor que NO está en `tokens.css` | ✅ | Crece el sistema; irreversible barato |
| Crear primitivo NO listado en §11 de `13_*` | ✅ | Anatomía primero, código después |
| Eliminar / mover archivos en `styles/` | ✅ | Rompe imports |
| Instalar librería UI/CSS (Tailwind, Sass, font loader, etc.) | ✅ | Dependencia nueva |
| Cambiar paleta, tipografía o voz | ✅ | Identidad — registrar ADR |
| Refactor visual amplio (varias pantallas a la vez) | ✅ | Drift de marca posible |
| Aplicar interpretación propia ante ambigüedad de spec | ✅ | Documentar la elección |

---

## 4. Patrones recurrentes — qué hacer cuándo

### Necesito un color, espacio, radio o motion
1. ¿Está en `tokens.css`? → úsalo: `color: var(--color-text)`, `padding: var(--space-4)`.
2. ¿No está? → 🛑 checkpoint con el usuario. Tras OK: añádelo en `tokens.css` (light + dark) **y** documéntalo en `13_SISTEMA_DISENO.md`.

### Necesito un componente UI
1. ¿Hay primitivo en `components/UI/`? → úsalo / extiende vía props.
2. ¿No? → revisa §11 de `13_*`. Si la anatomía está descrita, impleméntala. Si no está → 🛑 checkpoint, añade la anatomía allí, después implementa.
3. **Nunca** crees un "casi-igual" (`Button` vs `BigButton` vs `MapButton`). Extiende variantes en el primitivo.

### Necesito aplicar un estilo concreto
- Solo en `.css` con `var(--*)`. **0** estilos inline con literales (`style={{ padding: '13px' }}`).
- Inline permitido únicamente para valores **dinámicos** (transform calculado, color por categoría leído de un objeto, etc.).

### Necesito mostrar feedback al usuario
| Caso | Componente |
|------|-----------|
| Resultado puntual de una acción | `Toast` (≥3 s, RNF-3.4) |
| Estado persistente (offline, sesión expirada, geofencing fuera) | `Banner` |
| Decisión bloqueante | `Modal` |
| Lista vacía | `EmptyState` |
| Carga corta | `Spinner` inline |
| Carga con layout conocido | `Skeleton` |

### Necesito un nuevo copy
1. Lee §10 de `13_*` (voz vecinal, sin jerga, errores que orientan).
2. Si tu microcopy encaja → adelante.
3. Si necesitas un registro distinto (más jurídico, más serio) → 🛑 checkpoint.

### Necesito un icono
- Solo `lucide-react` (única librería). Tamaños 16/20/24. Color `currentColor`.
- **Siempre** con etiqueta: texto visible o `aria-label`. Decorativos: `aria-hidden="true"`.

### Necesito animar algo
- Tokens `--motion-*` y `--ease-*` de `13_* §7`. Duraciones >120 ms deben colapsar bajo `prefers-reduced-motion: reduce`.
- `framer-motion` ya está disponible para gestos / animaciones complejas (sheets, modales).

---

## 5. Reglas no negociables (resumen)

Detalle completo en [`../../.agent/workflows/desarrollo.md`](../../.agent/workflows/desarrollo.md) — sección "Sub-flujo UI". Resumen para tener a mano:

- **0 hex hardcodeados** en JSX/JS. Excepción única: colores de categoría de RF-3.2.
- **0 estilos inline literales**.
- **Reutiliza** primitivos antes de crear nuevos.
- **Iconos siempre con etiqueta**.
- **Mobile-first**: target 320–414 px. Tap targets ≥44×44 px. Cuerpo ≥16 px. Contraste ≥4.5:1.
- **Respeta `prefers-reduced-motion: reduce`**.
- **Primary nunca igual** a un color de categoría (`#E53E3E`, `#ED8936`, `#A0AEC0`, `#48BB78`, `#4299E1`, `#38B2AC`).

Anti-patrones: §14 de `13_SISTEMA_DISENO.md` (no duplicado aquí).

---

## 6. Auditoría antes de cerrar una tarea

Ejecuta desde la raíz del proyecto:

```bash
# Hex hardcodeados fuera de CSS (debe arrojar solo colores de categoría o vacío)
rg -n '#[0-9a-fA-F]{3,8}\b' frontend/src --glob '!*.css'

# Estilos inline con hex
rg -n 'style=\{\{[^}]*#' frontend/src

# Estilos inline con px literales
rg -n 'style=\{\{[^}]*px' frontend/src

# Imports de fuentes ad-hoc fuera de tokens.css/base.css
rg -n '@import.*font' frontend/src --glob '!styles/tokens.css' --glob '!styles/base.css'
```

Si alguno arroja resultados (que no sean categorías RF-3.2): arregla **antes** de marcar la tarea como hecha. Si no puedes arreglarlo: 🛑 reporta al usuario, no la cierres.

---

## 7. Checklist pre-commit

- [ ] Auditorías §6 limpias.
- [ ] `pnpm run dev` arranca sin errores ni warnings nuevos.
- [ ] Pantallas tocadas: tab-order completo, Esc cierra modales/sheets.
- [ ] Pantallas tocadas: DevTools en **320 / 414 / 1024 px** sin layout roto.
- [ ] `prefers-reduced-motion: reduce` activado en DevTools → la pantalla sigue siendo usable.
- [ ] Lighthouse Accessibility ≥95 en pantallas críticas (auth, mapa, reporte).
- [ ] Si añadiste token: está en `tokens.css` (light + dark) **y** en `13_SISTEMA_DISENO.md`.
- [ ] Si añadiste primitivo: anatomía en §11 de `13_*` **antes** del código; comentario inicial con rol/props/a11y.
- [ ] Si tomaste decisión visual no trivial: ADR nuevo en `docs/gestion/DECISIONES.md`.
- [ ] `CHANGELOG.md` actualizado.
- [ ] Conventional Commits: `feat(ui): ...`, `refactor(ui): ...`, `style(ui): ...`, `fix(ui): ...`.

---

## 8. Cuando dudes

DETENTE y pregunta al usuario. Estos casos justifican siempre el checkpoint:

- Decisión de identidad (paleta, tipografía, voz, nombre).
- Dependencia nueva.
- Eliminar un archivo "que parece no usarse" (puede ser trabajo en curso).
- Refactor de un componente ya funcional.
- Solución que diverge de la spec (aunque te parezca mejor).
- Ambigüedad real en el spec.

El costo de pausar es bajo. El costo de un cambio inadecuado en identidad o un archivo borrado por error es alto.
