import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  build: {
    target: 'esnext',
    outDir: '../site/v7',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1400,
  },
  server: {
    port: 5177,
  },
});
