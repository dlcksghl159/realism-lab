/** Compare complete broad-phase candidate lists already in memory. No rendering. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { performance } from 'node:perf_hooks'
import { cpus } from 'node:os'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'

const file = (key) => new URL(key + '-cases.json.gz', import.meta.url)
const panel = ['moving', 'fresh']
  .flatMap((key) => JSON.parse(gunzipSync(readFileSync(file(key)))))
  .map(swing)
const rows = []
const passes = 3
function one(option) {
  const follow = option === 'B'
  let hits = 0,
    poses = 0
  const t0 = performance.now()
  for (let j = 0; j < passes; j++)
    for (const model of panel) {
      const out = model.trace({ follow })
      hits += out.state === 'hit' ? 1 : 0
      poses += out.samples
    }
  return [option, Math.round(1000 * (performance.now() - t0)), hits, poses]
}
for (const k of 'ABBA') one(k)
for (let i = 0; i < 8; i++) rows.push(Array.from(i % 2 ? 'BA' : 'AB', one))
const result = {
  node: process.version,
  cpu: cpus()[0].model,
  arch: process.arch,
  os: process.platform,
  passes,
  size: panel.length,
  rows,
}
const path = process.argv.includes('--write')
  ? new URL('cost.json', import.meta.url)
  : new URL('../../.local/impact/cost.json', import.meta.url)
mkdirSync(new URL('.', path), { recursive: true })
writeFileSync(path, JSON.stringify(result, null, 2) + '\n')
console.log(JSON.stringify(result))
