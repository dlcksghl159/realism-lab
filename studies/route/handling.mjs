/** Replay handling-plan.md without a renderer or an engine. */
import { strict as assert } from 'node:assert'
import { fileURLToPath } from 'node:url'
import { sweepDisk } from '../../skills/realism-lab/scripts/motor.mjs'
import { TickQueue, JumpWindow } from '../../skills/realism-lab/scripts/ticks.mjs'
const rates = [24, 30, 60, 90, 120, 144]

function square(x, z, dx, dz, w, d, r) {
  let lo = 0,
    hi = 1
  for (const [start, vel, limit] of [
    [x, dx, w],
    [z, dz, d],
  ]) {
    if (vel === 0) {
      if (start < -r || start > limit + r) return false
      continue
    }
    const a = (-r - start) / vel,
      b = (limit + r - start) / vel
    lo = Math.max(lo, Math.min(a, b))
    hi = Math.min(hi, Math.max(a, b))
  }
  return lo <= hi
}

export function sweepReport() {
  let state = 782103
  const draw = (lo, hi) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return lo + ((hi - lo) * (state + 0.5)) / 4294967296
  }
  const report = []
  for (const rate of rates) {
    const counts = {
      rate,
      hits: 0,
      excluded: 0,
      worstMetres: 0,
      endMiss: 0,
      endExtra: 0,
      boxMiss: 0,
      boxExtra: 0,
      diskMiss: 0,
      diskExtra: 0,
    }
    for (let j = 0; j < 4096; j++) {
      const width = draw(0.015, 0.22),
        depth = draw(0.025, 1.4),
        r = draw(0.03, 0.38)
      const x = -r - draw(0.001, 0.36),
        z = draw(-0.65, depth + 0.65)
      const heading = draw(-1.08, 1.08),
        distance = draw(1.2, 30) / rate
      const dx = Math.cos(heading) * distance,
        dz = Math.sin(heading) * distance
      const squared = (t) => {
        const a = x + t * dx,
          b = z + t * dz
        return Math.max(-a, 0, a - width) ** 2 + Math.max(-b, 0, b - depth) ** 2
      }
      let a = 0,
        b = 1
      for (let i = 0; i < 87; i++) {
        const l = a + (b - a) / 3,
          u = b - (b - a) / 3
        if (squared(l) > squared(u)) a = l
        else b = u
      }
      const bottom = (a + b) / 2
      if (Math.abs(Math.sqrt(squared(bottom)) - r) < 1e-8) {
        counts.excluded++
        continue
      }
      const expected = squared(bottom) <= r * r
      if (expected) counts.hits++
      const disk = sweepDisk(x, z, dx, dz, r, { min: [0, 0, 0], max: [width, 1, depth] })
      const estimates = {
        disk: !!disk,
        end: squared(1) <= r * r,
        box: square(x, z, dx, dz, width, depth, r),
      }
      for (const [name, result] of Object.entries(estimates)) {
        if (result !== expected) counts[name + (result ? 'Extra' : 'Miss')]++
      }
      if (disk && expected) {
        a = 0
        b = bottom
        for (let i = 0; i < 58; i++) {
          const t = (a + b) / 2
          if (squared(t) > r * r) a = t
          else b = t
        }
        counts.worstMetres = Math.max(counts.worstMetres, distance * Math.abs(b - disk.time))
      }
    }
    report.push(counts)
  }
  return report
}

function schedule(rate, hitch) {
  const times = []
  for (let i = 0; i < 2 * rate; i++) {
    const t = (i * 1000) / rate
    if (!hitch || t < 955 || t > 1045) times.push(t)
  }
  if (hitch) times.push(955, 1045)
  return times.sort((a, b) => a - b)
}

function trial(kind, offset, times, poll) {
  const queue = new TickQueue(),
    window = new JumpWindow()
  const press = ((120 + offset) * 1000) / 120
  let previous = false,
    sent = false,
    released = false
  const impulses = []
  const step = (_, commands, tick) => {
    const grounded = kind === 'ledge' ? tick <= 120 : tick >= 120
    if (window.step(tick, grounded, commands.includes('press'))) impulses.push(tick)
  }
  for (const t of times) {
    if (poll) {
      const down = t >= press - 1e-9 && t < press + 2 - 1e-9
      if (down && !previous) queue.queue(t, 'press')
      previous = down
    } else {
      if (!sent && t >= press - 1e-9) {
        queue.queue(press, 'press')
        sent = true
      }
      if (!released && t >= press + 2 - 1e-9) {
        queue.queue(press + 2, 'release')
        released = true
      }
    }
    assert.equal(queue.advance(t, step).backlog, 0)
  }
  assert.equal(queue.late, 0)
  return impulses
}

export function jumpReport() {
  const results = []
  for (const rate of rates)
    for (const hitch of [false, true]) {
      const times = schedule(rate, hitch)
      for (const poll of [true, false]) {
        const row = {
          rate,
          hitch,
          method: poll ? 'poll' : 'edge',
          expected: 0,
          accepted: 0,
          lost: 0,
          extra: 0,
          mistimed: 0,
        }
        for (const kind of ['ledge', 'landing'])
          for (let dt = -18; dt <= 18; dt++) {
            const goal =
              kind === 'ledge' ? (dt <= 10 ? 120 + dt : null) : dt < -12 ? null : Math.max(120, 120 + dt)
            const shots = trial(kind, dt, times, poll)
            if (goal !== null) row.expected++
            row.accepted += shots.length
            if (goal !== null && shots.length === 0) row.lost++
            if (shots.length > 0 && goal !== null && shots[0] !== goal) row.mistimed++
            row.extra += Math.max(0, shots.length - Number(goal !== null))
          }
        results.push(row)
      }
    }
  return results
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const paths = sweepReport(),
    jumps = jumpReport()
  if (process.argv.includes('--json')) console.log(JSON.stringify({ paths, jumps }))
  else {
    for (const x of paths)
      console.log(
        x.rate,
        x.hits,
        x.excluded,
        x.endMiss,
        x.endExtra,
        x.boxMiss,
        x.boxExtra,
        x.diskMiss,
        x.diskExtra,
        x.worstMetres,
      )
    for (const j of jumps)
      if (j.method === 'poll')
        console.log(j.rate, j.hitch, j.expected, j.accepted, j.lost, j.extra, j.mistimed)
  }
  for (const a of paths) assert(a.worstMetres <= 1e-5 && a.diskMiss + a.diskExtra === 0)
  for (const b of jumps) if (b.method === 'edge') assert.equal(b.lost + b.extra + b.mistimed, 0)
}
