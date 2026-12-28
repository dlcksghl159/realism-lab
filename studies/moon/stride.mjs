/** Repeat the same paths with a fixed observation duration and two beat lengths. */
import { gzipSync, gunzipSync } from 'node:zlib'
import { readFileSync, writeFileSync } from 'node:fs'
import { run } from './tripod.mjs'
import { courses } from './paths.mjs'

const rows = []
for (const route of courses) {
  for (const k of [1, 2, 3])
    for (const hz of [60, 90, 120, 240])
      for (const offset of [0, 25, 50, 75])
        for (const first of [0, 1])
          for (const cadence of [10, 15])
            for (const span of [0, 1, 2, 3]) {
              const cfg = {
                route,
                k,
                hz,
                offset,
                first,
                cadence,
                span,
                window: span === 0 ? 1 : (span * hz) / 30,
              }
              rows.push({ ...cfg, ...run({ ...cfg, method: 'window' }) })
            }
  console.log(route, rows.length)
}
const raw = Buffer.from(JSON.stringify(rows) + '\n')
const dest = new URL('stride-runs.json.gz', import.meta.url)
if (process.argv.includes('--write')) writeFileSync(dest, gzipSync(raw, { level: 9 }))
else if (!gunzipSync(readFileSync(dest)).equals(raw)) throw Error('Capture drift')
