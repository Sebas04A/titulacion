# Deuda Técnica

Registro de decisiones implementadas de forma incompleta o simplificada, y features diferidos explícitamente a incrementos posteriores.

Cada ítem tiene: de dónde viene, para cuándo está previsto, y qué hay que hacer exactamente.

---

## Pendientes

| ID | Descripción | Diferido desde | Para | Archivo(s) afectado(s) |
|----|-------------|---------------|------|------------------------|
| DT-001 | Modal "Inicia sesión" al intentar crear un reporte sin estar autenticado | I2 | I3 (Mapa Core) | `frontend/src/pages/MapPage.jsx` — guard en el botón FAB de crear reporte |
| DT-002 | Envío real de emails en recuperación de contraseña (SendGrid / AWS SES / Resend) | I2 | Post-MVP / producción | `backend/app/api/auth.py` — función `forgot_password`, líneas 172-178 |

---

## Detalle

### DT-001 — Modal "Inicia sesión" al intentar crear reporte

**Contexto**: El modo invitado (RF-1.6) permite ver el mapa sin JWT. Si un invitado pulsa el botón de crear reporte, debe aparecer un modal/bottom-sheet pidiéndole que inicie sesión, en lugar de redirigirlo o fallar silenciosamente.

**Por qué se difirió**: El botón FAB de crear reporte no existe hasta I3 (Mapa Core). Implementar el modal antes no tiene sentido.

**Qué hacer en I3**: Al añadir el FAB en `MapPage`, envolver el handler con:
```jsx
if (!user) {
  // abrir modal/bottom-sheet de "Inicia sesión para reportar"
  return;
}
// continuar con el flujo de creación
```

---

### DT-002 — Envío real de emails (recuperación de contraseña)

**Contexto**: El endpoint `POST /api/auth/forgot-password` genera un token JWT stateless válido y lo imprime en la consola del servidor como simulación. El flujo completo funciona y está probado.

**Por qué se difirió**: La tesis no requiere infraestructura de email real. El mecanismo de reset (generación del token, validación del hash, invalidación por uso) es lo relevante académicamente.

**Qué hacer en producción**: Reemplazar el bloque `print(...)` en `backend/app/api/auth.py` (líneas 172-178) por una llamada a un proveedor de email transaccional. Opciones recomendadas: Resend (más simple), SendGrid, AWS SES.

---

## Resueltos

_(ninguno aún)_
