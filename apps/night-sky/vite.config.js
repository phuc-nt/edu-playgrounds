import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/night-sky/',
  build: {
    outDir: resolve(__dirname, '../../dist/night-sky'),
    emptyOutDir: true,
  },
});
