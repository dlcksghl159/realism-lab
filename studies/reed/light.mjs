import { writeFileSync } from 'node:fs'
import { run } from './runner.mjs'
const data = await run((r) => window.measure(r), process.argv.includes('--hard') ? 0 : 1, {
  entry: 'angular.mjs',
  gpu: process.argv.includes('--d3d11'),
})
const cells = [
  'vertical_fov_deg',
  'azimuth_deg',
  'pixels',
  'off_b_minus_g',
  'off_clipped',
  'off_x',
  'off_y',
  'on_b_minus_g',
  'on_clipped',
  'on_x',
  'on_y',
  'mae',
  'max_delta',
  'changed_channels',
  'repeat_mae',
  'repeat_max',
  'repeat_changed',
]
const output = [cells.join(',')]
const range = (values) => [Math.min(...values), Math.max(...values)].map((x) => +x.toFixed(3))
for (const fov of new Set(data.map((x) => x.fov))) {
  const rows = data.filter((x) => x.fov === fov)
  const sum = (mode) => {
    const origin = rows[0][mode]
    const travel = rows.map((r) => Math.hypot(r[mode].cx - origin.cx, r[mode].cy - origin.cy))
    return [
      mode,
      range(rows.map((r) => r[mode].bg)),
      range(rows.map((r) => (100 * r[mode].clip) / r.pixels)),
      range(travel),
    ]
  }
  console.log(
    fov,
    rows[0].pixels,
    'mae',
    range(rows.map((r) => r.pair.mae)),
    'repeat max',
    range(rows.map((r) => r.repeat.peak)),
    sum('off'),
    sum('on'),
  )
}
for (const { fov, yaw, pixels, off, on, pair, repeat } of data)
  output.push(
    [fov, yaw, pixels, ...[off, on, pair, repeat].flatMap((c) => Object.values(c))]
      .map((x) => Number(x.toFixed(5)))
      .join(','),
  )
const path = process.argv.find((s) => s.endsWith('.csv'))
if (path) writeFileSync(path, output.join('\n') + '\n')
