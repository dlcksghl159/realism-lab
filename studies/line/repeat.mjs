/** Check whether drawing an unchanged view twice produces the same displayed bytes. */
import { experiment, quick } from './experiment.mjs'
import { views, width, height } from './angles.mjs'
import assert from 'node:assert/strict'
const single = process.argv.includes('--single')
await experiment(
  'layout.js',
  async (page, errors) => {
    await page.waitForFunction(() => window.ready || window.failure)
    assert.deepEqual(errors, [])
    const results = await page.evaluate(
      ({ views, single, quick }) => {
        const gl = lab.renderer.getContext()
        const rows = []
        function draw(options) {
          view(options)
          const out = new Uint8Array(innerWidth * innerHeight * 4)
          gl.readPixels(0, 0, innerWidth, innerHeight, gl.RGBA, gl.UNSIGNED_BYTE, out)
          if (gl.getError() !== gl.NO_ERROR) throw Error('Readback failed')
          return out
        }
        const variants = {
          base: { reflect: 2 },
          plain: { reflect: 0 },
          shadow: { reflect: 0, shadow: 0 },
          hard: { reflect: 0, shadow: 0, sample: 0 },
          onlyTrees: { reflect: 0, shadow: 0, only: 'trees' },
          under: { reflect: 0, shadow: 0, only: 'under' },
          field: { reflect: 0, shadow: 0, sample: 0, exclude: true },
          noCards: { reflect: 2, exclude: true },
        }
        for (const name of quick ? ['plank'] : ['plank', 'bridge']) {
          for (const [trial, { exclude, only, ...options }] of Object.entries(variants)) {
            const setting = {
              ...views[name],
              clock: 0,
              ...(single ? { sample: 0, trim: 1 } : {}),
              ...options,
            }
            for (const m of lab.scene.children)
              if (m.isInstancedMesh)
                m.visible = !exclude && (!only || !!m.material.defines.CROWN === (only === 'trees'))
            const initial = draw(setting)
            const rowsAt = []
            let greatest = 0,
              peak = 0,
              location = []
            for (let j = 0; j < (quick ? 3 : 5); j++) {
              const next = draw(setting)
              let total = 0
              for (let i = 0; i < next.length; i += 4) {
                const d =
                  Math.abs(initial[i] - next[i]) +
                  Math.abs(initial[i + 1] - next[i + 1]) +
                  Math.abs(initial[i + 2] - next[i + 2])
                if (d > peak) {
                  peak = d
                  location = [
                    (i / 4) % innerWidth,
                    innerHeight - 1 - Math.floor(i / (4 * innerWidth)),
                    [...initial.slice(i, i + 3)],
                    [...next.slice(i, i + 3)],
                  ]
                }
                if (d > 6) total++
              }
              rowsAt.push(total)
              greatest = Math.max(total, greatest)
            }
            rows.push({
              name,
              trial,
              greatest,
              peak,
              pixel: JSON.stringify(location),
              counts: rowsAt.join(' '),
            })
          }
        }
        return rows
      },
      { views, single, quick },
    )
    console.table(results)
    for (const row of results) assert.equal(row.greatest, 0, JSON.stringify(row))
  },
  { width, height },
)
