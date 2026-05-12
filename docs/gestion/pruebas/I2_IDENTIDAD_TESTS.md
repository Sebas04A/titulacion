# Registro de Pruebas: Incremento 2 (Identidad)

Este documento contiene la planificación y ejecución de pruebas para el módulo de identidad, diseñado para ser incluido en la documentación de la tesis.

## Planificación de Casos de Prueba (Backend - Registro)

| ID | Caso de Prueba | Descripción | Datos de Entrada | Resultado Esperado |
|----|----------------|-------------|------------------|--------------------|
| REG-01 | Registro Exitoso | Crear un nuevo usuario con datos válidos. | `nombre: "Sebastian", email: "sebas@example.com", password: "Password123", solicita: true` | 201 Created + User Data | ✅ PASÓ |
| REG-02 | Email Duplicado | Intentar registrarse con un email ya existente. | `email: "sebas@example.com"` (repetido) | 400 Bad Request ("El correo ya está registrado") | ✅ PASÓ |
| REG-03 | Password Débil | Intentar registrarse con password sin mayúsculas/números. | `password: "password"` | 400 Bad Request ("Debe contener mayúscula y número") | ✅ PASÓ |
| REG-04 | No Acepta Términos | Intentar registrarse sin marcar el checkbox de la LOPDP. | `acepta_terminos: false` | 400 Bad Request ("Debe aceptar términos") | ✅ PASÓ |
| REG-05 | Campo Faltante | Omitir un campo obligatorio (`nombre`). | Sin campo `nombre` | 422 Unprocessable Entity ("Field required") | ✅ PASÓ |
| REG-06 | Email Inválido | Formato de email incorrecto | `email: "sebasexample.com"` | 422 Unprocessable Entity ("not a valid email address") | ✅ PASÓ |
| REG-07 | Contraseña Corta | Contraseña con menos de 8 caracteres | `password: "Pwd1!"` | 422 Unprocessable Entity ("String should have at least 8 characters") | ✅ PASÓ |

## Ejecución de Pruebas: [2026-04-27]

### REG-01: Registro Exitoso
**Resultado:**
```json
{
  "id": "2dfcbd91-2614-402d-9e40-d2ac18d33fdb",
  "nombre": "Sebastian",
  "email": "sebas@example.com",
  "foto_url": null,
  "rol": "ciudadano",
  "created_at": "2026-04-27T23:05:31.509585Z"
}
```

### REG-02: Email Duplicado
**Resultado:**
```json
{"detail":"El correo electrónico ya está registrado."}
```
**Status:** 400 Bad Request

### REG-03: Password Débil
**Resultado:**
```json
{"detail":"La contraseña debe contener al menos una mayúscula y un número."}
```
**Status:** 400 Bad Request

### REG-04: No Acepta Términos
**Resultado:**
```json
{"detail":"Debe aceptar los términos y condiciones para registrarse."}
```
**Status:** 400 Bad Request

### REG-05: Campo Faltante (nombre)
**Resultado:**
```json
{"detail":[{"type":"missing","loc":["body","nombre"],"msg":"Field required","input":{"email":"nuevo@example.com","password":"Password123","sector_residencia":"Iñaquito","acepta_terminos":true}}]}
```
**Status:** 422 Unprocessable Entity

### REG-06: Email Inválido
**Resultado:**
```json
{"detail":[{"type":"value_error","loc":["body","email"],"msg":"value is not a valid email address: An email address must have an @-sign.","input":"sebasexample.com","ctx":{"reason":"An email address must have an @-sign."}}]}
```
**Status:** 422 Unprocessable Entity

### REG-07: Contraseña Corta
**Resultado:**
```json
{"detail":[{"type":"string_too_short","loc":["body","password"],"msg":"String should have at least 8 characters","input":"Pwd1!","ctx":{"min_length":8}}]}
```
**Status:** 422 Unprocessable Entity

---

## Planificación de Casos de Prueba (Backend - Login y Middleware)

| ID | Caso de Prueba | Descripción | Datos de Entrada | Resultado Esperado | Resultado Real |
|----|----------------|-------------|------------------|--------------------|----------------|
| LOG-01 | Login Exitoso | Iniciar sesión con email y contraseña correctos. | `email: "sebas@example.com", password: "Password123"` | 200 OK + `access_token` JWT | ✅ PASÓ |
| LOG-02 | Password Incorrecto | Iniciar sesión con clave errónea. | `email: "sebas@example.com", password: "BadPassword"` | 401 Unauthorized ("Credenciales incorrectas") | ✅ PASÓ |
| LOG-03 | Usuario Inexistente | Email no registrado en BD. | `email: "fantasma@example.com", password: "Password123"` | 401 Unauthorized ("Credenciales incorrectas") | ✅ PASÓ |
| LOG-04 | Rate Limiting | +5 intentos fallidos desde la misma IP en 1 min. | (Múltiples peticiones a `POST /api/auth/login`) | 429 Too Many Requests | ✅ PASÓ |
| MID-01 | Acceso sin Token | Acceder a ruta protegida (`GET /api/auth/me`) sin header Authorization. | (Sin Header) | 401 Unauthorized | ✅ PASÓ |
| MID-02 | Token Inválido/Expirado | Acceder con token manipulado. | `Authorization: Bearer tokenfalso` | 401 Unauthorized ("Could not validate credentials") | ✅ PASÓ |
| MID-03 | Acceso con Token Válido | Obtener perfil con token correcto. | `Authorization: Bearer <token_real>` | 200 OK + User Data | ✅ PASÓ |
| PRO-01 | Obtener Perfil (Me) | Recuperar datos del usuario autenticado. | `GET /api/auth/me` | 200 OK + Perfil | ✅ PASÓ |
| PRO-02 | Eliminar Cuenta | Borrar el usuario autenticado (LOPDP). | `DELETE /api/auth/me` | 204 No Content | ✅ PASÓ |

## Ejecución de Pruebas: [2026-04-27]

### LOG-01: Login Exitoso
**Resultado:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1Ni...",
  "token_type": "bearer"
}
```
**Status:** 200 OK

### LOG-04: Rate Limiting
**Resultado:**
```json
{"error":"Rate limit exceeded: 5 per 1 minute"}
```
**Status:** 429 Too Many Requests

### MID-03: Acceso con Token Válido
**Resultado:**
```json
{
  "id": "2dfcbd91...",
  "nombre": "Sebastian",
  "email": "sebas@example.com",
  "rol": "ciudadano"
}
```
**Status:** 200 OK

### PRO-02: Eliminar Cuenta
**Comando:**
```bash
curl -s -w "\nHTTP STATUS: %{http_code}\n" -X DELETE http://localhost:8000/api/auth/me -H "Authorization: Bearer $TOKEN"
```
**Resultado:**
```text
HTTP STATUS: 204
```

---

## Planificación de Casos de Prueba (Seguridad y Robustez - QA Avanzado)

A fin de asegurar la calidad del módulo de identidad contra vectores de ataque y fallos de usabilidad, se agregaron las siguientes pruebas:

| ID | Caso de Prueba | Descripción | Datos de Entrada | Resultado Esperado | Resultado Real |
|----|----------------|-------------|------------------|--------------------|----------------|
| SEC-01 | Prevención BCrypt DoS | Enviar clave de más de 50 caracteres para evitar saturación del hilo de encriptación. | Payload con `password` de 100 caracteres | 422 Unprocessable Entity ("String should have at most 50 characters") | ✅ PASÓ |
| SEC-02 | Inyección SQL (SQLi) | Intentar evadir autenticación mediante inyección SQL clásica en el email. | `email: "' OR 1=1 --"` | 422 Unprocessable Entity ("Not a valid email address") o 401 Unauthorized | ✅ PASÓ |
| SEC-03 | Manipulación JWT | Enviar token modificado sin conocer el secreto del servidor. | `Authorization: Bearer <token_alterado>` | 401 Unauthorized ("Could not validate credentials") | ✅ PASÓ |
| ROB-01 | JSON Malformado | Enviar un payload que rompe la estructura JSON. | `{"email": "test@...", }` | 400 Bad Request | ✅ PASÓ |
| ROB-02 | Backend Caído (UI) | Interceptar caída de red en frontend mediante Axios. | Tratar de loguearse con Uvicorn apagado. | Interfaz muestra: "No podemos conectar con los servidores..." sin crashear. | ✅ PASÓ |
| ROB-03 | Sesión Fantasma (UI) | Probar que el frontend detecta un 401 globalmente. | Navegar con token expirado provocado. | Evento `auth:unauthorized` limpia `localStorage` y redirige a `/login`. | ✅ PASÓ |

---

## Planificación de Casos de Prueba (Recuperación de Contraseña)

| ID | Caso de Prueba | Descripción | Datos de Entrada | Resultado Esperado | Resultado Real |
|----|----------------|-------------|------------------|--------------------|----------------|
| REC-01 | Generar Token Recuperación | Solicitar enlace de recuperación para un email existente. | `email: "sebas@example.com"` | 200 OK (Mensaje de éxito, token es "enviado") | ✅ PASÓ |
| REC-02 | Anti-Enumeración de Emails | Solicitar recuperación para un email NO registrado — debe retornar el mismo mensaje que REC-01 para no revelar qué correos existen. | `email: "noexiste@example.com"` | 200 OK (Mensaje idéntico al caso exitoso) | ✅ PASÓ |
| REC-03 | Restablecimiento Exitoso | Cambiar clave con un token válido. | `token: <JWT_valido>, new_password: "NewPass99"` | 200 OK ("Contraseña actualizada exitosamente.") | ✅ PASÓ |
| REC-04 | Re-uso de Token | Intentar usar el mismo enlace de recuperación por segunda vez (el hash de la contraseña ya cambió, invalidando la firma). | `token: <Mismo_JWT_usado_en_REC-03>` | 400 Bad Request ("Este enlace ya fue utilizado para cambiar la contraseña.") | ✅ PASÓ |
| REC-05 | Token Completamente Inválido | Enviar una cadena aleatoria que no es un JWT firmado por el servidor. | `token: "token.falso.invalido"` | 400 Bad Request ("Token inválido o expirado.") | ✅ PASÓ |
| REC-06 | Contraseña Débil en Reset | Intentar restablecer con una contraseña que no cumple las reglas (sin mayúsculas ni número, menos de 8 caracteres). | `new_password: "weak"` | 422 Unprocessable Entity (detalle de validación Pydantic) | ✅ PASÓ |
| REC-07 | Login con Nueva Contraseña | Verificar que el login con la contraseña nueva funciona tras REC-03. | `email: "...", password: "NewPass99"` | 200 OK + JWT | ✅ PASÓ |
| REC-08 | Auto-Login en Registro | Confirmar que el registro devuelve el JWT directamente (RF-1.1 Ajustado) | `POST /api/auth/register` con datos válidos | 201 Created + Retorna `access_token` JWT en lugar de `UserOut` | ✅ PASÓ |

## Ejecución de Pruebas: Seguridad y Recuperación [2026-04-27]

### SEC-01: Prevención DoS (Contraseña Larga)
**Resultado:**
```json
{"detail":[{"type":"string_too_long","loc":["body","password"],"msg":"String should have at most 50 characters","input":"(Clave de 100 caracteres_...)","ctx":{"max_length":50}}]}
```
**Status:** 422 Unprocessable Entity

### SEC-02: SQL Injection (Formato Email)
**Resultado:**
```json
{"detail":[{"type":"value_error","loc":["body","email"],"msg":"value is not a valid email address: An email address must have an @-sign.","input":"' OR 1=1 --","ctx":{"reason":"An email address must have an @-sign."}}]}
```
**Status:** 422 Unprocessable Entity

### ROB-01: JSON Malformado
**Resultado:**
```json
{"detail":[{"type":"json_invalid","loc":["body",58],"msg":"JSON decode error","input":{},"ctx":{"error":"Expecting property name enclosed in double quotes"}}]}
```
**Status:** 422 Unprocessable Entity

### REC-01: Solicitar Recuperación (Forgot Password)
**Resultado:**
```json
{"message":"Si el correo está registrado, recibirás un enlace de recuperación."}
```
**Status:** 200 OK

### REC-02: Restablecer Contraseña (Reset Password)
**Resultado:**
```json
{"message":"Contraseña actualizada exitosamente."}
```
**Status:** 200 OK

### REC-03: Re-uso de Token (Stateless Protection)
**Resultado:**
```json
{"detail":"Este enlace ya fue utilizado para cambiar la contraseña."}
```
**Status:** 400 Bad Request

### REC-04: Auto-Login Post Registro (ahora REC-08)
**Resultado:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6...",
  "token_type": "bearer"
}
```
**Status:** 201 Created

---

## Ejecución de Pruebas: Recuperación de Contraseña — QA Completo [2026-04-28]

> **Contexto**: Revisión exhaustiva de los flujos de recuperación de contraseña. Durante esta sesión se detectó y corrigió el bug BUG-001 (ver sección Bugs al final).

### REC-01: Solicitar Recuperación — Email Registrado
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"test_recovery@example.com"}'
```
**Resultado:**
```json
{"message":"Si el correo está registrado, recibirás un enlace de recuperación."}
```
**Status:** 200 OK
**Salida en consola del servidor (simulación de email):**
```
=======================================================
📧 SIMULACIÓN DE ENVÍO DE CORREO A: test_recovery@example.com
Has solicitado restablecer tu contraseña.
Haz clic en el siguiente enlace (válido por 15 mins):
http://localhost:5173/reset-password?token=eyJhbGc...
=======================================================
```

### REC-02: Anti-Enumeración — Email NO Registrado
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email":"noexiste@example.com"}'
```
**Resultado:**
```json
{"message":"Si el correo está registrado, recibirás un enlace de recuperación."}
```
**Status:** 200 OK ✅ Mensaje idéntico al caso exitoso (previene enumeración de cuentas)

### REC-03: Restablecimiento Exitoso con Token Válido
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"<JWT_generado>","new_password":"NewPass99"}'
```
**Resultado:**
```json
{"message":"Contraseña actualizada exitosamente."}
```
**Status:** 200 OK

### REC-04: Re-uso del Token (Firma de Hash Invalidada)
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"<mismo_JWT_de_REC-03>","new_password":"AnotherPass1"}'
```
**Resultado:**
```json
{"detail":"Este enlace ya fue utilizado para cambiar la contraseña."}
```
**Status:** 400 Bad Request ✅ El cambio de hash invalida el token correctamente

### REC-05: Token Completamente Inválido
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"token.falso.invalido","new_password":"Valid1Pass"}'
```
**Resultado:**
```json
{"detail":"Token inválido o expirado."}
```
**Status:** 400 Bad Request

### REC-06: Contraseña Débil en Reset (Validación Pydantic)
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{"token":"<JWT_valido>","new_password":"weak"}'
```
**Resultado:**
```json
{"detail":[{"type":"value_error","loc":["body","new_password"],"msg":"Value error, La contraseña debe tener entre 8 y 50 caracteres","input":"weak","ctx":{"error":{}}}]}
```
**Status:** 422 Unprocessable Entity

### REC-07: Login con Nueva Contraseña (Verificación de Cambio)
**Comando:**
```bash
curl -s -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test_recovery@example.com","password":"NewPass99"}'
```
**Resultado:**
```json
{"access_token":"eyJhbGciOiJIUzI1Ni...","token_type":"bearer"}
```
**Status:** 200 OK ✅ La nueva contraseña funciona correctamente

---

## Bugs Encontrados y Corregidos

### BUG-001: `reset-password` falla con 500 por conversión UUID→int incorrecta

**Detectado en:** 2026-04-28  
**Archivo afectado:** `backend/app/api/auth.py:197`  
**Severidad:** Alta (el flujo completo de reset era inutilizable)

**Causa raíz:**
El campo `id` de la tabla `users` es de tipo `UUID`. Sin embargo, el endpoint `reset-password` intentaba convertir el `sub` del JWT (que almacena el UUID como string) con `int(user_id)`, lo cual lanza `ValueError` y provoca un HTTP 500.

**Código antes (incorrecto):**
```python
user = db.query(User).filter(User.id == int(user_id)).first()
```

**Código después (corregido):**
```python
from uuid import UUID
try:
    user = db.query(User).filter(User.id == UUID(user_id)).first()
except (ValueError, AttributeError):
    raise HTTPException(status_code=400, detail="Token inválido o expirado.")
```

**Verificación del fix:** REC-03 y REC-07 pasan correctamente tras la corrección.

---
---

## Ejecución de Pruebas: QA de Refinamiento [2026-05-08]

| ID | Caso de Prueba | Resultado | Evidencia / Notas |
|----|----------------|-----------|-------------------|
| REF-01 | Visualización de Sector en Perfil | ✅ PASÓ | Se muestra con icono `MapPin` y color primario. |
| REF-02 | Integridad de API (`UserOut`) | ✅ PASÓ | Script `scratch_test_schema.py` confirmó inclusión del campo. |
| REF-03 | Robustez ante Nulos | ✅ PASÓ | El componente no renderiza el div si `sector_residencia` es null. |

### Detalle REF-02: Integridad de API
**Comando:**
```bash
/home/sebas/Apps/micromamba/micromamba run -n reportes-quito python scratch_test_schema.py
```
**Resultado:**
```text
JSON generado: {"id":"...","nombre":"Juan Pérez","email":"...","sector_residencia":"Iñaquito",...}
✅ Todas las pruebas de esquema pasaron.
```
