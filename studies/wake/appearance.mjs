// Render six views away from the timing pass. Retain full PNGs only in .local.
import { writeFile, mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import sharp from 'sharp'
import { options as initial, secondary } from './options.mjs'
const second = process.argv.includes('--follow-up')
const options = second ? secondary : initial
const save = process.argv.includes('--write')
const cut = process.argv.includes('--cut')
const updated = cut || process.argv.includes('--new-pin')
const prefix = cut ? 'cut-' : updated ? 'new-' : ''
const base = '.local/wake/' + prefix + (second ? 'edges/' : 'frames/')
const W = 552,
  H = 362
await mkdir(base, { recursive: true })
const bundle = await build({
  entryPoints: ['studies/wake/mask.mjs'],
  bundle: true,
  globalName: 'Sampler',
  format: 'iife',
  loader: { '.glsl': 'text' },
  write: false,
})
const b = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'],
})
const p = await b.newPage({ viewport: { width: W, height: H } })
const issues = []
p.on('pageerror', (e) => issues.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') issues.push(m.text())
})
const memo = []
const lines = [
  [
    'view',
    'change',
    'pixels',
    'silhouette',
    'lamp',
    'waterline',
    'rgb',
    'edgeRGB',
    'lampRGB',
    'lineRGB',
    'switched',
    'referenceHull',
    'testHull',
  ],
]
function metrics(ref, actual) {
  const totals = [0, 0, 0, 0],
    sums = [0, 0, 0, 0]
  const a = ref.ids,
    b = actual.ids
  let switched = 0,
    first = 0,
    last = 0
  const mark = (k, n) => a[k * 3 + n] > 127
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x
      const hero = mark(i, 0),
        lamp = mark(i, 1)
      const test = b[i * 3] > 127
      if (hero) first++
      if (test) last++
      if (hero !== test) switched++
      let edge = false,
        hull = false,
        sea = false
      for (let j = -2; j <= 2; j++)
        for (let k = -2; k <= 2; k++) {
          if (x + k < 0 || x + k >= W || y + j < 0 || y + j >= H) continue
          const q = i + j * W + k
          if (Math.abs(k) <= 1 && Math.abs(j) <= 1 && mark(q, 0) !== hero) edge = true
          if (mark(q, 0)) hull = true
          if (mark(q, 2)) sea = true
        }
      let delta = 0
      for (let c = 0; c < 3; c++) delta += Math.abs(ref.rgb[i * 3 + c] - actual.rgb[i * 3 + c])
      const belongs = [true, edge, lamp, hull && sea]
      for (let j = 0; j < 4; j++)
        if (belongs[j]) {
          totals[j]++
          sums[j] += delta
        }
    }
  assert.ok(totals.every((n) => n > 0) && first > 0 && last > 0)
  return [...totals, ...sums, switched, first, last]
}
try {
  await p.setContent('<canvas width="' + W + '" height="' + H + '"></canvas>')
  await p.addScriptTag({ content: bundle.outputFiles[0].text })
  const names = await p.evaluate(
    (later) => (later ? Sampler.follow : Sampler.shots).map((r) => r[0]),
    second,
  )
  for (const [key, opt] of Object.entries(options)) {
    await p.evaluate(
      ([option, later, clock, clipped]) => {
        window.instrument = Sampler.capture(
          document.querySelector('canvas'),
          option,
          later,
          clock,
          clipped,
        )
      },
      [opt, second, updated, cut],
    )
    let previous = null
    for (const [i, shot] of names.entries()) {
      const pair = await p.evaluate((j) => instrument.take(j), i)
      const images = await Promise.all(
        pair.map(async (src, j) => {
          const bytes = Buffer.from(src.split(',')[1], 'base64')
          await writeFile(base + shot + '-' + key + (j ? '-id' : '') + '.png', bytes)
          const pixels = await sharp(bytes).removeAlpha().raw().toBuffer()
          assert.equal(pixels.length, 3 * W * H)
          return pixels
        }),
      )
      const data = { rgb: images[0], ids: images[1] }
      if (key === 'full') memo[i] = data
      const row = [shot, key, ...metrics(memo[i], data)]
      if (second) {
        let difference = 0
        const usable = /(ride|cloth)-(?!00)\d\d$/.test(shot)
        if (usable) {
          for (let k = 0; k < data.rgb.length; k++)
            difference += Math.abs(
              data.rgb[k] - memo[i].rgb[k] - (previous.rgb[k] - memo[i - 1].rgb[k]),
            )
        }
        previous = data
        row.push(usable ? difference : '-')
      }
      lines.push(row)
    }
    await p.evaluate(() => instrument.close())
  }
  console.log(await b.version(), names.length, 'poses,', lines.length - 1, 'image pairs')
  assert.deepEqual(issues, [])
} finally {
  await b.close()
}
if (second) lines[0].push('changeRGB')
const out = lines.map((r) => r.join('\t')).join('\n') + '\n'
const path = new URL(prefix + (second ? 'edges.tsv' : 'appearance.tsv'), import.meta.url)
if (save) await writeFile(path, out)
else if (process.argv.includes('--compare')) assert.equal(await readFile(path, 'utf8'), out)
else console.log(out)
