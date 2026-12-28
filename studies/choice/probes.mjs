/** Deterministic probes. The ability to recover missed space costs blank actions. */
import { W, H, center, anchor } from './layouts.mjs'
import { makePicker, resolvePick } from '../../skills/realism-lab/scripts/selection.mjs'

export const radii = [0, 4, 8, 12, 16, 24]
export const rules = [
  'direct',
  ...[4, 8, 12, 16].flatMap((r) =>
    ['first', 'guard', 'centre', 'edge', 'lead2', 'lead4', 'lead6', 'lead8'].map((k) => k + '-' + r),
  ),
]
export function probes(list) {
  const hits = list.filter((a) => a.id !== null)
  const all = makePicker(list),
    active = makePicker(hits)
  const rows = []
  const skipped = { hidden: 0, outside: 0 }
  for (const [part, r] of list.entries()) {
    if (r.id === null) continue
    for (const [edge, p] of [center(r), anchor(r)].entries()) {
      const m = all(...p)
      if (m.id !== r.id || m.distance !== 0) {
        skipped.hidden++
        continue
      }
      for (const radius of radii) {
        for (let i = 0; i < (radius === 0 ? 1 : 16); i++) {
          const t = (i * Math.PI) / 8
          const x = p[0] + Math.cos(t) * radius,
            y = p[1] + Math.sin(t) * radius
          if (x < 0 || y < 0 || x >= W || y >= H) {
            skipped.outside++
            continue
          }
          rows.push({ part, edge, x, y, radius, intent: r.id })
        }
      }
    }
  }
  for (let x = 0.5; x < W; x += 4)
    for (let y = 2.5; y < H; y += 4) {
      const m = all(x, y)
      if (m.distance === 0) {
        if (m.id === null) rows.push({ x, y, intent: 'block' })
      } else if (active(x, y).distance <= 16) rows.push({ x, y, intent: 'blank' })
    }
  return { rows, skipped }
}

export function evaluator(list) {
  const query = makePicker(list)
  const faces = list.map((r) => ({ ...r, where: center(r), probe: makePicker([r]) }))
  return (x, y) => {
    const pick = query(x, y)
    const direct = resolvePick(pick)
    const hits = faces.map((r) => ({
      id: r.id,
      edge: r.probe(x, y).distance,
      d: Math.hypot(x - r.where[0], y - r.where[1]),
    }))
    const decisions = { direct }
    for (const r of [4, 8, 12, 16]) {
      const eligible = hits.filter((a) => a.edge <= r)
      const first = eligible[0]?.id ?? null
      decisions['first-' + r] = pick.distance === 0 && direct === null ? null : first
      decisions['guard-' + r] = pick.distance === 0 ? direct : first
      let c = null,
        best = Infinity
      for (const a of eligible) {
        if (a.d < best - 1e-9) {
          c = a.id
          best = a.d
        } else if (Math.abs(a.d - best) <= 1e-9 && c !== a.id) c = null
      }
      decisions['centre-' + r] = pick.distance === 0 ? direct : c
      for (const m of [0, 2, 4, 6, 8])
        decisions[(m ? 'lead' + m : 'edge') + '-' + r] = resolvePick(pick, r, m)
    }
    return { pick, decisions }
  }
}

function empty() {
  return {
    right: 0,
    wrong: 0,
    miss: 0,
    blank: 0,
    trigger: 0,
    blocked: 0,
    leaks: 0,
    overridden: 0,
    lost: 0,
    rescued: 0,
    stillWrong: 0,
    unstable: 0,
    offsets: radii.map(() => [0, 0, 0]),
  }
}
function add(s, expected, r, chosen, direct, other) {
  if (expected === 'block') {
    s.blocked++
    s.leaks += Number(chosen !== null)
  } else if (expected === 'blank') {
    s.blank++
    s.trigger += Number(chosen !== null)
  } else {
    const i = chosen === expected ? 0 : chosen === null ? 2 : 1
    s.offsets[radii.indexOf(r)][i]++
    s[['right', 'wrong', 'miss'][i]]++
  }
  if (direct !== null && chosen !== direct) {
    s.overridden++
    if (direct === expected) s.lost++
    else if (chosen === expected) s.rescued++
    else s.stillWrong++
  }
  if (chosen !== other) s.unstable++
}
export function evaluate(list) {
  const { rows, skipped } = probes(list)
  const run = evaluator(list)
  // Keep all inert parts in their original slots. Reverse just the active ones.
  const active = list.filter((r) => r.id !== null)
  const other = evaluator(list.map((r) => (r.id === null ? r : active.pop())))
  const counts = Object.fromEntries(rules.map((r) => [r, empty()]))
  for (const row of rows) {
    const { decisions } = run(row.x, row.y)
    const rev = other(row.x, row.y).decisions
    for (const rule of rules)
      add(counts[rule], row.intent, row.radius, decisions[rule], decisions.direct, rev[rule])
  }
  return { list, skipped, cases: rows.length, counts }
}
