# Roadmap — Metodología Incremental

## Estado Actual: Todos los incrementos completados con éxito ✅

---

## Diagrama de Dependencias

```mermaid
graph LR
    I1["I1: Fundación"] --> I2["I2: Identidad"]
    I1 --> I3["I3: Mapa Core"]
    I2 --> I4["I4: Reportes"]
    I3 --> I4
    I4 --> I5["I5: Visualización"]
    I5 --> I6["I6: PWA / Offline"]
    I6 --> I7["I7: Geocolaboración"]
    I7 --> I8["I8: Gamificación"]

    style I1 fill:#48BB78,color:#fff
    style I2 fill:#48BB78,color:#fff
    style I3 fill:#48BB78,color:#fff
    style I4 fill:#48BB78,color:#fff
    style I5 fill:#48BB78,color:#fff
    style I6 fill:#48BB78,color:#fff
    style I7 fill:#48BB78,color:#fff
    style I8 fill:#48BB78,color:#fff
```

**Leyenda**: 🔵 En progreso | ⚪ Pendiente | ✅ Completado

---

## Plan de Incrementos

### I1: Fundación ✅
- **Objetivo**: Setup completo del proyecto, base de datos y estructura de carpetas
- **Entregable**: Proyecto corriendo en local (frontend + backend + DB) sin funcionalidad
- **Detalle**: [I1_FUNDACION.md](I1_FUNDACION.md)

### I2: Identidad ✅
- **Objetivo**: Registro, login, Google SSO, JWT, RBAC
- **Módulo**: Módulo 1
- **RFs**: RF-1.1 a RF-1.7
- **HUs**: HU-01 a HU-04
- **Detalle**: [I2_IDENTIDAD.md](I2_IDENTIDAD.md)

### I3: Mapa Core ✅
- **Objetivo**: Mapa interactivo con GPS, geofencing y geocodificación
- **Módulo**: Módulo 2
- **RFs**: RF-2.1 a RF-2.7
- **HUs**: HU-05 a HU-07
- **Detalle**: [I3_MAPA_CORE.md](I3_MAPA_CORE.md)

### I4: Reportes ✅
- **Objetivo**: CRUD completo de reportes con foto y validación espacial
- **Módulo**: Módulo 3
- **RFs**: RF-3.1 a RF-3.6
- **HUs**: HU-08 a HU-10
- **Detalle**: [I4_REPORTES.md](I4_REPORTES.md)

### I5: Visualización ✅
- **Objetivo**: Bounding box, filtros, heatmap, dashboard personal
- **Módulo**: Módulo 4
- **RFs**: RF-4.1 a RF-4.6
- **HUs**: HU-11 a HU-14
- **Detalle**: [I5_VISUALIZACION.md](I5_VISUALIZACION.md)

### I6: PWA / Offline ✅
- **Objetivo**: Service Worker, IndexedDB, Background Sync, instalabilidad, Modo Anónimo y privacidad
- **Módulo**: Módulo 5
- **RFs**: RF-5.1 a RF-5.5
- **HUs**: HU-15 a HU-17
- **Detalle**: [I6_PWA_OFFLINE.md](I6_PWA_OFFLINE.md)

### I7: Geocolaboración y Calidad ✅
- **Objetivo**: Detección de proximidad, confirmaciones ciegas, comentarios comunitarios y linaje del dato
- **Módulo**: Módulo 6
- **RFs**: RF-6.1 a RF-6.5
- **HUs**: HU-18 a HU-21
- **Detalle**: [I7_GEOCOLABORACION.md](I7_GEOCOLABORACION.md)

### I8: Gamificación y Confianza ✅
- **Objetivo**: Perfil de confianza transparente, motor de logros e insignias e impacto del reporte
- **Módulo**: Módulo 7
- **RFs**: RF-7.1 a RF-7.4
- **HUs**: HU-22 a HU-24
- **Detalle**: [I8_GAMIFICACION.md](I8_GAMIFICACION.md)
