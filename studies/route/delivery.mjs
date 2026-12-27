/** Deliberately unaligned press times and delayed delivery. See delivery-plan.md. */
import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { JumpWindow, TickQueue } from '../../skills/realism-lab/scripts/ticks.mjs'

const methods = ['state', 'receipt', 'timestamp']
const runs = []
const examples = {}
const epsilon = 1e-9

function schedule(rate, hitch) {
  const times = []
  for (let i = 0; i <= 2 * rate; i++) {
    const time = (i * 1000) / rate
    if (!hitch || time < 955 || time > 1045) times.push(time)
  }
  if (hitch) times.push(955, 1045)
  return times.sort((a, b) => a - b)
}

function replay(frames, kind, ms, width, delay, method) {
  const q = new TickQueue(120, 60)
  const jump = new JumpWindow(12, 10)
  const release = ms + width
  let wasDown = false,
    pressed = false,
    up = false,
    actual = null,
    frame = null,
    acceptedAt = null,
    late = 0
  function advance(dt, edges, tick) {
    const grounded = kind === 'ledge' ? tick <= 120 : tick >= 120
    if (jump.step(tick, grounded, edges.includes('down'))) {
      if (actual !== null) throw Error('Duplicate impulse')
      actual = tick
    }
  }
  for (const t of frames) {
    if (method === 'state') {
      const down = t + epsilon >= ms + delay && t + epsilon < release + delay
      if (down !== wasDown) {
        if (down) {
          frame = t
          acceptedAt = q.tick
        }
        q.queue(t, down ? 'down' : 'up')
        wasDown = down
      }
    } else {
      if (!pressed && t + epsilon >= ms + delay) {
        frame = t
        acceptedAt = q.tick
        q.queue(method === 'receipt' ? t : ms, 'down')
        late = q.late
        pressed = true
      }
      if (!up && t + epsilon >= release + delay) {
        q.queue(method === 'receipt' ? t : release, 'up')
        up = true
      }
    }
    const result = q.advance(t, advance)
    if (result.backlog) throw Error('Unexpected backlog')
  }
  if (q.tick !== 240 || q.pending.length) throw Error('Unfinished episode')
  return { actual, frame, acceptedAt, downLate: late, upLate: q.late - late }
}

for (const rate of [24, 30, 60, 90, 120, 144])
  for (const hitch of [false, true]) {
    const times = schedule(rate, hitch)
    for (const hold of [2, 12, 40, 90, 180])
      for (const delay of [0, 5, 20, 60]) {
        const rows = methods.map((method) => ({
          rate,
          hitch,
          hold,
          delay,
          method,
          correct: 0,
          reject: 0,
          wrong: 0,
          lost: 0,
          extra: 0,
          downLate: 0,
          upLate: 0,
          acceptedLate: 0,
          missedEdge: 0,
        }))
        for (const kind of ['ledge', 'landing'])
          for (let n = 102; n <= 138; n++)
            for (let j = 0; j < 8; j++) {
              const press = ((n - (j + 0.5) / 8) * 1000) / 120
              const goal = kind === 'ledge' ? (n <= 130 ? n : null) : n >= 108 ? Math.max(n, 120) : null
              assert.equal(Math.ceil((press * 120) / 1000), n)
              for (const r of rows) {
                const out = replay(times, kind, press, hold, delay, r.method)
                const { actual } = out
                const outcome =
                  actual === goal
                    ? actual === null
                      ? 'reject'
                      : 'correct'
                    : actual === null
                      ? 'lost'
                      : goal === null
                        ? 'extra'
                        : 'wrong'
                r[outcome]++
                r.downLate += out.downLate
                r.upLate += out.upLate
                r.missedEdge += Number(out.frame === null)
                r.acceptedLate += Number(out.downLate && actual === goal && actual !== null)
                if (r.method === 'timestamp' && delay === 0) assert.equal(actual, goal)
                if (!['reject', 'correct'].includes(outcome)) {
                  const id = r.method + '-' + (delay === 0 ? 'immediate' : 'delayed') + '-' + outcome
                  examples[id] ??= { rate, hitch, hold, delay, kind, n, j, press, goal, ...out }
                }
              }
            }
        for (const r of rows) {
          assert.equal(r.correct + r.wrong + r.lost, 480)
          assert.equal(r.reject + r.extra, 112)
        }
        runs.push(...rows)
      }
  }
assert.equal(runs.length, 720)
const root = new URL('../../.local/route/', import.meta.url)
await mkdir(root, { recursive: true })
const b = Buffer.from(JSON.stringify({ runs, examples }))
await writeFile(new URL('delivery.json.gz', root), gzipSync(b, { level: 9 }))
console.log(runs.length, 'groups', 592 * runs.length, 'method-episodes')
console.log(
  'First timestamp misses',
  examples['timestamp-delayed-wrong'],
  examples['timestamp-delayed-lost'],
)
