import { run } from './runner.mjs'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
const args = process.argv.slice(2)
const folder = args.find((s) => s.startsWith('--pictures='))?.slice(11)

const fresh = args.includes('--fresh')
const gpu = args.includes('--d3d11')
const mode = ['live', 'pan', 'cost', 'fixed'].find((n) => args.includes('--' + n))
const key =
  { live: 'developLive', pan: 'panLive', cost: 'costLive', fixed: 'variantsTest' }[mode] ??
  'variantsTest'
const {
  rows,
  pairs = [],
  storage,
} = await run(
  ({ key, options }) => window[key](options),
  {
    key,
    options: {
      fresh,
      followup: mode === 'fixed',
      ...(fresh || mode === 'fixed' ? { stops: [6.3] } : {}),
      ...(args.includes('--hd') ? { w: 1920, h: 1080 } : {}),
      pictures: !!folder,
    },
  },
  { entry: key === 'variantsTest' ? 'layers.mjs' : 'live.mjs', gpu },
)
if (folder) {
  mkdirSync(folder, { recursive: true })
  for (const [key, data] of pairs)
    writeFileSync(join(folder, key + '.png'), Buffer.from(data.split(',')[1], 'base64'))
}
const path = args.find((s) => s.endsWith('.csv'))
if (path)
  writeFileSync(
    path,
    [Object.keys(rows[0]), ...rows.map(Object.values)].map((l) => l.join(',')).join('\n') + '\n',
  )
const modes = new Map()
for (const row of rows) {
  if (!modes.has(row.mode)) modes.set(row.mode, [])
  modes.get(row.mode).push(row)
}
if (storage) console.log('Added target bytes', storage)
const original = modes.get('original')
for (const [name, list] of modes) {
  const mean = (k) => +(list.reduce((s, r) => s + r[k], 0) / list.length).toFixed(3)
  if (storage) {
    const t = list
      .filter((r) => r.j >= 0)
      .map((r) => r.wait)
      .sort((a, b) => a - b)
    console.log(name, t.length, 'median, p95', ...[0.5, 0.95].map((p) => t[Math.ceil(p * t.length) - 1]))
    continue
  }
  if (!original) {
    console.log(name, mean('mae'), mean('tile'))
    continue
  }
  const improve = list.filter((r, i) => r.mae < original[i].mae).length
  console.log(
    name,
    improve,
    'of',
    list.length,
    mean('mae'),
    mean('rmse'),
    Math.max(...list.map((r) => r.tile)),
  )
}
