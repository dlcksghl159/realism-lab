import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { exact, cpuSolver, methods, count } from '../docs/patterns.js'

export async function reference() {
  const file = new URL('../studies/light/snapshot/correction-fresh.csv', import.meta.url)
  const lines = (await readFile(file, 'utf8')).trim().split(/\r?\n/).slice(1)
  const rows = lines.map((x) => x.split(',')).filter((r) => r[0] === '160' && r[1] === '64')
  assert.equal(rows.length, 96)
  return rows
}

export async function replay() {
  const rows = await reference()
  const sim = cpuSolver()
  let worst = 0,
    checks = 0
  for (const signal of ['cross', 'bands', 'ring', 'seeds'])
    for (const motion of ['shear', 'translation']) {
      const initial = exact(signal, motion, 0)
      sim.reset(initial)
      if (motion === 'shear') assert.deepEqual(exact(signal, motion, count), initial)
      for (let k = 1; k <= count; k++) {
        sim.step(k - 1, motion)
        if (k % 16) continue
        const gold = exact(signal, motion, k)
        for (const [j, x] of sim.snapshot().entries()) {
          assert(x.every((v) => Number.isFinite(v) && v >= -1e-12 && v <= 1 + 1e-12))
          const mae = x.reduce((s, v, i) => s + Math.abs(v - gold[i]), 0) / x.length
          const row = rows.find(
            (r) => r[2] === motion && r[3] === signal && r[4] === methods[j] && Number(r[5]) === k / 16,
          )
          worst = Math.max(worst, Math.abs(mae - Number(row[6])))
          checks++
        }
      }
    }
  assert.equal(checks, 96)
  assert(worst < 2e-12)
  console.log('Dye CPU', checks, 'comparisons, max error difference', worst)
}
if (process.argv.includes('--run')) await replay()
