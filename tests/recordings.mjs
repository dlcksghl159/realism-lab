/** Validate the public float pool independently of both importers and the interactive view. */
import { readFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { readTakes } from '../web/bench/takes.mjs'
import { probe, turns } from '../web/bench/path.mjs'
import { source } from '../studies/line/transfer/build.mjs'
import { measure, times, probes } from '../studies/line/transfer/measure.mjs'
import assert from 'node:assert/strict'

const raw = (path) => readFile(new URL('../' + path, import.meta.url))
const data = JSON.parse(await raw('docs/bench/takes.json'))
const bytes = await raw('docs/bench/poses.bin')
assert.equal(createHash('sha256').update(bytes).digest('hex'), data.sha256)
const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
const { sample, matrix, ends, closest } = readTakes(data, buf)
assert.throws(() => readTakes(data, buf.slice(4)))
const engine = await source('engine')
assert.deepEqual(engine.names, data.names)
assert.deepEqual(times, data.times)
assert.equal(times.length, 737)
assert.equal(Object.keys(data.takes).length, 14)
const near = (a, b, eps = 1e-7) => assert(Math.abs(a - b) < eps, JSON.stringify({ a, b }))
for (const [id, { peaks, keys, pass, build }] of Object.entries(data.takes)) {
  const [kind, key] = id.split('-')
  const base = JSON.parse(
    await raw(
      'studies/line/transfer/' + (key.startsWith('large') ? 'contacts' : 'base-' + kind) + '.json',
    ),
  )
  const result = base.rows[key]
  assert.equal(result.pass, pass)
  assert.equal(keys, result.keys)
  assert.equal(base.build, build)
  let i = 0
  const transforms = probes.map((t) => {
    const k = closest(t)
    assert.equal(t, times[k])
    return engine.names.map((_, j) => matrix(id, k, j))
  })
  const { position, meeting } = measure(engine, transforms, ({ position: p, meeting: m }) => {
    const s = sample(id, i)
    near(p.mm, s.position)
    near(m.mm, s.meeting)
    assert.equal(p.part, s.part)
    assert.equal(m.part, s.joint)
    const [a, b] = ends(id, i)
    near(Math.hypot(a[0] - b[0], a[1] - b[1]), s.piston)
    i++
  })
  assert.equal(i, times.length)
  for (const [n, metric] of [position, meeting].entries()) {
    const saved = n === 0 ? result.position : result.meeting
    near(metric.mm, saved.mm, 1e-9)
    assert.equal(metric.part, saved.part)
    near(metric.time, saved.time, 1e-9)
    assert.equal(times[peaks[n]], metric.time)
  }
  assert.equal(sample(id, peaks[2]).piston, Math.max(...times.map((_, j) => sample(id, j).piston)))
}
for (const [key, maximum] of Object.entries({ bend: Math.SQRT1_2, return: 1, longer: 0, straight: 0 })) {
  assert(key in turns)
  for (let i = 0; i <= 100; i++) near(probe(key, i / 100).gap, (1 - Math.abs(i - 50) / 50) * maximum)
}
console.log('Recomputed 11 imports and 3 edits at 737 instants and 4 paths at 101 instants')
