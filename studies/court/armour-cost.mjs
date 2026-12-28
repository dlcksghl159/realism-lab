/** Local microbenchmark. No rendering and no pauses between shots. */
import { arch, cpus, platform } from 'node:os'
import { performance } from 'node:perf_hooks'
import { moving, posesAt } from './armour.mjs'
import { armour } from '../../web/court/plates.js'

const tests = moving(96, 180999).map(posesAt)
const cases = []
for (const tape of tests) {
  for (let j = 1; j < tape.length; j++)
    cases.push([tape[j - 1][0].weapon, tape[j][0].weapon, tape[j - 1][1], tape[j][1]])
}
const settings = ['end', 'short', 'rim'].flatMap((k) =>
  [false, true].map((prune) => ({ k, prune, samples: [] })),
)
let checksum = 0
for (let i = 0; i < 13; i++) {
  for (let j = 0; j < settings.length; j++) {
    const s = settings[(i + j) % settings.length]
    const t = performance.now()
    let value = 0
    for (const [a, b, c, d] of cases) {
      const hit = armour(a, b, c, d, 0, s.k, s.prune)
      value += hit.first?.phase ?? -1
    }
    const elapsed = performance.now() - t
    if (i > 2) s.samples.push((elapsed * 1000) / cases.length)
    checksum += value
  }
}
console.log(process.version, platform(), arch(), cpus()[0].model, cases.length, checksum.toFixed(3))
for (const { k, prune, samples } of settings) {
  samples.sort((a, b) => a - b)
  console.log(
    k,
    prune ? 'filtered' : 'direct',
    ((samples[4] + samples[5]) / 2).toFixed(2),
    'us/span',
    samples[0].toFixed(2),
    samples.at(-1).toFixed(2),
  )
}
