import { defineConfig } from 'vite';

// Build statique : dist/ suffit pour la démo (aucun hébergement requis).
export default defineConfig({
  base: './',
  build: { target: 'es2020', assetsInlineLimit: 4096, cssCodeSplit: true },
  server: { port: 5173, open: false }
});
