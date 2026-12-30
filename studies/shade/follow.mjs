import assert from 'node:assert/strict'
import { crease, spill } from '../../skills/realism-lab/scripts/pleat.mjs'
import { areas, cylinders, taper, facets, meridian, rad, top, pitch } from '../../web/shade/profile.mjs'
import { trace } from './optics.mjs'
import { summarize, verify } from './score.mjs'

assert.throws(() => crease({ r: 10, y: 0 }, { r: 12, y: -20 }, 20))
assert.throws(() => crease({ r: 10, y: 0 }, { r: 10, y: -1 }, 30))
assert.throws(() => spill(0, 23, 1))
assert.throws(() => spill(0.1, 23, 90))
assert.equal(spill(1, 0, 0).enough, false)

const drop = areas.height / 2 + top
const gap = areas.distance - 65 - taper.r1
const needed = spill(gap, drop, 68, 10)
const steep = Math.ceil(needed.angleAtLimit)
const move = Math.ceil(needed.gapAtLimit - gap)
console.log({ gap, drop, needed, steep, move })
const table = [],
  rechecks = [],
  fine = []
for (const angled of [0, 1]) {
  const shape = angled ? taper : cylinders
  const config = angled ? 'taper' : 'cylinder'
  const eye = angled ? { yaw: 24, elevation: 18, bow: 65 } : { yaw: 0, elevation: 0, bow: 0 }
  for (let degree = 0; degree <= 60; degree++) {
    const base = meridian(degree, 'scale', shape)
    const form = meridian(degree, 'chord', shape)
    for (let k = 0; k < form.length; k += 2) assert.deepEqual(form[k], base[k])
    const fs = facets(form)
    const stats = summarize(fs, degree, eye)
    assert(stats.worst < 1e-10)
    const minHeight = Math.min(...fs.map((f) => f.h))
    assert(minHeight > 0)
    table.push({ config, degree, minHeight, ...stats })
    for (const [tilt, shift] of [
      [0, 0],
      [68, 0],
      [steep, 0],
      [68, move],
      [steep, -10],
      [68, move - 10],
    ]) {
      const actualGap = areas.distance - eye.bow + shift - shape.r1
      const cap = spill(actualGap, drop, tilt, 10)
      const edge = spill(actualGap, areas.height * 0.5 - form.at(-1).y, tilt, 10)
      const raw = trace(fs, { ...eye, tilt, standOff: shift })
      if (edge.clearance > 0) assert.equal(raw.leaked, 0)
      rechecks.push({
        config,
        degree,
        tilt,
        shift,
        gap: actualGap,
        minClear: cap.clearance,
        current: edge.clearance,
        guard: +cap.enough,
        ratio: cap.relativeIntensity,
        leaked: raw.leaked,
        above: raw.above,
        positiveArea: raw.positiveArea,
        thresholdArea: raw.thresholdArea,
        peak: raw.peak,
      })
    }
  }
  const degree = angled ? 53 : 45
  for (const method of ['pleat', 'chord']) {
    const fs = facets(meridian(degree, method, shape))
    for (const grid of [1, 2, 4, 8, 16]) {
      const raw = trace(fs, {
        yaw: 24,
        elevation: 18,
        bow: 65,
        tilt: 68,
        around: 96 * grid,
        along: 3 * grid,
      })
      fine.push({
        config,
        degree,
        method,
        grid,
        total: raw.total,
        leaked: raw.leaked,
        area: raw.positiveArea,
        peak: raw.peak,
      })
    }
  }
}
const firstBad = Array.from({ length: 29 }, (_, j) => 61 + j).find((d) => {
  try {
    crease({ r: 70, y: 140 }, { r: 73, y: 140 - pitch * Math.cos(rad(d)) }, Math.hypot(20, 3))
    return false
  } catch (e) {
    if (!/support/.test(e.message)) throw e
    return true
  }
})
console.log('First rejected degree above offered range', firstBad)
for (const row of table.filter((r) => r.degree === 60)) console.log(row.config, row)
for (const row of fine) console.log(row.config, row.method, row.grid, row.leaked, +row.area.toFixed(4))
verify('chord.tsv', table)
verify('beams.tsv', rechecks)
verify('tight.tsv', fine)
