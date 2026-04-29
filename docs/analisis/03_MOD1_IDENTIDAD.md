# Módulo 1: Gestión de Identidad y Acceso

## Alcance
Este módulo gestiona cómo el sistema reconoce y autoriza a los ciudadanos de Quito. Cubre registro, autenticación (tradicional + Google SSO), gestión de sesiones JWT, control de acceso basado en roles (RBAC) y perfil de usuario.

---

## RF-1.1: Registro de Cuenta Tradicional

### Datos de Entrada (Payload)
| Campo | Tipo | Validación |
|-------|------|------------|
| `nombre` | String | Obligatorio, máx. 100 caracteres |
| `email` | String | RFC 5322, único en BD |
| `password` | String | Mín. 8 caracteres, ≥1 mayúscula, ≥1 número |
| `sector_residencia` | String | Opcional, lista de parroquias de Quito |

### Proceso
1. Usuario completa el formulario
2. Sistema valida que el correo no exista en la BD
3. Se aplica hashing **Argon2** o **BCrypt** a la contraseña
4. Se crea el registro con rol `"ciudadano"`

### Regla de Negocio
- El registro **solo es exitoso** si el usuario acepta explícitamente la Política de Privacidad y Tratamiento de Datos Personales (conforme a la **LOPDP de Ecuador**)
- Checkbox obligatorio de aceptación de términos

---

## RF-1.2: Autenticación Federada (Google SSO)

### Proceso
1. Usuario hace clic en "Continuar con Google"
2. Sistema redirige al flujo de **OAuth 2.0**
3. Tras autorización, se recibe `id_token` y `access_token`
4. Se extraen: `sub` (ID único), `email`, `given_name`, `family_name`, `picture`
5. **Sincronización**: Si el usuario no existe → se crea automáticamente. Si ya existe → se inicia sesión vinculando la cuenta

### Post-condición
- El sistema emite un **JWT propio** para la sesión interna, independiente del token de Google

---

## RF-1.3: Validación y Seguridad de Credenciales

### Validaciones Técnicas
- **Rate Limiting**: Bloqueo temporal de IP tras **5 intentos fallidos** de login (prevención de fuerza bruta)
- **Sanitización**: Limpieza de inputs contra **SQL Injection** y **XSS** en login/registro

### Regla de Negocio
- Mensaje genérico en error: `"Credenciales incorrectas"` (no revelar si es correo o contraseña)

---

## RF-1.4: Generación y Gestión de Tokens (JWT)

### Especificación del Token
| Componente | Valor |
|------------|-------|
| **Header** | Algoritmo `HS256` |
| **Payload** | `user_id`, `role` (ciudadano/invitado), `exp` (7 días) |
| **Firma** | Secreta, almacenada en variables de entorno |

### Comportamiento en la PWA
- Token enviado en header: `Authorization: Bearer <token>`
- Se envía en cada petición HTTP a rutas protegidas (ej: crear reporte)

---

## RF-1.5: Perfil de Usuario Básico

### Funcionalidades
- Visualizar datos básicos: nombre, correo, foto (si viene de Google)
- **Historial de reportes**: lista de incidencias creadas con estado actual
- **Eliminación de cuenta**: derecho al olvido conforme a LOPDP

---

## RF-1.6: Control de Acceso Diferenciado (RBAC)

### Matriz de Permisos

| Acción | Invitado | Ciudadano |
|--------|----------|-----------|
| Ver mapa de Quito | ✅ | ✅ |
| Filtrar por categoría | ✅ | ✅ |
| Ver detalle de reporte | ✅ | ✅ |
| Crear nuevo reporte | ❌ | ✅ |
| Subir evidencia (foto) | ❌ | ✅ |
| Ver mi perfil | ❌ | ✅ |

---

## RF-1.7: Persistencia de Sesión Offline (PWA)

### Comportamiento
1. Al iniciar sesión, el JWT se guarda en **LocalStorage**
2. El **Service Worker** intercepta peticiones; si el token sigue vigente, permite navegación por vistas cacheadas incluso sin internet

### Regla
- El usuario no debe ser expulsado si pierde conexión momentáneamente

---

## RF-1.8: Recuperación de Credenciales (Stateless)

### Proceso de Olvidé mi Contraseña
1. Usuario ingresa su correo en la vista de *Recuperar Contraseña*.
2. El sistema verifica si el correo existe y si el usuario está registrado con el método "local" (no SSO).
3. El sistema genera un JWT temporal (15 minutos) que incluye una firma parcial del hash de la contraseña actual del usuario.
4. El backend imprime/envía el link de restablecimiento con el token.

### Proceso de Restablecimiento
1. El usuario hace clic en el link y el React Router extrae el token de los parámetros de búsqueda (Ej: `?token=abc...`).
2. El usuario define una nueva contraseña válida (RF-1.1).
3. El servidor recibe la petición, valida la firma (asegurándose de que el hash del usuario no haya cambiado desde que se emitió el token).
4. El servidor cifra y guarda la nueva contraseña, auto-invalidando instantáneamente el token.

---

## Historias de Usuario Relacionadas
- **HU-01**: Registro Tradicional de Ciudadano
- **HU-02**: Autenticación Federada (Google SSO)
- **HU-03**: Navegación en Modo Invitado
- **HU-04**: Cierre de Sesión Seguro
- **HU-05**: Recuperación de Contraseña Olvidada
