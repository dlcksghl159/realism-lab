import { run } from '../runner.mjs'
import { writeFileSync } from 'node:fs'
const args = process.argv
const focus = args.includes('--focus')
const o = focus
  ? {
      w: 1920,
      h: 1080,
      types: ['film'],
      n: 384,
      ticks: 48,
      frames: [651],
      modes: ['cached', 'priority'],
    }
  : {}
o.splash = args.includes('--fine') ? 'fine' : args.includes('--single') ? 'single' : 'legacy'
if (o.splash !== 'legacy') o.modes = ['game']
const rows = await run((a) => window.orders(a), o, {
  gpu: args.includes('--d3d11'),
  entry: 'film/order-stage.mjs',
})
const out = args.find((x) => x.endsWith('.csv'))
if (out)
  writeFileSync(
    out,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((row) => row.join(',')).join('\n') + '\n',
  )
for (const key of new Set(rows.map((r) => r.type + ' ' + r.mode))) {
  const a = rows.filter((r) => r.type + ' ' + r.mode === key)
  const events = a.filter((r) => r.seed !== 0)
  const diff = events.filter((r) => r.total > 0)
  const flips = events.filter((r) => r.order !== a.find((q) => q.frame === r.frame).order)
  const peak = Math.max(...a.map((r) => r.peak))
  console.log(
    key,
    events.length,
    'changes',
    diff.length,
    'flips',
    flips.length,
    'max',
    peak,
    'same order changes',
    diff.filter((k) => !flips.includes(k)).length,
  )
}
