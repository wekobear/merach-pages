import { copyFile, mkdir } from 'node:fs/promises';
import { build } from 'vite';

await build({ base: '/merach-pages/collections/rowing-machines/' });

// Pages serves a physical index for each refreshable route.
for (const route of ['scheme-1', 'classic']) {
  await mkdir(`dist/${route}`, { recursive: true });
  await copyFile('dist/index.html', `dist/${route}/index.html`);
}
