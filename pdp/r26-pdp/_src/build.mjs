// The standalone page is also the container for its original media. Never rewrite the import.
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, copyFileSync, rmSync, symlinkSync, existsSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const here = import.meta.dirname
const target = resolve(here, '../index.html')
const input = process.argv[2] || target
const source = readFileSync(input, 'utf8')
const payload = source.match(/<script id="rs3-media" type="application\/json">([^<]+)<\/script>/)?.[1]
const media = payload
  ? JSON.parse(payload)
  : {
      images: Object.fromEntries(
        Array.from(source.matchAll(/(\d+):`(data:image\/(?:jpeg|png);base64,[\w+/=]+)`/g), (m) => [m[1], m[2]]),
      ),
      sounds: source.match(/data:audio\/wav;base64,[\w+/=]+/g),
    }
// These old photos contain conflicting measurements. The page renders dimension charts in their slots.
delete media.images[115]
delete media.images[145]
if (
  Object.keys(media.images).join() !== '108,109,110,111,112,113,142,144,149,150,152,153,200' ||
  media.sounds?.length !== 3
)
  throw Error('Expected the 13 photos and 3 sound samples in R26-Merach.html')

const ds = resolve(
  process.env.MERACH_DS || join(homedir(), 'orca/workspaces/merach组件库/batch-1-core-components'),
)
const revision = execFileSync('git', ['-C', ds, 'rev-parse', '--short=7', 'HEAD'], { encoding: 'utf8' }).trim()
if (revision !== 'adadb73') console.warn('Design system changed. Review before sharing the rebuilt page.')
const modules = join(ds, 'node_modules')
if (!existsSync(modules)) throw Error('Install dependencies in the design system with npm ci first.')
const stage = mkdtempSync(join(tmpdir(), 'rs3-build-'))
try {
  // Use the DS toolchain and exact imports in an isolated build directory.
  symlinkSync(modules, join(stage, 'node_modules'), 'dir')
  symlinkSync(join(ds, 'src'), join(stage, 'library'), 'dir')
  for (const file of ['app.tsx', 'content.tsx', 'dimensions.ts', 'experiences.tsx', 'page.css'])
    copyFileSync(join(here, file), join(stage, file))
  writeFileSync(
    join(stage, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        target: 'ES2022',
        module: 'ESNext',
        moduleResolution: 'bundler',
        jsx: 'react-jsx',
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        noUnusedLocals: true,
        noUnusedParameters: true,
        paths: { '@/*': ['./library/*'] },
        types: ['vite/client'],
      },
      include: ['*.tsx'],
    }),
  )
  execFileSync(join(modules, '.bin', 'tsc'), ['--noEmit'], { cwd: stage, stdio: 'inherit' })
  writeFileSync(join(stage, 'index.html'), '<div id="root"></div><script type="module" src="./app.tsx"></script>')
  const { build } = await import(pathToFileURL(join(modules, 'vite/dist/node/index.js')))
  const { default: tailwind } = await import(pathToFileURL(join(modules, '@tailwindcss/vite/dist/index.mjs')))
  const { output } = await build({
    configFile: false,
    root: stage,
    base: './',
    plugins: [tailwind()],
    logLevel: 'error',
    resolve: { alias: { '@': join(ds, 'src') }, dedupe: ['react', 'react-dom'] },
    build: {
      write: false,
      assetsInlineLimit: Infinity,
      cssCodeSplit: false,
      modulePreload: false,
      target: 'es2022',
    },
  })
  const css = output.find((item) => item.fileName.endsWith('.css')).source
  const js = output.find((item) => item.type === 'chunk').code
  const logo = 'data:image/svg+xml;base64,' + readFileSync(join(ds, 'public/assets/logo/logo-en.svg'), 'base64')
  if (!css.includes('data:font/woff2') || output.filter((item) => item.type === 'chunk').length !== 1)
    throw Error('Expected embedded font and a single JS bundle')
  writeFileSync(
    target,
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="merach-design-system" content="${revision}">
<title>NovaRow RS3 · MERACH US</title>
<style>${css}</style>
</head>
<body class="tabular-nums">
<div id="root"></div>
<script id="rs3-media" type="application/json">${JSON.stringify({ ...media, logo }).replaceAll('<', '\\u003c')}</script>
<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>
</body>
</html>\n`,
  )
  console.log('MERACH Design System', revision, '→', target)
} finally {
  rmSync(stage, { recursive: true, force: true })
}
