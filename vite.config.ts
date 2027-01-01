import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Chemins relatifs : le site marche aussi sous /AXM-20261227-0751/ sur GitHub Pages.
  base: './',
  build: {
    rollupOptions: {
      input: {
        jeu: resolve(import.meta.dirname, 'index.html'),
        journal: resolve(import.meta.dirname, 'journal/index.html'),
        parcours: resolve(import.meta.dirname, 'parcours/index.html'),
      },
    },
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    coverage: { provider: 'v8', include: ['src/**/*.ts'], reporter: ['text-summary', 'json'] },
  },
});
