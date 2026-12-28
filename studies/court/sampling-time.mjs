/** Paired draw times. No framebuffer readback within the timed intervals. */
import { studio } from './studio.mjs'
import { writeFile } from 'node:fs/promises'

await studio(
  async (p) => {
    const run = await p.evaluate(async () => {
      const { stage, world } = studio
      const { renderer: r, figures, lights, director } = stage
      const gl = r.getContext()
      const timer = gl.getExtension('EXT_disjoint_timer_query_webgl2')
      if (!timer) throw Error('Timing extension unavailable')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      const device = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'Undisclosed'
      const { bath } = world
      const wait = () => new Promise(requestAnimationFrame)
      const data = []
      const profiles = [
        ['Light', 568, 320, 0, 0],
        ['Light', 1024, 576, 0, 0],
        ['Balanced', 1280, 720, 2, 0.385],
        ['Detail', 1600, 900, 4, 0.62],
      ]
      const samples = 96
      r.info.autoReset = false
      for (const [name, w, h, n, ratio] of profiles) {
        if (bath.eye.samples !== n) {
          bath.eye.dispose()
          bath.eye.samples = n
        }
        bath.ratio = ratio
        lights.polish.value = +!!ratio
        bath.glare.value = ratio ? 0.17 : 0.053
        studio.show({ w, h, t: 154, fitted: true })
        const trials = []
        let disjoint = 0
        const configure = (on) => {
          bath.settle.value = on ? (n === 4 ? 0.33 : n === 2 ? 0.405 : 0.47) : 0
          for (const a of figures) a.costume.uniforms.coarse.value = +on
        }
        const queries = []
        const camera = director.camera
        const focus = lights.centres.value[0].clone().lerp(lights.centres.value[1], 0.5)
        function draw() {
          stage.cast.draw(r, stage.scene, focus, 5.6)
          world.draw(camera)
        }
        for (let i = 0; i < 20; i++) {
          configure(i % 2 === 0)
          await wait()
          draw()
        }
        gl.getParameter(timer.GPU_DISJOINT_EXT)
        for (let i = 0; i < samples; i++) {
          await wait()
          // Alternate which version goes first.
          for (let j = 0; j < 2; j++) {
            const on = (i + j) % 2
            const q = gl.createQuery()
            configure(on)
            r.info.reset()
            gl.beginQuery(timer.TIME_ELAPSED_EXT, q)
            draw()
            gl.endQuery(timer.TIME_ELAPSED_EXT)
            queries.push({ i, on, q })
          }
        }
        for (const { i, on, q } of queries) {
          let attempts = 0
          while (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) {
            if (++attempts > 360) throw Error('GPU timeout')
            await wait()
          }
          if (gl.getParameter(timer.GPU_DISJOINT_EXT)) disjoint++
          const value = gl.getQueryParameter(q, gl.QUERY_RESULT)
          gl.deleteQuery(q)
          trials[i] ??= []
          trials[i][on] = Math.round(value / 1000)
        }
        if (disjoint || gl.getError()) throw Error('Invalid timer window')
        data.push({
          name,
          w,
          h,
          n,
          ratio,
          triangles: r.info.render.triangles,
          calls: r.info.render.calls,
          trials,
        })
      }
      return { device, hdr: lights.sceneScale.value === 1, units: 'us', data }
    })
    const stats = (a) => {
      a.sort((x, y) => x - y)
      return [a[47], a[48], a[91]]
    }
    for (const { name, w, triangles, calls, trials: t } of run.data) {
      console.log(
        name,
        w,
        triangles,
        calls,
        ...[0, 1].map((k) => stats(t.map((s) => s[k]))),
        stats(t.map(([a, b]) => b - a)),
      )
    }
    if (process.argv.includes('--write'))
      await writeFile(new URL('sampling-time.json', import.meta.url), JSON.stringify(run) + '\n')
  },
  'studies/court/lens.mjs',
  { width: 1600, height: 900 },
  'wrap',
)
