# 📊 Seguimiento de Cambios UI (Fases 6-10)

Este archivo registra todos los archivos creados o modificados durante la ejecución de la Hoja de Ruta UI para facilitar la auditoría y revisión.

## FASE 6 — AppShell y Chrome Móvil
- **[NUEVO]** `frontend/src/hooks/useTheme.js`: Lógica de temas (Light/Dark) y persistencia.
- **[NUEVO]** `frontend/src/components/UI/AppShell/AppShell.jsx`: Marco estructural global.
- **[NUEVO]** `frontend/src/styles/components/app-shell.css`: Estilos del AppShell y Safe Areas.
- **[MODIFICADO]** `frontend/src/App.jsx`: Integración de AppShell y useTheme.
- **[MODIFICADO]** `frontend/src/pages/MapPage.jsx`: Eliminación de botones de auth redundantes.
- **[MODIFICADO]** `docs/gestion/DECISIONES.md`: Registro de ADR-006.
- **[MODIFICADO]** `docs/gestion/CHANGELOG.md`: Registro de hitos Fase 6.

## FASE 7 — Patrones de Feedback Global
- **[MODIFICADO]** `frontend/src/components/UI/Toast/ToastProvider.jsx`: Soporte para lanzar Toasts vía `CustomEvent` desde fuera de React.
- **[MODIFICADO]** `frontend/src/services/authService.js`: Interceptores de Axios ahora lanzan Toasts en errores de red y 401.
- **[NUEVO]** `frontend/src/components/UI/AppShell/OfflineBanner.jsx`: Componente que detecta pérdida de conexión.
- **[MODIFICADO]** `frontend/src/components/UI/Banner/Banner.jsx`: Extensión para soportar iconos personalizados (ej. WifiOff).
- **[MODIFICADO]** `frontend/src/components/UI/AppShell/AppShell.jsx`: Integración de `OfflineBanner`.
- **[MODIFICADO]** `frontend/src/pages/Auth/ProfilePage.jsx`: Inclusión de sección "Mis Reportes" con `EmptyState` vecinal.
- **[MODIFICADO]** `docs/gestion/CHANGELOG.md`: Registro de hitos Fase 7.

## FASE 8 — Motion y Animación
- **[NUEVO]** `frontend/src/utils/motion.js`: Utilidad para leer tokens CSS y gestionar transiciones a11y.
- **[MODIFICADO]** `frontend/src/components/UI/Modal/Modal.jsx`: Soporte para movimiento reducido y eliminación de literales.
- **[MODIFICADO]** `frontend/src/components/UI/BottomSheet/BottomSheet.jsx`: Soporte para movimiento reducido y eliminación de literales.
- **[MODIFICADO]** `frontend/src/components/UI/Toast/Toast.jsx`: Soporte para movimiento reducido y eliminación de literales.
- **[MODIFICADO]** `frontend/src/components/UI/Banner/Banner.jsx`: Soporte para movimiento reducido y eliminación de literales.
- **[MODIFICADO]** `frontend/src/styles/components/app-shell.css`: Corrección de sintaxis.

## FASE 9 — QA de Accesibilidad (a11y)
- **[MODIFICADO]** `frontend/src/components/UI/BottomSheet/BottomSheet.jsx`: Implementación de Focus Trap y gestión de foco inicial.
- **[MODIFICADO]** `frontend/src/components/UI/AppShell/AppShell.jsx`: Mejora de accesibilidad en el logo (aria-label + Enter key).
- **[MODIFICADO]** `frontend/src/styles/tokens.css`: Añadidos tokens de contraste fuerte (`--color-*-strong`).
- **[MODIFICADO]** `frontend/src/styles/components/banner.css`: Uso de colores contrastados para cumplir WCAG AA.
- **[MODIFICADO]** `frontend/src/styles/components/toast.css`: Uso de colores contrastados para iconos.
- **[NUEVO]** `docs/gestion/AUDITORIA_A11Y_FASE_9.md`: Informe detallado de cumplimiento y evidencia técnica.

## FASE 10 — Cierre de Documentación
- **[MODIFICADO]** `docs/analisis/13_SISTEMA_DISENO.md`: Catálogo de componentes y tokens de contraste fuertes añadidos.
- **[MODIFICADO]** `docs/gestion/DECISIONES.md`: Registro de ADR-007 (Accesibilidad y Motion).
- **[MODIFICADO]** `docs/gestion/CHANGELOG.md`: Añadidos los hitos de las fases 7, 8 y 9.

---

*Última actualización: 2026-04-28*
