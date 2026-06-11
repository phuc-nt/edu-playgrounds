import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/refraction/',
  build: {
    outDir: resolve(__dirname, '../../dist/refraction'),
    emptyOutDir: true,
  },
});
