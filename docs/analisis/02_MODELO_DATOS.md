# Modelo de Datos

## Diagrama Entidad-Relación

```mermaid
erDiagram
    USERS {
        uuid id PK
        string nombre
        string email UK
        string password_hash
        string foto_url
        string sector_residencia
        string auth_provider "local | google"
        string google_sub
        string rol "ciudadano | invitado"
        boolean acepta_terminos
        timestamp created_at
        timestamp updated_at
    }

    CATEGORIES {
        int id PK
        string nombre UK
        string tipo "negativa | positiva"
        string icono
        string color_hex
        string descripcion
    }

    REPORTS {
        uuid id PK
        uuid user_id FK
        int category_id FK
        string titulo
        string descripcion
        string foto_url
        string direccion_texto
        string estado "activo | archivado"
        timestamp fecha_reporte
        timestamp created_at
        timestamp updated_at
    }

    USERS ||--o{ REPORTS : "crea"
    CATEGORIES ||--o{ REPORTS : "clasifica"
```

> **Nota**: La columna `location` de tipo `GEOMETRY(POINT, 4326)` en `REPORTS` no se muestra en el diagrama mermaid por limitaciones de formato. Ver la definición SQL abajo.

## Definición de Tablas

### `users`

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Identificador único |
| `nombre` | `VARCHAR(100)` | NOT NULL | Nombre completo |
| `email` | `VARCHAR(255)` | UNIQUE, NOT NULL | Correo electrónico (RFC 5322) |
| `password_hash` | `VARCHAR(255)` | NULLABLE | Hash Argon2/BCrypt (null si es SSO) |
| `foto_url` | `TEXT` | NULLABLE | URL de foto de perfil (Google) |
| `sector_residencia` | `VARCHAR(100)` | NULLABLE | Parroquia de Quito |
| `auth_provider` | `VARCHAR(10)` | NOT NULL, default `'local'` | `local` o `google` |
| `google_sub` | `VARCHAR(255)` | NULLABLE, UNIQUE | ID único de Google (`sub`) |
| `rol` | `VARCHAR(20)` | NOT NULL, default `'ciudadano'` | Rol del usuario |
| `acepta_terminos` | `BOOLEAN` | NOT NULL, default `false` | Aceptación LOPDP |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha de creación |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Última actualización |

### `categories`

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `SERIAL` | PK | Identificador auto-incremental |
| `nombre` | `VARCHAR(50)` | UNIQUE, NOT NULL | Nombre de la categoría |
| `tipo` | `VARCHAR(10)` | NOT NULL | `negativa` o `positiva` |
| `icono` | `VARCHAR(50)` | NOT NULL | Nombre del ícono (ej. `shield-alert`) |
| `color_hex` | `VARCHAR(7)` | NOT NULL | Color hexadecimal (ej. `#E53E3E`) |
| `descripcion` | `TEXT` | NULLABLE | Descripción de la categoría |

**Datos semilla sugeridos:**

| Nombre | Tipo | Color | Ícono |
|--------|------|-------|-------|
| Seguridad (Robos/Asaltos) | negativa | `#E53E3E` | `shield-alert` |
| Movilidad (Baches/Semáforos) | negativa | `#ED8936` | `traffic-cone` |
| Infraestructura Dañada | negativa | `#A0AEC0` | `building-crack` |
| Eventos Comunitarios | positiva | `#48BB78` | `calendar-heart` |
| Ferias Barriales | positiva | `#4299E1` | `store` |
| Limpieza Comunitaria | positiva | `#38B2AC` | `sparkles` |

### `reports`

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Identificador único |
| `user_id` | `UUID` | FK → `users.id`, NOT NULL | Autor del reporte |
| `category_id` | `INT` | FK → `categories.id`, NOT NULL | Categoría del reporte |
| `titulo` | `VARCHAR(280)` | NOT NULL, min 10 chars | Título/breve descripción |
| `descripcion` | `TEXT` | NULLABLE | Descripción extendida |
| `location` | `GEOMETRY(POINT, 4326)` | NOT NULL | Coordenadas geográficas (PostGIS) |
| `foto_url` | `TEXT` | NOT NULL | URL de la foto en Supabase Storage |
| `direccion_texto` | `VARCHAR(255)` | NULLABLE | Dirección geocodificada inversa |
| `estado` | `VARCHAR(15)` | NOT NULL, default `'activo'` | `activo` o `archivado` |
| `fecha_reporte` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha del reporte |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha de creación en DB |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Última actualización |

## Índices Recomendados

```sql
-- Índice espacial GIST para consultas por bounding box
CREATE INDEX idx_reports_location ON reports USING GIST (location);

-- Índice para filtrar por categoría
CREATE INDEX idx_reports_category ON reports (category_id);

-- Índice para filtrar por usuario (mis reportes)
CREATE INDEX idx_reports_user ON reports (user_id);

-- Índice para filtrar por estado
CREATE INDEX idx_reports_estado ON reports (estado);

-- Índice compuesto para consultas frecuentes
CREATE INDEX idx_reports_estado_fecha ON reports (estado, fecha_reporte DESC);
```

## Consultas Espaciales Clave

```sql
-- Reportes dentro de un bounding box (Módulo 4 - RF-4.1)
SELECT * FROM reports
WHERE location && ST_MakeEnvelope(:west, :south, :east, :north, 4326)
  AND estado = 'activo';

-- Validar si un punto está dentro del DMQ (Módulo 2 - RF-2.3)
SELECT ST_Contains(
  ST_GeomFromGeoJSON(:dmq_polygon),
  ST_SetSRID(ST_MakePoint(:lng, :lat), 4326)
);
```
