/** Build one transparent, dependency-free page for both the skill and the site. */
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { build } from 'esbuild'

const read = async (name) =>
  (await readFile(new URL(name, import.meta.url), 'utf8')).replaceAll('\r\n', '\n')
const verify = process.argv.includes('--check')
const source = await read('frame/index.html')
const license = await read('../LICENSE')
const css = await read('frame/frame.css')
const png = (await readFile(new URL('../studies/frame/roof-0.png', import.meta.url))).toString('base64')
const script = await build({
  entryPoints: [fileURLToPath(new URL('frame/frame.js', import.meta.url))],
  write: false,
  bundle: true,
  format: 'iife',
  target: 'es2022',
  charset: 'utf8',
  absWorkingDir: fileURLToPath(new URL('../', import.meta.url)),
})
const js = script.outputFiles[0].text.replace('DEMO_IMAGE', png)
const output = source
  .replace(
    '<html lang="en">',
    () =>
      '<html lang="en">\n<!-- Built by web/build-frame.mjs. Example art CC BY 4.0 by Realism Lab contributors.\nhttps://github.com/dlcksghl159/realism-lab\n' +
      license.trim() +
      '\n-->\n',
  )
  .replace('/* layout */', () => '\n' + css)
  .replace('/* program */', () => '\n' + js)
assert.ok(output.includes(png) && output.includes('box-sizing') && !output.includes('DEMO_IMAGE'))
for (const name of ['../docs/frame/index.html', '../skills/realism-lab/scripts/frame.html']) {
  const path = new URL(name, import.meta.url)
  if (verify) assert.equal((await read(name)) === output, true, name)
  else {
    await mkdir(new URL('./', path), { recursive: true })
    await writeFile(path, output)
  }
}
console.log(
  verify ? 'Verified' : 'Built',
  'Frame Check',
  Buffer.byteLength(output),
  'bytes, including the sample and license',
)
