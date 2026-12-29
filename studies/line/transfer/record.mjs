/** Make the native samples replayable without installing either application. */
import { source } from './build.mjs'
import { directory, floats } from './scores.mjs'
import { times, loadMatrices, measure, gaps } from './measure.mjs'
import { readTakes } from '../../../web/bench/takes.mjs'
import { join } from 'node:path'
import { readFile, writeFile } from 'node:fs/promises'
import { digest } from '../../court/binary.mjs'
import assert from 'node:assert/strict'

const engine = await source('engine')
const out = new URL('../../../docs/bench/', import.meta.url)
const data = { layout: 1, times, names: engine.names, joints: [], takes: {} }
const streams = new Map(),
  pool = []
function add(values) {
  const v = Float32Array.from(values)
  assert.equal(v.length, times.length)
  assert(v.every(Number.isFinite))
  if (v.every((x) => x === v[0])) return [v[0]]
  const hash = digest(new Uint8Array(v.buffer))
  if (!streams.has(hash)) {
    streams.set(hash, pool.length)
    pool.push(...v)
  }
  return streams.get(hash)
}

const originals = {}
for (const [tag, kind, files] of [
  ['base', 'godot', ['p3', 'full60', 'automatic', 'full30', 'p4', 'p5', 'p6', 'full120']],
  ['contact', 'godot', ['largeBoth', 'largeLoose', 'largeStrict']],
  ['base', 'blender', ['sparse', 'automatic', 'full60']],
]) {
  const dir = await directory(tag, kind)
  const report = JSON.parse(
    await readFile(
      new URL(tag === 'contact' ? 'contacts.json' : 'base-' + kind + '.json', import.meta.url),
    ),
  )
  for (const key of files) {
    const id = kind + '-' + key,
      row = report.rows[key]
    const xf = loadMatrices(floats(await readFile(join(dir, key + '.poses'))), engine.names.length)
    originals[id] = xf
    const measurements = []
    const { position, meeting } = measure(engine, xf, ({ position: p, meeting: m, pose }) => {
      const error = gaps(pose)
      data.joints = Object.keys(error)
      measurements.push([
        p.mm,
        data.names.indexOf(p.part),
        m.mm,
        data.joints.indexOf(m.part),
        error.shaftEndf,
      ])
    })
    for (const [a, b] of [
      [position, row.position],
      [meeting, row.meeting],
    ]) {
      assert.equal(a.part, b.part)
      assert(Math.abs(a.mm - b.mm) < 1e-9 && Math.abs(a.time - b.time) < 1e-9)
    }
    const piston = Math.max(...measurements.map((x) => x[4]))
    const toRow = (fn) => add(times.map((_, i) => fn(i)))
    data.takes[id] = {
      build: report.build,
      keys: row.keys,
      pass: row.pass,
      peaks: [
        times.indexOf(position.time),
        times.indexOf(meeting.time),
        measurements.findIndex((x) => x[4] === piston),
      ],
      measurements: measurements[0].map((_, j) => toRow((i) => measurements[i][j])),
      columns: engine.names.map((_, j) =>
        Array.from({ length: 16 }, (_, k) => toRow((i) => xf[i][j][k])),
      ),
    }
  }
}
const bytes = Float32Array.from(pool).buffer
data.bytes = bytes.byteLength
data.sha256 = digest(new Uint8Array(bytes))
const json = JSON.stringify(data) + '\n'
const { matrix, ends, sample, closest } = readTakes(JSON.parse(json), bytes)
let checked = 0
for (const [id, frames] of Object.entries(originals)) {
  for (const [i, t] of times.entries()) {
    assert.equal(closest(t), i)
    const m = sample(id, i)
    assert(m.part && m.joint)
    const [a, b] = ends(id, i)
    assert(Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1]) - m.piston) < 1e-7)
    frames[i].forEach((original, j) => {
      const decoded = matrix(id, i, j)
      assert(original.every((x, k) => x === decoded[k]))
      checked++
    })
  }
}
for (const [name, value] of [
  ['takes.json', Buffer.from(json)],
  ['poses.bin', Buffer.from(bytes)],
]) {
  const url = new URL(name, out)
  if (process.argv.includes('--write')) await writeFile(url, value)
  else assert((await readFile(url)).equals(value), name)
}
console.log(data.bytes, json.length, checked, 'transforms verified')
