/** Build the offline instrument and the identical Pages copy. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { build } from 'esbuild'

const url = (path) => new URL(path, import.meta.url)
const read = async (name) => (await readFile(url(name), 'utf8')).replaceAll('\r\n', '\n')
const verify = process.argv.includes('--check')
const options = await build({
  entryPoints: [fileURLToPath(url('look/panel.js'))],
  write: false,
  bundle: true,
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  absWorkingDir: fileURLToPath(url('../')),
})
const css = await read('look/panel.css')
const script = options.outputFiles[0].text
const license = await read('../LICENSE')
const html = (await read('look/index.html'))
  .replace(
    '<html lang="en">',
    () =>
      '<html lang="en">\n<!-- Built by web/build-stick.mjs.\nhttps://github.com/dlcksghl159/realism-lab\n' +
      license.trim() +
      '\n-->',
  )
  .replace('/* layout */', () => css)
  .replace('/* program */', () => script)
assert.ok(html.includes('box-sizing') && html.includes(script))
for (const path of ['../docs/look/index.html', '../skills/realism-lab/scripts/stick.html']) {
  if (verify) assert.ok((await read(path)) === html, path)
  else {
    await mkdir(url(path + '/..'), { recursive: true })
    await writeFile(url(path), html)
  }
}
console.log(
  verify ? 'Verified' : 'Built',
  'Stick Check',
  Buffer.byteLength(html),
  'bytes including the license',
)
