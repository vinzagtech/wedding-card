import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// BASE_PATH is set by a GitHub Pages workflow (e.g. "/my-wedding/"); "/" everywhere else.
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react()],
  server: {
    port: 5174,
    proxy: { '/api': 'http://localhost:5000' }
  },
  // the 3D map library is its own chunk, loaded only near the venue section, so its size is expected
  build: { outDir: 'dist', emptyOutDir: true, chunkSizeWarningLimit: 1200 }
});
