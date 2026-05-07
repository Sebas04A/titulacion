# Diagramas de Secuencia

## Proceso 1: Autenticación Federada y Generación de Sesión (SSO)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant PWA as PWA (React)
    participant G as Google OAuth 2.0
    participant API as FastAPI
    participant DB as PostgreSQL
    participant SA as Supabase Auth

    U->>PWA: Clic en "Continuar con Google"
    PWA->>G: Redirigir a flujo OAuth 2.0
    G->>U: Pantalla de consentimiento
    U->>G: Autoriza acceso
    G->>PWA: Retorna id_token + access_token
    PWA->>API: POST /api/auth/google {id_token}
    API->>G: Verificar id_token (Google API)
    G-->>API: Datos del usuario (sub, email, nombre, foto)
    API->>DB: SELECT * FROM users WHERE google_sub = :sub
    
    alt Usuario no existe
        API->>DB: INSERT INTO users (nombre, email, google_sub, auth_provider='google')
    else Usuario existe
        API->>DB: UPDATE users SET last_login = NOW()
    end

    API->>API: Generar JWT propio (user_id, role, exp)
    API-->>PWA: 200 OK {jwt, user}
    PWA->>PWA: Guardar JWT en LocalStorage
    PWA->>U: Redirigir al mapa (modo autenticado)
```

---

## Proceso 2: Creación de Reporte y Validación Espacial

```mermaid
sequenceDiagram
    participant U as Usuario
    participant PWA as PWA (React)
    participant TF as Turf.js
    participant API as FastAPI
    participant PG as PostGIS
    participant SB as Supabase Storage

    U->>PWA: Selecciona ubicación en el mapa
    PWA->>TF: Point-in-Polygon (coordenadas, polígono DMQ)
    
    alt Fuera del DMQ
        TF-->>PWA: false
        PWA->>U: Alerta roja: "Ubicación inválida. Solo DMQ"
        PWA->>PWA: Desactivar botón "Enviar"
    else Dentro del DMQ
        TF-->>PWA: true
        PWA->>U: Habilitar formulario de reporte
    end

    U->>PWA: Toma foto con cámara nativa
    PWA->>PWA: Comprimir imagen (≤500KB, WebP/JPEG 70%)
    U->>PWA: Completa formulario (categoría, descripción)
    U->>PWA: Presiona "Enviar"

    PWA->>API: POST /api/reports {jwt, datos, foto, coordenadas}
    API->>API: Verificar JWT
    API->>PG: ST_Contains(polígono_DMQ, punto_usuario)
    
    alt Validación backend falla
        PG-->>API: false
        API-->>PWA: 400 Bad Request
    else Validación OK
        PG-->>API: true
        API->>SB: Upload foto al bucket
        SB-->>API: URL pública de la foto
        API->>PG: INSERT INTO reports (user_id, category_id, titulo, location, foto_url)
        PG-->>API: report_id
        API-->>PWA: 201 Created {report}
        PWA->>U: Toast verde: "Reporte enviado exitosamente"
        PWA->>PWA: Limpiar formulario
    end
```

---

## Proceso 3: Recuperación Espacial Eficiente (Bounding Box)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant ML as MapLibre GL JS
    participant PWA as PWA (React)
    participant API as FastAPI
    participant PG as PostGIS

    U->>ML: Mueve el mapa / cambia zoom
    ML->>ML: Evento 'moveend' disparado
    ML->>PWA: getBounds() → {north, south, east, west}
    PWA->>PWA: Debounce (300ms)
    PWA->>API: GET /api/reports?n=:north&s=:south&e=:east&w=:west
    API->>PG: SELECT * FROM reports WHERE location && ST_MakeEnvelope(:w, :s, :e, :n, 4326) AND estado = 'activo'
    PG-->>API: Array de reportes dentro del bounding box
    API-->>PWA: 200 OK {reports[]}
    PWA->>ML: Actualizar GeoJSONSource (cluster: true)
    ML->>ML: Re-render de capas Circle (clusters) + Symbol (individuales) en GPU
    ML->>U: Mapa actualizado con reportes visibles
```
