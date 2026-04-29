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

---

## ADR-003: Límite de Longitud para Contraseñas (Prevención DoS)

**Fecha**: 2026-04-27
**Estado**: Aceptada
**Incremento**: I2

### Contexto
Durante el análisis de vulnerabilidades del Incremento 2, se detectó que BCrypt, al ser un algoritmo de hashing intensivo, bloquea el hilo principal y puede ser explotado (DoS) si un atacante envía contraseñas ridículamente grandes.

### Decisión
Se decidió implementar una restricción estricta de `max_length=50` en todos los schemas (`UserCreate`, `UserLogin`) manejados por Pydantic.

### Consecuencias
- FastAPI rechazará de inmediato (422) cargas útiles masivas sin gastar ciclos de CPU en el hashing.
- Los usuarios legítimos no se ven afectados, pues una clave de 50 caracteres es vasta y suficiente.

---

## ADR-004: Interceptores Globales de Axios para Errores y Sesiones

**Fecha**: 2026-04-27
**Estado**: Aceptada
**Incremento**: I2

### Contexto
Se evaluó cómo manejar (1) caídas estrepitosas del servidor (Backend offline) y (2) "Sesiones Fantasma", cuando el JWT caduca luego de 7 días pero el frontend cree que el usuario sigue logueado.

### Opciones Evaluadas
1. **Manejo local en cada componente UI:** `try/catch` individual verificando el error.
   - ❌ Genera código copiado y repetitivo.
2. **Interceptor Global de Axios:**
   - ✅ Centraliza el capturador de errores de red.
   - ✅ Emite un evento global (`auth:unauthorized`) si llega un HTTP 401.

### Decisión
Se elige la **Opción 2**, configurando `apiClient` con interceptores en `authService.js` y un `GlobalAuthListener` en la capa base de React (`App.jsx`).

### Consecuencias
- Simplificación del código asíncrono en cualquier vista del proyecto.
- Si el servidor cae, cualquier componente recibe el `friendlyMessage` formateado ("No podemos conectar con los servidores en este momento").
- Si el JWT expira, la app expulsa automáticamente al usuario limpiando el `localStorage` de manera pasiva y segura.

## ADR-005: Identidad Visual Base (Primary, Tipografía, Nombre)

**Fecha**: 2026-04-28
**Estado**: Aceptada
**Incremento**: I2 / Handoff Frontend

### Contexto
Para establecer un sistema de diseño coherente y preparar los primitivos UI, necesitamos fijar el color de marca, la tipografía base y la forma de referirnos al producto, evitando inconsistencias visuales y refactors costosos a futuro.

### Decisión
Tras evaluación en el "CHECKPOINT 2" del flujo de coherencia:
1. **Color Primario**: Se elige `#1d4ed8` (Azul cobalto). Provee contraste AAA sobre blanco, es institucional pero moderno, y no colisiona con el color de la categoría "Ferias" (`#4299E1`).
2. **Tipografía**: Se elige `Plus Jakarta Sans` (vía `@fontsource`). Es moderna, legible en móviles, geométrica y da una apariencia limpia.
3. **Nombre del Producto**: Se usará **Cuenta Quito** como nombre inicial recomendado, pero se manejará siempre como una variable (ej. variable de entorno o token) ya que el nombre definitivo aún puede cambiar.

### Consecuencias
- Todo nuevo componente UI deberá utilizar las variables derivadas (`var(--color-primary)`, `var(--font-sans)`).
- La fuente será autohospedada mediante pnpm/vite en lugar de cargar de Google Fonts (mayor privacidad y offline-ready).

---

## ADR-006: AppShell Estructural y Gestión de Temas Persistente

**Fecha**: 2026-04-28
**Estado**: Aceptada
**Incremento**: I2 / Fase 6 UI

### Contexto
La aplicación se percibía como un conjunto de páginas aisladas. Se requería un marco estructural (Chrome) que unificara la experiencia, manejara las safe areas móviles (notch de iOS) y permitiera una transición fluida entre la vista de mapa (full-bleed) y vistas de contenido (formularios centrados). Además, se necesitaba una gestión de temas (Light/Dark) que fuera persistente y respetara las preferencias del sistema.

### Decisión
1. **AppShell Unificado**: Se implementó un componente contenedor global `AppShell` que inyecta un `TopBar` pegajoso y gestiona dos layouts mediante clases CSS dinámicas (`layout-map` y `layout-container`).
2. **Hook useTheme**: Se centralizó la lógica de temas en un hook custom que sincroniza el estado de React con el atributo `data-theme` del elemento raíz (`<html>`) y el `localStorage`.

### Consecuencias
- Mejora inmediata en la usabilidad móvil gracias al soporte de safe areas.
- Escalabilidad para futuras páginas, ya que el layout se adapta automáticamente según la ruta.
- Soporte nativo para modo oscuro coherente en toda la aplicación.
- Reducción de lógica repetida en las páginas individuales.

---

## ADR-007: Arquitectura de Accesibilidad Continua (a11y y Motion)

**Fecha**: 2026-04-28
**Estado**: Aceptada
**Incremento**: I2 / Fase 8-9 UI

### Contexto
Para garantizar la inclusión total (Pilar 2) y cumplir con la RNF-3.2 (WCAG 2.1 AA), la aplicación necesitaba adaptar sus animaciones complejas para usuarios con sensibilidad al movimiento y asegurar que todos los textos/iconos cumplieran un ratio de contraste mínimo de 4.5:1.

### Decisión
1. **Movimiento Reducido (`useReducedMotion`)**: Se incorporó el soporte nativo de Framer Motion en todos los componentes interactivos (`Modal`, `BottomSheet`, `Toast`, `Banner`). Si el sistema operativo solicita movimiento reducido, las animaciones espaciales (y/x, scale) colapsan a un fundido suave de opacidad.
2. **Tokens de Contraste Fuerte (`--color-*-strong`)**: Se añadieron variantes oscuras a la paleta funcional en `tokens.css` para resolver los problemas de contraste de los colores de advertencia y peligro sobre fondos claros, sin alterar la paleta base de la aplicación.
3. **Focus Trap Obligatorio**: Se estandarizó que componentes tipo superposición (`BottomSheet`, `Modal`) atrapen el foco del teclado y soporten la tecla `Esc` universalmente.

### Consecuencias
- La aplicación cumple estrictamente con el estándar WCAG AA de contraste para textos e iconos informativos.
- Se previenen problemas vestibulares en usuarios con sensibilidad visual al eliminar animaciones pesadas cuando es requerido.
- La experiencia con lectores de pantalla y navegación por teclado (Tab) se mantiene coherente y segura en todas las vistas.
