import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const designSystemSrc = fileURLToPath(new URL('../design-system/src', import.meta.url));
const repoRoot = fileURLToPath(new URL('..', import.meta.url));

export default defineConfig({
  base: './',
  resolve: {
    alias: {
      '@': designSystemSrc,
    },
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5188,
    fs: {
      allow: [repoRoot],
    },
  },
  plugins: [react(), tailwindcss()],
});
