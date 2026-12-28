import { build } from 'esbuild'
import { mkdir, writeFile, copyFile } from 'node:fs/promises'
const dir = new URL('../../.local/court/site/', import.meta.url)
await mkdir(dir, { recursive: true })
await build({
  entryPoints: ['web/court/preview.js'],
  format: 'esm',
  target: 'es2022',
  bundle: true,
  loader: { '.glsl': 'text' },
  outfile: '.local/court/site/turn.js',
})
await writeFile(
  new URL('index.html', dir),
  '<!doctype html><html lang="en"><title>Costume turntable</title><meta charset="utf-8"><link rel="icon" href="data:,"><body><script type="module" src="turn.js"></script></body></html>',
)
await build({
  entryPoints: ['web/court/rehearsal.js'],
  format: 'esm',
  target: 'es2022',
  bundle: true,
  loader: { '.glsl': 'text' },
  outfile: '.local/court/site/spar.js',
})
await copyFile(new URL('../../web/court/spar.html', import.meta.url), new URL('spar.html', dir))
