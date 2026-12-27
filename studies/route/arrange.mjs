/** DOM-only crowding sweep. Pairs objectives with and without a comparison notice.
 * No simulated perception test. Use signs.mjs for the marker itself.
 */
import { chromium } from 'playwright'
import { build } from 'esbuild'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
const site = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const source = new URL('../../web/route/', import.meta.url)
const cache = new URL('../../.local/route/', import.meta.url)
const original = process.argv.includes('--original')
const sizes = [
  [320, 568],
  [335, 640],
  [360, 720],
  [375, 667],
  [393, 852],
  [414, 896],
  [428, 926],
  [512, 910],
  [540, 950],
  [560, 830],
  [640, 1024],
  [768, 1024],
  [810, 1080],
  [480, 320],
  [540, 360],
  [568, 320],
  [590, 360],
  [640, 360],
  [667, 375],
  [700, 350],
  [740, 360],
  [780, 390],
  [781, 390],
  [812, 375],
  [844, 390],
  [896, 414],
  [906, 412],
  [932, 430],
  [1024, 470],
  [1280, 480],
  [720, 560],
  [780, 580],
  [800, 600],
  [820, 700],
  [900, 725],
  [960, 540],
  [1024, 768],
  [1030, 622],
  [1180, 712],
  [1248, 702],
  [1360, 765],
  [1706, 960],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
]
const edge = process.argv.includes('--edge')
if (edge) {
  const prior = new Set(sizes.map((x) => x.join('-')))
  sizes.length = 0
  for (const width of [
    320, 334, 348, 359, 360, 361, 381, 444, 481, 524, 539, 540, 541, 565, 570, 571, 585, 634, 687, 764,
    777, 779, 780, 781, 785, 853, 921, 961, 1008, 1019, 1020, 1021, 1174, 1320, 1668,
  ]) {
    const heights = width < 480 ? [560, 662, 701, 877] : [321, 412, 539, 540, 541, 671, 701, 887]
    for (const height of heights) if (!prior.has([width, height].join('-'))) sizes.push([width, height])
  }
}
const entry = await build({
  entryPoints: [fileURLToPath(new URL('panel.js', source))],
  format: 'iife',
  globalName: 'measurePanel',
  write: false,
  bundle: true,
  minify: true,
})
const b = await chromium.launch()
try {
  const page = await b.newPage({ deviceScaleFactor: 1 })
  await page.route('**/route/route.js', (r) => r.fulfill({ body: '', contentType: 'text/javascript' }))
  if (original) {
    const bytes = await readFile(new URL('route.css', source))
    await page.route('**/route/route.css', (r) => r.fulfill({ body: bytes, contentType: 'text/css' }))
  }
  await page.goto(new URL('route/', site).href)
  await page.addScriptTag({ content: entry.outputFiles[0].text })
  await page.addStyleTag({ content: '* { transition:none!important;animation:none!important }' })
  await page.evaluate(async () => {
    document.body.dataset.state = 'run'
    await Promise.all([document.fonts.load('700 15px I'), document.fonts.load('34px B')])
    await document.fonts.ready
  })
  const out = []
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    const rows = await page.evaluate(() => {
      const { q, hintKeys, runPanel } = window.measurePanel
      const result = []
      const configs = [
        ['goal', 'pickup', '01', true, 0],
        ['pickup', 'pickup', '01', false, 0, true],
        ['sorting', 'deliver', 'A', false, 0],
        ['fork', 'deliver', 'B', true, 0],
        ['belt', 'deliver', 'B', true, 0, false, -3],
        ['bridge', 'deliver', 'B', true, 4],
        ['return', 'deliver', 'C', true, 4],
        ['deliver', 'deliver', '02', false, 0, true],
        ['reset', 'reset', 'B', false, 0],
        ['arrive', 'sending', '02', false, 0],
      ]
      for (const device of ['keyboard', 'gamepad', 'touch']) {
        document.body.dataset.input = device
        hintKeys(device)
        for (const [name, phase, key, hint, x, near, z = 0] of configs) {
          const game = {
            phase,
            goal: { key, x: 0, z: -5 },
            x,
            z,
            near: !!near,
            grounded: true,
            seconds: 63.349,
            tick: 230,
            busy: ['reset', 'sending'].includes(phase),
          }
          for (const notify of [false, true]) {
            q('toast').textContent = 'Flat fill · direct shadows kept'
            runPanel(
              { game },
              { project: () => [0, 0, true] },
              { motion: false, clock: true, guide: hint },
              device,
              notify,
              notify ? 330 : 0,
              null,
            )
            // The sweep measures fixed UI, independent of the moving label.
            const ids = [
              'job',
              'timer',
              'tools',
              'stick',
              'center',
              'use',
              'jump',
              'shortcuts',
              'toast',
              'hint',
              'prompt',
              'compare',
              'recovery',
            ]
            const box = (k) => {
              const el = q(k)
              if (k !== 'recovery') return el.getBoundingClientRect()
              // The translucent recovery curtain fills the screen by design.
              // Measure only its centered text against the still-visible prompts.
              const range = document.createRange()
              range.selectNodeContents(el)
              return range.getBoundingClientRect()
            }
            const live = ids.filter((k) => box(k).width && box(k).height)
            const errors = []
            for (let i = 0; i < live.length; i++) {
              const a = box(live[i])
              if (
                a.left < -0.01 ||
                a.top < -0.01 ||
                a.bottom > innerHeight + 0.01 ||
                a.right > innerWidth + 0.01
              )
                errors.push([live[i], 'outside'])
              for (let j = 0; j < i; j++) {
                const b = box(live[j])
                const x = Math.min(a.right, b.right) - Math.max(a.left, b.left)
                const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
                if (x > 0 && y > 0) errors.push([live[i], live[j], Math.round(x * y)])
              }
            }
            result.push({ name, device, notify, errors })
          }
        }
      }
      return result
    })
    out.push({ width, height, rows })
  }
  const all = out.flatMap((x) => x.rows),
    problems = all.filter((r) => r.errors.length)
  await mkdir(cache, { recursive: true })
  await writeFile(
    new URL('layout-' + (edge ? 'edge-' : '') + (original ? 'original' : 'release') + '.json', cache),
    JSON.stringify({ browser: b.version(), sizes: out }),
  )
  console.log(sizes.length, all.length, problems.length)
  const sum = {}
  for (const x of out)
    for (const row of x.rows)
      for (const [a, c, area] of row.errors) {
        const k = [row.device, a, c].join(' ')
        sum[k] ??= { count: 0, worst: 0, sizes: [] }
        const rec = sum[k]
        rec.count++
        rec.worst = Math.max(rec.worst, area || 0)
        const label = x.width + 'x' + x.height
        if (!rec.sizes.includes(label)) rec.sizes.push(label)
      }
  console.log(JSON.stringify(sum, null, 0))
  if (!original) assert.equal(problems.length, 0)
} finally {
  await b.close()
}
