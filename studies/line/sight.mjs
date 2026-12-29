/** Measure coverage at individual object IDs. A single nearest depth sample per pixel. */
import assert from 'node:assert/strict'
import { writeFile } from 'node:fs/promises'
import { experiment, quick, device } from './experiment.mjs'

const inspect = process.argv.includes('--inspect')
await experiment(
  'layout.js',
  async (page, errors) => {
    await page.waitForFunction(() => window.ready || window.failure)
    assert.deepEqual(errors, [])
    const runs = await page.evaluate(
      ({ quick, inspect }) => {
        const { renderer, scene, camera } = lab
        const gl = renderer.getContext()
        const w = innerWidth,
          h = innerHeight
        const pixels = new Uint8Array(w * h * 4)
        const group = (m) =>
          m === rail.motor
            ? 1
            : m === rail.cars.a.top || m === rail.cars.a.bottom
              ? 2
              : m === rail.cars.l.top || m === rail.cars.l.bottom
                ? 3
                : 0
        const cover = Object.values(land.parts).filter(
          (m) => !['earth', 'case', 'desk', 'water', 'bridges'].includes(m.name),
        )
        for (const m of scene.children) {
          const coat = m.userData.coat
          if (!coat) continue
          const id = group(m)
          const cut = coat.defines.CROWN
          coat.fragmentShader =
            (cut ? 'uniform sampler2D sprig; varying vec3 branch;' : '') +
            'void main(){' +
            (cut ? 'if(branch.z>.5&&texture2D(sprig,branch.xy).r<128./255.)discard;' : '') +
            'gl_FragColor=vec4(' +
            [1, 2, 3].map((k) => +(id === k) + '.').join(',') +
            ',1.);}'
          coat.needsUpdate = true
          coat.alphaToCoverage = false
        }
        renderer.setRenderTarget(null)
        renderer.setClearColor(0, 1)
        function draw(included) {
          for (const m of cover) m.visible = included
          renderer.render(scene, camera)
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
          const area = [0, 0, 0, 0]
          for (let i = 0; i < pixels.length; i += 4) {
            if (pixels[i]) area[0]++
            if (pixels[i + 1]) area[1]++
            if (pixels[i + 2]) area[2]++
            if (pixels[i] || pixels[i + 1] || pixels[i + 2]) {
              const x = (i * 0.25) % w,
                y = Math.floor((i * 0.25) / w)
              if (x < w * 0.025 || x > w * 0.975 || y < h * 0.101 || y > h * 0.975) area[3]++
            }
          }
          return area
        }
        const rows = []
        for (const lane of quick ? [0] : [0, 1, 2]) {
          for (const trial of inspect ? [true] : [true, false]) {
            const count = quick ? 8 : 96
            for (let k = 0; k < count; k++) {
              const t = (k * 24) / count
              const frame = ride(t, lane, w / h, trial)
              view({ ...frame, prep: true })
              const expected = draw(false)
              const actual = draw(true)
              const loss = expected.slice(0, 3).map((x, i) => +(1 - actual[i] / x).toFixed(5))
              rows.push({ lane, t, trial, expected, actual, loss })
            }
          }
        }
        if (gl.getError() !== gl.NO_ERROR) throw Error('ID read failed')
        return rows
      },
      { quick, inspect },
    )
    assert.deepEqual(errors, [])
    for (const lane of quick ? [0] : [0, 1, 2]) {
      for (const trial of inspect ? [true] : [true, false]) {
        const rows = runs.filter((x) => x.lane === lane && x.trial === trial)
        for (const row of rows) {
          assert.ok(row.expected.slice(0, 3).every((n) => n > 0))
          if (!trial) {
            assert.equal(row.expected[3], 0)
            assert.ok(Math.max(...row.loss) < 0.05, JSON.stringify(row))
          }
        }
        const meta = [0, 1, 2].map((i) => {
          const worst = rows.reduce((a, b) => (a.loss[i] > b.loss[i] ? a : b))
          return [
            i,
            worst.t,
            worst.loss[i],
            rows.filter((x) => x.loss[i] > 0.08).length,
            Math.min(...rows.map((x) => x.expected[i])),
          ]
        })
        console.log(
          lane,
          trial,
          meta,
          rows.filter((x) => x.expected[3]).length,
          Math.max(...rows.map((x) => x.expected[3])),
        )
      }
    }
    if (process.argv.includes('--write') && !quick && !inspect) {
      await writeFile(
        new URL(device ? 'sight-device.json' : 'sight-software.json', import.meta.url),
        JSON.stringify(runs) + '\n',
      )
    }
  },
  { width: 512, height: 288 },
)
