import { run } from '../runner.mjs'
import { writeFileSync } from 'node:fs'
const gpu = process.argv.includes('--d3d11')
const { rows, adapters, engine } = await run(() => window.cost(), null, {
  gpu,
  entry: 'film/load-stage.mjs',
})
if (new Set(adapters).size !== 1 || (gpu && /swiftshader|basic render driver/i.test(adapters[0])))
  throw Error('Unexpected GL renderer')
console.log(adapters[0], engine)
const csv = [Object.keys(rows[0]), ...rows.map(Object.values)].map((r) => r.join(',')).join('\n') + '\n'
const out = process.argv.find((v) => v.endsWith('.csv'))
if (out) writeFileSync(out, csv)
function stats(values) {
  const a = values.slice().sort((a, b) => a - b)
  return [0.5, 0.95].map((q) => a[Math.ceil(q * a.length) - 1].toFixed(2)).join('/')
}
for (const g of ['dry', 'entry', 'emerge', 'tail', 'wet', 'all']) {
  const data = rows.filter((d) => g === 'all' || d.group === g || (g === 'wet' && d.group !== 'dry'))
  const cols = ['legacy', 'single', 'all', 'fine'].map((key) =>
    data.filter((d) => d.splash === key).map((d) => d.ms),
  )
  const delta = (a, b) => stats(cols[b].map((t, i) => t - cols[a][i]))
  console.log(g, cols[0].length, ...cols.map(stats), 'fine-legacy', delta(0, 3), 'fine-all', delta(2, 3))
}
