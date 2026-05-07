# Avances de Tesis — PWA Reportes Ciudadanos Quito
**Presentación para tutor — 2026-04-28**

---

## 1. ¿Qué estoy construyendo?

Una **Progressive Web App (PWA)** que permite a los ciudadanos de Quito reportar incidencias urbanas — baches, robos, infraestructura dañada, eventos comunitarios — geolocalizándolas en un mapa interactivo.

El problema que resuelve: actualmente Quito no tiene una plataforma unificada para esto. Las denuncias se dispersan en llamadas telefónicas, redes sociales y formularios gubernamentales desconectados. Esta app centraliza todo, y funciona **incluso sin internet** (guarda el reporte offline y lo envía cuando vuelve la conexión).

### Características clave del producto final
- Mapa de Quito con todos los reportes ciudadanos en tiempo real
- Geofencing: solo acepta reportes dentro del Distrito Metropolitano de Quito (DMQ)
- Instalable como app nativa (sin pasar por Play Store / App Store)
- Mobile-first: diseñada para usarse en la calle, con el celular en la mano
- Dos tipos de usuario: **Invitado** (solo ve el mapa) y **Ciudadano** (puede reportar)

---

## 2. Metodología de Desarrollo

Uso una **metodología incremental** con 6 incrementos, cada uno con un objetivo concreto y criterios de aceptación verificables. Esto me permite entregar software funcionando en cada etapa y documentar el proceso de forma trazable para la tesis.

```
I1: Fundación ✅  →  I2: Identidad ✅  →  I3: Mapa Core 🔵 (en curso)
                                        ↘
                                         I4: Reportes  →  I5: Visualización  →  I6: PWA/Offline
```

---

## 3. Stack Tecnológico y Por Qué

### Frontend — React + Vite
**React** es la librería más madura del ecosistema para construir PWAs. Su modelo de componentes encaja perfectamente con los primitivos UI reutilizables que necesita la app (botones, modales, formularios). **Vite** lo uso como bundler porque es significativamente más rápido que Webpack/CRA para desarrollo local.

**Por qué no Next.js:** un servidor de renderizado (SSR) no aporta nada en una PWA mobile-first; al contrario, añade complejidad innecesaria.

### Mapas — MapLibre GL JS + Protomaps PMTiles + Turf.js
**MapLibre GL JS** es el motor de mapas open-source elegido para renderizar el mapa con teselas vectoriales (formato MVT) en GPU vía WebGL. Es 100 % FOSS (fork open-source de Mapbox GL JS pre-paywall, gobernanza independiente). El proveedor de teselas es **Protomaps PMTiles**: un único archivo binario auto-hospedado (`quito.pmtiles`, ~30–40 MB recortado al DMQ) que reemplaza a la descarga dinámica de cientos de teselas raster. Esta decisión, registrada en **ADR-008**, tiene tres beneficios concretos: (1) precaching íntegro del mapa base en el Service Worker como un solo archivo, lo que simplifica el RF-5 (Offline); (2) render por GPU, fluido en dispositivos de gama media-baja; (3) cero peticiones a CDNs externas en runtime, lo que refuerza el cumplimiento LOPDP. **Turf.js** lo uso para el geofencing: valido en el lado del cliente si las coordenadas del usuario caen dentro del polígono del DMQ antes de siquiera enviar la petición al servidor.

### Backend — FastAPI (Python)
**FastAPI** genera automáticamente la documentación OpenAPI (Swagger), es asíncrono nativamente y tiene validación de datos integrada con Pydantic. Para un MVP de tesis, la velocidad de desarrollo es crítica. También me permite demostrar Python como lenguaje de backend, que es parte del stack exigido.

### Base de Datos — PostgreSQL + PostGIS
**PostGIS** es la extensión estándar para datos geoespaciales en SQL. Me permite hacer consultas como "dame todos los reportes dentro de esta área del mapa" de manera eficiente con índices espaciales. No hay alternativa comparable en el mundo open-source para este tipo de datos.

**Por qué no Firebase/Supabase DB:** no tienen soporte nativo de consultas espaciales (GIS).

### Autenticación — JWT propio + Google OAuth 2.0
Implementé mi propio sistema de JWT (HS256, 7 días de expiración) en lugar de delegar todo a Supabase Auth. Esto me permite demostrar el conocimiento del protocolo y tener control total sobre el flujo de seguridad.

### Infraestructura Local — Podman + Micromamba + pnpm
- **Podman**: corre PostgreSQL+PostGIS en contenedor aislado, sin instalar nada en el sistema operativo (Fedora 43). Equivalente a Docker pero sin daemon root.
- **Micromamba**: gestor de entornos Python, más liviano que Conda. Aísla todas las dependencias del backend.
- **pnpm**: gestor de paquetes JavaScript, más rápido y eficiente en disco que npm.

---

## 4. Lo que está implementado hoy

### Incremento 1: Fundación ✅
**Objetivo**: tener el proyecto corriendo de punta a punta, sin funcionalidad real.

Lo que hice:
- Repositorio Git inicializado con estructura de carpetas definida
- Frontend: React + Vite corriendo en `localhost:5173`
- Backend: FastAPI corriendo en `localhost:8000` con endpoint `GET /api/health` funcional
- Base de datos: PostgreSQL 16 + PostGIS 3.4 corriendo en contenedor Podman
- Datos de prueba: seed con categorías y usuarios de ejemplo
- Documentación técnica completa (12 archivos de especificación)

### Incremento 2: Identidad y Acceso ✅
**Objetivo**: sistema completo de autenticación y gestión de usuarios.

#### Backend implementado
| Endpoint | Descripción |
|----------|-------------|
| `POST /api/auth/register` | Registro con email/contraseña, hashing BCrypt, consentimiento LOPDP |
| `POST /api/auth/login` | Login con rate limiting (5 intentos máx.), JWT de 7 días |
| `POST /api/auth/google` | Autenticación federada vía Google OAuth 2.0 |
| `GET /api/auth/me` | Perfil del usuario autenticado |
| `DELETE /api/auth/me` | Derecho al olvido (exigido por la LOPDP ecuatoriana) |
| `POST /api/auth/forgot-password` | Genera token temporal de recuperación (válido 1 hora) |
| `POST /api/auth/reset-password` | Valida token y actualiza contraseña |

**Seguridad implementada:**
- BCrypt para hashing de contraseñas
- Contraseñas limitadas a 50 caracteres máximo para prevenir ataques DoS contra BCrypt
- Mensajes de error genéricos que no revelan si el email existe o no (anti-enumeración)
- Rate limiting con `slowapi` contra fuerza bruta
- JWT con firma HS256, clave secreta en variables de entorno

#### Frontend implementado
- **Páginas de auth**: Login, Registro, Perfil, Olvidé mi contraseña, Restablecer contraseña
- **AuthContext**: estado global de sesión (usuario autenticado / invitado)
- **ProtectedRoute**: redirige automáticamente si no hay sesión
- **Interceptor global de Axios**: maneja errores de red centralizadamente, detecta JWT expirado y expulsa al usuario limpiamente
- **Persistencia**: JWT guardado en LocalStorage, sesión sobrevive recargas

#### Sistema de Diseño (10 fases de coherencia frontend)
Construí una librería completa de componentes UI propios en Vanilla CSS, sin librerías externas de componentes:

| Componente | Descripción |
|------------|-------------|
| `Button` / `IconButton` | Botones con variantes (primary, ghost, danger) |
| `Input` / `Select` / `FormField` | Campos de formulario accesibles |
| `Modal` / `BottomSheet` | Overlays con focus trap y soporte `Esc` |
| `Toast` / `ToastProvider` | Notificaciones globales vía CustomEvent |
| `Card` / `Chip` / `Avatar` | Primitivos de contenido |
| `Skeleton` / `Spinner` | Estados de carga |
| `EmptyState` / `Banner` | Estados informativos |
| `AppShell` / `OfflineBanner` | Marco estructural de la app |

**Sistema de tokens CSS** (`tokens.css`): colores, tipografía (Plus Jakarta Sans), sombras y espaciados definidos como variables CSS para consistencia total.

**Accesibilidad (WCAG 2.1 AA)**:
- Todos los formularios con atributos `aria-*` correctos
- Modales con focus trap (el foco no "escapa" con Tab)
- Soporte para `prefers-reduced-motion` (animaciones reducidas para usuarios sensibles)
- Tokens de contraste reforzado (`--color-*-strong`) que garantizan ratio ≥ 4.5:1

**Soporte de temas**: modo claro/oscuro persistente en `localStorage`, respeta la preferencia del sistema operativo.

---

## 5. Decisiones de Diseño Importantes

### ¿Por qué JWT propio y no Supabase Auth?
Tener control total del flujo me permite demostrar conocimiento del protocolo OAuth/JWT y adaptar comportamientos específicos (como la recuperación de contraseña stateless que auto-invalida el token al usarse).

### ¿Por qué el interceptor global de Axios?
Antes del interceptor, cada componente manejaba sus errores de forma diferente. Con el interceptor centralizado: (1) todos los errores de red tienen el mismo formato amigable, (2) un 401 en cualquier parte de la app expulsa al usuario automáticamente, (3) los errores de validación de Pydantic se traducen del inglés al español antes de mostrarse.

### ¿Por qué Vanilla CSS en vez de Tailwind o Material UI?
La app tiene requisitos de funcionalidad offline y rendimiento móvil muy estrictos. CSS Vanilla con variables permite total control del bundle size y no hay "magia" que oculte comportamientos en producción. Además, demostrar CSS propio tiene más valor académico que usar una librería de componentes prefabricados.

### ¿Por qué Podman en vez de Docker?
El sistema base es Fedora 43, donde Podman es el estándar y no requiere un daemon corriendo como root. Es 100% compatible con los mismos `docker-compose.yml`.

---

## 6. Cumplimiento Legal (LOPDP Ecuador)

La Ley Orgánica de Protección de Datos Personales de Ecuador es relevante porque el sistema maneja datos personales de ciudadanos. Lo que implementé:

- **Consentimiento explícito**: checkbox obligatorio al registrarse, sin pre-marcado
- **Derecho al olvido**: endpoint `DELETE /api/auth/me` elimina la cuenta y todos sus datos
- **Mensajes de anti-enumeración**: el sistema no revela si un correo está registrado o no
- **Minimización de datos**: solo se piden los campos estrictamente necesarios

---

## 7. Lo que viene (próximos incrementos)

| Incremento | Objetivo | Estado |
|------------|----------|--------|
| I3: Mapa Core | MapLibre GL JS + PMTiles + GPS continuo + geofencing DMQ + clustering nativo | 🔵 En curso |
| I4: Reportes | Formulario de incidencias + foto + validación espacial | ⚪ Pendiente |
| I5: Visualización | Filtros, heatmap, dashboard personal | ⚪ Pendiente |
| I6: PWA/Offline | Service Worker, IndexedDB, Background Sync | ⚪ Pendiente |

### En I3 (Mapa Core) implementaré:
- Mapa con **teselas vectoriales** (MapLibre GL JS sobre Protomaps PMTiles auto-hospedadas), render GPU/WebGL — ver ADR-008
- Geolocalización GPS **continua estilo Waze**: el marcador del usuario se actualiza en vivo desde que abre la app, con modo "follow" que recentra el mapa automáticamente
- Geofencing: validar que el reporte esté dentro del polígono del DMQ (client con Turf.js + server con PostGIS)
- Geocodificación inversa: convertir coordenadas GPS a nombre de calle/parroquia (Nominatim/OSM)
- Clustering nativo de MapLibre para no saturar el mapa con cientos de pines (sin plugins externos)
- Coherencia visual: el estilo del mapa (light/dark) sigue al hook `useTheme` ya implementado en I2

### Deuda técnica registrada
- **DT-001**: Modal "Inicia sesión para reportar" diferido a I3 (depende del mapa)
- **DT-002**: Envío real de emails de recuperación de contraseña (actualmente el link se imprime en el log del servidor — suficiente para demostración de tesis)

---

## 8. Métricas del Proyecto

| Métrica | Valor |
|---------|-------|
| Incrementos completados | 2 de 6 |
| Endpoints de API implementados | 7 |
| Componentes UI implementados | ~18 |
| Decisiones técnicas documentadas (ADRs) | 7 |
| Bugs encontrados y corregidos en QA | 8+ |
| Legislación aplicada | LOPDP Ecuador |

---

## 9. Estructura del Repositorio

```
proyecto/
├── frontend/               # React + Vite
│   └── src/
│       ├── components/
│       │   ├── Auth/       # AuthLayout
│       │   └── UI/         # 18 componentes propios
│       ├── pages/          # Login, Register, Profile, ForgotPassword, ResetPassword, Map
│       ├── hooks/          # useAuth, useTheme, useGeolocation
│       ├── services/       # authService.js (Axios + interceptores)
│       └── context/        # AuthContext.jsx
├── backend/
│   └── app/
│       ├── api/            # auth.py (todos los endpoints)
│       ├── services/       # auth_service.py (lógica de negocio)
│       ├── schemas/        # auth.py (validación Pydantic)
│       ├── database.py     # Conexión PostgreSQL
│       └── config.py       # Variables de entorno (Pydantic Settings)
└── docs/
    ├── analisis/           # 12 archivos de especificación original
    ├── gestion/            # ROADMAP, CHANGELOG, DECISIONES, pruebas
    └── ai/                 # Contexto para agentes de IA
```
