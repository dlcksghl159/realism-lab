/** Run entirely offline, no external page or fixtures. */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { gzipSync, gunzipSync } from 'node:zlib'
import { writeFileSync, readFileSync } from 'node:fs'
import { openBrowser, engine } from '../../tests/engines.mjs'
import assert from 'node:assert/strict'

const script = await build({
  entryPoints: [fileURLToPath(new URL('cone-browser.js', import.meta.url))],
  bundle: true,
  loader: { '.glsl': 'text' },
  format: 'iife',
  write: false,
  minify: true,
})
const gpu = process.env.LAB_GPU === '1'
const browser = await openBrowser(
  gpu ? { channel: 'chromium', args: ['--enable-gpu', '--use-angle=d3d11'] } : undefined,
)
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.log(e.message))
  await page.addScriptTag({ content: script.outputFiles[0].text })
  const seams = process.argv.includes('--seams')
  const rows = await page.evaluate((seams) => window.readFootprints(seams), seams)
  assert.equal(rows.length, seams ? 216 : 108)
  const extra = process.argv.includes('--backend')
  if (extra) assert(seams && !gpu && ['firefox', 'webkit', 'chromium'].includes(engine))
  const key = extra ? 'seam-' + engine : seams ? 'seam' : 'cone'
  const url = new URL(key + '-runs.json.gz', import.meta.url)
  const s = JSON.stringify({ engine, version: browser.version(), gpu, rows })
  if (process.argv.includes('--write')) writeFileSync(url, gzipSync(s, { level: 9 }))
  const expected = gunzipSync(readFileSync(url)).toString()
  if (process.argv.includes('--compare')) {
    for (const start of seams ? [5, 15] : [5])
      for (const k of seams ? ['split', 'joined', 'direct'] : ['coarse', 'fine', 'split', 'direct']) {
        console.log(
          start,
          k,
          ...['misses', 'extra', 'inside'].map((f) =>
            rows.filter((r) => r.yaw % 20 === start).reduce((n, r) => n + r[k][f].length, 0),
          ),
        )
      }
  } else
    assert(
      s === expected,
      'Rasterizer, version or results differ. Use --compare to report this renderer.',
    )
  console.log(engine, browser.version(), gpu ? 'requested GPU' : 'default', rows.length)
} finally {
  await browser.close()
}
