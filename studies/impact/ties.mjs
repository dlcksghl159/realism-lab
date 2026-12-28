/** First entry vs guard opening without changing either shape. */
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import { input } from '../../web/impact/stroke.js'
import { layout, reference } from '../../web/impact/replay.js'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'
import { guard } from '../../skills/realism-lab/scripts/strike.mjs'

const early = [1, 0.1, 0.01, 0.001, 0.0001, 0.00001, 0.000001, 0.0000001]
const offsets = [...early.map((t) => -t), 0, ...early.slice().reverse()]
const limits = [0.001, 0.000001]
const short = (v) => (v.tie ? 'tie' : v.state)
const values = (x) => [x.state, ...x.window, x.samples]
const out = []
for (const row of layout) {
  const t = reference(row)?.[0],
    ms = row.seconds * 1000
  if (t == null || t * ms < 1 || (1 - t) * ms < 1) continue
  const model = swing(input(row))
  const entry = model.trace()
  const refined = limits.map((x) => model.trace({ tolerance: x / (2 * ms), budget: 1024 }))
  const log = []
  for (const d of offsets) {
    const opening = t + d / ms
    const strict = guard(entry, opening)
    const witness = entry.state === 'hit' ? (entry.window[1] < opening ? 'body' : 'parry') : entry.state
    const narrow = limits.map((limit, i) => {
      const tolerance = limit / ms
      const first = guard(entry, opening, tolerance)
      if (first.state !== 'uncertain') return [short(first), 0]
      return [short(guard(refined[i], opening, tolerance)), 1]
    })
    log.push([opening, short(strict), witness, ...narrow])
  }
  // Store each possible pass once. The per-opening flag selects exactly which
  // passes to count in a fresh independent trial.
  out.push([row.id, t, values(entry), ...refined.map(values), log])
}
const file = new URL('tie-runs.json.gz', import.meta.url)
const text = JSON.stringify({ offsets, limits, out })
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(text, { level: 9 }))
else if (gunzipSync(readFileSync(file)).toString() !== text) throw Error('Opening comparison changed')
console.log(out.length, 'targets', out.length * offsets.length, 'guard timings')
