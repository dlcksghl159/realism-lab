/** Local microbenchmark. No rendering and no pauses between shots. */
import { writeFile } from 'node:fs/promises'
import { arch, cpus, platform } from 'node:os'
import { performance } from 'node:perf_hooks'
import { moving, posesAt } from './armour.mjs'
import { armour } from '../../web/court/plates.js'

const inset = process.argv.includes('--inset')
const tests = moving(96, 180999).map(posesAt)
const cases = []
for (const tape of tests) {
  if (inset) for (const pair of tape) for (const f of pair) f.bend = true
  for (let j = 1; j < tape.length; j++)
    cases.push([tape[j - 1][0].weapon, tape[j][0].weapon, tape[j - 1][1], tape[j][1]])
}
const settings = (inset ? ['rim', 'lift', 'inset'] : ['end', 'short', 'rim']).flatMap((k) =>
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
if (inset && process.argv.includes('--write'))
  await writeFile(
    new URL('inset-cost.json', import.meta.url),
    JSON.stringify({
      node: process.version,
      os: platform(),
      arch: arch(),
      cpu: cpus()[0].model,
      spans: cases.length,
      checksum,
      settings,
    }) + '\n',
  )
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
