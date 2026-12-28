/** Exhaustive post-decode equivalence, including the game-time rig adjustments. */
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { original } from './streams-base.mjs'
import { decode, streams } from '../../web/court/mesh.js'
import { fitGlove, padSleeve } from '../../web/court/grip.js'
const folder = new URL('../../docs/court/gear/', import.meta.url)
const files = readdirSync(folder).filter((f) => f.endsWith('.bin'))
assert.equal(files.length, 9)
const counts = [0, 0, 0],
  raw = []
let components = 0,
  indices = 0,
  vertices = 0
function check(a, b) {
  assert.equal(a.count, b.count)
  assert.equal(a.itemSize, b.itemSize)
  assert.equal(a.normalized, b.normalized)
  const vars = ['getX', 'getY', 'getZ', 'getW']
  for (let k = 0; k < a.itemSize; k++)
    for (let i = 0; i < a.count; i++) {
      if (a[vars[k]](i) !== b[vars[k]](i)) throw Error('Attribute at ' + i + ' component ' + k)
    }
}
for (const name of files) {
  const buf = Uint8Array.from(readFileSync(new URL(name, folder))).buffer
  const a = await decode(buf, (...args) => {
    raw.push(args)
    return original(...args)
  })
  const b = await decode(buf, (v, t, s) => streams(v, t, s, false))
  const c = await decode(buf)
  const { spec } = a
  vertices += spec.vertexCount
  assert.equal(a.geometry.index.array.length, spec.indexCount)
  indices += spec.indexCount
  for (const [i, source] of [a, b, c].entries()) {
    if (name === 'guards.bin') {
      fitGlove(source)
      padSleeve(source)
    }
    const g = source.geometry
    const arrays = new Set(Object.values(g.attributes).map((v) => v.data.array))
    for (const data of arrays) counts[i] += data.byteLength
    counts[i] += g.index.array.byteLength
    if (!i) continue
    for (const [key, ref] of Object.entries(a.geometry.attributes)) {
      if (key === 'links' && !spec.joints.length) {
        assert(!g.attributes.links)
        continue
      }
      check(ref, g.attributes[key])
      if (i === 1) components += ref.count * ref.itemSize
    }
    check(a.geometry.index, g.index)
    for (const id of g.index.array)
      if (id >= spec.vertexCount || id === (g.index.array.BYTES_PER_ELEMENT === 2 ? 65535 : 4294967295))
        throw Error('Invalid index')
  }
}

assert.deepEqual(counts, [80218200, 32521449, 35413020])
assert.equal(vertices, 921946)
assert.equal(components, 15128335)
assert.equal(indices, 3459522)
console.log({ models: files.length, vertices, components, indices, counts })
if (process.argv.includes('--time')) {
  const cost = [[], [], []]
  for (let i = 0; i < 25; i++)
    for (let j = 0; j < 3; j++) {
      const k = (i + j) % 3
      const t = performance.now()
      const gs = raw.map(([v, t, s]) => (k ? streams(v, t, s, k === 2) : original(v, t)))
      if (i > 3) cost[k].push(performance.now() - t)
      for (const g of gs) g.dispose()
    }
  console.log(
    'Stream construction only, ms (median, p95)',
    cost.map((values) => {
      values.sort((a, b) => a - b)
      return [values[10], values[19]]
    }),
  )
}
