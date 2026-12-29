/** Compare a cropped mirror with a full render and a no-capture control at the same pose. */
import { writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
import { experiment, quick, device } from './experiment.mjs'

import { views, width, height } from './angles.mjs'
await experiment(
  'layout.js',
  async (page, errors) => {
    await page.waitForFunction(() => window.ready || window.failure)
    assert.deepEqual(errors, [])
    const rows = await page.evaluate(
      ({ views, quick }) => {
        const gl = lab.renderer.getContext()
        const out = []
        function capture(options, reflect) {
          view({ ...options, reflect })
          const bytes = new Uint8Array(innerWidth * innerHeight * 4)
          gl.readPixels(0, 0, innerWidth, innerHeight, gl.RGBA, gl.UNSIGNED_BYTE, bytes)
          if (gl.getError() !== gl.NO_ERROR) throw Error('Readback failed')
          const { pixels, submitted, draws } = lab.reflection
          return { bytes, stats: [pixels, submitted, draws] }
        }
        for (const [name, options] of Object.entries(views)) {
          if (quick && !['board', 'bridge', 'yard'].includes(name)) continue
          for (const clock of quick ? [1.25] : [0, 1.071, 4.137, 7.174]) {
            const pose = { ...options, clock }
            if (name === 'bridge') pose.station += 54 * Math.sin(clock * 1.326)
            if (name === 'bend' || name === 'bank') pose.az += 0.272 * Math.sin(clock)
            const full = capture(pose, 2)
            const again = capture(pose, 2)
            const windowed = capture(pose, 3)
            const crop = capture(pose, 1)
            const none = capture(pose, 0)
            let mass = 0,
              changed = 0,
              error = 0,
              noise = 0,
              windowError = 0,
              peak = 0,
              large = 0
            for (let i = 0; i < full.bytes.length; i += 4) {
              let c = 0,
                d = 0
              for (let j = i; j < i + 3; j++) {
                c += Math.abs(none.bytes[j] - full.bytes[j])
                d += Math.abs(crop.bytes[j] - full.bytes[j])
                noise += Math.abs(again.bytes[j] - full.bytes[j])
                windowError += Math.abs(windowed.bytes[j] - full.bytes[j])
              }
              if (c > 0) changed++
              if (d > 6) large++
              peak = Math.max(peak, d)
              mass += c
              error += d
            }
            out.push({
              name,
              clock,
              full: full.stats,
              windowed: windowed.stats,
              crop: crop.stats,
              noise,
              windowError,
              changed,
              mass,
              error,
              peak,
              large,
            })
          }
        }
        return out
      },
      { views, quick },
    )
    const summary = []
    for (const name of Object.keys(views)) {
      const data = rows.filter((x) => x.name === name)
      if (!data.length) continue
      function sum(f) {
        return data.reduce((a, v) => a + f(v), 0)
      }
      const gain = (i) => +(sum((x) => x.crop[i]) / sum((x) => x.full[i])).toFixed(3)
      const affected = sum((x) => x.changed),
        error = sum((x) => x.error),
        mass = sum((x) => x.mass)
      summary.push([
        name,
        gain(0),
        sum((x) => x.noise),
        +(sum((x) => x.windowed[1]) / sum((x) => x.full[1])).toFixed(3),
        gain(1),
        gain(2),
        affected,
        +((error || 0) / Math.max(1, mass)).toFixed(4),
        sum((x) => x.large),
      ])
    }
    console.table(summary)
    assert.deepEqual(errors, [])
    for (const row of rows) {
      assert.ok(row.full[0] > 0 && row.crop[0] <= row.full[0])
      if (row.name === 'yard') assert.equal(row.crop[0], 0)
      if (row.name === 'bridge') assert.ok(row.changed > 1000)
      if (row.name === 'board') assert.ok(row.crop[0] < row.full[0] * 0.27)
      // An off-screen mirror has zero intended effect. Repeat the unchanged
      // pass too. A ratio to a near-zero signal alone is not informative.
      const tolerance = 0.001 * 3 * width * height
      assert.ok(row.noise <= tolerance, JSON.stringify(row))
      assert.ok(row.error <= Math.max(tolerance, row.mass * 0.045), JSON.stringify(row))
      if (row.name === 'yard') assert.ok(row.mass <= tolerance, JSON.stringify(row))
    }
    if (process.argv.includes('--write') && !quick) {
      const file = device ? 'projection-device.json' : 'projection-software.json'
      await writeFile(
        new URL(file, import.meta.url),
        JSON.stringify({ width, height, views, rows }, null, 2) + '\n',
      )
    }
  },
  { width, height },
)
