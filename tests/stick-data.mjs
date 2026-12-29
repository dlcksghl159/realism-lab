import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { MAX, bytes, example, parseCSV, traceCSV, measure, methods, mapped } from '../web/look/trace.mjs'

const file = new URL('../studies/look/results.json', import.meta.url)
const sweep = JSON.parse(await readFile(file, 'utf8'))
const p = { inner: 0.18, outer: 0.94, power: 1 }
const valid = '\ufeff x , y \r\n-.5,+.1\r\n0,1e-2'
assert.deepEqual(parseCSV(valid), [
  [-0.5, 0.1],
  [0, 0.01],
])
for (const text of [
  '',
  'x,y',
  '1,.5',
  'x,y\n0,',
  'x,y\n.4,1.1',
  'x,y\n3e999,4',
  'x,y\n1,0\n\n1,0',
  'x,y\n2,1,0',
  'x,y\n0x1,0',
  'x,y\n...1,0',
  'x,y\nNaN,0',
  'x,y\nInfinity,0',
  'x,y\n=1,0',
  'x,y\n<q>,0',
  'x,y\n' + '1,1\n'.repeat(MAX + 1),
  'x,y\n0,1' + ' '.repeat(bytes),
  'step,x,y,out_x,out_y\n0,1,1,0,9',
  'step,x,y,out_x,out_y\n1,1,1,0,1',
])
  assert.throws(() => parseCSV(text))
for (const name of ['spiral', 'circle', 'ledge', 'drift', 'rim'])
  for (const key of methods) {
    const points = example(name)
    const values = measure(points, p, key)
    const loaded = parseCSV(traceCSV(points, p, key))
    assert.deepEqual(loaded, points)
    const result = sweep.sticks[key === 'radial' ? 'once' : key === 'axes' ? 'separate' : key]
    if (name === 'circle') {
      const r = result.circles[1]
      assert.equal(values.stopped, r.silent)
      assert.ok(Math.abs(values.output - r.speed[1]) < 1e-9)
      if (r.angle === null) assert.equal(values.peak, null)
      else assert.ok(Math.abs(values.peak - r.angle[2]) < 1e-9)
    } else if (name === 'ledge') {
      assert.equal(values.rows.filter((v) => v.v === 0 && v.u > 0).length, result.ledge)
    } else if (name === 'drift') assert.equal(values.stopped, points.length)
    else if (name === 'rim') assert.deepEqual([values.rows[0].src, values.rows[180].src], [0.8, 1])
  }
const big = Array.from({ length: MAX }, (_, i) => [Math.sin(i), Math.cos(i)])
const saved = traceCSV(big, p, 'radial')
assert.ok(saved.length <= bytes)
assert.deepEqual(parseCSV(saved), big)
const dense = measure(
  [
    [0, 0],
    [1, 1],
  ],
  p,
  'twice',
)
assert.equal(dense.moving, 1)
assert.equal(dense.stopped, 0)
for (const key of methods)
  for (const power of [0.5, 1, 1.05, 2, 3])
    for (const [inner, outer] of [
      [0, 1],
      [0.18, 0.94],
      [0.64, 0.65],
    ]) {
      const settings = { inner, outer, power }
      for (let i = 0; i < 2048; i++) {
        const [x, y] = mapped(Math.sin(i), Math.cos(i * i), settings, key)
        assert.ok(Math.hypot(x, y) <= 1 + 1e-15 && Math.max(Math.abs(x), Math.abs(y)) <= 1)
      }
    }
console.log('Five sample paths, 20 CSV round trips, 8,192 rows and 122,880 mapped pairs checked')
