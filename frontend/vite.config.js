import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // SW custom (src/sw.js) con precache inyectado automáticamente.
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.js',
      // Actualización automática: nunca más cachés viejos pegados.
      registerType: 'autoUpdate',
      // La registración se hace manualmente en main.jsx (solo en prod).
      injectRegister: false,
      // Conservamos el public/manifest.json existente (no generar uno nuevo).
      manifest: false,
      injectManifest: {
        // El pmtiles de 21 MB queda fuera del precache (se cachea en runtime).
        globPatterns: ['**/*.{js,css,html,svg,png,ico,json,geojson}'],
      },
      // En desarrollo NO se registra ningún SW (evita los problemas de dev).
      devOptions: { enabled: false },
    }),
  ],
  server: {
    host: true,
    // Permite servir a través del túnel de Cloudflare (*.trycloudflare.com)
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
