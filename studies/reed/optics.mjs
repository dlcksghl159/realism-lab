import { run } from './runner.mjs'
import { writeFileSync } from 'node:fs'

const revised = process.argv.includes('--revised')
const runMode = process.argv.includes('--grid')
  ? 'grid'
  : process.argv.includes('--sizes')
    ? 'sizes'
    : 'lens'
const extra = process.argv.includes('--pad')
const results = await run(
  ({ revised, runMode, extra }) =>
    runMode === 'lens'
      ? window.orientationSweep(revised || extra, extra ? 'border' : 'free')
      : runMode === 'sizes'
        ? window.sizeSweep(extra)
        : window.gridSweep(),
  { revised, runMode, extra },
  { entry: 'gate.mjs', gpu: process.argv.includes('--d3d11') },
)
const file = process.argv.find((k) => k.endsWith('.csv'))
if (runMode !== 'lens') {
  console.log(runMode, results.length)
  const csv =
    [Object.keys(results[0]), ...results.map((o) => Object.values(o))]
      .map((line) => line.join(','))
      .join('\n') + '\n'
  if (file) writeFileSync(file, csv)
} else {
  const rows = results
  const labels = [
    'dial_mm',
    'n',
    'variant',
    'focus_mm',
    'test_mm',
    'max_px',
    ...['square', 'bank', 'eye'].flatMap((part) =>
      ['mae', 'ref_delta', 'test_delta'].map((s) => part + '_' + s),
    ),
    ...['ref', 'test'].flatMap((mode) =>
      ['near', 'focus', 'far'].flatMap((z) => ['raw', 'cap', 'gl'].map((k) => [mode, z, k].join('_'))),
    ),
  ]
  for (const line of rows) if (line.length !== labels.length) throw Error('Missing data')
  const csv =
    [labels, ...rows.map((line) => line.map((s) => (typeof s === 'number' ? Number(s.toFixed(7)) : s)))]
      .map((a) => a.join(','))
      .join('\n') + '\n'
  if (file) writeFileSync(file, csv)
  for (const s of ['fixed-height', 'short', 'no-blur']) {
    const subset = rows.filter((t) => t[2] === s)
    const range = (i) =>
      [Math.min(...subset.map((t) => t[i])), Math.max(...subset.map((t) => t[i]))].map(
        (x) => +x.toFixed(4),
      )
    console.log(s, subset.length, range(6), range(9), range(12))
  }
}
