/** Compare shoulder shapes with the transported elbow enabled on both characters. */
import { readFile, writeFile } from 'node:fs/promises'
import { shoulder } from '../../web/court/plates.js'
import { play } from './elbow-play.mjs'
import { articulated } from './separation.mjs'
import { moving, grid, posesAt, predict, scan } from './armour.mjs'
import { Vector3 } from 'three'
import assert from 'node:assert/strict'
const write = process.argv.includes('--write')
const inset = process.argv.includes('--inset')
const hold = process.argv.includes('--hold') || inset
const lip = process.argv.includes('--lip') || hold
const fresh = process.argv.includes('--fresh') || hold
const tune = {
  round: [24, -76, 35, 83, 33],
  lift: [30, -61, 36, 90, 30],
  narrow: [42, -72, 52, 73, 29],
  high: [41, -58, 41, 84, 29],
  flank: [50, -63, 59, 67, 28],
  ridge: [65, -81, 68, 54, 28],
  low: [37, -78, 46, 77, 30],
}
for (const [name, [x, y, z, r, last]] of Object.entries(tune)) {
  const strips = (side) => {
    const row = shoulder.rim[side === 1 ? 'armourL' : 'armourR'].slice()
    row[1] = {
      a: new Vector3(side * x, y, -z).multiplyScalar(0.001),
      b: new Vector3(side * x, y, z).multiplyScalar(0.001),
      radius: r / 1000,
    }
    row[3] = { ...row[3], radius: last / 1000 }
    return row
  }
  const test = { ...shoulder.rim, armourR: strips(-1), armourL: strips(1) }
  if (name === 'lift') assert.deepEqual(test, shoulder.lift)
  else shoulder[name] = test
}
const choices = process.argv.slice(2).filter((k) => !k.startsWith('--'))
const labels = choices.length ? choices : ['rim', ...Object.keys(tune)]
async function gameSet() {
  const rows = {}
  const count = fresh ? 96 : 48
  for (const tag of labels) {
    const sample = []
    for (let j = 0; j < count; j++) {
      const id = (inset ? 700 : hold ? 512 : fresh ? 223 : 0) + j
      const events = []
      play(
        id,
        true,
        (g) => {
          const e = g.touch
          if (!e || e.wall !== g.clock.wall) return
          const f = g.frames()
          const info = e.key === 'parry' ? {} : articulated(f[e.attacker], f[1 - e.attacker], true, e.at)
          events.push([e.key, e.wall, info.gap ?? -1, info.part ?? '-'])
        },
        tag,
      )
      sample.push(events)
    }
    rows[tag] = sample
    const data = sample
      .flat()
      .map((e) => e[2])
      .filter((v) => v >= 0)
      .sort((a, b) => a - b)
    const seq = (r) => r.map((v) => v[0]).join()
    const changed = sample.filter((r, i) => seq(r) !== seq(rows[labels[0]][i])).length
    console.log(
      tag,
      sample.flat().length,
      data.length,
      changed,
      data.filter((v) => v > 30).length,
      data[Math.ceil(data.length * 0.95) - 1],
      data.at(-1),
    )
  }
  return rows
}
async function independent() {
  const rows = []
  let list = grid()
  if (process.argv.includes('--move') || fresh)
    list = fresh ? moving(1024, inset ? 911240 : hold ? 184321 : 7348074) : moving(768)
  const ref = new URL('../../.local/court/fit-' + list.length + '.json', import.meta.url)
  const cache =
    lip && !hold
      ? JSON.parse(
          await readFile(new URL('shell-' + mode + (fresh ? '-fresh' : '') + '.json', import.meta.url)),
        ).rows.map((r) => r[0])
      : null
  for (const [i, example] of list.entries()) {
    const tape = posesAt(example)
    for (const pair of tape) for (const f of pair) f.bend = true
    const raw = cache ? cache[i] : scan(tape, 8)
    const compare = labels.map((tag) => {
      const a = predict(tape, tag, true)
      assert.equal(a.unsure, 0)
      const rec = [a.tick, +a.gap, a.zone, a.part]
      if (lip) rec.push(a.used)
      return rec
    })
    rows.push([raw, compare])
  }
  if (!cache && process.argv.includes('--cache'))
    await writeFile(ref, JSON.stringify(rows.map((r) => r[0])))
  for (const [j, tag] of labels.entries()) {
    const miss = [0, 0]
    let surplus = 0
    const gaps = []
    for (const [{ hits }, m] of rows) {
      const [tick, gap] = m[j]
      if (tick < 0 && hits) miss[+(hits >= 4)]++
      if (tick >= 0) {
        gaps.push(gap)
        if (!hits) surplus++
      }
    }
    gaps.sort((a, b) => a - b)
    console.log(
      tag,
      rows.length,
      gaps.length,
      miss.join('/'),
      surplus,
      gaps.filter((v) => v > 30).length,
      gaps[Math.ceil(gaps.length * 0.95) - 1],
      gaps.at(-1),
    )
  }
  return { labels, rows }
}
const mode = process.argv.includes('--play')
  ? 'play'
  : fresh || process.argv.includes('--move')
    ? 'move'
    : 'grid'
const data = mode === 'play' ? await gameSet() : await independent()
if (write)
  await writeFile(
    new URL(
      (inset ? 'inset-' : lip ? 'lip-' : 'shell-') +
        mode +
        (hold ? '-hold' : fresh ? '-fresh' : '') +
        '.json',
      import.meta.url,
    ),
    JSON.stringify(data) + '\n',
  )
