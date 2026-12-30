import { first, context, compare, table, write, shots } from './bench.mjs'
import { taper } from '../../web/shade/profile.mjs'
import { count, photograph } from '../../web/shade/score.mjs'

const reserve = { shape: taper, turn: 24, eye: { x: 0, y: 75, z: 360, f: 416 } }
const { dist, rows, fits } = table(reserve)
write('near.tsv', rows)
write('near-planes.tsv', fits)
console.log('All-pose displacements on the reserve', dist)
for (const r of rows) if (['x+16', 'x-16'].includes(r[2])) console.log(r.join(' '))

// Use the distance chosen from the first dense test. It stays fixed throughout the moving shot.
const distance = 16
const events = [
  [
    'frame',
    'view',
    'near',
    'far',
    'gridShared',
    'gridFrontOver',
    'gridFitOver',
    'gridNew',
    'gridLost',
    'gridFitPeak',
    'marksShared',
    'marksFrontOver',
    'marksFitOver',
    'marksNew',
    'marksLost',
    'marksFitPeak',
    'frontNames',
    'fitNames',
    'newNames',
    'lostNames',
  ],
]
const moved = shots.filter((s) => Math.abs(s.x) === distance)
const labels = (names) => names.join(',') || '-'
const fixed = (n) => n.toFixed(7)
for (let i = 0; i < count; i++) {
  const pose = photograph(i)
  const c = context(pose.fold, { ...first, turn: pose.turn })
  for (const s of moved) {
    const a = compare(c, c.samples, s, c.zFit),
      b = compare(c, c.marks, s, c.zFit)
    const totals = ({ counts, metrics }) => [
      counts.shared,
      metrics[0].over,
      metrics[1].over,
      counts.revealed,
      counts.covered,
      fixed(metrics[1].peak),
    ]
    const which = (index) =>
      labels(
        c.marks.filter((v) => compare(c, [v], s, c.zFit).metrics[index].over > 0).map((v) => v.p.name),
      )
    events.push([
      i,
      s.id,
      fixed(c.near),
      fixed(c.far),
      ...totals(a),
      ...totals(b),
      which(0),
      which(1),
      labels(b.shown),
      labels(b.hidden),
    ])
  }
}
write('flowers.tsv', events)
for (let col of [5, 6, 7, 8, 11, 12, 13, 14]) {
  const changed = events.slice(1).filter((r) => r[col] > 0)
  console.log(
    events[0][col],
    changed.length,
    'views,',
    new Set(changed.map((r) => r[0])).size,
    'distinct times',
  )
}
