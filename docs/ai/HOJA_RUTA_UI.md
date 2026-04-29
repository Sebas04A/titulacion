# 🗺️ Hoja de Ruta UI (Fases Pendientes)

Este documento registra las fases de trabajo de interfaz que quedaron pendientes tras la consolidación de la identidad visual. Debe ser consultado por cualquier agente de IA que trabaje en el frontend para asegurar que se completen los estándares de calidad definidos.

---

## FASE 6 — AppShell y Chrome Móvil
El objetivo es crear el marco estructural de la aplicación para que deje de ser un conjunto de páginas sueltas.

- [ ] **6.1 Componente AppShell:** Crear `frontend/src/components/UI/AppShell/AppShell.jsx`.
  - Debe incluir un `TopBar` (Logo + Perfil/Login).
  - Slot principal `<main>` para el contenido de las rutas.
  - Portales dedicados para `Banners` y `Toasts`.
- [ ] **6.2 Safe Areas:** Aplicar `env(safe-area-inset-*)` en el TopBar y elementos fijos para asegurar compatibilidad con dispositivos con notch (iPhone).
- [ ] **6.3 Layouts Especializados:**
  - **Vista de Mapa:** Debe forzar `100dvh` y `full-bleed`.
  - **Vistas de Contenedor (Forms):** Centradas, max-width 480px, padding lateral `var(--space-4)`.
- [ ] **6.4 Gestión de Temas:** Implementar hook `useTheme()` con persistencia en `localStorage`. Aplicar atributo `data-theme` en la etiqueta `<html>`.

---

## FASE 7 — Patrones de Feedback Global
Conectar la lógica del sistema con la interfaz de usuario de forma coherente.

- [ ] **7.1 Unauthorized Toast:** Conectar el evento `auth:unauthorized` de `App.jsx` a un Toast informativo antes de redirigir al login.
- [ ] **7.2 Axios Interceptors:** Enlazar el `friendlyMessage` de los interceptores de API directamente a Toasts de advertencia globales.
- [ ] **7.3 Offline Mode:** Preparar un `Banner` ámbar persistente que escuche `navigator.onLine`.
- [ ] **7.4 Empty States:** Implementar estados vacíos con el tono de voz vecinal en el `ProfilePage` y futuras listas.

---

## FASE 8 — Motion y Animación
Refinar la interactividad manteniendo el rendimiento y la accesibilidad.

- [ ] **8.1 Auditoría de Movimiento:** Asegurar que todas las animaciones de `framer-motion` respeten `prefers-reduced-motion`.
- [ ] **8.2 Uso de Tokens:** Reemplazar duraciones y curvas hardcodeadas en CSS por `var(--motion-*)` y `var(--ease-*)`.
- [ ] **8.3 QA de Animación:** Verificar que las transiciones pesadas (>120ms) colapsen a fundidos simples en modo de accesibilidad.

---

## FASE 9 — QA de Accesibilidad (a11y)
Garantizar que la aplicación sea usable para todos.

- [ ] **9.1 Lighthouse:** Alcanzar un score de Accesibilidad ≥ 95 en todas las rutas principales.
- [ ] **9.2 Teclado:** Validar el `tab-order` completo en formularios y asegurar que `Esc` cierre todos los elementos superpuestos (modales, sheets, banners).
- [ ] **9.3 Contraste:** Auditoría final con herramientas tipo *axe DevTools* (Mínimo 4.5:1 para texto cuerpo).
- [ ] **9.4 Lector de Pantalla:** Verificación básica de jerarquía de títulos (`h1`-`h6`) y etiquetas ARIA en flujos críticos.

---

## FASE 10 — Cierre de Documentación
- [ ] **10.1 Sistema de Diseño:** Asegurar que cualquier componente nuevo tenga su anatomía en `docs/analisis/13_SISTEMA_DISENO.md`.
- [ ] **10.2 Decisiones:** Registrar cualquier cambio de lógica visual en `docs/gestion/DECISIONES.md`.
- [ ] **10.3 Changelog:** Mantener el historial de UI actualizado en cada incremento.

---

> **Nota para la IA:** No improvises sobre estos puntos. Si una tarea requiere una tecnología nueva o un cambio en la identidad, solicita un Checkpoint al usuario.
