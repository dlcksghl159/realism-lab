/** Turn the original game buffers into uncompressed, editable rigid parts. */
import { Asset } from '../../court/binary.mjs'
import { decode } from '../../../web/court/mesh.js'
import { readFile, mkdir } from 'node:fs/promises'
import { motor, keys, clip } from './motion.mjs'
import { pair, materials, color } from './fields.mjs'
import assert from 'node:assert/strict'

export const work = new URL('../../../.local/line/transfer/', import.meta.url)
export const models = new URL('models/', work),
  trials = new URL('trials/', work)
export async function source(name) {
  const base = name === 'plinth' ? 'bench/' : 'line/gear/'
  const path = new URL('../../../docs/' + base + name + '.bin', import.meta.url)
  const data = await readFile(path)
  const { geometry, spec } = await decode(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength),
  )
  const names = spec.joints.length ? spec.joints : [name]
  return { name, geometry, spec, names, motion: motor(spec, name.replace(/-s$/, '')) }
}
function split(input, fields) {
  const { geometry: g, names } = input,
    a = g.attributes,
    links = a.links
  const parts = names.map((name, index) => ({ name, index, draws: new Map() }))
  for (let f = 0; f < g.index.count; f += 3) {
    const i = g.index.getX(f),
      j = g.index.getX(f + 1),
      k = g.index.getX(f + 2)
    const material = fields.material(a, i)
    const p = parts[links?.getX(i) ?? 0]
    if (!p.draws.has(material))
      p.draws.set(material, { material, source: [], indices: [], map: new Map() })
    const group = p.draws.get(material)
    for (const v of [i, j, k]) {
      assert.equal(links?.getX(v) ?? 0, p.index)
      assert.equal(links?.getZ(v) ?? 0, 0)
      assert.equal(pair(a, i), pair(a, v), 'A triangle crosses two finishes')
      assert.equal(material, fields.material(a, v))
      if (!group.map.has(v)) group.map.set(v, group.source.push(v) - 1)
      group.indices.push(group.map.get(v))
    }
  }
  return parts
}
const unit = (x) => Math.round(x * 65535)
function primitive(asset, fields, input, group, rest) {
  const { spec, geometry: g } = input
  const { source: ids, indices, material } = group
  const a = g.attributes,
    p = a.position,
    n = a.normal
  const positions = [],
    normals = [],
    colors = [],
    uv = [],
    light = []
  for (const i of ids) {
    positions.push(
      (p.getX(i) / spec.pitch - rest[0]) * 0.001,
      (p.getY(i) / spec.pitch - rest[1]) * 0.001,
      (p.getZ(i) / spec.pitch - rest[2]) * 0.001,
    )
    const x = n.getX(i),
      y = n.getY(i),
      z = n.getZ(i)
    const length = Math.hypot(x, y, z)
    // Flower tips include shorter blended directions. Normalize every direction
    // just as the game's vertex stage does. An absent direction cannot be repaired here.
    assert(Number.isFinite(length) && length > 0)
    normals.push(x / length, y / length, z / length)
    colors.push(...color(a, i).map(unit), 65535)
    const [u, v, u1, v1] = fields.coords(a, i)
    uv.push(u, v)
    if (u1 !== undefined) light.push(u1, v1)
  }
  const attributes = {
    POSITION: [new Float32Array(positions), 'VEC3'],
    NORMAL: [new Float32Array(normals), 'VEC3'],
    COLOR_0: [new Uint16Array(colors), 'VEC4', true],
    TEXCOORD_0: [new Float32Array(uv), 'VEC2'],
  }
  if (light.length) attributes.TEXCOORD_1 = [new Float32Array(light), 'VEC2']
  const Type = ids.length < 65536 ? Uint16Array : Uint32Array
  return { ...asset.add(attributes, new Type(indices)), material }
}

export function construct(list, { label, representation = 'separate', rate = 60, spin = rate }) {
  const asset = new Asset(label)
  asset.json.asset.generator = 'Realism Lab · The Orchard Line'
  const fields = materials(asset, list, representation)
  const root = { name: label, children: [] }
  asset.root(asset.push('nodes', root))
  const map = [],
    tracks = []
  let primitives = 0
  for (const input of list) {
    const { motion, spec } = input
    const poses = motion.sample(0)
    const parts = split(input, fields)
    for (const item of parts) {
      const { name, index, draws } = item
      const rest = spec.rests[index] ?? [0, 0, 0]
      const groups = [...draws.values()]
      const mesh = asset.push('meshes', {
        name,
        primitives: groups.map((group) => primitive(asset, fields, input, group, rest)),
      })
      const node = asset.push('nodes', { name, mesh, ...(poses[index] ?? {}) })
      root.children.push(node)
      item.node = node
      primitives += groups.length
      map.push({ name, index, node, mesh, rest, groups, input })
    }
    tracks.push(...keys(motion, parts, rate, { spin }))
  }
  clip(asset, tracks)
  return {
    asset,
    map,
    tracks,
    summary: {
      representation,
      pairs: fields.pairs.length,
      primitives,
      parts: map.length,
      channels: tracks.length,
      keys: tracks.reduce((n, x) => n + x.samples.length, 0),
    },
  }
}
export async function writeModel(out, name, list, options = {}) {
  await mkdir(out, { recursive: true })
  const { asset, summary } = construct(list, { label: name, ...options })
  const result = await asset.save(name + '.glb', out)
  assert(!result.validator.warnings, 'glTF warning')
  return { ...result, ...summary }
}
