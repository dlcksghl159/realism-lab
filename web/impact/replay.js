import { panel, input, instants, measure, start, turn, root, tip, blade } from './stroke.js'
import { swing } from '../../skills/realism-lab/scripts/swing.mjs'

export const choices = ['pose', 'tip', 'seven', 'wide', 'turn']
export const descriptions = ['Frame samples', 'Tip only', 'Seven points', 'Wider points', 'Rotating arc']
export const rates = [24, 30, 60, 120, 144]
export const phases = [0, 0.23, 0.5, 0.79]
export const layout = Array.from(panel())
export const paths = [340, 8, 72, 8320, 9040, 1438]
export const v2 = (length, a) => [length * Math.sin(a), -length * Math.cos(a)]
export const aim = (t) => start + t * turn

// Same radial construction as the independent score, evaluated in millimetres.
export function reference(row) {
  const d = Math.round(row.d * 1000),
    r = Math.round(row.r * 1000)
  const allowance2 = r * r - Math.max(0, row.y * 1000 - 180) ** 2
  if (allowance2 < 0) return null
  const contact = Math.max(190, Math.min(1090, Math.sqrt(Math.max(0, d * d - allowance2))))
  const c = (contact * contact + d * d - allowance2) / (2 * contact * d)
  if (c > 1) return null
  const half = Math.acos(Math.max(-1, c))
  const a = (row.angle - half - start) / turn,
    b = (row.angle + half - start) / turn
  if (b < 0 || a > 1) return null
  return [Math.max(0, a), Math.min(1, b)]
}

export function setup(id, hz, phase, test) {
  const row = layout[id],
    total = row.seconds * 1000
  const model = swing(input(row))
  const times = instants(row.seconds, { hz, phase })
  const raw = []
  const stats = measure(row, times, model, true, raw)
  const window = reference(row)
  const index = choices.indexOf(test)
  const result = raw[index === 4 ? 5 : index]
  const marked = Number.isFinite(result) ? result * total : null
  const actual = window ? window[0] * total : null
  const miss = marked == null && window !== null
  const extra = marked !== null && window === null
  const delta = actual == null || marked == null ? null : marked - actual
  const goal = v2(row.d, row.angle)
  const e = {
    id,
    hz,
    phase,
    test,
    index,
    times,
    stats,
    row,
    model,
    total,
    marked,
    miss,
    extra,
    actual,
    delta,
    window,
    goal,
  }
  e.intervals = times.slice(1).map((to, i) => {
    const from = times[i]
    return {
      from,
      to,
      pad: test === 'wide' ? (tip - root) / 12 + tip * (1 - Math.cos(((to - from) * turn) / 2)) : 0,
    }
  })
  return e
}
export function probe(e, phase) {
  const {
    row: { radius, y },
    test,
    goal,
  } = e
  const frame = e.intervals.find(({ to }) => to > phase) || e.intervals.at(-1)
  const { from, to, pad } = frame
  const t = (phase - from) / (to - from)
  let best = null
  const samples = []
  const check = (x, z) => {
    samples.push([x, z])
    const dist = Math.hypot(goal[0] - x, goal[1] - z, Math.max(y - 0.18, 0))
    const gap = dist - (radius + blade + pad)
    if (!best || gap < best.gap) best = { x, z, gap }
  }
  if (test === 'pose' || test === 'turn') {
    const angle = aim(test === 'pose' && phase !== 1 ? from : phase)
    const u = Math.max(root, Math.min(tip, e.row.d * Math.cos(angle - e.row.angle)))
    check(...v2(u, angle))
  } else {
    for (let j = test === 'tip' ? 6 : 0; j <= 6; j++) {
      const len = root + ((tip - root) * j) / 6
      const p = v2(len, aim(from)),
        q = v2(len, aim(to))
      check(p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1]))
    }
  }
  return { frame, phase, samples, pad, best, trueGap: e.model.at(phase).gap }
}
