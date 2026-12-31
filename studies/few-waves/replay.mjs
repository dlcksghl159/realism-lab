/** One site at a time. Use --record only on first measurement. */
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { readDays } from './stations.mjs'
import { run } from './motion.mjs'
import { names } from './choose.mjs'

const [station, flag, ...extra] = process.argv.slice(2)
assert(
  ['41002', '46002', '51001', '42059'].includes(station) &&
    (flag === undefined || flag === '--record') &&
    extra.length === 0,
)
const first = flag === '--record'
assert(!first || ['51001', '42059'].includes(station))
const days = readDays(station)
const ok = days.filter((d) => d.status === 'ok')
const clock = {}
const rows = run(days, clock)
const status = days.map(({ exact, source, rebuilt, ...d }) => d)
const metrics =
  'date cap method full n original largest rebuild fit L boundAt H heightAt sampled sampledAt speed bearing clear lost opposite ac lag'.split(
    ' ',
  )
function asTsv(rows, header) {
  const v = (x) => (typeof x === 'string' || Number.isInteger(x) ? String(x) : x.toPrecision(13))
  return (
    [
      header,
      ...rows.map((row) => {
        assert.deepEqual(Object.keys(row), header)
        return header.map((k) => v(row[k]))
      }),
    ]
      .map((r) => r.join('\t'))
      .join('\n') + '\n'
  )
}
function verify(items, name, header) {
  if (['41002', '46002'].includes(station)) return
  const dest = new URL(station + '-' + name + '.tsv', import.meta.url)
  const actual = asTsv(items, header)
  if (first) {
    writeFileSync(dest, actual, { flag: 'wx' })
    return
  }
  const old = readFileSync(dest, 'utf8').replaceAll('\r\n', '\n')
  if (old === actual) return
  const saved = old.trimEnd().split('\n')
  assert.equal(saved.shift(), header.join('\t'))
  assert.equal(saved.length, items.length)
  for (const [i, r] of items.entries()) {
    const fields = saved[i].split('\t')
    assert.equal(fields.length, header.length)
    for (const [j, k] of header.entries()) {
      if (fields[j] === String(r[k])) continue
      assert.ok(
        typeof r[k] === 'number' && Math.abs(+fields[j] - r[k]) <= 1e-8,
        station + ' ' + name + ' ' + i + ' ' + k + ' ' + fields[j] + ' ' + r[k],
      )
    }
  }
  console.log(name, 'numerical differences within tolerance')
}
verify(status, 'status', Object.keys(status[0]))
verify(rows, 'runs', metrics)
const rank = (v, p) => v.toSorted((a, b) => a - b)[Math.ceil(p * v.length) - 1]
console.log(station, ok.length, 'of', days.length, 'dates. Median and p95 selection ms')
for (const cap of [14, 21])
  for (const method of names) {
    const t = clock[cap + method] || [],
      v = rows.filter((r) => r.method === method && r.cap === cap)
    if (!v.length) continue
    console.log(
      cap,
      method,
      rank(t, 0.5).toFixed(3),
      rank(t, 0.95).toFixed(3),
      'both',
      v.filter((r) => r.L <= 0.1 && r.H <= 0.05).length,
      'opposites',
      v.filter((r) => r.opposite).length,
      'L95',
      rank(
        v.map((r) => r.L),
        0.95,
      ).toFixed(5),
    )
  }
