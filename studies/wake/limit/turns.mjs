// Post-panel check of every setting with a tick reversal and two ladders.
import { buildDeck } from '../../../web/wake/deck.mjs'
import { gap, distance, replay } from './paths.mjs'
import { integrate } from './force.mjs'
import { winner } from './score.mjs'

export function verifyTurns(f, run, ladder) {
  const { a, b, r, F } = run.methods
  const { high } = run.force
  const fine = high.rate === 11520 ? high : integrate(f, 11520)
  const q = integrate(f, 23040)
  const delta = distance(fine.path, q.path)
  const deck = buildDeck({ trial: 'cloth', s: f.s, angle: f.angle, hz: f.hz, fixed: true }, [])
  let swaps = 0
  const turns = []
  for (let i = 0; i < f.n; i++) {
    const pair = (target) => [a, b].map((m) => gap(m.path[i], target.path[i]))
    const R = pair(r),
      second = pair(F),
      T = pair(high),
      U = pair(fine),
      Q = pair(q)
    const change = (m) => winner(...m) !== winner(...R)
    if (change(Q)) swaps++
    if ([second, T, U, Q].some(change)) {
      const us = Math.round((i * 1e6) / f.hz)
      const saved = deck.frame(us / 1e6, true).errors.map((v) => 1000 * v)
      turns.push({
        i,
        microseconds: us,
        A_saved: saved[0],
        B_saved: saved[1],
        A_R: R[0],
        B_R: R[1],
        A_F: second[0],
        B_F: second[1],
        A_T: T[0],
        B_T: T[1],
        A_U: U[0],
        B_U: U[1],
        A_Q: Q[0],
        B_Q: Q[1],
      })
    }
  }
  const check = { rms: delta.rms, peak: delta.peak, shortest_mm: 1000 * q.min, swaps }
  const deep = []
  if (['65-0-30', '90-60-90'].includes(f.key)) {
    for (const steps of [144, 288, 576, 1152, 2304]) {
      const m = steps === 144 ? F : replay(f, steps, 4)
      const base = ladder.find((v) => v.passes === 4 && v.steps === steps)
      deep.push({
        steps,
        passes: 4,
        to_R: base?.to_R ?? distance(m.path, r.path).rms,
        to_Q: distance(m.path, q.path).rms,
        peak_Q: distance(m.path, q.path).peak,
      })
    }
  }
  return { check, turns, deep }
}
