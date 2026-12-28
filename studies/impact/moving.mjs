import { readFileSync, writeFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'

const follow = process.argv.includes('--follow')
const prefix = process.argv.includes('--fresh') ? 'fresh' : 'moving'
const variant = follow ? 'follow' : 'swing'
const file = (name) => new URL('./' + prefix + '-' + name + '.json.gz', import.meta.url)
const read = (name) => JSON.parse(gunzipSync(readFileSync(file(name))))
const data = read('cases')
const phases = [0, 0.25, 0.5, 0.75]
const results = data.map((item, i) => {
  const blade = swing(item)
  const q = blade.trace({ follow })
  const phase = phases[Math.floor(i / 4) % 4]
  let first = blade.at(0).gap <= 0 ? 0 : null
  let n = 1
  for (let k = 0; first === null && k + phase < 14.4; k++) {
    const t = (k + phase) / 14.4
    if (!t) continue
    n++
    if (blade.at(t).gap <= 0) first = t
  }
  if (first === null) {
    n++
    if (blade.at(1).gap <= 0) first = 1
  }
  return [q.state, ...(q.window || [null, null]), q.samples, q.precise, q.limit, first, n]
})
if (process.argv.includes('--write'))
  writeFileSync(file(variant), gzipSync(JSON.stringify(results), { level: 9 }))
else if (JSON.stringify(results) !== JSON.stringify(read(variant))) throw Error('Moving capture changed')
console.log('Moving panel', results.length)
