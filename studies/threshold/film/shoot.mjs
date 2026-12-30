import { build } from 'esbuild'
import { chromium } from 'playwright'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { writeFile, readFile, mkdir } from 'node:fs/promises'
import { once } from 'node:events'
import { frames } from './edit.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const [run = 'preview', arg = '960', b = '6', ...ids] = process.argv.slice(2)
const w = Number(arg),
  n = Number(b)
if (!Number.isInteger(w / 16) || w < 320 || w > 3840 || !Number.isInteger(n) || n < 1 || n > 256)
  throw Error('width or exposure count')
const pipe = run === '--pipe'
const path = pipe ? null : resolve(run)
if (path) await mkdir(path, { recursive: true })
const bundle = await build({
  entryPoints: [resolve(here, 'plate.mjs')],
  format: 'iife',
  globalName: 'film',
  bundle: true,
  write: false,
  loader: { '.vert': 'text', '.frag': 'text' },
  plugins: [
    {
      name: 'offline-lens',
      setup(api) {
        const source = resolve(here, '../../../web/glass/render.mjs')
        api.onResolve({ filter: /^three$/ }, (args) =>
          args.importer === source ? { path: resolve(here, 'camera.mjs') } : undefined,
        )
      },
    },
  ],
})
const font = async (f, family, range) => {
  const data = await readFile(resolve(here, '../../../docs/fonts/' + f + '.woff2'))
  return (
    '@font-face{font-family:' +
    family +
    ';font-weight:' +
    range +
    ';src:url(data:font/woff2;base64,' +
    data.toString('base64') +
    ') format("woff2")}'
  )
}
const type =
  (await font('instrument', 'GText', '400 700')) + (await font('fraunces', 'GDisplay', '100 900'))
const args =
  process.platform === 'win32' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] : []
const browser = await chromium.launch({ channel: 'chromium', args })
try {
  const p = await browser.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await p.setContent('<!DOCTYPE html><meta charset="utf-8"><style>' + type + '</style>')
  await p.addScriptTag({ content: bundle.outputFiles[0].text })
  await p.evaluate(async (w) => {
    const fonts = await Promise.all([
      document.fonts.load('500 108px GDisplay'),
      document.fonts.load('600 42px GText'),
    ])
    if (fonts.some((f) => !f.length)) throw Error('Local fonts did not load')
    film.prepare(w)
  }, w)
  const start = performance.now()
  const takes = ids.length ? ids.map(Number) : Array.from({ length: frames }, (_, i) => i)
  for (const f of takes) {
    if (!Number.isInteger(f) || f < 0 || f >= frames) throw Error('Bad frame index ' + f)
    const data = Buffer.from(await p.evaluate(([f, n]) => film.frame(f, n), [f, n]), 'base64')
    if (errors.length) throw Error(errors.join('\n'))
    if (data.length < 300) throw Error('Blank output')
    if (pipe) {
      if (!process.stdout.write(data)) await once(process.stdout, 'drain')
    } else {
      await writeFile(resolve(path, String(f).padStart(4, '0') + '.png'), data, { flag: 'wx' })
    }
    if (f % 15 === 0 || ids.length || f === takes.at(-1))
      console.error(f, Math.round(performance.now() - start) + ' ms', data.length)
  }
} finally {
  await browser.close()
}
