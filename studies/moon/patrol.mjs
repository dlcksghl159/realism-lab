import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
import { writeFileSync, readFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { paths, recording } from './crossings.mjs'
import { chart, eye, iris, look } from '../../web/moon/dial.js'
import { modes, Night } from '../../web/moon/night.js'

export const offset = (i) => (0.5 + i) * 2.5
export function reset(eyes, i) {
  for (const e of eyes) iris(e, e.angle + e.direction * offset(i))
  return eyes
}

export function watch(frames, i, policy, probe = null) {
  const eyes = reset(
    chart.eyes.map((e) => eye(e, modes.play.full)),
    i,
  )
  const sample = { tick: 0, by: null, leg: 0, peak: 0, heard: 0, bent: 0 }
  for (let tick = 0; tick < frames.length; tick++) {
    const f = frames[tick]
    for (const e of eyes) {
      look(e, tick, f, f.on, policy === 'silent' ? null : f.noise)
      if (e.collected) {
        sample.heard++
        sample.bent += Number(!e.collected.direct)
      }
      sample.peak = Math.max(sample.peak, e.level)
      if (e.alarm && f.on) sample.by ??= e.name
    }
    sample.tick = tick
    sample.leg = f.step
    if (probe) probe(tick, f, eyes)
    if (sample.by) break
  }
  return sample
}

function integrated(frames, i, policy) {
  const g = new Night()
  reset(g.eyes, i)
  if (policy === 'silent')
    for (const e of g.eyes)
      e.ear = {
        hear() {
          return null
        },
      }
  let by = null,
    heard = 0,
    bent = 0,
    peak = 0,
    leg = 0
  for (const f of frames) {
    leg = g.keys.length
    const events = g.step(f.input)
    by = events.find((e) => e.type === 'caught')?.eye ?? null
    for (const row of events)
      if (row.type === 'heard') {
        heard++
        bent += Number(!row.direct)
      }
    assert(g.root.x === f.x && g.root.z === f.z && g.root.yaw === f.yaw)
    peak = Math.max(peak, g.alert)
    if (g.finish) break
  }
  assert.equal(g.finish, by ? 'caught' : 'won')
  return { tick: g.clock - 1, by, leg, heard, bent, peak }
}

function run() {
  const rows = []
  for (const [name, path] of Object.entries(paths)) {
    const fast = recording(path, false),
      slow = recording(path, true)
    for (let i = 0; i < 144; i++) {
      const outcomes = {}
      for (const policy of ['run', 'silent', 'creep']) {
        const frames = policy === 'creep' ? slow : fast
        const outcome = watch(frames, i, policy)
        if (i === 0 || i === 143) {
          const check = integrated(frames, i, policy)
          assert.deepEqual(check, outcome)
          outcome.check = check
        }
        outcomes[policy] = outcome
      }
      rows.push({ name, i, ...outcomes })
    }
  }
  const url = new URL('patrol-runs.json.gz', import.meta.url)
  const data = JSON.stringify(rows)
  if (process.argv.includes('--write')) writeFileSync(url, gzipSync(data, { level: 9 }))
  const expected = gunzipSync(readFileSync(url)).toString()
  assert(expected === data, 'Patrol changed')
  console.log(rows.length, 'route and phase pairs')
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) run()
