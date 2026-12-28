/** Build reduced variants from the public compressed assets. Never read the project that preceded the study. */
import { MeshoptEncoder as encoder, MeshoptSimplifier as reducer } from 'meshoptimizer'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { decode } from '../../web/court/mesh.js'
import { original } from './streams-base.mjs'
import { fitGlove, padSleeve } from '../../web/court/grip.js'
import { createHash } from 'node:crypto'
await Promise.all([encoder.ready, reducer.ready])
const repo = new URL(
  process.argv.includes('--generated') ? '../../.local/court/site/gear/' : '../../docs/court/gear/',
  import.meta.url,
)
export const local = new URL('../../.local/court/tiers/', import.meta.url)
const budget = {
  'granite-pass': [0.12, 0.15],
  pavilion: [0.22, 0.043],
  terrace: [0.29, 0.028],
  crag: [0.39, 0.034],
  timber: [0.42, 0.017],
  guards: [0.25, 0.0034],
}
// Weights model rough changes in appearance, expressed in metres.
const grouped = ['Prune', 'ErrorAbsolute', 'Permissive', 'Sparse']
function prepare(data, info, scale) {
  const { vertexCount: n } = info
  const pos = new Float32Array(3 * n)
  const attrib = new Float32Array(12 * n)
  const group = new Uint16Array(n)
  const pinned = new Uint8Array(n)
  const words = new Int16Array(data)
  const normals = new Int8Array(data)
  const bytes = new Uint8Array(data)
  for (let i = 0; i < n; i++) {
    const first = bytes[24 * i + 9]
    const material = bytes[24 * i + 15]
    const bone = info.joints[first]
    group[i] = material + (bone ? (first + 1) * 256 : 0)
    if (bone && (material === 8 || /^(sword|hand[RL]|foot[RL])$/.test(bone))) pinned[i] = 1
    for (let j = 0; j < 3; j++) {
      pos[i * 3 + j] = words[i * 12 + j] * scale
      attrib[i * 12 + j] = normals[i * 24 + 6 + j] / 127
      attrib[i * 12 + 3 + j] = bytes[i * 24 + 12 + j] / 255
      attrib[i * 12 + 6 + j] = bytes[i * 24 + 16 + j] / 255
    }
    attrib[i * 12 + 9] = words[i * 12 + 10] * 0.00025
    attrib[i * 12 + 10] = words[i * 12 + 11] * 0.00025
    attrib[i * 12 + 11] = bone ? bytes[i * 24 + 11] / 255 : bytes[i * 24 + 19] / 255
  }
  return { pos, attrib, group, pinned }
}
function simplify(name, info, data, indices, tier) {
  const { pos, attrib, group, pinned } = prepare(data, info, 1 / (info.pitch * 1000))
  const [ratio, unit] = budget[name]
  const animated = name === 'guards'
  const detail = ['lines', 'cut', 'bias', 'skin'].includes(tier)
  const factor =
    tier === 'fine' || (detail && !animated)
      ? 1.8
      : detail
        ? { lines: 1.8, cut: 1.2, bias: 1.4, skin: 2.2 }[tier]
        : 1
  if (animated && detail) {
    const raw = new Uint8Array(data)
    for (let j = 0; j < group.length; j++)
      if (group[j] % 256 === 0) {
        const r = raw[24 * j + 12]
        if (r > 140) group[j] += r === 255 ? 167 : r === 216 ? 168 : 169
      }
  }
  const amount = Math.min(0.96, ratio * factor)
  const flags = animated
    ? (detail ? grouped.filter((f) => f !== 'Prune') : grouped).concat('RegularizeLight')
    : grouped
  const groups = new Map()
  let kept = 0
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i],
      b = indices[i + 1],
      c = indices[i + 2],
      id = group[a]
    assert(group[b] === id && group[c] === id)
    assert(pinned[a] === pinned[b] && pinned[a] === pinned[c])
    if (pinned[a]) kept++
    if (!groups.has(id)) groups.set(id, [])
    groups.get(id).push(a, b, c)
  }
  const remaining = Math.max(0.03, ((amount * indices.length) / 3 - kept) / (indices.length / 3 - kept))
  const weight = [1, 1, 1, 3.8, 3.8, 3.8, 0.61, 0.75, 2, 0.4, 0.4, animated ? 7 : 1].map((q) => unit * q)
  let result = new Uint32Array(indices.length)
  let offset = 0
  const sizes = []
  for (const [id, list] of groups) {
    const src = Uint32Array.from(list)
    let out = src,
      error = 0
    if (!pinned[list[0]]) {
      const want = animated && tier === 'bias' && id % 256 >= 167 ? 0.44 : remaining
      let target = Math.max(1, Math.round((list.length / 3) * want)) * 3
      const limit = unit * 64
      if (tier === 'shape') [out, error] = reducer.simplify(src, pos, 3, target, limit, flags)
      else
        [out, error] = reducer.simplifyWithAttributes(
          src,
          pos,
          3,
          attrib,
          12,
          weight,
          null,
          target,
          limit,
          flags,
        )
    }
    if (!out.length || out.length % 3) throw Error('Missing group ' + name + ' ' + id)
    result.set(out, offset)
    offset += out.length
    sizes.push([id, list.length / 3, out.length / 3, error])
  }
  return { indices: result.slice(0, offset), kept, sizes }
}
function pack(model, src, i) {
  const [map, n] = encoder.reorderMesh(i, true, true)
  const bytes = new Uint8Array(24 * n),
    source = new Uint8Array(src)
  for (let k = 0; k < map.length; k++)
    if (map[k] !== 0xffffffff) bytes.set(source.subarray(24 * k, 24 * k + 24), 24 * map[k])
  const v = encoder.encodeVertexBuffer(bytes, n, 24)
  const index = encoder.encodeIndexBuffer(new Uint8Array(i.buffer), i.length, 4)
  const info = Buffer.from(
    JSON.stringify({ ...model.spec, vertexCount: n, indexCount: i.length, size: v.length }),
  )
  const length = Buffer.alloc(4)
  length.writeUInt32LE(info.length)
  return Buffer.concat([length, info, v, index])
}
// Compare a multiset of *oriented* triangles. Index reorder may rotate a
// triangle, never reverse its winding. Include every byte and all duplicates.
function contacts(model) {
  fitGlove(model)
  padSleeve(model)
  const { geometry: g, spec } = model
  const data = g.attributes.paint.data.array.buffer
  const { pinned } = prepare(data, spec, model.scale)
  const codes = new Map(),
    bytes = Buffer.from(data)
  function id(i) {
    if (!codes.has(i)) codes.set(i, bytes.toString('hex', 24 * i, 24 * (i + 1)))
    return codes.get(i)
  }
  const rows = []
  const indices = g.index.array
  for (let i = 0; i < indices.length; i += 3) {
    if (!pinned[indices[i]]) continue
    const a = id(indices[i]),
      b = id(indices[i + 1]),
      c = id(indices[i + 2])
    rows.push([a + b + c, b + c + a, c + a + b].sort()[0])
  }
  return {
    triangles: rows.length,
    hash: createHash('sha256').update(rows.sort().join('')).digest('hex'),
  }
}
export async function build(tier, folder = new URL(tier + '/', local)) {
  assert(['shape', 'paint', 'fine', 'lines', 'cut', 'bias', 'skin'].includes(tier))
  await mkdir(folder, { recursive: true })
  const rows = []
  for (const key of Object.keys(budget)) {
    const path = key + '.bin'
    const input = await readFile(new URL(path, repo))
    let bytes
    const model = await decode(Uint8Array.from(input).buffer, (v, ids) => {
      bytes = v
      return original(v, ids)
    })
    const { indices, kept } = simplify(key, model.spec, bytes, model.geometry.index.array, tier)
    let shadow
    if (key === 'guards') {
      const compact = encoder.encodeIndexBuffer(new Uint8Array(indices.buffer), indices.length, 4)
      shadow = Buffer.alloc(compact.byteLength + 4)
      shadow.writeUInt32LE(indices.length)
      shadow.set(compact, 4)
      await writeFile(new URL('caster.bin', folder), shadow)
    }
    const result = pack(model, bytes, indices)
    const next = await decode(Uint8Array.from(result).buffer, original)
    assert.equal(next.spec.indexCount, indices.length)
    const row = {
      key,
      before: model.spec.indexCount / 3,
      after: indices.length / 3,
      original: input.length,
      bytes: result.length,
      retained: kept,
    }
    if (shadow) {
      row.indices = shadow.byteLength
      row.contacts = contacts(model)
      assert.equal(row.contacts.triangles, kept)
      assert.deepEqual(contacts(next), row.contacts)
      assert.deepEqual(model.spec.joints, next.spec.joints)
    }
    rows.push(row)
    console.log(key, row.before, row.after, row.bytes, kept)
    await writeFile(new URL(path, folder), result)
  }
  return rows
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const extra = process.argv.includes('--study') ? ['lines', 'cut', 'bias', 'skin'] : []
  const rows = {}
  for (const tier of ['shape', 'paint', 'fine', ...extra]) {
    console.log(tier)
    const data = await build(tier)
    rows[tier] = data
    await writeFile(new URL(tier + '.json', local), JSON.stringify(data))
  }
  if (extra.length && process.argv.includes('--write'))
    await writeFile(new URL('lod-stats.json', import.meta.url), JSON.stringify(rows) + '\n')
}
