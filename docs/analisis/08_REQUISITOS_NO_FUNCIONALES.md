# Requisitos No Funcionales

## 1. Seguridad (Security)

> Pilar más crítico dado la naturaleza de los reportes (denuncias de seguridad) y la legislación ecuatoriana.

| ID | Requisito | Especificación |
|----|-----------|----------------|
| **RNF-1.1** | Cumplimiento LOPDP | Datos sensibles (correo, ubicación, nombres) bajo principios de juridicidad y confidencialidad |
| **RNF-1.2** | Cifrado en tránsito y reposo | Comunicación vía **HTTPS/TLS 1.3**. Contraseñas con **Argon2** o **BCrypt** (costo mínimo 12) |
| **RNF-1.3** | Gestión de JWT | Invalidación automática tras **7 días** de inactividad. Firma digital **HMAC SHA-256** |
| **RNF-1.4** | Sanitización | Validación de esquemas (Joi/Zod) contra **SQL Injection** y **XSS**, especialmente en campo "Descripción" |

---

## 2. Rendimiento y Eficiencia (Performance)

> Para uso "en la calle", la velocidad es fundamental.

| ID | Requisito | Métrica |
|----|-----------|---------|
| **RNF-2.1** | First Contentful Paint (FCP) | **<1.5 segundos** en 4G promedio de Quito |
| **RNF-2.2** | Time to Interactive (TTI) | **<3 segundos** desde apertura de la app |
| **RNF-2.3** | Payload multimedia | Foto comprimida **≤500KB** antes de enviar |
| **RNF-2.4** | Concurrencia | **≥50 usuarios** simultáneos sin degradar respuesta >500ms |

---

## 3. Usabilidad y Accesibilidad (Usability)

| ID | Requisito | Especificación |
|----|-----------|----------------|
| **RNF-3.1** | Diseño responsivo | Funcional desde **320px** de ancho (móviles antiguos). Filosofía **Mobile-First** |
| **RNF-3.2** | WCAG 2.1 nivel AA | Contraste mínimo **4.5:1**. Fuente mínima **16px** para texto de lectura |
| **RNF-3.3** | Regla de 3 clics | Máximo **3 taps** para enviar un reporte desde la pantalla principal |
| **RNF-3.4** | Feedback de usuario | Toast/Snackbar visible **≥3 segundos** en cada acción crítica |

---

## 4. Disponibilidad y Fiabilidad (Availability & Reliability)

| ID | Requisito | Especificación |
|----|-----------|----------------|
| **RNF-4.1** | Integridad de datos geoespaciales | **Rollback** si el servidor cae durante transacción (no reportes parciales) |
| **RNF-4.2** | Manejo de errores críticos | Sin crashes. Errores de red capturados → activar **modo offline** (Módulo 5) |

---

## 5. Mantenibilidad y Portabilidad (Maintainability)

| ID | Requisito | Especificación |
|----|-----------|----------------|
| **RNF-5.1** | Documentación del código | Guía de estilos (Airbnb JS, PEP 8 Python). **JSDoc** en funciones principales |
| **RNF-5.2** | Arquitectura modular | Capas separadas: Controladores / Servicios / Modelos. Módulos independientes |
| **RNF-5.3** | Compatibilidad de navegadores | Últimas 2 versiones de **Chrome** y **Safari** (iOS) — los más usados en Ecuador |

---

## Checklist Rápido por Módulo

Use esta tabla para verificar que cada módulo cumple los RNFs aplicables:

| RNF | Mod 1 | Mod 2 | Mod 3 | Mod 4 | Mod 5 |
|-----|-------|-------|-------|-------|-------|
| RNF-1.1 LOPDP | ✅ | — | ✅ | — | — |
| RNF-1.2 Cifrado | ✅ | — | ✅ | — | ✅ |
| RNF-1.3 JWT | ✅ | — | ✅ | ✅ | ✅ |
| RNF-1.4 Sanitización | ✅ | — | ✅ | — | — |
| RNF-2.1 FCP | — | ✅ | — | — | ✅ |
| RNF-2.3 Payload | — | — | ✅ | — | — |
| RNF-3.1 Responsivo | ✅ | ✅ | ✅ | ✅ | ✅ |
| RNF-3.3 3 clics | — | ✅ | ✅ | — | — |
| RNF-3.4 Feedback | ✅ | ✅ | ✅ | ✅ | ✅ |
| RNF-4.2 Sin crash | ✅ | ✅ | ✅ | ✅ | ✅ |
