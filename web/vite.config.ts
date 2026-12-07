import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      // Icons are generated from public/logo.svg by `npm run icons`
      // (settings in pwa-assets.config.ts) and committed.
      includeAssets: ['favicon.ico', 'apple-touch-icon-180x180.png', 'logo.svg'],
      manifest: {
        name: 'BudgetOurLife',
        short_name: 'Budget',
        description: 'Our budget, debts, and bills in one place',
        theme_color: '#1c7ed6',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Cache the app shell only. Never cache /api in the service worker:
        // offline data will live in IndexedDB via the sync engine (Phase 6).
        navigateFallbackDenylist: [/^\/api\//],
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
      devOptions: {
        enabled: true, // test the manifest / service worker with `npm run dev`
        type: 'module',
        suppressWarnings: true, // dev build has nothing to precache; that's expected
      },
    }),
  ],
  server: {
    port: 5173,
    proxy: {
      // The Go API (`make dev`) listens on :8080.
      '/api': 'http://localhost:8080',
    },
  },
})
