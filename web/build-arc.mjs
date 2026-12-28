/** Build only the replay. Scene textures are shared with Moonwinder. */
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'

const check = process.argv.includes('--check')
const output = new URL('../docs/arc/arc.js', import.meta.url)
const bundle = await build({
  entryPoints: [fileURLToPath(new URL('./impact/main.js', import.meta.url))],
  bundle: true,
  write: false,
  format: 'esm',
  target: 'es2022',
  loader: { '.glsl': 'text' },
  minify: true,
  legalComments: 'none',
  banner: { js: '/*! Realism Lab | MIT | Three.js (../live/THREE-LICENSE.txt) */' },
})
assert.equal(bundle.outputFiles.length, 1)
const bytes = Buffer.from(bundle.outputFiles[0].contents)
if (check)
  assert.ok(bytes.equals(await readFile(output)), 'Build the replay with node web/build-arc.mjs')
else await writeFile(output, bytes)
console.log(check ? 'Verified' : 'Built', 'swing replay', bytes.length, 'bytes before compression')
