import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/plate-tectonics/',
  build: {
    outDir: resolve(__dirname, '../../dist/plate-tectonics'),
    emptyOutDir: true,
  },
});
