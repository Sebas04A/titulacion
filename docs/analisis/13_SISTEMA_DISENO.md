# Sistema de Diseño — Coherencia Visual y de Marca

> **Para la IA**: Este archivo es la **fuente única de verdad** para todo lo visual y de interacción del frontend. Cuando vayas a estilar, componer o refactorizar UI, **siempre** valida contra este documento. Si necesitas un valor (color, espacio, radio, animación) que no esté aquí: detente, pregunta al usuario, y registra la nueva decisión aquí mismo. **Nunca** inventes tokens al vuelo dentro de un componente.
>
> Este archivo complementa `12_REQUISITOS_UI_UX.md` (qué debe transmitir la UI) traduciéndolo en **valores concretos** que se puedan codificar.

---

## 1. Esencia (vínculo con los 4 pilares)

La interfaz vive bajo cuatro valores definidos en `12_REQUISITOS_UI_UX.md` §1:

| Pilar | Traducción visual / interactiva |
|-------|---------------------------------|
| **Empatía y Comunidad** | Lenguaje cálido en copy, fotografías reales en empty states, microcopys de aliento ("Gracias por tu aporte"), tono de "vecino que ayuda". |
| **Inclusión Total** | Tipografía legible 16px+, contraste AA (4.5:1) sin negociación, iconos siempre con texto, lenguaje sin tecnicismos. |
| **Urgencia / Street-Ready** | Áreas táctiles ≥44×44 px, CTA principal siempre alcanzable con pulgar, pocos pasos, feedback inmediato. |
| **Confiabilidad y Claridad** | Estados vacíos / error / offline siempre explícitos. Toast/Banner persistentes ≥3 s. Sin estados ambiguos. |

**Personalidad de marca**: cercana, cívica, optimista, directa. **No** corporativa, **no** alarmista, **no** infantil.

---

## 2. Paleta de Color

> Las paletas concretas han sido fijadas en **ADR-005** (ver `docs/gestion/DECISIONES.md`). La IA debe usar las **variables semánticas** definidas abajo y consumirlas como `var(--color-...)`.
> **Color Primario (ADR-005)**: `#1d4ed8` (Azul cobalto)

### 2.1. Tokens semánticos (nombres estables)

```
--color-bg              /* Fondo base de la app */
--color-bg-elevated     /* Cards, sheets, modales */
--color-bg-overlay      /* Velo sobre el mapa / dim */
--color-surface         /* Inputs, chips inactivos */
--color-border          /* Separadores y bordes */
--color-border-strong   /* Bordes de inputs activos */

--color-text            /* Texto cuerpo */
--color-text-muted      /* Texto secundario / hints */
--color-text-inverse    /* Sobre fondos saturados */

--color-primary         /* Acento de marca (CTA, links) */
--color-primary-hover
--color-primary-soft    /* Fondo tinte suave del primary */
--color-on-primary      /* Texto sobre primary */

--color-success         /* Verde de confirmación */
--color-success-strong  /* a11y: Verde contrastado para texto/iconos */
--color-warning         /* Ámbar (offline, atención) */
--color-warning-strong  /* a11y: Ámbar oscuro contrastado */
--color-danger          /* Rojo (errores, geofencing fuera) */
--color-danger-strong   /* a11y: Rojo oscuro contrastado */
--color-info            /* Azul informativo */
--color-info-strong     /* a11y: Azul oscuro contrastado */

--color-focus-ring      /* Anillo de foco accesible */
```

### 2.2. Paleta funcional de categorías (RF-3.2 — congelada)

Estos colores están **definidos por la spec del módulo de reportes** y NO se cambian:

| Categoría | Token CSS | Hex |
|-----------|-----------|-----|
| Seguridad | `--cat-seguridad` | `#E53E3E` |
| Movilidad | `--cat-movilidad` | `#ED8936` |
| Infraestructura | `--cat-infraestructura` | `#A0AEC0` |
| Eventos Comunitarios | `--cat-eventos` | `#48BB78` |
| Ferias Barriales | `--cat-ferias` | `#4299E1` |
| Limpieza Comunitaria | `--cat-limpieza` | `#38B2AC` |

**Regla crítica**: La paleta semántica de la app **no debe colisionar** con los colores de categoría. Si el primary acabara siendo azul `#4299E1`, los pines de "Ferias" se camuflarían con los CTAs. Validar visualmente antes de fijar el primary.

### 2.3. Modo (light/dark)

Decisión pendiente — registrar en `DECISIONES.md` cuando se tome (FASE 2). Recomendación inicial: **light por defecto**, dark opcional vía `prefers-color-scheme`. Razón: la app se usa en la calle, donde el modo claro es más legible bajo sol directo.

> **Nota sobre el mapa**: el motor de mapas (MapLibre GL JS sobre Protomaps PMTiles, ver ADR-008) adopta automáticamente el estilo `light` o `dark` de `protomaps-themes-base` siguiendo al hook `useTheme`. No se aplican filtros CSS sobre el mapa: el cambio de tema se produce intercambiando el `mapStyle` JSON en runtime.

---

## 3. Tipografía

| Token | Valor por defecto | Uso |
|-------|-------------------|-----|
| `--font-sans` | `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` | Texto general |
| `--font-display` | `var(--font-sans)` | Títulos (puede divergir tras FASE 2) |
| `--font-mono` | `ui-monospace, Consolas, monospace` | Código, IDs |

### Escala (mobile-first, base 16px)

| Token | px | Uso |
|-------|----|-----|
| `--text-xs` | 12 | Metadata, captions (evitar como cuerpo) |
| `--text-sm` | 14 | Texto secundario |
| `--text-base` | 16 | **Cuerpo por defecto (RNF-3.2)** |
| `--text-lg` | 18 | Subtítulos |
| `--text-xl` | 20 | Títulos de sección |
| `--text-2xl` | 24 | Títulos de pantalla |
| `--text-3xl` | 30 | Heroes, splash |

| Token | Valor |
|-------|-------|
| `--leading-tight` | 1.2 |
| `--leading-normal` | 1.45 |
| `--leading-relaxed` | 1.6 |
| `--weight-regular` | 400 |
| `--weight-medium` | 500 |
| `--weight-semibold` | 600 |
| `--weight-bold` | 700 |

**Regla**: Nunca bajar de 14 px en interactivos. Cuerpo principal = 16 px. Captions = 12 px solo en metadata no esencial.

---

## 4. Espaciado (escala 4-base)

```
--space-0:  0
--space-1:  4px
--space-2:  8px
--space-3:  12px
--space-4:  16px
--space-5:  24px
--space-6:  32px
--space-7:  48px
--space-8:  64px
```

**Regla**: todo padding/margin/gap usa estos tokens. Nunca `padding: 13px` sueltos.

---

## 5. Radii

```
--radius-sm:    4px    /* Chips pequeños */
--radius-md:    8px    /* Inputs, botones */
--radius-lg:   12px    /* Cards */
--radius-xl:   16px    /* Sheets, modales */
--radius-2xl:  24px    /* Hero cards, blobs decorativos */
--radius-full: 9999px  /* Avatares, FABs */
```

---

## 6. Sombras / Elevación

```
--shadow-sm:  0 1px 2px rgba(0,0,0,.06)
--shadow-md:  0 4px 8px -2px rgba(0,0,0,.10), 0 2px 4px -2px rgba(0,0,0,.06)
--shadow-lg:  0 12px 24px -8px rgba(0,0,0,.18)
--shadow-xl:  0 24px 48px -12px rgba(0,0,0,.25)
```

**Regla**: capas de elevación claras: `surface (0)` → `card (sm)` → `modal/sheet (lg)` → `toast/dropdown (xl)`. No mezclar.

---

## 7. Motion

Filosofía: el movimiento sirve para **orientar**, no para decorar. Toda animación está justificada (entrada/salida, cambio de estado, feedback).

| Token | Valor | Uso |
|-------|-------|-----|
| `--motion-fast` | 120ms | Hover, foco, toggles |
| `--motion-base` | 200ms | Aparición de elementos |
| `--motion-slow` | 320ms | Sheets, modales |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrada |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Salida |
| `--ease-spring` | `cubic-bezier(0.34, 1.56, 0.64, 1)` | Confirmaciones (uso parsimonioso) |

**Regla obligatoria**: respetar `prefers-reduced-motion: reduce` → cualquier animación de >120 ms se reduce a 0 o a un fade simple.

---

## 8. Iconografía

- Librería única: **`lucide-react`** (ya instalada). No mezclar con otras (Heroicons, FontAwesome).
- Tamaños permitidos: **16, 20, 24** px. 32+ solo en empty states / hero.
- Stroke width: 2 (default). 1.5 solo si Lucide no permite 2.
- Color: hereda `currentColor` siempre. Nunca colorear inline salvo categorías de RF-3.2.
- **Iconos siempre acompañados de texto o `aria-label`**. Iconos solos sin label están prohibidos.

---

## 9. Layout y Breakpoints

Estrategia **mobile-first estricta** (RNF-3.1):

```
--bp-xs:  320px   /* mínimo soportado */
--bp-sm:  480px
--bp-md:  768px
--bp-lg: 1024px
--bp-xl: 1280px
```

### Reglas de layout

- El target principal es 360–414 px (gama media Android).
- Áreas táctiles: **mínimo 44×44 px** (Apple HIG / WCAG AAA).
- **Safe-area** (notch / barras): usar `env(safe-area-inset-*)` en TopBar y BottomNav.
- CTA primario en `bottom: env(safe-area-inset-bottom) + var(--space-4)` cuando esté en pantalla full.
- En desktop: contenedor max **480 px** para vistas tipo modal (login, formularios). El mapa es full bleed.
- **Eliminar** el `width: 1126px` heredado de `index.css` (boilerplate Vite) — incompatible con mobile-first.

---

## 10. Voz y Tono (Copy)

### Principios

1. **Vecinal, no institucional**. "Cuéntale al barrio" antes que "Reportar incidencia".
2. **Activa, no pasiva**. "Sube la foto" antes que "La fotografía debe ser proporcionada".
3. **Específica, no genérica**. "Necesitamos tu ubicación para colocar el reporte en el mapa" antes que "Permiso requerido".
4. **Sin jerga**. Ni técnica (JWT, payload, geofencing) ni jurídica innecesaria. La excepción honesta es **LOPDP** porque la ley exige nombrarla.
5. **Errores que orientan, no que culpan**. "No encontramos esa cuenta. ¿Quieres registrarte?" en vez de "Usuario inválido".

### Microcopy estándar

| Situación | Texto canónico |
|-----------|----------------|
| Reporte enviado | "Listo. Tu reporte ya está en el mapa para que la comunidad lo vea." |
| Guardado offline | "Sin internet ahora. Lo guardamos y lo enviaremos solo cuando vuelvas a conectarte." |
| Geofencing fuera | "Esta ubicación está fuera de Quito. Solo aceptamos reportes dentro del DMQ." |
| Auth requerida (invitado) | "Para reportar necesitamos saber quién eres. Es rápido." |
| Sesión expirada | "Tu sesión caducó por seguridad. Vuelve a entrar." |
| Error de red | "No podemos conectarnos en este momento. Vuelve a intentar en un rato." |

**Regla**: Toda nueva pantalla pasa por el filtro: ¿este texto suena a "vecino" o a "ventanilla"?

---

## 11. Catálogo de Componentes Base

Viven en `frontend/src/components/UI/`. Cada uno consume tokens — **nunca** hardcodea valores.

### Inventario mínimo (FASE 4 del flujo de coherencia)

| Componente | Estados a cubrir | Notas |
|-----------|------------------|-------|
| `Button` | default / hover / active / disabled / loading / icon-only | Variantes: `primary`, `secondary`, `ghost`, `danger`. Tamaños: `sm`, `md`, `lg`. |
| `IconButton` | + `aria-label` obligatorio | Para acciones de mapa (zoom, GPS). |
| `Input` | default / focus / error / disabled / con icono / con sufijo | Mensaje de error con `aria-describedby`. |
| `Select` | nativo estilizado | Para sectores, categorías. |
| `Checkbox` / `Radio` | con label clicable | Áreas táctiles 44 px. |
| `Chip` | toggleable / estático | Para filtros de categoría (RF-2.7, RF-4.3). |
| `Card` | estático / interactivo (con hover/press) | Para resultados, perfil. |
| `Avatar` | con foto / con iniciales | Para usuarios. |
| `Toast` / `Snackbar` | success / warn / danger / info, ≥3 s (RNF-3.4) | Stack en bottom, dismiss manual. |
| `Banner` | persistente (offline, info importante) | No bloquea, ocupa franja superior. |
| `Modal` | centrado, foco atrapado | Para confirmaciones críticas. |
| `BottomSheet` | drag-to-dismiss, snap points | Para form de reporte y detalle (RF-4.2). |
| `AppShell` | layout fluido, topbar, safe-areas | Marco estructural de la app (Navegación + Auth). |
| `OfflineBanner` | persistente ambar | Extiende `Banner` para conexión perdida (a11y). |
| `Loader` / `Spinner` | inline / pantalla completa | Inline en botones. |
| `Skeleton` | para listas y cards | Mejor que spinners cuando hay layout conocido. |
| `EmptyState` | con icono + copy + CTA | Para "Mi historial" sin reportes, etc. |
| `MapPin` | por categoría, con cluster count | Implementado como `SymbolLayer` y `CircleLayer` de MapLibre GL JS (ver `04_MOD2_GEOESPACIAL.md` §RF-2.6). |

### Anatomía estándar de un componente

Cada componente nuevo cumple:

1. **Acepta `className`** para overrides puntuales (no estilos inline).
2. **Acepta `as`** o forwardRef si tiene sentido semántico cambiar el tag.
3. **Variantes vía prop `variant`**, no vía clases mágicas externas.
4. **Estados de carga y error explícitos**.
5. **Accesibilidad documentada**: rol, atajos de teclado, ARIA.

---

## 12. Accesibilidad (WCAG 2.1 AA — RNF-3.2)

Checklist mínimo por componente:

- [ ] Contraste texto/fondo ≥ 4.5:1 (cuerpo) / 3:1 (texto grande 18 px+ o 14 px bold).
- [ ] Foco visible siempre — anillo `var(--color-focus-ring)`, **nunca** `outline: none` sin reemplazo.
- [ ] Navegable por teclado: Tab, Shift+Tab, Enter/Space en interactivos, Esc cierra modales/sheets.
- [ ] Etiquetas en formularios asociadas (`<label htmlFor>` o `aria-labelledby`).
- [ ] Inputs con error: `aria-invalid="true"` + `aria-describedby` apuntando al mensaje.
- [ ] Iconos decorativos: `aria-hidden="true"`. Iconos significativos: `aria-label`.
- [ ] Imágenes: `alt` descriptivo (en fotos de reportes: descripción + autoría si pública).
- [ ] No depender solo de color (geofencing fuera = rojo **+** icono **+** texto).
- [ ] Respetar `prefers-reduced-motion`.
- [ ] Soportar zoom hasta 200% sin scroll horizontal.

---

## 13. Naming y Organización CSS

### Estrategia adoptada

CSS plano (vanilla) con **CSS variables como tokens** en `frontend/src/styles/tokens.css`. Sin Tailwind, sin CSS-in-JS, sin Sass — la app es pequeña y la coherencia se gana centralizando tokens.

### Reglas de naming

- Clases: `kebab-case`, prefijadas por dominio del componente. Ej: `btn`, `btn--primary`, `btn--loading`, `card`, `card__title`.
- Modificadores: `--` (BEM-like).
- Estado controlado por React: `data-state="loading|idle|error"` antes que toggling de clases (más legible al inspeccionar).
- Variables de tokens: `--color-*`, `--space-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--motion-*`.
- Variables locales a un componente: prefijar con el nombre del componente. Ej: `--btn-padding-y`.

### Estructura de `styles/`

```
frontend/src/styles/
├── tokens.css     # CSS variables (paleta, tipografía, spacing, etc.)
├── reset.css      # Reset moderno (box-sizing, margin, etc.)
├── base.css       # Estilos sobre html/body, tipografía base
├── utilities.css  # Helpers mínimos (sr-only, visually-hidden)
└── components/    # Un archivo por primitivo (button.css, input.css, ...)
```

`global.css` y `auth.css` actuales se **reorganizan** dentro de esta estructura en la FASE 3.

---

## 14. Anti-patrones (qué NO hacer)

- ❌ Estilos inline con valores literales (`style={{ background: '#0f172a' }}`). Permitido solo para valores **dinámicos** que no caben en CSS (transform calculado, etc.).
- ❌ Paletas paralelas (un set de colores en `auth.css`, otro distinto en `MapPage.jsx`).
- ❌ Hardcodear hex en componentes — siempre `var(--color-*)`.
- ❌ Importar fuentes nuevas sin actualizar `--font-*`.
- ❌ Crear un componente "casi igual" en vez de extender un primitivo (Button → ButtonOnMap → ButtonOnMapBig…).
- ❌ Iconos sin etiqueta accesible.
- ❌ Animaciones decorativas que no responden a `prefers-reduced-motion`.
- ❌ Texto < 14 px en elementos interactivos.
- ❌ Hover-only feedback (no funciona en táctil — siempre habilitar también `:focus-visible` y `:active`).

---

## 15. Cómo Evolucionar este Documento

1. Toda decisión de tokens/componentes pasa por checkpoint con el usuario (ver tabla §3 de `docs/ai/AGENTE_FRONTEND.md`) y, si es no trivial, se registra como ADR en `docs/gestion/DECISIONES.md`.
2. Cuando una decisión cambia un valor de este archivo: actualizar **aquí mismo** + registrar ADR en `gestion/DECISIONES.md` + nota en `CHANGELOG.md`.
3. Si un nuevo módulo necesita un componente nuevo, primero se añade su anatomía en §11 antes de implementarlo.
4. Si la IA detecta que el código ha divergido de este documento (auditoría rutinaria), debe avisar al usuario y proponer un plan de reconciliación.
