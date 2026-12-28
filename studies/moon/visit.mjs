/** Capture the real controls, including focus after scrolling, in CSS pixels * 64. */
import { build } from 'esbuild'
import { fileURLToPath } from 'node:url'
import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { engine, openBrowser } from '../../tests/engines.mjs'
import assert from 'node:assert/strict'
import { focusMap } from '../../skills/realism-lab/scripts/focus.mjs'

const sizes = [
  [320, 568],
  [360, 640],
  [390, 844],
  [412, 915],
  [600, 800],
  [768, 1024],
  [820, 820],
  [480, 320],
  [568, 320],
  [667, 375],
  [740, 360],
  [844, 390],
  [915, 412],
  [1024, 540],
  [960, 624],
  [1024, 768],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1920, 1080],
  [2400, 1024],
  [2560, 1440],
]
const modes = ['menus', 'hudCases']
const source = new URL('layout.js', import.meta.url)
const program = await build({
  entryPoints: [fileURLToPath(source)],
  bundle: true,
  format: 'esm',
  target: 'es2022',
  write: false,
})
const browser = await openBrowser()
const output = { menus: [], hudCases: [] }
const issues = []
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => issues.push(e.message))
  await page.route('**/moon/moon.js', (route) =>
    route.fulfill({ contentType: 'text/javascript', body: program.outputFiles[0].text }),
  )
  await page.goto((process.env.LAB_URL || 'http://127.0.0.1:4178/') + 'moon/', {
    waitUntil: 'domcontentloaded',
    timeout: 11000,
  })
  await page.evaluate(async () => {
    await document.fonts.load('600 28px Cormorant')
    await document.fonts.load('500 17px Instrument')
    await document.fonts.ready
  })
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height })
    for (const key of modes) output[key].push(...(await page.evaluate((k) => window[k](), key)))
  }
  assert.deepEqual(issues, [])
} finally {
  await browser.close()
}

function recovery(graph, items, start) {
  const arrow = ['up', 'right', 'down', 'left']
  const token = (to, edge) => to + ':' + (edge?.from ?? '*') + ':' + (edge?.dir ?? '*')
  const todo = [[start, null]]
  const reverse = new Map()
  const toStart = new Set(),
    reached = new Set()
  for (const [node, prior] of todo) {
    const key = token(node, prior)
    if (reached.has(key)) continue
    reached.add(key)
    if (node === start) toStart.add(key)
    for (const dir of arrow) {
      const edge = graph.walk(node, dir, prior)
      const step = [edge.to, edge.to === node ? null : edge]
      const dest = token(...step)
      if (!reverse.has(dest)) reverse.set(dest, [])
      reverse.get(dest).push(key)
      todo.push(step)
    }
  }
  for (const key of toStart) for (const before of reverse.get(key) ?? []) toStart.add(before)
  let failed = 0
  for (let i = 0; i < items.length; i++) {
    for (let k = 0; k < 4; k++) {
      const edge = graph.walk(String(i), arrow[k])
      if (edge.to !== edge.from && graph.walk(edge.to, arrow[(k + 2) % 4], edge).to !== edge.from)
        failed++
    }
  }
  return [
    reached.size,
    reached.size - toStart.size,
    items.length - new Set(todo.map((t) => t[0])).size,
    failed,
  ]
}

for (const row of output.menus) {
  const graph = focusMap(
    row.items.map(([name, x, y, width, height], j) => ({
      id: String(j),
      x,
      y,
      width,
      height,
      links: name === 'value' ? { left: null, right: null } : null,
    })),
  )
  row.history = recovery(graph, row.items, String(row.entry))
  const audit = graph.audit(String(row.entry))
  row.unreachable = audit.unreachable.map(Number)
  row.noReturn = audit.noReturn.map(Number)
  const cycle = graph.audit(String(row.entry), ['next'])
  assert(!cycle.unreachable.length && !cycle.noReturn.length)
}
for (const key of modes) {
  const rows = output[key]
  const path = new URL((key === 'menus' ? 'menus' : 'messages') + '-runs.json.gz', import.meta.url)
  const data = JSON.stringify(rows)
  if (process.argv.includes('--write')) {
    assert(engine === 'chromium')
    writeFileSync(path, gzipSync(data, { level: 9 }))
  }
  if (process.argv.includes('--report')) {
    const { mkdirSync } = await import('node:fs')
    const dest = new URL('../../.local/qa/menu/' + engine + '/', import.meta.url)
    mkdirSync(dest, { recursive: true })
    writeFileSync(new URL(key + '.json.gz', dest), gzipSync(data))
  }
  if (process.argv.includes('--check'))
    assert(gunzipSync(readFileSync(path)).toString() === data, 'Layout changed')
  console.log(
    engine,
    key,
    rows.length,
    'observations',
    rows.filter((r) => r.hidden?.length).length,
    'partly hidden',
    rows.filter((r) => r.unreachable?.length).length,
    'unreachable',
  )
}
