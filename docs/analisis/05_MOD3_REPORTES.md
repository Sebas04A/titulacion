# Módulo 3: Gestión de Reportes Ciudadanos

## Alcance
Captura, procesamiento y almacenamiento de la información enviada por los ciudadanos. Incluye formulario dinámico, taxonomía de categorías, captura/compresión de fotos, vinculación espacial y gestión de estados del reporte.

---

## RF-3.1: Formulario Dinámico de Creación de Reporte

### Campos de Datos

| Campo | Tipo | Validación | Obligatorio |
|-------|------|------------|-------------|
| Categoría | Select / Chips | De la lista definida en RF-3.2 | ✅ |
| Título / Descripción breve | Texto libre | Mín. 10, máx. 280 caracteres | ✅ |
| Fecha/Hora | Timestamp | Capturada automáticamente | ✅ (auto) |
| Fotografía | Imagen | Comprimida ≤500KB | ❌ (Opcional) |
| Ubicación | Coordenadas | Del mapa (Módulo 2) | ✅ (auto) |

### Regla de Negocio
- El formulario es accesible **únicamente para usuarios autenticados** (RF-1.1)
- Si un invitado intenta acceder → redirigir al flujo de login

---

## RF-3.2: Taxonomía de Incidentes (Categorización)

### Categorías del Sistema

| Categoría | Tipo | Color | Ícono |
|-----------|------|-------|-------|
| Seguridad (Robos/Asaltos) | Negativa | `#E53E3E` | `shield-alert` |
| Movilidad (Baches/Semáforos) | Negativa | `#ED8936` | `traffic-cone` |
| Infraestructura Dañada | Negativa | `#A0AEC0` | `building-crack` |
| Eventos Comunitarios | Positiva | `#48BB78` | `calendar-heart` |
| Ferias Barriales | Positiva | `#4299E1` | `store` |
| Limpieza Comunitaria | Positiva | `#38B2AC` | `sparkles` |

### Criterio de Aceptación
- Cada categoría tiene un **ícono** y **color hexadecimal** específico para su representación en el mapa (Módulo 2)

---

## RF-3.3: Captura y Procesamiento de Evidencia Fotográfica

### Especificación Técnica (PWA)
- Input de archivos con atributo: `accept="image/*;capture=camera"` para disparar cámara nativa
- **Optimización en cliente** (antes de subir):
  - Redimensionar imagen: máximo **1080px de ancho**
  - Comprimir a **WebP** o **JPEG al 70%**
  - Tamaño final: **≤500KB**

### Regla de Negocio
- La fotografía es **opcional** para facilitar reportes rápidos en situaciones de urgencia, aunque se recomienda para mayor validez.

---

## RF-3.4: Vinculación Espacial de la Evidencia

### Proceso de Guardado
1. Sistema recupera `latitud` y `longitud` del marcador del mapa
2. Valida nuevamente que esté dentro del DMQ (RF-2.3)
3. Genera objeto JSON: `UserID + Coordenadas + DatosFormulario + URL_Imagen`

### Post-condición
- Tras envío exitoso → mensaje de éxito + limpiar formulario (evitar envíos duplicados)

---

## RF-3.5: Almacenamiento y Gestión de Estados (Backend)

### Procesamiento
- Backend recibe la solicitud y almacena en **PostgreSQL + PostGIS**
- La foto se sube a **Supabase Storage** y se guarda la URL pública

### Estados del Reporte (Lifecycle)

| Estado | Visible en mapa | Descripción |
|--------|----------------|-------------|
| `activo` | ✅ | Visible para todos inmediatamente |
| `archivado` | ❌ | Oculto (acción manual desde DB por moderación) |

### Regla de Negocio
- Opcionalmente, los reportes pueden tener "fecha de caducidad" (ej: ocultar baches después de 30 días sin actualizaciones) — **para MVP todos se mantienen visibles**

---

## RF-3.6: Galería de Visualización y Detalle

### Componentes de la Ficha del Reporte
- **Cabecera**: Ícono de categoría + fecha/tiempo transcurrido (ej: "Hace 2 horas")
- **Cuerpo**: Imagen a pantalla completa o lightbox + descripción textual
- **Footer**: Dirección geocodificada + botón compartir
- **Autor**: Nombre del ciudadano (opcional: "Anónimo" según configuración de privacidad)

### Diseño
- **Mobile**: Bottom Sheet (panel inferior) o Modal (80% de pantalla)
- **Desktop**: Sidebar lateral

---

## Historias de Usuario Relacionadas
- **HU-08**: Formulario de Incidencias/Eventos
- **HU-09**: Captura y Optimización de Fotografía
- **HU-10**: Validación Estricta de Geofencing (DMQ)
