/** Use precisely the samples shown in the Stick Check fine-aim example. */
import assert from 'node:assert/strict'
import { example, measure } from '../look/trace.mjs'

export function fineData() {
  const input = example('circle')
  const prefs = { inner: 0.18, outer: 0.94, power: 1 }
  const ring = measure(input, prefs, 'radial')
  const axes = measure(input, prefs, 'axes')
  assert.deepEqual([input.length, ring.loss, axes.loss], [360, 0, 12])
  assert.equal(Math.round(axes.peak), 43)
  assert.equal(Math.round(axes.rows[42].angle), -42)
  assert.equal(axes.rows[45].angle, null)
  const output = [ring, axes].map(({ rows }) =>
    rows.map(({ u, v }) => [u, v].map((x) => Math.round(x * 1e7) / 1e7)),
  )
  // The rounded display coordinates must not change a silent input or bearing.
  for (const [m, run] of [ring, axes].entries()) {
    for (const [i, row] of run.rows.entries()) {
      const [x, y] = output[m][i]
      assert.equal(x === 0 && y === 0, row.angle === null)
      if (row.angle !== null) {
        const a = Math.round((Math.atan2(y, x) * 180) / Math.PI)
        assert.equal((a + 360) % 360, (Math.round(i + row.angle) + 360) % 360)
      }
    }
  }
  return output
}
