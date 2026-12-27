/** Compare the live WebGL depth overlay with the published ray counts on the fixed paths. */
import { chromium } from 'playwright'
import { strict as assert } from 'node:assert'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
const route = process.argv.includes('--native-depth')
  ? 'native'
  : process.argv.includes('--adjusted')
    ? 'adjusted'
    : 'plane'
const base = process.env.LAB_URL || 'http://127.0.0.1:4178/'
const table = JSON.parse(await readFile(new URL('../docs/media/mesh/table.json', import.meta.url)))
const gpu = process.env.LAB_GPU === '1'
const browser = await chromium.launch({
  channel: 'chromium',
  args: gpu
    ? ['--enable-gpu', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : [])]
    : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  const address = new URL('viewer-test', base).href
  await page.route(address, (r) =>
    r.fulfill({
      body: '<!doctype html><canvas width="768" height="432"></canvas>',
      contentType: 'text/html',
    }),
  )
  // Match geometry and camera poses across the three depth paths.
  await page.goto(address)
  await page.evaluate(
    async ({ meta, route }) => {
      const { openMesh } = await import('./mesh-gl.js')
      const screen = document.querySelector('canvas')
      const scene = openMesh(screen, meta, route)
      const gl = screen.getContext('webgl2')
      const bytes = new Uint8Array(768 * 432 * 4)
      const state = {
        yaw: 0,
        pitch: 0,
        zoom: 1,
        pose: 'counter',
        left: 'uniform',
        right: 'count',
        cut: 1,
        mode: 2,
        group: 0,
      }
      await scene.prepare(state)
      await scene.prepare({ ...state, left: 'guarded' })
      window.measure = (key, pose) => {
        scene.draw({ ...state, pose, left: key }, 768, 1)
        gl.readPixels(0, 0, 768, 432, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
        let orange = 0,
          blue = 0
        for (let i = 0; i < bytes.length; i += 4) {
          if (bytes[i] > 180) orange++
          if (bytes[i + 2] > 180) blue++
        }
        return [orange, blue]
      }
    },
    { meta: table, route },
  )
  const poses =
    gpu || process.argv.includes('--all')
      ? Object.keys(table.cameras)
      : ['counter', 'breakfast-1', 'pressure']
  const result = {}
  for (const key of ['uniform', 'guarded', 'count', 'source']) {
    const list = []
    for (const pose of poses) {
      const [a, b] = await page.evaluate(([key, pose]) => window.measure(key, pose), [key, pose])
      const [x, y] = table.cameras[pose].counts[key] || [0, 0]
      if (key === 'source') assert.deepEqual([a, b], [0, 0])
      list.push({ pose, a, b, x, y, delta: a + b - x - y, surface: a - x, depth: b - y })
    }
    result[key] = list
    const error = (field) => list.map((v) => Math.abs(v[field])).sort((a, b) => a - b)
    const totals = error('delta')
    console.log(
      key,
      poses.length,
      'frames, median and largest total differences',
      (totals[Math.floor(totals.length / 2)] + totals[Math.floor((totals.length - 1) / 2)]) / 2,
      totals.at(-1),
      'largest switch and depth count differences',
      error('surface').at(-1),
      error('depth').at(-1),
    )
    if (process.argv.includes('--inspect'))
      console.log(list.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta)).slice(0, 3))
  }
  if (process.argv.includes('--record')) {
    assert.equal(poses.length, 84)
    const to = new URL('../.local/mesh/', import.meta.url)
    await mkdir(to, { recursive: true })
    await writeFile(
      new URL((gpu ? 'hardware' : 'software') + '-' + route + '.json', to),
      JSON.stringify(result, null, 1) + '\n',
    )
  }
  for (const k of Object.keys(result)) {
    for (const r of result[k]) {
      assert(Math.abs(r.delta) < 0.0025 * 331776, JSON.stringify(r))
      assert(Math.abs(r.depth) < 0.0025 * 331776, JSON.stringify(r))
      assert(Math.abs(r.surface) < 0.0025 * 331776, JSON.stringify(r))
    }
  }
  const group = poses.filter((k) => table.cameras[k].region === 'views')
  const reductions = group
    .map((k) => {
      const sum = (key) => {
        const { a, b } = result[key].find((v) => v.pose === k)
        return a + b
      }
      return 100 * (1 - sum('count') / sum('uniform'))
    })
    .sort((a, b) => a - b)
  if (reductions.length === 64) {
    const value = (reductions[31] + reductions[32]) / 2
    console.log('WebGL paired median reduction', value)
    assert(Math.abs(value - 97.60763) < 1)
  }
} finally {
  await browser.close()
}
