import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/food-chain/',
  build: {
    outDir: resolve(__dirname, '../../dist/food-chain'),
    emptyOutDir: true,
  },
});
