import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Fetch React and the modules needed by every page during HTML parsing.
// Keep route-specific downloads and the hero choice in the browser entry.
function preloadPageRuntime(): Plugin {
  let base = '/';
  return {
    name: 'preload-page-runtime',
    apply: 'build',
    configResolved(config) { base = config.base; },
    transformIndexHtml: {
      order: 'post',
      handler(_html, { bundle }) {
        const entries = Object.values(bundle ?? {})
          .filter(file => file.type === 'chunk')
          .filter(chunk => chunk.isDynamicEntry);
        const runtime = entries.find(file => file.facadeModuleId?.endsWith('/src/mount-page.tsx'));
        if (!runtime) return [];
        const pages = entries.filter(entry => entry !== runtime);
        const shared = pages[0]?.imports.filter(name => pages.every(page => page.imports.includes(name))) ?? [];
        return [...new Set([runtime.fileName, ...runtime.imports, ...shared])].map(file => ({
          tag: 'link',
          attrs: { rel: 'modulepreload', href: base + file, crossorigin: '' },
        }));
      },
    },
  };
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [react(), tailwindcss(), preloadPageRuntime()],
});
