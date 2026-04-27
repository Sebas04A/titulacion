# Convenciones de Desarrollo

## Estructura de Carpetas del Proyecto

```
proyecto/
├── frontend/                      # React + Vite (PWA)
│   ├── public/
│   │   ├── icons/                 # Íconos PWA (192x192, 512x512)
│   │   ├── data/                  # GeoJSON del DMQ
│   │   └── manifest.json
│   ├── src/
│   │   ├── components/            # Componentes reutilizables
│   │   │   ├── Map/
│   │   │   ├── Report/
│   │   │   ├── Auth/
│   │   │   └── UI/                # Toast, Modal, BottomSheet, etc.
│   │   ├── pages/                 # Vistas principales
│   │   ├── hooks/                 # Custom hooks (useAuth, useGeolocation, etc.)
│   │   ├── services/              # Llamadas a la API (reportService, authService)
│   │   ├── utils/                 # Funciones auxiliares (compressImage, geofence)
│   │   ├── context/               # React Context (AuthContext, MapContext)
│   │   ├── styles/                # CSS/SCSS globales
│   │   ├── sw.js                  # Service Worker
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── vite.config.js
│   └── package.json
│
├── backend/                       # FastAPI (Python)
│   ├── app/
│   │   ├── api/                   # Endpoints (routes)
│   │   │   ├── auth.py
│   │   │   ├── reports.py
│   │   │   └── categories.py
│   │   ├── models/                # SQLAlchemy / Pydantic models
│   │   ├── services/              # Lógica de negocio
│   │   ├── schemas/               # Pydantic schemas (validación)
│   │   ├── middleware/            # Auth middleware, CORS
│   │   ├── utils/                 # Funciones auxiliares
│   │   ├── config.py              # Settings (variables de entorno)
│   │   └── main.py                # Entry point FastAPI
│   ├── migrations/                # Alembic migrations
│   ├── .env
│   └── requirements.txt
│
├── docs/                          # Documentación (esta carpeta)
└── README.md
```

---

## Guía de Estilos

### Frontend (JavaScript/React)
- **Base**: [Airbnb JavaScript Style Guide](https://github.com/airbnb/javascript)
- **Formato**: Prettier con configuración por defecto
- **Linter**: ESLint con `eslint-config-airbnb`
- **Nombrado**:
  - Componentes: `PascalCase` → `ReportForm.jsx`
  - Hooks: `camelCase` con prefijo `use` → `useGeolocation.js`
  - Servicios: `camelCase` → `reportService.js`
  - Constantes: `UPPER_SNAKE_CASE` → `MAX_IMAGE_SIZE`

### Backend (Python)
- **Base**: [PEP 8](https://peps.python.org/pep-0008/)
- **Formato**: Black
- **Linter**: Ruff
- **Nombrado**:
  - Archivos: `snake_case` → `report_service.py`
  - Clases: `PascalCase` → `ReportCreate`
  - Funciones: `snake_case` → `create_report()`
  - Variables de entorno: `UPPER_SNAKE_CASE` → `DATABASE_URL`

---

## Convenciones de Naming

### Endpoints API
```
Patrón:  /api/{recurso}
Plural:  /api/reports (no /api/report)
Verbos:  GET, POST, PUT, DELETE (no en la URL)

Ejemplos:
  GET    /api/reports            → Listar (con filtros query)
  POST   /api/reports            → Crear
  GET    /api/reports/{id}       → Detalle
  DELETE /api/reports/{id}       → Eliminar
  GET    /api/reports/mine       → Mis reportes
```

### Base de Datos
- Tablas: `snake_case`, plural → `reports`, `categories`
- Columnas: `snake_case` → `user_id`, `created_at`
- Índices: `idx_{tabla}_{columna}` → `idx_reports_location`

### Ramas Git
```
main           → Producción estable
develop        → Integración de incrementos
feature/I2-auth-google   → Feature de un incremento
fix/I3-map-zoom-bug      → Fix de un bug
```

---

## Formato de Commits
Seguir [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(auth): implementar registro tradicional con BCrypt
fix(map): corregir zoom inicial fuera de rango DMQ
docs(analisis): añadir diagrama de secuencia de SSO
refactor(reports): extraer lógica de compresión a utils
style(ui): ajustar contraste WCAG en botones
```

---

## Variables de Entorno

Ver detalle completo en [01_ARQUITECTURA.md](./01_ARQUITECTURA.md#variables-de-entorno-requeridas).

---

## Setup Local

### Base de Datos (Podman Compose)
```bash
cd infrastructure
podman-compose up -d   # Levanta PostgreSQL 16 + PostGIS 3.4
# Verificar: podman exec -it reportes_quito_db psql -U dev_user -d reportes_quito -c "SELECT PostGIS_Version();"
```

### Backend (Micromamba)
```bash
# Activar entorno (ya creado: reportes-quito)
micromamba activate reportes-quito

cd backend
cp .env.example .env   # Configurar variables
uvicorn app.main:app --reload  # http://localhost:8000
```

### Frontend (pnpm)
```bash
cd frontend
pnpm install
cp .env.example .env   # Configurar variables
pnpm run dev            # http://localhost:5173
```

