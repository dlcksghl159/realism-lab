import assert from 'node:assert/strict'
import { first, context, write } from './bench.mjs'
import { taper } from '../../web/shade/profile.mjs'
import { count, photograph } from '../../web/shade/score.mjs'
import { fitPlane, parallax, planeDepth } from '../../skills/realism-lab/scripts/viewcard.mjs'

const arc = { eye: { x: 0, y: -64, z: 560, f: 736 }, shape: taper }
function sample(i, env, fold, turn) {
  const c = context(fold, { ...env, turn })
  const depth = (key) => {
    const r = c.marks.find((v) => v.p.name === key)
    return r.visible ? c.eye.z - r.p.z : null
  }
  return { i, fold, turn, near: c.near, far: c.far, rose: depth('rose'), bud4: depth('bud4') }
}
const fmt = (x) => (x === null ? '-' : x.toFixed(8))
const fields = ['path', 'frame', 'fold', 'turn', 'near', 'far', 'rose', 'bud4']
const columns = [
  'path',
  'brief',
  'frame',
  'poses',
  'frontRatio',
  'fieldRatio',
  'bestRatio',
  'depth',
  'minDepth',
  'maxDepth',
  'first',
  'second',
]
const details = [fields],
  rows = [columns]
function measure(env, name, cases, move) {
  const { eye } = env
  for (const s of cases) details.push([name, s.i, ...fields.slice(2).map((k) => fmt(s[k]))])
  for (const keys of [['rose'], ['rose', 'bud4']]) {
    const brief = keys.join('+')
    const eligible = cases.filter((c) => keys.every((k) => c[k] !== null))
    function rate(frame, selected) {
      if (!selected.length) return
      const marks = selected.flatMap((c) =>
        ['near', 'far', ...keys].map((k) => ({
          key: c.i + '.' + k,
          depth: c[k],
          pixels: keys.includes(k) ? 0.5 : 3,
        })),
      )
      const plan = fitPlane(eye.f, move, marks)
      const check = (z) => Math.max(...marks.map((m) => parallax(eye.f, move, m.depth, z) / m.pixels))
      const target = planeDepth(
        Math.min(...selected.map((c) => c.near)),
        Math.max(...selected.map((c) => c.far)),
      )
      assert(Math.abs(check(plan.depth) - plan.factor) < 1e-9)
      assert.equal(Boolean(plan.interval), plan.factor <= 1)
      const [a, b] = plan.pair
      rows.push([
        name,
        brief,
        frame,
        selected.length,
        fmt(check(eye.z - 100)),
        fmt(check(target)),
        fmt(plan.factor),
        fmt(plan.depth),
        fmt(plan.interval?.[0] ?? null),
        fmt(plan.interval?.[1] ?? null),
        marks[a].key,
        marks[b].key,
      ])
    }
    for (const c of eligible) rate(c.i, [c])
    rate('all', eligible)
    const part = rows.slice(1).filter((r) => r[0] === name && r[1] === brief)
    const passes = (i) => part.filter((r) => r[2] !== 'all' && Number(r[i]) <= 1).length
    console.log(
      name,
      brief,
      eligible.length,
      'eligible.',
      [4, 5, 6].map(passes),
      'admit. One fixed plane',
      part.at(-1)?.join(' '),
    )
  }
}
const old = Array.from({ length: count }, (_, i) => {
  const { turn, fold } = photograph(i)
  return sample(i, first, fold, turn)
})
measure(first, 'motion', old, 16)
const held = Array.from({ length: 181 }, (_, i) =>
  sample(i, arc, 30 - 26 * Math.cos((2 * Math.PI * i) / 180), -60 + i / 2),
)
measure(arc, 'arc', held, 23)
write('depths.tsv', details)
write('choice.tsv', rows)
