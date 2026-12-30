/** Recompute the published choices directly from the raw browser observations.
 * The portable helper counts minimum covers by the pairs already distinguished.
 * The Python analysis instead checks all subsets and all required pair comparisons.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chooseMoments } from '../../skills/realism-lab/scripts/moments.mjs'
import { options, suggested } from './probes.mjs'

function data(name) {
  const [columns, ...lines] = readFileSync(new URL(name + '.tsv', import.meta.url), 'utf8')
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => line.split('\t'))
  return lines.map((line) => {
    assert.equal(line.length, columns.length)
    return Object.fromEntries(columns.map((key, i) => [key, line[i]]))
  })
}
const plans = data('choices'),
  cards = data('cards')
assert.deepEqual(data('unstable'), [])
assert.equal(plans.length, 162)
assert.equal(cards.length, 864)
let done = 0
for (const engine of ['chromium', 'firefox', 'webkit']) {
  const rows = data(engine)
  assert.equal(rows.length, 1632)
  for (const game of 'ABCDEF') {
    const subset = rows.filter((t) => t.game === game)
    const perPage = new Set()
    for (const t of subset) {
      const { n, site } = options(game, Number(t.slot) - 1, Number(t.phase))
      assert.equal(String(n), t.n)
      assert.equal(site || '-', t.site)
      const id = [t.slot, t.phase, t.kind, t.load, t.left, t.right].join()
      assert(!perPage.has(id))
      perPage.add(id)
      assert(+t.pixels >= 0 && +t.pixels <= +t.width * +t.height)
      assert(+t.blocks <= +t.pixels)
      assert(+t.peak >= 0 && +t.peak <= 255)
      assert.equal(+t.blocks > 0, +t.peak >= 12)
      if (t.kind === 'repeat') assert.equal(+t.pixels, 0)
    }
    assert.equal(perPage.size, 272)
    for (const cutoff of [0, 16, 64]) {
      const lit = (t) => (cutoff ? +t.blocks >= cutoff : +t.pixels > 0)
      const selected = plans.filter(
        (t) => t.game === game && t.engine === engine && +t.cutoff === cutoff,
      )
      assert.equal(selected.length, 3)
      const probe = (phase) =>
        Array.from({ length: 8 }, (_, i) => {
          const name = String(i + 1)
          const group = subset.filter((r) => r.slot === name && r.kind === 'pair' && +r.phase === phase)
          assert.equal(group.length, 12)
          const differences = new Set()
          for (const t of group) if (lit(t)) differences.add(t.left + t.right)
          assert.equal(group.filter(lit).length, 2 * differences.size)
          const controlsAgree = !differences.has('CA')
          const detects = ['X', 'Y'].map((id) => differences.has('C' + id) && differences.has('A' + id))
          const different = differences.has('XY') ? [[0, 1]] : []
          const expected = cards.filter(
            (c) =>
              c.game === game &&
              c.engine === engine &&
              +c.cutoff === cutoff &&
              +c.phase === phase &&
              c.slot === name,
          )
          assert.equal(expected.length, 1)
          const t = expected[0]
          assert.equal(+t.eligible, +controlsAgree)
          if (controlsAgree)
            assert.deepEqual(
              [+t.x, +t.y, +t.split, +t.direct],
              [...detects.map(Number), +(detects[0] !== detects[1]), different.length],
            )
          return { name, controlsAgree, detects, different }
        })
      const solve = (rows) => chooseMoments(['first', 'second'], rows)
      const base = probe(0),
        next = probe(1)
      const first = solve(base),
        shift = solve(next),
        single = solve([base[suggested[game]]])
      for (const p of selected) {
        const g = p.goal
        assert.equal(p.best, first[g].chosen?.join('') ?? '-')
        assert.equal(p.ties, first[g].ways)
        assert.equal(p.best_next, shift[g].chosen?.join('') ?? '-')
        assert.equal(p.ties_next, shift[g].ways)
        assert.equal(+p.one, suggested[game] + 1)
        assert.equal(!!single[g].chosen, !!+p.one_ok)
        if (first[g].chosen) {
          const moved = first[g].chosen.map((i) => next[+i - 1])
          assert.equal(
            !!+p.same_next,
            moved.every((row) => row.controlsAgree) && !!solve(moved)[g].chosen,
          )
        } else assert.equal(p.same_next, '-')
        assert.equal(
          2 * Number(p.neighbors_changed),
          subset.filter((t) => t.kind === 'neighbor' && lit(t)).length,
        )
        done++
      }
    }
  }
}
console.log(done, 'plans reproduced by pair coverage, including ties and shifts')
