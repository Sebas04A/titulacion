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
        int radio_proximidad_m "I7"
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
        boolean es_anonimo "I6"
        int vistas "I8"
        timestamp fecha_reporte
        timestamp created_at
        timestamp updated_at
        timestamp deleted_at "I6 (soft-delete)"
    }

    CONFIRMATIONS {
        uuid id PK
        uuid user_id FK
        uuid report_id FK
        string voto "confirmado | disputado"
        timestamp created_at
    }

    COMMENTS {
        uuid id PK
        uuid report_id FK
        uuid user_id FK
        string contenido
        timestamp created_at
        timestamp updated_at
    }

    BADGES {
        int id PK
        string nombre UK
        string descripcion
        string requisito_tipo
        int requisito_cantidad
        string icono_url
    }

    USER_BADGES {
        uuid user_id FK
        int badge_id FK
        timestamp obtenido_en
    }

    USERS ||--o{ REPORTS : "crea"
    CATEGORIES ||--o{ REPORTS : "clasifica"
    USERS ||--o{ CONFIRMATIONS : "vota"
    REPORTS ||--o{ CONFIRMATIONS : "recibe"
    USERS ||--o{ COMMENTS : "escribe"
    REPORTS ||--o{ COMMENTS : "tiene"
    USERS ||--o{ USER_BADGES : "gana"
    BADGES ||--o{ USER_BADGES : "otorgada en"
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
| `radio_proximidad_m` | `INT` | NOT NULL, default `50` | **(I7)** Radio en metros para `proximity-check` (RF-6.1). Puntuales ~15–20 m; zonales ~50–100 m |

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
| `estado` | `VARCHAR(15)` | NOT NULL, default `'activo'` | `activo` o `archivado` (ciclo de vida del incidente, **no** borrado) |
| `es_anonimo` | `BOOLEAN` | NOT NULL, default `false` | **(I6)** Reporte seudónimo: oculta la autoría en lecturas públicas |
| `vistas` | `INT` | NOT NULL, default `0` | **(I8)** Contador de visualizaciones de la ficha (RF-7.4) |
| `fecha_reporte` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha del reporte |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha de creación en DB |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Última actualización |
| `deleted_at` | `TIMESTAMPTZ` | NULLABLE, default `NULL` | **(I6, DT-007)** Borrado lógico. **Único** indicador de borrado; todo lector filtra `deleted_at IS NULL` |

> **Nota soft-delete (DT-007)**: `deleted_at` es el ÚNICO indicador de borrado. NO usar también `estado='eliminado'`; `estado` queda para el ciclo de vida del incidente (activo/archivado).

### `confirmations`

**(I7 — RF-6.2)** Validación entre pares mediante confirmaciones ciegas.

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Identificador único |
| `user_id` | `UUID` | FK → `users.id`, NOT NULL | Usuario que vota |
| `report_id` | `UUID` | FK → `reports.id`, NOT NULL | Reporte votado |
| `voto` | `VARCHAR(12)` | NOT NULL | `confirmado` o `disputado` |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha del voto |

> **Restricción única `(user_id, report_id)`**: cada usuario vota una sola vez por reporte. El autor no puede votar su propio reporte (validado en el endpoint).

### `comments`

**(I7 — RF-6.3)** Comentarios comunitarios por reporte.

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `UUID` | PK, default `gen_random_uuid()` | Identificador único |
| `report_id` | `UUID` | FK → `reports.id`, NOT NULL | Reporte comentado |
| `user_id` | `UUID` | FK → `users.id`, NOT NULL | Autor del comentario |
| `contenido` | `VARCHAR(500)` | NOT NULL | Texto del comentario (filtrado por RF-6.5) |
| `created_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha de creación |
| `updated_at` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Última actualización |

### `badges`

**(I8 — RF-7.2)** Catálogo de insignias.

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `id` | `SERIAL` | PK | Identificador auto-incremental |
| `nombre` | `VARCHAR(50)` | UNIQUE, NOT NULL | Nombre de la insignia (ej. `Guardián del Barrio`) |
| `descripcion` | `TEXT` | NULLABLE | Qué reconoce la insignia |
| `requisito_tipo` | `VARCHAR(30)` | NOT NULL | Tipo de hito (ej. `confirmaciones_emitidas`, `reportes_activos`) |
| `requisito_cantidad` | `INT` | NOT NULL | Umbral para otorgarla (ej. `10`) |
| `icono_url` | `TEXT` | NULLABLE | Recurso visual de la insignia |

### `user_badges`

**(I8 — RF-7.2/7.3)** Relación muchos-a-muchos: insignias ganadas por usuario.

| Columna | Tipo | Constraints | Descripción |
|---------|------|-------------|-------------|
| `user_id` | `UUID` | FK → `users.id`, NOT NULL | Usuario |
| `badge_id` | `INT` | FK → `badges.id`, NOT NULL | Insignia obtenida |
| `obtenido_en` | `TIMESTAMPTZ` | NOT NULL, default `NOW()` | Fecha de obtención |

> **Clave primaria compuesta `(user_id, badge_id)`**: un usuario no puede ganar la misma insignia dos veces.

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

-- (I7) Índice GiST sobre geography para ST_DWithin eficiente (RF-6.1, proximity-check)
-- Nota: location es GEOMETRY(POINT,4326); se castea a geography en la consulta de proximidad
CREATE INDEX idx_reports_location_geog ON reports USING GIST ((location::geography));

-- (I7) Filtrar reportes no borrados (soft-delete, DT-007) — lectura frecuente
CREATE INDEX idx_reports_deleted_at ON reports (deleted_at);

-- (I7) Similitud textual de títulos para ranking fuzzy (RF-6.1, requiere extensión pg_trgm)
CREATE INDEX idx_reports_titulo_trgm ON reports USING GIN (titulo gin_trgm_ops);

-- (I7) Confirmaciones y comentarios por reporte
CREATE INDEX idx_confirmations_report ON confirmations (report_id);
CREATE INDEX idx_comments_report ON comments (report_id, created_at DESC);
```

> **Extensión requerida (I7)**: `CREATE EXTENSION IF NOT EXISTS pg_trgm;` para `similarity()` y el índice GIN trigram (RF-6.1).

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

-- Detección de proximidad: candidatos cercanos de la misma categoría (Módulo 6 - RF-6.1)
-- ST_DWithin sobre geography da distancia en metros reales; pg_trgm solo ordena, no filtra
SELECT r.id, r.titulo, r.foto_url,
       ST_Distance(r.location::geography, ST_MakePoint(:lng, :lat)::geography) AS dist_m,
       similarity(r.titulo, :titulo) AS sim
FROM reports r
WHERE r.category_id = :category_id
  AND r.deleted_at IS NULL
  AND r.created_at >= NOW() - (:ventana_dias || ' days')::interval
  AND ST_DWithin(
        r.location::geography,
        ST_MakePoint(:lng, :lat)::geography,
        (SELECT radio_proximidad_m FROM categories WHERE id = :category_id)
      )
ORDER BY sim DESC, dist_m ASC;
```
