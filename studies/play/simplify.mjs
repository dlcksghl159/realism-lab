// Choose a triangle target using counts alone. Ray errors are computed in a separate step.
import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { MeshoptSimplifier as simplifier } from 'meshoptimizer'

export const cache = new URL('../../.local/bar-play/', import.meta.url)
const read = (file) => readFile(new URL(file, cache))
const save = (file, data) => writeFile(new URL(file, cache), data)
const sha = (buf) => createHash('sha256').update(buf).digest('hex')
const rates = { controls: 0.8, unit: 0.38, breakfast: 0.19, room: 0.09 }
const weights = [0, 0, 0, 0.7, 0.7, 0.7, 0.9, 0.9]
await simplifier.ready

const raw = await read('source.bin')
const groups = JSON.parse(await read('source.json')).map((group) => {
  const { start, vertices, triangles } = group
  const v = new Float32Array(raw.buffer, raw.byteOffset + start, vertices * 8)
  const i = new Uint32Array(raw.buffer, raw.byteOffset + start + vertices * 32, triangles * 3)
  return { group, v, i }
})
const trials = []
function cut(fraction, method = null) {
  const arrays = [],
    counts = [],
    sums = {}
  let total = 0
  for (const { v, i, group } of groups) {
    const flags = ['PreserveFolds']
    const rate = method ? 0 : (fraction ?? rates[group.rate])
    const target = Math.max(1, Math.round((rate * i.length) / 3))
    const bias = method === 'guarded' ? ({ controls: 0.25, unit: 0.5 }[group.rate] ?? 1) : 1
    if (method) flags.push('ErrorAbsolute')
    const [out] = simplifier.simplifyWithAttributes(
      i,
      v,
      8,
      v,
      8,
      weights,
      null,
      3 * target,
      method ? fraction * bias : 10,
      flags,
    )
    // Some disconnected fragments can collapse completely at low budgets.
    // Keep the original in that case, so every object and material remains.
    const use = out.length ? out : i
    arrays.push(Buffer.from(use.buffer, use.byteOffset, use.byteLength))
    const n = use.length / 3
    counts.push(n)
    sums[group.rate] = (sums[group.rate] || 0) + n
    total += n
  }
  trials.push({ method: method ?? (fraction === null ? 'priority' : 'uniform'), fraction, total })
  return { data: Buffer.concat(arrays), counts, total, fraction, sums }
}
if (process.argv.includes('--tiers')) {
  const rates = [0.025, 0.04, 0.06, 0.09, 0.13, 0.18, 0.24, 0.31, 0.39, 0.48, 0.58, 0.69, 0.8, 0.9, 1]
  const tiers = {}
  for (const [i, r] of rates.entries()) {
    let result
    if (r === 1) {
      const data = Buffer.concat(
        groups.map(({ i }) => Buffer.from(i.buffer, i.byteOffset, i.byteLength)),
      )
      const counts = groups.map(({ group }) => group.triangles)
      result = { data, counts, total: counts.reduce((a, b) => a + b), fraction: 1 }
    } else result = cut(r)
    const { data, ...stats } = result,
      key = 'tier-' + i
    console.log(key, r, stats.total)
    await save(key + '.bin', data)
    tiers[key] = { ...stats, sha: sha(data) }
  }
  await save('tiers.json', JSON.stringify(tiers, null, 1) + '\n')
  process.exit(0)
}
const priority = cut(null)
let lo = 0,
  hi = 1,
  best
for (let step = 0; step < 14; step++) {
  const fraction = (lo + hi) * 0.5,
    result = cut(fraction)
  if (!best || Math.abs(result.total - priority.total) < Math.abs(best.total - priority.total))
    best = result
  if (result.total > priority.total) hi = fraction
  else lo = fraction
}
if (Math.abs(best.total / priority.total - 1) > 0.01) throw Error('Budgets did not match')
function distance(method) {
  let lo = 0,
    hi = 0.02,
    chosen
  for (let step = 0; step < 20; step++) {
    const x = (lo + hi) / 2
    const result = cut(x, method)
    if (!chosen || Math.abs(result.total - priority.total) < Math.abs(chosen.total - priority.total))
      chosen = result
    if (result.total > priority.total) lo = x
    else hi = x
  }
  console.log(method, chosen.total, chosen.fraction)
  if (Math.abs(chosen.total / priority.total - 1) > 0.01) throw Error('Distance budget mismatch')
  return chosen
}
const metric = distance('metric'),
  guarded = distance('guarded')
const info = { version: 'meshoptimizer 1.3.0', rates, weights, source: sha(raw), trials }
for (const [key, { data, ...stats }] of Object.entries({ priority, uniform: best, metric, guarded })) {
  await save(key + '.bin', data)
  info[key] = { ...stats, sha: sha(data) }
  console.log(key, stats.fraction, stats.total, stats.sums)
}
await save('budgets.json', JSON.stringify(info, null, 1) + '\n')
