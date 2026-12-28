/** A recorded panel of capsule queries. Y up, +X at zero, +Z at positive angles. */
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { performance } from 'node:perf_hooks'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'

import { panel, input, instants, measure, schedules } from '../../web/impact/stroke.js'

function main(write) {
  const follow = process.argv.includes('--follow')
  if (follow && write) throw Error('The follow-up must match the original rows')
  const source = new URL('arc-runs.json.gz', import.meta.url)
  const rows = []
  const clocks = new Map()
  const begin = performance.now()
  for (const row of panel()) {
    const model = swing(input(row))
    if (!clocks.has(row.seconds))
      clocks.set(
        row.seconds,
        schedules.map((s) => instants(row.seconds, s)),
      )
    rows.push(clocks.get(row.seconds).map((t) => measure(row, t, model, follow)))
  }
  const elapsed = performance.now() - begin
  const data = JSON.stringify(rows)
  if (write) writeFileSync(source, gzipSync(data, { level: 9 }))
  else if (data !== gunzipSync(readFileSync(source)).toString()) throw Error('Replay differs')
  console.log('Arc', rows.length, '×', schedules.length, Math.round(elapsed), 'ms')
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main(process.argv.includes('--write'))
