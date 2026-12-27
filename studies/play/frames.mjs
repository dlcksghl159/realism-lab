/** Hardware component timings. See frame-plan.md. Run from the repository root. */
import { strict as assert } from 'node:assert'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { run } from './replay.mjs'

const dir = new URL('../../.local/bar-play/', import.meta.url)
await mkdir(dir, { recursive: true })
const read = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url)))
const plan = await read('renderer-lock.json')
const views = await read('views.json')
const steps = [
  ['single', 1, plan.lights.full],
  ['room', 1, plan.lights.room],
  ['refresh', 1, plan.lights.full],
  ['directional', 1, { smoothing: 3 }],
  ['settled', 16, plan.lights.full],
  ['room16', 16, plan.lights.room],
]
const brief = process.argv.includes('--check')
const sessions = [],
  work = []
const warm = brief ? 1 : 12,
  keep = brief ? 1 : 24
for (let s = 0; s < (brief ? 1 : 3); s++) {
  await run(async (page, manifest) => {
    assert.deepEqual(manifest.files, plan.assets)
    assert.equal(manifest.initial.smoothing, 0)
    if (s) assert.deepEqual(sessions[0], manifest)
    const records = await page.evaluate(
      async ({ views, steps, warm, keep, s }) => {
        const { gl, app, frame, check } = window.testBench
        const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
        if (!ext) throw Error('GPU elapsed-time queries unavailable')
        const info = app.renderer.info
        info.autoReset = false
        const verify = () => {
          check()
          if (gl.getParameter(ext.GPU_DISJOINT_EXT)) throw Error('GPU clock changed')
        }
        const results = []
        let number = 0
        const order = [0, 1, 5, 2, 4, 3]
        verify()
        for (let i = 0; i < views.length; i++) {
          const view = views[(i + s) % views.length]
          for (let round = -warm; round < keep; round++) {
            const pending = []
            for (const shift of order) {
              const [name, n, settings] = steps[(shift + round + warm) % 6]
              const q = gl.createQuery()
              if (!q) throw Error('Missing query')
              info.reset()
              if (name === 'refresh') app.status.liquidRevision = ++number
              gl.beginQuery(ext.TIME_ELAPSED_EXT, q)
              if (n === 1) frame(view, 0, settings)
              else for (let t = 1; t <= n; t++) frame(view, t, settings)
              gl.endQuery(ext.TIME_ELAPSED_EXT)
              const { calls, triangles } = info.render
              if (!calls || !triangles) throw Error('No rendered geometry')
              pending.push({ q, record: [s, view.id, round, name, calls, triangles] })
            }
            gl.flush()
            const start = performance.now()
            while (!gl.getQueryParameter(pending.at(-1).q, gl.QUERY_RESULT_AVAILABLE)) {
              if (performance.now() - start > 30000) throw Error('Unresolved timer')
              await new Promise((resolve) => setTimeout(resolve, 2))
              verify()
            }
            verify()
            for (const { q, record } of pending) {
              if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) throw Error('Incomplete group')
              const elapsed = gl.getQueryParameter(q, gl.QUERY_RESULT)
              gl.deleteQuery(q)
              if (!Number.isSafeInteger(elapsed) || elapsed <= 0) throw Error('Invalid elapsed time')
              if (round >= 0) results.push([...record, elapsed])
            }
            verify()
          }
        }
        return results
      },
      { views, steps, warm, keep, s },
    )
    assert.equal(records.length, views.length * steps.length * keep)
    sessions.push(manifest)
    work.push(...records)
    console.log('session', s + 1, manifest.browser, manifest.gpu, records.length)
  })
}
if (!brief) {
  const digest = createHash('sha256')
    .update((await readFile(new URL('frames.mjs', import.meta.url), 'utf8')).replace(/\r\n/g, '\n'))
    .digest('hex')
  await writeFile(
    new URL('frames.json', dir),
    JSON.stringify({ warm, keep, sessions, steps, digest }, null, 2) + '\n',
  )
  await writeFile(
    new URL('frames.csv', dir),
    'session,view,round,treatment,calls,triangles,ns\n' +
      work.map((row) => row.join(',')).join('\n') +
      '\n',
  )
}
