/** Integrate the commanded motion before measuring the same six-foot rig. */
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { run } from './tripod.mjs'
import { courses } from './paths.mjs'
import { approachXZ } from '../../skills/realism-lab/scripts/stride.mjs'

const rows = [],
  commands = []
function command(hz, ramp) {
  const v = 18
  const next = (s, t) => (ramp ? approachXZ([s, 0], [t, 0], 540 / (hz * ramp))[0] : t)
  let stop = v,
    reverse = v,
    stopTick = 0,
    begin = 0,
    full = 0
  let coast = 0,
    overrun = 0,
    tap = 0,
    maximum = 0,
    early = 0,
    end = 0
  for (let i = 1; i <= hz; i++) {
    stop = next(stop, 0)
    reverse = next(reverse, -v)
    if (!stopTick && Math.abs(stop) < 1e-8) stopTick = i
    if (!begin && reverse < -1e-8) begin = i
    if (!full && reverse <= -v + 1e-8) full = i
    coast += (stop / hz) * 10
    overrun += (Math.max(0, reverse) / hz) * 10
    tap = next(tap, i <= hz / 10 ? v : 0)
    maximum = Math.max(maximum, tap)
    if (i <= hz / 10) early += (tap / hz) * 10
    end += (tap / hz) * 10
  }
  return { hz, ramp, stopTick, begin, full, coast, overrun, maximum, early, end }
}

for (const ramp of [0, 1, 2, 3, 4, 5, 6]) {
  for (const hz of [60, 90, 120, 240]) {
    commands.push(command(hz, ramp))
    for (const route of courses)
      for (const k of [1, 2, 3])
        for (const offset of [0, 25, 50, 75])
          for (const first of [0, 1]) {
            const cfg = { route, k, hz, offset, first, ramp }
            rows.push({ ...cfg, ...run({ ...cfg, method: 'window', cadence: 15, window: hz / 30 }) })
          }
  }
  console.log(ramp, rows.length)
}
const data = Buffer.from(JSON.stringify({ commands, rows }) + '\n')
const file = new URL('brake-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(file, gzipSync(data, { level: 9 }))
else if (!gunzipSync(readFileSync(file)).equals(data)) throw Error('Results changed')
