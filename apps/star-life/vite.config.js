import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/star-life/',
  build: {
    outDir: resolve(__dirname, '../../dist/star-life'),
    emptyOutDir: true,
  },
});
