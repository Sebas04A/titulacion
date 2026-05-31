# Handoff — Pruebas de la PWA en celular + migración a vite-plugin-pwa

> Documento de traspaso para continuar en otra sesión/agente.
> Fecha: 2026-05-31. Rama: `master`.

## 1. Objetivo de la sesión

El usuario quería **probar la PWA en su celular**. Eso destapó una cadena de
problemas (el SW servía código viejo, los `fetch()` fallaban, el flujo de
ubicación no avanzaba). Se resolvieron y, además, se **migró el Service Worker
a `vite-plugin-pwa`** y se habilitó el **mapa base 100% offline**.

## 2. Decisiones tomadas por el usuario

1. Probar en celular vía **Cloudflare Tunnel** (`cloudflared`), no por USB
   (descartado por ser solo-Android). El usuario YA tiene `cloudflared` instalado.
2. **Migrar a `vite-plugin-pwa`** (modo `injectManifest`) — aprobado.
3. **Mapa base offline COMPLETO** — aprobado, aceptando el costo de ~21 MB de
   descarga única al instalar.

## 3. Cómo se prueba (arquitectura de pruebas)

El frontend llama al backend con **rutas relativas `/api`** y se apoya en el
**proxy de Vite** (`server.proxy` en `vite.config.js`, también activo en
`vite preview`). Así, **un solo túnel** expone frontend + API por HTTPS.

| Para qué | Comando | Puerto | SW activo |
|---|---|---|---|
| **Desarrollar** (ubicación, reportes, UI) | `./dev.sh start` + túnel a 5173 | 5173 | ❌ No (a propósito) |
| **Probar/demostrar la PWA** (instalar/offline) | `pnpm build && pnpm preview --host --port 4173` + túnel a 4173 | 4173 | ✅ Sí |

> **Regla de oro:** la PWA SOLO se prueba en build de producción (preview),
> NUNCA en `pnpm dev` (en dev el SW está desactivado a propósito).

### Comandos para levantar todo de cero
```bash
cd /home/sebas/U/tesis/Desarrollo
./dev.sh start                       # DB + backend(8000) + dev frontend(5173)

# Para PWA (en otra terminal):
cd frontend && pnpm build && pnpm preview --host --port 4173

# Túnel a la PWA (preview):
cloudflared tunnel --url http://localhost:4173
# Túnel a dev (opcional, para desarrollo en celular):
cloudflared tunnel --url http://localhost:5173
```

## 4. Estado al cerrar la sesión

- ⚠️ **Servicios locales CAÍDOS** (backend/dev/preview dan 000). Hay que
  relevantarlos con los comandos de arriba.
- Las URLs de túnel de esta sesión **ya no sirven** (Cloudflare las rota al
  reconectar). Hay que generar nuevas.
- Logs útiles en `.dev/`: `backend.log`, `frontend.log` (¡este refleja la
  **consola del navegador**!), `cloudflared*.log`, `preview.log`.

## 5. Lo que se implementó (commits de la sesión)

```
1e03682 fix(pwa): cachear pmtiles completo para mapa base 100% offline
bf5634d feat(pwa): migrar a vite-plugin-pwa (injectManifest) - archivos restantes
45caa2e feat(pwa): migrar a vite-plugin-pwa (injectManifest)
5c4bac6 chore(pwa): sw.js autodestructivo (kill-switch) — ya reemplazado por la migración
4cb47f1 fix(pwa): registrar SW solo en producción
8fa3bb0 fix(pwa): bump cache v2 — obsoleto tras migración
ea4cdf7 fix(pwa): validación de geocerca usa ruta relativa, no localhost:8000
11c94e8 feat(pwa): rutas de API relativas para servir tras túnel HTTPS
```

### Cambios clave por archivo
- `frontend/src/services/reportService.js`, `authService.js` → fallback a `/api`.
- `frontend/src/pages/MapPage.jsx:107` → geocerca usa `/api/geo/validate` (antes
  `http://localhost:8000` hardcodeado, que rompía en celular).
- `frontend/.env` → `VITE_API_URL=/api` (gitignored).
- `frontend/vite.config.js` → `allowedHosts: ['.trycloudflare.com']` + plugin
  `VitePWA` (injectManifest, registerType autoUpdate, injectRegister false,
  manifest false, devOptions.enabled false).
- `frontend/src/main.jsx` → registra SW vía `virtual:pwa-register` SOLO en
  `import.meta.env.PROD`; en dev desregistra SW previos y limpia cachés.
- `frontend/src/sw.js` (NUEVO) → SW fuente para injectManifest:
  - `precacheAndRoute(self.__WB_MANIFEST)` (app shell + `data/dmq.geojson`).
  - Fallback de navegación SPA a `index.html`.
  - **PMTiles**: en `install` descarga el archivo COMPLETO (21 MB, 200) a
    `uio-tiles`; ruta runtime CacheFirst con `RangeRequestsPlugin` y
    `CacheableResponsePlugin({ statuses: [200] })` (el 206 NO se cachea).
  - `/api/reports` → StaleWhileRevalidate. Fotos → NetworkFirst.
- Eliminados `frontend/public/sw.js` y `frontend/public/sw.production.js`.
- Deps dev añadidas: `vite-plugin-pwa`, `workbox-{window,precaching,routing,
  strategies,cacheable-response,expiration,range-requests,core}`.

## 6. Causa raíz de los problemas (para no repetirlos)

1. **URLs absolutas a `localhost:8000`** → fallaban en el celular (localhost =
   el propio teléfono). Resuelto con rutas relativas + proxy de Vite.
2. **SW corriendo en `pnpm dev` con CacheFirst** → servía el bundle viejo (los
   arreglos no se reflejaban) y al precachear el pmtiles de 21 MB de forma
   atómica saturaba el túnel, haciendo fallar `fetch()` concurrentes
   (`Failed to fetch` / `Network Error`). Resuelto: SW solo en producción +
   migración a vite-plugin-pwa (precache no atómico, sin el pmtiles).
3. **Error 206 al cachear pmtiles** → la Cache API no acepta respuestas
   parciales. Resuelto: cachear el archivo completo en `install` y servir
   rangos desde él.

## 7. PENDIENTE / lo que falta

- [ ] **VALIDACIÓN VISUAL en celular (NO hecha aún).** El usuario no alcanzó a
      confirmar. Checklist a verificar en la URL de PREVIEW (4173):
  - [ ] La app carga sin el error 206.
  - [ ] Aparece "Instalar app" / "Añadir a pantalla de inicio".
  - [ ] DevTools → Application → Cache Storage → `uio-tiles` contiene
        `quito.pmtiles` (esperar ~1 min online a que bajen los 21 MB).
  - [ ] Modo offline (tras la descarga): app **y mapa base** cargan.
  - [ ] `Lighthouse` → categoría PWA instalable.
- [ ] **Google Login NO funciona por túnel** (`GSI_LOGGER: origin not allowed`).
      Es esperado: el dominio `*.trycloudflare.com` no está autorizado en Google
      Cloud Console. El resto de la app sí funciona. Para defensa, autorizar el
      dominio o usar named tunnel con dominio fijo.
- [ ] **Túneles rápidos cambian de URL** al reconectar (pasó 2 veces en la
      sesión). Para la DEFENSA: montar un **Cloudflare named tunnel** (URL fija,
      gratis, requiere cuenta + dominio). RECOMENDADO antes de presentar.
- [ ] **Registro en gestión** (workflow del proyecto): actualizar
      `docs/gestion/CHANGELOG.md`, el incremento I6 (`docs/gestion/incrementos/
      I6_PWA_OFFLINE.md`) marcando tareas, y `DECISIONES.md` con el ADR de la
      migración a vite-plugin-pwa. (NO se hizo en esta sesión.)
- [ ] Revisar warning de build: "chunks larger than 500 kB" (code-splitting) —
      opcional, no bloquea.

## 8. Notas / advertencias para el siguiente agente

- **`.dev/frontend.log` refleja la consola del navegador** (Vite la reenvía).
  Es la mejor herramienta para depurar lo que pasa en el celular/PC.
- **Commits que se cuelgan:** `git commit -m "..." -m "..."` (multi -m) o con
  heredoc SE CUELGA en este entorno (los saltos de línea se colapsan). Usar
  SIEMPRE: escribir el mensaje a un archivo con la tool Write y
  `git commit -F archivo.txt` en una sola línea. Si queda colgado, matar el PID
  exacto (NO usar `pkill -f "git commit"` porque se mata a sí mismo) y
  `rm -f .git/index.lock`.
- Errores "normales" en offline: backend inalcanzable, Google fonts/GSI. No son
  fallas; la app debe degradar mostrando lo cacheado + `OfflineBanner`.
- El SW real ya NO está en `public/` — se genera desde `src/sw.js` en el build
  (`dist/sw.js`). No editar un sw.js en public.
