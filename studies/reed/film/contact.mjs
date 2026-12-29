import { kingfisher } from '../../../web/reed/actor.mjs'
import { RELEASE, WATER, TOUCH, BEAT } from '../../../web/reed/track.mjs'
import { Vector3 } from 'three'
import { writeFileSync } from 'node:fs'

const bird = kingfisher(undefined, 1, false, true)
function signed(t) {
  bird.step(RELEASE + t)
  return bird.markers().bill.y - WATER
}
for (const [a, b] of [
  [0.1, 0.25],
  [0.25, 0.4],
]) {
  let lo = a,
    hi = b
  const side = signed(lo) > 0
  if (signed(hi) > 0 === side) throw Error('Bracket a strike')
  for (let j = 0; j < 39; j++) {
    const m = (lo + hi) * 0.5
    if (signed(m) > 0 === side) lo = m
    else hi = m
  }
  console.log(
    'bill',
    side ? 'enter' : 'leave',
    ((lo + hi) * 500).toFixed(4),
    'ms',
    bird
      .markers()
      .bill.toArray()
      .map((n) => n.toFixed(3)),
  )
}
const up = new Vector3(0.94775, 0.319, 0).normalize()
const wing = (hand) => bird.model.worldToLocal(hand).dot(up)
const divisions = 250
const rows = []
// Follow the two tips with the animal's rotation and translation removed.
const first = Math.ceil(-BEAT * TOUCH + 0.105)
for (let i = first; i <= 0; i++) {
  const at = (phase) => TOUCH + (i + phase - 0.105) / BEAT
  const values = []
  for (let j = -1; j <= divisions / 2 + 1; j++) {
    const s = bird.step(RELEASE + at(j / divisions))
    const { left, right } = bird.markers()
    values.push([wing(left), wing(right), s.spread])
  }
  for (const hand of [0, 1]) {
    let max = -Infinity,
      index
    for (let j = 0; j <= divisions / 2; j++) {
      const v = ((values[j][hand] - values[j + 2][hand]) * divisions * BEAT) / 2000
      if (v > max) {
        max = v
        index = j
      }
    }
    rows.push({
      cycle: i,
      hand: hand ? 'right' : 'left',
      phase: index / divisions,
      ms: +(at(index / divisions) * 1000).toFixed(4),
      speed: +max.toFixed(4),
      spread: +values[index + 1][2].toFixed(5),
    })
  }
}
const file = process.argv.find((x) => x.endsWith('.csv'))
if (file)
  writeFileSync(
    file,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.join(',')).join('\n') + '\n',
  )
for (const [a, b] of [
  [first, -1],
  [-4, 0],
]) {
  const subset = rows.filter((r) => r.cycle >= a && r.cycle <= b && r.spread >= 0.6)
  const phase = subset.map((r) => r.phase).sort((a, b) => a - b)
  console.log(
    'cycles',
    a,
    b,
    'tips',
    subset.length,
    'downstroke phase',
    phase[0],
    phase[Math.floor(phase.length / 2)],
    phase.at(-1),
  )
}
