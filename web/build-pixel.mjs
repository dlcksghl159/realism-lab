/** One small, independent illustration and platformer. No assets fetched at play time. */
import { build } from 'esbuild'
import { mkdir, writeFile, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const input = new URL('pixel/', import.meta.url)
const output = new URL('../docs/pixel/', import.meta.url)
const verify = process.argv.includes('--check')
if (!verify) await mkdir(output, { recursive: true })
async function ship(file, bytes) {
  const path = new URL(file, output)
  if (verify) assert.ok(Buffer.from(bytes).equals(await readFile(path)), file)
  else await writeFile(path, bytes)
}
const app = await build({
  entryPoints: [fileURLToPath(new URL('post.js', input))],
  bundle: true,
  minify: true,
  write: false,
  format: 'esm',
  target: 'es2022',
  banner: { js: '/*! Rooftop Post | Realism Lab | Code MIT · Original art CC BY 4.0 */' },
})
await ship('post.js', app.outputFiles[0].contents)
for (const name of ['index.html', 'night.css', 'mail.svg'])
  await ship(name, await readFile(new URL(name, input)))
console.log(
  verify ? 'Verified' : 'Built',
  'Rooftop Post',
  app.outputFiles[0].contents.length,
  'bytes of JavaScript',
)
