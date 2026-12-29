/** Measure the mirror pass itself, including the driver work inside each timed interval.
 * Requires a real backend exposing timer queries. Never infer a frame rate from these. */
import { experiment, device, quick } from './experiment.mjs'
import { views, width, height } from './angles.mjs'
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

if (!device) throw Error('Use --device on hardware with EXT_disjoint_timer_query_webgl2')
await experiment(
  'layout.js',
  async (page, errors) => {
    await page.waitForFunction(() => window.ready || window.failure)
    assert.deepEqual(errors, [])
    const result = await page.evaluate(
      async ({ views, quick }) => {
        const gl = lab.renderer.getContext()
        const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
        if (!timer) throw Error('No timer query support on this device')
        const rows = []
        const pending = []
        const wait = () => new Promise((r) => requestAnimationFrame(r))
        const complete = async () => {
          // Allow the driver to retire the entire batch. A disjoint invalidates it.
          gl.flush()
          for (
            let i = 0;
            !pending.every((x) => gl.getQueryParameter(x.q, gl.QUERY_RESULT_AVAILABLE));
            i++
          ) {
            if (i === 300) throw Error('No response from query')
            await wait()
          }
          if (gl.getParameter(timer.GPU_DISJOINT_EXT)) throw Error('Disjoint, discard the run')
          for (const { q, entry } of pending) {
            entry.gpu = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6
            gl.deleteQuery(q)
            if (entry.gpu < 0 || !Number.isFinite(entry.gpu)) throw Error('Invalid query')
            if (entry.step >= 0) rows.push(entry)
          }
          pending.length = 0
        }
        const modes = [
          [2, 3, 1],
          [3, 1, 2],
          [1, 2, 3],
          [1, 3, 2],
          [3, 2, 1],
          [2, 1, 3],
        ]
        const count = quick ? 6 : 48
        gl.getParameter(timer.GPU_DISJOINT_EXT)
        for (const step of Array.from({ length: count + 6 }, (_, i) => i - 6)) {
          for (const name of quick ? ['board'] : ['board', 'bridge', 'mill', 'plank', 'bend']) {
            const options = { ...views[name], clock: step * 0.27, prep: true }
            if (name === 'bridge') options.station += 54 * Math.sin(options.clock * 1.326)
            if (name === 'bend') options.az += 0.272 * Math.sin(options.clock)
            view(options)
            const { width: w, at } = options
            lab.illuminate(w > 627 ? [0, 0, 0] : at, w > 627 ? 1150 : w * 1.371)
            for (const mode of modes[(step + 6) % 6]) {
              lab.shop.common.riverMode.value = mode
              const q = gl.createQuery()
              gl.beginQuery(timer.TIME_ELAPSED_EXT, q)
              const start = performance.now()
              lab.renderReflection()
              const cpu = performance.now() - start
              gl.endQuery(timer.TIME_ELAPSED_EXT)
              const { pixels, draws, submitted } = lab.reflection
              pending.push({
                q,
                entry: { name, step, mode, cpu: +cpu.toFixed(4), pixels, draws, submitted },
              })
            }
          }
          await complete()
        }
        if (gl.getError() !== gl.NO_ERROR) throw Error('GL error')
        return rows
      },
      { views, quick },
    )
    const table = []
    const value = (items, frac) => items.sort((a, b) => a - b)[Math.ceil(frac * items.length) - 1]
    for (const name of new Set(result.map((r) => r.name)))
      for (const mode of [2, 3, 1]) {
        const rows = result.filter((r) => r.name === name && r.mode === mode)
        const col = (key, p = 0.5) =>
          +value(
            rows.map((x) => x[key]),
            p,
          ).toFixed(4)
        assert.ok(col('gpu') > 0)
        table.push({
          name,
          mode,
          median: col('gpu'),
          p90: col('gpu', 0.9),
          host: col('cpu'),
          high: col('cpu', 0.9),
          submitted: col('submitted'),
        })
      }
    console.table(table)
    assert.deepEqual(errors, [])
    if (!quick && process.argv.includes('--write')) {
      await writeFile(
        new URL('cost-device.json', import.meta.url),
        JSON.stringify({ width, height, table, rows: result }) + '\n',
      )
    }
  },
  { width, height },
)
