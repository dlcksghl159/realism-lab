/** The struck plates and the blade are rigid submeshes. Check their actual triangles. */
import { play } from './elbow-play.mjs'
import { articulated } from './separation.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const { practice } = JSON.parse(readFileSync(new URL('elbow-play.json', import.meta.url)))
const results = []
for (const [id, ...rows] of practice) {
  const pairs = rows.map((events, i) => {
    const sample = []
    play(id, !!i, (g) => {
      const e = g.touch
      if (!e || e.wall !== g.clock.wall) return
      const k = sample.length
      assert.equal(e.wall, events[k].wall)
      assert.equal(e.key, events[k].key)
      if (e.key === 'parry') sample.push(null)
      else {
        const f = g.frames()
        const v = articulated(f[e.attacker], f[1 - e.attacker], true, e.at)
        sample.push(v)
      }
    })
    return sample
  })
  assert.equal(rows[0].length, rows[1].length)
  for (let j = 0; j < rows[0].length; j++) {
    const [a, b] = rows.map((t) => t[j])
    assert.equal(a.key, b.key)
    if (a.key === 'parry') continue
    const delta = Math.hypot(...a.at.map((x, k) => 1000 * (b.at[k] - x)))
    results.push({ id, step: j, kind: a.key, delta, a: pairs[0][j], b: pairs[1][j] })
  }
}
for (const tag of ['a', 'b']) {
  const d = results.map((r) => r[tag].gap).sort((a, b) => a - b)
  console.log(tag, d.length, d[154], d[293], d.at(-1), d.filter((x) => x > 30).length)
}
console.log(results.toSorted((a, b) => b.delta - a.delta).slice(0, 3))
if (process.argv.includes('--write'))
  writeFileSync(new URL('elbow-gaps.json', import.meta.url), JSON.stringify(results) + '\n')
