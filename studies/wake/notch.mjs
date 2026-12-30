// Run after appearance.mjs. Read both clocks' updated pin passes with and without the cut.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import sharp from 'sharp'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const root = '.local/wake/'
const dir = root + 'notch/'
await mkdir(dir, { recursive: true })
const shots = [
  [
    'series',
    'scene',
    'method',
    'colorPixels',
    'colorAbs',
    'peak',
    'lost',
    'gained',
    'bandChanges',
    'lampChanges',
  ],
]
async function pixels(file) {
  const data = await sharp(root + file + '.png')
    .removeAlpha()
    .raw()
    .toBuffer()
  assert.equal(data.length, 552 * 362 * 3)
  return data
}
const read = (path) => readFile(new URL(path, import.meta.url), 'utf8')
for (const [part, key] of [
  ['frames', 'appearance'],
  ['edges', 'edges'],
]) {
  for (const row of (await read('cut-' + key + '.tsv')).trimEnd().split('\n').slice(1)) {
    const [scene, method] = row.split('\t')
    const stem = part + '/' + scene + '-' + method
    const [a, b, p, q] = await Promise.all(
      ['new-' + stem, 'cut-' + stem, 'new-' + stem + '-id', 'cut-' + stem + '-id'].map(pixels),
    )
    let edits = 0,
      total = 0,
      peak = 0,
      lost = 0,
      gained = 0,
      sea = 0,
      lamp = 0
    for (let i = 0; i < a.length; i += 3) {
      let sum = 0
      for (let j = 0; j < 3; j++) {
        const r = Math.abs(a[i + j] - b[i + j])
        sum += r
        peak = Math.max(peak, r)
      }
      total += sum
      edits += +(sum > 0)
      lost += +(p[i] > q[i])
      gained += +(p[i] < q[i])
      sea += +(p[i + 2] !== q[i + 2])
      lamp += +(p[i + 1] !== q[i + 1])
    }
    shots.push([part, scene, method, edits, total, peak, lost, gained, sea, lamp])
  }
}
async function check(key, rows) {
  const file = key + '.tsv'
  const data = rows.map((r) => r.join('\t')).join('\n') + '\n'
  if (process.argv.includes('--write')) await writeFile(new URL(file, import.meta.url), data)
  else assert.equal(await read(file), data)
  console.log(key, rows.length - 1, rows.slice(1).at(-1))
}
assert.equal(shots.length, 235)
await check('notch', shots)

const bundle = await build({
  entryPoints: ['studies/wake/receiver.mjs'],
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'Result',
  loader: { '.glsl': 'text' },
})
const b = await chromium.launch({
  channel: 'chromium',
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'],
})
try {
  const page = await b.newPage()
  await page.setContent('<canvas width="1024" height="1024"></canvas>')
  await page.addScriptTag({ content: bundle.outputFiles[0].text })
  const { rows, figures } = await page.evaluate(() => Result.receiver(document.querySelector('canvas')))
  assert.equal(rows.length, 78)
  for (const [name, src] of Object.entries(figures)) {
    const file = Buffer.from(src.split(',')[1], 'base64')
    await sharp(file)
      .trim({ threshold: 1 })
      .png()
      .toFile(dir + name + '.png')
  }
  await check('receiver', [['scene', 'view', 'before', 'after', 'lost', 'gained'], ...rows])
} finally {
  await b.close()
}
