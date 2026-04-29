# Incremento 2: Identidad y Acceso

## Objetivo
Implementar el sistema completo de autenticación: registro tradicional, Google SSO, gestión de JWT, control de acceso RBAC y perfil de usuario.

## Módulo
Módulo 1 — Gestión de Identidad y Acceso

## RFs Cubiertos
RF-1.1 | RF-1.2 | RF-1.3 | RF-1.4 | RF-1.5 | RF-1.6 | RF-1.7

## HUs Satisfechas
HU-01 | HU-02 | HU-03 | HU-04

## Dependencias
- **I1 (Fundación)**: Proyecto base, DB con tabla `users`

## Tareas Técnicas

### Backend
- [x] Implementar endpoint `POST /api/auth/register` (RF-1.1)
  - [x] Validar formato email, contraseña, aceptación de términos
  - [x] Hashing con BCrypt/Argon2
  - [x] Retornar JWT al registrarse
- [x] Implementar endpoint `POST /api/auth/login` (RF-1.3)
  - [x] Validar credenciales
  - [x] Mensaje genérico: "Credenciales incorrectas"
  - [x] Rate limiting (5 intentos)
- [x] Implementar endpoint `POST /api/auth/google` (RF-1.2)
  - [x] Verificar `id_token` con Google
  - [x] Crear usuario o vincular cuenta existente
  - [x] Retornar JWT propio
- [x] Implementar generación de JWT (RF-1.4)
  - [x] Header HS256, Payload: user_id, role, exp (7 días)
- [x] Implementar middleware de autenticación
  - [x] Verificar JWT en header `Authorization: Bearer`
  - [x] Inyectar `current_user` en request
- [x] Implementar endpoint `GET /api/auth/me` (RF-1.5)
  - [x] Retornar datos del perfil
- [x] Implementar endpoint `DELETE /api/auth/me` (RF-1.5)
  - [x] Derecho al olvido (LOPDP)
- [x] Implementar flujos de Recuperación de Contraseña (RF-1.8)
  - [x] `POST /api/auth/forgot-password` (Stateless JWT)
  - [x] `POST /api/auth/reset-password`

### Frontend
- [x] Crear página de Login/Registro con formulario
- [x] Implementar validaciones client-side
- [x] Integrar botón "Continuar con Google" (Supabase Auth o Implementación Propia)
- [x] Crear `AuthContext` con estado de sesión
- [x] Guardar JWT en LocalStorage (RF-1.7)
- [x] Implementar modo invitado (RF-1.6, HU-03)
  - [x] Mapa visible sin JWT
  - [ ] Modal "Inicia sesión" si intenta crear reporte (Diferido a Incremento 3 junto con el Mapa Core)
- [x] Implementar cierre de sesión (HU-04)
  - [x] Eliminar JWT + volver a modo invitado
- [x] Crear vista "Mi Perfil" básica (RF-1.5)
- [x] Vistas de Recuperación de Cuenta (HU-05)
  - [x] `ForgotPasswordPage` (Ingreso de email)
  - [x] `ResetPasswordPage` (Ingreso de nueva clave con token)

## Criterios de Aceptación
- [x] Un usuario puede registrarse con email/contraseña
- [x] Un usuario puede hacer login con Google
- [x] JWT se genera y valida correctamente
- [x] Rutas protegidas rechazan peticiones sin JWT (401)
- [x] Invitado ve el mapa pero no puede crear reportes
- [x] Cierre de sesión limpia el estado completamente

## Notas de Implementación
- Consultar: [03_MOD1_IDENTIDAD.md](../../analisis/03_MOD1_IDENTIDAD.md)
- Sanitizar todos los inputs (XSS, SQL Injection)
- No revelar si es error de email o contraseña en login
