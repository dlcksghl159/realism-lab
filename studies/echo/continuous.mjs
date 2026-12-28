/** Replay current paths through the selector in the skill. No frame smoothing here. */
import assert from 'node:assert/strict'
import { hearingFloor, chooseArrival } from '../../skills/realism-lab/scripts/hearing.mjs'

const ear = [2000, 5000]
const pulse = [-4, 2, -3, 1, 4, -2, 3, -1]
const rules = ['short', 20, 50, 100, 200, 400, 'first']
const capture = []
function corridor(n, key) {
  const boxes = []
  for (let i = 1; i <= n; i++) {
    const u = i * 4000 - 180,
      v = u + 360
    const [l, r] = i > 1 ? [2000, 8000] : key === 'L' ? [1000, 2500] : [7500, 9000]
    boxes.push([u, 0, v, l], [u, r, v, 10000])
  }
  return hearingFloor([0, 0, (n + 1) * 4000, 10000], boxes).listen(ear)
}
for (let n = 1; n <= 4; n++) {
  const trees = ['L', 'R'].map((key) => corridor(n, key))
  const memo = {}
  const runs = []
  for (const script of ['idle', 'cross', 'door'])
    for (const amp of [0, 4, 16, 64, 160])
      for (let phase = 0; phase < 8; phase++) {
        const last = rules.map(() => null)
        const output = rules.map(() => '')
        for (let t = 0; t < 120; t++) {
          const base =
            script === 'idle'
              ? 0
              : script === 'door'
                ? -600
                : Math.max(-600, Math.min(600, 20 * (t - 60)))
          const z = 5000 + base + (pulse[(t + phase) % 8] * amp) / 4
          if (!memo[z])
            memo[z] = trees.map((tree, i) => {
              const p = tree.path([2000 + 4000 * n, z])
              assert(p && p.length < 40000)
              return { key: 'LR'[i], point: p.points[1], length: p.length }
            })
          const paths = memo[z].filter(
            ({ key }) => script !== 'door' || t >= 90 || (t < 30 ? key === 'L' : t < 60 && key === 'R'),
          )
          for (let j = 0; j < rules.length; j++) {
            const rule = rules[j]
            last[j] =
              rule === 'short'
                ? chooseArrival(paths)
                : chooseArrival(paths, last[j], rule === 'first' ? 40000 : rule)
            output[j] += last[j] || '-'
          }
        }
        runs.push([script, amp, phase, output])
      }
  capture.push({ n, paths: memo, runs })
}
process.stdout.write(JSON.stringify({ rules, capture }) + '\n')
