import assert from 'node:assert/strict'
import { newRun, advance, firstDraft, camera, roofs, hz, speed } from '../../web/pixel/route.mjs'
import { pixelGrid, grids } from '../../skills/realism-lab/scripts/pixelgrid.mjs'

const tally = () => ({
  locked: 0,
  moves: 0,
  samples: 0,
  mean: 0,
  peak: 0,
  gaps: 0,
  separation: 0,
  worst: 0,
})
const counts = Object.fromEntries(grids.map((id) => [id, tally()]))
let paths = 0
for (const width of [234, 320, 374]) {
  for (const zoom of [1, 2, 3, 4, 5, 6]) {
    let previous
    const s = newRun()
    // First change direction while on the first roof. Reach the camera limits at both ends.
    while (!s.arrived && s.tick < 3600) {
      const input = s.tick < 35 ? { direction: -1 } : firstDraft(s)
      advance(s, input)
      const cam = camera(s, width)
      const screen = s.x - cam
      const next = { screen }
      for (const mode of grids) {
        const p = pixelGrid(cam, zoom, mode)
        const a = p.project(s.x)
        const r = counts[mode]
        const d = Math.abs(a - zoom * screen)
        r.mean += d
        r.peak = Math.max(r.peak, d)
        r.samples++
        if (previous && Math.abs(previous.screen - screen) < 1e-8) {
          r.locked++
          r.moves += a !== previous[mode]
        }
        if (s.ground !== null) {
          const right = roofs[s.ground].end
          const b = p.project(right)
          const gap = Math.abs(b - a - zoom * (right - s.x))
          r.gaps++
          r.separation += gap
          r.worst = Math.max(gap, r.worst)
        }
        next[mode] = a
      }
      previous = next
    }
    assert.ok(s.arrived && s.attempts === 0)
    paths++
  }
}
for (const r of Object.values(counts)) {
  r.mean = +(r.mean / r.samples).toFixed(6)
  r.separation = +(r.separation / r.gaps).toFixed(6)
  r.peak = +r.peak.toFixed(6)
  r.worst = +r.worst.toFixed(6)
}
assert.ok(counts.output.moves === 0 && counts.output.peak <= 0.5 && counts.output.worst <= 1)
console.log(paths, 'runs', hz, 'Hz')
console.table(counts)
let leaps = 0
// The optional marker is the final 12 units. Hold right and jump from rest or a run.
for (const r of roofs.slice(0, -1))
  for (let n = 1; n <= 48; n++)
    for (let v of [0, speed / 4, speed / 2, (3 * speed) / 4, speed]) {
      const s = Object.assign(newRun(), { ground: r.index, y: r.y, vx: v, x: r.end - n / 4 })
      for (let k = 0; k < hz * 2; k++) {
        advance(s, { direction: 1, press: k === 0, hold: true })
        if (s.ground !== null || s.drop) break
      }
      assert.equal(s.ground, r.index + 1, [r.index, n, v].join(' '))
      leaps++
    }
console.log(leaps, 'sampled takeoffs at five entry speeds')
