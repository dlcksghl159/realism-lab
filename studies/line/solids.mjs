/** Geometry from the published streams after quantization, split by rigid part. */
import * as T from 'three'
import { readFile } from 'node:fs/promises'
import { MeshBVH } from 'three-mesh-bvh'
import { decode } from '../../web/court/mesh.js'
import { bind } from './rig.mjs'

export const path = new URL(
  process.argv.includes('--local') ? '../../.local/line/site/gear/' : '../../docs/line/gear/',
  import.meta.url,
)
export function solid(points, indices) {
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setIndex(indices)
  geo.computeBoundingBox()
  const bvh = new MeshBVH(geo, { maxLeafSize: 5 })
  return { geo, bvh, box: geo.boundingBox }
}
export async function parts(key) {
  const data = await readFile(new URL(key + '.bin', path))
  const { geometry: g, spec } = await decode(
    data.buffer.slice(data.byteOffset, data.byteOffset + data.length),
  )
  const { position, links } = g.attributes
  const names = spec.joints.length ? spec.joints : ['static']
  const pieces = names.map((name) => ({ name, xyz: [], tri: [] }))
  const cursor = new Uint32Array(position.count)
  for (let i = 0; i < position.count; i++) {
    const p = pieces[links?.getX(i) ?? 0]
    if (links?.getZ(i)) throw Error('Not a rigid joint')
    cursor[i] = p.xyz.length / 3
    p.xyz.push(
      position.getX(i) / spec.pitch,
      position.getY(i) / spec.pitch,
      position.getZ(i) / spec.pitch,
    )
  }
  for (let i = 0; i < g.index.count; i += 3) {
    const a = g.index.getX(i),
      b = g.index.getX(i + 1),
      c = g.index.getX(i + 2)
    const n = links?.getX(a)
    if (links?.getX(b) !== n || links?.getX(c) !== n) throw Error('Mixed triangle')
    pieces[n ?? 0].tri.push(cursor[a], cursor[b], cursor[c])
  }
  const rig = bind(spec)
  const bodies = pieces.map(({ name, xyz, tri }, i) => {
    const value = solid(xyz, tri)
    const matrix = rig.userData.skin[i] ?? new T.Matrix4()
    return { name, matrix, ...value }
  })
  return { spec, bodies, rig }
}

const inverse = new T.Matrix4(),
  local = new T.Matrix4(),
  box = new T.Box3(),
  segment = new T.Line3()
export function hits(a, b, find) {
  local.multiplyMatrices(inverse.copy(a.matrix).invert(), b.matrix)
  if (!a.box.intersectsBox(box.copy(b.box).applyMatrix4(local))) return false
  return a.bvh.bvhcast(b.bvh, local, {
    intersectsTriangles(u, v, i, j) {
      if (!u.intersectsTriangle(v, segment, true)) return false
      if (!find) return true
      segment.applyMatrix4(a.matrix)
      return find(segment, i, j)
    },
  })
}
export function mm(box) {
  return [box.min, box.max]
    .map((p) =>
      p
        .toArray()
        .map((z) => +z.toFixed(3))
        .join(' '),
    )
    .join(' / ')
}
