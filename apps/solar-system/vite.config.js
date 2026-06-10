import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/solar-system/',
  build: {
    outDir: resolve(__dirname, '../../dist/solar-system'),
    emptyOutDir: true,
    rollupOptions: {
      input: {
        v1: resolve(__dirname, 'v1.html'),
        v2: resolve(__dirname, 'v2.html'),
      },
    },
  },
});
