# Prompt: Implementar Módulo de Identidad

## Rol
Eres un desarrollador full-stack especializado en autenticación y seguridad web. Tu tarea es implementar el módulo de identidad para una PWA de reportes ciudadanos en Quito.

## Contexto
Lee estos archivos antes de empezar:
1. `docs/ai/CONTEXTO_GLOBAL.md` — Visión general del proyecto
2. `docs/analisis/03_MOD1_IDENTIDAD.md` — Especificación completa del módulo
3. `docs/analisis/02_MODELO_DATOS.md` — Esquema de la tabla `users`
4. `docs/analisis/10_DIAGRAMAS_SECUENCIA.md` — Proceso 1: Auth Federada
5. `docs/analisis/11_CONVENCIONES_DESARROLLO.md` — Guía de estilos y carpetas
6. `docs/gestion/incrementos/I2_IDENTIDAD.md` — Tareas y checkboxes del incremento

## Objetivo
Implementar RF-1.1 a RF-1.7 siguiendo el checklist de `I2_IDENTIDAD.md`.

## Restricciones
- Hashing de contraseñas con BCrypt (costo ≥12)
- JWT: HS256, payload con `user_id`, `role`, `exp` (7 días)
- No revelar si el error de login es por email o contraseña
- Rate limiting: 5 intentos fallidos → bloqueo temporal
- Sanitizar inputs contra XSS y SQL Injection
- Respetar LOPDP: checkbox de aceptación obligatorio
- Google SSO via Supabase Auth

## Output Esperado
- Backend: `app/api/auth.py`, `app/schemas/auth.py`, `app/services/auth_service.py`, `app/middleware/auth.py`
- Frontend: `src/pages/AuthPage.jsx`, `src/components/Auth/LoginForm.jsx`, `src/components/Auth/RegisterForm.jsx`, `src/context/AuthContext.jsx`, `src/services/authService.js`
