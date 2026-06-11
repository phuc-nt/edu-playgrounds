import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/earth-moon-sun/',
  build: {
    outDir: resolve(__dirname, '../../dist/earth-moon-sun'),
    emptyOutDir: true,
  },
});
