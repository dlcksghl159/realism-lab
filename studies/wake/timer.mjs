// Compare the same 3D shot with one change at a time. Run outside the offline checks.
import { chromium } from 'playwright'
import { build } from 'esbuild'
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { random } from '../../web/wake/space.mjs'
import { options as initial, secondary } from './options.mjs'
const software = process.argv.includes('--software')
const cut = process.argv.includes('--cut')
const finalClock = cut || process.argv.includes('--new-pin')
const quick = process.argv.includes('--pilot')
const output = process.argv.indexOf('--out')
const bag = process.argv.includes('--wide') ? [1152, 728] : [552, 362]
const [width, height] = bag
const bundle = await build({
  stdin: {
    contents: "export * from './web/wake/renderer.mjs'; export * from './web/wake/motion.mjs';",
    resolveDir: process.cwd(),
  },
  loader: { '.glsl': 'text' },
  globalName: 'Wake',
  format: 'iife',
  bundle: true,
  write: false,
})
const b = await chromium.launch({
  channel: 'chromium',
  args: software
    ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
    : ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'],
})
const p = await b.newPage({ viewport: { width, height } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const rng = random(cut ? 314159 : 806511)
const options = process.argv.includes('--follow-up') ? secondary : initial
const reps = quick ? 1 : 3,
  N = quick ? 6 : 36
const records = []
const report = { runtime: await b.version(), width, height, reps, N, options, records }
try {
  await p.setContent('<canvas id="scene" width="' + width + '" height="' + height + '"></canvas>')
  await p.addScriptTag({ content: bundle.outputFiles[0].text })
  const api = await p.evaluate((updated) => {
    const clock = updated ? undefined : ({ hz, subject }) => ({ hz, subject })
    const node = document.querySelector('#scene')
    const gfx = Wake.renderer(node)
    const gl = gfx.gl
    const info = gl.getExtension('WEBGL_debug_renderer_info')
    const renderer = info && gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
    const samples = gl.getParameter(gl.MAX_SAMPLES)
    gfx.destroy()
    const setups = [
      Wake.createTrial(),
      Wake.createTrial({ angle: 57, s: 80 }),
      Wake.createTrial({ trial: 'camera', rate: 30 }, clock),
    ]
    // The three types of pose are interleaved in every batch. Compute their
    // positions before timing so CPU simulation does not enter the draw cost.
    window.steps = Array.from({ length: 36 }, (_, i) => {
      const t = (0.079 + i * 0.293) % 8
      const scene = setups[i % 3].sample(t)
      return [
        scene,
        { azimuth: 0.15 - 0.39 * Math.sin(i * 0.565), elevation: 0.15 - 0.074 * Math.cos(i * 0.25) },
      ]
    })
    return { renderer, samples, full: Wake.full, small: Wake.small }
  }, finalClock)
  if (finalClock) report.pin = 'curve60'
  if (cut) report.notch = true
  Object.assign(report, api)
  if (process.argv.includes('--expect-windows'))
    assert(software ? /SwiftShader/.test(api.renderer) : /NVIDIA/.test(api.renderer))
  console.log(api.renderer, width, height)
  for (let rep = 0; rep < reps; rep++) {
    const order = Object.keys(options)
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor((i + 1) * rng())
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    for (const name of order) {
      const sample = await p.evaluate(
        async ({ option, N, cut }) => {
          const g = Wake.renderer(
            document.querySelector('#scene'),
            option,
            cut ? undefined : 'void main(){}',
          )
          const gl = g.gl
          const counter = gl.getExtension('EXT_disjoint_timer_query_webgl2')
          const queries = []
          const cpu = []
          const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
          const sync = () => {
            const px = new Uint8Array(4)
            gl.readPixels(80, 79, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
            return px.join('/')
          }
          const draw = (i) => g.draw(...window.steps[i])
          for (let i = 0; i < 6; i++) draw(i)
          sync()
          if (counter) gl.getParameter(counter.GPU_DISJOINT_EXT)
          const start = performance.now()
          for (let i = 0; i < N; i++) {
            if (counter) {
              queries.push(gl.createQuery())
              gl.beginQuery(counter.TIME_ELAPSED_EXT, queries.at(-1))
            }
            const begin = performance.now()
            draw(i)
            cpu.push(Math.round((performance.now() - begin) * 1e3))
            if (counter) gl.endQuery(counter.TIME_ELAPSED_EXT)
          }
          const pixel = sync()
          const elapsed = Math.round((performance.now() - start) * 1e3)
          for (let i = 0; i < 12 && counter; i++) {
            await wait(10)
            if (gl.getQueryParameter(queries.at(-1), gl.QUERY_RESULT_AVAILABLE)) break
          }
          const disjoint = counter ? gl.getParameter(counter.GPU_DISJOINT_EXT) : null
          const gpu = queries.map((q) =>
            !disjoint && gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)
              ? Math.round(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e3)
              : null,
          )
          for (const q of queries) gl.deleteQuery(q)
          const failed = gl.isContextLost()
          g.destroy()
          return { pixel, elapsed, cpu, gpu, disjoint, failed, code: gl.getError() }
        },
        { option: options[name], N, cut },
      )
      const row = { rep, name, ...sample }
      assert.deepEqual(errors, [])
      assert(!row.failed && row.code === 0, JSON.stringify(row))
      records.push(row)
      console.log(
        rep,
        name,
        (sample.elapsed / N / 1e3).toFixed(2),
        sample.gpu.filter((x) => x !== null).length,
      )
    }
  }
} finally {
  await b.close()
}
if (output > 0) {
  const target = process.argv[output + 1]
  assert(/^\.local\/wake\/[A-Za-z0-9_.-]+\.json$/.test(target) && !target.includes('..'))
  await writeFile(target, JSON.stringify(report, null, 1) + '\n')
}
