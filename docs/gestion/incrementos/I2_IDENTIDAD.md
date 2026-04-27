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
- [ ] Implementar endpoint `POST /api/auth/register` (RF-1.1)
  - [ ] Validar formato email, contraseña, aceptación de términos
  - [ ] Hashing con BCrypt/Argon2
  - [ ] Retornar JWT al registrarse
- [ ] Implementar endpoint `POST /api/auth/login` (RF-1.3)
  - [ ] Validar credenciales
  - [ ] Mensaje genérico: "Credenciales incorrectas"
  - [ ] Rate limiting (5 intentos)
- [ ] Implementar endpoint `POST /api/auth/google` (RF-1.2)
  - [ ] Verificar `id_token` con Google
  - [ ] Crear usuario o vincular cuenta existente
  - [ ] Retornar JWT propio
- [ ] Implementar generación de JWT (RF-1.4)
  - [ ] Header HS256, Payload: user_id, role, exp (7 días)
- [ ] Implementar middleware de autenticación
  - [ ] Verificar JWT en header `Authorization: Bearer`
  - [ ] Inyectar `current_user` en request
- [ ] Implementar endpoint `GET /api/auth/me` (RF-1.5)
  - [ ] Retornar datos del perfil
- [ ] Implementar endpoint `DELETE /api/auth/me` (RF-1.5)
  - [ ] Derecho al olvido (LOPDP)

### Frontend
- [ ] Crear página de Login/Registro con formulario
- [ ] Implementar validaciones client-side
- [ ] Integrar botón "Continuar con Google" (Supabase Auth)
- [ ] Crear `AuthContext` con estado de sesión
- [ ] Guardar JWT en LocalStorage (RF-1.7)
- [ ] Implementar modo invitado (RF-1.6, HU-03)
  - [ ] Mapa visible sin JWT
  - [ ] Modal "Inicia sesión" si intenta crear reporte
- [ ] Implementar cierre de sesión (HU-04)
  - [ ] Eliminar JWT + volver a modo invitado
- [ ] Crear vista "Mi Perfil" básica (RF-1.5)

## Criterios de Aceptación
- [ ] Un usuario puede registrarse con email/contraseña
- [ ] Un usuario puede hacer login con Google
- [ ] JWT se genera y valida correctamente
- [ ] Rutas protegidas rechazan peticiones sin JWT (401)
- [ ] Invitado ve el mapa pero no puede crear reportes
- [ ] Cierre de sesión limpia el estado completamente

## Notas de Implementación
- Consultar: [03_MOD1_IDENTIDAD.md](../../analisis/03_MOD1_IDENTIDAD.md)
- Sanitizar todos los inputs (XSS, SQL Injection)
- No revelar si es error de email o contraseña en login
