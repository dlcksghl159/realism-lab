/** Functional and numerical tests on designed inputs and the earlier 2023 observations. */
import assert from 'node:assert/strict'
import { encounter } from '../../skills/realism-lab/scripts/encounter.mjs'
import { thinWaves } from './thin.mjs'
import { directions, parse, readDays, scales, sums, testFit } from './stations.mjs'
import { names, select, widths } from './choose.mjs'
import { judge } from './motion.mjs'
const one = { direction: [3, 4], length: 11, amplitude: 1 }
const near = (a, b, eps = 1e-9) => assert(Math.abs(a - b) <= eps, String(a) + ' vs ' + b)
for (const x of [
  [],
  [{ ...one, omega: Infinity }],
  [{ ...one, direction: [0, 0] }],
  [{ ...one, length: -4 }],
  [{ ...one, steepness: 1 }],
  [{ ...one, amplitude: 0 }],
  [{ ...one, amplitude: NaN }],
]) {
  assert.throws(() => thinWaves(x), RangeError)
}
for (const sigmas of [
  [1, 3],
  [0, 1, 1],
  [0, -3],
  [0, Number.NaN],
  [0, 1e300],
]) {
  assert.throws(() => thinWaves([one], { sigmas }), RangeError)
}
const flat = Array.from({ length: 128 }, (_, i) => ({ ...one, id: i, amplitude: i / 32 }))
const unchanged = JSON.stringify(flat)
for (const sigmas of [[0], [0, 5], [0, 1, 2, 3]]) {
  const result = thinWaves(flat, { sigmas })
  assert.equal(JSON.stringify(flat), unchanged)
  assert(result.rows.length > 0 && result.rows.length <= 7 * sigmas.length)
  assert.deepEqual(
    result.indices,
    result.rows.map((p) => p.id),
  )
  near(encounter(result.rows).height, encounter(flat).height)
  assert(result.residual < 1e-10)
}

assert.equal(directions(1, 1, 1, 0, 0, 0, 1), null)
for (const [mx, mz, xx, xz, zz, count] of [
  [1, 0, 1, 0, 0, 1],
  [0, 0, 1, 0, 0, 2],
  [0, 0, 0.5, 0, 0.5, 4],
  [0.25, 0, 0.75, 0.125, 0.25, 4],
  [0, 0.25, 0.25, -0.125, 0.75, 4],
  [0.5, 0, 0.25 - 1e-12, 0, 0.75 + 1e-12, 2],
]) {
  const { out, ref } = directions(0.6, 1.7, mx, mz, xx, xz, zz)
  assert.equal(out.length, count)
  assert(testFit(sums(out), sums([ref])) < 1e-10)
}
const fill = Array(46).fill('0').join(' ')
const row = { swden: fill, swr1: fill, swr2: fill, swdir: '!missing', swdir2: '!missing' }
assert.equal(parse(row).status, 'low')
row.swden = fill.replace(/^0/, '2')
assert.equal(parse(row).status, 'ok')
assert.equal(parse({ ...row, swr1: '!missing' }).status, 'input')
assert.equal(parse({ ...row, swr2: fill.replace(/^0/, '999') }).status, 'input')
assert.equal(parse({ ...row, swr2: fill.replace(/^0/, '95') }).status, 'input')
let checks = 0,
  worst = 0
for (const id of ['41002', '46002']) {
  const days = readDays(id)
  if (id === '46002')
    assert.deepEqual(
      days.filter((d) => d.bad).map((d) => d.day),
      ['2023-03-30'],
    )
  for (const day of days.filter((d, i) => d.status === 'ok' && i % 27 === 0)) {
    for (const cap of [14, 21])
      for (const m of names) {
        const rows = select(day.source, day.exact, cap, m)
        const metric = judge(rows, day, cap, m)
        const fit = sums(rows)
        if (['Thin', 'Reverse'].includes(m)) assert(metric.fit < 1e-8)
        near(metric.rebuild, 0, 1e-10)
        for (const [i, sigma] of scales.entries()) {
          for (const [vx, vz] of [
            [6, -4],
            [-3, 8],
            [0, 0],
          ]) {
            const velocity = [vx, vz],
              axis = [0.6, -0.8]
            const y = encounter(
              rows.map((p) => ({
                length: (2 * Math.PI) / p.k,
                omega: p.omega,
                direction: [p.dx, p.dz],
                amplitude: Math.sqrt(2 * p.energy),
              })),
              { velocity, axis, sigma },
            )
            const calc = ([, B, x, z, xx, xz, zz]) =>
              (0.6 * (x - vx * xx - vz * xz) - 0.8 * (z - vx * xz - vz * zz)) / B
            near(y.moving, calc(fit[i]))
            near(y.height, 4 * Math.sqrt(fit[i][0]))
            if (![0, 4, 12].includes(sigma))
              assert(Math.abs(y.moving - calc(day.exact[i])) <= metric.L + 1e-10)
            if (['Thin', 'Reverse'].includes(m) && widths(cap).includes(sigma)) {
              worst = Math.max(worst, Math.abs(y.moving - calc(day.exact[i])))
            }
            ++checks
          }
        }
      }
  }
}
assert(worst < 1e-8)
console.log(checks, 'views checked with encounter.mjs, worst protected score error', worst)
