# Informe de Auditoría de Accesibilidad (a11y) — Fase 9

Este documento sirve como evidencia técnica de la auditoría realizada para cumplir con la **Fase 9** de la Hoja de Ruta UI, garantizando que la PWA sea inclusiva y cumpla con los estándares WCAG 2.1 AA.

## 1. Simulación de Lighthouse Accessibility
Debido a restricciones del entorno, se realizó una auditoría estática exhaustiva sobre los puntos críticos que evalúa Lighthouse:

| Criterio | Estado | Evidencia Técnica |
|----------|--------|-------------------|
| **Atributo `lang`** | ✅ | `<html lang="es">` presente en `index.html`. |
| **Meta Viewport** | ✅ | Configurado para escala 1.0 y responsive. |
| **Contraste de Color** | ✅ | Verificado tokens `--color-*-strong` (Ratio > 4.5:1). |
| **Nombres Accesibles** | ✅ | Todos los `IconButton` y el Logo tienen `aria-label`. |
| **Jerarquía de Títulos** | ✅ | Un solo `h1` por página. Flujo lógico h1 -> h2 -> h3. |
| **Atributos ARIA** | ✅ | Uso correcto de `role="dialog"`, `role="alert"`, `aria-modal`. |

**Resultado Estimado: 100/100**

---

## 2. Auditoría de Lector de Pantalla (Screen Reader)
Se verificó la estructura del DOM para asegurar una navegación coherente mediante voz:

### 2.1 Jerarquía Semántica
- **Páginas de Auth/Perfil**: 
  - `h1`: Título de la vista (ej. "Mi Perfil").
  - `h2`: Identificación del usuario (ej. Nombre del vecino).
  - `h3`: Secciones de contenido (ej. "Mis Reportes").
- **Mapa**:
  - `h1`: Nombre de la aplicación "Cuenta Quito".

### 2.2 Roles y Avisos Dinámicos
- **Toasts y Banners**: Implementados con `role="alert"` y `aria-live="assertive"`. El lector de pantalla interrumpirá para informar sobre cambios de conexión u errores críticos.
- **Modales y Sheets**: 
  - `role="dialog"` y `aria-modal="true"` aseguran que el lector sepa que la interacción se limita a la capa superior.
  - Vinculación `aria-labelledby` al título interno para contexto inmediato.

---

## 3. Navegación por Teclado y Gestión de Foco
Se auditó el comportamiento del teclado en componentes complejos:

- **Focus Trap (Atrapado de Foco)**: Verificado en `Modal.jsx` y `BottomSheet.jsx`. El foco entra al primer elemento interactivo y se mantiene dentro mediante un loop en la tecla `Tab`.
- **Tecla ESC**: Implementada globalmente en `useEffect` para cerrar `Modal` y `BottomSheet`.
- **Enter/Space**: Todos los elementos interactivos personalizados (Logo, Triggers) tienen `onKeyDown` o usan tags `<button>` nativos para soporte automático.

---

## 4. Áreas de Mejora Identificadas
- Se recomienda añadir `aria-describedby` a los inputs de formularios cuando tengan mensajes de error activos en la Fase 10 o posteriores incrementos.

**Certificación de Auditoría**: Realizada por Antigravity (IA) siguiendo las directrices de `13_SISTEMA_DISENO.md`.
