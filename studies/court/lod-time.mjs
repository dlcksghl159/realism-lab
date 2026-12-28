/** Time the recurring scene and moving shadow passes. Never include an atlas rebuild. */
import { writeFile } from 'node:fs/promises'
import { studio } from './studio.mjs'
import { enter } from './lod.mjs'
const sw = process.argv.includes('--software')
const quick = process.argv.includes('--quick')
const labels = ['full', 'fine/full', 'fine/full/paint', 'fine/full/shared', 'paint/full/shared', 'paint']
const widths = quick ? [568] : sw ? [568] : [568, 1024]
const pairs = quick ? 2 : sw ? 12 : 96
await studio(
  async (p) => {
    await enter(p)
    const record = await p.evaluate(
      async ({ sw, widths, pairs, labels }) => {
        const { stage, world } = studio
        const { renderer: r, director, lights } = stage
        const gl = r.getContext()
        const ext = gl.getExtension('WEBGL_debug_renderer_info')
        const device = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown'
        if (sw !== /swiftshader|software|llvmpipe/i.test(device))
          throw Error('Unexpected renderer ' + device)
        const timer = sw ? null : gl.getExtension('EXT_disjoint_timer_query_webgl2')
        if (!sw && !timer) throw Error('No GPU timing')
        const wait = () => new Promise(requestAnimationFrame)
        const sync = new Uint8Array(4)
        const flush = () => gl.readPixels(1, 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, sync)
        const data = []
        r.info.autoReset = false
        for (const w of widths) {
          const h = w === 568 ? 320 : 576
          // Hold the static depth lookup at the full version for all draws.
          studio.choose('full')
          lights.time.value = 0
          world.fixed.draw()
          studio.shot('full', { w, h, t: 161 })
          const camera = director.camera
          const [a, b] = lights.centres.value
          const focus = a.clone().lerp(b, 0.5)
          const span = Math.max(5.6, a.distanceTo(b) + 3.46)
          const draw = () => {
            stage.cast.draw(r, stage.scene, focus, span)
            world.draw(camera)
          }
          const count = []
          const queries = [],
            results = []
          if (timer) gl.getParameter(timer.GPU_DISJOINT_EXT)
          for (let i = sw ? -2 : -6; i < pairs; i++) {
            await wait()
            if (i >= 0) results.push([])
            for (let k = 0; k < labels.length; k++) {
              const step = Math.floor(i / labels.length) % 2 === 0 ? 1 : -1
              const j = (i + k * step + labels.length * 4) % labels.length
              studio.choose(labels[j], false)
              r.info.reset()
              if (i < 0) {
                draw()
                if (sw) flush()
                count[j] = [r.info.render.triangles, r.info.render.calls]
              } else if (timer) {
                const q = gl.createQuery()
                gl.beginQuery(timer.TIME_ELAPSED_EXT, q)
                draw()
                gl.endQuery(timer.TIME_ELAPSED_EXT)
                queries.push({ i, j, q })
              } else {
                const start = performance.now()
                draw()
                flush()
                results[i][j] = Math.round((performance.now() - start) * 1000)
              }
            }
          }
          for (const { i, j, q } of queries) {
            let attempts = 0
            while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
              if (++attempts > 360) throw Error('GPU timeout')
              await wait()
            }
            if (gl.getParameter(timer.GPU_DISJOINT_EXT)) throw Error('Disjoint')
            const us = Math.round(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1000)
            gl.deleteQuery(q)
            results[i][j] = us
          }
          if (gl.getError()) throw Error('Invalid frame')
          data.push({ w, h, count, results })
        }
        return {
          device,
          hdr: lights.sceneScale.value === 1,
          units: 'us',
          timer: sw ? 'wall + 1px read' : 'GPU',
          labels,
          data,
        }
      },
      { sw, widths, pairs, labels },
    )
    console.log(record.device)
    for (const { w, count, results } of record.data) {
      const q = (a) => [0.5, 0.95].map((p) => a.sort((x, y) => x - y)[Math.ceil(p * a.length) - 1])
      labels.forEach((key, i) =>
        console.log(
          w,
          key,
          ...count[i],
          q(results.map((r) => r[i])),
          q(results.map((r) => r[i] - r[0])),
        ),
      )
    }
    if (process.argv.includes('--write') && !quick)
      await writeFile(
        new URL(sw ? 'lod-cpu.json' : 'lod-gpu.json', import.meta.url),
        JSON.stringify(record) + '\n',
      )
  },
  'studies/court/tier-entry.mjs',
  { width: 1024, height: 576 },
  'wrap',
  (p) =>
    p.addInitScript(() => {
      window.testAtlas = 2048
    }),
)
