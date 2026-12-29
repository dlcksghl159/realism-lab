import { ENTER, EMERGE } from '../../../web/reed/waves.mjs'
import { RELEASE } from '../../../web/reed/track.mjs'
import { beats } from '../../../web/reed/beats.mjs'
import { tracers, trace } from '../../../web/reed/spray.mjs'
import { Vector3 } from 'three'
import { cuts, point, fps, frames, joins } from './timeline.mjs'
import { conform } from '../../../skills/realism-lab/scripts/conform.mjs'

export const rate = 48000
export const actions = beats.map((b) => ({ ...b }))
// Falling spray continues across some edits. Only trace an audible event where the
// falling drop reaches the surface in an included interval of source time.
export const rain = tracers().map((s, i) => {
  const p = trace(s, s.life, new Vector3())
  return {
    id: 'drop' + i,
    at: RELEASE + s.time + s.life,
    x: p.x,
    z: p.z,
    radius: s.size,
    from: s.time < EMERGE ? 'in' : s.time < EMERGE + 0.04 ? 'out' : 'wake',
  }
})
export const segments = cuts.map((c) => ({
  start: c.start / fps,
  end: (c.start + c.count) / fps,
  source: (t) => point(c, c.start, Math.max(0, Math.min(c.count, t * fps - c.start)) - 0.5).time,
}))
// A continuous tracking move can cross the end of a camera segment.
export const edits = []
for (const [i, c] of cuts.entries()) {
  const q = segments[i]
  if (!joins.some((j) => j.name === c.name)) edits.push({ ...q })
  else {
    const last = edits.at(-1),
      earlier = last.source
    last.end = q.end
    last.source = (t) => (t < q.start ? earlier(t) : q.source(t))
  }
}
export const events = [...actions, ...rain]
export function sheet() {
  const rows = conform(events, edits, rate)
  const info = new Map(events.map((q) => [q.id, q]))
  return {
    rate,
    duration: frames / fps,
    frames,
    fps,
    entry: RELEASE + ENTER,
    events: rows.map((row) => ({ ...info.get(row.id), ...row })),
  }
}
