// Full UI follow-up. Only the named 36 x 2 target is tested on this grid.
import assert from 'node:assert/strict'
import { buildDeck, ticks } from '../../../web/wake/deck.mjs'
import { eps, seconds } from './paths.mjs'
import { display, winner } from './score.mjs'

function dot(x, y) {
  return x[0] * y[0] + x[1] * y[1] + x[2] * y[2]
}
function minus(x, y) {
  return [x[0] - y[0], x[1] - y[1], x[2] - y[2]]
}
function between(x, y, t) {
  return x.map((v, i) => v + (y[i] - v) * t)
}

function roots(a, b, c) {
  const small = 1e-15 * Math.max(Math.abs(b), Math.abs(c), 1)
  if (Math.abs(a) < small) return Math.abs(b) < small ? [] : [-c / b]
  const discriminant = b * b - 4 * a * c
  if (discriminant < 0) return []
  if (discriminant === 0) return [-b / (2 * a)]
  const z = -0.5 * (b + (b < 0 ? -1 : 1) * Math.sqrt(discriminant))
  return [z / a, c / z]
}

// A(t) and B(t) are offsets from the target in mm. On this interval the
// difference |A(t)|^2 - |B(t)|^2 has at most two isolated roots.
export function portions(a0, a1, b0, b1) {
  const x = minus(a1, a0),
    y = minus(b1, b0)
  const a = dot(x, x) - dot(y, y),
    b = 2 * (dot(x, a0) - dot(y, b0)),
    c = dot(a0, a0) - dot(b0, b0)
  const inside = roots(a, b, c)
    .filter((u) => 0 < u && u < 1)
    .sort((x, y) => x - y)
  const cuts = [0, ...inside, 1]
  const wins = []
  for (let j = 1; j < cuts.length; j++) {
    const lo = cuts[j - 1],
      hi = cuts[j],
      m = 0.5 * (lo + hi)
    if ((a * m + b) * m + c < 0 && hi > lo) wins.push([lo, hi])
  }
  return { inside, wins }
}

function control() {
  const x = (n) => [n, 0, 0]
  assert.deepEqual(portions(x(-2), x(2), x(1), x(1)).wins, [[0.25, 0.75]])
  assert.deepEqual(portions(x(-2), x(2), x(0), x(0)).wins, [])
  assert.deepEqual(portions(x(0), x(1), x(1), x(0)).wins, [[0, 0.5]])
  assert.deepEqual(portions(x(0), x(0), x(0), x(0)).wins, [])
}

const tip = (m) => m.at(-1)
function offsets(deck, t) {
  const r = deck.frame(t, true).ribbons
  return [r.base, r.current].map((m) => minus(tip(m), tip(r.fine)).map((v) => v * 1000))
}

export function grid() {
  control()
  const groups = [],
    portionsWon = []
  for (const cross of [0, 60])
    for (const hz of ticks) {
      const n = hz * seconds
      const row = {
        cross,
        hz,
        settings: 91,
        ticks: 91 * n,
        min_gap: Infinity,
        at_s: 0,
        min_line: Infinity,
        ticks_A: 0,
        ties: 0,
        pieces: 0,
        hidden: 0,
        win_ms: 0,
      }
      for (let s = 0; s <= 90; s++) {
        const deck = buildDeck({ trial: 'cloth', s, angle: cross, hz, fixed: true }, [])
        const samples = Array.from({ length: n }, (_, i) => offsets(deck, i / hz))
        const gap = 1000 * (deck.rms[0] - deck.rms[1])
        if (gap < row.min_gap) {
          row.min_gap = gap
          row.at_s = s
        }
        const zeros = samples.map(() => [0, 0, 0])
        // display() converts metres to mm. Convert our offsets back to metres.
        const line = (k) =>
          display(
            samples.map((p) => p[k].map((v) => v / 1000)),
            zeros,
          )
        row.min_line = Math.min(row.min_line, line(0) - line(1))
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n
          const [a0, b0] = samples[i],
            [a1, b1] = samples[j]
          const tick = (k) => winner(...deck.curve[k].map((v) => v * 1000))
          const before = tick(i),
            after = tick(j)
          row.ticks_A += Number(before === 'A')
          row.ties += Number(before === 'tie')
          const { inside, wins } = portions(a0, a1, b0, b1)
          function read(u) {
            const values = deck.frame((i + u) / hz, true).errors.map((x) => x * 1000)
            const x = Math.hypot(...between(a0, a1, u)),
              y = Math.hypot(...between(b0, b1, u))
            assert(Math.max(Math.abs(x - values[0]), Math.abs(y - values[1])) < eps)
            return values
          }
          read(0.5)
          for (const root of inside) {
            const [a, b] = read(root)
            assert(Math.abs(a - b) < eps)
          }
          for (const [lo, hi] of wins) {
            const mid = (lo + hi) / 2
            const [a, b] = read(mid)
            assert(a < b)
            const hidden = before !== 'A' && after !== 'A'
            const sec = (hi - lo) / hz
            row.pieces++
            row.hidden += Number(hidden)
            row.win_ms += 1000 * sec
            const us = Math.round(((i + mid) * 1e6) / hz)
            const rounded = deck.frame(us / 1e6, true).errors.map((x) => 1000 * x)
            portionsWon.push({
              s,
              cross,
              hz,
              i,
              before,
              after,
              start: (i + lo) / hz,
              end: (i + hi) / hz,
              ms: 1000 * sec,
              A_mid: a,
              B_mid: b,
              microseconds: us,
              A_saved: rounded[0],
              B_saved: rounded[1],
            })
          }
        }
      }
      groups.push(row)
    }
  return { grid: groups, windows: portionsWon }
}
