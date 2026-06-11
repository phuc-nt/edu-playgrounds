import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/water-cycle/',
  build: {
    outDir: resolve(__dirname, '../../dist/water-cycle'),
    emptyOutDir: true,
  },
});
